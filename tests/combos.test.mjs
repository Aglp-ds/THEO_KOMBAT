import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Match} from '../js/match.js';
import {Session} from '../js/session.js';
import {Fighter} from '../js/fighter.js';
import {CHARACTERS,MOVEMENT as M} from '../data/characters.js';
import {MOVES} from '../data/combat.js';
import {COMBOS} from '../data/combos.js';
import {canCancelInto,comboFinisher,comboProtected} from '../js/combos.js';
import {resolveCombat} from '../js/combat.js';
import {FixedClock} from '../js/game.js';
import {ComputerPlayer} from '../js/ai.js';
const dt=1/60,input=(extra={})=>({left:{held:false},right:{held:false},jump:{pressed:false},block:{held:false},...extra});
function setup(id='kevin',facing=1,corner=false) {
  const m=new Match();m.phase='active';const index=m.fighters.findIndex(f=>f.data.id===id);
  const a=m.fighters[index],b=m.fighters[1-index];
  b.x=corner?(facing===1?M.right-M.visualMargin:M.left+M.visualMargin):(facing===1?624:656);
  a.x=b.x-facing*124;a.facing=a.attackFacing=facing;b.facing=-facing;a.energy=25;
  return {m,index,a,b};
}
const exclusiveMoves=id=>COMBOS.offensive[id].find(route=>route.moves.at(-1)==='special').moves;
function command(f,tick){
  if(tick===0)return 'punch';
  if(f.combo?.confirmed&&!f.combo.completed&&f.state==='attack-recovery')return exclusiveMoves(f.data.id)[f.combo.step+1];
}
function complete(s,{blockFinal=false,missFinal=false}={}) {
  for(let tick=0;tick<240&&!s.a.completedCombos;tick++){
    const name=command(s.a,tick);
    if(name==='special'){
      if(blockFinal)s.b.setState('block-active');
      if(missFinal)s.b.x=s.a.x<640?1042:238;
    }
    const inputs=[input(),input()];inputs[s.index]=input(name?{[name]:{pressed:true}}:{});
    if(blockFinal&&s.a.combo?.step===exclusiveMoves(s.a.data.id).length-1)inputs[1-s.index]=input({block:{held:true}});
    s.m.update(dt,inputs);
  }
  return s;
}
test('rutas completas de Kevin y Felipe: daño base intacto, coste 25 y bonus único +10',()=>{
  for(const [id,damage,basicEnergy] of [['kevin',340*.825,8],['felipe',315*.6,11]]){
    const {m,a,b,index}=complete(setup(id));
    assert.ok(Math.abs(b.health-(b.data.stats.health-damage))<1e-8);
    assert.equal(a.energySpent,25);assert.equal(a.completedCombos,1);assert.equal(m.metrics.combos[index],1);
    assert.ok(Math.abs(a.energy-(basicEnergy+10+m.activeTime))<1e-8);
    assert.equal(b.state,'falling');assert.equal(comboProtected(b),true);assert.equal(b.pendingStun,false);
    assert.equal(m.events.filter(e=>e.type==='combo').length,1);
    const energy=a.energy;assert.equal(resolveCombat(m.fighters).length,0);assert.equal(a.energy,energy);
  }
});
test('cancelaciones solo en recuperación confirmada y dentro de la ventana, nunca al aire o bloqueado',()=>{
  const f=new Fighter(CHARACTERS[0],500,1);f.energy=25;f.beginAttack('punch');f.combo.confirmed=true;
  f.state='attack-active';assert.equal(canCancelInto(f,'kick'),false);
  f.state='attack-recovery';f.stateTime=COMBOS.cancelWindowStart;assert.equal(canCancelInto(f,'kick'),true);
  f.stateTime=COMBOS.cancelWindowEnd;assert.equal(canCancelInto(f,'kick'),true);
  f.stateTime+=dt;assert.equal(canCancelInto(f,'kick'),false);
  f.stateTime=0;f.combo.confirmed=false;assert.equal(canCancelInto(f,'kick'),false);
  f.combo.confirmed=true;assert.equal(canCancelInto(f,'punch'),true);assert.equal(canCancelInto(f,'super'),false);
});
test('la siguiente tecla se puede anticipar tras el impacto y se ejecuta al comenzar recuperación',()=>{
  const f=new Fighter(CHARACTERS[0],500,1);f.beginAttack('punch');f.combo.confirmed=true;
  f.state='attack-active';f.stateTime=0;
  f.update(dt,input({kick:{pressed:true}}));
  assert.equal(f.attackName,'punch');assert.equal(f.combo.queued,'kick');
  for(let n=0;n<10&&f.state!=='attack-recovery';n++)f.update(dt,input());
  assert.equal(f.state,'attack-recovery');
  f.update(dt,input());
  assert.equal(f.attackName,'kick');assert.equal(f.state,'attack-startup');assert.equal(f.combo.queued,undefined);
});
test('Felipe conserva los 0.25 s completos de ventana aunque su recuperación normal sea menor',()=>{
  const f=new Fighter(CHARACTERS[1],500,1);f.beginAttack('punch');f.combo.confirmed=true;
  f.state='attack-recovery';f.stateTime=0;
  for(let n=0;n<14;n++)f.update(dt,input());
  assert.equal(f.state,'attack-recovery');
  f.update(dt,input({punch:{pressed:true}}));
  assert.equal(f.attackName,'punch');assert.equal(f.state,'attack-startup');assert.equal(f.combo.step,1);
});
test('primer golpe bloqueado o fallado no inicia continuación ni da bonus',()=>{
  for(const blocked of [false,true]){
    const s=setup();if(blocked)s.b.setState('block-active');else s.b.x=1042;
    for(let tick=0;tick<100;tick++){
      const actions=input({punch:{pressed:tick===0},kick:{pressed:s.a.state==='attack-recovery'}});
      const inputs=[input(),input()];inputs[s.index]=actions;
      if(blocked)inputs[1-s.index]=input({block:{held:true}});s.m.update(dt,inputs);
    }
    assert.equal(s.a.completedCombos,0);assert.equal(s.a.energySpent,0);assert.equal(s.m.metrics.moves[s.index].kick,undefined);
    assert.equal(s.a.combo,null);assert.equal(s.b.comboKnockdown,false);
  }
});
test('secuencia inválida, ventana expirada o daño recibido termina la cadena sin derribo',()=>{
  for(const scenario of ['invalid','expire','damage']){
    const s=setup('felipe');s.m.update(dt,[input(),input({punch:{pressed:true}})]);
    for(let n=0;n<60&&s.a.state!=='attack-recovery';n++)s.m.update(dt,[input(),input()]);
    assert.equal(s.a.combo.confirmed,true);
    if(scenario==='invalid')s.a.update(dt,input({kick:{pressed:true}}));
    if(scenario==='expire')for(let n=0;n<16;n++)s.a.update(dt,input());
    if(scenario==='damage')s.a.receiveHit(.15);
    assert.equal(s.a.combo,null);assert.equal(s.a.completedCombos,0);assert.equal(s.b.comboKnockdown,false);
  }
});
test('una patada inválida tras el primer puño de Felipe corta la ruta incluso en fase activa',()=>{
  for(const invalidTick of [7,10]){
    const {m,a,b,index}=setup('felipe',-1);
    const sequence={0:'punch',[invalidTick]:'kick',11:'punch',21:'kick'};
    for(let tick=0;tick<75;tick++){
      const name=sequence[tick];
      if(tick===invalidTick){
        assert.equal(a.combo.confirmed,true);
        assert.equal(a.state,invalidTick===7?'attack-active':'attack-recovery');
      }
      m.update(dt,[input(),input(name?{[name]:{pressed:true}}:{})]);
      if(tick===invalidTick)assert.equal(a.combo,null);
    }
    assert.deepEqual(m.metrics.moves[index],{punch:1});
    assert.equal(a.completedCombos,0);
    assert.equal(b.health,b.data.stats.health-33);
  }
});
test('sin 25 antes del especial no se anticipa bonus de la ruta exclusiva',()=>{
  const s=setup('kevin');s.a.energy=0;complete(s);
  assert.equal(s.a.completedCombos,0);assert.equal(s.a.energySpent,0);
  assert.equal(s.m.metrics.moves[s.index].special,undefined);assert.equal(s.b.comboKnockdown,false);
  assert.equal(s.a.combo,null);
});
test('finalizador bloqueado o fuera de alcance paga el especial sin bonus ni caída',()=>{
  for(const id of ['kevin','felipe'])for(const option of [{blockFinal:true},{missFinal:true}]){
    const s=complete(setup(id),option);assert.equal(s.a.energySpent,25);
    assert.equal(s.a.completedCombos,0);assert.equal(s.b.comboKnockdown,false);
    assert.equal(s.m.metrics.combos[s.index],0);
  }
});
test('impactos intermedios usan 1%; guardia conserva empuje normal y daño bloqueado',()=>{
  for(const blocked of [false,true]){
    const s=setup();if(blocked)s.b.setState('block-active');const origin=s.b.x;
    for(let tick=0;tick<30&&!s.b.lastHit;tick++)s.m.update(dt,[input({punch:{pressed:tick===0}}),input({block:{held:blocked}})]);
    const expected=(blocked?MOVES.kevin.punch.blockPushback:COMBOS.intermediatePush)*(M.right-M.left);
    assert.ok(Math.abs(s.b.x-origin-expected)<1e-8);assert.equal(s.b.lastHit.damage,blocked?16.5:66);
  }
});
test('finisher cerrado no cancela a otro movimiento ni reinicia la cadena',()=>{
  const {a}=complete(setup());assert.equal(comboFinisher(a),true);
  a.state='attack-recovery';a.stateTime=0;assert.equal(canCancelInto(a,'punch'),false);
  a.update(dt,input({punch:{pressed:true}}));assert.equal(a.state,'attack-recovery');assert.equal(a.attackName,'special');
});
test('expulsión gradual 25%, centro y dos esquinas, respeta límites y transferencia al atacante',()=>{
  for(const id of ['kevin','felipe'])for(const facing of [-1,1])for(const corner of [false,true]){
    const s=complete(setup(id,facing,corner)),before=s.b.x-s.a.x;
    for(let n=0;n<36;n++)s.m.update(dt,[input(),input()]);
    assert.ok(Math.abs(Math.abs(s.b.x-s.a.x)-Math.abs(before)-.25*(M.right-M.left))<1e-7);
    if(corner)assert.equal(s.b.x,facing===1?M.right-M.visualMargin:M.left+M.visualMargin);
    for(const f of s.m.fighters)assert.ok(f.x>=M.left+M.visualMargin&&f.x<=M.right-M.visualMargin);
    assert.equal(s.b.state,'rising');
  }
});
test('caída y levantamiento protegidos: ni básicos, especiales ni supers causan daño o energía',()=>{
  const s=complete(setup());const health=s.b.health,earned=s.b.energyGained;
  for(const state of ['falling','rising'])for(const name of ['punch','kick','special','super']){
    s.b.state=state;s.b.stateTime=0;s.a.x=s.b.x-124;s.a.state='attack-active';s.a.attackName=name;s.a.hitTargets.clear();
    assert.equal(resolveCombat(s.m.fighters).length,0);assert.equal(s.b.health,health);assert.equal(s.b.energyGained,earned);
  }
});
test('el defensor recupera guardia antes de perder protección; después los golpes vuelven a bloquearse',()=>{
  for(const id of ['kevin','felipe']){
    const s=complete(setup(id));
    for(let n=0;n<60;n++){const inputs=[input({block:{held:true}}),input({block:{held:true}})];s.m.update(dt,inputs);}
    assert.equal(s.b.state,'block-active');assert.equal(s.b.comboKnockdown,false);assert.ok(s.b.wakeProtection>0);
    const health=s.b.health;
    s.a.state='attack-active';s.a.attackName='punch';s.a.x=s.b.x-s.a.facing*124;s.a.hitTargets.clear();
    assert.equal(resolveCombat(s.m.fighters).length,0);
    for(let n=0;n<12;n++)s.b.update(dt,input({block:{held:true}}));
    assert.equal(comboProtected(s.b),false);s.a.hitTargets.clear();
    assert.equal(resolveCombat(s.m.fighters).length,1);assert.equal(s.b.lastHit.blocked,true);assert.ok(s.b.health<health);
  }
});
test('control de movimiento y salto disponible durante la protección posterior, sin invulnerabilidad eterna',()=>{
  const s=complete(setup('felipe'));
  for(let n=0;n<60;n++)s.m.update(dt,[input(),input()]);
  const x=s.b.x;s.b.update(dt,input({left:{held:true}}));assert.ok(s.b.x<x);
  s.b.update(dt,input({jump:{pressed:true}}));assert.equal(s.b.state,'takeoff');
  for(let n=0;n<20;n++)s.b.update(dt,input());assert.equal(comboProtected(s.b),false);
});
test('revancha limpia cadena, bonus, protección y expulsión; no hay ciclos de objetos',()=>{
  const s=new Session(new EventTarget());s.start();s.match.phase='active';
  const a=s.match.fighters[0];a.beginAttack('punch');
  s.match.fighters[1].launchCombo('kevin',1);assert.doesNotThrow(()=>JSON.stringify(s.match));
  s.start();for(const f of s.match.fighters){assert.equal(f.combo,null);assert.equal(f.completedCombos,0);assert.equal(comboProtected(f),false);assert.equal(f.launchRemaining,0);}
});
test('combos, bonus y derribo reproducibles a 30/60/144 FPS',()=>{
  for(const id of ['kevin','felipe']){
    const results=[30,60,144].map(fps=>{
      const s=setup(id);let tick=0;
      const clock=new FixedClock(d=>{const name=command(s.a,tick++),inputs=[input(),input()];inputs[s.index]=input(name?{[name]:{pressed:true}}:{});s.m.update(d,inputs);});
      for(let frame=0;frame<=fps*4;frame++)clock.advance(frame*1000/fps);
      return {fighters:s.m.fighters,metrics:s.m.metrics,remaining:s.m.remaining};
    });
    assert.deepEqual(results[0],results[1]);assert.deepEqual(results[1],results[2]);
  }
});
test('un impacto intermedio fallado no habilita el siguiente movimiento',()=>{
  for(const id of ['kevin','felipe']){
    const s=setup(id);let missed=false;
    for(let tick=0;tick<150;tick++){
      let name=command(s.a,tick);
      if(s.a.combo?.step===1&&!s.a.combo.confirmed){s.b.x=s.a.x<640?1042:238;missed=true;}
      if(s.a.state==='attack-recovery'&&s.a.combo?.step===1)name=exclusiveMoves(id)[2];
      const inputs=[input(),input()];inputs[s.index]=input(name?{[name]:{pressed:true}}:{});s.m.update(dt,inputs);
    }
    assert.equal(missed,true);assert.equal(s.a.completedCombos,0);assert.equal(s.a.energySpent,0);assert.equal(s.b.comboKnockdown,false);
  }
});
test('perseguir y repetir puños no crea una segunda cadena inevitable al despertar en centro o esquina',()=>{
  for(const id of ['kevin','felipe'])for(const facing of [-1,1])for(const corner of [false,true]){
    const s=complete(setup(id,facing,corner));let blocked=0;
    for(let tick=0;tick<240;tick++){
      const direction=s.b.x>s.a.x?'right':'left',inputs=[input(),input()];
      inputs[s.index]=input({[direction]:{held:true},punch:{pressed:Math.abs(s.b.x-s.a.x)<150&&['idle','walk'].includes(s.a.state)}});
      inputs[1-s.index]=input({block:{held:true}});s.m.update(dt,inputs);
      for(const e of s.m.events.filter(e=>e.type==='hit')){assert.equal(e.blocked,true);blocked++;}
    }
    assert.equal(s.a.completedCombos,1);assert.equal(s.b.comboKnockdown,false);
    assert.ok(['block-active','block-stun'].includes(s.b.state));
    if(id==='felipe')assert.ok(blocked>0,'El perseguidor rápido vuelve a alcance y encuentra guardia activa');
  }
});
test('un finalizador letal entrega bonus una vez y resultado elimina protección residual',()=>{
  const s=setup();s.b.health=200;complete(s);
  assert.equal(s.m.phase,'finished');assert.equal(s.a.completedCombos,1);assert.equal(s.m.result.winner,s.index);
  assert.equal(s.b.health,0);assert.equal(comboProtected(s.b),false);assert.equal(s.b.launchRemaining,0);
});
test('CPU usa solo la transición autorizada y no anticipa energía del bonus',()=>{
  const m=new Match();m.phase='active';const f=m.fighters[1];f.state='attack-recovery';f.stateTime=0;
  f.attackName='kick';f.combo={step:2,targetId:'kevin',confirmed:true,completed:false,candidates:['quick','fury']};
  const cpu=new ComputerPlayer();cpu.random=()=>0;f.energy=24;
  assert.equal(cpu.sample(.3,m).special.pressed,false);
  f.energy=25;cpu.clear();assert.equal(cpu.sample(.3,m).special.pressed,true);
});
test('la pausa conserva la ventana sin avanzar y limpia entradas pendientes',()=>{
  const {m,a}=setup();a.beginAttack('punch');a.combo.confirmed=true;a.state='attack-recovery';a.stateTime=.05;
  const session=new Session(new EventTarget());session.match=m;session.pause();
  const before=JSON.stringify(m);session.advance(900000);assert.equal(JSON.stringify(m),before);
  session.controls.pressed.add('KeyG');session.resume();assert.equal(session.controls.pressed.size,0);
  assert.equal(a.stateTime,.05);assert.equal(canCancelInto(a,'kick'),true);
});
