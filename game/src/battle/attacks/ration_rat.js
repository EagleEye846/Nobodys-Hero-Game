import { defineBulletArt, Shot as PlainShot, Line as PlainLine } from '../projectiles.js';
import { RATION_RAT_PALETTE, RATION_RAT_RUN_FRAMES } from '../../data/art/ration_rat.js';

// (draft) The Ration Rat's attacks. A big rat in a ration-tin helmet, guarding
// Cinderford's stores for a town that is never coming back to eat them.
// Everything it throws is out of the stores: tins of beans lobbed into the box
// that burst into beans where they land (the spot is marked first); a scuttle
// line of its little cousins running along the floor in rows, each row's
// dust kicked up at the edge first; a wedge of old cheese that rolls in and
// bounces round the box, shedding crumbs at every bump; and crumbs falling off
// the ship's biscuit it's nibbling above the box, with a clear lane that
// wanders and a whole chunk now and then, aimed at you. It sits to the right
// of the box.
// (28 Nov 2026, draft) Two more, both about the stores: the top shelf, a row
// of tins along the top of the box that it knocks over end to end like
// dominoes (each one rocks first), restocks, and knocks over again the other
// way, then from both ends at once; and its hoard, a heap of tins and cheese
// on the floor that it guards with its bent fork, swinging it over the heap,
// flicking a tin at you at the end of each swing, and picking the whole heap
// up and running it across to the other side. The cheese got sharper: three
// wedges (the last dropped in from above), rind flying off at you from every
// wall it hits, and more crumbs off every hop.
//
// `update` is given dt times density, so each attack keeps its own real clock
// (`real += dt / density`); new bullets' vx/vy are multiplied by its speed.

const TIN = {
  o: '#4e5a30', O: '#76864a', i: '#b8b6a6', I: '#e4e2d4', l: '#9a3a26',
  b: '#a8542a', B: '#d8803c', r: '#7a2a1a',
  Y: '#f2c84a', y: '#fff0a0', c: '#c8962a', h: '#9a6a1e',
  t: '#b89058', T: '#e0c48c', g: '#8b8782', G: '#b9b4ac',
};

// A tin of beans (army issue), tumbling.
defineBulletArt('ratTin', {
  frames: [['.iii.', 'oOooo', 'olllo', 'oOooo', '.iii.'], ['iooi.', 'oOlo.', 'oOlli', '.olOo', '..ioi']],
  palette: TIN,
  radius: 2.6,
  frameSeconds: 0.1,
});
// A baked bean, a hundred years old.
defineBulletArt('ratBean', {
  frames: [['.BB', 'BbB', 'bb.'], ['BB.', 'BbB', '.bb']],
  palette: TIN,
  radius: 1.5,
  frameSeconds: 0.16,
});
// Where a tin will land (harmless).
defineBulletArt('ratMark', {
  frames: [['r...r', '..B..', 'r...r'], ['.r.r.', 'r.B.r', '.r.r.']],
  palette: TIN,
  radius: 1,
  frameSeconds: 0.1,
  rim: false,
});
// A wedge of old cheese, rolling (it spins).
defineBulletArt('ratCheese', {
  frames: [['......Yy.', '....YYhYc', '..YYYYYYc', 'YhYYYYhYc', 'YYYYYYYYc', 'ccccccccc']],
  palette: TIN,
  radius: 3.8,
  spin: 7,
});
// A crumb of ship's biscuit.
defineBulletArt('ratCrumb', {
  frames: [['tT', 'Tt'], ['Tt', 'tT']],
  palette: TIN,
  radius: 1.3,
  frameSeconds: 0.2,
});
// A whole chunk of the biscuit, with its holes.
defineBulletArt('ratChunk', {
  frames: [['.TTTT.', 'TThThT', 'TTTTTt', 'ThThTt', '.tttt.']],
  palette: TIN,
  radius: 2.9,
  spin: 3,
});
// Dust kicked up where a row of rats is about to come in (harmless).
defineBulletArt('ratDust', {
  frames: [['.g.', 'gGg', '.g.'], ['g.g', '.G.', 'g.g']],
  palette: TIN,
  radius: 1,
  frameSeconds: 0.1,
  rim: false,
});
// Its little cousins, running in their own tins (facing left, and right).
const mirror = (rows) => rows.map((row) => [...row].reverse().join(''));
defineBulletArt('ratRunL', {
  frames: RATION_RAT_RUN_FRAMES,
  palette: RATION_RAT_PALETTE,
  hitbox: { w: 10, h: 5 },
  frameSeconds: 0.08,
});
defineBulletArt('ratRunR', {
  frames: RATION_RAT_RUN_FRAMES.map(mirror),
  palette: RATION_RAT_PALETTE,
  hitbox: { w: 10, h: 5 },
  frameSeconds: 0.08,
});
// (28 Nov 2026, draft) A tin standing on the top shelf, upright and still.
defineBulletArt('ratTinUp', {
  frames: [['.iii.', 'oOooo', 'olllo', 'oOooo', '.iii.']],
  palette: TIN,
  radius: 2.6,
});
// Its hoard on the floor: tins, a wedge of cheese and a biscuit, heaped up.
defineBulletArt('ratHeap', {
  frames: [[
    '......YYy........',
    '....iiYYYcTT.....',
    '...oOooYYcTTTt...',
    '..iolllohYcThTt..',
    '.ooOooiiiTTTTt...',
    'oolllooOooiiiYYc.',
    'oOoooolllloYYYYYc',
    'ccciiiioOooohccTt',
  ]],
  palette: TIN,
  hitbox: { w: 15, h: 7 },
});
// The head of its bent fork (pointing along the fork; the bottom tine is bent).
defineBulletArt('ratFork', {
  frames: [['.gGGGG', 'gg....', 'ggGGGG', 'gg....', '.gGGg.']],
  palette: TIN,
  radius: 2.6,
  rotate: true,
});

// The top shelf and the hoard move by their own clocks: born with vx/vy 0 (so
// the battle's speed setting leaves them alone) and `drives` (so the dodging
// bot runs their own update on its copies, the way a player reads them).
const TUMBLE = new PlainShot({ x: 0, y: 0, art: 'ratTin' }).art;

// The shelf itself: a plank across the top of the box on two brackets fixed
// to the walls (harmless; it is only there to stand the tins on).
class Shelf {
  constructor(box, y, life) {
    Object.assign(this, { x: box.x + box.w / 2, y, left: box.x, w: box.w, life, age: 0, dmg: null, grazed: false, vx: 0, vy: 0, drives: true, harmless: true, breakable: false });
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.life + 0.25; }

  edgeDistance() { return Infinity; }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, this.age / 0.3, (this.life + 0.25 - this.age) / 0.25));
    const y = Math.round(this.y);
    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(this.left, y, this.w, 2);
    ctx.fillStyle = '#8a5e30';
    ctx.fillRect(this.left, y, this.w, 1);
    // A bracket at each end, from under the plank down to the wall.
    ctx.fillStyle = '#3a2a1a';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(this.left + 3 - i, y + 2 + i, 1, 1);
      ctx.fillRect(this.left + this.w - 4 + i, y + 2 + i, 1, 1);
    }
    ctx.restore();
  }
}

// A tin on the shelf: it stands there (harmless till it's knocked: you can
// pass under the shelf), rocks when the one next to it knocks it (`tip`, its
// own age then; it hurts from then on), and falls.
class ShelfTin extends PlainShot {
  constructor({ x, y, floor, tip, warn = 0.35 }) {
    super({ x, y, art: 'ratTinUp', warn, life: 30 });
    Object.assign(this, { bx: x, top: y, floor, tip, drives: true });
  }

  get active() {
    return super.active && this.age >= this.tip;
  }

  update(dt) {
    this.age += dt;
    const t = this.age - this.tip;
    if (t < 0) return;
    if (t < 0.3) {
      this.x = this.bx + Math.sin(t * 45) * 1;
      return;
    }
    this.x = this.bx;
    if (this.art !== TUMBLE) this.art = TUMBLE;
    const f = t - 0.3;
    this.y = this.top + 130 * f * f;
    if (this.y < this.floor) return;
    this.y = this.floor;
    if (!this.landed) {
      this.landed = true;
      this.life = this.age - this.warn;
    }
  }
}

// Where the hoard is at `t` (its own age): `plan.segs` are guards (it stands
// at x and swings its fork over the heap, `sweep` radians each way, `period`
// a swing out and back) and carries (it runs the heap from x0 to x1, the fork
// held up short).
function hoardAt(plan, t) {
  let s = plan.segs[0];
  for (const seg of plan.segs) if (t >= seg.from) s = seg;
  if (s.kind === 'carry') {
    const k = Math.max(0, Math.min(1, (t - s.from) / (s.to - s.from)));
    const e = k * k * (3 - 2 * k);
    return { x: s.x0 + (s.x1 - s.x0) * e, angle: -Math.PI / 2, reach: 40 };
  }
  const u = Math.max(0, t - s.from);
  const swing = t <= s.to ? Math.sin((2 * Math.PI * u) / s.period) : 0;
  const ease = Math.max(0, Math.min(1, u / 0.3, (s.to - t) / 0.3));
  return { x: s.x, angle: -Math.PI / 2 + s.sweep * swing * s.dir, reach: 40 + (s.reach - 40) * ease };
}

class Heap extends PlainShot {
  constructor(plan) {
    super({ x: plan.segs[0].x, y: plan.floor - 4, art: 'ratHeap', warn: plan.warn, life: plan.end - plan.warn });
    Object.assign(this, { plan, drives: true, breakable: false });
  }

  update(dt) {
    this.age += dt;
    this.x = hoardAt(this.plan, this.age).x;
  }
}

// The fork's shaft, from the top of the heap.
class Pike extends PlainLine {
  constructor(plan) {
    super({ x: plan.segs[0].x, y: plan.floor - 8, angle: -Math.PI / 2, length: 40, thickness: 2, warn: plan.warn, life: plan.end - plan.warn, color: '#9a9488' });
    Object.assign(this, { plan, drives: true, breakable: false });
  }

  update(dt) {
    this.age += dt;
    const p = hoardAt(this.plan, this.age);
    this.x = p.x;
    this.angle = p.angle;
    this.length = Math.max(0, p.reach - 5);
  }
}

// The fork's head, on the end of the shaft.
class ForkHead extends PlainShot {
  constructor(plan) {
    super({ x: plan.segs[0].x, y: plan.floor - 48, art: 'ratFork', warn: plan.warn, life: plan.end - plan.warn });
    Object.assign(this, { plan, drives: true, breakable: false });
  }

  update(dt) {
    this.age += dt;
    const p = hoardAt(this.plan, this.age);
    this.angle = p.angle;
    this.x = p.x + Math.cos(p.angle) * (p.reach - 2);
    this.y = this.plan.floor - 8 + Math.sin(p.angle) * (p.reach - 2);
  }
}

// (28 Nov 2026, draft) Its cousins running up and down the box, for the
// follow-the-leader rows (the running rat turned on its side).
const turnCW = (rows) => [...rows[0]].map((_, c) => rows.map((r) => r[c]).reverse().join(''));
const turnCCW = (rows) => [...rows[0]].map((_, c) => rows.map((r) => r[r.length - 1 - c]).join(''));
defineBulletArt('ratRunU', {
  frames: RATION_RAT_RUN_FRAMES.map(turnCW),
  palette: RATION_RAT_PALETTE,
  hitbox: { w: 5, h: 10 },
  frameSeconds: 0.08,
});
defineBulletArt('ratRunD', {
  frames: RATION_RAT_RUN_FRAMES.map(turnCCW),
  palette: RATION_RAT_PALETTE,
  hitbox: { w: 5, h: 10 },
  frameSeconds: 0.08,
});
const RUN_ART = Object.fromEntries(['L', 'R', 'U', 'D'].map((d) => [d, new PlainShot({ x: 0, y: 0, art: `ratRun${d}` }).art]));

// One of its cousins in a row, following the leader along `pts`, `back`
// pixels behind it, at a steady run (its own clock: `drives`).
const RUN_SPEED = 88;
class Cousin extends PlainShot {
  constructor({ pts, back, warn }) {
    super({ x: pts[0][0], y: pts[0][1], art: 'ratRunL', warn, life: 30 });
    let total = 0;
    for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    Object.assign(this, { pts, back, total, drives: true, wobble: null });
    this.life = (total + back) / RUN_SPEED;
    this.place();
  }

  place() {
    let d = RUN_SPEED * Math.max(0, this.age - this.warn) - this.back;
    const { pts } = this;
    let i = 1;
    // (Behind the leader's start, it waits out of sight along the first leg.)
    for (; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (d <= len) break;
      d -= len;
    }
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const ux = (bx - ax) / len;
    const uy = (by - ay) / len;
    this.x = ax + ux * d;
    this.y = ay + uy * d + (Math.abs(ux) > 0.5 ? Math.sin(this.age * 22) * 1 : 0);
    this.art = RUN_ART[Math.abs(ux) > 0.5 ? (ux < 0 ? 'L' : 'R') : (uy < 0 ? 'U' : 'D')];
  }

  update(dt) {
    this.age += dt;
    this.place();
  }

  // (Gone only when its run is over: the back of the row starts well out of the box.)
  isGone() {
    return this.age >= this.warn + this.life + 0.25;
  }
}

export const RATION_RAT_ATTACKS = {
  // Beans: it lobs tins of beans into the box, one after another, each in an
  // arc onto a marked spot (every other one where you are); a tin bursts into
  // a ring of beans where it lands. The last two come together.
  ratBeans(box, density, { Shot, rand, clamp }) {
    let real = 0;
    let n = 0;
    const tins = [];
    // (28 Nov 2026: layered on another of its attacks, at a light density, five tins.)
    const plan = density < 1.2 ? [0.2, 1.4, 2.6, 3.8, 5.0] : [0.2, 1.0, 1.8, 2.6, 3.4, 4.2, 5.0, 5.05];
    return {
      duration: 7.4,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (n < plan.length && real >= plan[n]) {
          const k = n++;
          const aimed = k % 2 === 0;
          const tx = aimed ? clamp(soul.x + rand(-3, 3), box.x + 6, box.x + box.w - 6) : rand(box.x + 8, box.x + box.w - 8);
          const ty = aimed ? clamp(soul.y + rand(-3, 3), box.y + 6, box.y + box.h - 6) : rand(box.y + 8, box.y + box.h - 8);
          const flight = 0.95;
          bullets.push(new Shot({ x: tx, y: ty, harmless: true, art: 'ratMark', life: flight }));
          const tin = new Shot({ x: box.x + box.w + 14, y: box.y - 8, art: 'ratTin', life: 9 });
          Object.assign(tin, { sx: tin.x, sy: tin.y, tx, ty, at: 0, flight, ring: 6 + (k >= 6 ? 1 : 0), turn: rand(0, Math.PI * 2) });
          bullets.push(tin);
          tins.push(tin);
        }
        for (const tin of tins) {
          if (tin.burst) continue;
          tin.at += dt / density;
          const s = Math.min(1, tin.at / tin.flight);
          const peak = 26;
          tin.x = tin.sx + (tin.tx - tin.sx) * s;
          tin.y = tin.sy + (tin.ty - tin.sy) * s - 4 * peak * s * (1 - s);
          if (s < 1) continue;
          tin.burst = true;
          tin.life = tin.age - tin.warn;
          for (let i = 0; i < tin.ring; i++) {
            const a = tin.turn + (i / tin.ring) * Math.PI * 2;
            bullets.push(new Shot({ x: tin.tx, y: tin.ty, vx: Math.cos(a) * 32, vy: Math.sin(a) * 32, accel: -12, art: 'ratBean', life: 1.8 }));
          }
        }
      },
    };
  },

  // Scuttle: a line of its little cousins runs along the floor in a row, nose
  // to tail, the dust kicked up at the edge they come in from. From either
  // side by turns, every third row along yours; later two rows at once from
  // opposite sides.
  // (28 Nov 2026, draft) Sharper: every other row is a follow-the-leader
  // line: the leader turns at your column (dust marks the corner), runs to
  // your row and back along it the way it came, and the rest follow it round,
  // hooking round where you were. Two rows at once from the third row on,
  // ten rows (were eight) of seven.
  // (Every rat in a row now runs: the back ones used to vanish before they
  // got in.)
  ratScuttle(box, density, { Shot, rand, clamp }) {
    let real = 0;
    let n = 0;
    let lastY = null;
    // (28 Nov 2026: ten rows, quicker, was eight 0.8 s apart.)
    const plan = [0.2, 0.85, 1.5, 2.15, 2.8, 3.45, 4.1, 4.75, 5.4, 6.05];
    // (Layered on another of its attacks, at a light density: single rows till late.)
    const layered = density < 1.2;
    const row = (y) => clamp(y, box.y + 5, box.y + box.h - 5);
    const dust = (bullets, x, y, warn) => {
      for (let j = 0; j < 3; j++) bullets.push(new Shot({ x, y: y + (j - 1) * 3, harmless: true, art: 'ratDust', life: warn }));
    };
    // A row of seven along `pts` (the first just outside the box).
    const line = (bullets, pts) => {
      const warn = 0.6;
      for (let i = 0; i < 7; i++) bullets.push(new Cousin({ pts, back: i * 12, warn }));
    };
    const straight = (bullets, y, fromRight) => {
      dust(bullets, fromRight ? box.x + box.w - 2 : box.x + 2, y, 0.6);
      const x0 = fromRight ? box.x + box.w + 8 : box.x - 8;
      const x1 = fromRight ? box.x - 80 : box.x + box.w + 80;
      line(bullets, [[x0, y], [x1, y]]);
    };
    return {
      duration: 7.6,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (n >= plan.length || real < plan[n]) return;
        const k = n++;
        const fromRight = k % 2 === 0;
        let y = k % 3 === 0 ? row(soul.y) : row(rand(box.y + 5, box.y + box.h - 5));
        // (Never two rows in a row on top of each other.)
        if (lastY !== null && Math.abs(y - lastY) < 10 && k % 3 !== 0) y = row(y + (y < box.y + box.h / 2 ? 18 : -18));
        lastY = y;
        if (k % 2 === 1) {
          // Follow the leader: in along a row well away from yours, round the
          // corner at your column, down (or up) to your row, and round again
          // back along it the way they came.
          const sy = row(soul.y);
          y = row(sy < box.y + box.h / 2 ? sy + rand(28, 40) : sy - rand(28, 40));
          lastY = y;
          const tx = clamp(soul.x, box.x + 14, box.x + box.w - 14);
          const x0 = fromRight ? box.x + box.w + 8 : box.x - 8;
          const exit = fromRight ? box.x + box.w + 80 : box.x - 80;
          dust(bullets, fromRight ? box.x + box.w - 2 : box.x + 2, y, 0.6);
          bullets.push(new Shot({ x: tx, y, harmless: true, art: 'ratDust', life: 0.9 }));
          line(bullets, [[x0, y], [tx, y], [tx, sy], [exit, sy]]);
          // (Later a straight row the other way as well, across the far side.)
          if (k >= 3 && !layered) straight(bullets, row(y < sy ? y - rand(10, 16) : y + rand(10, 16)), !fromRight);
        } else {
          straight(bullets, y, fromRight);
          if (k >= (layered ? 6 : 2)) {
            // A second row, the other way, well clear of the first.
            const other = row(y + (y < box.y + box.h / 2 ? rand(24, 34) : -rand(24, 34)));
            straight(bullets, other, !fromRight);
          }
        }
      },
    };
  },

  // Cheese: a wedge of old cheese rolls in along the floor and bounces round
  // the box, hop after hop, off the walls; every time it hits the floor it
  // knocks crumbs up. A second wedge comes in from the other side.
  // (28 Nov 2026, draft) Sharper: a third wedge drops in from the shelf above
  // where you are, every wall a wedge hits knocks a spray of rind off at you,
  // and each hop throws three crumbs, one of them high.
  ratCheese(box, density, { Shot, rand, clamp }) {
    let real = 0;
    const wedges = [];
    // (Layered on another of its attacks, at a light density, or sharing the
    // box with another monster: two wedges, no rind, as it was.)
    const layered = density < 2;
    const plan = [{ at: 0.2, fromRight: true }, { at: 2.2, fromRight: false }, ...(layered ? [] : [{ at: 4.2, drop: true }])];
    let n = 0;
    const floor = box.y + box.h - 4;
    const rind = (bullets, w, soul) => {
      const aim = Math.atan2(soul.y - w.py, soul.x - w.px);
      for (const off of [-0.3, 0.3]) bullets.push(new Shot({ x: w.px, y: w.py, vx: Math.cos(aim + off) * 30, vy: Math.sin(aim + off) * 30, art: 'ratCrumb', life: 2.2 }));
    };
    return {
      duration: 7.6,
      update: (dt, bullets, soul) => {
        const step = dt / density;
        real += step;
        if (n < plan.length && real >= plan[n].at) {
          const { fromRight, drop } = plan[n++];
          if (drop) {
            // Off the shelf, over where you are (its spot marked on the floor).
            const x = clamp(soul.x, box.x + 8, box.x + box.w - 8);
            bullets.push(new Shot({ x, y: floor, harmless: true, art: 'ratMark', life: 0.7 }));
            const w = new Shot({ x, y: box.y - 6, art: 'ratCheese', life: 7.4 - real, warn: 0.2 });
            Object.assign(w, { px: x, py: box.y - 6, pvx: 0, drift: soul.x < box.x + box.w / 2 ? 66 : -66, pvy: 0, hops: 0, wall: 0 });
            bullets.push(w);
            wedges.push(w);
          } else {
            // (Dust at the edge it rolls in from, first.)
            for (let j = 0; j < 3; j++) bullets.push(new Shot({ x: fromRight ? box.x + box.w - 2 : box.x + 2, y: floor - j * 4, harmless: true, art: 'ratDust', life: 0.5 }));
            const w = new Shot({ x: fromRight ? box.x + box.w + 6 : box.x - 6, y: floor, art: 'ratCheese', life: 7.4 - real, warn: 0.5 });
            Object.assign(w, { px: w.x, py: floor, pvx: fromRight ? -76 : 76, pvy: -40, hops: 0, wall: 0 });
            bullets.push(w);
            wedges.push(w);
          }
        }
        for (const w of wedges) {
          if (w.age > w.warn + w.life) continue;
          if (w.age < w.warn) continue;
          w.pvy += 230 * step;
          w.px += w.pvx * step;
          w.py += w.pvy * step;
          let hitWall = false;
          if (w.px < box.x + 4 && w.pvx < 0) { w.px = box.x + 4; w.pvx = -w.pvx; hitWall = true; }
          if (w.px > box.x + box.w - 4 && w.pvx > 0 && w.age > 0.6) { w.px = box.x + box.w - 4; w.pvx = -w.pvx; hitWall = true; }
          // (Rind off the wall at you: not every bump, so it stays readable.)
          if (hitWall && w.wall++ % 3 === 0 && real < 7 && !layered) rind(bullets, w, soul);
          if (w.py > floor && w.pvy > 0) {
            w.py = floor;
            w.hops++;
            // (The dropped one lands on its mark, then rolls off.)
            if (w.drift) { w.pvx = w.drift; w.drift = 0; }
            // Each hop a different height, and the high ones toward where you are.
            const high = w.hops % 2 === 0 || Math.abs(soul.x - w.px) < 24;
            w.pvy = -(high ? rand(150, 175) : rand(95, 115));
            if (w.px > box.x && w.px < box.x + box.w) {
              for (const side of [-1, 1]) bullets.push(new Shot({ x: w.px, y: floor - 2, vx: side * rand(14, 22), vy: -rand(26, 34), gravity: 90, art: 'ratCrumb', life: 1.8 }));
              if (high) bullets.push(new Shot({ x: w.px, y: floor - 2, vx: rand(-6, 6), vy: -rand(44, 50), gravity: 90, art: 'ratCrumb', life: 2 }));
            }
          }
          w.x = w.px;
          w.y = w.py;
        }
      },
    };
  },

  // Crumbs: it nibbles a ship's biscuit over the box and the crumbs come down
  // like rain, but for a clear lane that wanders across; every so often a
  // whole chunk breaks off where you are (its shadow shows on the floor
  // first) and bursts into crumbs as it lands.
  ratCrumbs(box, density, { Shot, rand, clamp }) {
    let real = 0;
    let next = 0.2;
    let chunks = 0;
    const falling = [];
    const phase = rand(0, Math.PI * 2);
    return {
      duration: 7.4,
      update: (dt, bullets, soul) => {
        real += dt / density;
        // The clear lane: wanders side to side, a bit faster later.
        const lane = box.x + box.w / 2 + Math.sin(phase + real * (0.75 + real * 0.04)) * (box.w / 2 - 14);
        while (real >= next && real < 6.6) {
          // (28 Nov 2026: thinner layered on another of its attacks, at a light density.)
          next += density < 1.2 ? 0.12 : 0.085;
          const x = rand(box.x + 2, box.x + box.w - 2);
          if (Math.abs(x - lane) < 12) continue;
          bullets.push(new Shot({ x, y: box.y - 3, vy: rand(36, 44), art: 'ratCrumb', life: 3, wobble: { frequency: 6, amplitude: 1 } }));
        }
        if (chunks < (density < 1.2 ? 2 : 4) && real >= 1.3 + chunks * (density < 1.2 ? 2.6 : 1.4)) {
          chunks++;
          const x = clamp(soul.x, box.x + 5, box.x + box.w - 5);
          bullets.push(new Shot({ x, y: box.y + box.h - 3, harmless: true, art: 'ratMark', life: 0.85 }));
          const c = new Shot({ x, y: box.y - 4, vy: 0, art: 'ratChunk', life: 3, warn: 0.35 });
          c.fall = 0;
          bullets.push(c);
          falling.push(c);
        }
        for (const c of falling) {
          if (c.broke || c.age < c.warn) continue;
          c.fall += dt / density;
          c.y = box.y - 4 + 0.5 * 190 * c.fall * c.fall;
          if (c.y < box.y + box.h - 4) continue;
          c.broke = true;
          c.life = c.age - c.warn;
          for (let i = 0; i < 6; i++) {
            const a = Math.PI + (i / 5) * Math.PI;
            bullets.push(new Shot({ x: c.x, y: box.y + box.h - 5, vx: Math.cos(a) * 34, vy: Math.sin(a) * 40, gravity: 120, art: 'ratCrumb', life: 1.6 }));
          }
        }
      },
    };
  },

  // (28 Nov 2026, draft) The top shelf: a shelf of tins along the top of the
  // box. It knocks the end one and they go over
  // like dominoes, each rocking first, and fall and burst into beans that
  // skitter along the floor. It restocks the shelf (counting them back on)
  // and knocks them over the other way, faster; then from both ends at once.
  // Waiting at one end is never safe: every tin falls in the first two
  // passes, so you have to slip through the falling line.
  ratShelf(box, density, { Shot, rand }) {
    let real = 0;
    const top = box.y + 6;
    const floor = box.y + box.h - 3;
    const xs = Array.from({ length: 8 }, (_, i) => box.x + 5 + i * 10);
    const tins = [];
    // When each pass starts, how far apart the tins go over, and their order.
    const passes = [
      { stock: 0, at: 0.6, gap: 0.2, order: [0, 1, 2, 3, 4, 5, 6, 7] },
      { stock: 2.6, at: 3.15, gap: 0.18, order: [7, 6, 5, 4, 3, 2, 1, 0] },
      // (The last pass from both ends stops at three: it loses count.)
      { stock: 4.9, at: 5.45, gap: 0.27, order: [[0, 7], [1, 6], [2, 5]] },
    ];
    // Which way the first pass goes is the dice's.
    const flip = rand(0, 1) < 0.5;
    // (Layered on another of its attacks, at a light density, every other tin.)
    const layered = density < 1.2;
    let n = 0;
    return {
      duration: 7.6,
      update: (dt, bullets) => {
        real += dt / density;
        if (n === 0 && real >= 0) bullets.push(new Shelf(box, top + 3, 7.2));
        if (n < passes.length && real >= passes[n].stock) {
          const { stock, at, gap, order } = passes[n++];
          order.forEach((slot, k) => {
            for (const i of [slot].flat()) {
              if (layered && i % 2) continue;
              const x = xs[flip ? 7 - i : i];
              const tin = new ShelfTin({ x, y: top, floor, tip: at - stock + k * gap, warn: 0.3 });
              bullets.push(tin);
              tins.push(tin);
            }
          });
        }
        for (const [k, tin] of tins.entries()) {
          if (!tin.landed || tin.burst) continue;
          tin.burst = true;
          // Beans out of every other tin, skittering low along the floor (not
          // when it's sharing the box with another monster).
          if (k % 2 || density < 2) continue;
          for (const side of [-1, 1]) {
            bullets.push(new Shot({ x: tin.x, y: floor - 1, vx: side * rand(24, 30), vy: -rand(34, 40), gravity: 240, art: 'ratBean', life: 0.9 }));
          }
        }
      },
    };
  },

  // (28 Nov 2026, draft) The hoard: its stash, heaped on the floor at one side
  // of the box, and it stands guard over it, swinging its bent fork back and
  // forth over the heap like a sentry's pike. At the end of each swing it
  // flicks a tin off the fork at you (bursting into beans where it lands, the
  // spot marked first). Twice it picks the whole heap up and runs it across to
  // the other side, fork held up short, then guards it there, reaching a
  // little further each time. Out of the fork's reach is never far enough:
  // the tins find you there.
  ratHoard(box, density, { Shot, rand, clamp }) {
    let real = 0;
    const floor = box.y + box.h;
    const left = box.x + 22;
    const right = box.x + box.w - 22;
    const startLeft = rand(0, 1) < 0.5;
    // (Layered on another of its attacks, at a light density, it holds back:
    // fewer tins, a shorter reach. Sharing the box with another monster, or
    // as its encore, a little: the fork takes up a lot of the box.)
    const layered = density < 1.2;
    const sharing = density < 2;
    const reachCut = layered ? 8 : sharing ? 6 : 0;
    const a = startLeft ? left : right;
    const b = startLeft ? right : left;
    // (dir: the first swing goes out over the box, not into the wall.)
    const da = startLeft ? 1 : -1;
    const plan = {
      floor,
      warn: 0.5,
      end: 7.7,
      segs: [
        { kind: 'guard', from: 0.5, to: 2.9, x: a, period: 2.4, sweep: 1.35, reach: 64 - reachCut, dir: da },
        { kind: 'carry', from: 2.9, to: 3.8, x0: a, x1: b },
        { kind: 'guard', from: 3.8, to: 5.9, x: b, period: 2.1, sweep: 1.38, reach: 68 - reachCut, dir: -da },
        { kind: 'carry', from: 5.9, to: 6.7, x0: b, x1: a },
        { kind: 'guard', from: 6.7, to: 7.7, x: a, period: 2.0, sweep: 1.4, reach: 70 - reachCut, dir: da },
      ],
    };
    // A tin off the end of each swing (as a layer on another attack, two).
    const tosses = layered ? [2.3, 5.38] : sharing ? [1.1, 2.3, 5.38] : [1.1, 2.3, 4.33, 5.38, 7.2];
    let n = 0;
    const tins = [];
    return {
      duration: 8,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (!plan.started) {
          plan.started = true;
          bullets.push(new Pike(plan), new Heap(plan), new ForkHead(plan));
        }
        if (n < tosses.length && real >= tosses[n]) {
          n++;
          const p = hoardAt(plan, real);
          const sx = clamp(p.x + Math.cos(p.angle) * p.reach, box.x + 4, box.x + box.w - 4);
          const sy = clamp(floor - 8 + Math.sin(p.angle) * p.reach, box.y + 4, box.y + box.h - 4);
          const tx = clamp(soul.x + rand(-3, 3), box.x + 6, box.x + box.w - 6);
          const ty = clamp(soul.y + rand(-3, 3), box.y + 6, box.y + box.h - 6);
          const flight = 0.8;
          bullets.push(new Shot({ x: tx, y: ty, harmless: true, art: 'ratMark', life: flight }));
          const tin = new Shot({ x: sx, y: sy, art: 'ratTin', life: 9 });
          Object.assign(tin, { sx, sy, tx, ty, at: 0, flight, turn: rand(0, Math.PI * 2) });
          bullets.push(tin);
          tins.push(tin);
        }
        for (const tin of tins) {
          if (tin.burst) continue;
          tin.at += dt / density;
          const s = Math.min(1, tin.at / tin.flight);
          tin.x = tin.sx + (tin.tx - tin.sx) * s;
          tin.y = tin.sy + (tin.ty - tin.sy) * s - 4 * 18 * s * (1 - s);
          if (s < 1) continue;
          tin.burst = true;
          tin.life = tin.age - tin.warn;
          for (let i = 0; i < 5; i++) {
            const ang = tin.turn + (i / 5) * Math.PI * 2;
            bullets.push(new Shot({ x: tin.tx, y: tin.ty, vx: Math.cos(ang) * 30, vy: Math.sin(ang) * 30, accel: -12, art: 'ratBean', life: 1.6 }));
          }
        }
      },
    };
  },
};
