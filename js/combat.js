import { COMBAT, MOVES } from '../data/combat.js';
import { MOVEMENT } from '../data/characters.js';

export function damageAfterDefense(base, defense, blocked = false) {
  return base * (1 - Math.max(0, Math.min(100, defense)) / 200) * (blocked ? .25 : 1);
}
export function hurtbox(f) {
  const height = f.state==='falling' ? 80 : f.state==='rising' ? 80+160*Math.min(1,f.stateTime/COMBAT.riseDuration) : COMBAT.hurtHeight;
  return { x: f.x-COMBAT.hurtWidth/2, y: f.y-height, width: COMBAT.hurtWidth, height };
}
export function pushbox(f) {
  return { x:f.x-MOVEMENT.pushRadius,y:f.y-MOVEMENT.pushHeight,width:MOVEMENT.pushRadius*2,height:MOVEMENT.pushHeight };
}
export function hitbox(f) {
  if (f.state !== 'attack-active') return null;
  const move=MOVES[f.data.id][f.attackName];
  return { x:f.attackFacing===1 ? f.x+30 : f.x-30-move.range, y:f.y-move.top, width:move.range, height:move.height };
}
export function overlaps(a,b) {
  return a.x < b.x+b.width && a.x+a.width > b.x && a.y < b.y+b.height && a.y+a.height > b.y;
}
export function applyPushback(attacker, target, facing, distance) {
  const low=MOVEMENT.left+MOVEMENT.visualMargin, high=MOVEMENT.right-MOVEMENT.visualMargin;
  const towardWall=facing===1 ? high-target.x : target.x-low;
  const defenderTravel=Math.min(distance,Math.max(0,towardWall));
  target.x+=facing*defenderTravel;
  const remaining=distance-defenderTravel;
  const attackerRoom=facing===1 ? attacker.x-low : high-attacker.x;
  attacker.x-=facing*Math.min(remaining,Math.max(0,attackerRoom));
}
export function resolveCombat(fighters) {
  // Collect before applying: simultaneous active contacts trade, independent of array order.
  const contacts=[];
  for (const attacker of fighters) {
    const box=hitbox(attacker);
    if (!box) continue;
    for (const target of fighters) {
      const move=MOVES[attacker.data.id][attacker.attackName];
      if (target===attacker || attacker.hitTargets.has(target) || (move.groundOnly && target.y < MOVEMENT.ground-1e-8) || !overlaps(box,hurtbox(target))) continue;
      if (move.hitInterval && attacker.hitTimes.has(target) && attacker.stateTime-attacker.hitTimes.get(target)+1e-10 < move.hitInterval) continue;
      attacker.hitTargets.add(target);
      attacker.hitTimes.set(target,attacker.stateTime);
      contacts.push({attacker,target,blocked:['block-active','block-stun'].includes(target.state), move, facing:attacker.attackFacing, hitIndex:attacker.hitIndex});
    }
  }
  for (const {attacker,target,blocked,move,facing,hitIndex} of contacts) {
    const damage=damageAfterDefense(move.damage,target.data.stats.defense,blocked);
    target.health=Math.max(0,Math.min(target.data.stats.health,target.health-damage));
    target.lastHit={ damage, blocked, move:move.name, attacker:attacker.data.name };
    if (blocked) target.receiveBlock(move.blockstun);
    else {
      target.receiveHit(move.hitstun);
      if (move.launch) target.launch(facing,move.launch*(MOVEMENT.right-MOVEMENT.left));
    }
    if (!move.launch || blocked) {
      const fraction=blocked?move.blockPushback:move.hitPushback;
      if (fraction && (!move.hits || hitIndex===move.hits-1))
        applyPushback(attacker,target,facing,fraction*(MOVEMENT.right-MOVEMENT.left));
    }
    if (move.stopOnContact && attacker.state==='attack-active') attacker.setState('attack-recovery');
  }
  return contacts;
}
