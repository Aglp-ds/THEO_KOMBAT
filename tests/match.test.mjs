import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Match } from '../js/match.js';
import { Session, bindFocusPause } from '../js/session.js';
import { Fighter } from '../js/fighter.js';
import { CHARACTERS } from '../data/characters.js';
import { MATCH_RULES as R } from '../data/match.js';
import { FixedClock } from '../js/game.js';
const dt=1/60;
const input=(extra={})=>({left:{held:false},right:{held:false},jump:{pressed:false},block:{held:false},...extra});
const inputs=()=>[input(),input()];
const run=(match,ticks,actions=inputs())=>{for(let i=0;i<ticks;i++)match.update(dt,actions);};
const active=()=>{const m=new Match();m.start();run(m,180);return m;};
function key(target,type,code,repeat=false) { const e=new Event(type,{cancelable:true});Object.assign(e,{code,repeat});target.dispatchEvent(e); }
test('inicio y cuenta: vida completa, energía cero; no hay acciones, tiempo ni recarga antes de luchar',()=>{
  const m=new Match();run(m,600);assert.equal(m.phase,'ready');assert.equal(m.remaining,99);
  m.start();assert.equal(m.message,'3');
  run(m,179,[input({right:{held:true},super:{pressed:true}}),input()]);assert.equal(m.phase,'countdown');
  assert.equal(m.fighters[0].x,380);assert.equal(m.fighters[0].energy,0);
  run(m,1);assert.equal(m.phase,'active');assert.equal(m.remaining,99);assert.equal(m.message,'¡A PELEAR!');
  run(m,60);assert.ok(Math.abs(m.remaining-98)<1e-8);assert.ok(Math.abs(m.fighters[0].energy-1)<1e-8);
});
test('la cuenta cambia y suena cada 60 pasos, y el reloj no retrasa un paso los segundos enteros',()=>{
  const m=new Match();m.start();
  for(const value of [2,1]){
    run(m,59);assert.equal(m.message,String(value+1));
    run(m,1);assert.equal(m.message,String(value));
    assert.deepEqual(m.events,[{type:'countdown',value}]);
  }
  run(m,60);assert.deepEqual(m.events,[{type:'fight'}]);
  for(let second=1;second<=99;second++){
    run(m,59);assert.equal(Math.ceil(m.remaining),100-second);
    run(m,1);assert.equal(m.remaining,99-second);
  }
});
test('tiempo exacto 99 s activos, sin KO; empate por igual porcentaje',()=>{
  const m=active();run(m,5939);assert.equal(m.phase,'active');run(m,1);
  assert.equal(m.phase,'finished');assert.deepEqual(m.result,{reason:'time',winner:null});
  assert.equal(m.remaining,0);assert.equal(m.fighters[0].state,'draw');
});
test('desempate por porcentaje real, no vida absoluta ni redondeo del HUD',()=>{
  const m=active();m.fighters[0].health=1000;m.fighters[1].health=800;m.remaining=dt;m.update(dt,inputs());
  assert.equal(m.result.winner,1);assert.equal(m.fighters[1].state,'victory');assert.equal(m.fighters[0].state,'defeat');
  const tie=active();tie.fighters[0].health=tie.fighters[0].data.stats.health/2;tie.fighters[1].health=tie.fighters[1].data.stats.health/2;tie.remaining=dt;tie.update(dt,inputs());assert.equal(tie.result.winner,null);
  const close=active();close.fighters[0].health=close.fighters[0].data.stats.health/2+0.001;close.fighters[1].health=close.fighters[1].data.stats.health/2;close.remaining=dt;close.update(dt,inputs());assert.equal(close.result.winner,0);
});
test('KO por golpe real detiene combate y tiene precedencia al agotarse el tiempo',()=>{
  const m=active(),[a,b]=m.fighters;a.x=500;b.x=624;b.health=1;
  a.state='attack-active';a.attackName='punch';m.remaining=dt;m.update(dt,inputs());
  assert.equal(b.health,0);assert.deepEqual(m.result,{reason:'ko',winner:0});assert.equal(a.state,'victory');assert.equal(b.state,'defeat');
  const snapshot=JSON.stringify(m);run(m,500,[input({super:{pressed:true},right:{held:true}}),input()]);
  assert.equal(JSON.stringify(m),snapshot);
});
test('KO simultáneo después de resolver ambos contactos: empate',()=>{
  const m=active();m.fighters.forEach((f,i)=>{f.x=i?624:500;f.health=1;f.state='attack-active';f.attackName='punch';});
  m.update(dt,inputs());assert.deepEqual(m.result,{reason:'ko',winner:null});assert.ok(m.fighters.every(f=>f.health===0&&f.state==='draw'));
});
test('pausa de cuenta y combate conserva tiempo, energía, posiciones y recuperación',()=>{
  const m=new Match();m.start();run(m,40);m.pause();const countdown=m.countdown;run(m,100);assert.equal(m.countdown,countdown);
  m.resume();run(m,140);assert.equal(m.phase,'active');m.update(dt,[input({punch:{pressed:true}}),input()]);
  m.pause();const snapshot=JSON.stringify(m);run(m,3600);assert.equal(JSON.stringify(m),snapshot);
  m.resume();m.update(dt,inputs());assert.ok(m.fighters[0].stateTime>0);
});
test('Session: controles simultáneos, pérdida de foco, limpieza y referencia de reloj nueva',()=>{
  const target=new EventTarget(),s=new Session(target);s.start();
  s.advance(0);for(let i=1;i<=180;i++)s.advance(i*1000/60);
  assert.equal(s.match.phase,'active');
  key(target,'keydown','KeyD');key(target,'keydown','ArrowLeft');s.advance(181*1000/60);
  assert.ok(s.match.fighters[0].x>380);assert.ok(s.match.fighters[1].x<900);
  s.pause();const frozen=JSON.stringify(s.match);s.advance(60000);assert.equal(JSON.stringify(s.match),frozen);
  assert.equal(s.controls.held.size,0);assert.equal(s.controls.pressed.size,0);
  key(target,'keydown','KeyF');s.resume();s.advance(120000);assert.equal(s.match.fighters[0].state,'walk');
  s.advance(120000+1000/60);assert.equal(s.match.fighters[0].state,'idle');
  key(target,'keydown','KeyF',true);s.advance(120000+2000/60);assert.equal(s.match.fighters[0].state,'idle');
});
test('revancha reconstruye todos los estados y registros y limpia entradas/reloj',()=>{
  const target=new EventTarget(),s=new Session(target);s.start();s.match.phase='active';
  for(const f of s.match.fighters) {
    f.health=0;f.energy=200;f.x=999;f.y=300;f.velocityY=25;f.pendingStun=true;
    f.launchRemaining=123;f.travelled=222;f.hitTargets.add(s.match.fighters[0]);f.hitTimes.set(s.match.fighters[0],.4);
    f.lastHit={damage:50};f.state='stunned';f.stateTime=1;f.flightTime=.5;
  }
  key(target,'keydown','KeyF');s.clock.advance(0);s.match.finish('ko',null);s.start();
  assert.equal(s.match.phase,'countdown');assert.equal(s.match.remaining,99);assert.equal(s.match.result,null);
  assert.equal(s.match.activeTime,0);assert.equal(s.ticks,0);assert.equal(s.clock.previous,null);assert.equal(s.clock.accumulator,0);
  assert.equal(s.controls.held.size,0);assert.equal(s.controls.pressed.size,0);
  s.match.fighters.forEach((f,i)=>{
    assert.deepEqual(f,new Fighter(CHARACTERS[i],R.spawn[i],i?-1:1));assert.equal(f.hitTargets.size,0);assert.equal(f.hitTimes.size,0);
  });
  for(let i=0;i<3;i++){s.match.finish('time',0);s.start();assert.equal(s.match.fighters[1].health,1075);}
});
test('fin por tiempo independiente de 30/60/144 FPS, sin actualizar tras resultado',()=>{
  for(const fps of [30,60,144]) {
    const m=new Match();m.start();const clock=new FixedClock(dt=>m.update(dt,inputs()));
    for(let i=0;i<=fps*102;i++)clock.advance(i*1000/fps);
    assert.equal(m.phase,'finished');assert.equal(m.remaining,0);assert.equal(m.result.winner,null);
  }
});
test('listeners compartidos de blur/visibility pausan y limpian ambas entradas',()=>{
  const target=new EventTarget(),visibility=new EventTarget(),s=new Session(target);
  bindFocusPause(s,target,visibility);s.start();s.match.phase='active';
  key(target,'keydown','KeyD');key(target,'keydown','ArrowLeft');
  target.dispatchEvent(new Event('blur'));assert.equal(s.match.paused,true);assert.equal(s.controls.held.size,0);
  s.resume();visibility.hidden=false;visibility.dispatchEvent(new Event('visibilitychange'));assert.equal(s.match.paused,false);
  key(target,'keydown','KeyF');visibility.hidden=true;visibility.dispatchEvent(new Event('visibilitychange'));
  assert.equal(s.match.paused,true);assert.equal(s.controls.pressed.size,0);
});
