import { TILE_SIZE as T, SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import { textSection } from '../engine/textLoader.js';
import { inParty } from '../characters/party.js';
import { PROP_SPRITES } from '../data/art/props.js';
import { SCENES } from '../data/scenes/index.js';
import { pokingOut, drawGlint } from './treasureGlint.js';
import { skillBonus } from '../characters/progress.js';

// DIGGING (Chapter 6, taught in Hearth's cellar row by the scene dig_lesson). Soft ash lies
// deep in places: packed into a doorway, slid down over a cellar, heaped where something
// was buried. Bramble can dig it, and the hole he makes is his size: nobody else fits.
// (draft, 22 November 2026)
//
// Two kinds of soft ash, both props in a room's list:
//
//   { sprite: 'hd_soft_drift', x, y, dig: 'burrow', text: 'soft_drift' }
//     A drift in a gap or a doorway. Solid for everyone. Dug, it becomes a kid-sized
//     burrow (its look `<sprite>_dug`, or `dugLook`): a `gap`, the same as a hole in a
//     hedge, so Bramble (steered with E) crawls through and the other two are stopped.
//
//   { sprite: 'hd_soft_mound', x, y, dig: 'mound', text: 'soft_mound' }
//     A low soft mound on open ground, where something may be buried. Dug, it is
//     flattened into a scuffed patch you walk over (its look `<sprite>_dug`, or `dugLook`).
//
// Either kind can also have:
//   digSets: 'flag'    dug, the flag is set (as a seen scene), so anything with
//                      `after: 'flag'` shows up (what was buried) and scenes can wait on it.
//   dugText: 'section' what it says after (a section of the room's text file).
//   digText: 'section' Bramble's words as he digs it (default [dig_done] in hearth.txt).
//   digScene: 'id'     a cutscene to play the moment it's dug, instead of any words (what was
//                      under it, found: the tin box under the old square's linden).
//
// (draft, 6 Dec 2026) Either kind can be frozen (`hard: true`: a frozen mound, a snow drift packed to ice, the
// mountain's): only Bramble's field move FROZEN GROUND (`frostDig`) gets through it ([dig_frozen] otherwise; dug,
// his words are [dig_done_frozen] unless it has its own digText).
//
// Who digs: Bramble, once dig_lesson has been. Steered with E he digs what he's facing;
// trailing behind you, he comes up and digs it for you (a burrow is still his size, so
// you steer him through). Before the lesson, or without him, the ash just says what it is.
// Dug stays dug: the room remembers it in the save (WORLD_STATE.dug).

const TEXT = 'interactions/hearth.txt';
const DIG_SECONDS = 0.95;
const LESSON = 'dig_lesson';

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export class Digging {
  constructor(scene, entries) {
    this.scene = scene;
    this.room = scene.room;
    this.data = scene.roomData;
    this.items = entries;
    this.clods = [];
    this.active = null;
    this.time = 0;
    const dug = this.saved;
    for (const { info, prop } of entries) {
      prop.dig = info.dig;
      prop.digInfo = info;
      prop.digStages = [prop.baseLook, `${prop.baseLook}_dig`, info.dugLook ?? `${prop.baseLook}_dug`];
      if (dug.includes(prop.key)) this.finish(prop, true);
      // (draft, 27 Nov 2026) A mound with something waiting under it (a prop that shows `after` its digSets, on
      // its tile or the one below, worth taking): a corner of it pokes out and it glints (treasureGlint.js).
      else if (info.digSets && info.dig === 'mound') {
        const item = (this.room.allProps ?? []).find((p) => p !== prop && p.x === prop.x && Math.abs(p.y - prop.y) <= T && (p.gold || p.gives)
          && [p.showsUp?.after].flat().includes(info.digSets));
        const poke = item && pokingOut(prop.sprite, item.sprite, `${prop.look}|${item.look}`);
        if (poke) {
          prop.sprite = poke.canvas;
          prop.treasure = poke;
        }
      }
    }
  }

  get saved() {
    WORLD_STATE.dug ??= {};
    return WORLD_STATE.dug[this.data.id] ?? [];
  }

  remember(prop) {
    WORLD_STATE.dug ??= {};
    const list = WORLD_STATE.dug[this.data.id] ?? [];
    if (!list.includes(prop.key)) list.push(prop.key);
    WORLD_STATE.dug[this.data.id] = list;
  }

  // The look it ends on, and what that means for who can pass.
  finish(prop, quiet = false) {
    prop.dug = true;
    const look = prop.digStages[2];
    if (PROP_SPRITES[look]) prop.setLook(look);
    if (prop.dig === 'burrow') prop.gap = true;
    else {
      // Flattened: walked over, and no longer takes the Z press (so what was under it can).
      prop.walkable = true;
      prop.flat = true;
      prop.decor = true;
      // (28 Nov 2026) And if what was buried lies on its own tile (the Lock Cut's strongbox, the holt's purse), the
      // flattened mound has no words of its own any more, or it would take the Z press first and the purse could
      // never be picked up.
      const flag = prop.digInfo.digSets;
      if (flag && this.room.allProps.some((p) => p !== prop && p.x === prop.x && p.y === prop.y && [p.showsUp?.after].flat().includes(flag))) prop.text = null;
    }
    const flag = prop.digInfo.digSets;
    if (flag) {
      WORLD_STATE.seenScenes ??= [];
      if (!WORLD_STATE.seenScenes.includes(flag)) WORLD_STATE.seenScenes.push(flag);
      if (!quiet) {
        this.room.refreshShowsUp?.();
        this.freeBodies();
      }
    }
  }

  // (28 Nov 2026) Whatever a dig brings up must never come up round someone: anyone it landed on (you, or
  // one of you waiting) steps to the nearest open floor, so nobody is boxed in by a purse that wasn't there.
  freeBodies() {
    const scene = this.scene;
    if (!scene.unstick || !scene.player) return;
    const steered = scene.player;
    for (const body of [steered, ...(scene.others ?? [])]) {
      if (!body?.collidesAt || !body.collidesAt(this.room, body.x, body.y)) continue;
      scene.player = body;
      try { scene.unstick(); } finally { scene.player = steered; }
    }
  }

  // Bramble's body, wherever he is: the one you steer, a friend waiting, or trailing behind.
  bramble() {
    const scene = this.scene;
    const body = scene.bodies?.().find((b) => b.skin === 'bramble');
    if (body) return { body, steered: scene.player === body };
    const follower = (scene.followers ?? []).find((f) => f.id === 'bramble' && !f.hidden);
    return follower ? { body: follower, steered: false } : null;
  }

  // Why he can't dig it now (a section of hearth.txt), or null.
  whyNot(prop) {
    const scene = this.scene;
    if (prop.raise > scene.player.ground) return 'dig_out_of_reach';
    if (!inParty('bramble')) return 'dig_no_bramble';
    if (!(WORLD_STATE.seenScenes ?? []).includes(LESSON)) return null;
    if (prop.digInfo?.hard && !(skillBonus('frostDig') > 0)) return 'dig_frozen';
    const here = this.bramble();
    if (!here) return 'dig_no_bramble';
    if (!here.steered && scene.isSplitOff?.('bramble')) return 'dig_bramble_away';
    return null;
  }

  // Z on soft ash.
  use(prop) {
    const scene = this.scene;
    if (this.active) return;
    if (prop.dug) {
      // (28 Nov 2026) Dug in an older save, before it had a scene: the scene plays now (Thimble's chute:
      // bramble_lets_us_in), once, so nobody is left outside a door that only the scene opens.
      const late = SCENES[prop.digInfo.digScene];
      if (late && !(WORLD_STATE.seenScenes ?? []).includes(late.id) && !this.whyNot(prop)) {
        WORLD_STATE.seenScenes ??= [];
        WORLD_STATE.seenScenes.push(late.id);
        scene.playCutscene(late);
        return;
      }
      const section = prop.digInfo.dugText ?? (prop.dig === 'burrow' ? 'dig_burrow_dug' : 'dig_mound_dug');
      scene.textbox.open(textSection(this.data.textFile ?? TEXT, section));
      return;
    }
    const why = this.whyNot(prop);
    if (why) {
      scene.textbox.open(textSection(TEXT, why));
      return;
    }
    // Before he's been shown: it's only ash, and what it looks like.
    if (!(WORLD_STATE.seenScenes ?? []).includes(LESSON)) {
      scene.textbox.open(textSection(this.data.textFile ?? TEXT, prop.text ?? (prop.dig === 'burrow' ? 'soft_drift' : 'soft_mound')));
      return;
    }
    const here = this.bramble();
    this.active = { prop, t: 0, digger: here.body, done: false };
    this.lastDug = prop.key;
    sfx('stepAsh');
  }

  // True while he's digging: the room waits (see OverworldScene.update).
  get busy() {
    return Boolean(this.active);
  }

  update(dt) {
    this.time += dt;
    for (const c of this.clods) {
      c.t += dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vy += 260 * dt;
    }
    this.clods = this.clods.filter((c) => c.t < c.life);
    const a = this.active;
    if (!a) return;
    const before = a.t;
    a.t += dt;
    const prop = a.prop;
    // The ash flies out behind him in spadefuls, two or three a beat.
    const cx = prop.x + prop.width / 2;
    const cy = prop.y + T - 4 - (prop.raise ?? 0);
    const away = a.digger ? Math.sign(a.digger.x - cx) || 1 : 1;
    if (Math.floor(before / 0.16) !== Math.floor(a.t / 0.16) && a.t < DIG_SECONDS - 0.1) {
      for (let i = 0; i < 5; i++) {
        const r = hash(this.time * 97 + i);
        this.clods.push({ x: cx + (r - 0.5) * 8, y: cy - 2, vx: away * (30 + r * 60) + (hash(i + this.time) - 0.5) * 30, vy: -(70 + hash(i * 3 + this.time) * 70), t: 0, life: 0.5 + r * 0.3, big: r > 0.6 });
      }
      if (Math.floor(a.t / 0.32) !== Math.floor(before / 0.32)) sfx('stepAsh');
    }
    // Halfway, it's half dug.
    if (before < DIG_SECONDS / 2 && a.t >= DIG_SECONDS / 2 && PROP_SPRITES[prop.digStages[1]]) prop.setLook(prop.digStages[1]);
    if (a.t >= DIG_SECONDS && !a.done) {
      a.done = true;
      this.finish(prop);
      this.remember(prop);
      sfx('crumble');
      this.scene.shakeCamera?.(1, 0.18);
      this.active = null;
      const scene = SCENES[prop.digInfo.digScene];
      if (scene && !(WORLD_STATE.seenScenes ?? []).includes(scene.id)) {
        WORLD_STATE.seenScenes ??= [];
        WORLD_STATE.seenScenes.push(scene.id);
        this.scene.playCutscene(scene);
        return;
      }
      const first = !(WORLD_STATE.read ?? []).includes('dig_first');
      WORLD_STATE.read ??= [];
      if (first) WORLD_STATE.read.push('dig_first');
      const section = prop.digInfo.digText ?? (first ? 'dig_first' : prop.digInfo.hard ? 'dig_done_frozen' : prop.dig === 'burrow' ? 'dig_done_burrow' : 'dig_done');
      this.scene.textbox.open(textSection(prop.digInfo.digText ? (this.data.textFile ?? TEXT) : TEXT, section), 'bramble');
    }
  }

  // The spadefuls of ash in the air.
  draw(ctx) {
    const cam = this.scene.camera;
    // (draft, 27 Nov 2026) The glint on a mound with something under it, till it's dug.
    for (const { prop } of this.items) {
      if (!prop.treasure || prop.dug || prop.hidden || prop.look !== prop.baseLook) continue;
      const left = prop.x + Math.floor((prop.width - prop.sprite.width) / 2) - cam.x;
      const top = prop.y + T - prop.sprite.height - cam.y;
      drawGlint(ctx, left + prop.treasure.glintX, top + prop.treasure.glintY, this.time, prop.x + prop.y);
    }
    for (const c of this.clods) {
      const x = Math.round(c.x - cam.x);
      const y = Math.round(c.y - cam.y);
      if (x < -4 || y < -4 || x > W + 4 || y > H + 4) continue;
      const fade = c.t > c.life - 0.15 ? 0.5 : 1;
      ctx.fillStyle = c.big ? `rgba(190, 186, 178, ${fade})` : `rgba(150, 146, 140, ${fade})`;
      ctx.fillRect(x, y, c.big ? 2 : 1, c.big ? 2 : 1);
    }
  }

  // For the play harness (tools/preview.html).
  describe() {
    const dug = this.items.filter(({ prop }) => prop.dug).map(({ prop }) => `${prop.x / T},${prop.y / T}`).join(' ');
    return `dug ${dug || '-'}${this.active ? ' (digging)' : ''}`;
  }
}

// A room with soft ash in it (any prop with `dig`) gets this; anywhere else, nothing.
export function makeDigging(scene) {
  const props = scene.roomData.props ?? [];
  const entries = props.map((info, i) => ({ info, prop: scene.room.allProps[i] })).filter(({ info, prop }) => info.dig && prop);
  return entries.length ? new Digging(scene, entries) : null;
}
