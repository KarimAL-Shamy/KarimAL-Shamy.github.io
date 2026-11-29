/**
 * @file app.js
 * @description Composition root & safe declarative DOM renderer for both portfolio previews.
 * Renders 100% of sections from the immutable PORTFOLIO_DATA Single Source of Truth,
 * then wires up every interactive controller with zero legacy dependencies.
 */

import { PORTFOLIO_DATA } from './data/portfolio-data.js';
import { SoundService } from './core/sound.js';
import { ThemeController } from './core/theme.js';
import { initClipboardButtons } from './core/clipboard.js';
import { HeroCanvas } from './components/hero-canvas.js';
import { TypedGreeting } from './components/typed-greeting.js';
import { NavigationController } from './components/navigation.js';
import { FilterTabsController } from './components/filter-tabs.js';
import { SkillsFilterController } from './components/skills-filter.js';
import { ProjectModal } from './components/project-modal.js';
import { CertificateDeck } from './components/cert-deck.js';

const ICONS = Object.freeze({
  github:
    '<svg class="icon-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>',
  external:
    '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
  eye:
    '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
  check:
    '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
  pin:
    '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  code:
    '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
  layers:
    '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
  brain:
    '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M3.6 9h16.8"/><path d="M3.6 15h16.8"/></svg>',
  wrench:
    '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  chip:
    '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>',
  speed:
    '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>',
  search:
    '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
  bulb:
    '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>',
  chart:
    '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>'
});

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderTraits(container) {
  if (!container) return;
  container.innerHTML = PORTFOLIO_DATA.traits
    .map(
      (t) => `
      <article class="trait-item">
        <div class="trait-icon" aria-hidden="true">${ICONS[t.icon] || ''}</div>
        <div class="trait-copy">
          <h3 class="trait-title">${escapeHtml(t.title)}</h3>
          <p class="trait-desc">${escapeHtml(t.description)}</p>
        </div>
      </article>`
    )
    .join('');
}

function renderSkills(barsContainer, filtersContainer, stackContainer) {
  if (filtersContainer) {
    filtersContainer.innerHTML = PORTFOLIO_DATA.skillFilters
      .map(
        (f, i) => `
        <button type="button" class="skill-filter-btn${i === 0 ? ' is-active' : ''}" data-skill-filter="${f.id}" aria-pressed="${i === 0}">
          ${escapeHtml(f.label)}
        </button>`
      )
      .join('');
  }

  if (barsContainer) {
    barsContainer.innerHTML = PORTFOLIO_DATA.coreSkills
      .map(
        (s) => `
        <div class="skill-row" data-skill-cats="${s.categories.join(' ')}">
          <div class="skill-row-head">
            <span class="skill-name">${escapeHtml(s.name)}</span>
            <span class="skill-level">${escapeHtml(s.level)}</span>
          </div>
          <div class="skill-track" role="progressbar" aria-label="${escapeHtml(s.name)}" aria-valuenow="${s.percent}" aria-valuemin="0" aria-valuemax="100">
            <div class="skill-fill" style="transform: scaleX(${s.percent / 100})"></div>
          </div>
        </div>`
      )
      .join('');
  }

  if (stackContainer) {
    stackContainer.innerHTML = PORTFOLIO_DATA.techStack
      .map(
        (group) => `
        <article class="stack-group">
          <h3 class="stack-group-title">
            <span class="stack-group-icon" aria-hidden="true">${ICONS[group.icon] || ''}</span>
            <span>${escapeHtml(group.title)}</span>
          </h3>
          <div class="stack-badges">
            ${group.items
              .map(
                (item) => `
              <span class="stack-badge" data-skill-cats="${item.category}">
                <i class="${escapeHtml(item.iconClass)}" aria-hidden="true"></i>
                <span>${escapeHtml(item.name)}</span>
              </span>`
              )
              .join('')}
          </div>
        </article>`
      )
      .join('');
  }
}

function renderProjects(filtersContainer, gridContainer, { layout = 'redesign' } = {}) {
  if (filtersContainer) {
    const buttonsHtml = PORTFOLIO_DATA.projectFilters
      .map(
        (f, i) => `
        <button type="button" class="filter-tab${i === 0 ? ' is-active' : ''}" data-filter="${f.id}" aria-pressed="${i === 0}">
          ${escapeHtml(f.label)}
        </button>`
      )
      .join('');

    const overlayHtml = PORTFOLIO_DATA.projectFilters
      .map(
        (f) => `<span class="filter-tab filter-tab--clone" aria-hidden="true">${escapeHtml(f.label)}</span>`
      )
      .join('');

    filtersContainer.innerHTML = `
      <div class="filter-tabs-base">${buttonsHtml}</div>
      <div class="filter-tabs-active" aria-hidden="true">${overlayHtml}</div>`;
  }

  if (gridContainer) {
    gridContainer.innerHTML = PORTFOLIO_DATA.projects
      .map((p) => {
        const featuredClass = layout === 'redesign' && p.featured ? ' project-card--featured' : '';
        return `
        <article class="project-card${featuredClass}" data-filter-group="${p.filterGroup}">
          <div class="project-media" data-project-open="${p.id}" role="button" tabindex="0" aria-label="View details for ${escapeHtml(p.title)}">
            <img src="${p.thumb}" alt="${escapeHtml(p.title)} screenshot" loading="lazy" />
            <span class="project-media-hint">View details</span>
          </div>
          <div class="project-body">
            <div class="project-top-meta">
              <span class="project-category">${escapeHtml(p.categoryLabel)}</span>
              <span class="project-lang">
                <span class="lang-dot" style="background:${p.langColor}" aria-hidden="true"></span>
                <span>${escapeHtml(p.language)}</span>
              </span>
            </div>
            <h3 class="project-title">
              <button type="button" class="project-title-btn" data-project-open="${p.id}">${escapeHtml(p.shortTitle)}</button>
            </h3>
            <p class="project-summary">${escapeHtml(p.summary)}</p>
            <div class="project-tags">
              ${p.tags.map((t) => `<span class="project-tag">${escapeHtml(t)}</span>`).join('')}
            </div>
            <div class="project-actions">
              ${
                p.demoUrl
                  ? `<a href="${p.demoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm"><span>Live demo</span>${ICONS.external}</a>`
                  : `<button type="button" class="btn btn-primary btn-sm" data-project-open="${p.id}"><span>Project details</span></button>`
              }
              ${
                p.codeUrl
                  ? `<a href="${p.codeUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">${ICONS.github}<span>Code</span></a>`
                  : `<a href="${p.visitUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm"><span>Team site</span>${ICONS.external}</a>`
              }
            </div>
          </div>
        </article>`;
      })
      .join('');
  }
}

function renderExperience(container, { layout = 'redesign' } = {}) {
  if (!container) return;
  container.innerHTML = PORTFOLIO_DATA.experience
    .map((exp, idx) => {
      const sideClass = layout === 'refined' ? (idx % 2 === 0 ? ' exp-item--left' : ' exp-item--right') : '';
      return `
      <article class="exp-item${sideClass}" style="--exp-accent: ${exp.accent}">
        <div class="exp-rail">
          <div class="exp-logo-box${exp.logoPadding ? ' is-padded' : ''}">
            <img src="${exp.logo}" alt="${escapeHtml(exp.company)} logo" loading="lazy" />
          </div>
          <div class="exp-rail-meta">
            <div class="exp-company">${escapeHtml(exp.company)}</div>
            <div class="exp-period">${escapeHtml(exp.period)}</div>
            <div class="exp-location">${ICONS.pin}<span>${escapeHtml(exp.location)}</span></div>
          </div>
        </div>
        <div class="exp-content">
          <div class="exp-header">
            <h3 class="exp-role">${escapeHtml(exp.role)}</h3>
            ${exp.badge ? `<span class="exp-badge">${escapeHtml(exp.badge)}</span>` : ''}
          </div>
          <div class="exp-tags">
            ${exp.tags.map((t) => `<span class="exp-tag">${escapeHtml(t)}</span>`).join('')}
          </div>
          <ul class="exp-bullets">
            ${exp.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
          </ul>
        </div>
      </article>`;
    })
    .join('');
}

function renderCertificates(deckContainer) {
  if (!deckContainer) return;
  deckContainer.innerHTML = PORTFOLIO_DATA.certificates
    .map(
      (cert, idx) => `
      <article class="cert-card" data-cert-card="${idx}" role="group" aria-roledescription="slide" aria-label="${escapeHtml(cert.course)} (${idx + 1} of ${PORTFOLIO_DATA.certificates.length})">
        <div class="cert-img-wrap">
          <img src="${cert.image}" alt="${escapeHtml(cert.title)} certificate" loading="lazy" draggable="false" />
          <div class="cert-img-scrim" aria-hidden="true">
            <span>View certificate</span>
          </div>
        </div>
        <div class="cert-body">
          <div class="cert-meta">
            <span class="cert-issuer">${ICONS.check}<span>${escapeHtml(cert.issuer)}</span></span>
            <span class="cert-date">${escapeHtml(cert.date)}</span>
          </div>
          <h3 class="cert-title">${escapeHtml(cert.title)}</h3>
          <div class="cert-course">${escapeHtml(cert.course)}</div>
          <div class="cert-tags">
            ${cert.tags.map((t) => `<span class="cert-tag">${escapeHtml(t)}</span>`).join('')}
          </div>
          <button type="button" class="cert-view-btn">
            ${ICONS.eye}<span>View certificate</span>
          </button>
        </div>
      </article>`
    )
    .join('');
}

function initMicroInteractions() {
  const hand = document.querySelector('.waving-hand');
  if (hand) {
    let handTimer = null;
    hand.addEventListener('click', () => {
      hand.classList.remove('is-burst');
      void hand.offsetWidth;
      hand.classList.add('is-burst');
      clearTimeout(handTimer);
      handTimer = setTimeout(() => {
        hand.classList.remove('is-burst');
      }, 1550);
    });
  }

  const avatar = document.querySelector('.bio-avatar');
  if (avatar) {
    let avatarTimer = null;
    avatar.addEventListener('click', () => {
      avatar.classList.remove('is-spinning');
      void avatar.offsetWidth;
      avatar.classList.add('is-spinning');
      clearTimeout(avatarTimer);
      avatarTimer = setTimeout(() => {
        avatar.classList.remove('is-spinning');
      }, 650);
    });
  }
}

/**
 * Bootstraps the portfolio page for a given theme preset.
 */
export function bootPortfolio({
  layout = 'redesign',
  canvasMode = 'signal-grid',
  lightThemeColor = '#F3F5F8',
  darkThemeColor = '#0D1321',
  storageKey = 'portfolio-preview-theme'
} = {}) {
  // 1. Render data-driven sections
  renderTraits(document.querySelector('[data-render-traits]'));
  renderSkills(
    document.querySelector('[data-render-skills-bars]'),
    document.querySelector('[data-render-skills-filters]'),
    document.querySelector('[data-render-tech-stack]')
  );
  renderProjects(
    document.querySelector('[data-render-project-filters]'),
    document.querySelector('[data-render-projects-grid]'),
    { layout }
  );
  renderExperience(document.querySelector('[data-render-experience]'), { layout });
  renderCertificates(document.querySelector('[data-cert-deck]'));

  // 2. Wire core services
  const sound = new SoundService();
  const theme = new ThemeController({
    button: document.querySelector('[data-theme-toggle]'),
    lightThemeColor,
    darkThemeColor,
    storageKey
  });
  initClipboardButtons(document, sound);
  initMicroInteractions();

  // 3. Wire interactive components
  const heroCanvas = new HeroCanvas(document.querySelector('[data-hero-canvas]'), {
    mode: canvasMode,
    observeTarget: document.getElementById('home')
  });

  const greeting = new TypedGreeting(
    document.querySelector('[data-typed-greeting]'),
    PORTFOLIO_DATA.profile.greetings
  );

  const navEl = document.querySelector('[data-nav]');
  const derivedSectionIds = navEl
    ? Array.from(navEl.querySelectorAll('[data-nav-target]')).map((el) => el.getAttribute('data-nav-target'))
    : ['home', 'projects', 'experience', 'about', 'certificates', 'contact'];

  const nav = new NavigationController({
    nav: navEl,
    menuToggle: document.querySelector('[data-menu-toggle]'),
    drawer: document.querySelector('[data-nav-drawer]'),
    sectionIds: derivedSectionIds
  });

  const filterTabs = new FilterTabsController({
    container: document.querySelector('[data-render-project-filters]'),
    grid: document.querySelector('[data-render-projects-grid]')
  });

  const skillsFilter = new SkillsFilterController({
    root: document.getElementById('about')
  });

  const projectModal = new ProjectModal({
    modalEl: document.querySelector('[data-project-modal]'),
    projects: PORTFOLIO_DATA.projects,
    sound
  });

  const certDeck = new CertificateDeck({
    stageEl: document.querySelector('[data-cert-stage]'),
    certificates: PORTFOLIO_DATA.certificates,
    lightboxEl: document.querySelector('[data-cert-lightbox]'),
    sound
  });

  // Keyboard activation for [role="button"] card triggers
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const trigger = e.target.closest('[data-project-open][role="button"]');
    if (trigger) {
      e.preventDefault();
      projectModal.open(trigger.getAttribute('data-project-open'), trigger);
    }
  });

  // Expose debug handle for automated verification
  window.__PORTFOLIO__ = {
    layout,
    theme,
    heroCanvas,
    greeting,
    nav,
    filterTabs,
    skillsFilter,
    projectModal,
    certDeck
  };
}
