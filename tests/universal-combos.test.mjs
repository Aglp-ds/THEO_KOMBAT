import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Match} from '../js/match.js';
import {Session} from '../js/session.js';
import {FixedClock} from '../js/game.js';
import {MOVES} from '../data/combat.js';
import {ENERGY} from '../data/energy.js';
import {MOVEMENT} from '../data/characters.js';

const dt=1/60;
const input=(name=null,block=false)=>({
  left:{held:false},right:{held:false},jump:{pressed:false},block:{held:block},
  punch:{pressed:name==='punch'},kick:{pressed:name==='kick'},
  special:{pressed:name==='special'},super:{pressed:false},
});
function setup(id){
  const m=new Match();m.reset([id,id==='kevin'?'felipe':'kevin']);m.phase='active';
  const [a,b]=m.fighters;a.x=500;b.x=624;a.facing=a.attackFacing=1;b.facing=-1;
  return {m,a,b};
}
function playRoute(id,route,energy=25){
  const s=setup(id);s.a.energy=energy;
  let sent=0;
  for(let tick=0;tick<240&&!s.a.completedCombos;tick++){
    let name=null;
    if(!sent||(sent<route.length&&s.a.state==='attack-recovery'&&
      s.a.combo?.confirmed&&s.a.combo.step===sent-1))name=route[sent++];
    s.m.update(dt,[input(name),input()]);
  }
  return {...s,sent};
}

test('rápido y de alcance conectan con daño base y energía indicados en ambos personajes',()=>{
  for(const id of ['kevin','felipe'])for(const [routeName,moves,basicEnergy] of [
    ['quick',['punch','punch','kick'],11],
    ['reach',['kick','punch','kick'],13],
  ]){
    const {m,a,b,sent}=playRoute(id,moves,0);
    assert.equal(sent,3,`${id} ${routeName}: entradas`);
    assert.equal(a.completedCombos,1,`${id} ${routeName}: finalizador`);
    assert.equal(m.metrics.combos[0],1);
    const base=moves.reduce((sum,name)=>sum+MOVES[id][name].damage,0);
    const expected=base*(1-b.data.stats.defense/200);
    assert.ok(Math.abs(b.health-(b.data.stats.health-expected))<1e-8);
    assert.ok(Math.abs(a.energy-(basicEnergy+ENERGY.comboBonus+m.activeTime))<1e-8);
    assert.equal(a.energySpent,0);
    assert.equal(b.comboKnockdown,true);
    assert.equal(m.events.filter(event=>event.type==='combo').length,1);
  }
});

test('Felipe reserva el derribo rápido y puede elegir el especial sin doble bonus',()=>{
  const s=setup('felipe');s.a.energy=25;
  const route=['punch','punch','kick','special'];let sent=0,checked=false;
  for(let tick=0;tick<240&&!s.a.completedCombos;tick++){
    if(s.a.pendingComboFinish&&!checked){
      assert.equal(s.b.comboKnockdown,false);
      assert.equal(s.a.completedCombos,0);
      checked=true;
    }
    let name=null;
    if(!sent||(sent<route.length&&s.a.state==='attack-recovery'&&
      s.a.combo?.confirmed&&s.a.combo.step===sent-1))name=route[sent++];
    s.m.update(dt,[input(name),input()]);
  }
  assert.equal(checked,true);assert.equal(sent,4);
  assert.equal(s.a.completedCombos,1);assert.equal(s.m.metrics.combos[0],1);
  assert.equal(s.a.energySpent,25);assert.equal(s.b.comboKnockdown,true);
});

test('una entrada inválida tras la patada activa de Felipe conserva el rápido ya conectado',()=>{
  const {m,a,b}=setup('felipe');
  a.energy=25;
  const route=['punch','punch','kick'];
  let sent=0;
  for(let tick=0;tick<90&&!a.pendingComboFinish;tick++){
    const ready=!sent||(a.state==='attack-recovery'&&a.combo?.confirmed);
    m.update(dt,[input(ready?route[sent++]:null),input()]);
  }
  assert.ok(a.pendingComboFinish);
  assert.equal(a.state,'attack-active');
  m.update(dt,[input('punch'),input()]);
  assert.equal(a.combo,null);
  assert.equal(b.comboKnockdown,true);
  for(let tick=0;tick<30;tick++)m.update(dt,[input(tick===4?'special':null),input()]);
  assert.equal(a.energySpent,0);
  assert.equal(a.completedCombos,1);
  assert.ok(Math.abs(a.energyGained-(21+m.activeTime))<1e-8);
});

test('patada de rechazo: bloqueo, entrada durante stun, coste 15, daño 30 y derribo sin bonus',()=>{
  const {m,a,b}=setup('kevin');b.energy=15;b.setState('block-active');
  let blocked=false,kicked=false;
  for(let tick=0;tick<120&&!b.comboKnockdown&&!a.comboKnockdown;tick++){
    const kick=blocked&&!kicked;
    if(kick)kicked=true;
    m.update(dt,[input(tick===0?'punch':null),input(kick?'kick':null,true)]);
    if(b.defensiveWindow>0)blocked=true;
  }
  assert.equal(blocked,true);assert.equal(kicked,true);
  assert.equal(a.comboKnockdown,true);
  assert.equal(b.energySpent,15);assert.equal(b.completedCombos,0);
  assert.equal(m.metrics.combos[1],1);
  assert.equal(m.events.filter(event=>event.type==='defensive').length,1);
  assert.equal(a.lastHit.damage,30*(1-a.data.stats.defense/200));
  assert.ok(Math.abs(b.energyGained-(3+m.activeTime))<1e-8);
});

test('rechazo requiere 15 y cobra al activar aunque falle',()=>{
  const {m,a,b}=setup('kevin');b.setState('block-active');b.energy=10;
  for(let tick=0;tick<30&&!b.defensiveWindow;tick++)
    m.update(dt,[input(tick===0?'punch':null),input(null,true)]);
  assert.ok(b.defensiveWindow>0);
  for(let tick=0;tick<6;tick++)m.update(dt,[input(),input(null,true)]);
  assert.equal(b.state,'block-active');
  assert.ok(b.energy<15&&b.defensiveWindow>0);
  m.update(dt,[input(),input('kick',true)]);
  assert.notEqual(b.attackName,'defensiveKick');assert.equal(b.energySpent,0);
  b.energy=15;a.x=1000;
  m.update(dt,[input(),input('kick',true)]);
  assert.equal(b.attackName,'defensiveKick');assert.equal(b.energySpent,15);
  for(let tick=0;tick<30;tick++)m.update(dt,[input(),input()]);
  assert.equal(m.metrics.combos[1],0);assert.equal(a.comboKnockdown,false);
});

test('rechazo en esquina transfiere el empuje sobrante al atacante',()=>{
  const m=new Match();m.phase='active';
  const [defender,attacker]=m.fighters,high=MOVEMENT.right-MOVEMENT.visualMargin;
  attacker.x=high;defender.x=high-124;attacker.facing=attacker.attackFacing=-1;
  defender.facing=1;defender.energy=15;defender.setState('block-active');
  let blocked=false,kicked=false;
  for(let tick=0;tick<120&&!attacker.comboKnockdown;tick++){
    const kick=blocked&&!kicked;if(kick)kicked=true;
    m.update(dt,[input(kick?'kick':null,true),input(tick===0?'punch':null)]);
    if(defender.defensiveWindow>0)blocked=true;
  }
  assert.equal(attacker.comboKnockdown,true);
  const before=defender.x;
  for(let tick=0;tick<36;tick++)m.update(dt,[input(),input()]);
  assert.equal(attacker.x,high);
  assert.ok(defender.x<before-300);
  assert.ok(defender.x>=MOVEMENT.left+MOVEMENT.visualMargin);
});

test('rápido de Felipe y derribo diferido son iguales a 30/60/144 FPS',()=>{
  const simulate=fps=>{
    const {m,a,b}=setup('felipe');let sent=0;
    const route=['punch','punch','kick'];
    const clock=new FixedClock(()=>{
      let name=null;
      if(!sent||(sent<route.length&&a.state==='attack-recovery'&&
        a.combo?.confirmed&&a.combo.step===sent-1))name=route[sent++];
      m.update(dt,[input(name),input()]);
    });
    clock.advance(0);
    for(let frame=1;frame<=fps*2;frame++)clock.advance(frame*1000/fps);
    return {sent,health:b.health,energy:a.energy,combos:a.completedCombos,
      targetState:b.state,targetX:b.x,attackerX:a.x};
  };
  const expected=simulate(60);
  assert.equal(expected.combos,1);
  assert.deepEqual(simulate(30),expected);
  assert.deepEqual(simulate(144),expected);
});

test('pausa descarta teclas anticipadas sin borrar la ventana de combo',()=>{
  const session=new Session(new EventTarget());session.match.phase='active';
  const fighter=session.match.fighters[0];fighter.beginAttack('punch');
  fighter.combo.confirmed=true;fighter.combo.queued='kick';fighter.defenseQueued=true;
  session.pause();
  assert.equal(fighter.combo.queued,undefined);
  assert.equal(fighter.defenseQueued,false);
  assert.equal(fighter.combo.confirmed,true);
  assert.equal(session.match.paused,true);
});
