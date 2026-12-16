import { TILE_SIZE as T, UI_SCALE, UI_WIDTH, UI_HEIGHT, SCREEN_WIDTH } from '../config.js';
import { inUiSpace } from '../engine/screen.js';
import { drawText, textWidth, wrapLines } from '../ui/text.js';
import { textFile } from '../engine/textLoader.js';
import { sfx } from '../audio/music.js';
import { WORLD_STATE } from '../state/saveGame.js';

// FLOATING NARRATION (draft, 11 Dec 2026; chapter 7 act two, the Moat): words drawn straight over the world or
// the sky, with no box and no portrait. White pixel letters with a soft dark edge, typed out a letter at a time,
// held a moment, then faded away. ("* A new sun... is rising.", over the sky beside a cliff you've just climbed.)
//
// Three ways to show it:
//
// 1. A scene step (scenePlayer.js):
//      { do: 'narrate', text: '* The sea. All of it.', at: { x: 12, y: 4 } }
//    text     the words; '\n' starts a new line
//    at       a tile: the words sit over that spot of the world (centred on it) and move with it as the view pans
//    screen   { x, y } in screen pixels (320 x 240) instead: the words stay put on the screen
//             (with neither: centred a fifth of the way down the screen)
//    align    'center' (the default) or 'left' (then `at`/`screen` is where the lines start)
//    hold     seconds to stay once typed (default 2 + a little for each letter); fade: seconds to fade (0.9)
//    speed    letters a second (default 22); quiet: true for no typing blips
//    wait     false: the scene goes straight on while it types. Otherwise the scene waits till it has been typed
//             and held (not for the fade). Z hurries the typing along.
//
// 2. A room trigger, walking onto tiles (the room's `narrations`):
//      narrations: [
//        { x: 10, y: 3, w: 4, h: 1, text: 'sun_rising', at: { x: 16, y: 1 } },
//      ],
//    x, y, w, h   the tiles that set it off (w and h default 1)
//    text         a section of the room's `textFile` (its first entry) if there is one by that name, otherwise
//                 the words themselves
//    at, screen, align, hold, speed, quiet    as above
//    after, until a scene that must have played / must not have played yet
//    once         true (the default): once ever (remembered in the save); 'visit': once each time you come
//                 into the room
//    id           a name to remember it by (defaults to the room's id and its place in the list)
//
// 3. On a climb (climbing.js `climbEvents`): { ring: [x, y], narrate: 'text', at: { x, y } } shows it the moment
//    you catch that ring (or haul up over the edge at that clifftop ring).
//
// It never stops you moving: walking on while it's up is fine.
//
// The scene step also answers to the name `skyText` (the Moat plan's): { do: 'skyText', text, at: 'sky' | [x, y]
// | { x, y }, hold, align: 'centre' }. 'sky' (or no `at`) puts it a fifth of the way down the screen.
//
// FLOATING ONE-LINERS over townsfolk (no box, nothing stops): a prop with `floats` says one of its lines in a
// small bubble when you walk near, now and then.
//   { sprite: 'c7f_washer', npc: 'tw_washer', x: 6, y: 9, floats: 'washer_floats' }
//   floats       a section of the room's `textFile` (each entry one line, said in turn), or an array of lines
//   floatNear    tiles (3): how near you have to be
//   floatEvery   seconds (7) before the same person says another

const TYPE_SPEED = 22;
const FADE = 0.9;
const SIZE = 32;             // UI pixels (16 game pixels): the dialogue's pixel font, a size up
const LINE = 34;
const EDGE = 'rgba(14, 10, 24, ';

const clamp01 = (v) => Math.max(0, Math.min(1, v));

// How long a letter takes: a beat longer after a full stop, a comma or an ellipsis.
function letterSeconds(ch, speed) {
  const base = 1 / speed;
  if (ch === '.' || ch === '!' || ch === '?') return base * 5;
  if (ch === ',') return base * 3;
  return base;
}

// The words for a room's trigger: a section of the room's text file if it has one by that name.
export function narrationWords(roomData, text, turn = 0) {
  if (roomData?.textFile) {
    try {
      const entries = textFile(roomData.textFile)[text];
      if (entries?.length) return entries[Math.min(turn, entries.length - 1)];
    } catch { /* not loaded: use the words as they are */ }
  }
  return String(text ?? '');
}

export class Narration {
  constructor(scene) {
    this.scene = scene;
    this.items = [];
    this.visited = new Set();
    this.floats = [];
    this.floatClock = 1.5;
  }

  // Shows some words (see the top of this file). Returns the shown item: `item.untilDone` is how long (seconds)
  // it takes to type and hold, which a waiting scene step counts down.
  show(spec) {
    const text = String(spec.text ?? '');
    // The plan's shapes: at: 'sky' (the default place), at: [x, y], align: 'centre'.
    if (spec.at === 'sky') spec = { ...spec, at: null };
    else if (Array.isArray(spec.at)) spec = { ...spec, at: { x: spec.at[0], y: spec.at[1] } };
    if (spec.align === 'centre') spec = { ...spec, align: 'center' };
    const speed = spec.speed ?? TYPE_SPEED;
    let typeSeconds = 0;
    for (const ch of text) typeSeconds += letterSeconds(ch, speed);
    const hold = spec.hold ?? (2 + text.length * 0.03);
    const item = {
      text, lines: text.split('\n'), speed, quiet: Boolean(spec.quiet),
      at: spec.at ?? null, screen: spec.screen ?? null, align: spec.align ?? 'center',
      shown: 0, clock: 0, t: 0, hold, fade: spec.fade ?? FADE, phase: 'type', blips: 0,
      untilDone: typeSeconds + hold,
    };
    // A new one at the same spot takes over from the old (which fades at once).
    for (const old of this.items) if (old.phase !== 'fade' && sameSpot(old, item)) { old.phase = 'fade'; old.t = 0; }
    this.items.push(item);
    return item;
  }

  clear() {
    this.items = [];
  }

  get busy() {
    return this.items.some((i) => i.phase === 'type' || i.phase === 'hold');
  }

  // `hurry`: Z was pressed while a scene waits on it: the typing finishes at once.
  update(dt, hurry = false) {
    for (const item of this.items) {
      if (item.phase === 'type') {
        if (hurry) item.shown = item.text.length;
        item.clock -= dt;
        while (item.clock <= 0 && item.shown < item.text.length) {
          const ch = item.text[item.shown];
          item.shown++;
          item.clock += letterSeconds(ch, item.speed);
          if (!item.quiet && ch.trim() && ch !== '*' && item.blips++ % 2 === 0) sfx('type');
        }
        if (item.shown >= item.text.length) { item.phase = 'hold'; item.t = 0; }
      } else {
        item.t += dt;
        if (item.phase === 'hold' && item.t >= item.hold) { item.phase = 'fade'; item.t = 0; }
        else if (item.phase === 'fade' && item.t >= item.fade) item.phase = 'done';
      }
    }
    this.items = this.items.filter((i) => i.phase !== 'done');
    this.checkTriggers();
    this.updateFloats(dt);
  }

  // Townsfolk with `floats`: a line in a bubble as you pass.
  updateFloats(dt) {
    const scene = this.scene;
    for (const f of this.floats) f.t += dt;
    this.floats = this.floats.filter((f) => f.t < f.life);
    this.floatClock -= dt;
    if (this.floatClock > 0 || scene.cutscene || scene.textbox?.isOpen || !scene.room?.props) return;
    const p = scene.player;
    this.floatTurns ??= new Map();
    for (const prop of scene.room.props) {
      if (!prop.floats || prop.hidden) continue;
      const cx = prop.x + (prop.width ?? T) / 2;
      const feet = prop.y + T;
      if (Math.hypot(p.x - cx, p.y - feet) > (prop.floats && prop.floatNear ? prop.floatNear : 3) * T) continue;
      const turn = this.floatTurns.get(prop) ?? { n: 0, next: 0 };
      if (scene.time < turn.next) continue;
      const lines = Array.isArray(prop.floats) ? prop.floats : floatLinesOf(scene.roomData, prop.floats);
      if (!lines.length) continue;
      const text = lines[turn.n % lines.length];
      this.floatTurns.set(prop, { n: turn.n + 1, next: scene.time + (prop.floatEvery ?? 7) });
      this.floats.push({ prop, text, t: 0, life: Math.max(2.2, text.length * 0.065) });
      this.floatClock = 2.5;
      return;
    }
  }

  // The room's `narrations`, set off by walking onto their tiles.
  checkTriggers() {
    const scene = this.scene;
    const list = scene.roomData?.narrations;
    if (!list?.length || scene.cutscene || scene.doorway || scene.textbox?.isOpen) return;
    const [tx, ty] = scene.player.tilePosition();
    const seen = WORLD_STATE.seenScenes ?? [];
    list.forEach((n, i) => {
      if (tx < n.x || ty < n.y || tx >= n.x + (n.w ?? 1) || ty >= n.y + (n.h ?? 1)) return;
      if ((n.after && !seen.includes(n.after)) || (n.until && seen.includes(n.until))) return;
      const key = n.id ?? `${scene.roomData.id}:${i}`;
      if (n.once === 'visit' || n.once === false) {
        if (this.visited.has(key)) return;
        this.visited.add(key);
      } else {
        WORLD_STATE.narrated ??= [];
        if (WORLD_STATE.narrated.includes(key)) return;
        WORLD_STATE.narrated.push(key);
      }
      this.show({ ...n, text: narrationWords(scene.roomData, n.text) });
    });
  }

  // Where an item's words go, in UI pixels: { x, y } for the top of its first line.
  placeOf(item) {
    const cam = this.scene.camera;
    if (item.at) return { x: ((item.at.x + 0.5) * T - cam.x) * UI_SCALE, y: ((item.at.y + 0.5) * T - cam.y) * UI_SCALE - (item.lines.length * LINE) / 2 };
    if (item.screen) return { x: item.screen.x * UI_SCALE, y: item.screen.y * UI_SCALE };
    return { x: (SCREEN_WIDTH / 2) * UI_SCALE, y: UI_HEIGHT / 5 };
  }

  // The townsfolk's bubbles (drawn under the narration).
  drawFloats(ctx) {
    const cam = this.scene.camera;
    for (const f of this.floats) {
      const prop = f.prop;
      const head = prop.y + T - (prop.sprite?.height ?? 24);
      drawWordBubble(ctx, f.text, prop.x + (prop.width ?? T) / 2 - cam.x, head - cam.y + 2, { pop: clamp01(f.t / 0.12), alpha: clamp01((f.life - f.t) / 0.3) });
    }
  }

  draw(ctx) {
    this.drawFloats(ctx);
    if (!this.items.length) return;
    inUiSpace(ctx, () => {
      for (const item of this.items) {
        const alpha = item.phase === 'fade' ? 1 - clamp01(item.t / item.fade) : 1;
        if (alpha <= 0) continue;
        const place = this.placeOf(item);
        let left = item.shown;
        item.lines.forEach((line, i) => {
          const part = line.slice(0, Math.max(0, left));
          left -= line.length + 1;
          if (!part) return;
          // Each line is placed by its full width, so centred words don't shuffle along as they type.
          const full = textWidth(ctx, line, SIZE);
          let x = item.align === 'left' ? place.x : place.x - full / 2;
          x = Math.round(Math.max(8, Math.min(UI_WIDTH - full - 8, x)));
          const y = Math.round(place.y + i * LINE);
          drawSoftWords(ctx, part, x, y, alpha);
        });
      }
    });
  }
}

function floatLinesOf(roomData, section) {
  if (!roomData?.textFile) return [String(section)];
  try {
    const entries = textFile(roomData.textFile)[section];
    if (entries?.length) return entries;
  } catch { /* not loaded */ }
  return [String(section)];
}

function sameSpot(a, b) {
  if (a.at && b.at) return a.at.x === b.at.x && a.at.y === b.at.y;
  if (a.screen && b.screen) return a.screen.x === b.screen.x && a.screen.y === b.screen.y;
  return !a.at && !b.at && !a.screen && !b.screen;
}

// White letters with a soft dark edge: a wide faint halo, a tighter darker one, then the words.
export function drawSoftWords(ctx, text, x, y, alpha = 1, size = SIZE) {
  ctx.save();
  for (const [r, a] of [[4, 0.16], [3, 0.22], [2, 0.42]]) {
    const style = `${EDGE}${(a * alpha).toFixed(3)})`;
    for (const [dx, dy] of [[-r, 0], [r, 0], [0, -r], [0, r], [-r * 0.7, -r * 0.7], [r * 0.7, -r * 0.7], [-r * 0.7, r * 0.7], [r * 0.7, r * 0.7]]) {
      drawText(ctx, text, Math.round(x + dx), Math.round(y + dy), { size, color: style });
    }
  }
  drawText(ctx, text, x, y, { size, color: `rgba(255, 255, 255, ${alpha.toFixed(3)})` });
  ctx.restore();
}

// A small speech bubble over a spot of the world (screen pixels, 320 x 240), for a shout or a word from a
// window: no box at the bottom, no portrait. `pop` (0 to 1) as it appears, `alpha` as it goes.
// (draft, 13 Dec 2026) Now drawSpeechBubble below, pointing at that spot: long words wrap, '\n' starts a line.
export function drawWordBubble(ctx, text, sx, sy, { pop = 1, alpha = 1, size = 16 } = {}) {
  return drawSpeechBubble(ctx, text, { x: sx, y: sy, w: 0, h: 0 }, { pop, alpha, size, sides: ['up', 'down'] });
}

// (draft, 13 Dec 2026) A speech bubble for someone in the world. The words wrap to `maxWidth` (UI pixels) and the
// box is sized to them: white, a dark edge, the corners cut, a stepped tail pointing at the speaker. `anchor` is
// the speaker's box in screen pixels (320 x 240): the bubble sits above it, or below, left or right of it when
// above would cover anything in `avoid` (boxes in screen pixels: the player, other bubbles) or run off the screen.
// Always kept on the screen. Returns the box it used, in screen pixels (to keep the next bubble clear of it).
const BUBBLE_INK = '#120c1c';
const BUBBLE_SHADE = '#d6d2e2';
export function drawSpeechBubble(ctx, text, anchor, {
  pop = 1, alpha = 1, size = 16, maxWidth = 184, avoid = [], sides: wanted,
} = {}) {
  let used = null;
  const sides = wanted ?? ['up', 'down', 'right', 'left'];
  inUiSpace(ctx, () => {
    const S = UI_SCALE;
    // Wrapped, then evened out: as narrow as it can be without another line (no lone word left on the last).
    let lines = wrapLines(ctx, String(text ?? ''), maxWidth, size);
    for (let mw = maxWidth - 8; lines.length > 1 && mw > 40; mw -= 8) {
      const tighter = wrapLines(ctx, String(text ?? ''), mw, size);
      if (tighter.length > lines.length) break;
      lines = tighter;
    }
    const lh = size - 2;
    const w = Math.ceil(Math.max(8, ...lines.map((l) => textWidth(ctx, l, size)))) + 14;
    const h = lines.length * lh + 9;
    const TAIL = 8;
    const M = 4;
    const a = { x: anchor.x * S, y: anchor.y * S, w: (anchor.w ?? 0) * S, h: (anchor.h ?? 0) * S };
    const acx = a.x + a.w / 2;
    const acy = a.y + a.h / 2;
    const away = (Array.isArray(avoid) ? avoid : [avoid]).filter(Boolean).map((b) => ({ x: b.x * S, y: b.y * S, w: b.w * S, h: b.h * S }));
    const spot = {
      up: { x: acx - w / 2, y: a.y - TAIL - h },
      down: { x: acx - w / 2, y: a.y + a.h + TAIL },
      right: { x: a.x + a.w + TAIL, y: acy - h / 2 },
      left: { x: a.x - TAIL - w, y: acy - h / 2 },
    };
    const hit = (p, b) => p.x < b.x + b.w && p.x + w > b.x && p.y < b.y + b.h && p.y + h > b.y;
    let best = null;
    sides.forEach((side, i) => {
      const want = spot[side];
      const p = { x: Math.round(Math.max(M, Math.min(UI_WIDTH - M - w, want.x))), y: Math.round(Math.max(M, Math.min(UI_HEIGHT - M - h, want.y))) };
      // Covering the player or another bubble is worst; then being pushed far off its place (and over the speaker).
      const cost = away.filter((b) => hit(p, b)).length * 1000 + Math.hypot(p.x - want.x, p.y - want.y) * 2 + (hit(p, a) ? 200 : 0) + i * 5;
      if (!best || cost < best.cost) best = { ...p, side, cost };
    });
    const { x, side } = best;
    const y = Math.round(best.y + (side === 'up' ? 1 : side === 'down' ? -1 : 0) * (1 - pop) * 6);
    ctx.globalAlpha = clamp01(Math.min(pop, alpha));
    // The tail: a stepped wedge from the box's edge to the speaker.
    const tail = (fill, grow) => {
      ctx.fillStyle = fill;
      for (let i = 0; i < TAIL; i++) {
        const half = Math.max(0, Math.round((TAIL - i) / 2) - 1) + grow;
        if (side === 'up' || side === 'down') {
          const tx = Math.round(Math.max(x + 10, Math.min(x + w - 10, acx)));
          const ty = side === 'up' ? y + h - 2 + i : y + 1 - i;
          ctx.fillRect(tx - half, ty, half * 2 + 1, 1);
        } else {
          const ty = Math.round(Math.max(y + 8, Math.min(y + h - 8, acy)));
          const tx = side === 'left' ? x + w - 2 + i : x + 1 - i;
          ctx.fillRect(tx, ty - half, 1, half * 2 + 1);
        }
      }
    };
    // The dark edge (corners cut), the tail's edge, the white, a soft shade along the bottom, the tail's white.
    ctx.fillStyle = BUBBLE_INK;
    ctx.fillRect(x + 2, y, w - 4, h);
    ctx.fillRect(x, y + 2, w, h - 4);
    ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    tail(BUBBLE_INK, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 3, y + 2, w - 6, h - 4);
    ctx.fillRect(x + 2, y + 3, w - 4, h - 6);
    ctx.fillStyle = BUBBLE_SHADE;
    ctx.fillRect(x + 3, y + h - 4, w - 6, 2);
    ctx.fillRect(x + 2, y + h - 5, 1, 2);
    ctx.fillRect(x + w - 3, y + h - 5, 1, 2);
    tail('#ffffff', 0);
    lines.forEach((line, i) => drawText(ctx, line, x + w / 2, y + 3 + i * lh, { size, color: BUBBLE_INK, align: 'center' }));
    ctx.globalAlpha = 1;
    used = { x: x / S, y: y / S, w: w / S, h: h / S };
  });
  return used;
}
