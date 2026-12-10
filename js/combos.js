import {COMBOS} from '../data/combos.js';
import {canAfford} from './energy.js';

export function comboFinisher(fighter) {
  return Boolean(fighter.combo&&fighter.combo.step===COMBOS.routes[fighter.data.id].length-1);
}
export function canCancelInto(fighter,name) {
  const chain=fighter.combo,route=COMBOS.routes[fighter.data.id];
  return Boolean(chain&&!chain.completed&&!comboFinisher(fighter)&&
    fighter.state==='attack-recovery'&&fighter.stateTime+1e-10>=COMBOS.cancelWindowStart&&
    fighter.stateTime<=COMBOS.cancelWindowEnd+1e-10&&
    (!COMBOS.cancelOnHitOnly||chain.confirmed)&&route[chain.step+1]===name&&canAfford(fighter,name));
}
export function confirmComboContact(attacker,target,blocked) {
  const chain=attacker.combo;
  if(!chain)return null;
  if(blocked||(chain.targetId&&chain.targetId!==target.data.id)){attacker.combo=null;return null;}
  if(chain.completed)return null;
  chain.targetId=target.data.id;chain.confirmed=true;
  if(comboFinisher(attacker)){chain.completed=true;return 'finisher';}
  return 'intermediate';
}
export function comboProtected(fighter){return fighter.comboKnockdown||fighter.wakeProtection>0;}
