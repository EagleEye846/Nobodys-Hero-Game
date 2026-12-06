import { defineBulletArt } from '../projectiles.js';

// (draft, 29 Nov 2026) The TEKTITE's attacks. It is a drop of black star-glass flung out of the Glass
// Hollow when the star came down, and it has been hopping ever since, trying to get back up to the
// sky. Every attack is drops of itself: drops skipping across the floor of the box, a drop falling
// with a splash that rings outward, a big drop that splits each time it lands, and drops it throws
// up at the sky coming back down. The drops are drawn in its bottle-green sheen (black glass on the
// black of the box wouldn't show), with the amber of its core in the middle.
//
// Like the ember lands' scorched monsters' own attacks (scorched.js), these keep their own time: a
// turn runs about 8 seconds whatever the monster's `difficulty`, and the difficulty only spaces things
// a little closer or wider (`heat`), so a layered second attack comes in lighter. Speeds here are the
// real speeds (set a frame late, so the battle's speed setting doesn't bend them).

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

const TEK = {
  k: '#050808', c: '#14302b', g: '#2f6a5c', G: '#6fae98', w: '#e0fbf0', a: '#7a4a1c', A: '#c88a3a', e: '#f0b45a', y: '#fff0c0',
};

// A drop of it, in three sizes: a round bottom, a flicked-up tip, the glint, the warm core.
defineBulletArt('tekDropL', {
  frames: [[
    '....cG...',
    '...cgG...',
    '..cgGg...',
    '.cgGwgc..',
    'cgGwggGc.',
    'cgGgAegc.',
    'cggAeAgc.',
    '.cggAggc.',
    '..cccc...',
  ]],
  palette: TEK,
  radius: 3.8,
});
defineBulletArt('tekDrop', {
  frames: [['..cG..', '.cgGc.', 'cgwggc', 'cgAegc', '.cggc.']],
  palette: TEK,
  radius: 2.6,
});
defineBulletArt('tekDropS', {
  frames: [['.cG.', 'cwgc', 'cgAc', '.cc.']],
  palette: TEK,
  radius: 1.9,
});
// A bead of glass off a splash.
defineBulletArt('tekBead', {
  frames: [['.G.', 'GwG', '.g.'], ['.g.', 'gGg', '.G.']],
  palette: TEK,
  radius: 1.4,
  frameSeconds: 0.1,
});
// Where a drop is coming down (harmless): a little ring of green glints on the floor.
defineBulletArt('tekMark', {
  frames: [['..g.g..', '.g...g.', 'g.....g', '.g...g.', '..g.g..'], ['..G.G..', '.G...G.', 'G.....G', '.G...G.', '..G.G..']],
  palette: TEK,
  radius: 1,
  frameSeconds: 0.09,
  rim: false,
});
// A glint up at the top of the box where a thrown drop will come back down (harmless).
defineBulletArt('tekGlint', {
  frames: [['..w..', '..G..', 'wGyGw', '..G..', '..w..'], ['.....', '..G..', '.GwG.', '..G..', '.....']],
  palette: TEK,
  radius: 1,
  frameSeconds: 0.08,
  rim: false,
});

export const TEKTITE_ATTACKS = {
  // Skip: it flings drops of itself into the box low and hard, and they skip across the floor of it
  // like stones on water, each bounce a little lower; a ring of glints shows where each will come
  // down next. The highest bounce of each is about as high as you are, so the arcs reach you, and
  // they come from its side and then, as they get the hang of it, from both. Each landing kicks two
  // beads along the floor.
  tekSkip(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const go = launcher();
    const G = 230;
    const floor = box.y + box.h - 3;
    let t = 0;
    let made = 0;
    const drops = [];
    const mark = (d) => {
      const fall = (d.vy + Math.sqrt(d.vy * d.vy + 2 * G * Math.max(0, floor - d.shot.y))) / G;
      const x = d.shot.x + d.vx * fall;
      if (x > box.x + 2 && x < box.x + box.w - 2) bullets_.push(new Shot({ x, y: floor, harmless: true, art: 'tekMark', life: Math.max(0.2, fall) }));
    };
    let bullets_ = null;
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        go.run();
        bullets_ = bullets;
        const real = dt / density;
        t += real;
        const every = 0.56 / h;
        if (t < 6.4 && t >= 0.2 + made * every) {
          // From its side (the right) at first, then from both.
          const fromLeft = made > 3 && made % 2 === 1;
          const x = fromLeft ? box.x + 2 : box.x + box.w - 2;
          // Its first arc tops out about at your height.
          const top = clamp(soul.y + rand(-8, 8), box.y + 8, floor - 14);
          const start = floor - rand(6, 20);
          const vy = -Math.sqrt(2 * G * Math.max(4, start - top));
          const vx = (fromLeft ? 1 : -1) * rand(38, 50);
          const shot = new Shot({ x, y: start, warn: 0.35, art: made % 3 === 2 ? 'tekDropL' : 'tekDrop', life: 6 });
          bullets.push(shot);
          const d = { shot, vx, vy, bounces: 0, live: false };
          drops.push(d);
          made++;
        }
        for (const d of drops) {
          const s = d.shot;
          if (d.done || s.age < s.warn) continue;
          if (!d.live) { d.live = true; mark(d); }
          d.vy += G * real;
          s.x += d.vx * real;
          s.y += d.vy * real;
          if (s.y >= floor && d.vy > 0) {
            s.y = floor;
            d.bounces++;
            // Two beads kicked along the floor.
            for (const side of [-1, 1]) {
              const b = new Shot({ x: s.x, y: floor - 1, art: 'tekBead', life: 0.55 });
              go.add(b, side * 55, -18);
              bullets.push(b);
            }
            d.vy = -d.vy * 0.86;
            if (d.bounces >= 4 || Math.abs(d.vy) < 40) { d.done = true; s.life = 0; continue; }
            mark(d);
          }
          if (s.x < box.x - 10 || s.x > box.x + box.w + 10) { d.done = true; s.life = 0; }
        }
      },
    };
  },

  // Splash: a drop falls from the top of the box onto a spot by you (a ring of glints marks it, and
  // you can see the drop coming), and where it lands it splashes: a ring of beads running outward
  // with one wider gap in it, and a crown of beads thrown up that fall back down. Five splashes, the
  // last two at once.
  tekSplash(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const go = launcher();
    const track = tracker();
    const FALL = 0.75;
    let t = 0;
    let made = 0;
    const falls = [];
    const plan = [0.2, 1.55, 2.9, 4.25, 5.6, 5.6];
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        track.see(soul, real);
        while (made < plan.length && t >= plan[made]) {
          const pair = made === plan.length - 1;
          const lead = pair ? 0 : 0.5;
          let tx = clamp(soul.x + track.heading.x * lead + rand(-6, 6), box.x + 10, box.x + box.w - 10);
          const ty = clamp(soul.y + track.heading.y * lead + rand(-6, 6), box.y + 14, box.y + box.h - 10);
          if (pair) tx = clamp(soul.x + (soul.x < box.x + box.w / 2 ? 30 : -30), box.x + 10, box.x + box.w - 10);
          if (made === plan.length - 2) tx = clamp(soul.x + (soul.x < box.x + box.w / 2 ? -14 : 14), box.x + 10, box.x + box.w - 10);
          bullets.push(new Shot({ x: tx, y: ty, harmless: true, art: 'tekMark', life: FALL }));
          const drop = new Shot({ x: tx, y: box.y - 6, warn: 0.15, art: 'tekDropL', life: FALL });
          bullets.push(drop);
          falls.push({ drop, tx, ty, at: 0 });
          made++;
        }
        for (const f of falls) {
          if (f.done) continue;
          f.at += real;
          const u = Math.min(1, f.at / FALL);
          f.drop.y = box.y - 6 + (f.ty - box.y + 6) * u * u;
          if (u < 1) continue;
          f.done = true;
          f.drop.life = 0;
          const N = 13;
          const turn = rand(0, Math.PI * 2);
          for (let i = 0; i < N; i++) {
            // One gap, two beads wide.
            if (i === 0 || i === 1) continue;
            const a = turn + (i / N) * Math.PI * 2;
            const b = new Shot({ x: f.tx + Math.cos(a) * 3, y: f.ty + Math.sin(a) * 3, art: 'tekBead', life: 1.5 });
            go.add(b, Math.cos(a) * 50 * (0.9 + 0.1 * h), Math.sin(a) * 50 * (0.9 + 0.1 * h));
            bullets.push(b);
          }
          // The crown: thrown up, falling back.
          for (let i = 0; i < 4; i++) {
            const b = new Shot({ x: f.tx, y: f.ty, art: 'tekDropS', life: 1.3, gravity: 150 });
            go.add(b, (i - 1.5) * 22, -80 - rand(0, 20));
            bullets.push(b);
          }
        }
      },
    };
  },

  // Split: a big drop of it hops into the box after you, hop by hop (each landing spot glints
  // first), and every second landing it splits in two, and the halves go their own ways, one after
  // you and one a little off; the smallest burst into beads when they've had their hops. Two big
  // drops, the second while the first is still breaking up.
  tekSplit(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const go = launcher();
    const track = tracker();
    const HOP = 0.66 / Math.sqrt(h);
    const REST = 0.2;
    const ART = ['tekDropL', 'tekDrop', 'tekDropS'];
    const HIGH = [16, 12, 8];
    let t = 0;
    let made = 0;
    const drops = [];
    const add = (bullets, x, y, gen, wait) => {
      const ball = new Shot({ x, y, warn: wait, art: ART[gen], life: 9 });
      bullets.push(ball);
      drops.push({ ball, x, y, gen, hops: 0, phase: 'rest', clock: wait, off: drops.length % 2 ? 1 : -1 });
    };
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        track.see(soul, real);
        if (made < 2 && t >= 0.2 + made * 2.5) {
          const fromRight = made === 0;
          add(bullets, fromRight ? box.x + box.w - 8 : box.x + 8, rand(box.y + 14, box.y + box.h - 14), 0, 0.4);
          made++;
        }
        for (const d of [...drops]) {
          if (d.done) continue;
          d.clock -= real;
          if (d.phase === 'rest' && d.clock <= 0) {
            if (t > 7.4) { d.done = true; d.ball.life = 0; continue; }
            // The halves: one after you, one off to the side.
            const lead = 0.6;
            let tx = soul.x + track.heading.x * lead;
            let ty = soul.y + track.heading.y * lead;
            if (d.gen > 0 && d.off > 0) {
              const a = Math.atan2(ty - d.y, tx - d.x) + 0.7;
              const dist = Math.hypot(tx - d.x, ty - d.y);
              tx = d.x + Math.cos(a) * dist;
              ty = d.y + Math.sin(a) * dist;
            }
            // Hops are no longer than it can manage.
            const dist = Math.hypot(tx - d.x, ty - d.y);
            const most = 44 - d.gen * 6;
            if (dist > most) { tx = d.x + ((tx - d.x) / dist) * most; ty = d.y + ((ty - d.y) / dist) * most; }
            d.to = { x: clamp(tx + rand(-4, 4), box.x + 5, box.x + box.w - 5), y: clamp(ty + rand(-4, 4), box.y + 5, box.y + box.h - 5) };
            d.from = { x: d.x, y: d.y };
            bullets.push(new Shot({ x: d.to.x, y: d.to.y, harmless: true, art: 'tekMark', life: HOP }));
            d.phase = 'hop';
            d.clock = HOP;
          }
          if (d.phase === 'hop') {
            const u = Math.min(1, 1 - d.clock / HOP);
            d.x = d.from.x + (d.to.x - d.from.x) * u;
            d.y = d.from.y + (d.to.y - d.from.y) * u;
            d.ball.x = d.x;
            d.ball.y = d.y - Math.sin(Math.PI * u) * HIGH[d.gen];
            if (d.clock <= 0) {
              d.hops++;
              d.phase = 'rest';
              d.clock = REST;
              if (d.hops >= 2) {
                d.done = true;
                d.ball.life = 0;
                if (d.gen < 2) {
                  add(bullets, d.x - 2, d.y, d.gen + 1, 0.12);
                  add(bullets, d.x + 2, d.y, d.gen + 1, 0.12);
                } else {
                  const turn = rand(0, Math.PI);
                  for (let i = 0; i < 4; i++) {
                    const a = turn + (i * Math.PI) / 2;
                    const b = new Shot({ x: d.x, y: d.y, art: 'tekBead', life: 1.0 });
                    go.add(b, Math.cos(a) * 60, Math.sin(a) * 60);
                    bullets.push(b);
                  }
                }
              }
            }
          }
        }
      },
    };
  },

  // Homesick: it throws drops of itself as high as it can, at the sky it came from, and they don't
  // get there: they come back down. A glint at the top of the box shows where each will fall, then
  // the drop drops, faster and faster, and where it hits the floor it splits in two and the halves
  // skid off along it. Mostly over you; now and then a row of them with a gap.
  tekHomesick(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const go = launcher();
    const track = tracker();
    const WARN = 0.55;
    const floor = box.y + box.h - 3;
    let t = 0;
    let next = 0.2;
    let n = 0;
    const falls = [];
    const drop = (bullets, x) => {
      bullets.push(new Shot({ x, y: box.y + 3, harmless: true, art: 'tekGlint', life: WARN }));
      const d = new Shot({ x, y: box.y - 4, warn: WARN, art: 'tekDrop', life: 3, gravity: 0 });
      bullets.push(d);
      falls.push({ d, vy: 30 });
    };
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        track.see(soul, real);
        if (t < 6.6 && t >= next) {
          if (n % 4 === 3) {
            // A row with one gap, a little off where you are.
            const gap = clamp(soul.x + (n % 2 ? 14 : -14), box.x + 8, box.x + box.w - 8);
            for (let x = box.x + 5; x < box.x + box.w; x += 8) if (Math.abs(x - gap) > 7) drop(bullets, x);
            next = t + 0.95 / h;
          } else {
            // One where you're going, one beside you, one anywhere.
            drop(bullets, clamp(soul.x + track.heading.x * 0.8 + rand(-3, 3), box.x + 4, box.x + box.w - 4));
            drop(bullets, clamp(soul.x + (n % 2 ? 11 : -11), box.x + 4, box.x + box.w - 4));
            drop(bullets, rand(box.x + 4, box.x + box.w - 4));
            next = t + 0.5 / h;
          }
          n++;
        }
        for (const f of falls) {
          const s = f.d;
          if (f.done || s.age < s.warn) continue;
          f.vy += 260 * real;
          s.y += f.vy * real;
          if (s.y >= floor) {
            f.done = true;
            s.life = 0;
            for (const side of [-1, 1]) {
              const b = new Shot({ x: s.x, y: floor - 1, art: 'tekDropS', life: 0.75 });
              go.add(b, side * 62, 0);
              bullets.push(b);
              // and a bead flicked back up off the floor
              const u = new Shot({ x: s.x, y: floor - 2, art: 'tekBead', life: 0.9, gravity: 160 });
              go.add(u, side * 22, -95);
              bullets.push(u);
            }
          }
        }
      },
    };
  },
};
