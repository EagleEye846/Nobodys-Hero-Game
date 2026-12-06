import { defineBulletArt } from '../projectiles.js';
import { withSnipes } from './snipes.js';

// (draft) The Kindle Beetle's attacks. It is a dor beetle with a ball of
// cinders it rolled up itself and is very proud of, and every attack is about
// the ball or the beetles: the ball let loose to bounce round the box,
// growing as it picks up ash and dropping crumbs; a great ball shoved across
// the box at your height, spitting embers up and down as it turns; beetles
// flying at dusk in curving lines of three; and the ball buried, the mound of
// it creeping under the ash toward you before it bursts. It stands to the
// right of the box with its ball.

const KNDL = {
  k: '#0a0a10', c: '#343648', C: '#55628e', B: '#8a9ad0', a: '#5e5856', A: '#8d8781', G: '#b4aea6',
  o: '#d8701a', O: '#ffb04a', e: '#ff8c1a', E: '#ffd25e', r: '#a8401a', y: '#fff4c8',
};

// Its ball of cinders, in three sizes as it grows.
defineBulletArt('kndlBallS', {
  frames: [['.aAa.', 'aAeAa', 'AeAoA', 'aAeAa', '.aAa.']],
  palette: KNDL,
  radius: 2.4,
  spin: 5,
});
defineBulletArt('kndlBallM', {
  frames: [['..aAAa..', '.aAGAea.', 'aAeAAoAa', 'aAAoAeAa', 'aeAAeAAa', 'aAoAAeAa', '.aAeAAa.', '..aaaa..']],
  palette: KNDL,
  radius: 3.6,
  spin: 4,
});
defineBulletArt('kndlBallL', {
  frames: [[
    '...aaAAaa...',
    '..aAGGAeAa..',
    '.aAGAAoAAea.',
    'aAAeAAAAeAAa',
    'aAoAAeAAAoAa',
    'aeAAAAoAeAAa',
    'aAAeAAAAAAea',
    'aAoAAeAoAAAa',
    '.aAAAAAeAAa.',
    '.aeAAoAAAAa.',
    '..aAAAeAa...',
    '...aaaaa....',
  ]],
  palette: KNDL,
  radius: 5.4,
  spin: 3,
});

// A crumb of cinder off the ball.
defineBulletArt('kndlCrumb', { frames: [['.A.', 'AeA', '.a.'], ['.a.', 'aEA', '.A.']], palette: KNDL, radius: 1.5, frameSeconds: 0.12 });

// An ember spat out of the turning ball.
defineBulletArt('kndlEmber', { frames: [['.E.', 'EyE', '.e.'], ['.e.', 'eEe', '.o.']], palette: KNDL, radius: 1.6, frameSeconds: 0.07 });

// A dor beetle in flight, drawn heading right: wing cases up, wings a blur.
defineBulletArt('kndlFlyer', {
  frames: [['.BB..', 'cCCO.', 'cCCCo', 'cCCO.', '.BB..'], ['B.B..', 'cCCO.', 'cCCCo', 'cCCO.', 'B.B..']],
  palette: KNDL,
  radius: 1.9,
  rotate: true,
  frameSeconds: 0.05,
});

// The mound of the buried ball creeping under the ash (harmless).
defineBulletArt('kndlMound', {
  frames: [['..A.A..', '.A.a.A.', 'A.aea.A'], ['.A...A.', 'A.aAa.A', '..aea..']],
  palette: KNDL,
  radius: 1,
  frameSeconds: 0.1,
  rim: false,
});

export const KINDLE_BEETLE_ATTACKS = {
  // Roll: it lets its ball go into the box, where it bounces about off the
  // sides, getting bigger as it picks up ash and dropping crumbs that lie a
  // moment where they fall. A second ball follows the first.
  kndlRoll(box, density, { Shot, rand }) {
    let t = 0;
    let sent = 0;
    const balls = [];
    const SIZES = ['kndlBallS', 'kndlBallM', 'kndlBallL'];
    const carry = [];
    return {
      duration: 7.0,
      update: (dt, bullets, soul) => {
        t += dt;
        for (const c of carry.splice(0)) { c.shot.vx = c.vx; c.shot.vy = c.vy; }
        const real = dt / density;
        if (sent < 3 && t >= 0.2 + sent * 2.1) {
          const y = box.y + rand(14, box.h - 14);
          const aim = Math.atan2(soul.y - y, soul.x - (box.x + box.w - 4)) + rand(-0.3, 0.3);
          const ball = new Shot({ x: box.x + box.w - 4, y, vx: Math.cos(aim) * 40, vy: Math.sin(aim) * 40, warn: 0.5, art: SIZES[0], life: 5.4, bounce: true });
          balls.push({ shot: ball, size: 0, grow: 0, crumb: 0 });
          bullets.push(ball);
          sent++;
        }
        for (const b of balls) {
          const s = b.shot;
          if (s.spent || s.age < s.warn) continue;
          b.grow += real;
          b.crumb += real;
          // A crumb dropped every so often, lying where it falls a little while.
          if (b.crumb > 0.32) {
            b.crumb = 0;
            bullets.push(new Shot({ x: s.x, y: s.y, vx: 0, vy: 0, art: 'kndlCrumb', life: 1.1 }));
          }
          // Bigger every 1.4 seconds (a new ball in its place, carrying on).
          if (b.grow > 1.4 && b.size < 2) {
            b.grow = 0;
            b.size++;
            // (Its speed is handed on a frame later, so the battle's speed setting isn't applied twice.)
            const bigger = new Shot({ x: s.x, y: s.y, vx: 0, vy: 0, art: SIZES[b.size], life: Math.max(0.5, s.life - (s.age - s.warn)), bounce: true });
            carry.push({ shot: bigger, vx: s.vx * 0.9, vy: s.vy * 0.9 });
            s.spent = true;
            b.shot = bigger;
            bullets.push(bigger);
          }
        }
      },
    };
  },

  // Shove: it puts its head down and shoves a great ball right across the box
  // at your height, slowly, and as it turns it spits embers straight up and
  // straight down. By turns from the right and the left.
  kndlShove(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let shoved = 0;
    const balls = [];
    return {
      duration: 7.0,
      update: (dt, bullets, soul) => {
        t += dt;
        const real = dt / density;
        if (shoved < 5 && t >= 0.2 + shoved * 1.875) {
          const fromRight = shoved % 2 === 0;
          const y = clamp(soul.y + (shoved % 3 === 2 ? rand(-10, 10) : 0), box.y + 8, box.y + box.h - 8);
          const x = fromRight ? box.x + box.w + 8 : box.x - 8;
          const ball = new Shot({ x, y, warn: 0.55, art: 'kndlBallL', life: 3.4 });
          balls.push({ shot: ball, dir: fromRight ? -1 : 1, spit: 0, flip: 1 });
          bullets.push(ball);
          shoved++;
        }
        for (const b of balls) {
          const s = b.shot;
          if (s.age < s.warn) continue;
          s.x += b.dir * 27 * real;
          b.spit += real;
          if (b.spit > 0.55 && s.x > box.x - 2 && s.x < box.x + box.w + 2) {
            b.spit = 0;
            b.flip = -b.flip;
            const spat = new Shot({ x: s.x, y: s.y + b.flip * 5, vx: b.dir * 8, vy: b.flip * 42, art: 'kndlEmber', life: 1.6 });
            spat.burns = true; // (draft) the embers it spits set you burning (src/battle/burn.js)
            bullets.push(spat);
          }
        }
      },
    };
  },

  // Flight: dor beetles take to the air at dusk. They come in over the edges
  // of the box in lines of three, following their leader, and fly in wide
  // curves through it, the leader turning toward where you are.
  kndlFlight(box, density, { Shot, rand }) {
    let t = 0;
    let flights = 0;
    const flyers = [];
    return {
      duration: 6.6,
      update: (dt, bullets, soul) => {
        t += dt;
        const real = dt / density;
        if (flights < 11 && t >= 0.2 + flights * 0.805) {
          const fromLeft = flights % 2 === 1;
          const x = fromLeft ? box.x - 6 : box.x + box.w + 6;
          const y = rand(box.y + 6, box.y + box.h - 6);
          const aim = Math.atan2(soul.y - y, soul.x - x);
          // Each line curls one way, the next the other.
          const curl = (flights % 4 < 2 ? 1 : -1) * rand(1.1, 1.6);
          for (let j = 0; j < 3; j++) {
            const f = new Shot({ x, y, warn: 0.4 + j * 0.16, art: 'kndlFlyer', life: 3, vx: 0, vy: 0, angle: aim - curl * 0.5 });
            f.heading = aim - curl * 0.5;
            f.curl = curl;
            flyers.push(f);
            bullets.push(f);
          }
          flights++;
        }
        for (const f of flyers) {
          if (f.age < f.warn) continue;
          f.heading += f.curl * 0.5 * real;
          f.vx = Math.cos(f.heading) * 60;
          f.vy = Math.sin(f.heading) * 60;
        }
      },
    };
  },

  // Burrow: it buries its ball, and the mound of it creeps under the ash
  // toward you, a little slower than you walk. Then it stops, and bursts up in
  // a ring of cinders. Three at a time, one after another.
  kndlBurrow(box, density, { Shot, rand }) {
    let t = 0;
    let dug = 0;
    const mounds = [];
    return {
      duration: 6.8,
      update: (dt, bullets, soul) => {
        t += dt;
        const real = dt / density;
        if (dug < 7 && t >= 0.2 + dug * 1.067) {
          const side = dug % 3;
          const x = side === 0 ? box.x + box.w - 6 : side === 1 ? box.x + 6 : box.x + rand(10, box.w - 10);
          const y = side === 2 ? box.y + box.h - 6 : box.y + rand(8, box.h - 8);
          const m = new Shot({ x, y, harmless: true, life: 2.0, art: 'kndlMound' });
          mounds.push({ m, at: 0 });
          bullets.push(m);
          dug++;
        }
        for (const d of mounds) {
          d.at += real;
          if (d.burst) continue;
          if (d.at < 0.8) {
            const a = Math.atan2(soul.y - d.m.y, soul.x - d.m.x);
            d.m.x += Math.cos(a) * 24 * real;
            d.m.y += Math.sin(a) * 24 * real;
          } else if (d.at >= 2.0) {
            d.burst = true;
            const spin = rand(0, 1);
            for (let k = 0; k < 5; k++) {
              const a = spin + (k / 5) * Math.PI * 2;
              bullets.push(new Shot({ x: d.m.x, y: d.m.y, vx: Math.cos(a) * 30, vy: Math.sin(a) * 30, art: 'kndlCrumb', life: 1.6 }));
            }
          }
        }
      },
    };
  },
};

// (draft) Embers flicked off the ball on top of the flights (see snipes.js), so
// waiting at the edge of the box for the beetles to pass never works.
KINDLE_BEETLE_ATTACKS.kndlFlight = withSnipes(KINDLE_BEETLE_ATTACKS.kndlFlight, { art: 'kndlEmber', count: 4, first: 0.9, every: 1.2, lead: ['mean', 0.9, 'mean', 0.4], until: 5.6 });
