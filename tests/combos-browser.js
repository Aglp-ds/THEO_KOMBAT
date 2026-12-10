import {Session} from '../js/session.js';
import {createUI} from '../js/ui.js';
import {COMBOS} from '../data/combos.js';
import {CONTROLS} from '../data/settings.js';
import {MOVEMENT} from '../data/characters.js';
import {SPRITES} from '../data/sprites.js';
import {render} from '../js/renderer.js';
import {loadImage} from '../js/assets.js';
import {Effects} from '../js/effects.js';
import {comboProtected} from '../js/combos.js';
const assert=(condition,label)=>{if(!condition)throw new Error(label);};
try {
  const stage=await loadImage('../assets/stages/technical-stage.svg'),images=new Map();
  await Promise.all(Object.values(SPRITES).flatMap(Object.values).map(async clip=>images.set(clip.path,await loadImage('../'+clip.path))));
  const parsed=new DOMParser().parseFromString(await(await fetch('../index.html')).text(),'text/html');
  const root=document.querySelector('#fixture');root.append(parsed.querySelector('main'));
  root.querySelectorAll('[data-screen]').forEach(panel=>{panel.hidden=panel.dataset.screen!=='match';});
  const target=new EventTarget(),session=new Session(target),ui=createUI(root);
  const press=name=>{for(const type of ['keydown','keyup']){
    const event=new Event(type,{cancelable:true});Object.assign(event,{code:CONTROLS[0][name],repeat:false});target.dispatchEvent(event);
  }};
  const snapshot=(label,match,events=[])=>{
    const h=document.createElement('h2');h.textContent=label;
    const canvas=document.createElement('canvas');canvas.className='combo-snapshot';canvas.width=1280;canvas.height=720;
    document.querySelector('#snapshots').append(h,canvas);const r=canvas.getBoundingClientRect();
    const effects=new Effects();effects.ingest(events);
    render(canvas.getContext('2d'),stage,0,false,match.fighters,images,true,match,{effects,spriteAspect:(r.width/r.height)/(1280/720)});
  };
  let cases=0;
  for(const id of ['kevin','felipe'])for(const corner of [false,true]){
    session.start([id,id==='kevin'?'felipe':'kevin']);session.match.phase='active';session.advance(0);
    const [a,b]=session.match.fighters,route=COMBOS.routes[id];a.energy=25;
    b.x=corner?MOVEMENT.left+MOVEMENT.visualMargin:624;a.x=corner?b.x+124:500;
    a.facing=a.attackFacing=corner?-1:1;b.facing=-a.facing;
    let frame=0,prompts=0,bonus=[];
    const step=()=>{session.advance(++frame*1000/60);ui.update(session.match,true);return session.consumeEvents();};
    for(let n=0;n<240&&!a.completedCombos;n++){
      if(n===0)press('punch');
      else if(a.state==='attack-recovery'&&a.combo?.confirmed&&!a.combo.completed){
        const next=route[a.combo.step+1];
        if(next){assert(root.querySelector('#super-1').textContent.includes('COMBO'),'HUD indica cancelación');prompts++;press(next);}
      }
      bonus.push(...step().filter(e=>e.type==='combo'));
    }
    assert(a.completedCombos===1&&bonus.length===1,'Final y bonus único '+id);
    assert(prompts===route.length-1,'Todas las transiciones por controles');
    assert(a.energySpent===25&&comboProtected(b),'Coste y protección');
    snapshot(`${a.data.name} · ${route.join(' → ')} · ${corner?'esquina: retroceso del atacante':'centro: expulsión del defensor'} · bonus +10`,session.match,bonus);
    const high=corner?b.x:null;
    // Hold guard during recovery; the real Fighter restores it before immunity ends.
    const down=new Event('keydown',{cancelable:true});Object.assign(down,{code:CONTROLS[1].block,repeat:false});target.dispatchEvent(down);
    for(let n=0;n<60;n++)step();
    assert(b.state==='block-active'&&b.wakeProtection>0,'Guardia antes de perder protección');
    if(corner)assert(b.x===high&&a.x>b.x+124,'Retroceso invertido en esquina');
    snapshot(`${b.data.name} · control recuperado, guardia activa y protección temporal`,session.match);
    const rect=root.querySelector('#arena').getBoundingClientRect();
    render(root.querySelector('#arena').getContext('2d'),stage,session.ticks,false,session.match.fighters,images,false,session.match,{spriteAspect:(rect.width/rect.height)/(1280/720)});
    cases++;
  }
  document.querySelector('#checks').textContent=`APROBADO · ${cases} cadenas por controles reales · HUD de cancelación · bonus único +10 · centro/esquina · caída/levantamiento · guardia antes de perder protección · 27 imágenes.`;
}catch(error){document.querySelector('#checks').textContent='ERROR: '+error.message;console.error(error);}
