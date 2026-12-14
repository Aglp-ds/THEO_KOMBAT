// Original procedural arcade cues. No recordings, voices or external assets.
const tone = (frequency,end,duration,wave='triangle',accent=null) => ({frequency,end,duration,wave,accent});

export function soundFor(event) {
  const heavy=event.character?event.character==='kevin':event.actor===0;
  if(event.type==='hit') {
    if(event.perfect)return tone(880,1320,.16,'sine',tone(1320,1760,.19,'sine'));
    if(event.blocked)return tone(480,150,.065);
    if(event.finisher)return tone(heavy?130:260,36,.23,'triangle',tone(780,98,.09,'square'));
    if(event.move==='super'){
      if(heavy)return tone(145,32,.31,'triangle',tone(380,52,.1,'square'));
      return event.hitIndex===3 ? tone(420,56,.21,'square',tone(220,48,.17)) : tone(300,112,.075,'square');
    }
    if(event.move==='special')return heavy ? tone(115,36,.28,'triangle',tone(240,45,.12,'square')) : tone(510,73,.16,'square');
    if(event.move==='defensiveKick')return tone(620,95,.13);
    if(event.move==='kick')return tone(heavy?165:290,50,.16,'triangle',tone(410,92,.05,'square'));
    return tone(heavy?95:190,45,.13,'square');
  }
  if(event.type==='attack'){
    if(event.move==='super')return heavy ? tone(65,173,.34) : tone(210,720,.32,'sine');
    if(event.move==='special')return heavy ? tone(145,60,.32) : tone(420,210,.12);
    if(event.move==='kick'||event.move==='defensiveKick')return tone(heavy?225:385,85,.085);
    return tone(heavy?140:240,70,.045);
  }
  if(event.type==='dash')return tone(310,62,.095,'sine');
  if(event.type==='countdown')return {frequency:440,end:440,duration:.08,wave:'sine'};
  if(event.type==='fight')return {frequency:660,end:880,duration:.18,wave:'triangle'};
  if(event.type==='charged')return {frequency:660,end:1100,duration:.20,wave:'sine'};
  if(event.type==='result'&&event.reason==='ko')return tone(180,42,.52,'triangle',tone(523,784,.36,'sine'));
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
  playTone(cue,now,volume) {
    const ctx=this.context,osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type=cue.wave;
    osc.frequency.setValueAtTime(cue.frequency,now);
    osc.frequency.exponentialRampToValueAtTime(cue.end,now+cue.duration);
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(volume,now+.005);
    gain.gain.exponentialRampToValueAtTime(.0001,now+cue.duration);
    osc.connect(gain);gain.connect(ctx.destination);this.nodes.add(osc);
    osc.onended=()=>{this.nodes.delete(osc);osc.disconnect();gain.disconnect();};
    osc.start(now);osc.stop(now+cue.duration+.01);
  }
  play(events) {
    if(this.muted||!this.context||this.context.state!=='running')return;
    for(const event of events.slice(-8)) {
      const cue=soundFor(event);if(!cue)continue;
      try {
        const now=this.context.currentTime;
        this.playTone(cue,now,.045);
        if(cue.accent)this.playTone(cue.accent,now+(event.type==='result'?.16:.025),.027);
      } catch {this.available=false;this.stop();return;}
    }
  }
}
