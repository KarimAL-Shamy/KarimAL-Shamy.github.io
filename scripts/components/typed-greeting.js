/**
 * @file typed-greeting.js
 * @description Lightweight multilingual greeting cycler replacing 33KB Typed.js.
 * Respects prefers-reduced-motion and pauses when tab is backgrounded.
 */

export class TypedGreeting {
  constructor(element, strings, { typeMs = 85, deleteMs = 45, holdMs = 1400, startDelayMs = 400 } = {}) {
    this.el = element;
    this.strings = strings;
    this.typeMs = typeMs;
    this.deleteMs = deleteMs;
    this.holdMs = holdMs;
    this.startDelayMs = startDelayMs;

    this.index = 0;
    this.charIndex = 0;
    this.isDeleting = false;
    this.timer = null;

    if (!this.el || !this.strings || !this.strings.length) return;

    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      this.el.textContent = this.strings[0];
      return;
    }

    this._onVisibility = this._onVisibility.bind(this);
    document.addEventListener('visibilitychange', this._onVisibility);
    this.timer = setTimeout(() => this._step(), this.startDelayMs);
  }

  _onVisibility() {
    if (document.hidden) {
      clearTimeout(this.timer);
      this.timer = null;
    } else if (!this.timer) {
      this.timer = setTimeout(() => this._step(), 300);
    }
  }

  _step() {
    const current = this.strings[this.index];
    if (!this.isDeleting) {
      this.charIndex++;
      this.el.textContent = current.slice(0, this.charIndex);
      if (this.charIndex >= current.length) {
        this.isDeleting = true;
        this.timer = setTimeout(() => this._step(), this.holdMs);
        return;
      }
      this.timer = setTimeout(() => this._step(), this.typeMs);
    } else {
      this.charIndex--;
      this.el.textContent = current.slice(0, this.charIndex);
      if (this.charIndex <= 0) {
        this.isDeleting = false;
        this.index = (this.index + 1) % this.strings.length;
        this.timer = setTimeout(() => this._step(), 260);
        return;
      }
      this.timer = setTimeout(() => this._step(), this.deleteMs);
    }
  }

  destroy() {
    clearTimeout(this.timer);
    document.removeEventListener('visibilitychange', this._onVisibility);
  }
}
