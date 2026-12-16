// (draft, 27 Nov 2026) Ash with something worth having under it: a heap Ves can blow (ashRoad.js) with a purse
// buried under it, or a soft mound Bramble can dig (digging.js) with something waiting under it. Two tells, so it
// stands out from the plain ash round it:
//   - a corner of the thing itself pokes up out of the top of the ash (pokingOut: the thing's own picture, drawn
//     behind the heap's, so only the bit above the ash shows), and
//   - every couple of seconds a glint catches on it (drawGlint).

import { skillBonus } from '../characters/progress.js';

const cache = new Map();

// The first row of `canvas` with anything drawn in column x (or in any column, with x null).
function topAt(canvas, x = null) {
  const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
  for (let y = 0; y < canvas.height; y++) {
    for (let i = x === null ? 0 : x; i < (x === null ? canvas.width : x + 1); i++) {
      if (data[(y * canvas.width + i) * 4 + 3] > 0) return y;
    }
  }
  return canvas.height;
}

// The heap's picture with a corner of `item` sticking up out of it, a little right of the middle.
// `key` names the pair, for the cache.
export function pokingOut(base, item, key) {
  if (!base || !item) return null;
  if (cache.has(key)) return cache.get(key);
  const cropW = Math.max(3, Math.min(7, Math.ceil(item.width * 0.5)));
  const cropH = Math.max(3, Math.min(6, item.height));
  const itemTop = Math.min(topAt(item), item.height - cropH);
  const col = Math.min(base.width - 2, Math.round(base.width * 0.62));
  const surface = topAt(base, col);
  // Three pixels of it stand up above the ash's outline, and two more lie over the top of the heap, half sunk.
  const show = 3;
  const sunk = Math.min(2, cropH - show);
  const extra = Math.max(0, show - surface);
  const canvas = document.createElement('canvas');
  canvas.width = base.width;
  canvas.height = base.height + extra;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const x = Math.max(0, Math.min(base.width - cropW, col - Math.floor(cropW / 2)));
  const y = surface + extra - show;
  ctx.drawImage(base, 0, extra);
  // (Its top middle: the neck of a purse, the lid's edge of a box.)
  ctx.drawImage(item, Math.floor((item.width - cropW) / 2), itemTop, cropW, show + sunk, x, y + 1, cropW, show + sunk);
  // A lip of ash over its bottom row, so it sits in the heap rather than on it.
  ctx.fillStyle = '#b2aea6';
  ctx.fillRect(x, y + show + sunk, cropW, 1);
  const out = { canvas, glintX: x + cropW - 2, glintY: y + 2 };
  cache.set(key, out);
  return out;
}

// A four-pointed glint at (x, y) on the screen, catching the light for a moment every couple of seconds.
// (draft, 6 Dec 2026) GLINT CATCHER (the hero's field move, `glintRange`): it catches twice as often, and its
// arms reach a pixel further, so buried things are easier to spot across a room.
export function drawGlint(ctx, x, y, time, seed = 0) {
  const keen = skillBonus('glintRange') > 0;
  const period = keen ? 1.1 : 2.2;
  const phase = ((time + seed * 0.37) % period) / period;
  if (phase > 0.28) return;
  const k = Math.sin((phase / 0.28) * Math.PI);
  const px = Math.round(x);
  const py = Math.round(y);
  ctx.save();
  ctx.fillStyle = '#fff8d8';
  ctx.globalAlpha = Math.min(1, 0.4 + k);
  ctx.fillRect(px, py, 1, 1);
  const arm = Math.round(k * (keen ? 3.4 : 2.4));
  ctx.globalAlpha = 0.75 * k;
  for (let i = 1; i <= arm; i++) {
    ctx.fillRect(px - i, py, 1, 1);
    ctx.fillRect(px + i, py, 1, 1);
    ctx.fillRect(px, py - i, 1, 1);
    ctx.fillRect(px, py + i, 1, 1);
  }
  ctx.restore();
}
