import {COMBOS} from '../data/combos.js';
import {canAfford,gainEnergy} from './energy.js';
import {ENERGY} from '../data/energy.js';

export function comboRoutes(fighter){
  const routes=COMBOS.offensive[fighter.data.id];
  return fighter.combo?.candidates
    ?routes.filter(route=>fighter.combo.candidates.includes(route.id))
    :[{id:'legacy',moves:COMBOS.routes[fighter.data.id]}];
}
export function nextComboMoves(fighter){
  if(!fighter.combo||fighter.combo.completed)return [];
  return [...new Set(comboRoutes(fighter).map(route=>route.moves[fighter.combo.step+1]).filter(Boolean))];
}

export function comboFinisher(fighter) {
  if(!fighter.combo)return false;
  const routes=comboRoutes(fighter);
  return fighter.combo.completed||(
    routes.some(route=>route.moves.length===fighter.combo.step+1)&&
    routes.every(route=>route.moves.length===fighter.combo.step+1));
}
export function canCancelInto(fighter,name) {
  const chain=fighter.combo;
  return Boolean(chain&&!chain.completed&&!comboFinisher(fighter)&&
    fighter.state==='attack-recovery'&&fighter.stateTime+1e-10>=COMBOS.cancelWindowStart&&
    fighter.stateTime<=COMBOS.cancelWindowEnd+1e-10&&
    (!COMBOS.cancelOnHitOnly||chain.confirmed)&&nextComboMoves(fighter).includes(name)&&canAfford(fighter,name));
}
export function confirmComboContact(attacker,target,blocked) {
  if(attacker.attackName==='defensiveKick')return blocked?null:'defensive';
  const chain=attacker.combo;
  if(!chain)return null;
  if(blocked||(chain.targetId&&chain.targetId!==target.data.id)){attacker.combo=null;return null;}
  if(chain.completed)return null;
  chain.targetId=target.data.id;chain.confirmed=true;
  if(comboFinisher(attacker)){chain.completed=true;return 'finisher';}
  if(comboRoutes(attacker).some(route=>route.moves.length===chain.step+1)){
    chain.pendingFinish=true;
    attacker.pendingComboFinish={targetId:target.data.id,facing:attacker.attackFacing,move:attacker.attackName};
  }
  return 'intermediate';
}
export function resolvePendingCombos(fighters){
  const completed=[];
  for(const attacker of fighters){
    const pending=attacker.pendingComboFinish;
    if(!pending)continue;
    const target=fighters.find(f=>f.data.id===pending.targetId);
    const waiting=attacker.combo?.pendingFinish&&attacker.attackName===pending.move&&
      (attacker.state==='attack-active'||
       (attacker.state==='attack-recovery'&&attacker.stateTime+1e-10<COMBOS.cancelWindowEnd));
    if(waiting&&target?.health>0)continue;
    attacker.pendingComboFinish=null;
    if(!target)continue;
    target.launchCombo(attacker.data.id,pending.facing);
    gainEnergy(attacker,ENERGY.comboBonus);attacker.completedCombos++;
    if(attacker.combo){attacker.combo.completed=true;attacker.combo.pendingFinish=false;}
    completed.push({attacker,target});
  }
  return completed;
}
export function comboProtected(fighter){return fighter.comboKnockdown||fighter.wakeProtection>0;}
