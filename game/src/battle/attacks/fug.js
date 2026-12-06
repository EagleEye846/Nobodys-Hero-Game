import { defineBulletArt } from '../projectiles.js';
import { withSnipes } from './snipes.js';

// (draft, 24 Nov 2026) The Fug's attacks. A creature of smoke that drifted down into the Flint Pits a
// hundred years ago and has been trapped there since, with a cough it can't get rid of. Everything it throws
// is smoke and soot: rings of smoke that tighten round you; a cough that blasts soot right across the box;
// the box filling with smoke from the edges in, so all you can see is a pocket of air round you that drifts
// after you; and, in the smoke, eyes that open and spit sparks. It hangs to the right of the box.

const SMOKE = {
  k: '#0c0a0a', d: '#24201e', D: '#3a3532', g: '#5a5450', G: '#7e7770', w: '#a8a29a', W: '#c9c4bc',
  e: '#ff9a40', E: '#ffd070', r: '#c84a14',
};

// A puff of smoke, curling.
defineBulletArt('fugPuff', { frames: [['.gG.', 'gwGg', 'GGgD', '.Dg.'], ['.Gg.', 'gGwG', 'DgGg', '.gD.']], palette: SMOKE, radius: 1.9, frameSeconds: 0.12 });
// A clot of soot, coughed up: black, with a red spark in it.
defineBulletArt('fugSoot', { frames: [['.dk.', 'dDrd', 'kdDk', '.kd.'], ['.kd.', 'drDd', 'dDdk', '.dk.']], palette: SMOKE, radius: 2, frameSeconds: 0.09 });
// The smoke filling the box (only where there's no air left).
defineBulletArt('fugFog', { frames: [['DgDgD', 'gDGDg', 'DGDGD', 'gDGDg', 'DgDgD']], palette: SMOKE, radius: 2.2 });
// An eye opening in the smoke (harmless): two embers, and the spark it spits.
defineBulletArt('fugEye', { frames: [['.....', 'D...D', '.....'], ['DE.ED', 'De.eD', '.D.D.'], ['DEeED', 'DeEeD', '.DDD.']], palette: SMOKE, radius: 1, frameSeconds: 0.12 });
defineBulletArt('fugSpark', { frames: [['.E.', 'EeE', '.E.'], ['.e.', 'eEe', '.e.']], palette: SMOKE, radius: 1.4, frameSeconds: 0.06 });

export const FUG_ATTACKS = {
  // Rings: a ring of smoke puffs forms round where you are and tightens, with one gap in it; slip out
  // through the gap. Then another, round where you've gone, the gap somewhere else. They come quicker.
  fugRings(box, density, { Shot, rand }) {
    let t = 0;
    let rings = 0;
    return {
      duration: 7.8,
      update: (dt, bullets, soul) => {
        t += dt;
        if (rings >= 7 || t < 0.3 + rings * (rings < 3 ? 1.25 : 0.95)) return;
        const cx = soul.x + rand(-6, 6);
        const cy = soul.y + rand(-6, 6);
        const n = 16;
        const r = 40;
        const gap = Math.floor(rand(0, n));
        for (let i = 0; i < n; i++) {
          if (i === gap || i === (gap + 1) % n) continue;
          const a = (i / n) * Math.PI * 2;
          // Straight in towards the middle, slowing as it closes.
          bullets.push(new Shot({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, vx: -Math.cos(a) * 42, vy: -Math.sin(a) * 42, accel: -26, warn: 0.42, art: 'fugPuff', life: 1.6 }));
        }
        rings++;
      },
    };
  },

  // Cough: it draws in, and in, and coughs: a blast of soot across the whole box from the right, in a wide
  // band with only a gap above or below. A tickle of harmless smoke first shows where the band will be.
  fugCough(box, density, { Shot, rand }) {
    let t = 0;
    let coughs = 0;
    let next = 0.5;
    let band = null;
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        t += dt;
        if (!band && coughs < 5 && t >= next) {
          // The band covers most of the box; the gap is the other side from you, a bit.
          const top = soul.y < box.y + box.h / 2;
          band = { from: top ? box.y + box.h * 0.42 : box.y, to: top ? box.y + box.h : box.y + box.h * 0.58, at: t };
          for (let y = band.from + 3; y < band.to; y += 9) bullets.push(new Shot({ x: box.x + box.w - 3, y, harmless: true, life: 0.5, art: 'fugPuff' }));
        }
        if (band && t - band.at >= 0.6) {
          for (let y = band.from + 2; y < band.to - 1; y += 6.5) {
            bullets.push(new Shot({ x: box.x + box.w + 6, y: y + rand(-1, 1), vx: -(112 + rand(0, 16)), vy: rand(-6, 6), art: 'fugSoot', life: 2 }));
          }
          // Shreds of it go wild.
          for (let k = 0; k < 3; k++) bullets.push(new Shot({ x: box.x + box.w + 4, y: rand(box.y + 4, box.y + box.h - 4), vx: -70, vy: rand(-30, 30), art: 'fugPuff', life: 2.2 }));
          band = null;
          coughs++;
          next = t + 0.85;
        }
      },
    };
  },

  // Fill: the smoke comes in from every side of the box till there's only a pocket of air round you, and
  // the pocket drifts after you, a little slow, so keep inside it. Eyes open in the smoke round the edge and
  // spit sparks into the pocket.
  fugFill(box, density, { Shot, rand }) {
    let t = 0;
    let made = false;
    const fog = [];
    const air = { x: box.x + box.w / 2, y: box.y + box.h / 2, r: 60 };
    let eyes = 0;
    // Smoke that is only there (seen and solid) outside the pocket of air.
    class Fog extends Shot {
      get active() { return this.on && super.active; }
      draw(ctx) { if (this.on) super.draw(ctx); }
    }
    return {
      duration: 8.4,
      update: (dt, bullets, soul) => {
        t += dt;
        if (!made) {
          made = true;
          for (let y = box.y + 3; y < box.y + box.h; y += 6) {
            for (let x = box.x + 3; x < box.x + box.w; x += 6) {
              const f = new Fog({ x, y, art: 'fugFog', bounce: true, life: 8.2 });
              f.on = false;
              fog.push(f);
              bullets.push(f);
            }
          }
          air.x = soul.x;
          air.y = soul.y;
        }
        // The pocket shrinks to its size over the first two seconds, and opens again at the end.
        const want = t < 2.2 ? 60 - (60 - 19) * (t / 2.2) : t > 7.6 ? 19 + (t - 7.6) * 60 : 19;
        air.r = want;
        // It drifts after you, a little slow.
        const k = Math.min(1, dt * 1.9);
        air.x += (soul.x - air.x) * k;
        air.y += (soul.y - air.y) * k;
        for (const f of fog) f.on = Math.hypot(f.x - air.x, f.y - air.y) > air.r;
        // Eyes in the smoke: open, look, and spit a spark into the pocket.
        if (t > 2.2 && t < 7.2 && eyes < 7 && t >= 2.2 + eyes * 0.72) {
          const side = eyes % 4;
          const x = side === 0 ? box.x + 6 : side === 1 ? box.x + box.w - 6 : rand(box.x + 8, box.x + box.w - 8);
          const y = side === 2 ? box.y + 5 : side === 3 ? box.y + box.h - 5 : rand(box.y + 8, box.y + box.h - 8);
          bullets.push(new Shot({ x, y, harmless: true, life: 0.7, art: 'fugEye' }));
          const a = Math.atan2(air.y - y, air.x - x);
          bullets.push(new Shot({ x, y, vx: Math.cos(a) * 64, vy: Math.sin(a) * 64, warn: 0.5, art: 'fugSpark', life: 2 }));
          eyes++;
        }
      },
    };
  },

  // Eyes: the Fug spreads itself thin round the box, and its eyes open here and there in the smoke, two
  // at once, look at you, and spit a short burst of sparks. Puffs drift across between them.
  fugEyes(box, density, { Shot, rand }) {
    let t = 0;
    let opened = 0;
    let nextPuff = 0.4;
    return {
      duration: 7.6,
      update: (dt, bullets, soul) => {
        t += dt;
        if (t >= nextPuff && t < 7.2) {
          nextPuff = t + 0.4;
          const fromLeft = Math.floor(t * 2.5) % 2 === 0;
          bullets.push(new Shot({ x: fromLeft ? box.x - 4 : box.x + box.w + 4, y: rand(box.y + 4, box.y + box.h - 4), vx: fromLeft ? 30 : -30, vy: rand(-6, 6), art: 'fugPuff', life: 4 }));
        }
        if (opened >= 12 || t < 0.4 + Math.floor(opened / 2) * 1.05) return;
        for (let k = 0; k < 2; k++) {
          const a0 = rand(0, Math.PI * 2);
          const x = box.x + box.w / 2 + Math.cos(a0) * (box.w / 2 - 6);
          const y = box.y + box.h / 2 + Math.sin(a0) * (box.h / 2 - 6);
          bullets.push(new Shot({ x, y, harmless: true, life: 0.9, art: 'fugEye' }));
          const aim = Math.atan2(soul.y - y, soul.x - x);
          for (let s = 0; s < 3; s++) {
            const a = aim + (s - 1) * 0.22;
            bullets.push(new Shot({ x, y, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, warn: 0.55 + s * 0.08, art: 'fugSpark', life: 2.2 }));
          }
          opened++;
        }
      },
    };
  },
};

// A few aimed soot clots on top of the rings and the eyes (snipes.js).
FUG_ATTACKS.fugRings = withSnipes(FUG_ATTACKS.fugRings, { art: 'fugSoot', count: 3, first: 1.5, every: 1.8, lead: ['mean', 0.9, 0.5], until: 6.8 });
