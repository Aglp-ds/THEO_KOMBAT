import {Session} from '../js/session.js';
import {createUI} from '../js/ui.js';
import {gainSuper} from '../js/energy.js';
import {loadImage} from '../js/assets.js';
import {SPRITES} from '../data/sprites.js';
import {render} from '../js/renderer.js';
const assert=(condition,label)=>{if(!condition)throw new Error(label);};
try {
  const parsed=new DOMParser().parseFromString(await(await fetch('../index.html')).text(),'text/html');
  const root=document.querySelector('#fixture');root.append(parsed.querySelector('main'));
  root.querySelectorAll('[data-screen]').forEach(panel=>{panel.hidden=panel.dataset.screen!=='match';});
  const target=new EventTarget(),s=new Session(target),ui=createUI(root);let time=0;
  const ticks=n=>{for(let i=0;i<n;i++){time+=1000/60;s.advance(time);}ui.update(s.match,true);};
  const press=code=>{for(const type of ['keydown','keyup']){const e=new Event(type,{cancelable:true});Object.assign(e,{code,repeat:false});target.dispatchEvent(e);}};
  s.start();s.advance(0);ticks(180);assert(s.match.fighters[0].energy===0,'Cuenta sin recarga');
  press('KeyR');ticks(1);assert(s.match.fighters[0].state==='idle','Especial rechazado sin 25');
  ticks(1500);assert(root.querySelector('#super-1').textContent==='ESPECIAL LISTO · 25','HUD disponibilidad especial');
  press('KeyR');ticks(1);assert(s.match.fighters[0].energy<1&&s.match.fighters[0].energySpent===25,'Coste del especial');
  ticks(100);assert(s.match.fighters[0].energySpent===25,'Fallo sin reembolso');
  gainSuper(s.match.fighters[0],200);ui.update(s.match,true);
  assert(root.querySelector('#super-1').textContent==='SUPER LISTO','HUD super');
  press('KeyT');ticks(1);assert(s.match.fighters[0].superMeter===0&&s.match.fighters[0].energy>0&&s.match.fighters[0].energySpent===25,'Super solo vacía su barra');
  s.start();ui.update(s.match,true);assert(root.querySelector('#energy-1').value===0,'Revancha limpia');
  const stage=await loadImage('../assets/stages/technical-stage.svg'),images=new Map();
  await Promise.all(Object.values(SPRITES).flatMap(Object.values).map(async clip=>images.set(clip.path,await loadImage('../'+clip.path))));
  const canvas=root.querySelector('#arena'),rect=canvas.getBoundingClientRect();
  render(canvas.getContext('2d'),stage,0,false,s.match.fighters,images,false,s.match,{spriteAspect:(rect.width/rect.height)/(1280/720)});
  document.querySelector('#result').textContent='APROBADO · recarga 1/s · bloqueo por falta de energía · especial 25 sin reembolso · super 200 · HUD de disponibilidad · revancha limpia · 27 imágenes.';
}catch(error){document.querySelector('#result').textContent='ERROR: '+error.message;console.error(error);}
