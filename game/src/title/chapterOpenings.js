import { UI_WIDTH, UI_HEIGHT, SCREEN_WIDTH, SCREEN_HEIGHT, TILE_SIZE as T } from '../config.js';
import { inUiSpace } from '../engine/screen.js';
import { textSection } from '../engine/textLoader.js';
import { music } from '../audio/music.js';
import { peekSave } from '../state/saveGame.js';
import { Room } from '../overworld/room.js';
import { drawText, textWidth } from '../ui/text.js';
import { OPENINGS } from './openings/index.js';

// Chapter openings (draft, 6 Dec 2026). Each chapter starts with its own short scene: black, a little
// picture of the chapter's place moving, CHAPTER N, and then the chapter's name landing, with a sting.
// They play:
//   - when a chapter starts (New Game for chapter 1; after the between-chapters card for the rest:
//     OverworldScene's end_chapter, src/overworld/overworldScene.js),
//   - shortened (about 3.5 s) when a save is loaded, for the chapter it's in (src/main.js),
//   - from CHAPTERS on the title screen, to watch again (src/title/chapterSelectScene.js).
// Each opening is its own file in src/title/openings/ (one per chapter); this file is what they share:
// the scene that plays one, the words (text/chapter_openings.txt), a way to lay out the title, and the
// real rooms' tiles and props to build a picture from (stagePicture).

const TEXT_FILE = 'chapter_openings.txt';
// The full opening can be skipped (Z, X or C) after this long; a short one at once.
const SKIP_AFTER = 0.8;
const SHORT_SKIP_AFTER = 0.15;
// How long a short opening lasts, and how long the black takes to lift at its start.
const SHORT_SECONDS = 3.6;
const SHORT_FADE_IN = 0.45;
// The fade to black at the end (or on a skip).
const FADE_OUT = 0.7;
const SKIP_FADE = 0.35;
// The sting's instruments load the first time; the picture waits for it, but never longer than this.
const WAIT_FOR_MUSIC = 1.5;

// (Plain functions, not arrows: the openings' files can use them while this one is still loading.)
export function ease(x) {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}
export function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}
// Repeatable pseudo-random numbers, so a particle is in the same place every time t is the same.
export function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// "CHAPTER ONE" and the chapter's name, from text/chapter_openings.txt.
export function openingWords(chapter) {
  return { number: textSection(TEXT_FILE, `chapter_${chapter}_number`)[0], name: textSection(TEXT_FILE, `chapter_${chapter}_name`)[0] };
}

// The scene. `next()` builds what comes after (the chapter's first room, the loaded save, or the
// CHAPTERS list again). `short`: the quick version, for loading a save.
export class ChapterOpeningScene {
  constructor(chapter, next, { short = false } = {}) {
    this.chapter = chapter;
    this.opening = OPENINGS[chapter] ?? null;
    this.next = next;
    this.short = short;
    this.time = 0;
    this.waited = 0;
    this.leaving = null;
    this.done = false;
  }

  // Where in the opening's own timeline we are.
  get t() {
    return this.short ? this.opening.shortFrom + this.time : this.time;
  }

  get length() {
    return this.short ? SHORT_SECONDS : this.opening.length;
  }

  enter(game) {
    this.game = game;
    if (!this.opening) {
      this.finish();
      return;
    }
    // The sting from its top, or (short) from its last part, where the name lands.
    music.play(null);
    music.play(this.opening.song, null, this.short ? 'land' : null);
    // It's a sting, not a song: no "now playing" card for it.
    music.nowPlaying = null;
  }

  finish() {
    if (this.done) return;
    this.done = true;
    this.game.changeScene(this.next());
  }

  update(dt, input) {
    if (this.done) return;
    // Hold the picture until the sting has actually started (its recordings load the first time).
    const song = music.current;
    if (song && !Number.isFinite(song.startTime) && this.waited < WAIT_FOR_MUSIC && this.time === 0) {
      this.waited += dt;
      return;
    }
    this.time += dt;
    if (this.leaving == null) {
      const skip = ['confirm', 'cancel', 'menu'].some((key) => input.wasPressed(key));
      if (skip && this.time >= (this.short ? SHORT_SKIP_AFTER : SKIP_AFTER)) this.leaving = { at: this.time, fade: SKIP_FADE };
      else if (this.time >= this.length - FADE_OUT) this.leaving = { at: this.time, fade: this.length - this.time };
    }
    if (this.leaving && this.time >= this.leaving.at + this.leaving.fade) this.finish();
  }

  // The black over everything: lifting at a short one's start, falling at the end.
  cover() {
    let dark = 0;
    if (this.short) dark = 1 - ease(this.time / SHORT_FADE_IN);
    if (this.leaving) dark = Math.max(dark, clamp01((this.time - this.leaving.at) / Math.max(0.01, this.leaving.fade)));
    return dark;
  }

  draw(ctx) {
    if (!this.opening) return;
    drawOpening(ctx, this.opening, this.t, this.chapter);
    const dark = this.cover();
    if (dark > 0) {
      inUiSpace(ctx, () => {
        ctx.fillStyle = `rgba(0, 0, 0, ${dark.toFixed(3)})`;
        ctx.fillRect(0, 0, UI_WIDTH, UI_HEIGHT);
      });
    }
  }
}

// New Game: chapter 1's opening in full, then `go()` (src/main.js).
export function newGameOpening(go) {
  return new ChapterOpeningScene(1, go);
}

// Carrying on from the save: a short opening for the chapter it's in, then `go()`. With no save,
// it's a new game, so chapter 1's in full.
export function continueOpening(go) {
  const chapter = peekSave()?.world?.chapter;
  if (!chapter) return new ChapterOpeningScene(1, go);
  return new ChapterOpeningScene(chapter, go, { short: true });
}

// One frame of an opening, `t` seconds in: its picture in world pixels (320x240), then its title in
// UI pixels (640x480). Used by the scene and by tools/preview.html?opening=N&t=S.
export function drawOpening(ctx, opening, t, chapter = opening.chapter) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
  ctx.clip();
  opening.draw(ctx, t);
  ctx.restore();
  inUiSpace(ctx, () => opening.drawTitle(ctx, t, openingWords(chapter)));
}

// --- The title. ---

// Where the two lines sit unless an opening moves them: CHAPTER N small, the name big under it.
export const TITLE = { cx: UI_WIDTH / 2, numberY: 168, nameY: 204, numberSize: 30, nameSize: 72 };

// The name's size: as big as `size`, smaller if it wouldn't fit across.
export function fitSize(ctx, text, size, room = UI_WIDTH - 90) {
  return Math.min(size, Math.floor((size * room) / textWidth(ctx, text, size)));
}

// Draws `text` one letter at a time, centred on cx. `look(i, count, char)` gives each letter
// { dx, dy, alpha, color, shadow, outline } (any left out are the defaults in `base`). Spaces are skipped.
export function drawLetters(ctx, text, cx, y, size, look, base = {}) {
  const chars = [...text];
  const widths = chars.map((c) => textWidth(ctx, c, size));
  const total = widths.reduce((a, b) => a + b, 0);
  let x = cx - total / 2;
  chars.forEach((c, i) => {
    const w = widths[i];
    if (c !== ' ') {
      const l = { dx: 0, dy: 0, alpha: 1, ...base, ...look(i, chars.length, c, x + w / 2) };
      if (l.alpha > 0.002) {
        ctx.save();
        ctx.globalAlpha *= Math.min(1, l.alpha);
        let lx = Math.round(x + l.dx);
        let ly = Math.round(y + l.dy);
        // A letter can turn (`rot`, radians) about its middle.
        if (l.rot) {
          ctx.translate(lx + w / 2, ly + size / 2);
          ctx.rotate(l.rot);
          lx = -w / 2;
          ly = -size / 2;
        }
        drawText(ctx, c, lx, ly, { size, color: l.color ?? '#fff', shadow: l.shadow ?? null, outline: l.outline ?? null });
        ctx.restore();
      }
    }
    x += w;
  });
}

// A plain line of text with an alpha.
export function drawLine(ctx, text, cx, y, size, { alpha = 1, color = '#fff', shadow = null, outline = null } = {}) {
  if (alpha <= 0.002) return;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, alpha);
  drawText(ctx, text, cx, y, { size, color, shadow, outline, align: 'center' });
  ctx.restore();
}

// A soft glow behind the title (UI pixels).
export function titleGlow(ctx, cx, cy, radius, color, alpha) {
  if (alpha <= 0) return;
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius);
  g.addColorStop(0, `rgba(${color}, ${(0.32 * alpha).toFixed(3)})`);
  g.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
}

// --- Pictures from the game's own tiles and props. ---

// A little stage built from the real tile painters and props: `data` is a room like any in
// src/data/rooms/ (id, area, tiles, props...), drawn once into a picture of the whole of it. Cached.
// `layer`: 'all' (the default); 'back', everything but the standing tiles (trees, pillars) from row
// `from` down; or 'front', only those, on nothing, to draw over something walking between them.
const PICTURES = new Map();
export function stagePicture(data, { layer = 'all', from = 0 } = {}) {
  const key = `${data.id}:${layer}:${from}`;
  if (PICTURES.has(key)) return PICTURES.get(key);
  const room = new Room({ playerStart: { x: 0, y: 0 }, doors: [], cutscenes: [], ...data, props: data.props ?? [] });
  const canvas = document.createElement('canvas');
  canvas.width = room.pixelWidth;
  canvas.height = room.pixelHeight;
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  if (layer !== 'front') g.drawImage(room.background, 0, 0);
  const inFront = (sortY) => sortY > from * T;
  // Standing tiles (trees, pillars) and props, sorted by their feet, drawn a screen at a time (they
  // only draw themselves when they're on the screen the camera is looking at).
  const things = [
    ...room.standing.filter((s) => (layer === 'all' ? true : layer === 'front' ? inFront(s.sortY) : !inFront(s.sortY))).map((s) => ({ sortY: s.sortY, draw: s.draw })),
    ...(layer === 'front' ? [] : room.props.map((p) => ({ sortY: p.sortY ?? p.y + T, draw: (c, camera) => p.draw(c, camera) }))),
  ].sort((a, b) => a.sortY - b.sortY);
  for (let y = 0; y < room.pixelHeight; y += SCREEN_HEIGHT) {
    for (let x = 0; x < room.pixelWidth; x += SCREEN_WIDTH) {
      const camera = { x, y };
      g.save();
      g.beginPath();
      g.rect(x, y, SCREEN_WIDTH, SCREEN_HEIGHT);
      g.clip();
      g.translate(x, y);
      for (const thing of things) thing.draw(g, camera);
      g.restore();
    }
  }
  const picture = { canvas, room, width: room.pixelWidth, height: room.pixelHeight };
  PICTURES.set(key, picture);
  return picture;
}

// A darkness with holes in it: `lights` is a list of { x, y, r, a } (world pixels, radius, how bright).
// Drawn over the picture so only what the lights reach shows.
let darkCanvas = null;
export function drawDarkness(ctx, lights, depth = 1, tint = '0, 0, 0') {
  if (!darkCanvas) {
    darkCanvas = document.createElement('canvas');
    darkCanvas.width = SCREEN_WIDTH;
    darkCanvas.height = SCREEN_HEIGHT;
  }
  const g = darkCanvas.getContext('2d');
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
  g.fillStyle = `rgba(${tint}, ${depth})`;
  g.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
  g.globalCompositeOperation = 'destination-out';
  for (const { x, y, r, a = 1 } of lights) {
    if (r <= 0 || a <= 0) continue;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(0, 0, 0, ${a})`);
    grad.addColorStop(0.55, `rgba(0, 0, 0, ${a * 0.7})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.globalCompositeOperation = 'source-over';
  ctx.drawImage(darkCanvas, 0, 0);
}

// A warm wash of light (additive), world pixels.
export function drawGlow(ctx, x, y, r, color, alpha) {
  if (alpha <= 0 || r <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, `rgba(${color}, ${alpha.toFixed(3)})`);
  grad.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

// Black at the edges of the screen, `strength` 0 to 1 (world pixels).
export function drawVignette(ctx, strength = 1, inner = 70, outer = 200) {
  const g = ctx.createRadialGradient(SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2, inner, SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2, outer);
  g.addColorStop(0, 'rgba(0, 0, 0, 0)');
  g.addColorStop(1, `rgba(0, 0, 0, ${strength.toFixed(3)})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
}

// The whole screen black at `alpha` (world pixels).
export function blackout(ctx, alpha) {
  if (alpha <= 0) return;
  ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(1, alpha).toFixed(3)})`;
  ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
}
