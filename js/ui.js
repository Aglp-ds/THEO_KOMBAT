import {canAfford,energyCost} from './energy.js';
import {CONTROLS} from '../data/settings.js';
import {canCancelInto,nextComboMoves} from './combos.js';

export function createUI(root=document) {
  const find=id=>root.querySelector(`#${id}`);
  const timer=find('timer'),message=find('match-message');
  const start=find('start'),restart=find('restart'),resume=find('resume');
  const players=[1,2].map(i=>({name:find(`player-name-${i}`),nickname:find(`player-nickname-${i}`),health:find(`health-${i}`),healthText:find(`health-text-${i}`),energy:find(`energy-${i}`),energyText:find(`energy-text-${i}`),meter:find(`meter-${i}`),meterText:find(`meter-text-${i}`),ready:find(`super-${i}`)}));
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
        // Never display a cost as reached before the move is affordable.
        const visibleEnergy=Math.floor(fighter.energy*10+1e-10)/10;
        ui.energyText.textContent=`${visibleEnergy.toFixed(1)} / ${stats.energy}`;
        const cost=energyCost(fighter,'special');
        ui.meter.max=stats.energy;ui.meter.value=fighter.superMeter;
        ui.meterText.textContent=`${Math.floor(fighter.superMeter)} / ${stats.energy}`;
        ui.ready.textContent=canAfford(fighter,'super')?'SUPER LISTO':fighter.energy>=cost?`ESPECIAL LISTO · ${cost}`:`ESPECIAL ${cost}`;
        const next=nextComboMoves(fighter).filter(name=>canCancelInto(fighter,name)||
          (fighter.state==='attack-active'&&fighter.combo.confirmed&&canAfford(fighter,name)));
        if(next.length)ui.ready.textContent+=` · COMBO: ${next.map(name=>CONTROLS[i][name].replace('Key','')).join('/')}`;
        if(fighter.defensiveWindow>0&&canAfford(fighter,'defensiveKick'))
          ui.ready.textContent+=` · RECHAZO: ${CONTROLS[i].kick.replace('Key','')}`;
      });
    },
  };
}
