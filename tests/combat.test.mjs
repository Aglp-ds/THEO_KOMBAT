import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS, MOVEMENT } from '../data/characters.js';
import { MOVES } from '../data/combat.js';
import { Fighter } from '../js/fighter.js';
import { FixedClock } from '../js/game.js';
import { resolvePositions } from '../js/physics.js';
import { damageAfterDefense, resolveCombat, hitbox } from '../js/combat.js';
import { animationFrame } from '../js/animations.js';
const dt=1/60;
const input=(extra={})=>({left:{held:false},right:{held:false},jump:{pressed:false},punch:{pressed:false},kick:{pressed:false},block:{held:false},...extra});
const pair=()=>CHARACTERS.map((d,i)=>new Fighter(d,i?624:500,i?-1:1));
function step(fs, inputs=fs.map(()=>input())) { fs.forEach((f,i)=>f.update(dt,inputs[i])); resolvePositions(fs); return resolveCombat(fs); }
function attack(fs, index, type='punch', block=false) {
  const inputs=fs.map((_,i)=>input(i===index?{[type]:{pressed:true}}:block?{block:{held:true}}:{}));
  if(block) for(let i=0;i<7;i++) step(fs,fs.map((_,p)=>input(p!==index?{block:{held:true}}:{})));
  step(fs,inputs);
  for(let i=0;i<90;i++) step(fs,fs.map((_,p)=>input(block&&p!==index?{block:{held:true}}:{})));
}
test('referencias exactas del GDD, decimales y defensa limitada a 0–100',()=>{
  assert.equal(damageAfterDefense(80,35),66); assert.equal(damageAfterDefense(80,35,true),16.5);
  assert.equal(damageAfterDefense(55,80),33); assert.equal(damageAfterDefense(55,80,true),8.25);
  assert.equal(damageAfterDefense(80,-10),80); assert.equal(damageAfterDefense(80,200),40);
});
test('puños integrados: ambos sentidos, directo y bloqueado; un solo impacto',()=>{
  for(const [index,direct,blocked] of [[0,66,16.5],[1,33,8.25]]) for(const guard of [false,true]) {
    const fs=pair(), target=fs[1-index]; attack(fs,index,'punch',guard);
    assert.equal(target.health,target.data.stats.health-(guard?blocked:direct));
    assert.equal(target.lastHit.blocked,guard); assert.equal(fs[index].hitTargets.size,1);
    assert.equal(fs[index].state,'idle');
  }
});
test('patadas usan daño base y permiten nueva ejecución tras recuperación',()=>{
  for(const index of [0,1]) {
    const fs=pair(), target=fs[1-index], expected=damageAfterDefense(MOVES[fs[index].data.id].kick.damage,target.data.stats.defense);
    attack(fs,index,'kick'); assert.equal(target.health,target.data.stats.health-expected);
    // Pushback may leave the second kick out of range; close the distance again.
    fs[0].x=500;fs[1].x=624;
    attack(fs,index,'kick'); assert.equal(target.health,target.data.stats.health-expected*2);
  }
});
test('fuera de alcance, detrás y sin ventana activa no hay daño; fallo recupera',()=>{
  const fs=pair(); fs[1].x=1000; attack(fs,0); assert.equal(fs[1].health,fs[1].data.stats.health); assert.equal(fs[0].state,'idle');
  fs[0].state='attack-active'; fs[0].attackFacing=-1; fs[0].hitTargets.clear(); fs[1].x=624;
  resolveCombat(fs); assert.equal(fs[1].health,fs[1].data.stats.health);
  fs[0].state='attack-recovery'; assert.equal(hitbox(fs[0]),null); resolveCombat(fs); assert.equal(fs[1].health,fs[1].data.stats.health);
});
test('bloqueo: preparación vulnerable, activo sostenido, recuperación; no ataca bloqueando',()=>{
  const fs=pair(), f=fs[1]; f.update(dt,input({block:{held:true}})); assert.equal(f.state,'block-startup');
  assert.equal(animationFrame(f).frame!==undefined,true);
  for(let i=0;i<6;i++) f.update(dt,input({block:{held:true},punch:{pressed:true}}));
  assert.equal(f.state,'block-active');
  for(let i=0;i<60;i++) f.update(dt,input({block:{held:true}}));
  assert.equal(f.state,'block-active');
  f.update(dt,input()); assert.equal(f.state,'block-recovery');
  for(let i=0;i<6;i++) f.update(dt,input({kick:{pressed:true}})); assert.equal(f.state,'idle');
  f.state='block-startup'; f.stateTime=0;
  fs[0].state='attack-active'; fs[0].attackName='punch'; resolveCombat(fs);
  assert.equal(f.health,f.data.stats.health-66); assert.equal(f.state,'damage');
});
test('ataque no cancela con salto, bloqueo u otro ataque; sin ataques aéreos',()=>{
  const f=pair()[0]; f.update(dt,input({punch:{pressed:true}}));
  f.update(dt,input({kick:{pressed:true},jump:{pressed:true},block:{held:true}}));
  assert.equal(f.state,'attack-startup'); assert.equal(f.attackName,'punch');
  f.state='jump'; f.y=400; f.velocityY=-100;
  f.update(dt,input({punch:{pressed:true},block:{held:true}})); assert.equal(f.state,'jump');
});
test('contactos simultáneos intercambian golpes sin depender del orden del array',()=>{
  for(const reverse of [false,true]) {
    const fs=pair(); fs.forEach(f=>{f.state='attack-active';f.attackName='punch';});
    resolveCombat(reverse?[...fs].reverse():fs);
    assert.equal(fs[0].health,fs[0].data.stats.health-33); assert.equal(fs[1].health,fs[1].data.stats.health-66);
    assert.equal(fs[0].state,'damage'); assert.equal(fs[1].state,'damage');
    resolveCombat(fs); assert.equal(fs[0].health,fs[0].data.stats.health-33);
  }
});
test('Bebote imparable se detiene antes de calcular la reacción a un puño simultáneo',()=>{
  for(const reverse of [false,true]){
    const [kevin,felipe]=pair();
    const fighters=reverse?[felipe,kevin]:[kevin,felipe];
    kevin.superMeter=kevin.data.stats.energy;
    for(let tick=0;tick<=24;tick++){
      const actions=fighters.map(f=>f===kevin
        ?input({super:{pressed:tick===0}})
        :input({punch:{pressed:tick===18}}));
      const contacts=step(fighters,actions);
      assert.equal(contacts.length,tick===24?2:0);
    }
    assert.equal(felipe.state,'falling');
    assert.equal(kevin.state,'damage');
    assert.equal(kevin.hitDuration,.8);
    for(let i=0;i<47;i++)step(fighters);
    assert.equal(kevin.state,'damage');
    step(fighters);
    assert.equal(kevin.state,'idle');
  }
});
test('daño interrumpe, conserva recuperación comprometida y respeta suelo en el aire',()=>{
  const f=pair()[0]; f.update(dt,input({kick:{pressed:true}})); f.receiveHit();
  assert.ok(f.hitDuration>=.8-dt); assert.equal(f.state,'damage');
  for(let i=0;i<60;i++) f.update(dt,input()); assert.equal(f.state,'idle');
  f.update(dt,input({jump:{pressed:true}})); for(let i=0;i<12;i++) f.update(dt,input());
  assert.ok(f.y<MOVEMENT.ground); f.receiveHit();
  for(let i=0;i<90;i++) f.update(dt,input());
  assert.equal(f.y,MOVEMENT.ground); assert.equal(f.velocityY,0); assert.equal(f.state,'idle');
});
test('vida no negativa; salto fuera del rectángulo de contacto esquiva',()=>{
  const fs=pair(); fs[1].health=1; attack(fs,0); assert.equal(fs[1].health,0);
  const airborne=pair(); airborne[0].state='attack-active'; airborne[0].attackName='punch'; airborne[1].y=200;
  resolveCombat(airborne); assert.equal(airborne[1].health,airborne[1].data.stats.health);
});
test('combate produce el mismo daño a 30, 60 y 144 FPS',()=>{
  for(const fps of [30,60,144]) {
    const fs=pair(); let ticks=0;
    const clock=new FixedClock(()=>{step(fs,[input({punch:{pressed:ticks++===0}}),input()]);});
    for(let i=0;i<=fps*2;i++) clock.advance(i*1000/fps);
    assert.equal(fs[1].health,fs[1].data.stats.health-66); assert.equal(fs[0].state,'idle'); assert.equal(ticks,120);
  }
});
