import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS, MOVEMENT as M } from '../data/characters.js';
import { MOVES, COMBAT } from '../data/combat.js';
import { Fighter } from '../js/fighter.js';
import { resolveCombat, damageAfterDefense } from '../js/combat.js';
import { resolvePositions } from '../js/physics.js';
import { FixedClock } from '../js/game.js';
import { animationFrame } from '../js/animations.js';
const dt=1/60;
const input=(extra={})=>({left:{held:false},right:{held:false},jump:{pressed:false},block:{held:false},...extra});
const pair=()=>CHARACTERS.map((data,i)=>new Fighter(data,i?624:500,i?-1:1));
function step(fs,inputs=fs.map(()=>input())) {
  fs.forEach((f,i)=>f.update(dt,inputs[i])); resolvePositions(fs); return resolveCombat(fs);
}
function run(fs,ticks,inputs) {const events=[];for(let i=0;i<ticks;i++) events.push(...step(fs,inputs));return events;}
function start(fs,index,move,guard=false) {
  // Ability fixtures fund the new cost; rejection is tested in energy.test.mjs.
  if(move==='special')fs[index].energy=Math.max(25,fs[index].energy);
  if(guard) run(fs,7,fs.map((_,i)=>input(i!==index?{block:{held:true}}:{})));
  step(fs,fs.map((_,i)=>input(i===index?{[move]:{pressed:true}}:guard?{block:{held:true}}:{})));
}
test('recarga pasiva desde cero: 200 s sin contactos, capacidad 200 y tasa común',()=>{
  for(const data of CHARACTERS) {
    const f=new Fighter(data,500,1);
    for(let i=0;i<11999;i++) f.update(dt,input());
    assert.ok(f.energy<200); f.update(dt,input()); assert.equal(f.energy,200);
    for(let i=0;i<60;i++) f.update(dt,input()); assert.equal(f.energy,200);
    f.superMeter=0; f.update(dt,input({super:{pressed:true}})); assert.equal(f.state,'idle');
  }
});
test('especial cuesta 25 y super consume al activar, aunque falle o sea interrumpido',()=>{
  for(const index of [0,1]) {
    const fs=pair(), f=fs[index]; fs[1-index].x=index?238:1042;
    f.energy=100; start(fs,index,'special'); assert.ok(Math.abs(f.energy-(75+dt))<1e-8);
    run(fs,100); assert.equal(f.state,'idle');
    f.superMeter=200; start(fs,index,'super'); assert.equal(f.superMeter,0); assert.equal(f.state,'attack-startup');
    f.receiveHit(); assert.equal(f.state,'damage'); assert.equal(f.superMeter,0);
    run(fs,150); assert.equal(f.state,'idle'); assert.ok(f.superMeter<200);
  }
});
test('Impacto sísmico: daño único y empuje directo o bloqueado',()=>{
  for(const guard of [false,true]) {
    const fs=pair(), origin=fs[1].x;
    start(fs,0,'special',guard);
    const contacts=run(fs,100,fs.map((_,i)=>input(guard&&i===1?{block:{held:true}}:{})));
    assert.equal(contacts.length,1); assert.equal(fs[1].health,fs[1].data.stats.health-(guard?30.9375:123.75));
    assert.ok(Math.abs(fs[1].x-origin-(guard?.045:.06)*(M.right-M.left))<1e-8); assert.equal(fs[0].state,'idle');
  }
});
test('Impacto sísmico se evita con cualquier altura positiva; fallo conserva recuperación',()=>{
  const fs=pair(); start(fs,0,'special');
  run(fs,24); fs[1].y=M.ground-1; fs[1].state='jump'; fs[1].velocityY=-400;
  const contacts=run(fs,18); assert.equal(contacts.length,0); assert.equal(fs[1].health,fs[1].data.stats.health);
  assert.equal(fs[0].state,'attack-recovery'); run(fs,60); assert.equal(fs[0].state,'idle');
});
test('Cabeza caliente: daño y empuje según resultado, sin aturdimiento extra',()=>{
  for(const guard of [false,true]) {
    const fs=pair(), x=fs[0].x; start(fs,1,'special',guard);
    const contacts=run(fs,90,fs.map((_,i)=>input(guard&&i===0?{block:{held:true}}:{})));
    assert.equal(contacts.length,1); assert.equal(fs[0].health,fs[0].data.stats.health-(guard?18.75:75));
    assert.ok(Math.abs(fs[0].x-x+(guard?.045:.06)*(M.right-M.left))<1e-8); assert.equal(fs[0].pendingStun,false);
  }
});
test('Bebote imparable: detiene contacto, caída → levantamiento → stun 1.5 s',()=>{
  const fs=pair(), a=fs[0], b=fs[1], origin=b.x; a.superMeter=200; start(fs,0,'super');
  let events=[]; for(let i=0;i<60 && b.state!=='falling';i++) events.push(...step(fs));
  assert.equal(events.length,1); assert.equal(b.health,b.data.stats.health-288.75); assert.equal(a.state,'attack-recovery');
  const stopped=a.x; run(fs,10); assert.equal(a.x,stopped);
  while(b.state==='falling') step(fs);
  assert.equal(b.state,'rising'); assert.ok(b.x-origin<=.35*(M.right-M.left)+1e-8);
  assert.equal(b.pendingStun,true);
  while(b.state==='rising') step(fs);
  assert.equal(b.state,'stunned'); assert.equal(b.stateTime,0);
  b.receiveHit(); assert.equal(b.stateTime,0);
  run(fs,89); assert.equal(b.state,'stunned'); const time=b.stateTime;
  b.receiveHit(); assert.equal(b.stateTime,time); step(fs); assert.equal(b.state,'idle');
});
test('Bebote bloqueado: un daño reducido, ninguna expulsión ni stun',()=>{
  const fs=pair(); fs[0].superMeter=200; const x=fs[1].x; start(fs,0,'super',true);
  const events=run(fs,150,[input(),input({block:{held:true}})]);
  assert.equal(events.length,1); assert.equal(fs[1].health,fs[1].data.stats.health-damageAfterDefense(350,35,true));
  assert.equal(fs[1].x,x); assert.equal(fs[1].pendingStun,false); assert.equal(fs[1].state,'block-active');
});
test('Bebote se evita saltando por encima de su hitbox',()=>{
  const fs=pair(), a=fs[0], b=fs[1]; a.attackName='super';a.state='attack-active';
  b.state='jump';b.y=M.ground-240;
  assert.equal(resolveCombat(fs).length,0); assert.equal(b.health,b.data.stats.health);
  assert.equal(b.pendingStun,false); assert.equal(a.state,'attack-active');
});
test('Huracán: cuatro golpes máximo, separados 0.20 s; último empuja solo directo',()=>{
  for(const guard of [false,true]) {
    const fs=pair(); fs[1].superMeter=200; const x=fs[0].x; start(fs,1,'super',guard);
    const times=[]; const indices=[];
    for(let i=0;i<130;i++) {
      for(const event of step(fs,[input(guard?{block:{held:true}}:{}),input()])) { times.push(i);indices.push(event.hitIndex); }
      if(times.length<4) assert.equal(fs[0].x,x);
    }
    assert.deepEqual(indices,[0,1,2,3]);
    assert.deepEqual(times.slice(1).map((t,i)=>t-times[i]),[12,12,12]);
    assert.equal(fs[0].health,fs[0].data.stats.health-4*damageAfterDefense(75,80,guard));
    assert.equal(fs[0].x,x-(guard?0:35)); assert.equal(fs[1].state,'idle');
  }
});
test('ambos supers: distancia limitada, fallo recupera y no concede invulnerabilidad',()=>{
  for(const index of [0,1]) {
    const fs=pair(), f=fs[index], other=fs[1-index];
    f.x=index?1042:238; other.x=index?238:1042; other.y=0; other.state='stunned';
    f.superMeter=200; const origin=f.x; start(fs,index,'super');
    let maximum=0;
    for(let i=0;i<150;i++) {step(fs);maximum=Math.max(maximum,Math.abs(f.x-origin));}
    assert.ok(maximum<=MOVES[f.data.id].super.travel*(M.right-M.left)+1e-7);
    assert.equal(f.state,'idle'); assert.equal(other.health,other.data.stats.health);
    f.superMeter=200; start(fs,index,'super'); f.receiveHit(); assert.equal(f.state,'damage');
    assert.equal(f.superMeter,0);
  }
});
test('Huracán mantiene al menos 0.20 s entre contactos al entrar tarde en alcance',()=>{
  const fs=pair(), a=fs[1], b=fs[0]; a.superMeter=200; b.x=238; a.x=900;
  start(fs,1,'super');
  for(let i=0;i<60&&a.state!=='attack-active';i++)step(fs);
  assert.equal(a.state,'attack-active');
  run(fs,9); b.x=a.x-124;
  const times=[];
  for(let i=0;i<50;i++) {
    for(const event of step(fs)) times.push(i);
  }
  assert.ok(times.length>1 && times.length<=4);
  for(let i=1;i<times.length;i++) assert.ok(times[i]-times[i-1]>=12);
});
test('bordes y reacciones no acumulan stun; animaciones de habilidades válidas',()=>{
  const fs=pair(), b=fs[1]; b.x=M.right-M.visualMargin-1; b.launch(1,10000);
  run(fs,36); assert.equal(b.x,M.right-M.visualMargin); assert.equal(b.state,'rising');
  for(const state of ['falling','rising','stunned']) {
    b.state=state; b.stateTime=.1; b.receiveHit(); assert.equal(b.stateTime,.1);
    assert.ok(animationFrame(b).frame);
  }
  for(const f of fs) for(const name of ['special','super']) for(const phase of ['startup','active','recovery']) {
    f.attackName=name; f.state=`attack-${phase}`; f.stateTime=.05; assert.ok(animationFrame(f).frame);
  }
});
test('carga y multigolpe independientes del render; pausa no recarga ni avanza',()=>{
  for(const fps of [30,60,144]) {
    const fs=pair(); fs[1].superMeter=200; start(fs,1,'super',true);
    const clock=new FixedClock(()=>step(fs,[input({block:{held:true}}),input()]));
    for(let i=0;i<=fps*2;i++) clock.advance(i*1000/fps);
    assert.equal(fs[0].health,fs[0].data.stats.health-45); assert.ok(Math.abs(fs[1].superMeter-2)<1e-8);
    const energy=fs[1].superMeter; clock.reset(); clock.advance(600000); assert.equal(fs[1].superMeter,energy);
  }
});
