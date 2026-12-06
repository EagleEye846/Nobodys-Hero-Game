import { defineBulletArt } from '../projectiles.js';

// (draft, 29 Nov 2026) The Glass Hollow's own monsters' attacks: the FULGURITE (lightning that ran to glass
// when the star came down, a forking tangle of hollow tubes that rings when it's struck) and the GLASSWING
// (a shy moth with wings as clear as window glass, which the fire keeps catching and giving away).
//
// Like the ember lands' scorched ones (scorched.js) these keep their own time: a turn runs about 8 seconds
// whatever the monster's `difficulty`, and the difficulty only spaces things a little closer or wider
// (`heat`), so a layered second attack (its secondWind) comes in lighter. Speeds here are the real speeds
// (the battle's speed setting doesn't bend them).
//
// Fulgurite:
//   - Crack: cracks branch across the box like ice, running out from an edge toward you, forking as they go.
//   - Shards: the open ends of its tubes spray glass slivers in fans.
//   - Ring: struck, it rings: rings of glass notes spread from where it was struck, each with a gap in it.
//   - Strike: it forms again, a jagged bolt of tube coming down the box, then rings and throws slivers off it.
// Glasswing:
//   - Beams: its wings catch the firelight and throw it across the box; through a scale hung in the air the
//     light bends toward you. The beams glow in slowly first, never flash.
//   - Scales: it shakes its wings; clear scales come drifting down, and the ones that catch the light dart.
//   - Dazzle: glints of light near you that burst into needles of light.
//   - Flock: little glasswings cross the box in waving lines; only their amber edges show.

const heat = (density) => Math.max(0.6, Math.min(1.2, density / 2));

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

// Bottle glass, smoky green, from deep to the shine, and amber where the heat was most (glassHollow.js's).
const GLASS = { k: '#0b1413', g: '#2e5250', m: '#467a72', G: '#7ab0a0', w: '#c4ecdc', W: '#f4fffa', a: '#a86a2a', A: '#e0a050', y: '#fcd890' };

// ---- the Fulgurite's pieces ----

// A length of crack running through the glass: a jagged sliver, bright down its middle.
defineBulletArt('fulgCrack', {
  frames: [['.mG..', 'mGwGm', '..Gwm', '...m.'], ['..Gm.', 'mGwGm', '.mwG.', '.m...']],
  palette: GLASS,
  radius: 1.8,
  frameSeconds: 0.09,
});

// A glass sliver off the end of a tube, drawn pointing right.
defineBulletArt('fulgShard', {
  frames: [['..gmG..', 'gmmGGww', '..gmG..'], ['..gmw..', 'gmGGwwW', '..gmG..']],
  palette: GLASS,
  radius: 1.7,
  rotate: true,
  frameSeconds: 0.08,
});

// A note it rings, in glass: a little quaver, shimmering.
defineBulletArt('fulgNote', {
  frames: [['..wG.', '..G.G', '..G..', 'mGG..', 'GwG..', '.m...'], ['..GG.', '..G.w', '..G..', 'mGG..', 'GWG..', '.m...']],
  palette: GLASS,
  radius: 2,
  frameSeconds: 0.1,
});

// A piece of the bolt of tube that forms down the box (upright).
defineBulletArt('fulgTube', {
  frames: [['.mG.', 'gmwG', 'gmGa', 'gmwG', '.mG.']],
  palette: GLASS,
  hitbox: { w: 3, h: 5 },
});
// The same, lying along a row.
defineBulletArt('fulgTubeH', {
  frames: [['.ggg.', 'mmmmm', 'GwaGw', '.GGG.']],
  palette: GLASS,
  hitbox: { w: 5, h: 3 },
});

// Where it's about to be struck, or where a crack starts: a ping of light (harmless).
defineBulletArt('fulgPing', {
  frames: [['...w...', '...G...', '.......', 'wG.y.Gw', '.......', '...G...', '...w...'], ['.......', '...w...', '...G...', '.wGyGw.', '...G...', '...w...', '.......']],
  palette: GLASS,
  radius: 1,
  frameSeconds: 0.12,
  rim: false,
});

// ---- the Glasswing's pieces ----

const WING = { k: '#0e0c0b', p: '#bfe8dc', P: '#e8fff4', v: '#3a2a1c', r: '#a86a2a', R: '#e0a050', F: '#fff0c8', b: '#24201e', u: '#c8bca8' };

// A scale off its wing: a clear diamond of glass with an amber rim, drifting.
defineBulletArt('gwScale', {
  frames: [['...r...', '..rpr..', '.rpPpr.', 'rpPFPpr', '.rpPpr.', '..rpr..', '...r...'], ['...R...', '..rPr..', '.rPpPr.', 'RPpPpPR', '.rPpPr.', '..rPr..', '...R...']],
  palette: WING,
  radius: 2.6,
  frameSeconds: 0.25,
});
// A scale that has caught the light and darts, drawn pointing right.
defineBulletArt('gwDart', {
  frames: [['.rr.....', 'rpPPRFF.', 'rpPRFFFF', 'rpPPRFF.', '.rr.....'], ['.RR.....', 'RPPPFFF.', 'RPFFFFFF', 'RPPPFFF.', '.RR.....']],
  palette: WING,
  radius: 2.2,
  rotate: true,
  frameSeconds: 0.06,
});
// A sliver of a scale, after a dart shatters, pointing right.
defineBulletArt('gwSliver', {
  frames: [['rpPF.', '.rRF.'], ['rPPF.', '.rRFF']],
  palette: WING,
  radius: 1.4,
  rotate: true,
  frameSeconds: 0.07,
});
// A pane hung in the air that bends the light (harmless): a big clear scale.
defineBulletArt('gwPane', {
  frames: [['...r...', '..rpr..', '.rpPpr.', 'rpPFPpr', '.rpPpr.', '..rpr..', '...r...'], ['...R...', '..rPr..', '.rPFPr.', 'RPFFFPR', '.rPFPr.', '..rPr..', '...R...']],
  palette: WING,
  radius: 1,
  frameSeconds: 0.18,
});
// A glint of light gathering (harmless, until it bursts).
defineBulletArt('gwGlint', {
  frames: [['...F...', '...R...', '...r...', 'FRr.rRF', '...r...', '...R...', '...F...'], ['.......', '...F...', '..rRr..', '.FR.RF.', '..rRr..', '...F...', '.......']],
  palette: WING,
  radius: 1,
  frameSeconds: 0.1,
  rim: false,
});
// A needle of light out of a glint, pointing right.
defineBulletArt('gwNeedle', {
  frames: [['rRFFP'], ['rRFPP']],
  palette: WING,
  radius: 1.4,
  rotate: true,
  frameSeconds: 0.08,
});
// A little glasswing in flight, heading right: you see its body and the amber edges of its wings.
defineBulletArt('gwMoth', {
  frames: [
    ['rRr......', 'rpPr.....', '.rpPr....', '..ubbbbu.', '.rpPr....', 'rpPr.....', 'rRr......'],
    ['.........', '.rRRr....', '.rpPPr...', 'rpPbbbbu.', '.rpPPr...', '.rRRr....', '.........'],
  ],
  palette: WING,
  radius: 2.6,
  rotate: true,
  frameSeconds: 0.07,
});

// ---- a beam of firelight, bent through glass ----

// A beam: from (x, y) at `angle`, `length` long. While it warns it glows in slowly and steadily, a thin warm
// line growing brighter (no blinking), so you have time to read it; then it shines for `life` seconds and
// fades. It never flashes the screen. Only its bright core hurts.
class LightBeam {
  constructor({ x, y, angle, length = 160, warn = 0.85, life = 0.62, core = 4 }) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.length = length;
    this.warn = warn;
    this.life = life;
    this.thickness = core;
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.vx = 0;
    this.vy = 0;
  }

  get active() {
    return this.age >= this.warn && this.age < this.warn + this.life;
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.warn + this.life + 0.3;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const dx = Math.cos(this.angle);
    const dy = Math.sin(this.angle);
    const along = Math.max(0, Math.min(this.length, (px - this.x) * dx + (py - this.y) * dy));
    return Math.hypot(px - (this.x + dx * along), py - (this.y + dy * along)) - this.thickness / 2;
  }

  draw(ctx) {
    const ex = this.x + Math.cos(this.angle) * this.length;
    const ey = this.y + Math.sin(this.angle) * this.length;
    ctx.save();
    ctx.lineCap = 'round';
    const line = (width, color, alpha) => {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    };
    if (this.age < this.warn) {
      // Glowing in: steady, getting brighter and a little wider as it comes.
      const k = this.age / this.warn;
      line(1 + k * 2, '#e0a050', 0.12 + 0.3 * k);
      line(1, '#fff0c8', 0.2 + 0.45 * k);
    } else {
      const on = this.age - this.warn;
      const fade = on < 0.06 ? on / 0.06 : on > this.life ? Math.max(0, 1 - (on - this.life) / 0.3) : 1;
      line(this.thickness + 4, '#e0a050', 0.32 * fade);
      line(this.thickness + 1, '#ffc070', 0.75 * fade);
      line(Math.max(1, this.thickness - 2), '#fff6dc', 0.95 * fade);
    }
    ctx.restore();
  }
}

// A point on the edge of the box, the side picked by `side` (0 top, 1 right, 2 bottom, 3 left), `u` along it.
function edge(box, side, u) {
  if (side === 0) return { x: box.x + u * box.w, y: box.y - 2 };
  if (side === 1) return { x: box.x + box.w + 2, y: box.y + u * box.h };
  if (side === 2) return { x: box.x + u * box.w, y: box.y + box.h + 2 };
  return { x: box.x - 2, y: box.y + u * box.h };
}

export const GLASS_FOES_ATTACKS = {
  // ---- FULGURITE ----

  // Crack: a crack starts at a ping on the edge of the box and runs toward you through the glass, zigzag,
  // forking as it goes. The whole of it blinks first, running out from where it starts, then sets hard and
  // bright, and when it lets go it chips a few slivers out sideways, slowly. Four cracks, from changing sides.
  fulgCrack(box, density, { Shot, rand }) {
    const h = heat(density);
    const go = launcher();
    let t = 0;
    let made = 0;
    const cracks = [];
    const STEP = 4.4;
    // Lays a crack from (x, y) heading `dir`, `n` steps, and forks off it; returns its pieces.
    const lay = (x, y, dir, n, warn0, depth, pieces) => {
      let zig = rand(0, 1) < 0.5 ? 1 : -1;
      for (let i = 0; i < n; i++) {
        const a = dir + zig * rand(0.3, 0.6);
        zig = -zig;
        x += Math.cos(a) * STEP;
        y += Math.sin(a) * STEP;
        if (!inBox(box, x, y, 3)) break;
        const s = new Shot({ x, y, warn: warn0 + i * 0.022, art: 'fulgCrack', life: 1.05 + (depth ? 0 : 0.1) });
        pieces.push(s);
        if (depth < 1 && i > 2 && i % 5 === 3) lay(x, y, dir + (i % 10 === 3 ? 1 : -1) * rand(0.6, 0.9), 6 + Math.floor(rand(0, 4)), warn0 + i * 0.022, depth + 1, pieces);
      }
      return pieces;
    };
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        if (made < 4 && t >= 0.2 + (made * 1.8) / h) {
          const side = [3, 0, 2, 1][made % 4];
          const from = edge(box, side, rand(0.2, 0.8));
          const dir = Math.atan2(soul.y - from.y, soul.x - from.x) + rand(-0.15, 0.15);
          bullets.push(new Shot({ x: from.x, y: from.y, harmless: true, art: 'fulgPing', life: 0.55 }));
          const pieces = lay(from.x, from.y, dir, 24, 0.6, 0, []);
          bullets.push(...pieces);
          cracks.push({ pieces, chipped: false });
          made++;
        }
        for (const c of cracks) {
          if (c.chipped) continue;
          const last = c.pieces[c.pieces.length - 1];
          if (!last || last.age < last.warn + last.life - 0.05) continue;
          c.chipped = true;
          // It lets go: slivers chip out of it, slowly, every few pieces.
          c.pieces.forEach((p, i) => {
            if (i % 6 !== 2 || !inBox(box, p.x, p.y)) return;
            const a = Math.atan2(soul.y - p.y, soul.x - p.x) + (i % 12 === 2 ? 0.6 : -0.6);
            const s = new Shot({ x: p.x, y: p.y, art: 'fulgShard', life: 2.2, angle: a });
            go.add(s, Math.cos(a) * 30, Math.sin(a) * 30);
            bullets.push(s);
          });
        }
      },
    };
  },

  // Shards: the open ends of its tubes, along the top and the right of the box, glint one after another and
  // spray glass slivers in a fan toward you. Every other fan comes split down the middle where you stand, so
  // stepping off the line one way works for one and not the next.
  fulgShards(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const go = launcher();
    let t = 0;
    let fired = 0;
    const pending = [];
    return {
      duration: 7.6,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        if (fired < 10 && t >= 0.2 + (fired * 0.68) / h) {
          const top = fired % 2 === 0;
          const at = top
            ? { x: clamp(soul.x + rand(-26, 26), box.x + 4, box.x + box.w - 4), y: box.y - 3 }
            : { x: box.x + box.w + 3, y: clamp(soul.y + rand(-26, 26), box.y + 4, box.y + box.h - 4) };
          bullets.push(new Shot({ x: at.x, y: at.y, harmless: true, art: 'fulgPing', life: 0.5 }));
          pending.push({ at, when: t + 0.5, split: fired % 4 >= 2, n: fired });
          fired++;
        }
        for (const p of pending.splice(0)) {
          if (t < p.when) { pending.push(p); continue; }
          const aim = Math.atan2(soul.y - p.at.y, soul.x - p.at.x);
          const SPREAD = 0.24;
          const n = p.split ? 4 : 5;
          for (let i = 0; i < n; i++) {
            const a = aim + (i - (n - 1) / 2) * SPREAD;
            const s = new Shot({ x: p.at.x, y: p.at.y, art: 'fulgShard', life: 2.4, accel: 26, angle: a });
            go.add(s, Math.cos(a) * 58, Math.sin(a) * 58);
            bullets.push(s);
          }
        }
      },
    };
  },

  // Ring: somewhere near you it's struck (a ping of light, then a ring), and it rings: a ring of glass notes
  // spreads out from the spot, with one gap in it. Go through the gap, or stay ahead of the ring. After the first,
  // two spots each time, one a moment after the other.
  fulgRing(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    let t = 0;
    let struck = 0;
    const rings = [];
    const N = 18;
    const strike = (bullets, soul, delay) => {
      const a = rand(0, Math.PI * 2);
      const d = rand(24, 34);
      const at = { x: clamp(soul.x + Math.cos(a) * d, box.x + 4, box.x + box.w - 4), y: clamp(soul.y + Math.sin(a) * d, box.y + 4, box.y + box.h - 4) };
      bullets.push(new Shot({ x: at.x, y: at.y, harmless: true, art: 'fulgPing', warn: delay, life: 0.6 }));
      // The gap is turned off to one side of you, so it's always a step away, never where you stand.
      const toYou = Math.atan2(soul.y - at.y, soul.x - at.x);
      const gapAt = toYou + (rand(0, 1) < 0.5 ? 1 : -1) * rand(0.5, 0.9);
      const notes = [];
      for (let i = 0; i < N; i++) {
        const na = gapAt + ((i + 1.5) / N) * Math.PI * 2;
        // (Three notes left out make the gap.)
        if (i >= N - 3) continue;
        const s = new Shot({ x: at.x, y: at.y, warn: delay + 0.6, art: 'fulgNote', life: 2.6 });
        notes.push({ s, a: na });
      }
      bullets.push(...notes.map((n) => n.s));
      rings.push({ at, notes, start: t + delay + 0.6, spin: rand(0, 1) < 0.5 ? 0.35 : -0.35 });
    };
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        const real = dt / density;
        t += real;
        if (struck < 6 && t >= 0.3 + (struck * 1.25) / h) {
          strike(bullets, soul, 0);
          if (struck >= 1) strike(bullets, soul, 0.5);
          struck++;
        }
        for (const r of rings) {
          const k = t - r.start;
          if (k < 0) continue;
          // It rings out: quick at first, slowing as it spreads, turning a little.
          const rad = 3 + 52 * k - 6 * k * k;
          for (const n of r.notes) {
            const a = n.a + r.spin * k;
            n.s.x = r.at.x + Math.cos(a) * Math.max(3, rad);
            n.s.y = r.at.y + Math.sin(a) * Math.max(3, rad);
          }
        }
      },
    };
  },

  // Strike: it forms again, the way it first did: a jagged bolt of hollow tube comes down the box from top to
  // bottom at your column (it blinks the whole way down first), stands a moment, then rings and throws
  // slivers off it to both sides. Every third one comes across from the right at your height instead.
  fulgStrike(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const go = launcher();
    let t = 0;
    let made = 0;
    const bolts = [];
    let last = null;
    let vel = { x: 0, y: 0 };
    return {
      duration: 7.6,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        if (last && real > 0) vel = { x: vel.x * 0.85 + ((soul.x - last.x) / real) * 0.15, y: vel.y * 0.85 + ((soul.y - last.y) / real) * 0.15 };
        last = { x: soul.x, y: soul.y };
        if (made < 7 && t >= 0.2 + (made * 0.98) / h) {
          const across = made % 3 === 2;
          const pieces = [];
          const WARN = 0.7;
          if (!across) {
            let x = clamp(soul.x + vel.x * 0.5 + rand(-4, 4), box.x + 5, box.x + box.w - 5);
            for (let y = box.y + 2, i = 0; y < box.y + box.h; y += 5, i++) {
              x = clamp(x + (i % 2 ? 1 : -1) * rand(1, 3), box.x + 3, box.x + box.w - 3);
              pieces.push(new Shot({ x, y, warn: WARN + i * 0.018, art: 'fulgTube', life: 0.9 }));
            }
          } else {
            let y = clamp(soul.y + vel.y * 0.5 + rand(-4, 4), box.y + 5, box.y + box.h - 5);
            for (let x = box.x + box.w - 2, i = 0; x > box.x; x -= 5, i++) {
              y = clamp(y + (i % 2 ? 1 : -1) * rand(1, 3), box.y + 3, box.y + box.h - 3);
              pieces.push(new Shot({ x, y, warn: WARN + i * 0.018, art: 'fulgTubeH', life: 0.9 }));
            }
          }
          bullets.push(...pieces);
          bolts.push({ pieces, across, rang: false });
          made++;
        }
        for (const b of bolts) {
          if (b.rang) continue;
          const end = b.pieces[b.pieces.length - 1];
          if (end.age < end.warn + end.life - 0.05) continue;
          b.rang = true;
          // It rings: slivers off it, out to both sides, from every other piece.
          b.pieces.forEach((p, i) => {
            if (i % 3 !== 1) return;
            for (const side of [-1, 1]) {
              const a = (b.across ? Math.PI / 2 : 0) + (side < 0 ? Math.PI : 0) + (i % 2 ? 0.18 : -0.18);
              const s = new Shot({ x: p.x, y: p.y, art: 'fulgShard', life: 1.8, angle: a });
              go.add(s, Math.cos(a) * 44, Math.sin(a) * 44);
              bullets.push(s);
            }
          });
        }
      },
    };
  },

  // ---- GLASSWING ----

  // Beams: it tilts its wings to the fire and throws the light across the box at you. Each beam glows in
  // slowly along its whole length first, then shines. By turns: two beams crossing where you're heading,
  // one a moment after the other; a scale hung in the air, the light coming in to it from the edge and
  // splitting through it into three rays fanned toward you; and a lattice, three beams down and then three
  // across, a lane apart, one on you each way.
  gwBeams(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    let t = 0;
    let made = 0;
    const WARN = 0.85;
    let last = null;
    let vel = { x: 0, y: 0 };
    return {
      duration: 8.0,
      update: (dt, bullets, soul) => {
        const real = dt / density;
        t += real;
        if (last && real > 0) vel = { x: vel.x * 0.85 + ((soul.x - last.x) / real) * 0.15, y: vel.y * 0.85 + ((soul.y - last.y) / real) * 0.15 };
        last = { x: soul.x, y: soul.y };
        if (made >= 7 || t < 0.2 + (made * 1.05) / h) return;
        const ahead = { x: clamp(soul.x + vel.x * 0.45, box.x + 3, box.x + box.w - 3), y: clamp(soul.y + vel.y * 0.45, box.y + 3, box.y + box.h - 3) };
        const kind = [0, 2, 1, 2, 0, 2, 1][made]; // 0 crossing, 1 bent through a scale, 2 a lattice
        if (kind === 2) {
          // A lattice: three beams down the box a lane apart, one on your column; then three across, one on
          // your row. Find the gap between them.
          const lane = 20;
          const x0 = ahead.x + rand(-3, 3);
          const y0 = ahead.y + rand(-3, 3);
          for (const k of [-1, 0, 1]) {
            const x = x0 + k * lane;
            if (x > box.x - 2 && x < box.x + box.w + 2) bullets.push(new LightBeam({ x, y: box.y - 2, angle: Math.PI / 2, length: box.h + 4, warn: WARN }));
            const y = y0 + k * lane;
            if (y > box.y - 2 && y < box.y + box.h + 2) bullets.push(new LightBeam({ x: box.x + box.w + 2, y, angle: Math.PI, length: box.w + 4, warn: WARN + 0.35 }));
          }
        } else if (kind === 0) {
          const sides = made === 0 ? [0, 3] : [2, 1];
          sides.forEach((side, j) => {
            const from = edge(box, side, rand(0.1, 0.9));
            const target = j === 0 ? ahead : soul;
            const a = Math.atan2(target.y - from.y, target.x - from.x);
            bullets.push(new LightBeam({ x: from.x, y: from.y, angle: a, warn: WARN + j * 0.3 }));
          });
        } else {
          // The scale it bends through: hung a little way from you.
          const a0 = rand(0, Math.PI * 2);
          const pane = { x: clamp(soul.x + Math.cos(a0) * 30, box.x + 8, box.x + box.w - 8), y: clamp(soul.y + Math.sin(a0) * 30, box.y + 8, box.y + box.h - 8) };
          bullets.push(new Shot({ x: pane.x, y: pane.y, harmless: true, art: 'gwPane', life: WARN + 0.8 }));
          // The light comes in to it from the top or the right (where the fire is) ...
          const from = rand(0, 1) < 0.5 ? edge(box, 0, (pane.x - box.x) / box.w + rand(-0.3, 0.3)) : edge(box, 1, (pane.y - box.y) / box.h + rand(-0.3, 0.3));
          const inA = Math.atan2(pane.y - from.y, pane.x - from.x);
          bullets.push(new LightBeam({ x: from.x, y: from.y, angle: inA, length: Math.hypot(pane.x - from.x, pane.y - from.y), warn: WARN }));
          // ... and splits through it into three rays fanned toward you.
          const outA = Math.atan2(ahead.y - pane.y, ahead.x - pane.x);
          for (const off of [-0.34, 0, 0.34]) bullets.push(new LightBeam({ x: pane.x, y: pane.y, angle: outA + off, length: 150, warn: WARN + 0.12, core: 3 }));
        }
        made++;
      },
    };
  },

  // Scales: it shakes its wings over the box and clear scales come drifting down, rocking as they fall. Now
  // and then the fire catches three of them at once (they blink), and they dart at you from three ways, shattering into slivers past you.
  gwScales(box, density, { Shot, rand }) {
    const h = heat(density);
    const go = launcher();
    let t = 0;
    let shed = 0;
    const scales = [];
    let flashes = 0;
    const darts = [];
    let last = null;
    let vel = { x: 0, y: 0 };
    return {
      duration: 7.8,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        if (last && real > 0) vel = { x: vel.x * 0.85 + ((soul.x - last.x) / real) * 0.15, y: vel.y * 0.85 + ((soul.y - last.y) / real) * 0.15 };
        last = { x: soul.x, y: soul.y };
        if (shed < 48 && t >= 0.1 + (shed * 0.145) / h) {
          const s = new Shot({ x: box.x + rand(4, box.w - 4), y: box.y - 3, art: 'gwScale', life: 6 });
          scales.push({ s, x0: s.x, ph: rand(0, Math.PI * 2), at: 0, fall: rand(18, 26) });
          bullets.push(s);
          shed++;
        }
        // Now and then the fire catches three of them at once (the three nearest you, not too near): they
        // blink where they are, then dart at you together, from three ways, and shatter into slivers once past.
        if (flashes < 6 && t >= 1.3 + (flashes * 1.0) / h) {
          const free = scales.filter((sc) => !sc.s.spent && inBox(box, sc.s.x, sc.s.y, -2) && Math.hypot(sc.s.x - soul.x, sc.s.y - soul.y) > 20);
          free.sort((p, q) => Math.hypot(p.s.x - soul.x, p.s.y - soul.y) - Math.hypot(q.s.x - soul.x, q.s.y - soul.y));
          free.slice(0, 3).forEach((sc, i) => {
            sc.s.spent = true;
            const d = new Shot({ x: sc.s.x, y: sc.s.y, warn: 0.36, art: 'gwDart', life: 2.4 });
            // (One aims a little ahead of where you're going.)
            const lead = i === 1 ? 0.35 : 0;
            const a = Math.atan2(soul.y + vel.y * lead - d.y, soul.x + vel.x * lead - d.x);
            d.angle = a;
            go.add(d, Math.cos(a) * 100, Math.sin(a) * 100);
            bullets.push(d);
            darts.push({ d, a });
          });
          flashes++;
        }
        // A dart that has flown its way (past where you were) shatters into three slivers, fanned forward.
        for (const dd of darts) {
          if (dd.done || dd.d.age < dd.d.warn + 0.42) continue;
          dd.done = true;
          dd.d.spent = true;
          if (!inBox(box, dd.d.x, dd.d.y, -1)) continue;
          for (const off of [-0.7, 0, 0.7]) {
            const a = dd.a + off;
            const sh = new Shot({ x: dd.d.x, y: dd.d.y, art: 'gwSliver', life: 1.6, angle: a });
            go.add(sh, Math.cos(a) * 58, Math.sin(a) * 58);
            bullets.push(sh);
          }
        }
        for (const sc of scales) {
          if (sc.s.spent) continue;
          sc.at += real;
          sc.s.y += sc.fall * real;
          sc.s.x = sc.x0 + Math.sin(sc.at * 3 + sc.ph) * 9;
        }
      },
    };
  },

  // Dazzle: glints of firelight gather near you (a twinkling star), and each bursts into needles of light,
  // out every way. Each burst turned half a step from the last; later, two glints at once.
  gwDazzle(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    const go = launcher();
    let t = 0;
    let made = 0;
    const glints = [];
    const glint = (bullets, soul, delay, n) => {
      const a = rand(0, Math.PI * 2);
      const d = rand(16, 26);
      const at = { x: clamp(soul.x + Math.cos(a) * d, box.x + 5, box.x + box.w - 5), y: clamp(soul.y + Math.sin(a) * d, box.y + 5, box.y + box.h - 5) };
      bullets.push(new Shot({ x: at.x, y: at.y, harmless: true, art: 'gwGlint', warn: delay, life: 0.7 }));
      glints.push({ at, when: t + delay + 0.7, turn: (n % 2) * (Math.PI / 8) });
    };
    return {
      duration: 7.8,
      update: (dt, bullets, soul) => {
        go.run();
        const real = dt / density;
        t += real;
        if (made < 8 && t >= 0.3 + (made * 0.88) / h) {
          glint(bullets, soul, 0, made);
          if (made >= 3 && made % 2 === 1) glint(bullets, soul, 0.3, made + 1);
          made++;
        }
        for (const g of glints) {
          if (g.done || t < g.when) continue;
          g.done = true;
          for (let i = 0; i < 8; i++) {
            const a = g.turn + (i / 8) * Math.PI * 2;
            const s = new Shot({ x: g.at.x, y: g.at.y, art: 'gwNeedle', life: 1.8, angle: a, accel: 30 });
            go.add(s, Math.cos(a) * 48, Math.sin(a) * 48);
            bullets.push(s);
          }
        }
      },
    };
  },

  // Flock: little glasswings come over the edges of the box in lines of four, from the left, the right and
  // the top by turns, and cross it in waves, rising and falling (or swaying) as moths do. You only see the
  // amber edges of their wings. Every other line comes at you; the others just to one side. A third of the
  // way over, each line is drawn to your light and bends toward you a little.
  gwFlock(box, density, { Shot, rand, clamp }) {
    const h = heat(density);
    let t = 0;
    let lines = 0;
    const moths = [];
    return {
      duration: 7.4,
      update: (dt, bullets, soul) => {
        const real = dt / density;
        t += real;
        if (lines < 17 && t >= 0.2 + (lines * 0.38) / h) {
          const from = lines % 3; // 0 left, 1 right, 2 top
          const across = from === 2 ? soul.x : soul.y;
          const lo = from === 2 ? box.x : box.y;
          const size = from === 2 ? box.w : box.h;
          const c0 = clamp(lines % 2 === 1 ? across : across + (lines % 4 ? 1 : -1) * rand(8, 16), lo + 8, lo + size - 8);
          const amp = rand(11, 16);
          const freq = rand(3.4, 4.6);
          const ph = rand(0, Math.PI * 2);
          for (let j = 0; j < 4; j++) {
            const start = from === 0 ? { x: box.x - 6, y: c0 } : from === 1 ? { x: box.x + box.w + 6, y: c0 } : { x: c0, y: box.y - 6 };
            const s = new Shot({ x: start.x, y: start.y, warn: 0.4, art: 'gwMoth', life: 3.2, angle: [0, Math.PI, Math.PI / 2][from] });
            moths.push({ s, start, from, amp, freq, ph, lag: j * 0.18, at: 0 });
            bullets.push(s);
          }
          lines++;
        }
        for (const m of moths) {
          m.at += real;
          const k = m.at - m.s.warn - m.lag;
          if (k < 0) continue;
          if (!m.dir) m.dir = [0, Math.PI, Math.PI / 2][m.from];
          // A third of the way over, they're drawn to your light: for a moment the line bends toward you.
          if (k > 0.45 && k < 0.95) {
            const want = Math.atan2(soul.y - m.s.y, soul.x - m.s.x);
            const diff = ((want - m.dir + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
            m.dir += Math.max(-1.3 * real, Math.min(1.3 * real, diff));
          }
          // Along their heading, and fluttering across it.
          m.base = m.base ?? { x: m.start.x, y: m.start.y };
          m.base.x += Math.cos(m.dir) * 56 * real;
          m.base.y += Math.sin(m.dir) * 56 * real;
          const wave = Math.sin(k * m.freq + m.ph) * m.amp;
          const x = m.base.x - Math.sin(m.dir) * wave;
          const y = m.base.y + Math.cos(m.dir) * wave;
          m.s.angle = Math.atan2(y - m.s.y, x - m.s.x);
          m.s.x = x;
          m.s.y = y;
        }
      },
    };
  },
};
