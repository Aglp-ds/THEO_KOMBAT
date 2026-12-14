import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Session} from '../js/session.js';

function duel(){
  const target=new EventTarget(), session=new Session(target);
  session.start();
  session.match.phase='active';
  const [a,b]=session.match.fighters;
  a.x=500;b.x=624;
  session.advance(0);
  let frame=0;
  const step=()=>session.advance(++frame*1000/60);
  function tap(code){
    for(const type of ['keydown','keyup']){
      const event=new Event(type,{cancelable:true});
      target.dispatchEvent(Object.assign(event,{code}));
    }
  }
  return {session,a,b,step,tap};
}

test('impacto congela tres pasos, conserva una pulsación de combo y emite un solo golpe',()=>{
  const {session,a,b,step,tap}=duel();
  tap('KeyF');
  for(let i=0;i<12;i++)step();
  assert.equal(b.health,b.data.stats.health-66);
  assert.equal(session.consumeEvents().filter(e=>e.type==='hit').length,1);
  const frozen=JSON.stringify(session.match);
  tap('KeyG');
  for(let i=0;i<3;i++)step();
  assert.equal(JSON.stringify(session.match),frozen);
  assert.deepEqual(session.consumeEvents(),[]);
  for(let i=0;i<5;i++)step();
  assert.equal(a.attackName,'kick');
  assert.equal(a.state,'attack-startup');
  assert.equal(b.health,b.data.stats.health-66);
});

test('pausa limpia doble toque, revancha limpia impacto y ambas barras',()=>{
  const {session,a,b,step,tap}=duel();
  tap('KeyD');step();
  session.pause();session.resume();step();
  tap('KeyD');step();
  assert.notEqual(a.state,'dash');
  tap('KeyF');
  for(let i=0;i<12;i++)step();
  assert.ok(session.hitStop>0&&a.superMeter>0&&b.superMeter>0);
  session.start();
  assert.equal(session.hitStop,0);
  for(const f of session.match.fighters)assert.deepEqual([f.energy,f.superMeter],[0,0]);
});

test('el impacto y el reloj de partida son iguales a 30, 60 y 144 FPS',()=>{
  const snapshots=[30,60,144].map(fps=>{
    const {session,tap}=duel();
    tap('KeyF');
    for(let i=1;i<=fps;i++)session.advance(i*1000/fps);
    assert.equal(session.ticks,57);
    return JSON.stringify(session.match);
  });
  assert.equal(new Set(snapshots).size,1);
});
