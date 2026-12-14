import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { CHARACTERS, MOVEMENT as M } from '../data/characters.js';
import { SPRITES } from '../data/sprites.js';
import { MOVES } from '../data/combat.js';
import { Fighter } from '../js/fighter.js';
import { resolvePositions } from '../js/physics.js';
import { animationFrame } from '../js/animations.js';
import { FixedClock } from '../js/game.js';
const actions = (right=false, jump=false, left=false) => ({right:{held:right},left:{held:left},jump:{pressed:jump}});

test('puño, patada y rechazo recorren todas las poses y reservan el contacto para la fase activa',()=>{
  for(const data of CHARACTERS)for(const name of ['punch','kick','defensiveKick']){
    const fighter=new Fighter(data,400,1);
    fighter.energy=200;
    fighter.beginAttack(name);
    const seen=[];
    for(let tick=0;tick<120&&fighter.state.startsWith('attack-');tick++){
      const {clip,frame}=animationFrame(fighter);
      const index=clip.frames.indexOf(frame);
      assert.equal(index===MOVES[data.id][name].activeFrame,fighter.state==='attack-active');
      if(seen.at(-1)!==index)seen.push(index);
      fighter.update(1/60,actions());
    }
    assert.deepEqual(seen,[0,1,2,3,4,5],data.id+' '+name);
  }
});

test('los supers repiten solo las poses activas y completan la recuperación',()=>{
  for(const data of CHARACTERS){
    const fighter=new Fighter(data,400,1);
    fighter.superMeter=200;
    fighter.beginAttack('super');
    const poses=new Set();
    const firstRecovery=data.id==='felipe'?7:6;
    for(let tick=0;tick<150&&fighter.state.startsWith('attack-');tick++){
      const {clip,frame}=animationFrame(fighter);
      const index=clip.frames.indexOf(frame);
      assert.equal(index>=3&&index<firstRecovery,fighter.state==='attack-active');
      poses.add(index);
      fighter.update(1/60,actions());
    }
    assert.deepEqual([...poses],Array.from(SPRITES[data.id].super.frames.keys()));
  }
});

test('movimiento y animación independientes del FPS; diferencias de ficha conservadas', () => {
  for (const data of CHARACTERS) for (const fps of [30,60,144]) {
    const fighter = new Fighter(data, 200, 1);
    const clock = new FixedClock(dt => fighter.update(dt,actions(true)));
    for(let i=0;i<=fps;i++) clock.advance(i*1000/fps);
    assert.ok(Math.abs(fighter.x-(200+data.stats.moveSpeed*M.speedUnit))<1e-8);
    assert.equal(fighter.state,'walk');
    assert.ok(animationFrame(fighter).frame);
    fighter.update(1/60, actions()); assert.equal(fighter.state,'idle');
  }
});
test('salto: preparación, altura, tiempo de vuelo, aterrizaje y recuperación; no doble salto', () => {
  for (const data of CHARACTERS) {
    const fighter = new Fighter(data, 400, 1);
    fighter.update(1/60,actions(false,true)); assert.equal(fighter.state,'takeoff');
    for(let i=0;i<6;i++) fighter.update(1/60, actions());
    assert.equal(fighter.state,'jump');
    let minimum = fighter.y, steps=0;
    while(fighter.state==='jump' && steps<100) {
      fighter.update(1/60, actions(false,true)); minimum=Math.min(minimum,fighter.y); steps++;
    }
    assert.ok(Math.abs(steps/60-data.jumpDuration)<1/60+1e-9);
    assert.ok(Math.abs(M.ground-minimum-data.stats.jumpHeight*M.heightUnit)<.3);
    assert.equal(fighter.state,'landing'); assert.equal(fighter.y,M.ground);
    for(let i=0;i<Math.ceil(data.landingDuration*60);i++) fighter.update(1/60, actions(false,true));
    assert.equal(fighter.state,'idle'); assert.equal(fighter.velocityY,0);
  }
});
test('límites, separación continua en suelo y orientación hacia rival', () => {
  const fighters=CHARACTERS.map((data,i)=>new Fighter(data,i?900:380,i?-1:1));
  for(let i=0;i<1200;i++) {
    fighters[0].update(1/60,actions(true)); fighters[1].update(1/60,actions(false,false,true));
    resolvePositions(fighters);
    assert.ok(fighters[1].x-fighters[0].x>=2*M.pushRadius-1e-9);
  }
  fighters[0].x=-100; fighters[1].x=-10; resolvePositions(fighters);
  assert.ok(fighters[0].x>=M.left+M.visualMargin);
  assert.ok(fighters[1].x-fighters[0].x>=2*M.pushRadius);
  fighters[0].x=1500; fighters[1].x=1400; resolvePositions(fighters);
  assert.ok(fighters.every(f=>f.x<=M.right-M.visualMargin));
  assert.equal(fighters[0].facing,-1); assert.equal(fighters[1].facing,1);
});
test('manifiestos: archivos reales, dimensiones PNG, regiones y escala uniforme por clip', async () => {
  for(const clips of Object.values(SPRITES)) for(const clip of Object.values(clips)) {
    const bytes=await readFile(new URL(`../${clip.path}`,import.meta.url));
    assert.equal(bytes.readUInt32BE(16),clip.width); assert.equal(bytes.readUInt32BE(20),clip.height);
    assert.ok(clip.scale>0);
    for(const frame of clip.frames) {
      const [x,y,w,h]=frame.rect;
      assert.ok(x>=0 && y>=0 && w>0 && h>0 && x+w<=clip.width && y+h<=clip.height);
      assert.ok(frame.duration>0); assert.equal(frame.anchor.length,2);
      assert.ok(Math.max(frame.anchor[0],w-frame.anchor[0])*clip.scale<=M.visualMargin);
    }
  }
});
test('cruce aéreo provisional exige separación vertical y actualiza orientación', () => {
  const a=new Fighter(CHARACTERS[0],600,1), b=new Fighter(CHARACTERS[1],620,-1);
  b.y=M.ground-240; resolvePositions([a,b]);
  assert.equal(a.x,600); assert.equal(b.x,620);
  b.x=590; resolvePositions([a,b]); assert.equal(a.facing,-1); assert.equal(b.facing,1);
  b.y=M.ground; resolvePositions([a,b]);
  assert.ok(a.x-b.x>=M.pushRadius*2);
});
test('reposo/caminar repiten; salto usa poses por fase sin cambiar la simulación', () => {
  for(const data of CHARACTERS) {
    const f=new Fighter(data,300,1);
    const first=animationFrame(f).frame;
    f.animationTime=SPRITES[data.id].idle.frames.reduce((s,f)=>s+f.duration,0);
    assert.equal(animationFrame(f).frame,first);
    f.state='takeoff'; assert.equal(animationFrame(f).frame,SPRITES[data.id].jump.frames[1]);
    f.state='jump'; f.flightTime=data.jumpDuration*.5;
    assert.equal(animationFrame(f).frame,SPRITES[data.id].jump.frames[3]);
    f.state='landing'; assert.equal(animationFrame(f).frame,SPRITES[data.id].jump.frames[5]);
    assert.equal(f.x,300); assert.equal(f.y,M.ground);
  }
});
