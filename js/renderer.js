import { animationFrame } from './animations.js';
import { hitbox, hurtbox, pushbox } from './combat.js';
import {comboProtected} from './combos.js';
import { MOVES } from '../data/combat.js';
import { DASH } from '../data/techniques.js';

function drawMotion(ctx, fighter, reduced) {
  const {x,y,state,attackName:name} = fighter;
  const heavy = fighter.data.id === 'kevin';
  const dash = state === 'dash' && fighter.stateTime < DASH.duration;
  const direction = dash ? fighter.dashDirection : fighter.attackFacing;
  const color = heavy ? '#ffad64' : '#93e3ff';
  if (state === 'attack-startup' && (name === 'super' || name === 'special')) {
    const p = reduced ? 1 : fighter.stateTime / MOVES[fighter.data.id][name].startup;
    ctx.strokeStyle = color;
    ctx.lineWidth = name === 'super' ? 4 : 2;
    ctx.beginPath();
    // Kevin braces at ground level. Felipe gathers speed around his upper body.
    if (heavy) ctx.ellipse(x,y-3,96-p*43,11,0,0,Math.PI*2);
    else ctx.ellipse(x,y-158,92-p*27,26,-direction*.4,Math.PI*p,Math.PI*(p+1.6));
    ctx.stroke();
  }
  if (!dash && !(state === 'attack-active' && name === 'super')) return;
  if (reduced) {
    if (dash) {
      ctx.fillStyle = color;
      ctx.fillText(direction > 0 ? '»' : '«', x + direction * 85, y - 92);
    }
    return;
  }
  ctx.fillStyle = color;
  for (let i=0; i<4; i++) {
    const back = x - direction * 42;
    const height = y - 36 - i * 46;
    const length = (dash ? 75 : 120) + 23 * Math.sin(fighter.stateTime * 36 + i);
    ctx.globalAlpha = .58 - i * .09;
    ctx.beginPath();
    ctx.moveTo(back,height-4);
    ctx.lineTo(back-direction*length,height+8);
    ctx.lineTo(back,height+4);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function render(context, image, ticks, paused, fighters, images, debug = false, match = null, presentation = null) {
  const aspect=presentation?.spriteAspect??1;
  const text=(value,x,y)=>context.fillText(value,x,y);
  context.save();
  // Fit the full arena in tall windows. In wide windows only the stage stretches.
  if (aspect < 1) {
    context.fillStyle = '#0a101b';
    context.fillRect(0, 0, 1280, 720);
    context.translate(0, 360 * (1 - aspect));
    context.scale(1, aspect);
  }
  context.drawImage(image, 0, 0, 1280, 720);
  if (aspect > 1) {
    context.translate(640, 0);
    context.scale(1 / aspect, 1);
    context.translate(-640, 0);
  }
  context.textAlign = 'center';
  context.font = '20px monospace';
  context.fillStyle = '#a6b3c8';
  text(debug?'ESCENARIO TEMPORAL / 1280 × 720':'THEO KOMBAT · ARENA LOCAL', 640, 100);
  context.save();
  const shake = presentation?.effects?.shake(presentation.reducedMotion) ?? 0;
  context.translate(shake, -shake * .45);
  fighters.forEach((fighter, index) => {
    const { clip, frame } = animationFrame(fighter,match?.phase==='finished'&&!presentation?.reducedMotion?presentation?.effects?.resultTime??null:null);
    const [sx,sy,sw,sh] = frame.rect;
    context.fillStyle = '#0005'; context.beginPath();
    context.ellipse(fighter.x, 581, 56, 9, 0, 0, Math.PI*2); context.fill();
    drawMotion(context,fighter,presentation?.reducedMotion);
    context.save(); context.translate(fighter.x, fighter.y); context.scale(fighter.facing * clip.scale, clip.scale);
    if (frame.mask) {
      context.beginPath();
      frame.mask.forEach(([x,y],i) => context[i?'lineTo':'moveTo'](x-frame.anchor[0],y-frame.anchor[1]));
      context.closePath(); context.clip();
    }
    context.drawImage(images.get(clip.path), sx,sy,sw,sh, -frame.anchor[0],-frame.anchor[1],sw,sh);
    context.restore();
    context.fillStyle = index ? '#edac62' : '#65dacb';
    text(`${match?.mode==='solo'?(index?'CPU':'Tú · P1'):`P${index + 1}`} · ${fighter.data.name}`, fighter.x, 625);
    if(comboProtected(fighter)){context.fillStyle='#65dacb';text('PROTEGIDO',fighter.x,fighter.y-290);}
    if (fighter.state==='stunned') {
      context.fillStyle='#f8ce59'; text('✦ ATURDIDO ✦',fighter.x,fighter.y-290);
      if(!presentation?.reducedMotion)for(let i=0;i<3;i++) {
        const angle=(presentation?.effects?.time??0)*3+i*Math.PI*2/3;
        text('✦',fighter.x+Math.cos(angle)*38,fighter.y-265+Math.sin(angle)*9);
      }
    }
    if (fighter.attackName==='special' && fighter.data.id==='kevin' && fighter.state==='attack-active') {
      context.strokeStyle='#edac62'; context.lineWidth=3;
      context.beginPath(); context.ellipse(fighter.x+fighter.attackFacing*120,579,120,12,0,0,Math.PI*2); context.stroke();
    }
    if (debug) {
      for (const [box,color] of [[pushbox(fighter),'#f8ce59'],[hurtbox(fighter),'#65dacb'],[hitbox(fighter),'#ff6878']]) {
        if (!box) continue;
        context.strokeStyle=color; context.lineWidth=2; context.strokeRect(box.x,box.y,box.width,box.height);
      }
    }
  });
  presentation?.effects?.draw(context,presentation.reducedMotion);
  context.restore();
  // A simulation-driven probe makes fixed-step progress visible without fighter movement.
  if(debug){context.fillStyle = '#65dacb';context.fillRect(48 + (ticks % 600) / 600 * 1184, 670, 6, 12);}
  if (paused) {
    context.fillStyle = '#0a101bcc'; context.fillRect(0, 0, 1280, 720);
    context.fillStyle = '#fff'; context.font = '32px system-ui';
    text('PAUSA · Reanuda con el botón', 640, 360);
  } else if (match?.result?.reason==='ko') {
    const time = presentation?.effects?.resultTime ?? 1;
    const progress = presentation?.reducedMotion ? 1 : Math.min(1,time/.14);
    context.fillStyle = '#0a101be6';
    context.fillRect(340,124,600,150);
    context.fillStyle = '#ffae59';
    context.fillRect(640-300*progress,124,600*progress,4);
    context.font = 'italic 900 78px system-ui';
    text('K.O.',640,207);
    context.fillStyle = '#fff';
    context.font = 'bold 28px system-ui';
    text(match.message.replace(/^KO · /,''),640,251);
  } else if (match?.message) {
    context.fillStyle='#0a101bcc';context.fillRect(180,130,920,130);
    context.fillStyle='#fff';context.font='bold 34px system-ui';
    text(match.message,640,205);
  }
  context.restore();
}
