import { defineBulletArt, Shot } from '../projectiles.js';
import { clamp } from '../patternTools.js';
import { makeSprite } from '../../engine/sprite.js';
import { music, sfx } from '../../audio/music.js';
import { textFile } from '../../engine/textLoader.js';
import { HUSH_PALETTE, HUSH_FREE_SPRITE, HUSH_ROAR_SPRITE } from '../../data/art/hush.js';

// THE QUIET (draft, 22 November 2026; reworked twice the same day: the long
// silence is gone, and everything it does now is something only it could
// do). The Hush's last attack, once, when it's beaten low in DAWN (the
// phase's `finale` in src/data/enemies/the_hush.js). It goes feral.
//
//   THE ROAR       it rears and roars: half a breath of nothing, then its
//                  song slams in at its biggest part ("Nobody Gets Away", the
//                  lift, then the run) and stays there to the end. The box
//                  breaks out to the whole stage, the sky behind tears, and
//                  the Hush looms over everything, eyes blazing, while a
//                  blizzard blows across it all.
//   I.   FERAL     its body is the attack: it charges right across the
//                  stage along the band you're in (the band blinks first),
//                  throwing up ice as it goes and slamming the far wall so
//                  shards fly back off it; its tusks sweep in from the side
//                  (the sweep shows first, and you can get out of reach);
//                  it leaps and crashes down where you stand (its shadow
//                  grows under you first) and the ice bursts out round it.
//   II.  THE IRON  a hundred years of hunters' iron is still in it: the
//                  woodcutters' axes in its hump, the arrows in its shoulder,
//                  the snapped boar-spear in its flank. It shakes itself like
//                  a dog out of a river, and it all comes tearing out at you:
//                  axes wheeling over in high arcs to bite into the snow
//                  where you are (a mark shows where) and stand there; fans
//                  of arrows (each one's flight shows first); the spear, the
//                  length of the stage; and splinters of old shafts and
//                  handles shaken off it, coming down everywhere.
//   III. RIDE THE BEAST  it throws you up onto its back and bolts through
//                  the wood with you clinging to its mane: your SHADOW rides
//                  it now. LEFT and RIGHT to keep on its back as it tips and
//                  twists under you (tipped, you slide downhill), DOWN to
//                  flatten into its mane under the boughs it runs you
//                  through, and keep out from under the hunters' arrows
//                  coming down onto its back (each one's mark shows first).
//                  Before it bucks its eye flares and an arrow shows which
//                  way you'll slide. Off either end of its back and that's
//                  a hit, and it hauls you back on. It gets wilder and
//                  wilder, and at the last it makes for the rocks.
//   LAST           it hits the rocks: a white flash, and it staggers where
//                  it stood, breathing hard. The box comes back.
//
// Every piece shows first. It's everything it has, so a hit of it hurts
// more than any of its usual attacks. It keeps its own time
// (`keepsTime`): grazes don't cut it short.

// (draft) 22 Nov: 40 felt like nothing in play. The last stand hits harder than any of its
// ordinary attacks (46, then 57 enraged).
const DAMAGE = 70;

// The whole stage, as the box (as Peptup's and Corrie's finales have it).
const STAGE = { x: 3, y: 3, w: 314, h: 158 };
// Where it stands (its battlePos), drawn at double size, as the battle does.
const FIGURE = { x: 200, y: 8, scale: 2 };
// Where it looms, huge, over the stage while it's feral (reared, roaring).
const LOOM = { x: 150, y: -6, scale: 2.2 };
// Where its iron comes out of it, on the looming shape (sprite pixels):
// the axes in its hump, the arrows in its shoulder, the spear in its flank.
const onLoom = (px, py) => ({ x: LOOM.x + px * LOOM.scale, y: LOOM.y + py * LOOM.scale });
const HUMP = onLoom(38, 10);
const SHOULDER = onLoom(30, 24);
const FLANK = onLoom(52, 40);

// --- When (seconds of the attack) ---
const SONG_AT = 0.5; // half a breath of nothing on the roar, then its song
const BREAK = [0.35, 1.15]; // the box breaks out to the whole stage
const SPLINTERS = [11.6, 20.9]; // the splinters it shakes off, all through THE IRON
// (THE RIDE's times are with it, below: it starts at 21.8 and runs 14 s.)
const STAGGER = 35.9; // it staggers (draft, 23 Nov 2026: 36.0; a moment after the rocks, as before)
const HOME_AT = 37.8; // the box goes back
const LENGTH = 38.5;

// Everything it does, in order. `charge` along the band you're in (`two`:
// its shadow beside it); `sweep` its tusks from a side; `leap` onto you;
// `axe` thrown over at you; `arrows` a fan of them; `spear`; `shadow` from
// a side (L R T B).
const PLAN = [
  // I. FERAL
  { at: 1.4, do: 'charge', from: 'R', warn: 0.75 },
  { at: 2.4, do: 'sweep', from: 'L' },
  { at: 3.1, do: 'charge', from: 'L', warn: 0.7 },
  { at: 3.9, do: 'sweep', from: 'R' },
  { at: 4.6, do: 'leap' },
  { at: 5.4, do: 'charge', from: 'R', warn: 0.65 },
  { at: 5.9, do: 'sweep', from: 'L' },
  { at: 6.7, do: 'leap' },
  { at: 7.3, do: 'charge', from: 'L', warn: 0.65 },
  { at: 7.9, do: 'sweep', from: 'R' },
  { at: 8.5, do: 'leap' },
  { at: 9.1, do: 'charge', from: 'R', warn: 0.7, two: true },
  { at: 10.0, do: 'leap' },
  // II. THE IRON
  { at: 11.4, do: 'axe' },
  { at: 12.2, do: 'axe' },
  { at: 13.2, do: 'arrows', count: 7 },
  { at: 14.0, do: 'spear' },
  { at: 14.6, do: 'axe' },
  { at: 15.2, do: 'axe' },
  { at: 15.7, do: 'arrows', count: 9 },
  { at: 16.4, do: 'spear' },
  { at: 16.7, do: 'axe' },
  { at: 17.0, do: 'charge', from: 'L', warn: 0.7, two: true },
  { at: 17.6, do: 'arrows', count: 9 },
  { at: 18.2, do: 'axe' },
  { at: 18.8, do: 'axe' },
  { at: 19.1, do: 'spear' },
  { at: 19.6, do: 'spear' },
  { at: 20.3, do: 'arrows', count: 9 },
  { at: 20.8, do: 'axe' },
];

// What the battle panel says, part by part (text/enemies/the_hush.txt).
const HINTS = [
  [0.1, 2.9, 'finale roar'],
  [5.0, 7.0, 'finale leap'],
  [11.2, 14.0, 'finale iron'],
  [21.7, 24.8, 'finale ride'],
  [24.9, 27.0, 'finale ride arrows'],
  [34.6, 35.9, 'finale ride rocks'],
  [STAGGER, LENGTH, 'finale stagger'],
];

// --- Art ---

const ICE = { k: '#0e1a2e', w: '#ffffff', c: '#d8ecff', b: '#7fb0e8', B: '#3c6aa8' };

// A shard of ice and packed snow, thrown up off the ground.
defineBulletArt('hushIceShard', {
  frames: [['..w..', '.wcb.', 'wcbbB', '.bbB.', '..B..'], ['.w...', 'wccb.', '.cbbB', '..bB.', '...B.']],
  palette: ICE,
  radius: 2,
  frameSeconds: 0.08,
});

// A splinter of an old arrow shaft or axe handle, shaken out of its hide.
defineBulletArt('hushSplinter', {
  frames: [['l..', '.hl', '..h'], ['..l', '.lh', 'h..']],
  palette: { l: '#c89a62', h: '#6a4426' },
  radius: 1.6,
  frameSeconds: 0.1,
});

// Its sprites, built once, when first wanted.
const LOOKS = new Map();
function look(name) {
  if (LOOKS.has(name)) return LOOKS.get(name);
  const one = (colour) => Object.fromEntries(Object.keys(HUSH_PALETTE).map((k) => [k, colour]));
  const blazing = { ...HUSH_PALETTE, e: '#ff4a2a', E: '#fff0a0', o: '#c8301a' };
  const made = {
    // It, feral, eyes blazing; and a pale rim to see it by on the dark.
    free: () => makeSprite(HUSH_FREE_SPRITE, blazing),
    freeRim: () => makeSprite(HUSH_FREE_SPRITE, one('#dce8ff')),
    // Its shadow: a cold violet dark, rimmed.
    shadow: () => makeSprite(HUSH_FREE_SPRITE, { ...one('#3a2c66'), e: '#ff4a2a', E: '#fff0a0' }),
    shadowRim: () => makeSprite(HUSH_FREE_SPRITE, one('#a898f0')),
    // Reared and roaring, looming over everything.
    roar: () => makeSprite(HUSH_ROAR_SPRITE, blazing),
  }[name]();
  LOOKS.set(name, made);
  return made;
}

// Draws one of its looks centred on (x, y), turned so its head (the sprite
// faces left) points along `dir` ('L', 'R', 'U', 'D'), with a rim behind.
function drawBody(ctx, body, rim, x, y, scale, dir = 'L') {
  const w = body.width * scale;
  const h = body.height * scale;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (dir === 'R') ctx.scale(-1, 1);
  else if (dir === 'D') ctx.rotate(-Math.PI / 2);
  else if (dir === 'U') ctx.rotate(Math.PI / 2);
  if (rim) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.drawImage(rim, -w / 2 + dx, -h / 2 + dy, w, h);
  ctx.drawImage(body, -w / 2, -h / 2, w, h);
  ctx.restore();
}

const ease = (k) => {
  const c = clamp(k, 0, 1);
  return c * c * (3 - 2 * c);
};

// --- Bullets of its own (each works out where it is from its age alone) ---

// THE STAGE ITSELF, behind everything: the torn sky, the blizzard, it
// looming, the flash, and it staggering at the end. Reads the attack's
// `scene` (time, shake, flash). Harmless.
class FeralStage {
  constructor(scene) {
    this.scene = scene;
    this.age = 0;
    this.grazed = true;
    this.dmg = null;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.scene.t > LENGTH + 0.2; }

  edgeDistance() { return Infinity; }

  draw(ctx) {
    const { t, flash } = this.scene;
    const shake = Math.max(this.scene.shake, (this.scene.shudder ?? 0) * 0.6);
    const b = STAGE;
    const fade = t > HOME_AT ? Math.max(0, 1 - (t - HOME_AT) / 0.5) : 1;
    ctx.save();
    ctx.globalAlpha = fade;
    // The sky behind it, torn: a deep wound-red dark.
    const sky = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
    sky.addColorStop(0, '#12070f');
    sky.addColorStop(0.6, '#2a0e1c');
    sky.addColorStop(1, '#3a1626');
    ctx.fillStyle = sky;
    ctx.fillRect(b.x - 6, b.y - 6, b.w + 12, b.h + 12);
    // The tears in it: jagged rents, the light of something burning behind.
    const rents = [[20, 10, 1], [96, 30, -1], [250, 8, 1], [182, 120, -1], [40, 100, 1]];
    for (const [i, [rx, ry, s]] of rents.entries()) {
      const open = ease((t - 0.3 - i * 0.12) / 0.6);
      if (open <= 0) continue;
      ctx.globalAlpha = fade * open * (0.55 + 0.25 * Math.sin(t * 7 + i * 2));
      ctx.strokeStyle = '#c8402a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k <= 6; k++) {
        const px = rx + k * 9 * open;
        const py = ry + s * (k % 2 ? 6 : -2) + k * 3;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.strokeStyle = '#ffd27a';
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
    // It, looming over everything: huge, dim, its eyes blazing. It heaves
    // with each breath, and shakes when the ground does.
    if (t < STAGGER) {
      const rise = ease((t - 0.1) / 0.9);
      const jolt = Math.round(Math.sin(t * 61) * 2 * shake);
      const breathe = Math.sin(t * 3.1) * 1.5;
      const img = look('roar');
      ctx.globalAlpha = fade * 0.42 * rise;
      ctx.drawImage(img, Math.round(LOOM.x + jolt), Math.round(LOOM.y + (1 - rise) * 40 + breathe), img.width * LOOM.scale, img.height * LOOM.scale);
      // The blaze of its eyes, over the dark of it.
      ctx.globalAlpha = fade * rise * (0.7 + 0.3 * Math.sin(t * 9));
      const eye = { x: LOOM.x + 12 * LOOM.scale + jolt, y: LOOM.y + 31 * LOOM.scale + (1 - rise) * 40 + breathe };
      const glow = ctx.createRadialGradient(eye.x, eye.y, 1, eye.x, eye.y, 16);
      glow.addColorStop(0, 'rgba(255, 220, 140, 0.9)');
      glow.addColorStop(0.3, 'rgba(255, 80, 40, 0.6)');
      glow.addColorStop(1, 'rgba(255, 40, 20, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(eye.x - 16, eye.y - 16, 32, 32);
    }
    // The blizzard: snow driven straight across the whole stage.
    ctx.globalAlpha = fade * 0.75;
    ctx.fillStyle = '#e8f0ff';
    for (let i = 0; i < 110; i++) {
      const speed = 150 + (i % 7) * 22;
      const x = b.x + (((i * 71.3 - t * speed) % b.w) + b.w) % b.w;
      const y = b.y + ((i * 37.9 + t * (14 + (i % 5) * 6) + Math.sin(t * 2 + i) * 4) % b.h);
      ctx.fillRect(Math.round(x), Math.round(y), 2 + (i % 3), 1);
    }
    // At the end: it, staggering, where it stood: head low, breath smoking.
    if (t >= STAGGER) {
      const k = t - STAGGER;
      const sway = Math.sin(k * 4.2) * 3 * Math.max(0.3, 1 - k / 2);
      ctx.globalAlpha = fade * Math.min(1, k / 0.3);
      const img = look('free');
      ctx.drawImage(img, Math.round(FIGURE.x + sway), Math.round(FIGURE.y + 6), img.width * FIGURE.scale, img.height * FIGURE.scale);
      ctx.fillStyle = '#e8f0ff';
      for (let i = 0; i < 5; i++) {
        const p = ((k * 0.8 + i * 0.2) % 1);
        ctx.globalAlpha = fade * (1 - p) * 0.6;
        ctx.fillRect(Math.round(FIGURE.x + 8 - p * 24 + sway), Math.round(FIGURE.y + 98 - p * 14 + i), 3, 2);
      }
    }
    // The white of the roar, and of the last crash.
    if (flash > 0) {
      ctx.globalAlpha = Math.min(1, flash);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(b.x - 6, b.y - 6, b.w + 12, b.h + 12);
    }
    ctx.restore();
  }
}

// IT CHARGES (or its shadow does): straight across the stage along a band,
// from `from` ('L' 'R' 'T' 'B'), the band set where it's aimed when it
// starts. First the band blinks and snow kicks up at its edge, for `warn`
// seconds; then it comes, the whole bulk of it, filling the band.
class Charge {
  constructor({ from, at, warn, speed, kind = 'free', scale = 0.62, band = 19 }) {
    Object.assign(this, { from, at, warn, speed, kind, scale, band });
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
    this.drives = true;
    this.breakable = false;
    this.across = from === 'L' || from === 'R';
    // How long it is, nose to tail, along the way it's going.
    this.long = HUSH_FREE_SPRITE[0].length * scale * 0.82;
    this.span = this.across ? STAGE.w : STAGE.h;
  }

  // Which way it runs (+1 or -1 along its axis), and where its nose is.
  get sign() { return this.from === 'L' || this.from === 'T' ? 1 : -1; }

  nose() {
    const go = Math.max(0, this.age - this.warn) * this.speed;
    const start = this.across ? STAGE.x : STAGE.y;
    return this.sign > 0 ? start - 6 + go : start + this.span + 6 - go;
  }

  // When its nose hits the far wall.
  get wallAt() { return this.warn + (this.span + 12) / this.speed; }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + (this.span + this.long + 24) / this.speed; }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    const along = this.across ? px : py;
    const cross = this.across ? py : px;
    const mid = this.nose() - this.sign * this.long / 2;
    const da = Math.abs(along - mid) - this.long / 2;
    const dc = Math.abs(cross - this.at) - this.band;
    return da > 0 || dc > 0 ? Math.hypot(Math.max(da, 0), Math.max(dc, 0)) : Math.max(da, dc);
  }

  draw(ctx) {
    ctx.save();
    const shadow = this.kind === 'shadow';
    if (this.age < this.warn) {
      // The band, blinking faster as it comes.
      const k = this.age / this.warn;
      ctx.globalAlpha = Math.floor(this.age * (8 + k * 10)) % 2 ? 0.3 : 0.75;
      ctx.strokeStyle = shadow ? '#b8a8ff' : '#ff9a3a';
      ctx.fillStyle = shadow ? 'rgba(150, 130, 255, 0.10)' : 'rgba(255, 140, 60, 0.12)';
      ctx.lineWidth = 1;
      const r = this.across
        ? [STAGE.x + 1, this.at - this.band, STAGE.w - 2, this.band * 2]
        : [this.at - this.band, STAGE.y + 1, this.band * 2, STAGE.h - 2];
      ctx.fillRect(...r);
      ctx.strokeRect(r[0] + 0.5, r[1] + 0.5, r[2] - 1, r[3] - 1);
      // Snow kicking up at its edge, where it's pawing the ground.
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#e8f0ff';
      const edge = this.sign > 0 ? (this.across ? STAGE.x + 3 : STAGE.y + 3) : (this.across ? STAGE.x + STAGE.w - 4 : STAGE.y + STAGE.h - 4);
      for (let i = 0; i < 5; i++) {
        const p = ((this.age * 3 + i * 0.2) % 1);
        const a = edge + this.sign * p * 14;
        const c = this.at + (i - 2) * this.band * 0.4 - p * 4;
        if (this.across) ctx.fillRect(Math.round(a), Math.round(c), 2, 2);
        else ctx.fillRect(Math.round(c), Math.round(a), 2, 2);
      }
      ctx.restore();
      return;
    }
    const mid = this.nose() - this.sign * this.long / 2;
    const dir = this.across ? (this.sign > 0 ? 'R' : 'L') : (this.sign > 0 ? 'D' : 'U');
    const bob = Math.abs(Math.sin((this.age - this.warn) * 20)) * -2;
    const [x, y] = this.across ? [mid, this.at + bob] : [this.at + bob, mid];
    ctx.globalAlpha = shadow ? 0.9 : 1;
    drawBody(ctx, look(shadow ? 'shadow' : 'free'), look(shadow ? 'shadowRim' : 'freeRim'), x, y, this.scale, dir);
    ctx.restore();
  }
}

// ITS TUSKS, sweeping in from one side: its head swings in from off the
// stage at `pivot` and the tusks rake round through a wide arc, once. First
// the arc it'll rake shows, blinking (inside `inner` of its head is under
// its jaw, and safe; past `reach` is out of reach).
class TuskSweep {
  constructor({ pivot, from, to, reach, inner = 34, warn = 0.75, sweep = 0.5 }) {
    Object.assign(this, { pivot, from, to, reach, inner, warn, sweep });
    this.x = pivot.x;
    this.y = pivot.y;
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
    this.drives = true;
    this.breakable = false;
  }

  angle(age = this.age) { return this.from + (this.to - this.from) * ease((age - this.warn) / this.sweep); }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.sweep + 0.35; }

  edgeDistance(px, py) {
    if (this.age < this.warn || this.age > this.warn + this.sweep + 0.05) return Infinity;
    const a = this.angle();
    // (It's quick: anything it passed over in the last moment counts too,
    // so it can't skip over you between one frame and the next.)
    const r = Math.hypot(px - this.x, py - this.y);
    if (r >= this.inner && r <= this.reach) {
      const lo = Math.min(a, this.angle(this.age - 0.05));
      const hi = Math.max(a, this.angle(this.age - 0.05));
      const at = Math.atan2(py - this.y, px - this.x);
      const turn = (v) => ((v - lo) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      if (turn(at) <= hi - lo) return -1;
    }
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const along = clamp((px - this.x) * dx + (py - this.y) * dy, this.inner, this.reach);
    return Math.hypot(px - (this.x + dx * along), py - (this.y + dy * along)) - 4;
  }

  draw(ctx) {
    ctx.save();
    const lo = Math.min(this.from, this.to);
    const hi = Math.max(this.from, this.to);
    if (this.age < this.warn) {
      ctx.globalAlpha = Math.floor(this.age * 12) % 2 ? 0.25 : 0.6;
      ctx.fillStyle = 'rgba(255, 220, 170, 0.16)';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.reach, lo, hi);
      ctx.arc(this.x, this.y, this.inner, hi, lo, true);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffe2b0';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
      return;
    }
    const a = this.angle();
    const fadeOut = Math.max(0, 1 - (this.age - this.warn - this.sweep) / 0.35);
    ctx.globalAlpha = fadeOut;
    // A smear of its sweep behind the tusk.
    const back = Math.max(lo, Math.min(hi, a - Math.sign(this.to - this.from) * 0.5));
    ctx.fillStyle = 'rgba(255, 240, 210, 0.18)';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.reach, Math.min(a, back), Math.max(a, back));
    ctx.arc(this.x, this.y, this.inner, Math.max(a, back), Math.min(a, back), true);
    ctx.closePath();
    ctx.fill();
    // The tusk: a great curved hook of bone, dark-edged, wide at its root.
    ctx.translate(this.x, this.y);
    ctx.rotate(a);
    const curl = this.to > this.from ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(this.inner - 6, -6);
    ctx.quadraticCurveTo(this.reach * 0.6, -8 * curl - 4, this.reach + 4, -10 * curl);
    ctx.quadraticCurveTo(this.reach * 0.6, 6 - 4 * curl, this.inner - 6, 6);
    ctx.closePath();
    ctx.fillStyle = '#efe4c8';
    ctx.strokeStyle = '#1a0f14';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fill();
    ctx.fillStyle = '#b8a888';
    ctx.fillRect(this.inner, 1, this.reach * 0.5, 2);
    // Its jaw and snout, at the root of it.
    ctx.fillStyle = '#1e1622';
    ctx.beginPath();
    ctx.arc(0, 0, this.inner - 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff4a2a';
    ctx.fillRect(this.inner - 16, -10, 4, 3);
    ctx.restore();
  }
}

// IT LEAPS onto where you are: its shadow gathers under you, growing, for
// `warn` seconds, a ring closing on the spot, and it drops out of the sky
// for the last moment of it. Then it lands: all of the spot within `r`
// hurts for a moment (the attack throws the ice out of the crash).
class Leap {
  constructor({ at, warn = 0.85, r = 22 }) {
    Object.assign(this, { x: at.x, y: at.y, warn, r });
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
    this.breakable = false;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + 0.55; }

  edgeDistance(px, py) {
    if (this.age < this.warn || this.age > this.warn + 0.18) return Infinity;
    return Math.hypot(px - this.x, py - this.y) - this.r;
  }

  draw(ctx) {
    ctx.save();
    const k = clamp(this.age / this.warn, 0, 1);
    if (this.age < this.warn) {
      // Its shadow under you, growing; the ring closing on it.
      ctx.globalAlpha = 0.25 + 0.5 * k;
      ctx.fillStyle = '#05020a';
      ctx.beginPath();
      ctx.ellipse(this.x, this.y + 2, this.r * (0.4 + 0.7 * k), this.r * (0.25 + 0.45 * k), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.5 + 0.5 * k;
      ctx.strokeStyle = '#ff9a3a';
      ctx.setLineDash([3, 2]);
      ctx.lineWidth = 1 + k;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r + (1 - k) * 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      // It, dropping out of the sky, for the last of it.
      const fall = (this.age - (this.warn - 0.35)) / 0.35;
      if (fall > 0) {
        ctx.globalAlpha = 1;
        drawBody(ctx, look('free'), look('freeRim'), this.x, this.y - 10 - (1 - fall) * 130, 0.62, 'L');
      }
      ctx.restore();
      return;
    }
    const t = (this.age - this.warn) / 0.55;
    // It, landed, for a moment; and the crack of it going out.
    if (t < 0.45) {
      ctx.globalAlpha = 1 - t / 0.45;
      drawBody(ctx, look('free'), look('freeRim'), this.x, this.y - 10, 0.62, 'L');
    }
    ctx.globalAlpha = 1 - t;
    ctx.strokeStyle = '#e8f0ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r + t * 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

// --- Its iron: what a hundred years of hunters left in it ---

// Pixel art for them, in its own palette's steel, wood and rust.
const IRON = {
  k: '#0a0610', g: '#7e8694', G: '#4c5260', w: '#cdd4de', R: '#6e3420',
  h: '#6a4426', l: '#9a6a3e', f: '#b8ae96', r: '#8a3a2a',
};
const IRON_ART = {
  // A woodcutter's axe, head up, handle down (it turns as it flies).
  axe: [
    '..kkkk...',
    '.kgwwgk..',
    'kgwggGGk.',
    'kGgglhGk.',
    '.kGklhk..',
    '..k.lhk..',
    '....lhk..',
    '....lhk..',
    '....lhk..',
    '....kkk..',
  ],
  // An old arrow, pointing right: fletching, shaft, a rusty head.
  arrow: [
    'ff.......kk.',
    '.fhhhhhhhRwk',
    'ff.......kk.',
  ],
};
const IRON_LOOKS = new Map();
const iron = (name) => {
  if (!IRON_LOOKS.has(name)) IRON_LOOKS.set(name, makeSprite(IRON_ART[name], IRON));
  return IRON_LOOKS.get(name);
};
function drawIron(ctx, name, x, y, angle = 0, scale = 1) {
  const img = iron(name);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (angle) ctx.rotate(angle);
  ctx.drawImage(img, -img.width * scale / 2, -img.height * scale / 2, img.width * scale, img.height * scale);
  ctx.restore();
}
// A blinking X in the snow: where something of its will come down.
function drawMark(ctx, x, y, age, r = 6) {
  ctx.globalAlpha = Math.floor(age * 10) % 2 ? 0.45 : 0.95;
  ctx.strokeStyle = '#ff9a3a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - r, y - r);
  ctx.lineTo(x + r, y + r);
  ctx.moveTo(x + r, y - r);
  ctx.lineTo(x - r, y + r);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

// AN AXE torn out of its hump, wheeling over in a high arc to bite into the
// snow at `to`, and standing there a while, its edge up. A mark blinks where
// it'll land from the moment it's thrown; it's pulled out for `warn` first.
class ThrownAxe {
  constructor({ from, to, warn = 0.3, flight = 0.95, stand = 1.8, high = 70 }) {
    Object.assign(this, { from, to, warn, flight, stand, high });
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
    this.drives = true;
    this.breakable = false;
    this.spin = (to.x < from.x ? -1 : 1) * 11;
  }

  where() {
    const k = clamp((this.age - this.warn) / this.flight, 0, 1);
    return {
      x: this.from.x + (this.to.x - this.from.x) * k,
      y: this.from.y + (this.to.y - this.from.y) * k - this.high * 4 * k * (1 - k),
      k,
    };
  }

  get landed() { return this.age >= this.warn + this.flight; }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.flight + this.stand + 0.3; }

  edgeDistance(px, py) {
    if (this.age < this.warn || this.age > this.warn + this.flight + this.stand) return Infinity;
    const p = this.where();
    return Math.hypot(px - p.x, py - p.y) - (this.landed ? 5 : 4);
  }

  draw(ctx) {
    ctx.save();
    if (!this.landed) drawMark(ctx, this.to.x, this.to.y, this.age);
    const p = this.where();
    const over = this.age - (this.warn + this.flight + this.stand);
    ctx.globalAlpha = over > 0 ? Math.max(0, 1 - over / 0.3) : this.age < this.warn ? 0.6 : 1;
    // Wheeling over, then stuck in the snow, edge up, quivering a moment.
    const since = this.age - this.warn - this.flight;
    const quiver = this.landed ? Math.sin(since * 40) * 0.15 * Math.max(0, 1 - since * 3) : 0;
    const angle = this.landed ? 0.35 + quiver : (this.age - this.warn) * this.spin;
    drawIron(ctx, 'axe', p.x, p.y - (this.landed ? 4 : 0), angle, 1.6);
    ctx.restore();
  }
}

// AN ARROW torn out of its shoulder, flying straight from `from` along
// `angle`. First its flight shows, a dotted line, for `warn` seconds.
class LooseArrow {
  constructor({ from, angle, warn = 0.6, speed = 250, length = 380 }) {
    Object.assign(this, { from, angle, warn, speed, length });
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
    this.drives = true;
  }

  tip() {
    const d = Math.max(0, this.age - this.warn) * this.speed;
    return { x: this.from.x + Math.cos(this.angle) * d, y: this.from.y + Math.sin(this.angle) * d };
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.length / this.speed; }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    // (The whole arrow, head to fletching.)
    const t = this.tip();
    const dx = Math.cos(this.angle);
    const dy = Math.sin(this.angle);
    const along = clamp((px - t.x) * dx + (py - t.y) * dy, -14, 0);
    return Math.hypot(px - (t.x + dx * along), py - (t.y + dy * along)) - 2;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = Math.floor(this.age * 12) % 2 ? 0.3 : 0.7;
      ctx.strokeStyle = '#e8d8b0';
      ctx.setLineDash([2, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(this.from.x, this.from.y);
      ctx.lineTo(this.from.x + Math.cos(this.angle) * this.length, this.from.y + Math.sin(this.angle) * this.length);
      ctx.stroke();
      ctx.restore();
      return;
    }
    const t = this.tip();
    drawIron(ctx, 'arrow', t.x - Math.cos(this.angle) * 5, t.y - Math.sin(this.angle) * 5, this.angle, 1.4);
    ctx.restore();
  }
}

// THE SPEAR out of its flank, the boar-spear someone broke off in it long
// ago: drawn out slowly while its line across the whole stage shows, then
// thrown down it, fast. The whole shaft hurts.
class FlungSpear {
  constructor({ from, angle, warn = 0.9, speed = 430, long = 46, length = 420 }) {
    Object.assign(this, { from, angle, warn, speed, long, length });
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
    this.drives = true;
    this.breakable = false;
  }

  tip() {
    const d = Math.max(0, this.age - this.warn) * this.speed;
    return { x: this.from.x + Math.cos(this.angle) * d, y: this.from.y + Math.sin(this.angle) * d };
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + (this.length + this.long) / this.speed; }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    const t = this.tip();
    const dx = Math.cos(this.angle);
    const dy = Math.sin(this.angle);
    const along = clamp((px - t.x) * dx + (py - t.y) * dy, -this.long, 0);
    return Math.hypot(px - (t.x + dx * along), py - (t.y + dy * along)) - 3;
  }

  draw(ctx) {
    ctx.save();
    const dx = Math.cos(this.angle);
    const dy = Math.sin(this.angle);
    let t = this.tip();
    if (this.age < this.warn) {
      // Its line across the stage, blinking.
      ctx.globalAlpha = Math.floor(this.age * 12) % 2 ? 0.12 : 0.3;
      ctx.strokeStyle = '#ff9a3a';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(this.from.x, this.from.y);
      ctx.lineTo(this.from.x + dx * this.length, this.from.y + dy * this.length);
      ctx.stroke();
      // Being drawn out of it, backwards, a little at a time.
      const out = (this.age / this.warn) * 14;
      t = { x: this.from.x - dx * (14 - out), y: this.from.y - dy * (14 - out) };
      ctx.globalAlpha = 1;
    }
    // The shaft (snapped short) and the iron head.
    const back = { x: t.x - dx * this.long, y: t.y - dy * this.long };
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0a0610';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(back.x, back.y);
    ctx.lineTo(t.x, t.y);
    ctx.stroke();
    ctx.strokeStyle = '#9a6a3e';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#cdd4de';
    ctx.strokeStyle = '#0a0610';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(t.x + dx * 10, t.y + dy * 10);
    ctx.lineTo(t.x - dy * 4, t.y + dx * 4);
    ctx.lineTo(t.x + dy * 4, t.y - dx * 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

// --- III. RIDE THE BEAST ---
//
// It throws you up onto its back and bolts through the wood with you
// clinging to its mane. Everything here runs off the ride's own clock `r`
// (seconds since it began), so every piece of it (and the dodging bot's
// copies) knows where its back is at any moment.
//
// Its back is the line of its spine, seen side on: `half` either side of
// its middle `cx`, tipped by `tilt`. You sit on it (or flatten yourself into
// the mane: DOWN). LEFT and RIGHT shift you along it; when it tips, you
// slide downhill. Past either end of it and you're off: that's a hit, and
// it hauls you back on.

// (draft, 23 Nov 2026: 21.8 before. A tenth earlier, the ride starts on a beat and it hits the
// rocks on the downbeat of bar 7 of X, not just after it.)
const RIDE_AT = 21.7; // the ride begins (seconds of the attack)
const RIDE_LEN = 14.0; // and it hits the rocks at the end of it
// Its back, on the stage: the middle of it, how far either side you can
// sit, the size it's drawn, and the pixel of the sprite its spine runs
// through at the middle (HUSH_FREE_SPRITE: the hide starts at row 20 all
// along from its neck to its rump, cols 20 to 72).
const BACK = { cx: 160, y: 104, half: 60, scale: 2.4, col: 46, row: 20 };
const RIDE_STEER = 70; // how quick you shift along its back
const RIDE_DUCKED = 60; // and flattened into its mane
const RIDE_SLIDE = 180; // how hard a tipped back slides you
const RIDE_SIT = 6; // how high you sit over its spine
const RIDE_DUCK = 1; // and ducked down

// When it bucks (`dir` 1: its rump drops and you slide back toward it; -1:
// its head drops). Each shows `BUCK_WARN` first: its eye flares and an arrow
// over its back points the way you'll slide.
const BUCKS = [{ at: 5.6, dir: 1 }, { at: 8.4, dir: -1 }, { at: 10.6, dir: 1 }, { at: 12.3, dir: -1 }];
const BUCK_WARN = 0.8;
const BUCK_TILT = 0.2;
// The boughs it runs you under (r, warn, speed): DOWN, flat in its mane.
const BOUGHS = [
  [2.3, 1.3, 200], [4.2, 1.0, 230], [6.4, 0.9, 250], [7.6, 0.9, 260], [9.2, 0.85, 280],
  [9.75, 0.85, 280], [11.4, 0.8, 300], [12.2, 0.8, 300], [12.75, 0.8, 300],
];
// The hunters' arrows coming down onto its back (r, how many): each one's
// mark shows on its back first; get out from under them.
const VOLLEYS = [[3.2, 1], [5.0, 2], [6.9, 2], [8.1, 3], [10.1, 3], [11.9, 3], [12.9, 2]];
const ARROW_WARN = 0.8;
// The rocks it's making for, coming in from the left at the end.
const ROCKS_AT = 12.9;

const bucked = (k) => (k < 0 ? 0 : k < 0.15 ? k / 0.15 : k < 0.5 ? 1 : k < 0.85 ? 1 - (k - 0.5) / 0.35 : 0);
// How it tips, twists under you and bobs, at ride time `r`: wider and wilder
// as it goes, and a buck on top.
function tiltAt(r) {
  const wild = 0.05 + 0.11 * clamp((r - 1.5) / 10, 0, 1);
  let tilt = wild * Math.sin(1.7 * r);
  for (const b of BUCKS) tilt += b.dir * BUCK_TILT * bucked(r - b.at);
  return tilt;
}
const cxAt = (r) => BACK.cx + (8 + 34 * clamp((r - 2) / 9, 0, 1)) * Math.sin(1.15 * r + 0.6);
const yAt = (r) => BACK.y + 2 * Math.sin(r * 9);
const backY = (r, x) => yAt(r) + (x - cxAt(r)) * Math.tan(tiltAt(r));

// YOU, on its back (soul.mover while you ride): LEFT and RIGHT along it,
// DOWN to flatten into its mane. For the dodging bot, `simState` and
// `advance` play the same rules forward.
class RideMover {
  constructor(ride) {
    this.ride = ride;
  }

  advance(st, dir, focus, dt) {
    st.r += dt;
    st.duck = dir[1] > 0.3;
    const steer = (st.duck ? RIDE_DUCKED : RIDE_STEER) * Math.sign(dir[0]) * (Math.abs(dir[0]) > 0.3 ? 1 : 0);
    st.x += (steer + RIDE_SLIDE * Math.sin(tiltAt(st.r))) * dt;
    const cx = cxAt(st.r);
    st.x = clamp(st.x, cx - BACK.half - 3, cx + BACK.half + 3);
    st.y = backY(st.r, st.x) - (st.duck ? RIDE_DUCK : RIDE_SIT);
    return st;
  }

  update(soul, dt, input) {
    soul.focused = false;
    const dir = [(input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0), input.isDown('down') ? 1 : 0];
    // (The ride's clock has already moved on this frame.)
    const st = { x: soul.x, y: soul.y, r: this.ride.r - dt, duck: false };
    this.advance(st, dir, false, dt);
    soul.x = st.x;
    soul.y = st.y;
    this.ride.duck = st.duck;
  }

  simState(soul) {
    return { x: soul.x, y: soul.y, r: this.ride.r, duck: this.ride.duck };
  }
}

// IT, running with you on its back: the wood rushing past behind, it
// galloping under you, its back tipping and twisting, its eye flaring and
// an arrow over its back before it bucks, and the rocks at the end. Past
// either end of its back is the one thing here that hurts: you're off.
class RideBeast {
  constructor({ r0 }) {
    this.r0 = r0;
    this.age = 0;
    this.grazed = true;
    this.dmg = null;
    this.drives = true;
    this.breakable = false;
  }

  get r() { return this.r0 + this.age; }

  update(dt) { this.age += dt; }

  isGone() { return this.r > RIDE_LEN + 0.6; }

  edgeDistance(px) {
    const r = this.r;
    if (r < 0.8 || r > RIDE_LEN) return Infinity;
    return BACK.half + 2.5 - Math.abs(px - cxAt(r));
  }

  draw(ctx) {
    const r = this.r;
    const b = STAGE;
    const into = clamp(r / 0.5, 0, 1);
    const out = r > RIDE_LEN ? Math.max(0, 1 - (r - RIDE_LEN) / 0.5) : 1;
    ctx.save();
    ctx.globalAlpha = into * out;
    // The wood rushing past: the snow, and black trunks going by.
    ctx.fillStyle = '#1a0c16';
    ctx.fillRect(b.x - 6, b.y - 6, b.w + 12, b.h + 12);
    ctx.fillStyle = '#3a2232';
    ctx.fillRect(b.x - 6, 140, b.w + 12, 30);
    for (let i = 0; i < 9; i++) {
      const speed = i % 3 === 0 ? 120 : 260;
      const x = b.x - 30 + (((i * 61 + r * speed) % (b.w + 60)) + b.w + 60) % (b.w + 60);
      ctx.fillStyle = i % 3 === 0 ? '#2a1424' : '#0c060c';
      const w = i % 3 === 0 ? 10 : 16;
      ctx.fillRect(Math.round(x), b.y - 6, w, 150);
      ctx.fillStyle = '#c8d4e6';
      ctx.fillRect(Math.round(x) - 2, 30 + (i * 17) % 60, w + 6, 2);
    }
    // Snow kicked up behind it, streaming off to the right.
    ctx.fillStyle = '#e8f0ff';
    for (let i = 0; i < 40; i++) {
      const p = ((r * 1.7 + i * 0.137) % 1);
      ctx.globalAlpha = into * out * (1 - p) * 0.8;
      ctx.fillRect(Math.round(cxAt(r) + 40 + p * 140 + (i % 5) * 3), Math.round(146 - p * 20 + (i % 7) * 2), 2, 2);
    }
    // The rocks it's making for, coming in from the left.
    if (r > ROCKS_AT) {
      const k = (r - ROCKS_AT) / (RIDE_LEN - ROCKS_AT);
      const x = b.x - 120 + k * k * 150;
      ctx.globalAlpha = into * out;
      ctx.fillStyle = '#4a3c52';
      ctx.beginPath();
      ctx.moveTo(x - 80, b.y + b.h + 6);
      ctx.lineTo(x - 80, b.y - 6);
      ctx.lineTo(x + 20, b.y + 10);
      ctx.lineTo(x + 34, b.y + 60);
      ctx.lineTo(x + 26, b.y + 110);
      ctx.lineTo(x + 40, b.y + b.h + 6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#eef3fa';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // It, galloping, tipped as its back is, turned about its spine.
    const cx = cxAt(r);
    const tilt = tiltAt(r);
    ctx.globalAlpha = into * out;
    ctx.translate(Math.round(cx), Math.round(yAt(r)));
    ctx.rotate(tilt);
    const img = look('free');
    const rim = look('freeRim');
    const x0 = -BACK.col * BACK.scale;
    const y0 = -BACK.row * BACK.scale;
    const w = img.width * BACK.scale;
    const h = img.height * BACK.scale;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1]]) ctx.drawImage(rim, x0 + dx, y0 + dy, w, h);
    ctx.drawImage(img, x0, y0, w, h);
    // The ends of its back, where you'd come off: a faint mark at each.
    ctx.fillStyle = 'rgba(255, 154, 58, 0.7)';
    for (const s of [-1, 1]) ctx.fillRect(s * BACK.half - 1, -10, 2, 8);
    // Before it bucks: its eye flares, and an arrow over its back shows
    // which way you'll slide.
    const coming = BUCKS.find((bk) => r >= bk.at - BUCK_WARN && r < bk.at + 0.1);
    if (coming) {
      const blink = Math.floor(r * 10) % 2 ? 0.55 : 1;
      ctx.globalAlpha = into * blink;
      const eye = { x: x0 + 12 * BACK.scale, y: y0 + 39 * BACK.scale };
      const glow = ctx.createRadialGradient(eye.x, eye.y, 1, eye.x, eye.y, 14);
      glow.addColorStop(0, 'rgba(255, 230, 160, 1)');
      glow.addColorStop(1, 'rgba(255, 60, 30, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(eye.x - 14, eye.y - 14, 28, 28);
      ctx.strokeStyle = '#ff9a3a';
      ctx.fillStyle = '#ff9a3a';
      ctx.lineWidth = 3;
      const d = coming.dir;
      ctx.beginPath();
      ctx.moveTo(-d * 30, -30);
      ctx.lineTo(d * 30, -30);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(d * 40, -30);
      ctx.lineTo(d * 28, -37);
      ctx.lineTo(d * 28, -23);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    // The white as it throws you up onto its back, and as it hits the rocks.
    const white = r < 0.45 ? 1 - r / 0.45 : r >= RIDE_LEN ? Math.max(0, 1 - (r - RIDE_LEN) / 0.6) : 0;
    if (white > 0) {
      ctx.save();
      ctx.globalAlpha = white;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(b.x - 6, b.y - 6, b.w + 12, b.h + 12);
      ctx.restore();
    }
  }
}

// A BOUGH it runs you under, coming at you from the left at the height of
// its back: duck flat into its mane (DOWN) and it goes over you. First it
// shows at the edge of the wood, dark, blinking, for `warn`.
class Bough {
  constructor({ r0, warn, speed, long = 52 }) {
    Object.assign(this, { r0, warn, speed, long });
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
    this.drives = true;
    this.breakable = false;
  }

  // Its near end (it comes from the left), and how high it is over the back there.
  left() { return STAGE.x - this.long + Math.max(0, this.age - this.warn) * this.speed; }

  heightAt(x) { return backY(this.r0 + this.age, x) - 9; }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + (STAGE.w + this.long + 10) / this.speed; }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    const l = this.left();
    const dx = px < l ? l - px : px > l + this.long ? px - l - this.long : 0;
    const dy = Math.max(0, Math.abs(py - this.heightAt(clamp(px, l, l + this.long))) - 4);
    return Math.hypot(dx, dy);
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      // At the edge of the wood: the end of it, blinking, and DOWN.
      const y = this.heightAt(STAGE.x + 12);
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.45 : 1;
      ctx.fillStyle = '#ff9a3a';
      ctx.fillRect(STAGE.x + 2, Math.round(y) - 4, 8, 8);
      ctx.beginPath();
      ctx.moveTo(STAGE.x + 14, Math.round(y) - 3);
      ctx.lineTo(STAGE.x + 22, Math.round(y) - 3);
      ctx.lineTo(STAGE.x + 18, Math.round(y) + 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    }
    const l = this.left();
    const y = this.heightAt(l + this.long / 2);
    // A black bough with snow along it and a few twigs.
    ctx.fillStyle = '#0a0610';
    ctx.fillRect(Math.round(l), Math.round(y) - 4, this.long, 8);
    ctx.fillStyle = '#3a2620';
    ctx.fillRect(Math.round(l) + 1, Math.round(y) - 2, this.long - 2, 4);
    ctx.fillStyle = '#eef3fa';
    ctx.fillRect(Math.round(l) + 2, Math.round(y) - 5, this.long - 6, 2);
    ctx.fillStyle = '#0a0610';
    for (let i = 6; i < this.long; i += 13) ctx.fillRect(Math.round(l) + i, Math.round(y) + 3, 2, 5);
    ctx.restore();
  }
}

// AN ARROW coming down onto its back from the hunters in the trees, at `u`
// along its back (it rides along with it): first a mark on its back, for
// ARROW_WARN; then the arrow drops in and stands there, quivering.
class ArrowStrike {
  constructor({ r0, u }) {
    Object.assign(this, { r0, u });
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
    this.drives = true;
    this.breakable = false;
  }

  at() {
    const r = this.r0 + this.age;
    const x = cxAt(r) + this.u;
    return { x, y: backY(r, x) - 4 };
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age > ARROW_WARN + 0.9; }

  edgeDistance(px, py) {
    if (this.age < ARROW_WARN || this.age > ARROW_WARN + 0.15) return Infinity;
    const p = this.at();
    return Math.hypot(px - p.x, py - p.y) - 7;
  }

  draw(ctx) {
    ctx.save();
    const p = this.at();
    if (this.age < ARROW_WARN) {
      drawMark(ctx, p.x, p.y, this.age, 5);
      // The arrow, dropping in, for the last of it.
      const k = (this.age - (ARROW_WARN - 0.15)) / 0.15;
      if (k > 0) drawIron(ctx, 'arrow', p.x, p.y - (1 - k) * 60 - 6, Math.PI / 2, 1.4);
      ctx.restore();
      return;
    }
    ctx.globalAlpha = Math.max(0, 1 - (this.age - ARROW_WARN - 0.5) / 0.4);
    const quiver = Math.sin(this.age * 50) * 0.08 * Math.max(0, 1 - (this.age - ARROW_WARN) * 3);
    drawIron(ctx, 'arrow', p.x, p.y - 7, Math.PI / 2 + quiver, 1.4);
    ctx.restore();
  }
}

// --- The attack ---

export function theQuiet(box, density, { rand }) {
  const scene = { t: 0, shake: 0, flash: 0 };
  const home = { x: box.x, y: box.y, w: box.w, h: box.h };
  const words = (key) => textFile('enemies/the_hush.txt')[key]?.[0] ?? null;
  let started = false;
  let sung = false;
  let dawned = false; // (draft)
  let step = 0;
  let nextSplinter = SPLINTERS[0];
  // The ride: its clock, and what's next in it.
  const ride = { r: -1, duck: false, mover: null, beast: null, bough: 0, volley: 0, buck: 0, over: false };
  // Its own bodies and iron on the stage, watched for when they land.
  const charges = [];
  const leaps = [];
  const axes = [];
  let live = null;
  const push = (bullet, dmg = DAMAGE) => {
    bullet.dmg = dmg;
    live.push(bullet);
    return bullet;
  };
  const jolt = (k) => { scene.shake = Math.max(scene.shake, k); };
  const inStage = (p, pad) => ({
    x: clamp(p.x, STAGE.x + pad, STAGE.x + STAGE.w - pad),
    y: clamp(p.y, STAGE.y + pad, STAGE.y + STAGE.h - pad),
  });
  // A band to aim along: where you are on that axis, kept inside the stage.
  const bandAt = (across, soul, band) => (across
    ? clamp(soul.y, STAGE.y + band, STAGE.y + STAGE.h - band)
    : clamp(soul.x, STAGE.x + band, STAGE.x + STAGE.w - band));
  // Ice thrown out of a crash, in a fan (`spread` radians either side of `a`).
  const shards = (x, y, count, a, spread, speed) => {
    for (let i = 0; i < count; i++) {
      const d = count > 1 ? a - spread + (2 * spread * i) / (count - 1) : a;
      push(new Shot({ x, y, vx: Math.cos(d) * speed, vy: Math.sin(d) * speed, warn: 0.2, life: 2.2, art: 'hushIceShard' }));
    }
  };

  const act = (p, soul) => {
    if (p.do === 'charge' || p.do === 'shadow') {
      const across = p.from === 'L' || p.from === 'R';
      const shadow = p.do === 'shadow';
      const band = shadow ? 16 : 19;
      const at = bandAt(across, soul, band);
      const speed = shadow ? (across ? 400 : 300) : 420;
      charges.push(push(new Charge({ from: p.from, at, warn: p.warn, speed, kind: shadow ? 'shadow' : 'free', scale: shadow ? 0.55 : 0.62, band })));
      // (Two: its shadow beside it, a clear lane between them or beyond.)
      if (p.two) {
        const room = [];
        for (const off of [-1, 1]) {
          const c = at + off * rand(64, 84);
          if (c >= STAGE.y + 16 && c <= STAGE.y + STAGE.h - 16) room.push(c);
        }
        const other = room.length ? room[Math.floor(Math.random() * room.length)] : null;
        if (other !== null) push(new Charge({ from: p.from, at: other, warn: p.warn, speed: 400, kind: 'shadow', scale: 0.55, band: 16 }));
      }
      sfx(shadow ? 'whoosh' : 'charge');
    } else if (p.do === 'sweep') {
      const left = p.from === 'L';
      const pivot = { x: left ? STAGE.x - 30 : STAGE.x + STAGE.w + 30, y: clamp(soul.y + rand(-20, 20), STAGE.y + 20, STAGE.y + STAGE.h - 20) };
      // Its reach: just past where you are, so there's always a step out of it.
      const reach = clamp(Math.abs(soul.x - pivot.x) + 30, 80, 210);
      const down = Math.random() < 0.5;
      const base = left ? 0 : Math.PI;
      const swing = 1.15;
      const from = base + (down ? -swing : swing) * (left ? 1 : -1);
      const to = base + (down ? swing : -swing) * (left ? 1 : -1);
      push(new TuskSweep({ pivot, from, to, reach }));
      sfx('whoosh');
    } else if (p.do === 'leap') {
      leaps.push(push(new Leap({ at: { x: soul.x, y: soul.y } })));
      sfx('pounce');
    } else if (p.do === 'axe') {
      // Three at once: one at you, one either side of you.
      const side = rand(0, Math.PI);
      for (const k of [0, -1, 1]) {
        const to = inStage({ x: soul.x + Math.cos(side) * 24 * k + rand(-4, 4), y: soul.y + Math.sin(side) * 24 * k + rand(-4, 4) }, 8);
        axes.push(push(new ThrownAxe({ from: HUMP, to, flight: 0.95 + Math.abs(k) * 0.12 })));
      }
      jolt(0.35);
      sfx('chopHit');
    } else if (p.do === 'arrows') {
      // A fan of them, one straight at you, the rest either side.
      const aim = Math.atan2(soul.y - SHOULDER.y, soul.x - SHOULDER.x);
      const half = (p.count - 1) / 2;
      for (let i = 0; i < p.count; i++) {
        push(new LooseArrow({ from: SHOULDER, angle: aim + (i - half) * 0.13, warn: 0.5 + Math.abs(i - half) * 0.04 }));
      }
      jolt(0.35);
      sfx('whoosh');
    } else if (p.do === 'spear') {
      push(new FlungSpear({ from: FLANK, angle: Math.atan2(soul.y - FLANK.y, soul.x - FLANK.x) }));
      jolt(0.5);
      sfx('splinters');
    }
  };

  return {
    duration: LENGTH,
    // (Grazes don't cut it short: it always plays in full, to the stagger.)
    keepsTime: true,
    update: (dt, bullets, soul) => {
      live = bullets;
      scene.t += dt;
      const t = scene.t;
      scene.shake = Math.max(0, scene.shake - dt * 2.2);
      scene.flash = Math.max(0, scene.flash - dt * 2.2);
      if (!started) {
        started = true;
        // The roar: half a breath of nothing...
        music.play(null);
        // (draft) Its stinger in the silence: the roar, swelling to the slam (finaleSounds.js).
        sfx('stingHush');
        scene.flash = 0.7;
        jolt(1);
        bullets.unshift(new FeralStage(scene));
      }
      // ...then its song, at its biggest, to the end.
      if (!sung && t >= SONG_AT) {
        sung = true;
        music.play('hush', null, 'D');
        sfx('shatter');
      }
      // (draft) It staggers, and the roar goes out of the song: "Nobody's Dawn" comes back, so a
      // spare after the quiet is met with her song, not the beast's.
      if (!dawned && t >= STAGGER) {
        dawned = true;
        music.play('nobodysDawn');
      }
      // The box breaks out to the whole stage, and comes back at the end.
      if (t >= BREAK[0] && t < BREAK[1]) {
        const k = ease((t - BREAK[0]) / (BREAK[1] - BREAK[0]));
        for (const key of ['x', 'y', 'w', 'h']) box[key] = home[key] + (STAGE[key] - home[key]) * k;
      } else if (t >= BREAK[1] && t < HOME_AT && box.w !== STAGE.w) Object.assign(box, STAGE);
      else if (t >= HOME_AT) {
        const k = ease((t - HOME_AT) / (LENGTH - 0.15 - HOME_AT));
        for (const key of ['x', 'y', 'w', 'h']) box[key] = STAGE[key] + (home[key] - STAGE[key]) * k;
      }
      // It shakes with every crash (only how it looks: box.tilt); shaking
      // the iron out of itself, it shudders the whole time.
      scene.shudder = t > 11.2 && t < 21.5 ? 1 : 0;
      const shake = Math.max(scene.shake, scene.shudder * 0.25);
      box.tilt = shake > 0.02 ? Math.sin(t * 67) * 0.014 * shake : 0;
      const hint = HINTS.find(([from, to]) => t >= from && t < to);
      if (hint) box.hint = words(hint[2]) ?? undefined;
      else delete box.hint;

      while (step < PLAN.length && t >= PLAN[step].at) act(PLAN[step++], soul);

      // Shaking itself, it sheds splinters of old shafts and handles all
      // over: they come down from the top, everywhere, the whole time.
      while (t >= nextSplinter && nextSplinter < SPLINTERS[1]) {
        nextSplinter += 0.07;
        push(new Shot({
          x: rand(STAGE.x + 4, STAGE.x + STAGE.w - 4), y: STAGE.y + 2, vx: rand(-12, 12), vy: rand(55, 80),
          warn: 0.3, art: 'hushSplinter',
        }));
      }
      // Its charges: ice thrown up behind it as it runs, and shards off the
      // far wall when it hits.
      for (let i = charges.length - 1; i >= 0; i--) {
        const c = charges[i];
        const running = c.age >= c.warn && c.age < c.wallAt;
        if (running && c.kind === 'free' && Math.random() < dt * 18) {
          const n = c.nose() - c.sign * c.long * 0.8;
          const side = Math.random() < 0.5 ? -1 : 1;
          const [x, y] = c.across ? [n, c.at + side * c.band] : [c.at + side * c.band, n];
          const out = c.across ? { vx: -c.sign * rand(10, 30), vy: side * rand(30, 55) } : { vx: side * rand(30, 55), vy: -c.sign * rand(10, 30) };
          push(new Shot({ x, y, ...out, accel: -30, warn: 0.25, life: 1.4, art: 'hushIceShard' }));
        }
        if (c.age >= c.wallAt) {
          charges.splice(i, 1);
          if (c.kind !== 'free') continue;
          jolt(0.8);
          sfx('thud');
          // Shards back off the wall where it hit.
          const wall = c.sign > 0 ? (c.across ? STAGE.x + STAGE.w - 2 : STAGE.y + STAGE.h - 2) : (c.across ? STAGE.x + 2 : STAGE.y + 2);
          const [x, y] = c.across ? [wall, c.at] : [c.at, wall];
          const back = c.across ? (c.sign > 0 ? Math.PI : 0) : (c.sign > 0 ? -Math.PI / 2 : Math.PI / 2);
          shards(x, y, 5, back, 0.9, 62);
        }
      }
      // Its leaps: the ice bursting out round it as it lands.
      for (let i = leaps.length - 1; i >= 0; i--) {
        const l = leaps[i];
        if (l.age < l.warn) continue;
        leaps.splice(i, 1);
        jolt(1);
        sfx('thud');
        const turn = rand(0, Math.PI * 2);
        for (let k = 0; k < 9; k++) {
          const a = turn + (k / 9) * Math.PI * 2;
          push(new Shot({ x: l.x + Math.cos(a) * 8, y: l.y + Math.sin(a) * 8, vx: Math.cos(a) * 70, vy: Math.sin(a) * 70, warn: 0.2, life: 1.8, art: 'hushIceShard' }));
        }
      }
      // Its axes biting into the snow: chips of ice off them.
      for (let i = axes.length - 1; i >= 0; i--) {
        const a = axes[i];
        if (!a.landed) continue;
        axes.splice(i, 1);
        sfx('chop');
        shards(a.to.x, a.to.y - 2, 3, -Math.PI / 2, 1.0, 40);
      }
      // III. RIDE THE BEAST.
      if (t >= RIDE_AT && !ride.over) {
        const r = t - RIDE_AT;
        if (!ride.beast) {
          // It throws you up onto its back: everything else on the stage is gone.
          for (const b of bullets) if (!(b instanceof FeralStage)) b.spent = true;
          ride.r = 0;
          ride.beast = push(new RideBeast({ r0: 0 }));
          ride.mover = new RideMover(ride);
          soul.mover = ride.mover;
          soul.x = cxAt(0);
          soul.y = backY(0, soul.x) - RIDE_SIT;
          jolt(1);
          sfx('pounce');
        }
        ride.r = r;
        if (r >= RIDE_LEN) {
          // The rocks: the ride is over, and you're thrown clear.
          ride.over = true;
          if (soul.mover === ride.mover) soul.mover = null;
          // (Whatever was still coming at you on its back is gone with it.)
          for (const b of bullets) if (b instanceof Bough || b instanceof ArrowStrike) b.spent = true;
          jolt(1.6);
          sfx('boom');
          sfx('lastHush'); // (draft) the roar broken off into a groan
        } else {
          // Off the end of its back: it hauls you back on (the fall is the hit).
          if (r > 0.8 && Math.abs(soul.x - cxAt(r)) > BACK.half) {
            soul.x = cxAt(r);
            soul.y = backY(r, soul.x) - RIDE_SIT;
          }
          while (ride.bough < BOUGHS.length && r >= BOUGHS[ride.bough][0]) {
            const [, warn, speed] = BOUGHS[ride.bough++];
            push(new Bough({ r0: r, warn, speed }));
            sfx('whoosh');
          }
          while (ride.volley < VOLLEYS.length && r >= VOLLEYS[ride.volley][0]) {
            const [, count] = VOLLEYS[ride.volley++];
            // Near where you are on its back, a good step apart from each other.
            const mine = soul.x - cxAt(r);
            const us = [];
            for (let k = 0; k < count; k++) {
              let u = 0;
              for (let tries = 0; tries < 16; tries++) {
                u = clamp(mine + rand(-34, 34), -BACK.half + 6, BACK.half - 6);
                if (us.every((o) => Math.abs(o - u) >= 20)) break;
              }
              us.push(u);
              push(new ArrowStrike({ r0: r, u }));
            }
            sfx('whoosh');
          }
          while (ride.buck < BUCKS.length && r >= BUCKS[ride.buck].at - BUCK_WARN) {
            ride.buck++;
            sfx('pounce');
          }
        }
      }
    },
  };
}

export const HUSH_FINALE_ATTACKS = {
  hushTheQuiet: (box, density, tools) => theQuiet(box, density, tools),
};
