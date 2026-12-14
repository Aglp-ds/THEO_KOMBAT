import { KO_SLOW_SECONDS, KO_SPEED } from '../data/impact.js';
import { loadImage } from './assets.js';
import { render } from './renderer.js';
import { SPRITES } from '../data/sprites.js';
import { Session, bindFocusPause } from './session.js';
import { createUI } from './ui.js';
import { Effects } from './effects.js';
import { GameAudio } from './audio.js';
import { createScreens } from './screens.js';
import { createFullscreen } from './fullscreen.js';

const diagnostics=document.querySelector('#diagnostics');
const context=document.querySelector('#arena').getContext('2d');
let spriteAspect=1;
// The stage fills wide windows; the renderer applies one proportional combat camera.
new ResizeObserver(([entry])=>{
  const {width,height}=entry.contentRect;
  if(width>0&&height>0)spriteAspect=(width/height)/(1280/720);
}).observe(document.querySelector('#arena'));
const session=new Session(window),ui=createUI();
const effects=new Effects(),audio=new GameAudio();
const sound=document.querySelector('#sound-enabled'),motion=document.querySelector('#reduced-motion');
audio.setMuted(!sound.checked);
motion.checked=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
const audioStatus=document.querySelector('#audio-status');
const debug=document.querySelector('#debug-boxes');
const playerOutputs=[document.querySelector('#p1'),document.querySelector('#p2')];
const matchHelp=document.querySelector('#match-help'),versusHelp=matchHelp.textContent;
let loaded=false;
let frameRequest=null;
let frames=0,fps=0,sampleStart=null,previousFrame=null;
let image;
const images=new Map(),clips=Object.values(SPRITES).flatMap(Object.values);
const matchScreen=document.querySelector('[data-screen="match"]');
const fullscreen=document.querySelector('#fullscreen'),fullscreenStatus=document.querySelector('#fullscreen-status');
const fullscreenView=createFullscreen({screen:matchScreen,button:fullscreen,status:fullscreenStatus});
const screens=createScreens({isReady:()=>loaded,onMatch:(ids,mode)=>begin(ids,mode),onLeave:()=>{
  if(frameRequest!==null)cancelAnimationFrame(frameRequest);
  frameRequest=null;
  void fullscreenView.exit();
  session.reset(session.characterIds,'versus');effects.reset();audio.stop();ui.update(session.match,loaded);
}});
async function unlockAudio() {
  const ok=await audio.unlock();audioStatus.textContent=ok?'Efectos arcade originales':'Audio no disponible; puedes jugar en silencio';
}
ui.update(session.match,loaded);
function begin(ids=session.characterIds,mode=session.mode) {
  if(!loaded) return;
  effects.reset();audio.stop();void unlockAudio();
  session.start(ids,mode);
  matchHelp.textContent=mode==='solo'?'Tú · P1: A/D caminar · W salto · F puño · G patada · S bloqueo · R especial · T super. CPU controla al rival. Dificultad única inicial. Especial cuesta 25; super con barra independiente de 200. Energía: +1/s, puño +3, patada +5, golpear guardia +1, bloquear +3 y recibir daño directo +2, una vez por acción. Al perder foco se pausa; pulsa Reanudar partida para continuar. Una ronda de 99 segundos; gana por KO o mayor porcentaje de vida.':versusHelp;
  if(document.hidden||!document.hasFocus()) session.pause();
  ui.update(session.match,loaded);
  frames=fps=0;
  sampleStart=previousFrame=null;
  if(frameRequest===null)frameRequest=requestAnimationFrame(frame);
}
document.querySelector('#start').addEventListener('click',()=>begin());
document.querySelector('#restart').addEventListener('click',()=>begin());
document.querySelector('#resume').addEventListener('click',()=>{
  if(!document.hidden&&document.hasFocus()){audio.stop();void unlockAudio();session.resume();}
});
bindFocusPause(session);
sound.addEventListener('change',()=>{audio.setMuted(!sound.checked);if(sound.checked)void unlockAudio();});
window.addEventListener('blur',()=>audio.stop());
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.stop();});

try {
  if(!context) throw new Error('Canvas 2D no disponible');
  image=await loadImage(new URL('../assets/stages/technical-stage.svg',import.meta.url).href);
  await Promise.all(clips.map(async clip=>{
    const sprite=await loadImage(new URL('../'+clip.path,import.meta.url).href);
    if(sprite.naturalWidth!==clip.width||sprite.naturalHeight!==clip.height) throw new Error('Dimensiones inesperadas: '+clip.path);
    images.set(clip.path,sprite);
  }));
  loaded=true;
  screens.drawPortraits(images);screens.update();
  ui.update(session.match,loaded);
} catch(error) {
  diagnostics.textContent='ERROR: '+error.message;
  document.querySelector('#match-message').textContent='No se pudo cargar la partida. Revisa el error y recarga.';
  console.error(error);
  screens.fail('No se pudieron cargar los personajes. Recarga para volver a intentarlo.');
}

function frame(timestamp) {
  if(sampleStart===null)sampleStart=timestamp;
  else frames++;
  if(timestamp-sampleStart>=1000) {fps=frames*1000/(timestamp-sampleStart);frames=0;sampleStart=timestamp;}
  session.advance(timestamp);
  const match=session.match;
  const dt=previousFrame===null?0:Math.max(0,Math.min(.1,(timestamp-previousFrame)/1000));previousFrame=timestamp;
  const events=session.consumeEvents();effects.ingest(events);audio.play(events);
  // Only slow the finishing animation. The KO itself is already resolved.
  const slowKO=match.result?.reason==='ko'&&!motion.checked&&effects.resultTime<KO_SLOW_SECONDS*KO_SPEED;
  if(!match.paused)effects.update(dt*(slowKO?KO_SPEED:1));
  render(context,image,session.ticks,match.paused,match.fighters,images,debug.checked,match,{effects,reducedMotion:motion.checked,spriteAspect});
  ui.update(match,loaded);
  diagnostics.textContent=match.phase+' · FPS '+fps.toFixed(0)+' · Simulación 60 Hz · Pasos '+session.ticks+' · Imágenes '+(images.size+1)+'/'+(clips.length+1)+' cargadas';
  match.fighters.forEach((f,i)=>{
    playerOutputs[i].textContent=f.state+' · x='+f.x.toFixed(0)+' y='+f.y.toFixed(0)+' · Último daño: '+(f.lastHit?.damage??'—');
  });
  frameRequest=requestAnimationFrame(frame);
}
