import { CONTROLS } from '../data/settings.js';

export class Controls {
  constructor(target, enabled = () => true) {
    this.held = new Set();
    this.pressed = new Set();
    this.codes = new Set(CONTROLS.flatMap(Object.values));
    target.addEventListener('keydown', (event) => {
      if (!this.codes.has(event.code) || !enabled() || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      if (event.repeat) return;
      if (!this.held.has(event.code)) this.pressed.add(event.code);
      this.held.add(event.code);
    });
    target.addEventListener('keyup', (event) => {
      // Release even if a modifier was pressed after the gameplay key.
      this.held.delete(event.code);
    });
  }

  sample() {
    const players = CONTROLS.map((mapping) => Object.fromEntries(
      Object.entries(mapping).map(([action, code]) => [action, {
        held: this.held.has(code), pressed: this.pressed.has(code),
      }]),
    ));
    this.pressed.clear();
    return players;
  }

  clear() { this.held.clear(); this.pressed.clear(); }
}
