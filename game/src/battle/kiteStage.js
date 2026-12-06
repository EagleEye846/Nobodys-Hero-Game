import * as hud from './hud.js';
import { textFile } from '../engine/textLoader.js';
import { UI_SCALE as S } from '../config.js';
import { makeSprite } from '../engine/sprite.js';
import { HIGHFLYER_FINALE, HIGHFLYER_PALETTE } from '../data/art/highflyer.js';

// HIGHFLYER's stage (src/data/enemies/highflyer.js, every phase `stage: 'kite'`). (draft, 23 November 2026)
//
//   - Each trick's one rule, said in the panel the first time it comes up (`deck_hint: <attack>` in its
//     text, as Madam Fairweather's and Quire's games do).
//   - Its string: the new string off Gran-gran's reel runs from the cross of its sticks down into the box,
//     to a spot on the box's top edge that drifts (the reel, held). It goes slack in the panic.
//   - The phases' light: the high wind streaks the sky; the panic dims it and the kite shakes.
//   - ITS FINALE, HIGHER THAN EVER (hfHigher, attacks/highflyerFinale.js), while the box carries
//     `tear.kite`: the kite goes still, then climbs, bigger, tilted, glowing, with the sky going past it
//     (smoke layers falling away below, then clear sky and the first stars of the chapter); a flash at the
//     slam; its words in a bubble; at the end it lets go of the wind and comes down rocking like a leaf.
const finaleOf = () => hud.BOX.tear?.kite ?? null;
const phaseOf = (battle) => battle.bossPhase()?.id ?? null;
let POSES = null;
const poses = () => {
  POSES ??= Object.fromEntries(Object.entries(HIGHFLYER_FINALE).map(([k, frames]) => [k, frames.map((rows) => makeSprite(rows, HIGHFLYER_PALETTE))]));
  return POSES;
};
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function soft(ctx, x, y, r, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${a.toFixed(3)})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export const KITE_STAGE = {
  start() {
    return {};
  },

  skip() {},

  // (draft, 27 Nov 2026) The finale's shakes: at the slam, and when the string parts.
  update(battle) {
    const fin = finaleOf();
    if (!fin?.shake) return;
    battle.shake = Math.max(battle.shake ?? 0, fin.shake);
    fin.shake = 0;
  },

  // Each enemy turn: a trick's rule the first time it's played.
  turnStart(battle) {
    battle.kiteSeen ??= new Set();
    const foe = battle.phased;
    if (!foe) return;
    for (const attack of battle.attacks ?? []) {
      if (battle.kiteSeen.has(attack.name)) continue;
      battle.kiteSeen.add(attack.name);
      const line = textFile(foe.data.textFile)[`deck_hint: ${attack.name}`]?.[0];
      if (!line) continue;
      if (battle.dodgeHint && battle.dodgeHint === battle.ability?.hint) battle.abilityHintShown = false;
      battle.dodgeHint = line;
      break;
    }
  },

  // Its finale's words, in a bubble, typed out.
  drawUi(ctx, battle) {
    const fin = finaleOf();
    const foe = battle.phased;
    if (!fin?.say || !foe) return;
    const chars = Math.floor((fin.t - fin.sayAt) * 26);
    if (chars <= 0) return;
    hud.drawSpeech(ctx, fin.say.slice(0, chars), foe.pos.x * S - 4, (foe.pos.y + 14) * S, battle.foeStatusTop(foe));
  },

  drawBack(ctx, battle) {
    const width = Math.max(ctx.canvas.width / S, 320);
    const fin = finaleOf();
    const t = battle.time;
    if (fin) {
      ctx.save();
      // The sky going past: dark smoke, then clear night.
      ctx.fillStyle = `rgba(14, 10, 12, ${(0.55 * fin.dark).toFixed(3)})`;
      ctx.fillRect(0, 0, width, hud.STAGE_HEIGHT);
      if (fin.sky > 0) {
        const g = ctx.createLinearGradient(0, 0, 0, hud.STAGE_HEIGHT);
        g.addColorStop(0, `rgba(10, 16, 40, ${(0.9 * fin.sky * fin.dark).toFixed(3)})`);
        g.addColorStop(1, `rgba(40, 30, 60, ${(0.7 * fin.sky * fin.dark).toFixed(3)})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, hud.STAGE_HEIGHT);
        // the first stars of the chapter
        for (let i = 0; i < 60; i++) {
          const x = hash(i) * width;
          const y = hash(i + 100) * hud.STAGE_HEIGHT;
          const tw = 0.5 + 0.5 * Math.sin(fin.t * (1 + hash(i + 7) * 3) + i);
          ctx.fillStyle = `rgba(255, 255, 240, ${(fin.sky * fin.dark * (0.3 + 0.6 * tw)).toFixed(3)})`;
          ctx.fillRect(Math.round(x), Math.round(y), hash(i + 3) > 0.85 ? 2 : 1, 1);
        }
      }
      // Smoke layers falling away below as it climbs (lit orange from under).
      const climb = fin.climb * (1 - fin.sky * 0.7);
      if (climb > 0) {
        for (let layer = 0; layer < 4; layer++) {
          const speed = 30 + layer * 22;
          const y = ((fin.t * speed + layer * 50) % (hud.STAGE_HEIGHT + 60)) - 30;
          ctx.fillStyle = `rgba(${60 + layer * 12}, ${44 + layer * 6}, ${40}, ${(0.25 * climb).toFixed(3)})`;
          for (let x = 0; x < width; x += 8) {
            const h = 10 + 8 * Math.sin(x * 0.04 + layer * 2 + fin.t * 0.3);
            ctx.fillRect(x, Math.round(y - h / 2), 8, Math.round(h));
          }
          ctx.fillStyle = `rgba(255, 120, 44, ${(0.08 * climb).toFixed(3)})`;
          ctx.fillRect(0, Math.round(y + 6), width, 2);
        }
      }
      ctx.restore();
      return;
    }
    const id = phaseOf(battle);
    if (id === 'wind') {
      // streaks of the wind across the sky
      ctx.save();
      ctx.fillStyle = 'rgba(220, 214, 200, 0.18)';
      for (let i = 0; i < 18; i++) {
        const y = hash(i) * 110;
        const x = ((t * (120 + hash(i + 5) * 120) + hash(i + 9) * 400) % (width + 60)) - 30;
        ctx.fillRect(Math.round(x), Math.round(y), 18 + Math.round(hash(i + 2) * 18), 1);
      }
      ctx.restore();
    } else if (id === 'panic') {
      ctx.fillStyle = `rgba(40, 10, 6, ${(0.18 + 0.05 * Math.sin(t * 5)).toFixed(3)})`;
      ctx.fillRect(0, 0, width, hud.STAGE_HEIGHT);
    }
  },

  drawFoe(ctx, battle, foe, x, y, w, h) {
    if (foe.state !== 'active') return false;
    const fin = finaleOf();
    if (!fin) {
      // Never still: it swings on the wind (more in the panic), its star glowing.
      const id = phaseOf(battle);
      const t = battle.time;
      const amp = id === 'panic' ? 4 : id === 'wind' ? 2.5 : 1.5;
      const frame = battle.animFrame(foe) ?? foe.sprite;
      ctx.save();
      soft(ctx, x + w * 0.47, y + h * 0.3, 40, id === 'panic' ? '255, 140, 60' : '191, 244, 255', 0.18 + 0.06 * Math.sin(t * 3));
      ctx.drawImage(foe.flash > 0 ? foe.flashSprite : frame, Math.round(x + Math.sin(t * 1.3) * amp), Math.round(y + Math.sin(t * 2.1) * amp * 0.7), w, h);
      ctx.restore();
      return true;
    }
    // The finale: still, then climbing, bigger and tilted; spent, coming down like a leaf.
    const P = poses();
    let frame;
    if (fin.spent > 0) frame = P.spent[Math.min(2, Math.floor(fin.spent * 3))];
    else if (fin.still > 0.5) frame = P.still[0];
    else frame = P.climb[Math.floor(fin.t * 8) % 4];
    const L = 1 + 0.2 * fin.climb - 0.15 * fin.spent;
    const dw = w * L;
    const dh = h * L;
    const rock = fin.spent > 0 ? Math.sin(fin.t * 2.4) * 18 * fin.spent : Math.sin(fin.t * 3) * 3 * fin.climb;
    const drop = fin.spent * 60;
    const lift = -8 * fin.climb;
    ctx.save();
    soft(ctx, x + w * 0.47, y + h * 0.3, 60, '191, 244, 255', 0.3 * (1 - fin.spent));
    ctx.drawImage(foe.flash > 0 ? foe.flashSprite : frame, Math.round(x + (w - dw) / 2 + rock), Math.round(y + lift + drop), Math.round(dw), Math.round(dh));
    ctx.restore();
    return true;
  },

  // Its string, down into the box (not in the finale: there it's yours), and the finale's flash.
  drawOver(ctx, battle) {
    const foe = battle.phased;
    if (!foe || foe.state !== 'active') return;
    const fin = finaleOf();
    if (fin) {
      if (fin.flash > 0.01) {
        ctx.save();
        ctx.fillStyle = `rgba(255, 246, 220, ${Math.min(0.8, fin.flash).toFixed(3)})`;
        ctx.fillRect(0, 0, Math.max(ctx.canvas.width / S, 320), hud.STAGE_HEIGHT);
        ctx.restore();
      }
      return;
    }
    const t = battle.time;
    const id = phaseOf(battle);
    const w = foe.sprite.width * 2;
    const h = foe.sprite.height * 2;
    const amp = id === 'panic' ? 4 : id === 'wind' ? 2.5 : 1.5;
    const kx = foe.pos.x + w * 0.47 + Math.sin(t * 1.3) * amp;
    const ky = foe.pos.y + h * 0.3 + Math.sin(t * 2.1) * amp * 0.7;
    const bx = hud.BOX.x + hud.BOX.w / 2 + Math.sin(t * 0.5) * hud.BOX.w * 0.3;
    const by = hud.BOX.y;
    const sag = id === 'panic' ? 26 + Math.sin(t * 4) * 6 : 8;
    ctx.save();
    ctx.strokeStyle = 'rgba(216, 208, 188, 0.85)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(kx, ky);
    ctx.quadraticCurveTo((kx + bx) / 2 - 10, (ky + by) / 2 + sag, bx, by);
    ctx.stroke();
    ctx.restore();
  },

  drawBoxBack(ctx, battle, open) {
    const fin = finaleOf();
    if (!fin) return false;
    const r = hud.boxRect(open);
    ctx.save();
    ctx.fillStyle = 'rgba(8, 6, 12, 0.72)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.restore();
    return true;
  },
};
