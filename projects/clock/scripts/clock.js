/**
 * @file clock.js
 * @description Zero-dependency HiDPI Canvas2D Trigonometric Polar Clock.
 * Animates continuous radial trajectories for hours, minutes, seconds, and milliseconds
 * with live polar angle telemetry, 12h/24h formatting, and pause-to-inspect mode.
 */

const TWO_PI = Math.PI * 2;
const START_ANGLE = -Math.PI / 2;

export class PolarClock {
  constructor(canvas, { onTelemetry = null } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onTelemetry = onTelemetry;

    this.size = 500;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.use24Hour = false;
    this.isPaused = false;
    this.frozenDate = null;
    this.rafId = null;
    this.reducedMotion = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    this._tick = this._tick.bind(this);
    this._onVisibility = this._onVisibility.bind(this);

    this._init();
  }

  _init() {
    this._resize();
    if ('ResizeObserver' in window && this.canvas.parentElement) {
      this.resizeObserver = new ResizeObserver(() => {
        this._resize();
        this.draw(this.frozenDate || new Date());
      });
      this.resizeObserver.observe(this.canvas.parentElement);
    }

    document.addEventListener('visibilitychange', this._onVisibility);
    this._start();
  }

  _resize() {
    const parent = this.canvas.parentElement;
    const avail = parent ? Math.min(parent.clientWidth, parent.clientHeight) : 480;
    this.size = Math.max(260, Math.min(500, Math.floor(avail)));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.style.width = `${this.size}px`;
    this.canvas.style.height = `${this.size}px`;
    this.canvas.width = Math.floor(this.size * this.dpr);
    this.canvas.height = Math.floor(this.size * this.dpr);
  }

  _onVisibility() {
    if (document.hidden) {
      this._stop();
    } else if (!this.isPaused) {
      this._start();
    }
  }

  _start() {
    if (this.rafId !== null) return;
    this.rafId = requestAnimationFrame(this._tick);
  }

  _stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  set24Hour(enabled) {
    this.use24Hour = Boolean(enabled);
    this.draw(this.frozenDate || new Date());
  }

  togglePause() {
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      this.frozenDate = new Date();
      this._stop();
      this.draw(this.frozenDate);
    } else {
      this.frozenDate = null;
      this._start();
    }
    return this.isPaused;
  }

  _tick() {
    if (this.isPaused) return;
    this.draw(new Date());
    this.rafId = requestAnimationFrame(this._tick);
  }

  draw(now) {
    const ctx = this.ctx;
    const scale = this.size / 500;
    ctx.setTransform(this.dpr * scale, 0, 0, this.dpr * scale, 0, 0);

    // Clear with deep slate canvas
    ctx.fillStyle = '#0c1220';
    ctx.fillRect(0, 0, 500, 500);

    ctx.save();
    ctx.translate(250, 250);

    const hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();
    const ms = this.reducedMotion ? 0 : now.getMilliseconds();

    const secFrac = (seconds + ms / 1000) / 60;
    const minFrac = (minutes + secFrac) / 60;
    const hrFrac = ((hours % 12) + minFrac) / 12;
    const msFrac = ms / 1000;

    // Subtle polar reference tracks
    const rings = [
      { radius: 158, width: 4, frac: secFrac, color: '#f43f82', track: 'rgba(244, 63, 130, 0.14)' },
      { radius: 140, width: 7, frac: minFrac, color: '#04c2c9', track: 'rgba(4, 194, 201, 0.14)' },
      { radius: 120, width: 9, frac: hrFrac, color: '#34d399', track: 'rgba(52, 211, 153, 0.14)' },
      { radius: 56, width: 2.5, frac: msFrac, color: 'rgba(241, 245, 249, 0.85)', track: 'rgba(255, 255, 255, 0.08)' }
    ];

    rings.forEach((ring) => {
      // Background track
      ctx.beginPath();
      ctx.arc(0, 0, ring.radius, 0, TWO_PI);
      ctx.strokeStyle = ring.track;
      ctx.lineWidth = ring.width;
      ctx.stroke();

      // Active trigonometric arc
      const endAngle = START_ANGLE + Math.max(0.002, ring.frac) * TWO_PI;
      ctx.beginPath();
      ctx.arc(0, 0, ring.radius, START_ANGLE, endAngle);
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = ring.width;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Luminous terminal point on arc head
      const hx = Math.cos(endAngle) * ring.radius;
      const hy = Math.sin(endAngle) * ring.radius;
      ctx.beginPath();
      ctx.arc(hx, hy, ring.width * 0.65, 0, TWO_PI);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    });

    // Polar-aligned hour numerals (1..12)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 18px system-ui, -apple-system, sans-serif';
    for (let n = 1; n <= 12; n++) {
      const theta = START_ANGLE + (n / 12) * TWO_PI;
      const x = Math.cos(theta) * 194;
      const y = Math.sin(theta) * 194;
      ctx.fillStyle = n === (hours % 12 || 12) ? '#04c2c9' : 'rgba(226, 232, 240, 0.72)';
      ctx.fillText(String(n), x, y);
    }

    // Center Digital Readout
    const pad = (v) => String(v).padStart(2, '0');
    const hrNum = this.use24Hour ? hours : hours % 12 || 12;
    const timeStr = `${pad(hrNum)}:${pad(minutes)}:${pad(seconds)}`;
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 20px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(timeStr, 0, -4);

    if (!this.use24Hour) {
      ctx.fillStyle = '#04c2c9';
      ctx.font = '700 11px system-ui, sans-serif';
      ctx.fillText(hours >= 12 ? 'PM' : 'AM', 0, 18);
    }

    // Formatted Date
    const dateStr = now.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
    ctx.fillStyle = 'rgba(148, 163, 184, 0.9)';
    ctx.font = '500 13px system-ui, sans-serif';
    ctx.fillText(dateStr, 0, 228);

    ctx.restore();

    if (this.onTelemetry) {
      this.onTelemetry({
        hrDeg: (hrFrac * 360).toFixed(1),
        minDeg: (minFrac * 360).toFixed(1),
        secDeg: (secFrac * 360).toFixed(1)
      });
    }
  }
}

// Bootstrap
const canvas = document.getElementById('clock-canvas');
const angleH = document.getElementById('angle-h');
const angleM = document.getElementById('angle-m');
const angleS = document.getElementById('angle-s');
const formatBtn = document.getElementById('btn-format');
const pauseBtn = document.getElementById('btn-pause');

const clock = new PolarClock(canvas, {
  onTelemetry: ({ hrDeg, minDeg, secDeg }) => {
    if (angleH) angleH.textContent = `${hrDeg}°`;
    if (angleM) angleM.textContent = `${minDeg}°`;
    if (angleS) angleS.textContent = `${secDeg}°`;
  }
});

let is24h = false;
formatBtn.addEventListener('click', () => {
  is24h = !is24h;
  clock.set24Hour(is24h);
  formatBtn.textContent = is24h ? '24-hour' : '12-hour';
  formatBtn.setAttribute('aria-pressed', String(is24h));
});

pauseBtn.addEventListener('click', () => {
  const paused = clock.togglePause();
  pauseBtn.textContent = paused ? 'Resume' : 'Freeze angles';
  pauseBtn.setAttribute('aria-pressed', String(paused));
});
