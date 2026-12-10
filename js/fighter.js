import { MOVEMENT } from '../data/characters.js';
import { COMBAT, MOVES } from '../data/combat.js';
import {ENERGY} from '../data/energy.js';
import {gainEnergy,canAfford,spendEnergy} from './energy.js';
import {COMBOS} from '../data/combos.js';
import {canCancelInto,nextComboMoves,comboRoutes} from './combos.js';

export class Fighter {
  constructor(data, x, facing) {
    this.data = data; this.x = x; this.y = MOVEMENT.ground; this.facing = facing;
    this.state = 'idle'; this.stateTime = 0; this.animationTime = 0; this.velocityY = 0;
    this.health = data.stats.health; this.lastHit = null; this.attackName = null;
    this.attackFacing = facing; this.hitTargets = new Set(); this.hitDuration = 0; this.flightTime = 0;
    this.energy = 0; this.travelled = 0; this.hitIndex = 0; this.pendingStun = false;
    this.energyTargets=new Set();this.energyGained=0;this.energySpent=0;
    this.hitTimes = new Map();
    this.launchRemaining = 0; this.launchDirection = 1;
    this.combo=null;this.completedCombos=0;this.comboKnockdown=false;this.wakeProtection=0;
    this.comboTravelStep=0;this.comboSourceId=null;
    this.pendingComboFinish=null;this.defensiveWindow=0;this.defenseQueued=false;
  }
  setState(state) {
    if (this.state === state) return;
    if(!state.startsWith('attack-'))this.combo=null;
    this.state = state; this.stateTime = 0; this.animationTime = 0;
  }
  update(dt, actions) {
    this.movedAttack = false;
    this.previousX = this.x;
    this.wakeProtection=Math.max(0,this.wakeProtection-dt);
    if(this.wakeProtection<1e-10)this.wakeProtection=0;
    gainEnergy(this,ENERGY.passiveRate*dt);
    this.stateTime += dt; this.animationTime += dt;
    this.defensiveWindow=Math.max(0,this.defensiveWindow-dt);
    if(this.defensiveWindow<1e-10)this.defensiveWindow=0;
    if(this.defensiveWindow&&actions.kick?.pressed&&
      ['block-active','block-stun','block-recovery','idle','walk'].includes(this.state))this.defenseQueued=true;
    if(!this.defensiveWindow)this.defenseQueued=false;
    if(this.defenseQueued&&this.state!=='block-stun'&&
      ['block-active','block-recovery','idle','walk'].includes(this.state)&&canAfford(this,'defensiveKick')){
      this.defenseQueued=false;this.defensiveWindow=0;
      this.beginAttack('defensiveKick');return;
    }
    if (this.state === 'falling') {
      const duration=this.comboKnockdown?COMBOS.fallDuration:COMBAT.fallDuration;
      const remainingTime = Math.max(dt, duration - (this.stateTime-dt));
      const distance = Math.min(this.launchRemaining, this.launchRemaining / remainingTime * dt);
      if(this.comboKnockdown)this.comboTravelStep=distance;
      else this.x += this.launchDirection * distance;
      this.launchRemaining -= distance;
      this.clampPosition();
      if (this.stateTime+1e-10 >= duration) this.setState('rising');
      return;
    }
    if (this.state === 'rising') {
      if (this.stateTime+1e-10 >= (this.comboKnockdown?COMBOS.riseDuration:COMBAT.riseDuration)) {
        if(this.comboKnockdown){
          this.comboKnockdown=false;this.wakeProtection=COMBOS.wakeProtection;
          this.setState(actions.block?.held?'block-active':'idle');
        }else this.setState(this.pendingStun ? 'stunned' : 'idle');
        this.pendingStun = false;
      }
      return;
    }
    if (this.state === 'stunned') {
      if (this.stateTime+1e-10 >= COMBAT.stunDuration) this.setState('idle');
      return;
    }
    const block = MOVES[this.data.id].block;
    if (this.state === 'block-stun') {
      if (this.stateTime+1e-10 >= this.blockDuration)
        this.setState(actions.block?.held ? 'block-active' : 'idle');
      return;
    }
    if (this.state.startsWith('attack-')) {
      const move=MOVES[this.data.id][this.attackName];
      const phase=this.state.slice(7);
      if(phase==='active'&&this.combo?.confirmed&&!this.combo.completed){
        const next=nextComboMoves(this).find(name=>actions[name]?.pressed);
        if(next)this.combo.queued=next;
      }
      if(phase==='recovery'&&this.combo){
        const command=['super','special','punch','kick'].find(name=>actions[name]?.pressed) || this.combo.queued;
        if(command&&canCancelInto(this,command)){this.beginAttack(command,true);return;}
        if(command||this.stateTime>COMBOS.cancelWindowEnd+1e-10)this.combo=null;
      }
      if (phase === 'active') {
        const hitIndex = move.hitInterval ? Math.min(move.hits-1, Math.floor((this.stateTime+1e-10)/move.hitInterval)) : 0;
        if (hitIndex !== this.hitIndex) { this.hitIndex = hitIndex; this.hitTargets.clear(); }
        if (move.travel) {
          this.movedAttack = true;
          const maximum = move.travel * (MOVEMENT.right-MOVEMENT.left);
          const distance = Math.min(maximum-this.travelled, maximum / move.active * dt);
          const previous = this.x;
          this.x += this.attackFacing * Math.max(0,distance); this.clampPosition();
          this.travelled += Math.abs(this.x-previous);
        }
      }
      const phaseDuration=phase==='recovery'&&this.combo?.confirmed&&!this.combo.completed
        ?Math.max(move.recovery,COMBOS.cancelWindowEnd):move[phase];
      if (this.stateTime+1e-10 >= phaseDuration) {
        this.setState(phase==='startup' ? 'attack-active' : phase==='active' ? 'attack-recovery' : 'idle');
      }
      return;
    }
    if (this.state.startsWith('block-')) {
      if (this.state==='block-startup' && this.stateTime+1e-10>=block.startup) this.setState('block-active');
      if (this.state==='block-active' && !actions.block?.held) this.setState('block-recovery');
      if (this.state==='block-recovery' && this.stateTime+1e-10>=block.recovery) this.setState('idle');
      return;
    }
    if (this.state==='damage') {
      if (this.y<MOVEMENT.ground || this.velocityY!==0) this.advanceAir(dt);
      if (this.stateTime+1e-10>=this.hitDuration) this.setState(this.y<MOVEMENT.ground?'jump':'idle');
      return;
    }
    const direction = Number(actions.right.held) - Number(actions.left.held);
    if (this.state === 'landing') {
      if (this.stateTime + 1e-10 >= this.data.landingDuration) this.setState('idle');
      return;
    }
    if (this.state === 'takeoff') {
      if (this.stateTime + 1e-10 >= MOVEMENT.takeoffDuration) {
        this.velocityY = -4 * this.data.stats.jumpHeight * MOVEMENT.heightUnit / this.data.jumpDuration;
        this.flightTime = 0;
        this.setState('jump');
      }
      return;
    }
    if (this.state!=='jump') {
      if (actions.block?.held) { this.setState(block.startup ? 'block-startup' : 'block-active'); return; }
      const attack=actions.super?.pressed && canAfford(this,'super') ? 'super' :
        actions.special?.pressed && canAfford(this,'special') ? 'special' : actions.punch?.pressed ? 'punch' : actions.kick?.pressed ? 'kick' : null;
      if (attack) {
        this.beginAttack(attack);return;
      }
    }
    if (this.state !== 'jump' && actions.jump.pressed) { this.setState('takeoff'); return; }
    this.x += direction * this.data.stats.moveSpeed * MOVEMENT.speedUnit * dt;
    if (this.state === 'jump') {
      if (this.advanceAir(dt)) this.setState('landing');
    } else this.setState(direction ? 'walk' : 'idle');
  }
  advanceAir(dt) {
    this.flightTime+=dt;
    const gravity=8*this.data.stats.jumpHeight*MOVEMENT.heightUnit/this.data.jumpDuration**2;
    this.y+=this.velocityY*dt+.5*gravity*dt*dt; this.velocityY+=gravity*dt;
    if (this.flightTime+1e-10>=this.data.jumpDuration || this.y>=MOVEMENT.ground) {
      this.y=MOVEMENT.ground; this.velocityY=0; return true;
    }
    return false;
  }
  beginAttack(name,continuation=false) {
    if(!spendEnergy(this,name))return false;
    if(continuation&&this.combo){
      this.combo.candidates=comboRoutes(this).filter(route=>route.moves[this.combo.step+1]===name).map(route=>route.id);
      this.combo.step++;this.combo.confirmed=false;this.combo.pendingFinish=false;delete this.combo.queued;
      this.pendingComboFinish=null;
    }else{
      const candidates=COMBOS.offensive[this.data.id].filter(route=>route.moves[0]===name).map(route=>route.id);
      this.combo=candidates.length?{step:0,targetId:null,confirmed:false,completed:false,candidates}:null;
    }
    this.attackName=name;this.attackFacing=this.facing;
    this.hitTargets.clear();this.hitTimes.clear();this.energyTargets.clear();
    this.hitIndex=0;this.travelled=0;this.setState('attack-startup');return true;
  }
  launchCombo(sourceId,direction,push=COMBOS.finisherPush) {
    this.comboKnockdown=true;this.comboSourceId=sourceId;this.comboTravelStep=0;
    this.y=MOVEMENT.ground;this.velocityY=0;this.pendingStun=false;
    this.launchDirection=direction;this.launchRemaining=push*(MOVEMENT.right-MOVEMENT.left);
    this.setState('falling');
  }
  receiveBlock(duration) {
    this.defensiveWindow=COMBOS.defensive.window;this.defenseQueued=false;
    if (this.state === 'block-stun') return; // Consecutive contacts do not extend guard lock.
    this.blockDuration=duration;
    this.setState('block-stun');
  }
  receiveHit(duration=.20) {
    // Hits damage these reactions but do not restart or accumulate their timers.
    if (['falling','rising','stunned'].includes(this.state)) return;
    // A hit never shortens the attack's remaining committed time.
    let remaining=0;
    if (this.state.startsWith('attack-')) {
      const m=MOVES[this.data.id][this.attackName];
      remaining=this.state==='attack-startup'?m.startup-this.stateTime+m.active+m.recovery:
        this.state==='attack-active'?m.active-this.stateTime+m.recovery:m.recovery-this.stateTime;
    }
    if (this.state==='damage') return; // Damage still applies, but the timer cannot be chained forever.
    this.hitDuration=Math.max(duration,remaining);
    this.setState('damage');
  }
  clampPosition() {
    this.x = Math.max(MOVEMENT.left+MOVEMENT.visualMargin, Math.min(MOVEMENT.right-MOVEMENT.visualMargin,this.x));
  }
  launch(direction, distance) {
    this.y = MOVEMENT.ground; this.velocityY = 0;
    this.launchDirection = direction; this.launchRemaining = distance;
    this.pendingStun = true;
    if (this.state === 'falling') { this.stateTime = 0; this.animationTime = 0; }
    else this.setState('falling');
  }
}
