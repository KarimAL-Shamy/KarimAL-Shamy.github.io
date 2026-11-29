/**
 * @file filter-tabs.js
 * @description Emil Kowalski clip-path active-layer tab indicator + clean vanilla project filtering.
 * Replaces 29KB jQuery MixItUp with crisp synchronized clip-path transitions.
 */

export class FilterTabsController {
  constructor({ container, grid, itemSelector = '[data-filter-group]' }) {
    this.container = container;
    this.grid = grid;
    this.itemSelector = itemSelector;

    if (!this.container || !this.grid) return;

    this.baseButtons = Array.from(this.container.querySelectorAll('.filter-tabs-base [data-filter]'));
    this.activeOverlay = this.container.querySelector('.filter-tabs-active');
    this.activeId = this.baseButtons[0] ? this.baseButtons[0].dataset.filter : 'all';

    this._onClick = this._onClick.bind(this);
    this._syncClip = this._syncClip.bind(this);

    this._init();
  }

  _init() {
    this.container.addEventListener('click', this._onClick);

    if ('ResizeObserver' in window) {
      this.resizeObserver = new ResizeObserver(() => this._syncClip(false));
      this.resizeObserver.observe(this.container);
    }

    // Initial clip sync after fonts/layout settle
    requestAnimationFrame(() => this._syncClip(false));
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => this._syncClip(false));
    }
  }

  _onClick(e) {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    const filter = btn.dataset.filter;
    if (!filter || filter === this.activeId) return;

    this.activeId = filter;
    this._updateAria();
    this._syncClip(true);
    this._applyFilter(filter);
  }

  _updateAria() {
    this.baseButtons.forEach((btn) => {
      const active = btn.dataset.filter === this.activeId;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('is-active', active);
    });
  }

  _syncClip(animate = true) {
    if (!this.activeOverlay) return;
    const targetBtn = this.baseButtons.find((b) => b.dataset.filter === this.activeId) || this.baseButtons[0];
    if (!targetBtn) return;

    const totalWidth = this.container.offsetWidth;
    if (totalWidth <= 0) return;

    const left = targetBtn.offsetLeft;
    const right = Math.max(0, totalWidth - (left + targetBtn.offsetWidth));

    if (!animate) {
      this.activeOverlay.style.transition = 'none';
    } else {
      this.activeOverlay.style.transition = '';
    }
    this.activeOverlay.style.clipPath = `inset(0px ${right}px 0px ${left}px round var(--radius-pill, 999px))`;

    if (!animate) {
      void this.activeOverlay.offsetWidth;
      this.activeOverlay.style.transition = '';
    }
  }

  _applyFilter(filter) {
    const items = Array.from(this.grid.querySelectorAll(this.itemSelector));
    items.forEach((item) => {
      const group = item.getAttribute('data-filter-group');
      const matches = filter === 'all' || group === filter;
      item.hidden = !matches;
      item.classList.toggle('is-filtered-out', !matches);
    });
  }

  destroy() {
    this.container.removeEventListener('click', this._onClick);
    if (this.resizeObserver) this.resizeObserver.disconnect();
  }
}
