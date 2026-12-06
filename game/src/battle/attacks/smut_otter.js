import { defineBulletArt } from '../projectiles.js';

// (draft, 24 Nov 2026) The Sooty Otters' attacks. There are always two of them, and they play: every attack
// is a game for two. Hot pebbles juggled from one side of the box to the other, over you, in high arcs; a
// belly-slide across the ash from the sides at your height, leaving puffs of soot that hang a moment; soot
// bubbles blown up from the bottom that wobble as they rise and pop into sparks; and a flat stone skimmed
// across the box, skipping, each skip leaving a ring that spreads.
// (28 Nov 2026, draft) Made a real double act: one sets up, the other follows through. Piggy in the middle
// (the pebble passed straight across you, wall to wall), a game of tag round you (the one tagged cuts
// straight through), slides down the bank in pairs (the second aimed where you went), the other one
// flicking pebbles through the bubbles to pop them. Each runs its whole length now (they used to throw
// everything in the first three seconds and stand about).
//
// (Spawn times below are the pattern's own clock, which runs `density` times as fast: at the otters'
// 2.2 a gap of 1 is about 0.45 s. Things moved by hand use real seconds, dt / density.)

const OT = {
  k: '#0c0a09', c: '#1c1816', C: '#2c2622', b: '#3e3630', B: '#5a4e44', s: '#7a6e62', w: '#c8bcae', e: '#e8e0d0',
  a: '#8b8782', A: '#a6a29b', o: '#c84a14', O: '#ffa040', y: '#ffe0a0', r: '#8a2a0c',
};

// A hot pebble, turning.
defineBulletArt('otterPebble', { frames: [['.oO.', 'oOyO', 'roOo', '.ro.'], ['.Oo.', 'OyOo', 'oOor', '.or.']], palette: OT, radius: 1.9, frameSeconds: 0.1 });

// An otter on its belly, sliding, drawn heading right.
defineBulletArt('otterSlider', {
  frames: [['......CC..', '.CCCCCCwC.', 'CCssssCCCe', '.CCCCCCCC.', '..c....c..'], ['......CC..', '.CCCCCCwC.', 'CCssssCCCe', '.CCCCCCCC.', '...c..c...']],
  palette: OT,
  radius: 3.4,
  rotate: true,
  frameSeconds: 0.12,
});

// (28 Nov 2026) An otter running flat out, tail streaming, drawn heading right (the game of tag).
defineBulletArt('otterRunner', {
  frames: [
    ['........CC.', '.cCCCCCCCeC', 'c..CssssCCk', '...C....C..'],
    ['........CC.', '.cCCCCCCCeC', 'cc.CssssCCk', '....C..C...'],
  ],
  palette: OT,
  radius: 3.2,
  rotate: true,
  frameSeconds: 0.07,
});

// (28 Nov 2026) A sleek head and shoulders looking in over the edge of the box, whiskers twitching:
// an otter waiting for the pebble. Drawn looking right (in from the left-hand side).
defineBulletArt('otterHead', {
  frames: [
    ['..CC....', '.CCCCC..', 'CCCeCCCk', 'CCssCCC.', '.CsssC..', '..CCC...'],
    ['..CC....', '.CCCCC.a', 'CCCeCCCk', 'CCssCCCa', '.CsssC..', '..CCC...'],
  ],
  palette: OT,
  radius: 3,
  rotate: true,
  frameSeconds: 0.3,
});

// (28 Nov 2026) A sooty paw print: where the one who's "it" is about to run (harmless, a warning).
defineBulletArt('otterPaw', { frames: [['.a.a.', 'a.a.a', '.AAA.', '.AAA.']], palette: OT, radius: 1.5, frameSeconds: 1 });

// The soot it kicks up sliding: hangs a moment.
defineBulletArt('otterSoot', { frames: [['.aa.', 'aBBa', '.aa.'], ['.a.', 'aBa', '.a.']], palette: OT, radius: 1.6, frameSeconds: 0.2 });

// A soot bubble, rising, and the sparks it pops into.
defineBulletArt('otterBubble', {
  frames: [['.BBB.', 'B..sB', 'B...B', 'B...B', '.BBB.'], ['.BBB.', 'Bs..B', 'B...B', 'B...B', '.BBB.']],
  palette: OT,
  radius: 2.6,
  frameSeconds: 0.25,
});
defineBulletArt('otterSpark', { frames: [['.O.', 'OyO', '.O.'], ['.o.', 'oOo', '.o.']], palette: OT, radius: 1.2, frameSeconds: 0.06 });

// The skimming stone (flat, spinning) and the ring each skip leaves.
defineBulletArt('otterSkimmer', { frames: [['.aAa.', 'aAAAa', '.aaa.'], ['.aaa.', 'aAAAa', '.aAa.']], palette: OT, radius: 2.1, frameSeconds: 0.05 });
defineBulletArt('otterRipple', { frames: [['A.A', '...', 'A.A'], ['.A.', 'A.A', '.A.']], palette: OT, radius: 1.3, frameSeconds: 0.14 });

const TAU = Math.PI * 2;

// A ring of sparks bursting from a point (a pebble knocked to bits).
function sparkRing(bullets, Shot, x, y, count, speed, spin = 0) {
  for (let i = 0; i < count; i++) {
    const a = spin + (i / count) * TAU;
    bullets.push(new Shot({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, art: 'otterSpark', life: 1.1 }));
  }
}

export const SMUT_OTTER_ATTACKS = {
  // Juggle: the two of them toss hot pebbles over to each other across the box, in high arcs, two and three
  // in the air at once; the arcs lower as they get the range. (28 Nov 2026, draft) And every third one is a
  // set-up: one lobs it high into the middle, it hangs there a moment at the top, and the other otter smacks
  // it down at you; it glances off the side of the box once.
  otterJuggle(box, density, { Shot, rand }) {
    let t = 0;
    let tossed = 0;
    const pebbles = [];
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        t += dt;
        const real = dt / density;
        if (tossed < 30 && t >= 0.2 + tossed * 0.42) {
          const fromLeft = tossed % 2 === 0;
          const x0 = fromLeft ? box.x - 4 : box.x + box.w + 4;
          const y0 = box.y + box.h - rand(4, 16);
          const lob = tossed % 3 === 2 || tossed >= 28;
          // A lob is thrown to come down on the far side, so it tops out over the middle.
          const x1 = lob ? (fromLeft ? box.x + box.w * 0.78 : box.x + box.w * 0.22) + rand(-6, 6) : fromLeft ? box.x + box.w + 4 : box.x - 4;
          const peak = lob ? box.h * 0.95 : box.h * (1.05 - (tossed % 12) * 0.035) + rand(-6, 6);
          const p = new Shot({ x: x0, y: y0, warn: 0.3, art: 'otterPebble', life: lob ? 3 : 1.9 });
          pebbles.push({ p, x0, y0, x1, y1: y0, peak, at: 0, flight: lob ? 1.1 : 1.6, lob, hang: 0, vx: 0, vy: 0, glanced: false });
          bullets.push(p);
          tossed++;
        }
        for (const P of pebbles) {
          if (P.p.age < P.p.warn) continue;
          if (P.lob && P.hang >= 0.22) {
            // Smacked down: straight at you, as you were when it was hit; it glances off the side of the box
            // once, and off it goes again.
            P.p.x += P.vx * real;
            P.p.y += P.vy * real;
            if (!P.glanced) {
              const r = 2;
              if (P.p.x < box.x + r || P.p.x > box.x + box.w - r) { P.vx = -P.vx; P.glanced = true; }
              if (P.p.y < box.y + r || P.p.y > box.y + box.h - r) { P.vy = -P.vy; P.glanced = true; }
            }
            continue;
          }
          if (P.lob && P.at >= P.flight * 0.5) {
            // At the top it hangs a moment (that's the other one getting under it), then down it comes.
            P.hang += real;
            if (P.hang >= 0.22) {
              const a = Math.atan2(soul.y - P.p.y, soul.x - P.p.x);
              P.vx = Math.cos(a) * 118;
              P.vy = Math.sin(a) * 118;
            }
            continue;
          }
          P.at += real;
          const k = P.at / P.flight;
          if (k > 1.4) continue;
          P.p.x = P.x0 + (P.x1 - P.x0) * k;
          P.p.y = P.y0 + (P.y1 - P.y0) * k - P.peak * 4 * k * (1 - k);
        }
      },
    };
  },

  // (28 Nov 2026, draft) Piggy in the middle, and you're the piggy. The two of them look in over opposite
  // sides of the box and pass the hot pebble straight across to each other, sliding along their sides to
  // keep level with you (the thrower quicker than the catcher, so the passes slant when you move); embers
  // drip off it as it goes. Then they move round to the top and bottom and pass it up and down. Last, one
  // pebble each, both thrown at once: they clack together in the middle and fly to bits.
  otterPass(box, density, { Shot, rand, clamp }) {
    let rt = 0;
    let set = -1;
    let otters = [];
    let balls = [];
    const SETS = [
      { at: 0, walls: ['L', 'R'], double: false },
      { at: 2.9, walls: ['T', 'B'], double: false },
      { at: 5.6, walls: ['L', 'R'], double: true },
    ];
    const lo = (wall) => (wall === 'L' || wall === 'R' ? box.y + 5 : box.x + 5);
    const hi = (wall) => (wall === 'L' || wall === 'R' ? box.y + box.h - 5 : box.x + box.w - 5);
    // Where an otter on `wall` at `u` (along its side) is, and where its paws (the pebble) are.
    const at = (o, inset) => {
      if (o.wall === 'L') return { x: box.x + inset, y: o.u };
      if (o.wall === 'R') return { x: box.x + box.w - inset, y: o.u };
      if (o.wall === 'T') return { x: o.u, y: box.y + inset };
      return { x: o.u, y: box.y + box.h - inset };
    };
    const along = (wall, soul) => (wall === 'L' || wall === 'R' ? soul.y : soul.x);
    const facing = { L: 0, R: Math.PI, T: Math.PI / 2, B: -Math.PI / 2 };
    const hold = 0.8 / density + 0.06;
    const start = (s, bullets, soul) => {
      for (const o of otters) o.s.life = 0;
      for (const b of balls) b.p.life = 0;
      otters = s.walls.map((wall, i) => {
        const u = clamp(along(wall, soul) + (i ? 8 : -8), lo(wall), hi(wall));
        const o = { wall, u, s: null };
        const p = at(o, 3);
        o.s = new Shot({ x: p.x, y: p.y, art: 'otterHead', angle: facing[wall], warn: 0.4, life: 9 });
        bullets.push(o.s);
        return o;
      });
      const holders = s.double ? [0, 1] : [set % 2];
      balls = holders.map((h) => {
        const p = at(otters[h], 8);
        const pebble = new Shot({ x: p.x, y: p.y, art: 'otterPebble', warn: 0.4, life: 9 });
        bullets.push(pebble);
        return { p: pebble, holder: h, flying: false, held: -0.3, drip: 0, gone: false };
      });
    };
    return {
      duration: 8.2,
      update: (dt, bullets, soul) => {
        const real = dt / density;
        rt += real;
        if (set + 1 < SETS.length && rt >= SETS[set + 1].at) {
          set++;
          start(SETS[set], bullets, soul);
        }
        const s = SETS[set];
        // They slide along their sides to keep level with you: the one holding the pebble quicker.
        otters.forEach((o, i) => {
          const throwing = balls.some((b) => !b.flying && !b.gone && b.holder === i);
          const want = clamp(along(o.wall, soul), lo(o.wall), hi(o.wall));
          const step = (throwing ? 46 : 26) * real;
          o.u += clamp(want - o.u, -step, step);
          const p = at(o, 3);
          o.s.x = p.x;
          o.s.y = p.y;
        });
        for (const b of balls) {
          if (b.gone) continue;
          if (!b.flying) {
            const paw = at(otters[b.holder], 8);
            b.p.x = paw.x;
            b.p.y = paw.y;
            b.held += real;
            // (Both at once, when there's one each.)
            const ready = s.double ? balls.every((x) => x.gone || x.held >= hold) : b.held >= hold;
            // (No throw so late it would be in the air when they move round, or when the turn ends.)
            const setEnds = set + 1 < SETS.length ? SETS[set + 1].at : 8.2;
            if (ready && rt < setEnds - 0.6) b.flying = true;
            continue;
          }
          // In the air: straight at the other otter, wherever it's got to.
          const to = at(otters[1 - b.holder], 8);
          const dx = to.x - b.p.x;
          const dy = to.y - b.p.y;
          const d = Math.hypot(dx, dy);
          const v = 128 * real;
          if (d <= v) {
            b.holder = 1 - b.holder;
            b.flying = false;
            b.held = 0;
            continue;
          }
          b.p.x += (dx / d) * v;
          b.p.y += (dy / d) * v;
          b.drip += real;
          if (b.drip > 0.11) {
            b.drip = 0;
            const across = otters[0].wall === 'L';
            bullets.push(across
              ? new Shot({ x: b.p.x, y: b.p.y, vx: rand(-5, 5), vy: 6, gravity: 70, art: 'otterSpark', life: 1.0 })
              : new Shot({ x: b.p.x, y: b.p.y, vx: rand(0, 1) < 0.5 ? -12 : 12, vy: rand(-3, 3), art: 'otterSpark', life: 0.9 }));
          }
        }
        // Two pebbles meeting in the air clack together and fly to bits.
        if (s.double && balls.length === 2 && balls.every((b) => b.flying && !b.gone)) {
          const [a, c] = balls;
          if (Math.hypot(a.p.x - c.p.x, a.p.y - c.p.y) < 5) {
            const x = (a.p.x + c.p.x) / 2;
            const y = (a.p.y + c.p.y) / 2;
            a.p.life = 0;
            c.p.life = 0;
            a.gone = true;
            c.gone = true;
            sparkRing(bullets, Shot, x, y, 10, 34, rand(0, 1));
            // And each has another in its paws already.
            if (rt < 7.0) {
              balls = [0, 1].map((h) => {
                const p = at(otters[h], 8);
                const pebble = new Shot({ x: p.x, y: p.y, art: 'otterPebble', warn: 0.3, life: 9 });
                bullets.push(pebble);
                return { p: pebble, holder: h, flying: false, held: -0.15, drip: 0, gone: false };
              });
            }
          }
        }
      },
    };
  },

  // (28 Nov 2026, draft) Tag. The two of them chase each other round and round you, kicking up soot, the
  // ring of the chase opening and closing; the one who's "it" closes in, and on the tag the one tagged
  // turns and cuts straight across the ring, through the middle, where you are (paw prints show the way a
  // moment first), and the chase goes on the other way round.
  otterTag(box, density, { Shot, rand, clamp }) {
    let rt = 0;
    const mid = { x: box.x + box.w / 2, y: box.y + box.h / 2 };
    const centre = { ...mid };
    let theta = rand(0, TAU);
    let dir = rand(0, 1) < 0.5 ? 1 : -1;
    let lag = Math.PI * 0.9;
    let it = 0;
    let state = 'chase';
    let stateAt = 0;
    let dash = null;
    const puff = [0, 0.08];
    let runners = null;
    const ringR = () => 22 + Math.sin(rt * 2.4) * 9;
    const onRing = (angle) => {
      const R = ringR();
      return {
        x: clamp(centre.x + Math.cos(angle) * R, box.x + 3, box.x + box.w - 3),
        y: clamp(centre.y + Math.sin(angle) * R * 0.9, box.y + 3, box.y + box.h - 3),
      };
    };
    const place = (r, p) => {
      const dx = p.x - r.x;
      const dy = p.y - r.y;
      if (dx || dy) r.angle = Math.atan2(dy, dx);
      r.x = p.x;
      r.y = p.y;
    };
    return {
      duration: 8.2,
      update: (dt, bullets, soul) => {
        const real = dt / density;
        rt += real;
        if (!runners) {
          // (The ring starts round wherever you are.)
          centre.x = clamp(soul.x, box.x + 16, box.x + box.w - 16);
          centre.y = clamp(soul.y, box.y + 16, box.y + box.h - 16);
          runners = [0, 1].map((i) => {
            const p = onRing(i === it ? theta - dir * lag : theta);
            const r = new Shot({ x: p.x, y: p.y, art: 'otterRunner', warn: 0.5, life: 8.6 });
            bullets.push(r);
            return r;
          });
        }
        // The ring drifts after you, a little behind.
        const follow = Math.min(1, real * 1.1);
        centre.x += (clamp(soul.x, box.x + 16, box.x + box.w - 16) - centre.x) * follow;
        centre.y += (clamp(soul.y, box.y + 16, box.y + box.h - 16) - centre.y) * follow;
        const runner = 1 - it;
        if (state === 'chase') {
          if (rt > 0.5) {
            theta += dir * 2.3 * real;
            lag = Math.max(0.28, lag - 1.8 * (density / 2.2) * real);
          }
          place(runners[runner], onRing(theta));
          place(runners[it], onRing(theta - dir * lag));
          // Tag!
          if (lag <= 0.28 && rt < 7.2) {
            state = 'tag';
            stateAt = rt;
            const tagged = runners[runner];
            const from = { x: tagged.x, y: tagged.y };
            const to = {
              x: clamp(2 * centre.x - from.x, box.x + 3, box.x + box.w - 3),
              y: clamp(2 * centre.y - from.y, box.y + 3, box.y + box.h - 3),
            };
            dash = { from, to, who: runner };
            sparkRing(bullets, Shot, (tagged.x + runners[it].x) / 2, (tagged.y + runners[it].y) / 2, 6, 30, rand(0, 1));
            for (let k = 1; k <= 4; k++) {
              const f = k / 5;
              bullets.push(new Shot({ x: from.x + (to.x - from.x) * f, y: from.y + (to.y - from.y) * f, harmless: true, art: 'otterPaw', life: 0.5 }));
            }
          }
        } else if (state === 'tag' && rt - stateAt >= 0.32) {
          state = 'dash';
          stateAt = rt;
        } else if (state === 'dash') {
          const k = Math.min(1, (rt - stateAt) / 0.42);
          const e = k * k * (3 - 2 * k);
          place(runners[dash.who], { x: dash.from.x + (dash.to.x - dash.from.x) * e, y: dash.from.y + (dash.to.y - dash.from.y) * e });
          if (k >= 1) {
            // The one tagged is "it" now, across the ring; the chase goes the other way round.
            const other = runners[it];
            it = dash.who;
            dir = -dir;
            theta = Math.atan2((other.y - centre.y) / 0.9, other.x - centre.x);
            lag = Math.PI;
            state = 'chase';
          }
        }
        // Soot kicked up behind them as they run.
        runners.forEach((r, i) => {
          if (r.age < r.warn) return;
          puff[i] += real;
          if (puff[i] >= 0.38 / density) {
            puff[i] = 0;
            bullets.push(new Shot({ x: r.x, y: r.y, vy: -rand(2, 5), art: 'otterSoot', life: 0.8 }));
          }
        });
      },
    };
  },

  // Slide (28 Nov 2026, draft: was one at a time across at your height, over in three seconds): down the
  // bank, in pairs. One takes a run from high on one side and belly-slides downhill across the box through
  // where you are, picking up speed, leaving soot hanging behind; a breath later the other comes down from
  // the far side, aimed at where you've gone. Last, both at once, crossing on you.
  otterSlide(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let rt = 0;
    let pairs = 0;
    const sliders = [];
    const queued = [];
    const seen = { x: null, y: null };
    const heading = { x: 0, y: 0 };
    const launch = (bullets, fromLeft, tx, ty) => {
      const x = fromLeft ? box.x + 4 : box.x + box.w - 4;
      const y = box.y + rand(4, 22);
      const a = Math.atan2(clamp(ty, box.y + 6, box.y + box.h - 4) - y, clamp(tx, box.x + 4, box.x + box.w - 4) - x);
      const s = new Shot({ x, y, vx: Math.cos(a) * 30, vy: Math.sin(a) * 30, accel: 95, warn: 0.42, art: 'otterSlider', life: 2.2 });
      sliders.push({ s, puff: 0 });
      bullets.push(s);
    };
    return {
      duration: 7.8,
      update: (dt, bullets, soul) => {
        t += dt;
        const real = dt / density;
        rt += real;
        if (seen.x !== null && real > 0) {
          heading.x = heading.x * 0.85 + ((soul.x - seen.x) / real) * 0.15;
          heading.y = heading.y * 0.85 + ((soul.y - seen.y) / real) * 0.15;
        }
        seen.x = soul.x;
        seen.y = soul.y;
        if (pairs < 5 && t >= 0.4 + pairs * 3.3) {
          const fromLeft = pairs % 2 === 0;
          if (pairs < 4) {
            // The first goes through you; the second, a breath later from the other side, where you're going.
            launch(bullets, fromLeft, soul.x, soul.y);
            queued.push({ at: rt + 0.5, fromLeft: !fromLeft });
          } else {
            launch(bullets, true, soul.x, soul.y);
            launch(bullets, false, soul.x, soul.y);
          }
          pairs++;
        }
        for (let i = queued.length - 1; i >= 0; i--) {
          if (rt < queued[i].at) continue;
          launch(bullets, queued[i].fromLeft, soul.x + heading.x * 0.55, soul.y + heading.y * 0.55);
          queued.splice(i, 1);
        }
        for (const S of sliders) {
          if (S.s.age < S.s.warn) continue;
          S.puff += real;
          if (S.puff > 0.085 && S.s.x > box.x && S.s.x < box.x + box.w && S.s.y < box.y + box.h) {
            S.puff = 0;
            bullets.push(new Shot({ x: S.s.x, y: S.s.y + rand(-2, 2), vy: -rand(3, 8), art: 'otterSoot', life: 0.75 }));
          }
        }
      },
    };
  },

  // Bubbles: one of them blows soot bubbles up from the bottom of the box, wobbling as they rise; each pops
  // in a little while into a ring of sparks. (28 Nov 2026, draft) And the other flicks a hot pebble straight
  // across through them, near your height, popping every bubble it touches on the way.
  otterBubbles(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let blown = 0;
    let flicked = 0;
    const bubbles = [];
    const flicks = [];
    const pop = (B, bullets) => {
      B.popped = true;
      B.b.life = 0;
      sparkRing(bullets, Shot, B.b.x, B.b.y, 5, 36, rand(0, 1));
    };
    return {
      duration: 7.8,
      update: (dt, bullets, soul) => {
        t += dt;
        const real = dt / density;
        if (blown < 24 && t >= 0.2 + blown * 0.58) {
          const x = blown % 3 === 2 ? soul.x + rand(-10, 10) : box.x + rand(8, box.w - 8);
          const b = new Shot({ x, y: box.y + box.h + 4, vy: -rand(26, 34), wobble: { amplitude: 0, frequency: 0 }, art: 'otterBubble', life: 4, warn: 0.2 });
          b.baseX = x;
          bubbles.push({ b, at: 0, popAt: rand(1.3, 2.3), popped: false });
          bullets.push(b);
          blown++;
        }
        if (flicked < 4 && t >= 3.0 + flicked * 3.1) {
          const fromLeft = flicked % 2 === 0;
          const y = clamp(soul.y + rand(-5, 5), box.y + 6, box.y + box.h - 6);
          const p = new Shot({ x: fromLeft ? box.x + 3 : box.x + box.w - 3, y, vx: fromLeft ? 50 : -50, warn: 0.4, art: 'otterPebble', life: 2.4 });
          flicks.push(p);
          bullets.push(p);
          flicked++;
        }
        for (const B of bubbles) {
          if (B.popped || B.b.age < B.b.warn) continue;
          B.at += real;
          B.b.x = B.b.baseX + Math.sin(B.at * 5) * 5;
          if (B.at >= B.popAt) pop(B, bullets);
          else if (flicks.some((p) => p.active && Math.hypot(p.x - B.b.x, p.y - B.b.y) < 7)) pop(B, bullets);
        }
      },
    };
  },

  // Skim: one of them skims a flat stone across the box. It skips, and skips, each skip a little shorter,
  // and at every skip a ring of ripples spreads out; the other skims one back. Then (28 Nov 2026, draft)
  // both at once, from either side, one on your row and one a little off it.
  otterSkim(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let thrown = 0;
    const stones = [];
    const skim = (bullets, fromLeft, y) => {
      const s = new Shot({ x: fromLeft ? box.x - 6 : box.x + box.w + 6, y, warn: 0.4, art: 'otterSkimmer', life: 3 });
      stones.push({ s, dir: fromLeft ? 1 : -1, hop: 0, len: 34, at: 0, baseY: y });
      bullets.push(s);
    };
    return {
      duration: 7.6,
      update: (dt, bullets, soul) => {
        t += dt;
        const real = dt / density;
        if (thrown < 7 && t >= 0.2 + thrown * 1.75) {
          const fromLeft = thrown % 2 === 0;
          const y = clamp(soul.y + rand(-12, 12), box.y + 8, box.y + box.h - 8);
          skim(bullets, fromLeft, y);
          if (thrown >= 4) {
            const off = clamp(soul.y + (rand(0, 1) < 0.5 ? -1 : 1) * rand(12, 18), box.y + 8, box.y + box.h - 8);
            skim(bullets, !fromLeft, off);
          }
          thrown++;
        }
        for (const S of stones) {
          if (S.s.age < S.s.warn) continue;
          S.at += real;
          const k = S.at * 2.2;
          if (k >= 1) {
            // A skip: a ring of ripples where it touched.
            S.at = 0;
            S.hop++;
            S.len = Math.max(16, S.len * 0.82);
            for (let i = 0; i < 6; i++) {
              const a = (i / 6) * Math.PI * 2;
              bullets.push(new Shot({ x: S.s.x, y: S.baseY, vx: Math.cos(a) * 26, vy: Math.sin(a) * 18, art: 'otterRipple', life: 0.9 }));
            }
            continue;
          }
          S.s.x += S.dir * S.len * 2.2 * real;
          S.s.y = S.baseY - Math.sin(k * Math.PI) * 9;
        }
      },
    };
  },
};
