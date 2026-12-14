import { Match } from './match.js';
import { FixedClock } from './game.js';
import { Controls } from './controls.js';
import { ComputerPlayer } from './ai.js';
import { hitStopSeconds } from '../data/impact.js';

// Same lifecycle for live page and tests; no second RAF or document timers.
export class Session {
  constructor(target) {
    this.match=new Match();this.ticks=0;
    this.characterIds=this.match.fighters.map(f=>f.data.id);
    this.mode='versus';this.computer=new ComputerPlayer();
    this.pendingEvents=[];this.hitStop=0;
    this.controls=new Controls(target,()=>this.match.phase==='active'&&!this.match.paused);
    this.clock=new FixedClock(dt=>{
      // Leave key edges queued and freeze both players and the timer together.
      if(this.hitStop>1e-10){
        this.hitStop=Math.max(0,this.hitStop-dt);
        return;
      }
      const previous=this.match.phase;
      const inputs=this.controls.sample();
      if(this.mode==='solo')inputs[1]=this.computer.sample(dt,this.match);
      this.match.update(dt,inputs);
      if(this.match.phase==='active'){
        for(const event of this.match.events){
          if(event.type==='hit')this.hitStop=Math.max(this.hitStop,hitStopSeconds(event));
        }
      }
      if(previous==='active'||previous==='countdown') {
        this.pendingEvents.push(...this.match.events);
        if(this.pendingEvents.length>96)this.pendingEvents.splice(0,this.pendingEvents.length-96);
      }
      if(previous==='active'&&!this.match.paused) this.ticks++;
      if(this.match.phase!==previous) this.controls.clear();
    });
  }
  reset(characterIds=this.characterIds,mode=this.mode) {
    if(!['solo','versus'].includes(mode))throw new Error('Modo de juego inválido');
    this.match.reset(characterIds);this.characterIds=[...characterIds];
    this.mode=mode;this.match.mode=mode;this.computer.reset();
    this.controls.clear();this.clock.reset();this.ticks=0;this.hitStop=0;
    this.pendingEvents=[];
  }
  start(characterIds=this.characterIds,mode=this.mode) {
    this.reset(characterIds,mode);this.match.start();
    this.pendingEvents=this.match.events.slice();
  }
  pause() {
    this.controls.clear();this.computer.clear();this.clock.reset();this.pendingEvents=[];
    for(const fighter of this.match.fighters){
      fighter.clearInputHistory();
      if(fighter.combo)delete fighter.combo.queued;
      fighter.defenseQueued=false;
    }
    this.match.pause();
  }
  resume() {this.controls.clear();this.computer.clear();this.clock.reset();this.match.resume();}
  advance(timestamp) {if(!this.match.paused) this.clock.advance(timestamp);}
  consumeEvents() {const events=this.pendingEvents;this.pendingEvents=[];return events;}
}

export function bindFocusPause(session,target=window,visibility=document) {
  target.addEventListener('blur',()=>session.pause());
  visibility.addEventListener('visibilitychange',()=>{if(visibility.hidden)session.pause();});
}
