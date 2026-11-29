/**
 * @file skills-filter.js
 * @description Interactive category filter for core skills and technical stack ecosystem.
 */

export class SkillsFilterController {
  constructor({ root }) {
    this.root = root;
    if (!this.root) return;

    this.buttons = Array.from(this.root.querySelectorAll('[data-skill-filter]'));
    this.targets = Array.from(this.root.querySelectorAll('[data-skill-cats]'));

    this._onClick = this._onClick.bind(this);
    this.root.addEventListener('click', this._onClick);
  }

  _onClick(e) {
    const btn = e.target.closest('[data-skill-filter]');
    if (!btn) return;
    const filter = btn.getAttribute('data-skill-filter');

    this.buttons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });

    this.targets.forEach((el) => {
      if (filter === 'all') {
        el.classList.remove('is-dimmed', 'is-highlighted');
        return;
      }
      const cats = (el.getAttribute('data-skill-cats') || '').split(/\s+/);
      const match = cats.includes(filter);
      el.classList.toggle('is-highlighted', match);
      el.classList.toggle('is-dimmed', !match);
    });
  }

  destroy() {
    this.root.removeEventListener('click', this._onClick);
  }
}
