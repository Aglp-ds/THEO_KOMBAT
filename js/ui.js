export function createUI(root=document) {
  const find=id=>root.querySelector(`#${id}`);
  const timer=find('timer'),message=find('match-message');
  const start=find('start'),restart=find('restart'),resume=find('resume');
  const players=[1,2].map(i=>({name:find(`player-name-${i}`),nickname:find(`player-nickname-${i}`),health:find(`health-${i}`),healthText:find(`health-text-${i}`),energy:find(`energy-${i}`),energyText:find(`energy-text-${i}`),ready:find(`super-${i}`)}));
  return {
    update(match,loaded) {
      timer.textContent=String(Math.ceil(match.remaining)).padStart(2,'0');
      const text=match.message || 'RONDA 1 · EN COMBATE';
      if(message.textContent!==text) message.textContent=text;
      start.hidden=match.phase!=='ready';start.disabled=!loaded;
      restart.hidden=match.phase!=='finished';resume.hidden=!match.paused;
      match.fighters.forEach((fighter,i)=>{
        const ui=players[i],stats=fighter.data.stats;
        if(ui.name)ui.name.textContent=`${match.mode==='solo'?(i?'CPU':'Tú · P1'):`P${i+1}`} · ${fighter.data.name}`;
        if(ui.nickname)ui.nickname.textContent=fighter.data.nickname;
        ui.health.max=stats.health;ui.health.value=fighter.health;
        ui.healthText.textContent=`${Number(fighter.health.toFixed(2))} / ${stats.health}`;
        ui.energy.max=stats.energy;ui.energy.value=fighter.energy;
        ui.energyText.textContent=`${fighter.energy.toFixed(1)} / ${stats.energy}`;
        ui.ready.textContent=fighter.energy>=stats.energy?'SUPER LISTO':'CARGANDO SUPER';
      });
    },
  };
}
