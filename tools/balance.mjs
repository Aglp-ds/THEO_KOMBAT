import { pathToFileURL } from 'node:url';
import { Match } from '../js/match.js';
import { FixedClock } from '../js/game.js';

// Offline scripted keyboard schedules only. Never imported by the playable game.
// No prediction, learning, adaptive opponent or runtime AI is added.
export function schedule(profile,player,tick,seed) {
  const phase=(tick+seed*7+player*11)%90;
  const guard=profile==='guard'&&phase<35;
  const retreat=profile==='spacing'&&(tick+seed*13)%150<25;
  const attackEnabled=profile!=='charge'||tick>=2400;
  const right=player===0?!retreat:retreat;
  return {left:{held:!right&&!guard},right:{held:right&&!guard},block:{held:guard},
    jump:{pressed:profile==='spacing'&&(tick+seed*7)%170===42},
    punch:{pressed:attackEnabled&&phase===40},kick:{pressed:attackEnabled&&phase===60},special:{pressed:attackEnabled&&phase===80},
    super:{pressed:tick>=2400&&phase===10}};
}
export function runScenario(profiles,seed,fps=60) {
  const match=new Match();match.start();
  const clock=new FixedClock(dt=>match.update(dt,[0,1].map(i=>schedule(profiles[i],i,match.metrics.ticks,seed))));
  for(let frame=0;frame<=fps*103&&match.phase!=='finished';frame++)clock.advance(frame*1000/fps);
  if(match.phase!=='finished')throw new Error('La partida no terminó');
  for(const f of match.fighters)if(!Number.isFinite(f.x)||!Number.isFinite(f.y)||f.health<0||f.energy<0||f.energy>200)throw new Error('Estado inválido');
  return {profiles,seed,result:match.result,duration:match.metrics.ticks/60,health:match.fighters.map(f=>f.health),metrics:match.metrics};
}
export function runSuite(fps=60) {
  const pairs=[['pressure','pressure'],['guard','pressure'],['pressure','guard'],['spacing','pressure'],['pressure','spacing'],['guard','guard'],['charge','charge']];
  return pairs.flatMap(profiles=>[1,2,3,4].map(seed=>runScenario(profiles,seed,fps)));
}
export function summarize(rows) {
  const round=n=>Number(n.toFixed(3));
  const totalTicks=rows.reduce((n,r)=>n+r.metrics.ticks,0);
  return {matches:rows.length,winsKevin:rows.filter(r=>r.result.winner===0).length,winsFelipe:rows.filter(r=>r.result.winner===1).length,
    draws:rows.filter(r=>r.result.winner===null).length,meanSeconds:round(rows.reduce((n,r)=>n+r.duration,0)/rows.length),
    minSeconds:round(Math.min(...rows.map(r=>r.duration))),maxSeconds:round(Math.max(...rows.map(r=>r.duration))),
    blockTimePercent:[0,1].map(i=>round(rows.reduce((n,r)=>n+r.metrics.blockTicks[i],0)/totalTicks*100)),
    blockedContacts:rows.reduce((n,r)=>n+r.metrics.blockedHits.reduce((a,b)=>a+b,0),0),
    contacts:rows.reduce((n,r)=>n+r.metrics.hits.reduce((a,b)=>a+b,0),0),
    supers:[0,1].map(i=>rows.reduce((n,r)=>n+(r.metrics.moves[i].super||0),0)),
    specials:[0,1].map(i=>rows.reduce((n,r)=>n+(r.metrics.moves[i].special||0),0))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const fps=Number(process.argv[2]||60),rows=runSuite(fps);
  const groups=[...new Set(rows.map(r=>r.profiles.join('/')))];
  const report={kind:'offline-scripted-not-human-balance',fps,summary:summarize(rows),groups:groups.map(profile=>({profile,...summarize(rows.filter(r=>r.profiles.join('/')===profile))}))};
  console.log(JSON.stringify(report,null,2));
}
