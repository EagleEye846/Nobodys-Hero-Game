import { TILE_SIZE as T } from '../config.js';
import { makeSprite, flipHorizontal } from '../engine/sprite.js';
import { PLAYER_PALETTE, PLAYER_HANG_SPRITES } from '../data/art/player.js';
import { VES_PALETTE } from '../data/art/vesper.js';
import { memberFrames } from '../characters/party.js';
import { sfx } from '../audio/music.js';
import { canRide, VES } from './windGeyser.js';
import { brambleHere, drawDangle, BRAMBLE_DROP } from './trioFloat.js';
import { petalWindOf, gustAt, tellFor } from './petalWeather.js';
import { skillBonus } from '../characters/progress.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { glideWay } from './templeWoods.js';
import { drawKeyBadge } from '../ui/keyBadge.js';

// (7 Dec 2026, Patrick: the white glow clashed with the built bridge.) A glide can name the scene that
// bridges its gap (`bridged: '<scene id>'`). Once that's played the edge stops glowing, and a glide with
// nowhere else to go (no `far` ledge) stops launching: you just walk over.
const isBridged = (g) => Boolean(g.bridged && (WORLD_STATE.seenScenes ?? []).includes(g.bridged));

// THE GLIDE (Chapter 7, draft 5 December 2026): Ves's move for the blossom valley. Stand at the
// edge of a gap and press Q: Ves steps up beside you and opens her umbrella, tipped into the wind,
// and the hero takes hold of its shaft (a climber's grip on the shaft, never her hand). Keep
// holding, and when a petal gust blows the way the gap goes, it lifts the pair of you off the
// edge and carries you across. Press Q again before then and she folds it away again.
//
// The gusts come on the room's rhythm (`petalWind`, petalWeather.js) and the petals show it: a
// second before each gust they lift in at the upwind edge, the swirl of petals at the edge you
// launch from stirs, and while a gust blows, a stream of petals runs from the edge across the
// gap to where it will set you down. A BIG gust (a 2 in the pattern) carries further: a glide
// with a `far` landing sets you there on a big gust and on the ordinary landing otherwise.
//
// A room lists its glides in `glides`:
//
//   glides: [
//     { id: 'ravine', from: { x: 30, y: 12, h: 3 }, to: { x: 21, y: 13 }, far: { x: 24, y: 7 } },
//   ],
//
//   id     a name for it (for the route proof's messages)
//   from   the edge tiles you launch from: a tile, or a box ({ x, y, w, h })
//   to     the tile an ordinary gust sets you down on
//   far    (optional) the tile a big gust sets you down on instead
//   needs  2: only a big gust is strong enough to lift you here at all
//   reach  (draft, 7 Dec 2026) how far this one glide carries, in tiles, instead of the usual 8 / 12: the Paddy
//          Steps' long glide down the hillside (ps_12), the one ride of its kind
//   when   (draft, 7 Dec 2026) a lever: the glide's only there while it's on (the Paddy Steps: a shelf that's under
//          the water till its paddy's drained). Its edge doesn't stir and Ves won't go till then. Its landing is
//          checked with the water drained, by the Paddy Steps' route proof (paddySteps.js), not here.
//   side   (optional, draft 6 Dec 2026) ledges one tile off the landing line, for GLIDE STEER (Ves's field move,
//          `glideSteer`): hold Up or Down while you're carried and you come down on the side ledge that way
//          instead (one within a tile of where you'd land). A list of tiles. Secrets only: the route proof never
//          counts them, so nothing on the way can need one.
//   farAny (optional, draft 6 Dec 2026) true: with FAR GLIDE (Ves's, `farGlide`), holding the way the wind blows
//          as you're lifted reaches the `far` ledge on any gust, not only a big one. Secrets only, as `side`.
//
// Ves's other glide moves need nothing in the room: WIND READER (`gustWarning`, petalWeather.js) shows the tell
// sooner; NO NEED TO FOLD (`glideChain`) lets you land on another glide's edge and go straight on with Q; FEATHER
// LANDING (`glideSoft`) sets you down on crumbling snow as softly as a step (crumble.js, `snow` rooms).
//
// The glide always goes the way the room's wind blows (a glide against the wind is a mistake the
// route proof reports). With Bramble along he hangs off Ves's boot, as on the wind geysers.
//
// glideProblems(data, room) is the ROUTE PROOF: it checks every glide (edges and landings on
// ground you can stand on, within reach of the gust that carries you, nothing tall in the way,
// going with the wind), then walks the room from where you start, on foot (jumping up blocks)
// and by every glide it reaches, and reports any glide edge, landing or door it never reaches.
// tools/preview.html's room check and tools/blossomValley.html run it; the scene throws on the
// glides' own mistakes (not on an unreached door).

// How far a gust can carry you, in tiles, straight-line from the edge to the landing.
export const GLIDE_REACH = { 1: 8, 2: 12 };
const SPEED = 130;        // pixels a second across the gap (7 Dec: was 92, too slow)
const LIFT = 26;          // how high you rise off the edge before you're carried
const READY_STEP = 0.28;  // seconds for Ves to step up and open it
const LIFT_SECONDS = 0.45;
const LAND_SECONDS = 0.4;
const FOLD_SECONDS = 0.22;
// (7 Dec 2026, Patrick: "after pressing q it takes 10 years to move across".) Ves doesn't wait for the room's next
// big gust any more: after this long with the umbrella up, any breath of wind will do (an ordinary glide). A gust
// that's already blowing still carries you as before, so pressing Q during a BIG one still reaches the far ledge.
const MAX_WAIT = 0.6;
// (draft, 6 Dec 2026) No Need to Fold: how long after landing on another glide's edge Q still goes straight on.
const CHAIN_SECONDS = 1.2;
// Letters that stand tall: a glide can't pass through them.
const TALL = new Set(['#', 'W', 'V', 'H', 'M', 'm', 'T', 'I', 'J', 'Z', 'K', 'k', '5', '6', '7', '8']);

const PETAL = ['#ffc6da', '#f9a9c6', '#ffe2ec', '#ee8db2'];
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k));
const feet = (tile) => ({ x: (tile.x + 0.5) * T, y: (tile.y + 1) * T - 2 });
const boxTiles = (b) => {
  const out = [];
  for (let y = b.y; y < b.y + (b.h ?? 1); y++) for (let x = b.x; x < b.x + (b.w ?? 1); x++) out.push({ x, y });
  return out;
};
const covers = (b, tx, ty) => tx >= b.x && tx < b.x + (b.w ?? 1) && ty >= b.y && ty < b.y + (b.h ?? 1);

// --- The route proof ---

// Can someone stand on this tile (no solid tile, no prop in the way)? And how high is its floor?
function standable(room, tx, ty) {
  if (tx < 0 || ty < 0 || tx >= room.width || ty >= room.height) return false;
  if (room.isSolidTile(tx, ty)) return false;
  return !room.collides(tx * T + 4, ty * T + 9, tx * T + 12, ty * T + 15, true);
}

export function glideProblems(data, room) {
  const problems = [];
  const glides = data.glides ?? [];
  if (!glides.length) return problems;
  const wind = petalWindOf(data);
  if (!['left', 'right'].includes(wind.dir)) problems.push(`petalWind: dir must be 'left' or 'right', not '${wind.dir}'`);
  if (wind.pattern.some((s) => s !== 1 && s !== 2)) problems.push('petalWind: the pattern takes only 1 (a gust) and 2 (a big gust)');
  if (!(wind.blow > 0) || !(wind.every > wind.blow * (4 / 3) + 1)) problems.push('petalWind: every must leave a lull after even a big gust (every > blow x 4/3 + 1)');
  const hasBig = wind.pattern.includes(2);
  const ids = new Set();
  for (const g of glides) {
    const id = g.id ?? '(no id)';
    if (!g.id) problems.push('a glide has no id');
    if (ids.has(g.id)) problems.push(`two glides are called '${id}'`);
    ids.add(g.id);
    if (!g.from || !g.to) { problems.push(`glide '${id}' needs a from and a to`); continue; }
    // (A `when` glide's edge can be under the water too, till its paddy's drained: ps_9's shelf. paddySteps.js checks it.)
    for (const t of boxTiles(g.from)) if (!g.when && !standable(room, t.x, t.y)) problems.push(`glide '${id}': its edge tile ${t.x},${t.y} isn't ground you can stand on`);
    const landings = [['landing', g.to, g.needs === 2 ? 2 : 1], ...(g.far ? [['far landing', g.far, 2]] : [])];
    if ((g.far || g.needs === 2) && !hasBig) problems.push(`glide '${id}' needs a big gust, but the room's pattern has no 2 in it`);
    for (const [what, tile, strength] of landings) {
      if (!g.when && !standable(room, tile.x, tile.y)) problems.push(`glide '${id}': its ${what} ${tile.x},${tile.y} isn't ground you can stand on`);
      for (const t of boxTiles(g.from)) {
        const dx = tile.x - t.x;
        const dist = Math.hypot(dx, tile.y - t.y);
        const reach = g.reach ?? GLIDE_REACH[strength];
        if (dist > reach) problems.push(`glide '${id}': its ${what} is ${dist.toFixed(1)} tiles from the edge at ${t.x},${t.y}; a ${strength === 2 ? 'big ' : ''}gust reaches ${reach}`);
        // (draft, 8 Dec 2026) In a room with shutters (templeWoods.js) the wind is whichever way the open shutters
        // send it, and a glide may go any of four ways: its wind is the shutters' route proof's business.
        if (!data.shutters?.length && (dx === 0 || Math.sign(dx) !== wind.sign)) problems.push(`glide '${id}': its ${what} isn't downwind of the edge at ${t.x},${t.y} (the wind blows ${wind.dir})`);
        // Nothing tall in the way: sample the line across.
        const steps = Math.ceil(dist * 3);
        for (let s = 1; s < steps; s++) {
          const x = Math.floor(t.x + 0.5 + (dx * s) / steps);
          const y = Math.floor(t.y + 0.5 + ((tile.y - t.y) * s) / steps);
          const c = room.tileAt(x, y);
          if (c && TALL.has(c)) { problems.push(`glide '${id}': the way from ${t.x},${t.y} to its ${what} runs into '${c}' at ${x},${y}`); break; }
        }
      }
    }
  }
  // The field moves' opt-in ledges (draft, 6 Dec 2026): real ground, and only a tile off the line.
  for (const g of glides) {
    for (const t of g.side ?? []) {
      if (!standable(room, t.x, t.y)) problems.push(`glide '${g.id}': its side ledge ${t.x},${t.y} isn't ground you can stand on`);
      const near = [g.to, g.far].filter(Boolean).some((l) => Math.abs(l.y - t.y) === 1 && Math.abs(l.x - t.x) <= 1);
      if (!near) problems.push(`glide '${g.id}': its side ledge ${t.x},${t.y} should be one tile above or below its landing (or far landing)`);
    }
    if (g.farAny && !g.far) problems.push(`glide '${g.id}' has farAny but no far ledge`);
  }
  if (problems.length) return problems;
  // (draft, 8 Dec 2026) A shutter room's walk depends on the shutters: templeWoods.js shutterProblems does it.
  if (data.shutters?.length) return problems;
  // Walk the room: on foot from the start (up a block only from one at most 12 lower), and by glide.
  const { reached } = glideRoute(data, room);
  for (const g of glides) {
    if (!boxTiles(g.from).some((t) => reached.has(`${t.x},${t.y}`))) problems.push(`glide '${g.id}': you can never get to its edge from where you start`);
  }
  for (const door of data.doors ?? []) {
    if (!boxTiles(door).some((t) => reached.has(`${t.x},${t.y}`))) problems.push(`the door to '${door.to}' at ${door.x},${door.y} can't be reached from the start, on foot or by gliding`);
  }
  return problems;
}

// Every tile you can get to from the room's start, on foot and by glide (a Set of 'x,y'), and the
// glides used on the way.
export function glideRoute(data, room) {
  const start = data.playerStart;
  const reached = new Set();
  const used = [];
  const queue = [];
  const add = (x, y) => {
    const k = `${x},${y}`;
    if (reached.has(k) || !standable(room, x, y)) return;
    reached.add(k);
    queue.push([x, y]);
  };
  add(start.x, start.y);
  const glides = data.glides ?? [];
  const wind = petalWindOf(data);
  const fired = new Set();
  while (queue.length) {
    const [x, y] = queue.shift();
    const h = room.raiseAt(x, y);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (!standable(room, nx, ny)) continue;
      if (room.raiseAt(nx, ny) - h > 12) continue;
      add(nx, ny);
    }
    for (const g of glides) {
      if (g.when || !covers(g.from, x, y)) continue;
      const lands = [];
      if (g.needs !== 2) lands.push(['to', g.to]);
      if (wind.pattern.includes(2)) lands.push([g.far ? 'far' : 'to', g.far ?? g.to]);
      for (const [which, tile] of lands) {
        const key = `${g.id}:${which}`;
        if (!fired.has(key)) { fired.add(key); used.push(key); }
        add(tile.x, tile.y);
      }
    }
  }
  return { reached, used };
}

// --- In the room ---

export function makeGlides(scene) {
  const data = scene.roomData;
  if (!data.glides?.length) return null;
  return new Glides(scene, data);
}

export class Glides {
  constructor(scene, data) {
    this.scene = scene;
    this.specs = data.glides;
    this.wind = petalWindOf(data);
    // The glides' own mistakes stop the room (an unreached door is the route proof's business).
    const problems = glideProblems({ ...data, doors: [] }, scene.room).filter((p) => !p.includes("can't be reached") && !p.includes('never get to'));
    if (problems.length) throw new Error(`Glides in ${data.id}: ${problems.join('; ')}`);
  }

  gust() {
    return this.scene.petalWeather?.gustAt() ?? gustAt(this.wind, this.scene.time, tellFor());
  }

  // (draft, 8 Dec 2026) The way a glide goes: the room's wind, or in a shutter room (templeWoods.js) its own way
  // (left, right, up or down), which the shutters' draught has to be blowing.
  wayOf(spec) {
    return this.scene.roomData.shutters?.length ? glideWay(spec) : this.wind.dir;
  }

  launchAt(tx, ty) {
    return this.specs.find((g) => this.active(g) && covers(g.from, tx, ty) && !(isBridged(g) && !g.far)) ?? null;
  }

  // (draft, 7 Dec 2026) A glide with `when` is only there while its lever's on.
  active(g) {
    return !g.when || this.scene.room.isLeverOn(g.when);
  }

  // Q at a glide's edge: Ves opens her umbrella. True if it did (so Q doesn't also swap who you steer).
  tryStart(input) {
    const scene = this.scene;
    if (!input.wasPressed('swap')) return false;
    const p = scene.player;
    if (p !== scene.heroBody || p.isAirborne || p.carrying || scene.others?.length || scene.cutscene || scene.ride || scene.hop || scene.climb) return false;
    if (!canRide()) return false;
    const [tx, ty] = p.tilePosition();
    const spec = this.launchAt(tx, ty);
    if (!spec) return false;
    // (draft, 8 Dec 2026) Shutters: no draught blowing this glide's way here, and Ves won't go (she says why once).
    if (scene.temple && !scene.temple.windFor(spec, tx, ty)) { scene.temple.refuse(spec, tx, ty); return true; }
    const ves = scene.followers.find((f) => f.id === VES && !f.hidden);
    // No Need to Fold: just landed on this edge from another glide, and she never folded it.
    const chain = this.chainAt && scene.time - this.chainAt.time < CHAIN_SECONDS && this.chainAt.x === tx && this.chainAt.y === ty;
    this.chainAt = null;
    scene.ride = new GlideRide(this, spec, { x: p.x, y: p.y }, ves ? { x: ves.x, y: ves.y } : null, chain);
    sfx('umbrella');
    return true;
  }

  // The swirl of petals at every launch edge: a slow stir always (so you can find them), lifting
  // in the tell before a gust and streaming off the edge while it blows.
  // (7 Dec 2026, Patrick: "a bit hard to notice" on petal-strewn grass.) Now a soft white glow on the
  // ground that breathes, and a taller whirl of white and pink petals climbing off it, so the edge
  // reads at a glance from across the room.
  drawFloor(ctx) {
    const cam = this.scene.camera;
    const t = this.scene.time;
    const g = this.gust();
    const stir = 0.35 + g.tell * 0.65 + g.k;
    for (const spec of this.specs) {
      if (!this.active(spec)) continue;
      const bridged = isBridged(spec);
      // Bridged with nowhere else to glide to: no glow, no whirl.
      if (bridged && !spec.far) continue;
      for (const tile of boxTiles(spec.from)) {
        const cx = (tile.x + 0.5) * T - cam.x;
        const cy = (tile.y + 1) * T - 4 - cam.y;
        // (draft, 9 Dec 2026) In a shutter room (templeWoods.js) an edge with no draught carrying it is only a faint,
        // still glow; the moment a draught blows its way over it, it lights up and whirls.
        const dead = this.scene.temple && !this.scene.temple.windFor(spec, tile.x, tile.y);
        if (dead) {
          if (bridged) continue;
          ctx.save();
          ctx.globalAlpha = 0.16 + 0.06 * Math.sin(t * 1.4 + tile.y);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(Math.round(cx), Math.round(cy), 10, 4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          // A couple of petals lying still on the edge.
          ctx.fillStyle = PETAL[tile.y % 4];
          ctx.fillRect(Math.round(cx - 4), Math.round(cy), 2, 1);
          ctx.fillStyle = PETAL[(tile.y + 2) % 4];
          ctx.fillRect(Math.round(cx + 3), Math.round(cy - 1), 2, 1);
          continue;
        }
        // The glow underneath (not once a bridge lands here: it clashed with the boards).
        const breathe = 0.5 + 0.5 * Math.sin(t * 2.2 + tile.y * 0.7);
        if (!bridged) {
          ctx.save();
          ctx.globalAlpha = Math.min(0.85, 0.4 + breathe * 0.25 + g.tell * 0.2);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(Math.round(cx), Math.round(cy), 11, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 0.6 + breathe * 0.3;
          ctx.fillStyle = '#ffe2ec';
          ctx.beginPath();
          ctx.ellipse(Math.round(cx), Math.round(cy), 5, 2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        // The whirl: petals climbing in a spiral, white ones among the pink so they stand out from the grass.
        for (let i = 0; i < 10; i++) {
          const a = t * (1.6 + stir * 3) + i * 0.63 + tile.y;
          const climb = ((t * (0.5 + stir * 0.6) + i / 10) % 1);
          const r = (4 + climb * 4) * (0.8 + stir * 0.4);
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r * 0.4 - climb * (12 + stir * 8);
          ctx.globalAlpha = 1 - climb * 0.7;
          ctx.fillStyle = i % 3 === 0 ? '#ffffff' : PETAL[i % 4];
          ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
        }
        ctx.globalAlpha = 1;
      }
    }
  }

  // Standing on an edge with Ves: a little "Q" over the hero's head, so you know you can go.
  drawPrompt(ctx) {
    const scene = this.scene;
    const p = scene.player;
    if (!p || p !== scene.heroBody || scene.ride || scene.cutscene || scene.others?.length || !canRide()) return;
    const [tx, ty] = p.tilePosition();
    if (!this.launchAt(tx, ty)) return;
    const cam = scene.camera;
    const bob = Math.round(Math.sin(scene.time * 4) * 1.5);
    drawKeyBadge(ctx, Math.round(p.x - cam.x), Math.round(p.y - cam.y) - 40 + bob);
  }

  // While a gust blows: the stream of petals from each edge across to where it would set you down
  // (on a big gust, to the far landing). The path the wind takes, drawn in the air.
  drawOver(ctx) {
    this.drawPrompt(ctx);
    const g = this.gust();
    if (g.k <= 0) return;
    const cam = this.scene.camera;
    const t = this.scene.time;
    for (const spec of this.specs) {
      if (!this.active(spec)) continue;
      if (spec.needs === 2 && g.strength < 2) continue;
      // (draft, 8 Dec 2026) In a shutter room, only where the draught's blowing its way.
      if (this.scene.temple && !boxTiles(spec.from).some((t) => this.scene.temple.windFor(spec, t.x, t.y))) continue;
      const land = g.strength >= 2 && spec.far ? spec.far : spec.to;
      const tiles = boxTiles(spec.from);
      const from = feet(tiles[Math.floor(tiles.length / 2)]);
      const to = feet(land);
      const path = arc(from, to);
      const n = g.strength >= 2 ? 34 : 22;
      for (let i = 0; i < n; i++) {
        const k = ((g.phase * 0.7 + i / n) % 1);
        const at = path(k);
        const wob = Math.sin(t * 5 + i * 2.1) * 3;
        const show = g.k * Math.sin(Math.PI * k) * 1.4;
        if ((i * 0.618) % 1 > show) continue;
        ctx.fillStyle = PETAL[i % 4];
        ctx.fillRect(Math.round(at.x - cam.x), Math.round(at.y - at.z - 8 + wob - cam.y), 2, 1);
        ctx.fillStyle = 'rgba(255, 240, 246, 0.5)';
        ctx.fillRect(Math.round(at.x - cam.x - Math.sign(to.x - from.x) * 3), Math.round(at.y - at.z - 8 + wob - cam.y), 2, 1);
      }
    }
  }
}

// The way across: along the ground from the edge to the landing, and up off it: lifted to LIFT,
// rising a little more in the middle of a long glide, down onto the landing at the end.
function arc(from, to) {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const hump = 6 + dist * 0.05;
  return (k) => ({
    x: from.x + (to.x - from.x) * k,
    y: from.y + (to.y - from.y) * k,
    z: LIFT + Math.sin(Math.PI * k) * hump,
  });
}

// --- The pair of them on the umbrella ---
// Drawn once per frame of hers and his: Ves at the back holding the crook of the handle, the
// umbrella tipped forward into the way you're going, its shaft slanting up from her hands to the
// canopy, and the hero in front hanging from the shaft by one hand. Made for gliding right and
// mirrored for left. Ves's own frames (floatA/floatB, the canopy and her below it) and the hero's
// hang frames, so they look exactly as they do on the wind geysers.
const CW = 40;
const CH = 34;
const VES_AT = { x: 4, y: 6 };   // where her frame sits
const CANOPY_SHIFT = { x: 9, y: -4 };
const GRIP = 0.5;                 // how far up the shaft from her hands the hero holds
const ANCHOR = { x: 20, y: 33 };  // the hero's feet: the point that's on the ground
let composites = null;
function composite(vesFrame, heroFrame, left) {
  composites ??= new Map();
  const key = `${vesFrame}|${heroFrame}|${left}`;
  if (composites.has(key)) return composites.get(key);
  const ves = memberFrames(VES)[vesFrame ? 'floatB' : 'floatA'];
  heroSprites ??= [makeSprite(PLAYER_HANG_SPRITES.hangA, PLAYER_PALETTE), makeSprite(PLAYER_HANG_SPRITES.hangB, PLAYER_PALETTE)].map(flipHorizontal);
  const c = Object.assign(document.createElement('canvas'), { width: CW, height: CH });
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  // Her, below the umbrella (from her hands down).
  g.drawImage(ves, 0, 8, ves.width, ves.height - 8, VES_AT.x, VES_AT.y + 8, ves.width, ves.height - 8);
  // The canopy, tipped forward.
  const cx = VES_AT.x + CANOPY_SHIFT.x;
  const cy = VES_AT.y + CANOPY_SHIFT.y;
  g.drawImage(ves, 0, 0, ves.width, 6, cx, cy, ves.width, 6);
  // The shaft, from her hands up to the middle of the canopy.
  const hand = { x: VES_AT.x + 7.5, y: VES_AT.y + 8 };
  const top = { x: cx + 8, y: cy + 6 };
  g.fillStyle = VES_PALETTE.d;
  const steps = Math.ceil(Math.hypot(top.x - hand.x, top.y - hand.y));
  for (let s = 0; s <= steps; s++) {
    const x = hand.x + ((top.x - hand.x) * s) / steps;
    const y = hand.y + ((top.y - hand.y) * s) / steps;
    g.fillRect(Math.round(x - 0.5), Math.round(y), 2, 1);
  }
  // The hero, hanging from the shaft by his raised hand (the hand is the 's' at the top of the frame).
  const hero = heroSprites[heroFrame];
  const grip = { x: hand.x + (top.x - hand.x) * GRIP, y: hand.y + (top.y - hand.y) * GRIP };
  g.drawImage(hero, Math.round(grip.x - 2.5), Math.round(grip.y));
  const out = left ? flipHorizontal(c) : c;
  composites.set(key, out);
  return out;
}
let heroSprites = null;

export class GlideRide {
  constructor(glides, spec, hero, ves, chain = false) {
    this.glides = glides;
    this.scene = glides.scene;
    this.spec = spec;
    this.state = 'ready';
    // (No Need to Fold: the umbrella's still open, so no stepping up and no waiting for a breath of wind.)
    this.chain = chain;
    this.t = chain ? MAX_WAIT : 0;
    this.age = 0;
    this.done = false;
    // (draft, 8 Dec 2026) Its way: left or right (the art faces it), or up or down in a shutter room (drawn facing
    // right, the hero facing the way you go when you land).
    this.way = glides.wayOf(spec);
    this.left = this.way === 'left';
    this.trio = brambleHere();
    this.start = { ...hero };
    this.vesFrom = ves;
    this.x = hero.x;
    this.y = hero.y;
    this.z = 0;
    this.base = this.scene.player.ground ?? 0;
  }

  get sortY() {
    return this.y + 1;
  }

  get blackout() {
    return 0;
  }

  get focus() {
    return { x: this.x, y: this.y - this.z - 12 };
  }

  enter(state) {
    this.state = state;
    this.t = 0;
  }

  update(dt, input) {
    this.t += dt;
    this.age += dt;
    // (6 Dec 2026, Patrick: press Q, don't hold it.) One press opens the umbrella and she waits for the gust;
    // pressing Q again before it comes folds it away.
    const cancel = Boolean(input?.wasPressed?.('swap'));
    if (this.state === 'ready') {
      if (cancel && this.t > 0.05) { sfx('umbrellaShut'); this.enter('fold'); return; }
      const g = this.glides.gust();
      const strong = this.spec.needs === 2 ? g.strength >= 2 : true;
      const gusting = g.blowing && g.k > 0.25 && strong;
      // (6 Dec 2026, Patrick: a glide "takes a while to start", poll: lift off at once.) A glide that needs a BIG
      // gust no longer waits for one either: after MAX_WAIT the wind is pulled forward and carries you to its landing.
      const breath = this.t >= MAX_WAIT;
      if (this.t >= READY_STEP && (gusting || breath)) {
        this.landing = gusting && g.strength >= 2 && this.spec.far ? this.spec.far : this.spec.to;
        // Far Glide: on a `farAny` glide, holding the way the wind blows stretches any gust to the far ledge.
        const downwind = this.left ? input?.isDown?.('left') : input?.isDown?.('right');
        if (this.spec.farAny && this.spec.far && downwind && skillBonus('farGlide') > 0) this.landing = this.spec.far;
        this.from = { x: this.x, y: this.y };
        const to = feet(this.landing);
        this.path = arc(this.from, to);
        this.seconds = Math.max(1.1, Math.hypot(to.x - this.from.x, to.y - this.from.y) / SPEED);
        this.toBase = this.scene.room.raiseAt(this.landing.x, this.landing.y);
        sfx('updraft');
        this.enter('lift');
      }
    } else if (this.state === 'fold') {
      if (this.t >= FOLD_SECONDS) this.done = true;
    } else if (this.state === 'lift') {
      const k = ease(clamp01(this.t / LIFT_SECONDS));
      this.z = this.base + LIFT * k;
      if (k >= 1) this.enter('glide');
    } else if (this.state === 'glide') {
      // Glide Steer: Up or Down held in the first half of the glide turns it onto a side ledge that way.
      if (!this.steered && this.spec.side?.length && skillBonus('glideSteer') > 0 && this.t < this.seconds / 2) {
        const way = input?.isDown?.('up') ? -1 : input?.isDown?.('down') ? 1 : 0;
        const ledge = way && this.spec.side.find((t) => t.y - this.landing.y === way && Math.abs(t.x - this.landing.x) <= 1);
        if (ledge) {
          this.steered = true;
          const kNow = clamp01(this.t / this.seconds);
          const now = this.path(kNow);
          // (The floor under you so far, so the height carries on smoothly from where you are.)
          this.base += (this.toBase - this.base) * kNow;
          const to = feet(ledge);
          const rest = Math.max(0.35, Math.hypot(to.x - now.x, to.y - now.y) / SPEED);
          // Carry on from here to the new ledge, over the time that's left of the glide (at least a moment).
          const from = { x: now.x, y: now.y };
          const hump = now.z;
          this.path = (k) => ({ x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, z: LIFT + (hump - LIFT) * (1 - k) + Math.sin(Math.PI * k) * 3 });
          this.landing = ledge;
          this.toBase = this.scene.room.raiseAt(ledge.x, ledge.y);
          this.seconds = rest;
          this.t = 0;
          sfx('umbrella');
        }
      }
      const k = clamp01(this.t / this.seconds);
      const at = this.path(k);
      this.x = at.x;
      this.y = at.y;
      // Off the edge's floor and onto the landing's, with the arc on top; a gentle bob.
      this.z = this.base + (this.toBase - this.base) * k + at.z + Math.sin(this.age * 5) * 1.2;
      if (k >= 1) this.enter('land');
    } else if (this.state === 'land') {
      const k = clamp01(this.t / LAND_SECONDS);
      this.z = this.toBase + LIFT * (1 - ease(k));
      if (k >= 1) this.finish();
    }
  }

  finish() {
    const { scene } = this;
    const p = scene.player;
    p.x = this.x;
    p.y = this.y;
    p.ground = scene.room.raiseAt(this.landing.x, this.landing.y);
    p.z = 0;
    p.facing = this.way ?? (this.left ? 'left' : 'right');
    p.moving = false;
    // Feather Landing (crumble.js): a glide's landing on crumbling snow is as hard as a jump's, unless she knows it.
    p.glideLanded = true;
    // No Need to Fold: landed on another glide's edge, Q goes straight on for a moment.
    if (skillBonus('glideChain') > 0) {
      const tile = this.landing;
      const next = this.glides.launchAt(tile.x, tile.y);
      this.glides.chainAt = next && next !== this.spec ? { x: tile.x, y: tile.y, time: scene.time } : null;
    }
    scene.unstick?.();
    sfx('land');
    this.done = true;
  }

  draw(ctx, camera) {
    const t = this.age;
    const open = this.state !== 'ready' || this.t >= READY_STEP * 0.6;
    const folding = this.state === 'fold';
    const groundY = Math.round(this.y - camera.y);
    // Their shadow, on solid ground only (not over the drop).
    const [tx, ty] = [Math.floor(this.x / T), Math.floor((this.y - 1) / T)];
    if (this.scene.room.tileAt(tx, ty) !== '_') {
      const a = clamp01(1 - this.z / 90) * 0.32;
      ctx.fillStyle = `rgba(40, 20, 40, ${a.toFixed(3)})`;
      ctx.fillRect(Math.round(this.x - 9 - camera.x), groundY - 3, 18, 3);
    }
    if (!open || folding) {
      // Ves stepping up beside you (or folding it away): her own walking frames, the hero standing.
      const k = folding ? 1 : ease(clamp01(this.t / (READY_STEP * 0.6)));
      const ves = memberFrames(VES);
      const spot = { x: this.x + (this.left ? 1 : -1) * 11, y: this.y };
      const from = this.vesFrom ?? spot;
      const vx = from.x + (spot.x - from.x) * k;
      const vy = from.y + (spot.y - from.y) * k;
      const vf = folding ? ves.downIdle : ves[Math.floor(t / 0.15) % 2 ? 'downStep' : 'downIdle'];
      ctx.drawImage(vf, Math.round(vx - vf.width / 2 - camera.x), Math.round(vy - vf.height - camera.y));
      const hero = this.scene.player;
      hero.draw?.(ctx, camera);
      if (this.trio) this.drawBrambleStanding(ctx, camera, spot);
      return;
    }
    const lean = this.state === 'ready' ? 0 : Math.round(Math.sin(t * 3) * 1.5);
    const frameV = Math.floor(t / 0.25) % 2;
    const frameH = Math.floor(t / (this.state === 'ready' ? 0.45 : 0.18)) % 2;
    const img = composite(frameV, frameH, this.left);
    const ax = this.left ? CW - ANCHOR.x : ANCHOR.x;
    const left = Math.round(this.x - ax - camera.x) + lean;
    const top = Math.round(this.y - this.z - ANCHOR.y - camera.y);
    // Bramble: standing behind till you're high enough, then hanging off her boot.
    const vesLeft = left + (this.left ? CW - VES_AT.x - 16 : VES_AT.x);
    const vesFeet = top + VES_AT.y + 26;
    if (this.trio) {
      if (this.z - this.base >= BRAMBLE_DROP) drawDangle(ctx, vesLeft, vesFeet, t, frameV);
      else this.drawBrambleStanding(ctx, camera, { x: this.x + (this.left ? 1 : -1) * 11, y: this.y });
    }
    ctx.drawImage(img, left, top);
    // Petals whirling round the umbrella while you're in the air.
    if (this.z > this.base + 4) {
      for (let i = 0; i < 7; i++) {
        const a = t * 6 + i * 0.9;
        ctx.fillStyle = PETAL[i % 4];
        ctx.fillRect(Math.round(left + CW / 2 + Math.cos(a) * (12 + i)), Math.round(top + 8 + Math.sin(a) * 5), 2, 1);
      }
    }
  }

  // Bramble standing on the ground just behind Ves (upwind of her).
  drawBrambleStanding(ctx, camera, vesSpot) {
    const kid = memberFrames('bramble')?.downIdle;
    if (!kid) return;
    const x = vesSpot.x + (this.left ? 1 : -1) * 10;
    ctx.drawImage(kid, Math.round(x - kid.width / 2 - camera.x), Math.round(vesSpot.y - kid.height - camera.y));
  }
}
