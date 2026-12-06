import * as hud from './hud.js';
import { fract, vistaHash as noise } from '../engine/noise.js';
import { flashScale } from '../state/settings.js';
import { UI_SCALE as S } from '../config.js';

// THE USURPER's stage (src/data/enemies/usurper.js: his LIT phase has
// `stage: 'usurper'`). It does nothing at all in his ordinary turns: it's
// only for his finale (usurperFinale in src/battle/attacks/usurperFinale.js),
// which writes what's happening to `box.tear.usurper` every frame (the
// battle clears `tear` when the turn's over). While it plays (22 November
// 2026, draft):
//
//   the summit goes dark, violet-black, and the sky behind him tears open
//      in cracks of the lantern's light, more of them with every act;
//   he rears up huge over the box, smoke pouring off him, his red eye
//      burning, cracks of light running through him as it eats him;
//   the box is torn open to the whole stage, see-through, so the summit,
//      the party and he all show through it (the SP gauge and his name
//      step aside: `ownsStage`);
//   in the second act (YOUR SOUL IS THE FLAME) your shadow is drawn as her
//      mother's flame, as big as your light is bright;
//   snow lashes across the whole stage, the stage shakes and flashes on
//      its big moments;
//   and at the end, spent, he shrinks smaller than he was and staggers,
//      his light guttering, and says one last thing in a bubble.

const SCALE = 2; // how big the battle draws enemies
const TAU = Math.PI * 2;

const finaleOf = () => hud.BOX.tear?.usurper ?? null;
const live = (fin) => fin && (fin.dark > 0.01 || fin.loom > 1.001 || fin.spent > 0.01);

function soft(ctx, x, y, r, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${a.toFixed(3)})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// A jagged crack of light from (x, y), `len` long, heading `a`, seeded by `i`.
function crackLine(ctx, x, y, a, len, i, t) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  let px = x;
  let py = y;
  const steps = 5;
  for (let k = 1; k <= steps; k++) {
    const turn = (noise(i * 7 + k) - 0.5) * 1.4;
    const step = len / steps;
    px += Math.cos(a + turn) * step;
    py += Math.sin(a + turn) * step;
    ctx.lineTo(px + Math.sin(t * 30 + k) * 0.3, py);
  }
  ctx.stroke();
}

// The torn sky: cracks of gold light across the summit behind him.
function tornSky(ctx, fin, t, width) {
  const n = Math.floor(3 + fin.crack * 9);
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = noise(i + 3) * width;
    const y = 4 + noise(i + 11) * 70;
    const a = noise(i + 21) * TAU;
    const len = 30 + noise(i + 41) * 60;
    ctx.globalAlpha = (0.35 + 0.25 * Math.sin(t * 3 + i)) * Math.min(1, fin.dark);
    ctx.strokeStyle = '#ffb02e';
    ctx.lineWidth = 3;
    crackLine(ctx, x, y, a, len, i, t);
    ctx.strokeStyle = '#fffbe8';
    ctx.lineWidth = 1;
    crackLine(ctx, x, y, a, len, i, t);
  }
  ctx.restore();
}

// Snow and ash on the storm he can't hold back now, lashing across.
function lashingSnow(ctx, fin, t, width) {
  ctx.save();
  ctx.globalAlpha = 0.55 * Math.min(1, fin.dark);
  ctx.fillStyle = '#d8ccff';
  for (let i = 0; i < 60; i++) {
    const x = fract(noise(i) - t * (0.6 + noise(i + 7) * 0.5)) * (width + 30) - 15;
    const y = fract(noise(i + 50) + t * (0.25 + noise(i + 90) * 0.2)) * hud.STAGE_HEIGHT;
    ctx.fillRect(Math.round(x), Math.round(y), i % 3 ? 2 : 3, 1);
  }
  ctx.restore();
}

// His arm, reaching across the stage from his shoulder, in the second act:
// a long shadow, its hand hanging over her flame, fingers spread.
function reachingArm(ctx, battle, fin, t) {
  const foe = battle.phased;
  if (!foe || fin.act !== 2 || !fin.reach) return;
  const k = Math.min(1, fin.armIn ?? 1);
  const w = foe.sprite.width * SCALE;
  const h = foe.sprite.height * SCALE;
  const shoulder = { x: foe.pos.x + w * 0.35, y: foe.pos.y + h * 0.4 };
  // (It stops a little short of her flame, over it, fingers spread.)
  const toward = Math.atan2(fin.reach.y - shoulder.y, fin.reach.x - shoulder.x);
  const hand = { x: fin.reach.x - Math.cos(toward) * 26, y: fin.reach.y - 20 + Math.sin(t * 1.3) * 3 };
  const elbow = { x: (shoulder.x + hand.x) / 2 + 8, y: Math.max(shoulder.y, hand.y) + 20 + Math.sin(t * 2) * 2 };
  ctx.save();
  ctx.globalAlpha = 0.85 * k;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [width, color] of [[12, '#9b87e8'], [10, '#2a1f43'], [6, '#120c1c']]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(shoulder.x, shoulder.y);
    ctx.quadraticCurveTo(elbow.x, elbow.y, hand.x, hand.y);
    ctx.stroke();
  }
  // The hand, its long black fingers spread over the box's edge.
  const down = Math.atan2(fin.reach.y - hand.y, fin.reach.x - hand.x);
  for (let f = 0; f < 4; f++) {
    const a = down + (f - 1.5) * 0.35 + Math.sin(t * 3 + f) * 0.05;
    const len = 12 + (f === 1 || f === 2 ? 4 : 0);
    ctx.strokeStyle = '#9b87e8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(hand.x, hand.y);
    ctx.lineTo(hand.x + Math.cos(a) * len, hand.y + Math.sin(a) * len);
    ctx.stroke();
    ctx.strokeStyle = '#120c1c';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

// YOUR SOUL IS THE FLAME (the finale's second act): your shadow drawn as
// her mother's lantern flame, as big as your light is bright, guttering low
// as it burns down. As it starts, the four lanterns' flames fly into you.
function drawSoulFlame(ctx, battle, fin) {
  const light = fin.flame;
  const soul = battle.soul;
  const t = battle.time;
  const x = soul.x * S;
  const y = soul.y * S;
  const since = fin.t - light.at;
  ctx.save();
  if (since < 0.5) {
    const k = since / 0.5;
    for (const [ox, oy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      ctx.globalAlpha = 1 - k * 0.5;
      ctx.fillStyle = '#ffe07a';
      ctx.fillRect(Math.round(x + ox * 60 * (1 - k)) - 3, Math.round(y + oy * 40 * (1 - k)) - 5, 6, 10);
    }
  }
  const size = 0.55 + 0.45 * Math.min(1, light.r / 44);
  const flick = Math.sin(t * 21) * 1.5;
  const h = 26 * size;
  const w = 12 * size;
  const g = ctx.createRadialGradient(x, y, 1, x, y, 30 * size);
  g.addColorStop(0, 'rgba(255, 200, 90, 0.5)');
  g.addColorStop(1, 'rgba(255, 200, 90, 0)');
  ctx.globalAlpha = light.fade;
  ctx.fillStyle = g;
  ctx.fillRect(x - 30 * size, y - 30 * size, 60 * size, 60 * size);
  // The flame: an orange teardrop round a yellow one round a white heart.
  for (const [k, colour] of [[1, '#ff7a1a'], [0.72, '#ffb02e'], [0.45, '#ffe07a'], [0.22, '#fffbe8']]) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(x + flick * k, y - h * k - 2);
    ctx.quadraticCurveTo(x + w * k, y - h * k * 0.2, x, y + w * k * 0.6);
    ctx.quadraticCurveTo(x - w * k, y - h * k * 0.2, x + flick * k, y - h * k - 2);
    ctx.fill();
  }
  ctx.restore();
}

export const USURPER_STAGE = {
  // Over the backdrop: the summit gone dark, and the sky torn with light.
  drawBack(ctx, battle) {
    const fin = finaleOf();
    if (!live(fin)) return;
    const { width } = ctx.canvas;
    ctx.fillStyle = `rgba(10, 4, 20, ${(0.68 * Math.min(1, fin.dark)).toFixed(3)})`;
    ctx.fillRect(0, 0, width, hud.STAGE_HEIGHT);
    if (fin.dark > 0.05) tornSky(ctx, fin, battle.time, width);
  },

  // Him, reared up over the box: smoke and his own dark behind him, the
  // sprite drawn bigger, his eye burning, light cracking through him; and,
  // spent, small and staggering.
  drawFoe(ctx, battle, foe, x, y, w, h) {
    const fin = finaleOf();
    if (foe.state !== 'active' || !live(fin)) return false;
    const t = battle.time;
    const L = fin.loom;
    const cx = x + w / 2;
    // (He grows mostly downward, so his crown stays on the screen.)
    const top = y - (L - 1) * h * 0.1;
    const sw = w * L;
    const sh = h * L;
    const left = cx - sw / 2;
    ctx.save();
    // The dark pouring off him, and smoke rising.
    soft(ctx, cx, top + sh * 0.45, 80 * L, '40, 16, 70', 0.55 * Math.min(1, fin.dark));
    soft(ctx, cx, top + sh * 0.45, 46 * L, '255, 176, 46', 0.12 * fin.crack * Math.min(1, fin.dark));
    ctx.fillStyle = '#2a1f43';
    for (let i = 0; i < 18; i++) {
      const up = fract(noise(i + 5) + t * (0.35 + noise(i) * 0.3));
      const px = left + noise(i + 17) * sw + Math.sin(t * 2 + i) * 4;
      const py = top + sh * (0.9 - up * 0.95);
      ctx.globalAlpha = (1 - up) * 0.55 * Math.min(1, fin.dark + fin.spent);
      ctx.fillRect(Math.round(px), Math.round(py), 3, 3);
    }
    ctx.globalAlpha = 1;
    // Him. Shaking on the big moments; staggering, spent, at the end.
    const shake = fin.shake ? Math.sin(t * 53) * fin.shake * 1.5 : 0;
    const stagger = fin.spent > 0 ? Math.sin(t * 5.5) * 0.09 * fin.spent : 0;
    const frame = battle.animFrame(foe) ?? foe.sprite;
    ctx.translate(Math.round(cx + shake), Math.round(top + sh));
    ctx.rotate(stagger);
    if (fin.spent > 0) ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t * 17) * fin.spent;
    ctx.drawImage(foe.flash > 0 ? foe.flashSprite : frame, Math.round(-sw / 2), Math.round(-sh), Math.round(sw), Math.round(sh));
    // The light eating him: cracks running through him, brighter as it goes.
    if (fin.crack > 0.01) {
      const n = Math.floor(2 + fin.crack * 7);
      ctx.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const px = -sw / 2 + sw * (0.25 + noise(i + 60) * 0.45);
        const py = -sh + sh * (0.12 + noise(i + 70) * 0.6);
        const a = noise(i + 80) * TAU;
        ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 6 + i);
        ctx.strokeStyle = '#ffb02e';
        ctx.lineWidth = 2;
        crackLine(ctx, px, py, a, 10 + fin.crack * 14, i + 100, t);
        ctx.strokeStyle = '#fffbe8';
        ctx.lineWidth = 1;
        crackLine(ctx, px, py, a, 10 + fin.crack * 14, i + 100, t);
      }
    }
    // His eye, burning.
    ctx.globalAlpha = 1;
    const ex = -sw / 2 + sw * (25.5 / 50);
    const ey = -sh + sh * (9 / 58);
    soft(ctx, ex, ey, 10 * L, '255, 40, 56', (0.5 + 0.2 * Math.sin(t * 9)) * (1 - fin.spent * 0.7));
    ctx.restore();
    return true;
  },

  // In front of him, under the box: his arm reaching into it (act 2), the
  // snow, and the flashes.
  drawOver(ctx, battle) {
    const fin = finaleOf();
    if (!live(fin)) return;
    const t = battle.time;
    const { width } = ctx.canvas;
    reachingArm(ctx, battle, fin, t);
    if (fin.dark > 0.05) lashingSnow(ctx, fin, t, width);
    const f = fin.flash;
    if (f) {
      const k = 1 - (fin.t - f.at) / f.fade;
      if (k > 0) {
        ctx.fillStyle = `rgba(${f.rgb}, ${(f.alpha * k * k * flashScale()).toFixed(3)})`;
        ctx.fillRect(0, 0, width, hud.STAGE_HEIGHT);
      }
    }
  },

  // While it plays, the box is the whole stage: the SP gauge and his name
  // and HP step aside.
  ownsStage(battle) {
    return battle.phase === 'dodge' && live(finaleOf());
  },

  // The box torn open: only a dark wash, so he shows through it.
  drawBoxBack(ctx, battle, open) {
    const fin = finaleOf();
    if (!live(fin)) return false;
    const r = hud.boxRect(open);
    ctx.fillStyle = `rgba(6, 3, 12, ${(0.62 - 0.1 * Math.min(1, fin.dark)).toFixed(3)})`;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    return true;
  },

  // The box shaking on the big moments (only how it looks).
  boxSway(battle) {
    const fin = finaleOf();
    if (!fin?.shake) return null;
    const t = battle.time;
    return { x: Math.sin(t * 53) * fin.shake, y: Math.cos(t * 41) * fin.shake * 0.6 };
  },

  // His words in the finale, in a bubble, typed out as he says them; and
  // in the second act, YOU as the flame (over your shadow).
  drawUi(ctx, battle) {
    const fin = finaleOf();
    if (fin?.flame) drawSoulFlame(ctx, battle, fin);
    const foe = battle.phased;
    if (!fin?.say || !foe) return;
    const chars = Math.floor((fin.t - fin.sayAt) * 24);
    if (chars <= 0) return;
    hud.drawSpeech(ctx, fin.say.slice(0, chars), foe.pos.x * S - 4, (foe.pos.y + 14) * S, battle.foeStatusTop(foe));
  },
};
