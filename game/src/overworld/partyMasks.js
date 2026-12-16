// The party's festival masks, worn over their own frames in the parade (designs: src/data/art/festivalMasks.js).
// (draft, 15 Dec 2026)
//
// On while the scene flags say so: `fn_masks_on` (set in fn_14 as the dust sheets come off, src/data/scenes/festivalE.js)
// and not yet `fn_masks_off` (2.39 in fn_17), and only if the mask-maker fitted them (`fn_masks_fitted`, fn_12).
//
// Nothing is drawn separately: each frame is copied once with the mask painted onto the face (found from the frame's
// skin and eyes, the way blink.js finds eyes), so the mask moves with every step frame, bob, squash and glance. From
// behind (no eyes showing) the mask's cord is tied across the back of the head instead. Masked faces don't blink.
//
//   wearingMask(who)            whether `who` ('hero', 'bramble', 'vesper') has a mask on just now
//   maskFrame(image, who)       `image` with `who`'s mask on (or `image` as it is, if there's no face to put it on)
//   partyFace(image, body, who) what player.js / follower.js draw: the masked frame, or the blinking one as before
//   forceMasks(on)              a check page can turn them on regardless of the flags

import { WORLD_STATE } from '../state/saveGame.js';
import { PARTY_MASKS } from '../data/art/festivalMasks.js';
import { blinkFrame } from './blink.js';

const EYES = new Set([0x120c1c, 0x1b1428]);
// The party's skin, with Bramble's cheeks and Ves's blush (so the whole face is covered).
const SKIN = new Set([0xf1c49a, 0xf2d6b0, 0xd0906a, 0xf0a8a0]);

let forced = false;
export function forceMasks(on) {
  forced = on;
}

export function wearingMask(who) {
  if (!PARTY_MASKS[who]) return false;
  if (forced) return true;
  const seen = WORLD_STATE.seenScenes;
  return !!seen && seen.includes('fn_masks_on') && !seen.includes('fn_masks_off') && seen.includes('fn_masks_fitted');
}

export function partyFace(image, body, who) {
  return wearingMask(who) ? maskFrame(image, who) : blinkFrame(image, body);
}

const made = new WeakMap();

export function maskFrame(image, who) {
  const mask = PARTY_MASKS[who];
  if (!image || !mask) return image;
  let byWho = made.get(image);
  if (!byWho) made.set(image, (byWho = {}));
  if (!(who in byWho)) {
    let out = null;
    try {
      out = paint(image, mask);
    } catch {
      out = null;
    }
    byWho[who] = out;
  }
  return byWho[who] ?? image;
}

const hex = (s) => parseInt(s.slice(1), 16);

function paint(image, mask) {
  const w = image.width;
  const h = image.height;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, w, h);
  const d = pixels.data;
  const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
  const solid = (x, y) => inside(x, y) && d[(y * w + x) * 4 + 3] >= 200;
  const rgb = (x, y) => (!solid(x, y) ? -1 : (d[(y * w + x) * 4] << 16) | (d[(y * w + x) * 4 + 1] << 8) | d[(y * w + x) * 4 + 2]);
  const set = (x, y, colour) => {
    if (!solid(x, y)) return;
    const i = (y * w + x) * 4;
    d[i] = (colour >> 16) & 255;
    d[i + 1] = (colour >> 8) & 255;
    d[i + 2] = colour & 255;
  };
  const top = Math.ceil(h * 0.6);
  const isEye = (x, y) => EYES.has(rgb(x, y)) && SKIN.has(rgb(x - 1, y)) && SKIN.has(rgb(x + 1, y));
  const eyes = [];
  for (let y = 0; y < top; y++) for (let x = 1; x < w - 1; x++) if (isEye(x, y)) eyes.push([x, y]);
  if (eyes.length > 6) return null;

  if (!eyes.length) return tieCord(mask, w, h, rgb, set, ctx, pixels) ? canvas : null;

  // The face: skin joined to the eyes (four ways), in the top of the frame.
  const face = new Set();
  const key = (x, y) => y * w + x;
  const queue = [...eyes];
  for (const [x, y] of eyes) face.add(key(x, y));
  while (queue.length) {
    const [x, y] = queue.pop();
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      if (ny >= top || face.has(key(nx, ny))) continue;
      const c = rgb(nx, ny);
      if (SKIN.has(c) || (EYES.has(c) && isEye(nx, ny))) {
        face.add(key(nx, ny));
        queue.push([nx, ny]);
      }
    }
  }
  if (face.size > 60) return null;
  const eyeKeys = new Set(eyes.map(([x, y]) => key(x, y)));
  // Paper over the face, the lowest pixel of each column a shade darker; the eyes stay dark (the holes).
  const base = hex(mask.base);
  const shade = hex(mask.shade);
  let minX = w;
  let maxX = -1;
  for (const k of face) {
    if (eyeKeys.has(k)) continue;
    const x = k % w;
    const y = Math.floor(k / w);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    set(x, y, face.has(key(x, y + 1)) ? base : shade);
  }
  // Front or side: two eyes apart, or one.
  const xs = eyes.map(([x]) => x);
  const front = Math.max(...xs) - Math.min(...xs) >= 2;
  const anchor = eyes.slice().sort((a, b) => a[1] - b[1] || a[0] - b[0])[0];
  if (front) {
    const left = eyes.filter(([x]) => x === Math.min(...xs)).sort((a, b) => a[1] - b[1])[0];
    for (const [dx, dy, c] of mask.front) set(left[0] + dx, left[1] + dy, hex(mask.colours[c]));
  } else {
    // Facing left if the eye is in the front (left) half of the face.
    const dir = anchor[0] <= (minX + maxX) / 2 ? 1 : -1;
    for (const [dx, dy, c] of mask.side) set(anchor[0] + dx * dir, anchor[1] + dy, hex(mask.colours[c]));
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}

// From behind: the cord across the back of the head, `cordRow` rows below the first row of hair, knotted in the middle.
function tieCord(mask, w, h, rgb, set, ctx, pixels) {
  const hair = new Set(mask.hair.map(hex));
  let first = -1;
  for (let y = 0; y < Math.ceil(h * 0.5) && first < 0; y++) for (let x = 0; x < w; x++) if (hair.has(rgb(x, y))) { first = y; break; }
  if (first < 0) return false;
  const y = first + mask.cordRow;
  const row = [];
  for (let x = 0; x < w; x++) if (hair.has(rgb(x, y))) row.push(x);
  if (row.length < 4) return false;
  const a = Math.min(...row);
  const b = Math.max(...row);
  // (Only across the run of hair, not out onto an axe or a hand on the same row.)
  for (let x = a; x <= b; x++) if (rgb(x, y) !== 0x120c1c && rgb(x, y) !== -1) set(x, y, hex(mask.cord));
  const mid = Math.round((a + b) / 2);
  set(mid, y, hex(mask.knot));
  if (hair.has(rgb(mid, y + 1))) set(mid, y + 1, hex(mask.cord));
  if (hair.has(rgb(mid + 1, y + 2))) set(mid + 1, y + 2, hex(mask.cord));
  ctx.putImageData(pixels, 0, 0);
  return true;
}
