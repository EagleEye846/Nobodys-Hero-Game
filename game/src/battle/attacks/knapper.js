import { defineBulletArt } from '../projectiles.js';
import { withSnipes } from './snipes.js';

// (draft, 24 Nov 2026) The Knapper's attacks. A stone beetle from the Flint Pits that chips flints with its
// jaws. Everything it throws is flint: flakes sprayed off a nodule in fans; sparks struck off the flint that
// hang in the air and then drop; a whole nodule rolled into the box that splits in two each time it hits a
// wall; and a rain of shards knocked down off the gallery roof, a column at a time. It stands to the right
// of the box, jaws going.

const FLINT = {
  k: '#0e0e12', f: '#1c1c22', F: '#2c2c34', g: '#44444e', G: '#6a6a78', w: '#e4e0d4', c: '#cbc6b9',
  s: '#c8d0e0', y: '#ffd070', o: '#ff9a40', r: '#e0601a',
};

// A flake: a thin black chip with a pale scar where it came off, turning.
defineBulletArt('knapFlake', { frames: [['.fG', 'fFs', 'Gf.'], ['Gf.', 'fFs', '.fG'], ['.F.', 'fsf', '.F.']], palette: FLINT, radius: 1.5, frameSeconds: 0.08 });
// A spark struck off the flint: yellow-white, then orange as it falls.
defineBulletArt('knapSpark', { frames: [['.y.', 'yWy', '.y.'], ['.o.', 'oyo', '.o.']], palette: { ...FLINT, W: '#fff6d0' }, radius: 1.4, frameSeconds: 0.07 });
// A whole nodule: black and knobbly with its white rind, rolling.
defineBulletArt('knapNodule', {
  frames: [['..www..', '.wfffw.', 'wfFgFfw', 'wfgsgfw', 'wfFgFfw', '.wfffw.', '..www..']],
  palette: FLINT,
  radius: 3.4,
  spin: 5,
});
// Half a nodule: what's left when it splits.
defineBulletArt('knapHalf', { frames: [['.ww.', 'wffw', 'wFsw', '.ww.']], palette: FLINT, radius: 2.1, spin: 7 });
// A shard knocked down off the roof: long, sharp, point first.
defineBulletArt('knapShard', { frames: [['.w.', 'fFf', 'fGf', '.F.', '.f.']], palette: FLINT, radius: 1.6 });
// Chalk dust where a shard is about to come down (harmless).
defineBulletArt('knapDust', { frames: [['.c.c.', 'c.c.c'], ['c.c.c', '.c.c.']], palette: FLINT, radius: 1, frameSeconds: 0.1 });

export const KNAPPER_ATTACKS = {
  // Fans: it rears up and strikes the nodule in its jaws, and the flakes fly off in a fan. Each fan aims at
  // you with one gap in it, and the fans come from higher and lower by turns, faster as it gets going.
  knapFan(box, density, { Shot, rand }) {
    let t = 0;
    let fans = 0;
    return {
      duration: 7.6,
      update: (dt, bullets, soul) => {
        t += dt;
        const at = 0.4 + fans * (fans < 4 ? 0.85 : 0.6);
        if (fans >= 10 || t < at) return;
        const x = box.x + box.w + 6;
        const y = box.y + (fans % 2 ? box.h * 0.25 : box.h * 0.72) + rand(-4, 4);
        const aim = Math.atan2(soul.y - y, soul.x - x);
        const n = 7;
        const gap = Math.floor(rand(1, n - 1));
        for (let i = 0; i < n; i++) {
          if (i === gap) continue;
          const a = aim + (i - (n - 1) / 2) * 0.16;
          const v = 62 + rand(0, 10);
          bullets.push(new Shot({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, warn: 0.18, art: 'knapFlake', life: 3 }));
        }
        fans++;
      },
    };
  },

  // Sparks: it strikes flint on flint over the box, and the sparks fly up and out, stop dead in the air,
  // hang there glowing for a breath, and then fall. Every strike from a new spot across the top.
  knapSparks(box, density, { Shot, rand }) {
    let t = 0;
    let strikes = 0;
    const hanging = [];
    return {
      duration: 7.8,
      update: (dt, bullets) => {
        t += dt;
        // Hanging sparks start to drop after their pause.
        for (const h of hanging) {
          if (h.dropped || t < h.dropAt) continue;
          h.dropped = true;
          h.shot.gravity = 150;
          h.shot.vx = rand(-8, 8);
        }
        if (strikes >= 12 || t < 0.3 + strikes * 0.524) return;
        const sx = box.x + 10 + ((strikes * 23) % (box.w - 20));
        const sy = box.y + rand(10, 26);
        for (let k = 0; k < 6; k++) {
          const a = -Math.PI / 2 + (k - 2.5) * 0.45;
          const v = 46 + rand(0, 14);
          const shot = new Shot({ x: sx, y: sy, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 30, accel: -110, warn: 0.12, art: 'knapSpark', life: 3.6 });
          bullets.push(shot);
          hanging.push({ shot, dropAt: t + 0.12 + 0.55 + 0.4, dropped: false });
        }
        strikes++;
      },
    };
  },

  // Nodule: it rolls a whole nodule into the box. It bounces off the walls, and every time it hits one it
  // splits: one becomes two halves, and each half that hits a wall shatters into flakes.
  knapNodule(box, density, { Shot, rand }) {
    let t = 0;
    let rolled = 0;
    const live = [];
    const hitWall = (s) => s.x <= box.x + s.r + 0.5 || s.x >= box.x + box.w - s.r - 0.5 || s.y <= box.y + s.r + 0.5 || s.y >= box.y + box.h - s.r - 0.5;
    return {
      duration: 8.2,
      update: (dt, bullets, soul) => {
        t += dt;
        if (rolled < 4 && t >= 0.3 + rolled * 1.6) {
          const y = rand(box.y + 12, box.y + box.h - 12);
          const a = Math.atan2(soul.y - y, soul.x - (box.x + box.w - 6)) + rand(-0.3, 0.3);
          const s = new Shot({ x: box.x + box.w - 6, y, vx: Math.cos(a) * 58, vy: Math.sin(a) * 58, warn: 0.5, art: 'knapNodule', life: 6, bounce: true });
          bullets.push(s);
          live.push({ s, kind: 'whole', bumped: t });
          rolled++;
        }
        for (const n of live) {
          const s = n.s;
          if (n.done || !s.active || t - n.bumped < 0.15 || !hitWall(s)) continue;
          n.done = true;
          s.life = 0;
          if (n.kind === 'whole') {
            // Split in two, at right angles to the way it was going.
            const heading = Math.atan2(s.vy, s.vx);
            for (const side of [-1, 1]) {
              const a = heading + side * 1.1 + Math.PI;
              const half = new Shot({ x: s.x, y: s.y, vx: Math.cos(a) * 66, vy: Math.sin(a) * 66, art: 'knapHalf', life: 4, bounce: true });
              bullets.push(half);
              live.push({ s: half, kind: 'half', bumped: t });
            }
          } else {
            for (let k = 0; k < 5; k++) {
              const a = (k / 5) * Math.PI * 2 + rand(0, 1);
              bullets.push(new Shot({ x: s.x, y: s.y, vx: Math.cos(a) * 44, vy: Math.sin(a) * 44, art: 'knapFlake', life: 1.6 }));
            }
          }
        }
      },
    };
  },

  // Shard rain: it butts the gallery wall, and shards come down off the roof a column at a time, chalk
  // dust trickling first where each will fall. The columns sweep across and back, with a gap that moves.
  knapShardRain(box, density, { Shot, rand }) {
    let t = 0;
    let rows = 0;
    return {
      duration: 7.4,
      update: (dt, bullets, soul) => {
        t += dt;
        if (rows >= 14 || t < 0.3 + rows * 0.462) return;
        const cols = 8;
        const w = box.w / cols;
        // The gap: two columns wide, following the soul a step behind.
        const want = Math.floor((soul.x - box.x) / w);
        const gap = Math.max(0, Math.min(cols - 2, want + (rows % 2 ? 1 : -1)));
        for (let c = 0; c < cols; c++) {
          if (c === gap || c === gap + 1) continue;
          const x = box.x + w * (c + 0.5) + rand(-2, 2);
          bullets.push(new Shot({ x, y: box.y + 2, harmless: true, life: 0.45, art: 'knapDust' }));
          bullets.push(new Shot({ x, y: box.y - 4, vy: 92 + rand(0, 14), warn: 0.45, art: 'knapShard', life: 2 }));
        }
        rows++;
      },
    };
  },
};

// Aimed flakes on top (snipes.js) of the sparks and the rain, so a corner is never safe for long.
KNAPPER_ATTACKS.knapSparks = withSnipes(KNAPPER_ATTACKS.knapSparks, { art: 'knapFlake', count: 3, first: 1.3, every: 1.7, lead: [0.9, 'mean', 0.5], until: 6.6 });
KNAPPER_ATTACKS.knapShardRain = withSnipes(KNAPPER_ATTACKS.knapShardRain, { art: 'knapFlake', count: 3, first: 1.6, every: 1.8, lead: ['mean', 0.8, 0.5], until: 6.2 });
