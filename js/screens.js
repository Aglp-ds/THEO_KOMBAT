import { CHARACTERS } from '../data/characters.js';
import { SPRITES } from '../data/sprites.js';

export class CharacterSelection {
  constructor(){this.firstPlayer=0;this.turn=2;this.picks=[null,null];}
  begin(random=Math.random) {
    this.firstPlayer=random()<.5?0:1;this.turn=0;this.picks=[null,null];
  }
  get currentPlayer() {return this.turn>=2?null:(this.firstPlayer+this.turn)%2;}
  choose(id) {
    if(this.currentPlayer===null||!CHARACTERS.some(c=>c.id===id)||this.picks.includes(id))return false;
    this.picks[this.currentPlayer]=id;this.turn++;return true;
  }
}

export function createScreens({root=document,onMatch,onLeave,isReady}) {
  const selection=new CharacterSelection();selection.begin();
  const panels=[...root.querySelectorAll('[data-screen]')];
  const status=root.querySelector('#selection-status'),summary=root.querySelector('#selection-summary');
  const cards=[...root.querySelectorAll('[data-character]')];
  let current='home',error=null,mode='versus';
  function show(screen) {
    current=screen;panels.forEach(panel=>{panel.hidden=panel.dataset.screen!==screen;});
    root.querySelector(`[data-screen="${screen}"]`)?.scrollIntoView({block:'start'});
    root.querySelector(`[data-screen="${screen}"] h1, [data-screen="${screen}"] h2`)?.focus({preventScroll:true});
  }
  function update() {
    const player=selection.currentPlayer;
    status.textContent=error || (!isReady()?'Cargando personajes…':player===null?'Selección completa':mode==='solo'?'Elige tu personaje. La computadora jugará con el otro luchador.':`El sorteo eligió primero a P${selection.firstPlayer+1}. Turno de P${player+1}: elige tu personaje.`);
    summary.textContent=selection.picks.map((id,i)=>`${mode==='solo'?(i?'CPU':'Tú · P1'):`P${i+1}`}: ${CHARACTERS.find(c=>c.id===id)?.name??'Sin elegir'}`).join(' · ');
    root.querySelector('#selection-mode').textContent=mode==='solo'?'CONTRA LA COMPUTADORA':'DOS JUGADORES';
    root.querySelector('#selection-note').textContent=mode==='solo'?'Tú juegas como P1: A/D, W, F/G, S, R/T. El rival es controlado por la computadora.':'El orden de elección se sortea en cada selección. Cada personaje puede elegirse una vez. P1 usa A/D y P2 las flechas, independientemente del personaje.';
    cards.forEach(card=>{
      const chosen=selection.picks.indexOf(card.dataset.character);
      card.disabled=!isReady()||!!error||chosen!==-1||player===null;
      card.querySelector('.choice-status').textContent=chosen!==-1?`Elegido por P${chosen+1}`:'Disponible';
    });
  }
  root.querySelector('#play').addEventListener('click',()=>show('modes'));
  root.querySelector('#two-players').addEventListener('click',()=>{mode='versus';selection.begin();update();show('selection');});
  root.querySelector('#solo').addEventListener('click',()=>{mode='solo';selection.begin(()=>0);update();show('selection');});
  root.querySelectorAll('[data-back]').forEach(button=>button.addEventListener('click',()=>{onLeave();show(button.dataset.back);}));
  cards.forEach(card=>card.addEventListener('click',()=>{
    if(!isReady()||error||!selection.choose(card.dataset.character))return;
    if(mode==='solo')selection.choose(CHARACTERS.find(c=>!selection.picks.includes(c.id)).id);
    update();
    if(selection.currentPlayer===null){show('match');onMatch([...selection.picks],mode);}
  }));
  show('home');update();
  return {
    get current(){return current;},update,
    fail(message){error=message;update();},
    drawPortraits(images){
      cards.forEach(card=>{
        const clip=SPRITES[card.dataset.character].idle,frame=clip.frames[0];
        const canvas=card.querySelector('canvas'),ctx=canvas.getContext('2d');
        const [x,y,w,h]=frame.rect,scale=Math.min(220/w,280/h);
        ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(images.get(clip.path),x,y,w,h,(canvas.width-w*scale)/2,canvas.height-h*scale,w*scale,h*scale);
      });
    },
  };
}
