/**
 * @file spring.js
 * @description Apple-inspired spring solver, momentum projection, and rubber-banding.
 *
 * Implements Apple WWDC "Designing Fluid Interfaces" math:
 * - Designer parameters (dampingRatio, response) mapped to analytical/substepped spring dynamics
 * - Velocity handoff & seamless mid-flight interruption (preserves live velocity on retarget)
 * - Exponential momentum projection: (v / 1000) * d / (1 - d)
 * - Progressive boundary rubber-banding
 */

/**
 * Projects final resting displacement from release velocity (px/s).
 * @param {number} initialVelocityPxPerSec
 * @param {number} decelerationRate 0.998 (iOS normal) or 0.99 (snappier)
 * @returns {number} projected offset in px
 */
export function projectMomentum(initialVelocityPxPerSec, decelerationRate = 0.992) {
  return ((initialVelocityPxPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

/**
 * Progressive rubber-band resistance past a natural boundary.
 * @param {number} overshoot Distance past the edge (px)
 * @param {number} dimension Reference dimension (px)
 * @param {number} constant Resistance factor (0.55 is Apple's default)
 * @returns {number} damped displacement
 */
export function rubberband(overshoot, dimension, constant = 0.55) {
  if (dimension <= 0) return 0;
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

/**
 * Tracks a short rolling window of pointer samples to compute clean release velocity (px/s).
 */
export class VelocityTracker {
  constructor(windowMs = 90) {
    this.windowMs = windowMs;
    this.samples = [];
  }

  reset() {
    this.samples.length = 0;
  }

  add(x, y, time = performance.now()) {
    this.samples.push({ x, y, t: time });
    const cutoff = time - this.windowMs;
    while (this.samples.length > 2 && this.samples[0].t < cutoff) {
      this.samples.shift();
    }
  }

  /**
   * Returns release velocity in pixels per second.
   */
  getVelocity() {
    if (this.samples.length < 2) return { vx: 0, vy: 0 };
    const first = this.samples[0];
    const last = this.samples[this.samples.length - 1];
    const dtSec = Math.max((last.t - first.t) / 1000, 0.004);
    return {
      vx: (last.x - first.x) / dtSec,
      vy: (last.y - first.y) / dtSec
    };
  }
}

/**
 * Independent 1D Spring channel parameterized by Apple's (dampingRatio, response).
 * Can be retargeted mid-flight without losing velocity.
 */
export class SpringValue {
  constructor(initial = 0, { dampingRatio = 1.0, response = 0.38, precision = 0.05 } = {}) {
    this.value = initial;
    this.target = initial;
    this.velocity = 0;
    this.dampingRatio = dampingRatio;
    this.response = response;
    this.precision = precision;
  }

  setParams({ dampingRatio, response } = {}) {
    if (typeof dampingRatio === 'number') this.dampingRatio = dampingRatio;
    if (typeof response === 'number') this.response = Math.max(0.05, response);
  }

  snap(value) {
    this.value = value;
    this.target = value;
    this.velocity = 0;
  }

  setTarget(target, velocityOverride = null) {
    this.target = target;
    if (typeof velocityOverride === 'number') {
      this.velocity = velocityOverride;
    }
  }

  /**
   * Advances spring by dt seconds using semi-implicit substeps for unconditional stability.
   * @returns {boolean} true if still moving, false if settled
   */
  step(dtSec) {
    const clampedDt = Math.min(dtSec, 0.064);
    const omega = (2 * Math.PI) / this.response;
    const stiffness = omega * omega;
    const damping = 2 * this.dampingRatio * omega;

    const substeps = 4;
    const h = clampedDt / substeps;

    for (let i = 0; i < substeps; i++) {
      const displacement = this.value - this.target;
      const accel = -stiffness * displacement - damping * this.velocity;
      this.velocity += accel * h;
      this.value += this.velocity * h;
    }

    const isAtRest =
      Math.abs(this.value - this.target) < this.precision &&
      Math.abs(this.velocity) < this.precision * 2;

    if (isAtRest) {
      this.value = this.target;
      this.velocity = 0;
      return false;
    }
    return true;
  }
}
