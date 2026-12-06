import * as hud from './hud.js';
import { textFile } from '../engine/textLoader.js';
import { UI_SCALE as S } from '../config.js';
import { makeSprite } from '../engine/sprite.js';
import { FAIRWEATHER_FINALE, FAIRWEATHER_PALETTE } from '../data/art/fairweather.js';

// Madam Fairweather's stage (src/data/enemies/fairweather.js): what each of her four phases does
// to the box, beyond its attacks (see stageEffects.js for the hooks). Every phase has
// `stage: 'fairweather'`; the phase's id says which look it gets.
//
//   laugh      the box is dark sea with foam, a few bubbles
//   shower     the box is the night sky, stars in it
//   carousel   the box is a painted carousel's inside, its canopy turning
//   chaos      all of them: the sky and the stripes
//
// (Her two rules for the box, the listing deck and the waltz, were dropped on 17 November 2026,
// and with them the leaning frame, the water and the beat lamps: backed up in
// notes/attack-backup-2026-11-17/fairweatherStage.js.)

const phaseOf = (battle) => battle.bossPhase()?.id ?? null;
const FOE_SCALE = 2;
const CURTSY_SECONDS = 1.5;

// (22 November 2026, draft) HER FINALE, THE LAST DANCE (fwLastDance, attacks/fairweatherFinale.js): while it plays it
// leaves how things should look on the box each frame (`hud.BOX.tear.fairweather`; the battle clears it when the turn
// ends). Then: she pulls her arm off at the peg (`pull`), conducts armless, swaying on the beat, bigger, the light in
// every crack; the ballroom goes dark round the torn-open box (`dark`), its back a thin dark parquet she shows through;
// her tiara blazes while she throws it (`crown`); a clock face is chalked on the floor for midnight (`clock`, `hour`);
// a flash at the slams (`flash`, under the box, never over what can hurt); she speaks in a bubble (`say`); and at the
// end she sags, spent (`spent`).
const finaleOf = () => hud.BOX.tear?.fairweather ?? null;
let POSES = null;
const poses = () => {
  POSES ??= Object.fromEntries(Object.entries(FAIRWEATHER_FINALE).map(([k, frames]) => [k, frames.map((rows) => makeSprite(rows, FAIRWEATHER_PALETTE))]));
  return POSES;
};
const ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

function soft(ctx, x, y, r, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${a.toFixed(3)})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// Little stars going round her on a tilted ring; `side` is which half is drawn (the far half
// behind her, the near half in front).
function ring(ctx, cx, cy, t, side, count = 8, spin = 1) {
  for (let i = 0; i < count; i++) {
    const a = t * 0.9 * spin + (i / count) * Math.PI * 2;
    const front = Math.sin(a) > 0;
    if ((side === 'front') !== front) continue;
    const x = cx + Math.cos(a) * 52;
    const y = cy + Math.sin(a) * 12;
    ctx.fillStyle = front ? '#fff0a8' : 'rgba(191, 244, 255, 0.7)';
    ctx.fillRect(Math.round(x - 1), Math.round(y - 3), 2, 6);
    ctx.fillRect(Math.round(x - 3), Math.round(y - 1), 6, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
}

export const FAIRWEATHER_STAGE = {
  start() {
    return {};
  },

  // Straight to how things are once a phase's beat is over (for previews).
  skip() {},

  // Her finale's words, in a bubble, typed out.
  drawUi(ctx, battle) {
    const fin = finaleOf();
    const foe = battle.phased;
    if (!fin?.say || !foe) return;
    const chars = Math.floor((fin.t - fin.sayAt) * 26);
    if (chars <= 0) return;
    hud.drawSpeech(ctx, fin.say.slice(0, chars), foe.pos.x * S - 4, (foe.pos.y + 14) * S, battle.foeStatusTop(foe));
  },

  // Beaten or spared: the light lifts off her in motes and stars.
  leave(battle, foe) {
    const { x, y } = foe.center;
    battle.bits.ring(x, y + 10, { squash: 0.4, speed: 100, color: '#bff4ff', width: 2, life: 1.2 });
    battle.bits.ring(x, y + 10, { squash: 0.4, speed: 60, color: '#fff0a8', life: 1.4 });
    battle.bits.scatter(x, y, 26, ['#bff4ff', '#fff0a8', '#ff9ae0', '#e8c060'], { speed: 90, up: 50, gravity: 90, life: 1.5 });
    for (let i = 0; i < 18; i++) battle.bits.mote(x + (Math.random() - 0.5) * 50, y + Math.random() * 40, { vy: -14 - Math.random() * 24, color: i % 2 ? '#fff0a8' : '#bff4ff' });
  },

  // `{ cue: 'curtsy' }` in a phase's beat: she dips to you before the waltz.
  cue(battle, foe, name) {
    if (name === 'curtsy') battle.fwCurtsyAt = battle.time;
  },

  // Each enemy turn. (Her two rules for the box, the listing deck and the waltz, were dropped
  // on 17 November 2026: no deck now, so the SHADOW moves as it always does.) The first time each
  // of her games comes up, the panel says its rule (`deck_hint: <attack>` in her text).
  turnStart(battle) {
    delete hud.BOX.deck;
    battle.soul.mover = null;
    battle.fwSeen ??= new Set();
    const foe = battle.phased;
    if (!foe) return;
    for (const attack of battle.attacks ?? []) {
      if (battle.fwSeen.has(attack.name)) continue;
      battle.fwSeen.add(attack.name);
      // (fwChaos has no hint of its own: it's two games she's already played.)
      const line = textFile(foe.data.textFile)[`deck_hint: ${attack.name}`]?.[0];
      if (!line) continue;
      // (A weapon's own hint waits for the next turn.)
      if (battle.dodgeHint && battle.dodgeHint === battle.ability?.hint) battle.abilityHintShown = false;
      battle.dodgeHint = line;
      break;
    }
  },

  drawFoe(ctx, battle, foe, x, y, w, h) {
    if (foe.state !== 'active') return false;
    const fin = finaleOf();
    if (fin) {
      // Her finale: the pull, then armless and conducting (a frame a beat), then spent. A little bigger, from her foot.
      const P = poses();
      let frame;
      if (fin.spent > 0) frame = P.spent[Math.min(2, Math.floor(fin.spent * 3))];
      else if (fin.pull < 1) frame = P.pull[Math.min(3, Math.floor(fin.pull * 4))];
      else frame = P.armless[Math.floor(fin.t * 3) % 4];
      const L = 1 + 0.1 * Math.min(1, fin.t / 0.6) - 0.08 * fin.spent;
      const dw = w * L;
      const dh = h * L;
      const sway = fin.spent > 0 ? 0 : Math.round(Math.sin(fin.t * Math.PI * 2) * 1.5);
      ctx.save();
      soft(ctx, x + w * 0.3, y + h * 0.06, 50 * (1 + fin.crown), '191, 244, 255', (0.18 + 0.25 * fin.crown) * (1 - fin.spent));
      ctx.drawImage(foe.flash > 0 ? foe.flashSprite : frame, Math.round(x + w - dw + sway), Math.round(y + h - dh + fin.spent * 6), Math.round(dw), Math.round(dh));
      ctx.restore();
      return true;
    }
    const id = phaseOf(battle);
    const t = battle.time;
    const cx = x + w / 2;
    const cy = y + h * 0.5;
    ctx.save();
    soft(ctx, cx, cy, 84, id === 'chaos' ? '255, 150, 220' : '150, 220, 255', 0.2 + 0.06 * Math.sin(t * (id === 'chaos' ? 6 : 2)));
    if (id === 'shower' || id === 'chaos') ring(ctx, cx, y + h * 0.3, t, 'back', 8, 1);
    if (id === 'carousel' || id === 'chaos') ring(ctx, cx, y + h * 0.7, t, 'back', 10, -1.4);
    ctx.restore();
    // Her curtsy: down, a little held, and up, the hand still out.
    const c = (battle.time - (battle.fwCurtsyAt ?? -99)) / CURTSY_SECONDS;
    if (c >= 0 && c < 1) {
      const dip = Math.sin(Math.PI * Math.min(1, c * 1.25)) * 7;
      const frame = battle.animFrame(foe) ?? foe.sprite;
      const squash = Math.round(dip * 0.6);
      ctx.drawImage(frame, Math.round(x), Math.round(y + dip + squash), w, h - squash);
      return true;
    }
    return false;
  },

  drawOver(ctx, battle) {
    const foe = battle.phased;
    if (!foe || foe.state !== 'active') return;
    const fin = finaleOf();
    if (fin) {
      // The flash at a slam: over the stage, under the box (it never hides what can hurt).
      if (fin.flash > 0.01) {
        ctx.save();
        ctx.fillStyle = `rgba(255, 226, 246, ${Math.min(0.8, fin.flash).toFixed(3)})`;
        ctx.fillRect(0, 0, Math.max(ctx.canvas.width / S, 320), hud.STAGE_HEIGHT);
        ctx.restore();
      }
      return;
    }
    const id = phaseOf(battle);
    const t = battle.time;
    const w = foe.sprite.width * FOE_SCALE;
    const h = foe.sprite.height * FOE_SCALE;
    const cx = foe.pos.x + w / 2;
    ctx.save();
    if (id === 'shower' || id === 'chaos') ring(ctx, cx, foe.pos.y + h * 0.3, t, 'front', 8, 1);
    if (id === 'carousel' || id === 'chaos') ring(ctx, cx, foe.pos.y + h * 0.7, t, 'front', 10, -1.4);
    ctx.restore();
  },

  drawBack(ctx, battle) {
    const id = phaseOf(battle);
    const { width } = ctx.canvas;
    const fin = finaleOf();
    if (fin) {
      // The ballroom gone dark round her, the carousel's lights going round in it.
      ctx.save();
      ctx.fillStyle = `rgba(16, 4, 18, ${(0.6 * fin.dark).toFixed(3)})`;
      ctx.fillRect(0, 0, Math.max(width / S, 320), hud.STAGE_HEIGHT);
      for (let i = 0; i < 18; i++) {
        const a = fin.t * 0.6 + (i / 18) * Math.PI * 2;
        const lx = 160 + Math.cos(a) * 150;
        const ly = 30 + Math.sin(a) * 12;
        soft(ctx, lx, ly, 10, i % 2 ? '255, 154, 224' : '255, 240, 168', 0.25 * fin.dark * (1 - fin.spent));
      }
      ctx.restore();
    }
    if (id === 'chaos') {
      ctx.fillStyle = `rgba(60, 10, 60, ${(0.12 + 0.05 * Math.sin(battle.time * 5)).toFixed(3)})`;
      ctx.fillRect(0, 0, width, hud.STAGE_HEIGHT);
    } else if (id === 'carousel') {
      ctx.fillStyle = 'rgba(40, 20, 10, 0.14)';
      ctx.fillRect(0, 0, width, hud.STAGE_HEIGHT);
    }
  },

  drawBoxBack(ctx, battle, open) {
    const r = hud.boxRect(open);
    const t = battle.time;
    const id = phaseOf(battle);
    const fin = finaleOf();
    if (fin) {
      // A thin dark parquet: she and the dark ballroom show through it, and every bullet gets a dark halo on it.
      ctx.save();
      ctx.beginPath();
      ctx.rect(r.x, r.y, r.w, r.h);
      ctx.clip();
      ctx.fillStyle = 'rgba(10, 4, 12, 0.8)';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = 'rgba(232, 192, 96, 0.06)';
      for (let gx = r.x; gx < r.x + r.w; gx += 16 * S) ctx.fillRect(gx, r.y, S, r.h);
      for (let gy = r.y; gy < r.y + r.h; gy += 16 * S) ctx.fillRect(r.x, gy, r.w, S);
      // Midnight: a clock face chalked on the floor, the hour that's struck lit.
      if (fin.clock) {
        const cx = (hud.BOX.x + hud.BOX.w / 2) * S;
        const cy = (hud.BOX.y + hud.BOX.h / 2) * S;
        ctx.strokeStyle = 'rgba(242, 234, 216, 0.22)';
        ctx.lineWidth = S;
        ctx.beginPath();
        ctx.arc(cx, cy, 70 * S, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = `${8 * S}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let h = 0; h < 12; h++) {
          // (the hour the last stroke's gap stands at is lit)
          const a = -Math.PI / 2 + h * (Math.PI / 6);
          const lit = fin.hour !== null && (((Math.round(fin.hour) % 12) + 12) % 12) === h;
          ctx.fillStyle = lit ? 'rgba(255, 240, 168, 0.95)' : 'rgba(242, 234, 216, 0.3)';
          ctx.fillText(ROMAN[h], cx + Math.cos(a) * 60 * S, cy + Math.sin(a) * 60 * S);
        }
      }
      ctx.restore();
      return true;
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(r.x, r.y, r.w, r.h);
    ctx.clip();
    if (id === 'carousel') {
      ctx.fillStyle = '#12080a';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      // The painted canopy: stripes fanning from the middle, turning.
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      for (let i = 0; i < 14; i++) {
        const a0 = (i / 14) * Math.PI * 2 + t * 0.5;
        ctx.fillStyle = i % 2 ? 'rgba(120, 30, 40, 0.5)' : 'rgba(232, 192, 96, 0.28)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r.w, a0, a0 + Math.PI / 14);
        ctx.closePath();
        ctx.fill();
      }
    } else if (id === 'shower' || id === 'chaos') {
      ctx.fillStyle = id === 'chaos' ? '#0c0614' : '#030712';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      for (let i = 0; i < 26; i++) {
        const x = r.x + ((i * 53) % r.w);
        const y = r.y + ((i * 29 + (id === 'chaos' ? t * 12 : 0)) % r.h);
        ctx.fillStyle = i % 5 === 0 ? 'rgba(255, 240, 168, 0.8)' : 'rgba(191, 244, 255, 0.45)';
        ctx.fillRect(Math.round(x), Math.round(y), i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
      }
    } else {
      ctx.fillStyle = '#04101a';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = 'rgba(232, 246, 244, 0.22)';
      for (let i = 0; i < 10; i++) {
        const x = r.x + 8 + ((i * 41) % (r.w - 16));
        const y = r.y + r.h - ((t * (9 + (i % 3) * 4) + i * 27) % r.h);
        ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
      }
    }
    ctx.restore();
    return true;
  },
};
