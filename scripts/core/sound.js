/**
 * @file sound.js
 * @description Subtle Web Audio micro-feedback triggered only on causal physical moments
 * (card snap, swipe commit, copy confirm). Respects autoplay policies via lazy init.
 */

const SOUND_PRESETS = Object.freeze({
  swipe: Object.freeze({ type: 'sine', startFreq: 260, endFreq: 120, duration: 0.14, gain: 0.045 }),
  snap: Object.freeze({ type: 'triangle', startFreq: 185, endFreq: 255, duration: 0.07, gain: 0.04 }),
  tick: Object.freeze({ type: 'sine', startFreq: 440, endFreq: 310, duration: 0.05, gain: 0.03 })
});

export class SoundService {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  _ensureContext() {
    if (!this.enabled) return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  play(name) {
    const spec = SOUND_PRESETS[name];
    if (!spec) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = spec.type;
      osc.frequency.setValueAtTime(spec.startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(spec.endFreq, now + spec.duration);

      gain.gain.setValueAtTime(spec.gain, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + spec.duration);

      osc.start(now);
      osc.stop(now + spec.duration);
    } catch {
      // Fail silently if audio hardware blocks playback
    }
  }
}
