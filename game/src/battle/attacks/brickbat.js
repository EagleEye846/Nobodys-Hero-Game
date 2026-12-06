import { defineBulletArt } from '../projectiles.js';
import { withSnipes } from './snipes.js';

// (draft, 24 Nov 2026) The Brickbat's attacks. It is a proud living brick off the Kilnworks' stacks, and
// everything it throws is the builder's trade: whole walls of bricks laid in the air and thrown across
// the box, each with one gap left (it is very proud of its walls, and leaves the gap so you can admire
// them from the other side); mortar slapped down off a trowel, that sits on the floor of the box a
// moment before it goes off; a chimney stack built course by course at one side of the box that leans,
// and topples right across it; and a hod tipped over the top, bricks coming down in columns. It
// floats to the right of the box.

const BRK = {
  k: '#140c0a', d: '#4a1e14', r: '#7e3426', R: '#a2462f', h: '#c4644a', H: '#e08a6a',
  m: '#8a857e', M: '#b4aea6', w: '#fff4e0', s: '#5e5a55',
};

// A brick, long way across, its frog on top.
defineBulletArt('brkBrick', {
  frames: [['HHhHHHh', 'RRRrRRR', 'RRRRRrR', 'ddddddd']],
  palette: BRK,
  radius: 2.6,
  hitbox: { w: 7, h: 4 },
});

// A brick end-on, falling (a hod's worth).
defineBulletArt('brkEnd', {
  frames: [['HhH', 'RRR', 'RrR', 'RRR', 'ddd'], ['hHh', 'RRR', 'RRr', 'RRR', 'ddd']],
  palette: BRK,
  radius: 1.8,
  frameSeconds: 0.12,
});

// A lump of mortar on its way down, wet and grey.
defineBulletArt('brkMortar', {
  frames: [['.MM.', 'MmmM', 'mmms', '.ss.'], ['.MM.', 'MmMm', 'mmms', '.ss.']],
  palette: BRK,
  radius: 1.9,
  frameSeconds: 0.1,
});

// Mortar splatted on the floor of the box: it sits there, setting.
defineBulletArt('brkSplat', {
  frames: [['..M.M..', '.MmmmM.', 'MmmsmmM', '.msmms.', '..s.s..'], ['.M...M.', '.MmmmM.', 'MmmmsmM', '.mmsms.', '..s.s..']],
  palette: BRK,
  radius: 2.8,
  frameSeconds: 0.25,
});

// Where the mortar will land, or a brick will come in (harmless): a chalk line of a builder's mark.
defineBulletArt('brkMark', {
  frames: [['M.M.M', '.....', 'M...M'], ['.M.M.', 'M...M', '.....']],
  palette: BRK,
  radius: 1,
  frameSeconds: 0.12,
  rim: false,
});

// A brick spinning end over end (a chimney coming down).
defineBulletArt('brkTumble', {
  frames: [['HHhHH', 'RRRrR', 'ddddd']],
  palette: BRK,
  radius: 2.2,
  spin: 9,
});

export const BRICKBAT_ATTACKS = {
  // Walls: it lays a wall of bricks in the air at the right of the box, one course above the
  // next, with one gap a brick wide; then the whole wall comes across at you. Seven walls, the gap
  // never quite where the last one was, every third one from the left instead.
  brkWall(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let walls = 0;
    let lastGap = -1;
    return {
      duration: 7.6,
      update: (dt, bullets, soul) => {
        t += dt;
        if (walls >= 7 || t < 0.25 + walls * 1.0) return;
        const rows = 8;
        const rowH = box.h / rows;
        // The gap: near you, but moved off where you are, and not where it was last time.
        let gap = clamp(Math.floor((soul.y - box.y) / rowH) + (Math.random() < 0.5 ? -2 : 2), 0, rows - 1);
        if (gap === lastGap) gap = (gap + 3) % rows;
        lastGap = gap;
        const fromLeft = walls % 3 === 2;
        const x = fromLeft ? box.x - 8 : box.x + box.w + 8;
        const speed = (fromLeft ? 1 : -1) * rand(58, 66);
        for (let r = 0; r < rows; r++) {
          if (r === gap) continue;
          const y = box.y + rowH * (r + 0.5);
          // Bond: every other course set half a brick on.
          const off = (r % 2) * 4 * (fromLeft ? -1 : 1);
          bullets.push(new Shot({ x: x + off, y, vx: speed, vy: 0, warn: 0.45, art: 'brkBrick', life: 3.4, angle: 0 }));
        }
        walls++;
      },
    };
  },

  // Mortar: it slaps mortar off a trowel in lumps that arc over the box and splat on its floor where
  // a mark shows; a splat sits there setting for a moment (don't stand in it), then dries to nothing.
  // The lumps come two by two, one at you, one off to the side.
  brkMortar(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let slaps = 0;
    const lumps = [];
    return {
      duration: 7.2,
      update: (dt, bullets, soul) => {
        t += dt;
        if (slaps < 10 && t >= 0.2 + slaps * 0.62) {
          for (let k = 0; k < 2; k++) {
            const tx = k === 0 ? clamp(soul.x + rand(-6, 6), box.x + 8, box.x + box.w - 8) : rand(box.x + 10, box.x + box.w - 10);
            const ty = k === 0 ? clamp(soul.y + rand(-6, 6), box.y + 8, box.y + box.h - 8) : rand(box.y + 10, box.y + box.h - 10);
            const flight = 0.9;
            const x0 = box.x + box.w + 10;
            const y0 = box.y - 6;
            const g = 160;
            bullets.push(new Shot({ x: tx, y: ty, harmless: true, life: flight + 0.1, art: 'brkMark' }));
            const lump = new Shot({ x: x0, y: y0, vx: (tx - x0) / flight, vy: (ty - y0) / flight - (g * flight) / 2, gravity: g, art: 'brkMortar', life: flight });
            lump.lands = { x: tx, y: ty };
            lumps.push(lump);
            bullets.push(lump);
          }
          slaps++;
        }
        for (const lump of lumps) {
          if (lump.splatted || lump.age < lump.life) continue;
          lump.splatted = true;
          bullets.push(new Shot({ x: lump.lands.x, y: lump.lands.y, art: 'brkSplat', life: 1.5 }));
        }
      },
    };
  },

  // Chimney: it builds a chimney stack up one side of the box, a brick at a time from the floor
  // (you can see it going up), and when it's as tall as the box it leans and topples right across:
  // its bricks tumble out along the way it falls, one after another. Then another, from the other side.
  brkChimney(box, density, { Shot, rand }) {
    let t = 0;
    let stacks = 0;
    let building = null;
    return {
      duration: 8.2,
      update: (dt, bullets, soul) => {
        t += dt;
        if (!building && stacks < 4 && t >= 0.2 + stacks * 2.0) {
          const left = stacks % 2 === 1;
          building = { left, laid: 0, x: left ? box.x + 5 : box.x + box.w - 5, bricks: [], next: t };
          stacks++;
        }
        if (!building) return;
        const n = 9;
        if (building.laid < n && t >= building.next) {
          const y = box.y + box.h - 4 - building.laid * (box.h - 8) / (n - 1);
          const b = new Shot({ x: building.x, y, harmless: true, art: 'brkBrick', life: 2, angle: 0 });
          building.bricks.push(b);
          bullets.push(b);
          building.laid++;
          building.next = t + 0.09;
          return;
        }
        if (building.laid >= n && t >= building.next + 0.35) {
          // Over it goes: the bricks fly out across the box, the top ones furthest and fastest.
          const dir = building.left ? 1 : -1;
          // (27 Nov 2026) Two bricks side by side fall short at the foot of the stack (they just drop),
          // a gap to get through: with all nine flying, the spray was close to a wall.
          const gap = 2 + Math.floor(rand(0, 5));
          building.bricks.forEach((b, i) => {
            b.age = b.life;
            if (i === gap || i === gap + 1) return;
            const k = i / (n - 1);
            bullets.push(new Shot({ x: building.x, y: b.y, vx: dir * (30 + k * 70), vy: 18 + k * 30, gravity: 40, art: 'brkTumble', life: 3 }));
          });
          building = null;
        }
      },
    };
  },

  // Hod: it tips a hod of bricks over the top of the box, a few columns at a time, from one side
  // to the other and back: bricks end-on, falling. A column of two stays clear each time, sliding along.
  brkHod(box, density, { Shot, rand }) {
    let t = 0;
    let tips = 0;
    return {
      duration: 7.0,
      update: (dt, bullets) => {
        t += dt;
        if (tips >= 12 || t < 0.2 + tips * 0.55) return;
        const cols = 10;
        const sweep = tips % 12;
        const clear = sweep < 6 ? sweep + 2 : 13 - sweep;
        for (let c = 0; c < cols; c++) {
          if (c === clear || c === clear + 1) continue;
          if ((c + tips) % 2) continue;
          const x = box.x + (box.w * (c + 0.5)) / cols;
          bullets.push(new Shot({ x: x + rand(-2, 2), y: box.y - 4, vx: 0, vy: rand(54, 62), warn: 0.3, art: 'brkEnd', life: 2.6 }));
        }
        tips++;
      },
    };
  },
};

// (draft) A few aimed bricks on top (see snipes.js), so you can't just sit in a wall's gap or a corner.
BRICKBAT_ATTACKS.brkWall = withSnipes(BRICKBAT_ATTACKS.brkWall, { art: 'brkEnd', count: 3, first: 1.4, every: 1.6, lead: ['mean', 0.9, 'mean'], until: 6.2 });
BRICKBAT_ATTACKS.brkHod = withSnipes(BRICKBAT_ATTACKS.brkHod, { art: 'brkEnd', count: 4, first: 0.9, every: 1.3, lead: [0.9, 'mean', 0.4, 'mean'], until: 6.0 });
BRICKBAT_ATTACKS.brkChimney = withSnipes(BRICKBAT_ATTACKS.brkChimney, { art: 'brkEnd', count: 4, first: 1.0, every: 1.6, lead: ['mean', 0.9, 'mean', 0.4], until: 7.0 });
