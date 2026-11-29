/**
 * @file navigation.js
 * @description Scroll-spy navigation via IntersectionObserver, translucent header state,
 * smooth anchor scrolling, and accessible mobile menu drawer.
 */

export class NavigationController {
  constructor({ nav, menuToggle, drawer, sectionIds = [] }) {
    this.nav = nav;
    this.menuToggle = menuToggle;
    this.drawer = drawer;
    this.sectionIds = sectionIds;
    this.navLinks = nav ? Array.from(nav.querySelectorAll('[data-nav-target]')) : [];
    this.isScrolled = false;

    this._onClick = this._onClick.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onScroll = this._onScroll.bind(this);

    if (this.nav) this._init();
  }

  _init() {
    document.addEventListener('click', this._onClick);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('scroll', this._onScroll, { passive: true });

    this._onScroll();
    this._initScrollSpy();
  }

  _initScrollSpy() {
    if (!('IntersectionObserver' in window) || !this.sectionIds.length) return;

    const visibleRatios = new Map();
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleRatios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        let bestId = null;
        let bestRatio = 0;
        for (const id of this.sectionIds) {
          const ratio = visibleRatios.get(id) || 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        if (bestId) this.setActive(bestId);
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0, 0.1, 0.25, 0.5, 0.75] }
    );

    this.sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) this.observer.observe(el);
    });
  }

  _onScroll() {
    const scrolled = window.scrollY > 24;
    if (scrolled !== this.isScrolled) {
      this.isScrolled = scrolled;
      this.nav.dataset.scrolled = String(scrolled);
    }

    // Highlight contact when reaching page bottom
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48) {
      this.setActive(this.sectionIds[this.sectionIds.length - 1]);
    }
  }

  _onClick(e) {
    if (this.menuToggle && (e.target === this.menuToggle || this.menuToggle.contains(e.target))) {
      e.preventDefault();
      this.toggleDrawer();
      return;
    }

    const link = e.target.closest('[data-scroll-to], [data-nav-target]');
    if (link) {
      const targetId = link.getAttribute('data-nav-target') || link.getAttribute('data-scroll-to');
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (targetEl) {
        e.preventDefault();
        this.closeDrawer();
        this.setActive(targetId);
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        targetEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        return;
      }
    }

    if (this.isDrawerOpen() && !this.nav.contains(e.target)) {
      this.closeDrawer();
    }
  }

  _onKeyDown(e) {
    if (e.key === 'Escape' && this.isDrawerOpen()) {
      this.closeDrawer();
      if (this.menuToggle) this.menuToggle.focus();
    }
  }

  isDrawerOpen() {
    return Boolean(this.drawer && this.drawer.dataset.open === 'true');
  }

  toggleDrawer() {
    if (!this.drawer) return;
    const next = !this.isDrawerOpen();
    this.drawer.dataset.open = String(next);
    if (this.menuToggle) this.menuToggle.setAttribute('aria-expanded', String(next));
  }

  closeDrawer() {
    if (!this.drawer) return;
    this.drawer.dataset.open = 'false';
    if (this.menuToggle) this.menuToggle.setAttribute('aria-expanded', 'false');
  }

  setActive(id) {
    this.navLinks.forEach((link) => {
      const match = link.getAttribute('data-nav-target') === id;
      link.classList.toggle('is-active', match);
      if (match) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  destroy() {
    document.removeEventListener('click', this._onClick);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('scroll', this._onScroll);
    if (this.observer) this.observer.disconnect();
  }
}
