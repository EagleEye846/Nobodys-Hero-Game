import { inUiSpace } from '../engine/screen.js';
import { promptName } from '../engine/input.js';
import { sfx } from '../audio/music.js';
import { HERO_STATE } from '../characters/heroState.js';
import { ITEMS, MAX_ITEMS, maxStorage, healLabel } from '../data/items.js';
import { drawMenuFrame, drawControls, itemIcon, MENU, MENU_COLORS, HEADER_Y, FOOTER_Y } from './menuFrame.js';
import { soulSprite } from '../battle/soul.js';
import { glide } from './uiMotion.js';
import { drawText, textWidth } from './text.js';
import { ITEM_KINDS, itemKind } from './gearFamilies.js';

// STORAGE, opened at a storage chest (one stands by every save point; see
// placeStorage in room.js). Every storage chest holds the same things.
// (Redone 13 Dec 2026, draft.) The bag and the box sit side by side:
//   Left/Right   which side the soul is on
//   Q and E      which kind is shown (ALL, HEALS, SP, CANDLES, OTHER)
//   Z            ticks a row; hold Z and move to tick every row you pass
//   SPACE        acts on what's ticked (or, with nothing ticked, the row
//                under the soul): MOVE it across, KEEP 1 (all but one of
//                each across), or DROP (asks once)
//   SHIFT        pins a row: pinned things are never moved or dropped in a batch
//   1            puts away everything in the bag but heals
//   2            fills the bag up with the best heals in the box
const SIDES = [
  { title: 'BAG', list: () => HERO_STATE.items, max: () => MAX_ITEMS },
  { title: 'BOX', list: () => (HERO_STATE.storage ??= []), max: maxStorage },
];
const ACTIONS = ['MOVE', 'KEEP 1', 'DROP'];
const NOTE_FRAMES = 150;
const COL = [{ x: MENU.x + 24, w: 244 }, { x: MENU.x + 292, w: 244 }];
const ROWS_Y = MENU.y + 132;
const ROW_H = 26;
const ROWS = 7;

// A list of ids as rows: one per kind of item, in the order they first turn up, with how many there are.
function stacks(list) {
  const rows = new Map();
  for (const id of list) rows.set(id, (rows.get(id) ?? 0) + 1);
  return [...rows].map(([id, count]) => ({ id, count }));
}
const pins = () => (HERO_STATE.pinnedItems ??= []);
const pinned = (id) => pins().includes(id);

export class StorageMenu {
  constructor() {
    this.isOpen = false;
    this.side = 0;
    this.kind = 0;
    this.cursors = [0, 0];
    this.ticked = new Set();
    // The action bar (MOVE, KEEP 1, DROP), and the "for good?" question after DROP.
    this.acting = false;
    this.option = 0;
    this.confirming = false;
    this.note = null;
    this.noteLeft = 0;
  }

  open() {
    this.isOpen = true;
    this.side = SIDES[0].list().length ? 0 : 1;
    this.kind = 0;
    this.cursors = [0, 0];
    this.ticked.clear();
    this.acting = false;
    this.confirming = false;
    this.noteLeft = 0;
  }

  say(text) {
    this.note = text;
    this.noteLeft = NOTE_FRAMES;
  }

  rows(side = this.side) {
    const kind = ITEM_KINDS[this.kind];
    const all = stacks(SIDES[side].list());
    return kind === 'ALL' ? all : all.filter((row) => itemKind(row.id) === kind);
  }

  current() {
    const rows = this.rows();
    if (!rows.length) return null;
    this.cursors[this.side] = Math.min(this.cursors[this.side], rows.length - 1);
    return rows[this.cursors[this.side]];
  }

  // Moves up to `count` of `id` from side `from` to the other. Returns how many went.
  shift(id, count, from = this.side) {
    const src = SIDES[from].list();
    const dest = SIDES[1 - from];
    let moved = 0;
    while (moved < count && dest.list().length < dest.max() && src.includes(id)) {
      src.splice(src.lastIndexOf(id), 1);
      dest.list().push(id);
      moved++;
    }
    return moved;
  }

  // What the action works on: the ticked rows, or (none ticked) the row under the soul.
  targets() {
    const rows = this.rows();
    const picked = this.ticked.size ? rows.filter((row) => this.ticked.has(row.id)) : [this.current()].filter(Boolean);
    return picked;
  }

  doAction(which) {
    const rows = this.targets();
    const batch = this.ticked.size > 0;
    let moved = 0;
    let left = 0;
    let dropped = 0;
    for (const row of rows) {
      if (batch && pinned(row.id)) continue;
      if (which === 'DROP') {
        const list = SIDES[this.side].list();
        for (let i = 0; i < row.count; i++) list.splice(list.lastIndexOf(row.id), 1);
        dropped += row.count;
        continue;
      }
      const want = which === 'KEEP 1' ? row.count - 1 : row.count;
      const went = this.shift(row.id, want);
      moved += went;
      left += want - went;
    }
    this.ticked.clear();
    const where = this.side === 0 ? 'into the box' : 'into your bag';
    if (which === 'DROP') {
      sfx('back');
      this.say(dropped === 1 ? `Dropped the ${ITEMS[rows[0].id].name}.` : `Dropped ${dropped} things.`);
    } else if (!moved) {
      sfx('error');
      this.say(left ? (this.side === 0 ? 'The box is full.' : 'Your bag is full.') : 'Nothing to move.');
    } else {
      sfx('select');
      this.say(`Moved ${moved} ${where}.${left ? (this.side === 0 ? ' The box is full.' : ' Your bag is full.') : ''}`);
    }
  }

  // 1: everything in the bag but heals (and pinned things) goes in the box.
  storeAllButHeals() {
    let moved = 0;
    let full = false;
    for (const row of stacks(SIDES[0].list())) {
      if (itemKind(row.id) === 'HEALS' || pinned(row.id)) continue;
      const went = this.shift(row.id, row.count, 0);
      moved += went;
      if (went < row.count) full = true;
    }
    if (moved) sfx('select'); else sfx('error');
    this.say(moved ? `Put ${moved} away.${full ? ' The box is full.' : ''}` : 'Only heals in your bag.');
  }

  // 2: the best heals in the box come out until the bag is full.
  fillUpOnHeals() {
    const box = SIDES[1].list();
    const heals = [...new Set(box)].filter((id) => itemKind(id) === 'HEALS').sort((a, b) => (ITEMS[b].heal ?? 0) - (ITEMS[a].heal ?? 0));
    let moved = 0;
    for (const id of heals) {
      if (HERO_STATE.items.length >= MAX_ITEMS) break;
      moved += this.shift(id, Infinity, 1);
    }
    if (moved) sfx('select'); else sfx('error');
    this.say(moved ? `Took ${moved} heals.` : HERO_STATE.items.length >= MAX_ITEMS ? 'Your bag is full.' : 'No heals in the box.');
  }

  update(input) {
    if (this.noteLeft > 0) this.noteLeft--;
    if (this.confirming) {
      if (input.wasPressed('confirm')) {
        this.confirming = false;
        this.acting = false;
        this.doAction('DROP');
      } else if (input.wasPressed('cancel') || input.wasPressed('menu')) {
        sfx('back');
        this.confirming = false;
      }
      return;
    }
    if (this.acting) {
      if (input.wasPressed('cancel') || input.wasPressed('menu') || input.wasPressed('jump')) {
        sfx('back');
        this.acting = false;
        return;
      }
      const dir = (input.wasPressed('right') ? 1 : 0) - (input.wasPressed('left') ? 1 : 0);
      if (dir) {
        this.option = (this.option + dir + ACTIONS.length) % ACTIONS.length;
        sfx('move');
      }
      if (input.wasPressed('confirm')) {
        if (ACTIONS[this.option] === 'DROP') {
          sfx('select');
          this.confirming = true;
        } else {
          this.acting = false;
          this.doAction(ACTIONS[this.option]);
        }
      }
      return;
    }
    if (input.wasPressed('cancel') || input.wasPressed('menu')) {
      sfx('back');
      if (this.ticked.size && !input.wasPressed('menu')) this.ticked.clear();
      else this.isOpen = false;
      return;
    }
    if (input.wasPressed('quick1')) return this.storeAllButHeals();
    if (input.wasPressed('quick2')) return this.fillUpOnHeals();
    const kindDir = (input.wasPressed('swapB') ? 1 : 0) - (input.wasPressed('swap') ? 1 : 0);
    if (kindDir) {
      this.kind = (this.kind + kindDir + ITEM_KINDS.length) % ITEM_KINDS.length;
      this.ticked.clear();
      this.cursors = [0, 0];
      sfx('move');
      return;
    }
    if (input.wasPressed('left') || input.wasPressed('right')) {
      const side = input.wasPressed('left') ? 0 : 1;
      if (side !== this.side) {
        this.side = side;
        this.ticked.clear();
        sfx('move');
      }
      return;
    }
    const row = this.current();
    if (!row) return;
    const count = this.rows().length;
    const before = this.cursors[this.side];
    if (input.wasPressed('down')) this.cursors[this.side] = (before + 1) % count;
    if (input.wasPressed('up')) this.cursors[this.side] = (before - 1 + count) % count;
    if (this.cursors[this.side] !== before) {
      sfx('move');
      // Holding Z while moving ticks every row you pass.
      if (input.isDown('confirm')) this.tick(this.current().id, true);
      return;
    }
    if (input.wasPressed('confirm')) this.tick(row.id);
    if (input.wasPressed('ability')) {
      const list = pins();
      if (pinned(row.id)) list.splice(list.indexOf(row.id), 1);
      else list.push(row.id);
      this.ticked.delete(row.id);
      sfx('select');
    }
    if (input.wasPressed('jump')) {
      sfx('select');
      this.acting = true;
      this.option = 0;
    }
  }

  // Ticks (or unticks) a row. Pinned rows can't be ticked.
  tick(id, on = !this.ticked.has(id)) {
    if (pinned(id)) {
      sfx('error');
      this.say('That one is pinned. SHIFT unpins it.');
      return;
    }
    if (on) this.ticked.add(id); else this.ticked.delete(id);
    sfx('move');
  }

  draw(ctx) {
    if (!this.isOpen) return;
    inUiSpace(ctx, () => {
      drawMenuFrame(ctx, 'STORAGE', '', { split: false });
      // How full each side is.
      const label = (i) => `${SIDES[i].title} ${SIDES[i].list().length}/${SIDES[i].max()}`;
      drawText(ctx, label(1), MENU.x + MENU.w - 24, HEADER_Y + 12, { size: 24, color: MENU_COLORS.highlight, align: 'right' });
      drawText(ctx, label(0), MENU.x + MENU.w - 44 - textWidth(ctx, label(1), 24), HEADER_Y + 12, { size: 24, color: MENU_COLORS.highlight, align: 'right' });

      // The kind line: < HEALS >
      const kind = ITEM_KINDS[this.kind];
      const kx = COL[0].x + 4;
      const ky = MENU.y + 74;
      drawText(ctx, promptName('swap'), kx, ky + 2, { size: 20, color: MENU_COLORS.dim });
      drawText(ctx, kind, kx + 22, ky, { size: 26, color: MENU_COLORS.highlight });
      drawText(ctx, promptName('swapB'), kx + 30 + textWidth(ctx, kind, 26), ky + 2, { size: 20, color: MENU_COLORS.dim });

      // The two columns.
      ctx.fillStyle = MENU_COLORS.divider;
      ctx.fillRect(COL[1].x - 14, ROWS_Y - 28, 2, ROWS * ROW_H + 26);
      for (let side = 0; side < 2; side++) this.drawColumn(ctx, side);

      // Under the lists: the action bar, a note, or what the row is.
      const row = this.current();
      const y = FOOTER_Y + 2;
      if (this.confirming) {
        const n = this.targets().reduce((sum, r) => sum + (this.ticked.size && pinned(r.id) ? 0 : r.count), 0);
        drawText(ctx, `Drop ${n === 1 ? 'it' : `all ${n}`} for good?   ${promptName('confirm')}: yes   ${promptName('cancel')}: no`, MENU.x + MENU.w / 2, y, { size: 24, color: MENU_COLORS.bad, align: 'center' });
      } else if (this.acting) {
        this.drawActionBar(ctx, y);
      } else if (this.noteLeft > 0) {
        drawText(ctx, this.note, MENU.x + MENU.w / 2, y, { size: 24, color: MENU_COLORS.highlight, align: 'center' });
      } else if (row) {
        // (16 Dec 2026) Ticked rows no longer hide the description of the row under the cursor.
        const item = ITEMS[row.id];
        const what = item.heal || ['calm', 'sp', 'guard'].includes(item.use) ? `: ${healLabel(row.id)}` : '';
        drawText(ctx, `${item.name}${what}`, MENU.x + MENU.w / 2, y, { size: 22, color: MENU_COLORS.description, align: 'center' });
      }
      if (this.ticked.size && !this.confirming && !this.acting) {
        const n = this.targets().reduce((sum, r) => sum + r.count, 0);
        drawText(ctx, `${this.ticked.size} ticked, ${n} item${n === 1 ? '' : 's'}.   SPACE: move or drop them`, MENU.x + MENU.w / 2, FOOTER_Y + 30, { size: 20, color: MENU_COLORS.highlight, align: 'center' });
      } else
      drawText(ctx, `1: store all but heals      2: fill up on heals`, MENU.x + MENU.w / 2, FOOTER_Y + 30, { size: 20, color: MENU_COLORS.calm, align: 'center' });
      drawControls(ctx, `${promptName('confirm')}: tick   SPACE: act   SHIFT: pin   LEFT/RIGHT: side`);
    });
  }

  drawColumn(ctx, side) {
    const { x, w } = COL[side];
    const active = side === this.side;
    drawText(ctx, SIDES[side].title, x + 4, ROWS_Y - 28, { size: 24, color: active ? MENU_COLORS.text : MENU_COLORS.dim });
    const rows = this.rows(side);
    if (!rows.length) {
      drawText(ctx, side === 0 ? 'Nothing here.' : 'Empty.', x + 26, ROWS_Y, { size: 22, color: MENU_COLORS.dim });
      return;
    }
    const cursor = Math.min(this.cursors[side], rows.length - 1);
    const first = Math.min(Math.max(0, cursor - Math.floor(ROWS / 2)), Math.max(0, rows.length - ROWS));
    const last = Math.min(rows.length, first + ROWS);
    if (active) {
      const at = glide(`storage:${side}`, x, ROWS_Y + (cursor - first) * ROW_H);
      ctx.fillStyle = 'rgba(255, 225, 77, 0.08)';
      ctx.fillRect(x + 2, at.y - 2, w, ROW_H - 2);
      ctx.drawImage(soulSprite(), at.x, at.y + 4);
    }
    for (let i = first; i < last; i++) {
      const row = rows[i];
      const y = ROWS_Y + (i - first) * ROW_H;
      const dim = !active;
      // The tick box (only on the side you're on).
      if (active) {
        ctx.strokeStyle = this.ticked.has(row.id) ? MENU_COLORS.highlight : MENU_COLORS.dim;
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 23, y + 6, 11, 11);
        if (this.ticked.has(row.id)) {
          ctx.fillStyle = MENU_COLORS.highlight;
          ctx.fillRect(x + 26, y + 9, 5, 5);
        }
      }
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha *= dim ? 0.5 : 1;
      ctx.drawImage(itemIcon(row.id), x + 40, y + 4, 16, 16);
      ctx.restore();
      const countText = String(row.count);
      const room = w - 62 - textWidth(ctx, countText, 22) - (pinned(row.id) ? 18 : 0) - 8;
      let name = ITEMS[row.id].name;
      if (textWidth(ctx, name, 22) > room) {
        while (name.length > 1 && textWidth(ctx, `${name}...`, 22) > room) name = name.slice(0, -1).trimEnd();
        name = `${name}...`;
      }
      const color = this.ticked.has(row.id) ? MENU_COLORS.highlight : dim ? MENU_COLORS.description : MENU_COLORS.text;
      drawText(ctx, name, x + 62, y, { size: 22, color });
      drawText(ctx, countText, x + w, y, { size: 22, color: MENU_COLORS.dim, align: 'right' });
      if (pinned(row.id)) drawPin(ctx, x + w - textWidth(ctx, countText, 22) - 16, y + 4);
    }
    ctx.fillStyle = MENU_COLORS.dim;
    if (first > 0) tri(ctx, x + w / 2, ROWS_Y - 6, -1);
    if (last < rows.length) tri(ctx, x + w / 2, ROWS_Y + ROWS * ROW_H + 2, 1);
  }

  drawActionBar(ctx, y) {
    let x = MENU.x + 60;
    drawText(ctx, this.ticked.size ? `${this.ticked.size} ticked` : '1 row', x, y + 2, { size: 22, color: MENU_COLORS.highlight });
    x += 110;
    ACTIONS.forEach((name, i) => {
      const label = i === 0 ? `${name} ${this.side === 0 ? '>' : '<'}` : name;
      const w = textWidth(ctx, label, 24) + 20;
      const on = i === this.option;
      ctx.strokeStyle = on ? MENU_COLORS.highlight : MENU_COLORS.divider;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, 28);
      drawText(ctx, label, x + 10, y + 1, { size: 24, color: name === 'DROP' ? MENU_COLORS.bad : on ? MENU_COLORS.highlight : MENU_COLORS.text });
      x += w + 12;
    });
  }
}

function drawPin(ctx, x, y) {
  ctx.fillStyle = MENU_COLORS.highlight;
  ctx.fillRect(x, y, 2, 14);
  ctx.fillRect(x + 2, y, 8, 6);
}
function tri(ctx, x, y, dir) {
  ctx.beginPath();
  ctx.moveTo(x - 6, y);
  ctx.lineTo(x + 6, y);
  ctx.lineTo(x, y + dir * 6);
  ctx.fill();
}
