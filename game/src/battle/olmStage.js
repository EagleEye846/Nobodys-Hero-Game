import { textFile } from '../engine/textLoader.js';
import * as hud from './hud.js';
import { drawText } from '../ui/text.js';
import { SCREEN_WIDTH as SW, UI_SCALE as S } from '../config.js';

// The Pale Olm's stage (src/data/enemies/pudding.js): every one of its phases has `stage: 'olm'`.
// It says the rule of each of its games the first time that game comes up, in the panel under
// the box (`deck_hint: <attack>` in text/enemies/pudding.txt), the way Madam Fairweather's stage
// does for her party games. (draft, 21 November 2026)
//
// And its last stand (olmLastShift in src/battle/attacks/pudding.js, which leaves `olmUlt` on the
// box each frame: the part it's in, how far, the shake, the flash, how spent it is), the whole
// screen goes with it (draft, 22 November 2026):
//   the set     goes dark, the light of the star in its belly coming up gold behind it, and the
//               glass of the seam cracking across it, more and more
//   the olm     swells, shaking, the star in its belly blazing through the glass, cracks running
//               over it; in AFTER LUNCH its seven eyes glow down its side; at the end, spent, it
//               sags and dims and the star in it goes out (and it stays sagged a moment after)
//   the box     shakes, and its border is glass lit gold from inside, cracked at the corners;
//               after the first part it tears open to the whole stage, edge to edge (its glass
//               flying), and what's behind it shows through, dark: the olm swelling over it all
//   the screen  a white flash as it starts and as it's spent; the card at the start, THE LAST
//               SHIFT, and a glow of falling glass over everything

// Its last stand, if it's going on now (the finale's turn), else null.
function ult(battle) {
  if (battle.phase !== 'dodge' || !battle.attacks?.some((a) => a.finale && a.name === 'olmLastShift')) return null;
  return hud.BOX.olmUlt ?? null;
}
// Lines that crack across the set and over it: the same every time.
const CRACKS = Array.from({ length: 14 }, (_, i) => {
  let s = i * 9301 + 49297;
  const r = () => ((s = (s * 233280 + 1) % 2147483647) / 2147483647);
  const a = Math.PI * (0.55 + r() * 0.9);
  const pts = [[0, 0]];
  let x = 0;
  let y = 0;
  for (let j = 0; j < 6; j++) {
    const d = 14 + r() * 18;
    x += Math.cos(a + (r() - 0.5) * 0.9) * d;
    y += Math.sin(a + (r() - 0.5) * 0.9) * d;
    pts.push([x, y]);
  }
  return { pts, at: i / 14 };
});
const crackPath = (ctx, ox, oy, pts, k, scale = 1) => {
  ctx.beginPath();
  ctx.moveTo(ox + pts[0][0] * scale, oy + pts[0][1] * scale);
  const n = Math.max(1, Math.round(k * (pts.length - 1)));
  for (let j = 1; j <= n; j++) ctx.lineTo(ox + pts[j][0] * scale, oy + pts[j][1] * scale);
  ctx.stroke();
};
// How far through the whole last stand (0..1), and how hard it's going.
const through = (u) => Math.min(1, u.t / 42);
const shakeOf = (u, time) => ({ x: Math.round(Math.sin(time * 53) * u.shake), y: Math.round(Math.cos(time * 41) * u.shake * 0.6) });

export const OLM_STAGE = {
  start() {
    return {};
  },

  skip() {},

  turnStart(battle) {
    battle.olmSeen ??= new Set();
    const foe = battle.phased;
    if (!foe) return;
    for (const attack of battle.attacks ?? []) {
      if (battle.olmSeen.has(attack.name)) continue;
      battle.olmSeen.add(attack.name);
      // (olmMix has no hint of its own: it's two games it has already played.)
      const line = textFile(foe.data.textFile)[`deck_hint: ${attack.name}`]?.[0];
      if (!line) continue;
      // (A weapon's own hint waits for the next turn.)
      if (battle.dodgeHint && battle.dodgeHint === battle.ability?.hint) battle.abilityHintShown = false;
      battle.dodgeHint = line;
      break;
    }
  },

  update(battle) {
    const u = ult(battle);
    if (u) {
      // (Remembered a moment, so it's still sagging as the turn ends.)
      battle.olmLast = { spent: u.spent, at: battle.time };
      // The box's glass flying as it tears open.
      if (u.torn > 0 && !battle.olmTorn) {
        battle.olmTorn = true;
        const b = hud.BOX;
        for (const [x, y] of [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h], [b.x + b.w / 2, b.y], [b.x + b.w / 2, b.y + b.h]]) {
          battle.bits.scatter(x, y, 10, ['#b0f0ff', '#f4ffff', '#35d46c'], { speed: 140, up: 60, life: 1.0 });
        }
      }
      if (u.act !== battle.olmAct) {
        battle.olmAct = u.act;
        const foe = battle.phased;
        if (foe?.center) {
          battle.bits.ring(foe.center.x, foe.center.y, { speed: 140, color: '#ffe9a0', width: 2, life: 0.5 });
          battle.bits.scatter(foe.center.x, foe.center.y, 14, ['#b0f0ff', '#f4ffff', '#ffe9a0'], { speed: 110, up: 40, life: 0.9 });
        }
      }
    } else if (hud.BOX.olmUlt && battle.phase !== 'dodge') {
      delete hud.BOX.olmUlt;
      battle.olmTorn = false;
    }
  },

  // Torn open, the box is the whole stage: the names and gauges step aside.
  ownsStage(battle) {
    const u = ult(battle);
    return Boolean(u && u.torn >= 1);
  },

  // Torn open, the box's back is only a dark wash: the set, the olm and everything show through.
  drawBoxBack(ctx, battle, open) {
    const u = ult(battle);
    if (!u || u.torn <= 0) return false;
    const r = hud.boxRect(open);
    ctx.save();
    ctx.fillStyle = `rgba(5, 4, 10, ${(0.95 - 0.4 * u.torn).toFixed(3)})`;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.restore();
    return true;
  },

  // The set goes dark, the star's light comes up gold behind it, and the glass cracks across it.
  drawBack(ctx, battle) {
    const u = ult(battle);
    if (!u) return;
    const k = through(u);
    const H = hud.STAGE_HEIGHT;
    const foe = battle.phased;
    const cx = foe?.center?.x ?? 240;
    const cy = foe?.center?.y ?? 80;
    ctx.save();
    ctx.globalAlpha = Math.min(1, u.t / 0.4) * (0.5 + 0.2 * k) * (1 - u.spent * 0.4);
    ctx.fillStyle = '#05040a';
    ctx.fillRect(0, 0, SW, H);
    const glow = ctx.createRadialGradient(cx, cy, 6, cx, cy, 150 + 60 * k);
    const warm = u.act === 'after' ? '120, 200, 220' : '255, 216, 96';
    glow.addColorStop(0, `rgba(${warm}, ${(0.45 * (1 - u.spent)).toFixed(3)})`);
    glow.addColorStop(1, `rgba(${warm}, 0)`);
    ctx.globalAlpha = 1;
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, SW, H);
    // The cracks, coming one by one across the set from it.
    ctx.strokeStyle = '#b0f0ff';
    ctx.lineWidth = 1;
    for (const c of CRACKS) {
      const g = (k - c.at * 0.8) * 4;
      if (g <= 0) continue;
      ctx.globalAlpha = 0.5;
      crackPath(ctx, cx - 20, cy, c.pts, Math.min(1, g), 2.2);
    }
    ctx.restore();
  },

  // The olm itself: swelling, shaking, the star in it blazing, cracks over its glass; spent, it
  // sags and dims.
  drawFoe(ctx, battle, foe, x, y, w, h) {
    const u = ult(battle);
    const last = battle.olmLast;
    const after = !u && last && last.spent > 0 && battle.time - last.at < 2.5 ? 1 - (battle.time - last.at) / 2.5 : 0;
    if (!u && !after) return false;
    const frame = battle.animFrame(foe) ?? foe.sprite;
    const spent = u ? u.spent : last.spent * after;
    const k = u ? through(u) : 1;
    const swell = 1 + (u ? Math.min(1, u.t / 1.2) * (0.14 + 0.06 * k) : 0.1) * (1 - spent * 0.6);
    const sh = u ? shakeOf(u, battle.time) : { x: 0, y: 0 };
    // (Grows from its tail, down in the stone at the right.)
    const W = w * swell;
    const Hh = h * swell;
    const X = x + w - W + sh.x;
    const Y = y + h - Hh + sh.y + spent * 10;
    ctx.save();
    // The star in its belly, through the glass.
    const bx = X + W * 0.55;
    const by = Y + Hh * 0.55;
    const pulse = 0.8 + 0.2 * Math.sin(battle.time * 12);
    const g = ctx.createRadialGradient(bx, by, 2, bx, by, 60 * pulse);
    g.addColorStop(0, `rgba(255, 248, 216, ${(0.7 * (1 - spent)).toFixed(3)})`);
    g.addColorStop(1, 'rgba(255, 216, 96, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(bx - 60, by - 60, 120, 120);
    ctx.imageSmoothingEnabled = false;
    if (spent > 0) ctx.filter = `brightness(${(1 - spent * 0.45).toFixed(2)}) saturate(${(1 - spent * 0.6).toFixed(2)})`;
    // Sagging, spent: tipped forward on its tail.
    if (spent > 0) {
      ctx.translate(X + W, Y + Hh);
      ctx.rotate(-0.12 * spent);
      ctx.translate(-(X + W), -(Y + Hh));
    }
    ctx.drawImage(frame, Math.round(X), Math.round(Y), Math.round(W), Math.round(Hh));
    ctx.filter = 'none';
    // Its glass cracking, more as it goes on.
    ctx.strokeStyle = '#f4ffff';
    ctx.lineWidth = 1;
    for (const c of CRACKS) {
      if (c.at > k + 0.1) continue;
      ctx.globalAlpha = 0.7 * (1 - spent * 0.5);
      crackPath(ctx, X + W * (0.3 + c.at * 0.4), Y + Hh * 0.45, c.pts, 1, 0.6);
    }
    // In AFTER LUNCH, its seven eyes, glowing down its side.
    if (u?.act === 'after') {
      for (let i = 0; i < 7; i++) {
        const open = Math.min(1, u.k * 9 - i);
        if (open <= 0) continue;
        ctx.globalAlpha = open;
        ctx.fillStyle = '#ffe9a0';
        ctx.fillRect(Math.round(X + W * (0.28 + i * 0.07)), Math.round(Y + Hh * (0.42 + (i % 2) * 0.05)), 3, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(X + W * (0.28 + i * 0.07)) + 1, Math.round(Y + Hh * (0.42 + (i % 2) * 0.05)), 1, 1);
      }
    }
    ctx.restore();
    return true;
  },

  // Glass falling all over the stage, glinting in its light.
  drawOver(ctx, battle) {
    const u = ult(battle);
    if (!u) return;
    ctx.save();
    for (let i = 0; i < 26; i++) {
      const x = (i * 47.3 + Math.sin(i) * 20) % SW;
      const y = ((u.t * (24 + (i % 5) * 9) + i * 31) % (hud.STAGE_HEIGHT + 10)) - 5;
      ctx.globalAlpha = 0.35 + 0.35 * (Math.floor(u.t * 6 + i) % 2);
      ctx.fillStyle = i % 3 ? '#b0f0ff' : '#ffe9a0';
      ctx.fillRect(Math.round(x), Math.round(y), 1, i % 4 ? 1 : 2);
    }
    ctx.restore();
    if (u.flash > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, u.flash);
      ctx.fillStyle = '#f4ffff';
      ctx.fillRect(0, 0, SW, hud.STAGE_HEIGHT);
      ctx.restore();
    }
  },

  // The box shakes with it.
  boxSway(battle) {
    const u = ult(battle);
    if (!u || u.shake < 1) return null;
    return shakeOf(u, battle.time);
  },

  // Its border: glass, lit gold from inside, cracked at the corners.
  drawBoxBorder(ctx, battle, open) {
    const u = ult(battle);
    if (!u) return false;
    const r = hud.boxRect(open);
    const sh = shakeOf(u, battle.time);
    ctx.save();
    ctx.translate(sh.x * S * 0.5, sh.y * S * 0.5);
    hud.drawBoxBorder(ctx, open);
    const glow = 0.5 + 0.3 * Math.sin(battle.time * 8);
    ctx.globalAlpha = glow * (1 - u.spent);
    ctx.strokeStyle = u.act === 'after' ? '#b0f0ff' : '#ffe9a0';
    ctx.lineWidth = 2;
    ctx.strokeRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12);
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = '#f4ffff';
    ctx.lineWidth = 2;
    const corner = (x, y, dx, dy) => {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + dx * 10, y + dy * 4);
      ctx.lineTo(x + dx * 16, y + dy * 12);
      ctx.moveTo(x + dx * 10, y + dy * 4);
      ctx.lineTo(x + dx * 6, y + dy * 18);
      ctx.stroke();
    };
    corner(r.x - 3, r.y - 3, 1, 1);
    corner(r.x + r.w + 3, r.y - 3, -1, 1);
    corner(r.x - 3, r.y + r.h + 3, 1, -1);
    corner(r.x + r.w + 3, r.y + r.h + 3, -1, -1);
    ctx.restore();
    return true;
  },

  // The card as it starts, and the white flashes, over everything.
  drawUi(ctx, battle) {
    const u = ult(battle);
    if (!u) return;
    // (The white flashes are in drawOver now, under the box, so they never hide a hazard. Draft, 22 Nov 2026.)
    // (Only before anything's in the box: never over a live hazard.)
    if (u.act === 'open') {
      const a = Math.min(1, u.t / 0.3) * Math.min(1, (1.6 - u.t) / 0.3);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(5, 4, 10, 0.6)';
      ctx.fillRect(0, 108, SW * S, 92);
      const title = textFile('enemies/pudding.txt')['ult: card']?.[0] ?? 'THE LAST SHIFT';
      drawText(ctx, title, (SW * S) / 2, 128, { size: 44, color: '#ffe9a0', align: 'center', outline: '#000' });
      ctx.restore();
    }
  },
};
