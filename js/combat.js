import { COMBAT, MOVES } from '../data/combat.js';
import { MOVEMENT } from '../data/characters.js';
import {rewardContact,gainEnergy} from './energy.js';
import {ENERGY} from '../data/energy.js';
import {COMBOS} from '../data/combos.js';
import {PERFECT_BLOCK} from '../data/techniques.js';
import {comboProtected,confirmComboContact} from './combos.js';
import {applyPushback} from './physics.js';
export {applyPushback} from './physics.js';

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
export function resolveCombat(fighters) {
  // Collect before applying: simultaneous active contacts trade, independent of array order.
  const contacts=[];
  for (const attacker of fighters) {
    const box=hitbox(attacker);
    if (!box) continue;
    const move=MOVES[attacker.data.id][attacker.attackName];
    for (const target of fighters) {
      if (target===attacker || comboProtected(target) || attacker.hitTargets.has(target)) continue;
      if (move.groundOnly && target.y < MOVEMENT.ground-1e-8) continue;
      const hurt=hurtbox(target);
      if (!overlaps(box,hurt)) continue;
      if (move.hitInterval && attacker.hitTimes.has(target) && attacker.stateTime-attacker.hitTimes.get(target)+1e-10 < move.hitInterval) continue;
      attacker.hitTargets.add(target);
      attacker.hitTimes.set(target,attacker.stateTime);
      // Capture the center of the overlap before either fighter is displaced.
      const x=(Math.max(box.x,hurt.x)+Math.min(box.x+box.width,hurt.x+hurt.width))/2;
      const y=(Math.max(box.y,hurt.y)+Math.min(box.y+box.height,hurt.y+hurt.height))/2;
      const perfect=target.perfectWindow>0;
      const blocked=perfect||target.state==='block-active'||target.state==='block-stun';
      contacts.push({attacker,target,blocked,perfect,x,y,move,facing:attacker.attackFacing,hitIndex:attacker.hitIndex});
    }
  }
  // A simultaneous hit must see only the remaining recovery of a stopped charge.
  for (const contact of contacts) {
    const {attacker,target,blocked,move}=contact;
    contact.comboOutcome=confirmComboContact(attacker,target,blocked);
    if (move.stopOnContact) attacker.setState('attack-recovery');
  }
  for (const {attacker,target,blocked,perfect,move,facing,hitIndex,comboOutcome} of contacts) {
    const damage=perfect?0:damageAfterDefense(move.damage,target.data.stats.defense,blocked);
    target.health=Math.max(0,Math.min(target.data.stats.health,target.health-damage));
    target.lastHit={ damage, blocked, perfect, move:move.name, attacker:attacker.data.name };
    rewardContact({attacker,target,blocked,move,perfect});
    if(comboOutcome==='finisher'||comboOutcome==='defensive'){
      target.launchCombo(attacker.data.id,facing,
        comboOutcome==='defensive'?COMBOS.defensive.push:COMBOS.finisherPush);
      if(comboOutcome==='finisher'){
        gainEnergy(attacker,ENERGY.comboBonus);attacker.completedCombos++;
      }
      continue;
    }
    if (blocked) {
      const stun=perfect
        ?Math.max(PERFECT_BLOCK.minimumStun,move.blockstun-PERFECT_BLOCK.stunReduction)
        :move.blockstun;
      target.receiveBlock(stun);
    } else {
      target.receiveHit(move.hitstun);
      if (move.launch) target.launch(facing,move.launch*(MOVEMENT.right-MOVEMENT.left));
    }
    if (!move.launch || blocked) {
      const fraction=comboOutcome==='intermediate'?COMBOS.intermediatePush:blocked?move.blockPushback:move.hitPushback;
      if (fraction && (!move.hits || hitIndex===move.hits-1))
        applyPushback(attacker,target,facing,fraction*(MOVEMENT.right-MOVEMENT.left));
    }
  }
  return contacts;
}
