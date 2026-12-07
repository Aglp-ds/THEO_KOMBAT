import { SETTINGS } from '../data/settings.js';

// Independent of RAF: timestamps are milliseconds; simulation time is seconds.
export class FixedClock {
  constructor(update) { this.update = update; this.reset(); }
  reset() { this.previous = null; this.accumulator = 0; }
  advance(timestamp) {
    if (this.previous === null) { this.previous = timestamp; return 0; }
    const elapsed = Math.min(SETTINGS.maxFrame, Math.max(0, (timestamp - this.previous) / 1000));
    this.previous = timestamp;
    this.accumulator += elapsed;
    let steps = 0;
    while (this.accumulator + 1e-10 >= SETTINGS.step) {
      this.update(SETTINGS.step);
      this.accumulator = Math.max(0, this.accumulator - SETTINGS.step);
      steps++;
    }
    return steps;
  }
}
