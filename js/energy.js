import {ENERGY} from '../data/energy.js';
import {MOVES} from '../data/combat.js';
import {COMBOS} from '../data/combos.js';

function clampMeter(value,maximum) {
  const bounded=Math.max(0,Math.min(maximum,value));
  // Repeated 1/60 gains can leave a whole point just below its exact cost.
  const whole=Math.round(bounded);
  return Math.abs(bounded-whole)<1e-8?whole:bounded;
}
export function gainSuper(fighter,amount) {
  fighter.superMeter=clampMeter(fighter.superMeter+amount,fighter.data.stats.energy);
}
export function gainEnergy(fighter,amount) {
  const before=fighter.energy;
  fighter.energy=clampMeter(before+amount,fighter.data.stats.energy);
  fighter.energyGained+=fighter.energy-before;
}
export function energyCost(fighter,name) {
  if(name==='super')return fighter.data.stats.energy;
  if(name==='defensiveKick')return COMBOS.defensive.cost;
  return name==='special'?(MOVES[fighter.data.id].special.energyCost??ENERGY.specialCost):0;
}
export function canAfford(fighter,name){
  return (name==='super'?fighter.superMeter:fighter.energy)>=energyCost(fighter,name);
}
export function spendEnergy(fighter,name) {
  const cost=energyCost(fighter,name);
  if(!canAfford(fighter,name))return false;
  if(name==='super'){fighter.superMeter=0;return true;}
  fighter.energy-=cost;fighter.energySpent+=cost;return true;
}
export function rewardContact({attacker,target,blocked,move,perfect}) {
  // The first valid contact owns both rewards for this action/target. Hit-index
  // resets of a multihit super never reset this registry.
  if(attacker.energyTargets.has(target))return;
  attacker.energyTargets.add(target);
  const moves=MOVES[attacker.data.id];
  if(move===moves.defensiveKick){
    if(perfect)gainEnergy(target,ENERGY.perfectBlock);
    return;
  }
  if(move!==moves.super)gainSuper(attacker,blocked?ENERGY.superGuardHit:ENERGY.superHit);
  gainSuper(target,blocked?ENERGY.superBlock:ENERGY.superDamage);
  const basic=move===MOVES[attacker.data.id].punch?'punch':move===MOVES[attacker.data.id].kick?'kick':null;
  if(basic)gainEnergy(attacker,blocked?ENERGY.guardHit:ENERGY[basic]);
  gainEnergy(target,perfect?ENERGY.perfectBlock:blocked?ENERGY.block:ENERGY.damage);
}
