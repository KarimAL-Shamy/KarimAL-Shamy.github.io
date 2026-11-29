/**
 * @file cert-deck.js
 * @description Interruptible Spring-Physics 3D Fanned Certificate Deck & Lightbox.
 *
 * Implements Apple WWDC Fluid Interfaces + Emil Kowalski Craft:
 * - Every card is driven by live SpringValue channels (x, y, rot, scale, opacity)
 * - True mid-flight interruptibility: grab a settling or exiting card and it catches from live coordinates
 * - Velocity handoff + Apple momentum projection so a light flick throws the card smoothly
 * - Deferred pointer capture (> 6px) keeps tapping "View Certificate" instantaneous
 * - Multi-touch protection (ignores secondary pointers mid-drag)
 * - Autoplay circular SVG progress ring with pause on hover, pause on lightbox, pause on hidden tab
 * - Full WAI-ARIA carousel semantics
 */

import { SpringValue, VelocityTracker, projectMomentum } from '../core/spring.js';

const DECK_CONFIG = Object.freeze({
  MIN_DRAG_PX: 6,
  DISMISS_DISTANCE_PX: 95,
  AUTOPLAY_MS: 4500,
  PROGRESS_CIRCUMFERENCE: 2 * Math.PI * 14,
  FAN_ANGLES: Object.freeze([0, 5.2, -5.6, 9.6, -10.0]),
  FAN_X: Object.freeze([0, 16, -16, 26, -26]),
  FAN_Y: Object.freeze([0, 4, 8, 12, 16]),
  FAN_SCALE: Object.freeze([1, 0.985, 0.97, 0.955, 0.94])
});

export class CertificateLightbox {
  constructor({ lightboxEl, onOpen, onClose }) {
    this.root = lightboxEl;
    this.onOpen = onOpen;
    this.onClose = onClose;

    if (!this.root) return;

    this.dialog = this.root.querySelector('[data-cert-dialog]');
    this.backdrop = this.root.querySelector('[data-cert-backdrop]');
    this.closeBtn = this.root.querySelector('[data-cert-close]');
    this.imgEl = this.root.querySelector('[data-cert-img]');
    this.titleEl = this.root.querySelector('[data-cert-title]');
    this.subEl = this.root.querySelector('[data-cert-sub]');
    this.fullLink = this.root.querySelector('[data-cert-full]');
    this.lastOpener = null;

    this._onKeyDown = this._onKeyDown.bind(this);
    if (this.closeBtn) this.closeBtn.addEventListener('click', () => this.close());
    if (this.backdrop) this.backdrop.addEventListener('click', () => this.close());
    window.addEventListener('keydown', this._onKeyDown);
  }

  _onKeyDown(e) {
    if (!this.isOpen()) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      this.close();
    } else if (e.key === 'Tab') {
      const focusables = Array.from(
        this.dialog.querySelectorAll('a[href], button:not([disabled]), [tabindex="0"]')
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  open(cert, opener = null) {
    if (!this.root || !cert) return;
    this.lastOpener = opener || document.activeElement;

    if (this.imgEl) {
      this.imgEl.src = cert.image;
      this.imgEl.alt = `${cert.course} certificate`;
    }
    if (this.titleEl) this.titleEl.textContent = cert.course;
    if (this.subEl) this.subEl.textContent = `${cert.issuer} — ${cert.fullDate}`;
    if (this.fullLink) this.fullLink.href = cert.image;

    this.root.dataset.open = 'true';
    this.root.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (this.onOpen) this.onOpen();
    requestAnimationFrame(() => {
      if (this.closeBtn) this.closeBtn.focus();
    });
  }

  close() {
    if (!this.isOpen()) return;
    this.root.dataset.open = 'false';
    this.root.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (this.onClose) this.onClose();
    if (this.lastOpener && typeof this.lastOpener.focus === 'function') {
      this.lastOpener.focus();
    }
  }

  isOpen() {
    return Boolean(this.root && this.root.dataset.open === 'true');
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
  }
}

export class CertificateDeck {
  constructor({ stageEl, certificates, lightboxEl, sound = null }) {
    this.stage = stageEl;
    this.certificates = certificates;
    this.sound = sound;

    if (!this.stage || !certificates.length) return;

    this.deckEl = this.stage.querySelector('[data-cert-deck]');
    this.prevBtn = this.stage.querySelector('[data-cert-prev]');
    this.nextBtn = this.stage.querySelector('[data-cert-next]');
    this.autoplayBtn = this.stage.querySelector('[data-cert-autoplay]');
    this.playIcon = this.stage.querySelector('[data-cert-play-icon]');
    this.pauseIcon = this.stage.querySelector('[data-cert-pause-icon]');
    this.progressRing = this.stage.querySelector('[data-cert-progress]');
    this.dotsWrap = this.stage.querySelector('[data-cert-dots]');
    this.currentCounter = this.stage.querySelector('[data-cert-current]');
    this.totalCounter = this.stage.querySelector('[data-cert-total]');
    this.leftBadge = this.stage.querySelector('[data-cert-badge-left]');
    this.rightBadge = this.stage.querySelector('[data-cert-badge-right]');

    this.cardEls = Array.from(this.deckEl.querySelectorAll('[data-cert-card]'));
    this.total = this.cardEls.length;
    this.currentIndex = 0;

    // Independent live springs per card for true mid-flight interruptibility
    this.springs = this.cardEls.map(() => ({
      x: new SpringValue(0, { dampingRatio: 0.86, response: 0.42 }),
      y: new SpringValue(0, { dampingRatio: 0.86, response: 0.42 }),
      rot: new SpringValue(0, { dampingRatio: 0.82, response: 0.44 }),
      scale: new SpringValue(1, { dampingRatio: 0.9, response: 0.4, precision: 0.001 }),
      opacity: new SpringValue(1, { dampingRatio: 1.0, response: 0.3, precision: 0.005 }),
      exiting: false,
      repositionTimer: null
    }));

    // Gesture tracking
    this.activePointerId = null;
    this.dragCardIdx = -1;
    this.isPressed = false;
    this.isDragging = false;
    this.justDragged = false;
    this.startX = 0;
    this.startY = 0;
    this.grabOriginX = 0;
    this.grabOriginY = 0;
    this.velocityTracker = new VelocityTracker();

    // Autoplay & animation loop state
    this.autoplay = true;
    this.autoplayPausedByHover = false;
    this.autoplayStartTime = performance.now();
    this.physicsRafId = null;
    this.autoplayRafId = null;
    this.lastPhysicsTime = 0;

    this.lightbox = new CertificateLightbox({
      lightboxEl,
      onOpen: () => this._pauseAutoplay(),
      onClose: () => this._restartAutoplay()
    });

    this._tickPhysics = this._tickPhysics.bind(this);
    this._tickAutoplay = this._tickAutoplay.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onDeckClick = this._onDeckClick.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onVisibilityChange = this._onVisibilityChange.bind(this);

    this._init();
  }

  _init() {
    this._buildDots();
    this._applyTargets(false);
    this._syncUI();
    this._bindEvents();
    this._restartAutoplay();
  }

  _buildDots() {
    if (!this.dotsWrap) return;
    this.dotsWrap.replaceChildren();
    for (let i = 0; i < this.total; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cert-dot';
      btn.setAttribute('aria-label', `Show certificate ${i + 1}`);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.goTo(i);
      });
      this.dotsWrap.appendChild(btn);
    }
  }

  _bindEvents() {
    this.deckEl.addEventListener('pointerdown', this._onPointerDown);
    this.deckEl.addEventListener('pointermove', this._onPointerMove);
    this.deckEl.addEventListener('pointerup', this._onPointerUp);
    this.deckEl.addEventListener('pointercancel', this._onPointerUp);
    this.deckEl.addEventListener('click', this._onDeckClick);

    this.deckEl.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') {
        this.autoplayPausedByHover = true;
        this._pauseAutoplay();
      }
    });
    this.deckEl.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') {
        this.autoplayPausedByHover = false;
        this._restartAutoplay();
      }
    });

    if (this.prevBtn) this.prevBtn.addEventListener('click', () => this.prev());
    if (this.nextBtn) this.nextBtn.addEventListener('click', () => this.next('right'));
    if (this.autoplayBtn) this.autoplayBtn.addEventListener('click', () => this.toggleAutoplay());

    window.addEventListener('keydown', this._onKeyDown);
    document.addEventListener('visibilitychange', this._onVisibilityChange);
  }

  _restingPose(distance) {
    if (distance === 0) {
      return { x: 0, y: 0, rot: 0, scale: 1, opacity: 1, zIndex: this.total + 2, interactive: true };
    }
    if (distance > 4) {
      return { x: 0, y: 18, rot: 0, scale: 0.92, opacity: 0, zIndex: 1, interactive: false };
    }
    return {
      x: DECK_CONFIG.FAN_X[distance],
      y: DECK_CONFIG.FAN_Y[distance],
      rot: DECK_CONFIG.FAN_ANGLES[distance],
      scale: DECK_CONFIG.FAN_SCALE[distance],
      opacity: Math.max(0.84, 1 - distance * 0.05),
      zIndex: this.total - distance,
      interactive: false
    };
  }

  _clearRepositionTimers() {
    for (let i = 0; i < this.springs.length; i++) {
      if (this.springs[i].repositionTimer !== null) {
        clearTimeout(this.springs[i].repositionTimer);
        this.springs[i].repositionTimer = null;
      }
    }
  }

  _applyTargets(animate = true, velocityMap = null) {
    this._clearRepositionTimers();
    for (let idx = 0; idx < this.total; idx++) {
      const distance = (idx - this.currentIndex + this.total) % this.total;
      const pose = this._restingPose(distance);
      const sp = this.springs[idx];
      const el = this.cardEls[idx];

      el.style.zIndex = String(pose.zIndex);
      el.style.pointerEvents = pose.interactive ? 'auto' : 'none';
      el.setAttribute('aria-hidden', pose.interactive ? 'false' : 'true');

      if (!animate) {
        sp.x.snap(pose.x);
        sp.y.snap(pose.y);
        sp.rot.snap(pose.rot);
        sp.scale.snap(pose.scale);
        sp.opacity.snap(pose.opacity);
        sp.exiting = false;
      } else {
        const v = velocityMap && velocityMap.get(idx);
        const isSnap = Boolean(v);
        const damping = isSnap ? 0.8 : 0.9;
        sp.x.setParams({ dampingRatio: damping, response: 0.38 });
        sp.y.setParams({ dampingRatio: damping, response: 0.38 });
        sp.rot.setParams({ dampingRatio: 0.82, response: 0.42 });
        sp.scale.setParams({ dampingRatio: 0.95, response: 0.36 });
        sp.opacity.setParams({ dampingRatio: 1.0, response: 0.28 });

        sp.x.setTarget(pose.x, v ? v.vx : null);
        sp.y.setTarget(pose.y, v ? v.vy : null);
        sp.rot.setTarget(pose.rot);
        sp.scale.setTarget(pose.scale);
        sp.opacity.setTarget(pose.opacity);
        sp.exiting = false;
      }
    }

    this._renderAllCards();
    if (animate) this._startPhysics();
  }

  _startPhysics() {
    if (this.physicsRafId !== null) return;
    this.lastPhysicsTime = performance.now();
    this.physicsRafId = requestAnimationFrame(this._tickPhysics);
  }

  _tickPhysics(now) {
    const dt = Math.max(0, (now - this.lastPhysicsTime) / 1000);
    this.lastPhysicsTime = now;

    let anyMoving = false;
    for (let i = 0; i < this.total; i++) {
      if (this.isDragging && i === this.dragCardIdx) continue;
      const sp = this.springs[i];
      const m1 = sp.x.step(dt);
      const m2 = sp.y.step(dt);
      const m3 = sp.rot.step(dt);
      const m4 = sp.scale.step(dt);
      const m5 = sp.opacity.step(dt);
      if (m1 || m2 || m3 || m4 || m5) anyMoving = true;
    }

    this._renderAllCards();

    if (anyMoving) {
      this.physicsRafId = requestAnimationFrame(this._tickPhysics);
    } else {
      this.physicsRafId = null;
    }
  }

  _renderAllCards() {
    for (let i = 0; i < this.total; i++) {
      const sp = this.springs[i];
      const el = this.cardEls[i];
      el.style.transform = `translate3d(${sp.x.value.toFixed(2)}px, ${sp.y.value.toFixed(2)}px, 0) rotate(${sp.rot.value.toFixed(2)}deg) scale(${sp.scale.value.toFixed(4)})`;
      el.style.opacity = sp.opacity.value.toFixed(3);
    }
  }

  _onPointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (this.activePointerId !== null) return; // Multi-touch protection

    this.activePointerId = e.pointerId;
    this.dragCardIdx = this.currentIndex;
    this.isPressed = true;
    this.isDragging = false;
    this.justDragged = false;
    this.startX = e.clientX;
    this.startY = e.clientY;

    // Interruptible: grab from the card's live on-screen position!
    const sp = this.springs[this.dragCardIdx];
    this.grabOriginX = sp.x.value;
    this.grabOriginY = sp.y.value;

    this.velocityTracker.reset();
    this.velocityTracker.add(e.clientX, e.clientY);
  }

  _onPointerMove(e) {
    if (!this.isPressed || e.pointerId !== this.activePointerId) return;

    const dx = e.clientX - this.startX;
    const dy = e.clientY - this.startY;
    this.velocityTracker.add(e.clientX, e.clientY);

    if (!this.isDragging) {
      if (Math.hypot(dx, dy) <= DECK_CONFIG.MIN_DRAG_PX) return;
      this.isDragging = true;
      this.justDragged = true;
      this._pauseAutoplay();
      this.deckEl.dataset.dragging = 'true';
      try {
        this.deckEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }

    const sp = this.springs[this.dragCardIdx];
    const nextX = this.grabOriginX + dx;
    const nextY = this.grabOriginY + dy * 0.28;
    const rot = Math.max(-24, Math.min(24, nextX * 0.075));

    sp.x.snap(nextX);
    sp.y.snap(nextY);
    sp.rot.snap(rot);
    sp.scale.snap(1.015);
    sp.opacity.snap(1);

    // Subtle un-fanning of the next card behind as the top card pulls away
    const progress = Math.min(Math.abs(nextX) / 180, 1);
    const nextIdx = (this.currentIndex + 1) % this.total;
    const nextSp = this.springs[nextIdx];
    const base1 = this._restingPose(1);
    nextSp.x.snap(base1.x * (1 - progress));
    nextSp.y.snap(base1.y * (1 - progress));
    nextSp.rot.snap(base1.rot * (1 - progress));
    nextSp.scale.snap(base1.scale + (1 - base1.scale) * progress);

    this._renderAllCards();
    this._updateBadges(nextX);
  }

  _onPointerUp(e) {
    if (!this.isPressed || e.pointerId !== this.activePointerId) return;
    this.isPressed = false;
    this.activePointerId = null;
    this.deckEl.dataset.dragging = 'false';

    try {
      this.deckEl.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }

    if (!this.isDragging) {
      this.dragCardIdx = -1;
      return;
    }

    this.isDragging = false;
    this._updateBadges(0);

    const sp = this.springs[this.dragCardIdx];
    const { vx, vy } = this.velocityTracker.getVelocity();
    const projectedX = sp.x.value + projectMomentum(vx, 0.992);

    if (Math.abs(projectedX) >= DECK_CONFIG.DISMISS_DISTANCE_PX) {
      const dir = projectedX >= 0 ? 'right' : 'left';
      this.next(dir, vx, vy);
    } else {
      if (this.sound) this.sound.play('snap');
      const velMap = new Map([[this.dragCardIdx, { vx: vx * 0.55, vy: vy * 0.55 }]]);
      this._applyTargets(true, velMap);
      this._restartAutoplay();
    }

    this.dragCardIdx = -1;
    setTimeout(() => {
      this.justDragged = false;
    }, 120);
  }

  _updateBadges(dx) {
    if (this.rightBadge) {
      const op = dx > 36 ? Math.min((dx - 36) / 70, 1) : 0;
      this.rightBadge.style.opacity = op.toFixed(3);
    }
    if (this.leftBadge) {
      const op = dx < -36 ? Math.min((Math.abs(dx) - 36) / 70, 1) : 0;
      this.leftBadge.style.opacity = op.toFixed(3);
    }
  }

  _onDeckClick(e) {
    if (this.justDragged || this.isDragging) {
      e.preventDefault();
      e.stopPropagation();
      this.justDragged = false;
      return;
    }
    const card = e.target.closest('[data-cert-card]');
    if (!card) return;
    const idx = this.cardEls.indexOf(card);
    if (idx === this.currentIndex) {
      e.preventDefault();
      this.lightbox.open(this.certificates[idx], card);
    }
  }

  next(direction = 'right', releaseVx = 0, releaseVy = 0) {
    const outgoingIdx = this.currentIndex;
    const outgoingSp = this.springs[outgoingIdx];
    const outgoingEl = this.cardEls[outgoingIdx];

    if (this.sound) this.sound.play('swipe');
    if (outgoingSp.repositionTimer !== null) {
      clearTimeout(outgoingSp.repositionTimer);
      outgoingSp.repositionTimer = null;
    }

    this.currentIndex = (this.currentIndex + 1) % this.total;
    this._syncUI();

    // Fly outgoing card cleanly off stage, then restack silently at back
    const throwX = direction === 'right' ? 400 : -400;
    const throwRot = direction === 'right' ? 24 : -24;
    outgoingEl.style.zIndex = String(this.total + 5);
    outgoingEl.style.pointerEvents = 'none';
    outgoingSp.exiting = true;

    outgoingSp.x.setParams({ dampingRatio: 1.0, response: 0.36 });
    outgoingSp.y.setParams({ dampingRatio: 1.0, response: 0.36 });
    outgoingSp.rot.setParams({ dampingRatio: 1.0, response: 0.36 });
    outgoingSp.opacity.setParams({ dampingRatio: 1.0, response: 0.26 });

    outgoingSp.x.setTarget(throwX, releaseVx || (direction === 'right' ? 950 : -950));
    outgoingSp.y.setTarget(24, releaseVy);
    outgoingSp.rot.setTarget(throwRot);
    outgoingSp.opacity.setTarget(0);

    // Move remaining cards smoothly forward
    for (let i = 0; i < this.total; i++) {
      if (i === outgoingIdx) continue;
      const dist = (i - this.currentIndex + this.total) % this.total;
      const pose = this._restingPose(dist);
      const sp = this.springs[i];
      const el = this.cardEls[i];
      el.style.zIndex = String(pose.zIndex);
      el.style.pointerEvents = pose.interactive ? 'auto' : 'none';
      el.setAttribute('aria-hidden', pose.interactive ? 'false' : 'true');

      sp.x.setParams({ dampingRatio: 0.85, response: 0.4 });
      sp.y.setParams({ dampingRatio: 0.85, response: 0.4 });
      sp.rot.setParams({ dampingRatio: 0.82, response: 0.42 });
      sp.scale.setParams({ dampingRatio: 0.9, response: 0.38 });
      sp.opacity.setParams({ dampingRatio: 1.0, response: 0.3 });

      sp.x.setTarget(pose.x);
      sp.y.setTarget(pose.y);
      sp.rot.setTarget(pose.rot);
      sp.scale.setTarget(pose.scale);
      sp.opacity.setTarget(pose.opacity);
      sp.exiting = false;
    }

    this._startPhysics();

    // Reposition dismissed card to back of deck once faded out, then fade in smoothly
    outgoingSp.repositionTimer = setTimeout(() => {
      outgoingSp.repositionTimer = null;
      if (this.currentIndex === outgoingIdx) return;
      const backDist = (outgoingIdx - this.currentIndex + this.total) % this.total;
      const backPose = this._restingPose(backDist);
      outgoingEl.style.zIndex = String(backPose.zIndex);
      outgoingSp.x.snap(backPose.x);
      outgoingSp.y.snap(backPose.y);
      outgoingSp.rot.snap(backPose.rot);
      outgoingSp.scale.snap(backPose.scale);
      outgoingSp.opacity.snap(0);
      outgoingSp.opacity.setTarget(backPose.opacity);
      outgoingSp.exiting = false;
      this._renderAllCards();
      this._startPhysics();
    }, 300);

    this._restartAutoplay();
  }

  prev() {
    this._clearRepositionTimers();
    if (this.sound) this.sound.play('tick');
    this.currentIndex = (this.currentIndex - 1 + this.total) % this.total;

    const incoming = this.springs[this.currentIndex];
    incoming.x.snap(-260);
    incoming.y.snap(16);
    incoming.rot.snap(-18);
    incoming.opacity.snap(0);

    this._applyTargets(true);
    this._syncUI();
    this._restartAutoplay();
  }

  goTo(index) {
    if (index < 0 || index >= this.total || index === this.currentIndex) return;
    this._clearRepositionTimers();
    if (this.sound) this.sound.play('tick');
    this.currentIndex = index;
    this._applyTargets(true);
    this._syncUI();
    this._restartAutoplay();
  }

  toggleAutoplay() {
    this.autoplay = !this.autoplay;
    if (this.sound) this.sound.play('tick');
    this._syncUI();
    if (this.autoplay) {
      this._restartAutoplay();
    } else {
      this._pauseAutoplay();
      this._setProgress(0);
    }
  }

  _syncUI() {
    if (this.currentCounter) this.currentCounter.textContent = String(this.currentIndex + 1);
    if (this.totalCounter) this.totalCounter.textContent = String(this.total);

    if (this.playIcon) this.playIcon.hidden = this.autoplay;
    if (this.pauseIcon) this.pauseIcon.hidden = !this.autoplay;
    if (this.autoplayBtn) {
      this.autoplayBtn.setAttribute('aria-pressed', String(this.autoplay));
      this.autoplayBtn.setAttribute('aria-label', this.autoplay ? 'Pause autoplay' : 'Start autoplay');
    }

    if (this.dotsWrap) {
      Array.from(this.dotsWrap.children).forEach((dot, idx) => {
        const active = idx === this.currentIndex;
        dot.classList.toggle('is-active', active);
        if (active) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    }
  }

  _setProgress(fraction) {
    if (!this.progressRing) return;
    const offset = DECK_CONFIG.PROGRESS_CIRCUMFERENCE * (1 - Math.max(0, Math.min(1, fraction)));
    this.progressRing.style.strokeDashoffset = offset.toFixed(2);
  }

  _pauseAutoplay() {
    if (this.autoplayRafId !== null) {
      cancelAnimationFrame(this.autoplayRafId);
      this.autoplayRafId = null;
    }
  }

  _restartAutoplay() {
    this._pauseAutoplay();
    if (!this.autoplay || this.autoplayPausedByHover || document.hidden || this.lightbox.isOpen()) {
      if (!this.autoplay) this._setProgress(0);
      return;
    }
    this.autoplayStartTime = performance.now();
    this.autoplayRafId = requestAnimationFrame(this._tickAutoplay);
  }

  _tickAutoplay(now) {
    if (!this.autoplay || this.isDragging || this.autoplayPausedByHover || this.lightbox.isOpen()) {
      this.autoplayRafId = null;
      return;
    }
    const progress = (now - this.autoplayStartTime) / DECK_CONFIG.AUTOPLAY_MS;
    this._setProgress(progress);
    if (progress >= 1) {
      this.autoplayRafId = null;
      this.next('right');
    } else {
      this.autoplayRafId = requestAnimationFrame(this._tickAutoplay);
    }
  }

  _onKeyDown(e) {
    if (this.lightbox.isOpen()) return;
    const rect = this.stage.getBoundingClientRect();
    const inView = rect.top < window.innerHeight && rect.bottom > 0;
    if (!inView) return;

    const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea') return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      this.next('right');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this.prev();
    }
  }

  _onVisibilityChange() {
    if (document.hidden) {
      this._pauseAutoplay();
    } else {
      this._restartAutoplay();
    }
  }

  destroy() {
    this._clearRepositionTimers();
    this._pauseAutoplay();
    if (this.physicsRafId !== null) cancelAnimationFrame(this.physicsRafId);
    this.lightbox.destroy();
    window.removeEventListener('keydown', this._onKeyDown);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);
  }
}
