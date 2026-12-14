import { MOVEMENT } from '../data/characters.js';
import { COMBAT, MOVES } from '../data/combat.js';
import {ENERGY} from '../data/energy.js';
import {gainEnergy,gainSuper,canAfford,spendEnergy} from './energy.js';
import {DASH, PERFECT_BLOCK} from '../data/techniques.js';
import {COMBOS} from '../data/combos.js';
import {canCancelInto,nextComboMoves,comboRoutes} from './combos.js';

const attackCommands = ['super','special','punch','kick'];
const countdown = (time,dt) => time<=dt+1e-10 ? 0 : time-dt;

export class Fighter {
  constructor(data, x, facing) {
    this.data = data; this.x = x; this.y = MOVEMENT.ground; this.facing = facing;
    this.state = 'idle'; this.stateTime = 0; this.animationTime = 0; this.velocityY = 0;
    this.health = data.stats.health; this.lastHit = null; this.attackName = null;
    this.attackFacing = facing; this.hitTargets = new Set(); this.hitDuration = 0; this.flightTime = 0;
    this.energy = 0; this.travelled = 0; this.hitIndex = 0; this.pendingStun = false;
    this.superMeter=0;
    this.dashDirection=0;this.dashDistance=0;this.dashCooldown=0;
    this.perfectCooldown=0;
    this.clearInputHistory();
    this.energyTargets=new Set();this.energyGained=0;this.energySpent=0;
    this.hitTimes = new Map();
    this.launchRemaining = 0; this.launchDirection = 1;
    this.combo=null;this.completedCombos=0;this.comboKnockdown=false;this.wakeProtection=0;
    this.comboTravelStep=0;this.comboSourceId=null;
    this.pendingComboFinish=null;this.defensiveWindow=0;this.defenseQueued=false;
  }
  clearInputHistory() {
    this.tapDirection=0;
    this.tapAge=0;
    this.perfectWindow=0;
  }
  checkDash(actions) {
    const {left,right}=actions;
    if((left.pressed||left.held)&&(right.pressed||right.held)){
      this.tapDirection=0;
      return false;
    }
    const tap=right.pressed?1:left.pressed?-1:0;
    if(!tap||this.dashCooldown)return false;
    // Controls emits a new press only after release, even between simulation ticks.
    if(tap!==this.tapDirection){
      this.tapDirection=tap;
      this.tapAge=0;
      return false;
    }
    this.dashDirection=tap;
    this.dashDistance=tap===this.facing?DASH.forward:DASH.backward;
    this.dashCooldown=DASH.cooldown;
    this.setState('dash');
    return true;
  }
  advanceDash(dt) {
    if(this.stateTime+1e-10>=DASH.duration+DASH.recovery){
      this.setState('idle');
      return;
    }
    const movingTime=Math.min(dt,Math.max(0,DASH.duration-this.stateTime));
    this.x+=this.dashDirection*this.dashDistance*movingTime/DASH.duration;
  }
  setState(state) {
    if (this.state === state) return;
    if(!state.startsWith('attack-'))this.combo=null;
    if(state!=='idle'&&state!=='walk')this.tapDirection=0;
    if(state!=='block-startup'&&state!=='block-active')this.perfectWindow=0;
    this.state = state; this.stateTime = 0; this.animationTime = 0;
  }
  update(dt, actions) {
    this.movedAttack = false;
    this.previousX = this.x;
    this.wakeProtection=countdown(this.wakeProtection,dt);
    gainEnergy(this,ENERGY.passiveRate*dt);
    gainSuper(this,ENERGY.superPassiveRate*dt);
    this.stateTime += dt; this.animationTime += dt;
    if(this.tapDirection){
      this.tapAge+=dt;
      if(this.tapAge>DASH.tapWindow+1e-10)this.tapDirection=0;
    }
    this.dashCooldown=countdown(this.dashCooldown,dt);
    this.perfectCooldown=countdown(this.perfectCooldown,dt);
    this.perfectWindow=actions.block?.held?countdown(this.perfectWindow,dt):0;
    this.defensiveWindow=countdown(this.defensiveWindow,dt);
    if(this.defensiveWindow&&actions.kick?.pressed&&
      ['block-active','block-stun','block-recovery','idle','walk'].includes(this.state))this.defenseQueued=true;
    if(!this.defensiveWindow)this.defenseQueued=false;
    if(this.state==='dash'){
      this.advanceDash(dt);
      return;
    }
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
      if(this.combo&&phase!=='startup'){
        const pressed=attackCommands.find(name=>actions[name]?.pressed);
        if(phase==='active'&&this.combo.confirmed&&!this.combo.completed&&pressed){
          if(nextComboMoves(this).includes(pressed))this.combo.queued=pressed;
          else this.combo=null;
        }else if(phase==='recovery'){
          const command=pressed || this.combo.queued;
          if(command&&canCancelInto(this,command)){this.beginAttack(command,true);return;}
          if(command||this.stateTime>COMBOS.cancelWindowEnd+1e-10)this.combo=null;
        }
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
      if (actions.block?.held) {
        // A fresh guard can parry during startup; held guard uses ordinary timings.
        if(actions.block.pressed&&!this.perfectCooldown){
          this.perfectWindow=PERFECT_BLOCK.window;
          this.perfectCooldown=PERFECT_BLOCK.cooldown;
        }
        this.setState(block.startup ? 'block-startup' : 'block-active');
        return;
      }
      const attack=actions.super?.pressed && canAfford(this,'super') ? 'super' :
        actions.special?.pressed && canAfford(this,'special') ? 'special' : actions.punch?.pressed ? 'punch' : actions.kick?.pressed ? 'kick' : null;
      if (attack) {
        this.beginAttack(attack);return;
      }
    }
    if (this.state !== 'jump' && actions.jump.pressed) { this.setState('takeoff'); return; }
    if (this.state!=='jump'&&this.checkDash(actions)){
      this.advanceDash(dt);
      return;
    }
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
