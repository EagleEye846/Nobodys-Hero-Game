import * as hud from './hud.js';
import { fract, vistaHash as noise } from '../engine/noise.js';
import { flashScale } from '../state/settings.js';
import { drawText } from '../ui/text.js';
import { UI_SCALE as S } from '../config.js';

// Captain Tarry's stage (src/data/enemies/captain_tarry.js): his last phase
// has `stage: 'tarry'`. It does nothing at all until his finale plays (THE
// LAST ORDERS, tarryLastOrders in src/battle/attacks/captain_tarry.js), which
// leaves its state on the box as `tear.tarry` (boxHome clears it when the
// turn's over). Then the whole stage goes with him (draft, 22 November 2026):
//   - the cabin goes dark and storm-green, and its back wall tears open on
//     the night she went down: a black sky, lightning, a heaving sea, and far
//     off the lighthouse that went out ahead of him;
//   - rain lashes across everything, and lightning flashes the screen white;
//   - he rises up over the box, bigger, wreathed in his own cold light,
//     cracks of it leaking through him at the end; then, spent, he sags and
//     goes faint;
//   - in PORT TOMORROW the log hangs open over the box, "DAY 41", and its
//     page flips with each broadside, showing which guns will fire;
//   - in ALL HANDS his drowned crew line the torn wall, and raise their arms
//     as each line answers "Aye, Captain";
//   - in THE BAR the sea comes up over the bottom of the stage, white-capped;
//   - his words in a bubble, and a title card for each of his orders;
//   - and once the box has torn out to the whole stage (fin.arena), the night
//     itself is the box's back: see arena() below.

const finOf = () => hud.BOX.tear?.tarry ?? null;
const TAU = Math.PI * 2;
const ease = (u) => {
  const k = Math.max(0, Math.min(1, u));
  return k * k * (3 - 2 * k);
};

function soft(ctx, x, y, r, rgb, a) {
  if (a <= 0.002) return;
  const g = ctx.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${Math.min(1, a).toFixed(3)})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// The hole torn in the cabin's back wall: a jagged edge of split planks round
// it. `k` (0-1) is how far it has torn open.
const HOLE = { x: 18, y: 4, w: 284, h: 76 };
function holePath(ctx, k) {
  const { x, y, w, h } = HOLE;
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.beginPath();
  const n = 34;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    // Split planks: long spikes in and out, mostly along the grain (sideways).
    const spike = 0.72 + noise(i * 7 + 3) * 0.28 - (i % 2) * 0.12;
    const px = cx + Math.cos(a) * (w / 2) * spike * k;
    const py = cy + Math.sin(a) * (h / 2) * (0.8 + noise(i * 5 + 1) * 0.2) * k;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

// The night out there: black-green sky, the sea heaving, the lighthouse far
// off (lit until the very end of the finale), lightning in the cloud.
function storm(ctx, battle, fin, rect = HOLE) {
  const t = battle.time;
  const { x, y, w, h } = rect;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#04100f');
  g.addColorStop(0.6, '#0c2a26');
  g.addColorStop(1, '#123c36');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  // Cloud, dragging past.
  for (let i = 0; i < 14; i++) {
    const cx = x + fract(noise(i) + t * 0.02 * (1 + noise(i + 4))) * (w + 60) - 30;
    const cy = y + 6 + noise(i + 20) * 26;
    ctx.fillStyle = `rgba(30, 64, 58, ${(0.35 + noise(i + 8) * 0.3).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 18 + noise(i + 2) * 22, 5 + noise(i + 6) * 4, 0, 0, TAU);
    ctx.fill();
  }
  // Lightning in the cloud.
  if (fin.bolt > 0.02) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, fin.bolt) * flashScale();
    ctx.strokeStyle = '#e8fff6';
    ctx.lineWidth = 1;
    ctx.beginPath();
    let bx = x + w * (0.2 + noise(Math.floor(fin.boltAt * 7)) * 0.6);
    let by = y;
    ctx.moveTo(bx, by);
    for (let i = 0; i < 7; i++) {
      bx += (noise(Math.floor(fin.boltAt * 13) + i) - 0.5) * 18;
      by += 6 + noise(i + 40) * 4;
      ctx.lineTo(bx, by);
    }
    ctx.stroke();
    ctx.restore();
  }
  // The lighthouse, far off on the horizon; its light sweeping round, until it goes out.
  const horizon = y + Math.min(h * 0.62, 48);
  const lx = x + w * 0.16;
  ctx.fillStyle = '#0a1a18';
  ctx.fillRect(lx - 2, horizon - 12, 4, 12);
  ctx.fillRect(lx - 3, horizon - 2, 6, 2);
  if (fin.lamp > 0.01) {
    ctx.save();
    ctx.globalAlpha = fin.lamp;
    soft(ctx, lx, horizon - 12, 10, '255, 236, 170', 0.8);
    const sweep = Math.sin(t * 1.3);
    ctx.fillStyle = 'rgba(255, 236, 170, 0.16)';
    ctx.beginPath();
    ctx.moveTo(lx, horizon - 12);
    ctx.lineTo(lx + sweep * 120, horizon - 22);
    ctx.lineTo(lx + sweep * 120, horizon - 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // The sea: rolling swells, white along their tops.
  for (let row = 0; row < Math.max(3, Math.ceil((y + h - horizon) / 9)); row++) {
    const top = horizon + row * 9;
    ctx.fillStyle = ['#0e2e2a', '#123a34', '#174640'][Math.min(2, row)];
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    for (let px = x; px <= x + w; px += 4) ctx.lineTo(px, top + Math.sin(px * 0.06 + t * (1.4 + row * 0.5) + row) * (2 + row));
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(220, 245, 238, 0.5)';
    for (let px = x; px <= x + w; px += 4) {
      const s = Math.sin(px * 0.06 + t * (1.4 + row * 0.5) + row);
      if (s < -0.8) ctx.fillRect(px, Math.round(top + s * (2 + row)) - 1, 3, 1);
    }
  }
}

// The log, hung open over the box: DAY 41, and the guns that will fire (an
// ink stroke a lane, the clear lanes blank). It flips over as each page turns.
const DIGITS = {
  4: ['1.1', '1.1', '111', '..1', '..1'],
  1: ['.1.', '11.', '.1.', '.1.', '111'],
  D: ['11.', '1.1', '1.1', '1.1', '11.'],
  A: ['.1.', '1.1', '111', '1.1', '1.1'],
  Y: ['1.1', '1.1', '.1.', '.1.', '.1.'],
};
function logPage(ctx, battle, fin, cx = 52, cy = 30) {
  const page = fin.page;
  if (!page || page.alpha <= 0.01) return;
  const since = fin.t - page.at;
  let rows = page.rows;
  let sx = 1;
  // Half way through a turn the old page is going over, then the new one comes down.
  if (since < 0.36) {
    if (since < 0.18) {
      rows = page.last ?? page.rows;
      sx = page.last ? Math.cos((since / 0.18) * (Math.PI / 2)) : 0;
    } else sx = Math.sin(((since - 0.18) / 0.18) * (Math.PI / 2));
  }
  ctx.save();
  ctx.globalAlpha = page.alpha;
  ctx.translate(cx, cy + Math.sin(battle.time * 1.7) * 1.5);
  ctx.rotate(-0.06);
  soft(ctx, 0, 0, 40, '154, 224, 200', 0.25);
  ctx.scale(Math.max(0.04, sx), 1);
  const W = 30;
  const H = 23;
  ctx.fillStyle = '#101a1c';
  ctx.fillRect(-W - 1, -H - 1, W * 2 + 2, H * 2 + 2);
  ctx.fillStyle = '#e8d8a8';
  ctx.fillRect(-W, -H, W * 2, H * 2);
  ctx.fillStyle = '#c8b484';
  ctx.fillRect(-1, -H, 2, H * 2);
  ctx.fillRect(-W, H - 2, W * 2, 2);
  // "DAY 41", two pixels to a dot.
  ctx.fillStyle = '#3a2a1c';
  let gx = -W + 3;
  for (const ch of ['D', 'A', 'Y', ' ', '4', '1']) {
    if (ch !== ' ') DIGITS[ch].forEach((row, j) => { for (let i = 0; i < 3; i++) if (row[i] === '1') ctx.fillRect(gx + i * 2, -H + 4 + j * 2, 2, 2); });
    gx += ch === ' ' ? 3 : 7;
  }
  // "Port tomorrow." and the rest, a scrawl.
  ctx.fillStyle = '#7a6234';
  for (const [x, yy, w] of [[-W + 3, -H + 18, 22], [-W + 3, -H + 23, 18], [-W + 3, -H + 28, 24], [-W + 3, -H + 33, 14], [-W + 3, -H + 38, 20]]) ctx.fillRect(x, yy, w, 1);
  // The guns, a row a lane.
  rows.forEach((fires, i) => {
    ctx.fillStyle = fires ? '#3a2a1c' : '#b84a2a';
    ctx.fillRect(4, -H + 4 + i * 5, fires ? 22 : 4, fires ? 2 : 3);
  });
  ctx.restore();
}

// His drowned crew along the torn wall, black against the storm; on each
// "Aye, Captain" (fin.aye) they raise their arms.
function crew(ctx, battle, fin, rect = HOLE) {
  if (fin.crew <= 0.01) return;
  const t = battle.time;
  const aye = Math.max(0, 1 - (fin.t - (fin.ayeAt ?? -9)) / 0.6);
  ctx.save();
  ctx.globalAlpha = fin.crew;
  for (let i = 0; i < 13; i++) {
    const x = rect.x + 14 + i * ((rect.w - 28) / 12) + Math.sin(t * 0.8 + i) * 1.5;
    const base = rect.y + rect.h - 6 + (i % 2) * 3;
    const lift = aye * (i % 3 === 0 ? 1 : 0.8);
    ctx.fillStyle = '#071412';
    ctx.fillRect(x - 3, base - 16, 7, 12);
    ctx.beginPath();
    ctx.arc(x, base - 19, 3.4, 0, TAU);
    ctx.fill();
    // Arms: down, or up in a salute.
    ctx.fillRect(x - 5, base - 15 - lift * 8, 2, 7);
    ctx.fillRect(x + 4, base - 15 - lift * 8, 2, 7);
    // Two pale lights for eyes.
    ctx.fillStyle = `rgba(154, 224, 200, ${(0.6 + aye * 0.4).toFixed(2)})`;
    ctx.fillRect(x - 2, base - 20, 1, 1);
    ctx.fillRect(x + 1, base - 20, 1, 1);
  }
  ctx.restore();
}

// The sea come up over the bottom of the stage (THE BAR).
function seaRise(ctx, battle, fin) {
  if (fin.sea <= 0.01) return;
  const t = battle.time;
  const { width } = ctx.canvas;
  const top = hud.STAGE_HEIGHT - 4 - 34 * fin.sea;
  const surface = (x) => top + Math.sin(x * 0.05 + t * 2.6) * 3 + Math.sin(x * 0.14 - t * 3.3) * 1.5;
  ctx.fillStyle = 'rgba(14, 50, 46, 0.88)';
  ctx.beginPath();
  ctx.moveTo(0, hud.STAGE_HEIGHT);
  for (let x = 0; x <= width; x += 4) ctx.lineTo(x, surface(x));
  ctx.lineTo(width, hud.STAGE_HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d8f4ec';
  for (let x = 0; x <= width; x += 2) if (Math.sin(x * 0.05 + t * 2.6) > 0.55) ctx.fillRect(x, Math.round(surface(x)) - 1, 2, 1);
}

function rain(ctx, battle, fin) {
  const t = battle.time;
  const { width } = ctx.canvas;
  ctx.save();
  ctx.globalAlpha = 0.45 * Math.min(1, fin.dark);
  ctx.strokeStyle = '#a8d8cc';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < 80; i++) {
    const x = fract(noise(i) - t * 0.8) * (width + 40) - 20;
    const y = fract(noise(i + 50) + t * (1.7 + noise(i + 90) * 0.6)) * hud.STAGE_HEIGHT;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 11);
  }
  ctx.stroke();
  ctx.restore();
}

// THE ARENA: once the box has torn out to the whole stage, the stage is the
// night itself, drawn as the box's back (in stage pixels): the storm and the
// sea, the far lighthouse, his ghost huge over it all (until his face comes up
// over the box), the log hung open (PORT TOMORROW), his crew along the far
// rail (ALL HANDS), and her deck under you (THE BAR); and the rain.
function arena(ctx, battle, fin) {
  const b = hud.BOX;
  const rect = { x: b.x, y: b.y, w: b.w, h: b.h };
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.w, rect.h);
  ctx.clip();
  storm(ctx, battle, fin, rect);
  // His ghost, over the storm, in his own cold light.
  const foe = battle.phased;
  if (foe && fin.ghost > 0.01) {
    const frame = battle.animFrame(foe) ?? foe.sprite;
    const k = 2.5;
    const w = frame.width * k;
    const h = frame.height * k;
    const gx = rect.x + rect.w - w * 0.62;
    const gy = rect.y + rect.h - h + 18 + Math.sin(battle.time * 1.1) * 3;
    soft(ctx, gx + w / 2, gy + h * 0.4, 110, '154, 224, 200', 0.18 * fin.ghost);
    ctx.globalAlpha = 0.32 * fin.ghost + 0.08 * Math.sin(battle.time * 7) * fin.ghost;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(frame, Math.round(gx), Math.round(gy), Math.round(w), Math.round(h));
    ctx.globalAlpha = 1;
  }
  crew(ctx, battle, fin, { x: rect.x, y: rect.y, w: rect.w, h: Math.min(rect.h * 0.62, 48) + 8 });
  logPage(ctx, battle, fin, rect.x + 40, rect.y + 32);
  // Spray, coming up over her as she strikes the bar.
  if (fin.sea > 0.01) {
    // (Her deck itself is drawn by the finale, holes and all: DeckPlanks.)
    const deckY = rect.y + rect.h - 14;
    ctx.globalAlpha = Math.min(1, fin.sea);
    // Spray off her side.
    ctx.fillStyle = '#d8f4ec';
    for (let i = 0; i < 18; i++) {
      const sx = rect.x + fract(noise(i + 70) + battle.time * 0.07) * rect.w;
      const sy = deckY - 4 - fract(noise(i + 80) + battle.time * (0.6 + noise(i) * 0.4)) * 26;
      ctx.fillRect(Math.round(sx), Math.round(sy), 1, 2);
    }
    ctx.globalAlpha = 1;
  }
  rain(ctx, battle, { dark: 1 });
  // (A veil over it all, so what's flying reads over the storm.)
  ctx.fillStyle = 'rgba(0, 8, 8, 0.32)';
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.restore();
}

export const TARRY_STAGE = {
  start() {
    return {};
  },

  skip() {},

  // While the box is torn out to the whole stage, the night is its back,
  // and its border is a thin frame round all of it, breathing.
  drawBoxBack(ctx, battle) {
    const fin = finOf();
    if (!fin || fin.arena <= 0.02) return false;
    ctx.save();
    ctx.scale(S, S);
    arena(ctx, battle, fin);
    ctx.restore();
    return true;
  },

  drawBoxBorder(ctx, battle, open) {
    const fin = finOf();
    if (!fin || fin.arena <= 0.02) return false;
    const r = hud.boxRect(open);
    ctx.save();
    ctx.globalAlpha = 0.45 + 0.3 * Math.sin(battle.time * 3);
    ctx.strokeStyle = '#9ae0c8';
    ctx.lineWidth = 2;
    ctx.strokeRect(r.x - 1, r.y - 1, r.w + 2, r.h + 2);
    ctx.restore();
    return true;
  },

  // (With the night filling the stage, the SP gauge and his name and bars stand aside.)
  ownsStage(battle) {
    const fin = finOf();
    return Boolean(fin && fin.arena > 0.5 && battle.phase === 'dodge');
  },

  // Over the cabin: the dark, and the wall torn open on the storm.
  drawBack(ctx, battle) {
    const fin = finOf();
    if (!fin) return;
    const { width } = ctx.canvas;
    ctx.fillStyle = `rgba(2, 12, 12, ${(0.6 * Math.min(1, fin.dark)).toFixed(3)})`;
    ctx.fillRect(0, 0, width, hud.STAGE_HEIGHT);
    if (fin.tear > 0.01) {
      ctx.save();
      holePath(ctx, fin.tear);
      ctx.save();
      ctx.clip();
      storm(ctx, battle, fin);
      ctx.restore();
      // The split planks round the hole.
      holePath(ctx, fin.tear);
      ctx.strokeStyle = '#4a3a30';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = '#a8865a';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
    // (Behind everyone: the sea come up over the deck in THE BAR.)
    seaRise(ctx, battle, fin);
  },

  // Him, risen up and wreathed in his own light (or, spent, sagging and faint).
  drawFoe(ctx, battle, foe, x, y, w, h) {
    const fin = finOf();
    if (!fin || foe.state !== 'active') return false;
    const t = battle.time;
    const L = fin.loom;
    const cx = x + w / 2;
    ctx.save();
    soft(ctx, cx, y + h * 0.45, 70 * L, '154, 224, 200', 0.22 * fin.glow + 0.08);
    const frame = battle.animFrame(foe) ?? foe.sprite;
    const shake = fin.shake > 0.05 ? Math.round(Math.sin(t * 57) * fin.shake) : 0;
    const dw = Math.round(w * L);
    const dh = Math.round(h * L);
    const left = Math.round(cx - dw / 2) + shake;
    // (Bigger, he grows mostly downward, into the fog, so his head stays on the screen.)
    const top = Math.round(y - (dh - h) * 0.2 + fin.sag * 10);
    ctx.globalAlpha = fin.spent > 0 ? 0.55 + 0.35 * Math.abs(Math.sin(t * 9)) * (1 - fin.spent) + 0.1 : 1;
    if (fin.sag > 0.01) {
      ctx.translate(left + dw / 2, top + dh);
      ctx.rotate(-0.08 * fin.sag);
      ctx.drawImage(foe.flash > 0 ? foe.flashSprite : frame, -dw / 2, -dh, dw, dh);
    } else {
      ctx.drawImage(foe.flash > 0 ? foe.flashSprite : frame, left, top, dw, dh);
    }
    ctx.restore();
    // Cracks of his light leaking through him, at the end.
    if (fin.cracks > 0.01) {
      ctx.save();
      ctx.globalAlpha = fin.cracks * (0.7 + 0.3 * Math.sin(t * 23));
      ctx.strokeStyle = '#e8fff4';
      ctx.lineWidth = 1;
      ctx.shadowColor = '#9ae0c8';
      ctx.shadowBlur = 4;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        let px = left + dw * (0.3 + noise(i + 3) * 0.4);
        let py = top + dh * (0.15 + noise(i + 11) * 0.5);
        ctx.moveTo(px, py);
        for (let j = 0; j < 4; j++) {
          px += (noise(i * 9 + j) - 0.5) * 10;
          py += 3 + noise(i * 4 + j + 2) * 5;
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
      ctx.restore();
    }
    return true;
  },

  // Over the stage, under the box: the log, the crew, the sea, the rain, and the flash.
  drawOver(ctx, battle) {
    const fin = finOf();
    if (!fin) return;
    crew(ctx, battle, fin);
    logPage(ctx, battle, fin);
    rain(ctx, battle, fin);
    // The flashes (guns, lightning, the last order), over the whole stage and the night behind the box,
    // but under the bullets, so a flash never hides a hazard.
    if (fin.flash > 0.01) {
      ctx.fillStyle = `rgba(${fin.flashRgb ?? '240, 255, 248'}, ${(Math.min(1, fin.flash) * flashScale()).toFixed(3)})`;
      ctx.fillRect(0, 0, ctx.canvas.width / S, hud.STAGE_HEIGHT);
    }
  },

  // The box shakes with the guns, the lurch and his voice.
  boxSway(battle) {
    const fin = finOf();
    if (!fin || fin.shake <= 0.05) return null;
    const t = battle.time;
    return { x: Math.round(Math.sin(t * 61) * fin.shake), y: Math.round(Math.cos(t * 47) * fin.shake * 0.6) };
  },

  // His words in a bubble, and the title card of each order.
  drawUi(ctx, battle) {
    const fin = finOf();
    const foe = battle.phased;
    if (!fin || !foe) return;
    // (The flashes are in drawOver now, under the box, so they never hide what can hurt. Draft, 22 Nov 2026.)
    if (fin.card) {
      const age = fin.t - fin.cardAt;
      const a = Math.max(0, Math.min(1, age / 0.12, (1.5 - age) / 0.4));
      if (a > 0) {
        ctx.save();
        ctx.globalAlpha = a;
        const grow = 1 + Math.max(0, 0.25 - age) * 1.2;
        ctx.translate(160 * S, 22 * S);
        ctx.scale(grow, grow);
        drawText(ctx, fin.card, 0, -14, { size: 36, align: 'center', color: '#e8fff4', outline: '#0a2420', shadow: '#000' });
        ctx.restore();
      }
    }
    if (fin.say) {
      const chars = Math.floor((fin.t - fin.sayAt) * 30);
      if (chars > 0) hud.drawSpeech(ctx, fin.say.slice(0, chars), foe.pos.x * S - 4, (foe.pos.y + 14) * S, battle.foeStatusTop(foe));
    }
  },
};
