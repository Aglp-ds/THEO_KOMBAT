import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ComputerPlayer} from '../js/ai.js';
import {Session} from '../js/session.js';
import {Match} from '../js/match.js';
const dt=1/60;
const session=(ids=['kevin','felipe'],mode='solo')=>{
  const target=new EventTarget(),s=new Session(target);s.computer=new ComputerPlayer(42);s.start(ids,mode);s.advance(0);
  return {s,target};
};
function run(s,ticks){for(let i=0;i<ticks;i++)s.advance((s.clock.previous??0)+1000/60);}
function key(target,code){const e=new Event('keydown',{cancelable:true});Object.assign(e,{code,repeat:false});target.dispatchEvent(e);}
function closeMatch(){const m=new Match();m.phase='active';m.fighters[0].x=500;m.fighters[1].x=624;return m;}
const summary=s=>({fighters:s.match.fighters.map(f=>({x:f.x,y:f.y,health:f.health,energy:f.energy,state:f.state})),metrics:s.match.metrics,result:s.match.result,remaining:s.match.remaining});

test('CPU espera la cuenta y el intervalo de reacción, y no modifica combatientes al decidir',()=>{
  const m=new Match(),cpu=new ComputerPlayer(42),before=JSON.stringify(m);
  for(let i=0;i<300;i++)assert.ok(Object.values(cpu.sample(dt,m)).every(a=>!a.held&&!a.pressed));
  assert.equal(JSON.stringify(m),before);m.phase='active';
  assert.ok(Object.values(cpu.sample(dt,m)).every(a=>!a.held&&!a.pressed));
  const snapshot=JSON.stringify(m);cpu.sample(.3,m);assert.equal(JSON.stringify(m),snapshot);
});
test('CPU produce puño, patada, especial, bloqueo, salto y super mediante entradas normales',()=>{
  for(const [value,move] of [[.2,'punch'],[.6,'kick'],[.95,'special']]){
    const m=closeMatch(),cpu=new ComputerPlayer();cpu.random=()=>value;
    m.fighters[1].energy=25;
    assert.equal(cpu.sample(.3,m)[move].pressed,true);
    assert.equal(cpu.sample(dt,m)[move].pressed,false);
  }
  const m=closeMatch(),cpu=new ComputerPlayer();cpu.random=()=>0;
  m.fighters[0].state='attack-startup';assert.equal(cpu.sample(.3,m).block.held,true);
  m.fighters[0].state='idle';m.fighters[1].energy=200;cpu.clear();
  assert.equal(cpu.sample(.3,m).super.pressed,true);
  m.fighters[1].energy=0;m.fighters[1].x=900;cpu.clear();const jump=cpu.sample(.3,m);
  assert.equal(jump.left.held,true);assert.equal(jump.jump.pressed,true);
});
test('CPU no solicita super sin energía ni ataca en daño/caída/aturdimiento',()=>{
  const m=closeMatch(),cpu=new ComputerPlayer();cpu.random=()=>0;
  assert.equal(cpu.sample(.3,m).super.pressed,false);
  for(const state of ['damage','falling','rising','stunned','attack-recovery']){
    m.fighters[1].state=state;cpu.clear();assert.ok(Object.values(cpu.sample(.3,m)).every(a=>!a.held&&!a.pressed));
  }
});
test('solo: ambos personajes CPU se acercan, dañan y completan la partida sin teclas P2',()=>{
  for(const ids of [['kevin','felipe'],['felipe','kevin']]){
    const {s}=session(ids);run(s,180);assert.equal(s.match.activeTime,0);
    const initial=s.match.fighters[1].x;run(s,180);assert.notEqual(s.match.fighters[1].x,initial);
    run(s,6000);assert.equal(s.match.phase,'finished');assert.equal(s.match.result.winner,1);
    assert.ok(s.match.metrics.damage[1]>0);assert.equal(s.match.metrics.damage[0],0);
    const frozen=summary(s);run(s,60);assert.deepEqual(summary(s),frozen);
  }
});
test('teclado de P2 se ignora en solo, pero funciona en dos jugadores',()=>{
  const a=session(),b=session();run(a.s,180);run(b.s,180);
  for(const code of ['ArrowLeft','ArrowUp','KeyJ','KeyK','ArrowDown','KeyU','KeyI'])key(b.target,code);
  run(a.s,300);run(b.s,300);assert.deepEqual(summary(a.s),summary(b.s));
  const {s,target}=session(undefined,'versus');run(s,180);key(target,'ArrowLeft');run(s,60);
  assert.ok(s.match.fighters[1].x<900);assert.equal(s.match.metrics.moves[1].punch,undefined);
});
test('pausa y revancha limpian CPU; cambio a versus elimina el control automático',()=>{
  const {s}=session(['felipe','kevin']);run(s,360);s.pause();const frozen=summary(s);
  s.advance(50000);assert.deepEqual(summary(s),frozen);assert.equal(s.computer.wait,.22);
  s.resume();s.advance(50000);assert.deepEqual(summary(s),frozen);
  s.start();assert.equal(s.mode,'solo');assert.deepEqual(s.characterIds,['felipe','kevin']);assert.equal(s.computer.wait,.22);
  assert.ok(s.match.fighters.every(f=>f.energy===0&&f.health===f.data.stats.health));
  s.start(s.characterIds,'versus');s.advance(0);run(s,480);assert.equal(s.match.fighters[1].x,900);
});
test('CPU y combate reproducibles a 30/60/144 FPS con la misma semilla',()=>{
  const results=[30,60,144].map(fps=>{
    const {s}=session();for(let frame=1;frame<=30*fps;frame++)s.advance(frame*1000/fps);
    return summary(s);
  });
  assert.deepEqual(results[0],results[1]);assert.deepEqual(results[1],results[2]);
});
