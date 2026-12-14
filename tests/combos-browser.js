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
  const press=(name,player=0)=>{for(const type of ['keydown','keyup']){
    const event=new Event(type,{cancelable:true});Object.assign(event,{code:CONTROLS[player][name],repeat:false});target.dispatchEvent(event);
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
    const [a,b]=session.match.fighters;
    const route=COMBOS.offensive[id].find(route=>route.moves.at(-1)==='special').moves;
    a.energy=25;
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
    for(let n=0;n<12&&session.hitStop>1e-10;n++)step();
    assert(session.hitStop<=1e-10,'Final de pausa de impacto');
    for(let n=0;n<60;n++)step();
    assert(b.state==='block-active'&&b.wakeProtection>0,'Guardia antes de perder protección');
    if(corner)assert(b.x===high&&a.x>b.x+124,'Retroceso invertido en esquina');
    snapshot(`${b.data.name} · control recuperado, guardia activa y protección temporal`,session.match);
    const rect=root.querySelector('#arena').getBoundingClientRect();
    render(root.querySelector('#arena').getContext('2d'),stage,session.ticks,false,session.match.fighters,images,false,session.match,{spriteAspect:(rect.width/rect.height)/(1280/720)});
    cases++;
  }
  for(const id of ['kevin','felipe'])for(const route of [
    ['punch','punch','kick'],['kick','punch','kick']]){
    session.start([id,id==='kevin'?'felipe':'kevin']);session.match.phase='active';session.advance(0);
    const [a,b]=session.match.fighters;a.x=500;b.x=624;a.energy=0;a.facing=a.attackFacing=1;b.facing=-1;
    let frame=0,sent=0,bonus=[];
    const step=()=>{session.advance(++frame*1000/60);ui.update(session.match,true);return session.consumeEvents();};
    for(let n=0;n<240&&!a.completedCombos;n++){
      if(!sent||(sent<route.length&&a.state==='attack-recovery'&&a.combo?.confirmed&&a.combo.step===sent-1))
        press(route[sent++]);
      bonus.push(...step().filter(event=>event.type==='combo'));
    }
    assert(sent===3&&a.completedCombos===1&&bonus.length===1,'Combo universal '+id+' '+route.join('/'));
    assert(a.energySpent===0&&b.comboKnockdown,'Universal sin coste y con derribo');
    snapshot(`${id} · universal ${route.join(' → ')} · derribo y +10`,session.match,bonus);
    cases++;
  }
  session.start(['kevin','felipe']);session.match.phase='active';session.advance(0);
  const [defender,attacker]=session.match.fighters;
  defender.x=500;attacker.x=624;defender.energy=15;
  defender.facing=1;attacker.facing=attacker.attackFacing=-1;
  const guard=new Event('keydown',{cancelable:true});Object.assign(guard,{code:CONTROLS[0].block,repeat:false});target.dispatchEvent(guard);
  press('punch',1);
  let frame=0,blocked=false,kicked=false,rejections=[];
  for(let n=0;n<120&&!attacker.comboKnockdown;n++){
    if(blocked&&!kicked){press('kick');kicked=true;}
    session.advance(++frame*1000/60);ui.update(session.match,true);
    rejections.push(...session.consumeEvents().filter(event=>event.type==='defensive'));
    if(defender.defensiveWindow>0)blocked=true;
  }
  assert(blocked&&kicked&&attacker.comboKnockdown&&rejections.length===1,'Rechazo tras bloqueo');
  assert(defender.energySpent===15&&defender.completedCombos===0,'Rechazo sin bonus');
  snapshot('Universal defensivo · patada de rechazo, coste 15 y derribo',session.match,rejections);
  cases++;
  document.querySelector('#checks').textContent=`APROBADO · ${cases} cadenas por controles reales · universales y exclusivas · bonus único · rechazo sin bonus · centro/esquina · guardia y protección · 27 imágenes.`;
}catch(error){document.querySelector('#checks').textContent='ERROR: '+error.message;console.error(error);}
