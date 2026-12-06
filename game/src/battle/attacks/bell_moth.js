import { defineBulletArt } from '../projectiles.js';

// (draft) The Bell Moth's attacks. A moth from Cinderford's bell tower with
// wings shaped like bells, dusted with soot; it rings without a sound. All it
// sends is itself and its belfry: scales off its wings, each a tiny bell,
// fluttering down and swinging as they fall; a silent chime (a bell that
// shows where it will toll, swinging) and then the ring of it spreading out
// as soot, with a gap to slip through; a spiral of soot dust shaken off it,
// turning; and a curtain of its little kin coming down the box (and later
// across it), with a gap in the curtain that moves. It hovers to the right
// of the box.
//
// `update` is given dt times density, so each attack keeps its own real clock
// (`real += dt / density`); new bullets' vx/vy are multiplied by its speed.

const BEL = {
  z: '#6e5432', Z: '#a07c48', q: '#c9a468', r: '#5a3e24', y: '#f4ecd8',
  c: '#2c2826', C: '#4a4440', s: '#7a746c', S: '#a9a49c', F: '#c8c0b0',
};

// A scale off its wing: a tiny bronze bell, its clapper swinging.
defineBulletArt('bmothScale', {
  frames: [['..Z..', '.zZz.', '.zZz.', 'zZqZz', '.r...'], ['..Z..', '.zZz.', '.zZz.', 'zZqZz', '...r.']],
  palette: BEL,
  radius: 2,
  frameSeconds: 0.22,
});
// A puff of soot from a chime's ring.
defineBulletArt('bmothSoot', {
  frames: [['.S.', 'SFS', '.S.'], ['.s.', 'sSs', '.s.']],
  palette: BEL,
  radius: 1.6,
  frameSeconds: 0.18,
});
// A mote of soot dust, in the spiral.
defineBulletArt('bmothMote', {
  frames: [['sS', 'Ss'], ['Ss', 'sS']],
  palette: BEL,
  radius: 1.3,
  frameSeconds: 0.15,
});
// Where the silent chime will toll: a bell, swinging (harmless).
defineBulletArt('bmothChime', {
  frames: [
    ['...q...', '..zZz..', '..zZz..', '.zZZZz.', 'zZZZZZz', '...r...'],
    ['....q..', '...zZz.', '..zZz..', '.zZZZz.', 'zZZZZz.', '..r....'],
    ['..q....', '.zZz...', '..zZz..', '.zZZZz.', '.zZZZZz', '....r..'],
  ],
  palette: BEL,
  radius: 1,
  frameSeconds: 0.12,
  rim: false,
});
// One of its little kin, flapping (the curtain).
defineBulletArt('bmothMini', {
  frames: [['Z.....Z', 'zZ.c.Zz', '.zZcZz.', '...c...'], ['.......', 'zZZcZZz', '.zZcZz.', '...c...']],
  palette: BEL,
  radius: 2.2,
  frameSeconds: 0.1,
});

// A ring of `n` puffs round (x, y), leaving out `gapN` of them at angle `gap`.
function ringOut(bullets, Shot, x, y, { n = 24, gap = 0, gapN = 3, speed = 38, art = 'bmothSoot', life = 2.4, warn = 0 }) {
  const step = (Math.PI * 2) / n;
  // (The first `gapN` places, centred on `gap`, are the ones left out.)
  for (let i = gapN; i < n; i++) {
    const a = gap - (gapN * step) / 2 + (i + 0.5) * step;
    bullets.push(new Shot({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, art, life, warn }));
  }
}

export const BELL_MOTH_ATTACKS = {
  // Scales: little bell-shaped scales come off its wings and flutter down,
  // swinging as they fall; every so often it shakes its wings and a fan of
  // them comes off at once, from its side of the box, at you.
  bmothScales(box, density, { Shot, rand }) {
    let real = 0;
    let next = 0.2;
    let shakes = 0;
    return {
      duration: 7.4,
      update: (dt, bullets, soul) => {
        real += dt / density;
        while (real >= next && real < 6.8) {
          next += 0.16;
          bullets.push(new Shot({
            x: rand(box.x + 3, box.x + box.w - 3), y: box.y - 4, vy: rand(20, 26), art: 'bmothScale', life: 4.5,
            wobble: { frequency: rand(3, 4.5), amplitude: rand(4, 7) },
          }));
        }
        if (shakes < 4 && real >= 1.4 + shakes * 1.5) {
          shakes++;
          const sx = box.x + box.w + 6;
          const sy = box.y + rand(4, 16);
          const aim = Math.atan2(soul.y - sy, soul.x - sx);
          for (let i = -2; i <= 2; i++) {
            const a = aim + i * 0.2;
            bullets.push(new Shot({ x: sx, y: sy, vx: Math.cos(a) * 42, vy: Math.sin(a) * 42, warn: 0.35, art: 'bmothScale', life: 3 }));
          }
        }
      },
    };
  },

  // The silent chime: a bell shows near you, swinging, and tolls without a
  // sound: its ring goes out as soot, then a second ring after it with the
  // gap turned. The last two chimes come together, either side of you.
  bmothChime(box, density, { Shot, rand, clamp }) {
    let real = 0;
    let n = 0;
    const chimes = [];
    const plan = [0.2, 1.8, 3.4, 5.0];
    return {
      duration: 7.6,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (n < plan.length && real >= plan[n]) {
          const k = n++;
          const places = k === 3 ? [-1, 1] : [k % 2 ? 1 : -1];
          for (const side of places) {
            const a = rand(0, Math.PI * 2);
            const d = rand(22, 30);
            const x = clamp(soul.x + Math.cos(a) * d * (k === 3 ? 0.4 : 1) + side * (k === 3 ? 26 : 0), box.x + 8, box.x + box.w - 8);
            const y = clamp(soul.y + Math.sin(a) * d * (k === 3 ? 0.4 : 1), box.y + 8, box.y + box.h - 8);
            bullets.push(new Shot({ x, y, harmless: true, art: 'bmothChime', life: 0.75 }));
            chimes.push({ x, y, at: real + 0.75, rings: 0, gap: Math.atan2(soul.y - y, soul.x - x) + rand(-0.6, 0.6) });
          }
        }
        for (const c of chimes) {
          if (c.rings >= 2 || real < c.at + c.rings * 0.4) continue;
          ringOut(bullets, Shot, c.x, c.y, { n: 24, gap: c.gap + c.rings * 1.9, gapN: 3, speed: 36 });
          c.rings++;
        }
      },
    };
  },

  // The soot spiral: it shakes the soot off itself, and the dust turns out
  // in three arms from a point in the box; halfway through, the arms turn
  // the other way, from a new point near where you were (shown first).
  bmothSpiral(box, density, { Shot, rand, clamp }) {
    let real = 0;
    let next = 0.4;
    let cx = box.x + box.w / 2;
    let cy = box.y + box.h / 2;
    let turn = rand(0, Math.PI * 2);
    let dir = 1;
    let moved = false;
    let puffAt = 1.0;
    return {
      duration: 7.2,
      update: (dt, bullets, soul) => {
        const step = dt / density;
        real += step;
        if (!moved && real >= 3.3) {
          moved = true;
          cx = clamp(soul.x + rand(-12, 12), box.x + 16, box.x + box.w - 16);
          cy = clamp(soul.y + rand(-12, 12), box.y + 16, box.y + box.h - 16);
          bullets.push(new Shot({ x: cx, y: cy, harmless: true, art: 'bmothChime', life: 0.6 }));
          next = real + 0.6;
          dir = -1;
        }
        turn += dir * 1.5 * step;
        // Hug its middle and it coughs a little ring of soot at you (marked
        // first), so the eye of the spiral is no place to stand.
        if (real >= puffAt && real < 6.4 && Math.hypot(soul.x - cx, soul.y - cy) < 14) {
          puffAt = real + 1.2;
          bullets.push(new Shot({ x: cx, y: cy, harmless: true, art: 'bmothChime', life: 0.45 }));
          ringOut(bullets, Shot, cx, cy, { n: 8, gap: rand(0, Math.PI * 2), gapN: 0, speed: 26, art: 'bmothMote', life: 1.6, warn: 0.45 });
        }
        while (real >= next && real < 6.7) {
          next += 0.1;
          for (let arm = 0; arm < 3; arm++) {
            const a = turn + (arm / 3) * Math.PI * 2;
            bullets.push(new Shot({ x: cx + Math.cos(a) * 3, y: cy + Math.sin(a) * 3, vx: Math.cos(a) * 30, vy: Math.sin(a) * 30, art: 'bmothMote', life: 2.4 }));
          }
        }
      },
    };
  },

  // The moth curtain: a row of its little kin comes down the box, flapping,
  // with a gap two wide that moves a little from one row to the next; later
  // the rows come in from the left, across, with their own gap.
  bmothCurtain(box, density, { Shot, rand, clamp }) {
    let real = 0;
    let n = 0;
    let gapAt = rand(0.3, 0.7);
    const plan = [0.2, 1.3, 2.4, 3.5, 4.5, 5.3, 6.1];
    return {
      duration: 7.8,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (n >= plan.length || real < plan[n]) return;
        const k = n++;
        const across = k >= 4 && k % 2 === 0;
        const count = 11;
        // The gap moves on from where it was, never further than you can get to.
        gapAt = clamp(gapAt + rand(-0.28, 0.28), 0.12, 0.88);
        const gap = Math.round(gapAt * (count - 1));
        for (let i = 0; i < count; i++) {
          if (i === gap || i === gap + 1) continue;
          const s = (i + 0.5) / count;
          if (across) {
            bullets.push(new Shot({ x: box.x - 4 - (i % 2) * 2, y: box.y + box.h * s, vx: 26, warn: 0.3, art: 'bmothMini', life: 5, wobble: { frequency: 9, amplitude: 1 } }));
          } else {
            bullets.push(new Shot({ x: box.x + box.w * s, y: box.y - 4 - (i % 2) * 2, vy: 24, warn: 0.3, art: 'bmothMini', life: 5, wobble: { frequency: 9, amplitude: 1.2 } }));
          }
        }
        // (A straggler at you, so standing by the edge doesn't do.)
        if (k % 2 === 1) bullets.push(new Shot({ x: box.x + box.w + 4, y: clamp(soul.y, box.y + 4, box.y + box.h - 4), vx: -30, warn: 0.5, art: 'bmothMini', life: 4 }));
      },
    };
  },
};
