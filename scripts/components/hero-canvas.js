/**
 * @file hero-canvas.js
 * @description Zero-dependency DPR-aware Canvas2D hero visualizations.
 * Supports two distinct modes:
 * - 'signal-grid' (Preview A): Engineering PCB/routing lattice with live orthogonal signal pulses
 *   and subtle pointer-driven node illumination.
 * - 'constellation-net' (Preview B): Rebuilt clean version of the signature rotating geometric rays.
 *
 * Performance & Accessibility:
 * - Auto-pauses when off-screen (IntersectionObserver) or backgrounded (visibilitychange)
 * - Debounced ResizeObserver
 * - Renders a clean static frame under prefers-reduced-motion: reduce
 */

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export class HeroCanvas {
  constructor(canvas, { mode = 'signal-grid', observeTarget = null } = {}) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.mode = mode;
    this.observeTarget = observeTarget || (canvas ? canvas.parentElement : null);

    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.mouse = { x: -9999, y: -9999, active: false };
    this.isVisible = true;
    this.rafId = null;
    this.lastTime = 0;
    this.reducedMotion = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    this.points = [];
    this.pulses = [];
    this.gridStep = 36;

    this._tick = this._tick.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerLeave = this._onPointerLeave.bind(this);
    this._onVisibilityChange = this._onVisibilityChange.bind(this);

    if (this.canvas && this.ctx) {
      this._init();
    }
  }

  _init() {
    this._resize();
    this._bindEvents();

    if (this.reducedMotion) {
      this._drawFrame(0);
    } else {
      this._start();
    }
  }

  _bindEvents() {
    const target = this.observeTarget || this.canvas;
    target.addEventListener('pointermove', this._onPointerMove, { passive: true });
    target.addEventListener('pointerleave', this._onPointerLeave, { passive: true });
    document.addEventListener('visibilitychange', this._onVisibilityChange);

    if ('ResizeObserver' in window) {
      let timer = null;
      this.resizeObserver = new ResizeObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          this._resize();
          if (this.reducedMotion) this._drawFrame(0);
        }, 120);
      });
      this.resizeObserver.observe(this.canvas.parentElement || this.canvas);
    }

    if ('IntersectionObserver' in window && this.observeTarget) {
      this.intersectionObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            this.isVisible = entry.isIntersecting;
            if (this.isVisible && !document.hidden && !this.reducedMotion) {
              this._start();
            } else {
              this._stop();
            }
          }
        },
        { threshold: 0.04 }
      );
      this.intersectionObserver.observe(this.observeTarget);
    }
  }

  _onPointerMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = e.clientX - rect.left;
    this.mouse.y = e.clientY - rect.top;
    this.mouse.active = true;
  }

  _onPointerLeave() {
    this.mouse.x = -9999;
    this.mouse.y = -9999;
    this.mouse.active = false;
  }

  _onVisibilityChange() {
    if (document.hidden) {
      this._stop();
    } else if (this.isVisible && !this.reducedMotion) {
      this._start();
    }
  }

  _resize() {
    const host = this.canvas.parentElement;
    if (!host) return;
    const rect = host.getBoundingClientRect();
    this.width = Math.max(1, Math.floor(rect.width));
    this.height = Math.max(1, Math.floor(rect.height));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    if (this.mode === 'constellation-net') {
      this._setupConstellation();
    } else {
      this._setupSignalGrid();
    }
  }

  _setupConstellation() {
    const count = Math.min(130, Math.max(42, Math.floor(this.width * 0.055)));
    const cx = this.width / 1.8;
    const cy = this.height / 1.8;
    const r = Math.min(this.width, this.height);
    const palette = ['#FF3F8E', '#04C2C9', '#2E55C1'];

    this.points = [];
    for (let i = 0; i < count; i++) {
      const rx = (Math.random() - Math.random()) * r;
      const ry = (Math.random() - Math.random()) * r;
      const theta = (i * Math.PI) / count;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);
      this.points.push({
        x: cx + rx * cos - ry * sin,
        y: cy + rx * sin + ry * cos,
        color: palette[i % 3],
        brightness: 0.1
      });
    }
  }

  _setupSignalGrid() {
    this.gridStep = this.width < 460 ? 28 : 34;
    const cols = Math.max(4, Math.floor(this.width / this.gridStep));
    const rows = Math.max(4, Math.floor(this.height / this.gridStep));
    this.pulses = [];

    const pulseCount = Math.min(7, Math.max(4, Math.floor(cols / 3)));
    for (let i = 0; i < pulseCount; i++) {
      this.pulses.push(this._createPulse(cols, rows, i / pulseCount));
    }
  }

  _createPulse(cols, rows, progressOffset = 0) {
    const startCol = Math.floor(Math.random() * Math.max(1, cols - 2)) + 1;
    const startRow = Math.floor(Math.random() * Math.max(1, rows - 2)) + 1;
    const segments = [{ c: startCol, r: startRow }];

    let c = startCol;
    let r = startRow;
    const steps = 4 + Math.floor(Math.random() * 4);
    let horizontal = Math.random() > 0.5;

    for (let i = 0; i < steps; i++) {
      if (horizontal) {
        const delta = (Math.random() > 0.5 ? 1 : -1) * (1 + Math.floor(Math.random() * 3));
        c = Math.max(1, Math.min(cols - 1, c + delta));
      } else {
        const delta = (Math.random() > 0.5 ? 1 : -1) * (1 + Math.floor(Math.random() * 3));
        r = Math.max(1, Math.min(rows - 1, r + delta));
      }
      segments.push({ c, r });
      horizontal = !horizontal;
    }

    return {
      segments,
      progress: progressOffset,
      speed: 0.16 + Math.random() * 0.12,
      accent: Math.random() > 0.35 ? 'signal' : 'trace'
    };
  }

  _start() {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this._tick);
  }

  _stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _tick(now) {
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this._drawFrame(dt);
    this.rafId = requestAnimationFrame(this._tick);
  }

  _drawFrame(dt) {
    if (this.mode === 'constellation-net') {
      this._drawConstellation(dt);
    } else {
      this._drawSignalGrid(dt);
    }
  }

  _drawConstellation(dt) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    const cx = this.width / 1.8;
    const cy = this.height / 1.8;
    const angularStep = ((Math.PI / 180) / 20) * (dt * 60 || 0);
    const cos = Math.cos(angularStep);
    const sin = Math.sin(angularStep);

    // Reference diagonal line from (0, -width * 0.5) to (width, 0)
    const lx1 = 0;
    const ly1 = -(this.width * 0.5);
    const lx2 = this.width;
    const ly2 = 0;
    const ldx = lx2 - lx1;
    const ldy = ly2 - ly1;
    const lLenSq = ldx * ldx + ldy * ldy || 1;

    ctx.lineWidth = 1;
    for (let i = 0; i < this.points.length; i++) {
      const pt = this.points[i];
      if (angularStep !== 0) {
        const dx = pt.x - cx;
        const dy = pt.y - cy;
        pt.x = cx + dx * cos - dy * sin;
        pt.y = cy + dx * sin + dy * cos;
      }

      // Perpendicular projection onto reference line
      const projT = ((pt.x - lx1) * ldx + (pt.y - ly1) * ldy) / lLenSq;
      const px = lx1 + projT * ldx;
      const py = ly1 + projT * ldy;

      const dMouse = this.mouse.active
        ? distToSegment(this.mouse.x, this.mouse.y, pt.x, pt.y, px, py)
        : 9999;

      if (dMouse < 48) {
        pt.brightness = Math.min(0.38, pt.brightness + 0.025);
      } else {
        pt.brightness = Math.max(0.09, pt.brightness - 0.012);
      }

      ctx.strokeStyle = `rgba(255, 255, 255, ${pt.brightness.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawSignalGrid(dt) {
    const ctx = this.ctx;
    const isDark = document.documentElement.dataset.theme === 'dark';

    ctx.clearRect(0, 0, this.width, this.height);

    const step = this.gridStep;
    const cols = Math.floor(this.width / step);
    const rows = Math.floor(this.height / step);
    const offsetX = (this.width - cols * step) * 0.5;
    const offsetY = (this.height - rows * step) * 0.5;

    const gridColor = isDark ? 'rgba(148, 163, 184, 0.11)' : 'rgba(15, 23, 42, 0.07)';
    const dotColor = isDark ? 'rgba(148, 163, 184, 0.24)' : 'rgba(15, 23, 42, 0.16)';
    const signalRGB = isDark ? '76, 154, 255' : '0, 82, 204';
    const traceRGB = isDark ? '45, 212, 191' : '13, 148, 136';

    // Calibrated orthogonal grid
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let c = 0; c <= cols; c++) {
      const x = Math.round(offsetX + c * step) + 0.5;
      ctx.moveTo(x, offsetY);
      ctx.lineTo(x, offsetY + rows * step);
    }
    for (let r = 0; r <= rows; r++) {
      const y = Math.round(offsetY + r * step) + 0.5;
      ctx.moveTo(offsetX, y);
      ctx.lineTo(offsetX + cols * step, y);
    }
    ctx.stroke();

    // Node intersections with subtle proximity illumination near cursor
    for (let c = 0; c <= cols; c++) {
      for (let r = 0; r <= rows; r++) {
        const x = offsetX + c * step;
        const y = offsetY + r * step;
        const dist = this.mouse.active ? Math.hypot(this.mouse.x - x, this.mouse.y - y) : 9999;

        if (dist < 110) {
          const k = 1 - dist / 110;
          ctx.fillStyle = `rgba(${signalRGB}, ${(0.22 + k * 0.72).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, 1.8 + k * 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = dotColor;
          ctx.fillRect(x - 1, y - 1, 2, 2);
        }
      }
    }

    // Orthogonal routing signal paths & traveling packets
    for (let i = 0; i < this.pulses.length; i++) {
      const p = this.pulses[i];
      if (dt > 0) {
        p.progress += p.speed * dt;
        if (p.progress > 1.25) {
          this.pulses[i] = this._createPulse(cols, rows, 0);
          continue;
        }
      }

      const rgb = p.accent === 'signal' ? signalRGB : traceRGB;
      const pts = p.segments.map((s) => ({ x: offsetX + s.c * step, y: offsetY + s.r * step }));

      // Base trace track
      ctx.strokeStyle = `rgba(${rgb}, ${isDark ? 0.22 : 0.16})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();

      // Endpoint pads
      const first = pts[0];
      const last = pts[pts.length - 1];
      ctx.fillStyle = `rgba(${rgb}, 0.55)`;
      ctx.beginPath();
      ctx.arc(first.x, first.y, 3, 0, Math.PI * 2);
      ctx.arc(last.x, last.y, 3, 0, Math.PI * 2);
      ctx.fill();

      // Traveling signal head
      if (p.progress >= 0 && p.progress <= 1) {
        const segCount = pts.length - 1;
        const scaled = p.progress * segCount;
        const segIdx = Math.min(segCount - 1, Math.floor(scaled));
        const localT = scaled - segIdx;
        const a = pts[segIdx];
        const b = pts[segIdx + 1];
        const hx = a.x + (b.x - a.x) * localT;
        const hy = a.y + (b.y - a.y) * localT;

        ctx.fillStyle = `rgba(${rgb}, 0.95)`;
        ctx.beginPath();
        ctx.arc(hx, hy, 3.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${rgb}, 0.22)`;
        ctx.beginPath();
        ctx.arc(hx, hy, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Active cursor crosshair readout
    if (this.mouse.active) {
      const snappedC = Math.max(0, Math.min(cols, Math.round((this.mouse.x - offsetX) / step)));
      const snappedR = Math.max(0, Math.min(rows, Math.round((this.mouse.y - offsetY) / step)));
      const sx = offsetX + snappedC * step;
      const sy = offsetY + snappedR * step;

      ctx.strokeStyle = `rgba(${traceRGB}, 0.65)`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(sx, sy, 8, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  destroy() {
    this._stop();
    const target = this.observeTarget || this.canvas;
    target.removeEventListener('pointermove', this._onPointerMove);
    target.removeEventListener('pointerleave', this._onPointerLeave);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);
    if (this.resizeObserver) this.resizeObserver.disconnect();
    if (this.intersectionObserver) this.intersectionObserver.disconnect();
  }
}
