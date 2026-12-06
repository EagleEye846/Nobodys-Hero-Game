import { UI_SCALE as S } from '../config.js';
import { textFile } from '../engine/textLoader.js';
import * as hud from './hud.js';
import { flashScale } from '../state/settings.js';

// THE LONG MARE's stage (draft, 27 November 2026; src/data/enemies/long_mare.js: her WHOLE HILL phase has
// `stage: 'mare'`). It does nothing until her finale, THE WHOLE HILL (mareWholeHill in
// src/battle/attacks/long_mare.js), which leaves what it wants shown on the box as `box.tear.mare` (the
// battle clears it when the turn ends). Then:
//   - the light goes: dusk over the stage, the dark shoulder of the hill right across it, the ash
//     streaming off it on the wind;
//   - she rears bigger, shaking, her lines glowing, and says her line (`finale foe` in
//     text/enemies/long_mare.txt) in a bubble;
//   - the box bursts out to the whole stage, its border a cut chalk line in the turf; she leaves her
//     place and gallops round it (the attack draws her on the rim);
//   - the figure of her on the hill, as big as the hill, faint at first: in the last act her lines come
//     up in it stroke by stroke (the attack's own chalk lines lie exactly on them);
//   - at the end a white flash, and she's lying back in the hill at her place (her beaten clip), the
//     great figure behind her clean and white, the ash gone.

const mare = (battle) => (battle.phase === 'dodge' ? hud.BOX.tear?.mare ?? null : null);
const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };

export const MARE_STAGE = {
  start() {
    return {};
  },

  skip() {},

  ownsStage(battle) {
    return Boolean(mare(battle)) && hud.BOX.w >= 160;
  },

  update(battle) {
    const st = mare(battle);
    if (st && st.flashedAt === undefined && st.t >= st.flashAt) st.flashedAt = st.t;
    // Her shakes: the tear, each stride landing, the last strike.
    if (st?.shake) { battle.shake = Math.max(battle.shake ?? 0, st.shake); st.shake = 0; }
  },

  // The white flash of the last strike, over the stage and under the box.
  drawOver(ctx, battle) {
    const st = mare(battle);
    if (!st || st.flashedAt === undefined) return;
    const k = 1 - (st.t - st.flashedAt) / 1.0;
    if (k <= 0) return;
    ctx.fillStyle = `rgba(251, 248, 238, ${(k * k * flashScale()).toFixed(3)})`;
    ctx.fillRect(0, 0, ctx.canvas.width / S, hud.STAGE_HEIGHT);
  },

  // The dusk, the hill, her figure on it, the ash going off it.
  drawBack(ctx, battle) {
    const st = mare(battle);
    if (!st) return;
    const W = 320;
    const H = hud.STAGE_HEIGHT;
    ctx.save();
    ctx.fillStyle = `rgba(8, 14, 10, ${(0.62 * st.glow).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    // The shoulder of the hill, right across the stage, and the lie of its turf.
    const top = (x) => 20 + 16 * ((x - 150) / 170) ** 2;
    ctx.globalAlpha = 0.9 * st.glow;
    ctx.fillStyle = '#1c2a1a';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 4) ctx.lineTo(x, top(x));
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    for (let band = 1; band <= 5; band++) {
      ctx.fillStyle = band % 2 ? '#22341f' : '#2a3e25';
      for (let x = (band * 7) % 6; x < W; x += 6) {
        const y = top(x) + band * 24 + Math.sin(x * 0.045 + band * 1.7) * 5;
        if (y < H - 2) ctx.fillRect(x, Math.round(y), 3, 1);
      }
    }
    // Her figure on the hill: faint, the old cut; brighter where her lines have come up; white at the end.
    if (st.figure) {
      const clean = st.spent;
      ctx.lineCap = 'round';
      for (const [i, s] of st.figure.entries()) {
        const lit = Math.max(clean, st.lit?.[i] ?? 0);
        ctx.globalAlpha = st.glow * (0.16 + 0.1 * st.torn) + lit * 0.75;
        ctx.strokeStyle = lit > 0.5 ? '#fbf8ee' : '#c8c4b8';
        ctx.lineWidth = s.wide ? 4 : 3;
        ctx.beginPath();
        ctx.moveTo(Math.round(s.x0), Math.round(s.y0));
        ctx.lineTo(Math.round(s.x1), Math.round(s.y1));
        ctx.stroke();
      }
    }
    // The ash streaming off the hill on the wind.
    const ash = st.ash * (1 - st.spent);
    if (ash > 0.02) {
      for (let i = 0; i < 34; i++) {
        const speed = 120 + (i % 5) * 34;
        const x = ((i * 47 + st.t * speed) % (W + 40)) - 20;
        const y = (i * 29 + st.t * (18 + (i % 3) * 9) + Math.sin(st.t * 1.3 + i) * 4) % H;
        ctx.globalAlpha = ash * (i % 3 ? 0.38 : 0.6);
        ctx.fillStyle = i % 4 ? '#8b8782' : '#b8b4ad';
        ctx.fillRect(Math.round(x), Math.round(y), 4 + (i % 4) * 2, 1);
      }
    }
    ctx.restore();
  },

  // Her, rearing in her own light; gone from her place while she runs the hill; at the end, lying back.
  drawFoe(ctx, battle, foe, x, y, w, h) {
    const st = mare(battle);
    if (!st) return false;
    const here = Math.max(1 - st.out, st.spent);
    if (here <= 0.02) return true;
    const death = foe.anim?.death?.sprites;
    const rear = foe.anim?.windup?.sprites;
    let frame = battle.animFrame(foe) ?? foe.sprite;
    if (st.spent > 0.02 && death) frame = death[Math.min(death.length - 1, Math.floor(st.spent * (death.length - 1)))];
    else if (st.rear > 0.02 && rear) frame = rear[Math.min(rear.length - 1, Math.floor(st.rear * (rear.length - 1)))];
    const s = 1 + 0.16 * st.loom * (1 - st.spent);
    const shake = Math.sin(st.t * 47) * 1.2 * st.quake * (1 - st.spent);
    ctx.save();
    ctx.globalAlpha = here;
    ctx.translate(Math.round(x + w / 2 + shake), Math.round(y + h));
    ctx.scale(s, s);
    if (st.glow > 0.02) {
      ctx.shadowColor = `rgba(251, 248, 238, ${(0.8 * st.glow * (1 - 0.5 * st.spent) * (0.75 + 0.25 * Math.sin(st.t * 6))).toFixed(3)})`;
      ctx.shadowBlur = 9 * st.glow;
    }
    ctx.drawImage(frame, -w / 2, -h, w, h);
    ctx.restore();
    return true;
  },

  drawBoxBack(ctx, battle, open) {
    const st = mare(battle);
    if (!st || hud.BOX.w < 160) return false;
    const r = hud.boxRect(open);
    ctx.fillStyle = `rgba(6, 10, 8, ${(0.3 * st.torn).toFixed(3)})`;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    return true;
  },

  // Its border, once it fills the stage: a chalk line cut through the turf, tufts along it.
  drawBoxBorder(ctx, battle, open) {
    const st = mare(battle);
    const b = hud.BOX;
    if (!st || b.w < 160 || open < 1) return false;
    const r = hud.boxRect(open);
    ctx.strokeStyle = '#1a1c16';
    ctx.lineWidth = 8;
    ctx.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    ctx.strokeStyle = '#ece8dc';
    ctx.lineWidth = 3;
    ctx.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    const per = 2 * (r.w + r.h);
    const n = 72;
    for (let i = 0; i < n; i++) {
      let d = (i / n) * per;
      let px;
      let py;
      if (d < r.w) { px = r.x + d; py = r.y - 2; } else if ((d -= r.w) < r.h) { px = r.x + r.w + 2; py = r.y + d; } else if ((d -= r.h) < r.w) { px = r.x + r.w - d; py = r.y + r.h + 2; } else { d -= r.w; px = r.x - 2; py = r.y + r.h - d; }
      ctx.fillStyle = i % 3 === 0 ? '#5a7a42' : i % 3 === 1 ? '#3e5a32' : '#c8c4b8';
      ctx.fillRect(Math.round(px) - 2 + (i % 2) * 3, Math.round(py) - 3 + ((i * 5) % 4), 2, 3);
    }
    return true;
  },

  // Her line, as the music cuts.
  drawUi(ctx, battle) {
    const st = mare(battle);
    const foe = battle.phased;
    if (!st?.say || !foe) return;
    const line = textFile(foe.data.textFile)['finale foe']?.[0];
    if (!line) return;
    const shown = line.slice(0, Math.ceil(ease((st.t - 0.05) / 0.45) * line.length));
    hud.drawSpeech(ctx, shown, foe.pos.x * S - 4, (foe.pos.y + 14) * S, battle.foeStatusTop(foe));
  },
};
