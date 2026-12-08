import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS, MOVEMENT as M } from '../data/characters.js';
import { MOVES } from '../data/combat.js';
import { Fighter } from '../js/fighter.js';
import { applyPushback, resolveCombat, hurtbox, hitbox, pushbox, overlaps } from '../js/combat.js';
import { resolvePositions } from '../js/physics.js';

const dt=1/60;
const input=(extra={})=>({left:{held:false},right:{held:false},jump:{pressed:false},block:{held:false},...extra});
const pair=()=>[new Fighter(CHARACTERS[0],500,1),new Fighter(CHARACTERS[1],624,-1)];
function step(fs, inputs=[input(),input()]) {
  fs.forEach((f,i)=>f.update(dt,inputs[i]));
  resolvePositions(fs);
  return resolveCombat(fs);
}

test('caminar contra una pushbox no mueve al rival; salto permite cruce y aterrizaje separa',()=>{
  const fs=pair();
  for(let i=0;i<120;i++) step(fs,[input({right:{held:true}}),input()]);
  assert.equal(fs[0].x,500); assert.equal(fs[1].x,624);
  assert.ok(overlaps(pushbox(fs[0]),hurtbox(fs[1]))===false || fs[0].x<fs[1].x);
  fs[0].y=M.ground-M.pushHeight-1; fs[0].x=fs[1].x+40;
  resolvePositions(fs); assert.equal(fs[0].x,664);
  fs[0].y=M.ground; resolvePositions(fs);
  assert.ok(Math.abs(fs[0].x-fs[1].x)>=M.pushRadius*2-1e-8);
  for(const f of fs) assert.ok(f.x>=M.left+M.visualMargin && f.x<=M.right-M.visualMargin);
});

test('empuje directo y bloqueado usa el ancho jugable; en pared el resto retrocede al atacante',()=>{
  const width=M.right-M.left, high=M.right-M.visualMargin, low=M.left+M.visualMargin;
  for(const [moveName,hit,block] of [['punch',.02,.015],['kick',.04,.03],['special',.06,.045]]) {
    const move=MOVES.kevin[moveName]; assert.equal(move.hitPushback,hit); assert.equal(move.blockPushback,block);
    assert.equal(MOVES.felipe[moveName].hitPushback,hit);
    assert.equal(MOVES.felipe[moveName].blockPushback,block);
    for(const fraction of [hit,block]) {
      const [a,b]=pair(), distance=fraction*width;
      applyPushback(a,b,1,distance);
      assert.ok(Math.abs(b.x-624-distance)<1e-8); assert.equal(a.x,500);
      b.x=high-10; a.x=b.x-124;
      applyPushback(a,b,1,distance);
      assert.equal(b.x,high); assert.ok(Math.abs(a.x-(high-10-124-(distance-10)))<1e-8);
      a.x=low; b.x=high;
      applyPushback(a,b,1,distance); assert.equal(a.x,low); assert.equal(b.x,high);
      b.x=low+10; a.x=b.x+124;
      applyPushback(a,b,-1,distance);
      assert.equal(b.x,low); assert.ok(Math.abs(a.x-(low+10+124+(distance-10)))<1e-8);
    }
  }
});

test('hitstun y blockstun por movimiento no se prolongan con contactos sucesivos',()=>{
  const [a,b]=pair();
  b.receiveHit(MOVES.kevin.kick.hitstun); assert.equal(b.state,'damage');
  for(let i=0;i<10;i++) b.update(dt,input());
  b.receiveHit(MOVES.kevin.kick.hitstun);
  for(let i=0;i<5;i++) b.update(dt,input());
  assert.equal(b.state,'idle');
  b.receiveBlock(MOVES.kevin.punch.blockstun); assert.equal(b.state,'block-stun');
  b.receiveBlock(MOVES.kevin.special.blockstun);
  for(let i=0;i<3;i++) b.update(dt,input({block:{held:true}}));
  assert.equal(b.state,'block-active');
  b.receiveBlock(MOVES.kevin.kick.blockstun);
  for(let i=0;i<6;i++) b.update(dt,input());
  assert.equal(b.state,'idle');
  assert.equal(a.state,'idle');
});

test('bloqueo sostenido absorbe impactos sucesivos; soltar después del stun devuelve control',()=>{
  const [a,b]=pair(); b.state='block-active'; a.state='attack-active';a.attackName='punch';
  assert.equal(resolveCombat([a,b]).length,1); assert.equal(b.state,'block-stun');
  for(let i=0;i<3;i++) b.update(dt,input({block:{held:true}}));
  assert.equal(b.state,'block-active');
  a.hitTargets.clear(); assert.equal(resolveCombat([a,b]).length,1);
  for(let i=0;i<3;i++) b.update(dt,input());
  assert.equal(b.state,'idle');
  b.update(dt,input({punch:{pressed:true}})); assert.equal(b.state,'attack-startup');
});

test('un golpe bloqueado en esquina crea espacio para que el defensor salga',()=>{
  const high=M.right-M.visualMargin;
  const [a,b]=pair(); b.x=high; a.x=high-124;
  b.state='block-active'; a.state='attack-active'; a.attackName='punch';
  const damage=b.health;
  assert.equal(resolveCombat([a,b]).length,1);
  assert.equal(b.x,high);
  assert.ok(Math.abs(a.x-(high-124-MOVES.kevin.punch.blockPushback*(M.right-M.left)))<1e-8);
  assert.ok(b.health<damage); assert.equal(b.state,'block-stun');
  for(let i=0;i<3;i++) step([a,b],[input(),input()]);
  assert.equal(b.state,'idle');
  const before=b.x;
  step([a,b],[input(),input({left:{held:true}})]);
  assert.ok(b.x<before);
});

test('un luchador elevado sigue vulnerable si la hitbox alcanza su hurtbox',()=>{
  const [a,b]=pair(); a.state='attack-active';a.attackName='kick';
  b.state='jump';b.y=M.ground-30;
  assert.ok(overlaps(hitbox(a),hurtbox(b)));
  assert.equal(resolveCombat([a,b]).length,1); assert.equal(b.state,'damage');
});
