import { defineBulletArt } from '../projectiles.js';
import { Ember } from '../burn.js';

// (draft) The Peatstack's attacks. It is a stack of peat turfs that has been
// smouldering inside since the heath burned, and it fights with what it is:
// turfs off its top that drop into the box and stack up on the floor where
// they land, smoke rings blown across the box (the hole in each is beside
// you, not on you), the fire under the ground showing as cracks that split
// the box and spit sparks out of their ends, and sparks thrown up out of its
// top that come down in arcs. It stands to the right of the box.

const PEAT = {
  k: '#100b09', d: '#2a1c14', p: '#5a3e28', P: '#7c5a3c', h: '#a07c54',
  e: '#ff8c1a', E: '#ffd25e', r: '#a8401a', y: '#fff4c8', g: '#8d8781', G: '#b4aea6', w: '#d8d2c8',
};

// A cut turf of peat, dark brown, a glowing crack in it.
defineBulletArt('peatTurf', {
  frames: [['PhPPhPPPh', 'pPpprpPpp', 'ppdppppdp', 'dpppdppdd']],
  palette: PEAT,
  radius: 4,
  hitbox: { w: 9, h: 4 },
});

// A puff of peat smoke, one of a ring's.
defineBulletArt('peatPuff', {
  frames: [['.GG.', 'GwGg', 'gGgg', '.gg.'], ['.Gg.', 'GGwg', 'gGGg', '.gg.']],
  palette: PEAT,
  radius: 1.8,
  frameSeconds: 0.25,
});

// A spark thrown up out of its top.
defineBulletArt('peatSpark', {
  frames: [['.E.', 'EyE', '.e.'], ['.e.', 'eEe', '.r.']],
  palette: PEAT,
  radius: 1.5,
  frameSeconds: 0.07,
});

// Ash trickling where a turf is about to drop (harmless).
defineBulletArt('peatGrain', { frames: [['g', 'G']], palette: PEAT, radius: 0.5, rim: false });

// Where a spark will come down (harmless): a little ring of red.
defineBulletArt('peatMark', {
  frames: [['.r.', 'r.r', '.r.'], ['r.r', '...', 'r.r']],
  palette: PEAT,
  radius: 1,
  frameSeconds: 0.1,
  rim: false,
});

export const PEATSTACK_ATTACKS = {
  // Turfs: ash trickles down over a column, and a turf drops there and lands
  // on the floor of the box, or on the turf already there, three high at the
  // most. Three columns at a time, one over you. The stacks stand a while.
  peatTurfs(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let waves = 0;
    const cols = 8;
    const cw = box.w / cols;
    const height = Array(cols).fill(0);
    const turfs = [];
    const due = [];
    let real = 0;
    return {
      duration: 6.8,
      update: (dt, bullets, soul) => {
        t += dt;
        real += dt / density;
        if (waves < 9 && t >= 0.2 + waves * 1.05) {
          const here = clamp(Math.floor((soul.x - box.x) / cw), 0, cols - 1);
          const picks = [here];
          while (picks.length < 3) {
            const c = Math.floor(rand(0, cols));
            if (!picks.includes(c) && height[c] < 3) picks.push(c);
          }
          for (const c of picks) {
            if (height[c] >= 3) continue;
            const x = box.x + cw * (c + 0.5);
            bullets.push(new Shot({ x, y: box.y + 1, vy: 20, harmless: true, life: 0.55, art: 'peatGrain' }));
            due.push({ at: real + 0.55, c, x });
          }
          waves++;
        }
        for (const d of due) {
          if (d.done || real < d.at) continue;
          d.done = true;
          const turf = new Shot({ x: d.x, y: box.y - 4, vy: 74, art: 'peatTurf', life: 6 });
          turf.col = d.c;
          turfs.push(turf);
          bullets.push(turf);
        }
        for (const turf of turfs) {
          if (turf.landed) continue;
          const floor = box.y + box.h - 2 - height[turf.col] * 4.5;
          if (turf.y >= floor) {
            turf.landed = true;
            turf.y = floor;
            turf.vy = 0;
            height[turf.col]++;
            // It stands two seconds and a bit, then crumbles; the column comes down with it.
            turf.life = turf.age + 2.2;
            const col = turf.col;
            turf.crumble = () => { height[col] = Math.max(0, height[col] - 1); };
          }
        }
        for (const turf of turfs) {
          if (turf.landed && !turf.gone && turf.age >= turf.life) { turf.gone = true; turf.crumble(); }
        }
      },
    };
  },

  // Rings: it blows smoke rings across the box from the right, one after
  // another; each grows as it comes, and its hole is a little above or below
  // you, so you have to go to the hole.
  peatRings(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let blown = 0;
    const rings = [];
    return {
      duration: 7.0,
      update: (dt, bullets, soul) => {
        t += dt;
        const real = dt / density;
        if (blown < 6 && t >= 0.2 + blown * 1.65) {
          const off = (blown % 2 ? 1 : -1) * rand(12, 18);
          const cy = clamp(soul.y + off, box.y + 10, box.y + box.h - 10);
          const n = 16;
          const puffs = [];
          for (let i = 0; i < n; i++) {
            const p = new Shot({ x: box.x + box.w + 8, y: cy, warn: 0.45, art: 'peatPuff', life: 4 });
            p.a = (i / n) * Math.PI * 2;
            puffs.push(p);
            bullets.push(p);
          }
          rings.push({ x: box.x + box.w + 8, cy, r: 5, puffs, at: 0 });
          blown++;
        }
        for (const ring of rings) {
          ring.at += real;
          if (ring.at < 0.45) continue;
          ring.x -= 34 * real;
          ring.r = Math.min(24, ring.r + 12 * real);
          const turn = ring.at * 0.8;
          for (const p of ring.puffs) {
            p.x = ring.x + Math.cos(p.a + turn) * ring.r * 0.55;
            p.y = ring.cy + Math.sin(p.a + turn) * ring.r;
          }
        }
      },
    };
  },

  // Cracks: the fire under the ground shows through. A crack glows faint
  // across the box, then splits open, hot, and spits sparks out of both its
  // ends. Two at a time, crossing: one through where you stand, one beside it.
  peatCracks(box, density, { Line, Shot, rand }) {
    let t = 0;
    let waves = 0;
    const cracks = [];
    return {
      duration: 6.8,
      update: (dt, bullets, soul) => {
        t += dt;
        const real = dt / density;
        if (waves < 6 && t >= 0.2 + waves * 1.7) {
          const base = rand(0, Math.PI);
          for (const turn of [0, Math.PI / 2 + rand(-0.3, 0.3)]) {
            const a = base + turn;
            // The first straight through where you are; the second across it, a little off to one side.
            const side = turn === 0 ? 0 : Math.random() < 0.5 ? -1 : 1;
            const px = soul.x + Math.cos(a + Math.PI / 2) * 9 * side;
            const py = soul.y + Math.sin(a + Math.PI / 2) * 9 * side;
            const L = 130;
            const x = px - Math.cos(a) * L / 2;
            const y = py - Math.sin(a) * L / 2;
            const warn = 0.7;
            bullets.push(new Line({ x, y, angle: a, length: L, thickness: 3, warn, life: 0.55, color: '#ff8c1a', glow: '#ffd25e' }));
            cracks.push({ x, y, a, L, at: 0, warn, done: false });
          }
          waves++;
        }
        for (const c of cracks) {
          c.at += real;
          if (c.done || c.at < c.warn) continue;
          c.done = true;
          // Sparks out of the ends that are inside the box, back along the crack and off it.
          for (const [ex, ey, dir] of [[c.x, c.y, 1], [c.x + Math.cos(c.a) * c.L, c.y + Math.sin(c.a) * c.L, -1]]) {
            const cx = Math.min(Math.max(ex, box.x + 2), box.x + box.w - 2);
            const cy = Math.min(Math.max(ey, box.y + 2), box.y + box.h - 2);
            for (const s of [-0.5, 0, 0.5]) {
              const sa = c.a + (dir < 0 ? Math.PI : 0) + s;
              bullets.push(new Shot({ x: cx, y: cy, vx: Math.cos(sa) * 50, vy: Math.sin(sa) * 50, art: 'peatSpark', life: 1.6 }));
            }
          }
        }
      },
    };
  },

  // Sparks: its top lifts and sparks fly up out of it and come down over the
  // box in arcs, each burst landing round a spot marked first (near you, or
  // where you are heading).
  peatSparks(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let bursts = 0;
    const pending = [];
    const heading = { x: 0, y: 0 };
    let seen = null;
    const FLIGHT = 0.7;
    const GRAV = 140;
    // (draft) Where every other burst comes down, a live ember is left smouldering (src/battle/burn.js).
    const landings = [];
    return {
      duration: 6.8,
      update: (dt, bullets, soul) => {
        t += dt;
        for (const p of pending.splice(0)) { p.shot.vx = p.vx; p.shot.vy = p.vy; }
        for (const l of landings) {
          if (l.done || l.shot.age < l.shot.warn + l.flight) continue;
          l.done = true;
          bullets.push(new Ember({ x: l.x, y: l.y }));
        }
        if (seen && dt > 0) {
          heading.x = heading.x * 0.85 + ((soul.x - seen.x) / dt) * 0.15;
          heading.y = heading.y * 0.85 + ((soul.y - seen.y) / dt) * 0.15;
        }
        seen = { x: soul.x, y: soul.y };
        if (bursts < 9 && t >= 0.25 + bursts * 1.1) {
          const lead = bursts % 2 ? 0.5 * density : 0;
          const tx = clamp(soul.x + heading.x * lead, box.x + 6, box.x + box.w - 6);
          const ty = clamp(soul.y + heading.y * lead, box.y + 6, box.y + box.h - 6);
          bullets.push(new Shot({ x: tx, y: ty, harmless: true, life: 0.55 + FLIGHT, art: 'peatMark' }));
          const x0 = box.x + box.w + 14;
          const y0 = box.y - 10;
          for (let k = 0; k < 6; k++) {
            const ox = k === 0 ? 0 : rand(-14, 14);
            const oy = k === 0 ? 0 : rand(-14, 14);
            const f = FLIGHT * rand(0.9, 1.1);
            const spark = new Shot({ x: x0, y: y0, warn: 0.55, art: 'peatSpark', life: f + 1.2, gravity: GRAV });
            spark.burns = true; // (draft) a spark from the smouldering peat sets you burning
            pending.push({ shot: spark, vx: (tx + ox - x0) / f, vy: (ty + oy - y0 - 0.5 * GRAV * f * f) / f });
            if (k === 0 && bursts % 2 === 1) landings.push({ shot: spark, flight: f, x: tx, y: ty });
            bullets.push(spark);
          }
          bursts++;
        }
      },
    };
  },
};
