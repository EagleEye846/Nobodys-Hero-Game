import { TILE_SIZE as T, SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import { textSection, textFile } from '../engine/textLoader.js';
import { inParty } from '../characters/party.js';
import { Updraft, WindGeyser } from './windGeyser.js';

// THE KILNWORKS (Chapter 6, area 8): flues and hot air. (draft, 24 Nov 2026)
// Works on top of the Ash Road's heaps and gust (ashRoad.js) and the embers Bramble carries (embers.js);
// it reuses both and changes neither.
//
// FLUES. The works' kilns and chimneys are joined under the ground by brick flues. A flue's MOUTH is an
// iron ash-pit door at ground level. Face it and press Z, and Ves gusts into it: a moment later the wind
// comes out of the flue's CHIMNEY somewhere else in the room (or, once, in another room), and runs on from
// the chimney's foot the way the flue points, like her own gust (ashRoad.js): it scoops up every heap it
// passes and lays them down where it stops; ash it carries drops into a hot crack and smothers it; and it
// puts out a BLAZE (a fire burning in the way) if it has ash to smother it with. A chimney with soot in
// its throat (`soot: n`) sends that much ash out with the wind every time (the flue never runs out).
//   props: { sprite: 'kw_flue_mouth', x, y, flue: { id: 'a', out: [x, y], dir: 'right', reach: 6, soot: 0 }, text: 'flue_mouth' }
//          (`out` is the tile at the chimney's foot the wind comes out on; `reach` how far it runs, default 6)
//          { ..., flue: { id: 'five', far: { room: 'kw_bottle_kilns', lever: 'last_firing' } } }
//          (a flue whose chimney is in another room: it flips that room's switch, and you hear it, far off)
//          { sprite: 'kw_blaze', x, y, blaze: 'name', text: 'blaze' }   a fire in the way (solid till it's
//          out; flips switch `name` on when it goes out, so a gate with `opensWith: ['name']` opens)
//
// HOT AIR. A kiln is an ember brazier (embers.js: `brazier: 'name'`, lit with Bramble's ember). Lit, the
// heat comes up out of the grate over its flue as an updraft, Ves opens her umbrella to it, and the party
// floats up on it, hand in hand (the old wind geyser and its hop, windGeyser.js and trioFloat.js).
//   gusts:   [{ x, y, to: { x, y }, hot: 'kiln' }]           a lift inside the room, there while `kiln` is lit
//   geysers: [{ x, y, to: 'room', spawn: { x, y }, hot: ['m1', 'm2'] }]   up and out of the room, while all are lit
//
// Words: text/interactions/kilnworks.txt (the room's own text file is looked in first).

const TEXT = 'interactions/kilnworks.txt';
const FLUE_SECONDS = 0.55;  // the wind's time through the flue, mouth to chimney
const REACH = 6;
// A lit kiln or fire-mouth is a big fire: it warms Bramble's ember from this far off (tiles), further
// than a brazier does (embers.js: two), so he needn't squeeze into the niche with you.
const KILN_WARMTH = 3.5;
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const VES = 'vesper';
const BRAMBLE = 'bramble';

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Whether every switch a hot draught needs is on.
function allLit(room, hot) {
  const names = Array.isArray(hot) ? hot : [hot];
  return names.every((n) => room.isLeverOn(n));
}

// The heat over a lit kiln's grate: a shimmering column, sparks going up in it, the grate glowing.
function drawHeat(ctx, cx, base, time, tall = 1) {
  const height = 70 * tall;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(cx, base - 2, 1, cx, base - 2, 16);
  g.addColorStop(0, 'rgba(255, 150, 60, 0.45)');
  g.addColorStop(1, 'rgba(255, 90, 20, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(cx - 16, base - 18, 32, 32);
  // The column: thin wavering bands of warm air, wider as they rise.
  for (let k = 0; k < height; k += 2) {
    const half = 5 + k * 0.12;
    const wob = Math.sin(time * 6 + k * 0.25) * (1 + k * 0.04);
    const a = 0.12 * (1 - k / height);
    ctx.fillStyle = `rgba(255, 190, 120, ${a.toFixed(3)})`;
    ctx.fillRect(Math.round(cx - half + wob), Math.round(base - k - 2), Math.round(half * 2), 1);
  }
  ctx.restore();
  // Sparks carried up, and a fleck of grey ash now and then.
  for (let i = 0; i < 14; i++) {
    const life = (time * (0.5 + hash(i) * 0.4) + hash(i + 7)) % 1;
    const x = cx + Math.sin(time * 3 + i * 1.7) * (2 + life * 8);
    const y = base - 3 - life * height;
    const ash = i % 4 === 0;
    ctx.fillStyle = ash ? `rgba(200, 196, 188, ${(0.7 * (1 - life)).toFixed(3)})` : (life < 0.35 ? '#ffe08a' : life < 0.7 ? '#ff8a2a' : '#a8340e');
    ctx.fillRect(Math.round(x), Math.round(y), 1, ash ? 2 : 1);
  }
}

// An in-room lift over a kiln's grate: an updraft that's only there while its kiln is lit.
export class HotDraught extends Updraft {
  constructor(data, room) {
    super(data);
    this.hot = data.hot;
    this.room = room;
  }

  get isOn() {
    return allLit(this.room, this.hot);
  }

  draw(ctx, camera, time = performance.now() / 1000) {
    if (!this.isOn) return;
    const cx = this.x - camera.x;
    const base = this.y - camera.y;
    if (cx < -40 || cx > W + 40 || base < -10 || base - 90 > H) return;
    drawHeat(ctx, cx, base, time);
  }
}

// A lift up and out of the room (the great kiln's open top): a geyser that's only there while it's lit.
export class HotGeyser extends WindGeyser {
  constructor(data, room) {
    super(data);
    this.hot = data.hot;
    this.room = room;
  }

  get isOn() {
    return allLit(this.room, this.hot);
  }

  // Unlit, nothing to ride and nothing to hold you off (the scene measures from x).
  get x() { return this.isOn ? this.ownX : -1e6; }
  set x(v) { this.ownX = v; }

  covers(tx, ty) {
    return this.isOn && super.covers(tx, ty);
  }

  draw(ctx, camera, time = performance.now() / 1000) {
    if (!this.isOn) return;
    const cx = this.ownX - camera.x;
    const base = this.y - camera.y;
    if (cx < -60 || cx > W + 60 || base < -10 || base - 140 > H) return;
    drawHeat(ctx, cx, base, time, 1.8);
  }
}

export class Kilnworks {
  constructor(scene) {
    this.scene = scene;
    this.room = scene.room;
    this.data = scene.roomData;
    this.time = 0;
    this.pending = [];
    this.puffs = [];
    this.flues = 0;
    this.mouths = [];
    this.blazes = [];
    this.chimneys = new Map();
    (this.data.props ?? []).forEach((info, i) => {
      const prop = this.room.allProps[i];
      if (!prop) return;
      if (info.flue) { prop.flue = info.flue; this.mouths.push(prop); }
      if (info.chimney) this.chimneys.set(info.chimney, prop);
      if (info.blaze) {
        prop.blaze = info.blaze;
        prop.outLook = info.outLook ?? `${info.sprite}_out`;
        this.blazes.push(prop);
        if (this.room.isLeverOn(info.blaze)) this.putOut(prop, true);
      }
    });
    // The hot-air lifts: the scene made them as plain updrafts and geysers; these only blow while lit.
    scene.updrafts = (scene.updrafts ?? []).map((u, i) => {
      const info = (this.data.gusts ?? [])[i];
      return info?.hot ? new HotDraught(info, this.room) : u;
    });
    scene.geysers = (scene.geysers ?? []).map((g, i) => {
      const info = (this.data.geysers ?? [])[i];
      return info?.hot ? new HotGeyser(info, this.room) : g;
    });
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

  // Said once ever (kept in the save).
  sayOnce(section, who = null) {
    WORLD_STATE.kilnSaid ??= [];
    if (WORLD_STATE.kilnSaid.includes(section)) return false;
    WORLD_STATE.kilnSaid.push(section);
    this.say(section, who);
    return true;
  }

  handles(prop) {
    return Boolean(prop && (prop.flue || prop.blaze));
  }

  whyNot() {
    const scene = this.scene;
    if (scene.player.skin === VES) return null;
    if (scene.player.skin === BRAMBLE) return 'flue_bramble';
    if (!inParty(VES)) return 'flue_no_ves';
    if (scene.isSplitOff?.(VES)) return 'flue_ves_away';
    return null;
  }

  // Z on a flue's mouth (Ves's gust down it), or on a blaze (just a look).
  use(prop) {
    if (prop.blaze) return this.say(prop.text ?? 'blaze');
    const why = this.whyNot();
    if (why) return this.say(why, why === 'flue_bramble' ? BRAMBLE : null);
    const f = prop.flue;
    this.flues++;
    this.lastFlue = f.id;
    sfx('whoosh');
    // Ash and air sucked in at the mouth.
    for (let i = 0; i < 8; i++) {
      this.puffs.push({ x: prop.x + T / 2 + (hash(i + this.time) - 0.5) * 14, y: prop.y + T / 2 - 6, tx: prop.x + T / 2, ty: prop.y + T / 2, t: 0, life: 0.4, kind: 'in' });
    }
    const ves = (this.scene.followers ?? []).find((fl) => fl.id === VES && !fl.hidden);
    if (ves) {
      ves.animation = { name: 'ves_shield', start: performance.now() / 1000, speed: 0.07 };
      setTimeout(() => { if (ves.animation?.name === 'ves_shield') ves.animation = null; }, 560);
    }
    this.pending.push({ f, t: 0 });
    // The very first time, a word about what she's doing (the wind comes out once it's read).
    this.sayOnce('flue_mouth_first');
  }

  // The wind comes out of the chimney.
  fire(f) {
    if (f.far) return this.fireFar(f);
    const ash = this.scene.ash;
    const room = this.room;
    const [dx, dy] = DIRS[f.dir] ?? [0, 1];
    let [tx, ty] = f.out;
    const chimney = this.chimneys.get(f.id);
    sfx('whoosh');
    this.smoke(chimney, f.out);
    if (!ash) return;
    let carried = f.soot ?? 0;
    const scooped = [];
    const filled = [];
    const path = [[tx, ty]];
    const take = (x, y) => {
      const h = ash.heapAt(x, y);
      if (h) { carried += h.size; scooped.push(h); ash.setSize(h, 0); }
      const b = this.blazeAt(x, y);
      if (b && carried > 0) { carried--; this.putOut(b); }
    };
    const open = (x, y) => {
      if (room.tileAt(x, y) === null) return false;
      if (ash.isCrack(x, y)) return true;
      if (this.blazeAt(x, y)) return true;
      return ash.open(x, y);
    };
    take(tx, ty);
    // Soot coming straight down onto a crack under the chimney smothers it there.
    if (carried > 0 && ash.isCrack(tx, ty)) {
      room.bridged.add(`${tx},${ty}`);
      filled.push([tx, ty]);
      carried--;
    }
    let steps = 0;
    const reach = f.reach ?? REACH;
    while (steps < reach) {
      const nx = tx + dx;
      const ny = ty + dy;
      if (!open(nx, ny)) break;
      // A blaze it can't put out stops it (the wind goes up in the fire).
      const b = this.blazeAt(nx, ny);
      if (b && carried <= 0) break;
      tx = nx;
      ty = ny;
      steps++;
      path.push([tx, ty]);
      take(tx, ty);
      if (carried > 0 && ash.isCrack(tx, ty)) {
        room.bridged.add(`${tx},${ty}`);
        filled.push([tx, ty]);
        carried--;
      }
    }
    while (carried > 0 && path.length > 1 && (ash.isCrack(tx, ty) || this.blazeAt(tx, ty))) {
      path.pop();
      [tx, ty] = path[path.length - 1];
    }
    // What's left in the wind comes down where it stops (soot with no heap to carry it just settles).
    if (carried > 0 && scooped.length) {
      const lander = scooped[0];
      lander.moveToTile(tx, ty);
      ash.setSize(lander, carried);
      ash.landings.push({ heap: lander, t: 0 });
    }
    if (filled.length) setTimeout(() => sfx('ember'), 260);
    ash.gusts.push({ path, dx, dy, t: 0, filled });
    ash.refreshBuried();
    ash.remember();
    this.lastPath = `${path[0]}>${path[path.length - 1]}`;
    if (!this.sayOnce('flue_first')) return;
  }

  // A flue whose chimney is in another room: its switch there goes on, and you hear it.
  fireFar(f) {
    WORLD_STATE.levers ??= [];
    const key = `${f.far.room}:${f.far.lever}`;
    const first = !WORLD_STATE.levers.includes(key);
    if (first) WORLD_STATE.levers.push(key);
    setTimeout(() => sfx('crumble'), 700);
    this.lastPath = `far ${key}`;
    this.say(first ? (f.far.text ?? 'flue_far') : 'flue_far_again');
  }

  blazeAt(tx, ty) {
    return this.blazes.find((b) => !b.out && Math.floor(b.x / T) <= tx && Math.floor((b.x + b.width - 1) / T) >= tx && Math.floor(b.y / T) === ty) ?? null;
  }

  putOut(b, quiet = false) {
    b.out = true;
    b.animation = null;
    b.setLook(b.outLook);
    b.walkable = true;
    b.flat = true;
    b.glow = undefined;
    if (!this.room.isLeverOn(b.blaze)) {
      const { opened } = this.room.flipLever(b.blaze);
      if (!quiet && opened?.length) setTimeout(() => sfx('doorGate'), 450);
    }
    if (!quiet) {
      sfx('burnOut');
      for (let i = 0; i < 10; i++) this.puffs.push({ x: b.x + hash(i) * b.width, y: b.y + 6, vx: (hash(i + 3) - 0.5) * 20, vy: -14 - hash(i + 5) * 16, t: 0, life: 1 + hash(i + 9), kind: 'smoke' });
    }
  }

  // A cough of smoke and ash out of the chimney's top (or over the tile the wind comes out on).
  smoke(chimney, out) {
    const x = chimney ? chimney.x + chimney.width / 2 : out[0] * T + T / 2;
    const y = chimney ? chimney.y + T - (chimney.sprite?.height ?? 4 * T) - (chimney.raise ?? 0) + 3 : out[1] * T;
    for (let i = 0; i < 14; i++) this.puffs.push({ x: x + (hash(i + this.time) - 0.5) * 6, y, vx: (hash(i * 3 + this.time) - 0.5) * 26, vy: -20 - hash(i * 7) * 26, t: 0, life: 0.9 + hash(i) * 0.8, kind: 'smoke' });
  }

  update(dt) {
    this.time += dt;
    for (const p of this.puffs) {
      p.t += dt;
      if (p.kind === 'in') { const k = Math.min(1, p.t / p.life); p.x += (p.tx - p.x) * k * 0.3; p.y += (p.ty - p.y) * k * 0.3; }
      else { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.98; }
    }
    this.puffs = this.puffs.filter((p) => p.t < p.life);
    // The wind waits in the flue while you read (so you see it come out).
    const reading = this.scene.cutscene || this.scene.textbox?.isOpen;
    for (const p of this.pending) {
      if (reading && p.t >= FLUE_SECONDS * 0.5) continue;
      p.t += dt;
      if (p.t >= FLUE_SECONDS && !p.fired) { p.fired = true; this.fire(p.f); }
    }
    this.pending = this.pending.filter((p) => !p.fired);
    this.warmEmber();
  }

  // A lit kiln warms the ember from a little way off (KILN_WARMTH).
  warmEmber() {
    const em = this.scene.embers;
    if (!em?.carrying) return;
    const br = em.bramble();
    if (!br) return;
    const near = em.braziers.some((b) => b.lit && Math.hypot(br.x - (b.x + b.width / 2), br.y - (b.y + T)) <= KILN_WARMTH * T);
    if (!near) return;
    if (em.heat < 0.97) em.warmedAt = em.time;
    em.heat = 1;
  }

  // For the play harness (tools/preview.html).
  describe() {
    const blazes = this.blazes.map((b) => `${b.blaze}:${b.out ? 'out' : 'burning'}`).join(' ');
    const lifts = [...(this.scene.updrafts ?? []), ...(this.scene.geysers ?? [])].filter((u) => u.hot).map((u) => `${u.tx},${u.ty}:${u.isOn ? 'on' : 'off'}`).join(' ');
    return `kilns flues ${this.flues}${this.lastPath ? ` last ${this.lastPath}` : ''}${blazes ? ` | blazes ${blazes}` : ''}${lifts ? ` | hot ${lifts}` : ''}${this.lastSaid ? ` | said ${this.lastSaid}` : ''}`;
  }

  // Smoke out of the chimneys, ash pulled into a mouth, and a blaze's glow.
  drawGlow(ctx) {
    const cam = this.scene.camera;
    for (const b of this.blazes) {
      if (b.out) continue;
      const x = b.x + b.width / 2 - cam.x;
      const y = b.y + T / 2 - cam.y;
      if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(x, y, 1, x, y, 26);
      g.addColorStop(0, `rgba(255, 140, 50, ${0.4 + 0.1 * Math.sin(this.time * 9 + b.x)})`);
      g.addColorStop(1, 'rgba(255, 80, 20, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 26, y - 26, 52, 52);
      ctx.restore();
      for (let i = 0; i < 8; i++) {
        const life = (this.time * 1.8 + hash(i + b.x)) % 1;
        ctx.fillStyle = life < 0.3 ? '#fff0a0' : life < 0.6 ? '#ffa040' : '#c84a14';
        ctx.fillRect(Math.round(b.x + hash(i * 3 + b.y) * b.width - cam.x + Math.sin(this.time * 8 + i) * 1.5), Math.round(b.y + T - 3 - life * 18 - cam.y), 2, 2);
      }
    }
    for (const p of this.puffs) {
      const a = 1 - p.t / p.life;
      if (p.kind === 'in') { ctx.fillStyle = `rgba(190, 186, 178, ${0.7 * a})`; ctx.fillRect(Math.round(p.x - cam.x), Math.round(p.y - cam.y), 2, 1); continue; }
      const s = 2 + Math.round(p.t * 4);
      ctx.fillStyle = `rgba(110, 104, 98, ${0.55 * a})`;
      ctx.fillRect(Math.round(p.x - cam.x - s / 2), Math.round(p.y - cam.y - s / 2), s, s);
    }
  }
}

// A room with a flue, a blaze or a hot-air lift gets this (anywhere else, nothing).
export function makeKilnworks(scene) {
  const data = scene.roomData;
  const any = (data.props ?? []).some((p) => p.flue || p.blaze) || (data.gusts ?? []).some((g) => g.hot) || (data.geysers ?? []).some((g) => g.hot);
  return any ? new Kilnworks(scene) : null;
}
