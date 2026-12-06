import { TILE_SIZE as T, SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import { textSection, textFile } from '../engine/textLoader.js';
import { inParty, memberHp, setMemberHp, memberMaxHp } from '../characters/party.js';
import { heroHp, setHeroHp, heroMaxHp } from '../characters/progress.js';
import { SCENES } from '../data/scenes/index.js';

// THE EMBER LANDS (Chapter 6, area 5): hot ground, vents, and the wind on the bridge. (draft, 23 Nov 2026)
// Rooms with `tileLook: 'ember'` (drawn by emberTiles.js). Works alongside the Ash Road's heaps and gust
// (ashRoad.js) and the embers Bramble carries (embers.js); it reuses both and changes neither.
//
// HOT GROUND (`+` tiles). A crust over fire. You can cross it, not stand on it: every moment your boots
// are on it they get hotter (HOT_SECONDS of it, all told), and off it they cool again quickly. Too long
// on it and you jump back to the last cool ground you stood on. Walking, that's two or three tiles;
// RUNNING (hold X) gets you about twice as far, and a JUMP doesn't count while you're in the air. The
// cool stones (`-`) and any other ground are safe to stand on. Bramble doesn't feel heat (embers.js):
// steered on his own (E), he walks on it as if it were a carpet. And an ember he carries keeps hot
// while he's on it or next to it, as it would beside a crack.
//
// VENTS (`vent` on a prop: a fissure across the way, breathing up a column of heat). A breathing vent
// is a wall of heat you can't walk into; if one comes back up while you're standing in it, it throws you
// back like the hot ground does. A breathing vent also keeps an ember hot, as a crack does. Face it and press Z, and Ves
// gives it a gust (as she does the ash heaps): the heat is held down for `hold` seconds (default 3.5),
// sputtering at the end before it comes back up. Every prop with the same vent `id` is one vent, held
// together. A vent can also breathe on its own (`cycle: [on, off]` seconds, `phase`): held down, it
// stays down for the hold whatever its cycle says.
//   props: { sprite: 'el_vent', x, y, walkable: true, flat: true, vent: { id: 'a', hold: 3.5 }, text: 'vent' }
//
// THE WIND ON THE BRIDGE (`windBridge` on a room). The wind comes up the chasm in gusts: every
// `every` seconds, with `warn` seconds of it rising (you can see the ash streaming and hear it) and
// `lasts` seconds of it hard. An ember carried out on the bridge (inside `box`: [x0, y0, x1, y1] tiles)
// in a hard gust is nearly blown out (it loses `blow` of its heat, default 0.7) unless Ves is shielding
// it: if you're standing still with Ves close by Bramble, she opens the umbrella over it and holds it
// there till the gust has gone by. `firstScene`: a scene played the first time a gust comes at the
// ember on the bridge (where she finds that out).
//   room: windBridge: { box: [8, 4, 30, 14], every: 4.6, warn: 1.4, lasts: 1.2, firstScene: 'ves_shields_the_ember' }
//
// A SCENE THAT NEEDS THE EMBER (`emberScene` on a room: { scene, box: [x0, y0, x1, y1] }): played the
// first time you walk into the box with Bramble carrying an ember; the ember is let go of as it starts
// (the scene has the ember in it as its own actor), and a room's `embers.handAfter` can give it back.
//
// Words: text/interactions/emberlands.txt (the room's own text file is looked in first).

const TEXT = 'interactions/emberlands.txt';
const HOT_SECONDS = 0.62;
const COOL_RATE = 2.6;
// Seconds after a rope hauls you onto hot ground before your boots start to heat (a moment to react).
const LAND_GRACE = 0.25;
const VENT_HOLD = 3.5;
const VENT_SPUTTER = 0.9;
const BRAMBLE = 'bramble';
const VES = 'vesper';
// (29 Nov 2026, Patrick: "if u stay too long on this it should hurt u") A burn costs whoever you're steering
// this share of their max HP (never below 1: it stings, it doesn't end you).
const BURN_HURT = 0.08;

// (draft, 30 Nov 2026) SENT FURTHER BACK, only where a room asks for it (`sendBack` on the room): a burn while the
// last safe ground you stood on lies in a `from` box [x0, y0, x1, y1] throws you back to `to` [x, y] instead of
// to that ground: the start of the gauntlet, not the last stone. `hurt` (a share of max HP) is what a slag burn
// costs there (slagRivers.js; slag burns cost nothing anywhere else). Shared with slagRivers.js. Every other room
// throws you back as it always did.
//   room:  sendBack: [{ from: [19, 0, 24, 17], to: [8, 8], hurt: 0.06 }]
export function sendBackFor(data, at) {
  if (!at) return null;
  return (data.sendBack ?? []).find((z) => at.x >= z.from[0] && at.x <= z.from[2] && at.y >= z.from[1] && at.y <= z.from[3]) ?? null;
}

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const tileOf = (b) => [Math.floor(b.x / T), Math.floor((b.y - 1) / T)];

export class EmberLands {
  constructor(scene) {
    this.scene = scene;
    this.room = scene.room;
    this.data = scene.roomData;
    this.time = 0;
    this.heat = 0;
    this.puffs = [];
    this.flash = 0;
    this.burns = 0;
    this.hot = [];
    this.room.tiles.forEach((row, ty) => [...row].forEach((c, tx) => { if (c === '+') this.hot.push([tx, ty]); }));
    // Vents, by id.
    this.vents = new Map();
    (this.data.props ?? []).forEach((info, i) => {
      const prop = this.room.allProps[i];
      if (!prop || !info.vent) return;
      const cfg = typeof info.vent === 'object' ? info.vent : { id: String(info.vent) };
      const id = cfg.id ?? `v${i}`;
      prop.vent = id;
      if (!this.vents.has(id)) this.vents.set(id, { id, hold: cfg.hold ?? VENT_HOLD, cycle: cfg.cycle ?? null, phase: cfg.phase ?? 0, heldUntil: -1, props: [], gusts: 0 });
      this.vents.get(id).props.push(prop);
    });
    this.bridge = this.data.windBridge ?? null;
    this.bridgeClock = 0;
    this.shieldFor = 0;
    this.wasGusting = false;
    this.stillFor = 0;
    this.lastSafe = null;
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
    WORLD_STATE.emberSaid ??= [];
    if (WORLD_STATE.emberSaid.includes(section)) return false;
    WORLD_STATE.emberSaid.push(section);
    this.say(section, who);
    return true;
  }

  // --- Hot ground ---
  isHot(tx, ty) {
    return this.room.tileAt(tx, ty) === '+';
  }

  // The one you steer is burnt: back to the last cool ground.
  burnBack(why) {
    const scene = this.scene;
    const p = scene.player;
    this.burns++;
    this.lastBurn = why;
    const ves = p.skin === VES && inParty(VES);
    const before = ves ? memberHp(VES) : heroHp();
    if (ves) setMemberHp(VES, Math.max(1, before - Math.ceil(memberMaxHp(VES) * BURN_HURT)));
    else setHeroHp(Math.max(1, before - Math.ceil(heroMaxHp() * BURN_HURT)));
    scene.shakeCamera(2, 0.2);
    scene.showHurt?.([{ id: ves ? VES : 'hero', n: before - (ves ? memberHp(VES) : heroHp()) }], 'burn');
    this.heat = 0;
    this.flash = 1;
    sfx('burnCatch');
    for (let i = 0; i < 10; i++) this.puffs.push({ x: p.x + (hash(i + this.time) - 0.5) * 10, y: p.y - 2, vx: (hash(i * 3 + this.time) - 0.5) * 24, vy: -18 - hash(i * 7) * 20, t: 0, life: 0.5 + hash(i * 5) * 0.5, spark: i % 3 === 0 });
    let back = this.lastSafe ?? { x: scene.arrival?.x ?? 1, y: scene.arrival?.y ?? 1 };
    const zone = sendBackFor(this.data, back);
    if (zone) { back = { x: zone.to[0], y: zone.to[1] }; this.lastSafe = { ...back }; this.sentBack = (this.sentBack ?? 0) + 1; }
    p.x = back.x * T + T / 2;
    p.y = (back.y + 1) * T - 1;
    p.z = 0;
    p.velocityZ = 0;
    p.ground = this.room.raiseAt(back.x, back.y) ?? 0;
    scene.unstick?.();
    if (!scene.others?.length) for (const f of scene.followers ?? []) f.warpTo(p.x, p.y, p.ground);
    if (!this.sayOnce(why === 'vent' ? 'vent_burn' : 'hot_burn')) {
      // After the first time, a word now and then from whoever's nearest, not every time.
      if (this.burns % 4 === 0 && why !== 'vent') this.say('hot_burn_again');
    }
  }

  updateHot(dt) {
    const scene = this.scene;
    const p = scene.player;
    // On a rope (climbing.js) you're off the fire: boots cool, and nothing counts as where you last stood.
    if (scene.climb) {
      this.heat = Math.max(0, this.heat - dt * COOL_RATE);
      // Hauled up onto hot ground (the glass spire's molten ledges): a moment to find your feet before it bites.
      this.landGrace = LAND_GRACE;
      return;
    }
    if (this.landGrace > 0) this.landGrace -= dt;
    const [tx, ty] = tileOf(p);
    const onHot = this.isHot(tx, ty) && !(p.ground > 0);
    const air = p.isAirborne;
    if (!onHot) {
      // (29 Nov 2026, Patrick: "jumping shouldn't reset the fire cooldown, only touching dry land") Boots only
      // cool with your feet on cool ground: in the air over it, they stay as hot as they were.
      if (!air) {
        if (!this.ventAt(tx, ty)) this.lastSafe = { x: tx, y: ty };
        this.heat = Math.max(0, this.heat - dt * COOL_RATE);
      }
    } else if (p.skin === BRAMBLE) {
      // Bramble doesn't feel it.
      this.heat = 0;
      if (!scene.cutscene && !scene.textbox.isOpen) this.sayOnce('hot_bramble', BRAMBLE);
    } else if (!air && !(this.landGrace > 0)) {
      // (draft, 30 Nov 2026) A room can set its own `hotSeconds`: hotter ground, less time on it.
      this.heat += dt / (this.data.hotSeconds ?? HOT_SECONDS);
      // Boots smoking.
      if (hash(this.time * 60) < 0.25 + this.heat * 0.6) this.puffs.push({ x: p.x + (hash(this.time * 7) - 0.5) * 8, y: p.y - 1, vx: (hash(this.time * 11) - 0.5) * 8, vy: -10 - hash(this.time * 13) * 10, t: 0, life: 0.5 + hash(this.time) * 0.4, spark: hash(this.time * 17) < 0.2 });
      if (this.heat >= 1) this.burnBack('hot');
    }
    if (this.heat > 0.5 && !this.ticked) { this.ticked = true; sfx('burnTick'); }
    if (this.heat < 0.2) this.ticked = false;
  }

  // --- Vents ---
  ventAt(tx, ty) {
    for (const v of this.vents.values()) if (v.props.some((pr) => !pr.hidden && Math.floor(pr.x / T) === tx && Math.floor(pr.y / T) === ty)) return v;
    return null;
  }

  // 'up' (breathing: deadly), 'sputter' (about to come back: still safe), 'down' (held, or resting in its cycle).
  ventState(v) {
    if (this.time < v.heldUntil) return this.time > v.heldUntil - VENT_SPUTTER ? 'sputter' : 'down';
    if (!v.cycle) return 'up';
    const [on, off] = v.cycle;
    const t = (this.time + v.phase) % (on + off);
    if (t < on) return 'up';
    return t > on + off - 0.6 ? 'sputter' : 'down';
  }

  handles(prop) {
    return Boolean(prop?.vent && this.vents.has(prop.vent));
  }

  whyNot() {
    const scene = this.scene;
    if (scene.player.skin === VES) return null;
    if (scene.player.skin === BRAMBLE) return 'vent_bramble';
    if (!inParty(VES)) return 'vent_no_ves';
    if (scene.isSplitOff?.(VES)) return 'vent_ves_away';
    return null;
  }

  // Z on a vent: Ves's gust.
  gust(prop) {
    const v = this.vents.get(prop.vent);
    if (!v) return;
    const why = this.whyNot();
    if (why) return this.say(why, why === 'vent_bramble' ? BRAMBLE : null);
    v.heldUntil = this.time + v.hold;
    for (const pr of v.props) pr.walkable = true;
    v.gusts++;
    v.gustAt = this.time;
    sfx('whoosh');
    setTimeout(() => sfx('burnOut'), 180);
    // Ves, if she's trailing you, swings the umbrella.
    const ves = (this.scene.followers ?? []).find((f) => f.id === VES && !f.hidden);
    if (ves) {
      ves.animation = { name: 'ves_shield', start: performance.now() / 1000, speed: 0.07 };
      setTimeout(() => { if (ves.animation?.name === 'ves_shield') ves.animation = null; }, 560);
    }
    this.lastSaid = `gust ${v.id}`;
    // The first time ever: what happened, in a line.
    this.sayOnce('vent_first_gust');
  }

  updateVents() {
    // A breathing vent is a wall of heat: you can't walk into it (so you can stand by it and face it),
    // and it only throws you back if it comes up again while you're standing in it.
    for (const v of this.vents.values()) {
      const up = this.ventState(v) === 'up';
      for (const pr of v.props) pr.walkable = !up;
    }
    const p = this.scene.player;
    if (this.scene.cutscene || p.isAirborne) return;
    const [tx, ty] = tileOf(p);
    const v = this.ventAt(tx, ty);
    if (v && this.ventState(v) === 'up') this.burnBack('vent');
  }

  // --- The wind on the bridge ---
  // How hard the wind is now (0 to 1), and whether it's at its hardest.
  bridgeWind() {
    const b = this.bridge;
    if (!b) return 0;
    const every = b.every ?? 4.6;
    const warn = b.warn ?? 1.4;
    const lasts = b.lasts ?? 1.2;
    const t = this.bridgeClock % every;
    const start = every - warn - lasts;
    if (t < start) return 0.08;
    if (t < start + warn) return 0.08 + 0.5 * ((t - start) / warn);
    const into = t - start - warn;
    return into < lasts ? 1 : 0.08;
  }

  windNow() {
    return this.bridge ? Math.max(0, this.bridgeWind() - 0.08) : 0;
  }

  inBox(box, at) {
    const [tx, ty] = tileOf(at);
    return tx >= box[0] && tx <= box[2] && ty >= box[1] && ty <= box[3];
  }

  brambleBody() {
    const scene = this.scene;
    const body = scene.bodies?.().find((b) => b?.skin === BRAMBLE);
    if (body) return body;
    return (scene.followers ?? []).find((f) => f.id === BRAMBLE && !f.hidden) ?? null;
  }

  vesNear(br) {
    const scene = this.scene;
    if (!inParty(VES) || scene.isSplitOff?.(VES)) return scene.player.skin === VES && Math.hypot(scene.player.x - br.x, scene.player.y - br.y) < T * 2.6;
    const ves = (scene.followers ?? []).find((f) => f.id === VES && !f.hidden);
    return Boolean(ves && Math.hypot(ves.x - br.x, ves.y - br.y) < T * 2.6);
  }

  updateBridge(dt) {
    const b = this.bridge;
    const scene = this.scene;
    if (!b || scene.cutscene) return;
    this.bridgeClock += dt;
    const p = scene.player;
    this.stillFor = p.moving ? 0 : this.stillFor + dt;
    const wind = this.bridgeWind();
    const hard = wind >= 1;
    const embers = scene.embers;
    const br = this.brambleBody();
    const out = embers?.carrying && br && this.inBox(b.box, br);
    const ves = (scene.followers ?? []).find((f) => f.id === VES && !f.hidden);
    // The first gust at the ember out on the bridge: the scene where she finds out.
    if (out && wind > 0.3 && b.firstScene && SCENES[b.firstScene] && !(WORLD_STATE.seenScenes ?? []).includes(b.firstScene)) {
      WORLD_STATE.seenScenes ??= [];
      WORLD_STATE.seenScenes.push(b.firstScene);
      this.bridgeClock = 0;
      // (A scene takes Bramble out of the party's line for a moment, and embers.js lets the ember go when
      // he isn't there: it's given back, as hot as it was, when the scene ends.)
      this.keepEmber = embers.heat;
      scene.playCutscene(SCENES[b.firstScene]);
      return;
    }
    const shielding = out && this.stillFor > 0.2 && this.vesNear(br) && wind > 0.3;
    if (shielding && !this.shielding && ves) {
      ves.animation = { name: 'ves_open_umbrella', start: performance.now() / 1000, speed: 0.07 };
      sfx('umbrella');
    } else if (!shielding && this.shielding && ves) {
      ves.animation = { name: 'ves_close_umbrella', start: performance.now() / 1000, speed: 0.07 };
      setTimeout(() => { if (ves.animation?.name === 'ves_close_umbrella') ves.animation = null; }, 420);
      sfx('umbrellaShut');
    }
    this.shielding = shielding;
    if (hard && !this.wasGusting) {
      sfx('headwind');
      this.gusts = (this.gusts ?? 0) + 1;
      if (out && !shielding) {
        embers.heat -= b.blow ?? 0.7;
        embers.warmedAt = null;
        this.blownOut = (this.blownOut ?? 0) + 1;
        if (embers.heat <= 0) embers.goOut(br);
        else this.sayOnce('wind_nearly_out', BRAMBLE);
      } else if (out) this.shieldedGusts = (this.shieldedGusts ?? 0) + 1;
    }
    this.wasGusting = hard;
  }

  // --- A scene that needs the ember ---
  updateEmberScene() {
    const s = this.data.emberScene;
    const scene = this.scene;
    if (!s || scene.cutscene || !scene.embers?.carrying || !SCENES[s.scene]) return;
    if ((WORLD_STATE.seenScenes ?? []).includes(s.scene)) return;
    if (!this.inBox(s.box, scene.player)) return;
    WORLD_STATE.seenScenes ??= [];
    WORLD_STATE.seenScenes.push(s.scene);
    scene.embers.carrying = false;
    scene.embers.heat = 0;
    scene.playCutscene(SCENES[s.scene]);
  }

  // An ember on hot ground (or beside it) stays hot, as it does by a crack.
  updateEmberWarmth() {
    const embers = this.scene.embers;
    if (!embers?.carrying) return;
    const br = this.brambleBody();
    if (!br) return;
    const [tx, ty] = tileOf(br);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const v = this.ventAt(tx + dx, ty + dy);
      if (this.isHot(tx + dx, ty + dy) || (v && this.ventState(v) === 'up')) { if (embers.heat < 0.97) embers.warmedAt = embers.time; embers.heat = 1; return; }
    }
  }

  update(dt) {
    this.flash = Math.max(0, this.flash - dt * 2.5);
    for (const p of this.puffs) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    this.puffs = this.puffs.filter((p) => p.t < p.life);
    const scene = this.scene;
    // The vents' clock stands still while you read (a held vent doesn't come back up behind a text box).
    if (scene.cutscene || scene.textbox?.isOpen) return;
    this.time += dt;
    if (this.keepEmber != null && scene.embers) {
      scene.embers.carrying = true;
      scene.embers.heat = Math.max(0.5, this.keepEmber);
      scene.embers.last = null;
      this.keepEmber = null;
    }
    this.updateHot(dt);
    this.updateVents();
    this.updateBridge(dt);
    this.updateEmberScene();
    this.updateEmberWarmth();
  }

  // For the play harness (tools/preview.html).
  describe() {
    const vents = [...this.vents.values()].map((v) => `${v.id}:${this.ventState(v)}`).join(' ');
    return `embers-land heat ${this.heat.toFixed(2)} burns ${this.burns}${this.lastBurn ? `(${this.lastBurn})` : ''}${vents ? ` | vents ${vents}` : ''}${this.bridge ? ` | wind ${this.bridgeWind().toFixed(2)} gusts ${this.gusts ?? 0} shielded ${this.shieldedGusts ?? 0} blown ${this.blownOut ?? 0}` : ''}${this.lastSaid ? ` | said ${this.lastSaid}` : ''}`;
  }

  // --- Drawing ---
  // The hot ground breathing: brighter threads moving along the joints of the crust.
  drawFloor(ctx) {
    const cam = this.scene.camera;
    const t = this.time;
    for (const [tx, ty] of this.hot) {
      const x = tx * T - cam.x;
      const y = ty * T - cam.y;
      if (x < -T || y < -T || x > W || y > H) continue;
      const beat = 0.5 + 0.5 * Math.sin(t * 1.7 + tx * 0.6 + ty * 0.9);
      for (let i = 0; i < 4; i++) {
        const k = hash(tx * 13 + ty * 7 + i);
        const sx = x + Math.floor(hash(tx * 3 + i + ty * 17) * 15);
        const sy = y + Math.floor(hash(tx * 5 + i * 3 + ty) * 15);
        if (Math.sin(t * (1.2 + k) + k * 6.28) < 0.2) continue;
        ctx.fillStyle = beat > 0.7 ? '#ffd070' : '#ffa040';
        ctx.fillRect(sx, sy, 1, 1);
      }
      ctx.fillStyle = `rgba(255, 120, 40, ${0.02 + 0.04 * beat})`;
      ctx.fillRect(x, y, T, T);
    }
  }

  drawGlow(ctx) {
    const cam = this.scene.camera;
    const t = this.time;
    // Vents.
    for (const v of this.vents.values()) {
      const state = this.ventState(v);
      for (const pr of v.props) {
        if (pr.hidden) continue;
        const cx = pr.x + T / 2 - cam.x;
        const base = pr.y + T - 3 - cam.y;
        if (cx < -30 || cx > W + 30 || base < -60 || base > H + 30) continue;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const strong = state === 'up' ? 1 : state === 'sputter' ? 0.35 + 0.35 * (Math.sin(t * 30) > 0 ? 1 : 0) : 0.12;
        const g = ctx.createRadialGradient(cx, base - 6, 1, cx, base - 6, 26);
        g.addColorStop(0, `rgba(255, 150, 60, ${0.45 * strong})`);
        g.addColorStop(1, 'rgba(255, 80, 20, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(cx - 26, base - 32, 52, 52);
        ctx.restore();
        if (state === 'up' || state === 'sputter') {
          // The column of heat: tongues of flame low down, shimmer and sparks above.
          const tall = state === 'up' ? 40 : 9;
          if (state === 'up') {
            // The column itself: a wavering sheet of hot air, brightest low down.
            for (let row = 0; row < tall; row++) {
              const k = 1 - row / tall;
              const wob = Math.round(Math.sin(t * 7 + row * 0.35 + pr.x) * 1.5);
              ctx.fillStyle = `rgba(255, ${Math.round(110 + 90 * k)}, 50, ${0.05 + 0.22 * k * k})`;
              ctx.fillRect(Math.round(cx - 7 + wob), base - row, 14, 1);
            }
          }
          for (let i = 0; i < 26; i++) {
            const life = (t * (1.6 + hash(i) * 0.8) + hash(i + pr.x)) % 1;
            const fx = cx - 7 + hash(i * 3 + pr.x) * 14 + Math.sin(t * 8 + i) * 1.5;
            const fy = base - life * tall;
            ctx.fillStyle = life < 0.25 ? '#fff0a0' : life < 0.55 ? '#ffa040' : life < 0.8 ? '#e0601a' : 'rgba(200, 80, 30, 0.6)';
            const s = life < 0.4 ? 2 : 1;
            ctx.fillRect(Math.round(fx), Math.round(fy), s, s + (life < 0.3 ? 1 : 0));
          }
          if (state === 'up') {
            ctx.fillStyle = 'rgba(255, 200, 140, 0.08)';
            for (let row = 0; row < 34; row += 2) ctx.fillRect(Math.round(cx - 8 + Math.sin(t * 6 + row * 0.5) * 2), base - row, 16, 1);
          }
        } else {
          // Held down: the fissure dull red, smoke pushed off sideways.
          for (let i = 0; i < 4; i++) {
            const life = (t * 0.8 + hash(i + pr.y)) % 1;
            ctx.fillStyle = `rgba(110, 104, 98, ${0.45 * (1 - life)})`;
            ctx.fillRect(Math.round(cx - 3 + life * 14), Math.round(base - 3 - life * 6), 2, 2);
          }
        }
        // Ves's gust going over it, just now.
        if (v.gustAt != null && t - v.gustAt < 0.5) {
          const k = (t - v.gustAt) / 0.5;
          ctx.fillStyle = `rgba(230, 230, 220, ${0.5 * (1 - k)})`;
          for (let i = 0; i < 5; i++) ctx.fillRect(Math.round(cx - 12 + k * 18 + hash(i) * 6), Math.round(base - 6 - i * 3), 8, 1);
        }
      }
    }
    // The wind up the chasm: streaks of ash across the bridge, thick when it's hard.
    if (this.bridge) {
      const wind = this.bridgeWind();
      const [x0, y0, x1, y1] = this.bridge.box;
      const n = Math.round(10 + 50 * wind);
      for (let i = 0; i < n; i++) {
        const speed = 140 + hash(i) * 120;
        const span = (x1 - x0 + 8) * T;
        const wx = x0 * T - 4 * T + ((hash(i * 7) * span + t * speed * (0.4 + wind)) % span);
        const wy = (y0 - 2) * T + hash(i * 3) * (y1 - y0 + 5) * T;
        const sx = wx - cam.x;
        const sy = wy - cam.y + Math.sin(t * 3 + i) * 3;
        if (sx < -20 || sx > W + 20 || sy < -10 || sy > H + 10) continue;
        // (4 Dec 2026) Each streak fades out behind its head, so it reads as wind and never as a little bar
        // (flat even ones looked like HP bars under the party).
        const len = Math.round(3 + 9 * wind);
        const alpha = i % 5 === 0 ? 0.2 + 0.5 * wind : 0.12 + 0.4 * wind;
        const rgb = i % 5 === 0 ? '255, 150, 70' : '190, 184, 176';
        for (let k = 0; k < len; k++) {
          ctx.fillStyle = `rgba(${rgb}, ${(alpha * (1 - k / len)).toFixed(3)})`;
          ctx.fillRect(Math.round(sx) + k, Math.round(sy), 1, 1);
        }
      }
      // The umbrella held over the ember while she shields it: a bright rim on the windward side.
      if (this.shielding) {
        const br = this.brambleBody();
        if (br) {
          ctx.fillStyle = 'rgba(255, 210, 150, 0.5)';
          ctx.fillRect(Math.round(br.x - cam.x) + 6, Math.round(br.y - cam.y) - 20, 1, 12);
        }
      }
    }
    // Smoke and sparks off boots.
    for (const p of this.puffs) {
      const a = 1 - p.t / p.life;
      ctx.fillStyle = p.spark ? (a > 0.5 ? '#ffd070' : '#e0601a') : `rgba(120, 112, 104, ${0.55 * a})`;
      const s = p.spark ? 1 : 2 + Math.round(p.t * 3);
      ctx.fillRect(Math.round(p.x - cam.x), Math.round(p.y - cam.y), s, s);
    }
    // The heat in your boots: the screen's edges going red, and a flash when it throws you back.
    const h = Math.max(this.heat * 0.6, this.flash);
    if (h > 0.02) {
      const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.85);
      g.addColorStop(0, 'rgba(255, 80, 20, 0)');
      g.addColorStop(1, `rgba(255, 70, 20, ${0.45 * h})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    if (this.heat > 0.05) {
      // Three coals over your head going from dull to white as your boots get hotter.
      const p = this.scene.player;
      const x = Math.round(p.x - cam.x);
      const y = Math.round(p.y - cam.y) - 34;
      for (let i = 0; i < 3; i++) {
        const on = this.heat > i / 3;
        ctx.fillStyle = 'rgba(20, 16, 14, 0.7)';
        ctx.fillRect(x - 5 + i * 4, y, 3, 3);
        ctx.fillStyle = on ? (this.heat > 0.66 ? '#fff0a0' : '#ffa040') : '#4a4440';
        ctx.fillRect(x - 4 + i * 4, y + 1, 1, 1);
      }
    }
  }
}

// A room in the ember lands gets this (anywhere else, nothing).
export function makeEmberLands(scene) {
  const data = scene.roomData;
  if (data.tileLook === 'ember' || data.windBridge || (data.props ?? []).some((p) => p.vent)) return new EmberLands(scene);
  return null;
}
