import {ENERGY} from '../data/energy.js';
import {MOVES} from '../data/combat.js';
import {COMBOS} from '../data/combos.js';

export function gainEnergy(fighter,amount) {
  const before=fighter.energy,maximum=fighter.data.stats.energy;
  fighter.energy=Math.max(0,Math.min(maximum,before+amount));
  if(maximum-fighter.energy<1e-8)fighter.energy=maximum;
  fighter.energyGained+=fighter.energy-before;
}
export function energyCost(fighter,name) {
  if(name==='super')return fighter.data.stats.energy;
  if(name==='defensiveKick')return COMBOS.defensive.cost;
  return name==='special'?(MOVES[fighter.data.id].special.energyCost??ENERGY.specialCost):0;
}
export function canAfford(fighter,name){return fighter.energy>=energyCost(fighter,name);}
export function spendEnergy(fighter,name) {
  const cost=energyCost(fighter,name);
  if(!canAfford(fighter,name))return false;
  fighter.energy-=cost;fighter.energySpent+=cost;return true;
}
export function rewardContact({attacker,target,blocked,move}) {
  // The first valid contact owns both rewards for this action/target. Hit-index
  // resets of a multihit super never reset this registry.
  if(attacker.energyTargets.has(target))return;
  attacker.energyTargets.add(target);
  if(move===MOVES[attacker.data.id].defensiveKick)return;
  const basic=move===MOVES[attacker.data.id].punch?'punch':move===MOVES[attacker.data.id].kick?'kick':null;
  if(basic)gainEnergy(attacker,blocked?ENERGY.guardHit:ENERGY[basic]);
  gainEnergy(target,blocked?ENERGY.block:ENERGY.damage);
}
