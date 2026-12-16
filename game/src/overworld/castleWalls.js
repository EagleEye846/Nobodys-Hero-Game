import { TILE_SIZE as T, UI_SCALE } from '../config.js';
import { inUiSpace } from '../engine/screen.js';
import { drawText } from '../ui/text.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import { textFile, textSection } from '../engine/textLoader.js';
import { promptName } from '../engine/input.js';
import { memberFrames } from '../characters/party.js';
import { SCENES } from '../data/scenes/index.js';
import { VES } from './windGeyser.js';
import { HERO_STATE } from '../characters/heroState.js';

// THE CASTLE WALLS (draft, 15 Dec 2026; chapter 7, area 13, batch A). Three small things, each only in a room that asks
// for it in `castleWalls: { ... }` (made by parade.js's makeParade, so the scene calls it the way it calls the parade:
// update, tryKey, drawFloor, drawOver, sceneTick, command). Null anywhere else.
//
// 1. BRAMBLE ON STONE (`climb`: the outer wall's foot, cw_2). "Cracks are just branches going inwards." E at the
//    wall's foot sends him up; at each ledge the cracks fork, and LEFT / UP / RIGHT picks one. Dry cracks are dark and
//    take him to the next ledge; iced cracks shine blue, and on one he gets halfway and slides back to the ledge with a
//    long "aaaAAAa" (no harm, a few seconds). A sideways crack can go to a find and back. DOWN brings him down a ledge.
//    At the top the room's `scene` plays (the windlass).
//      climb: { after: 'cw2_stone', done: 'cw_gate_up', scene: 'cw2_windlass', foot: { x, y } (the tile you stand on),
//               ledges: [{ x, y }, ...] (pixels: his feet on each ledge, the foot first, the top last),
//               forks: [ [ { key: 'left'|'up'|'right', to: n | 'slide' | 'find', path: [[x, y], ...], find } ], ... ],
//               heights: 'cw2_height' (text sections `<heights>_1`.. said at each new ledge), slides: 'cw2_slide',
//               passes: [{ ledge: n, text: 'cw2_owl' }] (a bubble when he first reaches that ledge) }
//    A `find` is { flag, gold, text }: the first time he goes along that crack the gold is yours and the flag is set
//    (props `after` it show), and he says `text`.
//
// 2. THE SHAPE UNDER THE ICE (`underIce`: the frozen moat, cw_1). The first time you're out in the middle, the ice
//    groans, a shadow as long as the room goes by under your feet, slowly, east to west, and a hairline crack follows
//    it (props `after` the flag). You keep sliding about; Bramble and Ves say their bit over their heads.
//      underIce: { flag: 'cw1_shadow', at: { x, y, w, h } (tiles that set it off), y: (pixel row of its middle),
//                  seconds: 7, lines: [['bramble', 'cw1_shadow_bramble', 1.8], ['ves', 'cw1_shadow_ves', 4.4]] }
//
// 3. THE PETAL STREAM (`petalStream`: the plum garden, cw_4). A faint ribbon of plum petals rising off the tallest
//    tree over the wall: frozen in the air, every petal still, until the room's `flag`; then (or from a scene's
//    { do: 'parade', thaw: true } step) the petals let go one by one and the stream runs, up and over.
//      petalStream: { flag: 'cw4_stream_wakes', from: [x, y], via: [x, y], to: [x, y] (pixels), petals: 90 }

const seen = (id) => (WORLD_STATE.seenScenes ?? []).includes(id);
const see = (id) => { WORLD_STATE.seenScenes ??= []; if (!seen(id)) WORLD_STATE.seenScenes.push(id); };
const BRAMBLE = 'bramble';
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = (a, b, k) => a + (b - a) * k;

function lines(roomData, section) {
  try { return textFile(roomData.textFile)[section] ?? []; } catch { return []; }
}

// A word bubble over someone who moves (a follower, Bramble on the wall).
function bubbleOver(scene, get, text, life = null) {
  const anchor = { get x() { return get().x - 8; }, get y() { return get().y - 16; }, width: 16, sprite: { height: 24 } };
  scene.narration?.floats.push({ prop: anchor, text, t: 0, life: life ?? Math.max(2.2, text.length * 0.065) });
}

// Points along a path (polyline) at 0..1.
function along(path, k) {
  let total = 0;
  const segs = [];
  for (let i = 0; i + 1 < path.length; i++) { const d = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]); segs.push(d); total += d; }
  let want = Math.max(0, Math.min(1, k)) * total;
  for (let i = 0; i < segs.length; i++) {
    if (want <= segs[i] || i === segs.length - 1) { const u = segs[i] ? want / segs[i] : 0; return [lerp(path[i][0], path[i + 1][0], u), lerp(path[i][1], path[i + 1][1], u)]; }
    want -= segs[i];
  }
  return path[path.length - 1];
}
const pathLength = (path) => path.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - path[i][0], p[1] - path[i][1]), 0);

// =====================================================================================================================
// 1. Bramble on stone
// =====================================================================================================================
class WallClimb {
  constructor(scene, cfg) {
    this.scene = scene;
    this.cfg = cfg;
    this.climb = null;   // { ledge, move: { option, k, back, dir } | null, age, pause, x, y }
    this.time = 0;
    this.camAt = null;
  }

  get open() { return seen(this.cfg.after) && !seen(this.cfg.done); }

  follower(id) { return this.scene.followers?.find((f) => f.id === id) ?? null; }

  nearFoot(reach = 1.8) {
    const p = this.scene.player;
    const { foot } = this.cfg;
    return Math.hypot(p.x - (foot.x + 0.5) * T, p.y - (foot.y + 1) * T) < reach * T;
  }

  start() {
    const f = this.follower(BRAMBLE);
    if (f) f.hidden = true;
    const [x, y] = [this.cfg.ledges[0].x, this.cfg.ledges[0].y];
    this.climb = { ledge: 0, move: null, age: 0, pause: 0.2, x, y, reached: new Set([0]) };
    this.camAt = { x: this.scene.player.x, y: this.scene.player.y };
    sfx('select');
  }

  finishDown() {
    this.climb = null;
    const f = this.follower(BRAMBLE);
    const p = this.scene.player;
    if (f) { f.warpTo(p.x, p.y, p.ground ?? 0); f.hidden = false; }
    if (this.camAt) this.scene.easeCamera?.(this.camAt.x - p.x, this.camAt.y - p.y, 0.7);
  }

  options() {
    const c = this.climb;
    if (!c || c.ledge >= this.cfg.ledges.length - 1) return [];
    return this.cfg.forks[c.ledge] ?? [];
  }

  update(dt, input) {
    this.time += dt;
    const scene = this.scene;
    // After the windlass scene: he's back with you.
    if (this.climb && this.climb.atTop && seen(this.cfg.done) && !scene.cutscene) { this.finishDown(); return false; }
    if (!this.climb) return false;
    // The words box runs on the scene's own update (we mustn't swallow it).
    if (scene.textbox?.isOpen) return false;
    const c = this.climb;
    c.age += dt;
    if (this.later && this.time >= this.later.at) { bubbleOver(scene, () => ({ x: c.x, y: c.y }), this.later.text, 2.4); this.later = null; }
    // The camera follows him, eased.
    this.camAt.x = lerp(this.camAt.x, c.x, Math.min(1, dt * 4));
    this.camAt.y = lerp(this.camAt.y, c.y - 8, Math.min(1, dt * 4));
    scene.followCamera?.(this.camAt);
    if (c.atTop) return true;
    if (c.move) return this.updateMove(dt);
    c.pause = Math.max(0, c.pause - dt);
    if (c.pause > 0) return true;
    for (const key of ['left', 'up', 'right']) {
      if (!input.wasPressed(key) && !input.isDown(key)) continue;
      const option = this.options().find((o) => o.key === key);
      if (!option) continue;
      c.move = { option, k: 0, back: false, dir: 1 };
      sfx('rustle');
      return true;
    }
    if (input.wasPressed('down') || input.wasPressed('cancel')) {
      // Back down a ledge (from the foot: off the wall).
      if (c.ledge === 0) { this.finishDown(); return true; }
      const from = c.ledge - 1;
      const option = (this.cfg.forks[from] ?? []).find((o) => o.to === c.ledge);
      if (option) { c.move = { option, k: 1, back: true, dir: -1, down: true }; sfx('rustle'); }
    }
    return true;
  }

  updateMove(dt) {
    const scene = this.scene;
    const c = this.climb;
    const m = c.move;
    const { option } = m;
    const len = Math.max(16, pathLength(option.path));
    const speed = m.sliding ? 150 : 52;
    m.k += (m.dir * speed * dt) / len;
    const [x, y] = along(option.path, Math.max(0, Math.min(1, m.k)));
    c.x = x;
    c.y = y;
    if (!m.sliding && Math.floor(c.age / 0.25) !== Math.floor((c.age - dt) / 0.25)) sfx('stepRock');
    // An iced crack: halfway, his feet go.
    if (option.to === 'slide' && !m.sliding && m.dir > 0 && m.k >= 0.55) {
      m.sliding = true;
      m.dir = -1;
      sfx('ropeSlip');
      const said = lines(scene.roomData, `${this.cfg.slides}_aaa`);
      bubbleOver(scene, () => ({ x: c.x, y: c.y }), said[0] ?? 'aaaAAAa', 1.6);
    }
    // A sideways crack to a find: there and back.
    if (option.to === 'find' && m.dir > 0 && m.k >= 1) {
      m.dir = -1;
      const find = option.find;
      if (find && !seen(find.flag)) {
        see(find.flag);
        if (find.gold) { HERO_STATE.gold += find.gold; sfx('coins'); }
        scene.room?.refreshShowsUp?.();
        sfx('pouch');
        const pages = find.text ? [...textSection(scene.roomData.textFile, find.text)] : [];
        if (find.gold) pages.push(`You found ${find.gold} gold!`);
        if (pages.length) scene.textbox.open(pages, BRAMBLE);
      }
      return true;
    }
    if (m.k <= 0 && m.dir < 0) {
      // Back at the ledge he set off from.
      const slid = m.sliding;
      c.move = null;
      c.pause = 0.25;
      if (slid) {
        sfx('thud');
        const pool = lines(scene.roomData, this.cfg.slides);
        if (pool.length) { const text = pool[(this.slidN = (this.slidN ?? -1) + 1) % pool.length]; bubbleOver(scene, () => ({ x: c.x, y: c.y }), text, 2.4); }
      }
      if (m.down) {
        // Climbed down to the ledge below.
        c.ledge = this.cfg.forks.findIndex((list) => list.includes(option));
        const L = this.cfg.ledges[c.ledge];
        c.x = L.x; c.y = L.y;
      }
      return true;
    }
    if (m.k >= 1 && m.dir > 0 && typeof option.to === 'number') {
      c.move = null;
      c.pause = 0.3;
      c.ledge = option.to;
      const L = this.cfg.ledges[c.ledge];
      c.x = L.x; c.y = L.y;
      sfx('clack');
      if (!c.reached.has(c.ledge)) {
        c.reached.add(c.ledge);
        const top = c.ledge === this.cfg.ledges.length - 1;
        const said = lines(scene.roomData, `${this.cfg.heights}_${c.ledge}`);
        if (said.length && !top) bubbleOver(scene, () => ({ x: c.x, y: c.y }), said[0], 2.6);
        const pass = (this.cfg.passes ?? []).find((p) => p.ledge === c.ledge);
        if (pass) { const t = lines(scene.roomData, pass.text); if (t.length) this.later = { at: this.time + 1.4, text: t[0] }; }
        if (top) {
          c.atTop = true;
          if (SCENES[this.cfg.scene]) scene.playCutscene(SCENES[this.cfg.scene]);
        }
      }
    }
    return true;
  }

  tryKey(input) {
    if (!this.open || this.climb) return false;
    const p = this.scene.player;
    if (p.skin === BRAMBLE && this.nearFoot(1.6) && (input.wasPressed('confirm') || input.wasPressed('swapB'))) {
      this.scene.rejoin?.();
      this.start();
      return true;
    }
    if (p.skin) return false;
    if (input.wasPressed('swapB') && this.nearFoot(2.2)) {
      const f = this.follower(BRAMBLE);
      if (f && !f.hidden) { this.start(); return true; }
    }
    return false;
  }

  // The cracks on the wall's face, and its ledges.
  drawFloor(ctx) {
    const cam = this.scene.camera;
    const sx = (x) => Math.round(x - cam.x);
    const sy = (y) => Math.round(y - cam.y);
    // Ledges: a jutting course of stone, lit on top, rime on it.
    this.cfg.ledges.forEach((L, i) => {
      if (i === 0 || i === this.cfg.ledges.length - 1) return;
      ctx.fillStyle = '#5a606c'; ctx.fillRect(sx(L.x - 9), sy(L.y), 18, 3);
      ctx.fillStyle = '#adb3bd'; ctx.fillRect(sx(L.x - 9), sy(L.y), 18, 1);
      ctx.fillStyle = '#eef6fb'; ctx.fillRect(sx(L.x - 7), sy(L.y) - 1, 5, 1); ctx.fillRect(sx(L.x + 3), sy(L.y) - 1, 3, 1);
    });
    this.cfg.forks.forEach((list) => list.forEach((o, j) => {
      const iced = o.to === 'slide';
      const pts = o.path;
      for (let i = 0; i + 1 < pts.length; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[i + 1];
        const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
        for (let s = 0; s <= n; s++) {
          const k = s / n;
          const wob = Math.round((hash(x0 * 3 + s * 1.7 + j) - 0.5) * 2);
          const x = sx(lerp(x0, x1, k)) + wob;
          const y = sy(lerp(y0, y1, k));
          if (iced) {
            ctx.fillStyle = '#5d8fb8'; ctx.fillRect(x - 1, y, 3, 1);
            ctx.fillStyle = '#bfe4fb'; ctx.fillRect(x, y, 1, 1);
          } else {
            ctx.fillStyle = '#1a1d26'; ctx.fillRect(x - 1, y, 2, 1);
            ctx.fillStyle = '#7c8390'; ctx.fillRect(x + 1, y, 1, 1);
          }
        }
        // A glint running up the iced ones.
        if (iced) {
          const g = (this.time * 0.6 + j * 0.3) % 1;
          const [gx, gy] = along(pts, g);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(sx(gx), sy(gy) - 1, 1, 3); ctx.fillRect(sx(gx) - 1, sy(gy), 3, 1);
        }
      }
    }));
  }

  drawOver(ctx) {
    const scene = this.scene;
    const cam = scene.camera;
    const frames = memberFrames(BRAMBLE);
    const c = this.climb;
    if (c && frames && !(c.atTop && scene.cutscene)) {
      const going = Boolean(c.move);
      const step = going ? Math.floor(c.age / 0.14) % 2 : 0;
      const f = (step ? frames.upStep : frames.upIdle) ?? frames.upIdle ?? frames.downIdle;
      ctx.drawImage(f, Math.round(c.x - f.width / 2 - cam.x), Math.round(c.y - f.height - cam.y));
      // The ways he can go from here.
      if (!c.move && c.pause <= 0 && !scene.textbox?.isOpen && !c.atTop) {
        for (const o of this.options()) {
          const [ex, ey] = along(o.path, 0.42);
          this.arrow(ctx, ex - cam.x, ey - cam.y, o.key);
        }
      }
    }
    if (!c && this.open && !scene.cutscene && !scene.textbox?.isOpen && !scene.player.skin && this.nearFoot(2.2)) {
      const f = this.follower(BRAMBLE);
      if (f && !f.hidden) this.prompt(ctx, scene.player.x, scene.player.y - 30, promptName('swapB'));
    }
  }

  arrow(ctx, x, y, key) {
    const bob = Math.round(Math.sin(this.time * 6) * 1);
    x = Math.round(x) + (key === 'left' ? -bob : key === 'right' ? bob : 0);
    y = Math.round(y) + (key === 'up' ? -bob : 0);
    const shape = { up: ['..k..', '.kyk.', 'kyyyk', '.kyk.', '.kkk.'], left: ['..k..', '.kyk.', 'kyyyk', '.kyk.', '..k..'], right: ['..k..', '.kyk.', 'kyyyk', '.kyk.', '..k..'] }[key];
    const tri = key === 'up' ? [[2, 0], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2]]
      : key === 'left' ? [[0, 2], [1, 1], [1, 2], [1, 3], [2, 0], [2, 1], [2, 2], [2, 3], [2, 4]]
        : [[4, 2], [3, 1], [3, 2], [3, 3], [2, 0], [2, 1], [2, 2], [2, 3], [2, 4]];
    void shape;
    ctx.fillStyle = '#120c1c';
    for (const [i, j] of tri) ctx.fillRect(x - 3 + i, y - 3 + j, 2, 2);
    ctx.fillStyle = '#ffe14d';
    for (const [i, j] of tri) ctx.fillRect(x - 2 + i, y - 2 + j, 1, 1);
  }

  prompt(ctx, x, y, text) {
    const cam = this.scene.camera;
    const bob = Math.round(Math.sin(this.time * 5) * 1);
    inUiSpace(ctx, () => {
      drawText(ctx, String(text ?? '?'), (x - cam.x) * UI_SCALE, (y - cam.y + bob) * UI_SCALE - 16, { size: 24, color: '#ffe14d', align: 'center', outline: '#120c1c' });
    });
  }

  describe() {
    const c = this.climb;
    return `wall climb: ${c ? `ledge ${c.ledge}${c.move ? ` moving ${c.move.option.key} ${c.move.k.toFixed(2)}` : ''}${c.atTop ? ' top' : ''}` : seen(this.cfg.done) ? 'done' : 'not climbing'}`;
  }
}

// =====================================================================================================================
// 2. The shape under the ice
// =====================================================================================================================
class UnderIce {
  constructor(scene, cfg) {
    this.scene = scene;
    this.cfg = { seconds: 7, ...cfg };
    this.t0 = null;
    this.time = 0;
    this.said = new Set();
  }

  follower(id) { return this.scene.followers?.find((f) => f.id === id && !f.hidden) ?? null; }

  update(dt) {
    this.time += dt;
    const scene = this.scene;
    const cfg = this.cfg;
    if (this.t0 === null) {
      if (seen(cfg.flag) || scene.cutscene || scene.textbox?.isOpen) return false;
      const [tx, ty] = scene.player.tilePosition();
      const a = cfg.at;
      if (tx < a.x || ty < a.y || tx >= a.x + a.w || ty >= a.y + a.h) return false;
      this.t0 = this.time;
      sfx('shipGroan');
      scene.shakeCamera?.(2, 1.4);
      return false;
    }
    const t = this.time - this.t0;
    for (const [who, section, at] of cfg.lines ?? []) {
      if (t < at || this.said.has(section)) continue;
      this.said.add(section);
      const f = this.follower(who === 'ves' ? VES : who);
      const words = lines(scene.roomData, section);
      if (f && words.length) bubbleOver(scene, () => f, words[0], 3.2);
    }
    if (t > cfg.seconds * 0.55 && !this.cracked) {
      this.cracked = true;
      sfx('iceCrack');
      see(cfg.flag);
      scene.room?.refreshShowsUp?.();
    }
    if (t > cfg.seconds + 0.5) this.t0 = -Infinity;
    return false;
  }

  // The shadow, under the ice (so under everyone standing on it).
  drawFloor(ctx) {
    if (this.t0 === null || this.t0 === -Infinity) return;
    const cam = this.scene.camera;
    const k = (this.time - this.t0) / this.cfg.seconds;
    if (k < 0 || k > 1) return;
    const roomW = this.scene.roomData.tiles[0].length * T;
    const cx = lerp(roomW + 200, -260, k) - cam.x;
    const cy = this.cfg.y - cam.y;
    // (15 Dec 2026: darker, so it reads on the dark night ice; a pale ripple of lit ice runs along its back.)
    const a = Math.sin(Math.PI * k) ** 0.5 * 0.86;
    for (let dy = -40; dy <= 40; dy += 2) for (let dx = -230; dx <= 230; dx += 2) {
      const u = dx;
      const v = dy + Math.sin((dx + this.time * 40) * 0.02) * 6;
      const tear = (hash(Math.floor((dx + 400) / 6) * 1.3 + Math.floor(dy / 6) * 7.1) - 0.5) * 0.35;
      const body = (u / 190) ** 2 + (v / (22 - Math.abs(u) * 0.05)) ** 2 + tear;
      const tail = ((u - 205) / 30) ** 2 + (v / 18) ** 2 + tear;
      const d = Math.min(body, tail);
      if (d >= 1.12) continue;
      if (d >= 1) {
        // The ice lifted a hair over its back: a broken pale line along the top edge only.
        if (v < 0 && hash(Math.floor((dx + 400) / 4) * 3.7 + Math.floor(this.time * 3)) > 0.45) { ctx.fillStyle = `rgba(190, 222, 242, ${a * 0.45})`; ctx.fillRect(Math.round(cx + dx), Math.round(cy + dy), 2, 1); }
        continue;
      }
      ctx.fillStyle = d < 0.45 ? `rgba(6, 12, 20, ${a})` : d < 0.8 ? `rgba(10, 20, 32, ${a * 0.8})` : `rgba(18, 32, 48, ${a * 0.5})`;
      ctx.fillRect(Math.round(cx + dx), Math.round(cy + dy), 2, 2);
    }
  }
}

// =====================================================================================================================
// 3. The petal stream
// =====================================================================================================================
class PetalStream {
  constructor(scene, cfg) {
    this.scene = scene;
    this.cfg = { petals: 90, ...cfg };
    this.time = 0;
    this.thawT0 = seen(cfg.flag) ? -100 : null;
    this.petals = Array.from({ length: this.cfg.petals }, (_, i) => ({
      k: hash(i * 1.7), off: (hash(i * 3.3) - 0.5) * 14, ph: hash(i * 5.1) * 6.28, col: i % 4, rate: 0.05 + hash(i * 9.9) * 0.05, let: hash(i * 2.2),
    }));
  }

  point(k) {
    const { from, via, to } = this.cfg;
    const u = 1 - k;
    return [u * u * from[0] + 2 * u * k * via[0] + k * k * to[0], u * u * from[1] + 2 * u * k * via[1] + k * k * to[1]];
  }

  update(dt) {
    this.time += dt;
    if (this.thawT0 === null && seen(this.cfg.flag)) this.thawT0 = this.time;
    return false;
  }

  command(step) {
    if (step.thaw && this.thawT0 === null) this.thawT0 = this.time;
  }

  // The petals, under the night's shade; `drawGlow` draws them again over it, fainter, so the ribbon still reads.
  drawOver(ctx) { this.drawPetals(ctx, 1); }

  // (15 Dec 2026) Over the night's shade: a faint haze along the ribbon, then the petals at part strength, so the
  // stream is a soft pale line in the dark (pink once it's going) rather than a few lost specks.
  drawGlow(ctx) {
    const cam = this.scene.camera;
    const going = this.thawT0 !== null;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = going ? 'rgb(120, 60, 84)' : 'rgb(70, 86, 104)';
    for (let k = 0.05; k < 0.96; k += 0.007) {
      const [x, y] = this.point(k);
      const w = Math.round(7 * (1.4 - k * 0.6));
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 1.6 - k * 9);
      ctx.globalAlpha = (0.05 + pulse * 0.04) * Math.min(1, k * 8, (1 - k) * 10);
      ctx.fillRect(Math.round(x - w - cam.x), Math.round(y - 2 - cam.y), w * 2, 4);
    }
    ctx.restore();
    this.drawPetals(ctx, 0.55);
  }

  drawPetals(ctx, strength) {
    const cam = this.scene.camera;
    const thawed = this.thawT0 !== null;
    const since = thawed ? this.time - this.thawT0 : 0;
    const PINK = ['#f4b0c6', '#e07ea0', '#fde0ea', '#f7c1d3'];
    const FROST = ['#f1e2ea', '#d8ebf8', '#fbf4f7', '#e4f0f8'];
    for (const p of this.petals) {
      // Frozen: each sits where it is. Thawed: each lets go after its own moment, then rides the stream up.
      const going = thawed && since > p.let * 3;
      const k = going ? (p.k + (since - p.let * 3) * p.rate) % 1 : p.k;
      const [x, y] = this.point(k);
      const sway = going ? Math.sin(this.time * 3 + p.ph) * 3 : 0;
      const nx = Math.round(x + p.off * (1.4 - k * 0.6) + sway - cam.x);
      const ny = Math.round(y + p.off * 0.3 - cam.y);
      // Fade at both ends of the ribbon.
      if (k < 0.04 || k > 0.97) continue;
      ctx.globalAlpha = strength * Math.min(1, k * 8, (1 - k) * 10);
      ctx.fillStyle = going ? PINK[p.col] : FROST[p.col];
      ctx.fillRect(nx, ny, 2, 2);
      ctx.fillStyle = going ? PINK[(p.col + 1) % 4] : '#ffffff';
      const flip = going && Math.floor(this.time * 6 + p.ph) % 2;
      ctx.fillRect(nx + (flip ? 1 : 0), ny + 1, 1, 1);
      // Frozen, a slow glint now and then.
      if (!going && Math.sin(this.time * 1.3 + p.ph * 3) > 0.97) { ctx.fillStyle = '#ffffff'; ctx.fillRect(nx, ny - 1, 1, 3); ctx.fillRect(nx - 1, ny, 3, 1); }
    }
    ctx.globalAlpha = 1;
  }
}

// =====================================================================================================================
// Everything a room asked for, as one.
// =====================================================================================================================
export class CastleWalls {
  constructor(scene, cfg) {
    this.scene = scene;
    this.parts = [];
    if (cfg.climb) this.parts.push(this.climb = new WallClimb(scene, cfg.climb));
    if (cfg.underIce) this.parts.push(new UnderIce(scene, cfg.underIce));
    if (cfg.petalStream) this.parts.push(new PetalStream(scene, cfg.petalStream));
  }

  update(dt, input) {
    let took = false;
    for (const part of this.parts) if (part.update?.(dt, input)) took = true;
    return took;
  }

  tryKey(input) { return this.parts.some((part) => part.tryKey?.(input)); }

  sceneTick(dt) { for (const part of this.parts) if (!(part instanceof WallClimb)) part.update?.(dt, null); else part.time += dt; }

  command(step) { for (const part of this.parts) part.command?.(step); }

  drawFloor(ctx) { for (const part of this.parts) part.drawFloor?.(ctx); }

  drawOver(ctx) { for (const part of this.parts) part.drawOver?.(ctx); }

  // Over the night's shade (overworldScene.js, after the lamplight).
  drawGlow(ctx) { for (const part of this.parts) part.drawGlow?.(ctx); }

  describe() { return this.parts.map((p) => p.describe?.() ?? p.constructor.name).join('; '); }
}
