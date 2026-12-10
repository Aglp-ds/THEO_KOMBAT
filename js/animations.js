import { SPRITES } from '../data/sprites.js';
import { COMBAT, MOVES } from '../data/combat.js';
import {COMBOS} from '../data/combos.js';

export function animationFrame(fighter, resultTime = null) {
  const clips = SPRITES[fighter.data.id];
  if (fighter.state==='victory' || fighter.state==='defeat') {
    const clip=clips[fighter.state];
    const index=resultTime===null?clip.frames.length-1:Math.min(clip.frames.length-1,Math.floor(resultTime/clip.frames[0].duration));
    return {clip,frame:clip.frames[index]};
  }
  if (fighter.state==='draw') return {clip:clips.idle,frame:clips.idle.frames[0]};
  if (fighter.state==='falling' || fighter.state==='rising') {
    const timing=fighter.comboKnockdown?COMBOS:COMBAT;
    const clip=clips[fighter.state], duration=fighter.state==='falling'?timing.fallDuration:timing.riseDuration;
    return {clip,frame:clip.frames[Math.min(clip.frames.length-1,Math.floor(fighter.stateTime/duration*clip.frames.length))]};
  }
  if (fighter.state==='stunned') return {clip:clips.idle,frame:clips.idle.frames[0]};
  if (fighter.state.startsWith('attack-')) {
    const clip=clips[fighter.attackName==='defensiveKick'?'kick':fighter.attackName], move=MOVES[fighter.data.id][fighter.attackName];
    if (['special','super'].includes(fighter.attackName)) {
      let index;
      if (fighter.state==='attack-startup') {
        const count=fighter.attackName==='special'&&fighter.data.id==='kevin'?5:3;
        index=Math.min(count-1,Math.floor(fighter.stateTime/move.startup*count));
      } else if (fighter.state==='attack-active') {
        index=fighter.attackName==='super'?3+Math.floor(fighter.stateTime/.1)%(fighter.data.id==='kevin'?3:4):move.activeFrame;
      } else index=clip.frames.length-2+Math.min(1,Math.floor(fighter.stateTime/move.recovery*2));
      return {clip,frame:clip.frames[index]};
    }
    const index=fighter.state==='attack-startup' ? Math.min(2,Math.floor(fighter.stateTime/move.startup*3)):
      fighter.state==='attack-active' ? move.activeFrame : fighter.stateTime < move.recovery/2 ? 4 : 5;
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
  const duration = clip.frames.reduce((sum, frame) => sum + frame.duration, 0);
  let time = fighter.animationTime % duration;
  for (const frame of clip.frames) {
    if (time < frame.duration) return { clip, frame };
    time -= frame.duration;
  }
  return { clip, frame: clip.frames.at(-1) };
}
