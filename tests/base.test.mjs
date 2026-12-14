import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FixedClock } from '../js/game.js';
import { Controls } from '../js/controls.js';
import { CONTROLS } from '../data/settings.js';
import { loadImage } from '../js/assets.js';

test('60 pasos por segundo a 30, 60, 144 FPS; tiempo en segundos', () => {
  for (const fps of [30, 60, 144]) {
    let ticks = 0, seconds = 0;
    const clock = new FixedClock((dt) => { ticks++; seconds += dt; });
    for (let frame = 0; frame <= fps * 10; frame++) clock.advance(frame * 1000 / fps);
    assert.equal(ticks, 600); assert.ok(Math.abs(seconds - 10) < 1e-9);
  }
});
test('recuperación limitada a 15 pasos y reanudación sin salto', () => {
  let ticks = 0; const clock = new FixedClock(() => ticks++);
  clock.advance(0); assert.equal(clock.advance(60000), 15);
  clock.reset(); clock.advance(120000); assert.equal(ticks, 15);
  clock.advance(120000 + 1000 / 60); assert.equal(ticks, 16);
});
function keyboard(target, type, code, repeat = false, modifiers = {}) {
  const event = new Event(type, { cancelable: true });
  Object.assign(event, { code, repeat, ...modifiers }); target.dispatchEvent(event); return event;
}
test('todos los controles, ambos jugadores, flancos, repetición y limpieza', () => {
  const target = new EventTarget(); const input = new Controls(target);
  for (const mapping of CONTROLS) for (const code of Object.values(mapping)) {
    assert.equal(keyboard(target, 'keydown', code).defaultPrevented, true);
  }
  for (const player of input.sample()) for (const action of Object.values(player)) assert.deepEqual(action, { held: true, pressed: true });
  keyboard(target, 'keydown', 'KeyF', true);
  assert.deepEqual(input.sample()[0].punch, { held: true, pressed: false });
  keyboard(target, 'keyup', 'KeyF'); assert.equal(input.sample()[0].punch.held, false);
  keyboard(target, 'keydown', 'KeyF'); keyboard(target, 'keyup', 'KeyF');
  assert.deepEqual(input.sample()[0].punch, { held: false, pressed: true });
  input.clear(); for (const player of input.sample()) for (const action of Object.values(player)) assert.deepEqual(action, { held: false, pressed: false });
  assert.equal(keyboard(target, 'keydown', 'KeyZ').defaultPrevented, false);
});
test('ignora entrada durante pausa', () => {
  const target = new EventTarget(); const input = new Controls(target, () => false);
  assert.equal(keyboard(target, 'keydown', 'KeyF').defaultPrevented, false);
  assert.equal(input.sample()[0].punch.pressed, false);
});
test('los atajos quedan disponibles y un modificador al soltar no deja teclas activas', () => {
  const target = new EventTarget(), input = new Controls(target);
  for (const modifiers of [{ctrlKey:true}, {metaKey:true}, {altKey:true}]) {
    assert.equal(keyboard(target, 'keydown', 'KeyF', false, modifiers).defaultPrevented, false);
    assert.deepEqual(input.sample()[0].punch, {held:false, pressed:false});
  }
  keyboard(target, 'keydown', 'KeyD');
  assert.equal(input.sample()[0].right.held, true);
  keyboard(target, 'keyup', 'KeyD', false, {ctrlKey:true});
  assert.equal(input.sample()[0].right.held, false);
});
test('cargador: éxito, error, dimensiones inválidas y timeout', async () => {
  class Good { naturalWidth = 1280; naturalHeight = 720; set src(value) { queueMicrotask(() => this.onload()); } }
  class Bad { set src(value) { queueMicrotask(() => this.onerror()); } }
  class Empty extends Good { naturalWidth = 0; }
  class Silent { set src(value) {} }
  assert.equal((await loadImage('ok.svg', { ImageType: Good })).naturalWidth, 1280);
  await assert.rejects(loadImage('missing.png', { ImageType: Bad }), /missing.png/);
  await assert.rejects(loadImage('empty.png', { ImageType: Empty }), /dimensiones/);
  await assert.rejects(loadImage('timeout.png', { ImageType: Silent, timeout: 5 }), /tiempo agotado/);
});
