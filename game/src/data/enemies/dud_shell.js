import { DUD_SHELL_PALETTE, DUD_SHELL_SPRITE, DUD_SHELL_ANIM } from '../art/ch7TownMonsters.js';

// (draft, 15 Dec 2026) The DUD SHELL's numbers: a firework that never went off, a hundred years in its box. A ball of
// pasted brown paper with a red label, a damp fuse drooping over one eye. It was promised a sky. The shake's monsters
// (fn_29, Festival Night's last room), carrying on into the castle walls. Its words are in text/enemies/dud_shell.txt;
// its attacks in src/battle/attacks/festivalShake.js; its picture in src/data/art/ch7TownMonsters.js.
export const DUD_SHELL = {
  name: 'DUD SHELL',
  // How it gets about in a room (GAITS in src/overworld/npc.js).
  gait: 'waddle',
  textFile: 'enemies/dud_shell.txt',
  area: 'festival',
  sprite: { rows: DUD_SHELL_SPRITE, palette: DUD_SHELL_PALETTE },
  anim: DUD_SHELL_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): powder and paper: ash when it's hit, embers off the fuse, a charge
  // as it strains, a fizzle when it's beaten.
  feel: { hit: 'ash', idle: 'embers', windup: 'charge', at: [0.6, 0.1], color: '#f2c230', defeat: 'fizzle' },
  // The festival's fight song, "Stall Brawl", and the wrecked fairground behind (src/battle/festivalBackdrop.js).
  music: 'festivalBattle',
  backdrop: 'festival',
  // A notch over the Grin Mask.
  maxHp: 81600,
  damage: 230,
  difficulty: { density: 2.0, speed: 1 },
  secondWind: { below: 0.5, density: 0.45, delay: 1.6 },
  battlePos: { x: 214, y: 54 },

  patterns: [
    { name: 'dudFuse', weight: 3, kind: 'cross' },
    { name: 'dudFlower', weight: 3, kind: 'gaps' },
    { name: 'dudFizzle', weight: 3, kind: 'aimed' },
  ],

  talk: [
    { name: 'Inspect' },
    { name: 'Say ooooh', calm: 35 },
    { name: 'Light its fuse', calm: 30, once: true },
    // (Backfires.)
    { name: 'Tell it to dry out', calm: -15, once: true },
  ],

  rewards: { exp: 8500, coins: 31 },
  // A pinch of its powder, still damp (src/data/items.js).
  drops: [{ item: 'damp_powder', chance: 0.4 }],
};
