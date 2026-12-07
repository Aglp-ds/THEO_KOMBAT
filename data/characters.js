// Ficha values are preserved; only the separate movement conversions are provisional.
export const CHARACTERS = [
  { id: 'kevin', name: 'Kevin', nickname: 'Bebote', stats: { health: 1500, damage: 85, defense: 80, energy: 200, moveSpeed: 35, attackSpeed: 45, jumpHeight: 40 }, jumpDuration: 0.65, landingDuration: 0.15 },
  { id: 'felipe', name: 'Felipe', nickname: 'Coronel Quaker', stats: { health: 1000, damage: 65, defense: 35, energy: 200, moveSpeed: 85, attackSpeed: 90, jumpHeight: 80 }, jumpDuration: 0.75, landingDuration: 0.10 },
];
export const MOVEMENT = Object.freeze({
  ground: 580, left: 48, right: 1232, speedUnit: 4, heightUnit: 3,
  visualMargin: 190, pushRadius: 62, pushHeight: 230, takeoffDuration: 0.1,
});
