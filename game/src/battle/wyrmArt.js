import { WYRM_ART } from '../data/art/cinderwyrmBattle.js';

// THE CINDERWYRM's pictures, unpacked (5 Dec 2026). The art file
// (src/data/art/cinderwyrmBattle.js) keeps every part of it as runs of palette
// numbers; this turns each into a small canvas, once, the first time the fight
// (or its backdrop) asks. After that nothing about the dragon is ever painted
// a pixel at a time: the stage only moves these pictures about.
//
//   const art = wyrmArt();
//   art.normal.head[pose][jaw]   -> { x, y, w, h, c }   (c is the canvas)
//
// x, y, w, h are in art pixels on the 160 x 82 plan; the stage draws them at
// double size, like the party.

let ART = null;

function unpack(pal, img) {
  const c = document.createElement('canvas');
  c.width = img.w;
  c.height = img.h;
  const ctx = c.getContext('2d');
  const data = ctx.createImageData(img.w, img.h);
  const px = new Uint32Array(data.data.buffer);
  const runs = atob(img.d);
  let at = 0;
  for (let i = 0; i < runs.length; i += 3) {
    const n = runs.charCodeAt(i);
    const col = pal[runs.charCodeAt(i + 1) | (runs.charCodeAt(i + 2) << 8)];
    if (col) px.fill(col, at, at + n);
    at += n;
  }
  ctx.putImageData(data, 0, 0);
  return { x: img.x, y: img.y, w: img.w, h: img.h, c };
}

function walk(pal, node) {
  if (Array.isArray(node)) return node.map((n) => walk(pal, n));
  if (node && typeof node === 'object') {
    if (typeof node.d === 'string') return unpack(pal, node);
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, walk(pal, v)]));
  }
  return node;
}

export function wyrmArt() {
  if (ART) return ART;
  // The palette as 32-bit pixels (0 is see-through).
  const pal = new Uint32Array(WYRM_ART.pal.length + 1);
  WYRM_ART.pal.forEach((hex, i) => {
    const n = parseInt(hex, 16);
    const r = (n >>> 24) & 255;
    const g = (n >>> 16) & 255;
    const b = (n >>> 8) & 255;
    const a = n & 255;
    pal[i + 1] = ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
  });
  ART = { plan: WYRM_ART.plan, normal: walk(pal, WYRM_ART.normal), final: walk(pal, WYRM_ART.final), glow: walk(pal, WYRM_ART.glow), back: unpack(pal, WYRM_ART.back), skies: WYRM_ART.skies.map((img) => unpack(pal, img)), climb: unpack(pal, WYRM_ART.climb) };
  return ART;
}

// A picture gone white (a blow landing): made the first time it's wanted, then kept.
const WHITE = new Map();
export function whiteOf(pic) {
  let c = WHITE.get(pic);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = pic.w;
  c.height = pic.h;
  const ctx = c.getContext('2d');
  ctx.drawImage(pic.c, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = '#fff0d0';
  ctx.fillRect(0, 0, pic.w, pic.h);
  WHITE.set(pic, c);
  return c;
}

// Any canvas in one flat colour (a figure gone to a dark shape against the fire, or to light): made once, kept.
const TINTS = new Map();
export function tinted(canvas, color) {
  let by = TINTS.get(canvas);
  if (!by) TINTS.set(canvas, by = {});
  if (by[color]) return by[color];
  const c = document.createElement('canvas');
  c.width = canvas.width;
  c.height = canvas.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(canvas, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  by[color] = c;
  return c;
}
