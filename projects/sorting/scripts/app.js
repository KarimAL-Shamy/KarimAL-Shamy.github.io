/**
 * @file app.js
 * @description Interactive Sorting Visualizer Controller.
 * Drives pure generator steps via requestAnimationFrame with live pause/resume,
 * instant cancellation, live speed changes, and GPU-accelerated scaleY bars.
 */

import { ALGORITHMS } from './algorithms.js';

class SortingVisualizerApp {
  constructor() {
    this.stageEl = document.getElementById('array-stage');
    this.algoGroupEl = document.getElementById('algo-buttons');
    this.sizeInput = document.getElementById('input-size');
    this.sizeValueEl = document.getElementById('size-value');
    this.speedInput = document.getElementById('input-speed');
    this.speedValueEl = document.getElementById('speed-value');

    this.playBtn = document.getElementById('btn-play');
    this.shuffleBtn = document.getElementById('btn-shuffle');
    this.stopBtn = document.getElementById('btn-stop');

    this.statAlgoEl = document.getElementById('stat-algo');
    this.statTimeEl = document.getElementById('stat-complexity');
    this.statComparisonsEl = document.getElementById('stat-comparisons');
    this.statWritesEl = document.getElementById('stat-writes');
    this.statStatusEl = document.getElementById('stat-status');

    this.selectedAlgo = 'quick';
    this.values = [];
    this.barEls = [];
    this.sortedIndices = new Set();
    this.activeCompare = [];
    this.activeWrite = [];

    this.generator = null;
    this.isRunning = false;
    this.isPaused = false;
    this.rafId = null;
    this.stepAccumulator = 0;
    this.lastFrameTime = 0;
    this.comparisons = 0;
    this.writes = 0;

    this._tick = this._tick.bind(this);
    this._init();
  }

  _init() {
    this._renderAlgoButtons();
    this._bindEvents();
    this._selectAlgorithm(this.selectedAlgo);
    this.generateArray();
  }

  _renderAlgoButtons() {
    this.algoGroupEl.replaceChildren();
    Object.values(ALGORITHMS).forEach((algo) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'algo-pill';
      btn.dataset.algo = algo.id;
      btn.textContent = algo.shortName;
      btn.addEventListener('click', () => {
        this._selectAlgorithm(algo.id);
        if (this.isRunning) {
          this.stop();
          this.start();
        }
      });
      this.algoGroupEl.appendChild(btn);
    });
  }

  _selectAlgorithm(id) {
    if (!ALGORITHMS[id]) return;
    this.selectedAlgo = id;
    const meta = ALGORITHMS[id];

    Array.from(this.algoGroupEl.children).forEach((btn) => {
      const active = btn.dataset.algo === id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    this.statAlgoEl.textContent = meta.name;
    this.statTimeEl.textContent = `${meta.timeAvg} · Space ${meta.space}`;
  }

  _bindEvents() {
    this.sizeInput.addEventListener('input', () => {
      this.sizeValueEl.textContent = this.sizeInput.value;
      this.stop();
      this.generateArray();
    });

    this.speedInput.addEventListener('input', () => {
      this.speedValueEl.textContent = `${this.speedInput.value}×`;
    });

    this.shuffleBtn.addEventListener('click', () => {
      this.stop();
      this.generateArray();
    });

    this.playBtn.addEventListener('click', () => {
      if (!this.isRunning) {
        this.start();
      } else if (this.isPaused) {
        this.resume();
      } else {
        this.pause();
      }
    });

    this.stopBtn.addEventListener('click', () => {
      this.stop();
      this._resetVisualState();
    });

    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        this.playBtn.click();
      } else if (e.code === 'KeyN') {
        this.shuffleBtn.click();
      }
    });
  }

  generateArray() {
    const count = Number(this.sizeInput.value) || 64;
    this.sizeValueEl.textContent = String(count);
    this.speedValueEl.textContent = `${this.speedInput.value}×`;

    this.values = Array.from({ length: count }, () => Math.floor(Math.random() * 92) + 8);
    this.sortedIndices.clear();
    this.comparisons = 0;
    this.writes = 0;

    const fragment = document.createDocumentFragment();
    this.barEls = this.values.map((val) => {
      const bar = document.createElement('div');
      bar.className = 'sort-bar';
      bar.style.transform = `scaleY(${(val / 100).toFixed(4)})`;
      fragment.appendChild(bar);
      return bar;
    });

    this.stageEl.replaceChildren(fragment);
    this._updateTelemetry('Ready');
    this._syncButtons();
  }

  _resetVisualState() {
    this.sortedIndices.clear();
    this.activeCompare = [];
    this.activeWrite = [];
    this.comparisons = 0;
    this.writes = 0;
    this.barEls.forEach((bar, i) => {
      bar.dataset.state = 'idle';
      bar.style.transform = `scaleY(${(this.values[i] / 100).toFixed(4)})`;
    });
    this._updateTelemetry('Ready');
    this._syncButtons();
  }

  start() {
    this.stop();
    this.sortedIndices.clear();
    this.comparisons = 0;
    this.writes = 0;
    this.barEls.forEach((b) => (b.dataset.state = 'idle'));

    const algo = ALGORITHMS[this.selectedAlgo];
    this.generator = algo.run(this.values);
    this.isRunning = true;
    this.isPaused = false;
    this.stepAccumulator = 0;
    this.lastFrameTime = performance.now();

    this._updateTelemetry('Sorting');
    this._syncButtons();
    this.rafId = requestAnimationFrame(this._tick);
  }

  pause() {
    if (!this.isRunning || this.isPaused) return;
    this.isPaused = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this._updateTelemetry('Paused');
    this._syncButtons();
  }

  resume() {
    if (!this.isRunning || !this.isPaused) return;
    this.isPaused = false;
    this.lastFrameTime = performance.now();
    this._updateTelemetry('Sorting');
    this._syncButtons();
    this.rafId = requestAnimationFrame(this._tick);
  }

  stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.generator = null;
    this.isRunning = false;
    this.isPaused = false;
    this._syncButtons();
  }

  _stepsPerSecond() {
    const speed = Number(this.speedInput.value) || 4;
    // Exponential curve from smooth study speed (~12 ops/s) to crisp turbo (~420 ops/s)
    const table = [0, 14, 38, 85, 175, 360, 720];
    return table[Math.min(table.length - 1, Math.max(1, speed))];
  }

  _tick(now) {
    if (!this.isRunning || this.isPaused || !this.generator) return;
    const dt = Math.min((now - this.lastFrameTime) / 1000, 0.05);
    this.lastFrameTime = now;

    this.stepAccumulator += dt * this._stepsPerSecond();
    const stepsToRun = Math.min(40, Math.floor(this.stepAccumulator));
    this.stepAccumulator -= stepsToRun;

    // Clear prior transient highlights
    this._clearTransientStates();

    let finished = false;
    for (let s = 0; s < stepsToRun; s++) {
      const next = this.generator.next();
      if (next.done) {
        finished = true;
        break;
      }
      this._applyStep(next.value);
    }

    this._updateTelemetry(finished ? 'Sorted' : 'Sorting');

    if (finished) {
      this._clearTransientStates();
      this.barEls.forEach((b) => (b.dataset.state = 'sorted'));
      this.stop();
      return;
    }

    this.rafId = requestAnimationFrame(this._tick);
  }

  _clearTransientStates() {
    for (const idx of this.activeCompare) {
      if (this.barEls[idx]) {
        this.barEls[idx].dataset.state = this.sortedIndices.has(idx) ? 'sorted' : 'idle';
      }
    }
    for (const idx of this.activeWrite) {
      if (this.barEls[idx]) {
        this.barEls[idx].dataset.state = this.sortedIndices.has(idx) ? 'sorted' : 'idle';
      }
    }
    this.activeCompare = [];
    this.activeWrite = [];
  }

  _applyStep(step) {
    if (step.type === 'compare') {
      this.comparisons++;
      this.activeCompare = step.indices;
      step.indices.forEach((i) => {
        if (this.barEls[i]) this.barEls[i].dataset.state = 'compare';
      });
    } else if (step.type === 'swap') {
      this.writes += 2;
      const [i, j] = step.indices;
      const [vi, vj] = step.values;
      this.values[i] = vi;
      this.values[j] = vj;
      if (this.barEls[i]) {
        this.barEls[i].style.transform = `scaleY(${(vi / 100).toFixed(4)})`;
        this.barEls[i].dataset.state = 'write';
      }
      if (this.barEls[j]) {
        this.barEls[j].style.transform = `scaleY(${(vj / 100).toFixed(4)})`;
        this.barEls[j].dataset.state = 'write';
      }
      this.activeWrite = [i, j];
    } else if (step.type === 'overwrite') {
      this.writes++;
      const { index, value } = step;
      this.values[index] = value;
      if (this.barEls[index]) {
        this.barEls[index].style.transform = `scaleY(${(value / 100).toFixed(4)})`;
        this.barEls[index].dataset.state = 'write';
      }
      this.activeWrite = [index];
    } else if (step.type === 'sorted') {
      step.indices.forEach((i) => {
        this.sortedIndices.add(i);
        if (this.barEls[i]) this.barEls[i].dataset.state = 'sorted';
      });
    }
  }

  _updateTelemetry(status) {
    this.statComparisonsEl.textContent = this.comparisons.toLocaleString();
    this.statWritesEl.textContent = this.writes.toLocaleString();
    this.statStatusEl.textContent = status;
    this.statStatusEl.dataset.status = status.toLowerCase();
  }

  _syncButtons() {
    if (!this.isRunning) {
      this.playBtn.textContent = 'Start sort';
    } else if (this.isPaused) {
      this.playBtn.textContent = 'Resume';
    } else {
      this.playBtn.textContent = 'Pause';
    }
    this.stopBtn.disabled = !this.isRunning;
  }
}

new SortingVisualizerApp();
