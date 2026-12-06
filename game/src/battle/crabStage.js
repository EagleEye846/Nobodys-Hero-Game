import { UI_SCALE as S } from '../config.js';
import { textFile } from '../engine/textLoader.js';
import * as hud from './hud.js';

// THE DOWAGER CRAB's stage (src/data/enemies/dowager_crab.js: her riled
// phase has `stage: 'crab'`). It does nothing at all until her finale, THE
// LAST BATH (crabLastBath in src/battle/attacks/dowager_crab.js), which
// leaves what it wants shown on the box as `box.tear.crab` (the battle
// clears it when the turn ends). Then (22 November 2026 (draft)):
//   - the sky goes dark and red round the edges, the bath water floods up
//     the beach while the tub tips, and a great slow whirlpool turns behind
//     everything while the plug is out;
//   - she looms bigger, goes red in the face (a glow round her), shakes
//     with temper, tips her tub with the box, heaves it up to pour, and at
//     the end staggers, steaming;
//   - her monocle pops off as she starts, and she says her line (`deck_finale
//     foe` in text/enemies/dowager_crab.txt) in a bubble;
//   - the box bursts out to the whole stage, edge to edge: nothing behind
//     it is blacked out (a dark veil), and its border is the rim of her
//     bath (enamel, a blue band, her taps in the corner);
//   - the last wave ends in a white flash (the battle's own stageFlash).

const crab = (battle) => (battle.phase === 'dodge' ? hud.BOX.tear?.crab ?? null : null);
const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };

export const CRAB_STAGE = {
  start() {
    return {};
  },

  skip() {},

  // While the box fills the stage, the SP gauge and her name and bars are
  // left off it (as in King Peptup's finale).
  ownsStage(battle) {
    return Boolean(crab(battle)) && hud.BOX.w >= 160;
  },

  update(battle) {
    // (draft, 27 Nov 2026) Her finale's shakes: the tear, each slosh and wave, the flash.
    const quake = crab(battle);
    if (quake?.shake) { battle.shake = Math.max(battle.shake ?? 0, quake.shake); quake.shake = 0; }
    const st = crab(battle);
    if (st && !st.flashed && st.t >= st.flashAt) {
      st.flashed = true;
      battle.stageFlash = Math.max(battle.stageFlash ?? 0, 1.0);
    }
  },

  // The sky, the beach flooding, the whirlpool behind it all.
  drawBack(ctx, battle) {
    const st = crab(battle);
    if (!st) return;
    const W = 320;
    const H = hud.STAGE_HEIGHT;
    ctx.save();
    ctx.fillStyle = `rgba(16, 10, 30, ${(0.5 * st.dark).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    // Red at the edges: her temper.
    const g = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 200);
    g.addColorStop(0, 'rgba(200, 40, 30, 0)');
    g.addColorStop(1, `rgba(200, 40, 30, ${(0.42 * st.glow).toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // The bath water over the beach, sloshing with the tub.
    if (st.water > 0.01) {
      const level = H - 6 - st.water * 30;
      ctx.fillStyle = 'rgba(80, 170, 214, 0.55)';
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 4) ctx.lineTo(x, level + Math.sin(x * 0.05 + st.t * 3) * 2 + (x - W / 2) * st.tip * 0.5);
      ctx.lineTo(W, H);
      ctx.fill();
      ctx.fillStyle = 'rgba(212, 242, 250, 0.8)';
      for (let x = 0; x < W; x += 3) ctx.fillRect(x, Math.round(level + Math.sin(x * 0.05 + st.t * 3) * 2 + (x - W / 2) * st.tip * 0.5) - 1, 2, 1);
    }
    // The whirlpool, huge and slow, behind everything.
    if (st.spiral > 0.01) {
      const cx = hud.BOX.x + hud.BOX.w / 2;
      const cy = hud.BOX.y + hud.BOX.h / 2;
      ctx.globalAlpha = 0.35 * st.spiral;
      for (let arm = 0; arm < 5; arm++) {
        for (let i = 0; i < 46; i++) {
          const r = 50 + i * 3.4;
          const a = st.t * 0.9 + arm * ((Math.PI * 2) / 5) + i * 0.12;
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r * 0.6;
          ctx.fillStyle = i % 3 ? '#74c0de' : '#d4f2fa';
          ctx.fillRect(Math.round(x), Math.round(y), 2, 1);
        }
      }
    }
    ctx.restore();
  },

  // Her, all-out: bigger, red, shaking, tipping the tub; then the stagger.
  drawFoe(ctx, battle, foe, x, y, w, h) {
    const st = crab(battle);
    if (!st) return false;
    const hurt = foe.anim?.hurt?.sprites;
    const frame = st.stagger > 0.05 && hurt ? hurt[Math.min(hurt.length - 1, 1 + Math.floor(st.t * 6) % 2)] : battle.animFrame(foe) ?? foe.sprite;
    const s = 1 + 0.28 * st.swell;
    const shake = Math.sin(st.t * 53) * 1.3 * st.quake * (1 - st.stagger);
    const lift = st.lift * 10 - st.stagger * 5;
    const turn = st.tip - st.lift * 0.22 + st.stagger * 0.14 + Math.sin(st.t * 9) * 0.04 * st.stagger;
    ctx.save();
    ctx.translate(Math.round(x + w / 2 + shake), Math.round(y + h - lift));
    ctx.rotate(turn);
    ctx.scale(s, s);
    if (st.glow > 0.02) {
      ctx.shadowColor = `rgba(255, 70, 40, ${(0.9 * st.glow * (0.75 + 0.25 * Math.sin(st.t * 8))).toFixed(3)})`;
      ctx.shadowBlur = 9 * st.glow;
    }
    ctx.drawImage(frame, -w / 2, -h, w, h);
    ctx.shadowBlur = 0;
    // Steam off her, more as she staggers.
    ctx.fillStyle = 'rgba(244, 246, 248, 0.55)';
    const puffs = 3 + Math.round(st.stagger * 4);
    for (let i = 0; i < puffs; i++) {
      const k = (st.t * 0.9 + i / puffs) % 1;
      ctx.globalAlpha = (1 - k) * 0.7;
      ctx.beginPath();
      ctx.arc(-w * 0.1 + Math.sin(i * 2.1 + st.t) * 8, -h * 0.8 - k * 22, 2 + k * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    // Her monocle, popped off: up, over, and gone with a glint.
    const m = st.t - st.monocle;
    if (m > 0 && m < 1.3) {
      const u = m / 1.3;
      const mx = x + w * 0.22 - 46 * u;
      const my = y + h * 0.18 - 34 * u + 70 * u * u;
      ctx.save();
      ctx.translate(Math.round(mx), Math.round(my));
      ctx.rotate(m * 14);
      ctx.strokeStyle = '#e0b84a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(212, 242, 250, 0.7)';
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    return true;
  },

  // Once the box has burst out to the whole stage, nothing behind it is
  // blacked out: the stage shows through, under a dark veil, so the bath is
  // the whole scene (her looming in it).
  drawBoxBack(ctx, battle, open) {
    const st = crab(battle);
    if (!st || hud.BOX.w < 160) return false;
    const r = hud.boxRect(open);
    ctx.fillStyle = `rgba(8, 6, 18, ${(0.28 * st.torn).toFixed(3)})`;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    return true;
  },

  // The box's border as the rim of her bath, once it fills the stage.
  drawBoxBorder(ctx, battle, open) {
    const st = crab(battle);
    const b = hud.BOX;
    if (!st || b.w < 160 || open < 1) return false;
    const r = hud.boxRect(open);
    // The taps, in her corner.
    ctx.fillStyle = '#e0b84a';
    ctx.fillRect(r.x + r.w - 46, r.y + 4, 6, 14);
    ctx.fillRect(r.x + r.w - 58, r.y + 2, 30, 5);
    ctx.fillStyle = '#fff0a0';
    ctx.fillRect(r.x + r.w - 56, r.y + 2, 8, 2);
    // The rolled enamel rim, with its blue band, all round the stage.
    ctx.strokeStyle = '#1b1a22';
    ctx.lineWidth = 8;
    ctx.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    ctx.strokeStyle = '#f4f6f4';
    ctx.lineWidth = 5;
    ctx.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    ctx.strokeStyle = '#9ab0c8';
    ctx.lineWidth = 2;
    ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(r.x - 3, r.y - 4, r.w * 0.4, 2);
    return true;
  },

  // Her line, as she loses her composure.
  drawUi(ctx, battle) {
    const st = crab(battle);
    const foe = battle.phased;
    if (!st?.say || !foe) return;
    const line = textFile(foe.data.textFile)['deck_finale foe']?.[0];
    if (!line) return;
    const shown = line.slice(0, Math.ceil(ease((st.t - 0.1) / 0.5) * line.length));
    hud.drawSpeech(ctx, shown, foe.pos.x * S - 4, (foe.pos.y + 14) * S, battle.foeStatusTop(foe));
  },
};
