import { MOVEMENT as M } from '../data/characters.js';
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
export function resolvePositions(fighters) {
  const low = M.left + M.visualMargin, high = M.right - M.visualMargin;
  const ordered = [...fighters].sort((a,b) => a.x-b.x);
  fighters.forEach((fighter) => { fighter.x = clamp(fighter.x, low, high); });
  const [a, b] = fighters;
  // Walking into a grounded body stops the walker. Aerial crossing is allowed
  // only after the vertical pushboxes no longer overlap.
  if (Math.abs(a.y - b.y) < M.pushHeight) {
    const [left, right] = ordered;
    const overlap = M.pushRadius * 2 - (right.x - left.x);
    if (overlap > 0) {
      const advancing = fighters.find(f=>f.movedAttack);
      // Running into a body stops the runner instead of pushing on every tick.
      if (advancing===left) left.x-=overlap;
      else if (advancing===right) right.x+=overlap;
      else {
        const leftAdvance=Math.max(0,left.x-(left.previousX??left.x));
        const rightAdvance=Math.max(0,(right.previousX??right.x)-right.x);
        const total=leftAdvance+rightAdvance;
        if (total>0) {
          left.x-=overlap*leftAdvance/total;
          right.x+=overlap*rightAdvance/total;
        } else { left.x-=overlap/2; right.x+=overlap/2; }
      }
      if (left.x < low) { right.x += low-left.x; left.x = low; }
      if (right.x > high) { left.x -= right.x-high; right.x = high; }
    }
  }
  if (Math.abs(a.x-b.x) > .001) {
    if (!a.state.startsWith('attack-')) a.facing = a.x < b.x ? 1 : -1;
    if (!b.state.startsWith('attack-')) b.facing = b.x < a.x ? 1 : -1;
  }
}
