import { defineBulletArt, Shot } from '../projectiles.js';
import { defineGuardianStar } from './guardianStar.js';
import { art } from '../../data/art/ch5Kit.js';
import { textFile } from '../../engine/textLoader.js';
import { music, sfx } from '../../audio/music.js';

// The PALE OLM's attacks (code id `pudding`): the guardian of Seam Nine (src/data/enemies/pudding.js).
// The miners' tea-break olm, grown huge and see-through round a fallen star, swimming through
// solid rock as if it were water. It wished the miners would come back after lunch, so it is still
// keeping the tea break for them, and every attack is a GAME from the miners' day: the tea break,
// the mine, and the olm itself (blind, it hunts by feel). Each game has one rule you learn, and the
// rule is the dodge (Madam Fairweather's party games, fairweather.js, are the model). (draft)
//
// THE OLM (phase 1): still and huge, keeping the tea break.
//   olmTea       TEA'S UP. Seven tin mugs are set out, and one has your mark chalked on it (your
//                SHADOW's helmet). The kettle goes round the other six; then they all boil over.
//                Stand by your mug, and mind the kettle (it's hot). The second time the mugs are
//                shuffled, the third time they slide about while it pours.
//   olmBlind     BLIND. It can't see you; it hunts by feel. When its gills glow red, keep still:
//                anything that moves gets snapped at. When they go dark, move: its tail comes down
//                the line where you stood (dotted while it feels for you).
//   olmSeam      SEAM. It swims under the floor, and the stone ripples over it. Where the wake
//                stops, it comes up; then its back breaks the floor all along the wake's line.
// THE STAR WAKES (phase 2): the mine comes back to life round it.
//   olmLamps     LAMPS OUT. The star's glare puts the lamps out: the box is dark but for your
//                own lamp. Glass drips from the roof and its tail goes by in the dark. Every so
//                often the star in its belly flares and you see everything.
//   olmRails     CART RAILS. Rails are laid across the box (dotted while they're laid), and a
//                beat later the tubs come down them, lamp first. Keep off a rail when its lamp
//                comes. The last ones have points: the bright branch is the way it's set.
//   olmWhistle   THE SHIFT WHISTLE. The end-of-shift tune (three long notes down, one short note
//                up), as four blasts of steam across the box, one band for each note. Learn the
//                tune and you know where the next blast goes.
// CHAOS (phase 3): it has stopped choosing.
//   olmHeadcount HEADCOUNT. Its hatchlings hatch and file along behind you in a queue, following
//                your steps exactly (they find their way by feel). Keep moving, and never cross
//                the queue. It lays eggs where you're going, and each egg that hatches joins on.
//   olmPails     LUNCH PAILS. The lunch pails swing on their hooks from the beam, each on its own
//                rhythm, and they're re-hung twice. Time your way past each one.
//   olmMix       BACK AFTER LUNCH: two of the games at once, the second lighter and a little late.
//   olmLastShift (the finale, once, when it is nearly done) its last stand, its whole last day
//                in four parts: THE LAST SHIFT (tea's up and the whistle, in the box); then the
//                box tears open to the whole stage: THE LAST CART (you ride the lunch cart down
//                into the shaft by the cart's rules: hop, duck, change rail only at the points),
//                AFTER LUNCH (seven eyes, each a sweeping beam: stay in the shadow stripes; then
//                its mouth bites the stage shut, one tooth missing), and THE STAR COMES UP, then,
//                last, it pours out everything it kept.
//
// Fair to dodge: everything is warned (blinks, or shows dotted where it will be), nothing moves
// faster than you can read, nothing overlaps so you can't get out, and nowhere is safe for a whole
// turn. The things in the box carry their own timetables (where they'll be at any moment), so the
// dodging bot's copies, stepped ahead, know where they'll go, as a player who has learnt the game
// does. Rebuilt 21 November 2026 (the guardians should be the most unique fights in the
// game); the old attacks (gill rays, bubbles, tail, star rings, hiccups, thrown mugs, the falling
// star) are backed up in notes/attack-backup-2026-11-21/attacks_pudding.js.
//
// Each attack is a factory `(box, density, tools) => ({ duration, update })` (see dummy.js).
// Timings are wall seconds (dt / density). The olm sits to the right of the box.

const P = {
  k: '#0c0a10',
  // Tin, and the tea.
  e: '#f4f4f8', t: '#b8bcc8', T: '#7a8090', b: '#5a2e12', B: '#a86a32', o: '#e0a860',
  // Its glass, and its skin.
  w: '#f4ffff', c: '#b0f0ff', g: '#bfeee8', G: '#7cc8d4', z: '#3f86a8', Z: '#245070',
  s: '#f0e8ea', S: '#c8b8c0',
  // Gills, mouth.
  p: '#b4283c', P: '#5c0e1c', m: '#2a0610',
  // Stone, iron, wood, brass, chalk, gold.
  r: '#4a3a52', R: '#7a6684', q: '#a898b4', i: '#5a5e6a', I: '#33363e', u: '#8a4a2a',
  d: '#7a5230', D: '#3e2a16', h: '#d8a840', H: '#8a6420', x: '#ecece2', y: '#ffe9a0', Y: '#d9a03a',
};

// ---------------------------------------------------------------------------
// Bullet art

// A tin mug (TEA'S UP): empty, filled (tea at the rim), and yours (your SHADOW's helmet chalked on).
const mug = (full, mine, glint = false) => art(11, 11, (p) => {
  p.rect(1, 2, 7, 8, 't');
  p.rect(1, 2, 7, 1, 'e');
  p.rect(2, 2, 5, 1, full ? 'B' : 'T');
  if (full) p.set(3, 2, 'o');
  p.rect(1, 9, 7, 1, 'T');
  p.rect(8, 4, 2, 1, 't'); p.rect(9, 4, 1, 4, 't'); p.rect(8, 7, 2, 1, 't');
  p.set(2, 4, 'e'); p.set(2, 5, 'e');
  if (mine) {
    p.set(5, 3, 'x');
    p.rect(4, 4, 3, 1, 'x'); p.rect(3, 5, 5, 1, 'x'); p.rect(3, 6, 5, 1, 'T'); p.rect(3, 7, 5, 1, 'x'); p.rect(4, 8, 3, 1, 'x');
  }
});
defineBulletArt('olmMug', { frames: [mug(false, false)], palette: P, radius: 1 });
defineBulletArt('olmMugFull', { frames: [mug(true, false)], palette: P, radius: 1 });
defineBulletArt('olmMugMine', { frames: [mug(false, true), mug(false, true, true)], palette: P, radius: 1, frameSeconds: 0.3 });

// The miners' kettle: black iron, a spout, a knob on the lid.
defineBulletArt('olmKettle', {
  frames: [art(14, 12, (p) => {
    p.ellipse(6, 7, 5, 4, 'I');
    p.ellipse(6, 6.5, 4, 3, 'i');
    p.rect(2, 10, 9, 1, 'I');
    p.rect(5, 2, 3, 1, 'i'); p.set(6, 1, 'q');
    p.line(10, 7, 13, 4, 'i');
    p.set(13, 3, 'q');
    p.line(2, 3, 1, 6, 'I'); p.line(10, 3, 11, 6, 'I'); p.line(2, 3, 10, 3, 'I');
    p.set(4, 5, 'q');
  })],
  palette: P,
  radius: 4.5,
});
// A puff of steam (harmless).
defineBulletArt('olmSteam', {
  frames: [
    art(5, 5, (p) => { p.set(2, 1, 'e'); p.set(1, 2, 'g'); p.set(3, 2, 'e'); p.set(2, 3, 'g'); }, false),
    art(5, 5, (p) => { p.set(1, 1, 'g'); p.set(3, 1, 'e'); p.set(2, 2, 'e'); p.set(2, 4, 'g'); }, false),
  ],
  palette: P,
  radius: 1,
  frameSeconds: 0.2,
  rim: false,
});

// Its jaws, snapping at whatever moved (BLIND): open, then shut.
defineBulletArt('olmJaws', {
  frames: [
    art(15, 13, (p) => {
      p.poly([[1, 1], [13, 1], [12, 4], [2, 4]], 's');
      p.poly([[1, 11], [13, 11], [12, 8], [2, 8]], 's');
      for (let x = 3; x <= 11; x += 2) { p.set(x, 5, 'x'); p.set(x + 1, 7, 'x'); }
      p.line(2, 4, 12, 4, 'p'); p.line(2, 8, 12, 8, 'p');
      p.set(2, 2, 'S'); p.set(12, 10, 'S');
    }),
    art(15, 13, (p) => {
      p.poly([[1, 3], [13, 3], [12, 6], [2, 6]], 's');
      p.poly([[1, 9], [13, 9], [12, 6], [2, 6]], 's');
      for (let x = 3; x <= 11; x += 2) p.set(x, 6, 'x');
      p.line(2, 6, 12, 6, 'P');
    }),
  ],
  palette: P,
  radius: 5.5,
  frameSeconds: 0.12,
});

// Its head, coming up out of the floor (SEAM): the mouth a seam opening much too wide, gills out.
defineBulletArt('olmHead', {
  frames: [art(21, 17, (p) => {
    p.ellipse(10, 9, 7, 6.5, 's');
    p.ellipse(10, 10, 5.5, 4.5, 'S');
    p.ellipse(10, 10.5, 4.6, 3.2, 'm');
    for (let x = 6; x <= 14; x += 2) { p.set(x, 8, 'x'); p.set(x + 1, 13, 'x'); }
    for (const [sx, d] of [[2, -1], [18, 1]]) {
      p.line(sx, 4, sx + d, 8, 'p'); p.line(sx - d, 6, sx + d, 9, 'p'); p.line(sx - d, 10, sx + d, 10, 'p');
    }
    p.set(10, 3, 'y'); p.set(9, 4, 'c'); p.set(11, 4, 'c');
  })],
  palette: P,
  radius: 9,
});
// A chip of stone knocked up where it breaks the floor.
defineBulletArt('olmChip', {
  frames: [art(6, 5, (p) => { p.poly([[1, 0], [4, 1], [5, 3], [2, 4], [0, 2]], 'R'); p.set(2, 1, 'q'); p.set(3, 3, 'r'); })],
  palette: P,
  radius: 2,
  spin: 4,
});

// A stone shaken off the roof (BLIND), and the ring where it'll land (harmless).
defineBulletArt('olmStone', {
  frames: [art(10, 9, (p) => { p.ellipse(4.5, 4.5, 4, 3.5, 'R'); p.ellipse(4, 4, 2.6, 2, 'q'); p.set(6, 6, 'r'); p.set(2, 6, 'r'); })],
  palette: P,
  radius: 4,
  spin: 3,
});
defineBulletArt('olmStoneMark', {
  frames: [art(13, 7, (p) => p.ring(6, 3, 5.6, 2.6, 'q', 1), false), art(13, 7, (p) => p.ring(6, 3, 4.4, 2, 'R', 1), false)],
  palette: P,
  radius: 1,
  frameSeconds: 0.15,
  rim: false,
});
// A spit of boiling water off the kettle (TEA'S UP).
defineBulletArt('olmSpit', {
  frames: [art(6, 6, (p) => { p.ellipse(2.5, 2.5, 2, 2, 'o'); p.set(2, 2, 'e'); }), art(6, 6, (p) => { p.ellipse(2.5, 2.5, 2, 2, 'B'); p.set(3, 2, 'o'); })],
  palette: P,
  radius: 2.2,
  frameSeconds: 0.1,
});
// A drip of glass off the roof (LAMPS OUT).
defineBulletArt('olmDrip', {
  frames: [art(5, 8, (p) => { p.poly([[2, 0], [4, 5], [2, 7], [0, 5]], 'c'); p.line(2, 1, 2, 5, 'w'); p.set(1, 5, 'G'); p.set(3, 6, 'z'); })],
  palette: P,
  radius: 2.2,
});
// A bead of its crystal tail.
defineBulletArt('olmBead', {
  frames: [art(7, 7, (p) => { p.ellipse(3, 3, 2.6, 2.6, 'G'); p.ellipse(2.6, 2.6, 1.6, 1.6, 'c'); p.set(2, 2, 'w'); p.set(4, 5, 'z'); })],
  palette: P,
  radius: 2.6,
  spin: 2,
});

// A mine tub (CART RAILS): riveted iron, rust at the rim, a heap of coal, a lamp hung on the front.
defineBulletArt('olmCart', {
  frames: [
    art(17, 12, (p) => {
      p.poly([[1, 3], [15, 3], [13, 9], [3, 9]], 'i');
      p.rect(1, 3, 15, 1, 'u');
      p.ellipse(8, 2.5, 5, 1.6, 'I'); p.set(6, 2, 'R'); p.set(10, 1, 'R');
      for (const x of [4, 8, 12]) p.set(x, 6, 'q');
      p.ellipse(4.5, 10, 1.4, 1.4, 'I'); p.ellipse(11.5, 10, 1.4, 1.4, 'I');
      p.rect(15, 4, 1, 2, 'h'); p.set(16, 4, 'y'); p.set(16, 5, 'y');
    }),
    art(17, 12, (p) => {
      p.poly([[1, 3], [15, 3], [13, 9], [3, 9]], 'i');
      p.rect(1, 3, 15, 1, 'u');
      p.ellipse(8, 2.5, 5, 1.6, 'I'); p.set(7, 2, 'R'); p.set(11, 1, 'R');
      for (const x of [4, 8, 12]) p.set(x, 6, 'q');
      p.ellipse(4.5, 10, 1.4, 1.4, 'I'); p.ellipse(11.5, 10, 1.4, 1.4, 'I');
      p.set(4, 10, 'T'); p.set(12, 10, 'T');
      p.rect(15, 4, 1, 2, 'h'); p.set(16, 4, 'w'); p.set(16, 5, 'y');
    }),
  ],
  palette: P,
  radius: 5.5,
  frameSeconds: 0.12,
});
// A lump of coal, spilt off a tub.
defineBulletArt('olmCoal', {
  frames: [art(5, 5, (p) => { p.ellipse(2, 2, 1.8, 1.6, 'I'); p.set(1, 1, 'T'); })],
  palette: P,
  radius: 1.8,
  spin: 5,
});
// The points lever, by a fork in the rails (harmless).
defineBulletArt('olmLever', {
  frames: [art(7, 9, (p) => { p.rect(1, 7, 5, 2, 'D'); p.line(3, 7, 5, 1, 'i'); p.ellipse(5, 1, 1.2, 1.2, 'p'); })],
  palette: P,
  radius: 1,
});

// The shift whistle: brass, on its little chain (THE SHIFT WHISTLE).
defineBulletArt('olmWhistle', {
  frames: [
    art(12, 8, (p) => { p.rect(2, 2, 7, 4, 'h'); p.rect(2, 2, 7, 1, 'y'); p.rect(2, 5, 7, 1, 'H'); p.rect(9, 3, 2, 2, 'H'); p.rect(4, 3, 2, 1, 'D'); p.set(0, 3, 'i'); p.set(1, 3, 'i'); }),
    art(12, 8, (p) => { p.rect(2, 2, 7, 4, 'h'); p.rect(2, 2, 7, 1, 'w'); p.rect(2, 5, 7, 1, 'H'); p.rect(9, 3, 2, 2, 'H'); p.rect(4, 3, 2, 1, 'D'); p.set(0, 3, 'i'); p.set(1, 3, 'i'); }),
  ],
  palette: P,
  radius: 1,
  frameSeconds: 0.1,
});

// A hatchling (HEADCOUNT): a pale olm the length of a finger, red gills, a speck of star in it.
const hatch = (k) => art(12, 8, (p) => {
  p.ellipse(7.5, 4, 3.2, 2.2, 's');
  p.line(1, 4 + k, 4, 4, 's');
  p.set(0, 4 - k, 'S');
  p.set(9, 3, 'S'); p.set(10, 4, 'S');
  p.set(8, 1, 'p'); p.set(8, 7, 'p'); p.set(9, 1, 'p'); p.set(9, 7, 'p');
  p.set(6, 4, 'y');
  p.set(4, 6, 'S'); p.set(6, 6, 'S');
});
defineBulletArt('olmHatch', { frames: [hatch(0), hatch(1), hatch(0), hatch(-1)], palette: P, radius: 3.4, frameSeconds: 0.12 });
// An egg: glass, a curl of hatchling in it, and once hatched, its shell.
defineBulletArt('olmEgg', {
  frames: [
    art(8, 9, (p) => { p.ellipse(3.5, 4.5, 3, 3.6, 'G'); p.ellipse(3.5, 4.2, 2.2, 2.8, 'c'); p.line(2, 5, 4, 3, 's'); p.set(5, 5, 's'); p.set(2, 2, 'w'); }),
    art(8, 9, (p) => { p.ellipse(3.5, 4.5, 3, 3.6, 'G'); p.ellipse(3.5, 4.2, 2.2, 2.8, 'c'); p.line(2, 4, 4, 5, 's'); p.set(5, 3, 's'); p.set(2, 2, 'w'); }),
  ],
  palette: P,
  radius: 3.3,
  frameSeconds: 0.35,
});
defineBulletArt('olmShell', {
  frames: [art(9, 6, (p) => { p.poly([[0, 2], [2, 4], [4, 2], [6, 4], [8, 2], [7, 5], [1, 5]], 'c'); p.set(2, 4, 'w'); }, false)],
  palette: P,
  radius: 1,
  rim: false,
});
// Where an egg will come down (harmless): a little shadow.
defineBulletArt('olmEggMark', {
  frames: [art(9, 5, (p) => p.ring(4, 2, 3.6, 1.6, 'G', 1), false), art(9, 5, (p) => p.ring(4, 2, 2.6, 1.2, 'c', 1), false)],
  palette: P,
  radius: 1,
  frameSeconds: 0.15,
  rim: false,
});

// A lunch pail (LUNCH PAILS): tin, a lid, a wire handle.
defineBulletArt('olmPail', {
  frames: [art(12, 12, (p) => {
    p.ring(5.5, 3, 3.6, 2.6, 'T', 1);
    p.poly([[1, 4], [10, 4], [9, 11], [2, 11]], 't');
    p.rect(1, 4, 10, 1, 'e');
    p.rect(2, 10, 8, 1, 'T');
    p.set(3, 6, 'e'); p.set(3, 7, 'e');
    p.rect(5, 6, 2, 3, 'T');
  })],
  palette: P,
  radius: 5,
});

// A bit of the miners' lunch, flung out of a pail: a crimped pasty.
defineBulletArt('olmPasty', {
  frames: [art(10, 7, (p) => { p.ellipse(4.5, 3.5, 4, 2.6, 'B'); p.ellipse(4.5, 3, 3, 1.6, 'o'); for (let x = 1; x <= 8; x += 2) p.set(x, 1, 'Y'); p.set(3, 3, 'h'); })],
  palette: P,
  radius: 2.8,
  spin: 4,
});
// The tin dish it lived in (HEADCOUNT: "and me").
defineBulletArt('olmDish', {
  frames: [art(13, 6, (p) => { p.ellipse(6, 3, 6, 2, 't'); p.ellipse(6, 2.6, 4.6, 1.2, 'T'); p.set(3, 2, 'e'); })],
  palette: P,
  radius: 1,
});

// For the finale (olmLastShift, at the bottom of the file; draft, 22 November 2026).
// LUNCH BREAK: a tub heaped with the miners' lunch things instead of coal (mugs, boots, hats), its
// lamp on the front.
const lunchTub = (cargo, f) => art(17, 12, (p) => {
  p.poly([[1, 3], [15, 3], [13, 9], [3, 9]], 'i');
  p.rect(1, 3, 15, 1, 'u');
  for (const x of [4, 8, 12]) p.set(x, 6, 'q');
  p.ellipse(4.5, 10, 1.4, 1.4, 'I'); p.ellipse(11.5, 10, 1.4, 1.4, 'I');
  if (f) { p.set(4, 10, 'T'); p.set(12, 10, 'T'); }
  p.rect(15, 4, 1, 2, 'h'); p.set(16, 4, f ? 'w' : 'y'); p.set(16, 5, 'y');
  if (cargo === 'mugs') {
    p.rect(3, 0, 3, 3, 't'); p.set(3, 0, 'e'); p.set(6, 1, 't');
    p.rect(7, 1, 3, 2, 'T'); p.set(8, 1, 'B');
    p.rect(11, 0, 3, 3, 't'); p.set(11, 0, 'e'); p.set(14, 1, 't');
  } else if (cargo === 'boots') {
    p.rect(3, 0, 2, 3, 'D'); p.rect(5, 2, 2, 1, 'D'); p.set(3, 0, 'd');
    p.rect(8, 1, 2, 2, 'd'); p.rect(10, 2, 2, 1, 'd');
    p.rect(12, 0, 2, 3, 'D'); p.set(14, 2, 'D'); p.set(12, 0, 'd');
  } else {
    p.ellipse(5, 1.4, 2.4, 1.4, 'h'); p.set(5, 1, 'y'); p.rect(2, 2, 7, 1, 'H');
    p.ellipse(11, 1.4, 2.4, 1.4, 'h'); p.set(11, 1, 'y'); p.rect(8, 2, 7, 1, 'H');
  }
});
for (const cargo of ['mugs', 'boots', 'hats']) {
  defineBulletArt(`olmTub_${cargo}`, { frames: [lunchTub(cargo, 0), lunchTub(cargo, 1)], palette: P, radius: 5.5, frameSeconds: 0.12 });
}
// And the things thrown out of them as they lurch past: a tin mug, a pit boot, a hard hat.
defineBulletArt('olmFlyMug', {
  frames: [art(9, 9, (p) => { p.rect(1, 1, 5, 6, 't'); p.rect(1, 1, 5, 1, 'e'); p.rect(2, 1, 3, 1, 'B'); p.rect(6, 3, 2, 1, 't'); p.rect(7, 3, 1, 3, 't'); p.set(6, 5, 't'); p.set(2, 3, 'e'); })],
  palette: P,
  radius: 3.4,
  spin: 6,
});
defineBulletArt('olmBoot', {
  frames: [art(9, 9, (p) => { p.rect(2, 1, 3, 5, 'D'); p.rect(2, 5, 6, 2, 'D'); p.rect(2, 7, 6, 1, 'I'); p.set(3, 2, 'd'); p.set(3, 4, 'd'); p.set(6, 5, 'd'); p.rect(2, 1, 3, 1, 'd'); })],
  palette: P,
  radius: 3.4,
  spin: 5,
});
defineBulletArt('olmHat', {
  frames: [art(11, 8, (p) => { p.ellipse(5, 4, 3.6, 2.8, 'h'); p.rect(0, 5, 11, 1, 'H'); p.ellipse(5, 3.2, 1.2, 1, 'y'); p.set(4, 2, 'w'); p.set(7, 3, 'H'); })],
  palette: P,
  radius: 3.6,
  spin: 4,
});
// DOWN THE SHAFT: a miner's pick, tumbling down it (the lunch pails come down too).
defineBulletArt('olmPick', {
  frames: [art(13, 13, (p) => {
    p.line(3, 11, 8, 5, 'd'); p.line(4, 11, 9, 5, 'D');
    p.line(4, 2, 7, 3, 'i'); p.line(7, 3, 10, 5, 'i'); p.line(10, 5, 11, 9, 'i');
    p.set(4, 2, 'q'); p.set(11, 9, 'q'); p.set(8, 4, 'I');
  })],
  palette: P,
  radius: 4,
  spin: 7,
});

// The Falling Star: the guardians' shared star (guardianStar.js), the star in its belly.
defineGuardianStar('olmStar', { radius: 3.6 });
defineGuardianStar('olmStarBig', { radius: 1, frameSeconds: 0.12 });

// Words in the box, in little chalk letters (the tally board's hand): TEA'S UP!, and a count.
const GLYPH = {
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  E: ['###', '#..', '##.', '#..', '###'],
  A: ['.#.', '#.#', '###', '#.#', '#.#'],
  "'": ['#', '#', '.', '.', '.'],
  S: ['.##', '#..', '.#.', '..#', '##.'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'],
  P: ['##.', '#.#', '##.', '#..', '#..'],
  '!': ['#', '#', '#', '.', '#'],
  ' ': ['.', '.', '.', '.', '.'],
  1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['##.', '..#', '.#.', '#..', '###'],
  3: ['##.', '..#', '.#.', '..#', '##.'],
  4: ['#.#', '#.#', '###', '..#', '..#'],
  5: ['###', '#..', '##.', '..#', '##.'],
  6: ['.##', '#..', '###', '#.#', '###'],
  7: ['###', '..#', '.#.', '.#.', '.#.'],
  8: ['###', '#.#', '###', '#.#', '###'],
  9: ['###', '#.#', '###', '..#', '##.'],
  0: ['###', '#.#', '#.#', '#.#', '###'],
  // (For the finale's acts: LUNCH!, AFTER LUNCH, DOWN!)
  L: ['#..', '#..', '#..', '#..', '###'],
  N: ['#..#', '##.#', '#.##', '#..#', '#..#'],
  C: ['.##', '#..', '#..', '#..', '.##'],
  H: ['#.#', '#.#', '###', '#.#', '#.#'],
  F: ['###', '#..', '##.', '#..', '#..'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'],
  O: ['.#.', '#.#', '#.#', '#.#', '.#.'],
  W: ['#...#', '#...#', '#.#.#', '#.#.#', '.#.#.'],
};
const words = ["TEA'S UP!", 'LUNCH!', 'AFTER LUNCH', 'DOWN!', ...Array.from({ length: 30 }, (_, i) => String(i + 1))];
for (const say of words) {
  const rows = ['', '', '', '', ''];
  [...say].forEach((ch, i) => GLYPH[ch].forEach((r, j) => { rows[j] += (i ? '.' : '') + r.replaceAll('#', 'x'); }));
  defineBulletArt(`olmSay${say}`, { frames: [rows], palette: { x: '#ecece2' }, radius: 1, rim: false });
}

// ---------------------------------------------------------------------------
// Small tools

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const rand = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(k, 0, 1));
// The art of a bullet, for the things here that draw several at once.
const look = (name) => new Shot({ x: 0, y: 0, art: name }).art;
function sprite(ctx, a, x, y, age, alpha = 1, turn = 0) {
  const f = a.frames[Math.floor(age / a.frameSeconds) % a.frames.length];
  ctx.globalAlpha = alpha;
  if (turn) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(turn);
    ctx.drawImage(f, -Math.round(f.width / 2), -Math.round(f.height / 2));
    ctx.restore();
  } else ctx.drawImage(f, Math.round(x - f.width / 2), Math.round(y - f.height / 2));
}
const blink = (age) => (Math.floor(age * 10) % 2 ? 0.25 : 0.65);
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const k = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(px - ax - dx * k, py - ay - dy * k);
}
// A clock for an attack: wall seconds since it began.
const timer = (density) => {
  let t = 0;
  return (dt) => (t += dt / density);
};
// Things to do at given seconds: gives back the ones due, by their place in the list.
function timetable(times) {
  let i = 0;
  return (t) => {
    const due = [];
    while (i < times.length && t >= times[i]) due.push(i++);
    return due;
  };
}
// A path of points: its length, and where it is `s` along it ({ x, y, a }).
function pathLength(pts) {
  let n = 0;
  for (let i = 1; i < pts.length; i++) n += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return n;
}
function pathAt(pts, s) {
  for (let i = 1; i < pts.length; i++) {
    const len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const a = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
    if (s <= len || i === pts.length - 1) {
      const k = i === pts.length - 1 ? s : clamp(s, 0, len);
      return { x: pts[i - 1][0] + Math.cos(a) * k, y: pts[i - 1][1] + Math.sin(a) * k, a };
    }
    s -= len;
  }
  return { x: pts[0][0], y: pts[0][1], a: 0 };
}
function pathDist(pts, px, py, upTo = Infinity) {
  let best = Infinity;
  let run = 0;
  for (let i = 1; i < pts.length && run < upTo; i++) {
    const len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const k = Math.min(1, (upTo - run) / (len || 1));
    best = Math.min(best, segDist(px, py, pts[i - 1][0], pts[i - 1][1], lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)));
    run += len;
  }
  return best;
}
// Little chalk words in the box (harmless).
const say = (bullets, text, x, y, life = 0.8) => bullets.push(new Shot({ x, y, vy: -6, harmless: true, life, art: `olmSay${text}` }));

// ---------------------------------------------------------------------------
// The things in the box that aren't plain shots. Each keeps its own clock (`age`), and works out
// where it is from that alone, so a copy stepped ahead knows where it will be.
class Thing {
  constructor({ warn = 0, life = 1 } = {}) {
    this.age = 0;
    this.warn = warn;
    this.life = life;
    this.dmg = null;
    this.grazed = false;
    this.drives = true;
  }

  get active() {
    return this.age >= this.warn && this.age < this.warn + this.life;
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.warn + this.life + 0.25;
  }

  edgeDistance() {
    return Infinity;
  }

  fade() {
    const over = this.age - (this.warn + this.life);
    return over > 0 ? Math.max(0, 1 - over / 0.25) : 1;
  }
}

// TEA'S UP: one round of it. Seven mugs (`at(c, i)` is where mug i is, c seconds in), the kettle
// going round the six that aren't yours (`route`, from `pour` on, `each` seconds a mug), and at
// `boil` the six boil over, each a pool of scalding tea `R` round.
class TeaRound extends Thing {
  constructor({ box, at, mine, route, pour, each, boil, R = 17 }) {
    super({ warn: 0, life: boil + 0.55 });
    Object.assign(this, { box, at, mine, route, pour, each, boil, R });
    this.mug = look('olmMug');
    this.full = look('olmMugFull');
    this.mineArt = look('olmMugMine');
    this.kettleArt = look('olmKettle');
    this.steam = look('olmSteam');
  }

  // When mug i is filled (Infinity for yours).
  filledAt(i) {
    const k = this.route.indexOf(i);
    return k < 0 ? Infinity : this.pour + (k + 0.5) * this.each;
  }

  kettle() {
    const c = this.age;
    const n = this.route.length;
    const k = (c - this.pour) / this.each;
    if (k < 0 || k > n) return null;
    const i = Math.min(n - 1, Math.floor(k));
    const f = k - i;
    const a = this.at(c, this.route[i]);
    // (It hangs over each mug for most of its time there, then swings on to the next.)
    const b = this.at(c, this.route[Math.min(n - 1, i + 1)]);
    const m = i === n - 1 ? 0 : ease((f - 0.55) / 0.45);
    return { x: lerp(a.x, b.x, m), y: lerp(a.y, b.y, m) - 7 };
  }

  edgeDistance(px, py) {
    const c = this.age;
    let best = Infinity;
    const k = this.kettle();
    if (k) best = Math.hypot(px - k.x, py - k.y) - 4.5;
    if (c >= this.boil && c < this.boil + 0.55) {
      for (const i of this.route) {
        const m = this.at(c, i);
        best = Math.min(best, Math.hypot(px - m.x, py - m.y) - this.R);
      }
    }
    return best;
  }

  draw(ctx) {
    const c = this.age;
    const b = this.box;
    const fade = this.fade();
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    // The pools, dotted from the moment each mug's filled, solid when they boil over.
    for (const i of this.route) {
      const m = this.at(c, i);
      if (c < this.filledAt(i)) continue;
      if (c < this.boil) {
        ctx.globalAlpha = blink(c);
        ctx.strokeStyle = '#e0a860';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.arc(m.x, m.y, this.R, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        const k = clamp((c - this.boil) / 0.12, 0, 1);
        ctx.globalAlpha = 0.55 * fade;
        ctx.fillStyle = '#a86a32';
        ctx.beginPath();
        ctx.arc(m.x, m.y, this.R * k, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 0.8 * fade;
        ctx.fillStyle = '#e0a860';
        for (let j = 0; j < 9; j++) {
          const a = j * 2.4 + i;
          const r = ((j * 5 + (c - this.boil) * 30) % this.R) * k;
          ctx.fillRect(Math.round(m.x + Math.cos(a) * r), Math.round(m.y + Math.sin(a) * r), 2, 1);
        }
      }
    }
    // Your place: a ring chalked on the floor round your mug.
    {
      const m = this.at(c, this.mine);
      ctx.globalAlpha = 0.75 * Math.min(1, c / 0.3) * fade;
      ctx.strokeStyle = '#ecece2';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(m.x, m.y + 1, 8, 0, TAU);
      ctx.stroke();
    }
    // The mugs, and the steam off the filled ones.
    for (let i = 0; i < 7; i++) {
      const m = this.at(c, i);
      const appear = Math.min(1, c / 0.3);
      const art = i === this.mine ? this.mineArt : c >= this.filledAt(i) ? this.full : this.mug;
      sprite(ctx, art, m.x, m.y, c, appear * fade);
      if (c >= this.filledAt(i) && c < this.boil + 0.5) sprite(ctx, this.steam, m.x - 1, m.y - 8 - ((c * 12) % 5), c + i * 0.1, 0.8 * fade);
    }
    const k = this.kettle();
    if (k) sprite(ctx, this.kettleArt, k.x, k.y, c, 1);
    ctx.restore();
  }
}

// BLIND: its gill-light. While it glows, it feels the floor: anything that moves gets snapped at
// (the attack does that). (A copy of it, stepped ahead by the dodging bot, holds a still soul that
// stands where yours is now, and counts any step away from it as a hit: that's the rule. A copy
// made before it glows doesn't know where you'll have stopped, so it leaves you be.)
class GillLight extends Thing {
  constructor({ box, soul, warn, life }) {
    super({ warn, life });
    Object.assign(this, { box, soul });
  }

  edgeDistance(px, py) {
    if (!this.active || typeof this.soul.reset === 'function') return Infinity;
    this.from ??= this.age;
    if (this.from < this.warn + 0.06) return Infinity;
    return Math.hypot(px - this.soul.x, py - this.soul.y) > 2.5 ? -1 : Infinity;
  }

  draw(ctx) {
    const b = this.box;
    const c = this.age;
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    const lit = this.active;
    const fade = this.fade();
    if (lit) {
      ctx.globalAlpha = (0.2 + 0.04 * Math.sin(c * 9)) * fade;
      ctx.fillStyle = '#b4283c';
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
    // The gills, fanned out from its side of the box: flickering as they come on, glowing red.
    const glow = lit ? fade : c < this.warn ? blink(c) : 0;
    if (glow > 0) {
      ctx.globalAlpha = glow;
      ctx.strokeStyle = lit ? '#ff5a6a' : '#b4283c';
      ctx.lineWidth = 2;
      for (let j = 0; j < 3; j++) {
        for (const side of [-1, 1]) {
          const y0 = b.y + b.h / 2 + side * (8 + j * 9);
          const wave = Math.sin(c * 6 + j) * 2;
          ctx.beginPath();
          ctx.moveTo(b.x + b.w + 2, y0);
          ctx.quadraticCurveTo(b.x + b.w - 8, y0 + side * 4 + wave, b.x + b.w - 14 - j * 2, y0 + side * (10 + j * 3));
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }
}

// (How far either side of its line the lash reaches.)
const HALF = 6;
// BLIND: its tail, coming down the row (or the column, or both) where it felt you stand. Dotted
// while it feels for you, then a lash of crystal straight across.
class Lash extends Thing {
  constructor({ box, x, y, row, col, warn, life = 0.28 }) {
    super({ warn, life });
    Object.assign(this, { box, x, y, row, col });
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    let d = Infinity;
    if (this.row) d = Math.min(d, Math.abs(py - this.y) - HALF);
    if (this.col) d = Math.min(d, Math.abs(px - this.x) - HALF);
    return d;
  }

  draw(ctx) {
    const b = this.box;
    const c = this.age;
    ctx.save();
    const lines = [];
    if (this.row) lines.push([b.x, this.y, b.x + b.w, this.y]);
    if (this.col) lines.push([this.x, b.y, this.x, b.y + b.h]);
    for (const [x1, y1, x2, y2] of lines) {
      if (c < this.warn) {
        ctx.globalAlpha = blink(c);
        ctx.strokeStyle = '#b0f0ff';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        const nx = y1 === y2 ? 0 : HALF;
        const ny = y1 === y2 ? HALF : 0;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(x1 + nx * side, y1 + ny * side);
          ctx.lineTo(x2 + nx * side, y2 + ny * side);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        continue;
      }
      // The lash: beads of crystal along a glowing line, rippling.
      const k = clamp((c - this.warn) / 0.08, 0, 1);
      ctx.globalAlpha = this.fade();
      ctx.shadowColor = '#7cc8d4';
      ctx.shadowBlur = 5;
      ctx.strokeStyle = '#7cc8d4';
      ctx.lineWidth = HALF * 2 - 1;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(lerp(x1, x2, k), lerp(y1, y2, k));
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#f4ffff';
      const len = Math.hypot(x2 - x1, y2 - y1) * k;
      for (let d = 2; d < len; d += 5) {
        const along = d / Math.hypot(x2 - x1, y2 - y1);
        const wob = Math.sin(d * 0.4 + c * 20) * 1.2;
        const x = lerp(x1, x2, along) + (y1 === y2 ? 0 : wob);
        const y = lerp(y1, y2, along) + (y1 === y2 ? wob : 0);
        ctx.fillRect(Math.round(x - 1), Math.round(y - 1), 2, 2);
      }
    }
    ctx.restore();
  }
}

// SEAM: one dive. Its wake runs along `pts` under the floor at `speed`; where it stops it swirls
// for SWIRL, then its head comes up (BREACH), and then its back breaks the floor all along the
// line the wake ran (FIN).
const SWIRL = 0.45;
const BREACH = 0.42;
// (How long its back stays up along the line, a wall of glass fins, before it sinks.)
const BACK = 1.0;
class Wake extends Thing {
  constructor({ box, pts, speed, swirl = SWIRL }) {
    const len = pathLength(pts);
    super({ warn: 0, life: len / speed + swirl + BACK + 0.12 });
    Object.assign(this, { box, pts, speed, len, swirl });
    this.stop = len / speed;
    this.head = look('olmHead');
  }

  get up() {
    return this.stop + this.swirl;
  }

  // How far from its back: the line it ran, all but the first stretch (where it dived, and
  // where it's already gone down again).
  backDist(px, py) {
    const from = pathAt(this.pts, Math.min(12, this.len));
    const rest = [[from.x, from.y], ...this.pts.slice(this.pts.findIndex((_, i) => i > 0 && pathLength(this.pts.slice(0, i + 1)) > 12))];
    return pathDist(rest, px, py);
  }

  edgeDistance(px, py) {
    const c = this.age;
    if (c < this.up) return Infinity;
    const end = pathAt(this.pts, this.len);
    let d = Infinity;
    if (c < this.up + BREACH) d = Math.hypot(px - end.x, py - end.y) - 9;
    if (c >= this.up + 0.12 && c < this.up + 0.12 + BACK) d = Math.min(d, this.backDist(px, py) - 3.5);
    return d;
  }

  draw(ctx) {
    const c = this.age;
    const b = this.box;
    const s = Math.min(this.len, c * this.speed);
    const head = pathAt(this.pts, s);
    const fade = this.fade();
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    // The line it has run: a crack in the stone (dotted: it's where its back will come up).
    ctx.globalAlpha = (c < this.up ? 0.5 : c < this.up + 0.12 ? blink(c) : 0) * fade;
    ctx.strokeStyle = '#a898b4';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    for (let d = 0; d <= s; d += 2) {
      const q = pathAt(this.pts, d);
      if (d === 0) ctx.moveTo(q.x, q.y);
      else ctx.lineTo(q.x, q.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    // The wake: the stone rippling in a V behind the head as it goes.
    if (c < this.stop) {
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = '#a898b4';
      for (let j = 0; j < 4; j++) {
        const q = pathAt(this.pts, Math.max(0, s - j * 6 - ((c * 30) % 6)));
        const w = 3 + j * 2;
        const nx = -Math.sin(q.a);
        const ny = Math.cos(q.a);
        ctx.globalAlpha = 0.9 - j * 0.2;
        ctx.beginPath();
        ctx.moveTo(q.x + nx * w - Math.cos(q.a) * 3, q.y + ny * w - Math.sin(q.a) * 3);
        ctx.lineTo(q.x, q.y);
        ctx.lineTo(q.x - nx * w - Math.cos(q.a) * 3, q.y - ny * w - Math.sin(q.a) * 3);
        ctx.stroke();
      }
      ctx.fillStyle = '#ecece2';
      ctx.globalAlpha = 0.9;
      ctx.fillRect(Math.round(head.x - 1), Math.round(head.y - 1), 2, 2);
    } else if (c < this.up) {
      // It stops, and the stone swirls where it'll come up.
      ctx.globalAlpha = blink(c);
      ctx.strokeStyle = '#ecece2';
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.arc(head.x, head.y, 9, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#a898b4';
      const r = 3 + ((c - this.stop) * 14) % 6;
      ctx.beginPath();
      ctx.arc(head.x, head.y, r, 0, TAU);
      ctx.stroke();
    } else {
      // Its back along the line, glass fins up through the stone.
      const k = c - this.up;
      if (k >= 0.12) {
        ctx.globalAlpha = 0.85 * fade;
        ctx.fillStyle = '#bfeee8';
        ctx.strokeStyle = '#7cc8d4';
        for (let d = 13; d < this.len - 6; d += 6) {
          const q = pathAt(this.pts, d);
          const h = 3 + Math.sin(d * 0.3) * 1;
          ctx.beginPath();
          ctx.moveTo(q.x - Math.cos(q.a) * 2.5, q.y - Math.sin(q.a) * 2.5);
          ctx.lineTo(q.x - Math.sin(q.a) * h, q.y + Math.cos(q.a) * h - 1);
          ctx.lineTo(q.x + Math.cos(q.a) * 2.5, q.y + Math.sin(q.a) * 2.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
      // Its head, up out of the floor and down again.
      if (k < BREACH + 0.1) {
        const rise = Math.sin(Math.PI * clamp(k / (BREACH + 0.1), 0, 1));
        sprite(ctx, this.head, head.x, head.y - rise * 2, c, Math.min(1, rise * 2));
      }
    }
    ctx.restore();
  }
}

// LAMPS OUT: the dark. Drawn over everything else in the box (the attack keeps it last), with a
// hole for your lamp. At each of `flares` the star in its belly flares and you can see it all.
class Dark extends Thing {
  constructor({ box, soul, flares, life, glints }) {
    super({ warn: 0, life });
    Object.assign(this, { box, soul, flares, glints });
    this.star = look('olmStarBig');
  }

  // How dark it is now (0 is the star at full flare).
  dark() {
    const c = this.age;
    let a = Math.min(0.93, c / 0.6 * 0.93);
    for (const f of this.flares) {
      if (c >= f && c < f + 0.35) a = 0.1;
      else if (c >= f + 0.35 && c < f + 0.9) a = Math.min(a, lerp(0.1, 0.93, (c - f - 0.35) / 0.55));
    }
    return a * this.fade();
  }

  draw(ctx) {
    const b = this.box;
    const c = this.age;
    const a = this.dark();
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    const { x, y } = this.soul;
    const g = ctx.createRadialGradient(x, y, 14, x, y, 30);
    g.addColorStop(0, 'rgba(6, 6, 12, 0)');
    g.addColorStop(0.35, `rgba(6, 6, 12, ${(a * 0.3).toFixed(3)})`);
    g.addColorStop(1, `rgba(6, 6, 12, ${a.toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    // Your lamp's warm edge.
    ctx.globalAlpha = 0.18 * this.fade();
    ctx.strokeStyle = '#ffe9a0';
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, TAU);
    ctx.stroke();
    // A glint now and then off the glass in the dark: not enough to see by, but something.
    ctx.fillStyle = '#f4ffff';
    for (const s of this.glints) {
      if (s.age < s.warn || s.age > s.warn + s.life) continue;
      if (Math.floor((s.age + s.x * 0.07) * 4) % 3) continue;
      ctx.globalAlpha = 0.5 * a;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1);
    }
    // The star in its belly at the box's right edge: swelling before each flare.
    const next = this.flares.find((f) => c < f + 0.9);
    if (next !== undefined) {
      const k = c < next ? clamp(1 - (next - c) / 0.5, 0, 1) : 1 - (c - next) / 0.9;
      if (k > 0) {
        const f = this.star.frames[Math.floor(c / 0.12) % 2];
        const sz = 7 + k * 14;
        ctx.globalAlpha = Math.min(1, 0.3 + k);
        ctx.drawImage(f, Math.round(b.x + b.w - 4 - sz / 2), Math.round(b.y + b.h / 2 - sz / 2), sz, sz);
      }
    }
    ctx.restore();
  }
}

// CART RAILS: a rail (a path, `pts`, from outside the box to outside it), laid for `warn` seconds
// (dotted, blinking), then a train of `carts` tubs down it at `speed`, lamp first. `spur` is the
// branch at a points the train doesn't take (drawn, set against it).
class Rail extends Thing {
  constructor({ box, pts, speed, carts = 2, gap = 15, warn, spur = null, lever = null }) {
    const len = pathLength(pts);
    super({ warn, life: (len + carts * gap + 10) / speed });
    Object.assign(this, { box, pts, speed, carts, gap, len, spur, lever });
    this.cart = look('olmCart');
    this.leverArt = look('olmLever');
  }

  tubs() {
    const s = (this.age - this.warn) * this.speed;
    const out = [];
    for (let k = 0; k < this.carts; k++) {
      const d = s - k * this.gap;
      if (d < 0 || d > this.len) continue;
      out.push(pathAt(this.pts, d));
    }
    return out;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    let d = Infinity;
    for (const t of this.tubs()) d = Math.min(d, Math.hypot(px - t.x, py - t.y) - 5.5);
    return d;
  }

  drawRails(ctx, pts, alpha, dotted, dim) {
    ctx.globalAlpha = alpha;
    ctx.setLineDash(dotted ? [2, 3] : []);
    const len = pathLength(pts);
    // Sleepers.
    ctx.strokeStyle = dim ? '#3e2a16' : '#7a5230';
    ctx.lineWidth = 1;
    for (let d = 2; d < len; d += 5) {
      const q = pathAt(pts, d);
      const nx = -Math.sin(q.a) * 4.5;
      const ny = Math.cos(q.a) * 4.5;
      ctx.beginPath();
      ctx.moveTo(q.x + nx, q.y + ny);
      ctx.lineTo(q.x - nx, q.y - ny);
      ctx.stroke();
    }
    // The two rails.
    ctx.strokeStyle = dim ? '#5a5e6a' : '#a898b4';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      for (let d = 0; d <= len; d += 3) {
        const q = pathAt(pts, d);
        const x = q.x - Math.sin(q.a) * 3 * side;
        const y = q.y + Math.cos(q.a) * 3 * side;
        if (d === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  draw(ctx) {
    const c = this.age;
    const b = this.box;
    const fade = this.fade();
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    const laid = c >= this.warn - 0.25;
    if (this.spur) this.drawRails(ctx, this.spur, 0.35 * fade, true, true);
    this.drawRails(ctx, this.pts, laid ? 0.85 * fade : blink(c), !laid, false);
    if (this.lever) sprite(ctx, this.leverArt, this.lever.x, this.lever.y, c, fade);
    // The lead tub's lamp, a cone of light down the rail ahead of it (and, before it comes in,
    // a glow where it will).
    const s = (c - this.warn) * this.speed;
    if (s > -30 && s < this.len) {
      const q = pathAt(this.pts, Math.max(0, s));
      const g = ctx.createRadialGradient(q.x, q.y, 1, q.x, q.y, 26);
      g.addColorStop(0, 'rgba(255, 233, 160, 0.45)');
      g.addColorStop(1, 'rgba(255, 233, 160, 0)');
      ctx.globalAlpha = (s < 0 ? (s + 30) / 30 : 1) * fade;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(q.x, q.y);
      ctx.arc(q.x, q.y, 26, q.a - 0.45, q.a + 0.45);
      ctx.closePath();
      ctx.fill();
    }
    for (const t of this.tubs()) sprite(ctx, this.cart, t.x, t.y, c, fade, t.a);
    ctx.restore();
  }
}

// THE SHIFT WHISTLE: one note of it, a band of steam across the box (`row`: from y0 to y1, blown
// from the left; else a column, x0 to x1, blown from the top). Warned dotted, the whistle shrilling.
class Blast extends Thing {
  constructor({ box, row, a0, a1, warn, life }) {
    super({ warn, life });
    Object.assign(this, { box, row, a0, a1 });
    this.whistle = look('olmWhistle');
  }

  rect() {
    const b = this.box;
    return this.row ? { x: b.x, y: this.a0, w: b.w, h: this.a1 - this.a0 } : { x: this.a0, y: b.y, w: this.a1 - this.a0, h: b.h };
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const r = this.rect();
    const dx = Math.max(r.x - px, px - (r.x + r.w));
    const dy = Math.max(r.y - py, py - (r.y + r.h));
    return dx > 0 || dy > 0 ? Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) : Math.max(dx, dy);
  }

  draw(ctx) {
    const r = this.rect();
    const c = this.age;
    const b = this.box;
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    const wx = this.row ? b.x + 6 : (this.a0 + this.a1) / 2;
    const wy = this.row ? (this.a0 + this.a1) / 2 : b.y + 4;
    if (c < this.warn) {
      ctx.globalAlpha = blink(c);
      ctx.fillStyle = 'rgba(236, 236, 226, 0.1)';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = '#ecece2';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
      ctx.setLineDash([]);
      sprite(ctx, this.whistle, wx, wy, c, 0.9, this.row ? 0 : Math.PI / 2);
      ctx.restore();
      return;
    }
    const t = c - this.warn;
    const fade = this.fade();
    ctx.globalAlpha = 0.32 * fade;
    ctx.fillStyle = '#e8eef4';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    // Steam, streaming out from the whistle.
    ctx.globalAlpha = 0.85 * fade;
    for (let i = 0; i < (r.w * r.h) / 30; i++) {
      const along = (t * 140 + i * 17) % (this.row ? r.w : r.h);
      const across = (i * 7.3) % (this.row ? r.h : r.w);
      const x = this.row ? r.x + along : r.x + across;
      const y = this.row ? r.y + across : r.y + along;
      ctx.fillStyle = i % 3 ? '#f4f4f8' : '#bfeee8';
      ctx.fillRect(Math.round(x), Math.round(y), i % 4 ? 2 : 3, 1);
    }
    sprite(ctx, this.whistle, wx, wy, c, fade, this.row ? 0 : Math.PI / 2);
    ctx.restore();
  }
}

// HEADCOUNT: its hatchlings, in a queue along your steps (`trail`, which the attack adds to as you
// go). The one at the front walks your steps after you, hurrying when you get ahead of it, and if
// you stop it bumps into you.
class Queue extends Thing {
  constructor({ trail, n, spacing = 9, warn, life }) {
    super({ warn, life });
    Object.assign(this, { trail, n, spacing });
    this.s = 0;
    this.art = look('olmHatch');
    this.dish = look('olmDish');
  }

  update(dt) {
    this.age += dt;
    if (this.age < this.warn) return;
    const end = this.trail[this.trail.length - 1].s;
    const gap = end - this.s;
    // (Quick when it's fallen behind, a polite walk when it's close.)
    const v = gap > 30 ? 96 : gap > 18 ? lerp(52, 96, (gap - 18) / 12) : 52;
    this.s = Math.min(end, this.s + v * dt);
  }

  at(s) {
    const tr = this.trail;
    if (s <= tr[0].s) return { x: tr[0].x, y: tr[0].y, a: 0 };
    let lo = 0;
    let hi = tr.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (tr[mid].s <= s) lo = mid;
      else hi = mid;
    }
    const a = tr[lo];
    const b = tr[hi];
    const k = (s - a.s) / (b.s - a.s || 1);
    return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), a: Math.atan2(b.y - a.y, b.x - a.x) };
  }

  hatchlings() {
    return Array.from({ length: this.n }, (_, k) => this.at(this.s - k * this.spacing));
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    let d = Infinity;
    for (const h of this.hatchlings()) d = Math.min(d, Math.hypot(px - h.x, py - h.y) - 3.4);
    return d;
  }

  draw(ctx) {
    const alpha = this.age < this.warn ? blink(this.age) : this.fade();
    const hs = this.hatchlings();
    // The tin dish, carried along at the back ("and me").
    const last = this.at(this.s - this.n * this.spacing - 2);
    sprite(ctx, this.dish, last.x, last.y, this.age, alpha * 0.8);
    for (let k = hs.length - 1; k >= 0; k--) {
      const h = hs[k];
      sprite(ctx, this.art, h.x, h.y, this.age + k * 0.05, alpha, Math.round(h.a / (Math.PI / 4)) * (Math.PI / 4));
    }
  }
}

// LUNCH PAILS: a pail on a chain from a hook in the beam at (px, py), swinging `amp` either side
// every `period` seconds. The chain hurts too (it's iron, and it's moving).
class Pail extends Thing {
  constructor({ px, py, len, amp, period, phase, warn, life }) {
    super({ warn, life });
    Object.assign(this, { px, py, len, amp, period, phase });
    this.art = look('olmPail');
  }

  angle(c = this.age) {
    // (Warned, it hangs still at its first swing's far end; then it goes.)
    return this.amp * Math.cos((TAU * Math.max(0, c - this.warn)) / this.period + this.phase);
  }

  pos(c) {
    const a = this.angle(c);
    return { x: this.px + Math.sin(a) * this.len, y: this.py + Math.cos(a) * this.len };
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const p = this.pos(this.age);
    return Math.min(Math.hypot(px - p.x, py - p.y) - 5, segDist(px, py, this.px, this.py, p.x, p.y) - 1);
  }

  draw(ctx) {
    const c = this.age;
    const fade = this.fade();
    const p = this.pos(c);
    ctx.save();
    if (c < this.warn) {
      // Its swing, dotted.
      ctx.globalAlpha = blink(c);
      ctx.strokeStyle = '#ecece2';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      const a0 = Math.PI / 2 - this.amp;
      const a1 = Math.PI / 2 + this.amp;
      ctx.arc(this.px, this.py, this.len, a0, a1);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // The hook in the beam, the chain (links), the pail.
    const alpha = c < this.warn ? 0.6 : fade;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#5a5e6a';
    ctx.fillRect(Math.round(this.px - 1), Math.round(this.py - 1), 3, 3);
    ctx.fillStyle = '#a898b4';
    const n = Math.floor(this.len / 3);
    for (let i = 1; i < n; i++) {
      const k = i / n;
      ctx.fillRect(Math.round(lerp(this.px, p.x, k)), Math.round(lerp(this.py, p.y, k)), i % 2 ? 1 : 2, 1);
    }
    sprite(ctx, this.art, p.x, p.y, c, alpha, -this.angle(c));
    ctx.restore();
  }
}

// The beam across the top of the box the pails hang from (LUNCH PAILS): a pit prop, with posts.
class Beam extends Thing {
  constructor({ box, life }) {
    super({ warn: 0, life });
    this.box = box;
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    ctx.globalAlpha = Math.min(1, this.age / 0.3) * this.fade();
    ctx.fillStyle = '#3e2a16';
    ctx.fillRect(b.x, b.y, b.w, 4);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(b.x, b.y, b.w, 3);
    ctx.fillStyle = '#3e2a16';
    for (let x = b.x + 3; x < b.x + b.w; x += 11) ctx.fillRect(x, b.y + 1, 2, 1);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// The finale's pieces (olmLastShift, at the bottom of the file; draft, 22 November 2026).

// AFTER LUNCH: the lamps are out; only its eyes give light.
class Gloom extends Thing {
  constructor({ box, life }) {
    super({ warn: 0, life });
    this.box = box;
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    ctx.globalAlpha = Math.min(0.75, (this.age / 0.4) * 0.75) * this.fade();
    ctx.fillStyle = '#06060c';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.restore();
  }
}

// AFTER LUNCH: one of its seven eyes, down its side just past the box's right edge at (ex, ey). It
// opens (`warn`), and its light shows faint where it will fall: through its glass, the ribs of it
// cast dark stripes, fanning out from the eye (every EYE_SPACING radians, EYE_DARK of it dark,
// from `s0`). Then its lantern beam sweeps the box once, top to bottom (`sweep` seconds): where
// the beam passes, the light hurts, but not in the stripes. Its eye stays open after (`keep`).
// (Angles are from the eye, 0 straight left across the box, up negative.)
// (Across the whole stage, torn open: the stripes are finer than they'd need to be in the box.)
const EYE_SPACING = 0.3;
const EYE_DARK = 0.085;
const EYE_HALF = 0.34;
class EyeLight extends Thing {
  constructor({ box, ex, ey, s0, warn, sweep, keep }) {
    super({ warn, life: sweep });
    Object.assign(this, { box, ex, ey, s0, sweep, keep });
  }

  isGone() {
    return this.age >= this.keep;
  }

  fade() {
    return clamp((this.keep - this.age) / 0.25, 0, 1);
  }

  beam(c = this.age) {
    return lerp(-1.75, 1.75, clamp((c - this.warn) / this.sweep, 0, 1));
  }

  // How far into a dark stripe angle `a` is (in radians; less than 0 is that far into the light).
  shade(a) {
    const u = (((a - this.s0) % EYE_SPACING) + EYE_SPACING) % EYE_SPACING;
    return u < EYE_DARK ? Math.min(u, EYE_DARK - u) : -Math.min(u - EYE_DARK, EYE_SPACING - u);
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const r = Math.hypot(px - this.ex, py - this.ey);
    const a = Math.atan2(py - this.ey, this.ex - px);
    // In its beam and in the light both, it hurts; how far from that is the nearer way out.
    const fromBeam = (Math.abs(a - this.beam()) - EYE_HALF) * r;
    const fromLight = this.shade(a) * r;
    return Math.max(fromBeam, fromLight);
  }

  // The lit stretches of angle between `lo` and `hi`.
  lit(lo, hi) {
    const out = [];
    for (let k = Math.floor((lo - this.s0) / EYE_SPACING) - 1; this.s0 + k * EYE_SPACING < hi; k++) {
      const a = Math.max(lo, this.s0 + k * EYE_SPACING + EYE_DARK);
      const z = Math.min(hi, this.s0 + (k + 1) * EYE_SPACING);
      if (z > a) out.push([a, z]);
    }
    return out;
  }

  draw(ctx) {
    const c = this.age;
    const b = this.box;
    const { ex, ey } = this;
    const fade = this.fade();
    const wedge = (lo, hi, R = 150) => {
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.arc(ex, ey, R, Math.PI - hi, Math.PI - lo);
      ctx.closePath();
      ctx.fill();
    };
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    const on = this.active;
    if (c < this.warn + this.sweep) {
      // Where its light will fall, faint (blinking while it opens).
      ctx.fillStyle = '#ffe9a0';
      ctx.globalAlpha = c < this.warn ? 0.08 + 0.12 * (blink(c) > 0.5 ? 1 : 0) : 0.1;
      for (const [lo, hi] of this.lit(-1.6, 1.6)) wedge(lo, hi);
    }
    if (on) {
      // The beam, going round: bright where it lands, dark in its stripes.
      const m = this.beam();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = '#fff2b8';
      for (const [lo, hi] of this.lit(m - EYE_HALF, m + EYE_HALF)) wedge(lo, hi);
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = '#ffe9a0';
      ctx.lineWidth = 1;
      for (const e of [m - EYE_HALF, m + EYE_HALF]) {
        ctx.beginPath();
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex - Math.cos(e) * 150, ey + Math.sin(e) * 150);
        ctx.stroke();
      }
    }
    // The eye itself, at the box's right edge: opening, glowing while it looks, then dim.
    const open = clamp(c / 0.3, 0, 1);
    const x = b.x + b.w - 4;
    ctx.globalAlpha = fade;
    ctx.fillStyle = '#0c0a10';
    ctx.fillRect(x - 3, ey - 2, 7, 5);
    ctx.fillStyle = on ? '#f4ffff' : '#b0f0ff';
    ctx.fillRect(x - 2, Math.round(ey - open), 5, Math.max(1, Math.round(open * 2 + 1)));
    if (open > 0.5) {
      ctx.fillStyle = on ? '#ffe9a0' : c < this.warn ? '#d9a03a' : '#7cc8d4';
      ctx.fillRect(x, ey, 1, 1);
      ctx.fillRect(x - 1, ey, 1, 1);
    }
    ctx.restore();
  }
}

// A crack in the glass, along `pts` (THE STAR COMES UP: its light's spokes): thin and blinking gold for `warn` while it
// spreads, then the starlight comes up through it, CRACK_HALF either side, for `life`.
const CRACK_HALF = 4.5;
class Crack extends Thing {
  constructor({ pts, warn, life }) {
    super({ warn, life });
    this.pts = pts;
    this.len = pathLength(pts);
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    return pathDist(this.pts, px, py) - CRACK_HALF;
  }

  draw(ctx) {
    const c = this.age;
    const pts = this.pts;
    ctx.save();
    const trace = (upTo) => {
      ctx.beginPath();
      let run = 0;
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length && run < upTo; i++) {
        const len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        const k = Math.min(1, (upTo - run) / (len || 1));
        ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k));
        run += len;
      }
      ctx.stroke();
    };
    if (c < this.warn) {
      // It spreads across, blinking, and the band it'll light shows dotted.
      ctx.globalAlpha = blink(c) + 0.2;
      ctx.strokeStyle = '#ffe9a0';
      ctx.lineWidth = 1;
      trace(this.len * clamp(c / (this.warn * 0.5), 0, 1));
      ctx.globalAlpha = blink(c) * 0.5;
      ctx.setLineDash([2, 3]);
      ctx.lineWidth = CRACK_HALF * 2;
      ctx.strokeStyle = 'rgba(255, 233, 160, 0.35)';
      trace(this.len);
      ctx.setLineDash([]);
    } else {
      const fade = this.fade();
      ctx.globalAlpha = 0.75 * fade;
      ctx.shadowColor = '#ffe9a0';
      ctx.shadowBlur = 6;
      ctx.strokeStyle = '#ffd860';
      ctx.lineWidth = CRACK_HALF * 2 - 1;
      ctx.lineJoin = 'round';
      trace(this.len);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = fade;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      trace(this.len);
      // Specks of starlight, going up out of it.
      ctx.fillStyle = '#fff8d8';
      for (let d = 3; d < this.len; d += 6) {
        const q = pathAt(pts, d);
        const up = ((c - this.warn) * 30 + d * 1.7) % 7;
        ctx.fillRect(Math.round(q.x + Math.sin(d) * 2), Math.round(q.y - up), 1, 1);
      }
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// Placing the mugs (TEA'S UP): seven spots spread over the box, and the one for yours: far enough
// from all the others that standing at it is out of every pool, and with as little else of the box
// out of the pools as can be (so your mug is the place to be).
function setTable(box, soul, R, disc = 0) {
  const { x: X, y: Y, w: W, h: H } = box;
  let best = null;
  for (let tries = 0; tries < 120; tries++) {
    const spots = [];
    for (let n = 0; spots.length < 7 && n < 300; n++) {
      const x = rand(X + 9, X + W - 9);
      const y = rand(Y + 10, Y + H - 9);
      // (On the turning shelf, all within a circle, so they never turn out of the box.)
      if (disc && Math.hypot(x - (X + W / 2), y - (Y + H / 2)) > disc) continue;
      if (spots.every((s) => Math.hypot(s.x - x, s.y - y) > 21)) spots.push({ x, y });
    }
    if (spots.length < 7) continue;
    // Yours: a spot clear of the others' pools, a little way from where you are now.
    const options = spots.map((s, i) => ({ i, room: Math.min(...spots.filter((_, j) => j !== i).map((o) => Math.hypot(o.x - s.x, o.y - s.y))) - R, far: Math.hypot(s.x - soul.x, s.y - soul.y) }))
      .filter((o) => o.room >= 9 && o.far > 24 && o.far < 62);
    if (!options.length) continue;
    const mine = options[Math.floor(Math.random() * options.length)].i;
    // How much of the box is out of the pools, away from your mug (less is better).
    let open = 0;
    for (let gx = X + 3; gx < X + W; gx += 5) {
      for (let gy = Y + 3; gy < Y + H; gy += 5) {
        if (Math.hypot(gx - spots[mine].x, gy - spots[mine].y) < 14) continue;
        if (spots.every((s, j) => j === mine || Math.hypot(gx - s.x, gy - s.y) > R + 2)) open++;
      }
    }
    if (!best || open < best.open) best = { spots, mine, open };
  }
  return best;
}
// The kettle's way round: from the mug nearest the top, always on to the nearest one not yet filled.
function kettleRoute(spots, mine) {
  const left = spots.map((_, i) => i).filter((i) => i !== mine);
  let at = left.reduce((a, b) => (spots[a].y < spots[b].y ? a : b));
  const route = [at];
  left.splice(left.indexOf(at), 1);
  while (left.length) {
    const next = left.reduce((a, b) => (Math.hypot(spots[a].x - spots[at].x, spots[a].y - spots[at].y) < Math.hypot(spots[b].x - spots[at].x, spots[b].y - spots[at].y) ? a : b));
    route.push(next);
    left.splice(left.indexOf(next), 1);
    at = next;
  }
  return route;
}

// ---------------------------------------------------------------------------

export const PUDDING_ATTACKS = {
  // TEA'S UP. Seven tin mugs are set out (the seven miners'), and one has your SHADOW's helmet
  // chalked on it. The kettle goes round the six that aren't yours, hovering over each to fill it
  // (each filled one steams, its pool dotted round it), and then TEA'S UP: all six boil over at
  // once. Stand by your mug, and keep out from under the kettle. The second time, once you've seen
  // which is yours, the mugs are shuffled about (keep your eye on it); the third time they slide
  // about the table all the while it pours.
  // (`mixed`: one of two games at once: the kettle spits only at every other mug.)
  olmTea(box, density, { second = false, once = false, mixed = false }) {
    const clock = timer(density);
    const ROUNDS = once ? [{ at: 0.3, kind: 'swap' }] : second
      ? [{ at: 0.8, kind: 'still' }, { at: 5.2, kind: 'swap' }]
      : [{ at: 0.2, kind: 'still' }, { at: 3.5, kind: 'swap' }, { at: 7.6, kind: 'turn' }];
    const due = timetable(ROUNDS.map((r) => r.at));
    return {
      duration: once ? 4.4 : second ? 9.6 : 11.6,
      update(dt, bullets, soul) {
        const t = clock(dt);
        for (const k of due(t)) {
          const { kind } = ROUNDS[k];
          // (More tea each time: the pools get bigger.)
          const R = [18, 19, 20][k] ?? 19;
          const table = setTable(box, soul, R, kind === 'turn' ? 31 : 0);
          if (!table) continue;
          const { spots } = table;
          let at;
          let mine;
          let pour;
          if (kind === 'still') {
            mine = table.mine;
            at = (c, i) => spots[i];
            pour = 1.0;
          } else if (kind === 'swap') {
            // Shown, then shuffled: three swaps, a pair sliding past each other each time.
            const swaps = [];
            const order = spots.map((_, i) => i);
            for (let s = 0; s < 3; s++) {
              const a = Math.floor(Math.random() * 7);
              let b = Math.floor(Math.random() * 6);
              if (b >= a) b++;
              swaps.push([a, b]);
            }
            // (`place[i]` is the spot mug i is on after the swaps so far; yours is the one that
            // ends on the good spot.)
            const places = [order.slice()];
            for (const [a, b] of swaps) {
              const p = places[places.length - 1].slice();
              const ia = p.indexOf(a);
              const ib = p.indexOf(b);
              p[ia] = b;
              p[ib] = a;
              places.push(p);
            }
            mine = places[3].indexOf(table.mine);
            const S0 = 0.7;
            const EACH = 0.45;
            at = (c, i) => {
              const s = clamp(Math.floor((c - S0) / EACH), -1, 3);
              if (s < 0) return spots[places[0][i]];
              if (s >= 3) return spots[places[3][i]];
              const from = spots[places[s][i]];
              const to = spots[places[s + 1][i]];
              if (from === to) return from;
              const f = ease((c - S0 - s * EACH) / EACH);
              const lift = Math.sin(Math.PI * f) * (i % 2 ? 5 : -5);
              return { x: lerp(from.x, to.x, f), y: lerp(from.y, to.y, f) + lift };
            };
            pour = S0 + 3 * EACH + 0.3;
          } else {
            // The shelf turns: they go round the middle of the box all the while it pours and
            // boils over (so they keep their places to each other, and yours stays clear).
            mine = table.mine;
            const cx = box.x + box.w / 2;
            const cy = box.y + box.h / 2;
            const spin = 0.75 * (Math.random() < 0.5 ? 1 : -1);
            at = (c, i) => {
              const a = spin * Math.max(0, c - 0.5);
              const dx = spots[i].x - cx;
              const dy = spots[i].y - cy;
              return { x: cx + dx * Math.cos(a) - dy * Math.sin(a), y: cy + dx * Math.sin(a) + dy * Math.cos(a) };
            };
            pour = 1.0;
            const route = kettleRoute(spots, mine);
            bullets.push(new TeaRound({ box, at, mine, route, pour, each: 0.2, boil: pour + 6 * 0.2 + 0.45, R }));
            continue;
          }
          const finalSpots = Array.from({ length: 7 }, (_, i) => at(99, i));
          const route = kettleRoute(finalSpots, mine);
          const each = kind === 'swap' ? 0.18 : 0.2;
          const round = new TeaRound({ box, at, mine, route, pour, each, boil: pour + 6 * each + 0.45, R });
          bullets.push(round);
        }
        for (const b of bullets) {
          if (!(b instanceof TeaRound)) continue;
          // The kettle spits as it fills each mug: boiling drops, flicked out at you.
          b.spat ??= 0;
          while (b.spat < b.route.length && b.age >= b.filledAt(b.route[b.spat]) - 0.05) {
            b.spat++;
            const k = b.kettle();
            if (!k || ((second || mixed) && b.spat % 2)) continue;
            const aim = Math.atan2(soul.y - k.y, soul.x - k.x);
            for (const off of [-0.32, 0, 0.32]) bullets.push(new Shot({ x: k.x, y: k.y, vx: Math.cos(aim + off) * 58, vy: Math.sin(aim + off) * 58, warn: 0.2, life: 1.6, art: 'olmSpit' }));
          }
          // TEA'S UP! as they boil over.
          if (b.said || b.age < b.boil - 0.05) continue;
          b.said = true;
          say(bullets, "TEA'S UP!", box.x + box.w / 2, box.y + 6, 0.7);
        }
      },
    };
  },

  // BLIND. It can't see you: it hunts by feel. Its gills flicker, then glow red: while they glow,
  // keep still, because anything that moves gets snapped at (its jaws come down where you moved
  // to). While you keep still it feels for you, and the line through where you stand shows
  // dotted; when its gills go dark, move, because its tail comes down that line. Later it comes
  // down the row and the column at once, and the glow lasts longer or shorter each time.
  olmBlind(box, density, { second = false }) {
    const clock = timer(density);
    const WARN = 0.7;
    const DARK = 0.8;
    const lits = second ? [1.3, 1.1, 1.4] : [1.2, 1.6, 0.9, 1.4];
    const cycles = [];
    let at = second ? 1.0 : 0.4;
    for (const [k, L] of lits.entries()) {
      cycles.push({ at, lit: at + WARN, dark: at + WARN + L, row: k % 2 === 0 || k >= 2, col: k % 2 === 1 || k >= 3 });
      at += WARN + L + DARK;
    }
    const due = timetable(cycles.map((q) => q.at));
    const feel = timetable(cycles.map((q) => q.dark - 0.45));
    let now = null;
    let anchor = null;
    let cool = 0;
    return {
      duration: Math.max(second ? 9 : 11, at + 0.2),
      update(dt, bullets, soul) {
        const t = clock(dt);
        cool -= dt / density;
        for (const k of due(t)) {
          const q = cycles[k];
          bullets.push(new GillLight({ box, soul, warn: WARN, life: q.dark - q.lit }));
          now = q;
          anchor = null;
          // Its stirring shakes stones off the roof, and they come down while it glows: the rings
          // show where, before it does. Pick a clear place to keep still.
          const n = second ? 3 : 5;
          for (let j = 0; j < n; j++) {
            const a = rand(0, TAU);
            const r = j === 0 ? rand(0, 4) : rand(10, 26);
            const x = clamp(soul.x + Math.cos(a) * r, box.x + 6, box.x + box.w - 6);
            const y = clamp(soul.y + Math.sin(a) * r, box.y + 6, box.y + box.h - 6);
            // (They come down early in the glow, so you've seen them all before you have to keep still.)
            const fall = WARN + rand(0.2, Math.min(0.6, q.dark - q.lit - 0.25));
            bullets.push(new Shot({ x, y: y + 2, harmless: true, life: fall, art: 'olmStoneMark' }));
            bullets.push(new Shot({ x, y, warn: fall, life: 0.22, art: 'olmStone' }));
          }
        }
        // While the gills glow: a step and it snaps where you stepped to.
        if (now && t >= now.lit && t < now.dark) {
          if (!anchor) anchor = { x: soul.x, y: soul.y, t };
          if (Math.hypot(soul.x - anchor.x, soul.y - anchor.y) > 4 && cool <= 0) {
            // (It snaps where you're going: it can feel which way.)
            const k = 0.26 / Math.max(0.05, t - anchor.t);
            const x = clamp(soul.x + (soul.x - anchor.x) * k, box.x + 4, box.x + box.w - 4);
            const y = clamp(soul.y + (soul.y - anchor.y) * k, box.y + 4, box.y + box.h - 4);
            bullets.push(new Shot({ x, y, warn: 0.26, life: 0.18, art: 'olmJaws' }));
            anchor = { x: soul.x, y: soul.y, t };
            cool = 0.2;
          }
        }
        // It's felt where you are: the tail comes down that line once the gills go dark.
        for (const k of feel(t)) {
          const q = cycles[k];
          bullets.push(new Lash({ box, x: clamp(soul.x, box.x + 4, box.x + box.w - 4), y: clamp(soul.y, box.y + 4, box.y + box.h - 4), row: q.row, col: q.col && !second, warn: 0.45 + 0.27 }));
        }
      },
    };
  },

  // SEAM. It swims under the floor, and you see it go: the stone ripples in a V over its head.
  // Where the wake stops, the stone swirls, and it comes up there, its head out of the floor; then
  // its back breaks the floor all along the line the wake ran, glass fins up through the stone.
  // It goes after where you were when it dived. Then it dives where it came up, and again.
  olmSeam(box, density, { second = false, once = false }) {
    const clock = timer(density);
    const { x: X, y: Y, w: W, h: H } = box;
    const SPEED = second ? 52 : 74;
    const dives = once ? 2 : second ? 3 : 9;
    let next = second ? 0.8 : 0.3;
    let made = 0;
    let from = null;
    let pending = [];
    let heading = { x: 0, y: 0 };
    let seen = null;
    return {
      duration: once ? 5 : second ? 9.5 : 11.4,
      update(dt, bullets, soul) {
        const t = clock(dt);
        const real = dt / density;
        if (seen && real > 0) heading = { x: heading.x * 0.85 + ((soul.x - seen.x) / real) * 0.15, y: heading.y * 0.85 + ((soul.y - seen.y) / real) * 0.15 };
        seen = { x: soul.x, y: soul.y };
        // The stone it throws up as it breaks the floor.
        for (const p of pending) {
          if (p.done || t < p.at) continue;
          p.done = true;
          if (p.shed) {
            const len = pathLength(p.shed);
            for (let d = 16, j = 0; d < len - 6; d += second ? 20 : 13, j++) {
              const q = pathAt(p.shed, d);
              const a = q.a + (j % 2 ? 1 : -1) * Math.PI / 2;
              bullets.push(new Shot({ x: q.x, y: q.y, vx: Math.cos(a) * 34, vy: Math.sin(a) * 34, warn: 0.12, life: 1.3, art: 'olmBead' }));
            }
            continue;
          }
          const n = second ? 5 : 9;
          const turn = rand(0, TAU);
          for (let i = 0; i < n; i++) {
            const a = turn + (i / n) * TAU;
            bullets.push(new Shot({ x: p.x, y: p.y, vx: Math.cos(a) * 46, vy: Math.sin(a) * 46, life: 1.3, art: 'olmChip' }));
            // (A second, slower ring a moment behind, turned half a step: the gaps close.)
            if (!second) {
              const b = a + Math.PI / n;
              bullets.push(new Shot({ x: p.x, y: p.y, vx: Math.cos(b) * 30, vy: Math.sin(b) * 30, warn: 0.15, life: 1.6, art: 'olmChip' }));
            }
          }
        }
        if (made >= dives || t < next || (!once && !second && t > 9.4)) return;
        made++;
        // From an edge the first time, after that from where it last came up; but never from
        // right beside you (then it goes round under the stone and comes in from the far side).
        if (!from || Math.hypot(from[0] - soul.x, from[1] - soul.y) < 30) {
          const fx = soul.x > X + W / 2 ? X + 2 : X + W - 2;
          const fy = soul.y > Y + H / 2 ? Y + 2 : Y + H - 2;
          from = Math.random() < 0.5 ? [fx, Y + rand(10, H - 10)] : [X + rand(10, W - 10), fy];
        }
        // (Where you were going when it dived, a little way on.)
        const lead = second ? 0 : 0.35;
        const to = [clamp(soul.x + heading.x * lead + rand(-6, 6), X + 10, X + W - 10), clamp(soul.y + heading.y * lead + rand(-6, 6), Y + 10, Y + H - 10)];
        // (Not too short a run: if you're right by it, it runs out past you and turns back.)
        let pts = [from, to];
        if (Math.hypot(to[0] - from[0], to[1] - from[1]) < 30) {
          const a = Math.atan2(to[1] - from[1], to[0] - from[0]) + rand(-1.2, 1.2);
          const mid = [clamp(from[0] - Math.cos(a) * 24, X + 6, X + W - 6), clamp(from[1] - Math.sin(a) * 24, Y + 6, Y + H - 6)];
          pts = [from, mid, to];
        } else if (made >= 3) {
          // Later it swims in a curve: a bend off to one side.
          const mx = (from[0] + to[0]) / 2;
          const my = (from[1] + to[1]) / 2;
          const a = Math.atan2(to[1] - from[1], to[0] - from[0]) + Math.PI / 2;
          const bend = rand(12, 18) * (Math.random() < 0.5 ? 1 : -1);
          pts = [from, [clamp(mx + Math.cos(a) * bend, X + 6, X + W - 6), clamp(my + Math.sin(a) * bend, Y + 6, Y + H - 6)], to];
        }
        const wake = new Wake({ box, pts, speed: SPEED });
        bullets.push(wake);
        // As its back sinks, the fins shed: glass flicked off the line, to one side and the other.
        if (!once) pending.push({ at: t + wake.up + 0.12 + BACK, shed: pts });
        // From the third dive its tail comes up too: a second, shorter wake from another side,
        // to just off where you are.
        if (made >= 2 && !second && !once) {
          const side = Math.floor(Math.random() * 4);
          const t0 = [[X + rand(10, W - 10), Y + 2], [X + W - 2, Y + rand(10, H - 10)], [X + rand(10, W - 10), Y + H - 2], [X + 2, Y + rand(10, H - 10)]][side];
          const a = rand(0, TAU);
          const t1 = [clamp(soul.x + Math.cos(a) * 16, X + 10, X + W - 10), clamp(soul.y + Math.sin(a) * 16, Y + 10, Y + H - 10)];
          if (Math.hypot(t1[0] - to[0], t1[1] - to[1]) > 20) {
            const tail = new Wake({ box, pts: [t0, t1], speed: SPEED * 0.9 });
            bullets.push(tail);
            pending.push({ at: t + tail.up, x: t1[0], y: t1[1] });
          }
        }
        pending.push({ at: t + wake.up, x: to[0], y: to[1] });
        pending = pending.filter((p) => !p.done);
        from = to;
        next = t + wake.up - 0.1;
      },
    };
  },

  // LAMPS OUT. The star's glare puts every lamp in the mine out: the box goes dark, all but the
  // circle of your own lamp. Glass drips from the roof, and its crystal tail goes by in the dark;
  // they glint a little, now and then. Every so often the star in its belly (at the box's right
  // edge) swells and flares, and for a moment you can see the whole box: look then.
  olmLamps(box, density, { second = false }) {
    const clock = timer(density);
    const { x: X, y: Y, w: W, h: H } = box;
    const LONG = second ? 9.5 : 11.2;
    const flares = [];
    for (let f = second ? 1.6 : 1.1; f < LONG - 0.5; f += second ? 2.2 : 1.75) flares.push(f);
    const glints = [];
    let dark = null;
    const GAP = second ? 0.7 : 0.4;
    // Splinters of its glass, drawn to your light out of the dark, like moths.
    const moths = timetable(Array.from({ length: Math.floor((LONG - 1.6) / (second ? 0.9 : 0.26)) }, (_, i) => 1.2 + i * (second ? 0.9 : 0.26)));
    const drips = timetable(Array.from({ length: Math.floor((LONG - 1.2) / GAP) }, (_, i) => 0.8 + i * GAP));
    const tails = timetable(second ? [3.5] : [1.8, 4.2, 6.6, 9.0]);
    return {
      duration: LONG,
      update(dt, bullets, soul) {
        const t = clock(dt);
        if (!dark) {
          dark = new Dark({ box, soul, flares, life: LONG - 0.3, glints });
          bullets.push(dark);
        }
        for (const k of drips(t)) {
          // Off the roof, mostly near you.
          const x = clamp(soul.x + rand(-30, 30) * (k % 3 ? 1 : 0.4), X + 4, X + W - 4);
          const s = new Shot({ x, y: Y + 1, vy: second ? 34 : 42, gravity: 6, warn: 0.3, life: 3, art: 'olmDrip' });
          bullets.push(s);
          glints.push(s);
        }
        for (const k of moths(t)) {
          const a = rand(0, TAU);
          const x = clamp(soul.x + Math.cos(a) * 40, X + 2, X + W - 2);
          const y = clamp(soul.y + Math.sin(a) * 40, Y + 2, Y + H - 2);
          const aim = Math.atan2(soul.y - y, soul.x - x);
          const s = new Shot({ x, y, vx: Math.cos(aim) * 46, vy: Math.sin(aim) * 46, warn: 0.15, life: 2.2, art: 'olmDrip' });
          s.angle = aim;
          bullets.push(s);
          glints.push(s);
        }
        for (const k of tails(t)) {
          // Its tail, through the dark from its side of the box, snaking (and later two at once,
          // one through your row and one off it, swaying against each other).
          const rows = second || k === 0 ? [soul.y + rand(-10, 10)] : [soul.y + rand(-6, 6), soul.y + (soul.y > Y + H / 2 ? -1 : 1) * rand(20, 28)];
          rows.forEach((row, r) => {
            const y = clamp(row, Y + 12, Y + H - 12);
            const amp = rand(9, 13) * ((k + r) % 2 ? 1 : -1);
            for (let j = 0; j < 10; j++) {
              const s = new Shot({ x: X + W + 4, y, vx: -52, warn: 0.5 + r * 0.3 + j * 0.12, life: 3.2, art: 'olmBead', wobble: { amplitude: amp, frequency: 3.2 } });
              bullets.push(s);
              glints.push(s);
            }
          });
        }
        // (The dark stays over everything else in the box.)
        const i = bullets.indexOf(dark);
        if (i >= 0 && i !== bullets.length - 1) {
          bullets.splice(i, 1);
          bullets.push(dark);
        }
        for (let j = glints.length - 1; j >= 0; j--) if (glints[j].age > glints[j].warn + glints[j].life) glints.splice(j, 1);
      },
    };
  },

  // CART RAILS. Rails are laid across the box (dotted, blinking, while they're laid), and a beat
  // later a train of tubs comes down each, its lamp throwing light along the rail ahead of it.
  // Keep off a rail when its lamp comes. First three rails across, then three down, then two
  // crossing corner to corner and one across; last, rails with points, where the line forks and
  // the bright branch is the way they're set (the dim one's set against).
  olmRails(box, density, { second = false, mixed = false }) {
    const clock = timer(density);
    const { x: X, y: Y, w: W, h: H } = box;
    const SPEED = second ? 70 : 92;
    const ROUNDS = second ? [1.0, 5.4] : [0.3, 2.9, 5.6, 8.3];
    const due = timetable(ROUNDS);
    const lines = (soulAt, lo, n) => {
      // `n` lines across the box: one through where you are, the rest spread out from it.
      const out = [clamp(soulAt + rand(-3, 3), lo + 8, lo + 72)];
      for (let tries = 0; out.length < n && tries < 100; tries++) {
        const v = rand(lo + 8, lo + 72);
        if (out.every((o) => Math.abs(o - v) > 15)) out.push(v);
      }
      return out;
    };
    return {
      duration: second ? 9.4 : 11.4,
      update(dt, bullets, soul) {
        const t = clock(dt);
        // The tubs spill coal as they rattle past, off to either side of the rail.
        for (const b of bullets) {
          if (!(b instanceof Rail) || !b.active || second) continue;
          b.spill ??= 0.15;
          b.spill -= dt / density;
          if (b.spill > 0) continue;
          b.spill = 0.2;
          const tub = b.tubs()[0];
          if (!tub || tub.x < X || tub.x > X + W || tub.y < Y || tub.y > Y + H) continue;
          const a = tub.a + (Math.random() < 0.5 ? 1 : -1) * (Math.PI / 2 + rand(-0.4, 0.4));
          bullets.push(new Shot({ x: tub.x, y: tub.y, vx: Math.cos(a) * 42, vy: Math.sin(a) * 42, accel: -14, warn: 0.1, life: 1.4, art: 'olmCoal' }));
          // And as the lead tub passes you it lurches, and a shovelful goes your way.
          // (Not when it's one of two games at once: BACK AFTER LUNCH.)
          if (!b.tipped && !mixed && Math.hypot(tub.x - soul.x, tub.y - soul.y) < 34) {
            b.tipped = true;
            const aim = Math.atan2(soul.y - tub.y, soul.x - tub.x);
            for (const off of [-0.35, 0, 0.35]) bullets.push(new Shot({ x: tub.x, y: tub.y, vx: Math.cos(aim + off) * 58, vy: Math.sin(aim + off) * 58, warn: 0.2, life: 1.4, art: 'olmCoal' }));
          }
        }
        for (const k of due(t)) {
          const kind = second ? ['across', 'down'][k] : ['across', 'down', 'cross', 'points'][k];
          const n = second ? 2 : 4;
          const rails = [];
          if (kind === 'across') {
            lines(soul.y, Y, n).forEach((y, i) => {
              const ltr = (i + k) % 2 === 0;
              rails.push({ pts: ltr ? [[X - 10, y], [X + W + 10, y]] : [[X + W + 10, y], [X - 10, y]] });
            });
          } else if (kind === 'down') {
            lines(soul.x, X, n).forEach((x, i) => {
              const ttb = i % 2 === 0;
              rails.push({ pts: ttb ? [[x, Y - 10], [x, Y + H + 10]] : [[x, Y + H + 10], [x, Y - 10]] });
            });
          } else if (kind === 'cross') {
            // Two corner to corner, crossing near you, and one across.
            const cx = clamp(soul.x, X + 24, X + W - 24);
            const cy = clamp(soul.y, Y + 24, Y + H - 24);
            for (const d of [1, -1]) {
              const a = Math.atan2(d, 1);
              const pts = [[cx - Math.cos(a) * 70, cy - Math.sin(a) * 70], [cx + Math.cos(a) * 70, cy + Math.sin(a) * 70]];
              rails.push({ pts: Math.random() < 0.5 ? pts : pts.reverse() });
            }
            const y = cy > Y + H / 2 ? rand(Y + 10, Y + 22) : rand(Y + H - 22, Y + H - 10);
            rails.push({ pts: [[X - 10, y], [X + W + 10, y]] });
          } else {
            // Points: a line in along your row from one side, forking halfway, up or down. The
            // bright branch is the way they're set. And a rail down through you as well.
            const y = clamp(soul.y + rand(-4, 4), Y + 22, Y + H - 22);
            const ltr = Math.random() < 0.5;
            const x0 = ltr ? X - 10 : X + W + 10;
            const fx = X + W / 2 + (ltr ? -8 : 8);
            const out = ltr ? X + W + 10 : X - 10;
            const up = Math.random() < 0.5;
            const straight = [[x0, y], [fx, y], [out, y]];
            const bent = [[x0, y], [fx, y], [lerp(fx, out, 0.5), y + (up ? -26 : 26)], [out, y + (up ? -40 : 40)]];
            const takeBent = Math.random() < 0.5;
            rails.push({ pts: takeBent ? bent : straight, spur: (takeBent ? straight : bent).slice(1), lever: { x: fx, y: y + (up ? 7 : -7) } });
            const x = clamp(soul.x + (ltr ? 18 : -18), X + 10, X + W - 10);
            rails.push({ pts: Math.random() < 0.5 ? [[x, Y - 10], [x, Y + H + 10]] : [[x, Y + H + 10], [x, Y - 10]] });
          }
          rails.forEach((r, i) => {
            const warn = 0.9 + i * 0.38;
            const rail = new Rail({ box, ...r, speed: SPEED, carts: 3, warn });
            bullets.push(rail);
            // And back again: the empties come up the same rail the other way (not at the points).
            if (!second && !r.spur) bullets.push(new Rail({ box, pts: [...r.pts].reverse(), speed: SPEED, carts: 2, warn: warn + rail.life + 0.35 }));
          });
        }
      },
    };
  },

  // THE SHIFT WHISTLE. The end of shift: three long notes down, one short note up. Each note is a
  // blast of steam across the box, the whistle at the side, one band to a note: the first along
  // the top, the next a step lower, the next lower still, then a short quick one back up a step.
  // Learn the tune and you know where the next one goes. Then it's blown down the box (the bands
  // are columns, and "down" goes left to right), and last across again, quicker.
  olmWhistle(box, density, { second = false, once = false }) {
    const clock = timer(density);
    const { x: X, y: Y, w: W, h: H } = box;
    const TUNES = once ? [{ at: 0.3, row: true, step: 0.95 }] : second
      ? [{ at: 0.9, row: true, step: 1.05 }, { at: 5.4, row: false, step: 1.05 }]
      : [{ at: 0.3, row: true, step: 0.85 }, { at: 3.9, row: false, step: 0.85, flip: true }, { at: 7.5, row: true, step: 0.78, flip: true }];
    const due = timetable(TUNES.map((q) => q.at));
    const spits = [];
    return {
      duration: once ? 4.6 : second ? 9.6 : 11.9,
      update(dt, bullets, soul) {
        const t = clock(dt);
        for (const sp of spits) {
          if (sp.done || t < sp.at) continue;
          sp.done = true;
          const mid = sp.a0 + 15;
          // A spit at you, from the nearest edge of the band.
          {
            const ex = sp.row ? clamp(soul.x, X + 4, X + W - 4) : soul.x < mid ? sp.a0 : sp.a0 + 30;
            const ey = sp.row ? (soul.y < mid ? sp.a0 : sp.a0 + 30) : clamp(soul.y, Y + 4, Y + H - 4);
            const sx = sp.row ? clamp(ex + rand(-20, 20), X + 4, X + W - 4) : ex;
            const sy = sp.row ? ey : clamp(ey + rand(-20, 20), Y + 4, Y + H - 4);
            const aim = Math.atan2(soul.y - sy, soul.x - sx);
            for (const off of [-0.3, 0, 0.3]) bullets.push(new Shot({ x: sx, y: sy, vx: Math.cos(aim + off) * 64, vy: Math.sin(aim + off) * 64, warn: 0.22, life: 1.4, art: 'olmSpit' }));
          }
          for (const [off, ang] of [[-12, -0.5], [-4, -0.25], [4, 0.25], [12, 0.5]]) {
            // (From the far wall, back towards the whistle, fanning out of the band.)
            const back = Math.PI;
            const a = back + ang;
            if (sp.row) bullets.push(new Shot({ x: X + W - 3, y: mid + off, vx: Math.cos(a) * 52, vy: Math.sin(a) * 52, warn: 0.18, life: 1.6, art: 'olmSpit' }));
            else bullets.push(new Shot({ x: mid + off, y: Y + H - 3, vx: Math.sin(ang) * 52, vy: -Math.cos(ang) * 52, warn: 0.18, life: 1.6, art: 'olmSpit' }));
          }
        }
        for (const k of due(t)) {
          const q = TUNES[k];
          // Three bands down (each a third of the box and a bit, overlapping), then back up one.
          // Blown from the other end, "down" runs the other way. (Two whistles at once, the tune
          // across and down together, was tried and dropped: there were moments with no way out.)
          const band = 30;
          const blow = (row, flip, late) => {
            const lo = row ? Y : X;
            const size = row ? H : W;
            [0, 25, 50, 25].map((s) => (flip ? size - band - s : s) + lo).forEach((a0, i) => {
              const short = i === 3;
              // (The first note of a tune is warned longer: you can't yet know where it starts.)
              const warn = late + (short ? 0.4 : i === 0 ? 0.85 : 0.6) + i * q.step + (short ? 0.3 * q.step : 0) + (i ? 0.25 : 0);
              bullets.push(new Blast({ box, row, a0, a1: a0 + band, warn, life: short ? 0.32 : 0.7 * q.step }));
              // As a long note ends, the steam spits: scalding drops out of the band's far end,
              // back across the rows either side of it.
              if (!second) spits.push({ at: t + warn + (short ? 0.32 : 0.7 * q.step), row, a0, flip });
            });
          };
          blow(q.row, q.flip, 0);
        }
      },
    };
  },

  // HEADCOUNT. Its hatchlings come in from the side and file along behind you, a polite little
  // queue that walks exactly where you've walked (they find their way by feel). The one at the
  // front keeps up with you, and if you stop, it bumps into you: keep moving, and never cross the
  // queue. It lays eggs where you're going (a ring shows where), and each egg hatches after a
  // while (its glass shell bursting) and joins the end of the queue; it counts them as they join. The tin dish comes along
  // at the back.
  olmHeadcount(box, density) {
    const clock = timer(density);
    const { x: X, y: Y, w: W, h: H } = box;
    const LONG = 11.2;
    let trail = null;
    let queue = null;
    const eggs = [];
    // (draft, 26 November 2026: from halfway the eggs come quicker, every 0.45 s, not 0.6, so the
    // game ends busier than it starts. Nothing else about it changed.)
    const lays = timetable([...Array.from({ length: 8 }, (_, i) => 1.0 + i * 0.6), ...Array.from({ length: 11 }, (_, i) => 5.65 + i * 0.45)]);
    let heading = { x: 0, y: 0 };
    let seen = null;
    return {
      duration: LONG,
      update(dt, bullets, soul) {
        const t = clock(dt);
        if (!trail) {
          // They come in from the side furthest from you, along a short way in to you.
          const fromLeft = soul.x > X + W / 2;
          const x0 = fromLeft ? X - 40 : X + W + 40;
          trail = [];
          for (let k = 0; k <= 20; k++) {
            const f = k / 20;
            trail.push({ x: lerp(x0, soul.x, f), y: soul.y, s: Math.abs(soul.x - x0) * f });
          }
          queue = new Queue({ trail, n: 7, warn: 0.3, life: LONG - 0.6 });
          bullets.push(queue);
        }
        const last = trail[trail.length - 1];
        const d = Math.hypot(soul.x - last.x, soul.y - last.y);
        if (d >= 1) trail.push({ x: soul.x, y: soul.y, s: last.s + d });
        const real = dt / density;
        if (seen && real > 0) {
          heading = { x: heading.x * 0.85 + ((soul.x - seen.x) / real) * 0.15, y: heading.y * 0.85 + ((soul.y - seen.y) / real) * 0.15 };
        }
        seen = { x: soul.x, y: soul.y };
        // An egg, laid where you're going.
        for (const k of lays(t)) {
          const x = clamp(soul.x + heading.x * 0.5 + rand(-4, 4), X + 7, X + W - 7);
          const y = clamp(soul.y + heading.y * 0.5 + rand(-4, 4), Y + 7, Y + H - 7);
          bullets.push(new Shot({ x, y: y + 3, harmless: true, life: 0.45, art: 'olmEggMark' }));
          const egg = new Shot({ x, y, warn: 0.45, life: 1.9, art: 'olmEgg' });
          bullets.push(egg);
          eggs.push({ egg, hatch: t + 0.45 + 1.9, x, y, k });
        }
        for (const e of eggs) {
          if (e.done || t < e.hatch) continue;
          e.done = true;
          queue.n++;
          bullets.push(new Shot({ x: e.x, y: e.y, harmless: true, life: 0.6, art: 'olmShell' }));
          // (The shell bursts as it hatches: glass out all round, slow.)
          const turn = rand(0, TAU);
          for (let i = 0; i < 6; i++) {
            const a = turn + (i / 6) * TAU;
            bullets.push(new Shot({ x: e.x, y: e.y, vx: Math.cos(a) * 42, vy: Math.sin(a) * 42, warn: 0.3, life: 1.2, art: 'olmDrip' }));
          }
          say(bullets, String(Math.min(30, queue.n)), clamp(e.x, X + 6, X + W - 6), clamp(e.y - 9, Y + 4, Y + H - 4), 0.6);
        }
      },
    };
  },

  // LUNCH PAILS. A pit prop across the top of the box, and the miners' lunch pails hung from it on
  // chains, each swinging on its own rhythm (their swings show dotted first). Time your way past
  // each one; the chains hurt too. Twice they're taken down and hung again, different lengths,
  // different rhythms, and the longest reach right down to the floor.
  // (`mixed`: it's one of two games at once, BACK AFTER LUNCH: four pails a set, never five, and
  // the lunch flies out half as often.)
  olmPails(box, density, { second = false, mixed = false }) {
    const clock = timer(density);
    const { x: X, y: Y, w: W, h: H } = box;
    const SETS = second ? [{ at: 0.8, n: 2 }, { at: 5.2, n: 3 }]
      : mixed ? [{ at: 0.2, n: 3 }, { at: 3.9, n: 4 }, { at: 7.6, n: 4 }]
        : [{ at: 0.2, n: 4 }, { at: 3.9, n: 5 }, { at: 7.6, n: 5 }];
    const due = timetable(SETS.map((s) => s.at));
    const LONG = second ? 9.6 : 11.4;
    let beam = null;
    return {
      duration: LONG,
      update(dt, bullets, soul) {
        const t = clock(dt);
        if (!beam) {
          beam = new Beam({ box, life: LONG - 0.3 });
          bullets.push(beam);
        }
        // At the far end of a swing a pail's lid jumps, and a bit of lunch flies out at you.
        for (const b of bullets) {
          if (!(b instanceof Pail) || !b.active) continue;
          const turn = Math.floor(((b.age - b.warn) * 2) / b.period + b.phase / Math.PI);
          if (b.turn === undefined) { b.turn = turn; continue; }
          if (turn === b.turn) continue;
          b.turn = turn;
          // (draft, 27 November 2026: on its own, a pail flings from both ends of the swing.)
          if (turn % 2 !== (b.flings ?? (b.flings = Math.random() < 0.5 ? 0 : 1)) && !second && !b.eager) continue;
          if (second && turn % 3) continue;
          if (mixed && turn % 4 > 1) continue;
          const p = b.pos(b.age);
          const aim = Math.atan2(soul.y - p.y, soul.x - p.x);
          // (An eager pail throws two, a little apart: both halves of the pasty.)
          for (const off of b.eager ? [-0.2, 0.2] : [0]) bullets.push(new Shot({ x: p.x, y: p.y, vx: Math.cos(aim + off) * 62, vy: Math.sin(aim + off) * 62, warn: 0.22, life: 1.6, art: 'olmPasty' }));
        }
        for (const k of due(t)) {
          const S = SETS[k];
          const until = k + 1 < SETS.length ? SETS[k + 1].at : LONG - 0.3;
          // Hooks spread along the beam; one pail hung right over you, its swing taking in your
          // spot; the lengths a mix of long and short.
          const n = S.n;
          const lens = [rand(58, 70), rand(30, 42), rand(46, 58), rand(64, 72), rand(36, 50)].slice(0, n).sort(() => Math.random() - 0.5);
          for (let i = 0; i < n; i++) {
            const px = X + ((i + 0.5) * W) / n + rand(-3, 3);
            let len = lens[i];
            // (The hook nearest you swings down to your height.)
            if (Math.abs(px - soul.x) < W / n / 2 + 1) len = clamp(soul.y - Y + rand(-4, 4), 26, 72);
            // (draft, 27 November 2026: on its own, every set swings a little quicker.)
            const last = !second && !mixed;
            const period = second ? rand(1.6, 2.6) : last ? rand(1.1, 1.75) : rand(1.2, 2.0);
            const amp = rand(0.55, 0.85);
            const warn = 0.75;
            const pail = new Pail({ px, py: Y + 2, len, amp, period, phase: rand(0, TAU), warn, life: until - S.at - warn - 0.15 });
            pail.eager = last;
            bullets.push(pail);
          }
        }
      },
    };
  },
};

// BACK AFTER LUNCH (chaos): two of the games at once, the second a moment late, and played a
// little lighter (`second`) where the pair would crowd the box. Only pairs that don't fight each
// other: never BLIND (it wants you still) with one that wants you moving, never HEADCOUNT (it
// wants you always moving) with one that wants you somewhere in particular (tried with the
// whistle: 3.25 hits a turn).
// (22 November 2026, draft: it was the heaviest thing it does, 2.13 hits a turn for the dodging
// bot, most of them from the pails and the tea. Now, when they're one of two games (`mixed`), the
// pails hang four a set (three since 23 November), never five, and fling their lunch half as often, and the kettle spits
// only at every other mug.)
const MIXES = [
  ['olmPails', 'olmSeam', true],
  ['olmRails', 'olmTea', false],
  ['olmSeam', 'olmWhistle', true],
  // (27 November 2026, draft: was pails with lamps out; the whistle bites harder and reads better.)
  ['olmPails', 'olmWhistle', true],
  ['olmRails', 'olmSeam', true],
  // (27 November 2026, draft) The whistle whole, with a few pails hung through it.
  ['olmWhistle', 'olmPails', true],
];
PUDDING_ATTACKS.olmMix = (box, density, tools) => {
  const [a, b, light] = MIXES[Math.floor(Math.random() * MIXES.length)];
  const first = PUDDING_ATTACKS[a](box, density, { ...tools, mixed: true });
  // (23 November 2026, draft: always the lighter version, and later: it was 1.63 hits a turn for
  // the dodging bot, the hardest thing in the fight. `light` is kept for the notes.)
  // (27 November 2026, draft: the finish has to top the middle, so the second game comes in at
  // 1.25 s, not 2.4 (1.1 was tried: 1.58 hits a turn for the dodging bot, too near the 2.13 that
  // was lightened; 1.7 read 0.94 and left the finish level with the middle), and the one pair marked not `light` plays its second game whole again.)
  const second = PUDDING_ATTACKS[b](box, density, { ...tools, second: light, mixed: true });
  let t = 0;
  const delay = 1.25;
  return {
    duration: Math.min(12.5, Math.max(first.duration, second.duration + delay)),
    update(dt, bullets, soul) {
      t += dt / density;
      first.update(dt, bullets, soul);
      if (t >= delay) second.update(dt, bullets, soul);
    },
  };
};

// ---------------------------------------------------------------------------
// THE LAST SHIFT, the finale (draft, 22 November 2026): its whole last day, four acts, with a
// breath between each (nothing in the box, and the next act's rule in the panel). The gauntlet
// itself is at the very bottom of the file.

// AFTER LUNCH. The lamps are out. Its seven eyes open down its side, one by one from the top,
// and each one's light is a lantern beam that sweeps the box once, top to bottom. Its ribs, in
// the glass, throw stripes of shadow across the light (they show faint as each eye opens): be in
// a shadow stripe when the beam comes round. Each eye is lower than the last, so its stripes
// fall somewhere else, and you move to the next one's. Then, as the last beam goes, its mouth
// opens much too wide, round the whole box, and bites (Bite): be in the gap of the missing tooth.
const AFTER_EVERY = 0.72;
const AFTER_WARN = 0.9;
const AFTER_SWEEP = 0.95;
// (Then the bite: shown at BITE_AT, shut a second later.)
// (Shown as the last beam is nearly round, so it never has you running for the gap while the
// light's still coming at you.)
const BITE_AT = 0.5 + 6 * AFTER_EVERY + AFTER_WARN + AFTER_SWEEP - 0.2;
const AFTER_LONG = BITE_AT + 1.2 + 0.7 + 0.3 + 0.4;
function afterLunch(box, density) {
  const clock = timer(density);
  const { x: X, y: Y, w: W, h: H } = box;
  const due = timetable(Array.from({ length: 7 }, (_, k) => 0.5 + k * AFTER_EVERY));
  // Drips of its glass off the roof, in the dark, near you.
  const drips = timetable(Array.from({ length: 15 }, (_, i) => 0.9 + i * 0.4));
  let gloom = null;
  let bit = null;
  return {
    duration: AFTER_LONG,
    update(dt, bullets, soul) {
      const t = clock(dt);
      if (!gloom) {
        gloom = new Gloom({ box, life: AFTER_LONG - 0.2 });
        bullets.push(gloom);
      }
      for (const k of due(t)) {
        const ex = X + W + 6;
        const ey = Y + 6 + (k * (H - 12)) / 6;
        // (Its stripes put you in the light where you are now, so each eye moves you on.)
        let s0 = rand(0, EYE_SPACING);
        const at = Math.atan2(soul.y - ey, ex - soul.x);
        for (let tries = 0; tries < 12; tries++) {
          s0 = rand(0, EYE_SPACING);
          const u = (((at - s0) % EYE_SPACING) + EYE_SPACING) % EYE_SPACING;
          if (u > EYE_DARK + 0.06 && u < EYE_SPACING - 0.06) break;
        }
        bullets.push(new EyeLight({ box, ex, ey, s0, warn: AFTER_WARN, sweep: AFTER_SWEEP, keep: AFTER_LONG - t - 0.05 }));
      }
      if (!bit && t >= BITE_AT) {
        // The gap: a good way from where you are.
        let gx;
        for (let tries = 0; tries < 30; tries++) {
          gx = rand(X + 16, X + W - 16);
          if (Math.abs(gx - soul.x) > 26 && Math.abs(gx - soul.x) < 70) break;
        }
        bit = new Bite({ box, gx, warn: 1.2, close: 0.7 });
        box.hint = olmLine('bite', 'Its mouth! Get into the gap where a tooth is missing!');
        bullets.push(bit);
      }
      for (const k of drips(t)) {
        if (t > BITE_AT - 0.4) continue;
        const x = clamp(soul.x + rand(-10, 10) * (k % 2 ? 1 : 0.2), X + 4, X + W - 4);
        bullets.push(new Shot({ x, y: Math.max(Y + 2, soul.y - 70), vy: 44, gravity: 30, warn: 0.35, life: 2.6, art: 'olmDrip' }));
      }
    },
  };
}

// ---------------------------------------------------------------------------
// The finale's own pieces (olmLastShift, at the bottom of the file; draft, 22 November 2026, made
// a true last stand the same day).

// AFTER LUNCH, its end: its mouth, opening much too wide. The box is inside it: the top jaw
// comes down and the bottom jaw up, a row of teeth on each, and they bite shut. One tooth is
// missing, top and bottom (the gap the miners joked about, its own tin-dish grin): the only place
// it doesn't bite. Shown first (`warn`): its lips at the box's edges, and the gap, a dark slot
// outlined gold all the way down, kept open and lit the whole time the jaws are in.
// (23 November 2026, draft: the jaws were drawn pale right across, the gap too, so shut they read
// as the stage going white, and a bite looked like being hit by nothing. Now they're dark red
// flesh with a lit edge, the gap is cut out of them, and they come in slower.)
const BITE_GAP = 18;
class Bite extends Thing {
  constructor({ box, gx, warn, close = 0.6, hold = 0.3 }) {
    super({ warn, life: close + hold + 0.35 });
    Object.assign(this, { box, X: box.x, Y: box.y, W: box.w, H: box.h, gx, close, hold });
  }

  // How far in each jaw has come (0 at the edge, H/2 shut).
  bitten(c = this.age) {
    const lip = 7;
    if (c < this.warn) return lip * clamp(c / 0.4, 0, 1);
    const k = c - this.warn;
    if (k < this.close) return lerp(lip, this.H / 2 + 2, (k / this.close) ** 2);
    if (k < this.close + this.hold) return this.H / 2 + 2;
    return lerp(this.H / 2 + 2, 0, clamp((k - this.close - this.hold) / 0.35, 0, 1));
  }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    const d = this.bitten();
    const band = Math.min(py - (this.Y + d), this.Y + this.H - d - py);
    const col = BITE_GAP / 2 - Math.abs(px - this.gx);
    if (col > 0) return band > 0 ? Math.max(band, col) : col;
    return band;
  }

  draw(ctx) {
    const c = this.age;
    const { X, Y, W, H, gx } = this;
    const d = this.bitten(c);
    const fade = this.fade();
    const b = this.box;
    const g0 = gx - BITE_GAP / 2;
    const g1 = gx + BITE_GAP / 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    // Everything but the gap: the jaws are drawn only there.
    ctx.save();
    ctx.beginPath();
    ctx.rect(X, Y, g0 - X, H);
    ctx.rect(g1, Y, X + W - g1, H);
    ctx.clip();
    for (const top of [true, false]) {
      const edge = top ? Y + d : Y + H - d;
      const s = top ? 1 : -1;
      ctx.globalAlpha = fade;
      // The jaw: dark red flesh, deeper towards the back, a lit pale lip along its edge.
      ctx.fillStyle = '#3a0812';
      ctx.fillRect(X, top ? Y : edge, W, Math.max(0, d));
      ctx.fillStyle = '#5c0e1c';
      ctx.fillRect(X, top ? Math.max(Y, edge - 12) : edge, W, Math.min(12, Math.max(0, d)));
      ctx.fillStyle = '#b4283c';
      ctx.fillRect(X, edge - (top ? 3 : 0), W, 3);
      ctx.fillStyle = '#f0e8ea';
      ctx.fillRect(X, edge - (top ? 1 : -2), W, 1);
      // Its teeth, along the edge (not in the gap).
      ctx.fillStyle = '#ecece2';
      for (let x = X + 1; x < X + W; x += 7) {
        ctx.beginPath();
        ctx.moveTo(x, edge);
        ctx.lineTo(x + 6, edge);
        ctx.lineTo(x + 3, edge + s * 6);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
    // The gap: open, dark, outlined gold all the way down (blinking while it's only shown).
    ctx.globalAlpha = (c < this.warn ? 0.35 + 0.5 * blink(c) : 1) * fade;
    ctx.fillStyle = 'rgba(5, 4, 10, 0.55)';
    ctx.fillRect(g0, Y, BITE_GAP, H);
    ctx.strokeStyle = '#ffe9a0';
    ctx.lineWidth = 1;
    if (c < this.warn) ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(g0 + 0.5, Y);
    ctx.lineTo(g0 + 0.5, Y + H);
    ctx.moveTo(g1 - 0.5, Y);
    ctx.lineTo(g1 - 0.5, Y + H);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
}

// THE STAR COMES UP: the star out of its belly, rising up the box from the floor, burning (only
// to look at: its rings and its cracks are the danger).
class StarCore extends Thing {
  constructor({ x, from, to, rise, life }) {
    super({ warn: 0, life });
    Object.assign(this, { x, from, to, rise });
    // (Where it drifts to after each note: { at, x, y }, over STAR_DRIFT seconds.)
    this.legs = [];
    this.star = look('olmStarBig');
  }

  pos(c = this.age) {
    let p = { x: this.x, y: lerp(this.from, this.to, ease(c / this.rise)) };
    for (const leg of this.legs) {
      if (c < leg.at) break;
      const k = ease((c - leg.at) / STAR_DRIFT);
      p = { x: lerp(p.x, leg.x, k), y: lerp(p.y, leg.y, k) };
    }
    return p;
  }

  draw(ctx) {
    const c = this.age;
    const p = this.pos(c);
    const fade = this.fade();
    ctx.save();
    const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 46);
    glow.addColorStop(0, 'rgba(255, 248, 216, 0.75)');
    glow.addColorStop(0.4, 'rgba(255, 216, 96, 0.25)');
    glow.addColorStop(1, 'rgba(255, 216, 96, 0)');
    ctx.globalAlpha = fade;
    ctx.fillStyle = glow;
    ctx.fillRect(p.x - 46, p.y - 46, 92, 92);
    const f = this.star.frames[Math.floor(c / 0.12) % this.star.frames.length];
    const sz = 22 + Math.sin(c * 9) * 3;
    ctx.drawImage(f, Math.round(p.x - sz / 2), Math.round(p.y - sz / 2), sz, sz);
    ctx.restore();
  }
}

// THE LAST OF IT: it pours itself out. Everything it kept for them (the hats, the boots, the mugs,
// the pails), in a wall of its own glass, out of its mouth and right across the box from its side.
// It can't see where you are; there's one hole in it, where it remembers the door of the cage
// was. `gy` is the hole, shown dotted first (`warn`); the wall `THICK` deep, at `speed`.
const POUR_HOLE = 20;
const POUR_THICK = 30;
class Pour extends Thing {
  constructor({ box, gy, warn, speed }) {
    const run = box.w + 10 + POUR_THICK;
    super({ warn, life: run / speed });
    Object.assign(this, { box, X: box.x, Y: box.y, W: box.w, H: box.h, gy, speed });
    this.things = ['olmHat', 'olmBoot', 'olmFlyMug', 'olmPail', 'olmBead', 'olmDrip'].map(look);
  }

  front(c = this.age) {
    return this.X + this.W + 6 - (c - this.warn) * this.speed;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const f = this.front();
    const dx = px < f ? f - px : px > f + POUR_THICK ? px - f - POUR_THICK : 0;
    const hole = POUR_HOLE / 2 - Math.abs(py - this.gy);
    if (hole > 0) return dx > 0 ? Math.hypot(dx, hole) : hole;
    return dx;
  }

  draw(ctx) {
    const c = this.age;
    const { X, Y, W, H, gy } = this;
    const b = this.box;
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    if (c < this.warn) {
      // The hole, dotted right across; and the glass gathering at its side, brighter and brighter.
      ctx.globalAlpha = blink(c);
      ctx.strokeStyle = '#ffe9a0';
      ctx.setLineDash([2, 3]);
      ctx.lineWidth = 1;
      ctx.strokeRect(X + 0.5, gy - POUR_HOLE / 2 + 0.5, W - 1, POUR_HOLE - 1);
      ctx.setLineDash([]);
      const k = c / this.warn;
      ctx.globalAlpha = 0.25 + 0.5 * k;
      ctx.fillStyle = '#b0f0ff';
      ctx.fillRect(X + W - 3 - k * 5, Y, 3 + k * 5, H);
      ctx.restore();
      return;
    }
    const f = this.front(c);
    const fade = this.fade();
    for (const [y0, y1] of [[Y, gy - POUR_HOLE / 2], [gy + POUR_HOLE / 2, Y + H]]) {
      if (y1 <= y0) continue;
      // Its glass, and its trail behind (where it's already been, fading).
      const g = ctx.createLinearGradient(f, 0, f + POUR_THICK + 30, 0);
      g.addColorStop(0, 'rgba(244, 255, 255, 0.95)');
      g.addColorStop(0.35, 'rgba(176, 240, 255, 0.7)');
      g.addColorStop(1, 'rgba(124, 200, 212, 0)');
      ctx.globalAlpha = fade;
      ctx.fillStyle = g;
      ctx.fillRect(f, y0, POUR_THICK + 30, y1 - y0);
      // The things in it, tumbling.
      for (let i = 0; i * 9 < y1 - y0; i++) {
        for (let j = 0; j < 3; j++) {
          const a = this.things[(i * 3 + j * 5 + Math.floor(gy)) % this.things.length];
          const fr = a.frames[0];
          const x = f + 4 + j * 9 + ((i * 5) % 4);
          const y = y0 + 4 + i * 9;
          ctx.save();
          ctx.translate(Math.round(x), Math.round(y));
          ctx.rotate(c * (3 + j) + i);
          ctx.drawImage(fr, -Math.round(fr.width / 2), -Math.round(fr.height / 2));
          ctx.restore();
        }
      }
    }
    ctx.restore();
  }
}

// THE LAST SHIFT itself (the finale's first act): it plays the whole day once more,
// one game after another (tea's up, the whistle, the seam), and then the star comes up out of it:
// four stars across the box in the Falling Star's four notes (high, the fifth, the flat fifth,
// home), each breaking in a ring of star-glass with a gap in it.
// (Unchanged from when it was the whole finale, 21 November 2026.)
// (`gap` between its games, and `stars`: in the finale the games come quicker, and the stars are
// saved for its end, where they come up out of the shaft: starRises.)
const LAST_SHIFT_LONG = 14;
const LAST_SHIFT_QUICK = 4.0;
// (`gentle`, in the finale: the kettle spits at every other mug.)
function lastShift(box, density, tools, { gap = 4.0, stars: withStars = true, gentle = false } = {}) {
  const clock = timer(density);
  const parts = [
    { at: 0, run: PUDDING_ATTACKS.olmTea(box, density, { ...tools, once: true, mixed: gentle }) },
    { at: gap, run: PUDDING_ATTACKS.olmWhistle(box, density, { ...tools, once: true }) },
    { at: gap * 2, run: PUDDING_ATTACKS.olmSeam(box, density, { ...tools, once: true }) },
  ];
  const { x: X, y: Y, w: W, h: H } = box;
  const NOTES = [0.18, 0.62, 0.68, 0.18].map((n) => Y + H * n);
  const stars = timetable(withStars ? [10.6, 11.3, 12.0, 12.7] : []);
  const pops = [];
  return {
    duration: withStars ? 14 : gap * 2 + parts[2].run.duration,
    update(dt, bullets, soul) {
      const t = clock(dt);
      for (const p of parts) if (t >= p.at && t < p.at + p.run.duration) p.run.update(dt, bullets, soul);
      for (const k of stars(t)) {
        // Out of its belly (the right edge), across to where it breaks.
        const y = NOTES[k];
        const x = X + W * [0.3, 0.55, 0.45, 0.7][k];
        const fly = 0.7;
        bullets.push(new Shot({ x: X + W - 3, y, vx: (x - (X + W - 3)) / fly, harmless: true, life: fly, art: 'olmStar' }));
        pops.push({ at: t + fly, x, y, k });
      }
      for (const p of pops) {
        if (p.done || t < p.at) continue;
        p.done = true;
        // A ring of star-glass, with a gap facing you.
        const n = 12;
        const face = Math.atan2(soul.y - p.y, soul.x - p.x);
        for (let i = 0; i < n; i++) {
          const a = face + Math.PI / n + (i / n) * TAU;
          if (i === n - 1 || i === 0) continue;
          bullets.push(new Shot({ x: p.x, y: p.y, vx: Math.cos(a) * 38, vy: Math.sin(a) * 38, warn: 0.25, life: 1.8, art: 'olmStar' }));
        }
      }
    },
  };
}

// THE LAST CART (the finale's second part, on the whole stage): the last cart down. Your SHADOW
// rides the miners' lunch cart down the rails into the shaft, and while it does it moves by the
// cart's rules (CartRide, soul.mover):
//   the cart rolls on by itself (the track runs past it); LEFT and RIGHT only lean it a little
//   UP hops it (over a low timber across the rail); hold DOWN and it ducks (under a timber
//   hanging over the rail, a lantern on it)
//   at the POINTS (a fork in the rails, its lamp blinking as it comes), UP or DOWN switches you
//   to the rail above or below instead: the only way off a rail
// Down the rails come the lunch tubs the other way, lit gold along their rail before they come;
// the pails and picks come down from the roof; and the lanterns flicker out and on.
// (Everything on the track works out where it is from its own clock, so the dodging bot's
// copies, and its copy of the cart's rules, simState and advance, know where they'll be.)
const CART_SPEED = 120;
const CART_LEAN = 28;
const CART_HOP = 0.5;
const CART_HOP_HIGH = 13;
const CART_DUCK = 7;
const CART_SWITCH = 210;
// How near a point has to be (along the track) to take it.
const POINT_REACH = 40;
const CART_LONG = 14;

class CartRide {
  constructor({ rows, cartX, points }) {
    Object.assign(this, { rows, cartX, points });
    this.t = 0;
  }

  // Whether a point joins rail `a` to rail `b` within reach of x, at time t.
  pointAt(a, b, x, t) {
    return this.points.some((p) => ((p.a === a && p.b === b) || (p.a === b && p.b === a)) && Math.abs(this.cartX + (p.at - t) * CART_SPEED - x) < POINT_REACH);
  }

  stateFor(soul) {
    const prev = soul.cartState;
    return prev ? { ...prev, x: soul.x } : { x: soul.x, base: soul.y, lane: 1, last: 0, hop: 0, duck: false, t: this.t };
  }

  advance(st, dir, focus, dt, box) {
    const dy = Math.sign(dir[1]);
    const pressed = dy !== 0 && dy !== st.last;
    st.last = dy;
    st.t += dt;
    let switched = false;
    if (pressed) {
      const to = st.lane + dy;
      if (to >= 0 && to < this.rows.length && this.pointAt(st.lane, to, st.x, st.t)) {
        st.lane = to;
        switched = true;
        st.hop = 0;
      } else if (dy < 0 && st.hop <= 0) st.hop = CART_HOP;
    }
    st.hop = Math.max(0, st.hop - dt);
    st.duck = dy > 0 && !switched && st.hop <= 0 && Math.abs(st.base - this.rows[st.lane]) < 1;
    const step = CART_SWITCH * dt;
    st.base += clamp(this.rows[st.lane] - st.base, -step, step);
    st.x = clamp(st.x + Math.sign(dir[0]) * 60 * dt, this.cartX - CART_LEAN, this.cartX + CART_LEAN);
    const off = st.hop > 0 ? -CART_HOP_HIGH * Math.sin(Math.PI * (1 - st.hop / CART_HOP)) : st.duck ? CART_DUCK : 0;
    st.y = st.base + off;
    return st;
  }

  update(soul, dt, input, box) {
    const ax = (input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0);
    const ay = (input.isDown('down') ? 1 : 0) - (input.isDown('up') ? 1 : 0);
    soul.focused = false;
    const st = this.stateFor(soul);
    st.t = this.t - dt;
    this.advance(st, [ax, ay], false, dt, box);
    soul.x = st.x;
    soul.y = st.y;
    soul.cartState = st;
  }

  simState(soul) {
    const st = this.stateFor(soul);
    st.t = this.t;
    return st;
  }
}

const rectGap = (px, py, x0, y0, x1, y1) => {
  const dx = Math.max(x0 - px, px - x1, 0);
  const dy = Math.max(y0 - py, py - y1, 0);
  if (dx > 0 || dy > 0) return Math.hypot(dx, dy);
  return -Math.min(px - x0, x1 - px, py - y0, y1 - py);
};

// The track: three rails running past (sleepers sliding by), the cave going by behind, the points
// (a curve of rail from one to the other, a lever and a blinking lamp), and on the rails the
// timbers, low and hanging. One Thing for all of it; it hurts only where a timber is.
// `feats`: { kind: 'low' | 'high' | 'points', lane (or a, b for points), at }, `at` the act's
// second it reaches the cart. Its clock is the act's (it's made as the act starts).
class CartTrack extends Thing {
  constructor({ box, rows, cartX, feats, life }) {
    super({ warn: 0, life });
    Object.assign(this, { box, rows, cartX, feats });
  }

  xOf(f, c = this.age) {
    return this.cartX + (f.at - c) * CART_SPEED;
  }

  edgeDistance(px, py) {
    let d = Infinity;
    for (const f of this.feats) {
      if (f.kind === 'points') continue;
      const x = this.xOf(f);
      if (x < this.box.x - 10 || x > this.box.x + this.box.w + 10) continue;
      const R = this.rows[f.lane];
      // (A low timber is as high as the cart: down in it, ducking, you still hit it.)
      d = Math.min(d, f.kind === 'low' ? rectGap(px, py, x - 3, R - 4, x + 3, R + 10) : rectGap(px, py, x - 4, R - 17, x + 4, R + 2));
    }
    return d;
  }

  draw(ctx) {
    const c = this.age;
    const b = this.box;
    const fade = Math.min(1, c / 0.4) * this.fade();
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    ctx.globalAlpha = fade;
    // The cave wall going by, and down (it's a slope into the shaft).
    ctx.fillStyle = '#4a3a52';
    for (let i = 0; i < 18; i++) {
      const x = b.x + ((((i * 53 - c * CART_SPEED * 0.4) % (b.w + 40)) + b.w + 40) % (b.w + 40)) - 20;
      ctx.fillRect(Math.round(x), b.y + 6 + ((i * 37) % 22), 14, 1);
    }
    for (const R of this.rows) {
      ctx.strokeStyle = '#7a5230';
      ctx.lineWidth = 1;
      const off = (c * CART_SPEED) % 6;
      for (let x = b.x - off; x < b.x + b.w; x += 6) {
        ctx.beginPath();
        ctx.moveTo(Math.round(x) + 0.5, R - 4.5);
        ctx.lineTo(Math.round(x) + 0.5, R + 4.5);
        ctx.stroke();
      }
      ctx.strokeStyle = '#a898b4';
      for (const s of [-3, 3]) {
        ctx.beginPath();
        ctx.moveTo(b.x, R + s + 0.5);
        ctx.lineTo(b.x + b.w, R + s + 0.5);
        ctx.stroke();
      }
    }
    for (const f of this.feats) {
      const x = this.xOf(f, c);
      if (x < b.x - 30 || x > b.x + b.w + 30) continue;
      if (f.kind === 'points') {
        const ya = this.rows[f.a];
        const yb = this.rows[f.b];
        const near = Math.abs(x - this.cartX) < POINT_REACH + 20;
        // The curve of rail between them, bright as it comes into reach.
        ctx.globalAlpha = fade * (near ? 1 : 0.7);
        ctx.strokeStyle = near ? '#ffe9a0' : '#a898b4';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - 16, ya);
        ctx.bezierCurveTo(x - 4, ya, x + 4, yb, x + 16, yb);
        ctx.stroke();
        // The lever, and its lamp blinking.
        ctx.fillStyle = '#3e2a16';
        ctx.fillRect(Math.round(x) - 1, Math.round((ya + yb) / 2) - 1, 3, 6);
        ctx.fillStyle = Math.floor(c * 8) % 2 ? '#ffe9a0' : '#d9a03a';
        ctx.fillRect(Math.round(x), Math.round((ya + yb) / 2) - 4, 2, 2);
        continue;
      }
      const R = this.rows[f.lane];
      ctx.globalAlpha = fade;
      if (f.kind === 'low') {
        // A timber lying across the rail (hop it).
        ctx.fillStyle = '#7a5230';
        ctx.fillRect(Math.round(x) - 3, R - 4, 6, 8);
        ctx.fillStyle = '#d8a840';
        ctx.fillRect(Math.round(x) - 3, R - 4, 6, 1);
        ctx.fillStyle = '#3e2a16';
        ctx.fillRect(Math.round(x) - 1, R - 2, 1, 5);
      } else {
        // A timber hung over the rail from the roof on a chain, a lantern on it (duck it).
        ctx.fillStyle = '#a898b4';
        for (let y = b.y; y < R - 17; y += 3) ctx.fillRect(Math.round(x), y, 1, 2);
        ctx.fillStyle = '#7a5230';
        ctx.fillRect(Math.round(x) - 4, R - 17, 8, 19);
        ctx.fillStyle = '#3e2a16';
        ctx.fillRect(Math.round(x) - 4, R - 17, 1, 19);
        ctx.fillStyle = Math.floor(c * 6 + x) % 3 ? '#ffe9a0' : '#d9a03a';
        ctx.fillRect(Math.round(x) - 1, R - 12, 3, 3);
      }
    }
    ctx.restore();
  }
}

// The lunch tubs coming the other way up a rail (`at`: when the lead one meets the cart), three
// of them, heaped; for a while before, their rail glows gold ahead of you, blinking.
const TUBS_SPEED = 70;
class Oncoming extends Thing {
  constructor({ box, R, cartX, at, cargo }) {
    super({ warn: 0, life: at + 3 });
    Object.assign(this, { box, R, cartX, at });
    this.art = look(`olmTub_${cargo}`);
  }

  tubs(c = this.age) {
    const lead = this.cartX + (this.at - c) * (CART_SPEED + TUBS_SPEED);
    return [0, 1, 2].map((k) => lead + k * 14).filter((x) => x > this.box.x - 12 && x < this.box.x + this.box.w + 12);
  }

  // (Heaped high: too tall to hop, and you can't duck under one. Take the points.)
  edgeDistance(px, py) {
    let d = Infinity;
    for (const x of this.tubs()) d = Math.min(d, rectGap(px, py, x - 7, this.R - 15, x + 7, this.R + 10));
    return d;
  }

  draw(ctx) {
    const c = this.age;
    const b = this.box;
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    const come = this.at - (b.x + b.w - this.cartX) / (CART_SPEED + TUBS_SPEED);
    if (c > come - 1.0 && c < this.at + 0.4) {
      ctx.globalAlpha = 0.12 + 0.3 * (blink(c) > 0.5 ? 1 : 0);
      ctx.fillStyle = '#ffe9a0';
      ctx.fillRect(this.cartX - 10, this.R - 5, b.x + b.w - this.cartX + 10, 11);
    }
    const f = this.art.frames[Math.floor(c / 0.12) % 2];
    ctx.globalAlpha = this.fade();
    for (const x of this.tubs(c)) {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(this.R));
      ctx.scale(-1, 1);
      ctx.drawImage(f, -Math.round(f.width / 2), -Math.round(f.height / 2) - 2);
      ctx.restore();
    }
    ctx.restore();
  }
}

// Your cart, under your SHADOW (only to look at): the last one, heaped with the miners' hats,
// its lamp out front, sparks off the wheels.
class CartSeat extends Thing {
  constructor({ soul, life }) {
    super({ warn: 0, life });
    this.soul = soul;
    this.art = look('olmTub_hats');
  }

  draw(ctx) {
    const { x, y } = this.soul;
    const st = this.soul.cartState;
    const f = this.art.frames[Math.floor(this.age / 0.1) % 2];
    ctx.save();
    ctx.globalAlpha = Math.min(1, this.age / 0.25) * this.fade();
    // (It hops with you; when you duck, you're down inside it.)
    const cy = st?.duck ? y - CART_DUCK + 3 : y + 3;
    ctx.drawImage(f, Math.round(x - f.width / 2), Math.round(cy - f.height / 2));
    const g = ctx.createLinearGradient(x + 8, 0, x + 50, 0);
    g.addColorStop(0, 'rgba(255, 233, 160, 0.45)');
    g.addColorStop(1, 'rgba(255, 233, 160, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x + 8, cy - 1);
    ctx.lineTo(x + 50, cy - 10);
    ctx.lineTo(x + 50, cy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a0';
    if (Math.floor(this.age * 20) % 2) ctx.fillRect(Math.round(x - 4), Math.round(cy + 6), 1, 1);
    else ctx.fillRect(Math.round(x + 4), Math.round(cy + 7), 1, 1);
    ctx.restore();
  }
}

// The lanterns flickering out and on (only to look at: the cave goes dim behind the track, and
// your cart's lamp shows the way ahead; the timbers, tubs and falling things are drawn over it).
class Flicker extends Thing {
  constructor({ box, soul, outs, life }) {
    super({ warn: 0, life });
    Object.assign(this, { box, soul, outs });
  }

  draw(ctx) {
    const c = this.age;
    const out = this.outs.some(([a, z]) => c >= a && c < z) ? 0.62 : this.outs.some(([a]) => c >= a - 0.25 && c < a) && Math.floor(c * 24) % 2 ? 0.35 : 0;
    if (!out) return;
    const b = this.box;
    const { x, y } = this.soul;
    ctx.save();
    const g = ctx.createRadialGradient(x + 20, y, 10, x + 20, y, 60);
    g.addColorStop(0, 'rgba(6, 6, 12, 0)');
    g.addColorStop(1, `rgba(6, 6, 12, ${out})`);
    ctx.fillStyle = g;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.restore();
  }
}

function lastCart(box, density) {
  const clock = timer(density);
  const { x: X, y: Y, w: W, h: H } = box;
  const rows = [Y + H * 0.32, Y + H * 0.57, Y + H * 0.82];
  const cartX = X + 80;
  // The track, taught a thing at a time (a timber to hop, one to duck, the points with tubs
  // coming), then all of it, quicker, into the shaft. (No timber within a lean and a reach of a
  // point: there UP and DOWN change rail, so hopping and ducking must never be needed there.)
  const L = (lane, at) => ({ kind: 'low', lane, at });
  const Hh = (lane, at) => ({ kind: 'high', lane, at });
  const P = (a, b, at) => ({ kind: 'points', a, b, at });
  const all = (kind, at) => [0, 1, 2].map((lane) => ({ kind, lane, at }));
  const feats = [
    L(1, 2.4),
    Hh(1, 3.6),
    P(1, 2, 4.6),
    ...all('high', 5.6),
    ...all('low', 6.6),
    P(1, 2, 7.4), P(0, 1, 7.85),
    ...all('high', 8.6),
    P(1, 2, 9.4), P(0, 1, 9.85),
    ...all('low', 10.6),
    P(0, 1, 11.35), P(1, 2, 11.85),
    ...all('high', 12.6),
    ...all('low', 13.4),
  ];
  const points = feats.filter((f) => f.kind === 'points');
  // The tubs coming the other way: each up a rail a point lets you leave in time (and never
  // one that a point has only just sent you onto, with no way off before it comes).
  const tubs = [
    { lane: 1, at: 5.7 }, { lane: 2, at: 8.0 }, { lane: 1, at: 10.3 }, { lane: 0, at: 12.0 },
  ];
  const ride = new CartRide({ rows, cartX, points });
  const falls = timetable(Array.from({ length: 8 }, (_, i) => 5.2 + i * 0.75));
  const CARGO = ['mugs', 'boots', 'hats'];
  let started = false;
  return {
    duration: CART_LONG,
    update(dt, bullets, soul) {
      const t = clock(dt);
      ride.t = t;
      if (!started) {
        started = true;
        // Into the cart, on the middle rail.
        soul.mover = ride;
        soul.cartState = { x: cartX, base: soul.y, lane: 1, last: 0, hop: 0, duck: false, t };
        soul.modeFlash = 0.4;
        bullets.unshift(new CartTrack({ box, rows, cartX, feats, life: CART_LONG + 0.2 }));
        tubs.forEach((tub, i) => bullets.push(new Oncoming({ box, R: rows[tub.lane], cartX, at: tub.at, cargo: CARGO[i % 3] })));
        bullets.push(new CartSeat({ soul, life: CART_LONG - 0.1 }));
        // (Under everything on the track: it dims the cave, never what can hurt you.)
        bullets.unshift(new Flicker({ box, soul, outs: [[5.0, 5.4], [7.9, 8.4], [10.4, 10.9], [12.2, 12.8]], life: CART_LONG }));
      }
      if (t >= CART_LONG - 0.1 && soul.mover === ride) soul.mover = null;
      // Down from the roof: the pails and the picks, and the lunch.
      for (const k of falls(t)) {
        const x = clamp(soul.x + rand(-5, 5), X + 8, X + W - 8);
        const art = ['olmPail', 'olmPick', 'olmPasty'][k % 3];
        bullets.push(new Shot({ x, y: Y + 6, vy: 30, gravity: 130, warn: 0.5, life: 2.4, art }));
      }
    },
  };
}

// THE STAR COMES UP (out of the bottom of the shaft, the box burst wide open round it). The star
// in its belly, the one it wished on, rises up the box, and rings out the Falling Star's four
// notes: each one a ring of star-glass with a gap in it, faster each note, and cracks of its
// light shooting out of it like spokes (gold and dotted first), one of them always at you. After
// each note it drifts after you, most of the way, so there's no corner far enough away.
const STAR_LONG = 6.2;
const STAR_DRIFT = 0.4;
function starRises(box, density) {
  const clock = timer(density);
  const { x: X, y: Y, w: W, h: H } = box;
  const core = new StarCore({ x: X + W / 2, from: Y + H + 8, to: Y + H * 0.45, rise: 0.8, life: STAR_LONG + 0.4 });
  // (The Falling Star's four notes, then the first two again, lower: coming home.)
  const notes = timetable([0.9, 1.7, 2.5, 3.3, 4.1, 4.85]);
  let started = false;
  return {
    duration: STAR_LONG,
    update(dt, bullets, soul) {
      const t = clock(dt);
      if (!started) {
        started = true;
        bullets.unshift(core);
      }
      for (const k of notes(t)) {
        const c = core.pos(core.age);
        // (Then after you, most of the way.)
        core.legs.push({ at: core.age + 0.1, x: clamp(lerp(c.x, soul.x, 0.65), X + 24, X + W - 24), y: clamp(lerp(c.y, soul.y, 0.65), Y + 24, Y + H - 24) });
        const toYou = Math.atan2(soul.y - c.y, soul.x - c.x);
        // The spokes: nine, then ten.
        const n = k < 2 ? 9 : 10;
        const base = toYou + rand(-0.06, 0.06);
        for (let i = 0; i < n; i++) {
          const a = base + (i / n) * TAU;
          const pts = [];
          for (let d = 0, j = 0; d <= 240; d += 10, j++) pts.push([c.x + Math.cos(a) * d - Math.sin(a) * (j % 2 ? 1.5 : -1.5), c.y + Math.sin(a) * d + Math.cos(a) * (j % 2 ? 1.5 : -1.5)]);
          bullets.push(new Crack({ pts, warn: 0.8, life: 0.4 }));
        }
        // The ring: its gap a way round from you (a quarter turn or so, either way): get round to
        // it before the ring gets to you, off the spokes.
        const m = 26;
        const speed = 64 + k * 8;
        const gap = toYou + (Math.random() < 0.5 ? 1 : -1) * rand(0.9, 1.4);
        for (let i = 0; i < m; i++) {
          const a = gap + ((i + 0.5) / m) * TAU;
          if (i === m - 1 || i === 0) continue;
          bullets.push(new Shot({ x: c.x + Math.cos(a) * 6, y: c.y + Math.sin(a) * 6, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, warn: 0.4, life: 2.2, art: 'olmStar' }));
        }
      }
    },
  };
}

// THE LAST OF IT: it pours itself out (Pour), everything it kept: a wall right across the box,
// and behind it a second and a third, each hole somewhere else (but in reach); then a flash,
// and it's spent (the stage shows it sagging, the star in it gone dim).
const POUR_WARN = 1.2;
const POUR_SPEED = 150;
// (The second wall starts its warning this long after the first.)
const POUR_SECOND = 1.1;
const POUR_LONG = 6.8;
function pourOut(box, density) {
  const clock = timer(density);
  const { y: Y, h: H } = box;
  let wall = null;
  let walls = 0;
  return {
    duration: POUR_LONG,
    // When the wall has gone right across (the stage flashes there).
    spentAt: POUR_SECOND * 2 + POUR_WARN + (box.w + 10 + POUR_THICK) / POUR_SPEED,
    update(dt, bullets, soul) {
      const t = clock(dt);
      if (wall && (walls >= 3 || t < POUR_SECOND * walls)) return;
      // The hole: never where you are (a good step away; for the next ones, from the last one's hole).
      const from = wall ? wall.gy : soul.y;
      let gy;
      for (let tries = 0; tries < 30; tries++) {
        gy = rand(Y + 14, Y + H - 14);
        if (Math.abs(gy - from) > 26 && Math.abs(gy - from) < 50) break;
      }
      wall = new Pour({ box, gy, warn: POUR_WARN, speed: POUR_SPEED });
      walls++;
      bullets.push(wall);
    },
  };
}

// The finale (the chaos phase's `finale`, once, when it's nearly done): THE LAST SHIFT, its last
// stand. Its whole last day, poured out at once, with no breath between, in four parts; and after
// the first, the box tears open to the whole stage, edge to edge, and the rest is fought out there
// (with the stage, olmStage.js, which reads `box.olmUlt`: the olm swelling and cracking behind it
// all, the star in it blazing, the set gone dark and gold, the box shaking).
//   0.0  the card, and the line, in all the miners' voices at once; the song cuts into the chaos
//   1.6  I. THE LAST SHIFT, in the box: tea's up, then the whistle (the day once more, quick)
//  10.2  the box tears open to the whole stage
//  11.0  II. THE LAST CART: lunch's over, and you ride the lunch cart down the rails into the
//        shaft by the cart's own rules (lastCart)
//  25.0  III. AFTER LUNCH, at the bottom: seven eyes, the shadow stripes; then its mouth, much
//        too wide, bites the whole stage shut (one tooth missing)
//  34.1  IV. THE STAR COMES UP (the song cuts to its shatter), hardest of all; then THE LAST OF
//        IT: it pours itself out, a flash, spent
// About 47 seconds. Grazing doesn't shorten it (`keepsTime`). Its hits are the phase's own (66),
// and nothing in it hurts without at least FINALE_WARN of warning. (draft; eased 23 November 2026:
// after a playtest, "Olm cannot be that hard": it was 80 a hit, and the dodging bot took about 2 hits.)
const FINALE_DAMAGE = 66;
const FINALE_WARN = 0.8;
const OLM_TEXT = 'enemies/pudding.txt';
const olmLine = (key, fallback) => textFile(OLM_TEXT)[`ult: ${key}`]?.[0] ?? fallback;
// The whole battle stage (as King Peptup's finale tears his box out to: rumboldAlive.js).
const ARENA = { x: 3, y: 3, w: 314, h: 158 };
PUDDING_ATTACKS.olmLastShift = (box, density, tools) => {
  const clock = timer(density);
  const home = { x: box.x, y: box.y, w: box.w, h: box.h };
  const TEAR = 0.8;
  const shape = (from, to, k) => {
    const e = ease(k);
    for (const key of ['x', 'y', 'w', 'h']) box[key] = lerp(from[key], to[key], e);
  };
  const ACTS = [
    { id: 'open', len: 1.6, make: () => ({ update() {} }), hint: () => olmLine('open', 'EVERYBODY BACK.') },
    { id: 'shift', len: LAST_SHIFT_QUICK + 4.6, make: () => lastShift(box, density, tools, { gap: LAST_SHIFT_QUICK, stars: false, gentle: true }), hint: () => olmLine('shift', 'THE LAST SHIFT!') },
    { id: 'cart', len: CART_LONG, tear: true, make: () => lastCart(box, density), hint: () => olmLine('cart', 'THE LAST CART!') },
    { id: 'after', len: AFTER_LONG, make: () => afterLunch(box, density), hint: () => olmLine('after', 'AFTER LUNCH!') },
    { id: 'star', len: STAR_LONG, make: () => { music.play('puddingBattle', null, 'shatter'); return starRises(box, density); }, hint: () => olmLine('star', 'THE STAR COMES UP!') },
    { id: 'pour', len: POUR_LONG, make: () => pourOut(box, density), hint: () => olmLine('pour', 'IT POURS ITSELF OUT!') },
  ];
  let at = 0;
  for (const act of ACTS) {
    act.at = at + (act.tear ? TEAR : 0);
    at = act.at + act.len;
  }
  const tearAt = ACTS[2].at - TEAR;
  let torn = false;
  let flashAt = null;
  // (draft, 23 Nov 2026) The song: stopped dead for its stinger (finaleSounds.js), then the chaos
  // at SLAM. It used to start with the taunt (the phase's `finale.music`), so it was somewhere
  // else in the chaos each time the box opened.
  const SLAM = 0.45;
  let cut = false;
  let slammed = false;
  return {
    duration: at + 0.2,
    // (Grazing doesn't cut this turn short, as it does others: see graze in battleScene.js.)
    keepsTime: true,
    update(dt, bullets, soul) {
      const t = clock(dt);
      if (!cut) { cut = true; music.play(null); }
      if (!slammed && t >= SLAM) { slammed = true; music.play('puddingBattle', null, 'chaos'); }
      // The box tears open to the whole stage.
      if (t >= tearAt && t < ACTS[2].at) {
        if (!torn) {
          torn = true;
          sfx('shatter');
          box.hint = olmLine('tear', 'The glass of the box breaks!');
        }
        shape(home, ARENA, (t - tearAt) / TEAR);
      }
      let now = ACTS[0];
      for (const act of ACTS) {
        if (t >= act.at - (act.tear ? TEAR : 0)) now = act;
        if (t >= act.at && t < act.at + act.len) {
          if (!act.run) {
            if (act.tear) Object.assign(box, ARENA);
            box.hint = act.hint();
            sfx(act.id === 'open' ? 'stingOlm' : act.id === 'pour' ? 'flare' : 'crumble'); // (draft: 'shatter' for the open, before its stinger)
            act.run = act.make();
          }
          act.run.update(dt, bullets, soul);
        }
      }
      // (Its hits, and every shot blinking where it is for at least FINALE_WARN first.)
      for (const bullet of bullets) {
        if (bullet.olmFinale) continue;
        bullet.olmFinale = true;
        if (bullet.dmg === null || bullet.dmg === undefined) bullet.dmg = FINALE_DAMAGE;
        if (bullet instanceof Shot && !bullet.harmless && bullet.age === 0 && bullet.warn < FINALE_WARN) bullet.warn = FINALE_WARN;
      }
      const pour = ACTS[ACTS.length - 1];
      if (pour.run && flashAt === null && t >= pour.at + pour.run.spentAt) {
        flashAt = t;
        sfx('boom');
        sfx('lastOlm'); // (draft) the last of the glass ringing down
        box.hint = olmLine('spent', '...');
      }
      // What the stage reads (olmStage.js): which part it's in, how far in, how hard it shakes,
      // whether the box is torn open (and how far), and the flashes.
      box.olmUlt = {
        t, act: now.id, k: clamp((t - now.at) / now.len, 0, 1),
        torn: t < tearAt ? 0 : clamp((t - tearAt) / TEAR, 0, 1),
        shake: now.id === 'open' || (t >= tearAt && t < tearAt + TEAR) ? 2 : now.id === 'star' || now.id === 'pour' ? 1.5 : 0.7,
        spent: flashAt === null ? 0 : clamp((t - flashAt) / 0.9, 0, 1),
        // (Only where nothing in the box can hurt: as it starts, and once it's spent.)
        flash: flashAt !== null ? Math.max(0, 1 - (t - flashAt) / 0.7) : t < 0.5 ? 1 - t / 0.5 : 0,
      };
    },
  };
};
