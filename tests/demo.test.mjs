import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Match } from '../js/match.js';
import { Session } from '../js/session.js';
import { Effects } from '../js/effects.js';
import { GameAudio, soundFor } from '../js/audio.js';
import { animationFrame } from '../js/animations.js';
import { CHARACTERS } from '../data/characters.js';
import { runSuite, summarize } from '../tools/balance.mjs';
const dt=1/60,input=()=>({left:{held:false},right:{held:false},jump:{pressed:false},block:{held:false}});
test('eventos y métricas registran una ejecución/impacto; sin duplicar en render',()=>{
  const m=new Match();m.start();for(let i=0;i<180;i++)m.update(dt,[input(),input()]);
  m.fighters[0].x=500;m.fighters[1].x=624;
  let hits=0,attacks=0;
  for(let i=0;i<90;i++) {
    m.update(dt,[{...input(),punch:{pressed:i===0}},input()]);
    hits+=m.events.filter(e=>e.type==='hit').length;attacks+=m.events.filter(e=>e.type==='attack').length;
  }
  assert.equal(hits,1);assert.equal(attacks,1);assert.equal(m.metrics.hits[0],1);assert.equal(m.metrics.damage[0],66);
  assert.equal(m.metrics.moves[0].punch,1);assert.equal(m.fighters[1].health,m.fighters[1].data.stats.health-66);
});
test('cola de eventos se consume una vez, limitada; pausa y revancha descartan residuos',()=>{
  const s=new Session(new EventTarget());s.start();assert.equal(s.consumeEvents()[0].type,'countdown');assert.equal(s.consumeEvents().length,0);
  s.pendingEvents=Array(200).fill({type:'hit'});s.advance(0);s.advance(1000/60);
  assert.equal(s.consumeEvents().length,96);
  s.pendingEvents=[{type:'hit'}];s.pause();assert.equal(s.consumeEvents().length,0);
  s.pendingEvents=[{type:'result'}];s.start();assert.deepEqual(s.consumeEvents(),[{type:'countdown',value:3}]);
  assert.deepEqual(s.match.metrics.hits,[0,0]);
});
test('efectos limitados, caducan, se limpian y no mutan eventos ni simulación',()=>{
  const effects=new Effects(),m=new Match(),snapshot=JSON.stringify(m);
  const event=Object.freeze({type:'hit',x:500,y:400,damage:66,blocked:false});
  effects.ingest(Array(100).fill(event));assert.equal(effects.items.length,24);
  effects.update(.4);assert.equal(effects.items.length,0);assert.equal(JSON.stringify(m),snapshot);
  effects.ingest([{type:'result'}]);effects.update(.15);assert.equal(effects.resultTime,.15);
  effects.reset();assert.equal(effects.resultActive,false);assert.equal(effects.time,0);
});
test('animación de resultado progresa solo en presentación y mantiene pose final',()=>{
  const m=new Match();m.finish('ko',0);const f=m.fighters[0],snapshot=JSON.stringify(m);
  assert.notEqual(animationFrame(f,0).frame,animationFrame(f,2).frame);
  assert.equal(animationFrame(f,2).frame,animationFrame(f).frame);
  assert.equal(JSON.stringify(m),snapshot);
});
test('cues originales: grave Kevin, agudo Felipe, guardia diferenciada y eventos mudos',()=>{
  assert.ok(soundFor({type:'hit',actor:0}).frequency<soundFor({type:'hit',actor:1}).frequency);
  assert.equal(soundFor({type:'hit',blocked:true}).wave,'triangle');assert.equal(soundFor({type:'unknown'}),null);
});
test('audio sin API falla de forma controlada; mute/reset detiene nodos',async()=>{
  const unavailable=new GameAudio(()=>{throw new Error('sin API');});assert.equal(await unavailable.unlock(),false);
  assert.doesNotThrow(()=>unavailable.play([{type:'hit'}]));
  let started=0,stopped=0;
  const param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
  const context={state:'running',currentTime:0,destination:{},createOscillator:()=>({frequency:param,connect(){},disconnect(){},start(){started++;},stop(){stopped++;}}),createGain:()=>({gain:param,connect(){},disconnect(){}})};
  const audio=new GameAudio(()=>context);await audio.unlock();audio.play([{type:'fight'}]);assert.equal(started,1);
  audio.setMuted(true);assert.equal(audio.nodes.size,0);audio.play([{type:'hit'}]);assert.equal(started,1);assert.ok(stopped>=1);
});
test('28 partidas guionizadas iguales a 30/60/144 FPS; estadísticas intactas',()=>{
  const stats=JSON.stringify(CHARACTERS),reference=runSuite(60);
  assert.deepEqual(runSuite(30),reference);assert.deepEqual(runSuite(144),reference);
  assert.equal(JSON.stringify(CHARACTERS),stats);const summary=summarize(reference);
  assert.equal(summary.matches,28);assert.equal(summary.winsKevin+summary.winsFelipe+summary.draws,28);
  assert.ok(summary.contacts>0);assert.ok(summary.specials[0]+summary.specials[1]>0);
  for(const row of reference)for(const energy of row.energy)assert.ok(Math.abs(energy.gained-energy.spent-energy.remaining)<1e-7,'Conservación del presupuesto de energía');
  // Supers are not guaranteed in 99 s with the new economy; dedicated tests
  // cover activation. This suite measures their actual frequency, including zero.
});
test('100 revanchas no arrastran vida, efectos lógicos, métricas, resultados o entradas',()=>{
  const s=new Session(new EventTarget());
  for(let i=0;i<100;i++) {
    s.start();s.match.phase='active';s.match.fighters[1].health=0;s.match.finish('ko',0);
    s.pendingEvents.push({type:'hit'});s.start();assert.equal(s.match.fighters[1].health,s.match.fighters[1].data.stats.health);
    assert.equal(s.match.fighters[0].energy,0);assert.equal(s.match.result,null);assert.equal(s.controls.held.size,0);
    assert.equal(s.match.metrics.ticks,0);assert.deepEqual(s.pendingEvents,[{type:'countdown',value:3}]);
  }
});
