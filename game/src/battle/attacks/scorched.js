import { defineBulletArt } from '../projectiles.js';
// The heath monsters' own bullet art (each file defines its pieces when it loads).
import './cinder_adder.js';
import './soot_gull.js';
import './charcur.js';
import './ashling.js';
import './peatstack.js';
import './furzepig.js';
import './kindle_beetle.js';

// (draft, 29 Nov 2026) The ember lands' SCORCHED monsters' own attacks. Patrick played the ember lands:
// "emberlands enemys need buff health attack and attack patterns". Until now the scorched ones only
// fought with the Ash Road's attacks squeezed faster, so each now has two attacks of its own on top
// of two of its old ones (src/data/enemies/scorched_*.js), built from the same bits of itself.
//
// These keep their own time: a turn runs about 8 seconds whatever the monster's `difficulty`, and the
// difficulty only spaces things a little closer or wider (`heat`), so a layered second attack (its
// secondWind) comes in lighter. Speeds here are the real speeds (the battle's speed setting doesn't
// bend them), so each is tuned as it is.

// How hard this turn is pushing: 1 for a scorched monster fought alone, less when it's the layered
// second attack or one of a group.
const heat = (density) => Math.max(0.6, Math.min(1.2, density / 2));

// Watches where you're heading, to aim a touch ahead.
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

// Sets a shot going on the next frame, so the battle's speed setting doesn't change how fast it flies.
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

const inBox = (box, x, y, pad = 0) => x > box.x - pad && x < box.x + box.w + pad && y > box.y - pad && y < box.y + box.h + pad;

// A tick of the line a gull will dive down (harmless): a smudge of soot with a hot speck.
defineBulletArt('scGullTick', {
  frames: [['.s.', 'sEs', '.s.'], ['...', '.E.', '...']],
  palette: { s: '#5a504a', E: '#ff8c1a' },
  radius: 1,
  frameSeconds: 0.08,
  rim: false,
});

// A white-hot scale off a scorched adder's coil.
defineBulletArt('scAddrScale', {
  frames: [['.rEr.', 'rEyEr', 'EyyyE', 'rEyEr', '.rEr.'], ['.rEr.', 'rEEEr', 'EEyEE', 'rEEEr', '.rEr.']],
  palette: { r: '#7a2410', E: '#ff8c1a', y: '#fff4c8' },
  radius: 2.2,
  frameSeconds: 0.1,
});

export const SCORCHED_ATTACKS = {
  // ---- SCORCHED CINDER ADDER ----

  // Coil: it throws its body round you in a ring of white-hot scales and pulls it tight. The way
  // out is the space between its head and its tail, turned toward the open box, and it creeps round
  // as the coil turns. Once the coil has closed, its tongue tastes for you and the head strikes
  // from where it ended up. Three coils, each round where you are, turning opposite ways.
  scAdderCoil(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const N = 22;
    const R0 = 36;
    const WARN = 0.5;
    const CLOSE = 1.75 / h;
    const GAP = 1.15;
    const mid = { x: box.x + box.w / 2, y: box.y + box.h / 2 };
    let t = 0;
    let made = 0;
    const coils = [];
    const place = (c, r, spin) => {
      const span = Math.PI * 2 - GAP;
      const start = c.gapAt + GAP / 2 + spin;
      c.body.forEach((s, i) => {
        // (The head leads the way the coil turns.)
        const k = c.turn > 0 ? i : N - 1 - i;
        const a = start + (k / (N - 1)) * span;
        s.x = c.cx + Math.cos(a) * r;
        s.y = c.cy + Math.sin(a) * r;
        if (s === c.head) s.angle = a + (c.turn * Math.PI) / 2;
      });
    };
    return {
      duration: 8.4,
      update: (dt, bullets, soul) => {
        const real = dt / density;
        t += real;
        if (made < 3 && t >= 0.2 + made * 2.4) {
          const cx = clamp(soul.x, box.x + 22, box.x + box.w - 22);
          const cy = clamp(soul.y, box.y + 22, box.y + box.h - 22);
          const open = Math.hypot(mid.x - cx, mid.y - cy) > 6 ? Math.atan2(mid.y - cy, mid.x - cx) : rand(0, Math.PI * 2);
          // (The gap is centred on gapAt, turned toward the open box.)
          const c = { cx, cy, gapAt: open + rand(-0.5, 0.5), turn: made % 2 ? 1 : -1, at: 0, body: [] };
          for (let i = 0; i < N - 1; i++) c.body.push(new Shot({ x: cx, y: cy, warn: WARN, art: 'scAddrScale', life: CLOSE }));
          c.head = new Shot({ x: cx, y: cy, warn: WARN, art: 'addrHead', life: CLOSE + 1.6, angle: 0 });
          c.body.push(c.head);
          place(c, R0, 0);
          bullets.push(...c.body);
          coils.push(c);
          made++;
        }
        for (const c of coils) {
          c.at += real;
          if (c.at < WARN) continue;
          const u = Math.min(1, (c.at - WARN) / CLOSE);
          if (u < 1) place(c, R0 - (R0 - 2) * Math.pow(u, 1.4), c.turn * 0.45 * (c.at - WARN));
          // Closed: the tongue, then the strike from where the head is.
          if (u >= 1 && c.aim === undefined) {
            c.aim = Math.atan2(soul.y - c.head.y, soul.x - c.head.x);
            c.sx = c.head.x;
            c.sy = c.head.y;
            c.head.angle = c.aim;
            bullets.push(new Shot({ x: c.sx + Math.cos(c.aim) * 4, y: c.sy + Math.sin(c.aim) * 4, harmless: true, life: 0.55, art: 'addrTongue', angle: c.aim }));
            c.strikeAt = c.at + 0.55;
            c.laid = 0;
          }
          if (c.aim !== undefined && c.at >= c.strikeAt && !c.done) {
            const reach = Math.min((c.at - c.strikeAt) * 155, 120);
            c.head.x = c.sx + Math.cos(c.aim) * reach;
            c.head.y = c.sy + Math.sin(c.aim) * reach;
            while (c.laid * 6 < reach - 5) {
              const d = c.laid * 6;
              bullets.push(new Shot({ x: c.sx + Math.cos(c.aim) * d, y: c.sy + Math.sin(c.aim) * d, art: 'addrScale', life: 0.3 + c.laid * 0.02 }));
              c.laid++;
            }
            if (reach >= 120) { c.done = true; c.head.life = 0; }
          }
        }
      },
    };
  },

  // Scissor: two of its strikes at once, from two sides, crossing where you are and where you're
  // going; each tongue tastes the line first. The necks stay stretched out a moment after, hot, so
  // the next pair has to be dodged among the last.
  scAdderScissor(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const track = tracker();
    const PAIRS = [['left', 'right'], ['top', 'bottom'], ['right', 'top'], ['bottom', 'left'], ['top', 'right'], ['left', 'bottom'], ['right', 'left'], ['bottom', 'top']];
    const WAIT = 0.7;
    const REACH = 150;
    let t = 0;
    let made = 0;
    const strikes = [];
    const from = (side, tx, ty) => {
      const along = (lo, hi, at) => clamp(at + rand(-26, 26), lo, hi);
      if (side === 'left') return { x: box.x - 2, y: along(box.y + 6, box.y + box.h - 6, ty) };
      if (side === 'right') return { x: box.x + box.w + 2, y: along(box.y + 6, box.y + box.h - 6, ty) };
      if (side === 'top') return { x: along(box.x + 6, box.x + box.w - 6, tx), y: box.y - 2 };
      return { x: along(box.x + 6, box.x + box.w - 6, tx), y: box.y + box.h + 2 };
    };
    return {
      duration: 8.2,
      update: (dt, bullets, soul) => {
        const real = dt / density;
        t += real;
        track.see(soul, real);
        if (made < 6 && t < 7.0 && t >= 0.2 + made * (1.2 / h)) {
          const aims = [
            { x: soul.x, y: soul.y },
            { x: clamp(soul.x + track.heading.x * 0.55 + rand(-8, 8), box.x + 4, box.x + box.w - 4), y: clamp(soul.y + track.heading.y * 0.55 + rand(-8, 8), box.y + 4, box.y + box.h - 4) },
          ];
          // (The second of the pair waits a little longer, its tongue still finding you after the first
          // has struck, so it's the step you take off the first line that it is after.)
          PAIRS[made % PAIRS.length].forEach((side, k) => {
            const o = from(side, aims[k].x, aims[k].y);
            const aim = Math.atan2(aims[k].y - o.y, aims[k].x - o.x);
            const wait = WAIT + k * 0.35;
            const tongue = new Shot({ x: o.x + Math.cos(aim) * 4, y: o.y + Math.sin(aim) * 4, harmless: true, life: wait, art: 'addrTongue', angle: aim });
            bullets.push(tongue);
            strikes.push({ ...o, aim, wait, tongue, follows: k === 1, at: 0, head: null, laid: 0 });
          });
          made++;
        }
        for (const s of strikes) {
          s.at += real;
          if (s.follows && s.at < s.wait - 0.3) {
            s.aim = Math.atan2(soul.y - s.y, soul.x - s.x);
            s.tongue.angle = s.aim;
            s.tongue.x = s.x + Math.cos(s.aim) * 4;
            s.tongue.y = s.y + Math.sin(s.aim) * 4;
          }
          // Once its aim is fixed, a shimmer of heat marks the line it will strike down.
          if (!s.marked && s.at >= s.wait - 0.3) {
            s.marked = true;
            for (let d = 10; d < REACH; d += 10) {
              const x = s.x + Math.cos(s.aim) * d;
              const y = s.y + Math.sin(s.aim) * d;
              if (inBox(box, x, y)) bullets.push(new Shot({ x, y, harmless: true, art: 'addrShimmer', life: s.wait - s.at }));
            }
          }
          if (s.at < s.wait || s.done) continue;
          if (!s.head) {
            s.head = new Shot({ x: s.x, y: s.y, art: 'addrHead', life: 1.2, angle: s.aim });
            bullets.push(s.head);
          }
          const reach = Math.min((s.at - s.wait) * 150, REACH);
          s.head.x = s.x + Math.cos(s.aim) * reach;
          s.head.y = s.y + Math.sin(s.aim) * reach;
          while (s.laid * 6 < reach - 5) {
            const d = s.laid * 6;
            bullets.push(new Shot({ x: s.x + Math.cos(s.aim) * d, y: s.y + Math.sin(s.aim) * d, art: 'scAddrScale', life: 0.4 + s.laid * 0.012 }));
            s.laid++;
          }
          if (reach >= REACH) { s.done = true; s.head.life = 0; }
        }
      },
    };
  },

  // ---- SCORCHED SOOT GULL ----

  // Mob: a flock of three comes down from one corner of the sky, one after another, along lines
  // that fan out round you: one at you, one where you're going, one the other side. The lines
  // follow you, then hold still a moment before the first gull comes. Each drops a stolen ember as
  // it goes (they fall and burn). Four flocks, from a different side each time.
  scGullMob(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const track = tracker();
    const go = launcher();
    const ORIGINS = [
      { x: box.x + box.w + 16, y: box.y - 16 }, { x: box.x - 16, y: box.y - 16 },
      { x: box.x + box.w + 18, y: box.y + box.h / 2 }, { x: box.x + box.w / 2, y: box.y - 18 },
      { x: box.x - 18, y: box.y + box.h / 2 },
    ];
    const TRACK = 0.75;
    const HOLD = 0.38;
    const TICKS = 13;
    let t = 0;
    let waves = 0;
    let first = Math.floor(rand(0, ORIGINS.length));
    const flocks = [];
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        track.see(soul, real);
        if (waves < 4 && t >= 0.2 + waves * (1.75 / h)) {
          const o = ORIGINS[(first + waves * 2) % ORIGINS.length];
          const lines = [0, 1, 2].map((k) => {
            const ticks = [];
            for (let i = 0; i < TICKS; i++) {
              const tick = new Shot({ x: o.x, y: o.y, harmless: true, art: 'scGullTick', life: TRACK + HOLD + k * 0.2 });
              ticks.push(tick);
              bullets.push(tick);
            }
            return { k, ticks, aim: 0 };
          });
          flocks.push({ o, lines, at: 0, side: Math.random() < 0.5 ? 1 : -1 });
          waves++;
        }
        for (const f of flocks) {
          f.at += real;
          // The lines follow you, then hold.
          if (f.at < TRACK) {
            const toSoul = Math.atan2(soul.y - f.o.y, soul.x - f.o.x);
            const px = -Math.sin(toSoul) * f.side;
            const py = Math.cos(toSoul) * f.side;
            const aims = [
              { x: soul.x + track.heading.x * 0.15, y: soul.y + track.heading.y * 0.15 },
              { x: soul.x + track.heading.x * 0.6 + px * 9, y: soul.y + track.heading.y * 0.6 + py * 9 },
              { x: soul.x - px * 15, y: soul.y - py * 15 },
            ];
            for (const line of f.lines) {
              const a = aims[line.k];
              line.aim = Math.atan2(clamp(a.y, box.y + 3, box.y + box.h - 3) - f.o.y, clamp(a.x, box.x + 3, box.x + box.w - 3) - f.o.x);
              line.ticks.forEach((tick, i) => {
                tick.x = f.o.x + Math.cos(line.aim) * (10 + i * 11);
                tick.y = f.o.y + Math.sin(line.aim) * (10 + i * 11);
              });
            }
          }
          for (const line of f.lines) {
            const diveAt = TRACK + HOLD + line.k * 0.2;
            if (!line.diver && f.at >= diveAt) {
              line.diver = new Shot({ x: f.o.x, y: f.o.y, art: 'sootDiver', life: 1.5, angle: line.aim });
              go.add(line.diver, Math.cos(line.aim) * 170, Math.sin(line.aim) * 170);
              line.drop = 0.1;
              bullets.push(line.diver);
            }
            if (line.diver && line.diver.age < 1.4) {
              line.drop -= real;
              if (line.drop <= 0 && inBox(box, line.diver.x, line.diver.y, -4)) {
                line.drop = 0.26;
                const ember = new Shot({ x: line.diver.x, y: line.diver.y, art: 'sootEmber', life: 1.3, gravity: 80 });
                ember.burns = true;
                go.add(ember, rand(-12, 12), 8);
                bullets.push(ember);
              }
            }
          }
        }
      },
    };
  },

  // Circling: it flies round and round the box just inside the edge, so the edges are never safe,
  // flicking sooty feathers in at you as it goes (each shows a moment first). Twice it cuts
  // straight across through where you are, down a dotted line, and goes round the other way.
  scGullCircle(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const track = tracker();
    const go = launcher();
    const IN = 7;
    const L = box.x + IN;
    const R = box.x + box.w - IN;
    const T = box.y + IN;
    const B = box.y + box.h - IN;
    const W = R - L;
    const HH = B - T;
    const P = 2 * (W + HH);
    const LAP = 115;
    // A point on the way round, `s` along it (clockwise from the top left).
    const at = (s) => {
      s = ((s % P) + P) % P;
      if (s < W) return { x: L + s, y: T };
      if (s < W + HH) return { x: R, y: T + (s - W) };
      if (s < 2 * W + HH) return { x: R - (s - W - HH), y: B };
      return { x: L, y: B - (s - 2 * W - HH) };
    };
    // The nearest place on the way round to (x, y).
    const nearest = (x, y) => {
      const cx = clamp(x, L, R);
      const cy = clamp(y, T, B);
      const d = [cy - T, R - cx, B - cy, cx - L];
      const side = d.indexOf(Math.min(...d));
      if (side === 0) return cx - L;
      if (side === 1) return W + (cy - T);
      if (side === 2) return W + HH + (R - cx);
      return 2 * W + HH + (B - cy);
    };
    let t = 0;
    let s = rand(0, P);
    let turn = Math.random() < 0.5 ? 1 : -1;
    let flick = 0.9;
    let flicks = 0;
    let gull = null;
    let cross = null;
    let crossings = 0;
    return {
      duration: 8.2,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        track.see(soul, real);
        if (!gull) {
          const p = at(s);
          gull = new Shot({ x: p.x, y: p.y, warn: 0.6, art: 'sootDiver', life: 7.6, angle: 0 });
          bullets.push(gull);
        }
        if (gull.age < gull.warn) return;
        // Time to cut across?
        if (!cross && crossings < 2 && t >= 2.7 + crossings * 2.7) {
          cross = { at: 0, ticks: [], aim: 0, x: gull.x, y: gull.y };
          for (let i = 0; i < 12; i++) {
            const tick = new Shot({ x: gull.x, y: gull.y, harmless: true, art: 'scGullTick', life: 0.8 });
            cross.ticks.push(tick);
            bullets.push(tick);
          }
          crossings++;
        }
        if (cross) {
          cross.at += real;
          if (cross.at < 0.8) {
            // It hovers where it is while the line finds you, then holds for the last quarter second.
            if (cross.at < 0.55) cross.aim = Math.atan2(soul.y - cross.y, soul.x - cross.x);
            gull.angle = cross.aim;
            cross.ticks.forEach((tick, i) => {
              tick.x = cross.x + Math.cos(cross.aim) * (8 + i * 8);
              tick.y = cross.y + Math.sin(cross.aim) * (8 + i * 8);
            });
          } else {
            gull.x += Math.cos(cross.aim) * 200 * real;
            gull.y += Math.sin(cross.aim) * 200 * real;
            if (gull.x < L || gull.x > R || gull.y < T || gull.y > B) {
              gull.x = clamp(gull.x, L, R);
              gull.y = clamp(gull.y, T, B);
              s = nearest(gull.x, gull.y);
              turn = -turn;
              cross = null;
            }
          }
          return;
        }
        s += turn * LAP * real;
        const p = at(s);
        const q = at(s + turn * 2);
        gull.x = p.x;
        gull.y = p.y;
        gull.angle = Math.atan2(q.y - p.y, q.x - p.x);
        flick -= real;
        if (flick <= 0 && t < 7.4) {
          flick = 0.42 / h;
          const lead = flicks % 2 ? 0.5 : 0;
          const a = Math.atan2(soul.y + track.heading.y * lead - gull.y, soul.x + track.heading.x * lead - gull.x);
          const f = new Shot({ x: gull.x, y: gull.y, warn: 0.22, art: 'sootFeather', life: 1.6, angle: a });
          go.add(f, Math.cos(a) * 100, Math.sin(a) * 100);
          bullets.push(f);
          flicks++;
        }
      },
    };
  },

  // ---- SCORCHED CHARCUR ----

  // Run: it races in along your row, then turns the corner sharp at your column and runs on through
  // it to the far side; its paw prints show the whole way first. At the corner it kicks cinders
  // back at you, and its smoking tail leaves a trail that stings for a moment.
  scCharRun(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const track = tracker();
    const go = launcher();
    const PAWS = 0.9;
    const SPEED = 128;
    let t = 0;
    let made = 0;
    const runs = [];
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        track.see(soul, real);
        if (made < 6 && t < 6.9 && t >= 0.2 + made * (1.3 / h)) {
          const fromRight = made % 2 === 0;
          const y = clamp(soul.y, box.y + 5, box.y + box.h - 5);
          const x = clamp(soul.x + track.heading.x * 0.45 + (fromRight ? -10 : 10), box.x + 8, box.x + box.w - 8);
          const down = y < box.y + box.h / 2;
          const path = [
            { x: fromRight ? box.x + box.w + 10 : box.x - 10, y },
            { x, y },
            { x, y: down ? box.y + box.h + 10 : box.y - 10 },
          ];
          // The paw prints, all the way.
          for (let k = 0; k < 2; k++) {
            const a = path[k];
            const b = path[k + 1];
            const len = Math.hypot(b.x - a.x, b.y - a.y);
            for (let d = 4; d < len; d += 8) {
              const px = a.x + ((b.x - a.x) * d) / len;
              const py = a.y + ((b.y - a.y) * d) / len;
              if (inBox(box, px, py)) bullets.push(new Shot({ x: px, y: py, harmless: true, art: 'charPaw', life: PAWS }));
            }
          }
          runs.push({ path, at: 0, leg: 0, dog: null, puff: 0 });
          made++;
        }
        for (const r of runs) {
          r.at += real;
          if (r.at < PAWS || r.done) continue;
          if (!r.dog) {
            r.dog = new Shot({ x: r.path[0].x, y: r.path[0].y, art: 'charRunner', life: 3, angle: 0 });
            bullets.push(r.dog);
          }
          const a = r.path[r.leg];
          const b = r.path[r.leg + 1];
          const ang = Math.atan2(b.y - a.y, b.x - a.x);
          r.dog.angle = ang;
          r.dog.x += Math.cos(ang) * SPEED * real;
          r.dog.y += Math.sin(ang) * SPEED * real;
          if ((b.x - r.dog.x) * Math.cos(ang) + (b.y - r.dog.y) * Math.sin(ang) <= 0) {
            r.dog.x = b.x;
            r.dog.y = b.y;
            r.leg++;
            if (r.leg === 1) {
              // The corner: cinders kicked back at you (not from right on top of you).
              const aim = Math.atan2(soul.y - b.y, soul.x - b.x);
              if (Math.hypot(soul.x - b.x, soul.y - b.y) > 22) for (const off of [-0.32, 0, 0.32]) {
                const c = new Shot({ x: b.x, y: b.y, warn: 0.35, art: 'charCinder', life: 1.4 });
                go.add(c, Math.cos(aim + off) * 72, Math.sin(aim + off) * 72);
                bullets.push(c);
              }
            }
            if (r.leg >= r.path.length - 1) { r.done = true; r.dog.life = 0; continue; }
          }
          r.puff -= real;
          if (r.puff <= 0 && inBox(box, r.dog.x, r.dog.y)) {
            r.puff = 0.06;
            bullets.push(new Shot({ x: r.dog.x - Math.cos(ang) * 5, y: r.dog.y - Math.sin(ang) * 5, art: 'charSmoke', life: 0.45 }));
          }
        }
      },
    };
  },

  // Bones: it flings charcoal bones that land where you're going (a puff of dust, and a ring of
  // dust as far as it will reach) and spin there like a stick thrown for it, edging after you; each
  // knocks cinders out as it lands. Up to three spin at once.
  scCharBoneSpin(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const track = tracker();
    const go = launcher();
    const MARK = 0.6;
    const SPIN = 2.4;
    const ARM = [6, 12, 18];
    let t = 0;
    let made = 0;
    const bones = [];
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        track.see(soul, real);
        if (t < 6.4 && t >= 0.2 + made * (1.1 / h)) {
          const x = clamp(soul.x + track.heading.x * 0.6 + rand(-8, 8), box.x + 14, box.x + box.w - 14);
          const y = clamp(soul.y + track.heading.y * 0.6 + rand(-8, 8), box.y + 14, box.y + box.h - 14);
          bullets.push(new Shot({ x, y, harmless: true, art: 'charDust', life: MARK }));
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            bullets.push(new Shot({ x: x + Math.cos(a) * 19, y: y + Math.sin(a) * 19, harmless: true, art: 'charPaw', life: MARK }));
          }
          const pieces = [new Shot({ x, y, warn: MARK, art: 'charBone', life: SPIN })];
          for (const side of [0, Math.PI]) for (const d of ARM) {
            const p = new Shot({ x, y, warn: MARK, art: 'charBone', life: SPIN });
            p.side = side;
            p.d = d;
            pieces.push(p);
          }
          bullets.push(...pieces);
          bones.push({ x, y, pieces, a: rand(0, Math.PI), turn: (made % 2 ? 1 : -1) * 1.9, at: 0 });
          made++;
        }
        for (const b of bones) {
          b.at += real;
          if (b.at >= MARK && !b.landed) {
            b.landed = true;
            for (let i = 0; i < 4; i++) {
              const a = Math.PI / 4 + (i * Math.PI) / 2;
              const c = new Shot({ x: b.x, y: b.y, art: 'charCinder', life: 1.2 });
              go.add(c, Math.cos(a) * 66, Math.sin(a) * 66);
              bullets.push(c);
            }
          }
          if (b.at >= MARK && b.at < MARK + SPIN) {
            b.a += b.turn * real;
            // It edges after you as it spins.
            const toward = Math.atan2(soul.y - b.y, soul.x - b.x);
            b.x = clamp(b.x + Math.cos(toward) * 12 * real, box.x + 6, box.x + box.w - 6);
            b.y = clamp(b.y + Math.sin(toward) * 12 * real, box.y + 6, box.y + box.h - 6);
          }
          for (const p of b.pieces) {
            const d = p.d ?? 0;
            p.x = b.x + Math.cos(b.a + (p.side ?? 0)) * d;
            p.y = b.y + Math.sin(b.a + (p.side ?? 0)) * d;
          }
        }
      },
    };
  },

  // ---- SCORCHED ASHLING ----

  // Hop: it breaks off three little lumps of itself, and they come hopping across the box after you,
  // hop after hop, each landing where you're going (the spot shows a scorch as it jumps), and each
  // landing knocks a ring of clods out of it.
  scAshHop(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const track = tracker();
    const go = launcher();
    const HOP = 0.7 / h;
    const REST = 0.32;
    let t = 0;
    const lumps = [];
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        track.see(soul, real);
        if (lumps.length < 3 && t >= 0.2 + lumps.length * 0.55) {
          const y = rand(box.y + 16, box.y + box.h - 16);
          const ball = new Shot({ x: box.x + box.w + 6, y, warn: 0.3, art: 'ashlBall', life: 9 });
          bullets.push(ball);
          lumps.push({ ball, x: ball.x, y, hops: 0, phase: 'rest', clock: 0.3, from: null, to: null });
        }
        for (const l of lumps) {
          if (l.done) continue;
          l.clock -= real;
          if (l.phase === 'rest' && l.clock <= 0) {
            if (l.hops >= 7 || t > 7.3) { l.done = true; l.ball.life = 0; continue; }
            const tx = clamp(soul.x + track.heading.x * 0.7 + rand(-6, 6), box.x + 5, box.x + box.w - 5);
            const ty = clamp(soul.y + track.heading.y * 0.7 + rand(-6, 6), box.y + 5, box.y + box.h - 5);
            l.from = { x: l.x, y: l.y };
            l.to = { x: tx, y: ty };
            bullets.push(new Shot({ x: tx, y: ty, harmless: true, art: 'ashlMark', life: HOP }));
            l.phase = 'hop';
            l.clock = HOP;
            l.hops++;
          }
          if (l.phase === 'hop') {
            const u = Math.min(1, 1 - l.clock / HOP);
            l.x = l.from.x + (l.to.x - l.from.x) * u;
            l.y = l.from.y + (l.to.y - l.from.y) * u;
            l.ball.x = l.x;
            l.ball.y = l.y - Math.sin(Math.PI * u) * 16;
            if (l.clock <= 0) {
              l.phase = 'rest';
              l.clock = REST;
              const turn = rand(0, Math.PI * 2);
              for (let i = 0; i < 5; i++) {
                const a = turn + (i / 5) * Math.PI * 2;
                const c = new Shot({ x: l.x, y: l.y, art: 'ashlClod', life: 1.3 });
                go.add(c, Math.cos(a) * 50, Math.sin(a) * 50);
                bullets.push(c);
              }
            }
          }
        }
      },
    };
  },

  // Gale: the ash blows in a gale that swings round, four gusts a turn. A streak of grains shows
  // which way the next gust blows; then flakes come with it, thick, and every so often a whole sheet
  // of them with one gap a little off where you are. Its ember eyes open downwind and fly at you
  // against the wind.
  scAshGale(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const go = launcher();
    const mid = { x: box.x + box.w / 2, y: box.y + box.h / 2 };
    const WINDS = [0, Math.PI, Math.PI * 0.75, Math.PI * 0.25, Math.PI * 0.5];
    const GUST = 1.9;
    const SHOW = 0.45;
    let t = 0;
    let gusts = 0;
    let wind = null;
    let last = -1;
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        if (gusts < 4 && t >= 0.2 + gusts * GUST) {
          let k;
          do k = Math.floor(rand(0, WINDS.length)); while (k === last);
          last = k;
          const a = WINDS[k];
          wind = { a, dx: Math.cos(a), dy: Math.sin(a), px: -Math.sin(a), py: Math.cos(a), at: 0, flake: 0, sheet: SHOW + 0.25, eyes: SHOW + 0.6, sheets: 0 };
          // Grains streaming the way it will blow.
          for (let i = 0; i < 10; i++) {
            const s = rand(-34, 34);
            const g = new Shot({ x: mid.x - wind.dx * 36 + wind.px * s, y: mid.y - wind.dy * 36 + wind.py * s, harmless: true, art: 'ashlGrain', life: SHOW });
            go.add(g, wind.dx * 120, wind.dy * 120);
            bullets.push(g);
          }
          gusts++;
        }
        if (!wind) return;
        wind.at += real;
        if (wind.at < SHOW || wind.at > GUST + 0.1) return;
        const across = (soul.x - mid.x) * wind.px + (soul.y - mid.y) * wind.py;
        wind.flake -= real;
        if (wind.flake <= 0) {
          wind.flake = 0.1 / h;
          const s = rand(-56, 56);
          const f = new Shot({ x: mid.x - wind.dx * 60 + wind.px * s, y: mid.y - wind.dy * 60 + wind.py * s, art: 'ashlFlake', life: 2.4, wobble: { frequency: 6, amplitude: 1.5 } });
          go.add(f, wind.dx * 64 + rand(-6, 6), wind.dy * 64 + rand(-6, 6));
          bullets.push(f);
        }
        if (wind.at >= wind.sheet) {
          wind.sheet += 0.6 / h;
          const gap = across + (wind.sheets % 2 ? 11 : -11);
          for (let s = -56; s <= 56; s += 7) {
            if (Math.abs(s - gap) < 9) continue;
            const f = new Shot({ x: mid.x - wind.dx * 58 + wind.px * s, y: mid.y - wind.dy * 58 + wind.py * s, art: 'ashlFlake', life: 2.4 });
            go.add(f, wind.dx * 72, wind.dy * 72);
            bullets.push(f);
          }
          wind.sheets++;
        }
        if (wind.at >= wind.eyes) {
          wind.eyes += 1.2;
          for (const off of [-5, 5]) {
            const x = clamp(mid.x + wind.dx * 33 + wind.px * (across + off), box.x + 4, box.x + box.w - 4);
            const y = clamp(mid.y + wind.dy * 33 + wind.py * (across + off), box.y + 4, box.y + box.h - 4);
            const a = Math.atan2(soul.y - y, soul.x - x);
            const eye = new Shot({ x, y, warn: 0.5, art: 'ashlEye', life: 1.6 });
            go.add(eye, Math.cos(a) * 92, Math.sin(a) * 92);
            bullets.push(eye);
          }
        }
      },
    };
  },

  // ---- SCORCHED PEATSTACK ----

  // Topple: a tall stack of turfs stands up out of the floor beside you (ash trickles first) and
  // topples over toward you like a felled tree, slowly, then fast. Where it hits the floor it bursts
  // into sparks, some thrown up, some flung straight at you. The last one is two stacks at once,
  // one each side, falling toward each other.
  scPeatTopple(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const track = tracker();
    const go = launcher();
    const COUNT = 7;
    const STEP = 7;
    const SHOW = 0.55;
    const STAND = 0.4;
    const FALL = 0.9 / h;
    const LIE = 0.35;
    const floor = box.y + box.h - 2;
    let t = 0;
    let made = 0;
    const stacks = [];
    const raise = (x0, dir) => {
      const turfs = [];
      for (let i = 0; i < COUNT; i++) {
        const turf = new Shot({ x: x0, y: floor - (i + 0.5) * STEP, warn: SHOW, art: 'peatTurf', life: STAND + FALL + LIE });
        turf.d = (i + 0.5) * STEP;
        turfs.push(turf);
      }
      for (let i = 0; i < 4; i++) bullets_.push(new Shot({ x: x0 + rand(-3, 3), y: floor - COUNT * STEP + rand(0, 10), harmless: true, art: 'peatGrain', life: SHOW, vy: 0 }));
      bullets_.push(...turfs);
      stacks.push({ x0, dir, turfs, at: 0 });
    };
    let bullets_ = null;
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        go.run();
        bullets_ = bullets;
        const real = dt / density;
        t += real;
        track.see(soul, real);
        if (made < 4 && t >= 0.2 + made * (1.9 / h)) {
          if (made === 3) {
            for (const side of [-1, 1]) {
              const x0 = clamp(soul.x + side * 30, box.x + 4, box.x + box.w - 4);
              raise(x0, -side);
            }
          } else {
            const side = made % 2 ? -1 : 1;
            let x0 = soul.x + side * 26;
            if (x0 < box.x + 4 || x0 > box.x + box.w - 4) x0 = soul.x - side * 26;
            x0 = clamp(x0, box.x + 4, box.x + box.w - 4);
            raise(x0, Math.sign(soul.x - x0) || -side);
          }
          made++;
        }
        for (const s of stacks) {
          s.at += real;
          const u = clamp((s.at - SHOW - STAND) / FALL, 0, 1);
          const th = (Math.PI / 2) * u * u;
          for (const turf of s.turfs) {
            turf.x = s.x0 + s.dir * Math.sin(th) * turf.d;
            turf.y = floor - Math.cos(th) * turf.d;
          }
          if (u >= 1 && !s.burst) {
            s.burst = true;
            s.turfs.forEach((turf, i) => {
              if (i % 2) return;
              const spark = new Shot({ x: turf.x, y: turf.y - 3, art: 'peatSpark', life: 1.4, gravity: 120 });
              spark.burns = true;
              go.add(spark, rand(-30, 30), -rand(70, 100));
              bullets.push(spark);
            });
            const top = s.turfs[s.turfs.length - 1];
            const aim = Math.atan2(soul.y + track.heading.y * 0.3 - top.y, soul.x + track.heading.x * 0.3 - top.x);
            for (const off of [-0.28, 0, 0.28]) {
              const spark = new Shot({ x: top.x, y: top.y - 2, warn: 0.12, art: 'peatSpark', life: 1.4 });
              spark.burns = true;
              go.add(spark, Math.cos(aim + off) * 100, Math.sin(aim + off) * 100);
              bullets.push(spark);
            }
          }
        }
      },
    };
  },

  // Bellows: it breathes like a forge's bellows. Breathing in, smoke and sparks are pulled across
  // the box from the far side into its mouth on the right, faster as they come; breathing out, it
  // blows two fans of sparks back at you, the gap in the first a little off you, the gap in
  // the second where you are. Three breaths.
  scPeatBellows(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const go = launcher();
    const IN = 1.5;
    const OUT = 1.0;
    const BREATH = IN + OUT;
    let t = 0;
    let breaths = 0;
    let breath = null;
    const drawn = [];
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        if (breaths < 3 && t >= 0.2 + breaths * BREATH) {
          breath = { at: 0, mouth: { x: box.x + box.w - 3, y: clamp(soul.y + rand(-8, 8), box.y + 6, box.y + box.h - 6) }, pull: 0, fans: 0 };
          breaths++;
        }
        if (breath) {
          breath.at += real;
          if (breath.at < IN - 0.2) {
            breath.pull -= real;
            if (breath.pull <= 0) {
              breath.pull = 0.075 / h;
              // From the far side or the top or bottom, drawn toward the mouth.
              const where = Math.random();
              const x = where < 0.6 ? box.x - 4 : rand(box.x, box.x + box.w * 0.7);
              const y = where < 0.6 ? rand(box.y + 2, box.y + box.h - 2) : where < 0.8 ? box.y - 4 : box.y + box.h + 4;
              const spark = Math.random() < 0.3;
              const shot = new Shot({ x, y, art: spark ? 'peatSpark' : 'peatPuff', life: 2.2 });
              if (spark) shot.burns = true;
              drawn.push({ shot, mouth: breath.mouth });
              bullets.push(shot);
            }
          } else if (breath.at >= IN && breath.fans < 2 && breath.at >= IN + breath.fans * 0.3) {
            const m = breath.mouth;
            const toSoul = Math.atan2(soul.y - m.y, soul.x - m.x);
            const gapAt = toSoul + (breath.fans === 0 ? (Math.random() < 0.5 ? -1 : 1) * 0.3 : 0);
            // (The fan is blown at you, wherever you are, so hiding up by its mouth doesn't work.)
            for (let i = -8; i <= 8; i++) {
              const a = toSoul + i * 0.11;
              if (Math.abs(((a - gapAt + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.13) continue;
              const spark = new Shot({ x: m.x, y: m.y, warn: 0.2, art: 'peatSpark', life: 1.6 });
              spark.burns = true;
              go.add(spark, Math.cos(a) * 92, Math.sin(a) * 92);
              bullets.push(spark);
            }
            breath.fans++;
          }
        }
        // What's being breathed in speeds up toward the mouth.
        for (const d of drawn) {
          const s = d.shot;
          if (s.life <= 0 || s.age > 2.2) continue;
          d.speed = (d.speed ?? 20) + 70 * real;
          const a = Math.atan2(d.mouth.y - s.y, d.mouth.x - s.x);
          s.x += Math.cos(a) * d.speed * real;
          s.y += Math.sin(a) * d.speed * real;
          if (s.x > d.mouth.x - 3) s.life = 0;
        }
      },
    };
  },

  // ---- SCORCHED FURZEPIG ----

  // Ricochet: curled into a ball, it flies across the box and sticks in the wall; it shakes there a
  // moment, a scuffle of ash showing the way it will go next (straight at you, then holding), sheds
  // a fan of thorns, and flies off again. Seven walls.
  scFurzRicochet(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const go = launcher();
    const STUCK = 0.5 / h;
    const SPEED = 150;
    const r = 4.2;
    let t = 0;
    let ball = null;
    let legs = 0;
    let stuck = 0;
    let aim = 0;
    let marks = [];
    return {
      duration: 8.2,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        if (!ball && t >= 0.2) {
          ball = new Shot({ x: box.x + box.w - r, y: clamp(soul.y + rand(-20, 20), box.y + r, box.y + box.h - r), warn: 0.5, art: 'furzBall', life: 9 });
          bullets.push(ball);
          stuck = STUCK + 0.5;
          marks = [];
        }
        if (!ball || ball.done) return;
        if (stuck > 0) {
          stuck -= real;
          // The way it will go: at you until the last 0.15 s.
          if (stuck > 0.15) aim = Math.atan2(soul.y - ball.y, soul.x - ball.x);
          if (!marks.length) {
            for (let i = 0; i < 5; i++) {
              const m = new Shot({ x: ball.x, y: ball.y, harmless: true, art: 'furzMark', life: Math.max(0.2, stuck) });
              marks.push(m);
              bullets.push(m);
            }
          }
          marks.forEach((m, i) => {
            m.x = ball.x + Math.cos(aim) * (10 + i * 9);
            m.y = ball.y + Math.sin(aim) * (10 + i * 9);
          });
          if (stuck <= 0) {
            marks = [];
            legs++;
            // Thorns shaken off as it springs away.
            const spray = Math.atan2(soul.y - ball.y, soul.x - ball.x);
            for (const off of [-0.5, 0.5]) {
              const th = new Shot({ x: ball.x, y: ball.y, art: 'furzThorn', life: 1.4, angle: spray + off });
              go.add(th, Math.cos(spray + off) * 95, Math.sin(spray + off) * 95);
              bullets.push(th);
            }
          }
          return;
        }
        ball.x += Math.cos(aim) * SPEED * real;
        ball.y += Math.sin(aim) * SPEED * real;
        const hit = ball.x < box.x + r || ball.x > box.x + box.w - r || ball.y < box.y + r || ball.y > box.y + box.h - r;
        if (hit) {
          ball.x = clamp(ball.x, box.x + r, box.x + box.w - r);
          ball.y = clamp(ball.y, box.y + r, box.y + box.h - r);
          if (legs >= 7 || t > 7.4) { ball.done = true; ball.life = 0; return; }
          stuck = STUCK;
          // A fan of thorns off the wall, in toward the box.
          const inward = Math.atan2(box.y + box.h / 2 - ball.y, box.x + box.w / 2 - ball.x);
          for (const off of [-0.6, -0.2, 0.2, 0.6]) {
            const th = new Shot({ x: ball.x, y: ball.y, warn: 0.1, art: 'furzThorn', life: 1.4, angle: inward + off });
            go.add(th, Math.cos(inward + off) * 80, Math.sin(inward + off) * 80);
            bullets.push(th);
          }
        }
      },
    };
  },

  // Bristle: it bristles, and a row of thorns stands up along one wall of the box, pointing in, with
  // a gap a little way off where you are; then they all shoot across. The walls take turns round
  // the box, so the rows cross each other.
  scFurzBristle(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const go = launcher();
    const SIDES = ['right', 'bottom', 'left', 'top'];
    const WARN = 0.5;
    const SPEED = 100;
    let t = 0;
    let rows = 0;
    let start = Math.floor(rand(0, 4));
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        if (t < 7.0 && t >= 0.2 + rows * (0.72 / h)) {
          const side = SIDES[(start + rows) % 4];
          const across = side === 'left' || side === 'right';
          const lo = across ? box.y : box.x;
          const len = across ? box.h : box.w;
          const at = across ? soul.y : soul.x;
          const gap = clamp(at + (rows % 2 ? 1 : -1) * rand(10, 16), lo + 8, lo + len - 8);
          const dir = { right: Math.PI, left: 0, top: Math.PI / 2, bottom: -Math.PI / 2 }[side];
          for (let p = lo + 3; p < lo + len; p += 6) {
            if (Math.abs(p - gap) < 7.5) continue;
            const x = side === 'right' ? box.x + box.w - 3 : side === 'left' ? box.x + 3 : p;
            const y = side === 'bottom' ? box.y + box.h - 3 : side === 'top' ? box.y + 3 : p;
            const th = new Shot({ x, y, warn: WARN, art: 'furzThorn', life: 1.4, angle: dir });
            go.add(th, Math.cos(dir) * SPEED, Math.sin(dir) * SPEED);
            bullets.push(th);
          }
          rows++;
        }
      },
    };
  },

  // ---- SCORCHED KINDLE BEETLE ----

  // Swarm: dor beetles come in from all round and fly in a ring about you, the ring drifting after
  // you; then one at a time they peel off, each hanging still a moment, pointed at you, before it
  // darts in. Two swarms.
  scKndlSwarm(box, density, { Shot, rand }) {
    const h = heat(density);
    const go = launcher();
    const N = 9;
    let t = 0;
    let swarms = 0;
    const live = [];
    return {
      duration: 8.2,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        if (swarms < 2 && t >= 0.2 + swarms * 3.8) {
          const s = { cx: soul.x, cy: soul.y, a: rand(0, Math.PI * 2), turn: swarms % 2 ? 1.7 : -1.7, at: 0, flyers: [], next: 1.0, gone: 0 };
          for (let i = 0; i < N; i++) {
            const f = new Shot({ x: soul.x, y: soul.y, warn: 0.3, art: 'kndlFlyer', life: 4.2, angle: 0 });
            f.k = i;
            s.flyers.push(f);
            bullets.push(f);
          }
          live.push(s);
          swarms++;
        }
        for (const s of live) {
          s.at += real;
          s.a += s.turn * real;
          // The ring drifts after you, slower than you move.
          const dx = soul.x - s.cx;
          const dy = soul.y - s.cy;
          const dist = Math.hypot(dx, dy);
          if (dist > 1) { s.cx += (dx / dist) * Math.min(dist, 26 * real); s.cy += (dy / dist) * Math.min(dist, 26 * real); }
          const r = s.at < 0.8 ? 64 - 30 * (s.at / 0.8) : Math.max(26, 34 - (s.at - 0.8) * 4);
          if (s.at >= s.next && s.gone < N) {
            s.next += 0.3 / h;
            const f = s.flyers[s.gone++];
            f.peel = 0.25;
          }
          for (const f of s.flyers) {
            if (f.dart) continue;
            if (f.peel !== undefined) {
              f.peel -= real;
              f.angle = Math.atan2(soul.y - f.y, soul.x - f.x);
              if (f.peel <= 0) {
                f.dart = true;
                f.life = Math.min(f.life, f.age - f.warn + 1.1);
                go.add(f, Math.cos(f.angle) * 150, Math.sin(f.angle) * 150);
              }
              continue;
            }
            const a = s.a + (f.k / N) * Math.PI * 2;
            f.x = s.cx + Math.cos(a) * r;
            f.y = s.cy + Math.sin(a) * r;
            f.angle = a + (Math.sign(s.turn) * Math.PI) / 2;
          }
        }
      },
    };
  },

  // Split: it rolls its great ball in after you, the ball turning toward you as it comes and
  // spitting embers out of both sides as it turns; then the ball cracks (it shudders first) and
  // splits into three that fly apart, one at you, bouncing off the walls until each breaks into
  // crumbs. Three balls, from the right, the left, the right.
  scKndlSplit(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const go = launcher();
    const ROLL = 1.8;
    const SHAKE = 0.3;
    let t = 0;
    let made = 0;
    const balls = [];
    const pieces = [];
    return {
      duration: 8.2,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        if (made < 3 && t >= 0.2 + made * 2.6) {
          const fromRight = made % 2 === 0;
          const x = fromRight ? box.x + box.w + 6 : box.x - 6;
          const y = clamp(soul.y, box.y + 8, box.y + box.h - 8);
          const ball = new Shot({ x, y, warn: 0.4, art: 'kndlBallL', life: ROLL + SHAKE + 0.4 });
          bullets.push(ball);
          balls.push({ ball, heading: fromRight ? Math.PI : 0, at: 0, spit: 0.3, spits: 0 });
          made++;
        }
        for (const b of balls) {
          if (b.done) continue;
          b.at += real;
          if (b.at < 0.4) continue;
          const run = b.at - 0.4;
          if (run < ROLL) {
            const want = Math.atan2(soul.y - b.ball.y, soul.x - b.ball.x);
            const diff = ((want - b.heading + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
            b.heading += clamp(diff, -1.3 * real, 1.3 * real);
            b.ball.x = clamp(b.ball.x + Math.cos(b.heading) * 58 * h * real, box.x - 8, box.x + box.w + 8);
            b.ball.y = clamp(b.ball.y + Math.sin(b.heading) * 58 * h * real, box.y + 6, box.y + box.h - 6);
            b.spit -= real;
            if (b.spit <= 0) {
              b.spit = 0.32 / h;
              const side = b.heading + (b.spits % 2 ? Math.PI / 2 : -Math.PI / 2);
              const e = new Shot({ x: b.ball.x, y: b.ball.y, art: 'kndlEmber', life: 1.2 });
              e.burns = true;
              go.add(e, Math.cos(side) * 62, Math.sin(side) * 62);
              bullets.push(e);
              b.spits++;
            }
          } else if (run < ROLL + SHAKE) {
            b.ball.x += rand(-1, 1);
          } else {
            b.done = true;
            b.ball.life = 0;
            const x = clamp(b.ball.x, box.x + 4, box.x + box.w - 4);
            const y = clamp(b.ball.y, box.y + 4, box.y + box.h - 4);
            const aim = Math.atan2(soul.y - y, soul.x - x);
            for (let k = 0; k < 3; k++) {
              const a = aim + (k * Math.PI * 2) / 3;
              const m = new Shot({ x, y, art: 'kndlBallM', life: 1.4, bounce: true });
              go.add(m, Math.cos(a) * 100, Math.sin(a) * 100);
              pieces.push(m);
              bullets.push(m);
            }
          }
        }
        for (const m of pieces) {
          if (m.burst || m.age < m.life) continue;
          m.burst = true;
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 + rand(0, 0.5);
            const c = new Shot({ x: m.x, y: m.y, art: 'kndlCrumb', life: 1.1 });
            go.add(c, Math.cos(a) * 58, Math.sin(a) * 58);
            bullets.push(c);
          }
        }
      },
    };
  },
};
