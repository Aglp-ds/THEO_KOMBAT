// Presentation only: never writes into fighters, hitboxes, clocks or match rules.
export class Effects {
  constructor() {this.reset();}
  reset() {this.items=[];this.time=0;this.resultTime=0;this.resultActive=false;}
  ingest(events) {
    for(const event of events) {
      if(event.type==='result'){this.resultTime=0;this.resultActive=true;}
      if(event.type==='combo'||event.type==='defensive'||event.type==='hit'||event.type==='land'||(event.type==='active'&&event.move==='special')) {
        this.items.push({...event,age:0,life:['combo','defensive'].includes(event.type)?.9:event.type==='hit'?.32:.24});
      }
    }
    this.items=this.items.slice(-24);
  }
  update(dt) {
    this.time+=dt;if(this.resultActive)this.resultTime+=dt;
    this.items.forEach(item=>item.age+=dt);this.items=this.items.filter(item=>item.age<item.life);
  }
  draw(context,reducedMotion=false) {
    context.save();context.textAlign='center';context.font='bold 21px system-ui';
    for(const item of this.items) {
      const progress=item.age/item.life;
      context.globalAlpha=1-progress;
      const x=item.x,y=item.y-(reducedMotion?0:progress*24);
      context.strokeStyle=item.blocked?'#65dacb':'#ffc47b';context.fillStyle=context.strokeStyle;context.lineWidth=3;
      if(['combo','defensive'].includes(item.type)){context.fillText(item.type==='defensive'?'PATADA DE RECHAZO':'COMBO · +10 ENERGÍA',x,y);continue;}
      if(!reducedMotion) {
        for(let i=0;i<8;i++) {
          const angle=i*Math.PI/4,radius=8+progress*34;
          context.beginPath();context.moveTo(x+Math.cos(angle)*radius,y+Math.sin(angle)*radius);
          context.lineTo(x+Math.cos(angle)*(radius+9),y+Math.sin(angle)*(radius+9));context.stroke();
        }
      }
      if(item.type==='hit')context.fillText(item.blocked?'BLOQUEO':'−'+Number(item.damage.toFixed(2)),x,y-28);
      else {context.beginPath();context.ellipse(x,y,20+progress*40,5,0,0,Math.PI*2);context.stroke();}
    }
    context.restore();
  }
}
