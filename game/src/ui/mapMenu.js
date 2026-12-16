import { inUiSpace } from '../engine/screen.js';
import { sfx } from '../audio/music.js';
import { AREA_NAMES } from '../data/areas.js';
import { HERO_ANIMATIONS } from '../characters/hero.js';
import { areaLayout, visitedAreas, visitedRooms, mapAreaOf, isSecretRoom } from '../data/areaMap.js';
import { roomForChapter } from '../overworld/chapterRooms.js';
import { drawMenuFrame, drawControls, MENU, FOOTER_Y, MENU_COLORS } from './menuFrame.js';
import { drawText, textWidth } from './text.js';
import { opening } from './uiMotion.js';
import { skillBonus } from '../characters/progress.js';
import { WORLD_STATE } from '../state/saveGame.js';

// MAP (draft): the area you're in, sketched in ink on a sheet of paper, the
// way someone walking it would draw it. The layout comes from the rooms'
// doors (src/data/areaMap.js). Rooms you've been in are drawn in, in their
// real shapes; a doorway you haven't been through is a pencilled stub; the
// room you're in is washed in yellow with you standing in it. Save points,
// shops and green updrafts are marked. Left and Right look round a map too
// big for the sheet, and at its edge (or when it all fits) turn to the other
// areas you've been to. X closes.

const SHEET = { x: MENU.x + 20, y: MENU.y + 76, w: MENU.w - 40, h: FOOTER_Y - 14 - (MENU.y + 76) };
const PAD = 14;
const PAN_SPEED = 220;
const INK = {
  paper: '#e9dcb6',
  paperDark: '#d6c497',
  grain: '#cdb98b',
  edge: '#a8925f',
  ink: '#3d2a1c',
  inkSoft: '#7a6142',
  pencil: '#9b8763',
  room: '#f6eed6',
  here: '#f5d36a',
  water: '#a7bdb2',
  shade: '#c6b083',
  save: '#d9a21b',
  shop: '#b5532e',
  draft: '#3f9a52',
  chest: '#c07a2c',
};

// The marks, as tiny pictures: a star, a coin purse, a curl of wind.
const MARK_ART = {
  save: ['..#..', '.###.', '#####', '.###.', '.#.#.'],
  shop: ['.#.#.', '..#..', '.###.', '#####', '.###.'],
  draft: ['.##..', '#..#.', '#.##.', '#....', '.###.'],
  chest: ['.###.', '#####', '##.##', '#####', '#####'],
};

// (draft, 6 Dec 2026) MAP SENSE (the hero's field move, `mapChests`): a room you've been in that still holds a
// chest you haven't opened gets a little chest drawn in its middle. Only chests that are simply there (not ones
// that only turn up after something happens), so it reminds you without giving a secret away.
function roomHasUnopenedChest(room) {
  const taken = WORLD_STATE.taken ?? [];
  return (room.props ?? []).some((prop) => /chest/.test(prop.sprite ?? '') && !prop.storage && (prop.gives || prop.gold)
    && !prop.after && !prop.afterAll && !prop.afterBeaten && !prop.join
    && !taken.includes(`${room.id}:${prop.sprite}:${prop.x},${prop.y}`));
}

function seeded(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

let sheetCanvas = null;
// The paper: a warm sheet with a slightly torn edge and a little grain, made once.
function sheet() {
  if (sheetCanvas) return sheetCanvas;
  const { w, h } = SHEET;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = INK.paper;
  g.fillRect(0, 0, w, h);
  // Grain, and a darker wash towards the corners.
  for (let i = 0; i < (w * h) / 30; i++) {
    g.fillStyle = seeded(i * 3.1) < 0.5 ? INK.grain : INK.paperDark;
    g.fillRect(Math.floor(seeded(i) * w), Math.floor(seeded(i + 0.5) * h), 1, 1);
  }
  const shade = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.7);
  shade.addColorStop(0, 'rgba(120, 90, 40, 0)');
  shade.addColorStop(1, 'rgba(120, 90, 40, 0.28)');
  g.fillStyle = shade;
  g.fillRect(0, 0, w, h);
  // The torn edge: nibbles out of each side, and a darker rim inside them.
  g.globalCompositeOperation = 'destination-out';
  for (let x = 0; x < w; x++) {
    const top = Math.floor(seeded(x * 1.7) * 3);
    const bottom = Math.floor(seeded(x * 2.3 + 9) * 3);
    g.fillRect(x, 0, 1, top);
    g.fillRect(x, h - bottom, 1, bottom);
  }
  for (let y = 0; y < h; y++) {
    const l = Math.floor(seeded(y * 1.9 + 4) * 3);
    const r = Math.floor(seeded(y * 2.9 + 7) * 3);
    g.fillRect(0, y, l, 1);
    g.fillRect(w - r, y, r, 1);
  }
  g.globalCompositeOperation = 'source-atop';
  g.strokeStyle = 'rgba(110, 80, 40, 0.35)';
  g.lineWidth = 3;
  g.strokeRect(1.5, 1.5, w - 3, h - 3);
  sheetCanvas = c;
  return c;
}

// A room drawn in ink at `scale` pixels a tile: its floor in, its walls left
// as paper with an inked line where they meet the floor, a shadow under the
// line, and its water washed in.
const roomCanvases = new Map();
function roomPicture(id, mask, scale, here) {
  const key = `${id}|${scale.toFixed(3)}|${here ? 1 : 0}`;
  if (roomCanvases.has(key)) return roomCanvases.get(key);
  if (roomCanvases.size > 400) roomCanvases.clear();
  const { w, h, cells } = mask;
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * scale) + 1;
  c.height = Math.ceil(h * scale) + 1;
  // A tile's cell, at a scale that needn't be whole: its edges rounded to the pixel.
  const cell = (x, y) => {
    const x0 = Math.round(x * scale);
    const y0 = Math.round(y * scale);
    return [x0, y0, Math.max(1, Math.round((x + 1) * scale) - x0), Math.max(1, Math.round((y + 1) * scale) - y0)];
  };
  const g = c.getContext('2d');
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : cells[y * w + x]);
  // How many of a tile's eight neighbours are floor or water.
  const openNear = (x, y) => {
    let n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && at(x + dx, y + dy)) n++;
    return n;
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const kind = at(x, y);
      if (kind === 1) g.fillStyle = here ? INK.here : INK.room;
      else if (kind === 2) g.fillStyle = INK.water;
      else {
        // A wall gets the pen where it meets the floor; a lone rock or tree
        // out on the floor is only a pencil dot, so the rooms don't look spotty.
        const n = openNear(x, y);
        if (!n) continue;
        g.fillStyle = n >= 5 ? (here ? '#d9b14a' : INK.shade) : INK.ink;
      }
      g.fillRect(...cell(x, y));
    }
  }
  // The pen's shadow: a line of darker paper just inside the floor, under its top and left walls.
  if (scale >= 2) {
    g.fillStyle = here ? 'rgba(170, 120, 20, 0.35)' : 'rgba(150, 120, 70, 0.35)';
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (at(x, y) !== 1) continue;
        const [cx, cy, cw, ch] = cell(x, y);
        if (!at(x, y - 1)) g.fillRect(cx, cy, cw, 1);
        if (!at(x - 1, y)) g.fillRect(cx, cy, 1, ch);
      }
    }
  }
  roomCanvases.set(key, c);
  return c;
}

const markCanvases = new Map();
function markPicture(kind) {
  if (markCanvases.has(kind)) return markCanvases.get(kind);
  const rows = MARK_ART[kind];
  const c = document.createElement('canvas');
  c.width = rows[0].length + 2;
  c.height = rows.length + 2;
  const g = c.getContext('2d');
  // An ink outline round the mark, so it reads on the paper and on a room.
  g.fillStyle = INK.ink;
  rows.forEach((row, y) => [...row].forEach((p, x) => {
    if (p === '#') for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2]]) g.fillRect(x + dx, y + dy, 1, 1);
  }));
  g.fillStyle = INK[kind];
  rows.forEach((row, y) => [...row].forEach((p, x) => { if (p === '#') g.fillRect(x + 1, y + 1, 1, 1); }));
  markCanvases.set(kind, c);
  return c;
}

export class MapMenu {
  constructor() {
    this.isOpen = false;
    this.room = null;
    this.spot = null;
    this.area = null;
    this.cam = { x: 0, y: 0 };
  }

  // `room` is the room you're in (its data); `spot` where you stand in it, in tiles.
  open(room = null, spot = null) {
    this.isOpen = true;
    this.overview = false;
    this.room = room ? roomForChapter(room) : null;
    this.spot = spot;
    const areas = this.areas();
    this.area = mapAreaOf(this.room) ?? areas[areas.length - 1] ?? null;
    this.focus();
  }

  // The areas you can turn to: every one you've been in, with the one you're in.
  areas() {
    const list = visitedAreas();
    const here = mapAreaOf(this.room);
    if (here && !list.includes(here)) list.push(here);
    return list;
  }

  // What's drawn: the rooms of the area you've been in, and how big a tile is.
  view() {
    const layout = areaLayout(this.area);
    const seen = new Set(visitedRooms());
    if (this.room) seen.add(this.room.id);
    const shown = Object.keys(layout.boxes).filter((id) => seen.has(id));
    const boxes = shown.map((id) => layout.boxes[id]);
    const stub = 6;
    const bounds = boxes.length
      ? {
        x0: Math.min(...boxes.map((b) => b.x)) - stub, y0: Math.min(...boxes.map((b) => b.y)) - stub,
        x1: Math.max(...boxes.map((b) => b.x + b.w)) + stub, y1: Math.max(...boxes.map((b) => b.y + b.h)) + stub,
      }
      : { x0: 0, y0: 0, x1: 1, y1: 1 };
    const bw = bounds.x1 - bounds.x0;
    const bh = bounds.y1 - bounds.y0;
    const room = { w: SHEET.w - PAD * 2, h: SHEET.h - PAD * 2 };
    // Close up, a tile is 2 to 4 pixels and a big area pans; Z steps back to see all of it at once.
    const fit = Math.min(room.w / bw, room.h / bh);
    const scale = this.overview ? Math.max(0.4, Math.min(4, fit)) : Math.max(2, Math.min(4, fit));
    return { layout, seen, shown, bounds, scale, room, zooms: fit < 2 };
  }

  // Look first at the room you're in (or the middle of the area).
  focus() {
    if (!this.area) return;
    const { layout, bounds } = this.view();
    // Another area: the room of it you came to last.
    const last = visitedRooms().filter((id) => layout.boxes[id]).pop();
    const here = this.room && layout.boxes[this.room.id];
    const box = here ?? (last && layout.boxes[last]);
    const spot = here ? this.spot : null;
    this.cam = box ? { x: box.x + (spot?.x ?? box.w / 2), y: box.y + (spot?.y ?? box.h / 2) } : { x: (bounds.x0 + bounds.x1) / 2, y: (bounds.y0 + bounds.y1) / 2 };
    this.clampCam();
  }

  // How far the view can look each way: the map's middle if it fits.
  limits() {
    const { bounds, scale, room } = this.view();
    const halfW = room.w / scale / 2;
    const halfH = room.h / scale / 2;
    const fitsX = bounds.x1 - bounds.x0 <= halfW * 2;
    const fitsY = bounds.y1 - bounds.y0 <= halfH * 2;
    return {
      fitsX, fitsY, scale,
      minX: fitsX ? (bounds.x0 + bounds.x1) / 2 : bounds.x0 + halfW,
      maxX: fitsX ? (bounds.x0 + bounds.x1) / 2 : bounds.x1 - halfW,
      minY: fitsY ? (bounds.y0 + bounds.y1) / 2 : bounds.y0 + halfH,
      maxY: fitsY ? (bounds.y0 + bounds.y1) / 2 : bounds.y1 - halfH,
    };
  }

  clampCam() {
    const l = this.limits();
    this.cam.x = Math.min(l.maxX, Math.max(l.minX, this.cam.x));
    this.cam.y = Math.min(l.maxY, Math.max(l.minY, this.cam.y));
    return l;
  }

  turn(step) {
    const areas = this.areas();
    const at = areas.indexOf(this.area);
    const next = at + step;
    if (next < 0 || next >= areas.length) return false;
    this.area = areas[next];
    sfx('page');
    this.focus();
    return true;
  }

  update(input) {
    if (input.wasPressed('cancel') || input.wasPressed('menu')) {
      sfx('back');
      this.isOpen = false;
      return;
    }
    if (!this.area) return;
    // Z: the whole area at once, or back to close up (only when it doesn't all fit close up).
    if (input.wasPressed('confirm') && this.view().zooms) {
      this.overview = !this.overview;
      sfx('select');
      this.clampCam();
      return;
    }
    const l = this.limits();
    const edge = 0.01;
    // A fresh press at the edge (or on a map that fits) turns to the next area.
    if (input.wasPressed('left') && (l.fitsX || this.cam.x <= l.minX + edge) && this.turn(-1)) return;
    if (input.wasPressed('right') && (l.fitsX || this.cam.x >= l.maxX - edge) && this.turn(1)) return;
    const step = PAN_SPEED / 60 / l.scale;
    if (input.isDown('left')) this.cam.x -= step;
    if (input.isDown('right')) this.cam.x += step;
    if (input.isDown('up')) this.cam.y -= step;
    if (input.isDown('down')) this.cam.y += step;
    this.clampCam();
  }

  draw(ctx) {
    if (!this.isOpen) return;
    inUiSpace(ctx, () => {
      const areas = this.areas();
      const name = this.area ? AREA_NAMES[this.area] ?? this.area.toUpperCase() : '';
      drawMenuFrame(ctx, 'MAP', '', { split: false });
      this.drawTitle(ctx, name, areas);
      if (this.area) this.drawMap(ctx);
      this.drawLegend(ctx);
      const l = this.area ? this.limits() : { fitsX: true, fitsY: true };
      // On a map too big for the sheet the arrows look round it (and turn to
      // the other places at its edges, as the arrows by the name show).
      const pans = !(l.fitsX && l.fitsY);
      const parts = [
        pans ? 'Arrows: look' : areas.length > 1 ? 'Left/Right: places' : '',
        this.area && this.view().zooms ? (this.overview ? 'Z: close up' : 'Z: whole map') : '',
        'X: close',
      ];
      drawControls(ctx, parts.filter(Boolean).join('     '));
    });
  }

  // The area's name in the header, with arrows when there are others to turn to.
  drawTitle(ctx, name, areas) {
    const at = areas.indexOf(this.area);
    const right = MENU.x + MENU.w - 24;
    const size = textWidth(ctx, name, 28) > 330 ? 22 : 28;
    const w = textWidth(ctx, name, size);
    const hasNext = at >= 0 && at < areas.length - 1;
    const hasPrev = at > 0;
    const textRight = right - (areas.length > 1 ? 18 : 0);
    drawText(ctx, name, textRight, MENU.y + 24 + (28 - size) / 2, { size, color: MENU_COLORS.highlight, align: 'right' });
    if (areas.length > 1) {
      const y = MENU.y + 38;
      ctx.fillStyle = hasNext ? MENU_COLORS.highlight : MENU_COLORS.divider;
      ctx.beginPath();
      ctx.moveTo(right, y);
      ctx.lineTo(right - 9, y - 7);
      ctx.lineTo(right - 9, y + 7);
      ctx.fill();
      const lx = textRight - w - 10;
      ctx.fillStyle = hasPrev ? MENU_COLORS.highlight : MENU_COLORS.divider;
      ctx.beginPath();
      ctx.moveTo(lx - 9, y);
      ctx.lineTo(lx, y - 7);
      ctx.lineTo(lx, y + 7);
      ctx.fill();
    }
  }

  drawMap(ctx) {
    const { layout, seen, shown, scale } = this.view();
    // A new page eases in from the side it was turned to.
    const ease = opening(`map:${this.area}`, 160);
    ctx.save();
    ctx.globalAlpha *= 0.4 + 0.6 * ease;
    ctx.drawImage(sheet(), SHEET.x, SHEET.y);
    ctx.beginPath();
    ctx.rect(SHEET.x + 3, SHEET.y + 3, SHEET.w - 6, SHEET.h - 6);
    ctx.clip();
    const cx = SHEET.x + SHEET.w / 2;
    const cy = SHEET.y + SHEET.h / 2;
    const sx = (x) => Math.round(cx + (x - this.cam.x) * scale);
    const sy = (y) => Math.round(cy + (y - this.cam.y) * scale);
    const line = Math.max(1, Math.round(scale * 0.75));

    // The paths between rooms you've been in: out of one doorway, across, into the other.
    ctx.fillStyle = INK.ink;
    for (const link of layout.links) {
      if (!seen.has(link.a) || !seen.has(link.b)) continue;
      this.path(ctx, link, sx, sy, line);
    }
    // Doorways you haven't been through: pencilled stubs. Ways out of the
    // area get a little arrow. Secret rooms aren't hinted at.
    for (const exit of layout.exits) {
      if (!seen.has(exit.room)) continue;
      if (exit.inside && seen.has(exit.to)) continue;
      const target = layout.rooms[exit.to];
      if (exit.inside && isSecretRoom(target)) continue;
      if (!exit.inside && isSecretRoom({ id: exit.to })) continue;
      this.stub(ctx, exit, sx, sy, scale, !exit.inside);
    }

    // The rooms, with the one you're in washed yellow.
    const hereId = this.room?.id;
    for (const id of shown) {
      if (isSecretRoom(layout.rooms[id]) && !seen.has(id)) continue;
      const box = layout.boxes[id];
      const picture = roomPicture(id, layout.masks[id], scale, id === hereId);
      ctx.drawImage(picture, sx(box.x), sy(box.y));
    }

    // Save points, shops and updrafts in the rooms you've been in.
    for (const mark of layout.marks) {
      if (!seen.has(mark.room)) continue;
      const art = markPicture(mark.kind);
      ctx.drawImage(art, sx(mark.x) - Math.floor(art.width / 2), sy(mark.y) - Math.floor(art.height / 2));
    }

    // Map Sense: a chest in the middle of each room you've been in that still has one unopened.
    if (skillBonus('mapChests')) {
      const art = markPicture('chest');
      for (const id of shown) {
        if (!roomHasUnopenedChest(layout.rooms[id])) continue;
        const box = layout.boxes[id];
        ctx.drawImage(art, sx(box.x + box.w / 2) - Math.floor(art.width / 2), sy(box.y + box.h / 2) - Math.floor(art.height / 2));
      }
    }

    // You, standing where you are: your head, bobbing, with a ring that blinks round it.
    if (hereId && layout.boxes[hereId] && mapAreaOf(this.room) === this.area) {
      const box = layout.boxes[hereId];
      const px = sx(box.x + (this.spot?.x ?? box.w / 2));
      const py = sy(box.y + (this.spot?.y ?? box.h / 2));
      const t = performance.now();
      const on = Math.floor(t / 420) % 2 === 0;
      ctx.strokeStyle = on ? '#e2402a' : 'rgba(226, 64, 42, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px + 0.5, py + 0.5, 9 + (on ? 0 : 2), 0, Math.PI * 2);
      ctx.stroke();
      const face = HERO_ANIMATIONS.down[0];
      const fh = 10;
      const lift = on ? 0 : 1;
      ctx.drawImage(face, 0, 0, face.width, fh, px - Math.floor(face.width / 2), py - Math.floor(fh / 2) - lift, face.width, fh);
    }
    ctx.restore();

    this.drawCompass(ctx);
  }

  // An inked path from one doorway to another: straight out of each, with a bend between.
  path(ctx, link, sx, sy, line) {
    const out = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
    const a = link.from;
    const b = link.to;
    const reach = 1.5;
    const a2 = { x: a.x + out[link.fromSide][0] * reach, y: a.y + out[link.fromSide][1] * reach };
    const b2 = { x: b.x + out[link.toSide][0] * reach, y: b.y + out[link.toSide][1] * reach };
    const points = [a, a2];
    if (Math.abs(a2.x - b2.x) > 0.5 && Math.abs(a2.y - b2.y) > 0.5) {
      // Bend once, the way the first doorway faces.
      points.push(link.fromSide === 'left' || link.fromSide === 'right' ? { x: b2.x, y: a2.y } : { x: a2.x, y: b2.y });
    }
    points.push(b2, b);
    for (let i = 0; i < points.length - 1; i++) {
      const p = points[i];
      const q = points[i + 1];
      const x0 = Math.min(sx(p.x), sx(q.x));
      const y0 = Math.min(sy(p.y), sy(q.y));
      const x1 = Math.max(sx(p.x), sx(q.x));
      const y1 = Math.max(sy(p.y), sy(q.y));
      ctx.fillRect(x0 - Math.floor(line / 2), y0 - Math.floor(line / 2), x1 - x0 + line, y1 - y0 + line);
    }
  }

  // A short pencilled dash out of a doorway: dotted, with an arrowhead for a way out of the area.
  stub(ctx, exit, sx, sy, scale, away) {
    const out = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[exit.side];
    const length = Math.max(8, Math.round(4 * scale));
    const x = sx(exit.at.x);
    const y = sy(exit.at.y);
    ctx.fillStyle = away ? INK.inkSoft : INK.pencil;
    for (let i = 1; i <= length; i++) {
      if (i % 3 === 0) continue;
      ctx.fillRect(x + out[0] * i, y + out[1] * i, 1 + (out[1] ? 1 : 0), 1 + (out[0] ? 1 : 0));
    }
    if (away) {
      const tx = x + out[0] * (length + 3);
      const ty = y + out[1] * (length + 3);
      ctx.beginPath();
      ctx.moveTo(tx + out[0] * 3, ty + out[1] * 3);
      ctx.lineTo(tx - out[0] * 2 + out[1] * 4, ty - out[1] * 2 + out[0] * 4);
      ctx.lineTo(tx - out[0] * 2 - out[1] * 4, ty - out[1] * 2 - out[0] * 4);
      ctx.fill();
    }
  }

  // A little compass rose in the sheet's corner.
  drawCompass(ctx) {
    const x = SHEET.x + SHEET.w - 26;
    const y = SHEET.y + 36;
    ctx.fillStyle = INK.inkSoft;
    ctx.fillRect(x - 1, y - 12, 2, 24);
    ctx.fillRect(x - 12, y - 1, 24, 2);
    ctx.fillStyle = INK.ink;
    ctx.beginPath();
    ctx.moveTo(x, y - 14);
    ctx.lineTo(x - 4, y - 3);
    ctx.lineTo(x + 4, y - 3);
    ctx.fill();
    drawText(ctx, 'N', x, y - 31, { size: 16, color: INK.ink, align: 'center' });
  }

  // What the marks mean, under the sheet.
  drawLegend(ctx) {
    const y = FOOTER_Y + 4;
    const items = [['save', 'SAVE'], ['shop', 'SHOP'], ['draft', 'UPDRAFT']];
    // (Map Sense adds the chest, a little closer together so it all fits.)
    const chests = skillBonus('mapChests') > 0;
    if (chests) items.push(['chest', 'CHEST']);
    const gap = chests ? 18 : 28;
    let x = MENU.x + 40;
    // You.
    ctx.strokeStyle = '#e2402a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 4, y + 11, 6, 0, Math.PI * 2);
    ctx.stroke();
    drawText(ctx, 'YOU', x + 16, y, { size: 22, color: MENU_COLORS.description });
    x += 16 + textWidth(ctx, 'YOU', 22) + gap;
    for (const [kind, label] of items) {
      const art = markPicture(kind);
      ctx.drawImage(art, x, y + 4, art.width * 2, art.height * 2);
      drawText(ctx, label, x + art.width * 2 + 8, y, { size: 22, color: MENU_COLORS.description });
      x += art.width * 2 + 8 + textWidth(ctx, label, 22) + gap;
    }
  }
}
