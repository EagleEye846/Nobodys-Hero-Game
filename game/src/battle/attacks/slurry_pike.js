import { defineBulletArt } from '../projectiles.js';
import { withSnipes } from './snipes.js';

// (draft, 24 Nov 2026) The Slurry Pike's attacks. It is a pike made of the grey river, and every attack is
// the river or its teeth: it leaps across the box in long arcs, shedding slurry that splashes into rings
// where it lands; a silt cloud rolls in and hides it, and out of the murk its jaws snap shut in a line of
// teeth across where you are; it stirs the ash on the water into a whirl that goes round and round the box
// and closes in; and it circles under you, only its fin showing, then comes straight up, jaws first.

const PK = {
  k: '#14120f', d: '#2e2b27', b: '#423e39', g: '#55514b', G: '#6c675f', l: '#8a857d', L: '#b4aea6',
  w: '#d8d4cc', e: '#c8ccc8', t: '#e8e4dc', s: '#6e6a63',
};

// The pike itself in mid-leap, drawn heading right (it turns with its flight).
defineBulletArt('pikeLeaper', {
  frames: [
    ['..bbb.......', '.bgggbb.....', 'bgGggggbbb.d', 'gGlGGggggbdd', '.GlGGgggbb.d', '..ttt.......'],
    ['..bbb.......', '.bgggbb....d', 'bgGggggbbbd.', 'gGlGGggggbd.', '.GlGGgggbb.d', '...tt.......'],
  ],
  palette: PK,
  radius: 4.2,
  rotate: true,
  frameSeconds: 0.09,
});

// A gob of slurry flung off it, and the droplets of a splash.
defineBulletArt('pikeGob', { frames: [['.lG.', 'lGgb', 'Ggbb', '.bb.'], ['.Gl.', 'Gggb', 'lgbb', '.bb.']], palette: PK, radius: 1.9, frameSeconds: 0.1 });
defineBulletArt('pikeDrop', { frames: [['.L.', 'lGl', '.g.'], ['.l.', 'LGl', '.g.']], palette: PK, radius: 1.4, frameSeconds: 0.08 });

// The silt cloud (harmless murk), in two puffs.
defineBulletArt('pikeSilt', {
  frames: [
    ['...sss....', '.ssGGGss..', 'sGGGsGGGs.', 'sGsGGGsGGs', '.sGGGGGss.', '..ssss....'],
    ['....sss...', '..ssGGGss.', '.sGGGsGGGs', 'sGGsGGGsGs', '.ssGGGGs..', '...sss....'],
  ],
  palette: PK,
  radius: 1,
  frameSeconds: 0.3,
  rim: false,
});

// A tooth, a needle, pointing the way it bites.
defineBulletArt('pikeTooth', { frames: [['tw..', 'wtwt', 'tw..']], palette: PK, radius: 1.6, rotate: true });

// The glint where the jaws will close (harmless).
defineBulletArt('pikeGlint', { frames: [['.w.', 'wtw', '.w.'], ['...', '.w.', '...']], palette: PK, radius: 1, frameSeconds: 0.08, rim: false });

// A flake of ash off the water, curling.
defineBulletArt('pikeFlake', { frames: [['Ll.', '.lL'], ['.L.', 'lLl'], ['.lL', 'Ll.']], palette: PK, radius: 1.5, frameSeconds: 0.12 });

// Its fin cutting the surface (harmless), and the jaw coming straight up.
defineBulletArt('pikeFin', { frames: [['..d..', '.dbd.', 'dbgbd'], ['..d..', '.dbd.', 'gbgbg']], palette: PK, radius: 1, frameSeconds: 0.15, rim: false });
defineBulletArt('pikeJaw', {
  frames: [['t.t.t.t', 'gtgtgtg', 'ggGlGgg', '.gGGGg.', '..ggg..']],
  palette: PK,
  radius: 3.4,
});

export const SLURRY_PIKE_ATTACKS = {
  // Leap: it comes out of one side of the box and leaps across in a long arc, shedding gobs of slurry as it
  // goes; where it comes down, a splash of droplets rings out. Five leaps, from either side by turns, each
  // aimed a little over where you were.
  pikeLeap(box, density, { Shot, rand }) {
    let t = 0;
    let leaps = 0;
    const leapers = [];
    return {
      duration: 7.6,
      update: (dt, bullets, soul) => {
        t += dt;
        const real = dt / density;
        if (leaps < 6 && t >= 0.2 + leaps * 1.08) {
          const fromLeft = leaps % 2 === 1;
          const x = fromLeft ? box.x - 6 : box.x + box.w + 6;
          const y = box.y + box.h - 4;
          const land = Math.max(box.x + 10, Math.min(box.x + box.w - 10, soul.x + rand(-14, 14)));
          const span = land - x;
          const flight = 1.15;
          const peak = rand(box.h * 0.7, box.h * 0.95);
          const p = new Shot({ x, y, warn: 0.35, art: 'pikeLeaper', life: flight + 0.05 });
          leapers.push({ p, x0: x, y0: y, span, flight, peak, at: 0, gob: 0, splashed: false });
          bullets.push(p);
          leaps++;
        }
        for (const L of leapers) {
          if (L.p.age < L.p.warn || L.splashed) continue;
          L.at += real;
          const k = Math.min(1, L.at / L.flight);
          const nx = L.x0 + L.span * k;
          const ny = L.y0 - L.peak * 4 * k * (1 - k);
          L.p.angle = Math.atan2(ny - L.p.y, nx - L.p.x);
          L.p.x = nx;
          L.p.y = ny;
          L.gob += real;
          if (L.gob > 0.2 && k < 0.9) {
            L.gob = 0;
            bullets.push(new Shot({ x: nx, y: ny, vx: rand(-8, 8), vy: 10, gravity: 70, art: 'pikeGob', life: 1.6 }));
          }
          if (k >= 1) {
            L.splashed = true;
            const spin = rand(0, 1);
            for (let i = 0; i < 7; i++) {
              const a = Math.PI + (i / 6) * Math.PI + spin * 0.2;
              bullets.push(new Shot({ x: nx, y: box.y + box.h - 3, vx: Math.cos(a) * 34, vy: Math.sin(a) * 34, art: 'pikeDrop', life: 1.4 }));
            }
          }
        }
      },
    };
  },

  // Silt: a cloud of silt rolls in over the box and hides everything in murk; out of it, a glint, and the
  // pike's jaws snap shut in a line across the box where you are, a row of teeth meeting from both sides.
  // Across, then up and down, by turns: five bites.
  pikeSilt(box, density, { Shot, rand }) {
    let t = 0;
    let bites = 0;
    let clouds = 0;
    return {
      duration: 7.4,
      update: (dt, bullets, soul) => {
        t += dt;
        if (clouds < 6 && t >= clouds * 0.5) {
          const y = box.y + rand(8, box.h - 8);
          bullets.push(new Shot({ x: box.x + box.w + 12, y, vx: -rand(22, 30), harmless: true, art: 'pikeSilt', life: 7 }));
          clouds++;
        }
        if (bites < 6 && t >= 0.8 + bites * 1.04) {
          const across = bites % 2 === 0;
          const gap = rand(-6, 6);
          if (across) {
            const y = soul.y + gap;
            bullets.push(new Shot({ x: soul.x, y, harmless: true, art: 'pikeGlint', life: 0.5 }));
            for (let i = 0; i < 6; i++) {
              const off = (i - 2.5) * 7;
              bullets.push(new Shot({ x: box.x - 4, y: y + off * 0.2 - 3, vx: 95, warn: 0.6, art: 'pikeTooth', life: 2.2, angle: 0 }));
              bullets.push(new Shot({ x: box.x + box.w + 4, y: y + off * 0.2 + 3, vx: -95, warn: 0.6, art: 'pikeTooth', life: 2.2, angle: Math.PI }));
            }
          } else {
            const x = soul.x + gap;
            bullets.push(new Shot({ x, y: soul.y, harmless: true, art: 'pikeGlint', life: 0.5 }));
            for (let i = 0; i < 4; i++) {
              bullets.push(new Shot({ x: x - 3 + i * 2, y: box.y - 4, vy: 85, warn: 0.6 + i * 0.05, art: 'pikeTooth', life: 2.2, angle: Math.PI / 2 }));
              bullets.push(new Shot({ x: x + 3 - i * 2, y: box.y + box.h + 4, vy: -85, warn: 0.6 + i * 0.05, art: 'pikeTooth', life: 2.2, angle: -Math.PI / 2 }));
            }
          }
          bites++;
        }
      },
    };
  },

  // Whirl: it swims round and round under the box, and the ash on the water goes round with it: a ring of
  // flakes circling the middle, with a gap in it, that tightens in and swells out again, turning all the
  // while. A second ring, the other way round, joins it.
  pikeWhirl(box, density, { Shot }) {
    let t = 0;
    const flakes = [];
    let made = 0;
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const reach = Math.hypot(box.w, box.h) / 2 + 6;
    return {
      duration: 7.8,
      update: (dt, bullets) => {
        t += dt;
        const real = dt / density;
        if (made < 3 && t >= 0.2 + made * 1.3) {
          const n = 18;
          const gapAt = made * 7 + 3;
          for (let i = 0; i < n; i++) {
            if (Math.abs(i - gapAt) <= 1) continue;
            const f = new Shot({ x: cx, y: cy, warn: 0.5, art: 'pikeFlake', life: 7.4 - made * 2.6 });
            f.ang = (i / n) * Math.PI * 2;
            f.ring = made;
            flakes.push(f);
            bullets.push(f);
          }
          made++;
        }
        for (const f of flakes) {
          if (f.age < f.warn) { f.x = cx + Math.cos(f.ang) * reach; f.y = cy + Math.sin(f.ang) * reach * 0.8; continue; }
          const live = f.age - f.warn;
          f.ang += (f.ring ? -1 : 1) * 1.05 * real;
          // In from the edge, then breathing in and out.
          const r = reach * (live < 1.2 ? 1 - 0.55 * (live / 1.2) : 0.45 + 0.22 * Math.sin((live - 1.2) * 1.6));
          f.x = cx + Math.cos(f.ang) * r;
          f.y = cy + Math.sin(f.ang) * r * 0.8;
        }
      },
    };
  },

  // Under: it circles under you, only its fin showing above the slurry, closing in; then the fin stops, and
  // the jaw comes straight up where it was, with a spray of droplets out of either side. Four times.
  pikeUnder(box, density, { Shot, rand }) {
    let t = 0;
    let goes = 0;
    const fins = [];
    return {
      duration: 7.2,
      update: (dt, bullets, soul) => {
        t += dt;
        const real = dt / density;
        if (goes < 5 && t >= 0.2 + goes * 1.275) {
          const a = rand(0, Math.PI * 2);
          const fin = new Shot({ x: soul.x + Math.cos(a) * 40, y: soul.y + Math.sin(a) * 30, harmless: true, art: 'pikeFin', life: 1.2 });
          fins.push({ fin, a, at: 0, done: false });
          bullets.push(fin);
          goes++;
        }
        for (const F of fins) {
          if (F.done) continue;
          F.at += real;
          if (F.at < 1.0) {
            F.a += 3.2 * real;
            const r = 40 - 26 * F.at;
            F.fin.x = Math.max(box.x + 4, Math.min(box.x + box.w - 4, soul.x + Math.cos(F.a) * r));
            F.fin.y = Math.max(box.y + 4, Math.min(box.y + box.h - 4, soul.y + Math.sin(F.a) * r * 0.75));
          } else if (F.at >= 1.25) {
            F.done = true;
            bullets.push(new Shot({ x: F.fin.x, y: F.fin.y + 6, vy: -70, art: 'pikeJaw', life: 1.4 }));
            for (let i = 0; i < 6; i++) {
              const side = i % 2 ? 1 : -1;
              bullets.push(new Shot({ x: F.fin.x, y: F.fin.y, vx: side * rand(26, 46), vy: -rand(20, 50), gravity: 90, art: 'pikeDrop', life: 1.5 }));
            }
          }
        }
      },
    };
  },
};

// (draft) Gobs flicked off it on top of the whirl (see snipes.js), so standing still in the eye never works.
SLURRY_PIKE_ATTACKS.pikeWhirl = withSnipes(SLURRY_PIKE_ATTACKS.pikeWhirl, { art: 'pikeGob', count: 4, first: 1.6, every: 1.3, lead: ['mean', 0.9, 'mean', 0.5], until: 7.0 });
