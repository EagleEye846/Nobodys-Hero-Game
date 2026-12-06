import { TILE_SIZE as T } from '../config.js';
import { sfx } from '../audio/music.js';
import { makeSprite } from '../engine/sprite.js';
import { PROP_PALETTE } from '../data/art/props.js';
import { RV_WILLOW_BARE } from '../data/art/ashwaterProps.js';

// THE FELLING (the Willow Banks, chapter 6). (draft, 28 November 2026)
//
// Bramble's ember catches in the willow's foot (embers.js), and the great dead tree comes down across the stream as a
// bridge (`trunk` on the room, ashwater.js). This plays it, from the willow's own picture turned about its foot a
// pixel at a time (never redrawn): the hanging whips are lifted off it and swing on their own, so they keep hanging
// while the trunk leans and stream back as it drops.
//
//   burn    the fire takes hold in the foot: flames up the hollow, sparks, the crown trembling
//   read    the words open ([willow_down]); the tree waits for them to get to "groans"
//   groan   a long creak; it shudders and gives a few degrees. Bramble jumps back from it
//   lean    it goes on over, slowly, then faster; Ves puts her umbrella up. Waits for "all at once"
//   fall    it goes: the crack, the rush, the trunk dropping faster all the way down
//   impact  a heavy thud and a splash, the screen shakes, ash and slurry thrown up, the whips break off in pieces
//   settle  it bounces once, slides off the stump into its bed, and is the log bridge
//
// The bridge itself (the tiles, the lever, the save) is laid the moment the foot burns through, as it always was;
// everyone just stands and watches till it's down. A save with it down already only ever shows the log.

const PIVOT = [11, 69]; // the willow's foot, in its picture
const DOWN = 50; // degrees it turns to lie flat (the trunk leans about 40 degrees off upright)
const LEAN = 13; // where the slow lean ends and the fall begins
const SLIDE = [6, 8]; // off the stump into its bed, once it's down (pixels)
const BUF = 192; // the turned picture's canvas (the foot in the middle)
const SECONDS = { burn: 1.1, groan: 1.4, lean: 1.7, fall: 0.8, settle: 1.0 };
const SPRAY = ['#8a857d', '#a6a29b', '#c9c5bd', '#e2ded6', '#6c675f', '#c9c5bd'];
const VES = 'vesper';
const BRAMBLE = 'bramble';

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const now = () => performance.now() / 1000;

let bare = null;

export class WillowFall {
  // `owner` is the Ashwater (ashwater.js); `willow` the standing tree's prop.
  constructor(owner, willow, words) {
    this.owner = owner;
    this.scene = owner.scene;
    this.willow = willow;
    this.words = words; // [file, section]
    this.phase = 'burn';
    this.t = 0;
    this.clock = 0;
    this.theta = 0;
    this.jitter = 0;
    this.slide = [0, 0];
    this.bodyAlpha = 1;
    this.logAlpha = 0;
    this.fire = 1;
    this.tremble = 0;
    this.nextCreak = 0;
    this.whipAngle = 0;
    this.whipSpin = 0;
    this.lastCrown = null;
    this.lastCrownV = null;
    this.whipsGone = false;
    this.bits = [];
    this.done = false;
    this.leverAt = null;
    this.pickApart();
    // The standing tree draws itself turned from now on (in its own place among everyone, so you stay in front of it).
    willow.draw = (ctx, cam) => this.drawTree(ctx, cam);
  }

  // The trunk and crown (the willow with no whips), and the whips: every pixel the two pictures don't share.
  pickApart() {
    const full = this.willow.sprite;
    bare ??= makeSprite(RV_WILLOW_BARE, PROP_PALETTE);
    const w = full.width;
    const h = full.height;
    const read = (c) => c.getContext('2d').getImageData(0, 0, w, h).data;
    const a = read(full);
    const b = read(bare);
    this.size = [w, h];
    this.body = b;
    this.whips = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (!a[i + 3]) continue;
      if (b[i + 3] && a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2]) continue;
      this.whips.push({ x, y, c: [a[i], a[i + 1], a[i + 2]] });
    }
    this.canvas = document.createElement('canvas');
    this.canvas.width = BUF;
    this.canvas.height = BUF;
    this.ctx = this.canvas.getContext('2d');
    this.image = this.ctx.createImageData(BUF, BUF);
  }

  // Where the foot is in the world, and the picture's top-left.
  get origin() {
    const p = this.willow;
    const [w, h] = this.size;
    const left = p.x + Math.floor((p.width - w) / 2);
    const top = p.y + T - h;
    return { left, top, px: left + PIVOT[0], py: top + PIVOT[1] };
  }

  // The words have got as far as `word` (or they're gone: then it carries on at its own pace).
  reached(word) {
    const tb = this.scene.textbox;
    if (!this.box || !tb.isOpen || tb.pages !== this.box) return true;
    const all = tb.pages.map((pg) => pg.text);
    const at = all.join(' ').indexOf(word);
    if (at < 0) return true;
    let done = 0;
    for (let i = 0; i < tb.pageIndex; i++) done += all[i].length + 1;
    return done + tb.visibleCharacters >= at;
  }

  party(id) {
    return (this.scene.followers ?? []).find((f) => f.id === id && !f.hidden) ?? null;
  }

  go(phase) {
    this.phase = phase;
    this.t = 0;
    const sc = this.scene;
    if (phase === 'read') {
      const [file, section] = this.words;
      this.owner.markSaid(section);
      this.owner.lastSaid = section;
      sc.textbox.open(this.owner.wordsOf(file, section));
      this.box = sc.textbox.pages;
      sfx('flare');
    } else if (phase === 'groan') {
      sfx('shipGroan');
      this.tremble = 0.5;
      // Bramble jumps back from it.
      const br = this.party(BRAMBLE);
      if (br) {
        br.perform('startle');
        const { px } = this.origin;
        this.hop = { who: br, from: br.x, to: br.x + (br.x < px + 8 ? -7 : 7), t: 0 };
      }
    } else if (phase === 'lean') {
      sfx('timber');
      this.tremble = 0.4;
      // Ves gets her umbrella up.
      const ves = this.party(VES);
      if (ves) {
        ves.animation = { name: 'ves_open_umbrella', start: now(), speed: 0.07 };
        sfx('umbrella');
      }
    } else if (phase === 'fall') {
      sfx('splinters');
      sfx('whoosh');
      sc.player?.perform?.('startle');
    } else if (phase === 'settle') {
      this.impact();
    }
  }

  // It hits: the thud, the water, the shake; ash, spray and the whips in pieces.
  impact() {
    const sc = this.scene;
    sfx('towerThud');
    sfx('plunge');
    sfx('thud');
    setTimeout(() => sfx('crumble'), 160);
    sc.shakeCamera(4, 0.55);
    const { px, py } = this.origin;
    const tiles = this.owner.trunk.tiles;
    const x0 = Math.min(...tiles.map((p) => p[0])) * T;
    const x1 = (Math.max(...tiles.map((p) => p[0])) + 1) * T;
    // The whips come off in pieces, from where they were.
    const rad = (this.theta * Math.PI) / 180;
    for (const [i, wp] of this.whipPoints(rad).entries()) {
      if (i % 3) continue;
      this.bits.push({ x: wp.x, y: wp.y, vx: (hash(i) - 0.35) * 90, vy: -30 - hash(i * 3) * 80, g: 300, t: 0, life: 0.4 + hash(i * 7) * 0.5, c: `rgb(${wp.c.join(',')})`, s: 1, floor: py + 10 + hash(i * 11) * 8 });
    }
    this.whipsGone = true;
    // Slurry thrown up along where it lands in the water, and up the far bank.
    for (let i = 0; i < 64; i++) {
      const x = x0 + 12 + hash(i * 5 + 1) * (x1 - x0 - 12);
      this.bits.push({ x, y: py + 4 + hash(i * 2) * 10, vx: (hash(i * 9) - 0.3) * 80, vy: -80 - hash(i * 13) * 140, g: 400, t: 0, life: 0.6 + hash(i * 17) * 0.6, c: SPRAY[i % SPRAY.length], s: 1 + (i % 3 === 0 ? 1 : 0), floor: py + 14 });
    }
    // Ash and dust off the trunk and the ground.
    for (let i = 0; i < 26; i++) {
      const x = px - 6 + hash(i * 19) * (x1 - px + 10);
      this.bits.push({ x, y: py + hash(i * 23) * 8, vx: (hash(i * 29) - 0.5) * 30, vy: -8 - hash(i * 31) * 22, g: -4, t: 0, life: 1.2 + hash(i * 37) * 1.0, puff: true });
    }
    // Ves holds the umbrella out against the spray; Bramble ducks.
    const ves = this.party(VES);
    if (ves) ves.animation = { name: 'ves_shield', start: now(), speed: 0.07 };
    this.party(BRAMBLE)?.perform('crouch');
  }

  // Each frame. True once it's down and over.
  update(dt) {
    this.clock += dt;
    // (Down already: only the last of the spray and ash settling.)
    if (this.done) {
      this.moveBits(dt);
      return true;
    }
    this.t += dt;
    const sc = this.scene;
    const k = Math.min(1, this.t / (SECONDS[this.phase] ?? 1));
    // Bramble's hop back.
    if (this.hop) {
      const h = this.hop;
      h.t += dt;
      h.who.x = h.from + (h.to - h.from) * ease(h.t / 0.35);
      if (h.t >= 0.35) this.hop = null;
    }
    const creakEvery = (gap, name = 'creak') => {
      if (this.clock < this.nextCreak) return;
      this.nextCreak = this.clock + gap * (0.8 + hash(this.clock) * 0.4);
      sfx(name);
      this.tremble = Math.max(this.tremble, 0.3);
    };
    switch (this.phase) {
      case 'burn': {
        // Till the foot has burnt through and the words about it are read, then a moment of the fire on its own.
        if (this.owner.room.isLeverOn(this.owner.trunk.lever) && this.leverAt == null) this.leverAt = this.clock;
        const free = this.leverAt != null && !sc.textbox.isOpen;
        if (!free) this.t = 0;
        this.theta = 0;
        if (this.t > 0.4) creakEvery(1.6);
        if (free && this.t >= SECONDS.burn) this.go('read');
        break;
      }
      case 'read':
        this.theta = 0;
        creakEvery(1.2);
        if (this.reached('groans')) this.go('groan');
        break;
      case 'groan':
        this.theta = 3 * ease(k);
        if (k >= 1) {
          creakEvery(1.1);
          if (this.reached('leans')) this.go('lean');
        }
        break;
      case 'lean':
        this.theta = 3 + (LEAN - 3) * k ** 1.7;
        if (k > 0.45 && k < 0.5) creakEvery(0.4);
        if (k >= 1) {
          creakEvery(0.9, 'timber');
          if (this.reached('all at once')) this.go('fall');
        }
        break;
      case 'fall':
        this.theta = LEAN + (DOWN - LEAN) * k ** 2.3;
        if (k >= 1) this.go('settle');
        break;
      case 'settle': {
        // One bounce up off the ground and down again, then off the stump into its bed.
        this.theta = DOWN - 3.5 * Math.exp(-4 * k) * Math.abs(Math.sin(Math.min(1, k * 1.6) * Math.PI));
        const s = ease((k - 0.2) / 0.35);
        this.slide = [SLIDE[0] * s, SLIDE[1] * s];
        this.logAlpha = ease((k - 0.45) / 0.4);
        this.bodyAlpha = 1 - ease((k - 0.6) / 0.4);
        if (k >= 0.6 && !this.settled) {
          this.settled = true;
          sfx('creak');
        }
        if (k >= 1) this.finish();
        break;
      }
      default:
        break;
    }
    // The fire in the foot: roaring while it stands, dying as it goes, a smoulder once it's down.
    const fire = { burn: 1, read: 1, groan: 1, lean: 0.85, fall: 0.6, settle: 0.4 * (1 - k) }[this.phase] ?? 0;
    this.fire += (fire - this.fire) * Math.min(1, dt * 4);
    this.tremble = Math.max(0, this.tremble - dt);
    this.jitter = this.tremble > 0 && Math.sin(this.clock * 70) > 0 ? 1 : 0;
    this.updateWhips(dt);
    this.moveBits(dt);
    // A spark now and then off the fire.
    if (this.fire > 0.3 && hash(this.clock * 13) < dt * 14) {
      const { px, py } = this.origin;
      this.bits.push({ x: px + (hash(this.clock) - 0.5) * 12, y: py - 4, vx: (hash(this.clock * 3) - 0.5) * 20, vy: -30 - hash(this.clock * 7) * 40, g: 12, t: 0, life: 0.5 + hash(this.clock * 5) * 0.6, spark: true });
    }
    return this.done;
  }

  moveBits(dt) {
    for (const b of this.bits) {
      b.t += dt;
      b.vy += b.g * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (!b.puff && b.floor != null && b.y > b.floor && b.vy > 0) { b.y = b.floor; b.vx *= 0.3; b.vy = 0; b.g = 0; }
    }
    this.bits = this.bits.filter((b) => b.t < b.life);
  }

  // The whips hang from the crown like a pendulum: the crown moving off sideways leaves them behind, a stop flings them on.
  updateWhips(dt) {
    if (dt <= 0) return;
    const rad = (this.theta * Math.PI) / 180;
    const crown = [Math.sin(rad) * 64, -Math.cos(rad) * 64];
    if (this.lastCrown) {
      const v = [(crown[0] - this.lastCrown[0]) / dt, (crown[1] - this.lastCrown[1]) / dt];
      if (this.lastCrownV) {
        const ax = (v[0] - this.lastCrownV[0]) / dt;
        const acc = -70 * this.whipAngle - 5 * this.whipSpin - ax / 12;
        this.whipSpin += acc * dt;
        this.whipAngle += this.whipSpin * dt;
        this.whipAngle = Math.max(-1.2, Math.min(1.2, this.whipAngle));
      }
      this.lastCrownV = v;
    }
    this.lastCrown = crown;
    // A tremble shivers them a little.
    if (this.jitter) this.whipAngle += (hash(this.clock * 31) - 0.5) * 0.02;
  }

  // Where every whip pixel is now (world), the tree turned by `rad`.
  whipPoints(rad) {
    const { px, py } = this.origin;
    const [sx, sy] = this.slide;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const wc = Math.cos(this.whipAngle);
    const ws = Math.sin(this.whipAngle);
    return this.whips.map((w) => {
      // Hung from the crown's underside at its own column, `d` pixels down.
      const d = Math.max(0, w.y - 16);
      const ax = w.x - PIVOT[0];
      const ay = Math.min(w.y, 16) - PIVOT[1];
      const rx = ax * cos - ay * sin;
      const ry = ax * sin + ay * cos;
      return { x: px + sx + rx - d * ws, y: py + sy + ry + d * wc, c: w.c };
    });
  }

  // The tree turned about its foot, painted a pixel at a time into the canvas.
  paint() {
    const rad = (this.theta * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const [w, h] = this.size;
    const out = this.image.data;
    out.fill(0);
    const o = BUF / 2;
    const src = this.body;
    for (let y = 0; y < BUF; y++) {
      const dy = y - o + 0.5;
      for (let x = 0; x < BUF; x++) {
        const dx = x - o + 0.5;
        // Back from the turned picture to the willow's own pixel.
        const sx = Math.floor(dx * cos + dy * sin + PIVOT[0]);
        const sy = Math.floor(-dx * sin + dy * cos + PIVOT[1]);
        if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
        const i = (sy * w + sx) * 4;
        if (!src[i + 3]) continue;
        const j = (y * BUF + x) * 4;
        out[j] = src[i];
        out[j + 1] = src[i + 1];
        out[j + 2] = src[i + 2];
        out[j + 3] = 255;
      }
    }
    if (!this.whipsGone) {
      const { px, py } = this.origin;
      const [sx, sy] = this.slide;
      for (const p of this.whipPoints(rad)) {
        const x = Math.round(p.x - px - sx) + o;
        const y = Math.round(p.y - py - sy) + o;
        if (x < 0 || y < 0 || x >= BUF || y >= BUF) continue;
        const j = (y * BUF + x) * 4;
        out[j] = p.c[0];
        out[j + 1] = p.c[1];
        out[j + 2] = p.c[2];
        out[j + 3] = 255;
      }
    }
    this.ctx.putImageData(this.image, 0, 0);
  }

  // In the willow's own place among everyone.
  drawTree(ctx, cam) {
    if (this.bodyAlpha <= 0.01) return;
    this.paint();
    const { px, py } = this.origin;
    ctx.save();
    ctx.globalAlpha *= this.bodyAlpha;
    ctx.drawImage(this.canvas, Math.round(px + this.slide[0] + this.jitter - cam.x) - BUF / 2, Math.round(py + this.slide[1] - cam.y) - BUF / 2);
    ctx.restore();
  }

  // Under everything: the crown's shadow coming down on the water as it falls.
  drawFloor(ctx, cam) {
    const k = Math.min(1, this.theta / DOWN);
    if (k <= 0.02 || this.bodyAlpha <= 0.01) return;
    const { px, py } = this.origin;
    const rad = (this.theta * Math.PI) / 180;
    const cx = Math.round(px + Math.sin(rad) * 60 - cam.x);
    const cy = Math.round(py + 4 - cam.y);
    const rx = Math.round(8 + 14 * k);
    ctx.fillStyle = `rgba(20, 18, 16, ${(0.35 * k * this.bodyAlpha).toFixed(3)})`;
    for (let dy = -2; dy <= 2; dy++) {
      const w = Math.round(rx * Math.sqrt(1 - (dy * dy) / 6.25));
      ctx.fillRect(cx - w, cy + dy, w * 2, 1);
    }
  }

  // Over everything: the fire in the foot, sparks, spray, ash and the broken whips.
  drawGlow(ctx, cam) {
    const { px, py } = this.origin;
    const t = this.clock;
    const fire = this.fire;
    if (fire > 0.03) {
      const bx = px - cam.x;
      const by = py + 2 - cam.y;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const r = 14 + 22 * fire + Math.sin(t * 11) * 2;
      const g = ctx.createRadialGradient(bx, by - 4, 1, bx, by - 4, r);
      g.addColorStop(0, `rgba(255, 150, 50, ${(0.55 * fire).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255, 90, 20, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(bx - r, by - 4 - r, r * 2, r * 2);
      ctx.restore();
      // Tongues of flame up out of the split, licking up the bark the way it leans.
      const rad = (this.theta * Math.PI) / 180;
      const n = Math.round(6 + 14 * fire);
      for (let i = 0; i < n; i++) {
        const life = (t * (1.8 + hash(i) * 1.2) + hash(i * 3)) % 1;
        const along = hash(i * 5) * 10 * fire;
        const up = life * (8 + 14 * fire * hash(i * 7));
        const x = bx + (hash(i * 11) - 0.5) * 12 + Math.sin(rad) * along + Math.sin(t * 9 + i) * 1.5;
        const y = by - 2 - up - Math.cos(rad) * along * 0.6;
        ctx.fillStyle = life < 0.25 ? '#fff0a0' : life < 0.55 ? '#ffa040' : life < 0.8 ? '#e0601a' : '#8a2a0c';
        const s = life < 0.5 ? 2 : 1;
        ctx.fillRect(Math.round(x), Math.round(y), s, s + (life < 0.3 ? 1 : 0));
      }
    }
    for (const b of this.bits) {
      const a = 1 - b.t / b.life;
      const x = Math.round(b.x - cam.x);
      const y = Math.round(b.y - cam.y);
      if (b.puff) {
        const s = 2 + Math.round(b.t * 4);
        ctx.fillStyle = `rgba(150, 146, 140, ${(0.55 * a).toFixed(3)})`;
        ctx.fillRect(x - (s >> 1), y - (s >> 1), s, s);
      } else if (b.spark) {
        ctx.fillStyle = a > 0.5 ? '#ffd070' : '#e0601a';
        ctx.fillRect(x, y, 1, 1);
      } else {
        ctx.save();
        ctx.globalAlpha *= Math.min(1, a * 2);
        ctx.fillStyle = b.c;
        ctx.fillRect(x, y, b.s, b.s);
        ctx.restore();
      }
    }
  }

  // Down: the tree's picture goes, the log is there, and they have their say.
  finish() {
    this.done = true;
    delete this.willow.draw;
    this.logAlpha = 1;
    const sc = this.scene;
    const ves = this.party(VES);
    if (ves) {
      ves.animation = { name: 'ves_close_umbrella', start: now(), speed: 0.07 };
      setTimeout(() => { if (ves.animation?.name === 'ves_close_umbrella') ves.animation = null; }, 420);
      sfx('umbrellaShut');
    }
    this.party(BRAMBLE)?.perform('stand');
    const [file, section] = this.words;
    sc.queueAnswers?.(file, section);
    if (!sc.textbox.isOpen && sc.afterText) {
      const next = sc.afterText;
      sc.afterText = null;
      next();
    }
  }
}
