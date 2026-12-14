import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Match} from '../js/match.js';
import {Session} from '../js/session.js';
import {MOVEMENT} from '../data/characters.js';
import {SETTINGS} from '../data/settings.js';
import {DASH} from '../data/techniques.js';

const dt=SETTINGS.step;
const press={held:true,pressed:true};
const hold={held:true,pressed:false};
const input=(actions={})=>({left:{held:false},right:{held:false},jump:{pressed:false},...actions});
const close=(value,expected)=>assert.ok(Math.abs(value-expected)<1e-8,`${value} ≠ ${expected}`);
function duel(gap=124){
  const match=new Match();
  match.phase='active';
  const [kevin,felipe]=match.fighters;
  kevin.x=500;
  felipe.x=500+gap;
  const step=(p1,p2)=>match.update(dt,[input(p1),input(p2)]);
  return {match,kevin,felipe,step};
}

test('impulso y retirada en ambas orientaciones, sin cancelación durante recuperación',()=>{
  for(const player of [0,1])for(const key of ['left','right']){
    const {match,step}=duel(300);
    const f=match.fighters[player];
    const direction=key==='right'?1:-1;
    const move=actions=>player===0?step(actions):step({},actions);
    move({[key]:press});move();
    const origin=f.x;
    const distance=f.facing===direction?DASH.forward:DASH.backward;
    move({[key]:press});
    assert.equal(f.state,'dash');
    assert.equal(match.events.find(e=>e.type==='dash').direction,direction);
    for(let i=1;i<15;i++){
      move({punch:press,block:press,jump:press});
      assert.equal(f.state,'dash');
      if(i>=8)close(f.x,origin+direction*distance);
    }
    move();
    assert.equal(f.state,'idle');
    move({[key]:press});move();move({[key]:press});
    assert.equal(f.state,'walk');
  }
});

test('la ventana de doble toque termina a 0,25 s; mantener, alternar o pausar no la activa',()=>{
  for(const ticks of [15,16]){
    const {kevin,step}=duel(300);
    step({right:press});
    for(let i=1;i<ticks;i++)step();
    step({right:press});
    assert.equal(kevin.state,ticks===15?'dash':'walk');
  }
  const s=new Session(new EventTarget());
  s.match.phase='active';
  const [f]=s.match.fighters;
  f.update(dt,input({right:press}));
  for(let i=0;i<5;i++)f.update(dt,input({right:hold}));
  assert.equal(f.state,'walk');
  f.update(dt,input({left:press}));
  assert.equal(f.state,'walk');
  s.pause();s.resume();
  f.update(dt,input({left:press}));
  assert.equal(f.state,'walk');
});

test('el impulso respeta cuerpos y bordes y un golpe puede interrumpirlo',()=>{
  const {step,kevin,felipe}=duel();
  step({right:press},{punch:press});step();step({right:press});
  assert.equal(kevin.state,'dash');
  for(let i=0;i<4;i++)step();
  assert.equal(kevin.state,'damage');
  assert.equal(kevin.health,kevin.data.stats.health-33);
  assert.equal(felipe.x,624);
  assert.ok(felipe.x-kevin.x>=2*MOVEMENT.pushRadius);
  const wall=duel();
  wall.kevin.x=MOVEMENT.left+MOVEMENT.visualMargin+10;
  wall.step({left:press});wall.step();wall.step({left:press});
  for(let i=0;i<16;i++)wall.step();
  assert.equal(wall.kevin.x,MOVEMENT.left+MOVEMENT.visualMargin);
});

test('perfecto en preparación de Felipe durante seis pasos, sin daño y con dos pasos menos de bloqueo',()=>{
  for(const age of [0,5,6]){
    const {match,step,felipe}=duel();
    const start=11-age;
    for(let i=0;i<=11;i++){
      step(i===0?{punch:press}:{},i<start?{}:{block:i===start?press:hold});
    }
    const hit=match.events.find(e=>e.type==='hit');
    assert.equal(hit.perfect,age<6);
    assert.equal(hit.blocked,true);
    assert.equal(hit.damage,age<6?0:16.5);
    assert.equal(hit.x,607);
    assert.equal(hit.y,427.5);
    assert.ok(felipe.x>624);
    close(felipe.energy,match.activeTime+(age<6?8:3));
    assert.equal(felipe.state,'block-stun');
    step({},{block:hold});
    assert.equal(felipe.state,age<6?'block-active':'block-stun');
  }
});

test('perfecto necesita pulsar y mantener desde neutro; soltar, pausar o repetir pronto lo impide',()=>{
  const {kevin,step}=duel();
  step({block:hold});
  assert.equal(kevin.perfectWindow,0);
  step({block:press});
  assert.equal(kevin.perfectWindow,0);
  for(let i=0;i<10;i++)step();
  step({block:press});
  assert.ok(kevin.perfectWindow>0);
  step();
  assert.equal(kevin.perfectWindow,0);
  for(let i=0;i<9;i++)step();
  step({block:press});
  assert.equal(kevin.perfectWindow,0);
  for(let i=0;i<20;i++)step();
  step({block:press});
  assert.ok(kevin.perfectWindow>0);
  kevin.clearInputHistory();
  assert.equal(kevin.perfectWindow,0);
  assert.ok(kevin.perfectCooldown>0);
});

test('un perfecto contra Huracán protege un solo impacto y premia solo el primer contacto',()=>{
  const {match,step,kevin,felipe}=duel();
  felipe.superMeter=200;
  const hits=[];
  for(let i=0;i<80;i++){
    step(i<24?{}:{block:i===24?press:hold},i===0?{super:press}:{});
    hits.push(...match.events.filter(e=>e.type==='hit'));
  }
  assert.deepEqual(hits.map(h=>h.perfect),[true,false,false,false]);
  assert.deepEqual(hits.map(h=>h.damage),[0,11.25,11.25,11.25]);
  close(kevin.energy,8+match.activeTime);
  close(kevin.superMeter,4+match.activeTime);
});
