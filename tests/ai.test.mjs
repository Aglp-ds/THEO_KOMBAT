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
const summary=s=>({fighters:s.match.fighters.map(f=>({x:f.x,y:f.y,health:f.health,energy:f.energy,superMeter:f.superMeter,state:f.state})),metrics:s.match.metrics,result:s.match.result,remaining:s.match.remaining});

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
  m.fighters[0].state='attack-startup';
  assert.deepEqual(cpu.sample(.3,m).block,{held:true,pressed:true});
  assert.deepEqual(cpu.sample(dt,m).block,{held:true,pressed:false});
  m.fighters[0].state='idle';m.fighters[1].superMeter=200;cpu.clear();
  assert.equal(cpu.sample(.3,m).super.pressed,true);
  m.fighters[1].superMeter=0;m.fighters[1].x=900;cpu.clear();const jump=cpu.sample(.3,m);
  assert.equal(jump.left.held,true);assert.equal(jump.jump.pressed,true);
});
test('CPU no solicita super sin energía ni ataca en daño/caída/aturdimiento',()=>{
  const m=closeMatch(),cpu=new ComputerPlayer();cpu.random=()=>0;
  m.fighters[1].energy=200;
  assert.equal(cpu.sample(.3,m).super.pressed,false);
  for(const state of ['damage','falling','rising','stunned','attack-recovery','dash']){
    m.fighters[1].state=state;cpu.clear();assert.ok(Object.values(cpu.sample(.3,m)).every(a=>!a.held&&!a.pressed));
  }
});
test('solo Felipe CPU acorta 10% los intervalos normales y de alerta',()=>{
  for(const [id,scale] of [['kevin',1],['felipe',.9]]){
    const m=new Match();
    m.reset([id==='kevin'?'felipe':'kevin',id]);
    m.phase='active';
    const cpu=new ComputerPlayer(42);
    cpu.random=()=>.5;
    cpu.sample(dt,m);
    assert.ok(Math.abs(cpu.wait-(.22*scale-dt))<1e-10);
    cpu.sample(.3,m);
    assert.ok(Math.abs(cpu.wait-.27*scale)<1e-10);
    const rival=m.fighters[0];
    rival.attackName='punch';
    for(let i=0;i<3;i++){
      rival.state='idle';cpu.sample(dt,m);
      rival.state='attack-startup';cpu.sample(.3,m);
    }
    assert.ok(Math.abs(cpu.wait-.125*scale)<1e-10);
  }
});
test('revancha normal sortea otra semilla y una semilla explícita reproduce el plan',t=>{
  const values=[.25,.75];
  t.mock.method(Math,'random',()=>values.shift());
  const live=new ComputerPlayer(),first=live.random();
  live.reset();assert.notEqual(live.random(),first);
  const fixed=new ComputerPlayer(0),expected=fixed.random();
  fixed.reset();assert.equal(fixed.random(),expected);
});
test('solo detecta preparaciones nuevas y olvida el patrón al variar, esperar o pausar',()=>{
  const m=closeMatch(),cpu=new ComputerPlayer(42),human=m.fighters[0];
  cpu.random=()=>.65;
  human.attackName='punch';
  for(let attack=1;attack<=3;attack++){
    human.state='attack-startup';
    assert.equal(cpu.sample(.3,m).block.pressed,attack===3);
    for(let i=0;i<5;i++)cpu.sample(dt,m);
    assert.equal(cpu.repeats,attack);
    human.state='attack-recovery';cpu.sample(.3,m);
  }
  human.attackName='kick';human.state='attack-startup';
  cpu.sample(.3,m);assert.equal(cpu.repeats,1);
  human.state='idle';
  for(let i=0;i<100;i++)cpu.sample(dt,m);
  assert.equal(cpu.repeats,0);
  human.state='attack-startup';cpu.sample(dt,m);assert.equal(cpu.repeats,1);
  m.pause();cpu.sample(dt,m);assert.equal(cpu.repeats,0);
});
test('el puño inmóvil a 4 pulsaciones/s ya no gana todas las rondas de ninguno de los lados',()=>{
  for(const ids of [['kevin','felipe'],['felipe','kevin']]){
    let wins=0;
    const player={left:{held:false},right:{held:false},jump:{pressed:false},punch:{pressed:false}};
    for(let i=1;i<=40;i++){
      const cpu=new ComputerPlayer(Math.imul(i,0x9e3779b9)>>>0);
      const match=new Match();match.reset(ids);match.start();
      for(let tick=0;tick<6200&&match.phase!=='finished';tick++){
        player.punch.pressed=match.phase==='active'&&match.metrics.ticks%15===0;
        match.update(dt,[player,cpu.sample(dt,match)]);
      }
      assert.equal(match.phase,'finished');
      if(match.result.winner===1)wins++;
    }
    assert.ok(wins>0,'La CPU con '+ids[1]+' debe poder responder al puño repetido');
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
test('Kevin CPU puede elegir ambas rutas tras confirmar el primer puño',()=>{
  const match=new Match();
  match.reset(['felipe','kevin']);
  match.phase='active';
  const [felipe,kevin]=match.fighters;
  felipe.x=500;
  kevin.x=624;
  kevin.energy=25;
  const idle={left:{held:false},right:{held:false},jump:{pressed:false}};
  for(let tick=0;tick<16;tick++){
    match.update(dt,[idle,{...idle,punch:{pressed:tick===0}}]);
  }
  assert.equal(kevin.state,'attack-recovery');
  assert.ok(kevin.combo.confirmed);
  const choices=new Set();
  for(let seed=0;seed<100;seed++){
    const plan=new ComputerPlayer(seed).sample(.3,match);
    const attacks=Object.keys(plan).filter(key=>plan[key].pressed);
    assert.ok(attacks.length<=1);
    if(attacks.length)choices.add(attacks[0]);
  }
  assert.deepEqual(choices,new Set(['punch','kick']));
});
test('CPU y combate reproducibles a 30/60/144 FPS con la misma semilla',()=>{
  const results=[30,60,144].map(fps=>{
    const {s}=session();for(let frame=1;frame<=30*fps;frame++)s.advance(frame*1000/fps);
    return summary(s);
  });
  assert.deepEqual(results[0],results[1]);assert.deepEqual(results[1],results[2]);
});
