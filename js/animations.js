import { SPRITES } from '../data/sprites.js';
import { COMBAT, MOVES } from '../data/combat.js';
import {COMBOS} from '../data/combos.js';
import {DASH} from '../data/techniques.js';

function timedFrame(clip, elapsed) {
  if (elapsed === null) return clip.frames.at(-1);
  let time = elapsed;
  if (clip.loop) time %= clip.frames.reduce((sum, frame) => sum + frame.duration, 0);
  for (const frame of clip.frames) {
    if (time < frame.duration) return frame;
    time -= frame.duration;
  }
  return clip.frames.at(-1);
}

export function animationFrame(fighter, resultTime = null) {
  const clips = SPRITES[fighter.data.id];
  if (fighter.state==='victory' || fighter.state==='defeat') {
    const clip=clips[fighter.state];
    return {clip,frame:timedFrame(clip,resultTime)};
  }
  if (fighter.state==='draw') return {clip:clips.idle,frame:clips.idle.frames[0]};
  if (fighter.state==='falling' || fighter.state==='rising') {
    const timing=fighter.comboKnockdown?COMBOS:COMBAT;
    const clip=clips[fighter.state], duration=fighter.state==='falling'?timing.fallDuration:timing.riseDuration;
    return {clip,frame:clip.frames[Math.min(clip.frames.length-1,Math.floor(fighter.stateTime/duration*clip.frames.length))]};
  }
  if (fighter.state==='stunned') return {clip:clips.idle,frame:clips.idle.frames[0]};
  if (fighter.state==='dash') {
    const clip = clips.walk;
    const progress = Math.min(1, fighter.stateTime / DASH.duration);
    const step = Math.min(clip.frames.length - 1, Math.floor(progress * clip.frames.length));
    return {clip,frame:clip.frames[fighter.dashDirection === fighter.facing ? step : clip.frames.length - 1 - step]};
  }
  if (fighter.state.startsWith('attack-')) {
    const clip=clips[fighter.attackName==='defensiveKick'?'kick':fighter.attackName], move=MOVES[fighter.data.id][fighter.attackName];
    // Supers cycle several contact poses. Other attacks hold one contact frame.
    const first = clip.activeCycle?.first ?? move.activeFrame;
    const count = clip.activeCycle?.count ?? 1;
    let index = first;
    if (fighter.state === 'attack-startup') {
      index = Math.min(first - 1, Math.floor(fighter.stateTime / move.startup * first));
    } else if (fighter.state === 'attack-recovery') {
      const start = first + count;
      const length = clip.frames.length - start;
      index = start + Math.min(length - 1, Math.floor(fighter.stateTime / move.recovery * length));
    } else if (clip.activeCycle) {
      index += Math.floor(fighter.stateTime / clip.frames[first].duration) % count;
    }
    return {clip,frame:clip.frames[index]};
  }
  if (fighter.state.startsWith('block-')) {
    const clip=clips.block, block=MOVES[fighter.data.id].block;
    const index=fighter.state==='block-startup'?block.prepareFrame:['block-active','block-stun'].includes(fighter.state)?block.activeFrame:block.recoveryFrame;
    return {clip,frame:clip.frames[index]};
  }
  if (fighter.state==='damage') {
    const clip=clips.damage;
    return {clip,frame:clip.frames[Math.min(3,1+Math.floor(fighter.stateTime/fighter.hitDuration*3))]};
  }
  if (fighter.state === 'takeoff') return { clip: clips.jump, frame: clips.jump.frames[1] };
  if (fighter.state === 'landing') return { clip: clips.jump, frame: clips.jump.frames[5] };
  if (fighter.state === 'jump') {
    const progress = fighter.flightTime / fighter.data.jumpDuration;
    return { clip: clips.jump, frame: clips.jump.frames[progress < .25 ? 2 : progress < .65 ? 3 : 4] };
  }
  const clip = clips[fighter.state];
  return { clip, frame: timedFrame(clip, fighter.animationTime) };
}
