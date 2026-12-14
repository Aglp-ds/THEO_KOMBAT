// Provisional timings in seconds and distances in logical arena units.
export const DASH = Object.freeze({
  tapWindow: .25,
  duration: .15,
  recovery: .10,
  cooldown: .50,
  forward: 120,
  backward: 96,
});

export const PERFECT_BLOCK = Object.freeze({
  window: .10,
  cooldown: .50,
  stunReduction: 2/60,
  minimumStun: 1/60,
});
