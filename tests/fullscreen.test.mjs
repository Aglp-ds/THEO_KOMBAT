import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createFullscreen} from '../js/fullscreen.js';

function element() {
  const classes=new Set(),listeners=new Map(),attributes=new Map();
  return {classList:{toggle(name,on){if(on)classes.add(name);else classes.delete(name);},contains:name=>classes.has(name)},
    dataset:{},textContent:'',setAttribute:(key,value)=>attributes.set(key,value),getAttribute:key=>attributes.get(key),
    addEventListener:(name,callback)=>listeners.set(name,callback),fire:(name,event={})=>listeners.get(name)?.(event)};
}
function fixture() {
  const root=element(),screen=element(),button=element(),status=element();
  root.documentElement=element();root.fullscreenEnabled=true;root.fullscreenElement=null;
  root.documentElement.requestFullscreen=async options=>{root.options=options;root.fullscreenElement=root.documentElement;await root.fire('fullscreenchange');};
  root.exitFullscreen=async()=>{root.fullscreenElement=null;await root.fire('fullscreenchange');};
  const view=createFullscreen({root,screen,button,status});
  return {root,screen,button,status,view};
}
test('pantalla completa solicita el documento y sale con el mismo botón',async()=>{
  const {root,screen,button}=fixture();await button.fire('click');
  assert.equal(root.fullscreenElement,root.documentElement);assert.deepEqual(root.options,{navigationUI:'hide'});
  assert.equal(screen.classList.contains('is-expanded'),true);assert.equal(button.getAttribute('aria-pressed'),'true');
  await button.fire('click');assert.equal(root.fullscreenElement,null);assert.equal(screen.classList.contains('is-expanded'),false);
  assert.equal(button.getAttribute('aria-label'),'Pantalla completa');
});
test('rechazo nativo mantiene vista ampliada funcional y Esc restaura',async()=>{
  const {root,screen,button,status}=fixture();root.documentElement.requestFullscreen=async()=>{throw new Error('Permission denied');};
  await button.fire('click');assert.equal(screen.classList.contains('is-expanded'),true);
  assert.match(status.textContent,/Vista ampliada activa/);assert.equal(status.dataset.reason,'Permission denied');
  root.fire('keydown',{key:'Escape'});assert.equal(screen.classList.contains('is-expanded'),false);
  assert.equal(root.documentElement.classList.contains('fight-expanded'),false);
});
test('sin soporte nativo el botón amplía y permite volver',async()=>{
  const {root,screen,button}=fixture();root.fullscreenEnabled=false;
  await button.fire('click');assert.equal(screen.classList.contains('is-expanded'),true);
  await button.fire('click');assert.equal(screen.classList.contains('is-expanded'),false);
});
test('salida nativa externa y regreso a modos limpian la vista',async()=>{
  const {root,screen,button,view}=fixture();await button.fire('click');
  await root.exitFullscreen();assert.equal(screen.classList.contains('is-expanded'),false);
  await button.fire('click');await view.exit();
  assert.equal(root.fullscreenElement,null);assert.equal(root.documentElement.classList.contains('fight-expanded'),false);
});
test('doble clic durante solicitud pendiente no lanza otra solicitud',async()=>{
  const {root,button}=fixture();let requests=0,finish;
  root.documentElement.requestFullscreen=()=>{requests++;return new Promise(resolve=>{finish=resolve;});};
  const pending=button.fire('click');await button.fire('click');assert.equal(requests,1);
  finish();await pending;
});
test('Esc durante solicitud pendiente evita mensajes o entrada tardía',async()=>{
  for(const rejected of [false,true]) {
    const {root,screen,button,status}=fixture();let finish;
    root.documentElement.requestFullscreen=()=>new Promise((resolve,reject)=>{finish=()=>{
      if(rejected)reject(new Error('not granted'));
      else {root.fullscreenElement=root.documentElement;resolve();}
    };});
    const pending=button.fire('click');root.fire('keydown',{key:'Escape'});finish();await pending;
    assert.equal(screen.classList.contains('is-expanded'),false);assert.equal(root.fullscreenElement,null);
    assert.equal(status.textContent,'');
  }
});
