import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H, TILE_SIZE as T } from '../config.js';

// MUD TOUCHES (draft, 8 Dec 2026): `mudprints`, for Mrs Osier's kitchen (rf_3_kitchen). Every step the hero
// (and Ves and Bramble, if they follow) takes on her clean floor leaves a small muddy boot print, pointing the
// way they walked. The prints stay for the whole visit; the list is capped so it can't grow for ever. Only the
// floorboards and the mats take a print (not the wall, not the dark). Only drawn, no bodies.
// The scene can read them as `scene.mudPrints` (a list of { x, y, dx, dy, side }).

const CAP = 140;
const SOFT = new Set(['o', 'r']);

function mudprints(s) {
  const scene = s.scene;
  const prints = (scene.mudPrints = []);
  const last = new Map();
  let side = 0;
  const feet = (o) => ({ x: o.x + 6, y: o.y + 12 });
  const record = (id, x, y) => {
    const p = last.get(id);
    if (!p) { last.set(id, { x, y, stride: 0 }); return; }
    const dx = x - p.x;
    const dy = y - p.y;
    const d = Math.hypot(dx, dy);
    p.x = x;
    p.y = y;
    if (d > 40) { p.stride = 0; return; }
    p.stride += d;
    if (p.stride < 7 || d < 0.01) return;
    p.stride = 0;
    if (!SOFT.has(scene.room.tiles[Math.floor(y / T)]?.[Math.floor(x / T)])) return;
    side = 1 - side;
    const horiz = Math.abs(dx) > Math.abs(dy);
    prints.push({ x, y: y - 1, horiz, fwd: horiz ? Math.sign(dx) : Math.sign(dy), off: side ? 2 : -2 });
    if (prints.length > CAP) prints.shift();
  };
  const px = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  return {
    floor(ctx, cam) {
      const a = feet(scene.player);
      record('hero', a.x, a.y);
      for (const o of scene.followers ?? []) if (!o.hidden) { const f = feet(o); record(o.id ?? 'friend', f.x, f.y); }
      for (const p of prints) {
        const x = p.x - cam.x;
        const y = p.y - cam.y;
        if (x < -8 || x > W + 8 || y < -8 || y > H + 8) continue;
        // A boot: a wide sole with a narrower heel behind it, toe in the walking direction.
        const bx = p.horiz ? x : x + p.off;
        const by = p.horiz ? y + p.off : y;
        if (p.horiz) {
          const sx = p.fwd > 0 ? bx : bx - 4;
          px(ctx, 'rgba(84, 52, 28, 0.82)', sx + (p.fwd > 0 ? 0 : 1), by, 3, 3);
          px(ctx, 'rgba(84, 52, 28, 0.82)', sx + (p.fwd > 0 ? 3 : 0), by + 1, 1, 1);
          px(ctx, 'rgba(130, 90, 56, 0.55)', sx + (p.fwd > 0 ? 1 : 2), by, 1, 1);
        } else {
          const sy = p.fwd > 0 ? by : by - 4;
          px(ctx, 'rgba(84, 52, 28, 0.82)', bx - 1, sy + (p.fwd > 0 ? 0 : 1), 3, 3);
          px(ctx, 'rgba(84, 52, 28, 0.82)', bx, sy + (p.fwd > 0 ? 3 : 0), 1, 1);
          px(ctx, 'rgba(130, 90, 56, 0.55)', bx, sy + (p.fwd > 0 ? 1 : 2), 1, 1);
        }
      }
    },
  };
}

export const MUD_KINDS = { mudprints };
