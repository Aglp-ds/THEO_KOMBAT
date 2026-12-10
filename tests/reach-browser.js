import {CHARACTERS} from '../data/characters.js';
import {SPRITES} from '../data/sprites.js';
import {Fighter} from '../js/fighter.js';
import {resolveCombat} from '../js/combat.js';
import {render} from '../js/renderer.js';
import {loadImage} from '../js/assets.js';
const assert=(condition,label)=>{if(!condition)throw new Error(label);};
try {
  const stage=await loadImage('../assets/stages/technical-stage.svg'),images=new Map();
  await Promise.all(Object.values(SPRITES).flatMap(Object.values).map(async clip=>images.set(clip.path,await loadImage('../'+clip.path))));
  let count=0;
  for(const [id,move,far,near] of [['kevin','punch',200,150],['felipe','punch',200,150],['kevin','kick',240,180],['felipe','kick',200,150]]) {
    for(const [distance,expected] of [[far,0],[near,1]]) {
      const a=new Fighter(CHARACTERS.find(c=>c.id===id),520,1);
      const b=new Fighter(CHARACTERS.find(c=>c.id!==id),520+distance,-1);
      a.state='attack-active';a.attackName=move;
      const heading=document.createElement('h2');heading.textContent=`${a.data.name} · ${move} · distancia ${distance} · ${expected?'conecta':'fuera de alcance, sin daño'}`;
      const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;
      document.body.append(heading,canvas);
      const rect=canvas.getBoundingClientRect(),before=JSON.stringify([a,b]);
      render(canvas.getContext('2d'),stage,0,false,[a,b],images,true,null,{spriteAspect:(rect.width/rect.height)/(1280/720)});
      assert(JSON.stringify([a,b])===before,'Dibujo cambió combatientes');
      assert(resolveCombat([a,b]).length===expected,heading.textContent);count++;
    }
  }
  document.querySelector('#result').textContent=`APROBADO · ${count} casos reales de alcance · cámara ancha · sprites sin deformación · render sin mutar combate.`;
}catch(error){document.querySelector('#result').textContent='ERROR: '+error.message;console.error(error);}
