import {AI} from '../data/ai.js';
import {MOVES} from '../data/combat.js';
import {MOVEMENT} from '../data/characters.js';
import {CONTROLS} from '../data/settings.js';
import {canAfford} from './energy.js';
import {canCancelInto,comboProtected,nextComboMoves} from './combos.js';

const neutral=()=>Object.fromEntries(Object.keys(CONTROLS[0]).map(key=>[key,{held:false,pressed:false}]));
const attacks=['punch','kick','special'];

// Produces ordinary fighter inputs. Never changes fighters or reads keyboard inputs.
export class ComputerPlayer {
  constructor(seed){this.seed=seed;this.reset();}
  reset(){
    this.randomState=(this.seed??Math.floor(Math.random()*0x100000000))>>>0;
    this.clear();
  }
  clear(){
    this.wait=AI.reaction;this.opening=true;this.plan=neutral();
    this.lastMove=null;this.repeats=0;this.memory=0;this.inStartup=false;
  }
  // Observe each visible startup once, even when it spans several decisions.
  observe(dt,opponent){
    this.memory-=dt;
    if(this.memory<=0)this.repeats=0;
    const starting=opponent.state==='attack-startup';
    if(starting&&!this.inStartup){
      this.repeats=opponent.attackName===this.lastMove?this.repeats+1:1;
      this.lastMove=opponent.attackName;
      this.memory=AI.memory;
    }
    this.inStartup=starting;
    return this.repeats>=AI.repeatThreshold;
  }
  random(){this.randomState=(Math.imul(1664525,this.randomState)+1013904223)>>>0;return this.randomState/0x100000000;}
  sample(dt,match) {
    if(match.phase!=='active'||match.paused){this.clear();return neutral();}
    const [opponent,self]=match.fighters;
    const scale=AI.decisionIntervalScale[self.data.id];
    if(this.opening){
      this.wait=AI.reaction*scale;
      this.opening=false;
    }
    const alert=this.observe(dt,opponent);
    for(const action of Object.values(this.plan))action.pressed=false;
    this.wait-=dt;
    if(this.wait>1e-10)return this.plan;
    const interval=alert?AI.alertReaction+this.random()*AI.alertJitter:AI.reaction+this.random()*AI.jitter;
    this.wait=interval*scale;
    this.plan=neutral();
    const distance=Math.abs(opponent.x-self.x),direction=opponent.x>self.x?'right':'left';
    if(comboProtected(opponent)){
      if(['idle','walk'].includes(self.state)&&distance<240)this.plan[direction==='left'?'right':'left'].held=true;
      return this.plan;
    }
    const options=nextComboMoves(self).filter(name=>canCancelInto(self,name));
    if(options.length&&this.random()<AI.comboChance){
      const next=options.length===1?options[0]:options[Math.floor(this.random()*options.length)];
      this.plan[next].pressed=true;
      return this.plan;
    }
    const moves=MOVES[self.data.id];
    const inReach=name=>distance<moves[name].range+68;
    if(self.defensiveWindow>0&&inReach('defensiveKick')&&canAfford(self,'defensiveKick')&&
       this.random()<(alert?AI.alertCounterChance:AI.counterChance)){
      this.plan.kick.pressed=true;return this.plan;
    }
    if(!['idle','walk','jump'].includes(self.state))return this.plan;
    if(self.state==='jump'){this.plan[direction].held=distance>AI.approachDistance;return this.plan;}
    const threatened=opponent.state.startsWith('attack-')&&opponent.state!=='attack-recovery'&&distance<260;
    if(threatened&&this.random()<(alert?AI.alertBlockChance:AI.blockChance)){
      this.plan.block.held=true;this.plan.block.pressed=true;return this.plan;
    }
    if(canAfford(self,'super')&&distance<600&&this.random()<AI.superChance){this.plan.super.pressed=true;return this.plan;}
    const optionsInReach=attacks.filter(name=>inReach(name)&&canAfford(self,name)&&
      (!moves[name].groundOnly||opponent.y>=MOVEMENT.ground));
    // Punish repeated moves from the edge of reach instead of walking into them.
    if(alert&&!threatened&&optionsInReach.length&&opponent.y>=MOVEMENT.ground){
      const punish=opponent.state==='attack-recovery'&&optionsInReach.includes('special')&&
        moves.special.startup<=moves.kick.startup;
      this.plan[punish?'special':optionsInReach[0]].pressed=true;
      return this.plan;
    }
    if(distance>AI.approachDistance){
      this.plan[direction].held=true;
      if(distance>240&&this.random()<AI.jumpChance)this.plan.jump.pressed=true;
      return this.plan;
    }
    // An intentional hesitation makes the opponent less relentless.
    if(this.random()<AI.hesitation)return this.plan;
    if(optionsInReach.length)this.plan[optionsInReach[Math.floor(this.random()*optionsInReach.length)]].pressed=true;
    return this.plan;
  }
}
