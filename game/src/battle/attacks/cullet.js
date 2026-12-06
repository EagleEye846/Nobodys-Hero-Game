import { defineBulletArt } from '../projectiles.js';

// (draft, 29 Nov 2026) The CULLET's attacks. It is a crawling heap of the Glass Hollow's broken glass,
// always rebuilding itself and never getting the pieces to fit, and every attack is its pieces: shards
// lying about the box that fly together to mend into a heap where you are and burst apart again; the
// whole heap rolling about the box shedding shards that leap back to it; long edges of glass laid
// across the box that glint along their length before they cut; and little bits of it crawling in
// after you, then all scrambling home at once.
//
// Like the ember lands' scorched monsters' own attacks (scorched.js), these keep their own time: a
// turn runs about 8 seconds whatever the monster's `difficulty`, and the difficulty only spaces things
// a little closer or wider (`heat`). Speeds here are the real speeds (set a frame late, so the
// battle's speed setting doesn't bend them).

const heat = (density) => Math.max(0.6, Math.min(1.2, density / 2));

function tracker() {
  let seen = null;
  return {
    heading: { x: 0, y: 0 },
    see(soul, dt) {
      if (seen && dt > 0) {
        this.heading.x = this.heading.x * 0.85 + ((soul.x - seen.x) / dt) * 0.15;
        this.heading.y = this.heading.y * 0.85 + ((soul.y - seen.y) / dt) * 0.15;
      }
      seen = { x: soul.x, y: soul.y };
    },
  };
}

function launcher() {
  const queue = [];
  return {
    add(shot, vx, vy) { queue.push([shot, vx, vy]); },
    run() {
      for (const [shot, vx, vy] of queue) { shot.vx = vx; shot.vy = vy; }
      queue.length = 0;
    },
  };
}

const CUL = {
  d: '#0f1e1c', g: '#2c564e', G: '#4a8676', h: '#8ac4b2', w: '#e8fff6', a: '#7a4a1c', A: '#c08038', E: '#f0b860', q: '#5a7a74', Q: '#a8d0c4',
};

// A shard of it, drawn pointing right (it turns to face the way it flies): green, and an amber one.
defineBulletArt('culShard', {
  frames: [['hG....', 'gGGhhw', 'gd....']],
  palette: CUL,
  radius: 1.7,
  rotate: true,
});
defineBulletArt('culShardA', {
  frames: [['EA....', 'aAAEEw', 'ad....']],
  palette: CUL,
  radius: 1.7,
  rotate: true,
});
// A sliver of a long edge (laid end to end along the edge), lit, and the same dim before it cuts.
defineBulletArt('culSliver', {
  frames: [['.hhhw.', 'GGGGGh', '.ggg..'], ['.hwhh.', 'GGGGGh', '.ggg..']],
  palette: CUL,
  radius: 1.6,
  rotate: true,
  frameSeconds: 0.07,
});
defineBulletArt('culSliverDim', {
  frames: [['......', 'dgggd.', '......'], ['......', 'dgGgd.', '......']],
  palette: CUL,
  radius: 1,
  rotate: true,
  frameSeconds: 0.1,
  rim: false,
});
// The glint that runs along an edge, or marks where it means to mend (harmless).
defineBulletArt('culGlint', {
  frames: [['..w..', '..h..', 'whwhw', '..h..', '..w..'], ['.....', '..w..', '.whw.', '..w..', '.....']],
  palette: CUL,
  radius: 1,
  frameSeconds: 0.06,
  rim: false,
});
// The heap, mended for a moment, small and big (it tumbles as it rolls).
defineBulletArt('culHeap', {
  frames: [[
    '...hG.h..',
    '..gGhGGd.',
    '.hGAEgGh.',
    'gGGaAGhGd',
    'dgQhGGAgd',
    '.gQqgGag.',
    '..ddgdd..',
  ]],
  palette: CUL,
  radius: 3.4,
  spin: 3,
});
defineBulletArt('culHeapL', {
  frames: [[
    '....hw.Gh....',
    '...gGhgGGd...',
    '..hGGAEgGhh..',
    '.dgGaAAGhGGd.',
    'hGGQhGGgAEGgd',
    'gGqQQgGGaAGhd',
    'dgGqhGGhgGGgd',
    '.gAEgGGQhGgd.',
    '..gaAgdQqgd..',
    '...dgggdgd...',
    '....ddddd....',
  ]],
  palette: CUL,
  radius: 5.2,
  spin: 2.2,
});
// A bit of it crawling: three pieces on slivers of legs.
defineBulletArt('culCrawler', {
  frames: [['.hG.A.', 'gGGaAE', 'dgGgAd', 'h.h.h.'], ['.hG.A.', 'gGGaAE', 'dgGgAd', '.h.h.h']],
  palette: CUL,
  radius: 2.4,
  frameSeconds: 0.09,
});

export const CULLET_ATTACKS = {
  // Mend: pieces of it lie about the box (sharp: don't step on them). A glint shows where it means
  // to mend itself, a little off where you are, and every piece flies straight there, all arriving
  // at once; it holds together a moment as a heap, doesn't fit, and bursts apart, the pieces sliding
  // to a stop where they land, ready to try again. Three tries.
  culMend(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const go = launcher();
    const track = tracker();
    const N = Math.round(13 * (0.8 + 0.2 * h));
    const SHOW = 0.7;
    const GATHER = 0.85;
    const HOLD = 0.35;
    let t = 0;
    let round = -1;
    let at = 0;
    let phase = 'lie';
    let pieces = [];
    let target = null;
    let heap = null;
    const art = (i) => (i % 4 === 1 ? 'culShardA' : 'culShard');
    return {
      duration: 8.2,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        at += real;
        track.see(soul, real);
        if (round === -1) {
          // Lying about the box to start with, away from you.
          for (let i = 0; i < N; i++) {
            let x;
            let y;
            do { x = rand(box.x + 5, box.x + box.w - 5); y = rand(box.y + 5, box.y + box.h - 5); } while (Math.hypot(x - soul.x, y - soul.y) < 18);
            const s = new Shot({ x, y, warn: 0.45, art: art(i), life: 9, angle: rand(0, Math.PI * 2) });
            bullets.push(s);
            pieces.push(s);
          }
          round = 0;
          at = -0.2;
        }
        if (phase === 'lie' && at >= 0.6 && round < 3 && t < 6.4) {
          // Where it means to mend: off you a little, the way you're going.
          const side = round % 2 ? 1 : -1;
          target = {
            x: clamp(soul.x + track.heading.x * 0.3 + side * rand(9, 14), box.x + 8, box.x + box.w - 8),
            y: clamp(soul.y + track.heading.y * 0.3 + rand(-6, 6), box.y + 8, box.y + box.h - 8),
          };
          bullets.push(new Shot({ x: target.x, y: target.y, harmless: true, art: 'culGlint', life: SHOW + GATHER }));
          phase = 'show';
          at = 0;
        }
        if (phase === 'show' && at >= SHOW) {
          phase = 'gather';
          at = 0;
          for (const s of pieces) {
            s.accel = 0;
            s.bounce = false;
            const dx = target.x - s.x;
            const dy = target.y - s.y;
            go.add(s, dx / GATHER, dy / GATHER);
          }
        }
        if (phase === 'gather' && at >= GATHER) {
          phase = 'hold';
          at = 0;
          for (const s of pieces) s.life = 0;
          heap = new Shot({ x: target.x, y: target.y, art: 'culHeap', life: HOLD });
          bullets.push(heap);
        }
        if (phase === 'hold' && at >= HOLD) {
          // It doesn't fit: apart again, with a gap the way it's facing (toward you, from where it stands).
          phase = 'lie';
          at = 0;
          round++;
          pieces = [];
          const turn = rand(0, Math.PI * 2);
          for (let i = 0; i < N; i++) {
            if (i < 2) continue;
            const a = turn + (i / N) * Math.PI * 2;
            const s = new Shot({ x: target.x, y: target.y, art: art(i), life: 9, bounce: true });
            const speed = 92 + rand(-8, 8);
            go.add(s, Math.cos(a) * speed, Math.sin(a) * speed);
            s.accel = -135;
            bullets.push(s);
            pieces.push(s);
          }
        }
        if (round >= 3 && phase === 'lie' && at >= 1.0) for (const s of pieces) s.life = Math.min(s.life, s.age - s.warn);
      },
    };
  },

  // Roll: the whole heap tumbles into the box and rolls about it, bouncing off the sides and leaning
  // toward you as it goes, dropping pieces behind it; knocking into a side shakes three more off. Each
  // piece lies glinting where it fell, then leaps back to the heap wherever it has got to, straight
  // across the box. Halfway through, it comes in two (it shudders first), and both halves roll.
  culRoll(box, density, { Shot, rand }) {
    const h = heat(density);
    const go = launcher();
    const SPLIT = 3.8;
    let t = 0;
    const heaps = [];
    const lying = [];
    const nearest = (x, y) => heaps.filter((k) => !k.gone).reduce((best, k) => (!best || Math.hypot(k.shot.x - x, k.shot.y - y) < Math.hypot(best.shot.x - x, best.shot.y - y) ? k : best), null);
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        if (!heaps.length) {
          const y = rand(box.y + 16, box.y + box.h - 16);
          const shot = new Shot({ x: box.x + box.w - 8, y, warn: 0.5, art: 'culHeapL', life: 7.4 });
          heaps.push({ shot, heading: Math.atan2(soul.y - y, soul.x - shot.x), speed: 58 + 6 * h, r: 6, drop: 0 });
          bullets.push(shot);
        }
        const big = heaps[0];
        if (!big.split && t >= SPLIT - 0.35 && t < SPLIT) big.shot.x += rand(-1, 1);
        if (!big.split && t >= SPLIT) {
          // It comes in two: two smaller heaps, off either side of the way it was going.
          big.split = true;
          big.gone = true;
          big.shot.life = 0;
          for (const side of [-1, 1]) {
            const shot = new Shot({ x: big.shot.x, y: big.shot.y, art: 'culHeap', life: 7.6 - t });
            bullets.push(shot);
            heaps.push({ shot, heading: big.heading + side * 1.1, speed: 50 + 6 * h, r: 4, drop: 0.1 });
          }
        }
        for (const k of heaps) {
          const heap = k.shot;
          if (k.gone || heap.age < heap.warn || t >= 7.6) continue;
          // Leaning toward you, a little.
          const want = Math.atan2(soul.y - heap.y, soul.x - heap.x);
          const diff = ((want - k.heading + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          k.heading += Math.max(-0.8 * real, Math.min(0.8 * real, diff));
          heap.x += Math.cos(k.heading) * k.speed * real;
          heap.y += Math.sin(k.heading) * k.speed * real;
          const r = k.r;
          let knock = false;
          if (heap.x < box.x + r) { heap.x = box.x + r; k.heading = Math.PI - k.heading; knock = true; }
          if (heap.x > box.x + box.w - r) { heap.x = box.x + box.w - r; k.heading = Math.PI - k.heading; knock = true; }
          if (heap.y < box.y + r) { heap.y = box.y + r; k.heading = -k.heading; knock = true; }
          if (heap.y > box.y + box.h - r) { heap.y = box.y + box.h - r; k.heading = -k.heading; knock = true; }
          // Knocking into a side shakes three pieces off it, flying back into the box.
          if (knock && t < 7) {
            for (let j = -1; j <= 1; j++) {
              const a = k.heading + j * 0.55;
              const s2 = new Shot({ x: heap.x, y: heap.y, art: j ? 'culShard' : 'culShardA', life: 1.3 });
              go.add(s2, Math.cos(a) * 72, Math.sin(a) * 72);
              bullets.push(s2);
            }
          }
          k.drop -= real;
          if (k.drop <= 0 && t < 6.6) {
            k.drop = (heaps.length > 1 ? 0.3 : 0.2) / h;
            const s2 = new Shot({ x: heap.x - Math.cos(k.heading) * (r + 1), y: heap.y - Math.sin(k.heading) * (r + 1), art: lying.length % 3 === 1 ? 'culShardA' : 'culShard', life: 9, angle: rand(0, Math.PI * 2) });
            bullets.push(s2);
            lying.push({ s: s2, at: 0 });
          }
        }
        for (const l of lying) {
          if (l.done) continue;
          l.at += real;
          if (l.at > 0.6 && l.at - real <= 0.6) bullets.push(new Shot({ x: l.s.x, y: l.s.y, harmless: true, art: 'culGlint', life: 0.3 }));
          const home = nearest(l.s.x, l.s.y);
          if (l.at >= 0.9 && !l.flying && home) {
            l.flying = true;
            l.home = home;
            l.s.homing = { target: home.shot, turn: 2.2 };
            const a = Math.atan2(home.shot.y - l.s.y, home.shot.x - l.s.x);
            go.add(l.s, Math.cos(a) * 122, Math.sin(a) * 122);
          }
          if (l.flying && l.home.gone && !l.rehomed) {
            // Its heap came in two: it goes to the nearer half.
            const again = nearest(l.s.x, l.s.y);
            l.rehomed = true;
            if (again) { l.home = again; l.s.homing = { target: again.shot, turn: 2.2 }; }
          }
          if (l.flying && (Math.hypot(l.home.shot.x - l.s.x, l.home.shot.y - l.s.y) < 5 || l.at > 3.4)) { l.done = true; l.s.life = 0; }
        }
      },
    };
  },

  // Glint: it lays long edges of glass across the box, dim at first; a glint runs along each from
  // end to end, and then the edge is sharp for a moment before it breaks and its slivers drift off
  // to either side. One edge at a time through where you are, then crossing pairs.
  culGlint(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const go = launcher();
    const track = tracker();
    const WARN = 0.7;
    const SHARP = 0.6;
    const STEP = 5;
    let t = 0;
    let made = 0;
    const edges = [];
    const plan = [0.2, 1.25, 2.3, 3.4, 4.6, 5.8];
    const lay = (bullets, cx, cy, a) => {
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const dim = [];
      const spots = [];
      for (let d = -80; d <= 80; d += STEP) {
        const x = cx + dx * d;
        const y = cy + dy * d;
        if (x < box.x - 2 || x > box.x + box.w + 2 || y < box.y - 2 || y > box.y + box.h + 2) continue;
        spots.push({ x, y, d });
        const s = new Shot({ x, y, harmless: true, art: 'culSliverDim', life: WARN, angle: a });
        bullets.push(s);
        dim.push(s);
      }
      if (!spots.length) return;
      const ends = [spots[0], spots[spots.length - 1]];
      const glint = new Shot({ x: ends[0].x, y: ends[0].y, harmless: true, art: 'culGlint', life: WARN });
      bullets.push(glint);
      edges.push({ a, spots, glint, ends, at: 0 });
    };
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        track.see(soul, real);
        if (made < plan.length && t >= plan[made] / Math.min(1.1, h)) {
          const lead = 0.45;
          const cx = clamp(soul.x + track.heading.x * lead, box.x + 6, box.x + box.w - 6);
          const cy = clamp(soul.y + track.heading.y * lead, box.y + 6, box.y + box.h - 6);
          const a = rand(0, Math.PI);
          if (made < 3) lay(bullets, cx, cy, a);
          else {
            // A crossing pair, crossing a little off you.
            const ox = rand(-8, 8);
            const oy = rand(-8, 8);
            lay(bullets, cx + ox, cy + oy, a);
            lay(bullets, cx + ox, cy + oy, a + Math.PI / 2 + rand(-0.3, 0.3));
          }
          made++;
        }
        for (const e of edges) {
          if (e.done) continue;
          e.at += real;
          if (e.at < WARN) {
            const u = e.at / WARN;
            e.glint.x = e.ends[0].x + (e.ends[1].x - e.ends[0].x) * u;
            e.glint.y = e.ends[0].y + (e.ends[1].y - e.ends[0].y) * u;
            continue;
          }
          if (!e.sharp) {
            e.sharp = e.spots.map((p) => {
              const s = new Shot({ x: p.x, y: p.y, art: 'culSliver', life: SHARP, angle: e.a });
              bullets.push(s);
              return s;
            });
          }
          if (e.at >= WARN + SHARP) {
            e.done = true;
            // It breaks; the slivers drift off to both sides.
            e.sharp.forEach((s, i) => {
              if (i % 3) return;
              const side = (i / 3) % 2 ? 1 : -1;
              const a = e.a + (side * Math.PI) / 2;
              const b = new Shot({ x: s.x, y: s.y, art: 'culShard', life: 0.9 });
              go.add(b, Math.cos(a) * 30, Math.sin(a) * 30);
              bullets.push(b);
            });
          }
        }
      },
    };
  },

  // Crawl: bits of it come crawling in after you from every side, a scuttle and a stop, a scuttle and
  // a stop, more and more of them. Then it calls them home (a glint on each first), and they all
  // scramble back to it at once, straight across the box to its side (the right), the ones on the far
  // side first, so a column of them sweeps over. Twice.
  culCrawl(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const go = launcher();
    const HOMES = [3.6, 6.8];
    let t = 0;
    let made = 0;
    const crawlers = [];
    const SIDES = ['top', 'left', 'bottom', 'right', 'left', 'top', 'bottom', 'left', 'right', 'top', 'left', 'bottom', 'top', 'left'];
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        if (made < 18 && t < 6.1 && t >= 0.2 + made * (0.34 / h)) {
          const side = SIDES[made % SIDES.length];
          const x = side === 'left' ? box.x + 3 : side === 'right' ? box.x + box.w - 3 : rand(box.x + 6, box.x + box.w - 6);
          const y = side === 'top' ? box.y + 3 : side === 'bottom' ? box.y + box.h - 3 : rand(box.y + 6, box.y + box.h - 6);
          const c = new Shot({ x, y, warn: 0.4, art: 'culCrawler', life: 9 });
          bullets.push(c);
          crawlers.push({ c, clock: rand(0, 0.2), moving: false });
          made++;
        }
        for (const at of HOMES) {
          if (t >= at - 0.5 && t - real < at - 0.5) {
            // A glint on each: they've heard it.
            for (const k of crawlers) if (!k.home) { k.called = at; bullets.push(new Shot({ x: k.c.x, y: k.c.y - 4, harmless: true, art: 'culGlint', life: 0.45 })); }
          }
        }
        for (const k of crawlers) {
          const c = k.c;
          if (k.done || c.age < c.warn) continue;
          if (k.called && t >= k.called) {
            if (!k.home) {
              k.home = true;
              // Home: across to the right, the ones nearer the left first (so a column of them sweeps over).
              k.wait = (c.x - box.x) / box.w * 0.6;
            }
            k.wait -= real;
            if (k.wait <= 0 && !k.gone) {
              k.gone = true;
              go.add(c, 120, 0);
              // Its legs flick two slivers off as it goes, up and down.
              for (const side of [-1, 1]) {
                const s = new Shot({ x: c.x, y: c.y, art: 'culShard', life: 0.9 });
                go.add(s, 18, side * 46);
                bullets.push(s);
              }
            }
            if (c.x > box.x + box.w + 6) { k.done = true; c.life = 0; }
            continue;
          }
          k.clock -= real;
          if (k.clock <= 0) {
            k.moving = !k.moving;
            k.clock = k.moving ? 0.32 : 0.3;
            if (k.moving) {
              const a = Math.atan2(soul.y - c.y, soul.x - c.x) + rand(-0.25, 0.25);
              k.vx = Math.cos(a) * 60;
              k.vy = Math.sin(a) * 60;
            }
          }
          if (k.moving) {
            c.x = clamp(c.x + k.vx * real, box.x + 2, box.x + box.w - 2);
            c.y = clamp(c.y + k.vy * real, box.y + 2, box.y + box.h - 2);
          }
        }
      },
    };
  },
};
