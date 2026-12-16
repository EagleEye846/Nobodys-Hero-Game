import { TILE_SIZE as T, UI_SCALE } from '../config.js';
import { inUiSpace } from '../engine/screen.js';
import { drawText } from '../ui/text.js';
import { drawKeyBadge } from '../ui/keyBadge.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { music, sfx } from '../audio/music.js';
import { textFile } from '../engine/textLoader.js';
import { promptName } from '../engine/input.js';
import { memberFrames } from '../characters/party.js';
import { SCENES } from '../data/scenes/index.js';
import { drawFootShadow } from './shadows.js';
import { VES } from './windGeyser.js';
import { maskFrame, wearingMask } from './partyMasks.js';
import { CastleWalls } from './castleWalls.js';

// THE PARADE (draft, 15 Dec 2026; chapter 7, the festival night, batch E). Two small things, each only in a room
// that asks for it; null anywhere else.
//
// 1. A PROCESSION you walk in (`parade` on the room: the parade street, fn_15).
//      parade: { after: 'fn_parade', until: 'fn_fish_free', range: 3, pace: 15, hurry: 34, end: 5,
//                kidLines: 'fn15_kid_waves', five: 'fn15_five_waves' }
//    The procession is the room's own props: any prop with `parade: { slot: n }` marches. `slot` is where it walks,
//    in tiles from the middle of the party's place (negative: ahead of you, to the west; positive: behind).
//    `walk: true` on it gives it a marcher's bob. The party's place moves along at `pace` pixels a second, faster
//    (`hurry`) while you press at the front of it, and it waits while you hang at the back: you go at your own pace
//    inside it, `range` tiles either way, and can't leave it. It stops for good with its middle `end` tiles from the
//    west edge. Things ahead of you never roll backwards.
//    Z waves (the hero only). A prop with `parade: { kid: true }` in the crowd waves back (a hop and a word, from the
//    text file's `kidLines` section); the fifth different child sets off the `five` section.
//    Scene steps (scenePlayer.js `parade`): { do: 'parade', pass: 9, seconds: 3.4 } rolls everything ahead of you on
//    by that many tiles while the scene plays (the fish going past the lane's edge); { do: 'parade', hush: [tracks],
//    seconds: 2.3 } drops those instruments out of the song for that long (the drum, one bar).
//
// 2. THE FLOAT JOB (`floatJob` on the room: the turn at the bridge, fn_16). Three small parts, any order, no way
//    to fail:
//      floatJob: { until: 'fn_fish_free', scene: 'fn_fish_free', freed: 'fn16_freed',
//                  ribs: { x, y }, top: [px, pz], tail: [px, pz],     Bramble: E at the foot of the ribs, then UP
//                  pole: { x, y }, line: [[px, py], [px, py], [px, py]], hang: 0.7,   Ves: Q at the pole
//                  rope: { x, y }, hold: 1.4 }                          the hero: hold Z at the tow rope
//    Each part done is remembered as a seen scene (fn16_bramble_up, fn16_ves_on, fn16_steady). With all three, the
//    room's `scene` plays; its { do: 'parade', free: true } step lets go of everybody.

const seen = (id) => (WORLD_STATE.seenScenes ?? []).includes(id);
const see = (id) => { WORLD_STATE.seenScenes ??= []; if (!seen(id)) WORLD_STATE.seenScenes.push(id); };
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const BRAMBLE = 'bramble';

// A section of the room's text file, one entry a line.
function entriesOf(roomData, section) {
  try { return textFile(roomData.textFile)[section] ?? []; } catch { return []; }
}

function bubble(scene, anchor, text, life = null) {
  scene.narration?.floats.push({ prop: anchor, text, t: 0, life: life ?? Math.max(2.2, text.length * 0.065) });
}

// ---------------------------------------------------------------------------------------------------------
// 1. The procession
// ---------------------------------------------------------------------------------------------------------
class Procession {
  constructor(scene, cfg) {
    this.scene = scene;
    this.cfg = { range: 3, pace: 15, hurry: 34, end: 5, ...cfg };
    this.lead = null;
    this.passing = null;
    this.waved = new Set();
    this.waveT = 0;
    this.kidHops = new Map();
    this.moving = false;
  }

  get active() {
    return seen(this.cfg.after) && !seen(this.cfg.until);
  }

  members() {
    return (this.scene.room?.props ?? []).filter((p) => p.parade?.slot != null);
  }

  form() {
    const p = this.scene.player;
    this.lead = p.x;
    for (const m of this.members()) {
      m.x = Math.round(this.lead + m.parade.slot * T - (m.width ?? T) / 2);
      m.paradeX = m.x;
    }
  }

  update(dt) {
    this.waveT = Math.max(0, this.waveT - dt);
    for (const [kid, t] of this.kidHops) {
      const left = t - dt;
      kid.lift = left > 0 ? Math.round(Math.abs(Math.sin(left * 10)) * 4) : 0;
      if (left > 0) this.kidHops.set(kid, left); else this.kidHops.delete(kid);
    }
    if (!this.active) return false;
    const scene = this.scene;
    if (this.lead == null) this.form();
    if (scene.textbox?.isOpen) return false;
    const { range, pace, hurry, end } = this.cfg;
    const p = scene.player;
    const R = range * T;
    // The party's place moves on: quicker while you press at its front, not at all while you hang at its back.
    const endX = end * T;
    let v = pace;
    if (p.x < this.lead - R + 12) v = hurry;
    else if (p.x > this.lead + R - 14) v = 0;
    const before = this.lead;
    this.lead = Math.max(endX, this.lead - v * dt);
    this.moving = this.lead < before;
    // You can't leave your place in it.
    if (p.x < this.lead - R) p.x = this.lead - R;
    if (p.x > this.lead + R) p.x = this.lead + R;
    this.place(dt);
    return false;
  }

  place(dt) {
    const t = this.scene.time ?? 0;
    for (const m of this.members()) {
      const want = this.lead + m.parade.slot * T - (m.width ?? T) / 2;
      m.paradeX ??= want;
      const was = m.paradeX;
      // Ahead of you: never backwards (after the fish has gone on past, it waits for you). Behind: with you.
      m.paradeX = m.parade.slot < 0 ? Math.min(m.paradeX, want) : want;
      m.x = Math.round(m.paradeX);
      if (m.parade.walk) m.lift = m.paradeX < was - 0.001 ? Math.round(Math.abs(Math.sin(t * 7 + m.parade.slot)) * 2) : 0;
    }
    void dt;
  }

  // While a scene plays: only what the scene asked for (the fish rolling on past).
  sceneTick(dt) {
    if (!this.passing || this.lead == null) return;
    const step = Math.min(this.passing.left, this.passing.speed * dt);
    this.passing.left -= step;
    const t = this.scene.time ?? 0;
    for (const m of this.members()) {
      if (m.parade.slot >= 0) continue;
      m.paradeX = (m.paradeX ?? m.x) - step;
      m.x = Math.round(m.paradeX);
      if (m.parade.walk) m.lift = Math.round(Math.abs(Math.sin(t * 7 + m.parade.slot)) * 2);
    }
    if (this.passing.left <= 0) this.passing = null;
  }

  command(step) {
    if (step.pass || step.rearTo != null) {
      if (this.lead == null && this.active) this.form();
      // `rearTo`: on until the back of whatever's ahead of you is at that tile.
      const ahead = this.members().filter((m) => m.parade.slot < 0);
      const rear = Math.max(0, ...ahead.map((m) => (m.paradeX ?? m.x) + (m.width ?? T)));
      const px = step.rearTo != null ? Math.max(0, rear - step.rearTo * T) : step.pass * T;
      if (px > 0) this.passing = { left: px, speed: px / (step.seconds ?? 3) };
    }
    if (step.hush) music.hush?.(step.hush, step.seconds ?? 2.3);
  }

  // Z: the hero waves, and a child in the crowd waves back.
  tryKey(input) {
    if (!this.active || !input.wasPressed('confirm')) return false;
    const scene = this.scene;
    const p = scene.player;
    if (p.skin || p.isAirborne) return false;
    this.waveT = 0.6;
    p.perform?.('hop');
    sfx('select');
    const kids = (scene.room?.props ?? []).filter((k) => k.parade?.kid && !k.hidden && Math.abs(k.x + 8 - p.x) < 4 * T);
    kids.sort((a, b) => Math.abs(a.x + 8 - p.x) - Math.abs(b.x + 8 - p.x));
    const kid = kids.find((k) => !this.waved.has(k)) ?? kids[0];
    if (!kid) return true;
    this.kidHops.set(kid, 0.7);
    const lines = entriesOf(scene.roomData, this.cfg.kidLines);
    if (lines.length && !this.waved.has(kid)) bubble(scene, kid, lines[this.waved.size % lines.length], 1.8);
    const fresh = !this.waved.has(kid);
    this.waved.add(kid);
    if (fresh && this.waved.size === 5 && this.cfg.five && !seen(this.cfg.five)) {
      see(this.cfg.five);
      scene.followers?.find((f) => f.id === BRAMBLE && !f.hidden)?.perform?.('bounce');
      scene.say(scene.roomData.textFile, this.cfg.five);
    }
    return true;
  }

  drawOver(ctx) {
    if (this.waveT <= 0) return;
    // A little wave over the hero's head: two arcs, there and back.
    const cam = this.scene.camera;
    const p = this.scene.player;
    const k = Math.floor(this.waveT * 12) % 2;
    const x = Math.round(p.x - cam.x) + (k ? 5 : 3);
    const y = Math.round(p.y - cam.y) - 27;
    ctx.fillStyle = '#fff6dc';
    ctx.fillRect(x, y, 1, 3);
    ctx.fillRect(x + 2, y - 1, 1, 3);
    ctx.fillRect(x + 4, y, 1, 2);
  }

  describe() {
    return `parade ${this.active ? 'on' : 'off'} lead ${this.lead == null ? '-' : (this.lead / T).toFixed(1)} waved ${this.waved.size}`;
  }
}

// ---------------------------------------------------------------------------------------------------------
// 2. The float job
// ---------------------------------------------------------------------------------------------------------
const UP_FLAG = 'fn16_bramble_up';
const VES_FLAG = 'fn16_ves_on';
const STEADY_FLAG = 'fn16_steady';

class FloatJob {
  constructor(scene, cfg) {
    this.scene = scene;
    this.cfg = { hang: 0.7, hold: 1.4, ...cfg };
    this.climb = null;      // Bramble on the ribs: { level, z, from, to, t, pause, along }
    this.ride = null;       // Ves going out along the line: { t }
    this.held = 0;          // how long the rope's been held
    this.holdAt = -1;
    this.released = false;  // the scene has let everybody go
    this.doneWait = 0;
    this.time = 0;
    this.hintT = 0;
  }

  get active() {
    return !seen(this.cfg.until) && seen(this.cfg.from ?? 'fn_wrong_hero');
  }

  follower(id) {
    return this.scene.followers?.find((f) => f.id === id) ?? null;
  }

  near(spot, reach = 1.5) {
    const p = this.scene.player;
    return Math.hypot(p.x - (spot.x + 0.5) * T, p.y - (spot.y + 1) * T) < reach * T;
  }

  ribsFoot() {
    const { ribs } = this.cfg;
    return { x: (ribs.x + 0.5) * T, y: (ribs.y + 1) * T };
  }

  lines(section) {
    return entriesOf(this.scene.roomData, section);
  }

  // The streamer line: pole top, the snag (the tail), the far post. Freed, it runs straight.
  linePoints() {
    const [a, snag, b] = this.cfg.line;
    return seen(this.cfg.freed) ? [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 5], b] : [a, snag, b];
  }

  hangPoint(k) {
    const [a, snag] = this.cfg.line;
    return [a[0] + (snag[0] - a[0]) * k, a[1] + (snag[1] - a[1]) * k];
  }

  update(dt, input) {
    this.time += dt;
    if (!this.active) return false;
    const scene = this.scene;
    // Whoever's up there is not at your heels.
    if (!this.released) {
      if (seen(UP_FLAG) || this.climb) { const f = this.follower(BRAMBLE); if (f) f.hidden = true; }
      if (seen(VES_FLAG) || this.ride) { const f = this.follower(VES); if (f) f.hidden = true; }
    }
    if (scene.textbox?.isOpen) return false;
    // The rope: held this frame (tryKey), or let go.
    if (!seen(STEADY_FLAG)) {
      if (this.time - this.holdAt < 0.08) {
        this.held += dt;
        if (this.held >= this.cfg.hold) {
          see(STEADY_FLAG);
          scene.room?.refreshShowsUp?.();
          sfx('creak');
          scene.say(scene.roomData.textFile, 'fn16_steady');
        }
      } else this.held = Math.max(0, this.held - dt * 2);
    }
    if (this.ride) return this.updateRide(dt);
    if (this.climb) return this.updateClimb(dt, input);
    // All three: the fish comes free.
    if (!this.released && seen(UP_FLAG) && seen(VES_FLAG) && seen(STEADY_FLAG) && !scene.cutscene) {
      this.doneWait += dt;
      if (this.doneWait > 0.7 && SCENES[this.cfg.scene]) {
        this.doneWait = -999;
        scene.playCutscene(SCENES[this.cfg.scene]);
      }
    }
    return false;
  }

  updateRide(dt) {
    const scene = this.scene;
    this.ride.t += dt / 1.5;
    scene.followCamera?.(scene.player);
    if (this.ride.t >= 1) {
      this.ride = null;
      see(VES_FLAG);
      sfx('clack');
      scene.say(scene.roomData.textFile, 'fn16_ves_hang', VES);
    }
    return true;
  }

  updateClimb(dt, input) {
    const scene = this.scene;
    const c = this.climb;
    const [topX, topZ] = this.cfg.top;
    const [tailX, tailZ] = this.cfg.tail;
    const levels = [0, Math.round(topZ / 3), Math.round((topZ * 2) / 3), topZ];
    scene.followCamera?.(scene.player);
    c.age += dt;
    if (c.along != null) {
      // Along the fish's back to the tail.
      c.along = Math.min(1, c.along + dt / 0.9);
      c.x = topX + (tailX - topX) * c.along;
      c.z = topZ + (tailZ - topZ) * c.along;
      if (c.along >= 1) {
        this.climb = null;
        see(UP_FLAG);
        sfx('rustle');
        scene.say(scene.roomData.textFile, 'fn16_bramble_tail', BRAMBLE);
      }
      return true;
    }
    if (c.to != null) {
      c.t = Math.min(1, c.t + dt / 0.45);
      c.z = levels[c.level] + (levels[c.to] - levels[c.level]) * c.t;
      if (c.t >= 1) {
        const up = c.to > c.level;
        c.level = c.to;
        c.to = null;
        c.pause = 0.35;
        sfx('clack');
        if (c.level === 0) {
          // Back on the ground: he's with you again.
          this.climb = null;
          const f = this.follower(BRAMBLE);
          if (f) { f.warpTo(scene.player.x, scene.player.y, scene.player.ground ?? 0); f.hidden = false; }
          return true;
        }
        if (up) {
          const said = this.lines(`fn16_height_${c.level}`);
          if (said.length) bubble(scene, this.anchor(c), said[0], 2.4);
        }
        if (c.level === 3) c.along = 0;
      }
      return true;
    }
    c.pause = Math.max(0, c.pause - dt);
    if (c.pause > 0) return true;
    if (input.isDown('up')) { c.to = c.level + 1; c.t = 0; } else if (input.isDown('down')) { c.to = c.level - 1; c.t = 0; }
    return true;
  }

  // Something for a bubble to sit over: Bramble on the ribs.
  anchor(c) {
    return { x: Math.round(c.x - 8), y: Math.round(this.ribsFoot().y - c.z - T), width: T, sprite: { height: 20 } };
  }

  startClimb() {
    const foot = this.ribsFoot();
    const f = this.follower(BRAMBLE);
    if (f) f.hidden = true;
    this.climb = { level: 0, to: 1, t: 0, z: 0, x: this.cfg.top[0], pause: 0, age: 0, along: null };
    void foot;
    sfx('select');
  }

  tryKey(input) {
    if (!this.active || this.released) return false;
    const scene = this.scene;
    const p = scene.player;
    const cfg = this.cfg;
    // Steering Bramble yourself, at the foot of the ribs: up he goes.
    if (p.skin === BRAMBLE && !seen(UP_FLAG) && this.near(cfg.ribs, 1.6) && (input.wasPressed('confirm') || input.wasPressed('swapB') || input.isDown('up'))) {
      scene.rejoin();
      this.startClimb();
      return true;
    }
    if (p.skin) return false;
    // E at the foot of the ribs: Bramble goes up (then UP steers him, level by level).
    if (input.wasPressed('swapB') && !seen(UP_FLAG) && this.near(cfg.ribs, 2)) {
      const f = this.follower(BRAMBLE);
      if (f && !f.hidden) { this.startClimb(); return true; }
    }
    // Q at the quay pole: Ves hooks on and goes out along the line.
    if (input.wasPressed('swap') && !seen(VES_FLAG) && this.near(cfg.pole, 1.8)) {
      const f = this.follower(VES);
      if (f && !f.hidden) {
        f.hidden = true;
        this.ride = { t: 0 };
        sfx('lineJump1');
        return true;
      }
    }
    // Z held at the tow rope: the hero steadies the fish.
    if (!seen(STEADY_FLAG) && this.near(cfg.rope, 1.7) && input.isDown('confirm')) {
      this.holdAt = this.time;
      p.facing = 'right';
      p.moving = false;
      return true;
    }
    // Z near a part that's done, or the rope let go early: nothing; the room's own props answer.
    return false;
  }

  command(step) {
    if (step.free) {
      this.released = true;
      this.climb = null;
      this.ride = null;
    }
  }

  sceneTick(dt) {
    this.time += dt;
  }

  drawOver(ctx) {
    const scene = this.scene;
    const cam = scene.camera;
    const cfg = this.cfg;
    const sx = (x) => Math.round(x - cam.x);
    const sy = (y) => Math.round(y - cam.y);
    // The streamer line, pole to snag to post, with its pennants.
    if (!seen(cfg.until)) {
      const pts = this.linePoints();
      const colours = ['#e0584a', '#f2c45a', '#6aa8dc', '#f4b4ca', '#80b858'];
      let n = 0;
      for (let s = 0; s < 2; s++) {
        const [x0, y0] = pts[s];
        const [x1, y1] = pts[s + 1];
        const steps = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
        for (let i = 0; i <= steps; i++) {
          const k = i / steps;
          const sag = Math.sin(k * Math.PI) * 3;
          const x = x0 + (x1 - x0) * k;
          const y = y0 + (y1 - y0) * k + sag;
          ctx.fillStyle = '#3a2c24';
          ctx.fillRect(sx(x), sy(y), 1, 1);
          if (i % 9 === 4) {
            ctx.fillStyle = colours[n++ % colours.length];
            const flap = Math.round(Math.sin(this.time * 5 + n) * 0.6);
            ctx.fillRect(sx(x), sy(y) + 1, 2, 2);
            ctx.fillRect(sx(x) + flap, sy(y) + 3, 1, 1);
          }
        }
      }
    }
    if (!this.active || this.released) return;
    // Ves, out on the line (going, or hanging there).
    if (this.ride || seen(VES_FLAG)) {
      const k = (this.ride ? clamp01(this.ride.t) : 1) * cfg.hang;
      const [x, y] = this.hangPoint(k);
      const frames = memberFrames(VES);
      const f = frames?.[Math.floor(this.time * 3) % 2 ? 'floatHandB' : 'floatHandA'] ?? frames?.downIdle;
      const swing = this.ride ? 0 : Math.round(Math.sin(this.time * 2.2) * 1);
      // Her umbrella's shaft up to the crook over the rope.
      ctx.fillStyle = '#120c1c';
      ctx.fillRect(sx(x) - 1 + swing, sy(y) - 2, 3, 9);
      ctx.fillStyle = '#c08a4e';
      ctx.fillRect(sx(x) + swing, sy(y) - 1, 1, 8);
      ctx.fillStyle = '#120c1c';
      ctx.fillRect(sx(x) - 1 + swing, sy(y) - 3, 5, 1);
      ctx.fillRect(sx(x) + 3 + swing, sy(y) - 2, 1, 3);
      if (f) ctx.drawImage(f, sx(x) - Math.round(f.width / 2) + swing, sy(y) + 6);
    }
    // Bramble, on the ribs or at the tail.
    const frames = memberFrames(BRAMBLE);
    if (frames && (this.climb || seen(UP_FLAG))) {
      const foot = this.ribsFoot();
      const c = this.climb ?? { x: cfg.tail[0], z: cfg.tail[1], to: null, along: null, age: this.time };
      const tug = !this.climb;
      const going = c.to != null || c.along != null;
      const step = going ? Math.floor(c.age / 0.13) % 2 : tug ? Math.floor(this.time / 0.3) % 2 : 0;
      const f = c.along != null ? (frames[step ? 'rightStep' : 'rightIdle'] ?? frames.upIdle)
        : tug ? (frames[step ? 'rightStep' : 'rightIdle'] ?? frames.downIdle)
          : (step ? frames.upStep : frames.upIdle) ?? frames.upIdle;
      const wob = tug ? Math.round(Math.sin(this.time * 6) * 1) : 0;
      if (c.z < 4) drawFootShadow(ctx, sx(c.x), sy(foot.y));
      ctx.drawImage(wearingMask(BRAMBLE) ? maskFrame(f, BRAMBLE) : f, sx(c.x - f.width / 2) + wob, sy(foot.y - c.z - f.height));
    }
    // The prompts: what each of you can do here.
    if (scene.cutscene || scene.textbox?.isOpen || this.climb || this.ride) {
      if (this.climb && this.climb.to == null && this.climb.along == null) this.prompt(ctx, this.climb.x, this.ribsFoot().y - this.climb.z - 26, promptName('up'));
      return;
    }
    const p = scene.player;
    if (p.skin) return;
    if (!seen(UP_FLAG) && this.near(cfg.ribs, 2) && this.follower(BRAMBLE) && !this.follower(BRAMBLE).hidden) this.badge(ctx, p.x, p.y - 40, 'swapB');
    else if (!seen(VES_FLAG) && this.near(cfg.pole, 1.8) && this.follower(VES) && !this.follower(VES).hidden) this.badge(ctx, p.x, p.y - 40, 'swap');
    else if (!seen(STEADY_FLAG) && this.near(cfg.rope, 1.7)) {
      this.prompt(ctx, p.x, p.y - 30, `HOLD ${promptName('confirm')}`);
      if (this.held > 0) {
        const w = 22;
        ctx.fillStyle = '#120c1c';
        ctx.fillRect(sx(p.x) - w / 2 - 1, sy(p.y) - 25, w + 2, 4);
        ctx.fillStyle = '#f2c45a';
        ctx.fillRect(sx(p.x) - w / 2, sy(p.y) - 24, Math.round(w * clamp01(this.held / cfg.hold)), 2);
      }
    }
  }

  // (15 Dec 2026) Q / E helpers show the same key badge as the petal geysers.
  badge(ctx, x, y, action) {
    const cam = this.scene.camera;
    drawKeyBadge(ctx, Math.round(x - cam.x), Math.round(y - cam.y + Math.sin(this.time * 4) * 1.5), { action });
  }

  prompt(ctx, x, y, text) {
    const cam = this.scene.camera;
    const bob = Math.round(Math.sin(this.time * 5) * 1);
    inUiSpace(ctx, () => {
      drawText(ctx, String(text ?? '?'), (x - cam.x) * UI_SCALE, (y - cam.y + bob) * UI_SCALE - 16, { size: 24, color: '#ffe14d', align: 'center', outline: '#120c1c' });
    });
  }

  describe() {
    return `float job: bramble ${seen(UP_FLAG) ? 'up' : this.climb ? `climbing ${this.climb.level}` : 'no'}, ves ${seen(VES_FLAG) ? 'on' : 'no'}, steady ${seen(STEADY_FLAG) ? 'yes' : this.held.toFixed(1)}`;
  }
}

export function makeParade(scene) {
  const data = scene.roomData;
  if (data.parade) return new Procession(scene, data.parade);
  if (data.floatJob) return new FloatJob(scene, data.floatJob);
  // (draft, 15 Dec 2026) The Castle Walls' climb, the shape under the ice and the petal stream (castleWalls.js).
  if (data.castleWalls) return new CastleWalls(scene, data.castleWalls);
  return null;
}
