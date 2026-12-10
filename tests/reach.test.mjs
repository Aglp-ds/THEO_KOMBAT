import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CHARACTERS} from '../data/characters.js';
import {SPRITES} from '../data/sprites.js';
import {MOVES,COMBAT} from '../data/combat.js';
import {Fighter} from '../js/fighter.js';
import {resolveCombat,hitbox} from '../js/combat.js';
import {resolvePositions} from '../js/physics.js';
import {render} from '../js/renderer.js';

const input=(extra={})=>({left:{held:false},right:{held:false},jump:{pressed:false},block:{held:false},...extra});
function pair(id,move,distance,facing=1) {
  const data=CHARACTERS.find(c=>c.id===id),other=CHARACTERS.find(c=>c.id!==id);
  const a=new Fighter(data,640,facing),b=new Fighter(other,640+facing*distance,-facing);
  a.state='attack-active';a.attackName=move;a.attackFacing=facing;return [a,b];
}
test('puños y patadas de ambos: dentro conecta, tocar el límite o estar fuera falla, en ambos sentidos',()=>{
  for(const id of ['kevin','felipe'])for(const name of ['punch','kick'])for(const facing of [-1,1]) {
    const limit=30+MOVES[id][name].range+COMBAT.hurtWidth/2;
    for(const offset of [-.1,0,20]) {
      const fs=pair(id,name,limit+offset,facing),before=fs[1].health;
      assert.equal(resolveCombat(fs).length,offset<0?1:0,`${id} ${name} ${facing} ${offset}`);
      assert.equal(fs[1].health<before,offset<0);
    }
  }
});
test('hitbox básica no supera la extensión de la pose activa; Felipe no patea a 200 unidades',()=>{
  for(const id of ['kevin','felipe'])for(const name of ['punch','kick']) {
    const move=MOVES[id][name],clip=SPRITES[id][name],frame=clip.frames[move.activeFrame];
    const visibleTip=(frame.rect[2]-frame.anchor[0])*clip.scale;
    assert.ok(30+move.range<=visibleTip,`${id} ${name} hitbox sale del sprite`);
  }
  assert.equal(resolveCombat(pair('felipe','kick',200)).length,0);
  assert.equal(resolveCombat(pair('kevin','punch',200)).length,0);
});
test('empuje de primera patada de Felipe puede dejar la repetición fuera de alcance',()=>{
  const fs=pair('felipe','kick',124);assert.equal(resolveCombat(fs).length,1);
  const health=fs[1].health;fs[0].hitTargets.clear();
  assert.equal(resolveCombat(fs).length,0);assert.equal(fs[1].health,health);
});
test('Kevin puede bloquear patada cercana de Felipe y responder con puño durante su recuperación',()=>{
  const [felipe,kevin]=pair('felipe','kick',124);felipe.state='idle';kevin.state='block-active';
  let hit=false,counter=false;
  for(let tick=0;tick<120;tick++) {
    const response=hit&&kevin.state==='idle'?{punch:{pressed:true}}:{};
    felipe.update(1/60,input({kick:{pressed:felipe.state==='idle'}}));
    kevin.update(1/60,input(hit?response:{block:{held:true}}));
    resolvePositions([felipe,kevin]);
    for(const contact of resolveCombat([felipe,kevin])){
      if(contact.attacker===felipe)hit=true;
      if(contact.attacker===kevin){counter=true;break;}
    }
    if(counter)break;
  }
  assert.equal(hit,true);assert.equal(counter,true);assert.ok(felipe.health<1000);
});

// Minimal affine X recorder: prove positions, image widths and debug boxes share
// one camera, instead of compensating only sprite widths on wide canvases.
function recordingContext() {
  let sx=1,tx=0;const stack=[],images=[],boxes=[];
  return {images,boxes,get transform(){return [sx,tx];},
    save(){stack.push([sx,tx]);},restore(){[sx,tx]=stack.pop();},
    translate(x){tx+=sx*x;},scale(x){sx*=x;},
    drawImage(image,...args){if(args.length===8)images.push({image,x:tx+sx*args[4],width:sx*args[6]});},
    strokeRect(x,y,width){boxes.push({x:tx+sx*x,width:sx*width});},
    fillText(){},fillRect(){},beginPath(){},ellipse(){},fill(){},moveTo(){},lineTo(){},closePath(){},clip(){},stroke(){},
  };
}
test('vista ancha: posiciones, puño/patada y colisiones escalan juntos; render no cambia combate',()=>{
  for(const aspect of [.8,1,1.8,2.6])for(const id of ['kevin','felipe'])for(const name of ['punch','kick']) {
    const fs=pair(id,name,180),ctx=recordingContext(),before=JSON.stringify(fs);
    const images=new Map(Object.values(SPRITES).flatMap(Object.values).map(clip=>[clip.path,clip.path]));
    render(ctx,'stage',0,false,fs,images,true,null,{spriteAspect:aspect});
    const clip=SPRITES[id][name],frame=clip.frames[MOVES[id][name].activeFrame];
    const pose=ctx.images.find(image=>image.image===clip.path),box=hitbox(fs[0]);
    const mappedTip=640+(fs[0].x+(frame.rect[2]-frame.anchor[0])*clip.scale-640)/aspect;
    assert.ok(Math.abs(pose.x+pose.width-mappedTip)<1e-8);
    assert.ok(ctx.boxes.some(b=>Math.abs(b.x-(640+(box.x-640)/aspect))<1e-8&&Math.abs(b.width-box.width/aspect)<1e-8));
    assert.deepEqual(ctx.transform,[1,0]);assert.equal(JSON.stringify(fs),before);
  }
});
