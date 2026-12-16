import { defineBulletArt } from '../projectiles.js';
import { sfx } from '../../audio/music.js';
import { heat, realDt } from './valleyKit.js';

// (draft, 15 Dec 2026) Attacks of THE CASTLE WALLS' monsters (chapter 7, area 13). The RIMED RIDGE TILE's three
// (tightened the same day: the first cut gave the dodging bot 0.17 hits a turn, far below the festival's monsters):
//   rimeTileSlide   ROOF COMING OFF, ICED: courses of frosted roof tiles slide down the slope with a gap in each, the
//                   gap walking along the roof so you follow it; every third tile is glazed (it glints, then goes
//                   twice as fast). Halfway the roof slopes the other way and glazed tiles that reach the floor
//                   burst into two shards that skate off along it: keep off the floor.
//   rimeTileWall    RIMED TILE WALL: rows of frosted tile-ends drop with a gap, one from the left side as a column.
//                   Halfway every other row freezes on a line of rime across the middle (it glints) while the next comes down
//                   behind it, then the frozen row lets go and drops fast: pick its gap before it goes.
//   rimeTileSleet   SLEET: it spits sleet in aimed fans. Where a pellet lands it leaves a patch of ice for two seconds,
//                   and on a patch you keep going the way you were going. In the second half the patches are laid in
//                   a lane across the box, each pellet bursts into splinters as it lands, and the last fan goes at
//                   the lane's far end, where a slide would carry you.
// They keep the River Road's beat (168), as the road tile's do.

const BEAT = 60 / 168;
const clampN = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

const ICE = { k: '#16181c', s: '#7c8796', S: '#a6b2c0', d: '#4d5664', l: '#c9d6e2', i: '#e6f2fa', w: '#ffffff', b: '#7fb4dc', a: '#bfe0f4' };

// A frosted roof tile, sliding (as the road one's, with rime on its top).
defineBulletArt('rimeTilePiece', { frames: [['diiwiid', 'dsSlSsd', 'dsSSSsd', 'dsSSSsd', '.ddddd.']], palette: ICE, hitbox: { w: 7, h: 5 } });
// A glazed tile: all ice, a glint running across it.
defineBulletArt('rimeTileGlazed', { frames: [['baaiaab', 'bawiaab', 'baaaaab', 'baaaaab', '.bbbbb.'], ['baaiaab', 'baaawab', 'baaaaab', 'baaaaab', '.bbbbb.']], palette: ICE, hitbox: { w: 7, h: 5 }, frameSeconds: 0.1 });
// A pellet of sleet, and its little tail.
// A frosted round tile-end (the wall's), and the same one frozen fast on the rime line, glinting.
defineBulletArt('rimeTileEnd', { frames: [['..iii..', '.sSlSs.', 'sSlllSs', 'sSl.lSs', 'sSlllSs', '.sSSSs.', '..sbs..']], palette: ICE, hitbox: { w: 7, h: 7 } });
defineBulletArt('rimeTileEndFrozen', { frames: [['..iii..', '.aSlSa.', 'aSwllSa', 'aSl.lSa', 'aSlllSa', '.aSSSa.', '..aba..'], ['..iwi..', '.aSlSa.', 'aSlllSa', 'aSl.lSa', 'aSllwSa', '.aSSSa.', '..aba..']], palette: ICE, hitbox: { w: 7, h: 7 }, frameSeconds: 0.1 });
// A shard of glazed tile skating along the floor, and a splinter of sleet.
defineBulletArt('rimeShard', { frames: [['.aiw.', 'baaab', '.bbb.'], ['.wia.', 'baaab', '.bbb.']], palette: ICE, hitbox: { w: 5, h: 3 }, frameSeconds: 0.08 });
defineBulletArt('rimeSplinter', { frames: [['aw', 'ba']], palette: ICE, radius: 1.4 });
defineBulletArt('rimeSleet', { frames: [['.aw', 'aia', 'ba.'], ['.ia', 'awa', 'ba.']], palette: ICE, radius: 1.8, frameSeconds: 0.09 });

// A patch of ice on the box's floor (harmless): it skins over as the sleet lands, glints, and goes after `life`.
class IcePatch {
  constructor({ x, y, r = 10, life = 2 }) {
    Object.assign(this, { x, y, r, life });
    this.age = 0;
    this.harmless = true;
    this.grazed = true;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.life; }

  edgeDistance() { return Infinity; }

  // How much of the patch is there (it forms quickly and thins out at the end).
  get strength() { return Math.min(1, this.age / 0.15) * Math.min(1, (this.life - this.age) / 0.4); }

  holds(px, py) {
    return this.strength > 0.5 && ((px - this.x) / this.r) ** 2 + ((py - this.y) / (this.r * 0.7)) ** 2 < 1;
  }

  draw(ctx) {
    const a = Math.max(0, this.strength);
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = 0.45 * a;
    ctx.fillStyle = ICE.a;
    const rx = this.r;
    const ry = Math.round(this.r * 0.7);
    for (let dy = -ry; dy <= ry; dy++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.3))));
      ctx.fillRect(Math.round(this.x - w), Math.round(this.y + dy), w * 2, 1);
    }
    ctx.globalAlpha = 0.8 * a;
    ctx.fillStyle = ICE.w;
    const g = Math.floor(this.age * 5) % 3;
    ctx.fillRect(Math.round(this.x - 4 + g * 3), Math.round(this.y - 2), 2, 1);
    ctx.fillRect(Math.round(this.x + 3 - g), Math.round(this.y + 2), 1, 1);
    ctx.restore();
  }
}

export const CASTLE_WALLS_MONSTER_ATTACKS = {
  // ROOF COMING OFF, ICED.
  rimeTileSlide(box, density, { Shot, rand }) {
    const h = heat(density);
    const EVERY = h >= 0.95 ? 1.6 * BEAT : 1.85 * BEAT;
    const COURSES = 12;
    const HALF = COURSES / 2;
    const W = 8;
    const floor = box.y + box.h - 3;
    let t = 0;
    let made = 0;
    let gap = null;
    let walk = 1;
    const glazed = [];
    return {
      duration: 0.3 + (COURSES - 1) * EVERY + 2.2,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (made < COURSES && t >= 0.3 + made * EVERY) {
          const slope = made < HALF ? -1 : 1;
          const off = made % 2 ? W / 2 : 0;
          const cols = Math.ceil(box.w / W) + 2;
          // The gap walks along the roof two or three tiles a course, turning at the ends (and starts over you).
          if (gap === null || made === HALF) { gap = Math.round((soul.x - box.x) / W); walk = soul.x < box.x + box.w / 2 ? 1 : -1; }
          else gap += walk * (2 + (rand(0, 1) < 0.55 ? 1 : 0));
          if (gap <= 1) { gap = 1; walk = 1; }
          if (gap >= cols - 3) { gap = cols - 3; walk = -1; }
          const glazing = made >= 2;
          for (let c = 0; c < cols; c++) {
            if (c === gap || c === gap + 1) continue;
            const x = box.x - W + off + c * W - slope * 4;
            // Every third tile (counted from the gap, so the gap's neighbours never both go fast) is glazed.
            if (glazing && Math.abs(c - gap) % 3 === 2) {
              const g = new Shot({ x, y: box.y - 3, vx: slope * 10, vy: 34, accel: h >= 0.95 ? 120 : 100, art: 'rimeTileGlazed', warn: 0.35, life: 2.4 });
              g.shatters = made >= HALF;
              glazed.push(g);
              bullets.push(g);
            } else bullets.push(new Shot({ x, y: box.y - 3, vx: slope * 7, vy: 18, accel: h >= 0.95 ? 62 : 52, art: 'rimeTilePiece', life: 3 }));
          }
          sfx(made % 3 ? 'clack' : 'crumble');
          made++;
        }
        // In the second half a glazed tile that reaches the floor bursts into two shards that skate off along it.
        for (let i = glazed.length - 1; i >= 0; i--) {
          const g = glazed[i];
          if (g.y < floor) continue;
          glazed.splice(i, 1);
          if (!g.shatters) continue;
          g.spent = true;
          for (const s of [-1, 1]) bullets.push(new Shot({ x: g.x, y: floor, vx: s * 70, art: 'rimeShard', warn: 0.15, life: 1.3 }));
          sfx('clack2');
        }
      },
    };
  },

  // RIMED TILE WALL.
  rimeTileWall(box, density, { Shot, rand }) {
    const h = heat(density);
    // When each row comes (the fourth from the side; the fifth and seventh freeze, and the row after a frozen one
    // waits until it has let go, so the two never fall together).
    const AT = (h >= 0.95 ? [0.3, 1.15, 2.0, 2.85, 3.7, 5.05, 5.9, 7.35] : [0.3, 1.25, 2.2, 3.15, 4.0, 5.4, 6.3, 7.8]);
    const ROWS = AT.length;
    const STEP = 8;
    const GAP = 2;
    const rime = box.y + Math.round(box.h * 0.42);
    const HOLD = 0.8;
    let t = 0;
    let made = 0;
    let gx = null;
    const holding = [];
    return {
      duration: AT[ROWS - 1] + 2.0,
      update: (dt, bullets, soul) => {
        const rdt = realDt(dt, density);
        t += rdt;
        while (made < ROWS && t >= AT[made]) {
          const side = made === 3;
          const n = Math.ceil((side ? box.h : box.w) / STEP);
          if (side) {
            const gy = clampN(Math.round((soul.y - box.y) / STEP) + Math.round(rand(-2, 2)), 0, n - GAP);
            for (let i = 0; i < n; i++) {
              if (i >= gy && i < gy + GAP) continue;
              bullets.push(new Shot({ x: box.x + 4, y: box.y + 4 + i * STEP, vx: 70, art: 'rimeTileEnd', warn: 0.55, life: 2 }));
            }
            sfx('thud');
          } else {
            // The gap moves on three to five tiles from the last one (two or three once rows freeze), away from the middle.
            const here = Math.round((soul.x - box.x) / STEP);
            const from = gx ?? here;
            const way = from > n / 2 ? -1 : 1;
            gx = clampN(from + way * Math.round(made >= 4 ? rand(2, 3.5) : rand(3, 5)), 0, n - GAP);
            const freeze = made === 4 || made === 6;
            const row = [];
            for (let i = 0; i < n; i++) {
              if (i >= gx && i < gx + GAP) continue;
              const s = new Shot({ x: box.x + 4 + i * STEP, y: box.y + 4, vy: freeze ? 60 : 44, gravity: freeze ? 0 : 76, art: 'rimeTileEnd', warn: 0.5, life: 2.4 });
              row.push(s);
              bullets.push(s);
            }
            if (freeze) holding.push({ row, gx, state: 'fall', at: 0 });
            sfx('crumble');
          }
          made++;
        }
        // A freezing row stops on the rime line, glints, then lets go and drops fast.
        for (let k = holding.length - 1; k >= 0; k--) {
          const r = holding[k];
          if (r.state === 'fall' && r.row[0].age >= r.row[0].warn && r.row[0].y >= rime) {
            r.state = 'held';
            r.at = t;
            r.row = r.row.map((s) => { s.spent = true; const f = new Shot({ x: s.x, y: rime, art: 'rimeTileEndFrozen', life: HOLD }); bullets.push(f); return f; });
            sfx('iceCrack');
          } else if (r.state === 'held' && t - r.at >= HOLD) {
            for (const s of r.row) { s.spent = true; bullets.push(new Shot({ x: s.x, y: rime, vy: 30, accel: 80, art: 'rimeTileEnd', life: 1.6 })); }
            sfx('clack');
            holding.splice(k, 1);
          } else if (r.state === 'held' && t - r.at >= HOLD - 0.35) {
            // It shivers just before it lets go.
            const j = Math.floor((t - r.at) * 30) % 2 ? 1 : -1;
            for (const s of r.row) s.y = rime + j * 0.6;
          }
        }
      },
    };
  },

  // SLEET.
  rimeTileSleet(box, density, { Shot, rand }) {
    const h = heat(density);
    const mouth = { x: box.x + box.w - 3, y: box.y + box.h * 0.3 };
    const BURSTS = [0.4, 1.2, 2.0, 2.8, 3.6, 4.5, 5.3, 6.1, 6.9, 7.7];
    const HALF = 5;
    const SPEED = h >= 0.95 ? 110 : 98;
    const pellets = [];
    const patches = [];
    let t = 0;
    let fired = 0;
    let lane = null;
    let prev = null;
    let slide = { x: 0, y: 0 };
    return {
      duration: 9,
      update: (dt, bullets, soul) => {
        const rdt = realDt(dt, density);
        t += rdt;
        // Which way you've been going (for the slide).
        const v = prev && rdt > 0 ? { x: (soul.x - prev.x) / rdt, y: (soul.y - prev.y) / rdt } : { x: 0, y: 0 };
        while (fired < BURSTS.length && t >= BURSTS[fired]) {
          const last = fired === BURSTS.length - 1;
          let targets;
          if (fired < HALF) {
            // The first half: a fan at you, five wide, a pellet either side of where you'll step.
            const lead = { x: clampN(v.x, -60, 60) * 0.25, y: clampN(v.y, -60, 60) * 0.25 };
            targets = [-2, -1, 0, 1, 2].map((i) => ({ x: clampN(soul.x + lead.x + i * 11 + rand(-3, 3), box.x + 6, box.x + box.w - 6), y: clampN(soul.y + lead.y + Math.abs(i) * 4 + rand(-4, 4), box.y + 6, box.y + box.h - 6) }));
          } else {
            // The second half: a lane across the box at your height, laid a piece at a time, left to right.
            lane ??= clampN(soul.y, box.y + 14, box.y + box.h - 14);
            if (last) {
              // The last fan goes where a slide along the lane would carry you: its far end, from the side you're on.
              const end = soul.x < box.x + box.w / 2 ? box.x + box.w - 14 : box.x + 14;
              targets = [-14, -7, 0, 7, 14].map((d) => ({ x: end + d * 0.5, y: lane + d }));
            } else {
              const k = fired - HALF;
              targets = [0, 1].map((i) => ({ x: box.x + 12 + (k * 2 + i) * ((box.w - 24) / 7), y: lane + rand(-2, 2) }));
              for (const d of [-12, 12]) targets.push({ x: clampN(soul.x + d + rand(-3, 3), box.x + 6, box.x + box.w - 6), y: clampN(soul.y + rand(-6, 6), box.y + 6, box.y + box.h - 6) });
            }
          }
          for (const tg of targets) {
            const d = Math.hypot(tg.x - mouth.x, tg.y - mouth.y) || 1;
            const shot = new Shot({ x: mouth.x, y: mouth.y + rand(-2, 2), vx: ((tg.x - mouth.x) / d) * SPEED, vy: ((tg.y - mouth.y) / d) * SPEED, art: 'rimeSleet', warn: 0.25, life: d / SPEED + 0.25 });
            shot.landAt = { ...tg, eta: 0.25 + d / SPEED };
            shot.bursts = fired >= HALF;
            pellets.push(shot);
            bullets.push(shot);
          }
          sfx(last ? 'iceCrack' : 'sleet');
          fired++;
        }
        // A pellet that reaches where it was going freezes there into a patch (in the second half, bursting).
        for (let i = pellets.length - 1; i >= 0; i--) {
          const p = pellets[i];
          if (p.age < p.landAt.eta) continue;
          pellets.splice(i, 1);
          p.spent = true;
          const patch = new IcePatch({ x: p.landAt.x, y: p.landAt.y, r: lane !== null && Math.abs(p.landAt.y - lane) < 4 ? 13 : 9, life: 2 });
          patches.push(patch);
          bullets.push(patch);
          if (p.bursts) {
            const a0 = rand(0, Math.PI / 2);
            for (let k = 0; k < 4; k++) {
              const a = a0 + (k * Math.PI) / 2;
              bullets.push(new Shot({ x: p.landAt.x, y: p.landAt.y, vx: Math.cos(a) * 52, vy: Math.sin(a) * 52, art: 'rimeSplinter', life: 0.55 }));
            }
          }
        }
        // On a patch, you keep going the way you were going.
        const on = patches.some((p) => !p.isGone() && p.holds(soul.x, soul.y));
        if (on) {
          if (Math.hypot(slide.x, slide.y) < 8) slide = { x: clampN(v.x, -70, 70), y: clampN(v.y, -70, 70) };
          soul.x = clampN(soul.x + slide.x * 0.75 * rdt, box.x + 4, box.x + box.w - 4);
          soul.y = clampN(soul.y + slide.y * 0.75 * rdt, box.y + 4, box.y + box.h - 4);
        } else {
          slide = { x: slide.x * Math.max(0, 1 - rdt * 6), y: slide.y * Math.max(0, 1 - rdt * 6) };
        }
        prev = { x: soul.x, y: soul.y };
      },
    };
  },
};
