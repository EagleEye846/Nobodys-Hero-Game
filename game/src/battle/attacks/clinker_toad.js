import { defineBulletArt } from '../projectiles.js';
import { withSnipes } from './snipes.js';

// (draft, 24 Nov 2026) The Clinker Toad's attacks. It is a big squat toad of the Slag Rivers that sits in the
// slag like a hot bath, its back a crust of clinker that cracks red. It catches sparks out of the air the way
// other toads catch flies, so its tongue is a lash of fire across the box; when it hops and lands the clinker
// on the ground jumps in a shockwave; plates of its crust pop off it and break when they land; and it blows a
// bubble of slag that swells and bursts. It stands to the right of the box.

const TOAD = {
  k: '#0e0a0a', d: '#231e1d', D: '#3a3230', c: '#554a45', C: '#7a6c64',
  r: '#7a1c10', R: '#c83a14', o: '#ff7a1a', y: '#ffd070', w: '#fff0c0',
};
// Lobbed things keep their path at any speed: the battle speeds up each new bullet's vx and vy (the
// monster's `speed`) after the attack makes it, so on the next frame its gravity goes up by the square of
// that and its time down by it (fixArcs).
const lob = (shot) => { shot.v0 = Math.hypot(shot.vx, shot.vy); return shot; };
function fixArcs(bullets) {
  for (const b of bullets) {
    if (!b.v0 || b.arcFixed) continue;
    b.arcFixed = true;
    const k = Math.hypot(b.vx, b.vy) / b.v0;
    if (!(k > 0) || !Number.isFinite(k)) continue;
    b.gravity *= k * k;
    if (Number.isFinite(b.life)) b.life /= k;
    if (b.fuse) b.fuse /= k;
  }
}

const FIRE = '#ff7a1a';
const FIRE_GLOW = '#ffd070';

// A spark it was after: a little star of fire, flickering.
defineBulletArt('ctoadSpark', {
  frames: [['.y.', 'yoy', '.y.'], ['o.o', '.y.', 'o.o']],
  palette: TOAD,
  radius: 1.4,
  frameSeconds: 0.08,
});

// A lump of clinker off the ground: grey-black, a red crack across it.
defineBulletArt('ctoadClinker', {
  frames: [['.cD.', 'cDRd', 'DodD', '.dd.'], ['.Dc.', 'dRDc', 'DdoD', '.dd.']],
  palette: TOAD,
  radius: 1.9,
  frameSeconds: 0.12,
});

// A plate of its crust, popped off: flat, grey on top, glowing underneath. Turns as it flies.
defineBulletArt('ctoadPlate', {
  frames: [['.CCc.', 'CccDc', 'RoooR']],
  palette: TOAD,
  radius: 2.2,
  hitbox: { w: 5, h: 3 },
  spin: 7,
});

// A chip off a plate when it breaks.
defineBulletArt('ctoadChip', {
  frames: [['cD', 'Ro']],
  palette: TOAD,
  radius: 1.2,
  spin: 10,
});

// A bubble of slag: a glowing skin, darker crust across the top, swelling.
defineBulletArt('ctoadBubble', {
  frames: [
    ['..ccc..', '.cDDDc.', 'cRoooRc', 'RoywyoR', 'RooyooR', '.RoooR.', '..RRR..'],
    ['..cDc..', '.DDccD.', 'cRoyoRc', 'RoyyyoR', 'RoywyoR', '.RoooR.', '..RRR..'],
  ],
  palette: TOAD,
  radius: 3.3,
  frameSeconds: 0.18,
});

// A drop of slag thrown out when the bubble bursts.
defineBulletArt('ctoadDrop', {
  frames: [['.R.', 'RyR', '.o.']],
  palette: TOAD,
  radius: 1.5,
});

export const CLINKER_TOAD_ATTACKS = {
  // Lash: its tongue of fire lashes across the box from the right, after a spark: each lash warns as a thin
  // flicker first. One at a time, at your height or near it; every third, two at once with a gap between;
  // and the sparks it missed hang where the tongue went, then drift down.
  ctoadLash(box, density, { Line, Shot, rand, clamp }) {
    let t = 0;
    let lashes = 0;
    return {
      duration: 7.6,
      update: (dt, bullets, soul) => {
        t += dt;
        fixArcs(bullets);
        if (lashes >= 13 || t < 0.3 + lashes * 0.51) return;
        const two = lashes % 3 === 2;
        const ys = two
          ? [clamp(soul.y - 14, box.y + 6, box.y + box.h - 6), clamp(soul.y + 14, box.y + 6, box.y + box.h - 6)]
          : [clamp(soul.y + (lashes % 2 ? 6 : -6) + rand(-4, 4), box.y + 5, box.y + box.h - 5)];
        for (const y of ys) {
          const angle = Math.PI + rand(-0.12, 0.12);
          const x = box.x + box.w + 6;
          bullets.push(new Line({ x, y, angle, length: box.w + 14, thickness: 3, warn: 0.58, life: 0.3, grow: 460, color: FIRE, glow: FIRE_GLOW }));
          // The sparks it was after, along the line: left hanging, then falling.
          for (let i = 1; i <= 2; i++) {
            const along = (box.w * i) / 3 + rand(-6, 6);
            bullets.push(lob(new Shot({ x: x + Math.cos(angle) * along, y: y + Math.sin(angle) * along, vx: rand(-8, 8), vy: 14, gravity: 26, warn: 0.9, art: 'ctoadSpark', life: 2.4 })));
          }
        }
        lashes++;
      },
    };
  },

  // Hop: it hops and lands, and the clinker on the ground jumps up in a shockwave that runs across the floor
  // of the box from the right; then one shaken loose along the top, falling. The waves jump higher each
  // time (low, high, middling), so you can't just sit up out of them.
  ctoadHop(box, density, { Shot, rand }) {
    let t = 0;
    let hops = 0;
    const HEIGHTS = [70, 118, 92, 125, 80, 112, 100];
    return {
      duration: 7.4,
      update: (dt, bullets) => {
        t += dt;
        fixArcs(bullets);
        if (hops >= HEIGHTS.length || t < 0.3 + hops * 0.95) return;
        const roof = hops % 3 === 2;
        const n = 11;
        const v = HEIGHTS[hops];
        for (let j = 0; j < n; j++) {
          const x = box.x + box.w - 4 - (j * (box.w - 8)) / (n - 1);
          const y = roof ? box.y + 3 : box.y + box.h - 3;
          bullets.push(lob(new Shot({ x, y, vx: rand(-4, 4), vy: roof ? v * 0.5 : -v, gravity: roof ? -40 : 230, warn: 0.32 + j * 0.065, art: 'ctoadClinker', life: roof ? 1.5 : (2 * v) / 230 + 0.05 })));
        }
        hops++;
      },
    };
  },

  // Pops: its crust cracks and plates of it pop off, lobbed over into the box at where you are and about,
  // turning as they fly; where one lands it breaks into chips that skid along the floor both ways.
  ctoadPops(box, density, { Shot, rand }) {
    let t = 0;
    let volleys = 0;
    const plates = [];
    const floor = box.y + box.h - 3;
    return {
      duration: 7.8,
      update: (dt, bullets, soul) => {
        t += dt;
        fixArcs(bullets);
        for (const p of plates) {
          if (p.broke || p.age < p.warn || p.y < floor) continue;
          p.broke = true;
          p.life = p.age - p.warn;
          for (const dir of [-1, 1, -0.4, 0.4]) {
            bullets.push(lob(new Shot({ x: p.x, y: floor - 1, vx: dir * rand(52, 70), vy: -rand(20, 40), gravity: 160, art: 'ctoadChip', life: 1.1 })));
          }
        }
        if (volleys >= 12 || t < 0.3 + volleys * 0.567) return;
        const count = volleys % 3 === 2 ? 3 : 2;
        for (let i = 0; i < count; i++) {
          const tx = i === 0 ? soul.x + rand(-6, 6) : rand(box.x + 8, box.x + box.w - 8);
          const x0 = box.x + box.w + 4;
          const y0 = box.y + rand(4, 20);
          const flight = rand(0.85, 1.05);
          const g = 150;
          const vx = (tx - x0) / flight;
          const vy = (floor - y0 - 0.5 * g * flight * flight) / flight;
          const plate = lob(new Shot({ x: x0, y: y0, vx, vy, gravity: g, warn: 0.35, art: 'ctoadPlate', life: 3 }));
          plates.push(plate);
          bullets.push(plate);
        }
        volleys++;
      },
    };
  },

  // Bubble: it blows a bubble of slag that comes drifting across the box after you, swelling, then bursts
  // into a ring of hot drops with one gap; four of them, the next one coming before the last has gone, and
  // little bubbles rising off the floor between.
  ctoadBubble(box, density, { Shot, rand }) {
    let t = 0;
    let blown = 0;
    let nextSmall = 0.8;
    const bubbles = [];
    return {
      duration: 7.8,
      update: (dt, bullets, soul) => {
        t += dt;
        for (const b of bubbles) {
          if (b.burst) continue;
          if (b.age >= b.warn) {
            const a = Math.atan2(soul.y - b.y, soul.x - b.x);
            b.vx += Math.cos(a) * 26 * dt;
            b.vy += Math.sin(a) * 26 * dt;
            const sp = Math.hypot(b.vx, b.vy);
            if (sp > 30) { b.vx *= 30 / sp; b.vy *= 30 / sp; }
          }
          if (b.age < b.warn + b.fuse) continue;
          b.burst = true;
          b.life = b.age - b.warn;
          const n = 12;
          const gap = Math.atan2(soul.y - b.y, soul.x - b.x) + Math.PI + rand(-0.6, 0.6);
          for (let i = 0; i < n; i++) {
            const a = gap + ((i + 1) / (n + 1)) * Math.PI * 2;
            bullets.push(new Shot({ x: b.x, y: b.y, vx: Math.cos(a) * 64, vy: Math.sin(a) * 64, art: 'ctoadDrop', life: 2.2 }));
          }
        }
        if (blown < 5 && t >= 0.3 + blown * 1.2) {
          const b = new Shot({ x: box.x + box.w - 4, y: box.y + rand(14, box.h - 14), vx: -18, vy: 0, warn: 0.45, art: 'ctoadBubble', life: 6 });
          b.fuse = 1.9;
          bubbles.push(b);
          bullets.push(b);
          blown++;
        }
        if (t >= nextSmall && t < 7) {
          nextSmall = t + 0.55;
          bullets.push(new Shot({ x: rand(box.x + 6, box.x + box.w - 6), y: box.y + box.h + 2, vy: -38, warn: 0.3, art: 'ctoadDrop', life: 2.4, wobble: { frequency: 6, amplitude: 1.5 } }));
        }
      },
    };
  },
};

// (draft) Aimed chips on top (see snipes.js), so sitting still between the lashes or under the waves never quite works.
CLINKER_TOAD_ATTACKS.ctoadHop = withSnipes(CLINKER_TOAD_ATTACKS.ctoadHop, { art: 'ctoadChip', count: 4, first: 1.0, every: 1.4, lead: ['mean', 0.9, 0.4, 'mean'], until: 6.2 });
CLINKER_TOAD_ATTACKS.ctoadBubble = withSnipes(CLINKER_TOAD_ATTACKS.ctoadBubble, { art: 'ctoadSpark', count: 3, first: 1.3, every: 1.8, lead: ['mean', 0.9, 'mean'], until: 6.2 });
