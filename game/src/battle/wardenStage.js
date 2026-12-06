import * as hud from './hud.js';
import { UI_WIDTH, UI_SCALE } from '../config.js';
import { drawText } from '../ui/text.js';
import { makeSprite } from '../engine/sprite.js';
import { WARDEN_CRUMBLING_SPRITE } from '../data/art/warden.js';

// THE WARDEN's stage (src/data/enemies/warden.js: its Ruin phase has
// `stage: 'warden'`). It does nothing at all until its finale, FINAL
// JUDGEMENT (wardenFinalJudgement in src/battle/attacks/warden.js), is
// playing; then it reads `box.tear.warden` (written every frame by the
// finale; the battle clears `tear` when the turn's over) and:
//
//   the room   goes dark, violet, with gold light pouring off the statue
//   the statue looms over the box, its one living eye blazing, gold light
//              in every crack, and a blade of light grown out of its
//              snapped hilt; at the end the light goes out of it, its eye
//              goes dark and it staggers, spent
//   the box    is see-through: only a dark wash, so the statue shows
//              looming behind it
//   over it    the flashes of its blows, and dust coming down
//   the words  its line in a bubble, and the FINAL JUDGEMENT card
// (draft, 22 November 2026)

const S = UI_SCALE;

// Where the Warden stands in battle (its battlePos, and its 56 x 80 sprite
// drawn at twice that). The finale's own aim (its eye, its hilt) works from
// this too: keep it in step with `battlePos` in its enemy file.
export const WARDEN_BODY = { x: 204, y: -24, w: 112, h: 160 };
// A pixel of its sprite (sx, sy), on the stage, with it loomed `L` times
// its size up and out from its back foot (its right and bottom edges stay put).
export function loomPoint(sx, sy, L, body = WARDEN_BODY) {
  return { x: body.x + body.w - (56 - sx) * 2 * L, y: body.y + body.h - (80 - sy) * 2 * L };
}
// Its living eye (the other went dark in the Ruin), and the top of its
// snapped hilt, in its sprite.
export const EYE = { x: 25.5, y: 37.5 };
export const HILT = { x: 8.5, y: 12 };

const finaleOf = () => hud.BOX.tear?.warden ?? null;

// Its cracks, picked out in gold: the light inside it, showing through.
let cracks = null;
function crackSprite() {
  cracks ??= makeSprite(WARDEN_CRUMBLING_SPRITE.map((row) => row.replace(/[^c]/g, '.').replace(/c/g, 'Y')), { Y: '#ffd870' });
  return cracks;
}

// A blade of light, point down at `tip`, from `top`.
export function drawLightBlade(ctx, x, top, tip, half, alpha = 1) {
  const len = tip - top;
  if (len <= 0) return;
  ctx.save();
  ctx.globalAlpha = 0.25 * alpha;
  ctx.fillStyle = '#f0d890';
  ctx.fillRect(Math.round(x - half - 3), Math.round(top), Math.round(half * 2 + 7), Math.round(len));
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#c8a050';
  ctx.fillRect(Math.round(x - half), Math.round(top), Math.round(half * 2 + 1), Math.round(len - half));
  ctx.fillStyle = '#fff4c8';
  ctx.fillRect(Math.round(x - half + 1), Math.round(top), Math.max(1, Math.round(half * 2 - 1)), Math.round(len - half));
  // Its point.
  for (let i = 0; i <= half; i++) {
    ctx.fillStyle = i === half ? '#ffffff' : '#c8a050';
    ctx.fillRect(Math.round(x - half + i), Math.round(tip - half + i), Math.round((half - i) * 2 + 1), 1);
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(Math.round(x), Math.round(top), 1, Math.round(len - 2));
  ctx.restore();
}

function soft(ctx, x, y, r, rgb, alpha) {
  if (alpha <= 0.002) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${alpha.toFixed(3)})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export const WARDEN_STAGE = {
  start() {
    return {};
  },

  skip() {},

  // While the finale tears the box out over the whole stage, the SP gauge
  // and its name and HP step aside.
  ownsStage() {
    return Boolean(finaleOf());
  },

  // The room: dark, violet, and gold light off the statue.
  drawBack(ctx, battle) {
    const fin = finaleOf();
    if (!fin) return;
    const { width } = ctx.canvas;
    ctx.fillStyle = `rgba(10, 4, 24, ${(0.6 * fin.dark).toFixed(3)})`;
    ctx.fillRect(0, 0, width, hud.STAGE_HEIGHT);
    const chest = loomPoint(28, 52, fin.loom);
    soft(ctx, chest.x, chest.y, 190, '240, 200, 120', 0.2 * fin.glow * (1 - fin.spent));
  },

  // The statue itself, loomed up, alight, and at the end spent.
  drawFoe(ctx, battle, foe, x, y, w, h) {
    const fin = finaleOf();
    if (!fin || foe.state !== 'active') return false;
    const t = battle.time;
    const body = { x, y, w, h };
    const L = fin.loom;
    const right = x + w;
    const bottom = y + h;
    const flare = foe.anim?.windup?.sprites?.[2] ?? foe.sprite;
    const dark = foe.anim?.death?.sprites?.[6] ?? foe.sprite;
    const frame = fin.spent > 0.3 ? dark : flare;
    const shake = fin.shake ? Math.round(Math.sin(t * 57) * fin.shake * 2) : 0;
    ctx.save();
    // Spent, it staggers: rocking on its back foot, less and less.
    if (fin.spent > 0) {
      const k = fin.t - fin.spentAt;
      const rock = Math.sin(k * 7) * 0.05 * Math.max(0, 1 - k / 2.4);
      ctx.translate(right, bottom);
      ctx.rotate(rock);
      ctx.translate(-right, -bottom);
    }
    const dx = Math.round(right - w * L) + shake;
    const dy = Math.round(bottom - h * L);
    ctx.drawImage(foe.flash > 0 ? foe.flashSprite : frame, dx, dy, Math.round(w * L), Math.round(h * L));
    // The light in it: through every crack, and over all its stone.
    const lit = fin.glow * (1 - fin.spent);
    if (lit > 0.01) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.14 * lit;
      ctx.drawImage(frame, dx, dy, Math.round(w * L), Math.round(h * L));
      ctx.globalAlpha = lit * (0.7 + 0.3 * Math.sin(t * 9));
      ctx.drawImage(crackSprite(), dx, dy, Math.round(w * L), Math.round(h * L));
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      const eye = loomPoint(EYE.x, EYE.y, L, body);
      soft(ctx, eye.x + shake, eye.y, 16 * L, '255, 230, 150', 0.75 * lit);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(eye.x + shake) - 1, Math.round(eye.y) - 1, 3, 2);
    }
    // The blade of light grown out of its snapped hilt.
    if (fin.blade > 0.01) {
      const hilt = loomPoint(HILT.x, HILT.y, L, body);
      drawLightBlade(ctx, hilt.x + shake, -20, hilt.y + 2, Math.max(2, Math.round(2.5 * L)), fin.blade);
      // (Drawn point up: a bright cap where it leaves the hilt.)
      soft(ctx, hilt.x + shake, hilt.y, 14 * L, '255, 240, 190', 0.6 * fin.blade);
    }
    ctx.restore();
    return true;
  },

  // Over everything on the stage: the flashes of its blows, and dust.
  drawOver(ctx, battle) {
    const fin = finaleOf();
    if (!fin) return;
    const { width } = ctx.canvas;
    // Dust and grit coming down all over, from the Gate and from it.
    if (fin.dark > 0.05) {
      ctx.fillStyle = '#c8bce8';
      for (let i = 0; i < 26; i++) {
        const sx = (i * 73.3) % width;
        const sy = (i * 31.7 + fin.t * (22 + (i % 5) * 7)) % hud.STAGE_HEIGHT;
        ctx.globalAlpha = 0.25 * fin.dark;
        ctx.fillRect(Math.round(sx + Math.sin(fin.t + i) * 3), Math.round(sy), 1, i % 3 ? 1 : 2);
      }
      ctx.globalAlpha = 1;
    }
    for (const f of fin.flashes) {
      const k = 1 - (fin.t - f.at) / f.fade;
      if (k <= 0 || k > 1) continue;
      ctx.fillStyle = `rgba(${f.rgb}, ${(f.alpha * k * k).toFixed(3)})`;
      ctx.fillRect(0, 0, width, hud.STAGE_HEIGHT);
    }
  },

  // The box, see-through: the statue looms behind it.
  drawBoxBack(ctx, battle, open) {
    const fin = finaleOf();
    if (!fin) return false;
    const r = hud.boxRect(open);
    ctx.fillStyle = `rgba(6, 3, 14, ${(0.85 - 0.3 * fin.dark).toFixed(3)})`;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    return true;
  },

  // Its words in a bubble, and the card.
  drawUi(ctx, battle) {
    const fin = finaleOf();
    const foe = battle.phased;
    if (!fin || !foe) return;
    if (fin.say) {
      const chars = Math.floor((fin.t - fin.sayAt) * 24);
      if (chars > 0) {
        const eye = loomPoint(EYE.x, EYE.y, fin.loom);
        hud.drawSpeech(ctx, fin.say.slice(0, chars), eye.x * S - 6, (eye.y + 6) * S, battle.foeStatusTop(foe));
      }
    }
    if (fin.card && fin.t >= fin.card.from && fin.t < fin.card.to) {
      const k = Math.min(1, (fin.t - fin.card.from) / 0.15, (fin.card.to - fin.t) / 0.35);
      const top = 236;
      ctx.save();
      ctx.globalAlpha = Math.max(0, k);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
      ctx.fillRect(0, top, UI_WIDTH, 70);
      ctx.fillStyle = '#f0d890';
      ctx.fillRect(UI_WIDTH / 2 - 190, top + 6, 380, 2);
      ctx.fillRect(UI_WIDTH / 2 - 190, top + 62, 380, 2);
      const jolt = Math.round(Math.sin(fin.t * 60) * 2 * Math.max(0, 1 - (fin.t - fin.card.from) / 0.4));
      drawText(ctx, fin.card.text, UI_WIDTH / 2 + jolt, top + 13, { size: 48, color: '#fff4c8', align: 'center', shadow: '#6a4a10' });
      ctx.restore();
    }
  },
};
