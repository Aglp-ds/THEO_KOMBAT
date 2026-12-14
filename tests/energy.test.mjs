import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ENERGY} from '../data/energy.js';
import {CHARACTERS} from '../data/characters.js';
import {MOVES} from '../data/combat.js';
import {Fighter} from '../js/fighter.js';
import {Match} from '../js/match.js';
import {Session} from '../js/session.js';
import {ComputerPlayer} from '../js/ai.js';
import {gainEnergy,canAfford} from '../js/energy.js';
import {resolveCombat} from '../js/combat.js';
import {createUI} from '../js/ui.js';
const input=(extra={})=>({left:{held:false},right:{held:false},jump:{pressed:false},block:{held:false},...extra});
const pair=id=>{
  const a=new Fighter(CHARACTERS.find(c=>c.id===id),500,1),b=new Fighter(CHARACTERS.find(c=>c.id!==id),624,-1);
  return [a,b];
};
function contact(id,name,blocked=false) {
  const fs=pair(id);fs[0].attackName=name;fs[0].state='attack-active';
  if(blocked)fs[1].state='block-active';return fs;
}
test('recompensas fijas por puño y patada, iguales en ambos personajes e independientes del daño',()=>{
  for(const id of ['kevin','felipe'])for(const [name,reward] of [['punch',3],['kick',5]])for(const blocked of [false,true]) {
    const [a,b]=contact(id,name,blocked);assert.equal(resolveCombat([a,b]).length,1);
    assert.equal(a.energy,blocked?1:reward);assert.equal(b.energy,blocked?3:2);
    assert.equal(a.energyGained,a.energy);assert.equal(b.energyGained,b.energy);
  }
});
test('especial y super no generan energía al atacante; defensa recibe una recompensa',()=>{
  for(const id of ['kevin','felipe'])for(const name of ['special','super'])for(const blocked of [false,true]) {
    const [a,b]=contact(id,name,blocked);resolveCombat([a,b]);
    assert.equal(a.energy,0);assert.equal(b.energy,blocked?3:2);
  }
});
test('fallos, guardia sin impacto y preparación/recuperación no generan recompensas',()=>{
  for(const state of ['idle','attack-startup','attack-recovery','block-active']) {
    const [a,b]=contact('kevin','punch');a.state=state;resolveCombat([a,b]);assert.equal(a.energy+b.energy,0);
  }
  const [a,b]=contact('felipe','kick');b.x=1000;assert.equal(resolveCombat([a,b]).length,0);
  assert.equal(a.energy+b.energy,0);
});
test('cada ejecución recompensa una vez, aunque se repitan contactos o se limpie hitTargets',()=>{
  const [a,b]=contact('kevin','punch');resolveCombat([a,b]);
  for(let i=0;i<10;i++){a.hitTargets.clear();resolveCombat([a,b]);}
  assert.equal(a.energy,3);assert.equal(b.energy,2);
  a.state='idle';a.update(0,input({punch:{pressed:true}}));a.state='attack-active';b.x=a.x+124;
  resolveCombat([a,b]);assert.equal(a.energy,6);assert.equal(b.energy,4);
});
test('Huracán: cuatro daños y solo +2 directo o +3 al bloquear; mezcla cuenta el primer contacto',()=>{
  for(const firstBlocked of [false,true]) {
    const [a,b]=contact('felipe','super',firstBlocked);let count=0;
    for(let i=0;i<4;i++) {
      a.hitTargets.clear();a.stateTime=i*.2;a.hitIndex=i;
      if(i>0)b.state='idle';
      count+=resolveCombat([a,b]).length;
    }
    assert.equal(count,4);assert.equal(a.energy,0);assert.equal(b.energy,firstBlocked?3:2);
    assert.equal(a.superMeter,0);assert.equal(b.superMeter,firstBlocked?4:5);
  }
});
test('especial comprueba 25 antes de activarse; consumo único aunque falle o se interrumpa',()=>{
  for(const id of ['kevin','felipe']) {
    const [a,b]=pair(id);a.energy=24;a.update(0,input({special:{pressed:true}}));assert.equal(a.state,'idle');assert.equal(a.energy,24);
    a.energy=25;a.update(0,input({special:{pressed:true}}));assert.equal(a.state,'attack-startup');assert.equal(a.energy,0);assert.equal(a.energySpent,25);
    b.x=1000;for(let i=0;i<100;i++)a.update(1/60,input());
    assert.equal(a.energySpent,25);assert.equal(b.health,b.data.stats.health);
    a.energy=25;a.update(0,input({special:{pressed:true}}));a.receiveHit();assert.equal(a.energy,0);assert.equal(a.energySpent,50);
  }
});
test('la barra anuncia 25 al alcanzar el coste y permite el especial en el paso 1500',()=>{
  const m=new Match();m.phase='active';
  const nodes={};
  const ui=createUI({querySelector:id=>nodes[id]??={}});
  const inputs=[input(),input()];
  for(let i=0;i<1499;i++)m.update(1/60,inputs);
  ui.update(m,true);
  assert.equal(nodes['#energy-text-1'].textContent,'24.9 / 200');
  assert.equal(canAfford(m.fighters[0],'special'),false);
  m.update(1/60,[input({special:{pressed:true}}),input()]);
  const [a,b]=m.fighters;
  assert.equal(a.attackName,'special');assert.equal(a.energySpent,25);assert.equal(a.energy,0);
  assert.equal(b.energy,25);assert.equal(canAfford(b,'special'),true);
  ui.update(m,true);
  assert.equal(nodes['#energy-text-2'].textContent,'25.0 / 200');
});
test('barra completa avisa una vez tanto por contacto como por recarga pasiva',()=>{
  for(const source of ['contact','passive']){
    const m=new Match();m.phase='active';
    const [a,b]=m.fighters;
    if(source==='contact'){
      a.x=500;b.x=624;a.state='attack-active';a.attackName='punch';
      a.superMeter=197;b.superMeter=198;
    }else a.superMeter=b.superMeter=200-1/60;
    m.update(1/60,[input(),input()]);
    assert.deepEqual(m.events.filter(e=>e.type==='charged').map(e=>e.actor),[0,1]);
    m.update(1/60,[input(),input()]);
    assert.equal(m.events.some(e=>e.type==='charged'),false);
  }
});
test('el especial y el super consumen únicamente su propia barra',()=>{
  const [a]=pair('kevin');a.energy=200;a.update(0,input({special:{pressed:true}}));assert.equal(a.energy,175);
  a.state='idle';a.update(0,input({super:{pressed:true}}));assert.equal(a.state,'idle');assert.equal(a.energy,175);
  a.superMeter=200;
  a.update(0,input({special:{pressed:true}}));
  assert.equal(a.superMeter,200);assert.equal(a.energy,150);
  a.state='idle';a.update(0,input({super:{pressed:true}}));
  assert.equal(a.superMeter,0);assert.equal(a.energy,150);assert.equal(a.energySpent,50);
});
test('golpes y guardia cargan la barra independiente una vez por ejecución',()=>{
  for(const name of ['punch','kick','special'])for(const blocked of [false,true]){
    const [a,b]=contact('kevin',name,blocked);
    resolveCombat([a,b]);resolveCombat([a,b]);
    assert.equal(a.superMeter,blocked?2:6);
    assert.equal(b.superMeter,blocked?4:5);
  }
});
test('capacidad, cero y ganancias al tope respetan límites y estadísticas intactas',()=>{
  const before=JSON.stringify(CHARACTERS),[a,b]=contact('kevin','kick');a.energy=199;b.energy=199;
  resolveCombat([a,b]);assert.equal(a.energy,200);assert.equal(b.energy,200);
  assert.equal(a.energyGained,1);assert.equal(b.energyGained,1);gainEnergy(a,100);assert.equal(a.energyGained,1);
  assert.equal(JSON.stringify(CHARACTERS),before);
});
test('99 segundos inactivos dan 99, sin cargar super; cuenta/pausa/resultado no recargan',()=>{
  const m=new Match();m.start();const inputs=[input(),input()];
  for(let i=0;i<180;i++)m.update(1/60,inputs);assert.equal(m.fighters[0].energy,0);
  m.pause();for(let i=0;i<60;i++)m.update(1/60,inputs);assert.equal(m.fighters[0].energy,0);m.resume();
  for(let i=0;i<5940;i++)m.update(1/60,inputs);
  assert.equal(m.phase,'finished');assert.ok(Math.abs(m.fighters[0].energy-99)<1e-8);
  assert.equal(m.fighters[0].superMeter,99);
  const energy=m.fighters[0].energy;m.update(1,inputs);assert.equal(m.fighters[0].energy,energy);
});
test('CPU respeta el nuevo coste y revancha limpia registros energéticos',()=>{
  const m=new Match();m.phase='active';m.fighters[0].x=500;m.fighters[1].x=624;
  const cpu=new ComputerPlayer();cpu.random=()=>.95;
  assert.equal(cpu.sample(.3,m).special.pressed,false);
  m.fighters[1].energy=25;cpu.clear();assert.equal(cpu.sample(.3,m).special.pressed,true);
  const s=new Session(new EventTarget());s.start();gainEnergy(s.match.fighters[0],100);s.match.fighters[0].energyTargets.add(s.match.fighters[1]);
  s.start();for(const f of s.match.fighters){assert.equal(f.energy,0);assert.equal(f.energyGained,0);assert.equal(f.energySpent,0);assert.equal(f.energyTargets.size,0);}
  assert.equal(ENERGY.comboBonus,10);assert.equal(canAfford(s.match.fighters[0],'special'),false);
});
