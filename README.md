# Karim Hassan — Computer Engineering Portfolio

[![Live Site](https://img.shields.io/badge/Live-Demo-04c2c9?style=for-the-badge&logo=github)](https://karimal-shamy.github.io/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0077B5?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/karim-hassan-ab6860188/)

Zero-build, dependency-free personal portfolio built with **Semantic HTML5**, **Modular CSS3**, and **Vanilla ES Modules**. Showcases cloud data engineering, full-stack software architecture, embedded robotics, verified credentials, and four interactive algorithmic web applications.

---

## Architecture & Engineering Principles

- **Zero Legacy Runtime Dependencies**: No jQuery, MixItUp, Waypoints, Pt.js, Typed.js, or p5.js — deploys straight to GitHub Pages with zero build step.
- **Single Source of Truth**: Immutable frozen content model in [`scripts/data/portfolio-data.js`](scripts/data/portfolio-data.js) drives every section declaratively.
- **Fluid Spring Physics (`scripts/core/spring.js`)**: Interruptible spring solver parameterized by Apple's `(dampingRatio, response)` model with pointer velocity handoff, exponential momentum projection, and boundary rubber-banding.
- **Motion Discipline (`style/base.css`)**: Sanctioned custom easing curves (`--ease-out`, `--ease-in-out`, `--ease-drawer`), instant `:active` tactile press feedback, synchronized `clip-path: inset(...)` filter tabs, `scale(0.96)` modal entry, and strict `@media (hover: hover) and (pointer: fine)` hover gating.
- **Mobile-Native Platform Layer**: `100svh` hero / `100dvh` app shells, `viewport-fit=cover` + `env(safe-area-inset-*)`, dynamic light/dark `<meta name="theme-color">`, `touch-action: manipulation` on controls, `pan-y` on carousels, and `overscroll-behavior: contain` inside modals.
- **Accessibility (WCAG 2.1 AA)**: WAI-ARIA dialog and carousel semantics, modal focus trapping + restoration, keyboard navigation, `prefers-reduced-motion`, and `prefers-reduced-transparency` compliance.

---

## Interactive Live Demos

| Project | Path | Engineering Highlights |
| --- | --- | --- |
| **Pathfinding & Search Visualizer** | [`projects/pathfinding/`](projects/pathfinding/index.html) | A* (A2) & BFS (A1) with Binary Min-Heap, multi-size agent footprints (1×1, 2×2, 3×3), precomputed cardinal connectedness sectors, unified Pointer Events, translucent floating panels, and live telemetry HUD. |
| **Sorting Visualizer** | [`projects/sorting/`](projects/sorting/index.html) | Pure ES generator implementations of Bubble, Selection, Insertion, Merge, Quick, and Heap sort with pausable/cancellable `rAF` playback, GPU `scaleY` bars, and live comparisons/writes telemetry. |
| **Dynamic Mathematical Clock** | [`projects/clock/`](projects/clock/index.html) | Zero-dependency HiDPI Canvas2D trigonometric polar clock with smooth radial trajectories, 12h/24h toggle, pause-to-inspect mode, and live polar angle telemetry (`θ`). |
| **Tic Tac Toe** | [`projects/tictactoe/`](projects/tictactoe/index.html) | Pure OOP `TicTacToeEngine` with Local 2-Player and Unbeatable Minimax AI modes, arrow-key board navigation, and accessible win/draw dialogs. |

---

## Directory Structure

```plaintext
Portfolio-Website/
├── index.html
├── README.md
├── Resume/
│   └── Resume_Karim.pdf
├── style/
│   ├── base.css                 # Motion tokens, mobile-native baseline, modal & 3D deck mechanics
│   └── portfolio.css            # Midnight & Cyan theme tokens and responsive layouts
├── scripts/
│   ├── app.js                   # Composition root & safe declarative renderer
│   ├── data/
│   │   └── portfolio-data.js    # Immutable Single Source of Truth content model
│   ├── core/
│   │   ├── spring.js            # Spring solver, velocity tracker, momentum projection, rubber-banding
│   │   ├── sound.js             # Synthesized Web Audio micro-feedback
│   │   ├── theme.js             # System-aware light/dark toggle + dynamic theme-color meta
│   │   └── clipboard.js         # Async Clipboard API with fallback
│   └── components/
│       ├── hero-canvas.js       # Zero-dependency Canvas2D interactive geometric network
│       ├── typed-greeting.js    # Lightweight multilingual greeting cycler
│       ├── navigation.js        # IntersectionObserver scroll-spy & mobile drawer
│       ├── filter-tabs.js       # Clip-path synchronized category filter tabs
│       ├── skills-filter.js     # Interactive skill domain filter
│       ├── project-modal.js     # Accessible modal + spring swipe screenshot carousel
│       └── cert-deck.js         # Interruptible spring-physics 3D fanned certificate deck & lightbox
└── projects/
    ├── pathfinding/
    ├── sorting/
    ├── clock/
    └── tictactoe/
```

---

## Running Locally

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser (note: ES modules require serving over HTTP rather than `file://`).

---

## Author

**Karim Hassan** — Computer Engineering, Memorial University of Newfoundland  
[GitHub](https://github.com/KarimAL-Shamy) · [LinkedIn](https://www.linkedin.com/in/karim-hassan-ab6860188/) · [Kshassan@mun.ca](mailto:Kshassan@mun.ca)
