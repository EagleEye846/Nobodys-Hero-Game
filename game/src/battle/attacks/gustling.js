import { defineBulletArt } from '../projectiles.js';
import { withSnipes } from './snipes.js';

// (draft, 24 Nov 2026) The Gustling's attacks. A little whirlwind of ash off the High Downs, giggling.
// Everything it throws is the wind and what the wind picks up: it blows the whole box sideways so you
// drift (pebbles riding the gust), spins arms of ash flakes out of itself, sends a dust devil of its own
// after you (it sheds grit every time it bumps a wall), and flings the downs' flints at you on the wind
// in long arcs. It stands to the right of the box.

const GUST = {
  k: '#1a1816', c: '#4a4642', C: '#6e6a64', g: '#8b8782', G: '#a6a29b', w: '#d6d2ca', W: '#f2eee6',
  f: '#22222a', F: '#4a4a55', b: '#6a8ac8',
};

// A flake of ash, turning over.
defineBulletArt('gustFlake', { frames: [['.G.', 'GwG', '.g.'], ['g.G', '.w.', 'G.g'], ['.g.', 'GwG', '.G.']], palette: GUST, radius: 1.5, frameSeconds: 0.1 });
// A pebble of flint off the downs: black, with its pale rind.
defineBulletArt('gustPebble', { frames: [['.fF.', 'fFFw', '.ff.']], palette: GUST, radius: 1.8, spin: 6 });
// A streak of wind (harmless): shows which way it's blowing.
defineBulletArt('gustStreak', { frames: [['.GGGww']], palette: GUST, radius: 1, rotate: true, rim: false });
// Its own little dust devil: a spinning knot of ash.
defineBulletArt('gustDevil', {
  frames: [
    ['..gGg..', '.GwwwG.', 'gwGgGwg', 'GwgcgwG', 'gwGgGwg', '.GwwwG.', '..gGg..'],
    ['..GgG..', '.gwwwg.', 'GwgGgwG', 'gwGcGwg', 'GwgGgwG', '.gwwwg.', '..GgG..'],
  ],
  palette: GUST,
  radius: 3.2,
  frameSeconds: 0.06,
  spin: 9,
});
// Grit knocked off the devil.
defineBulletArt('gustGrit', { frames: [['C.', '.g'], ['.C', 'g.']], palette: GUST, radius: 1.1, frameSeconds: 0.08 });

export const GUSTLING_ATTACKS = {
  // Blow: the wind takes the whole box, now one way, now the other, and you drift with it (fight it with
  // the arrows). Flints ride the gust across in rows with a gap, and the gap is never where the wind
  // would carry you.
  gustBlow(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let rows = 0;
    let nextStreak = 0;
    const turnEvery = 2.2;
    return {
      duration: 7.4,
      update: (dt, bullets, soul) => {
        t += dt;
        const dir = Math.floor(t / turnEvery) % 2 === 0 ? -1 : 1;
        const into = (t % turnEvery) / turnEvery;
        const push = 30 * Math.min(1, into * 4) * (t > 0.3 ? 1 : 0);
        soul.x = clamp(soul.x + dir * push * dt, box.x + 4, box.x + box.w - 4);
        if (t >= nextStreak) {
          nextStreak = t + 0.09;
          const y = rand(box.y + 3, box.y + box.h - 3);
          const x = dir > 0 ? box.x + 2 : box.x + box.w - 2;
          bullets.push(new Shot({ x, y, vx: dir * 150, vy: 0, harmless: true, life: 0.8, art: 'gustStreak' }));
        }
        if (rows < 8 && t >= 0.5 + rows * 0.85) {
          // A column of pebbles carried along the wind, with one gap.
          const n = 6;
          const drift = Math.round(dir * 2);
          const gapAt = clamp(Math.floor(((soul.y - box.y) / box.h) * n) - drift + (rows % 2 ? 1 : -1), 0, n - 1);
          const x = dir > 0 ? box.x - 4 : box.x + box.w + 4;
          for (let i = 0; i < n; i++) {
            if (i === gapAt) continue;
            const y = box.y + (box.h * (i + 0.5)) / n;
            bullets.push(new Shot({ x, y, vx: dir * 70, vy: rand(-4, 4), warn: 0.45, art: 'gustPebble', life: 3 }));
          }
          rows++;
        }
      },
    };
  },

  // Spiral: it spins, and arms of ash flakes wheel out of the middle of the box, turning. Halfway it
  // changes the way it spins.
  gustSpiral(box, density, { Shot }) {
    let t = 0;
    let next = 0.3;
    let turn = 0;
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    return {
      duration: 7.2,
      update: (dt, bullets) => {
        t += dt;
        const way = t < 3.6 ? 1 : -1;
        turn += way * dt * 2.1;
        if (t >= next && t < 6.6) {
          next = t + 0.16;
          for (let arm = 0; arm < 3; arm++) {
            const a = turn + (arm * Math.PI * 2) / 3;
            bullets.push(new Shot({ x: cx, y: cy, vx: Math.cos(a) * 54, vy: Math.sin(a) * 54, warn: 0.12, art: 'gustFlake', life: 2.4 }));
          }
        }
        // The eye of it, harmless, so you can see where it's coming from.
        if (Math.floor(t * 10) % 3 === 0) bullets.push(new Shot({ x: cx, y: cy, harmless: true, life: 0.12, art: 'gustGrit' }));
      },
    };
  },

  // Devil: it sends a dust devil of its own after you. It wanders towards you, bounces off the walls,
  // and sheds a ring of grit every time it hits one. Ash flakes drift down the whole time.
  gustDevil(box, density, { Shot, rand }) {
    let t = 0;
    let devil = null;
    let nextFlake = 0.4;
    let second = null;
    return {
      duration: 7.6,
      update: (dt, bullets, soul) => {
        t += dt;
        if (!devil) {
          devil = new Shot({ x: box.x + box.w - 10, y: box.y + 10, vx: -48, vy: 30, warn: 0.6, art: 'gustDevil', life: 6.6, bounce: true, homing: { target: soul, turn: 0.9 } });
          bullets.push(devil);
        }
        if (!second && t > 3.4) {
          second = new Shot({ x: box.x + 10, y: box.y + box.h - 10, vx: 44, vy: -26, warn: 0.6, art: 'gustDevil', life: 3.6, bounce: true, homing: { target: soul, turn: 0.7 } });
          bullets.push(second);
        }
        for (const d of [devil, second]) {
          if (!d || !d.active) continue;
          // Touching a wall (and not just now bumped): a ring of grit.
          const atWall = d.x <= box.x + d.r + 0.5 || d.x >= box.x + box.w - d.r - 0.5 || d.y <= box.y + d.r + 0.5 || d.y >= box.y + box.h - d.r - 0.5;
          if (atWall && t - (d.bumpedAt ?? -9) > 0.6) {
            d.bumpedAt = t;
            for (let k = 0; k < 6; k++) {
              const a = (k / 6) * Math.PI * 2 + t;
              bullets.push(new Shot({ x: d.x, y: d.y, vx: Math.cos(a) * 46, vy: Math.sin(a) * 46, art: 'gustGrit', life: 1.4 }));
            }
          }
        }
        if (t >= nextFlake && t < 7) {
          nextFlake = t + 0.35;
          bullets.push(new Shot({ x: rand(box.x + 4, box.x + box.w - 4), y: box.y - 3, vx: rand(-14, 14), vy: rand(26, 34), art: 'gustFlake', life: 3.4 }));
        }
      },
    };
  },

  // Fling: it scoops up the flints off the top of the down and flings them over in long arcs from the
  // right, three at a time, high, low and high; then once from the left, giggling.
  gustFling(box, density, { Shot, rand }) {
    let t = 0;
    let throws = 0;
    return {
      duration: 7.0,
      update: (dt, bullets, soul) => {
        t += dt;
        if (throws >= 9 || t < 0.3 + throws * 0.7) return;
        const fromLeft = throws === 6 || throws === 7;
        const x0 = fromLeft ? box.x - 6 : box.x + box.w + 6;
        for (let k = 0; k < 3; k++) {
          const target = soul.x + (k - 1) * 18 + rand(-4, 4);
          const flight = 1.1 + k * 0.12;
          const vx = (target - x0) / flight;
          const vy = (soul.y - (box.y + box.h - 4)) / flight - 0.5 * 120 * flight;
          bullets.push(new Shot({ x: x0, y: box.y + box.h - 4 - k * 6, vx, vy, gravity: 120, warn: 0.35, art: 'gustPebble', life: 2.6 }));
        }
        throws++;
      },
    };
  },
};

// Aimed pebbles on top (snipes.js), so riding the gust to one wall never quite works.
GUSTLING_ATTACKS.gustBlow = withSnipes(GUSTLING_ATTACKS.gustBlow, { art: 'gustPebble', count: 3, first: 1.2, every: 1.6, lead: ['mean', 0.9, 0.5], until: 6.2 });
GUSTLING_ATTACKS.gustSpiral = withSnipes(GUSTLING_ATTACKS.gustSpiral, { art: 'gustPebble', count: 4, first: 0.9, every: 1.3, lead: [0.9, 'mean', 0.4, 'mean'], until: 6.2 });
