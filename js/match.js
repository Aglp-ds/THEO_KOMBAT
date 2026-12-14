import { CHARACTERS, MOVEMENT } from '../data/characters.js';
import { MATCH_RULES } from '../data/match.js';
import { Fighter } from './fighter.js';
import { resolvePositions } from './physics.js';
import { resolveCombat } from './combat.js';
import {resolvePendingCombos} from './combos.js';

// Keep whole-second boundaries exact for the countdown, its cues and the HUD.
function advanceTimer(seconds,dt) {
  const next=Math.max(0,seconds-dt);
  const whole=Math.round(next);
  return Math.abs(next-whole)<1e-8?whole:next;
}

export class Match {
  constructor() { this.reset(); }
  reset(characterIds=CHARACTERS.map(c=>c.id)) {
    if(characterIds.length!==2||new Set(characterIds).size!==2||characterIds.some(id=>!CHARACTERS.some(c=>c.id===id)))throw new Error('Selección de personajes inválida');
    this.fighters=characterIds.map((id,i)=>new Fighter(CHARACTERS.find(c=>c.id===id),MATCH_RULES.spawn[i],i?-1:1));
    this.phase='ready'; this.paused=false; this.remaining=MATCH_RULES.duration;
    this.countdown=MATCH_RULES.countdown; this.activeTime=0; this.result=null;
    this.events=[];
    this.metrics={ticks:0,blockTicks:[0,0],hits:[0,0],blockedHits:[0,0],damage:[0,0],moves:[{},{}],combos:[0,0]};
  }
  start() { if(this.phase==='ready') {this.phase='countdown';this.events=[{type:'countdown',value:3}];} }
  pause() { if(['countdown','active'].includes(this.phase)) this.paused=true; }
  resume() { this.paused=false; }
  update(dt,inputs) {
    if(this.paused || this.phase==='ready' || this.phase==='finished') return;
    this.events=[];
    if(this.phase==='countdown') {
      const previous=Math.ceil(this.countdown);
      this.countdown=advanceTimer(this.countdown,dt);
      if(this.countdown===0) {this.phase='active';this.events.push({type:'fight'});}
      else if(Math.ceil(this.countdown)!==previous) this.events.push({type:'countdown',value:Math.ceil(this.countdown)});
      return;
    }
    const before=this.fighters.map(f=>({state:f.state,superMeter:f.superMeter}));
    this.fighters.forEach((fighter,i)=>fighter.update(dt,inputs[i]));
    resolvePositions(this.fighters);
    this.metrics.ticks++;
    this.fighters.forEach((f,i)=>{
      if(f.state==='block-active')this.metrics.blockTicks[i]++;
      if(f.state==='dash'&&before[i].state!=='dash')
        this.events.push({type:'dash',actor:i,x:f.x,y:f.y,direction:f.dashDirection});
      if(f.state==='attack-startup'&&before[i].state!=='attack-startup') {
        this.metrics.moves[i][f.attackName]=(this.metrics.moves[i][f.attackName]||0)+1;
        this.events.push({type:'attack',actor:i,character:f.data.id,move:f.attackName,x:f.x,y:f.y-150});
      }
      if(f.state==='attack-active'&&before[i].state!=='attack-active')this.events.push({type:'active',actor:i,character:f.data.id,move:f.attackName,x:f.x,y:f.y});
      if(f.state==='landing'&&before[i].state==='jump')this.events.push({type:'land',actor:i,x:f.x,y:f.y});
    });
    const contacts=resolveCombat(this.fighters);
    for(const contact of contacts) {
      const actor=this.fighters.indexOf(contact.attacker),target=this.fighters.indexOf(contact.target);
      const damage=contact.target.lastHit.damage;
      this.metrics.hits[actor]++;this.metrics.damage[actor]+=damage;
      if(contact.blocked)this.metrics.blockedHits[actor]++;
      this.events.push({
        type:'hit',actor,target,character:contact.attacker.data.id,move:contact.attacker.attackName,
        blocked:contact.blocked,perfect:contact.perfect,finisher:contact.comboOutcome==='finisher',
        hitIndex:contact.hitIndex,damage,x:contact.x,y:contact.y,
      });
      if(contact.comboOutcome==='finisher'||contact.comboOutcome==='defensive'){
        this.metrics.combos[actor]++;
        this.events.push({type:contact.comboOutcome==='defensive'?'defensive':'combo',actor,x:contact.attacker.x,y:contact.attacker.y-285});
      }
    }
    for(const {attacker} of resolvePendingCombos(this.fighters)){
      const actor=this.fighters.indexOf(attacker);
      this.metrics.combos[actor]++;
      this.events.push({type:'combo',actor,x:attacker.x,y:attacker.y-285});
    }
    this.fighters.forEach((f,i)=>{
      if(f.superMeter>=f.data.stats.energy&&before[i].superMeter<f.data.stats.energy)this.events.push({type:'charged',actor:i});
    });
    this.activeTime+=dt;this.remaining=advanceTimer(this.remaining,dt);
    // Resolve all contacts in the tick before deciding simultaneous KO.
    const dead=this.fighters.map(f=>f.health<=0);
    if(dead.some(Boolean)) this.finish('ko',dead[0]===dead[1]?null:dead[0]?1:0);
    else if(this.remaining===0) {
      const [a,b]=this.fighters;
      const difference=a.health*b.data.stats.health-b.health*a.data.stats.health;
      this.finish('time',Math.abs(difference)<1e-8?null:difference>0?0:1);
    }
  }
  finish(reason,winner) {
    this.phase='finished';this.paused=false;this.result={reason,winner};
    this.events.push({type:'result',reason,winner});
    this.fighters.forEach((f,i)=>{
      f.y=MOVEMENT.ground;f.velocityY=0;
      f.comboKnockdown=false;f.wakeProtection=0;f.comboTravelStep=0;f.launchRemaining=0;f.pendingStun=false;
      f.pendingComboFinish=null;f.defensiveWindow=0;f.defenseQueued=false;
      f.setState(winner===null?'draw':winner===i?'victory':'defeat');
    });
  }
  get message() {
    if(this.paused) return 'PAUSA';
    if(this.phase==='ready') return 'DOS JUGADORES · ¿LISTOS?';
    if(this.phase==='countdown') return `${Math.ceil(this.countdown)}`;
    if(this.phase==='finished') {
      const prefix=this.result.reason==='ko'?'KO':'TIEMPO';
      return `${prefix} · ${this.result.winner===null?'EMPATE':`GANA ${this.fighters[this.result.winner].data.name.toUpperCase()}`}`;
    }
    return this.activeTime<MATCH_RULES.fightBanner?'¡A PELEAR!':'';
  }
}
