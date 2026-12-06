import { textFile } from '../engine/textLoader.js';
import * as hud from './hud.js';
import { UI_SCALE as S } from '../config.js';

// Quire's stage (src/data/enemies/tally.js): it says each of its clerk's games' one rule in the
// panel, the first time that game comes up (`deck_hint: <attack>` in its text, as Madam
// Fairweather's games do). Every phase has `stage: 'tally'`. (draft, 21 November 2026)
//
// And in its finale, THE FINAL TALLY (qFinalTally in src/battle/attacks/tally.js), while the box
// carries `tear.quire` (the attack's state: its clock `t`, how far it `loom`s, when it last
// flashed, shook and pulsed, when it staggers), the whole stage goes with it: the backdrop darkens
// and is ruled like a ledger page, with tally marks drifting up it; QUIRE looms bigger, shaking,
// glowing gold, the star in its chest blazing (and at the end cracking out of it as it staggers);
// the box is a ledger's open spread, bound in red leather; the screen flashes white on its biggest
// strokes. (draft, 22 November 2026)
const finale = () => hud.BOX.tear?.quire ?? null;
const since = (q, at) => q.t - at;

export const TALLY_STAGE = {
  start() {
    return {};
  },

  skip() {},

  // Each enemy turn, after its attacks are chosen. (qEveryone has no hint of its own: it's two
  // games it's already played.)
  turnStart(battle) {
    battle.tallySeen ??= new Set();
    const foe = battle.phased;
    if (!foe) return;
    for (const attack of battle.attacks ?? []) {
      if (battle.tallySeen.has(attack.name)) continue;
      battle.tallySeen.add(attack.name);
      const line = textFile(foe.data.textFile)[`deck_hint: ${attack.name}`]?.[0];
      if (!line) continue;
      // (A weapon's own hint waits for the next turn.)
      if (battle.dodgeHint && battle.dodgeHint === battle.ability?.hint) battle.abilityHintShown = false;
      battle.dodgeHint = line;
      break;
    }
  },

  // The finale: the stage darkens into a ruled ledger page, tally marks drifting up it.
  drawBack(ctx) {
    const q = finale();
    if (!q) return;
    const a = q.loom;
    ctx.save();
    ctx.globalAlpha = 0.55 * a;
    ctx.fillStyle = '#1a0a18';
    ctx.fillRect(0, 0, 320, 240);
    ctx.globalAlpha = 0.3 * a;
    ctx.fillStyle = '#44559a';
    for (let y = 6; y < 170; y += 12) ctx.fillRect(0, y, 320, 1);
    ctx.fillStyle = '#c83a4a';
    ctx.fillRect(6, 0, 1, 170);
    ctx.fillRect(9, 0, 1, 170);
    // Tally marks, in fives, drifting up the page.
    ctx.globalAlpha = 0.22 * a;
    ctx.fillStyle = '#eadfbb';
    for (let i = 0; i < 9; i++) {
      const x = (i * 71 + 13) % 300;
      const y = 175 - ((q.t * (10 + (i % 3) * 4) + i * 41) % 190);
      for (let j = 0; j < 4; j++) ctx.fillRect(x + j * 4, y, 1, 11);
      for (let j = 0; j < 15; j++) ctx.fillRect(x - 1 + j, y + 8 - Math.round(j * 0.4), 1, 1);
    }
    ctx.restore();
  },

  // The finale: QUIRE looms bigger, shaking and glowing, its star blazing; a pulse on each stroke;
  // white on its biggest; and at the end it staggers, the star cracking out of its chest.
  drawFoe(ctx, battle, foe, x, y, w, h) {
    const q = finale();
    if (!q) return false;
    const pulse = Math.max(0, 1 - since(q, q.pulseAt) / 0.25);
    const stag = q.staggerAt > 0 ? Math.min(1, Math.max(0, since(q, q.staggerAt) / 0.5)) : 0;
    const s = 1 + 0.22 * q.loom + 0.05 * pulse;
    const shake = q.shake * Math.max(0, 1 - since(q, q.shakeAt) / 0.35) + 0.6 * q.loom * (1 - stag);
    const cx = x + w / 2 + Math.sin(q.t * 53) * shake;
    const by = y + h + 6 * stag;
    const white = since(q, q.flashAt) < 0.12 || foe.flash > 0;
    const frame = white ? foe.flashSprite : battle.animFrame(foe) ?? foe.sprite;
    ctx.save();
    ctx.translate(cx, by);
    ctx.rotate(-0.12 * stag);
    ctx.shadowColor = '#e8c060';
    ctx.shadowBlur = (6 + 6 * pulse) * q.loom;
    ctx.drawImage(frame, Math.round(-w * s / 2), Math.round(-h * s), Math.round(w * s), Math.round(h * s));
    ctx.shadowBlur = 0;
    // The star in its chest (29, 32 of its 60 by 68): rays of light out of it, and at the stagger,
    // long cracks of it breaking out.
    const sx = -w * s / 2 + (29.5 / 60) * w * s;
    const sy = -h * s + (32.5 / 68) * h * s;
    const glow = q.loom * (0.6 + 0.4 * Math.sin(q.t * 9)) + pulse;
    const len = 10 + 8 * pulse + 40 * stag;
    ctx.globalAlpha = Math.min(1, 0.35 * glow + stag);
    ctx.strokeStyle = '#c4f6ff';
    ctx.lineWidth = 1 + stag;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * (Math.PI / 4) + 0.2 + q.t * 0.6;
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(a) * len * (i % 2 ? 0.6 : 1), sy + Math.sin(a) * len * (i % 2 ? 0.6 : 1));
    }
    ctx.stroke();
    ctx.globalAlpha = Math.min(1, glow);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(sx - 1 - stag * 2), Math.round(sy - 1 - stag * 2), 3 + stag * 4, 3 + stag * 4);
    ctx.restore();
    return true;
  },

  // The finale: white across everything for a blink on its biggest strokes.
  drawOver(ctx) {
    const q = finale();
    if (!q) return;
    const a = Math.max(0, 1 - since(q, q.flashAt) / 0.3);
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = 0.75 * a;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 320, 240);
    ctx.restore();
  },

  // The finale: the box shakes as the strokes land.
  boxSway() {
    const q = finale();
    if (!q) return null;
    const amp = q.shake * Math.max(0, 1 - since(q, q.shakeAt) / 0.35);
    if (amp <= 0.05) return null;
    return { x: Math.sin(q.t * 71) * amp, y: Math.cos(q.t * 57) * amp * 0.6 };
  },

  // The finale: the box is a ledger's open spread, dark, ruled, with a spine down it.
  drawBoxBack(ctx, battle, open) {
    const q = finale();
    if (!q) return false;
    const r = hud.boxRect(open);
    // (Not quite opaque: QUIRE looms through the page, behind everything in it.)
    ctx.save();
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = '#0d0b19';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = '#171a33';
    for (let y = r.y + 12 * S; y < r.y + r.h; y += 12 * S) ctx.fillRect(r.x, y, r.w, S);
    ctx.fillStyle = '#3e1824';
    ctx.fillRect(Math.round(r.x + r.w / 2 - 2 * S), r.y, 4 * S, r.h);
    ctx.restore();
    return true;
  },

  // ...bound in red leather, edged gold.
  drawBoxBorder(ctx, battle, open) {
    const q = finale();
    if (!q) return false;
    const r = hud.boxRect(open);
    const ring = (pad, width, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(r.x - pad, r.y - pad, r.w + pad * 2, width);
      ctx.fillRect(r.x - pad, r.y + r.h + pad - width, r.w + pad * 2, width);
      ctx.fillRect(r.x - pad, r.y - pad, width, r.h + pad * 2);
      ctx.fillRect(r.x + r.w + pad - width, r.y - pad, width, r.h + pad * 2);
    };
    ring(8, 8, '#6e2a3c');
    ring(8, 2, '#a04a5e');
    ring(2, 2, '#e8c060');
    return true;
  },
};
