// The one key badge the overworld shows over the hero for Q-style actions (petal geysers, petal glides,
// washing lines, the ferry sail, the parade). A small white key with a pink base and the key's letter,
// drawn in world pixels. Every ride and helper prompt uses this, so the same action always looks the same.
import { keyFor, keyName, usingPad, padButtonFor } from '../engine/input.js';
import { drawPadButton } from './padGlyphs.js';

// x, y: the badge's centre top in screen pixels (camera already taken off).
// opts.action: the input action ('swap' is Q by default). opts.flash: blink white/yellow (the sweet spot of a hop).
// opts.dim: a fainter badge (a hop that is coming but not ready yet).
export function drawKeyBadge(ctx, cx, top, opts = {}) {
  const action = opts.action ?? 'swap';
  // (draft) On a controller the badge is the button itself.
  if (usingPad() && padButtonFor(action) !== undefined) {
    ctx.save();
    if (opts.dim) ctx.globalAlpha = 0.6;
    const pw = drawPadButton(ctx, padButtonFor(action), cx, top - 1, 12);
    ctx.restore();
    return pw;
  }
  let label = keyName(keyFor(action));
  if (label.length > 3) label = label.slice(0, 3);
  const w = Math.max(10, label.length * 6 + 4);
  const x = Math.round(cx - w / 2);
  const y = Math.round(top);
  ctx.save();
  if (opts.dim) ctx.globalAlpha = 0.6;
  ctx.fillStyle = '#3a2430';
  ctx.fillRect(x - 1, y - 1, w + 2, 12);
  ctx.fillStyle = opts.flash ? '#ffe14d' : '#ffffff';
  ctx.fillRect(x, y, w, 10);
  ctx.fillStyle = '#ee8db2';
  ctx.fillRect(x, y + 8, w, 2);
  ctx.fillStyle = '#3a2430';
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + 4.5);
  ctx.restore();
  return w;
}
