import { UI_SCALE as S } from '../config.js';
import { SETTINGS } from '../state/settings.js';
import { textSection } from '../engine/textLoader.js';
import * as hud from './hud.js';
import { drawText, textWidth } from '../ui/text.js';

// NOVA'S STAR (28 Nov 2026, draft). Nova used to be ready whenever the SP bar
// was full, which with chapter 6's gear was nearly every turn: the boss's
// attacks cut short and the party mended every round. Now it has to be
// earned in the box first, and it costs the hero afterwards.
//
// THE STAR. A little star by the hero fills while you dodge well: each bullet
// you graze past adds some (only so much a turn), and an enemy turn with no
// hit on anyone adds a bonus on top (half of it for a turn with only one hit).
// About three or four turns of good dodging fill it; sloppy turns fill it
// slowly. Nova can't be cast until it's full (and the SP is there too), and
// casting it empties it. Every battle starts with it empty. Only a hero who has
// Nova in his SPELL NOTCHES has the star at all.
//
// THE WHITE-OUT. Casting Nova leaves the hero seeing white: his next turn is
// skipped (the panel says so), and until he can act again every hit on him
// does DRAINED_DAMAGE times as much. His friends still take their turns.
//
// battleScene.js calls reset() when the battle is made, turnStart() when an
// enemy turn starts, grazed() and hit() from graze() and hurt(), turnEnd() from
// endEnemyTurn(), cast() when Nova goes off, skipTurn() at the start of the
// hero's turn, and the draw functions.

export const STAR = {
  perGraze: 3, // each bullet grazed (the first brush with it only)
  grazeCap: 26, // the most grazing can add in one enemy turn
  cleanTurn: 10, // an enemy turn with no hit on anyone
  oneHitTurn: 5, // ...or with only one
  perHit: 0, // taken off for each hit (0: a hit only costs the turn's bonus; with any more the star
  // sat just under full for turns on end when the bullets were thick, Shellback's)
};
export const DRAINED_DAMAGE = 1.3;

export function hasStar(battle) {
  return Boolean(battle.spells?.some((spell) => spell.id === 'nova'));
}

export function starReady(battle) {
  return hasStar(battle) && battle.novaStar >= 100;
}

export function reset(battle) {
  battle.novaStar = 0;
  battle.novaStarTurn = { grazed: 0, hits: 0 };
  battle.novaFullAt = null;
  battle.drained = false;
}

function add(battle, amount) {
  if (!hasStar(battle)) return;
  const was = battle.novaStar;
  battle.novaStar = Math.max(0, Math.min(100, battle.novaStar + amount));
  if (was < 100 && battle.novaStar >= 100) battle.novaFullAt = battle.time ?? 0;
}

export function turnStart(battle) {
  battle.novaStarTurn = { grazed: 0, hits: 0 };
}

export function grazed(battle) {
  const turn = battle.novaStarTurn;
  const gain = Math.min(STAR.perGraze, STAR.grazeCap - turn.grazed);
  if (gain <= 0) return;
  turn.grazed += gain;
  add(battle, gain);
}

export function hit(battle) {
  battle.novaStarTurn.hits++;
  if (STAR.perHit) add(battle, -STAR.perHit);
}

export function turnEnd(battle) {
  const { hits } = battle.novaStarTurn;
  if (hits <= 1) add(battle, hits ? STAR.oneHitTurn : STAR.cleanTurn);
  battle.novaStarTurn = { grazed: 0, hits: 0 };
}

export function cast(battle) {
  battle.novaStar = 0;
  battle.novaFullAt = null;
  battle.drained = true;
}

// A hit on the hero while he's seeing white.
export function drainedDamage(battle, victim, damage) {
  return battle.drained && victim === battle.hero ? Math.ceil(damage * DRAINED_DAMAGE) : damage;
}

// The start of the hero's turn: if he's just cast Nova, the line that says he
// sits this one out, or null. The white-out lasts through the enemy turn
// after it too, and is over at the start of the turn after that, when he can act.
export function skipTurn(battle) {
  if (battle.drained === 'skipped') battle.drained = false;
  if (!battle.drained) return null;
  battle.drained = 'skipped';
  const lines = textSection('battle.txt', 'nova_drained');
  return lines[Math.floor(Math.random() * lines.length)] ?? "You're still seeing white.";
}

// Why Nova can't be picked yet, for the panel.
export function notReadyLine() {
  return textSection('battle.txt', 'nova_not_ready')[0] ?? 'The star is not full yet.';
}

// A five-pointed star path, centred on cx, cy.
function starPath(ctx, cx, cy, outer, inner) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.closePath();
}

// The star itself (UI space), just above and behind the hero's shoulder:
// an outline that fills from the bottom, and once full, a soft glow that
// breathes and a glint that turns. `feet` is the hero's feet in world units,
// `height` his sprite's height in world units.
export function drawStar(ctx, battle, feet, height) {
  if (!hasStar(battle) || battle.hero.hp <= 0) return;
  const cx = Math.round((feet.x - 16) * S);
  const cy = Math.round((feet.y - height - 4) * S);
  const outer = 13;
  const inner = 5.4;
  const fill = Math.min(1, battle.novaStar / 100);
  const full = fill >= 1;
  const t = battle.time ?? 0;
  const steady = SETTINGS.reduceFlash;
  ctx.save();
  if (full) {
    const breath = steady ? 0.7 : 0.6 + 0.4 * Math.sin(t * 4);
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26);
    glow.addColorStop(0, `rgba(255, 244, 200, ${(0.55 * breath).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(255, 244, 200, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 26, cy - 26, 52, 52);
  }
  // The empty star, dark, with a black edge so it reads on any backdrop.
  starPath(ctx, cx, cy, outer + 1.5, inner + 1);
  ctx.fillStyle = hud.COLORS.outline;
  ctx.fill();
  starPath(ctx, cx, cy, outer, inner);
  ctx.fillStyle = '#2a2440';
  ctx.fill();
  // The light, filling from the bottom up.
  if (fill > 0) {
    ctx.save();
    starPath(ctx, cx, cy, outer, inner);
    ctx.clip();
    const top = cy + outer - fill * (outer * 2);
    ctx.fillStyle = full ? '#ffffff' : '#ffe48a';
    ctx.fillRect(cx - outer - 1, top, outer * 2 + 2, cy + outer - top + 1);
    if (!full) {
      ctx.fillStyle = '#fff6d6';
      ctx.fillRect(cx - outer - 1, Math.round(top), outer * 2 + 2, 1);
    }
    ctx.restore();
  }
  // Full: a glint that turns slowly, and the edge lit.
  if (full) {
    const spin = steady ? 0 : t * 1.6;
    const len = 15 + (steady ? 0 : Math.sin(t * 5) * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 2; i++) {
      const a = spin + (i * Math.PI) / 2;
      ctx.moveTo(cx - Math.cos(a) * len, cy - Math.sin(a) * len);
      ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    }
    ctx.stroke();
    // Just filled: a ring that spreads and fades.
    const since = t - (battle.novaFullAt ?? -9);
    if (since < 0.6) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - since / 0.6).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 10 + since * 40, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// The white-out on the hero himself (world space, over his sprite): a pale
// wash that flickers a little, and a few white specks drifting round his head.
export function drawDrained(ctx, battle, feet, width, height) {
  if (!battle.drained || battle.hero.hp <= 0) return;
  const t = battle.time ?? 0;
  const steady = SETTINGS.reduceFlash;
  ctx.save();
  const haze = ctx.createRadialGradient(feet.x, feet.y - height / 2, 2, feet.x, feet.y - height / 2, height * 0.8);
  const a = steady ? 0.4 : 0.36 + 0.1 * Math.sin(t * 9);
  haze.addColorStop(0, `rgba(255, 255, 255, ${a.toFixed(3)})`);
  haze.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = haze;
  ctx.fillRect(feet.x - width, feet.y - height * 1.4, width * 2, height * 1.6);
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 4; i++) {
    const p = steady ? i / 4 : (t * 0.5 + i / 4) % 1;
    const ang = p * Math.PI * 2;
    const x = feet.x + Math.cos(ang) * (width * 0.45);
    const y = feet.y - height - 3 + Math.sin(ang) * 2.5;
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(ang);
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  ctx.restore();
}

// On the party card (UI space), while it shows the drained hero: a small
// DAZZLED tag on its top edge, at the left (BURN and the others keep the right).
export function drawTag(ctx, battle, member) {
  if (!battle.drained || member !== battle.hero) return;
  const { x, y } = hud.PARTY_CARD;
  const tw = 26 + Math.ceil(textWidth(ctx, 'DAZZLED', 20));
  const th = 20;
  const tx = x + 6;
  const ty = y - th + 4;
  ctx.fillStyle = hud.COLORS.cardFill;
  ctx.fillRect(tx, ty, tw, th);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.strokeRect(tx + 1, ty + 1, tw - 2, th - 2);
  // A tiny burst of white.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(tx + 9, ty + 5, 2, 10);
  ctx.fillRect(tx + 5, ty + 9, 10, 2);
  ctx.fillRect(tx + 7, ty + 7, 6, 6);
  drawText(ctx, 'DAZZLED', tx + 19, ty, { size: 20, color: '#ffffff', align: 'left', outline: hud.COLORS.outline });
}
