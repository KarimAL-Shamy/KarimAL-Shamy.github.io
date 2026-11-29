/**
 * @file project-modal.js
 * @description Accessible project detail modal with spring-driven, touch-enabled
 * screenshot carousel (velocity handoff, momentum projection, edge rubber-banding).
 */

import { SpringValue, VelocityTracker, projectMomentum, rubberband } from '../core/spring.js';

export class ProjectModal {
  constructor({ modalEl, projects, sound = null }) {
    this.root = modalEl;
    this.projectsById = new Map(projects.map((p) => [p.id, p]));
    this.sound = sound;

    if (!this.root) return;

    this.dialog = this.root.querySelector('[data-modal-dialog]');
    this.backdrop = this.root.querySelector('[data-modal-backdrop]');
    this.closeBtn = this.root.querySelector('[data-modal-close]');
    this.carouselWrap = this.root.querySelector('[data-modal-carousel]');
    this.track = this.root.querySelector('[data-modal-track]');
    this.prevBtn = this.root.querySelector('[data-modal-prev]');
    this.nextBtn = this.root.querySelector('[data-modal-next]');
    this.dotsWrap = this.root.querySelector('[data-modal-dots]');
    this.titleEl = this.root.querySelector('[data-modal-title]');
    this.tagEl = this.root.querySelector('[data-modal-tag]');
    this.bulletsEl = this.root.querySelector('[data-modal-bullets]');
    this.tagsEl = this.root.querySelector('[data-modal-tags]');
    this.visitLink = this.root.querySelector('[data-modal-visit]');
    this.visitLabel = this.root.querySelector('[data-modal-visit-label]');
    this.codeLink = this.root.querySelector('[data-modal-code]');

    this.slides = [];
    this.currentSlide = 0;
    this.slideWidth = 0;
    this.lastOpener = null;

    // Spring + gesture state
    this.xSpring = new SpringValue(0, { dampingRatio: 1.0, response: 0.36 });
    this.velocityTracker = new VelocityTracker();
    this.activePointerId = null;
    this.startX = 0;
    this.startOffset = 0;
    this.isDragging = false;
    this.rafId = null;
    this.lastFrameTime = 0;

    this._onTriggerClick = this._onTriggerClick.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._tickSpring = this._tickSpring.bind(this);

    this._bindEvents();
  }

  _bindEvents() {
    document.addEventListener('click', this._onTriggerClick);
    window.addEventListener('keydown', this._onKeyDown);

    if (this.closeBtn) this.closeBtn.addEventListener('click', () => this.close());
    if (this.backdrop) this.backdrop.addEventListener('click', () => this.close());
    if (this.prevBtn) this.prevBtn.addEventListener('click', () => this.goToSlide(this.currentSlide - 1));
    if (this.nextBtn) this.nextBtn.addEventListener('click', () => this.goToSlide(this.currentSlide + 1));

    if (this.track) {
      this.track.addEventListener('pointerdown', this._onPointerDown);
      this.track.addEventListener('pointermove', this._onPointerMove);
      this.track.addEventListener('pointerup', this._onPointerUp);
      this.track.addEventListener('pointercancel', this._onPointerUp);
    }

    if ('ResizeObserver' in window && this.carouselWrap) {
      this.resizeObserver = new ResizeObserver(() => {
        if (this.isOpen() && this.slides.length > 0) {
          this.slideWidth = this.carouselWrap.clientWidth || 1;
          this.xSpring.snap(-this.currentSlide * this.slideWidth);
          this._renderTrack();
        }
      });
      this.resizeObserver.observe(this.carouselWrap);
    }
  }

  _onTriggerClick(e) {
    const trigger = e.target.closest('[data-project-open]');
    if (!trigger) return;
    // Allow direct links inside project cards (Live Demo / Code) to navigate normally
    if (e.target.closest('a[href]')) return;

    const projectId = trigger.getAttribute('data-project-open');
    if (projectId && this.projectsById.has(projectId)) {
      e.preventDefault();
      this.open(projectId, trigger);
    }
  }

  _onKeyDown(e) {
    if (!this.isOpen()) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      this.close();
    } else if (e.key === 'ArrowLeft' && this.slides.length > 1) {
      e.preventDefault();
      this.goToSlide(this.currentSlide - 1);
    } else if (e.key === 'ArrowRight' && this.slides.length > 1) {
      e.preventDefault();
      this.goToSlide(this.currentSlide + 1);
    } else if (e.key === 'Tab') {
      this._trapFocus(e);
    }
  }

  _onPointerDown(e) {
    if (this.slides.length <= 1) return;
    if (this.activePointerId !== null) return; // Multi-touch protection
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    this.activePointerId = e.pointerId;
    this.isDragging = true;
    this.startX = e.clientX;
    this.startOffset = this.xSpring.value;
    this.velocityTracker.reset();
    this.velocityTracker.add(e.clientX, e.clientY);
    this._stopSpring();

    try {
      this.track.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  }

  _onPointerMove(e) {
    if (!this.isDragging || e.pointerId !== this.activePointerId) return;
    this.velocityTracker.add(e.clientX, e.clientY);

    const dx = e.clientX - this.startX;
    const rawX = this.startOffset + dx;
    const minX = -(this.slides.length - 1) * this.slideWidth;
    const maxX = 0;

    let nextX = rawX;
    if (rawX > maxX) {
      nextX = maxX + rubberband(rawX - maxX, this.slideWidth, 0.55);
    } else if (rawX < minX) {
      nextX = minX - rubberband(minX - rawX, this.slideWidth, 0.55);
    }

    this.xSpring.snap(nextX);
    this._renderTrack();
  }

  _onPointerUp(e) {
    if (!this.isDragging || e.pointerId !== this.activePointerId) return;
    this.isDragging = false;
    this.activePointerId = null;

    try {
      this.track.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }

    const { vx } = this.velocityTracker.getVelocity();
    const projectedX = this.xSpring.value + projectMomentum(vx, 0.99);
    const targetIdx = Math.max(
      0,
      Math.min(this.slides.length - 1, Math.round(-projectedX / (this.slideWidth || 1)))
    );

    this.goToSlide(targetIdx, vx);
  }

  goToSlide(index, releaseVelocity = 0) {
    if (this.slides.length === 0) return;
    const wrapped = ((index % this.slides.length) + this.slides.length) % this.slides.length;
    const changed = wrapped !== this.currentSlide;
    this.currentSlide = wrapped;

    const targetX = -this.currentSlide * (this.slideWidth || 1);
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      this.xSpring.snap(targetX);
      this._renderTrack();
    } else {
      this.xSpring.setParams({
        dampingRatio: Math.abs(releaseVelocity) > 250 ? 0.88 : 1.0,
        response: 0.36
      });
      this.xSpring.setTarget(targetX, releaseVelocity);
      this._startSpring();
    }

    if (changed && this.sound) this.sound.play('tick');
    this._updateDots();
  }

  _startSpring() {
    if (this.rafId !== null) return;
    this.lastFrameTime = performance.now();
    this.rafId = requestAnimationFrame(this._tickSpring);
  }

  _stopSpring() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _tickSpring(now) {
    const dt = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;
    const moving = this.xSpring.step(dt);
    this._renderTrack();
    if (moving) {
      this.rafId = requestAnimationFrame(this._tickSpring);
    } else {
      this.rafId = null;
    }
  }

  _renderTrack() {
    if (!this.track) return;
    this.track.style.transform = `translate3d(${this.xSpring.value.toFixed(2)}px, 0, 0)`;
  }

  _updateDots() {
    if (!this.dotsWrap) return;
    Array.from(this.dotsWrap.children).forEach((dot, idx) => {
      const active = idx === this.currentSlide;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-current', active ? 'true' : 'false');
    });
  }

  open(projectId, opener = null) {
    const project = this.projectsById.get(projectId);
    if (!project) return;

    this.lastOpener = opener || document.activeElement;
    this.slides = project.slides || [];
    this.currentSlide = 0;

    if (this.titleEl) this.titleEl.textContent = project.title;
    if (this.tagEl) this.tagEl.textContent = project.tag;

    // Safe DOM creation for bullet list
    if (this.bulletsEl) {
      this.bulletsEl.replaceChildren();
      project.bullets.forEach((line) => {
        const li = document.createElement('li');
        li.textContent = line;
        this.bulletsEl.appendChild(li);
      });
    }

    if (this.tagsEl) {
      this.tagsEl.replaceChildren();
      project.tags.forEach((tag) => {
        const span = document.createElement('span');
        span.className = 'modal-pill';
        span.textContent = tag;
        this.tagsEl.appendChild(span);
      });
    }

    if (this.visitLink) {
      if (project.visitUrl) {
        this.visitLink.href = project.visitUrl;
        this.visitLink.hidden = false;
        if (this.visitLabel) this.visitLabel.textContent = project.visitLabel || 'Visit project';
      } else {
        this.visitLink.hidden = true;
      }
    }

    if (this.codeLink) {
      if (project.codeUrl) {
        this.codeLink.href = project.codeUrl;
        this.codeLink.hidden = false;
      } else {
        this.codeLink.hidden = true;
      }
    }

    // Build slides
    if (this.carouselWrap && this.track) {
      const hasSlides = this.slides.length > 0;
      this.carouselWrap.hidden = !hasSlides;
      this.track.replaceChildren();

      if (hasSlides) {
        this.slides.forEach((src, i) => {
          const fig = document.createElement('div');
          fig.className = `modal-slide modal-slide--${project.slideFit || 'cover'}`;
          const img = document.createElement('img');
          img.src = src;
          img.alt = `${project.title} preview ${i + 1}`;
          img.draggable = false;
          fig.appendChild(img);
          this.track.appendChild(fig);
        });

        if (this.dotsWrap) {
          this.dotsWrap.replaceChildren();
          this.slides.forEach((_, i) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'modal-dot';
            dot.setAttribute('aria-label', `Show slide ${i + 1}`);
            dot.addEventListener('click', () => this.goToSlide(i));
            this.dotsWrap.appendChild(dot);
          });
          this._updateDots();
        }
      }
    }

    this.root.dataset.open = 'true';
    this.root.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
      if (this.carouselWrap && !this.carouselWrap.hidden) {
        this.slideWidth = this.carouselWrap.clientWidth || 1;
        this.xSpring.snap(0);
        this._renderTrack();
      }
      if (this.closeBtn) this.closeBtn.focus();
    });
  }

  close() {
    if (!this.isOpen()) return;
    this._stopSpring();
    this.root.dataset.open = 'false';
    this.root.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (this.lastOpener && typeof this.lastOpener.focus === 'function') {
      this.lastOpener.focus();
    }
  }

  isOpen() {
    return this.root.dataset.open === 'true';
  }

  _trapFocus(e) {
    const focusables = Array.from(
      this.dialog.querySelectorAll('a[href]:not([hidden]), button:not([disabled]):not([hidden]), [tabindex="0"]')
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

  destroy() {
    this._stopSpring();
    document.removeEventListener('click', this._onTriggerClick);
    window.removeEventListener('keydown', this._onKeyDown);
    if (this.resizeObserver) this.resizeObserver.disconnect();
  }
}
