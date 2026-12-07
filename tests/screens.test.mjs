import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CharacterSelection } from '../js/screens.js';
import { Session } from '../js/session.js';
import { Match } from '../js/match.js';
import { resolveCombat } from '../js/combat.js';
import { soundFor } from '../js/audio.js';

test('sorteo admite P1 o P2 primero; cada selección borra la anterior',()=>{
  const selection=new CharacterSelection();
  assert.equal(selection.choose('kevin'),false);
  selection.begin(()=>0);assert.equal(selection.currentPlayer,0);
  assert.equal(selection.choose('felipe'),true);assert.equal(selection.currentPlayer,1);
  assert.equal(selection.choose('kevin'),true);assert.deepEqual(selection.picks,['felipe','kevin']);
  assert.equal(selection.currentPlayer,null);assert.equal(selection.choose('kevin'),false);
  selection.begin(()=>.99);assert.equal(selection.currentPlayer,1);assert.deepEqual(selection.picks,[null,null]);
  selection.choose('kevin');assert.equal(selection.currentPlayer,0);selection.choose('felipe');
  assert.deepEqual(selection.picks,['felipe','kevin']);
});
test('selección rechaza personajes inválidos o ya elegidos sin cambiar el turno',()=>{
  const s=new CharacterSelection();s.begin(()=>0);
  assert.equal(s.choose('inexistente'),false);assert.equal(s.currentPlayer,0);
  s.choose('kevin');assert.equal(s.choose('kevin'),false);assert.equal(s.currentPlayer,1);
  s.choose('felipe');assert.deepEqual(s.picks,['kevin','felipe']);
});
test('revancha mantiene personajes intercambiados y restaura sus estadísticas',()=>{
  const s=new Session(new EventTarget());s.start(['felipe','kevin']);
  assert.equal(s.match.fighters[0].data.id,'felipe');assert.equal(s.match.fighters[0].health,1000);
  assert.equal(s.match.fighters[1].data.id,'kevin');assert.equal(s.match.fighters[1].health,1500);
  s.match.fighters[0].health=0;s.match.fighters[1].energy=200;s.start();
  assert.deepEqual(s.match.fighters.map(f=>f.data.id),['felipe','kevin']);
  assert.equal(s.match.fighters[0].health,1000);assert.equal(s.match.fighters[1].energy,0);
  s.reset();assert.equal(s.match.phase,'ready');assert.equal(s.pendingEvents.length,0);assert.equal(s.clock.previous,null);
});
test('Match rechaza selecciones inválidas antes de modificar la partida',()=>{
  const m=new Match(),before=JSON.stringify(m);
  for(const ids of [['kevin','kevin'],['felipe'],['kevin','otro']])assert.throws(()=>m.reset(ids),/inválida/);
  assert.equal(JSON.stringify(m),before);
});
test('daño, habilidades y sonido pertenecen al personaje, no al número de jugador',()=>{
  for(const actor of [0,1]) {
    const m=new Match();m.reset(['felipe','kevin']);const [a,b]=m.fighters;a.x=500;b.x=624;
    const source=m.fighters[actor],target=m.fighters[1-actor];source.attackName='punch';source.state='attack-active';
    resolveCombat(m.fighters);assert.equal(target.lastHit.damage,actor===0?33:66);
    assert.equal(soundFor({type:'hit',actor,character:source.data.id}).frequency,actor===0?190:95);
  }
});
