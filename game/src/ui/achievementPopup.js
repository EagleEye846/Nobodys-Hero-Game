// The card that slides in when an achievement is earned (draft, 15 Dec 2026): top right, a gold star, the word
// ACHIEVEMENT, its name and Patrick's line, with a jingle. Several at once wait their turn. Drawn over every scene by Game
// (src/engine/game.js), in UI space.

import { sfx } from '../audio/music.js';
import { onAchievement } from '../state/achievements.js';
import { drawText, textWidth } from './text.js';
import { UI_WIDTH } from '../config.js';
import { textFile } from '../engine/textLoader.js';

// Patrick's line for it (text/achievements.txt), shown under the name (draft, 15 Dec 2026).
function lineFor(id) {
  try { return textFile('achievements.txt')[id]?.[0] ?? null; } catch { return null; }
}

const SLIDE = 0.35;
const SHOW = 4;
const FADE = 0.6;
const HEIGHT = 52;
const PAD = 12;
const queue = [];
let current = null;

// A small pixel star, 2 UI pixels a dot.
export const STAR = [
  '....#....',
  '....#....',
  '...###...',
  '#########',
  '.#######.',
  '..#####..',
  '..##.##..',
  '.##...##.',
  '.#.....#.',
];

export function drawStar(ctx, x, y, dot = 2, color = '#ffe14d', shade = '#c98a1a') {
  STAR.forEach((row, sy) => [...row].forEach((c, sx) => {
    if (c !== '#') return;
    ctx.fillStyle = sy >= 5 ? shade : color;
    ctx.fillRect(x + sx * dot, y + sy * dot, dot, dot);
  }));
}

onAchievement((a) => queue.push(a));

export function drawAchievementPopup(ctx, now = performance.now()) {
  if (!current && queue.length) {
    current = { a: queue.shift(), at: now };
    sfx('achievement');
  }
  if (!current) return;
  const age = (now - current.at) / 1000;
  if (age > SHOW + FADE) {
    current = null;
    return;
  }
  const slide = Math.min(1, age / SLIDE);
  const eased = 1 - (1 - slide) ** 3;
  const alpha = age > SHOW ? 1 - (age - SHOW) / FADE : 1;
  const name = current.a.name;
  const line = current.a.hidden && current.a.what === '???' ? null : lineFor(current.a.id);
  const height = line ? HEIGHT + 20 : HEIGHT;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  let lineSize = 16;
  while (line && lineSize > 12 && textWidth(ctx, line, lineSize) > UI_WIDTH * 0.6) lineSize--;
  const width = Math.max(220, PAD * 3 + 18 + textWidth(ctx, name, 24), line ? PAD * 3 + 18 + textWidth(ctx, line, lineSize) : 0);
  const x = Math.round(UI_WIDTH - 10 - width + (1 - eased) * (width + 20));
  const y = 10;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - 3, y - 3, width + 6, height + 6);
  ctx.fillStyle = '#000000';
  ctx.fillRect(x, y, width, height);
  // The star twinkles once as it lands.
  const twinkle = age > SLIDE && age < SLIDE + 0.25;
  drawStar(ctx, x + PAD, y + 17, 2, twinkle ? '#ffffff' : '#ffe14d');
  drawText(ctx, 'ACHIEVEMENT', x + PAD * 2 + 18, y + 4, { size: 18, color: '#ffe14d' });
  drawText(ctx, name, x + PAD * 2 + 18, y + 22, { size: 24, color: '#ffffff' });
  if (line) drawText(ctx, line, x + PAD * 2 + 18, y + 50, { size: lineSize, color: '#c9c2e0' });
  ctx.restore();
}
