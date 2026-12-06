import { TILE_SIZE as T, SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import { textSection } from '../engine/textLoader.js';
import { inParty, memberHp, setMemberHp, memberMaxHp } from '../characters/party.js';
import { heroHp, setHeroHp, heroMaxHp } from '../characters/progress.js';
import { pokingOut, drawGlint } from './treasureGlint.js';

// THE ASH ROAD (Chapter 6): ash heaps, Ves's gust, hot cracks, and ash storms.
//
// ASH HEAPS AND THE GUST (the chapter's new puzzle). Soft heaps of ash lie
// across the old road. Face one and press Z and Ves opens her umbrella and
// gives it a gust: the wind runs straight on from the heap, the way you face,
// for up to GUST_TILES tiles, and SCOOPS UP every heap it passes, carrying the
// ash along. Where it crosses a hot crack it drops one heap's worth of ash in
// and the crack is smothered (grey and cool: you can walk on it). Where the
// wind stops (a wall, a rock, someone standing, a doorway, or its full reach)
// all the ash it still carries comes down in one heap, as big as the ash in
// it. Ash is never lost: a big heap (size 2, 3...) fills that many cracks.
// So the puzzle is where to stand, which way to blow, and in what order, to
// clear a way through and to fill the cracks the road crosses.
//
//   props: [{ sprite: 'ar_drift', x: 9, y: 6, heap: 1, text: 'heap' }]   a heap (size 1 to 3)
//          [{ sprite: 'ar_windpost', x: 3, y: 4, ashReset: true, text: 'windpost' }]
//            Z on the wind post: the wind turns and lays every heap back where
//            the room starts it, and the cracks open up again (anyone standing
//            on one is put back at the way in).
//          [{ sprite: 'gold_pouch', x: 9, y: 6, buried: true, gold: 60, ... }]
//            under a heap: not there until the heap has been blown off it.
//
// Ves has to be with you (not off on her own), or be the one you're steering.
// What's blown stays blown: the room remembers its heaps and its smothered
// cracks in the save (WORLD_STATE.ash), so coming back through it, the way
// you made is still there.
//
// ASH STORMS (`ashStorm: { every: 34, lasts: 9 }` on a room). Now and then the
// wind gets up and the ash comes down so thick you can see only a little way
// round you; then it clears. The old road's markers (props with `marker:
// true`, cairns with a red rag) still show through it. When a storm clears,
// every heap that has been blown is laid again where the room started it
// (never on anyone), but cracks already smothered stay smothered.
//
// CAUGHT IN THE OPEN (draft, 30 Nov 2026: `ashStorm: { ..., drive: true }`, or `drive: { hurt: 0.08 }`).
// Only in a room that asks for it; every other storm is as it was. When the storm is at its thickest, whoever
// you're steering had better be in the lee of one of the road's cairns (a `marker`, or a prop with `lee: true`:
// on or next to its tiles). Anyone out in the open is knocked flat and driven back to the last cairn they
// sheltered at (the way in, if none yet), and it hurts (`hurt`, a share of max HP, never below 1). An ember
// Bramble is carrying goes out if he's in the open too. The storm's rise (the ash thickening, the sight closing
// in) is the warning: run for a cairn. So in these rooms the cairns are the safe stones, and the calm between two
// storms is the clock.
//
// And everywhere on the Ash Road: ash falling slowly, embers lifting out of
// the cracks, and the cracks glowing (drawn live over the room's picture).

const GUST_TILES = 6;
const GUST_SECONDS = 0.55;
// (draft, 29 Nov 2026) How long the wind goes on blowing down the gust's path after its head arrives,
// fading (it used to be gone in half a second, and pale on the pale ash: nobody saw it).
const GUST_LINGER = 1.2;
const TEXT = 'interactions/ashroad.txt';
const STORM_RISE = 2.5;
const STORM_FALL = 3;
const STORM_SIGHT = 34;
// (draft, 30 Nov 2026) Caught in the open: the share of max HP it costs (a room's `drive.hurt` can change it).
const DRIVE_HURT = 0.08;

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export class AshRoad {
  constructor(scene) {
    this.scene = scene;
    this.room = scene.room;
    this.data = scene.roomData;
    this.time = 0;
    this.gusts = [];
    this.landings = [];
    // The props each data entry made (Room builds allProps from data.props, in order).
    this.heaps = [];
    this.buried = [];
    this.markers = [];
    (this.data.props ?? []).forEach((info, i) => {
      const prop = this.room.allProps[i];
      if (!prop) return;
      if (info.heap) {
        prop.heap = true;
        prop.size = info.heap;
        prop.homeSize = info.heap;
        prop.homeAt = { x: prop.x, y: prop.y };
        prop.baseLook = this.lookFor(info.heap);
        prop.setLook(prop.baseLook);
        this.heaps.push(prop);
      }
      if (info.ashReset) prop.ashReset = true;
      if (info.buried) { prop.buried = true; this.buried.push(prop); }
      if (info.marker) this.markers.push(prop);
    });
    this.cracks = [];
    this.room.tiles.forEach((row, ty) => [...row].forEach((c, tx) => { if (c === '*') this.cracks.push([tx, ty]); }));
    this.storm = this.data.ashStorm ?? null;
    // (draft, 30 Nov 2026) Caught in the open (only where the room asks for it).
    const drive = this.storm?.drive;
    this.drive = drive ? { hurt: DRIVE_HURT, ...(typeof drive === 'object' ? drive : {}) } : null;
    this.lees = (this.data.props ?? []).map((info, i) => ((info.marker || info.lee) ? this.room.allProps[i] : null)).filter(Boolean);
    this.lastLee = {};
    this.driven = 0;
    this.restore();
    this.refreshBuried();
  }

  lookFor(size) {
    return size >= 3 ? 'ar_drift_big' : size === 2 ? 'ar_drift_mid' : 'ar_drift';
  }

  // --- The save ---
  get saved() {
    WORLD_STATE.ash ??= {};
    return WORLD_STATE.ash[this.data.id] ?? null;
  }

  remember() {
    WORLD_STATE.ash ??= {};
    const heaps = {};
    for (const h of this.heaps) heaps[h.key] = h.hidden ? 0 : [h.x / T, h.y / T, h.size];
    const smothered = this.cracks.filter(([tx, ty]) => this.room.bridged.has(`${tx},${ty}`)).map(([tx, ty]) => `${tx},${ty}`);
    WORLD_STATE.ash[this.data.id] = { heaps, smothered };
  }

  restore() {
    const saved = this.saved;
    if (!saved) return;
    for (const at of saved.smothered ?? []) this.room.bridged.add(at);
    for (const h of this.heaps) {
      const s = saved.heaps?.[h.key];
      if (s === undefined) continue;
      if (s === 0) { h.hidden = true; h.size = 0; continue; }
      h.moveToTile(s[0], s[1]);
      this.setSize(h, s[2]);
    }
  }

  setSize(heap, size) {
    heap.size = size;
    heap.hidden = size <= 0;
    if (size > 0) heap.setLook(this.lookFor(size));
  }

  // Something buried under a heap shows once no heap sits on its tile.
  refreshBuried() {
    for (const prop of this.buried) {
      const under = this.heaps.some((h) => !h.hidden && h.x === prop.x && h.y === prop.y);
      prop.hidden = under || Boolean(prop.goneForGood);
    }
    // (draft, 27 Nov 2026) A heap with something under it shows a corner of it poking out, and glints
    // (treasureGlint.js), so it stands out from the plain ash.
    for (const h of this.heaps) {
      const item = h.hidden ? null : this.buried.find((p) => p.x === h.x && p.y === h.y && !p.goneForGood && (p.gold || p.gives));
      h.setLook(h.look);
      h.treasure = null;
      if (!item) continue;
      const poke = pokingOut(h.sprite, item.sprite, `${h.look}|${item.look}`);
      if (!poke) continue;
      h.sprite = poke.canvas;
      h.treasure = poke;
    }
  }

  isCrack(tx, ty) {
    return this.room.tileAt(tx, ty) === '*' && !this.room.bridged.has(`${tx},${ty}`);
  }

  heapAt(tx, ty) {
    return this.heaps.find((h) => !h.hidden && h.x === tx * T && h.y === ty * T) ?? null;
  }

  // Someone standing on (tx, ty): the one you steer, a friend waiting where you left them, the
  // monsters. (Not the friends trailing behind you: the wind goes round them, and so does the ash.)
  bodyAt(tx, ty) {
    const scene = this.scene;
    const bodies = [scene.player, ...(scene.others ?? []), ...(scene.npcs ?? [])];
    return bodies.some((b) => b && Math.floor(b.x / T) === tx && Math.floor((b.y - 1) / T) === ty);
  }

  // Whether the gust can run on into (tx, ty) (a crack it can always cross: the wind goes over it).
  open(tx, ty) {
    const room = this.room;
    if (this.room.tileAt(tx, ty) === null) return false;
    if (this.isCrack(tx, ty)) return true;
    if (room.isSolidTile(tx, ty) || room.raiseAt(tx, ty) > 0) return false;
    if ((room.doors ?? []).some((d) => tx >= d.x && tx < d.x + (d.w ?? 1) && ty >= d.y && ty < d.y + (d.h ?? 1))) return false;
    const box = [tx * T + 1, ty * T + 1, (tx + 1) * T - 1, (ty + 1) * T - 1];
    if (room.props.some((p) => !p.walkable && !p.heap && !p.hidden && p.overlaps(...box))) return false;
    return !this.bodyAt(tx, ty);
  }

  // Whether Ves can give it a gust from here (and if not, the words for why).
  whyNot() {
    const scene = this.scene;
    if (scene.player.skin === 'vesper') return null;
    if (scene.player.skin === 'bramble') return 'heap_bramble';
    if (!inParty('vesper')) return 'heap_no_ves';
    if (scene.isSplitOff?.('vesper')) return 'heap_ves_away';
    return null;
  }

  // Z on a heap.
  blow(heap) {
    this.blows = (this.blows ?? 0) + 1;
    const why = this.whyNot();
    this.lastWhy = why;
    if (why) {
      this.scene.textbox.open(textSection(TEXT, why), why === 'heap_bramble' ? 'bramble' : null);
      return;
    }
    const [dx, dy] = DIRS[this.scene.player.facing] ?? [0, 1];
    let tx = heap.x / T;
    let ty = heap.y / T;
    // Something right behind it: the ash only packs tighter.
    if (!this.open(tx + dx, ty + dy)) {
      this.lastWhy = `stuck ${tx + dx},${ty + dy}`;
      sfx('push');
      this.scene.textbox.open(textSection(TEXT, 'heap_stuck'));
      return;
    }
    let carried = 0;
    const scooped = [];
    const filled = [];
    const path = [[tx, ty]];
    let steps = 0;
    const take = (x, y) => {
      const h = this.heapAt(x, y);
      if (h) { carried += h.size; scooped.push(h); this.setSize(h, 0); }
    };
    take(tx, ty);
    // (draft, 24 Nov 2026) On the High Downs the wind carries a gust further, or stops it short (downs.js).
    const reach = this.scene.downs?.gustReach?.(dx, dy, GUST_TILES) ?? GUST_TILES;
    while (steps < reach) {
      const nx = tx + dx;
      const ny = ty + dy;
      if (!this.open(nx, ny)) break;
      tx = nx;
      ty = ny;
      steps++;
      path.push([tx, ty]);
      take(tx, ty);
      if (carried > 0 && this.isCrack(tx, ty)) {
        this.room.bridged.add(`${tx},${ty}`);
        filled.push([tx, ty]);
        carried--;
      }
    }
    // The ash still in the wind comes down where it stops (back a tile if it stopped on a crack it couldn't fill).
    while (carried > 0 && path.length > 1 && this.isCrack(tx, ty)) {
      path.pop();
      [tx, ty] = path[path.length - 1];
    }
    if (carried > 0) {
      const lander = scooped[0];
      lander.moveToTile(tx, ty);
      this.setSize(lander, carried);
      this.landings.push({ heap: lander, t: 0 });
    }
    sfx('whoosh');
    if (filled.length) setTimeout(() => sfx('ember'), 260);
    this.gusts.push({ path, dx, dy, t: 0, filled });
    this.refreshBuried();
    this.remember();
  }

  // The wind post: everything back as the room starts it.
  reset(prop) {
    for (const h of this.heaps) {
      h.moveToTile(h.homeAt.x / T, h.homeAt.y / T);
      this.setSize(h, h.homeSize);
    }
    for (const [tx, ty] of this.cracks) this.room.bridged.delete(`${tx},${ty}`);
    const scene = this.scene;
    const p = scene.player;
    const onCrack = this.isCrack(Math.floor(p.x / T), Math.floor((p.y - 1) / T)) || this.heapAt(Math.floor(p.x / T), Math.floor((p.y - 1) / T));
    if (onCrack) {
      scene.rejoin?.();
      p.x = scene.arrival.x * T + T / 2;
      p.y = (scene.arrival.y + 1) * T;
      p.ground = 0;
    }
    scene.unstick?.();
    for (const f of scene.followers ?? []) f.warpTo(scene.player.x, scene.player.y);
    sfx('whoosh');
    this.refreshBuried();
    this.remember();
    if (prop?.text) scene.textbox.open(textSection(scene.roomData.textFile, `${prop.text}_reset`));
  }

  // For the play harness (tools/preview.html): the heaps and the smothered cracks.
  describe() {
    const heaps = this.heaps.filter((h) => !h.hidden).map((h) => `${h.x / T},${h.y / T}x${h.size}`).join(' ');
    const smothered = this.cracks.filter(([tx, ty]) => this.room.bridged.has(`${tx},${ty}`)).map(([tx, ty]) => `${tx},${ty}`).join(' ');
    return `heaps ${heaps} | smothered ${smothered}${this.storm ? ` | storm ${this.stormLevel().toFixed(2)}` : ''}${this.drive ? ` | driven ${this.driven}` : ''}${this.lastWhy ? ` | said ${this.lastWhy}` : ''} | blows ${this.blows ?? 0}`;
  }

  // --- Storms ---
  stormLevel() {
    if (!this.storm) return 0;
    const every = this.storm.every ?? 34;
    const lasts = this.storm.lasts ?? 9;
    const t = (this.time + (this.storm.offset ?? 0)) % every;
    const start = every - lasts;
    if (t < start) return 0;
    const into = t - start;
    if (into < STORM_RISE) return into / STORM_RISE;
    if (into > lasts - STORM_FALL) return Math.max(0, (lasts - into) / STORM_FALL);
    return 1;
  }

  // When a storm clears, every heap is laid again where the room starts it (and a heap blown
  // somewhere else is gone from there): never onto anyone, and never where a heap already lies.
  relay() {
    let changed = false;
    for (const h of this.heaps) {
      const home = h.homeAt;
      if (!h.hidden && h.x === home.x && h.y === home.y && h.size === h.homeSize) continue;
      if (this.bodyAt(home.x / T, home.y / T)) continue;
      if (this.heaps.some((o) => o !== h && !o.hidden && o.x === home.x && o.y === home.y)) continue;
      h.moveToTile(home.x / T, home.y / T);
      this.setSize(h, h.homeSize);
      changed = true;
    }
    if (changed) { this.refreshBuried(); this.remember(); }
    // (draft, 29 Nov 2026, P2) `ashStorm: { said: 'section' }`: words said the first time ever a storm lays the
    // ash back (from the room's own text file), so you know what the storm did.
    const said = this.storm?.said;
    if (changed && said && !this.scene.cutscene) {
      WORLD_STATE.stormSaid ??= [];
      if (!WORLD_STATE.stormSaid.includes(`${this.data.id}:${said}`)) {
        WORLD_STATE.stormSaid.push(`${this.data.id}:${said}`);
        this.scene.textbox.open(textSection(this.data.textFile, said));
      }
    }
  }

  update(dt) {
    // (draft, 30 Nov 2026) Where a storm can catch you (`drive`), its clock stands still while you read or a scene
    // plays, as the ember lands' vents do: words never cost you the calm. (Every other storm runs as it always has.)
    if (!(this.drive && (this.scene.cutscene || this.scene.textbox?.isOpen))) this.time += dt;
    for (const g of this.gusts) g.t += dt;
    this.gusts = this.gusts.filter((g) => g.t < GUST_SECONDS + GUST_LINGER);
    for (const l of this.landings) l.t += dt;
    this.landings = this.landings.filter((l) => l.t < GUST_SECONDS + 0.3);
    const level = this.stormLevel();
    if (this.storm && this.lastLevel > 0.5 && level <= 0.5 && level < this.lastLevel) this.relay();
    this.lastLevel = level;
    if (this.drive) this.updateDrive(level);
  }

  // --- Caught in the open (draft, 30 Nov 2026) ---
  // Whether tile (tx, ty) is in the lee of a cairn: on or next to its tiles.
  inLee(tx, ty, slack = 1) {
    return this.lees.some((m) => {
      if (m.hidden) return false;
      const x0 = Math.floor(m.x / T);
      const x1 = Math.floor((m.x + Math.max(T, m.width ?? T) - 1) / T);
      const y = Math.floor(m.y / T);
      return tx >= x0 - slack && tx <= x1 + slack && ty >= y - slack && ty <= y + slack;
    });
  }

  stormIndex() {
    return Math.floor((this.time + (this.storm.offset ?? 0)) / (this.storm.every ?? 34));
  }

  updateDrive(level) {
    const scene = this.scene;
    const p = scene.player;
    if (!p) return;
    const who = p.skin ?? 'hero';
    const [tx, ty] = [Math.floor(p.x / T), Math.floor((p.y - 1) / T)];
    if (!p.isAirborne && this.inLee(tx, ty)) this.lastLee[who] = { x: tx, y: ty };
    // Armed once the storm is at its thickest; it strikes then (or, if you were reading, as soon as you've read,
    // while it's still thick).
    const n = this.stormIndex();
    if (level >= 1) this.armed = n;
    if (this.armed !== n || this.struck === n || level <= 0.5) return;
    if (scene.cutscene || scene.textbox?.isOpen || scene.doorway) return;
    this.struck = n;
    // Bramble's ember, if he's out in the open.
    const embers = scene.embers;
    if (embers?.carrying) {
      const br = embers.bramble();
      // (Trailing behind you he can't always be right up against it: a tile more of slack for him then.)
      if (br && !this.inLee(Math.floor(br.x / T), Math.floor((br.y - 1) / T), br.away ? 1 : 2)) embers.goOut(br);
    }
    if (p.isAirborne ? false : this.inLee(tx, ty)) return;
    this.driveBack(who);
  }

  driveBack(who) {
    const scene = this.scene;
    const p = scene.player;
    this.driven++;
    const id = who === 'vesper' || who === 'bramble' ? who : 'hero';
    const before = id === 'hero' ? heroHp() : memberHp(id);
    const cut = (max) => Math.ceil(max * this.drive.hurt);
    if (id === 'hero') setHeroHp(Math.max(1, before - cut(heroMaxHp())));
    else setMemberHp(id, Math.max(1, before - cut(memberMaxHp(id))));
    const after = id === 'hero' ? heroHp() : memberHp(id);
    scene.showHurt?.([{ id, n: before - after }], 'storm');
    scene.shakeCamera?.(3, 0.3);
    sfx('headwind');
    // (Steered off on their own before they ever sheltered: back to wherever the party last sheltered.)
    const back = this.lastLee[who] ?? this.lastLee.hero ?? Object.values(this.lastLee)[0] ?? { x: scene.arrival?.x ?? 1, y: scene.arrival?.y ?? 1 };
    p.x = back.x * T + T / 2;
    p.y = (back.y + 1) * T - 1;
    p.z = 0;
    p.velocityZ = 0;
    p.ground = this.room.raiseAt(back.x, back.y) ?? 0;
    scene.unstick?.();
    if (!scene.others?.length) for (const f of scene.followers ?? []) f.warpTo(p.x, p.y, p.ground);
    // The first time ever, a line saying what happened (the room's own text file, or the road's).
    WORLD_STATE.stormSaid ??= [];
    if (!WORLD_STATE.stormSaid.includes('caught_in_open')) {
      WORLD_STATE.stormSaid.push('caught_in_open');
      scene.textbox.open(textSection(TEXT, 'storm_caught'));
    }
  }

  // --- Drawing ---
  // Smothered cracks: grey ash packed into the split, cooling at the edges.
  drawFloor(ctx) {
    const cam = this.scene.camera;
    for (const [tx, ty] of this.cracks) {
      if (!this.room.bridged.has(`${tx},${ty}`)) continue;
      const x = tx * T - cam.x;
      const y = ty * T - cam.y;
      if (x < -T || y < -T || x > W || y > H) continue;
      // Ash packed into the split: soft grey strokes over it, each row a different length, so it
      // reads as a filled seam and never as a square.
      for (let row = 0; row < T; row++) {
        const left = 2 + Math.floor(hash(tx * 13 + row + ty * 7) * 4);
        const right = T - 2 - Math.floor(hash(tx * 17 + row * 3 + ty) * 4);
        ctx.fillStyle = row % 3 === 0 ? '#9a958e' : row % 3 === 1 ? '#8a8680' : '#7c7873';
        ctx.fillRect(x + left, y + row, right - left, 1);
      }
      // A last red thread at one edge, going out.
      if (hash(tx * 7 + ty) < 0.5) { ctx.fillStyle = '#7a2a10'; ctx.fillRect(x + 2, y + 6 + Math.floor(hash(tx + ty * 3) * 6), 1, 2); }
    }
  }

  // The glow of the open cracks, the gusts, and the ash coming down.
  drawGlow(ctx) {
    const cam = this.scene.camera;
    const t = this.time;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [tx, ty] of this.cracks) {
      if (this.room.bridged.has(`${tx},${ty}`)) continue;
      const x = tx * T + T / 2 - cam.x;
      const y = ty * T + T / 2 - cam.y;
      if (x < -30 || y < -30 || x > W + 30 || y > H + 30) continue;
      const breathe = 0.65 + 0.35 * Math.sin(t * 1.6 + tx * 0.9 + ty * 1.3);
      const g = ctx.createRadialGradient(x, y, 1, x, y, 15);
      g.addColorStop(0, `rgba(255, 130, 40, ${0.34 * breathe})`);
      g.addColorStop(1, 'rgba(255, 90, 20, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 15, y - 15, 30, 30);
    }
    ctx.restore();
    // (draft, 27 Nov 2026) The glint on a heap with something under it.
    for (const h of this.heaps) {
      if (h.hidden || !h.treasure) continue;
      const left = h.x + Math.floor((h.width - h.sprite.width) / 2) - cam.x;
      const top = h.y + T - h.sprite.height - cam.y;
      drawGlint(ctx, left + h.treasure.glintX, top + h.treasure.glintY, t, h.x + h.y);
    }
    this.drawEmbers(ctx, cam, t);
    this.drawGusts(ctx, cam);
  }

  drawEmbers(ctx, cam, t) {
    // Out of the cracks: a spark lifts, wavers, goes out.
    const n = this.cracks.length;
    for (let i = 0; i < Math.min(n * 2, 40); i++) {
      const [tx, ty] = this.cracks[i % n];
      if (this.room.bridged.has(`${tx},${ty}`)) continue;
      const period = 3 + hash(i + 5) * 3;
      const life = ((t + hash(i) * period) % period) / period;
      if (life > 0.8) continue;
      const x = tx * T + 3 + hash(i + 11) * 10 + Math.sin(t * 2 + i) * 3 * life - cam.x;
      const y = ty * T + 8 - life * 34 - cam.y;
      ctx.fillStyle = life < 0.4 ? '#ffc060' : life < 0.65 ? '#ff7a2a' : '#8a3010';
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  }

  drawGusts(ctx, cam) {
    for (const g of this.gusts) {
      const p = Math.min(1, g.t / GUST_SECONDS);
      const fade = g.t > GUST_SECONDS ? Math.max(0, 1 - (g.t - GUST_SECONDS) / GUST_LINGER) : 1;
      const [sx, sy] = g.path[0];
      const [ex, ey] = g.path[g.path.length - 1];
      const len = Math.max(1, g.path.length - 1);
      const headX = (sx + (ex - sx) * p) * T + T / 2;
      const headY = (sy + (ey - sy) * p) * T + T / 2;
      // (draft, 29 Nov 2026) The wind made plain: streaks racing along the path behind the head, each a
      // bright line with a dark edge under it (so it shows on pale ash as well as dark), waving across the
      // path; clots of ash tumbling along with them, and a swirl of ash at the head. They keep running down
      // the path for a moment after the head arrives, thinning out.
      const ux = Math.sign(ex - sx), uy = Math.sign(ey - sy);
      const pathPx = len * T;
      for (let i = 0; i < 34; i++) {
        const speed = 1.4 + hash(i + 7) * 1.2; // path lengths a second
        const along = ((hash(i + g.path.length * 3) + g.t * speed * (T * 6) / pathPx) % 1) * p;
        const across = (hash(i + 40) - 0.5) * 16 + Math.sin(g.t * 9 + i * 1.7) * 2;
        const cx = (sx + (ex - sx) * along) * T + T / 2 + (uy ? across : 0) - cam.x;
        const cy = (sy + (ey - sy) * along) * T + T / 2 + (ux ? across : 0) - cam.y;
        const a = fade * (0.5 + 0.5 * hash(i + 90)) * Math.min(1, along * pathPx / 12);
        if (a <= 0.02) continue;
        const L = 5 + Math.floor(hash(i + 60) * 7);
        const x = Math.round(cx - ux * L), y = Math.round(cy - uy * L);
        const w = ux ? L : 1, h = uy ? L : 1;
        ctx.fillStyle = `rgba(46, 40, 38, ${0.4 * a})`;
        ctx.fillRect(x + (uy ? 1 : 0), y + (ux ? 1 : 0), w, h);
        ctx.fillStyle = `rgba(246, 242, 232, ${0.95 * a})`;
        ctx.fillRect(x, y, w, h);
        if (i % 3 === 0) {
          // A clot of ash carried along, tumbling.
          const tumble = Math.sin(g.t * 14 + i) * 2;
          const bx = Math.round(cx + (uy ? tumble : 0)), by = Math.round(cy + (ux ? tumble : 0) - 1);
          ctx.fillStyle = `rgba(70, 64, 60, ${0.75 * a})`;
          ctx.fillRect(bx - 1, by - 1, 3, 3);
          ctx.fillStyle = `rgba(200, 194, 184, ${0.8 * a})`;
          ctx.fillRect(bx - 1, by - 1, 1, 1);
        }
      }
      // The head: a swirl of ash and wind, spinning as it goes.
      if (g.t < GUST_SECONDS + 0.25) {
        const hx = headX - cam.x, hy = headY - cam.y;
        for (let k = 0; k < 10; k++) {
          const ang = g.t * 16 + k * (Math.PI * 2 / 10);
          const r = 4 + (k % 3) * 2;
          const px = Math.round(hx + Math.cos(ang) * r), py = Math.round(hy + Math.sin(ang) * r * 0.6);
          ctx.fillStyle = k % 2 ? `rgba(60, 54, 50, ${0.7 * fade})` : `rgba(240, 236, 226, ${0.9 * fade})`;
          ctx.fillRect(px - 1, py - 1, 2, 2);
        }
      }
      // A flash of sparks where a crack was filled.
      for (const [fx, fy] of g.filled) {
        const age = g.t - (Math.abs(fx - sx) + Math.abs(fy - sy)) / len * GUST_SECONDS;
        if (age < 0 || age > 0.6) continue;
        for (let k = 0; k < 6; k++) {
          const a = hash(k + fx * 3 + fy) * Math.PI * 2;
          const r = age * 30;
          ctx.fillStyle = age < 0.3 ? '#ffd070' : '#ff7a2a';
          ctx.fillRect(Math.round(fx * T + T / 2 + Math.cos(a) * r - cam.x), Math.round(fy * T + T / 2 + Math.sin(a) * r * 0.6 - 4 * age * 10 - cam.y), 1, 1);
        }
      }
    }
  }

  // Ash falling (always), and the storm's wall of it with a little sight round you.
  drawOver(ctx) {
    const t = this.time;
    const level = this.stormLevel();
    const wind = 6 + level * 70;
    // (draft) A room with an ash `weather` (ashWeather.js) draws its own falling ash and driven streaks.
    const own = Boolean(this.scene.ashWeather);
    const count = own ? 0 : 46 + Math.round(level * 160);
    for (let i = 0; i < count; i++) {
      const speed = 9 + hash(i) * 10 + level * 30;
      const y = ((hash(i + 100) * (H + 20) + t * speed) % (H + 20)) - 10;
      const x = ((hash(i + 200) * (W + 60) + t * wind + Math.sin(t * 0.8 + i) * 6) % (W + 60)) - 30;
      const big = hash(i + 300) < 0.25;
      ctx.fillStyle = big ? 'rgba(206, 202, 194, 0.75)' : 'rgba(170, 166, 160, 0.6)';
      ctx.fillRect(Math.round(x), Math.round(y), big ? 2 : 1, 1);
    }
    if (level <= 0) return;
    const cam = this.scene.camera;
    const px = this.scene.player.x - cam.x;
    const py = this.scene.player.y - 8 - cam.y;
    const sight = STORM_SIGHT + (1 - level) * 160;
    const g = ctx.createRadialGradient(px, py, sight * 0.45, px, py, sight);
    // (draft) Under an ash `weather` its own textured storm haze is already over the room: the wall goes a little thinner.
    const thick = (own ? 0.72 : 0.9) * level;
    g.addColorStop(0, 'rgba(120, 116, 110, 0)');
    g.addColorStop(1, `rgba(120, 116, 110, ${thick})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Streaks of driven ash across the whole view.
    for (let i = 0; i < (own ? 0 : 70); i++) {
      const y = (hash(i + 500) * H + Math.sin(t + i) * 4) | 0;
      const x = ((hash(i + 600) * (W + 80) + t * (180 + hash(i + 700) * 120)) % (W + 80)) - 40;
      ctx.fillStyle = `rgba(190, 186, 180, ${0.35 * level})`;
      ctx.fillRect(Math.round(x), y, 6 + Math.round(hash(i + 800) * 8), 1);
    }
    // (draft, 30 Nov 2026) Caught in the open: the still air in each cairn's lee shows through the storm as a
    // clearer patch with the ash streaming round it, so you can see where to run.
    if (this.drive) {
      for (const m of this.lees) {
        if (m.hidden) continue;
        const cx = m.x + Math.max(T, m.width ?? T) / 2 - cam.x;
        const cy = m.y + T / 2 - cam.y;
        if (cx < -40 || cy < -40 || cx > W + 40 || cy > H + 40) continue;
        const r = T * 1.6;
        const lee = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
        lee.addColorStop(0, `rgba(226, 220, 206, ${0.5 * level})`);
        lee.addColorStop(0.7, `rgba(220, 214, 200, ${0.3 * level})`);
        lee.addColorStop(1, 'rgba(214, 208, 196, 0)');
        ctx.fillStyle = lee;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        // The ash going round it.
        // (A dark edge under each streak, so the ring shows on the pale storm.)
        for (let k = 0; k < 16; k++) {
          const a = t * 2.4 + k * (Math.PI * 2 / 16);
          const px = Math.round(cx + Math.cos(a) * r);
          const py = Math.round(cy + 4 + Math.sin(a) * r * 0.62);
          ctx.fillStyle = `rgba(46, 40, 38, ${0.5 * level})`;
          ctx.fillRect(px, py + 1, 3, 1);
          ctx.fillStyle = `rgba(246, 242, 232, ${0.85 * level})`;
          ctx.fillRect(px, py, 3, 1);
        }
      }
    }
    // The road's markers still show through it.
    for (const m of this.markers) {
      if (m.hidden) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, 0.4 + 0.6 * level);
      m.draw(ctx, cam);
      ctx.restore();
    }
  }
}

// A room on the Ash Road gets this (anywhere else, nothing).
export function makeAshRoad(scene) {
  // (draft, 22 Nov 2026) Hearth too, out of doors: the ash still comes down on the town.
  const hearthOut = scene.roomData.area === 'hearth' && !scene.roomData.indoors;
  return scene.roomData.area === 'ashroad' || hearthOut ? new AshRoad(scene) : null;
}
