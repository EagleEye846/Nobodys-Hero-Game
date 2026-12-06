import { UI_SCALE as S } from '../config.js';
import { textFile } from '../engine/textLoader.js';
import * as hud from './hud.js';
import { flashScale } from '../state/settings.js';
import { drawText } from '../ui/text.js';

// OLD NO. 2's stage (draft, 24 November 2026; src/data/enemies/cinderford_engine.js:
// its ALL HOSES phase has `stage: 'engine'`). It does nothing until its
// finale, ALL HANDS (engAllHands in src/battle/attacks/cinderford_engine.js),
// which leaves what it wants shown on the box as `box.tear.engine` (the
// battle clears it when the turn ends). Then:
//   - the square darkens to the ten-to-four light, the clock tower showing
//     behind, and the spray rises over the cobbles as the crew throw;
//   - the crew stand round the edges of the square while they throw, faint
//     grey shapes in brass helmets, the way they stood at 3.52;
//   - the engine looms bigger, its lamp blazing and steam pouring off it,
//     shaking as the stage tears; each call (ONE! TWO! HEAVE!) is shouted
//     over the square;
//   - its line (`finale foe` in text/enemies/cinderford_engine.txt) in a bubble;
//   - the box bursts out to the whole stage, its border a run of hose with
//     brass couplings, dripping;
//   - at the end a white flash, and it's spent (its beaten clip): the steam
//     gone, the nozzle on the cobbles, dripping.

const engine = (battle) => (battle.phase === 'dodge' ? hud.BOX.tear?.engine ?? null : null);
const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };

export const ENGINE_STAGE = {
  start() {
    return {};
  },

  skip() {},

  ownsStage(battle) {
    return Boolean(engine(battle)) && hud.BOX.w >= 160;
  },

  update(battle) {
    const st = engine(battle);
    if (st && !st.flashedStage && st.t >= st.flashAt) {
      st.flashedStage = true;
      st.flashedAt = st.t;
    }
  },

  // The white flash at the end, over the stage and under the box.
  drawOver(ctx, battle) {
    const st = engine(battle);
    if (!st || st.flashedAt === undefined) return;
    const k = 1 - (st.t - st.flashedAt) / 1.0;
    if (k <= 0) return;
    ctx.fillStyle = `rgba(255, 255, 250, ${(k * k * flashScale()).toFixed(3)})`;
    ctx.fillRect(0, 0, ctx.canvas.width / S, hud.STAGE_HEIGHT);
  },

  // The square going dark, the clock behind, the crew, the spray.
  drawBack(ctx, battle) {
    const st = engine(battle);
    if (!st) return;
    const W = 320;
    const H = hud.STAGE_HEIGHT;
    ctx.save();
    ctx.fillStyle = `rgba(16, 10, 8, ${(0.5 * st.glow).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    // The ten-to-four light, low and amber, behind the town.
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(120, 70, 40, 0)');
    g.addColorStop(0.55, `rgba(150, 90, 50, ${(0.28 * st.glow).toFixed(3)})`);
    g.addColorStop(1, 'rgba(60, 40, 30, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // The clock, stopped, big behind the square.
    const cx = 92;
    const cy = 40;
    ctx.globalAlpha = 0.28 * st.glow;
    ctx.fillStyle = '#c8bca4';
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1a1414';
    ctx.lineWidth = 2;
    const hand = (a, len) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.sin(a) * len, cy - Math.cos(a) * len);
      ctx.stroke();
    };
    hand(((3 + 50 / 60) / 12) * Math.PI * 2, 11);
    hand((50 / 60) * Math.PI * 2, 17);
    ctx.globalAlpha = 1;
    // The crew round the edges of the square: faint, in brass helmets.
    if (st.crew > 0.02) {
      const crew = 14;
      for (let i = 0; i < crew; i++) {
        const top = i < crew / 2;
        const k = (i % (crew / 2)) / (crew / 2 - 1);
        const x = 14 + k * (W - 28) + Math.sin(i * 2.1) * 6;
        const y = top ? 30 : H - 6;
        const heave = Math.max(0, 1 - (st.t - st.callAt) * 2.5);
        const px = Math.round(x);
        const py = Math.round(y);
        ctx.globalAlpha = 0.5 * st.crew;
        // A tall grey shape in a long coat, its arms up with a bucket on a call.
        ctx.fillStyle = '#b9b4ac';
        ctx.fillRect(px - 4, py - 16, 8, 13);
        ctx.fillRect(px - 3, py - 3, 2, 5);
        ctx.fillRect(px + 1, py - 3, 2, 5);
        ctx.fillRect(px - 2, py - 20, 5, 4);
        ctx.fillRect(px + (top ? 3 : -6), py - 17 - heave * 5, 3, 7);
        ctx.fillStyle = '#8b8782';
        ctx.fillRect(px + (top ? 2 : -7), py - 21 - heave * 5, 5, 4);
        // The brass helmet with its comb, the only bright thing about them.
        ctx.globalAlpha = 0.75 * st.crew;
        ctx.fillStyle = '#c09040';
        ctx.fillRect(px - 4, py - 22, 9, 3);
        ctx.fillRect(px - 1, py - 25, 3, 3);
        ctx.fillStyle = '#f0d488';
        ctx.fillRect(px - 3, py - 22, 3, 1);
      }
      ctx.globalAlpha = 1;
    }
    // The spray rising over the cobbles.
    if (st.spray > 0.02) {
      const mist = ctx.createLinearGradient(0, H * 0.3, 0, H);
      mist.addColorStop(0, 'rgba(200, 216, 220, 0)');
      mist.addColorStop(1, `rgba(200, 216, 220, ${(0.22 * st.spray).toFixed(3)})`);
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) {
        const k = (st.t * (0.18 + (i % 5) * 0.03) + i * 0.173) % 1;
        const x = (i * 53 + Math.sin(st.t * 1.3 + i) * 9) % W;
        const y = H - k * H * 0.8;
        ctx.globalAlpha = 0.5 * st.spray * (1 - k);
        ctx.fillStyle = i % 3 ? '#d8e6ea' : '#a8c4cc';
        ctx.fillRect(Math.round(x), Math.round(y), 1, i % 4 ? 1 : 2);
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  },

  // It, looming, steaming, its lamp blazing; at the end spent, the nozzle down.
  drawFoe(ctx, battle, foe, x, y, w, h) {
    const st = engine(battle);
    if (!st) return false;
    const death = foe.anim?.death?.sprites;
    let frame = battle.animFrame(foe) ?? foe.sprite;
    if (st.spent > 0.02 && death) frame = death[Math.min(death.length - 1, Math.floor(st.spent * (death.length - 1)))];
    const s = 1 + 0.18 * st.loom;
    const shake = Math.sin(st.t * 47) * 1.2 * st.quake * (1 - st.spent);
    ctx.save();
    ctx.translate(Math.round(x + w / 2 + shake), Math.round(y + h));
    ctx.scale(s, s);
    if (st.glow > 0.02) {
      ctx.shadowColor = `rgba(255, 170, 60, ${(0.7 * st.glow * (1 - st.spent) * (0.75 + 0.25 * Math.sin(st.t * 8))).toFixed(3)})`;
      ctx.shadowBlur = 8 * st.glow;
    }
    ctx.drawImage(frame, -w / 2, -h, w, h);
    ctx.shadowBlur = 0;
    // Steam pouring up off its chimney (spent: thinning away to nothing).
    const left = 1 - st.spent;
    ctx.fillStyle = 'rgba(226, 223, 216, 0.6)';
    for (let i = 0; i < 7; i++) {
      const k = (st.t * (0.9 - st.spent * 0.4) + i / 7) % 1;
      ctx.globalAlpha = (1 - k) * 0.7 * (0.3 + 0.7 * left);
      ctx.beginPath();
      ctx.arc(w * 0.27 + Math.sin(i * 1.7 + st.t) * 4 - k * 10, -h + 2 - k * 34, 2 + k * 6 * (0.4 + left), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    return true;
  },

  drawBoxBack(ctx, battle, open) {
    const st = engine(battle);
    if (!st || hud.BOX.w < 160) return false;
    const r = hud.boxRect(open);
    ctx.fillStyle = `rgba(8, 6, 6, ${(0.32 * st.torn).toFixed(3)})`;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    return true;
  },

  // Its border, once it fills the stage: a run of hose, brass couplings in it, dripping.
  drawBoxBorder(ctx, battle, open) {
    const st = engine(battle);
    const b = hud.BOX;
    if (!st || b.w < 160 || open < 1) return false;
    const r = hud.boxRect(open);
    ctx.strokeStyle = '#0c0a0a';
    ctx.lineWidth = 9;
    ctx.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    ctx.strokeStyle = '#6e6046';
    ctx.lineWidth = 5;
    ctx.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    ctx.strokeStyle = '#988462';
    ctx.lineWidth = 1;
    ctx.strokeRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6);
    const per = 2 * (r.w + r.h);
    const n = 16;
    for (let i = 0; i < n; i++) {
      let d = (i / n) * per;
      let px;
      let py;
      if (d < r.w) { px = r.x + d; py = r.y - 2; } else if ((d -= r.w) < r.h) { px = r.x + r.w + 2; py = r.y + d; } else if ((d -= r.h) < r.w) { px = r.x + r.w - d; py = r.y + r.h + 2; } else { d -= r.w; px = r.x - 2; py = r.y + r.h - d; }
      ctx.fillStyle = '#86602a';
      ctx.fillRect(Math.round(px) - 4, Math.round(py) - 4, 8, 8);
      ctx.fillStyle = '#f0d488';
      ctx.fillRect(Math.round(px) - 3, Math.round(py) - 3, 3, 2);
      // A drip off the coupling.
      const k = (st.t * 0.8 + i * 0.37) % 1;
      ctx.fillStyle = `rgba(168, 196, 204, ${(1 - k).toFixed(3)})`;
      ctx.fillRect(Math.round(px), Math.round(py) + 4 + Math.round(k * 10), 2, 2);
    }
    return true;
  },

  // Its line as the music cuts, and each call of the crew, big over the square.
  drawUi(ctx, battle) {
    const st = engine(battle);
    const foe = battle.phased;
    if (!st || !foe) return;
    if (st.say) {
      const line = textFile(foe.data.textFile)['finale foe']?.[0];
      if (line) {
        const shown = line.slice(0, Math.ceil(ease((st.t - 0.05) / 0.5) * line.length));
        hud.drawSpeech(ctx, shown, foe.pos.x * S - 4, (foe.pos.y + 14) * S, battle.foeStatusTop(foe));
      }
    }
    const since = st.t - st.callAt;
    if (st.call && since >= 0 && since < 0.9 && st.spent < 0.05) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (0.9 - since) / 0.3);
      const big = 1 + Math.max(0, 0.25 - since) * 1.2;
      ctx.translate(160 * S, 18 * S);
      ctx.scale(big, big);
      drawText(ctx, st.call, 0, 0, { size: 40, color: '#f0d488', align: 'center', outline: hud.COLORS.outline });
      ctx.restore();
    }
  },
};
