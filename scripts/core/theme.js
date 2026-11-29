/**
 * @file theme.js
 * @description System-aware light/dark theme controller with persistent storage,
 * ARIA switch synchronization, and live <meta name="theme-color"> updates for mobile chrome.
 */

export class ThemeController {
  constructor({ button, lightThemeColor, darkThemeColor, storageKey = 'theme' }) {
    this.button = button;
    this.lightThemeColor = lightThemeColor;
    this.darkThemeColor = darkThemeColor;
    this.storageKey = storageKey;
    this.mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    this._onToggle = this._onToggle.bind(this);
    this._onSystemChange = this._onSystemChange.bind(this);

    this._init();
  }

  _init() {
    let saved = null;
    try {
      const forced = new URLSearchParams(window.location.search).get('theme');
      if (forced === 'light' || forced === 'dark') {
        saved = forced;
      } else {
        saved = localStorage.getItem(this.storageKey);
      }
    } catch {
      // Storage unavailable
    }

    const initialTheme = saved || (this.mediaQuery && this.mediaQuery.matches ? 'dark' : 'light');
    this.apply(initialTheme, false);

    if (this.button) {
      this.button.addEventListener('click', this._onToggle);
    }
    if (this.mediaQuery && this.mediaQuery.addEventListener) {
      this.mediaQuery.addEventListener('change', this._onSystemChange);
    }
  }

  _onToggle() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    this.apply(isDark ? 'light' : 'dark', true);
  }

  _onSystemChange(e) {
    try {
      if (localStorage.getItem(this.storageKey)) return;
    } catch {
      // Ignore
    }
    this.apply(e.matches ? 'dark' : 'light', false);
  }

  apply(theme, persist = false) {
    const isDark = theme === 'dark';
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark-theme', isDark);

    if (this.button) {
      this.button.setAttribute('aria-checked', String(isDark));
      this.button.setAttribute('title', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    }

    // Update browser status-bar theme color dynamically (mobile-native rule 10)
    let meta = document.querySelector('meta[name="theme-color"]:not([media])');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = isDark ? this.darkThemeColor : this.lightThemeColor;

    if (persist) {
      try {
        localStorage.setItem(this.storageKey, theme);
      } catch {
        // Storage unavailable
      }
    }
  }

  destroy() {
    if (this.button) this.button.removeEventListener('click', this._onToggle);
    if (this.mediaQuery && this.mediaQuery.removeEventListener) {
      this.mediaQuery.removeEventListener('change', this._onSystemChange);
    }
  }
}
