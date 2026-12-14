import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hitStopSeconds} from '../data/impact.js';
import {DASH} from '../data/techniques.js';
import {Effects} from '../js/effects.js';
import {soundFor} from '../js/audio.js';
import {Match} from '../js/match.js';
import {render} from '../js/renderer.js';

const hit = {type:'hit', move:'punch', character:'kevin', x:600, y:410, damage:66};

test('las pausas distinguen guardia, finalizador y último giro de Felipe',()=>{
  const ticks = event => hitStopSeconds({...hit,...event}) * 60;
  assert.equal(ticks({type:'attack'}),0);
  assert.equal(ticks({}),3);
  assert.equal(ticks({move:'kick'}),5);
  assert.equal(ticks({move:'special'}),7);
  assert.equal(ticks({finisher:true}),8);
  assert.equal(ticks({move:'super'}),10);
  assert.equal(ticks({move:'super',blocked:true}),1);
  assert.equal(ticks({move:'super',blocked:true,perfect:true}),4);
  for (let hitIndex=0;hitIndex<4;hitIndex++) {
    assert.equal(ticks({move:'super',character:'felipe',hitIndex}),hitIndex===3?10:2);
  }
});

test('sonidos por movimiento, guardia perfecta, remate, dash y KO',()=>{
  for (const character of ['kevin','felipe']) {
    const sounds=['punch','kick','special','super'].map(move=>soundFor({...hit,move,character}));
    assert.equal(new Set(sounds.map(sound=>sound.frequency)).size,4);
  }
  assert.notDeepEqual(soundFor({...hit,blocked:true}),soundFor({...hit,blocked:true,perfect:true}));
  assert.notDeepEqual(soundFor(hit),soundFor({...hit,finisher:true}));
  assert.ok(soundFor({type:'dash'}));
  assert.notDeepEqual(soundFor({type:'result',reason:'ko'}),soundFor({type:'result',reason:'time'}));
});

function canvas() {
  return {
    texts:[],ellipses:[],paths:[],images:[],
    fillText(text){this.texts.push(text);},
    ellipse(...args){this.ellipses.push(args);},
    lineTo(...args){this.paths.push(args);},
    drawImage(image,...args){this.images.push(args);},
    fillRect(){},save(){},restore(){},translate(){},scale(){},beginPath(){},stroke(){},fill(){},moveTo(){},
  };
}

test('sacudida acotada y repetible, movimiento reducido conserva aviso de bloqueo perfecto',()=>{
  const effects=new Effects();
  effects.ingest([{...hit,perfect:true,blocked:true},{...hit,finisher:true},{type:'dash',x:500,y:580,direction:1}]);
  assert.equal(effects.shake(),7);
  assert.equal(effects.shake(true),0);
  assert.equal(effects.shake(),7);
  const regular=canvas(),reduced=canvas();
  effects.draw(regular);
  effects.draw(reduced,true);
  assert.ok(regular.paths.length>0&&regular.ellipses.length>2);
  assert.equal(reduced.paths.length+reduced.ellipses.length,0);
  assert.ok(reduced.texts.includes('BLOQUEO PERFECTO'));
  effects.update(.17);
  assert.equal(effects.shake(),0);
  effects.reset();
  assert.equal(effects.items.length,0);
});

test('la estela termina en recuperación de dash y el cartel de KO funciona sin movimiento',()=>{
  const match=new Match();
  match.phase='active';
  const fighter=match.fighters[0];
  fighter.setState('dash');
  fighter.dashDirection=-1;
  function draw(reducedMotion){
    const ctx=canvas(),snapshot=JSON.stringify(match);
    render(ctx,'stage',0,false,match.fighters,new Map(),false,match,{reducedMotion});
    assert.equal(JSON.stringify(match),snapshot);
    return ctx;
  }
  assert.ok(draw(false).paths.length>0);
  assert.ok(draw(true).texts.includes('«'));
  fighter.stateTime=DASH.duration;
  assert.equal(draw(false).paths.length,0);
  match.finish('ko',0);
  const result=draw(true);
  assert.ok(result.texts.includes('K.O.')&&result.texts.includes('GANA KEVIN'));
});
