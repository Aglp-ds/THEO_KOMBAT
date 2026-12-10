// Execution = startup + active; recovery and base damage come from the fichas.
// Pixel ranges, active windows and reactions are provisional for this prototype.
import {COMBOS} from './combos.js';
export const COMBAT = {
  hurtWidth: 100, hurtHeight: 240,
  fallDuration: .60, riseDuration: .55, stunDuration: 1.5,
};
export const MOVES = {
  kevin: {
    special: { name: 'Impacto sísmico', damage: 150, startup: .50, active: .10, recovery: .50, range: 230, top: 45, height: 45, activeFrame: 5, groundOnly: true, hitstun: .35, blockstun: .15, hitPushback: .06, blockPushback: .045 },
    super: { name: 'Bebote imparable', damage: 350, startup: .40, active: .80, recovery: .80, range: 100, top: 210, height: 160, activeFrame: 4, travel: .65, launch: .35, stopOnContact: true, hitstun: 0, blockstun: .15, hitPushback: 0, blockPushback: 0 },
    punch: { name: 'Puño pesado', damage: 80, startup: 11/60, active: 4/60, recovery: .30, range: 110, top: 185, height: 65, activeFrame: 3, hitstun: .15, blockstun: .05, hitPushback: .02, blockPushback: .015 },
    kick: { name: 'Patada de Bebote', damage: 110, startup: .30, active: .10, recovery: .40, range: 150, top: 175, height: 85, activeFrame: 3, hitstun: .25, blockstun: .10, hitPushback: .04, blockPushback: .03 },
    block: { startup: 0, recovery: .15, prepareFrame: 1, activeFrame: 2, recoveryFrame: 0 },
  },
  felipe: {
    special: { name: 'Cabeza caliente', damage: 125, startup: 11/60, active: 4/60, recovery: .35, range: 100, top: 225, height: 70, activeFrame: 3, hitstun: .35, blockstun: .15, hitPushback: .06, blockPushback: .045 },
    super: { name: 'Huracán Quaker', damage: 75, startup: .40, active: .80, recovery: .70, range: 120, top: 235, height: 190, activeFrame: 3, travel: .50, hitInterval: .20, hits: 4, hitstun: .20, blockstun: .15, hitPushback: 35/(1232-48), blockPushback: 0 },
    punch: { name: 'Puño impaciente', damage: 55, startup: .10, active: .05, recovery: .20, range: 98, top: 180, height: 65, activeFrame: 4, hitstun: .15, blockstun: .05, hitPushback: .02, blockPushback: .015 },
    kick: { name: 'Patada del Coronel', damage: 80, startup: 11/60, active: 4/60, recovery: .25, range: 90, top: 165, height: 85, activeFrame: 4, hitstun: .25, blockstun: .10, hitPushback: .04, blockPushback: .03 },
    block: { startup: .10, recovery: .10, prepareFrame: 1, activeFrame: 2, recoveryFrame: 3 },
  },
};
for(const id of ['kevin','felipe']){
  MOVES[id].defensiveKick={...MOVES[id].kick,name:'Patada de rechazo',
    damage:COMBOS.defensive.damage,startup:COMBOS.defensive.startup};
}
