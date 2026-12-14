// Offline, reproducible CPU duels. Times exclude presentation pauses.
import {Match} from '../js/match.js';
import {ComputerPlayer} from '../js/ai.js';

const totals={rounds:0,withSuper:0,bothUsedSuper:0,perfectBlocks:0,draws:0,
  wins:{kevin:0,felipe:0},supers:{kevin:0,felipe:0}};
for(const ids of [['kevin','felipe'],['felipe','kevin']]){
  for(let seed=1;seed<=50;seed++){
    const match=new Match();
    match.reset(ids);
    match.phase='active';
    const first=new ComputerPlayer(seed*151),second=new ComputerPlayer(seed*743);
    const reversed={phase:'active',fighters:[...match.fighters].reverse()};
    const dt=1/60;
    while(match.phase==='active'){
      match.update(dt,[first.sample(dt,reversed),second.sample(dt,match)]);
      totals.perfectBlocks+=match.events.filter(e=>e.perfect).length;
    }
    totals.rounds++;
    const supers=match.metrics.moves.map(move=>move.super??0);
    if(supers.some(Boolean))totals.withSuper++;
    if(supers.every(Boolean))totals.bothUsedSuper++;
    ids.forEach((id,i)=>totals.supers[id]+=supers[i]);
    if(match.result.winner===null)totals.draws++;
    else totals.wins[ids[match.result.winner]]++;
  }
}
console.log(totals);
