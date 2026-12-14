// Provisional presentation tuning. Durations are in seconds, shake in logical pixels.
export const KO_SLOW_SECONDS = .65;
export const KO_SPEED = .35;

const impacts = {
  block:         { stop: 1/60, shake: 0, size: 30, color: '#78e6ff' },
  perfect:       { stop: 4/60, shake: 2, size: 52, color: '#ffdf64' },
  punch:         { stop: 3/60, shake: 2, size: 32, color: '#ffd48b' },
  kick:          { stop: 5/60, shake: 3, size: 44, color: '#ffb769' },
  defensiveKick: { stop: 5/60, shake: 3, size: 48, color: '#84f8ed' },
  special:       { stop: 7/60, shake: 5, size: 58, color: '#ff9566' },
  charge:        { stop: 10/60, shake: 7, size: 70, color: '#ff8457' },
  whirlwind:     { stop: 2/60, shake: 3, size: 48, color: '#b5deff' },
  finisher:      { stop: 8/60, shake: 7, size: 74, color: '#ffdf64' },
};

export function impactProfile(event) {
  if (event.perfect) return impacts.perfect;
  if (event.blocked) return impacts.block;
  if (event.finisher) return impacts.finisher;
  if (event.move === 'super') return event.character === 'felipe' && event.hitIndex !== 3 ? impacts.whirlwind : impacts.charge;
  return impacts[event.move] ?? impacts.punch;
}

export function hitStopSeconds(event) {
  return event.type === 'hit' ? impactProfile(event).stop : 0;
}
