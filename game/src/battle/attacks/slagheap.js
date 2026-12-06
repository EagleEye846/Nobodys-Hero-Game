import { defineBulletArt } from '../projectiles.js';
import { withSnipes } from './snipes.js';

// (draft, 24 Nov 2026) The Slagheap's attacks. It is a big heap of slag off the old smelter that sat up one
// day and has been offended ever since. It throws itself at you, a bit at a time: a landslide of clinker
// tumbling down from the top of the box; glowing drips of hot slag that fall and lie on the floor a moment;
// itself, rolled up into a ball, bouncing round the box; and balls of slag lobbed over that crack into
// shards. It stands to the right of the box.

const HEAP = {
  k: '#0c0a0c', d: '#1c181a', D: '#2e2829', s: '#463d3c', S: '#625451', h: '#86726a',
  g: '#34465a', G: '#7a9cb4', r: '#7a1c10', R: '#c83a14', o: '#ff7a1a', y: '#ffd070', w: '#f2eadc',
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
    if (Number.isFinite(b.life) && !b.keepLife) b.life /= k;
    if (b.fuse) b.fuse /= k;
  }
}

// A lump of clinker in the landslide: rough, dark, a glint of slag glass.
defineBulletArt('heapClinker', {
  frames: [['.sD.', 'sDdG', 'DdDd', '.dd.'], ['.Ds.', 'GdDs', 'dDdD', '.dd.']],
  palette: HEAP,
  radius: 1.9,
  frameSeconds: 0.1,
});

// Grit trickling over the top edge before the slide comes (harmless).
defineBulletArt('heapGrit', {
  frames: [['s.d', '.s.'], ['.d.', 's.s']],
  palette: HEAP,
  radius: 1,
  rim: false,
  frameSeconds: 0.1,
});

// A drip of hot slag, glowing, with a tail.
defineBulletArt('heapDrip', {
  frames: [['.R.', '.o.', 'RyR', '.R.'], ['.R.', '.R.', 'RoR', '.y.']],
  palette: HEAP,
  radius: 1.6,
  frameSeconds: 0.12,
});

// Where a drip lands: a little pool of it on the floor, still glowing, cooling at the edges.
defineBulletArt('heapPuddle', {
  frames: [['.RooR.', 'RoyyoR', '.dRRd.'], ['.RoyR.', 'RyooyR', '.dRRd.']],
  palette: HEAP,
  radius: 2,
  hitbox: { w: 6, h: 2 },
  frameSeconds: 0.2,
});

// Where a drip will fall from (harmless): a bead swelling on the top edge.
defineBulletArt('heapBead', {
  frames: [['.R.', 'RoR'], ['RRR', 'RyR']],
  palette: HEAP,
  radius: 1,
  rim: false,
  frameSeconds: 0.12,
});

// The Slagheap itself, rolled up into a ball: lumpy, seams glowing round it. It turns as it goes.
defineBulletArt('heapBall', {
  frames: [[
    '..sDDs..',
    '.sSDoDd.',
    'sDdRDdDd',
    'DoDdsDRD',
    'DdRDdoDd',
    'dDdDRdDd',
    '.dDoDdd.',
    '..dddd..',
  ]],
  palette: HEAP,
  radius: 3.8,
  spin: 5,
});

// A ball of slag lobbed over, a crack glowing across it.
defineBulletArt('heapLump', {
  frames: [['.sDs.', 'sDRDd', 'DRoRd', 'dDRdd', '.ddd.'], ['.sDs.', 'sRoRd', 'DoyoD', 'dRoRd', '.ddd.']],
  palette: HEAP,
  radius: 2.4,
  frameSeconds: 0.16,
});

// A shard of it when it cracks: dark glass, a hot edge. Points the way it's going.
defineBulletArt('heapShard', {
  frames: [['..gG', 'gDDo', 'dDR.']],
  palette: HEAP,
  radius: 1.5,
  rotate: true,
});

export const SLAGHEAP_ATTACKS = {
  // Landslide: grit trickles over the top edge, then a slide of clinker comes tumbling down a stretch of the
  // box at a slant, lumps bouncing as they go; the next from the other side. Every third the whole top
  // gives way, with a gap where the grit didn't fall.
  heapSlide(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let slides = 0;
    return {
      duration: 7.6,
      update: (dt, bullets, soul) => {
        t += dt;
        fixArcs(bullets);
        if (slides >= 10 || t < 0.3 + slides * 0.7) return;
        const whole = slides % 3 === 2;
        const dir = slides % 2 ? 1 : -1;
        const xs = [];
        if (whole) {
          const n = 10;
          const gapAt = clamp(Math.floor(((soul.x - box.x) / box.w) * n) + (slides % 2 ? 2 : -2), 0, n - 2);
          for (let i = 0; i < n; i++) if (i !== gapAt && i !== gapAt + 1) xs.push(box.x + (box.w * (i + 0.5)) / n);
        } else {
          const from = clamp(soul.x - 22 + rand(-8, 8), box.x + 4, box.x + box.w - 44);
          for (let i = 0; i < 6; i++) xs.push(from + i * 8 + rand(-2, 2));
        }
        for (const x of xs) {
          bullets.push(new Shot({ x, y: box.y + 2, harmless: true, life: 0.5, art: 'heapGrit' }));
          bullets.push(lob(new Shot({ x, y: box.y - 2, vx: dir * rand(10, 22), vy: rand(20, 34), gravity: 120, warn: 0.5, art: 'heapClinker', life: 2.6 })));
        }
        slides++;
      },
    };
  },

  // Drips: hot slag drips from beads on the top edge, a run of them stepping across the box towards you;
  // where each lands it lies on the floor a moment, glowing, before it cools.
  heapDrips(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let drips = 0;
    let x = box.x + box.w - 6;
    let step = -12;
    const falling = [];
    const floor = box.y + box.h - 2;
    return {
      duration: 7.4,
      update: (dt, bullets, soul) => {
        t += dt;
        for (const d of falling) {
          if (d.landed || d.age < d.warn || d.y < floor - 2) continue;
          d.landed = true;
          d.life = d.age - d.warn;
          bullets.push(new Shot({ x: d.x, y: floor - 1, art: 'heapPuddle', life: 1.3 }));
        }
        if (drips >= 18 || t < 0.3 + drips * 0.36) return;
        // The run steps along, turning back when it passes you or reaches a wall.
        x += step + rand(-2, 2);
        if (x < box.x + 6 || x > box.x + box.w - 6 || (step < 0 ? x < soul.x - 16 : x > soul.x + 16)) {
          step = -step;
          x = clamp(x, box.x + 6, box.x + box.w - 6);
        }
        const xs = drips % 4 === 3 ? [x, clamp(soul.x + rand(-3, 3), box.x + 4, box.x + box.w - 4)] : [x];
        for (const dx of xs) {
          bullets.push(new Shot({ x: dx, y: box.y + 2, harmless: true, life: 0.5, art: 'heapBead' }));
          const d = new Shot({ x: dx, y: box.y + 3, vy: 16, accel: 120, warn: 0.5, art: 'heapDrip', life: 2.6 });
          falling.push(d);
          bullets.push(d);
        }
        drips++;
      },
    };
  },

  // Roll: it rolls itself up into a ball and comes bouncing into the box, off the walls and the floor,
  // dropping hot drips as it goes; halfway a second roll comes in (it gets a run-up and comes round again).
  heapRoll(box, density, { Shot, rand }) {
    let t = 0;
    const balls = [];
    let nextDrop = 0.9;
    return {
      duration: 7.8,
      update: (dt, bullets, soul) => {
        t += dt;
        fixArcs(bullets);
        const launch = (y, vx, vy) => {
          const b = lob(new Shot({ x: box.x + box.w - 6, y, vx, vy, gravity: 150, bounce: true, warn: 0.55, art: 'heapBall', life: 5.6 }));
          b.keepLife = true;
          balls.push(b);
          bullets.push(b);
        };
        if (balls.length === 0 && t >= 0.2) launch(box.y + 14, -56, 0);
        if (balls.length === 1 && t >= 3.2) launch(box.y + box.h - 14, -64, -70);
        if (t >= nextDrop && t < 7.2) {
          nextDrop = t + 0.42;
          for (const b of balls) {
            if (b.age < b.warn || b.age > b.warn + b.life) continue;
            bullets.push(new Shot({ x: b.x, y: b.y, vx: rand(-10, 10), vy: 20, accel: 60, art: 'heapDrip', life: 2 }));
          }
        }
      },
    };
  },

  // Balls: it lobs balls of slag over into the box, slow and high, at you and about; a moment after each
  // one lands in the air over you it cracks, and the shards fly out all round, with a gap on its far side.
  heapBalls(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let thrown = 0;
    const lumps = [];
    return {
      duration: 7.8,
      update: (dt, bullets, soul) => {
        t += dt;
        fixArcs(bullets);
        for (const l of lumps) {
          if (l.cracked || l.age < l.warn + l.fuse) continue;
          l.cracked = true;
          l.life = l.age - l.warn;
          const n = 9;
          const gap = Math.atan2(soul.y - l.y, soul.x - l.x) + Math.PI;
          for (let i = 0; i < n; i++) {
            const a = gap + ((i + 1) / (n + 1)) * Math.PI * 2;
            bullets.push(new Shot({ x: l.x, y: l.y, vx: Math.cos(a) * 70, vy: Math.sin(a) * 70, art: 'heapShard', life: 2, angle: a }));
          }
        }
        if (thrown >= 8 || t < 0.3 + thrown * 0.82) return;
        const tx = clamp(thrown % 2 === 0 ? soul.x + rand(-10, 10) : rand(box.x + 10, box.x + box.w - 10), box.x + 8, box.x + box.w - 8);
        const ty = clamp(thrown % 2 === 0 ? soul.y - 18 : rand(box.y + 12, box.y + box.h - 20), box.y + 8, box.y + box.h - 12);
        const x0 = box.x + box.w + 4;
        const y0 = box.y + 6;
        const flight = 1.0;
        const g = 90;
        const l = lob(new Shot({ x: x0, y: y0, vx: (tx - x0) / flight, vy: (ty - y0 - 0.5 * g * flight * flight) / flight, gravity: g, warn: 0.4, art: 'heapLump', life: 3 }));
        l.fuse = flight;
        lumps.push(l);
        bullets.push(l);
        thrown++;
      },
    };
  },
};

// (draft) Aimed shards on top (see snipes.js), so standing in one place between the slides or the drips never quite works.
SLAGHEAP_ATTACKS.heapSlide = withSnipes(SLAGHEAP_ATTACKS.heapSlide, { art: 'heapShard', count: 4, first: 1.0, every: 1.4, lead: ['mean', 0.9, 0.4, 'mean'], until: 6.2 });
SLAGHEAP_ATTACKS.heapDrips = withSnipes(SLAGHEAP_ATTACKS.heapDrips, { art: 'heapShard', count: 3, first: 1.2, every: 1.7, lead: ['mean', 0.9, 'mean'], until: 6.0 });
