import { defineBulletArt } from '../projectiles.js';
import { withSnipes } from './snipes.js';

// (draft, 24 Nov 2026) The Pugil Hare's attacks. An ash-grey hare that boxes, with red rag bound round
// its paws. It fights like a boxer and a hare at once: jabs that come in from the sides of the box (one,
// one-two, then the one-two-three), kicks of ash and turf fanned up from its big hind feet, a zig-zag leap
// right across the box that leaves puffs where it lands, and its own long ears thrown like boomerangs
// (they come back). It stands to the right of the box.

const HARE = {
  k: '#141110', c: '#3a3634', C: '#5a5550', g: '#7e7870', G: '#a49d93', w: '#d8d2c6', W: '#f2ece0',
  p: '#c08a80', r: '#8a2a20', R: '#b0402c', t: '#5e6252', T: '#7d8270',
};

// A fist: a forepaw bound in red rag, drawn punching right.
defineBulletArt('hareFist', {
  frames: [['.gGRR.', 'gGRRRW', 'gGRrRR', '.gRRr.']],
  palette: HARE,
  radius: 2.6,
  hitbox: { w: 6, h: 4 },
  rotate: true,
});
// The arm behind a jab (harmless): a grey streak, so you can see where it came from.
defineBulletArt('hareArm', { frames: [['gGGGg']], palette: HARE, radius: 1, rotate: true, rim: false });
// A clod of ash and turf kicked up.
defineBulletArt('hareClod', { frames: [['.TG.', 'tTwG', '.tT.'], ['.GT.', 'GwTt', '.Tt.']], palette: HARE, radius: 1.7, frameSeconds: 0.09 });
// The hare itself, mid-leap: a long grey shape, ears back.
defineBulletArt('hareLeaper', {
  frames: [['.........g.', '..gGGGGgGg.', 'WgGGwGGGGpk', '..g....g...'], ['........g..', '.gGGGGGgGg.', 'WgGwGGGGGpk', '...g..g....']],
  palette: HARE,
  radius: 3.2,
  hitbox: { w: 10, h: 4 },
  rotate: true,
  frameSeconds: 0.08,
});
// Where it lands: a puff of ash (harmless at first; the ring that comes off it hurts).
defineBulletArt('harePuff', { frames: [['.G.G.', 'GwGwG', '.GwG.'], ['G...G', '.wGw.', 'G.w.G']], palette: HARE, radius: 1.6, frameSeconds: 0.1 });
// An ear, thrown: long, grey, black-tipped, spinning.
defineBulletArt('hareEar', { frames: [['k.....', 'gGGGg.', '.gppGG', '...gGg']], palette: HARE, radius: 2.4, spin: 10 });
// A warning mark at the edge of the box (harmless): a scuff where a jab will come.
defineBulletArt('hareMark', { frames: [['R.R', '.R.', 'R.R'], ['.R.', 'R.R', '.R.']], palette: HARE, radius: 1, rim: false, frameSeconds: 0.08 });

export const PUGIL_HARE_ATTACKS = {
  // Jabs: fists shoot in from the left and right walls along your row (marked first), then pull back.
  // One jab, then one-two (both sides, a beat apart), then the one-two-three (one row up, one down, one
  // on you). Never two from the same side at once.
  hareJabs(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let n = 0;
    // (27 Nov 2026) Nine combos, quicker, threes from the third.
    const plan = [[0], [0, 1], [0, 1, 2], [0, 2], [0, 1, 2], [0, 1], [0, 1, 2], [1, 0, 2], [0, 1, 2]];
    const fists = [];
    return {
      duration: 7.6,
      update: (dt, bullets, soul) => {
        t += dt;
        if (n < plan.length && t >= 0.3 + n * 0.82) {
          const combo = plan[n];
          combo.forEach((step, k) => {
            const fromLeft = (n + k) % 2 === 0;
            const row = clamp(soul.y + (step === 0 ? 0 : step === 1 ? -14 : 14) * (n % 2 ? 1 : -1), box.y + 5, box.y + box.h - 5);
            const x = fromLeft ? box.x - 2 : box.x + box.w + 2;
            const vx = fromLeft ? 1 : -1;
            const delay = 0.35 + k * 0.22;
            bullets.push(new Shot({ x: fromLeft ? box.x + 3 : box.x + box.w - 3, y: row, harmless: true, life: delay, art: 'hareMark' }));
            const fist = new Shot({ x, y: row, vx: vx * 190, vy: 0, warn: delay, art: 'hareFist', life: 2, angle: fromLeft ? 0 : Math.PI });
            fist.dir = vx;
            fist.home = x;
            fist.reach = box.w * rand(0.6, 0.78);
            fists.push(fist);
            bullets.push(fist);
          });
          n++;
        }
        for (const f of fists) {
          if (f.back || !f.active) continue;
          if (Math.abs(f.x - f.home) >= f.reach) { f.back = true; f.vx = -f.dir * 130; f.angle = f.dir > 0 ? 0 : Math.PI; }
          if (Math.floor(f.age * 30) % 2 === 0) bullets.push(new Shot({ x: f.x - f.dir * 6, y: f.y, harmless: true, life: 0.08, art: 'hareArm', angle: 0 }));
        }
      },
    };
  },

  // Kicks: it turns its back and kicks, and a fan of ash and turf clods sprays up off the floor of the box
  // from where its feet were: left, right, middle, and a last big one.
  hareKicks(box, density, { Shot, rand }) {
    let t = 0;
    let kicks = 0;
    const spots = [0.25, 0.75, 0.5, 0.15, 0.85, 0.35, 0.65, 0.5]; // (27 Nov 2026: eight kicks, was six)
    return {
      duration: 7.0,
      update: (dt, bullets) => {
        t += dt;
        if (kicks >= spots.length || t < 0.3 + kicks * 0.82) return;
        const x = box.x + box.w * spots[kicks];
        const big = kicks === spots.length - 1;
        bullets.push(new Shot({ x, y: box.y + box.h - 3, harmless: true, life: 0.5, art: 'harePuff' }));
        const n = big ? 15 : 9;
        for (let i = 0; i < n; i++) {
          const a = -Math.PI / 2 + (i - (n - 1) / 2) * (big ? 0.2 : 0.24);
          const v = rand(70, 95);
          bullets.push(new Shot({ x, y: box.y + box.h - 3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, gravity: 95, warn: 0.5, art: 'hareClod', life: 2.6 }));
        }
        kicks++;
      },
    };
  },

  // Leap: the hare bounds right across the box in a zig-zag, top wall to bottom wall, and every time it
  // lands it leaves a puff that throws a ring of ash. Twice, the second time from the other side.
  hareLeap(box, density, { Shot }) {
    let t = 0;
    let leaps = 0;
    let hare = null;
    let lastVy = 0;
    return {
      duration: 7.6,
      update: (dt, bullets) => {
        t += dt;
        // (27 Nov 2026) Three bounds across, quicker, the last from the bottom wall.
        if (leaps < 3 && t >= 0.3 + leaps * 2.4 && (!hare || !hare.active)) {
          const fromRight = leaps % 2 === 0;
          hare = new Shot({ x: fromRight ? box.x + box.w - 6 : box.x + 6, y: leaps === 2 ? box.y + box.h - 6 : box.y + 6, vx: fromRight ? -60 : 60, vy: leaps === 2 ? -120 : 120, warn: 0.5, art: 'hareLeaper', life: 2.4, bounce: true });
          bullets.push(hare);
          lastVy = hare.vy;
          leaps++;
        }
        if (hare && hare.active) {
          if (Math.sign(hare.vy) !== Math.sign(lastVy)) {
            for (let k = 0; k < 10; k++) {
              const a = (k / 10) * Math.PI * 2 + leaps * 0.3;
              bullets.push(new Shot({ x: hare.x, y: hare.y, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, warn: 0.25, art: 'harePuff', life: 1.4 }));
            }
          }
          lastVy = hare.vy;
          // It stops at the far wall (no going back on itself).
          if ((hare.vx < 0 && hare.x <= box.x + 8) || (hare.vx > 0 && hare.x >= box.x + box.w - 8)) hare.life = Math.min(hare.life, hare.age - hare.warn);
        }
      },
    };
  },

  // Ears: it pulls off its ears (they're very long) and throws them like boomerangs. They sweep out across
  // the box in a curve and come back the way they went. Then both at once.
  hareEars(box, density, { Shot, rand }) {
    let t = 0;
    let throws = 0;
    const ears = [];
    return {
      duration: 7.4,
      update: (dt, bullets, soul) => {
        t += dt;
        if (throws < 8 && t >= 0.3 + throws * 0.85) {
          const both = throws >= 3; // (27 Nov 2026: eight throws, both ears from the fourth)
          for (const s of both ? [-1, 1] : [throws % 2 ? 1 : -1]) {
            const y0 = box.y + box.h / 2 + s * rand(8, 16);
            const aim = Math.atan2(soul.y - y0, soul.x - (box.x + box.w + 4)) + s * 0.35;
            const ear = new Shot({ x: box.x + box.w + 4, y: y0, warn: 0.4, art: 'hareEar', life: 2.6 });
            ear.side = s;
            ear.aim = aim;
            ear.reach = Math.min(box.w * 0.95, Math.hypot(soul.x - ear.x, soul.y - y0) + 30);
            ears.push(ear);
            bullets.push(ear);
          }
          throws++;
        }
        // Each ear flies a loop: out along its throw to its full reach, bending to one side, and back
        // along the other (its speed set each moment from where it should be on the loop).
        for (const e of ears) {
          if (!e.active) continue;
          const T = e.life;
          const u = Math.min(1, (e.age - e.warn) / T);
          const dx = Math.cos(e.aim);
          const dy = Math.sin(e.aim);
          const out = (e.reach * Math.PI * Math.cos(Math.PI * u)) / T;
          const side = (e.side * 26 * 2 * Math.PI * Math.cos(2 * Math.PI * u)) / T;
          e.vx = dx * out - dy * side;
          e.vy = dy * out + dx * side;
        }
      },
    };
  },
};

PUGIL_HARE_ATTACKS.hareKicks = withSnipes(PUGIL_HARE_ATTACKS.hareKicks, { art: 'hareClod', count: 4, first: 0.8, every: 1.3, lead: ['mean', 0.9, 0.4, 'mean'], until: 6.0 });
PUGIL_HARE_ATTACKS.hareEars = withSnipes(PUGIL_HARE_ATTACKS.hareEars, { art: 'hareClod', count: 3, first: 1.0, every: 1.6, lead: [0.9, 'mean', 0.5], until: 6.0 });
