import { animationFrame } from './animations.js';
import { hitbox, hurtbox, pushbox } from './combat.js';
import {comboProtected} from './combos.js';

export function render(context, image, ticks, paused, fighters, images, debug = false, match = null, presentation = null) {
  const aspect=presentation?.spriteAspect??1;
  const text=(value,x,y)=>context.fillText(value,x,y);
  context.drawImage(image, 0, 0, 1280, 720);
  // One camera transform for positions, sprites, hitboxes and effects.
  // CSS may widen the background, but must not widen combat distances alone.
  context.save();context.translate(640,0);context.scale(1/aspect,1);context.translate(-640,0);
  context.textAlign = 'center';
  context.font = '20px monospace';
  context.fillStyle = '#a6b3c8';
  text(debug?'ESCENARIO TEMPORAL / 1280 × 720':'THEO KOMBAT · ARENA LOCAL', 640, 100);
  fighters.forEach((fighter, index) => {
    const { clip, frame } = animationFrame(fighter,match?.phase==='finished'&&!presentation?.reducedMotion?presentation?.effects?.resultTime??null:null);
    const [sx,sy,sw,sh] = frame.rect;
    context.fillStyle = '#0005'; context.beginPath();
    context.ellipse(fighter.x, 581, 56, 9, 0, 0, Math.PI*2); context.fill();
    if(fighter.state==='attack-active'&&fighter.attackName==='super'&&!presentation?.reducedMotion) {
      context.strokeStyle=index?'#edac6255':'#65dacb55';context.lineWidth=4;
      for(let i=0;i<3;i++){context.beginPath();context.moveTo(fighter.x-fighter.attackFacing*45,fighter.y-70-i*38);context.lineTo(fighter.x-fighter.attackFacing*120,fighter.y-70-i*38);context.stroke();}
    }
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
  // A simulation-driven probe makes fixed-step progress visible without fighter movement.
  if(debug){context.fillStyle = '#65dacb';context.fillRect(48 + (ticks % 600) / 600 * 1184, 670, 6, 12);}
  if (paused) {
    context.fillStyle = '#0a101bcc'; context.fillRect(0, 0, 1280, 720);
    context.fillStyle = '#fff'; context.font = '32px system-ui';
    text('PAUSA · Reanuda con el botón', 640, 360);
  } else if (match?.message) {
    context.fillStyle='#0a101bcc';context.fillRect(180,130,920,130);
    context.fillStyle='#fff';context.font='bold 34px system-ui';
    text(match.message,640,205);
  }
  context.restore();
}
