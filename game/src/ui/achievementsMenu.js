// The ACHIEVEMENTS page of the C menu (AWARDS on the bar; draft, 15 Dec 2026). Tabs across the top (STORY,
// WORLD, BATTLE, SECRETS): Left and Right flip between them with a tick. Up and Down go down the list. Each row
// is a star (gold once earned), the name, then what it's for followed by Patrick's line (text/achievements.txt),
// two lines at most; a secret is "???" until it's earned. The footer has the date or progress. The list itself is in
// src/data/achievements.js, and what's earned is kept for every save (src/state/achievements.js).

import { inUiSpace } from '../engine/screen.js';
import { sfx } from '../audio/music.js';
import { textFile } from '../engine/textLoader.js';
import { ACHIEVEMENTS, ACHIEVEMENT_TABS } from '../data/achievements.js';
import { isEarned, earnedAt, earnedCount, achievementProgress } from '../state/achievements.js';
import { drawMenuFrame, drawControls, MENU, FOOTER_Y, MENU_COLORS } from './menuFrame.js';
import { drawText, wrapLines } from './text.js';
import { drawStar } from './achievementPopup.js';
import { ENEMIES } from '../data/enemies/index.js';
import { areaChapter, chapterProgress } from '../state/chapters.js';
import { glide } from './uiMotion.js';

const TEXT = 'achievements.txt';
const TAB_Y = MENU.y + 74;
const TAB_H = 30;
const LIST_Y = TAB_Y + TAB_H + 12;
const ROW_H = 62;
const ROWS = Math.floor((FOOTER_Y - 12 - LIST_Y) / ROW_H);

// (draft, 16 Dec 2026) Which chapter an achievement belongs to, so one from a chapter you haven't reached stays "???"
// (its name and what it's for would give that chapter away). 0 = not tied to a chapter.
function bossChapter(id) {
  const area = ENEMIES[id]?.area;
  if (!area) return 1;
  return areaChapter(area) ?? (String(area).startsWith('ash') ? 6 : 1);
}
function chapterOf(a) {
  const h = a.how ?? {};
  if (h.chapter) return h.chapter;
  if (h.ch) return h.ch;
  if (h.spareKinds) return h.spareKinds;
  const bosses = h.spared ?? h.killed ?? h.beat;
  if (bosses?.length) return Math.max(...bosses.map(bossChapter));
  return 0;
}
let reached = 0;
let reachedAt = -Infinity;
const locked = (a) => chapterOf(a) > reached;

function lineFor(id) {
  try {
    const entries = textFile(TEXT)[id] ?? [];
    return entries[0] ?? null;
  } catch {
    return null;
  }
}

export class AchievementsMenu {
  constructor() {
    this.isOpen = false;
    this.tab = 0;
    this.cursor = 0;
    this.top = 0;
  }

  open() {
    this.isOpen = true;
    this.cursor = 0;
    this.top = 0;
  }

  list() {
    return ACHIEVEMENTS.filter((a) => a.tab === ACHIEVEMENT_TABS[this.tab]);
  }

  update(input) {
    if (input.wasPressed('cancel') || input.wasPressed('menu')) {
      sfx('back');
      this.isOpen = false;
      return;
    }
    const tabs = ACHIEVEMENT_TABS.length;
    const was = this.tab;
    if (input.wasPressed('right')) this.tab = (this.tab + 1) % tabs;
    if (input.wasPressed('left')) this.tab = (this.tab - 1 + tabs) % tabs;
    if (this.tab !== was) {
      sfx('achievementTab');
      this.cursor = 0;
      this.top = 0;
      return;
    }
    const last = this.list().length - 1;
    const before = this.cursor;
    if (input.wasPressed('down')) this.cursor = this.cursor >= last ? 0 : this.cursor + 1;
    if (input.wasPressed('up')) this.cursor = this.cursor <= 0 ? last : this.cursor - 1;
    if (this.cursor !== before) sfx('move');
    if (this.cursor < this.top) this.top = this.cursor;
    if (this.cursor >= this.top + ROWS) this.top = this.cursor - ROWS + 1;
  }

  draw(ctx) {
    if (!this.isOpen) return;
    inUiSpace(ctx, () => {
      drawMenuFrame(ctx, 'ACHIEVEMENTS', `${earnedCount()} / ${ACHIEVEMENTS.length}`, { split: false });
      this.drawTabs(ctx);
      this.drawList(ctx);
      this.drawFooter(ctx);
      drawControls(ctx, 'Left/Right: tab     Up/Down: pick     X: close');
    });
  }

  drawTabs(ctx) {
    const n = ACHIEVEMENT_TABS.length;
    const gap = 8;
    const w = Math.floor((MENU.w - 48 - gap * (n - 1)) / n);
    const left = MENU.x + 24;
    // The chosen tab's fill slides across (like the C menu's bar).
    const at = glide('achievementTab', left + this.tab * (w + gap), TAB_Y, 90);
    ctx.fillStyle = '#ffe14d';
    ctx.fillRect(at.x, TAB_Y, w, TAB_H);
    ACHIEVEMENT_TABS.forEach((label, i) => {
      const x = left + i * (w + gap);
      const chosen = i === this.tab;
      ctx.strokeStyle = chosen ? '#ffe14d' : MENU_COLORS.divider;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, TAB_Y + 1, w - 2, TAB_H - 2);
      const got = ACHIEVEMENTS.filter((a) => a.tab === label);
      const done = got.filter((a) => isEarned(a.id)).length;
      const text = `${label} ${done}/${got.length}`;
      drawText(ctx, text, x + w / 2, TAB_Y + 5, { size: 18, color: chosen ? '#120c1c' : done === got.length ? MENU_COLORS.highlight : MENU_COLORS.dim, align: 'center' });
    });
  }

  drawList(ctx) {
    const now = performance.now();
    if (now - reachedAt > 1000) { reached = Math.max(0, ...chapterProgress().started); reachedAt = now; }
    const list = this.list();
    const shown = list.slice(this.top, this.top + ROWS);
    const x = MENU.x + 24;
    const w = MENU.w - 48;
    shown.forEach((a, i) => {
      const index = this.top + i;
      const y = LIST_Y + i * ROW_H;
      const earned = isEarned(a.id);
      const secret = (a.hidden || locked(a)) && !earned;
      const chosen = index === this.cursor;
      if (chosen) {
        ctx.fillStyle = 'rgba(255, 225, 77, 0.12)';
        ctx.fillRect(x - 4, y - 2, w + 8, ROW_H - 4);
        ctx.fillStyle = '#ffe14d';
        ctx.fillRect(x - 4, y - 2, 3, ROW_H - 4);
      }
      ctx.save();
      if (!earned) ctx.globalAlpha *= 0.55;
      drawStar(ctx, x + 6, y + 10, 2, earned ? '#ffe14d' : '#4a4466', earned ? '#c98a1a' : '#332f4a');
      ctx.restore();
      drawText(ctx, secret && !(a.nameShown && !locked(a)) ? '???' : a.name, x + 34, y, { size: 22, color: earned ? MENU_COLORS.text : MENU_COLORS.dim });
      // What it's for, then Patrick's line (text/achievements.txt): "Beat a boss without a hit. Sweat." Two lines at most.
      const line = lineFor(a.id);
      const desc = secret && !(a.nameShown && !locked(a)) ? (a.hidden ? 'A secret.' : 'Later in the story.') : [a.what === '???' ? null : a.what, line].filter(Boolean).join(' ') || '???';
      const room = w - 34 - 70;
      let size = 16;
      let fit = wrapLines(ctx, desc, room, size);
      while (size > 12 && fit.length > 2) fit = wrapLines(ctx, desc, room, --size);
      if (fit.length > 2) fit = [fit[0], `${fit[1]}...`];
      drawText(ctx, fit.join('\n'), x + 34, y + 22, { size, lineHeight: size + 2, color: earned ? MENU_COLORS.description : MENU_COLORS.dim });
      const progress = !earned && !secret ? achievementProgress(a.id) : null;
      if (earned) drawText(ctx, 'EARNED', x + w, y + 2, { size: 16, color: MENU_COLORS.highlight, align: 'right' });
      else if (progress) drawText(ctx, `${progress.have}/${progress.need}`, x + w, y + 2, { size: 16, color: MENU_COLORS.ability, align: 'right' });
    });
    // More above or below: small arrows.
    ctx.fillStyle = MENU_COLORS.dim;
    if (this.top > 0) drawText(ctx, '^', MENU.x + MENU.w - 30, LIST_Y - 14, { size: 16, color: MENU_COLORS.dim });
    if (this.top + ROWS < list.length) drawText(ctx, 'v', MENU.x + MENU.w - 30, LIST_Y + ROWS * ROW_H - 12, { size: 16, color: MENU_COLORS.dim });
  }

  drawFooter(ctx) {
    const a = this.list()[this.cursor];
    if (!a) return;
    const earned = isEarned(a.id);
    let text;
    if (earned) {
      const when = new Date(earnedAt(a.id));
      const date = when.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
      text = `Earned ${date}.`;
    } else if (a.hidden || locked(a)) text = a.hidden ? 'Keep looking.' : 'You haven\'t got this far yet.';
    else {
      const progress = achievementProgress(a.id);
      text = progress ? `Not earned yet: ${progress.have} of ${progress.need}.` : 'Not earned yet.';
    }
    let size = 20;
    let lines = wrapLines(ctx, text, MENU.w - 48, size);
    while (size > 15 && lines.length > 2) lines = wrapLines(ctx, text, MENU.w - 48, --size);
    drawText(ctx, lines.slice(0, 2).join('\n'), MENU.x + 24, FOOTER_Y + 4, { size, lineHeight: size + 2, color: earned ? MENU_COLORS.description : MENU_COLORS.dim });
  }
}
