// Original procedural arcade cues. No recordings, voices or external assets.
export function soundFor(event) {
  const heavy=event.character?event.character==='kevin':event.actor===0;
  if(event.type==='hit')return {frequency:event.blocked?480:heavy?95:190,end:45,duration:event.blocked?.06:.13,wave:event.blocked?'triangle':'square'};
  if(event.type==='attack')return {frequency:event.move==='super'?110:heavy?140:240,end:70,duration:event.move==='super'?.22:.045,wave:'triangle'};
  if(event.type==='countdown')return {frequency:440,end:440,duration:.08,wave:'sine'};
  if(event.type==='fight')return {frequency:660,end:880,duration:.18,wave:'triangle'};
  if(event.type==='charged')return {frequency:660,end:1100,duration:.20,wave:'sine'};
  if(event.type==='result')return {frequency:event.winner===null?330:523,end:660,duration:.3,wave:'triangle'};
  if(event.type==='land')return {frequency:70,end:40,duration:.04,wave:'triangle'};
  return null;
}
export class GameAudio {
  constructor(factory=()=>new (globalThis.AudioContext||globalThis.webkitAudioContext)()) {
    this.factory=factory;this.context=null;this.muted=false;this.nodes=new Set();this.available=true;
  }
  async unlock() {
    try {
      if(!this.context||this.context.state==='closed')this.context=this.factory();
      if(this.context.state!=='running')await this.context.resume();
      this.available=this.context.state==='running';return this.available;
    } catch {this.available=false;return false;}
  }
  stop() {for(const node of this.nodes){try{node.stop();}catch{}}this.nodes.clear();}
  setMuted(muted) {this.muted=muted;if(muted)this.stop();}
  play(events) {
    if(this.muted||!this.context||this.context.state!=='running')return;
    for(const event of events.slice(-8)) {
      const cue=soundFor(event);if(!cue)continue;
      try {
        const ctx=this.context,now=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
        osc.type=cue.wave;osc.frequency.setValueAtTime(cue.frequency,now);osc.frequency.exponentialRampToValueAtTime(cue.end,now+cue.duration);
        gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.045,now+.005);gain.gain.exponentialRampToValueAtTime(.0001,now+cue.duration);
        osc.connect(gain);gain.connect(ctx.destination);this.nodes.add(osc);
        osc.onended=()=>{this.nodes.delete(osc);osc.disconnect();gain.disconnect();};
        osc.start(now);osc.stop(now+cue.duration+.01);
      } catch {this.available=false;this.stop();return;}
    }
  }
}
