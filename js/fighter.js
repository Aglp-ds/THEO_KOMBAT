import { MOVEMENT } from '../data/characters.js';
import { COMBAT, MOVES } from '../data/combat.js';

export class Fighter {
  constructor(data, x, facing) {
    this.data = data; this.x = x; this.y = MOVEMENT.ground; this.facing = facing;
    this.state = 'idle'; this.stateTime = 0; this.animationTime = 0; this.velocityY = 0;
    this.health = data.stats.health; this.lastHit = null; this.attackName = null;
    this.attackFacing = facing; this.hitTargets = new Set(); this.hitDuration = 0; this.flightTime = 0;
    this.energy = 0; this.travelled = 0; this.hitIndex = 0; this.pendingStun = false;
    this.hitTimes = new Map();
    this.launchRemaining = 0; this.launchDirection = 1;
  }
  setState(state) {
    if (this.state === state) return;
    this.state = state; this.stateTime = 0; this.animationTime = 0;
  }
  update(dt, actions) {
    this.movedAttack = false;
    this.previousX = this.x;
    this.energy = Math.min(this.data.stats.energy, this.energy + COMBAT.energyRate * dt);
    if (this.energy > this.data.stats.energy - 1e-8) this.energy = this.data.stats.energy;
    this.stateTime += dt; this.animationTime += dt;
    if (this.state === 'falling') {
      const remainingTime = Math.max(dt, COMBAT.fallDuration - (this.stateTime-dt));
      const distance = Math.min(this.launchRemaining, this.launchRemaining / remainingTime * dt);
      this.x += this.launchDirection * distance; this.launchRemaining -= distance;
      this.clampPosition();
      if (this.stateTime+1e-10 >= COMBAT.fallDuration) this.setState('rising');
      return;
    }
    if (this.state === 'rising') {
      if (this.stateTime+1e-10 >= COMBAT.riseDuration) {
        this.setState(this.pendingStun ? 'stunned' : 'idle'); this.pendingStun = false;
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
      if (this.stateTime+1e-10 >= move[phase]) {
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
      const attack=actions.super?.pressed && this.energy>=this.data.stats.energy ? 'super' :
        actions.special?.pressed ? 'special' : actions.punch?.pressed ? 'punch' : actions.kick?.pressed ? 'kick' : null;
      if (attack) {
        this.attackName=attack; this.attackFacing=this.facing; this.hitTargets.clear();
        this.hitTimes.clear();
        this.hitIndex = 0; this.travelled = 0;
        if (attack === 'super') this.energy = 0;
        this.setState('attack-startup'); return;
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
  receiveBlock(duration) {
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
