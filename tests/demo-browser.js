import { GameAudio } from '../js/audio.js';
import { Effects } from '../js/effects.js';
import { Match } from '../js/match.js';
import { SPRITES } from '../data/sprites.js';
import { loadImage } from '../js/assets.js';
import { render } from '../js/renderer.js';
const assert=(value,message)=>{if(!value)throw new Error(message);};
const audio=new GameAudio();
document.querySelector('#sound').addEventListener('click',async()=>{
  const ok=await audio.unlock();
  if(ok)audio.play([{type:'countdown'},{type:'hit',actor:0},{type:'hit',actor:1,blocked:true}]);
  document.querySelector('#sound-state').textContent=ok?'Audio '+audio.context.state+' · nodos creados: '+audio.nodes.size:'Audio no disponible · fallback sin sonido';
});
try {
  const images=new Map(),stage=await loadImage('../assets/stages/technical-stage.svg');
  await Promise.all(Object.values(SPRITES).flatMap(Object.values).map(async clip=>images.set(clip.path,await loadImage('../'+clip.path))));
  const m=new Match(),effects=new Effects();m.phase='active';m.activeTime=2;
  m.fighters[0].x=500;m.fighters[1].x=624;m.fighters[0].state='attack-active';m.fighters[0].attackName='super';m.fighters[1].state='damage';m.fighters[1].hitDuration=.2;
  effects.ingest([{type:'hit',x:624,y:420,damage:288.75,blocked:false}]);effects.update(.1);
  const frozen=JSON.stringify(m);
  render(document.querySelector('#preview').getContext('2d'),stage,0,false,m.fighters,images,false,m,{effects,reducedMotion:false});
  assert(JSON.stringify(m)===frozen,'Presentación alteró la simulación');
  const widths=[390,768,1280];
  await Promise.all(widths.map(async width=>{
    const iframe=document.createElement('iframe');iframe.width=String(width);iframe.title='Demo a '+width+' px';iframe.src='../index.html';
    const loaded=new Promise((resolve,reject)=>{iframe.onload=resolve;iframe.onerror=reject;});document.body.append(iframe);await loaded;
    const doc=iframe.contentDocument;
    for(let attempt=0;attempt<120&&doc.querySelector('#start').disabled;attempt++)await new Promise(resolve=>setTimeout(resolve,100));
    assert(!doc.querySelector('#start').disabled,'Recursos no listos a '+width);
    const noOverflow=label=>assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+1,label+' desborda a '+width);
    noOverflow('Inicio');doc.querySelector('#play').click();noOverflow('Modos');
    assert(!doc.querySelector('#solo').disabled,'Solo debe estar disponible');
    doc.querySelector('#two-players').click();noOverflow('Selección');
    doc.querySelector('[data-character="kevin"]').click();doc.querySelector('[data-character="felipe"]').click();
    const canvas=doc.querySelector('#arena'),rect=canvas.getBoundingClientRect();
    assert(canvas.width===1280&&canvas.height===720,'Resolución interna');
    assert(rect.height>0,'Altura de arena a '+width);
    const hud=doc.querySelector('.hud').getBoundingClientRect();
    assert(hud.top>=0&&hud.bottom<=iframe.contentWindow.innerHeight,'HUD visible a '+width);
    assert(rect.bottom<=iframe.contentWindow.innerHeight,'Arena completa visible a '+width);
    assert(Math.abs(doc.querySelector('.fight-view').getBoundingClientRect().width-doc.documentElement.clientWidth)<=1,'Arena debe ocupar todo el ancho a '+width);
    assert(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+1,'Desbordamiento horizontal a '+width);
    doc.querySelector('#fullscreen').click();
    const expanded=doc.querySelector('[data-screen="match"]').getBoundingClientRect();
    const expandedHud=doc.querySelector('.hud').getBoundingClientRect();
    const expandedArena=canvas.getBoundingClientRect();
    assert(expanded.top===0&&expanded.left===0&&expanded.height===iframe.contentWindow.innerHeight,'Vista ampliada ocupa ventana a '+width);
    assert(expandedHud.top===0&&expandedArena.bottom<=expanded.bottom,'Barras y arena visibles al ampliar a '+width);
    doc.dispatchEvent(new iframe.contentWindow.KeyboardEvent('keydown',{key:'Escape'}));
    assert(!doc.querySelector('[data-screen="match"]').classList.contains('is-expanded'),'Esc restaura ventana a '+width);
    for(const [human,rival] of [['kevin','Felipe'],['felipe','Kevin']]) {
      doc.querySelector('[data-screen="match"] [data-back]').click();
      doc.querySelector('#solo').click();doc.querySelector(`[data-character="${human}"]`).click();
      assert(doc.querySelector('#player-name-2').textContent==='CPU · '+rival,'Asignación CPU a '+width);
      assert(!doc.querySelector('[data-screen="match"]').hidden,'Solo inicia con una elección a '+width);
    }
    doc.querySelector('[data-screen="match"] [data-back]').click();doc.querySelector('#two-players').click();
    assert(doc.querySelector('#selection-status').textContent.includes('sorteo'),'Sorteo restaurado al volver a dos jugadores');
    doc.querySelector('[data-character="kevin"]').click();doc.querySelector('[data-character="felipe"]').click();
    assert(doc.querySelector('#player-name-2').textContent.startsWith('P2 · '),'HUD restaurado a dos jugadores');
    const li=document.createElement('li');li.textContent=width+' px · menús y selección sin desbordamiento · Canvas '+rect.width.toFixed(1)+' × '+rect.height.toFixed(1)+' · ancho completo · HUD y arena visibles · imágenes listas';document.querySelector('#sizes').append(li);
    if(width!==390)iframe.remove();
  }));
  document.querySelector('#checks').textContent='APROBADO · 27 imágenes · efectos sin mutar combate · diseño real 390/768/1280 px · ancho completo · HUD y arena visibles · sin desbordamiento horizontal.';
}catch(error){document.querySelector('#checks').textContent='ERROR: '+error.message;console.error(error);}
