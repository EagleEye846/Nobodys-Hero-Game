import { UI_SCALE as S } from '../config.js';
import { textFile } from '../engine/textLoader.js';
import * as hud from './hud.js';
import { flashScale } from '../state/settings.js';

// SHELLBACK's stage (draft, 24 November 2026; src/data/enemies/shellback.js: its ALL CLAWS phase has
// `stage: 'shell'`). It does nothing until its finale, NO VISITORS (shbNoVisitors in
// src/battle/attacks/shellback.js), which leaves what it wants shown on the box as `box.tear.shell` (the
// battle clears it when the turn ends). Then:
//   - the light goes red and low: the whole pool glowing up from the bottom of the stage, bubbles
//     coming up through it and bursting;
//   - it looms bigger, shaking as the stage tears, the slag light on it;
//   - its line (`finale foe` in text/enemies/shellback.txt) in a bubble;
//   - while it spins, its scale is the floor under everything: great black growth ridges going round
//     behind the box, and a gloss going round with them;
//   - the box bursts out to the whole stage, its border the black glossy rim of the scale with slag
//     dripping off it;
//   - at the end a white flash, and it has pulled right into its scale (its beaten clip), eyes peeping.

const shell = (battle) => (battle.phase === 'dodge' ? hud.BOX.tear?.shell ?? null : null);
const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };

export const SHELL_STAGE = {
  start() {
    return {};
  },

  skip() {},

  ownsStage(battle) {
    return Boolean(shell(battle)) && hud.BOX.w >= 160;
  },

  update(battle) {
    const st = shell(battle);
    if (st && st.flashedAt === undefined && st.t >= st.flashAt) st.flashedAt = st.t;
    // (draft, 27 Nov 2026) Its shakes: the tear, the eviction, the last snap.
    if (st?.shake) { battle.shake = Math.max(battle.shake ?? 0, st.shake); st.shake = 0; }
  },

  // The white flash of the last snap, over the stage and under the box.
  drawOver(ctx, battle) {
    const st = shell(battle);
    if (!st || st.flashedAt === undefined) return;
    const k = 1 - (st.t - st.flashedAt) / 1.0;
    if (k <= 0) return;
    ctx.fillStyle = `rgba(255, 250, 240, ${(k * k * flashScale()).toFixed(3)})`;
    ctx.fillRect(0, 0, ctx.canvas.width / S, hud.STAGE_HEIGHT);
  },

  // The dark, the pool glowing up from below, bubbles; and while it spins, the scale turning underneath.
  drawBack(ctx, battle) {
    const st = shell(battle);
    if (!st) return;
    const W = 320;
    const H = hud.STAGE_HEIGHT;
    ctx.save();
    ctx.fillStyle = `rgba(16, 8, 8, ${(0.6 * st.glow).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, H * 0.3, 0, H);
    g.addColorStop(0, 'rgba(200, 58, 20, 0)');
    g.addColorStop(1, `rgba(255, 122, 26, ${(0.45 * st.pool).toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // The surface of the slag along the bottom, moving.
    for (let x = 0; x < W; x += 2) {
      const h = (3 + 5 * st.pool) * (0.6 + 0.4 * Math.sin(x * 0.17 + st.t * 3) + 0.25 * Math.sin(x * 0.05 - st.t * 1.7));
      ctx.fillStyle = '#7a1c10';
      ctx.fillRect(x, Math.round(H - h - 2), 2, Math.round(h) + 2);
      ctx.fillStyle = '#ff7a1a';
      ctx.fillRect(x, Math.round(H - h * 0.5 - 1), 2, Math.round(h * 0.5) + 1);
    }
    // Bubbles coming up through it.
    for (let i = 0; i < 14; i++) {
      const k = (st.t * (0.18 + (i % 4) * 0.04) + i * 0.173) % 1;
      const x = (i * 53 + Math.sin(st.t * 0.7 + i) * 6) % W;
      const y = H - 4 - k * 30 * st.pool;
      ctx.fillStyle = k > 0.8 ? 'rgba(255, 208, 112, 0.8)' : 'rgba(255, 122, 26, 0.6)';
      const r = 1 + k * 2;
      ctx.fillRect(Math.round(x - r), Math.round(y - r), Math.round(r * 2), Math.round(r * 2));
    }
    // The scale, turning: its growth ridges round the middle of the stage, and the gloss going round.
    if (st.turning > 0.02) {
      const cx = W / 2;
      const cy = 84;
      ctx.translate(cx, cy);
      ctx.rotate(st.spin);
      ctx.globalAlpha = 0.55 * Math.min(1, st.turning * 1.5) * (1 - st.spent);
      ctx.fillStyle = '#121218';
      ctx.beginPath();
      ctx.ellipse(0, 0, 150, 120, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#2c2a38';
      for (const r of [30, 60, 90, 120]) {
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.2, r, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = '#6e6e8a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 132, 104, 0, -2.4, -1.6);
      ctx.stroke();
      ctx.strokeStyle = '#3e7a5a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 140, 112, 0, 0.6, 1.1);
      ctx.stroke();
    }
    ctx.restore();
  },

  // It, looming in the slag light; at the end, pulled right in, eyes peeping.
  drawFoe(ctx, battle, foe, x, y, w, h) {
    const st = shell(battle);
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
      ctx.shadowColor = `rgba(255, 110, 30, ${(0.8 * st.glow * (1 - st.spent) * (0.75 + 0.25 * Math.sin(st.t * 6))).toFixed(3)})`;
      ctx.shadowBlur = 9 * st.glow;
    }
    ctx.drawImage(frame, -w / 2, -h, w, h);
    ctx.restore();
    return true;
  },

  drawBoxBack(ctx, battle, open) {
    const st = shell(battle);
    if (!st || hud.BOX.w < 160) return false;
    const r = hud.boxRect(open);
    ctx.fillStyle = `rgba(12, 6, 6, ${(0.32 * st.torn).toFixed(3)})`;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    return true;
  },

  // Its border, once it fills the stage: the black glossy rim of the scale, slag dripping off it.
  drawBoxBorder(ctx, battle, open) {
    const st = shell(battle);
    const b = hud.BOX;
    if (!st || b.w < 160 || open < 1) return false;
    const r = hud.boxRect(open);
    ctx.strokeStyle = '#0a0a10';
    ctx.lineWidth = 8;
    ctx.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    ctx.strokeStyle = '#3e3e52';
    ctx.lineWidth = 3;
    ctx.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    // The gloss running round it.
    const per = 2 * (r.w + r.h);
    const n = 64;
    for (let i = 0; i < n; i++) {
      let d = (i / n) * per;
      let px;
      let py;
      if (d < r.w) { px = r.x + d; py = r.y - 2; } else if ((d -= r.w) < r.h) { px = r.x + r.w + 2; py = r.y + d; } else if ((d -= r.h) < r.w) { px = r.x + r.w - d; py = r.y + r.h + 2; } else { d -= r.w; px = r.x - 2; py = r.y + r.h - d; }
      const shine = Math.sin(i * 0.35 - st.t * 3 - st.spin * 4) > 0.75;
      ctx.fillStyle = shine ? '#d0d0e6' : i % 3 ? '#1e1e28' : '#2e5a44';
      ctx.fillRect(Math.round(px) - 2, Math.round(py) - 2, 4, 4);
      // Slag dripping off the bottom edge.
      if (d !== undefined && py > r.y + r.h && i % 5 === 0) {
        const k = (st.t * 0.8 + i * 0.13) % 1;
        ctx.fillStyle = '#ff7a1a';
        ctx.fillRect(Math.round(px) - 1, Math.round(py) + 2 + Math.round(k * 6), 2, 3);
      }
    }
    return true;
  },

  // Its line, as the music cuts.
  drawUi(ctx, battle) {
    const st = shell(battle);
    const foe = battle.phased;
    if (!st?.say || !foe) return;
    const line = textFile(foe.data.textFile)['finale foe']?.[0];
    if (!line) return;
    const shown = line.slice(0, Math.ceil(ease((st.t - 0.05) / 0.45) * line.length));
    hud.drawSpeech(ctx, shown, foe.pos.x * S - 4, (foe.pos.y + 14) * S, battle.foeStatusTop(foe));
  },
};
