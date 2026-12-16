import { SCREEN_WIDTH, SCREEN_HEIGHT, UI_WIDTH, UI_HEIGHT, TILE_SIZE as T } from '../config.js';
import { inUiSpace } from '../engine/screen.js';
import { drawText } from '../ui/text.js';
import { whiteScale } from '../state/settings.js';

// (draft, 29 Nov 2026) THE EDIT: a scene cut like a movie trailer or a fan edit, for a joke (the Barrow
// Tortoise getting off the gate, very slowly, in chapter 6). Five steps, each going straight on (none of
// them waits: put a `wait` after one to hold it). Everything is put back when the scene ends or is skipped.
//
//   { do: 'letterbox' }                 black bars slam in top and bottom, like a film (`size`: how tall
//                                       each is, in view pixels, 26 usual; `seconds`: how long they take,
//                                       0.14 usual, with a little bounce as they land).
//   { do: 'letterbox', off: true }      they slide away again (`seconds`, 0.3 usual).
//   { do: 'flash' }                     the view flashes white and fades over `seconds` (0.35 usual;
//                                       `color` '255, 255, 255'). `invert: true` opens it with an impact
//                                       frame: the picture turned black-and-white negative for a blink
//                                       (`invert: 0.12` for longer). Dimmed with REDUCE FLASHING, and no
//                                       negative at all then.
//   { do: 'zoom', on: 'tortoise', scale: 2.5 }
//                                       the view pushes in on someone (`on`, an actor id or 'player') or a
//                                       tile (`at: {x, y}`), `scale` times bigger, over `seconds` (0 is a hard
//                                       cut). `dx`/`dy` nudge the aim (view pixels from their feet: a foot, a
//                                       face). `punch: true` overshoots a little and snaps back (a zoom-punch);
//                                       `tilt` turns the view that many degrees (a Dutch angle); `mirror: true`
//                                       flips it (a reverse angle). It follows them if they move. With no `on`,
//                                       `at` or `scale`: back out to the usual view (`seconds` again).
//                                       Only the room is zoomed: the text box stays where it is.
//   { do: 'freeze' }                    freeze-frame: the picture stops dead (drained of colour a little) and
//                                       everyone in the scene stops where they are, though text and `wait`s
//                                       go on. Don't put a `walk` in while frozen.
//   { do: 'freeze', off: true }         and it all moves again.
//   { do: 'caption', text: 'PART ONE', sub: 'THE FOOT' }
//                                       a title card: big words slammed across a band over the middle of the
//                                       view, `sub` smaller under them. `style: 'tag'` is a small one up in the
//                                       corner instead, with a blinking red dot and a running timecode, like
//                                       the REPLAY on a recording. With no `text`: the card goes.
//
// (draft, 7 Dec 2026) For the dojo's training montages, a CUT between shots:
//   { do: 'wipe' }                      a band of blossom sweeps across and covers the view (`style: 'brush'`: a
//                                       stroke of dark ink instead), then sweeps on off it. `dir`: 'right' (the
//                                       usual), 'left', 'down' or 'up'; `seconds` the whole wipe (0.8); `hold` how
//                                       long it stays fully covered (0.12). THIS ONE WAITS, until the view is
//                                       covered: the steps after it (a camera `cut`, a `time`, people moved with
//                                       `appear`) happen under it, and the next shot is uncovered. The `shot`
//                                       step (scenePlayer.js) is a wipe, a cut and a new time of day in one.
//   { do: 'grade', to: 'dusk', seconds: 2 }   a colour grade over the shot, so the hour reads at a glance in a
//                                       quick cut (the room's own daylight is gentle): 'dawn', 'noon' (none),
//                                       'dusk', 'night'. Slides there over `seconds` (0 jumps). Goes at the end.

const BAR_SIZE = 26;
// (draft, 7 Dec 2026) The montage's colour grades: [r, g, b, alpha] laid over the shot.
const GRADES = {
  noon: [255, 255, 255, 0],
  dawn: [255, 190, 175, 0.2],
  dusk: [255, 118, 72, 0.26],
  night: [34, 44, 118, 0.4],
  // (7 Dec 2026) A fade to black (and back with 'noon').
  black: [0, 0, 0, 1],
};
const clamp01 = (k) => Math.min(1, Math.max(0, k));
const lerp = (a, b, k) => a + (b - a) * k;
// Overshoots and settles: a slam or a punch.
const backOut = (k) => {
  const c = 2.2;
  return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2;
};
const smooth = (k) => k * k * (3 - 2 * k);

let scratch = null;
function scratchCanvas(w, h) {
  if (!scratch || scratch.width !== w || scratch.height !== h) {
    scratch = document.createElement('canvas');
    scratch.width = w;
    scratch.height = h;
  }
  return scratch;
}

export class EditFx {
  constructor() {
    this.reset();
  }

  // Everything back as it was: no bars, no zoom, no freeze, no card.
  reset() {
    this.bars = { from: 0, to: 0, t: 1, seconds: 0, size: BAR_SIZE };
    this.flashes = [];
    this.lens = { from: { scale: 1, tilt: 0 }, to: { scale: 1, tilt: 0 }, t: 1, seconds: 0, punch: false, mirror: false, aim: null, aimFrom: null };
    this.lastAim = null;
    this.frozen = false;
    this.still = null;
    this.caption = null;
    this.captionGoing = null;
    this.wipe = null;
    this.grade = { from: GRADES.noon, to: GRADES.noon, t: 1, seconds: 0 };
  }

  gradeNow() {
    const g = this.grade;
    const k = g.seconds > 0 ? smooth(clamp01(g.t / g.seconds)) : 1;
    return g.from.map((v, i) => lerp(v, g.to[i], k));
  }

  // (draft, 7 Dec 2026) Whether a wipe has the view covered yet (or there's no wipe going).
  wipeCovered() {
    return !this.wipe || this.wipe.t >= this.wipe.half;
  }

  apply(step) {
    switch (step.do) {
      case 'letterbox': {
        // (Patrick, 9 Dec 2026) No black bars in any scene: the step is kept in the scenes but does nothing.
        break;
        // eslint-disable-next-line no-unreachable
        const size = step.size ?? this.bars.size ?? BAR_SIZE;
        this.bars = { from: this.barsNow(), to: step.off ? 0 : 1, t: 0, seconds: step.seconds ?? (step.off ? 0.3 : 0.14), size, slam: !step.off };
        break;
      }
      case 'flash':
        this.flashes.push({ t: 0, seconds: step.seconds ?? 0.35, color: step.color ?? '255, 255, 255', invert: step.invert === true ? 0.08 : step.invert || 0 });
        break;
      case 'zoom': {
        const out = !step.on && !step.at && step.scale === undefined;
        const now = this.lensNow();
        this.lens = {
          from: now,
          to: { scale: out ? 1 : step.scale ?? 2, tilt: out ? 0 : step.tilt ?? 0 },
          t: 0,
          seconds: step.seconds ?? (out ? 0.3 : 0.25),
          punch: Boolean(step.punch),
          mirror: !out && Boolean(step.mirror),
          aim: out ? null : { on: step.on ?? null, at: step.at ?? null, dx: step.dx ?? 0, dy: step.dy ?? 0 },
          aimFrom: this.lastAim,
        };
        if (!this.lens.seconds) this.lens.t = 1;
        break;
      }
      case 'freeze':
        this.frozen = !step.off;
        if (!this.frozen) this.still = null;
        break;
      case 'grade':
        {
          const to = GRADES[step.to] ?? GRADES.noon;
          const from = this.gradeNow();
          // From nothing (or to nothing), keep one colour all the way so a fade to black doesn't pass through grey.
          if (from[3] < 0.01) from.splice(0, 3, ...to.slice(0, 3));
          const target = to[3] < 0.01 ? [...from.slice(0, 3), 0] : to;
          this.grade = { from, to: target, t: 0, seconds: step.seconds ?? 0 };
        }
        break;
      case 'wipe': {
        const seconds = step.seconds ?? 0.8;
        this.wipe = { t: 0, half: seconds / 2, hold: step.hold ?? 0.12, dir: step.dir ?? 'right', style: step.style ?? 'petals', seed: Math.random() * 100 };
        break;
      }
      case 'caption':
        if (this.caption) this.captionGoing = { ...this.caption, gone: 0 };
        this.caption = step.text ? { text: String(step.text), sub: step.sub ? String(step.sub) : null, style: step.style ?? 'card', t: 0 } : null;
        break;
      default:
        break;
    }
  }

  // Real time: the edit's own cuts never go into slow motion.
  update(dt) {
    this.bars.t += dt;
    this.lens.t += dt;
    for (const f of this.flashes) f.t += dt;
    this.flashes = this.flashes.filter((f) => f.t < f.seconds);
    if (this.caption) this.caption.t += dt;
    this.grade.t += dt;
    if (this.wipe) {
      this.wipe.t += dt;
      if (this.wipe.t >= this.wipe.half * 2 + this.wipe.hold) this.wipe = null;
    }
    if (this.captionGoing) {
      this.captionGoing.gone += dt;
      if (this.captionGoing.gone > 0.16) this.captionGoing = null;
    }
  }

  barsNow() {
    const b = this.bars;
    const k = b.seconds > 0 ? clamp01(b.t / b.seconds) : 1;
    return lerp(b.from, b.to, b.slam ? backOut(k) : smooth(k));
  }

  lensNow() {
    const l = this.lens;
    const k = l.seconds > 0 ? clamp01(l.t / l.seconds) : 1;
    const e = l.punch ? backOut(k) : smooth(k);
    return { scale: lerp(l.from.scale, l.to.scale, e), tilt: lerp(l.from.tilt, l.to.tilt, e) };
  }

  // Where the lens points, in view pixels.
  aimPoint(camera, bodyOf) {
    const l = this.lens;
    const centre = { x: SCREEN_WIDTH / 2, y: SCREEN_HEIGHT / 2 };
    let to = centre;
    if (l.aim) {
      let spot = null;
      if (l.aim.on) {
        try { spot = bodyOf(l.aim.on); } catch { spot = null; }
      } else if (l.aim.at) spot = { x: (l.aim.at.x + 0.5) * T, y: (l.aim.at.y + 1) * T };
      if (spot) to = { x: spot.x - camera.x + l.aim.dx, y: spot.y - (spot.ground ?? 0) - camera.y + l.aim.dy };
    }
    const from = l.aimFrom ?? centre;
    const k = l.seconds > 0 ? smooth(clamp01(l.t / l.seconds)) : 1;
    return { x: lerp(from.x, to.x, k), y: lerp(from.y, to.y, k) };
  }

  // Over the room, before the text box: the zoom (or the frozen picture), then the bars, the flashes and the card.
  draw(ctx, camera, bodyOf) {
    const canvas = ctx.canvas;
    if (this.frozen && this.still) {
      inUiSpace(ctx, () => ctx.drawImage(this.still, 0, 0));
    } else {
      this.drawLens(ctx, camera, bodyOf);
      if (this.frozen) {
        // The moment it stops: keep this picture, a little drained, and show it till it goes.
        this.still = document.createElement('canvas');
        this.still.width = canvas.width;
        this.still.height = canvas.height;
        const g = this.still.getContext('2d');
        g.filter = 'saturate(0.35) contrast(1.25) brightness(1.04)';
        g.drawImage(canvas, 0, 0);
        g.filter = 'none';
        inUiSpace(ctx, () => ctx.drawImage(this.still, 0, 0));
      }
    }
    const [r, g, b, a] = this.gradeNow();
    if (a > 0.005) {
      ctx.fillStyle = `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${a.toFixed(3)})`;
      ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
    }
    this.drawWipe(ctx);
    this.drawBars(ctx);
    this.drawFlashes(ctx);
    this.drawCaption(ctx);
  }

  // The wipe: a slanted band sweeping across. Its edges are ragged with blossom (or a dry brush's bristles),
  // petals flying off the leading edge. Drawn in view pixels, along the wipe's own axis then turned to `dir`.
  drawWipe(ctx) {
    const w = this.wipe;
    if (!w) return;
    const vertical = w.dir === 'down' || w.dir === 'up';
    const along = vertical ? SCREEN_HEIGHT : SCREEN_WIDTH;
    const across = vertical ? SCREEN_WIDTH : SCREEN_HEIGHT;
    const slant = 40;
    const span = along + slant * 2 + 24;
    const ease = (k) => 1 - (1 - k) ** 3;
    // Covering: the leading edge goes from before the start to past the end. Uncovering: the trailing edge does.
    let lead;
    let trail;
    if (w.t < w.half) { lead = -slant - 12 + span * ease(clamp01(w.t / w.half)); trail = -slant - 40; }
    else { lead = along + slant + 40; trail = -slant - 12 + span * ease(clamp01((w.t - w.half - w.hold) / w.half)); }
    const brush = w.style === 'brush';
    const base = brush ? '#1c1418' : '#f3a7c4';
    const mid = brush ? '#2e2228' : '#f9c6da';
    const hi = brush ? '#4a3a40' : '#ffe6ef';
    const flip = w.dir === 'left' || w.dir === 'up';
    // A point at (a, c) on the wipe's axes, in the view.
    const pt = (a, c) => {
      const aa = flip ? along - a : a;
      return vertical ? [c, aa] : [aa, c];
    };
    const rough = (c, salt) => Math.sin(c * 0.37 + salt + w.seed) * 3 + Math.sin(c * 1.3 + salt * 2 + w.seed) * 2;
    ctx.save();
    // The band itself, row by row across (so the edges can be ragged).
    for (let c = 0; c < across; c += 2) {
      const tilt = (c / across) * slant;
      const a0 = trail - tilt + rough(c, 1);
      const a1 = lead - tilt + rough(c, 5);
      if (a1 <= a0) continue;
      ctx.fillStyle = base;
      const [x0, y0] = pt(Math.max(-2, a0), c);
      const [x1, y1] = pt(Math.min(along + 2, a1), c + 2);
      ctx.fillRect(Math.round(Math.min(x0, x1)), Math.round(Math.min(y0, y1)), Math.round(Math.abs(x1 - x0)) || 2, Math.round(Math.abs(y1 - y0)) || 2);
    }
    // Petals (or the brush's dry streaks) lying all through the band, still: it reads as a sheet of blossom.
    for (let i = 0; i < 220; i++) {
      const c = Math.floor(((Math.sin(i * 12.9898 + w.seed) * 43758.5453) % 1 + 1) % 1 * across);
      const tilt = (c / across) * slant;
      const a0 = Math.max(0, trail - tilt);
      const a1 = Math.min(along, lead - tilt);
      if (a1 - a0 < 4) continue;
      const a = a0 + ((((Math.sin(i * 78.233 + w.seed * 3) * 12543.12) % 1) + 1) % 1) * (a1 - a0);
      const [x, y] = pt(a, c);
      ctx.fillStyle = i % 4 === 0 ? hi : mid;
      if (brush) ctx.fillRect(Math.round(x), Math.round(y), vertical ? 1 : 6, vertical ? 6 : 1);
      else {
        ctx.fillRect(Math.round(x), Math.round(y), 3, 2);
        ctx.fillRect(Math.round(x) + 1, Math.round(y) - 1, 1, 1);
      }
    }
    // Petals (or flecks of ink) along both edges, and flying ahead of the leading one.
    for (let i = 0; i < 46; i++) {
      const c = ((i * 53.7 + w.seed * 7) % across + across) % across;
      const tilt = (c / across) * slant;
      const edge = i % 2 ? lead : trail;
      const ahead = i % 2 ? ((i * 13) % 17) + Math.sin(w.t * 9 + i) * 3 : -((i * 7) % 9);
      const [x, y] = pt(edge - tilt + ahead, c);
      ctx.fillStyle = i % 3 ? hi : base;
      ctx.fillRect(Math.round(x), Math.round(y), brush ? 2 : 3, brush ? 1 : 2);
    }
    ctx.restore();
  }

  drawLens(ctx, camera, bodyOf) {
    const { scale, tilt } = this.lensNow();
    const aim = this.aimPoint(camera, bodyOf);
    this.lastAim = aim;
    const mirror = this.lens.mirror;
    if (Math.abs(scale - 1) < 0.001 && Math.abs(tilt) < 0.01 && !mirror) return;
    const canvas = ctx.canvas;
    const copy = scratchCanvas(canvas.width, canvas.height);
    const g = copy.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, copy.width, copy.height);
    g.drawImage(canvas, 0, 0);
    const k = canvas.width / SCREEN_WIDTH;
    const W = canvas.width;
    const H = canvas.height;
    const angle = (tilt * Math.PI) / 180;
    // A tilted view is blown up a touch more so its corners never show past the picture.
    const cover = 1 + Math.abs(Math.sin(angle)) * (W / H + 0.2);
    const s = Math.max(1, scale) * cover;
    // Keep the picture filling the view: the aim can't go nearer the edge than half a zoomed view.
    const fx = Math.min(W - W / (2 * s), Math.max(W / (2 * s), aim.x * k));
    const fy = Math.min(H - H / (2 * s), Math.max(H / (2 * s), aim.y * k));
    inUiSpace(ctx, () => {
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);
      ctx.translate(W / 2, H / 2);
      ctx.rotate(angle);
      ctx.scale(mirror ? -s : s, s);
      ctx.translate(-fx, -fy);
      ctx.drawImage(copy, 0, 0);
    });
  }

  drawBars(ctx) {
    const k = this.barsNow();
    if (k <= 0.001) return;
    const h = Math.round(this.bars.size * k);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, SCREEN_WIDTH, h);
    ctx.fillRect(0, SCREEN_HEIGHT - h, SCREEN_WIDTH, h);
  }

  drawFlashes(ctx) {
    const dim = whiteScale();
    for (const f of this.flashes) {
      inUiSpace(ctx, () => {
        if (f.invert && f.t < f.invert && dim >= 1) {
          // The impact frame: a black-and-white negative of the picture.
          ctx.globalCompositeOperation = 'difference';
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, UI_WIDTH, UI_HEIGHT);
          ctx.globalCompositeOperation = 'saturation';
          ctx.fillStyle = '#808080';
          ctx.fillRect(0, 0, UI_WIDTH, UI_HEIGHT);
          ctx.globalCompositeOperation = 'source-over';
          return;
        }
        const since = f.t - (f.invert && dim >= 1 ? f.invert : 0);
        const left = f.seconds - (f.invert && dim >= 1 ? f.invert : 0);
        const a = (1 - clamp01(since / Math.max(0.01, left))) ** 2 * 0.9 * dim;
        if (a <= 0.005) return;
        ctx.fillStyle = `rgba(${f.color}, ${a.toFixed(3)})`;
        ctx.fillRect(0, 0, UI_WIDTH, UI_HEIGHT);
      });
    }
  }

  drawCaption(ctx) {
    if (this.captionGoing) this.drawCard(ctx, this.captionGoing, 1 - this.captionGoing.gone / 0.16, 1);
    if (this.caption) this.drawCard(ctx, this.caption, 1, null);
  }

  drawCard(ctx, card, fade, grown) {
    if (fade <= 0) return;
    if (card.style === 'tag') {
      inUiSpace(ctx, () => {
        ctx.globalAlpha = fade;
        const top = 16;
        const on = Math.floor(card.t * 2.5) % 2 === 0;
        if (on) {
          ctx.fillStyle = '#e8343c';
          ctx.beginPath();
          ctx.arc(30, top + 14, 8, 0, Math.PI * 2);
          ctx.fill();
        }
        drawText(ctx, card.text, 46, top, { size: 32, color: '#fff', outline: '#000' });
        // A timecode running on: hours, minutes, seconds and frames.
        const frames = Math.floor(card.t * 24);
        const code = `00:00:${String(Math.floor(frames / 24)).padStart(2, '0')}:${String(frames % 24).padStart(2, '0')}`;
        drawText(ctx, code, 46, top + 30, { size: 22, color: '#d8d8d8', outline: '#000' });
        ctx.globalAlpha = 1;
      });
      return;
    }
    // (draft, 7 Dec 2026) `style: 'shout'`: one word shouted across the top of the shot (the dojo's "AGAIN!"): it
    // slams in big and settles, tilted a little, no band behind it, so the picture stays in view.
    if (card.style === 'shout') {
      const k = grown ?? clamp01(card.t / 0.12);
      const size = lerp(1.9, 1, backOut(k));
      inUiSpace(ctx, () => {
        ctx.globalAlpha = fade * Math.min(1, k * 3);
        ctx.save();
        ctx.translate(UI_WIDTH / 2, 74);
        ctx.rotate(-0.06);
        ctx.scale(size, size);
        drawText(ctx, card.text, 0, -30, { size: 60, color: '#fff', align: 'center', outline: '#000', shadow: '#b8262c' });
        ctx.restore();
        ctx.globalAlpha = 1;
      });
      return;
    }
    // The card slams in: big, then down to size with a bounce.
    const k = grown ?? clamp01(card.t / 0.14);
    const size = lerp(1.7, 1, backOut(k));
    inUiSpace(ctx, () => {
      const mid = 120;
      const band = card.sub ? 128 : 96;
      ctx.globalAlpha = fade * Math.min(1, k * 3);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillRect(0, mid - band / 2, UI_WIDTH, band);
      ctx.fillStyle = '#ffd34a';
      ctx.fillRect(0, mid - band / 2, UI_WIDTH, 3);
      ctx.fillRect(0, mid + band / 2 - 3, UI_WIDTH, 3);
      ctx.save();
      ctx.translate(UI_WIDTH / 2, mid - (card.sub ? 18 : 0));
      ctx.scale(size, size);
      drawText(ctx, card.text, 0, -34, { size: 72, color: '#fff', align: 'center', shadow: '#b8262c' });
      ctx.restore();
      if (card.sub) drawText(ctx, card.sub, UI_WIDTH / 2, mid + 22, { size: 30, color: '#ffd34a', align: 'center' });
      ctx.globalAlpha = 1;
    });
  }
}
