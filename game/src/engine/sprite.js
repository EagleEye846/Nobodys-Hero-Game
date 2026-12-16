// Builds a sprite from rows of characters, where each character is looked up in
// the palette. Characters missing from the palette (like '.') are transparent.
// This lets us keep placeholder pixel art in code until real PNGs exist in assets/.
// (12 Dec 2026) Written straight into the canvas's pixels instead of one fillRect a pixel: the big bosses have
// hundreds of frames and this was a good share of the time they took to build. Each colour's text is read once
// and kept (by its text, so a palette changed later still draws right).
const RGBA = new Map();
const SAME = [0, 0, 0, 255];
let probe = null;
// '#rgb', '#rgba', '#rrggbb', '#rrggbbaa', 'rgb(...)' and 'rgba(...)' are read here; anything else (a colour
// name) by the browser, once.
function parseColor(color) {
  if (typeof color !== 'string') return null;
  const s = color.trim();
  if (s[0] === '#') {
    const h = s.slice(1);
    if (h.length === 3 || h.length === 4) {
      const v = [...h].map((d) => parseInt(d + d, 16));
      return [v[0], v[1], v[2], h.length === 4 ? v[3] : 255];
    }
    if (h.length === 6 || h.length === 8) {
      const v = [0, 2, 4, 6].map((i) => parseInt(h.slice(i, i + 2), 16));
      return [v[0], v[1], v[2], h.length === 8 ? v[3] : 255];
    }
  }
  const m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/i);
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return [Math.round(+m[1]), Math.round(+m[2]), Math.round(+m[3]), Math.round(Math.max(0, Math.min(1, a)) * 255)];
  }
  probe ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = '#010203';
  probe.fillStyle = s;
  // (not a colour at all: the old one-pixel-at-a-time drawing kept the last colour it drew, so do the same)
  if (probe.fillStyle === '#010203' && !/^#010203$/i.test(s)) return SAME;
  probe.fillRect(0, 0, 1, 1);
  const d = probe.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2], d[3]];
}
const rgbaFor = (color) => {
  let c = RGBA.get(color);
  if (c === undefined) { c = parseColor(color); RGBA.set(color, c); }
  return c;
};

export function makeSprite(rows, palette) {
  const canvas = document.createElement('canvas');
  const w = rows[0].length;
  const h = rows.length;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(w, h);
  const px = img.data;
  let last = SAME;
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    // (a row with characters outside the basic set is walked by character, as before)
    const chars = typeof row === 'string' && /[\uD800-\uDFFF]/.test(row) ? [...row] : row;
    const n = Math.min(chars.length, w);
    for (let x = 0; x < n; x++) {
      const color = palette[chars[x]];
      if (!color) continue;
      let c = rgbaFor(color);
      if (!c) continue;
      if (c === SAME) c = last;
      else last = c;
      const i = (y * w + x) * 4;
      px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = c[3];
    }
  }
  ctx.putImageData(img, 0, 0);
  // (draft, 12 Dec 2026) Small sprites (characters) keep their pixels, so code that reworks a frame (gustFlutter.js)
  // never has to read it back off the GPU, which cost a visible hitch the first time the wind blew in a room.
  if (w <= 48 && h <= 48) SPRITE_PIXELS.set(canvas, img);
  return canvas;
}
const SPRITE_PIXELS = new WeakMap();
// The pixels a small sprite was made from (an ImageData), or null.
export const spritePixels = (canvas) => SPRITE_PIXELS.get(canvas) ?? null;

export function flipHorizontal(sprite) {
  const canvas = document.createElement('canvas');
  canvas.width = sprite.width;
  canvas.height = sprite.height;

  const ctx = canvas.getContext('2d');
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(sprite, 0, 0);

  return canvas;
}
