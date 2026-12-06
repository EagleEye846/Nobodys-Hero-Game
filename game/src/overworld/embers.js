import { TILE_SIZE as T, SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import { textSection, textFile, turnSection } from '../engine/textLoader.js';
import { inParty } from '../characters/party.js';

// EMBERS AND HEAT (Chapter 6, taught in the buried woods; area 5 uses it again). (draft)
//
// Bramble doesn't feel heat (nobody knows why; he says his hands are "always
// cold"). Out in the ash the old fire is still alive in places: stumps that
// have smouldered for a hundred years, and the cracks in the ground.
//
// Z on a smouldering stump (`emberSource: true`) and Bramble picks up an ember
// in his bare hands. It COOLS AS HE WALKS: it lasts `reach` tiles of walking
// (the room's `embers: { reach }`, default 10), going from yellow to orange to
// a dull red to grey, and then it's out. It WARMS AGAIN, right up, whenever he
// is next to anything still burning: an open hot crack (`*`, not one smothered
// with ash), a smouldering stump, a brazier you've lit, a hedge on fire.
// Nothing else about it: it never cools standing still.
//
// What it's for, Z with the ember:
//   - a dead brazier (`brazier: true`, or `brazier: 'name'` to flip that switch
//     on when it's lit, so a gate with `opensWith: ['name']` opens). A lit
//     brazier stays lit (the room remembers) and is somewhere to warm the ember
//     from then on: light them in a line to carry fire further than one ember
//     can go. A brazier with a heap of ash on it (ashRoad.js) can't be lit till
//     Ves blows the heap off; a heap blown or laid onto a lit brazier puts it
//     out (its switch goes off again).
//   - a hedge of dead brambles, a rope, anything dry (`burns: true`; with
//     `burns: 'name'` it flips that switch when it's gone). It catches, the fire
//     runs along every touching `burns` prop (a whole hedge from one end), and
//     it's gone for good. Optional `scorch: 'sprite'`: what's left on the floor.
//
// Who carries it: Bramble, trailing you or steered with E. Z as the hero with
// Bramble at your back uses the ember he's holding; if he's off on his own,
// the fire's with him. Without Bramble in the party, nobody can pick one up.
// The ember doesn't go through doors (it goes out in the draught).
//
//   room:  embers: { reach: 10 }   (and `handAfter: '<scene>'`: he's holding one when that scene ends)
//   props: { sprite: 'aw_smoulder_stump', x, y, emberSource: true, text: 'smoulder_stump' }
//          { sprite: 'aw_brazier', x, y, brazier: 'east', text: 'brazier' }
//          { sprite: 'aw_dead_brambles', x, y, burns: true, text: 'dead_brambles' }
//
// (draft, 30 Nov 2026) THE FUSE, only where a room asks for it (`embers: { reach, fuse: 9 }`): up in the open
// the draught eats at the coal even while he stands, and from full it's out in `fuse` seconds on top of the walk.
// So a relay there is a run, fire to fire. Every other room's ember is as it was (never cools standing still).
//
// Every word is in text/interactions/embers.txt (a room can override any
// section in its own text file, the room's file is looked in first).

const TEXT = 'interactions/embers.txt';
const BURN_SECONDS = 1.3;
const SPREAD_SECONDS = 0.28;
const BRAMBLE = 'bramble';

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// The ember's colour as it cools: white-yellow, orange, red, a dull brown-red, grey.
function emberColor(heat) {
  if (heat > 0.75) return ['#fff0a0', '#ffc04a'];
  if (heat > 0.5) return ['#ffc04a', '#e0601a'];
  if (heat > 0.28) return ['#e0601a', '#a8340e'];
  if (heat > 0.1) return ['#8a2a0c', '#5a1e0c'];
  return ['#5a2a1a', '#4a4440'];
}

export class Embers {
  constructor(scene) {
    this.scene = scene;
    this.room = scene.room;
    this.data = scene.roomData;
    this.reach = this.data.embers?.reach ?? 10;
    this.fuse = this.data.embers?.fuse ?? null;
    this.time = 0;
    this.heat = 0;
    this.carrying = false;
    this.last = null;
    this.puffs = [];
    this.sources = [];
    this.braziers = [];
    this.burnables = [];
    (this.data.props ?? []).forEach((info, i) => {
      const prop = this.room.allProps[i];
      if (!prop) return;
      if (info.emberSource) { prop.emberSource = true; this.sources.push(prop); }
      if (info.brazier) {
        prop.brazier = true;
        prop.brazierLever = typeof info.brazier === 'string' ? info.brazier : null;
        prop.litLook = info.litLook ?? `${info.sprite}_lit`;
        prop.litAnimation = info.litAnimation ?? `${info.sprite}_lit`;
        this.braziers.push(prop);
      }
      if (info.burns) {
        prop.burns = true;
        prop.burnLever = typeof info.burns === 'string' ? info.burns : null;
        prop.scorchLook = info.scorch ?? null;
        this.burnables.push(prop);
      }
    });
    this.cracks = [];
    this.room.tiles.forEach((row, ty) => [...row].forEach((c, tx) => { if (c === '*') this.cracks.push([tx, ty]); }));
    this.restore();
  }

  // --- The save: which braziers are lit and what has burnt ---
  remember() {
    WORLD_STATE.embers ??= {};
    WORLD_STATE.embers[this.data.id] = {
      lit: this.braziers.filter((b) => b.lit).map((b) => b.key),
      burnt: this.burnables.filter((b) => b.burnt).map((b) => b.key),
    };
  }

  restore() {
    const saved = WORLD_STATE.embers?.[this.data.id];
    if (!saved) return;
    for (const b of this.braziers) if (saved.lit?.includes(b.key)) this.setLit(b, true, true);
    for (const b of this.burnables) if (saved.burnt?.includes(b.key)) this.burnAway(b, true);
  }

  // --- Who has it ---
  // Bramble's body: the one you steer, the one waiting, or the one trailing you.
  bramble() {
    // (4 Dec 2026, Patrick: "the ember just floating") The Bramble you can see wins: you steering him, then him
    // trailing you, and only then one waiting where you left him. A waiting body was found first before, so a
    // stale one left in the room held the ember in mid-air while he walked along behind you.
    // `ground`/`shownGround` ride along so the coal goes up a block with him.
    const scene = this.scene;
    const at = (b, body, away) => ({ x: b.x, y: b.y, ground: b.ground, shownGround: b.shownGround, body, away });
    if (scene.player?.skin === BRAMBLE) return at(scene.player, scene.player, false);
    const f = (scene.followers ?? []).find((fl) => fl.id === BRAMBLE && !fl.hidden);
    if (f) return at(f, null, false);
    const body = (scene.others ?? []).find((b) => b?.skin === BRAMBLE && !b.hidden);
    return body ? at(body, body, true) : null;
  }

  tileOf(at) {
    return [Math.floor(at.x / T), Math.floor((at.y - 1) / T)];
  }

  heapOn(prop) {
    const ash = this.scene.ash;
    return ash ? ash.heapAt(prop.x / T, prop.y / T) : null;
  }

  isOpenCrack(tx, ty) {
    return this.room.tileAt(tx, ty) === '*' && !this.room.bridged.has(`${tx},${ty}`);
  }

  // Something still burning on or next to tile (tx, ty).
  warmAt(tx, ty) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (this.isOpenCrack(tx + dx, ty + dy)) return true;
    const near = (p) => {
      const px0 = Math.floor(p.x / T);
      const px1 = Math.floor((p.x + p.width - 1) / T);
      const py = Math.floor(p.y / T);
      // A fire you can stand beside warms from two tiles off (a crack, only from one).
      return tx >= px0 - 2 && tx <= px1 + 2 && Math.abs(ty - py) <= 2;
    };
    if (this.sources.some((s) => !s.hidden && !this.heapOn(s) && near(s))) return true;
    if (this.braziers.some((b) => b.lit && near(b))) return true;
    return this.burnables.some((b) => b.burning != null && !b.burnt && near(b));
  }

  // Whether a prop is within reach of the ember (Bramble next to it, or you, with him at your back).
  reaches(prop, br) {
    const [tx, ty] = this.tileOf(br);
    const px0 = Math.floor(prop.x / T) - 1;
    const px1 = Math.floor((prop.x + prop.width - 1) / T) + 1;
    const py = Math.floor(prop.y / T);
    return tx >= px0 && tx <= px1 && Math.abs(ty - py) <= 1;
  }

  // Words: the room's own section if it has one, or the shared one.
  fileFor(section) {
    const own = this.data.textFile ? textFile(this.data.textFile)?.[section] : null;
    return own?.length ? this.data.textFile : TEXT;
  }

  say(section, who = null) {
    this.lastSaid = section;
    const file = this.fileFor(section);
    this.scene.textbox.open(textSection(file, section), who);
    // Ves and Bramble can answer it ([section_ves], [section_bramble]), as with anything you look at.
    this.scene.queueAnswers?.(file, section);
  }

  handles(prop) {
    return Boolean(prop && (prop.emberSource || prop.brazier || prop.burns));
  }

  // --- Z on a stump, a brazier or something dry ---
  use(prop) {
    this.uses = (this.uses ?? 0) + 1;
    const br = this.bramble();
    const heap = this.heapOn(prop);
    if (heap && this.scene.ash) {
      // Ash on it: that's Ves's job first (the heap takes the press).
      this.scene.ash.blow(heap);
      return;
    }
    if (prop.emberSource) return this.takeEmber(prop, br);
    if (prop.brazier && prop.lit) return this.say(prop.text ? `${prop.text}_lit` : 'brazier_lit');
    if (prop.burns && (prop.burning != null || prop.burnt)) return;
    if (!br) return this.say(inParty(BRAMBLE) ? 'ember_bramble_away' : 'ember_no_bramble');
    if (!this.carrying) return this.say(prop.brazier ? (prop.text ?? 'brazier') : (prop.text ?? 'dead_brambles'));
    if (br.away && this.scene.player.skin !== BRAMBLE) return this.say('ember_bramble_away');
    if (!this.reaches(prop, br) && this.scene.player.skin === BRAMBLE) return this.say('ember_too_far');
    // Lit.
    if (prop.brazier) {
      this.setLit(prop, true);
      sfx('flare');
      this.burst(prop, 14);
      this.say('brazier_catches');
    } else {
      this.ignite(prop);
      sfx('fireside');
      this.say(prop.text ? `${prop.text}_catches` : 'brambles_catch');
    }
    this.remember();
  }

  takeEmber(prop, br) {
    if (!inParty(BRAMBLE)) return this.say('stump_no_bramble');
    if (!br || (br.away && this.scene.player.skin !== BRAMBLE)) return this.say('ember_bramble_away');
    const had = this.carrying;
    this.carrying = true;
    this.heat = 1;
    this.last = { x: br.x, y: br.y };
    sfx('ember');
    this.burst(prop, 6);
    this.say(had ? this.warmedSection(prop) : (prop.text ? `${prop.text}_take` : 'ember_take'));
  }

  // (draft, 23 Nov 2026) Warming the ember at a fire that has its own words for it ([clamp_warmed]),
  // taking turns the way a look does ([clamp_warmed 2], then staying on the last); otherwise the usual.
  warmedSection(prop) {
    const own = prop.text ? `${prop.text}_warmed` : null;
    if (!own || !textFile(this.fileFor(own))?.[own]?.length) return 'ember_warmed';
    WORLD_STATE.turns ??= {};
    const key = `${this.data.id}:${own}`;
    const n = (WORLD_STATE.turns[key] ?? 0) + 1;
    WORLD_STATE.turns[key] = n;
    return turnSection(this.fileFor(own), own, n);
  }

  setLit(prop, on, quiet = false) {
    prop.lit = on;
    prop.animation = on ? prop.litAnimation : null;
    prop.setLook(on ? prop.litLook : null);
    prop.glow = on ? [
      { dy: -14, bloom: 18, strength: 0.75, flicker: 1, color: '255, 150, 60' },
      { dy: -6, pool: 58, strength: 0.6, flicker: 0.8, color: '255, 120, 40' },
    ] : undefined;
    if (prop.brazierLever && this.room.isLeverOn(prop.brazierLever) !== on) {
      const { opened } = this.room.flipLever(prop.brazierLever);
      if (!quiet && opened?.length) setTimeout(() => sfx('doorGate'), 450);
    }
  }

  ignite(prop) {
    if (!prop.burns || prop.burnt || prop.burning != null) return;
    prop.burning = 0;
  }

  burnAway(prop, quiet = false) {
    prop.burnt = true;
    prop.burning = null;
    if (prop.scorchLook) {
      prop.setLook(prop.scorchLook);
      prop.walkable = true;
      prop.flat = true;
      prop.text = null;
    } else prop.hidden = true;
    if (prop.burnLever && !this.room.isLeverOn(prop.burnLever)) this.room.flipLever(prop.burnLever);
    if (!quiet) { this.burst(prop, 8); sfx('crumble'); }
  }

  burst(prop, n) {
    for (let i = 0; i < n; i++) {
      this.puffs.push({ x: prop.x + prop.width / 2 + (hash(i + this.time) - 0.5) * prop.width, y: prop.y + 4, vx: (hash(i * 3 + this.time) - 0.5) * 30, vy: -20 - hash(i * 7) * 30, t: 0, life: 0.6 + hash(i * 5) * 0.6, spark: true });
    }
  }

  goOut(br) {
    this.carrying = false;
    this.heat = 0;
    sfx('cough');
    for (let i = 0; i < 7; i++) this.puffs.push({ x: br.x + (hash(i) - 0.5) * 6, y: br.y - 10, vx: (hash(i + 9) - 0.5) * 10, vy: -12 - hash(i + 4) * 10, t: 0, life: 1.2 + hash(i + 2), spark: false });
    // Said once a room; after that the puff of smoke says it.
    if (!this.toldOut && !this.scene.cutscene) {
      this.toldOut = true;
      this.say('ember_out');
    }
  }

  // For the play harness (tools/preview.html).
  describe() {
    const lit = this.braziers.filter((b) => b.lit).map((b) => `${b.x / T},${b.y / T}`).join(' ');
    const burnt = this.burnables.filter((b) => b.burnt).map((b) => `${b.x / T},${b.y / T}`).join(' ');
    return `ember ${this.carrying ? this.heat.toFixed(2) : 'none'} | lit ${lit} | burnt ${burnt}${this.lastSaid ? ` | said ${this.lastSaid}` : ''}`;
  }

  update(dt) {
    this.time += dt;
    this.dt = dt;
    for (const p of this.puffs) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.spark ? 10 : -2) * dt; }
    this.puffs = this.puffs.filter((p) => p.t < p.life);
    // Fire running along a hedge.
    let changed = false;
    for (const b of this.burnables) {
      if (b.burning == null) continue;
      const was = b.burning;
      b.burning += dt;
      if (was < SPREAD_SECONDS && b.burning >= SPREAD_SECONDS) {
        for (const o of this.burnables) {
          if (o === b || o.burnt || o.burning != null) continue;
          const gapX = Math.max(o.x - (b.x + b.width), b.x - (o.x + o.width));
          if (gapX <= 0 && Math.abs(o.y - b.y) <= T) this.ignite(o);
        }
      }
      if (b.burning >= BURN_SECONDS) { this.burnAway(b); changed = true; }
    }
    // A heap of ash on a lit brazier puts it out.
    for (const b of this.braziers) {
      if (b.lit && this.heapOn(b)) { this.setLit(b, false); sfx('cough'); changed = true; }
    }
    if (changed) this.remember();
    // A teaching scene that ends with Bramble holding an ember (`embers: { handAfter: '<scene id>' }`):
    // once it has played, he's holding one, once ever.
    const hand = this.data.embers?.handAfter;
    if (hand && !this.scene.cutscene && (WORLD_STATE.seenScenes ?? []).includes(hand) && !(WORLD_STATE.embersHanded ?? []).includes(hand)) {
      (WORLD_STATE.embersHanded ??= []).push(hand);
      const br = this.bramble();
      if (br) { this.carrying = true; this.heat = 1; this.last = { x: br.x, y: br.y }; }
    }
    if (!this.carrying) return;
    const br = this.bramble();
    if (!br) { this.carrying = false; return; }
    const moved = this.last ? Math.hypot(br.x - this.last.x, br.y - this.last.y) : 0;
    // (draft, 24 Nov 2026) The beacon line on the High Downs: walking with the wind costs the coal less, into it more (downs.js).
    const windCost = this.last && this.scene.downs ? this.scene.downs.emberCost(br.x - this.last.x, br.y - this.last.y) : 1;
    this.last = { x: br.x, y: br.y };
    const [tx, ty] = this.tileOf(br);
    if (this.warmAt(tx, ty)) {
      if (this.heat < 0.97) { this.warmedAt = this.time; if (this.heat < 0.6) sfx('ember'); }
      this.heat = 1;
      return;
    }
    // Small jumps (a door warp, a regroup) aren't walking.
    if (moved > T * 2) return;
    // (draft, 30 Nov 2026) The fuse (only where a room sets one): it burns down standing still too. Not while a
    // text box or a scene is up.
    const draught = this.fuse && !this.scene.cutscene && !this.scene.textbox?.isOpen ? this.dt / this.fuse : 0;
    this.heat = Math.max(0, this.heat - (moved * windCost) / (this.reach * T) - draught);
    if (this.heat <= 0) this.goOut(br);
  }

  // --- Drawing ---
  // Fire on the hedges burning, the ember in Bramble's hands, sparks and smoke.
  drawGlow(ctx) {
    const cam = this.scene.camera;
    const t = this.time;
    for (const b of this.burnables) {
      if (b.burning == null) continue;
      const k = Math.min(1, b.burning / BURN_SECONDS);
      for (let i = 0; i < 10; i++) {
        const fx = b.x + hash(i + b.x) * b.width - cam.x;
        const life = (t * 2.2 + hash(i * 3 + b.y)) % 1;
        const fy = b.y + T - 2 - life * (14 + 10 * (1 - k)) - cam.y;
        ctx.fillStyle = life < 0.3 ? '#fff0a0' : life < 0.6 ? '#ffa040' : '#c84a14';
        ctx.fillRect(Math.round(fx + Math.sin(t * 9 + i) * 1.5), Math.round(fy), 2, 2 + Math.round((1 - life) * 2));
      }
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const gx = b.x + b.width / 2 - cam.x;
      const gy = b.y + T / 2 - cam.y;
      const g = ctx.createRadialGradient(gx, gy, 1, gx, gy, 26);
      g.addColorStop(0, `rgba(255, 150, 50, ${0.5 * (1 - k * 0.6)})`);
      g.addColorStop(1, 'rgba(255, 90, 20, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(gx - 26, gy - 26, 52, 52);
      ctx.restore();
    }
    for (const p of this.puffs) {
      const a = 1 - p.t / p.life;
      ctx.fillStyle = p.spark ? (a > 0.5 ? '#ffd070' : '#e0601a') : `rgba(120, 116, 110, ${0.6 * a})`;
      const s = p.spark ? 1 : 2 + Math.round(p.t * 3);
      ctx.fillRect(Math.round(p.x - cam.x), Math.round(p.y - cam.y), s, s);
    }
    if (!this.carrying) return;
    const br = this.bramble();
    if (!br) return;
    const x = Math.round(br.x - cam.x);
    // (29 Nov 2026) Up on a block or a ledge he's drawn higher (his `ground`): the coal and its row of
    // heat over his head go up with him (they stayed at the foot of the block, across his middle).
    const lifted = Math.round(br.shownGround ?? br.ground ?? 0);
    const y = Math.round(br.y - lifted - 9 - cam.y);
    if (x < -20 || y < -20 || x > W + 20 || y > H + 20) return;
    const heat = this.heat;
    const [core, rim] = emberColor(heat);
    // The glow round it, smaller as it cools, flaring when it's warmed.
    const flare = this.warmedAt != null ? Math.max(0, 1 - (t - this.warmedAt) / 0.5) : 0;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const r = 5 + 9 * heat + 8 * flare;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255, 140, 50, ${0.25 + 0.4 * heat})`);
    g.addColorStop(1, 'rgba(255, 80, 20, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();
    // The coal in his cupped hands, breathing.
    const beat = Math.sin(t * (3 + heat * 3)) > 0;
    ctx.fillStyle = '#1e1816';
    ctx.fillRect(x - 2, y, 4, 2);
    ctx.fillStyle = rim;
    ctx.fillRect(x - 2, y - 1, 4, 2);
    ctx.fillStyle = core;
    ctx.fillRect(x - 1, y - 1, beat ? 2 : 1, 1);
    // Sparks while it's hot, a thread of smoke when it's nearly gone.
    for (let i = 0; i < 4; i++) {
      const life = (t * (0.9 + hash(i) * 0.5) + hash(i + 3)) % 1;
      const sx = x + Math.sin(t * 2 + i * 2) * 2 * life;
      const sy = y - 2 - life * (8 + 8 * heat);
      if (heat > 0.3) {
        if (life > heat) continue;
        ctx.fillStyle = life < 0.4 ? '#ffd070' : '#ff7a2a';
        ctx.fillRect(Math.round(sx), Math.round(sy), 1, 1);
      } else {
        ctx.fillStyle = `rgba(150, 146, 140, ${0.5 * (1 - life)})`;
        ctx.fillRect(Math.round(sx), Math.round(sy - 2), 1 + (i % 2), 1);
      }
    }
    // How much walk is left in it: a row of small coals over his head, going out one by one.
    const pips = 5;
    const left = heat * pips;
    for (let i = 0; i < pips; i++) {
      const on = left > i + 0.02;
      const part = Math.max(0, Math.min(1, left - i));
      ctx.fillStyle = 'rgba(20, 16, 14, 0.7)';
      ctx.fillRect(x - 7 + i * 3, y - 21, 3, 3);
      ctx.fillStyle = on ? (part > 0.5 ? emberColor(heat)[0] : emberColor(heat)[1]) : '#4a4440';
      ctx.fillRect(x - 6 + i * 3, y - 20, 1, 1);
    }
  }
}

// A room with anything to light gets this (anywhere else, nothing).
export function makeEmbers(scene) {
  const data = scene.roomData;
  if (data.embers || (data.props ?? []).some((p) => p.emberSource || p.brazier || p.burns)) return new Embers(scene);
  return null;
}
