import { TILE_SIZE as T, SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import { textSection, textFile } from '../engine/textLoader.js';
import { inParty, memberHp, setMemberHp, memberMaxHp } from '../characters/party.js';
import { isSlagRoom } from './slagTiles.js';
import { sendBackFor } from './emberLands.js';
import { heroHp, setHeroHp, heroMaxHp } from '../characters/progress.js';

// THE SLAG RIVERS (chapter 6, area 11): crust floes, cooling it, the drips at the falls, the kettle's
// spills and the ride on the shed scale. (draft, 24 November 2026)
// Rooms `sr_*` (and Slagside's `ss_*`), ember-lands rooms (`tileLook: 'ember'`): hot ground and vents work
// as in the ember lands (emberLands.js); the slag itself (`~`, solid) is drawn by slagTiles.js. Each thing
// here is switched on by a field on the room or a prop:
//
// CRUST FLOES (`floes` on a room). Rafts of cooled crust drifting on the slag. Step on, ride, step off. A floe
// you stand on HEATS UP (`heat` seconds of standing, default 4): it goes from grey to glowing, and when it's
// full it softens and you're thrown back to the last bank you stood on. Off it, it cools again. A jump
// doesn't count while you're in the air.
//   floes: [{ id, w: 2, h: 2, path: [[x, y], ...], speed: 1.2, mode: 'back' | 'loop', wait: 1.2, heat: 4 }]
//   (`path` is the floe's top-left tile at each turn; 'back' goes to the end and back, 'loop' goes round.)
//   A floe that drifts into a cooled channel (below) stops there until the channel glows again.
//
// COOL IT (props with `cool: { id, hold }` on slag tiles, every one with a `text`). Face one and press Z: Ves
// gusts the channel, and every tile with the same id sets to black glass and is ground for `hold` seconds
// (default 5). The last second it starts to glow again (sputter), then it's slag. Caught on it, you're thrown
// back to the bank.
//   props: { sprite: 'sr_seam', x, y, flat: true, walkable: true, cool: { id: 'a' }, text: 'seam' }
//
// DRIPS (props with `drip: { id, cycle: [on, off], phase, hold }` on floor tiles). A curtain of slag falling
// from above: while it falls it's a wall, and if it starts again on you, you're thrown back. Z on it: Ves
// cools the lip it falls from and it stops for `hold` seconds (default 3.5).
//
// SPILLS (`spills` on a room). The kettle boiling over on a beat: slag runs down set runnels (floor tiles in
// `box` [x0, y0, x1, y1], or `tiles`) for `lasts` seconds every `every`, after `warn` seconds of bubbling.
// Caught in a runnel when it comes, you're thrown back to the last dry ground.
//   spills: [{ box: [x0, y0, x1, y1], every: 6, warn: 1.6, lasts: 2.2, phase: 0 }]
//
// THE SCALE RIDE (`ride` on a room). A shed scale lying on the slag like a boat, at one end of a run. Step
// aboard and it goes, fast, down `path` to the other end (and back up again, empty of trouble, if you board
// it there). On the way down clinker falls from the banks onto the run (`rocks`, tiles on the path): a shadow
// grows as you come near; press Z then and Ves gusts it off. Miss one and it knocks you off: back to the top.
//   ride: { w: 3, h: 2, path: [[x, y], ...], speed: 3, board: [x, y], boardEnd: [x, y], rocks: [[x, y], ...], warn: 3.5 }
//   (`board` / `boardEnd`: the bank tile beside each end. The scale lies at the end nearest where you came in.)
//
// CHAIN BRIDGES (`chainBridges` on a room: [{ lever, tiles: [[x, y], ...] }]). Planks hung on chains over the slag,
// let down when the room's switch `lever` is on (a brazier or a windlass lit with Bramble's ember, embers.js):
// those tiles are ground from then on.
//
// CHAINS (`chains` on a room: [[x0, y0, x1, y1], ...] in tiles): old smelting chains slung over the slag between
// posts, drawn as they hang (the grapple's rings and the ladles hang off them). Only the look.
//
// SENT FURTHER BACK (draft, 30 Nov 2026; `sendBack` on a room, see emberLands.js): a burn whose last dry ground lies
// in a `from` box throws you to `to` instead, and `hurt` makes it sting. Only the rooms that set it.
//
// Words: text/interactions/slagrivers.txt (a room's own text file is looked in first).

const TEXT = 'interactions/slagrivers.txt';
const FLOE_HEAT = 4;
const FLOE_COOL = 0.35;
const COOL_HOLD = 5;
const SPUTTER = 1.1;
const DRIP_HOLD = 3.5;
const VES = 'vesper';
const BRAMBLE = 'bramble';
// The scale ride (3 Dec 2026): how fast you push it across the stream (tiles a second), how much faster the
// stream runs by the bottom, a bubble's swell and burst (seconds), how far ahead clinker starts to fall (tiles)
// and how long it takes, Ves's breath between gusts, the cracks it takes to sink, and the sting when it does.
const RIDE_STEER = 4.6;
const RIDE_RAMP = 0.4;
const RIDE_SWELL = 1.0;
const RIDE_BURST = 0.7;
const RIDE_ROCK_AHEAD = 4.5;
const RIDE_ROCK_FALL = 1.4;
const RIDE_GUST_COOL = 1.6;
const RIDE_CRACKS = 3;
const RIDE_SINK_HURT = 0.08;

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const tileOf = (b) => [Math.floor(b.x / T), Math.floor((b.y - 1) / T)];
const key = (x, y) => `${x},${y}`;

// A path of tile points: its total length and the point at a distance along it.
function pathLength(path, loop) {
  let n = 0;
  const pts = loop ? [...path, path[0]] : path;
  for (let i = 1; i < pts.length; i++) n += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return n;
}
function pointAt(path, loop, d) {
  const pts = loop ? [...path, path[0]] : path;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const seg = Math.hypot(bx - ax, by - ay);
    if (d <= seg || i === pts.length - 1) {
      const k = seg ? Math.min(1, Math.max(0, d / seg)) : 0;
      return [ax + (bx - ax) * k, ay + (by - ay) * k];
    }
    d -= seg;
  }
  return [...pts[pts.length - 1]];
}
// How far along a path a tile point lies (the nearest point on it), for the ride's rocks.
function distanceTo(path, pt) {
  let best = Infinity;
  let at = 0;
  let run = 0;
  for (let i = 1; i < path.length; i++) {
    const [ax, ay] = path[i - 1];
    const [bx, by] = path[i];
    const seg = Math.hypot(bx - ax, by - ay) || 1;
    const k = Math.max(0, Math.min(1, ((pt[0] - ax) * (bx - ax) + (pt[1] - ay) * (by - ay)) / (seg * seg)));
    const dd = Math.hypot(ax + (bx - ax) * k - pt[0], ay + (by - ay) * k - pt[1]);
    if (dd < best) { best = dd; at = run + seg * k; }
    run += seg;
  }
  return at;
}

export class SlagRivers {
  constructor(scene) {
    this.scene = scene;
    this.room = scene.room;
    this.data = scene.roomData;
    this.time = 0;
    this.flash = 0;
    this.puffs = [];
    this.burns = 0;
    this.lastLand = null;
    this.lastSaid = null;
    this.ours = new Set();
    this.slag = [];
    this.room.tiles.forEach((row, ty) => [...row].forEach((c, tx) => { if (c === '~') this.slag.push([tx, ty]); }));
    // Floes.
    this.floes = (this.data.floes ?? []).map((f, i) => {
      const loop = f.mode === 'loop';
      return { id: f.id ?? `f${i}`, w: f.w ?? 2, h: f.h ?? 2, path: f.path, loop, speed: f.speed ?? 1.2, wait: f.wait ?? 1.2, heatSeconds: f.heat ?? FLOE_HEAT, len: pathLength(f.path, loop), d: (f.start ?? 0) * pathLength(f.path, loop), dir: 1, pause: 0, heat: 0, soft: false, frozen: false, x: f.path[0][0], y: f.path[0][1] };
    });
    for (const f of this.floes) [f.x, f.y] = pointAt(f.path, f.loop, f.d);
    // Cool channels and drips, from the props.
    this.channels = new Map();
    this.drips = new Map();
    (this.data.props ?? []).forEach((info, i) => {
      const prop = this.room.allProps[i];
      if (!prop) return;
      if (info.cool) {
        const cfg = typeof info.cool === 'object' ? info.cool : { id: String(info.cool) };
        const id = cfg.id ?? `c${i}`;
        prop.coolId = id;
        if (!this.channels.has(id)) this.channels.set(id, { id, hold: cfg.hold ?? COOL_HOLD, until: -1, tiles: [], props: [], gustAt: null, gusts: 0 });
        const ch = this.channels.get(id);
        ch.tiles.push([info.x, info.y]);
        ch.props.push(prop);
      }
      if (info.drip) {
        const cfg = typeof info.drip === 'object' ? info.drip : { id: String(info.drip) };
        const id = cfg.id ?? `d${i}`;
        prop.dripId = id;
        if (!this.drips.has(id)) this.drips.set(id, { id, hold: cfg.hold ?? DRIP_HOLD, cycle: cfg.cycle ?? null, phase: cfg.phase ?? 0, heldUntil: -1, props: [], gustAt: null });
        this.drips.get(id).props.push(prop);
      }
    });
    this.channelAt = new Map();
    for (const ch of this.channels.values()) for (const [x, y] of ch.tiles) this.channelAt.set(key(x, y), ch);
    // Spills.
    this.spills = (this.data.spills ?? []).map((s) => {
      const tiles = s.tiles ? s.tiles.map((t) => [...t]) : [];
      if (s.box) for (let y = s.box[1]; y <= s.box[3]; y++) for (let x = s.box[0]; x <= s.box[2]; x++) tiles.push([x, y]);
      return { every: s.every ?? 6, warn: s.warn ?? 1.6, lasts: s.lasts ?? 2.2, phase: s.phase ?? 0, tiles, set: new Set(tiles.map(([x, y]) => key(x, y))) };
    });
    // The scale ride.
    const r = this.data.ride;
    // (Only a slag ride, with its `path`: other rooms' `ride` fields, the trestle's carts, are nothing to do with this.)
    this.ride = r?.path ? this.makeRide(r) : null;
    // The scale lies at whichever end you came in by (you can only have left it there, and it means
    // nobody is ever stranded on the wrong side of the run).
    const came = scene.arrival;
    const near = (pt) => (pt && came ? Math.hypot(pt[0] - came.x, pt[1] - came.y) : Infinity);
    if (this.ride && this.ride.boardEnd && near(this.ride.boardEnd) < near(this.ride.board)) {
      this.ride.d = this.ride.len;
      this.ride.end = 'bottom';
      [this.ride.x, this.ride.y] = pointAt(this.ride.path, false, this.ride.d);
    }
    this.updateWalk();
  }

  // --- Words ---
  fileFor(section) {
    const own = this.data.textFile ? textFile(this.data.textFile)?.[section] : null;
    return own?.length ? this.data.textFile : TEXT;
  }

  say(section, who = null) {
    this.lastSaid = section;
    const file = this.fileFor(section);
    this.scene.textbox.open(textSection(file, section), who);
    this.scene.queueAnswers?.(file, section);
  }

  sayOnce(section, who = null) {
    WORLD_STATE.slagSaid ??= [];
    if (WORLD_STATE.slagSaid.includes(section)) return false;
    WORLD_STATE.slagSaid.push(section);
    this.say(section, who);
    return true;
  }

  // --- What's ground on the slag just now ---
  // Every tile a floe (or the scale) is over, even a little: you're carried along with it, so the tile your
  // feet are on must still be ground while it slides across.
  span(f) {
    return [Math.floor(f.x + 0.02), Math.floor(f.y + 0.02), Math.ceil(f.x + f.w - 0.02) - 1, Math.ceil(f.y + f.h - 0.02) - 1];
  }

  floeTiles(f) {
    const out = [];
    const [x0, y0, x1, y1] = this.span(f);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.push([x, y]);
    return out;
  }

  over(f, tx, ty) {
    const [x0, y0, x1, y1] = this.span(f);
    return tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1;
  }

  channelState(ch) {
    if (this.time >= ch.until) return 'hot';
    return this.time > ch.until - SPUTTER ? 'sputter' : 'crust';
  }

  // Make the slag under floes, the ride, cooled channels and let-down bridges walkable, and nothing else. They go in
  // the room's `spans` (as the light bridges do: room.isSolidTile honours them), not `bridged`: a bridged `~` is a
  // stepping stone, and the room would settle you onto the middle of it (balance), against the floe's drift.
  updateWalk() {
    const want = new Set();
    for (const f of this.floes) if (!f.soft) for (const [x, y] of this.floeTiles(f)) if (this.room.tileAt(x, y) === '~') want.add(key(x, y));
    if (this.ride) for (const [x, y] of this.floeTiles(this.ride)) if (this.room.tileAt(x, y) === '~') want.add(key(x, y));
    for (const ch of this.channels.values()) if (this.channelState(ch) !== 'hot') for (const [x, y] of ch.tiles) want.add(key(x, y));
    for (const b of this.data.chainBridges ?? []) if (this.room.isLeverOn(b.lever)) for (const [x, y] of b.tiles) want.add(key(x, y));
    this.room.spans = want;
    this.ours = want;
  }

  floeUnder(tx, ty) {
    for (const f of this.floes) if (!f.soft && this.over(f, tx, ty)) return f;
    return null;
  }

  onRide(tx, ty) {
    return Boolean(this.ride && this.over(this.ride, tx, ty));
  }

  // --- Thrown back to the bank ---
  burnBack(why, hurt = 0) {
    const scene = this.scene;
    const p = scene.player;
    this.burns++;
    this.lastBurn = why;
    this.burnAt = `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    this.flash = 1;
    sfx('burnCatch');
    for (let i = 0; i < 10; i++) this.puffs.push({ x: p.x + (hash(i + this.time) - 0.5) * 10, y: p.y - 2, vx: (hash(i * 3 + this.time) - 0.5) * 24, vy: -18 - hash(i * 7) * 20, t: 0, life: 0.5 + hash(i * 5) * 0.5, spark: i % 3 === 0 });
    let back = this.lastLand ?? { x: scene.arrival?.x ?? 1, y: scene.arrival?.y ?? 1 };
    // (draft, 30 Nov 2026) A room's `sendBack` (emberLands.js): further back, and it stings.
    const zone = sendBackFor(this.data, back);
    if (zone) {
      back = { x: zone.to[0], y: zone.to[1] };
      this.lastLand = { ...back };
      this.sentBack = (this.sentBack ?? 0) + 1;
      hurt = Math.max(hurt, zone.hurt ?? 0);
    }
    // It stings (a room's `sendBack`, or the scale sinking under you).
    if (hurt) {
      const ves = p.skin === VES && inParty(VES);
      const before = ves ? memberHp(VES) : heroHp();
      if (ves) setMemberHp(VES, Math.max(1, before - Math.ceil(memberMaxHp(VES) * hurt)));
      else setHeroHp(Math.max(1, before - Math.ceil(heroMaxHp() * hurt)));
      scene.shakeCamera?.(2, 0.2);
      scene.showHurt?.([{ id: ves ? VES : 'hero', n: before - (ves ? memberHp(VES) : heroHp()) }], 'burn');
    }
    p.x = back.x * T + T / 2;
    p.y = (back.y + 1) * T - 1;
    p.z = 0;
    p.velocityZ = 0;
    p.ground = this.room.raiseAt(back.x, back.y) ?? 0;
    scene.unstick?.();
    if (!scene.others?.length) for (const f of scene.followers ?? []) f.warpTo(p.x, p.y, p.ground);
    if (scene.emberLands) { scene.emberLands.heat = 0; scene.emberLands.lastSafe = { ...back }; }
    const first = { floe: 'floe_burn', cool: 'cool_burn', drip: 'drip_burn', spill: 'spill_burn', slag: 'cool_burn', ride: 'ride_hit' }[why] ?? 'cool_burn';
    if (!this.sayOnce(first) && this.burns % 4 === 0) this.say('burn_again');
  }

  // Dry, safe ground: not slag, not hot ground, not a runnel or a drip that's live.
  isLand(tx, ty) {
    const c = this.room.tileAt(tx, ty);
    if (c === null || c === '~' || c === '+') return false;
    if (this.spills.some((s) => s.set.has(key(tx, ty)))) return false;
    if (this.dripAt(tx, ty)) return false;
    // (draft, 29 Nov 2026) Never a vent or a drip's tile, even held down: a burn would throw you back onto it just as
    // it came up again (the ember lands keep their own safe ground off vents the same way).
    if (this.scene.emberLands?.ventAt?.(tx, ty)) return false;
    for (const d of this.drips.values()) if (d.props.some((pr) => !pr.hidden && Math.floor(pr.x / T) === tx && Math.floor(pr.y / T) === ty)) return false;
    return !this.room.isSolidTile(tx, ty);
  }

  // Moving whoever's aboard along with a floe or the scale. The player stands on whole pixels, so the slow drift
  // is saved up and moved a whole pixel at a time (as the player's own walking is). Returns the pixels moved.
  carry(p, dx, dy) {
    this.carryX = (this.carryX ?? 0) + dx;
    this.carryY = (this.carryY ?? 0) + dy;
    const mx = Math.round(this.carryX);
    const my = Math.round(this.carryY);
    this.carryX -= mx;
    this.carryY -= my;
    p.x += mx;
    p.y += my;
    return [mx, my];
  }

  // Keep whoever's aboard wholly on it: standing half over its edge, their feet would be half in the slag behind it,
  // and they couldn't step either way.
  // (Only standing still: walking, you can step off.)
  keepAboard(p, f) {
    if (p.moving) return;
    const [x0, y0, x1, y1] = this.span(f);
    const x = Math.min(Math.max(p.x, x0 * T + 6), (x1 + 1) * T - 6);
    const y = Math.min(Math.max(p.y, y0 * T + 8), (y1 + 1) * T - 1);
    p.x = Math.round(x);
    p.y = Math.round(y);
  }

  // --- Floes ---
  updateFloes(dt) {
    const p = this.scene.player;
    const [ptx, pty] = tileOf(p);
    for (const f of this.floes) {
      const tiles = this.floeTiles(f);
      f.frozen = tiles.some(([x, y]) => {
        const ch = this.channelAt.get(key(x, y));
        return ch && this.channelState(ch) !== 'hot';
      });
      const ridden = !p.isAirborne && !f.soft && this.over(f, ptx, pty);
      const ox = f.x;
      const oy = f.y;
      if (!f.frozen) {
        if (f.pause > 0) f.pause -= dt;
        else {
          f.d += f.dir * f.speed * dt;
          if (f.loop) f.d = ((f.d % f.len) + f.len) % f.len;
          else if (f.d >= f.len) { f.d = f.len; f.dir = -1; f.pause = f.wait; }
          else if (f.d <= 0) { f.d = 0; f.dir = 1; f.pause = f.wait; }
        }
        [f.x, f.y] = pointAt(f.path, f.loop, f.d);
      }
      // Carry whoever's standing on it.
      if (ridden) {
        this.carry(p, (f.x - ox) * T, (f.y - oy) * T);
        this.keepAboard(p, f);
        f.heat += dt / f.heatSeconds;
        if (hash(this.time * 50 + f.x) < f.heat * 0.5) this.puffs.push({ x: p.x + (hash(this.time * 7) - 0.5) * 8, y: p.y - 1, vx: (hash(this.time * 11) - 0.5) * 8, vy: -10 - hash(this.time * 13) * 10, t: 0, life: 0.5, spark: hash(this.time * 17) < 0.25 });
        this.sayOnce('floe_first');
        if (f.heat >= 1) {
          f.soft = true;
          this.burnBack('floe');
        }
      } else {
        f.heat = Math.max(0, f.heat - dt * FLOE_COOL);
        if (f.soft && f.heat < 0.35) f.soft = false;
      }
    }
  }

  // --- Cool it ---
  handles(prop) {
    return Boolean((prop?.coolId && this.channels.has(prop.coolId)) || (prop?.dripId && this.drips.has(prop.dripId)));
  }

  whyNot() {
    const scene = this.scene;
    if (scene.player.skin === VES) return null;
    if (scene.player.skin === BRAMBLE) return 'cool_bramble';
    if (!inParty(VES)) return 'cool_no_ves';
    if (scene.isSplitOff?.(VES)) return 'cool_ves_away';
    return null;
  }

  swingUmbrella() {
    sfx('whoosh');
    const ves = (this.scene.followers ?? []).find((f) => f.id === VES && !f.hidden);
    if (ves) {
      ves.animation = { name: 'ves_shield', start: performance.now() / 1000, speed: 0.07 };
      setTimeout(() => { if (ves.animation?.name === 'ves_shield') ves.animation = null; }, 560);
    }
  }

  use(prop) {
    const why = this.whyNot();
    if (why) return this.say(why, why === 'cool_bramble' ? BRAMBLE : null);
    if (prop.coolId) {
      const ch = this.channels.get(prop.coolId);
      ch.until = this.time + ch.hold;
      ch.gustAt = this.time;
      ch.gusts++;
      // Steam off it as it sets.
      for (const [tx, ty] of ch.tiles) for (let i = 0; i < 3; i++) this.puffs.push({ x: tx * T + 2 + hash(tx * 9 + i + this.time) * 12, y: ty * T + 4 + hash(ty * 5 + i * 3 + this.time) * 10, vx: (hash(i + tx + this.time) - 0.5) * 10, vy: -12 - hash(i * 7 + ty) * 12, t: 0, life: 0.6 + hash(i + tx * 3) * 0.6, spark: false });
      this.swingUmbrella();
      setTimeout(() => sfx('burnOut'), 160);
      this.lastSaid = `cool ${ch.id}`;
      this.updateWalk();
      this.sayOnce('cool_first');
      return;
    }
    const d = this.drips.get(prop.dripId);
    d.heldUntil = this.time + d.hold;
    d.gustAt = this.time;
    for (const pr of d.props) pr.walkable = true;
    // Steam off the lip as it chokes.
    for (const pr of d.props) for (let i = 0; i < 3; i++) this.puffs.push({ x: pr.x + 3 + hash(pr.x + i + this.time) * 10, y: pr.y - 26 + i * 4, vx: (hash(i + pr.y + this.time) - 0.5) * 12, vy: -10 - hash(i * 7 + pr.x) * 10, t: 0, life: 0.6 + hash(i + pr.x * 3) * 0.5, spark: false });
    this.swingUmbrella();
    setTimeout(() => sfx('burnOut'), 160);
    this.lastSaid = `drip ${d.id}`;
    this.sayOnce('drip_first');
  }

  updateChannels() {
    const p = this.scene.player;
    if (p.isAirborne) return;
    const [tx, ty] = tileOf(p);
    if (this.room.tileAt(tx, ty) !== '~') return;
    // On the slag with nothing under you any more: a channel gone hot, a floe gone soft or away.
    if (this.ours.has(key(tx, ty))) return;
    if (this.onRide(tx, ty)) return;
    const ch = this.channelAt.get(key(tx, ty));
    this.burnBack(ch ? 'cool' : 'slag');
  }

  // --- Drips ---
  dripState(d) {
    if (this.time < d.heldUntil) return this.time > d.heldUntil - 0.8 ? 'sputter' : 'down';
    if (!d.cycle) return 'up';
    const [on, off] = d.cycle;
    const t = (this.time + d.phase) % (on + off);
    if (t < on) return 'up';
    return t > on + off - 0.6 ? 'sputter' : 'down';
  }

  dripAt(tx, ty) {
    for (const d of this.drips.values()) if (this.dripState(d) === 'up' && d.props.some((pr) => !pr.hidden && Math.floor(pr.x / T) === tx && Math.floor(pr.y / T) === ty)) return d;
    return null;
  }

  updateDrips() {
    for (const d of this.drips.values()) {
      const up = this.dripState(d) === 'up';
      for (const pr of d.props) pr.walkable = !up;
    }
    const p = this.scene.player;
    if (p.isAirborne) return;
    const [tx, ty] = tileOf(p);
    if (this.dripAt(tx, ty)) this.burnBack('drip');
  }

  // --- Spills ---
  spillState(s) {
    const t = (this.time + s.phase) % s.every;
    const start = s.every - s.warn - s.lasts;
    if (t < start) return 'still';
    if (t < start + s.warn) return 'warn';
    return 'running';
  }

  updateSpills() {
    const p = this.scene.player;
    if (p.isAirborne || !this.spills.length) return;
    const [tx, ty] = tileOf(p);
    for (const s of this.spills) {
      if (this.spillState(s) === 'running' && s.set.has(key(tx, ty))) {
        this.burnBack('spill');
        return;
      }
    }
  }

  // --- The scale ride (steered, 3 Dec 2026) ---
  // The stream carries the scale down its path; the arrows push it across the stream (and forward or back along
  // it, a little faster or slower). The banks hold it in. Spurs (`snags`), bursting bubbles (`bursts`) and falling
  // clinker (`rocks`) each crack it when they catch it; RIDE_CRACKS cracks and it sinks (back to the top, and it
  // stings). Going back up it's slow and nothing on the way hurts.
  makeRide(r) {
    const w = r.w ?? 3;
    const h = r.h ?? 2;
    return {
      ...r, w, h, speed: r.speed ?? 3, len: pathLength(r.path, false), d: 0, going: 0, end: 'top',
      x: r.path[0][0], y: r.path[0][1], cracks: 0, hits: 0, sinks: 0, rides: 0, safeUntil: 0, gustReady: 0, stun: 0, scrape: 0,
      snags: (r.snags ?? []).map(([x, y]) => ({ x, y })),
      bursts: (r.bursts ?? []).map(([x, y, every = 3, phase = 0]) => ({ x, y, every, phase })),
      rocks: (r.rocks ?? []).map((pt) => ({ pt, at: distanceTo(r.path, [pt[0] + 0.5 - w / 2, pt[1] + 0.5 - h / 2]), cleared: false, falling: 0, landed: false })),
    };
  }

  // A bubble's state now (or `later` seconds on): 'still', 'swell' (with how far, 0..1) or 'burst'.
  burstState(b, later = 0) {
    const t = (this.time + later + b.phase) % b.every;
    const k = t - (b.every - RIDE_SWELL - RIDE_BURST);
    if (k < 0) return { state: 'still', k: 0 };
    if (k < RIDE_SWELL) return { state: 'swell', k: k / RIDE_SWELL };
    return { state: 'burst', k: (k - RIDE_SWELL) / RIDE_BURST };
  }

  // Would the scale's hull, its top-left at x,y, sit wholly on the slag?
  rideFits(x, y) {
    const r = this.ride;
    const m = 0.2;
    const pts = [[x + m, y + m], [x + r.w - m, y + m], [x + m, y + r.h - m], [x + r.w - m, y + r.h - m], [x + r.w / 2, y + m], [x + r.w / 2, y + r.h - m]];
    return pts.every(([px, py]) => this.room.tileAt(Math.floor(px), Math.floor(py)) === '~');
  }

  // Does a circle (tiles) touch the scale's hull with its top-left at x,y?
  rideTouches(x, y, cx, cy, rad) {
    const r = this.ride;
    const nx = Math.max(x + 0.15, Math.min(x + r.w - 0.15, cx));
    const ny = Math.max(y + 0.15, Math.min(y + r.h - 0.15, cy));
    return Math.hypot(nx - cx, ny - cy) < rad;
  }

  // Which way the stream runs where the scale is (looking a little ahead, so it rounds the bends), the line
  // across it, and how far across the scale sits.
  rideFrame() {
    const r = this.ride;
    const dir = r.going || (r.end === 'top' ? 1 : -1);
    const d0 = distanceTo(r.path, [r.x, r.y]);
    const clamp = (d) => Math.max(0, Math.min(r.len, d));
    const [ax, ay] = pointAt(r.path, false, clamp(d0 + 1.4 * dir));
    const [bx, by] = pointAt(r.path, false, clamp(d0 - 0.3 * dir));
    let fx = ax - bx;
    let fy = ay - by;
    const fl = Math.hypot(fx, fy) || 1;
    fx /= fl;
    fy /= fl;
    const nx = -fy;
    const ny = fx;
    const [px, py] = pointAt(r.path, false, d0);
    return { d0, fx, fy, nx, ny, px, py, lat: (r.x - px) * nx + (r.y - py) * ny };
  }

  updateRide(dt, input) {
    const r = this.ride;
    if (!r) return;
    const p = this.scene.player;
    const [tx, ty] = tileOf(p);
    const aboard = !p.isAirborne && this.onRide(tx, ty);
    const stepped = aboard && !r.wasAboard;
    r.wasAboard = aboard;
    if (!r.going && stepped && !this.scene.textbox?.isOpen) {
      r.going = r.end === 'top' ? 1 : -1;
      // All three aboard, and held there till it grounds: you in the middle, Ves and Bramble either side. Walking
      // is off while it moves (the scene asks holding()); the arrows steer it instead.
      r.aboard = true;
      (this.scene.followers ?? []).filter((f) => !f.hidden).forEach((f) => { f.warpTo(p.x, p.y, 0); f.riding = true; });
      this.pinAboard();
      r.rides++;
      r.cracks = 0;
      r.safeUntil = this.time + 0.8;
      r.gustReady = 0;
      for (const rock of r.rocks) { rock.cleared = false; rock.falling = 0; rock.landed = false; }
      sfx('thud');
      this.sayOnce(r.going > 0 ? 'ride_first' : 'ride_up_first');
    }
    if (!r.going) return;
    const down = r.going > 0;
    const f = this.rideFrame();
    // The arrows, as a push across the stream (and along it, going down).
    const ix = (input?.isDown('right') ? 1 : 0) - (input?.isDown('left') ? 1 : 0);
    const iy = (input?.isDown('down') ? 1 : 0) - (input?.isDown('up') ? 1 : 0);
    const clamp1 = (v) => Math.max(-1, Math.min(1, v));
    const side = clamp1((ix * f.nx + iy * f.ny) * 1.6);
    const along = down ? clamp1((ix * f.fx + iy * f.fy) * 1.6) : 0;
    const prog = f.d0 / r.len;
    let speed = down ? r.speed * (1 + RIDE_RAMP * prog) * (1 + 0.4 * along) : r.speed * 0.6;
    if (r.stun > 0) { r.stun -= dt; speed *= 0.45; }
    if (r.scrape > 0) { r.scrape -= dt; speed *= 0.8; }
    // Left alone, the stream draws it back to the middle of the run.
    const across = Math.abs(side) > 0.2 ? side * RIDE_STEER : Math.max(-2, Math.min(2, -f.lat * 1.3));
    const vx = f.fx * speed + f.nx * across;
    const vy = f.fy * speed + f.ny * across;
    let blocked = false;
    if (this.rideFits(r.x + vx * dt, r.y)) r.x += vx * dt; else blocked = true;
    if (this.rideFits(r.x, r.y + vy * dt)) r.y += vy * dt; else blocked = true;
    if (blocked) {
      // Scraping the bank: it drags, and throws sparks.
      if (r.scrape <= 0 && down) sfx('thud');
      r.scrape = 0.2;
      if (hash(this.time * 31) < 0.5) this.puffs.push({ x: (r.x + r.w / 2) * T + f.nx * Math.sign(f.lat || 1) * 20, y: (r.y + r.h) * T, vx: (hash(this.time * 3) - 0.5) * 30, vy: -20, t: 0, life: 0.4, spark: true });
    }
    r.d = distanceTo(r.path, [r.x, r.y]);
    let stopped = false;
    if (down && r.d >= r.len - 0.2) stopped = 'bottom';
    if (!down && r.d <= 0.2) stopped = 'top';
    if (stopped) [r.x, r.y] = r.path[stopped === 'bottom' ? r.path.length - 1 : 0];
    if (r.aboard) this.pinAboard();
    // What's in the slag.
    for (const s of r.snags) if (this.rideTouches(r.x, r.y, s.x + 0.5, s.y + 0.5, 0.38)) this.knock(s.x + 0.5, s.y + 0.5, down, `snag ${s.x},${s.y}`);
    if (down) {
      for (const b of r.bursts) if (this.burstState(b).state === 'burst' && this.rideTouches(r.x, r.y, b.x + 0.5, b.y + 0.5, 0.9)) this.knock(b.x + 0.5, b.y + 0.5, true, `burst ${b.x},${b.y}`);
      for (const rock of r.rocks) {
        if (rock.cleared || rock.landed) continue;
        if (!rock.falling && rock.at - r.d < RIDE_ROCK_AHEAD) rock.falling = 0.001;
        if (!rock.falling) continue;
        rock.falling = Math.min(1, rock.falling + dt / RIDE_ROCK_FALL);
        if (rock.falling >= 1) {
          rock.landed = true;
          const [cx, cy] = [rock.pt[0] + 0.5, rock.pt[1] + 0.5];
          for (let i = 0; i < 6; i++) this.puffs.push({ x: cx * T + (hash(i + cx) - 0.5) * 8, y: cy * T, vx: (hash(i * 3 + cy) - 0.5) * 40, vy: -30 - hash(i) * 20, t: 0, life: 0.5, spark: true });
          if (this.rideTouches(r.x, r.y, cx, cy, 0.75)) this.knock(cx, cy, true, `rock ${rock.pt}`);
        }
      }
    }
    if (!r.going) return; // sunk
    // (A knock shoves the scale aside: take the riders with it.)
    if (r.aboard) this.pinAboard();
    if (stopped) {
      r.going = 0;
      r.end = stopped;
      this.getOff();
      if (stopped === 'bottom') this.sayOnce('ride_done');
    }
  }

  // Something caught the scale. Going down, it cracks (and the third crack sinks it); going up, it only bumps.
  knock(hx, hy, hurts, what = '') {
    const r = this.ride;
    if (this.time < r.safeUntil) return;
    (r.log ??= []).push(`${what} at ${r.x.toFixed(1)},${r.y.toFixed(1)}`);
    r.safeUntil = this.time + (hurts ? 1.2 : 0.5);
    r.stun = 0.5;
    // Knocked aside, away from what hit it.
    const f = this.rideFrame();
    const away = Math.sign((r.x + r.w / 2 - hx) * f.nx + (r.y + r.h / 2 - hy) * f.ny) || 1;
    for (let s = 0.7; s > 0.05; s /= 2) if (this.rideFits(r.x + f.nx * away * s, r.y + f.ny * away * s)) { r.x += f.nx * away * s; r.y += f.ny * away * s; break; }
    sfx('thud');
    this.scene.shakeCamera?.(hurts ? 3 : 1, 0.25);
    for (let i = 0; i < 8; i++) this.puffs.push({ x: hx * T + (hash(i + this.time) - 0.5) * 10, y: hy * T, vx: (hash(i * 3 + this.time) - 0.5) * 40, vy: -24 - hash(i * 7) * 20, t: 0, life: 0.5, spark: i % 2 === 0 });
    if (!hurts) return;
    r.cracks++;
    r.hits++;
    this.flash = 0.6;
    sfx('burnCatch');
    if (r.cracks < RIDE_CRACKS) {
      if (r.cracks === 1) this.sayOnce('ride_crack');
      return;
    }
    // Sunk: off the scale, the scale back at the top, you back on the bank there, and it stings.
    r.sinks++;
    this.getOff();
    r.going = 0;
    r.end = 'top';
    [r.x, r.y] = r.path[0];
    r.d = 0;
    for (const rock of r.rocks) { rock.cleared = false; rock.falling = 0; rock.landed = false; }
    const [bx, by] = r.board;
    this.lastLand = { x: bx, y: by };
    this.burnBack('ride', RIDE_SINK_HURT);
  }

  // Where each of you stands on the scale while it runs: whole pixels, fixed to it, so nobody jitters.
  pinAboard() {
    const r = this.ride;
    const p = this.scene.player;
    const left = Math.round(r.x * T);
    const top = Math.round(r.y * T);
    p.x = left + Math.round(r.w * T / 2);
    p.y = top + r.h * T - 6;
    p.moving = false;
    const spots = [[10, -3], [r.w * T - 10, -3]];
    (this.scene.followers ?? []).filter((f) => f.riding && !f.hidden).forEach((f, i) => {
      const [sx, dy] = spots[i % 2];
      f.x = left + sx;
      f.y = p.y + dy;
      f.trail = [{ x: f.x, y: f.y, ground: 0 }];
      f.walking = false;
    });
  }

  // Off the scale (it grounded, or sank): the others fall in behind you again.
  getOff() {
    const r = this.ride;
    if (!r?.aboard) return;
    r.aboard = false;
    const p = this.scene.player;
    for (const f of this.scene.followers ?? []) if (f.riding) { f.riding = false; if (!f.hidden) f.warpTo(p.x, p.y, 0); }
  }

  // The scene asks this before letting you walk: no walking while the scale runs.
  holding() {
    return Boolean(this.ride?.going && this.ride.aboard);
  }

  // Z on the ride: Ves gusts the clinker that's furthest into its fall off the run, if her umbrella is ready.
  gustOpen() {
    const r = this.ride;
    if (!r?.going || r.going < 0) return false;
    if (this.whyNot()) return false;
    if (this.time < r.gustReady) return true;
    const rock = r.rocks.filter((k) => !k.cleared && !k.landed && k.falling > 0).sort((a, b) => b.falling - a.falling)[0];
    if (!rock) return false;
    rock.cleared = true;
    rock.gustAt = this.time;
    r.gustReady = this.time + RIDE_GUST_COOL;
    this.swingUmbrella();
    this.lastSaid = 'ride gust';
    return true;
  }

  // For the play harness (tools/preview.html, ride:steer): a pilot that picks the nearest clear line across the
  // stream for the next few tiles and steers to it. Returns the keys it would hold.
  pilot() {
    const r = this.ride;
    const none = { isDown: () => false, wasPressed: () => false, endFrame() {} };
    if (!r?.going) return none;
    const f = this.rideFrame();
    const dir = r.going;
    const speed = r.speed * (1 + RIDE_RAMP * (f.d0 / r.len));
    const danger = (lat) => {
      let n = 0;
      for (let k = -0.9; k <= 3.3; k += 0.35) {
        const [ax, ay] = pointAt(r.path, false, Math.max(0, Math.min(r.len, f.d0 + k * dir)));
        const x = ax + f.nx * lat;
        const y = ay + f.ny * lat;
        if (!this.rideFits(x, y)) { n += 4; continue; }
        const later = Math.max(0, k) / speed;
        for (const s of r.snags) if (this.rideTouches(x, y, s.x + 0.5, s.y + 0.5, 0.55)) n += 3;
        if (dir > 0) {
          for (const b of r.bursts) {
            const live = [-0.3, 0, 0.3, 0.6].some((e) => this.burstState(b, later + e).state === 'burst');
            if (live && this.rideTouches(x, y, b.x + 0.5, b.y + 0.5, 1.1)) n += 2;
          }
          for (const rock of r.rocks) {
            if (rock.cleared || rock.landed) continue;
            if (rock.at - f.d0 < RIDE_ROCK_AHEAD + 1 && this.rideTouches(x, y, rock.pt[0] + 0.5, rock.pt[1] + 0.5, 1.0)) n += 1;
          }
        }
      }
      return n;
    };
    let best = f.lat;
    let bestScore = Infinity;
    for (let lat = -2.75; lat <= 2.75; lat += 0.25) {
      const score = danger(lat) * 10 + Math.abs(lat - f.lat) + Math.abs(lat) * 0.2;
      if (score < bestScore) { bestScore = score; best = lat; }
    }
    const want = Math.abs(best - f.lat) > 0.12 ? Math.sign(best - f.lat) : 0;
    // No clear line yet: hold it back against the stream while one opens.
    const hold = bestScore >= 10 && dir > 0 ? -1 : 0;
    const vx = f.nx * want + f.fx * hold;
    const vy = f.ny * want + f.fy * hold;
    const keys = new Set();
    if (vx > 0.35) keys.add('right');
    if (vx < -0.35) keys.add('left');
    if (vy > 0.35) keys.add('down');
    if (vy < -0.35) keys.add('up');
    return { isDown: (k) => keys.has(k), wasPressed: () => false, endFrame() {} };
  }

  update(dt, input = null) {
    this.flash = Math.max(0, this.flash - dt * 2.5);
    for (const p of this.puffs) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    this.puffs = this.puffs.filter((p) => p.t < p.life);
    const scene = this.scene;
    // (Still keep what's ground up to date while you read: a bridge let down, say, is there when the words close.)
    if (scene.cutscene || scene.textbox?.isOpen) { this.updateWalk(); return; }
    this.time += dt;
    this.updateFloes(dt);
    this.updateRide(dt, input);
    this.updateWalk();
    this.updateDrips();
    // On the rope (the grapple, climbing.js) you're over the slag, not in it.
    if (scene.climb || scene.hop) return;
    this.updateSpills();
    this.updateChannels();
    // The last dry ground stood on (where a burn throws you back to). The ember lands' own record must
    // never be a floe or a crust that will be gone.
    const p = scene.player;
    const [tx, ty] = tileOf(p);
    if (!p.isAirborne && this.isLand(tx, ty)) this.lastLand = { x: tx, y: ty };
    const el = scene.emberLands;
    if (el?.lastSafe && this.room.tileAt(el.lastSafe.x, el.lastSafe.y) === '~' && this.lastLand) el.lastSafe = { ...this.lastLand };
  }

  // For the play harness (tools/preview.html).
  describe() {
    const floes = this.floes.map((f) => `${f.id}@${f.x.toFixed(1)},${f.y.toFixed(1)} h${f.heat.toFixed(2)}${f.frozen ? ' frozen' : ''}${f.soft ? ' soft' : ''}`).join(' ');
    const chans = [...this.channels.values()].map((c) => `${c.id}:${this.channelState(c)}`).join(' ');
    const drips = [...this.drips.values()].map((d) => `${d.id}:${this.dripState(d)}`).join(' ');
    const spills = this.spills.map((s) => this.spillState(s)).join(' ');
    const r = this.ride;
    return `slag burns ${this.burns}${this.sentBack ? ` sent ${this.sentBack}` : ''}${this.lastBurn ? `(${this.lastBurn} at ${this.burnAt})` : ''}${floes ? ` | floes ${floes}` : ''}${chans ? ` | cool ${chans}` : ''}${drips ? ` | drips ${drips}` : ''}${spills ? ` | spills ${spills}` : ''}${r ? ` | ride ${r.end} d${r.d.toFixed(1)}/${r.len.toFixed(1)} hits ${r.hits}` : ''}${this.lastSaid ? ` | said ${this.lastSaid}` : ''}`;
  }

  // --- Drawing ---
  drawFloor(ctx) {
    const cam = this.scene.camera;
    const t = this.time;
    const on = (x, y) => x > -T && y > -T && x < W && y < H;
    // The slag moving (3 Dec 2026, redone): soft glows welling up here and there and drifting a little way
    // downstream as they fade, and a few bright motes riding along with them. Every one fades in and out
    // smoothly, nothing blinks, and nothing is drawn in rows (row bands read as a screen's scanlines).
    const along = this.slagAlong ??= (() => {
      let v = 0;
      let h = 0;
      for (const [tx, ty] of this.slag) {
        if (this.room.tileAt(tx, ty + 1) === '~') v++;
        if (this.room.tileAt(tx + 1, ty) === '~') h++;
      }
      return v >= h ? [0, 1] : [1, 0];
    })();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [tx, ty] of this.slag) {
      const x = tx * T - cam.x;
      const y = ty * T - cam.y;
      if (!on(x, y)) continue;
      const seed = tx * 13.7 + ty * 7.3;
      if (hash(seed) < 0.14) {
        const life = 4 + hash(seed + 1) * 3;
        const k = ((t + hash(seed + 2) * life) % life) / life;
        const a = Math.sin(k * Math.PI);
        const gx = x + T / 2 + along[0] * (k - 0.5) * 20;
        const gy = y + T / 2 + along[1] * (k - 0.5) * 20;
        const g = ctx.createRadialGradient(gx, gy, 1, gx, gy, 16);
        g.addColorStop(0, `rgba(255, 130, 40, ${0.16 * a})`);
        g.addColorStop(1, 'rgba(255, 90, 20, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(gx - 16, gy - 16, 32, 32);
      }
      if (hash(seed + 5) < 0.3) {
        const life = 2.5 + hash(seed + 6) * 2;
        const k = ((t + hash(seed + 7) * life) % life) / life;
        const a = Math.sin(k * Math.PI);
        const mx = x + 3 + hash(seed + 8) * 10 + along[0] * k * 12;
        const my = y + 3 + hash(seed + 9) * 10 + along[1] * k * 12;
        ctx.fillStyle = `rgba(255, ${hash(seed + 10) > 0.5 ? 208 : 160}, 90, ${0.7 * a})`;
        ctx.fillRect(Math.round(mx), Math.round(my), 1, 1);
      }
    }
    ctx.restore();
    // Cooled channels: black glass, cracking orange again as it sputters.
    for (const ch of this.channels.values()) {
      const state = this.channelState(ch);
      for (const [tx, ty] of ch.tiles) {
        const x = tx * T - cam.x;
        const y = ty * T - cam.y;
        if (!on(x, y)) continue;
        // (4 Dec 2026) No dark hint line on a seam you could cool any more: it looked like a line stuck on the screen.
      }
      if (state === 'hot') continue;
      // Cooled (4 Dec 2026): black glass, painted once (crustArt), with a band of light running over it. Its
      // cracks glow as it first sets, go dark, and glow again as it sputters back to slag.
      const art = this.crustArt(ch);
      const ax = art.x * T - cam.x;
      const ay = art.y * T - cam.y;
      ctx.drawImage(art.base, ax, ay);
      if (state !== 'sputter') this.drawGlassShine(ctx, art, ax, ay, t, hash(art.x * 3.7 + art.y * 1.3));
      const since = ch.gustAt != null ? this.time - ch.gustAt : 9;
      const setting = Math.max(0, 1 - since / 0.9);
      const k = state === 'sputter' ? 1 - (ch.until - this.time) / SPUTTER : 0;
      const glow = Math.max(setting, k * (0.75 + 0.25 * Math.sin(t * 14)));
      if (glow > 0.02) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, glow);
        ctx.drawImage(art.glow, ax, ay);
        ctx.restore();
      }
    }
    // Spills: runnels bubbling, then running with slag.
    for (const s of this.spills) {
      const state = this.spillState(s);
      for (const [tx, ty] of s.tiles) {
        const x = tx * T - cam.x;
        const y = ty * T - cam.y;
        if (!on(x, y)) continue;
        if (state === 'running') {
          ctx.fillStyle = '#9a320f';
          ctx.fillRect(x, y, T, T);
          ctx.fillStyle = '#e0601a';
          for (let i = 0; i < 4; i++) ctx.fillRect(x + Math.floor(hash(tx + i * 9) * 14), y + ((Math.floor(t * 22) + i * 4 + ty * 3) % 16), 2, 2);
          ctx.fillStyle = '#ffd070';
          ctx.fillRect(x + Math.floor(hash(ty + tx) * 14), y + ((Math.floor(t * 30) + ty * 5) % 16), 1, 2);
        } else {
          // The runnel's bed: a dark groove, glowing as it's about to come.
          ctx.fillStyle = 'rgba(30, 14, 10, 0.4)';
          ctx.fillRect(x + 3, y, T - 6, T);
          if (state === 'warn') {
            ctx.fillStyle = Math.sin(t * 18 + tx + ty) > 0 ? 'rgba(255, 140, 50, 0.6)' : 'rgba(200, 70, 20, 0.5)';
            ctx.fillRect(x + 5, y + 2, T - 10, T - 4);
          }
        }
      }
    }
    // Chain bridges let down: planks across, a chain along each side.
    for (const b of this.data.chainBridges ?? []) {
      if (!this.room.isLeverOn(b.lever)) continue;
      for (const [tx, ty] of b.tiles) {
        const x = tx * T - cam.x;
        const y = ty * T - cam.y;
        if (!on(x, y)) continue;
        ctx.fillStyle = '#1e1410';
        ctx.fillRect(x, y + 1, T, T - 1);
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = i % 2 ? '#5a4632' : '#6e5a40';
          ctx.fillRect(x + i * 4, y + 2, 3, T - 4);
        }
        ctx.fillStyle = '#56504c';
        ctx.fillRect(x, y + 1, T, 1);
        ctx.fillRect(x, y + T - 2, T, 1);
      }
    }
    // Chains slung over the slag.
    // (4 Dec 2026) Hung in the air: an end at a post ties on at the eye on its top (not its foot, which ran the
    // chain along the ground under you), and a soft shadow falls on the slag below so it reads as slung up high.
    const lift = (tx, ty) => (this.room.props.some((p) => p.baseLook === 'sr_chain_post' && Math.round(p.x / T) === tx && Math.round(p.y / T) === ty) ? 18 : 0);
    for (const [x0, y0, x1, y1] of this.data.chains ?? []) {
      const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) * 4));
      const l0 = lift(x0, y0);
      const l1 = lift(x1, y1);
      for (const shadow of [true, false]) {
        for (let i = 0; i <= n; i++) {
          const k = i / n;
          const sag = Math.sin(k * Math.PI) * 5;
          const x = Math.round((x0 + (x1 - x0) * k) * T + T / 2 - cam.x);
          let y = Math.round((y0 + (y1 - y0) * k) * T + T / 2 - cam.y + sag - (l0 + (l1 - l0) * k));
          if (shadow) y += 10;
          if (x < -4 || y < -4 || x > W + 4 || y > H + 4) continue;
          if (shadow) {
            if (this.room.tileAt(Math.floor((x + cam.x) / T), Math.floor((y + cam.y) / T)) !== '~') continue;
            ctx.fillStyle = 'rgba(20, 6, 2, 0.35)';
            ctx.fillRect(x - 1, y - 1, 3, 2);
            continue;
          }
          ctx.fillStyle = i % 2 ? '#3a3434' : '#746c66';
          ctx.fillRect(x - 1, y - 1, 3, 2);
        }
      }
    }
    // Floes: grey rafts of crust, warming orange the longer you stand.
    for (const f of this.floes) this.drawFloe(ctx, f.x * T - cam.x, f.y * T - cam.y, f.w, f.h, f.heat, f.soft, f.id.length + f.w);
    // The scale: a great black scale lying on the slag like a boat.
    if (this.ride) {
      this.drawRideHazards(ctx, cam, t);
      this.drawScale(ctx, this.ride.x * T - cam.x, this.ride.y * T - cam.y, this.ride.w, this.ride.h);
    }
  }

  // The run's spurs of rock and its bubbles (3 Dec 2026).
  drawRideHazards(ctx, cam, t) {
    const r = this.ride;
    const disc = (cx, cy, rad, color) => {
      ctx.fillStyle = color;
      for (let dy = -rad; dy <= rad; dy++) {
        const half = Math.round(Math.sqrt(Math.max(0, rad * rad - dy * dy)));
        ctx.fillRect(Math.round(cx - half), Math.round(cy + dy), half * 2 + 1, 1);
      }
    };
    for (const sn of r.snags) {
      const x = sn.x * T - cam.x;
      const y = sn.y * T - cam.y;
      if (x < -T || y < -T * 2 || x > W || y > H + T) continue;
      // The melt bright where it pushes round the foot of the spur.
      ctx.fillStyle = '#ffa040';
      ctx.fillRect(x + 2, y + 12, 12, 2);
      ctx.fillRect(x + 3, y + 14, 10, 1);
      ctx.fillStyle = '#ffd070';
      ctx.fillRect(x + 5, y + 14, 6, 1);
      // The spur: a jagged black fang of basalt, lit on its left, a glint at its tip.
      const seed = sn.x * 7 + sn.y * 13;
      const tip = -6 + Math.floor(hash(seed) * 3);
      for (let row = tip; row < 14; row++) {
        const k = (row - tip) / (14 - tip);
        const half = 1 + Math.round(k * 6 + (hash(seed + row) - 0.5) * 1.2);
        const lean = Math.round((1 - k) * (hash(seed * 3) - 0.5) * 4);
        const left = x + 8 - half + lean;
        ctx.fillStyle = row > 11 ? '#0e0c0b' : '#1f1b1a';
        ctx.fillRect(left, y + row, half * 2, 1);
        ctx.fillStyle = '#4a4240';
        ctx.fillRect(left, y + row, 1, 1);
        if (row > 9) { ctx.fillStyle = '#6a2a18'; ctx.fillRect(left + half * 2 - 1, y + row, 1, 1); }
      }
      ctx.fillStyle = '#746c66';
      ctx.fillRect(x + 8 + Math.round((hash(seed * 3) - 0.5) * 4) - 1, y + tip, 1, 1);
    }
    for (const b of r.bursts) {
      const cx = b.x * T + T / 2 - cam.x;
      const cy = b.y * T + T / 2 - cam.y;
      if (cx < -30 || cy < -30 || cx > W + 30 || cy > H + 30) continue;
      const { state, k } = this.burstState(b);
      if (state === 'still') {
        // A dull ring where it'll come up, and a bead or two rising.
        ctx.fillStyle = 'rgba(30, 14, 10, 0.5)';
        ctx.fillRect(Math.round(cx - 5), Math.round(cy + 3), 10, 1);
        const life = (t * 1.2 + b.x) % 1;
        disc(cx - 2 + Math.round(hash(b.y) * 4), cy + 2 - Math.round(life * 2), 1, '#c84a14');
        continue;
      }
      if (state === 'swell') {
        // A dome of slag swelling, its skin going bright, a warning ring round it.
        const rad = 2 + Math.round(k * 8);
        if (Math.floor(t * 8) % 2 === 0 || k > 0.6) {
          ctx.fillStyle = 'rgba(255, 160, 60, 0.55)';
          for (let a = 0; a < 16; a++) {
            const ang = (a / 16) * Math.PI * 2;
            ctx.fillRect(Math.round(cx + Math.cos(ang) * 15), Math.round(cy + Math.sin(ang) * 11), 1, 1);
          }
        }
        disc(cx, cy, rad, '#8a2a0c');
        disc(cx, cy - 1, Math.max(1, rad - 2), k > 0.6 ? '#e0601a' : '#c84a14');
        ctx.fillStyle = '#ffd070';
        ctx.fillRect(Math.round(cx - rad / 2), Math.round(cy - rad + 1), 2, 1);
        continue;
      }
      // Burst: a ring of bright slag thrown out and up, falling back.
      disc(cx, cy, Math.round(6 + k * 6), `rgba(255, 140, 40, ${0.55 * (1 - k)})`);
      disc(cx, cy, 4, '#ffd070');
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + b.x;
        const dist = 4 + k * 14;
        const lift = 18 * k * (1 - k) * 2;
        ctx.fillStyle = i % 3 === 0 ? '#fff0a0' : '#ffa040';
        ctx.fillRect(Math.round(cx + Math.cos(ang) * dist), Math.round(cy + Math.sin(ang) * dist * 0.7 - lift), 2, 2);
      }
    }
  }

  // A drip's pour down one column (3 Dec 2026): from the lip above its top tile to the foot of its bottom one.
  drawPour(ctx, c, state, d, cam, t) {
    const cx = Math.round(c.x + T / 2 - cam.x);
    const top = Math.round(c.top - 30 - cam.y);
    const foot = Math.round(c.bottom + T - 2 - cam.y);
    if (cx < -20 || cx > W + 20 || foot < -4 || top > H + 4) return;
    const len = foot - top;
    // The lip it comes over: a dark sill, lit along its edge while it pours.
    ctx.fillStyle = '#1a1210';
    ctx.fillRect(cx - 8, top - 2, 16, 3);
    ctx.fillStyle = state === 'down' ? '#5a2a18' : '#c84a14';
    ctx.fillRect(cx - 7, top, 14, 1);
    if (state === 'down') {
      // Held: a bead or two hanging off the lip, swelling and cooling.
      const k = (t * 0.6 + c.x * 0.013) % 1;
      ctx.fillStyle = '#8a2a0c';
      ctx.fillRect(cx - 3, top + 1, 2, 1 + Math.round(k * 2));
      ctx.fillRect(cx + 3, top + 1, 1, 1);
      return;
    }
    const sputter = state === 'sputter';
    // A soft steady glow round the fall and a pool of it at the foot.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const breathe = (sputter ? 0.5 : 1) * (0.85 + 0.15 * Math.sin(t * 2 + c.x));
    const side = ctx.createLinearGradient(cx - 14, 0, cx + 14, 0);
    side.addColorStop(0, 'rgba(255, 100, 30, 0)');
    side.addColorStop(0.5, `rgba(255, 110, 30, ${0.2 * breathe})`);
    side.addColorStop(1, 'rgba(255, 100, 30, 0)');
    ctx.fillStyle = side;
    ctx.fillRect(cx - 14, top, 28, len);
    const pool = ctx.createRadialGradient(cx, foot, 1, cx, foot, 18);
    pool.addColorStop(0, `rgba(255, 140, 50, ${0.35 * breathe})`);
    pool.addColorStop(1, 'rgba(255, 90, 20, 0)');
    ctx.fillStyle = pool;
    ctx.fillRect(cx - 18, foot - 18, 36, 36);
    ctx.restore();
    // The strands: thin ropes of slag, swaying a hair, bright bands sliding down them. Sputtering, only two are
    // left and they break into drops.
    const strands = sputter ? [[-2, 2], [3, 1]] : [[-5, 2], [-2, 3], [2, 2], [5, 1]];
    strands.forEach(([off, wd], i) => {
      for (let y = 0; y < len; y++) {
        const fall = y - t * 70 + i * 13 + c.x * 0.7;
        if (sputter && Math.sin(fall * 0.11) < 0.2) continue;
        const sway = Math.round(Math.sin(y * 0.12 + t * 2.5 + i * 2) * 0.6);
        const band = Math.sin(fall * 0.22);
        ctx.fillStyle = band > 0.65 ? '#ffd070' : band > 0 ? '#ffa040' : band > -0.6 ? '#e0601a' : '#c84a14';
        ctx.fillRect(cx + off + sway, top + 1 + y, wd, 1);
      }
    });
    // The splash at the foot: a bright smear and drops thrown up and out.
    ctx.fillStyle = '#ffa040';
    ctx.fillRect(cx - 6, foot - 1, 12, 2);
    ctx.fillStyle = '#fff0a0';
    ctx.fillRect(cx - 3, foot - 1, 6, 1);
    for (let i = 0; i < (sputter ? 2 : 4); i++) {
      const life = (t * 1.5 + i * 0.27 + c.x * 0.01) % 1;
      const dir = i % 2 ? 1 : -1;
      ctx.fillStyle = life < 0.5 ? '#ffd070' : '#e0601a';
      ctx.fillRect(Math.round(cx + dir * (2 + i) * life * 3), Math.round(foot - 2 - 16 * life * (1 - life)), 1, 1);
    }
  }

  // A cooled channel's crust, painted once (4 Dec 2026: black glass, was dull grey-brown plates). Ves's wind
  // flash-cools the slag to obsidian: big glossy shards, each tilted its own way so it catches the red light
  // differently, a hard white glint on the high corner, the melt's red mirrored along the edge that meets open
  // slag, and black cracks between. `glow` holds just the cracks lit (while it sets and while it sputters);
  // `shine` holds the glossy pixels, which a slow band of light sweeps across (drawn in the room's draw).
  crustArt(ch) {
    if (ch.art) return ch.art;
    const xs = ch.tiles.map(([x]) => x);
    const ys = ch.tiles.map(([, y]) => y);
    const x0 = Math.min(...xs);
    const y0 = Math.min(...ys);
    const w = (Math.max(...xs) - x0 + 1) * T;
    const h = (Math.max(...ys) - y0 + 1) * T;
    const make = () => Object.assign(document.createElement('canvas'), { width: w, height: h });
    const base = make();
    const glow = make();
    const shine = make();
    const sweep = make();
    const b = base.getContext('2d');
    const g = glow.getContext('2d');
    const sh = shine.getContext('2d');
    const mine = new Set(ch.tiles.map(([x, y]) => key(x, y)));
    // Black glass, dark to light: the body, its facets turned from the light, and turned toward it.
    const GLASS = ['#060509', '#0c0a12', '#15111e', '#1f1a2c', '#2c2540', '#3d3456'];
    const S = 12;
    for (const [tx, ty] of ch.tiles) {
      const edge = (dx, dy) => {
        if (mine.has(key(tx + dx, ty + dy))) return null;
        return this.room.tileAt(tx + dx, ty + dy) === '~' ? 'slag' : 'bank';
      };
      const sides = { l: edge(-1, 0), r: edge(1, 0), t: edge(0, -1), b: edge(0, 1) };
      for (let py = 0; py < T; py++) for (let px = 0; px < T; px++) {
        const wx = tx * T + px;
        const wy = ty * T + py;
        const lx = wx - x0 * T;
        const ly = wy - y0 * T;
        let gap = 99;
        let into = null;
        for (const [side, d, along] of [['l', px, wy], ['r', T - 1 - px, wy], ['t', py, wx], ['b', T - 1 - py, wx]]) {
          if (!sides[side]) continue;
          const wob = sides[side] === 'slag' ? 1.5 + 2.5 * hash(Math.floor(along / 3) * 7.3 + side.charCodeAt(0)) : 0.5 + hash(along * 1.7 + side.charCodeAt(0));
          if (d - wob < gap) { gap = d - wob; into = sides[side]; }
        }
        if (gap < 0) continue;
        if (gap < 1 && into === 'slag') {
          // The melt right against the glass, bright.
          b.fillStyle = hash(wx * 3.1 + wy * 5.7) > 0.5 ? '#ff7a18' : '#e0601a';
          b.fillRect(lx, ly, 1, 1);
          continue;
        }
        // The shards (Voronoi), each with its own tilt.
        const u = wx / S;
        const v = wy / S;
        let f1 = 9;
        let f2 = 9;
        let id = 0;
        let cu1 = 0;
        let cv1 = 0;
        let pu1 = 0;
        let pv1 = 0;
        for (let bj = -1; bj <= 1; bj++) for (let bi = -1; bi <= 1; bi++) {
          const cu = Math.floor(u) + bi;
          const cv = Math.floor(v) + bj;
          const pu = cu + 0.15 + 0.7 * hash(cu * 31.1 + cv * 7.7);
          const pv = cv + 0.15 + 0.7 * hash(cu * 3.3 + cv * 19.9);
          const dd = Math.hypot(u - pu, v - pv);
          if (dd < f1) { f2 = f1; f1 = dd; id = hash(cu * 5.1 + cv * 13.7); cu1 = cu; cv1 = cv; pu1 = pu; pv1 = pv; } else if (dd < f2) f2 = dd;
        }
        const seam = (f2 - f1) * S;
        const grain = hash(wx * 12.9 + wy * 78.2);
        // A crack: black, with the melt showing through when it glows.
        if (seam < 1) {
          b.fillStyle = '#040306';
          b.fillRect(lx, ly, 1, 1);
          g.fillStyle = grain > 0.55 ? '#ff7a18' : '#c2300c';
          g.fillRect(lx, ly, 1, 1);
          continue;
        }
        // Each shard is a flat face of glass: one tone for the whole face (how it's tilted to the light), a smooth
        // ramp across it, a bright glossy band just under its upper edge, and some faces holding the slag's red.
        const ang = id * Math.PI * 2;
        const across = (u - pu1) * Math.cos(ang) + (v - pv1) * Math.sin(ang);
        const tilt = hash(cu1 * 2.7 + cv1 * 9.1);
        let lv = 1 + tilt * 2.2 + across * 1.4;
        // The lower-right lip of each shard falls away into shadow; the upper-left lip catches the light.
        const upper = (u - pu1) + (v - pv1) < 0;
        if (seam < 2.2) lv += upper ? 2.4 : -1.2;
        lv = Math.max(0, Math.min(GLASS.length - 1, Math.round(lv)));
        let col = GLASS[lv];
        const red = hash(cu1 * 11.3 + cv1 * 1.9);
        // The melt mirrored: faces near open slag, and one face in four anywhere, hold a dark red, brighter at their lower edge.
        if ((into === 'slag' && gap < 5) || red < 0.25) {
          const low = !upper && seam < 3;
          col = low ? '#8a2614' : lv >= 3 ? '#4a1612' : '#2a0c0c';
        }
        b.fillStyle = col;
        b.fillRect(lx, ly, 1, 1);
        // The glossy band on the light side of the face, and its white-hot edge.
        if (upper && seam >= 1 && seam < 2.2 && tilt > 0.35) {
          b.fillStyle = tilt > 0.7 ? '#e8e0f6' : '#6e6488';
          b.fillRect(lx, ly, 1, 1);
          sh.fillStyle = '#ffffff';
          sh.fillRect(lx, ly, 1, 1);
        } else if (lv >= 3) {
          sh.fillStyle = '#b8acd8';
          sh.fillRect(lx, ly, 1, 1);
        }
      }
    }
    ch.art = { base, glow, shine, sweep, x: x0, y: y0, w, h };
    return ch.art;
  }

  // The light running over the glass (4 Dec 2026): a soft diagonal band through `shine`, now and then.
  drawGlassShine(ctx, art, ax, ay, t, seed) {
    const period = 3.2;
    const k = ((t + seed * 1.7) % period) / period;
    const span = art.w + art.h;
    const at = -12 + k * (span + 24);
    const s = art.sweep.getContext('2d');
    s.globalCompositeOperation = 'source-over';
    s.clearRect(0, 0, art.w, art.h);
    s.drawImage(art.shine, 0, 0);
    s.globalCompositeOperation = 'destination-in';
    const grad = s.createLinearGradient(at - 8, 0, at + 8, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.5, 'rgba(255,255,255,1)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    s.save();
    // Lean the band: x + y along the diagonal.
    s.setTransform(1, 0, 1, 1, 0, 0);
    s.fillStyle = grad;
    s.fillRect(-art.h - 20, 0, span + 40, art.h);
    s.restore();
    s.globalCompositeOperation = 'source-over';
    ctx.save();
    ctx.globalAlpha = 0.8;
    ctx.drawImage(art.sweep, ax, ay);
    ctx.restore();
  }

  // A raft of cooled crust: a lumpy dark slab (never a box), lit along its top, cracked, a ring of bright
  // slag where it pushes through the melt. It warms red, then orange, the longer someone stands on it. (3 Dec 2026)
  drawFloe(ctx, x, y, w, h, heat, soft, seed) {
    x = Math.round(x);
    y = Math.round(y);
    const pw = w * T;
    const ph = h * T;
    if (x < -pw - 2 || y < -ph - 2 || x > W + 2 || y > H + 2) return;
    const hot = Math.min(1, heat);
    const lerp = (a, b, k) => Math.round(a + (b - a) * k);
    const tint = (c, k) => `rgb(${lerp(c[0], 150, k)}, ${lerp(c[1], 58, k)}, ${lerp(c[2], 24, k)})`;
    const warm = soft ? 0.85 : hot * 0.7;
    // Each edge's ragged inset: rounded corners plus chunky notches that stay put for this floe.
    const inset = (row, side) => {
      const fromEnd = Math.min(row, ph - 1 - row);
      const corner = fromEnd < 4 ? [4, 2, 1, 1][fromEnd] : 0;
      return corner + Math.floor(hash(seed * 31 + side * 977 + Math.floor(row / 3)) * 3);
    };
    // The bright ring in the slag around it.
    ctx.fillStyle = soft ? 'rgba(255, 190, 90, 0.9)' : 'rgba(255, 150, 50, 0.75)';
    for (let row = -1; row <= ph; row++) {
      const rr = Math.max(0, Math.min(ph - 1, row));
      const L = inset(rr, 0) - 1;
      const R = inset(rr, 1) - 1;
      ctx.fillRect(x + L, y + row, pw - L - R, 1);
    }
    // The slab, row by row: a lit top edge, the body, a shaded underside sitting low in the melt.
    for (let row = 0; row < ph; row++) {
      const L = inset(row, 0);
      const R = inset(row, 1);
      const c = row < 2 ? [92, 80, 72] : row < 4 ? [70, 60, 54] : row > ph - 3 ? [26, 20, 18] : row > ph - 5 ? [40, 32, 28] : [54, 46, 42];
      ctx.fillStyle = tint(c, warm);
      ctx.fillRect(x + L, y + row, pw - L - R, 1);
      // Shaded right side, lit left.
      ctx.fillStyle = tint([34, 28, 25], warm);
      ctx.fillRect(x + pw - R - 1, y + row, 1, 1);
      if (row > 1 && row < ph - 3) {
        ctx.fillStyle = tint([80, 70, 64], warm);
        ctx.fillRect(x + L, y + row, 1, 1);
      }
    }
    // Rougher patches and pocks on top.
    for (let i = 0; i < w * h * 2 + 2; i++) {
      const px = x + 4 + Math.floor(hash(seed + i * 5) * (pw - 10));
      const py = y + 4 + Math.floor(hash(seed * 3 + i * 7) * (ph - 10));
      const big = hash(seed + i * 11) > 0.5;
      ctx.fillStyle = tint(big ? [64, 55, 50] : [36, 30, 27], warm);
      ctx.fillRect(px, py, big ? 4 : 2, big ? 2 : 1);
    }
    // Two jagged cracks, dark when cool, glowing as it heats.
    ctx.fillStyle = hot > 0.35 || soft ? `rgba(255, ${soft ? 170 : 130}, 50, ${0.35 + 0.65 * Math.max(hot, soft ? 1 : 0)})` : '#201816';
    let cy = y + Math.floor(ph * (0.45 + 0.2 * hash(seed * 7)));
    for (let cx = x + 4; cx < x + pw - 4; cx++) {
      if (hash(seed + cx * 13) > 0.7) cy += hash(seed + cx * 17) > 0.5 ? 1 : -1;
      ctx.fillRect(cx, cy, 1, 1);
    }
    let kx = x + Math.floor(pw * (0.3 + 0.35 * hash(seed * 5)));
    for (let ky = y + 4; ky < cy; ky++) {
      if (hash(seed + ky * 19) > 0.65) kx += hash(seed + ky * 23) > 0.5 ? 1 : -1;
      ctx.fillRect(kx, ky, 1, 1);
    }
  }

  drawScale(ctx, x, y, w, h) {
    x = Math.round(x);
    y = Math.round(y);
    const pw = w * T;
    const ph = h * T;
    if (x < -pw || y < -ph || x > W || y > H) return;
    // A rounded black plate, the ridge down the middle catching a cold sheen, the edge curled up like a boat.
    for (let row = 0; row < ph; row++) {
      const k = Math.abs(row - ph / 2) / (ph / 2);
      const inset = Math.round(k * k * 10);
      ctx.fillStyle = row < 2 ? '#504a5e' : row > ph - 3 ? '#0e0c10' : '#201d27';
      ctx.fillRect(x + inset, y + row, pw - inset * 2, 1);
    }
    ctx.fillStyle = '#3a3544';
    ctx.fillRect(x + 6, y + Math.floor(ph / 2) - 1, pw - 12, 2);
    ctx.fillStyle = '#245a58';
    ctx.fillRect(x + 10, y + Math.floor(ph / 2) - 2, pw - 22, 1);
    ctx.fillStyle = '#504a5e';
    for (let i = 0; i < 4; i++) ctx.fillRect(x + 8 + i * Math.floor((pw - 16) / 4), y + 4, 4, 1);
    // Its cracks (3 Dec 2026), glowing with the slag coming through them; and it flashes just after a knock.
    const r = this.ride;
    for (let c = 0; c < (r?.cracks ?? 0); c++) {
      let cx = x + 12 + c * 12;
      ctx.fillStyle = '#ffa040';
      for (let row = 3; row < ph - 3; row++) {
        if (hash(c * 17 + row) > 0.6) cx += hash(c * 5 + row) > 0.5 ? 1 : -1;
        ctx.fillRect(cx, y + row, 1, 1);
      }
    }
    if (r && this.time < r.safeUntil && r.going > 0 && Math.floor(this.time * 12) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 220, 160, 0.35)';
      ctx.fillRect(x + 4, y + 2, pw - 8, ph - 4);
    }
  }

  drawGlow(ctx) {
    const cam = this.scene.camera;
    const t = this.time;
    // Drips: a curtain of glowing slag falling from the lip above, or a dull lip held by Ves's gust.
    // (3 Dec 2026) One pour per column of a drip's tiles (not a box per tile): a few thin strands of slag, bright
    // bands sliding down them, a steady glow, a splash at the foot. No random flicker.
    for (const d of this.drips.values()) {
      const state = this.dripState(d);
      const cols = new Map();
      for (const pr of d.props) {
        if (pr.hidden) continue;
        const c = cols.get(pr.x) ?? { x: pr.x, top: pr.y, bottom: pr.y };
        c.top = Math.min(c.top, pr.y);
        c.bottom = Math.max(c.bottom, pr.y);
        cols.set(pr.x, c);
      }
      for (const c of cols.values()) this.drawPour(ctx, c, state, d, cam, t);
    }
    // The ride's clinker: a shadow on the run growing, the lump dropping out of the sky into it.
    const r = this.ride;
    if (r?.going > 0) {
      for (const rock of r.rocks) {
        const x = rock.pt[0] * T + T / 2 - cam.x;
        const y = rock.pt[1] * T + T / 2 - cam.y;
        if (rock.cleared) {
          if (rock.gustAt != null && t - rock.gustAt < 0.7) {
            const k = (t - rock.gustAt) / 0.7;
            ctx.fillStyle = '#3e342f';
            ctx.fillRect(Math.round(x + k * 40), Math.round(y - 30 - k * 20), 6, 5);
          }
          continue;
        }
        if (rock.falling <= 0 || rock.landed) continue;
        const k = rock.falling;
        ctx.fillStyle = `rgba(10, 6, 4, ${0.2 + 0.4 * k})`;
        ctx.fillRect(Math.round(x - 3 - 5 * k), Math.round(y - 1), Math.round(6 + 10 * k), 3);
        ctx.fillStyle = '#3e342f';
        const fy = y - 60 * (1 - k);
        ctx.fillRect(Math.round(x - 4), Math.round(fy - 6), 8, 6);
        ctx.fillStyle = '#e0601a';
        ctx.fillRect(Math.round(x - 2), Math.round(fy - 4), 2, 1);
        // A "!" over it, so you know to call the gust (and only while Ves has her breath back to give one).
        if (k > 0.15 && this.time >= r.gustReady) {
          ctx.fillStyle = '#fff0c0';
          ctx.fillRect(Math.round(x), Math.round(fy - 14), 2, 5);
          ctx.fillRect(Math.round(x), Math.round(fy - 8), 2, 1);
          // And a little Z beside it: press it and Ves gusts the lump away.
          if (Math.floor(t * 4) % 2 === 0) {
            const zx = Math.round(x) + 5;
            const zy = Math.round(fy - 14);
            ctx.fillRect(zx, zy, 4, 1);
            ctx.fillRect(zx + 2, zy + 1, 1, 1);
            ctx.fillRect(zx + 1, zy + 2, 1, 1);
            ctx.fillRect(zx, zy + 3, 1, 1);
            ctx.fillRect(zx, zy + 4, 4, 1);
          }
        }
      }
    }
    for (const p of this.puffs) {
      const a = 1 - p.t / p.life;
      ctx.fillStyle = p.spark ? (a > 0.5 ? '#ffd070' : '#e0601a') : `rgba(120, 112, 104, ${0.55 * a})`;
      const s = p.spark ? 1 : 2 + Math.round(p.t * 3);
      ctx.fillRect(Math.round(p.x - cam.x), Math.round(p.y - cam.y), s, s);
    }
    // On the scale: what's left of it over your head, three plates, one going dark at each crack (3 Dec 2026).
    if (r?.going > 0 && r.aboard) {
      const pl = this.scene.player;
      const x = Math.round(pl.x - cam.x);
      const y = Math.round(pl.y - cam.y) - 36;
      for (let i = 0; i < RIDE_CRACKS; i++) {
        const whole = i < RIDE_CRACKS - r.cracks;
        ctx.fillStyle = 'rgba(14, 12, 16, 0.8)';
        ctx.fillRect(x - 9 + i * 6, y, 5, 4);
        ctx.fillStyle = whole ? '#504a5e' : '#5a1a0a';
        ctx.fillRect(x - 8 + i * 6, y + 1, 3, 2);
        if (whole) { ctx.fillStyle = '#245a58'; ctx.fillRect(x - 8 + i * 6, y + 1, 3, 1); }
      }
    }
    // The floe under you heating: three coals over your head, as on hot ground.
    const p = this.scene.player;
    const [tx, ty] = tileOf(p);
    const f = this.floeUnder(tx, ty);
    if (f && f.heat > 0.05) {
      const x = Math.round(p.x - cam.x);
      const y = Math.round(p.y - cam.y) - 34;
      for (let i = 0; i < 3; i++) {
        const lit = f.heat > i / 3;
        ctx.fillStyle = 'rgba(20, 16, 14, 0.7)';
        ctx.fillRect(x - 5 + i * 4, y, 3, 3);
        ctx.fillStyle = lit ? (f.heat > 0.66 ? '#fff0a0' : '#ffa040') : '#4a4440';
        ctx.fillRect(x - 4 + i * 4, y + 1, 1, 1);
      }
    }
    if (this.flash > 0.02) {
      const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.85);
      g.addColorStop(0, 'rgba(255, 80, 20, 0)');
      g.addColorStop(1, `rgba(255, 70, 20, ${0.45 * this.flash})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  }
}

// A room in the slag rivers gets this (anywhere else, nothing).
export function makeSlagRivers(scene) {
  const data = scene.roomData;
  if (isSlagRoom(scene.room) || data.floes || data.ride?.path || data.spills || (data.props ?? []).some((p) => p.cool || p.drip)) return new SlagRivers(scene);
  return null;
}
