import * as hud from './hud.js';
import { UI_SCALE as S, UI_WIDTH } from '../config.js';
import { makeSprite } from '../engine/sprite.js';
import { textFile } from '../engine/textLoader.js';
import { drawText } from '../ui/text.js';
import { OLD_GULPER_FINALE_POSES, OLD_GULPER_PALETTE } from '../data/art/old_gulper.js';

// Old Gulper's stage (his awake phase has `stage: 'gulper'`, see
// src/data/enemies/old_gulper.js). It does nothing until his finale, THE
// LAST GULP (gulpLastGulp in src/battle/attacks/old_gulper.js), which leaves
// how things should look on the box each frame (`hud.BOX.tear.gulper`; the
// battle clears it when the turn ends). Then:
//   - he rears right up out of the bell, bigger (`loom`), shaking, a sick red
//     glow round his sore jaw, and at the very end sags, spent, the tooth gone
//     (`spent`);
//   - the tower goes dark and green and the flood rises up the stage behind
//     the box (`dark`, `water`), bubbles streaming up;
//   - the box tears out over the whole stage (the attack resizes it), and
//     its back is a thin dark water, so the flooded tower and he show
//     through; it shudders when he slams (`shake`);
//   - a white flash (`flash`), his bellow in a speech bubble (`say`) and the
//     title card (`title`) at the start.
// (draft, 22 November 2026)

const finaleOf = () => hud.BOX.tear?.gulper ?? null;

let POSES = null;
const poses = () => {
  POSES ??= {
    rear: OLD_GULPER_FINALE_POSES.rear.map((rows) => makeSprite(rows, OLD_GULPER_PALETTE)),
    spent: makeSprite(OLD_GULPER_FINALE_POSES.spent, OLD_GULPER_PALETTE),
  };
  return POSES;
};

// A soft round glow.
function glow(ctx, x, y, r, rgb, a) {
  if (a <= 0.005) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${a})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export const GULPER_STAGE = {
  start() {
    return {};
  },

  skip() {},

  // The rule for the SHADOW while he's swallowed it, in the panel under the
  // box while it lasts (`hint`: 'swallowed', then 'none' once it's out).
  update(battle) {
    const fin = finaleOf();
    const want = fin?.hint ?? null;
    if (!want || battle.gulperHint === want) return;
    battle.gulperHint = want;
    const foe = battle.phased;
    battle.dodgeHint = want === 'none' || !foe ? '' : textFile(foe.data.textFile)[`deck_hint: ${want}`]?.[0] ?? '';
  },

  // The tower going dark, the flood rising behind everything.
  drawBack(ctx, battle) {
    const fin = finaleOf();
    if (!fin || fin.dark <= 0.01) return;
    const t = battle.time;
    const { width } = ctx.canvas;
    const W = Math.max(width / S, 320);
    ctx.save();
    ctx.fillStyle = `rgba(8, 22, 18, ${0.62 * fin.dark})`;
    ctx.fillRect(0, 0, W, hud.STAGE_HEIGHT);
    // A sick red glow on the right, where he is.
    glow(ctx, 262, 70, 120, '200, 60, 50', 0.22 * fin.dark * (0.8 + 0.2 * Math.sin(t * 6)));
    // The flood, risen up the stage: a rolling green-black band with a pale lip.
    if (fin.water > 0.01) {
      const top = hud.STAGE_HEIGHT - 6 - 70 * fin.water;
      const surface = (x) => top + Math.sin(x * 0.06 + t * 2.4) * 3 + Math.sin(x * 0.17 - t * 3.3) * 1.5;
      ctx.fillStyle = `rgba(20, 60, 52, ${0.75 * fin.dark})`;
      ctx.beginPath();
      ctx.moveTo(0, hud.STAGE_HEIGHT);
      for (let x = 0; x <= W; x += 4) ctx.lineTo(x, surface(x));
      ctx.lineTo(W, hud.STAGE_HEIGHT);
      ctx.fill();
      ctx.fillStyle = `rgba(212, 242, 250, ${0.55 * fin.dark})`;
      for (let x = 0; x <= W; x += 2) if ((x + Math.floor(t * 20)) % 7 < 4) ctx.fillRect(x, Math.round(surface(x)), 2, 1);
    }
    // Bubbles streaming up all over.
    ctx.fillStyle = `rgba(159, 216, 228, ${0.5 * fin.dark})`;
    for (let i = 0; i < 26; i++) {
      const x = (i * 53 + Math.sin(t * 2 + i) * 4) % W;
      const y = hud.STAGE_HEIGHT - (((t * (18 + (i % 5) * 7) + i * 37) % 180));
      ctx.fillRect(Math.round(x), Math.round(y), i % 3 ? 1 : 2, i % 3 ? 1 : 2);
    }
    ctx.restore();
  },

  // Him: reared up, bigger, shaking, glowing; then spent.
  drawFoe(ctx, battle, foe, x, y, w, h) {
    const fin = finaleOf();
    if (!fin || foe.state !== 'active' || (fin.loom <= 1.001 && fin.spent <= 0)) return false;
    const t = battle.time;
    const L = fin.loom;
    // (He grows up and to the left, out of the bell: his tail end stays put.)
    const dw = w * L;
    const dh = h * L;
    const dx = x + w - dw + (fin.shake ? Math.round(Math.sin(t * 57) * fin.shake) : 0);
    const dy = y + h - dh + (fin.shake ? Math.round(Math.cos(t * 43) * fin.shake * 0.6) : 0) + Math.round(fin.spent * 6);
    ctx.save();
    // The glow round his sore jaw.
    glow(ctx, dx + dw * 0.32, dy + dh * 0.26, 46 * L, '230, 70, 60', (0.35 + 0.15 * Math.sin(t * 9)) * (1 - fin.spent));
    const P = poses();
    const frame = fin.spent > 0 ? P.spent : P.rear[Math.floor(t * 12) % 2];
    ctx.drawImage(foe.flash > 0 || fin.flash > 0.5 ? foe.flashSprite : frame, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
    ctx.restore();
    return true;
  },

  // A white flash over the whole stage.
  drawOver(ctx) {
    const fin = finaleOf();
    if (!fin || fin.flash <= 0.01) return;
    ctx.save();
    ctx.fillStyle = `rgba(255, 255, 240, ${Math.min(0.85, fin.flash)})`;
    ctx.fillRect(0, 0, Math.max(ctx.canvas.width / S, 320), hud.STAGE_HEIGHT);
    ctx.restore();
  },

  // The box shudders when he slams.
  boxSway() {
    const fin = finaleOf();
    if (!fin || !fin.shake) return null;
    return { x: Math.round(Math.sin(fin.t * 61) * fin.shake * 0.6), y: Math.round(Math.cos(fin.t * 49) * fin.shake * 0.4) };
  },

  // The box's back: not black but the dark water of the tower, thin enough
  // that the flooded stage (and him) shows through once the box has torn
  // out over all of it.
  drawBoxBack(ctx, battle, open) {
    const fin = finaleOf();
    if (!fin) return false;
    const r = hud.boxRect(open);
    const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
    g.addColorStop(0, 'rgba(4, 14, 12, 0.72)');
    g.addColorStop(1, 'rgba(8, 26, 22, 0.55)');
    ctx.fillStyle = g;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    return true;
  },

  // His bellow, and the title card.
  drawUi(ctx, battle) {
    const fin = finaleOf();
    if (!fin) return;
    const foe = battle.phased;
    const file = foe ? textFile(foe.data.textFile) : {};
    if (fin.say && foe) {
      const line = (file.finale?.[0] ?? '').replace(/\s*\n\s*/g, ' ');
      if (line) hud.drawSpeech(ctx, line, (foe.pos.x + 6) * S, (foe.pos.y + 22) * S);
    }
    if (fin.title > 0.01) {
      const title = file.finale_title?.[0] ?? '';
      ctx.save();
      ctx.globalAlpha = Math.min(1, fin.title);
      drawText(ctx, title, UI_WIDTH / 2, 18, { size: 32, align: 'center', color: '#e8e090', outline: '#1b1a22' });
      ctx.restore();
    }
  },
};
