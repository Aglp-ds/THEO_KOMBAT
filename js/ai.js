import {AI} from '../data/ai.js';
import {MOVES} from '../data/combat.js';
import {MOVEMENT} from '../data/characters.js';
import {CONTROLS} from '../data/settings.js';
import {canAfford} from './energy.js';
import {canCancelInto,comboProtected,nextComboMoves} from './combos.js';

const neutral=()=>Object.fromEntries(Object.keys(CONTROLS[0]).map(key=>[key,{held:false,pressed:false}]));

// Produces ordinary fighter inputs. Never changes fighters or reads keyboard inputs.
export class ComputerPlayer {
  constructor(seed=Math.floor(Math.random()*0xffffffff)){this.seed=seed>>>0;this.reset();}
  reset(){this.randomState=this.seed;this.wait=AI.reaction;this.plan=neutral();}
  clear(){this.wait=AI.reaction;this.plan=neutral();}
  random(){this.randomState=(Math.imul(1664525,this.randomState)+1013904223)>>>0;return this.randomState/0x100000000;}
  sample(dt,match) {
    if(match.phase!=='active'||match.paused){this.clear();return neutral();}
    for(const action of Object.values(this.plan))action.pressed=false;
    this.wait-=dt;
    if(this.wait>1e-10)return this.plan;
    this.wait=AI.reaction+this.random()*AI.jitter;this.plan=neutral();
    const [opponent,self]=match.fighters;
    const distance=Math.abs(opponent.x-self.x),direction=opponent.x>self.x?'right':'left';
    if(comboProtected(opponent)){
      if(['idle','walk'].includes(self.state)&&distance<240)this.plan[direction==='left'?'right':'left'].held=true;
      return this.plan;
    }
    const next=nextComboMoves(self).find(name=>canCancelInto(self,name));
    if(next&&this.random()<.6){this.plan[next].pressed=true;return this.plan;}
    if(self.defensiveWindow>0&&canAfford(self,'defensiveKick')&&this.random()<.6){
      this.plan.kick.pressed=true;return this.plan;
    }
    if(!['idle','walk','jump'].includes(self.state))return this.plan;
    if(self.state==='jump'){this.plan[direction].held=distance>AI.approachDistance;return this.plan;}
    const threatened=opponent.state.startsWith('attack-')&&opponent.state!=='attack-recovery'&&distance<260;
    if(threatened&&this.random()<AI.blockChance){this.plan.block.held=true;return this.plan;}
    if(self.energy>=self.data.stats.energy&&distance<600&&this.random()<AI.superChance){this.plan.super.pressed=true;return this.plan;}
    if(distance>AI.approachDistance){
      this.plan[direction].held=true;
      if(distance>240&&this.random()<AI.jumpChance)this.plan.jump.pressed=true;
      return this.plan;
    }
    // An intentional hesitation makes the opponent less relentless.
    if(this.random()<.15)return this.plan;
    const moves=['punch','kick','special'].filter(name=>{
      const move=MOVES[self.data.id][name];
      return canAfford(self,name)&&distance<move.range+68&&(!move.groundOnly||opponent.y>=MOVEMENT.ground);
    });
    if(moves.length)this.plan[moves[Math.floor(this.random()*moves.length)]].pressed=true;
    return this.plan;
  }
}
