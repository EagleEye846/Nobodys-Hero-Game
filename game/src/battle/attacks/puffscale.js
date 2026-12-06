import { defineBulletArt } from '../projectiles.js';
import { withSnipes } from './snipes.js';

// (draft, 24 Nov 2026) The Puffscale's attacks. It's a lizard of the Breathing Hills that fills its
// throat-sac like a bellows, and everything it does is breath and scales: rings of hot air puffed out of
// its mouth that spread across the box (each ring with a thin place to slip through); a shake that sends
// its loose scales spraying up and pattering down; filling itself round as a ball and rolling across the
// box, bouncing off the walls and getting smaller as the air hisses out of it; and a long breath IN,
// which drags you towards its open mouth along with the ash and grit it sucks out of the air.
// It sits to the right of the box.

const PFS = {
  k: '#120d0c', d: '#231c1a', s: '#352d2a', S: '#4c413c', h: '#6e605a',
  r: '#6a2410', o: '#b4481a', O: '#e8803a', y: '#ffd070', w: '#fff0c0', g: '#8b8782', G: '#b4afa6',
};

// A blob of hot air in a ring: a shimmer with an orange heart.
defineBulletArt('pfsPuff', {
  frames: [['.oO.', 'OyyO', 'OyyO', '.Oo.'], ['.Oo.', 'oyyO', 'OyyO', '.oO.']],
  palette: PFS,
  radius: 1.9,
  frameSeconds: 0.1,
});

// One of its loose scales, spinning as it flies: dark with a lit tip.
defineBulletArt('pfsScale', {
  frames: [['.h.', 'hSs', 'sSd', '.d.']],
  palette: PFS,
  radius: 1.6,
  spin: 7,
});

// The Puffscale rolled up into a ball, spines out.
defineBulletArt('pfsBall', {
  frames: [[
    '..h.h.h..',
    '.hSSSSSh.',
    'hSShSShSh',
    '.SsSsSsS.',
    'hsSsosSsh',
    '.sSoOoSs.',
    'hsSsosSsh',
    '.dsdsdsd.',
    '..d.d.d..',
  ]],
  palette: PFS,
  radius: 4.2,
  spin: 6,
});

// Ash and grit sucked in on its breath.
defineBulletArt('pfsGrit', {
  frames: [['gG', 'Gg'], ['Gg', 'gG']],
  palette: PFS,
  radius: 1.2,
  frameSeconds: 0.08,
});

// Where a ring will come from, or a scale land (harmless): a waver of heat.
defineBulletArt('pfsShimmer', {
  frames: [['o.o', '.o.'], ['.o.', 'o.o']],
  palette: PFS,
  radius: 1,
  frameSeconds: 0.12,
  rim: false,
});

export const PUFFSCALE_ATTACKS = {
  // Rings: it puffs rings of hot air out of its mouth (on the right of the box, at your height, give or
  // take), and each ring spreads out across the box. Each ring is thin in one place, where you slip
  // through. Six rings, a beat apart; every other one from lower or higher.
  pfsRings(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let rings = 0;
    return {
      duration: 7.4,
      update: (dt, bullets, soul) => {
        t += dt;
        if (rings >= 8 || t < 0.3 + rings * 0.84) return; // (27 Nov 2026: eight rings, quicker)
        const cx = box.x + box.w + 6;
        const cy = clamp(soul.y + (rings % 2 ? rand(-16, -8) : rand(8, 16)), box.y + 10, box.y + box.h - 10);
        const n = 20;
        // The thin place: aimed roughly at where you are, nudged off.
        const aim = Math.atan2(soul.y - cy, soul.x - cx) + rand(-0.25, 0.25);
        const speed = rand(42, 50);
        for (let i = 0; i < n; i++) {
          const a = Math.PI / 2 + (i / (n - 1)) * Math.PI;
          let d = Math.abs(a - aim);
          d = Math.min(d, Math.PI * 2 - d);
          if (d < 0.15) continue;
          bullets.push(new Shot({ x: cx, y: cy, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, warn: 0.35, art: 'pfsPuff', life: 4.4, accel: -3 }));
        }
        rings++;
      },
    };
  },

  // Scales: it shakes itself like a wet dog and the loose scales fly up off it in a fan, over the top of
  // the box, and patter down across it. Then again, from the other side of its back. Seven shakes.
  pfsScales(box, density, { Shot, rand }) {
    let t = 0;
    let shakes = 0;
    return {
      duration: 7.6,
      update: (dt, bullets) => {
        t += dt;
        if (shakes >= 9 || t < 0.25 + shakes * 0.78) return; // (27 Nov 2026: nine shakes)
        const fromRight = shakes % 2 === 0;
        const x0 = fromRight ? box.x + box.w + 4 : box.x + box.w * 0.55;
        const y0 = box.y - 2;
        const n = 9;
        for (let i = 0; i < n; i++) {
          // Each lands somewhere along the box's width; flung up first, then down.
          const flight = rand(1.1, 1.5);
          const tx = box.x + 6 + ((i + rand(0, 0.8)) / n) * (box.w - 12) * (fromRight ? 1 : 0.7);
          const g = 110;
          const vx = (tx - x0) / flight;
          const vy = (box.y + box.h + 4 - y0) / flight - (g * flight) / 2;
          bullets.push(new Shot({ x: x0, y: y0, vx, vy, gravity: g, art: 'pfsScale', life: flight + 0.6 }));
        }
        shakes++;
      },
    };
  },

  // Roll: it gulps itself round and comes rolling into the box, bouncing off the walls. Each time it
  // hits a wall, air hisses out of it in a little burst of puffs; after a while it's let out enough to
  // come down to nothing, and the next one comes in from the other corner. Two rolls.
  pfsRoll(box, density, { Shot, rand }) {
    let t = 0;
    let ball = null;
    let rolls = 0;
    let lastX = 0;
    let lastY = 0;
    return {
      duration: 8.4,
      update: (dt, bullets) => {
        t += dt;
        if (!ball && rolls < 3 && t >= 0.3 + rolls * 2.7) { // (27 Nov 2026: three shorter rolls)
          const fromTop = rolls % 2 === 0;
          ball = new Shot({ x: box.x + box.w - 10, y: fromTop ? box.y + 10 : box.y + box.h - 10, vx: -rand(70, 78), vy: fromTop ? 64 : -64, warn: 0.5, art: 'pfsBall', life: 2.5, bounce: true });
          bullets.push(ball);
          lastX = Math.sign(ball.vx);
          lastY = Math.sign(ball.vy);
          rolls++;
        }
        if (!ball) return;
        if (ball.age >= ball.life) { ball = null; return; }
        // Turned round: it hit a wall, and lets out a hiss of hot air.
        const sx = Math.sign(ball.vx);
        const sy = Math.sign(ball.vy);
        if (ball.age > ball.warn && (sx !== lastX || sy !== lastY)) {
          for (let i = 0; i < 7; i++) {
            const a = rand(0, Math.PI * 2);
            bullets.push(new Shot({ x: ball.x, y: ball.y, vx: Math.cos(a) * 34, vy: Math.sin(a) * 34, art: 'pfsPuff', life: 1.3, accel: -18 }));
          }
        }
        lastX = sx;
        lastY = sy;
      },
    };
  },

  // Breath in: it opens its mouth (to the right) and BREATHES IN, and everything goes towards it: grit
  // and ash blown across the box from the left, and you, dragged right. Walk against it. Twice it stops
  // to breathe out a short puff of rings at you, then breathes in again.
  pfsInhale(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let grit = 0;
    let puffs = 0;
    let shown = false;
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        t += dt;
        const breathing = (t > 0.6 && t < 3.4) || (t > 4.4 && t < 7.4);
        if (breathing) {
          // The pull: stronger the nearer the mouth.
          const k = (soul.x - box.x) / box.w;
          soul.x = clamp(soul.x + (20 + k * 26) * dt, box.x + 4, box.x + box.w - 4);
          if (t >= grit) {
            grit = t + 0.11;
            const y = rand(box.y + 4, box.y + box.h - 4);
            bullets.push(new Shot({ x: box.x - 4, y, vx: rand(60, 76), vy: (box.y + box.h / 2 - y) * 0.25, art: 'pfsGrit', life: 3.2, accel: 22 }));
          }
        } else if (t >= 0.6) {
          // Catching its breath between: a short puff straight at you.
          if (puffs < 3 && t > 3.5 + puffs * 1.9) {
            const cx = box.x + box.w + 4;
            const cy = clamp(soul.y, box.y + 8, box.y + box.h - 8);
            for (let i = -2; i <= 2; i++) {
              const a = Math.PI + i * 0.3;
              bullets.push(new Shot({ x: cx, y: cy, vx: Math.cos(a) * 52, vy: Math.sin(a) * 52, warn: 0.5, art: 'pfsPuff', life: 3.4 }));
            }
            puffs++;
          }
        } else if (!shown) {
          // Its mouth opening, at the right of the box: the shimmer of the breath coming.
          shown = true;
          bullets.push(new Shot({ x: box.x + box.w - 4, y: box.y + box.h / 2, harmless: true, art: 'pfsShimmer', life: 0.6 }));
        }
      },
    };
  },
};

// (draft) A few aimed scales on top (see snipes.js), so you can't just sit in one place.
PUFFSCALE_ATTACKS.pfsRings = withSnipes(PUFFSCALE_ATTACKS.pfsRings, { art: 'pfsScale', count: 3, first: 1.6, every: 1.7, lead: ['mean', 0.9, 'mean'], until: 6.2 });
PUFFSCALE_ATTACKS.pfsScales = withSnipes(PUFFSCALE_ATTACKS.pfsScales, { art: 'pfsPuff', count: 3, first: 1.2, every: 1.8, lead: [0.9, 'mean', 0.5], until: 6.4 });
PUFFSCALE_ATTACKS.pfsRoll = withSnipes(PUFFSCALE_ATTACKS.pfsRoll, { art: 'pfsScale', count: 4, first: 1.0, every: 1.7, lead: ['mean', 0.9, 'mean', 0.4], until: 7.2 });
