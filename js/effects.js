import { impactProfile } from '../data/impact.js';

const TAU = Math.PI * 2;
const lifetimes = { combo: .9, defensive: .9, hit: .34, land: .22, dash: .25 };

function dust(ctx, item, p) {
  const direction = item.direction ?? 0;
  ctx.fillStyle = '#e8d7ba95';
  for (let i = 0; i < 7; i++) {
    const dx = direction ? -direction * (12 + 13 * i) : (i - 3) * 24;
    const lift = (i % 3 + 1) * Math.sin(p * Math.PI);
    ctx.beginPath();
    ctx.ellipse(item.x + dx * p, item.y - 4 - lift * 8, 7 + 9 * p, 3 + lift, 0, 0, TAU);
    ctx.fill();
  }
}

function sparks(ctx, item, p) {
  const { color, size } = item.profile;
  const radius = size * (.42 + p);
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.strokeStyle = color;
  if (item.blocked || item.perfect) {
    // Guard is a curved shield, distinct from the pointed burst of a direct hit.
    ctx.lineWidth = item.perfect ? 5 : 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * .62, radius, .2, 0, TAU);
    ctx.stroke();
    if (item.perfect) {
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * .88, radius * 1.25, .2, 0, TAU);
      ctx.stroke();
    }
  } else {
    const rays = item.finisher ? 16 : item.move === 'punch' ? 8 : 12;
    const inner = p * size * .9;
    const width = 6 * (1 - p);
    for (let i = 0; i < rays; i++) {
      const angle = TAU * i / rays + .24;
      const x = Math.cos(angle), y = Math.sin(angle);
      const tip = radius * (i % 2 ? 1.18 : .8);
      ctx.fillStyle = i % 2 ? color : '#fff7d9';
      ctx.beginPath();
      ctx.moveTo(inner*x - width*y, inner*y + width*x);
      ctx.lineTo(tip*x, tip*y);
      ctx.lineTo(inner*x + width*y, inner*y - width*x);
      ctx.fill();
    }
  }
  ctx.restore();
}

function label(ctx, text, color, x, y) {
  ctx.fillStyle = '#081321';
  ctx.fillText(text, x + 1, y + 2);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

// Presentation consumes snapshots and never modifies the fighters or combat clocks.
export class Effects {
  constructor() {this.reset();}
  reset() {this.items=[];this.time=0;this.resultTime=0;this.resultActive=false;}
  ingest(events) {
    for (const event of events) {
      if (event.type === 'result') {
        this.resultTime = 0;
        this.resultActive = true;
        continue;
      }
      const stomp = event.type === 'active' && event.character === 'kevin' && event.move === 'special';
      const life = stomp ? .26 : event.perfect ? .68 : lifetimes[event.type];
      if (!life) continue;
      const item = {...event, age:0, life};
      if (event.type === 'hit') item.profile = impactProfile(event);
      this.items.push(item);
    }
    this.items = this.items.slice(-24);
  }
  update(dt) {
    this.time += dt;
    if (this.resultActive) this.resultTime += dt;
    for (const item of this.items) item.age += dt;
    this.items = this.items.filter(item => item.age < item.life);
  }
  shake(reducedMotion = false) {
    if (reducedMotion) return 0;
    // Strongest impulse wins on simultaneous contacts. No random motion on pause.
    let offset = 0;
    for (const item of this.items) {
      if (!item.profile || item.age >= .16) continue;
      const displacement = item.profile.shake * (1 - item.age / .16) * Math.cos(TAU * 16 * item.age);
      if (Math.abs(displacement) > Math.abs(offset)) offset = displacement;
    }
    return offset;
  }
  draw(context, reducedMotion = false) {
    context.save();
    context.textAlign = 'center';
    context.font = 'bold 21px system-ui';
    for (const item of this.items) {
      const p = item.age / item.life;
      context.globalAlpha = Math.min(1, (1-p) * 1.8);
      const y = item.y - (reducedMotion ? 0 : p * 30);
      if (item.type === 'hit') {
        if (!reducedMotion) sparks(context, item, p);
        const text = item.perfect ? 'BLOQUEO PERFECTO' : item.blocked ? 'BLOQUEO' : '−' + Number(item.damage.toFixed(2));
        label(context, text, item.profile.color, item.x, y - 46);
      } else if (item.type === 'combo' || item.type === 'defensive') {
        const defensive = item.type === 'defensive';
        label(context, defensive ? 'PATADA DE RECHAZO' : 'COMBO · +10 ENERGÍA', defensive ? '#84f8ed' : '#ffdf64', item.x, y);
      } else if (!reducedMotion) {
        dust(context, item, p);
      }
    }
    context.restore();
  }
}
