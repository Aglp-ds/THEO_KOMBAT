import { CHARACTERS } from '../data/characters.js';
import { SPRITES } from '../data/sprites.js';
import { Fighter } from '../js/fighter.js';
import { resolvePositions } from '../js/physics.js';
import { resolveCombat } from '../js/combat.js';
import { loadImage } from '../js/assets.js';
import { render } from '../js/renderer.js';
const input = (extra={})=>({left:{held:false},right:{held:false},jump:{pressed:false},block:{held:false},...extra});
const pair=()=>CHARACTERS.map((data,i)=>new Fighter(data,i?624:500,i?-1:1));
const step=(fs,inputs=fs.map(()=>input()))=>{fs.forEach((f,i)=>f.update(1/60,inputs[i]));resolvePositions(fs);return resolveCombat(fs);};
const assert=(condition,message)=>{if(!condition)throw new Error(message);};
try {
  const stage=await loadImage('../assets/stages/technical-stage.svg');
  const images=new Map();
  await Promise.all(Object.values(SPRITES).flatMap(Object.values).map(async clip=>images.set(clip.path,await loadImage(`../${clip.path}`))));
  const snapshot=(label,fs)=>{
    const h=document.createElement('h2');h.textContent=label;document.body.append(h);
    const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;document.body.append(canvas);
    render(canvas.getContext('2d'),stage,0,false,fs,images,true);
  };
  const charge=fs=>{for(let i=0;i<12000;i++)step(fs);assert(fs.every(f=>f.energy===200),'Carga pasiva a los 200 s en laboratorio');};
  let fs=pair();
  fs[0].energy=25;
  step(fs,[input({special:{pressed:true}}),input()]);
  for(let i=0;i<30;i++)step(fs);
  assert(fs[1].lastHit?.damage===123.75,'Impacto sísmico');
  snapshot('Impacto sísmico · daño 123.75 · contacto al pisotón',fs);
  fs=pair();charge(fs);step(fs,[input({super:{pressed:true}}),input()]);
  assert(fs[0].superMeter===0&&fs[0].energy===200,'Consumo del super');
  for(let i=0;i<80 && fs[1].state!=='falling';i++)step(fs);
  assert(fs[1].state==='falling' && fs[1].lastHit.damage===288.75,'Bebote imparable');
  for(let i=0;i<18;i++)step(fs);
  snapshot('Bebote imparable · caída y expulsión · daño 288.75',fs);
  for(let i=0;i<100 && fs[1].state!=='stunned';i++)step(fs);
  assert(fs[1].state==='stunned','Aturdimiento posterior al levantamiento');
  snapshot('Después de levantarse · aturdimiento de 1.5 s',fs);
  fs=pair();charge(fs);step(fs,[input(),input({super:{pressed:true}})]);
  let count=0;
  for(let i=0;i<130;i++) {
    count+=step(fs).length;
    if(fs[1].state==='attack-active' && fs[1].hitIndex===2 && !document.querySelector('#hurricane')) {
      snapshot('Huracán Quaker · giro e impactos de 75',fs);
      document.querySelector('canvas:last-child').id='hurricane';
    }
  }
  assert(count===4 && fs[0].health===fs[0].data.stats.health-180,'Cuatro impactos de Huracán');
  fs=pair();fs[1].energy=25;step(fs,[input(),input({special:{pressed:true}})]);
  for(let i=0;i<90;i++)step(fs);
  assert(fs[0].health===fs[0].data.stats.health-75 && fs[0].pendingStun===false,'Cabeza caliente sin aturdimiento');
  document.querySelector('#result').textContent='APROBADO · 27 imágenes · energía pasiva 1/s · especial 25 · super 200 · 4 habilidades · caída/levantamiento/aturdimiento · Huracán 4 impactos. Ver pruebas Node para cobertura completa.';
} catch(error) { document.querySelector('#result').textContent=`ERROR: ${error.message}`;console.error(error); }
