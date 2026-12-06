// HEARTH, the buried town (Chapter 6, area 2): its people and its things. (draft, 22 November 2026)
//
// The folk who wouldn't leave: Tamp the old mole who digs the gate, the sweepers on the
// street, Wether the ram at the inn, Old Nan Pell by the fire, Hettie Flint the badger smith,
// Mr Sallow the toad in the pot garden, Dibble the rabbit kid who digs better than anyone,
// the tea-tray kids and little Midge with her empty reel, Haw the heron who watches the north,
// a donkey peddler with a wagon, and Ferris, a young fox in other people's armour.
// And the town's things: soft ash Bramble digs (hd_soft_drift, hd_soft_mound, each with a
// half-dug `_dig` look and a dug `_dug` look: src/overworld/digging.js), the shovels at the
// gate, the town board, the wagon, the cellar door and its bar, the forge that never went
// out, the board of old pictures, the pot garden's window-house and tub tree, the square's
// clock and hare and linden, the tin box under it, the tea trays and the watch tower.
//
// Drawn like ashProps.js (its painter, its colours, so the same characters), 16 pixels to a
// tile, standing on the bottom edge and centred over the footprint. Every id starts `hd_`.
// HD_PALETTE is ashProps' palette (already merged into PROP_PALETTE); the animations are
// HD_*_SPRITES (src/engine/animations.js finds them). Portraits for Hettie and Ferris are at
// the bottom (HETTIE_PORTRAIT, TATTER_PORTRAIT: PORTRAITS in portraits.js).

import { AR_PALETTE, AR_PROP_SPRITES, Grid, roll, OUT, ASH, CHAR, STONE, WOOD, HOT } from './ashProps.js';

export const HD_PALETTE = AR_PALETTE;

// --- Colours of the town ---
const IRON = ['#1c1a1a', '#3a3636', '#5a5450', '#7a746c'];
const BRICK = ['#2a1612', '#4a261c', '#6a3626', '#8a4a32'];
const LIME = ['#8e877c', '#b2aa9c', '#cfc8b8'];
const GREEN = ['#2e4a26', '#4a7a3a', '#6a9a48', '#9ac060'];
const POT = ['#5a2e1a', '#8a4a2c', '#a85c36', '#c47a4a'];
const GLASS = ['#3a4a50', '#6a8a90', '#a8c4c8', '#e0f0f0'];
const WARM = ['#b07838', '#e8b060', '#ffd890'];
const SOFT = ['#9a968e', '#b2aea6', '#c8c4bb', '#dedad2'];
const DARK = '#141010';
const SNOWY = '#e8e4dc';

// A shaded oval: lit from the top left, shadowed at the bottom right.
function ell(g, cx, cy, rx, ry, base, hi = null, lo = null) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const n = (x - cx) / rx;
      const m = (y - cy) / ry;
      if (n * n + m * m > 1) continue;
      const v = -0.6 * n - 0.8 * m;
      g.set(x, y, hi && v > 0.5 ? hi : lo && v < -0.45 ? lo : base);
    }
  }
}

// Soft ash heaped from x0 to x1 with its foot on row y.
function ashFoot(g, x0, x1, y, rise = 3, tones = ASH) {
  const mid = (x0 + x1) / 2;
  for (let x = x0; x <= x1; x++) {
    const d = Math.abs(x - mid) / ((x1 - x0) / 2 + 0.5);
    const top = y - Math.round(rise * (1 - d * d) + roll(x * 3) * 0.6);
    g.rect(x, top, 1, y - top + 1, tones[2]);
    g.set(x, top, tones[3]);
  }
}

// =====================================================================
// SOFT ASH: what Bramble digs (src/overworld/digging.js)
// =====================================================================

// A drift of soft ash packed into a gap: fluffy, paler than the ground, a few loose crumbs.
// stage 0 whole, 1 half dug (a dark dent and spoil), 2 a burrow just his size.
function softDrift(stage) {
  const g = new Grid(18, 24);
  const top = stage === 2 ? 9 : 2;
  for (let x = 0; x < 18; x++) {
    const d = Math.abs(x - 8.5) / 9;
    const t = Math.round(top + 7 * d * d + roll(x + 5) * 1.5);
    g.rect(x, t, 1, 24 - t, SOFT[1]);
    g.set(x, t, SOFT[3]);
    if (x > 11) g.rect(x, t + 2, 1, 22 - t, SOFT[0]);
  }
  for (let i = 0; i < 10; i++) g.set(2 + Math.floor(roll(i + 31) * 14), 6 + Math.floor(roll(i + 41) * 14), roll(i + 51) > 0.5 ? SOFT[2] : SOFT[0]);
  if (stage === 1) {
    ell(g, 9, 17, 4, 4, '#4a4642');
    ell(g, 9, 18, 3, 3, '#2a2624');
    g.rect(2, 21, 5, 2, SOFT[3]);
    g.rect(12, 20, 5, 3, SOFT[2]);
  }
  if (stage === 2) {
    // The burrow: an arch his size, dark inside, the ash he threw out in a fan in front.
    ell(g, 9, 17, 5, 6, '#3a3632');
    ell(g, 9, 18, 4, 5, DARK);
    g.rect(5, 19, 9, 5, DARK);
    g.rect(4, 12, 1, 8, SOFT[3]);
    g.rect(14, 13, 1, 7, SOFT[0]);
    for (let i = 0; i < 7; i++) g.set(3 + i * 2, 22 + (i % 2), SOFT[3]);
    g.rect(0, 22, 4, 2, SOFT[2]);
    g.rect(14, 22, 4, 2, SOFT[2]);
  }
  g.outline(OUT);
  return g.rows();
}

// A low soft mound on open ground, the kind something gets buried under. 1: dented; 2: dug,
// a scuffed hollow with the spoil thrown to both sides (flat: you walk over it).
function softMound(stage) {
  const g = new Grid(18, 12);
  if (stage < 2) {
    for (let x = 1; x < 17; x++) {
      const d = Math.abs(x - 8.5) / 8;
      const t = Math.round(3 + 7 * d * d + roll(x + 9) * 1.2);
      g.rect(x, t, 1, 12 - t, SOFT[1]);
      g.set(x, t, SOFT[3]);
      if (x > 11) g.rect(x, t + 1, 1, 11 - t, SOFT[0]);
    }
    if (stage === 1) { ell(g, 8, 8, 3, 2, '#5e5a55'); g.rect(13, 9, 4, 2, SOFT[2]); }
    g.outline(OUT);
  } else {
    ell(g, 9, 8, 6, 3, '#6e6a64');
    ell(g, 9, 8, 4, 2, '#56524d');
    g.rect(0, 9, 4, 2, SOFT[2]);
    g.rect(14, 8, 4, 3, SOFT[2]);
    g.set(1, 8, SOFT[3]);
    g.set(15, 7, SOFT[3]);
  }
  return g.rows();
}

// =====================================================================
// THE FOLK: one painter for all of them, so they read as one town.
// =====================================================================
// o: { w, h (canvas), head: { rx, ry }, fur, furHi, furLo, muzzle, ears: 'round'|'long'|'point'|'mole'|'none',
//      snout: 0..3, stripe (badger), coat, coatHi, coatLo, apron, scarf, hat, legs, age }
// pose: { blink, step (0,1,2), item, itemFrame, bend }
function folk(o, pose = {}) {
  const W = o.w ?? 18;
  const Hh = o.h ?? 24;
  const g = new Grid(W, Hh);
  const cx = Math.floor(W / 2);
  const foot = Hh - 1;
  const bodyTop = o.bodyTop ?? Hh - 12;
  const bend = pose.bend ?? 0;
  // Feet.
  const st = pose.step ?? 0;
  g.rect(cx - 4, foot - 1 - (st === 1 ? 1 : 0), 3, 2, o.feet ?? IRON[1]);
  g.rect(cx + 1, foot - 1 - (st === 2 ? 1 : 0), 3, 2, o.feet ?? IRON[1]);
  // Body: a coat, rounder at the bottom.
  ell(g, cx, bodyTop + 6 + bend, (o.bodyW ?? 6), 6, o.coat, o.coatHi, o.coatLo);
  g.rect(cx - (o.bodyW ?? 6) + 1, bodyTop + 6 + bend, (o.bodyW ?? 6) * 2 - 1, foot - 2 - (bodyTop + 6 + bend), o.coat);
  g.rect(cx + 2, bodyTop + 7 + bend, (o.bodyW ?? 6) - 2, foot - 3 - (bodyTop + 7 + bend), o.coatLo);
  if (o.apron) { g.rect(cx - 3, bodyTop + 5 + bend, 7, foot - 3 - (bodyTop + 5 + bend), o.apron); g.rect(cx - 3, bodyTop + 5 + bend, 7, 1, o.apronHi ?? o.apron); }
  if (o.belt) g.rect(cx - (o.bodyW ?? 6) + 1, bodyTop + 9 + bend, (o.bodyW ?? 6) * 2 - 1, 1, o.belt);
  // Arms: down at the sides, or holding the item.
  const armY = bodyTop + 3 + bend;
  if (!pose.item) {
    g.rect(cx - (o.bodyW ?? 6) - 1, armY, 2, 6, o.coatLo);
    g.rect(cx + (o.bodyW ?? 6) - 1, armY, 2, 6, o.coatLo);
    g.rect(cx - (o.bodyW ?? 6) - 1, armY + 6, 2, 2, o.hand ?? o.fur);
    g.rect(cx + (o.bodyW ?? 6) - 1, armY + 6, 2, 2, o.hand ?? o.fur);
  }
  // Head.
  const hy = bodyTop - (o.head?.ry ?? 5) + 2 + bend;
  const rx = o.head?.rx ?? 5;
  const ry = o.head?.ry ?? 5;
  // Ears, behind the head.
  if (o.ears === 'round') { ell(g, cx - rx + 1, hy - ry + 1, 2, 2, o.fur, o.furHi, o.furLo); ell(g, cx + rx - 1, hy - ry + 1, 2, 2, o.fur, o.furHi, o.furLo); g.set(cx - rx + 1, hy - ry + 1, o.inner ?? '#c88a7a'); g.set(cx + rx - 1, hy - ry + 1, o.inner ?? '#c88a7a'); }
  if (o.ears === 'long') {
    const droop = o.earDroop ?? 0;
    g.rect(cx - 3, hy - ry - 6, 2, 7, o.fur); g.set(cx - 3, hy - ry - 6, o.furHi);
    g.rect(cx + 2 + droop, hy - ry - 6 + droop * 2, 2, 7 - droop, o.fur); g.set(cx + 3 + droop, hy - ry - 5 + droop * 2, o.inner ?? '#c88a7a');
    g.rect(cx - 2, hy - ry - 5, 1, 5, o.inner ?? '#c88a7a');
  }
  if (o.ears === 'point') { g.poly([[cx - rx, hy - 1], [cx - rx + 1, hy - ry - 4], [cx - 1, hy - ry + 1]], o.fur); g.poly([[cx + rx + 1, hy - 1], [cx + rx, hy - ry - 4], [cx + 2, hy - ry + 1]], o.fur); g.set(cx - rx + 1, hy - ry - 2, o.inner ?? DARK); g.set(cx + rx, hy - ry - 2, o.inner ?? DARK); }
  if (o.ears === 'small') { g.rect(cx - rx + 1, hy - ry, 2, 2, o.furLo); g.rect(cx + rx - 2, hy - ry, 2, 2, o.furLo); }
  ell(g, cx, hy, rx, ry, o.fur, o.furHi, o.furLo);
  // A badger's stripes.
  if (o.stripe) { g.rect(cx - 3, hy - ry, 2, ry * 2 - 1, o.stripe); g.rect(cx + 2, hy - ry, 2, ry * 2 - 1, o.stripe); g.rect(cx - 1, hy - ry, 3, ry + 1, o.furHi); }
  // Muzzle and nose.
  const sn = o.snout ?? 1;
  ell(g, cx, hy + 2, 2 + sn * 0.5, 1.6 + (sn > 1 ? 0.5 : 0), o.muzzle ?? o.furHi);
  g.rect(cx - 1, hy + 1 + Math.min(sn, 2), 2, 1, o.nose ?? DARK);
  // Eyes.
  const ey = hy - 1;
  const ex = o.eyeGap ?? 2;
  if (pose.blink) { g.rect(cx - ex - 1, ey + 1, 2, 1, DARK); g.rect(cx + ex, ey + 1, 2, 1, DARK); } else {
    g.rect(cx - ex - 1, ey, 2, 2, DARK); g.rect(cx + ex, ey, 2, 2, DARK);
    if (!o.smallEyes) { g.set(cx - ex - 1, ey, '#ffffff'); g.set(cx + ex, ey, '#ffffff'); }
  }
  if (o.specs) { g.rect(cx - ex - 2, ey - 1, 4, 1, o.specs); g.rect(cx + ex - 1, ey - 1, 4, 1, o.specs); }
  if (o.brow) { g.rect(cx - ex - 2, ey - 2, 3, 1, o.brow); g.rect(cx + ex, ey - 2, 3, 1, o.brow); }
  if (o.whiskers) { g.set(cx - 4, hy + 2, o.whiskers); g.set(cx - 5, hy + 1, o.whiskers); g.set(cx + 4, hy + 2, o.whiskers); g.set(cx + 5, hy + 1, o.whiskers); }
  // Scarf and hat.
  if (o.scarf) { g.rect(cx - rx + 1, bodyTop + bend, rx * 2 - 1, 2, o.scarf); g.rect(cx + 2, bodyTop + 2 + bend, 2, 4, o.scarf); g.rect(cx - rx + 1, bodyTop + bend, rx * 2 - 1, 1, o.scarfHi ?? o.scarf); }
  if (o.hat === 'cap') { ell(g, cx, hy - ry + 1, rx - 0.5, 2, o.hatC, o.hatHi); g.rect(cx - rx, hy - ry + 2, rx + 3, 1, o.hatLo ?? o.hatC); }
  if (o.hat === 'kerchief') { ell(g, cx, hy - ry + 2, rx, 2.5, o.hatC, o.hatHi); g.rect(cx - rx, hy - ry + 3, 2, 3, o.hatC); }
  if (o.hat === 'shawl') { ell(g, cx, hy - 1, rx + 1, ry + 1, o.hatC, o.hatHi, o.hatLo); ell(g, cx, hy + 1, rx - 1, ry - 1, o.fur, o.furHi, o.furLo); }
  return { g, cx, hy, bodyTop: bodyTop + bend, armY, foot };
}

// Things the folk hold, drawn over them.
function broom(f, frame, side = 1) {
  const { g, cx, armY, foot } = f;
  const sweep = [-3, -1, 2, 0][frame % 4] * side;
  const hx = cx + 5 * side;
  g.line(hx, armY + 1, cx + sweep + 2 * side, foot - 1, WOOD[2]);
  g.rect(hx - 1, armY + 2, 2, 2, '#c8a888');
  g.rect(cx - 3, armY + 5, 2, 2, '#c8a888');
  // The bristles, and the little puff of ash they lift.
  g.rect(cx + sweep - 1 + 2 * side, foot - 2, 5, 2, '#a88a4a');
  g.rect(cx + sweep - 1 + 2 * side, foot - 2, 5, 1, '#c8a860');
  if (frame % 4 === 2) { g.set(cx + sweep + 6 * side, foot - 3, SOFT[3]); g.set(cx + sweep + 7 * side, foot - 5, SOFT[2]); }
}
function shovel(f, frame = 0) {
  const { g, cx, armY, foot } = f;
  const lift = [0, -3, -5, -2][frame % 4];
  g.line(cx + 6, armY - 3 + lift, cx + 3, foot - 2 + lift, WOOD[2]);
  g.rect(cx + 5, armY - 4 + lift, 3, 1, WOOD[3]);
  g.rect(cx + 1, foot - 3 + lift, 4, 4, IRON[3]);
  g.rect(cx + 1, foot - 3 + lift, 4, 1, '#9a948a');
  if (frame % 4 === 2) { g.rect(cx + 1, foot - 5 + lift, 4, 2, SOFT[2]); }
  g.rect(cx + 4, armY + 1, 2, 2, '#c8a888');
}

// --- Tamp, the old mole who digs the gate: velvet black, a pink star of a nose, round specs,
// a canvas smock, a shovel taller than he is. ---
const TAMP = {
  w: 20, h: 22, bodyTop: 10, head: { rx: 5, ry: 4 }, fur: '#2a2430', furHi: '#4a4252', furLo: '#18141c', muzzle: '#c88a8a',
  nose: '#e8a0a8', ears: 'none', snout: 2, smallEyes: true, specs: '#c8b070', eyeGap: 2, coat: '#7a6a4a', coatHi: '#9a8a62', coatLo: '#5a4a32',
  hand: '#e0a8a0', belt: '#3a2a1a', bodyW: 7,
};
function tamp(frame = 0, opts = {}) {
  const f = folk(TAMP, { blink: frame === 3 && !opts.dig, item: true });
  shovel(f, opts.dig ? frame : 0);
  // Big pink digging hands.
  f.g.rect(f.cx - 8, f.armY + 2, 3, 3, '#e0a8a0');
  f.g.outline(OUT);
  return f.g.rows();
}
// A younger mole, his nephew Delve, the gate's second shovel.
const DELVE = { ...TAMP, specs: null, coat: '#4a5a6a', coatHi: '#62788a', coatLo: '#34404c', h: 21, bodyTop: 9, scarf: '#a8402c', scarfHi: '#c85a3a' };
function delve(frame = 0) {
  const f = folk(DELVE, { blink: frame === 1, item: true });
  shovel(f, frame);
  f.g.outline(OUT);
  return f.g.rows();
}

// --- The sweepers of the swept street: a stoat in a long apron, a vole in a kerchief, a hare
// in a big grey cardigan. Every doorstep, every morning. ---
const STOAT = { w: 20, h: 24, bodyTop: 11, head: { rx: 4, ry: 4 }, fur: '#8a5a32', furHi: '#a87442', furLo: '#6a4224', muzzle: '#e8dcc8', ears: 'small', snout: 1, coat: '#4a5a3a', coatHi: '#5e7048', coatLo: '#36422a', apron: '#d8d0c0', apronHi: '#ece6d8', bodyW: 5 };
const VOLE = { w: 20, h: 21, bodyTop: 9, head: { rx: 5, ry: 4 }, fur: '#6a5a4a', furHi: '#8a7a64', furLo: '#4a3e32', muzzle: '#9a8a74', ears: 'round', snout: 1, coat: '#8a3a3a', coatHi: '#a84a44', coatLo: '#6a2a2a', hat: 'kerchief', hatC: '#d8a840', hatHi: '#ecc060', bodyW: 6 };
const HARE = { w: 20, h: 26, bodyTop: 14, head: { rx: 4, ry: 4 }, fur: '#a8906e', furHi: '#c4ac88', furLo: '#86704f', muzzle: '#e0d4c0', ears: 'long', snout: 1, coat: '#6e6a66', coatHi: '#8a8680', coatLo: '#545050', scarf: '#5a7aa0', scarfHi: '#7a9ac0', bodyW: 6 };
function sweeper(o, frame, side) {
  const f = folk(o, { blink: frame === 3, item: true, bend: frame % 2 });
  broom(f, frame, side);
  f.g.outline(OUT);
  return f.g.rows();
}

// --- The peddler: an old donkey in a long coat with a pack of pots, the stall's keeper. ---
const DONKEY = { w: 22, h: 27, bodyTop: 14, head: { rx: 4, ry: 5 }, fur: '#7a746c', furHi: '#9a948a', furLo: '#5a544e', muzzle: '#c8c0b4', ears: 'long', earDroop: 1, snout: 3, coat: '#5a3a2a', coatHi: '#74503a', coatLo: '#40281c', scarf: '#c8a040', scarfHi: '#e0bc5a', bodyW: 7, inner: '#4a4440' };
function peddler(frame = 0) {
  const f = folk(DONKEY, { blink: frame === 2 });
  // A tuft of mane between the ears.
  f.g.rect(f.cx - 1, f.hy - 6, 3, 2, '#3a3430');
  f.g.outline(OUT);
  return f.g.rows();
}

// --- Wether, the innkeeper: a broad old ram, curled horns, a striped waistcoat, a cloth. ---
const RAM = { w: 22, h: 26, bodyTop: 13, head: { rx: 5, ry: 5 }, fur: '#d8d0c0', furHi: '#ece6d8', furLo: '#b4ac9c', muzzle: '#4a3a30', nose: '#2a1e18', ears: 'none', snout: 2, coat: '#7a2a2a', coatHi: '#9a3a34', coatLo: '#5a1e1e', apron: '#e8e0d0', bodyW: 8, hand: '#4a3a30' };
function wether(frame = 0) {
  const f = folk(RAM, { blink: frame === 3 });
  const { g, cx, hy } = f;
  // Curly horns, one each side, round like snail shells.
  for (const s of [-1, 1]) {
    ell(g, cx + s * 6, hy - 1, 2.6, 3, '#a8946a', '#c8b48a', '#7a6a4a');
    g.set(cx + s * 6, hy - 1, '#5a4a32');
  }
  // Fleece on the brow, a cloth over the shoulder.
  for (let i = -3; i <= 3; i += 2) g.set(cx + i, hy - 5, SNOWY);
  g.rect(cx + 4, f.bodyTop + 1, 3, 6, '#c8c0b0');
  if (frame === 1) g.rect(cx - 1, hy + 3, 3, 1, '#2a1e18');
  g.outline(OUT);
  return g.rows();
}

// --- Old Nan Pell: a very old mouse in a shawl, in her chair by the inn fire, knitting. ---
const NAN = { w: 22, h: 22, bodyTop: 10, head: { rx: 4, ry: 4 }, fur: '#b8aca0', furHi: '#d4c8bc', furLo: '#948a80', muzzle: '#e0d4c8', ears: 'round', inner: '#d8a8a0', snout: 0, coat: '#6a4a6a', coatHi: '#845e84', coatLo: '#4e364e', hat: 'shawl', hatC: '#8a6a9a', hatHi: '#a888b4', hatLo: '#6a4e78', whiskers: '#f0e8e0', bodyW: 6 };
function nanPell(frame = 0) {
  const g = new Grid(26, 24);
  // The chair: a high wooden back and arms, rockers.
  g.rect(3, 4, 20, 14, WOOD[1]);
  g.rect(3, 4, 20, 1, WOOD[3]);
  g.rect(5, 6, 16, 10, WOOD[0]);
  g.line(1, 23, 25, 21, WOOD[2]);
  g.rect(2, 16, 22, 3, WOOD[2]);
  g.rect(4, 19, 2, 3, WOOD[1]);
  g.rect(20, 19, 2, 3, WOOD[1]);
  const f = folk({ ...NAN, w: 26, h: 22 }, { blink: frame === 3 });
  // Copy the mouse onto the chair, a little down (sitting).
  f.g.cells.forEach((row, y) => row.forEach((c, x) => { if (c && y < 18) g.set(x, y + 3, c); }));
  // Knitting in her lap: two needles and a scarf of green wool going down past her knees.
  const k = frame % 2;
  g.rect(9, 15, 8, 3, GREEN[1]);
  g.rect(10, 18, 6, 4, GREEN[1]);
  g.rect(10, 18, 6, 1, GREEN[2]);
  g.line(8, 14 - k, 12, 16, '#d8d0c0');
  g.line(18, 14 + k, 14, 16, '#d8d0c0');
  g.outline(OUT);
  return g.rows();
}

// --- Hettie Flint, the badger smith: broad and low, the stripes gone grey at the snout, a
// leather apron scorched black, sleeves rolled, a hammer. ---
const HETTIE = { w: 22, h: 24, bodyTop: 11, head: { rx: 5, ry: 5 }, fur: '#e8e4dc', furHi: '#ffffff', furLo: '#c8c4bc', stripe: '#24201e', muzzle: '#d8d4cc', ears: 'small', snout: 2, coat: '#5a5a62', coatHi: '#74747e', coatLo: '#3e3e46', apron: '#6a4024', apronHi: '#8a5634', bodyW: 8, hand: '#3a3436', furBody: true };
function hettieFigure(frame = 0, hammer = 0) {
  const f = folk(HETTIE, { blink: frame === 3, item: true });
  const { g, cx, armY, foot } = f;
  // Grey in the stripes at the snout (she's old), soot on the apron.
  g.set(cx - 3, f.hy + 3, '#6a6460'); g.set(cx + 3, f.hy + 3, '#6a6460');
  for (let i = 0; i < 5; i++) g.set(cx - 2 + Math.floor(roll(i + 70) * 6), armY + 5 + Math.floor(roll(i + 80) * 6), '#2a1a12');
  // Thick bare forearms, the left hand on her hip, the right with the hammer.
  g.rect(cx - 9, armY, 3, 5, HETTIE.coatLo);
  g.rect(cx - 9, armY + 5, 3, 3, '#4a4448');
  const hx = cx + 8;
  if (hammer === 0) {
    g.rect(hx - 1, armY, 3, 6, '#4a4448'); g.rect(hx, armY + 6, 1, 7, WOOD[2]); g.rect(hx - 2, foot - 4, 5, 3, IRON[2]); g.rect(hx - 2, foot - 4, 5, 1, IRON[3]);
  } else {
    g.rect(hx - 1, armY - 4, 3, 6, '#4a4448'); g.rect(hx, armY - 10, 1, 7, WOOD[2]); g.rect(hx - 2, armY - 13, 5, 3, IRON[2]); g.rect(hx - 2, armY - 13, 5, 1, IRON[3]);
  }
  g.outline(OUT);
  return g.rows();
}
// At the forge: Hettie, the anvil, the bar glowing, the strike and its sparks; and five even
// blows like sweeping a step. 40 wide (put her on the left of two tiles).
function hettieForge(frame) {
  const g = new Grid(40, 30);
  // The anvil on its block.
  g.rect(26, 24, 10, 6, WOOD[1]); g.rect(26, 24, 10, 1, WOOD[2]);
  g.rect(27, 20, 8, 4, IRON[1]); g.rect(23, 17, 16, 3, IRON[2]); g.rect(23, 17, 16, 1, IRON[3]); g.rect(21, 18, 2, 1, IRON[2]);
  // The bar on it.
  const hot = frame % 4 === 2;
  g.rect(26, 15, 10, 2, HOT[1]); g.rect(26, 15, 10, 1, HOT[2]); g.set(36, 16, HOT[0]);
  const her = hettieFigure(frame === 3 ? 3 : 0, frame % 4 === 1 ? 1 : 0);
  her.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== '.') g.cells[y + 6] && (g.cells[y + 6][x + 8] = AR_PALETTE[c]);
  }));
  if (hot) {
    // The strike: the hammer down on the bar, sparks and a ring of ash lifting off the floor.
    g.rect(29, 11, 5, 3, IRON[2]); g.rect(31, 6, 1, 6, WOOD[2]);
    [[25, 10], [36, 9], [38, 13], [23, 12], [34, 7], [27, 8]].forEach(([x, y], i) => g.set(x, y, i % 2 ? HOT[2] : HOT[1]));
    g.rect(20, 28, 3, 1, SOFT[2]); g.rect(37, 28, 3, 1, SOFT[2]);
  }
  g.outline(OUT);
  return g.rows();
}

// --- Mr Sallow, the pot gardener: an old toad, round and slow and kind, a straw hat with a
// green band, a watering can that tips (and the water darkens the ash). ---
const TOAD = { w: 22, h: 21, bodyTop: 9, head: { rx: 6, ry: 4 }, fur: '#6a7a42', furHi: '#8a9a5a', furLo: '#4a5a2e', muzzle: '#b8b878', nose: '#2a3018', ears: 'none', snout: 0, eyeGap: 3, coat: '#8a7a5a', coatHi: '#a89870', coatLo: '#6a5a40', bodyW: 8, hand: '#6a7a42', hat: 'cap', hatC: '#c8a860', hatHi: '#e0c47a', hatLo: '#8a7038' };
function sallow(frame = 0) {
  const f = folk(TOAD, { blink: frame === 3, item: true });
  const { g, cx, armY, foot, hy } = f;
  // Big gold eyes on top of the head.
  for (const s of [-1, 1]) { ell(g, cx + s * 3, hy - 3, 1.8, 1.6, '#c8a040', '#e8c860'); g.set(cx + s * 3, hy - 3, DARK); }
  g.rect(cx - 5, hy - 5, 11, 1, '#4a7a3a');
  // The watering can, tipping on frames 1-2, a few drops.
  const tip = frame === 1 || frame === 2 ? 1 : 0;
  g.rect(cx + 6, armY + 3 + tip, 6, 5, '#5a7a8a'); g.rect(cx + 6, armY + 3 + tip, 6, 1, '#7a9aa8');
  g.line(cx + 12, armY + 4 + tip, cx + 15, armY + 2 + tip * 3, '#5a7a8a');
  g.rect(cx + 5, armY + 2, 2, 3, '#6a7a42');
  if (tip) { g.set(cx + 15, armY + 6 + frame, '#8ab0c8'); g.set(cx + 16, armY + 9, '#8ab0c8'); }
  g.rect(cx - 9, armY + 2, 2, 5, TOAD.coatLo);
  g.outline(OUT);
  return g.rows();
}

// --- Dibble: a rabbit kid, about Bramble's age, ears up, a long red scarf, ash to the elbows
// from digging, and a little coal shovel. Pops up out of the ash. ---
const DIBBLE = { w: 18, h: 20, bodyTop: 10, head: { rx: 4, ry: 4 }, fur: '#d8ccb8', furHi: '#f0e8dc', furLo: '#b4a890', muzzle: '#f4ece0', nose: '#d88a8a', ears: 'long', inner: '#e8a8a0', snout: 0, coat: '#4a6a8a', coatHi: '#5e84a8', coatLo: '#36506a', scarf: '#b83a2c', scarfHi: '#d85a40', bodyW: 5, hand: '#8a8680' };
function dibble(frame = 0, opts = {}) {
  const f = folk({ ...DIBBLE, earDroop: opts.droop ? 1 : 0 }, { blink: frame === 3, item: opts.shovel, step: opts.hop ? (frame % 2) + 1 : 0 });
  const { g, cx, armY, foot } = f;
  // Ash to the elbows.
  g.rect(cx - 6, armY + 3, 2, 3, '#9a968e'); g.rect(cx + 4, armY + 3, 2, 3, '#9a968e');
  if (opts.shovel) {
    g.line(cx + 5, armY + 1, cx + 7, foot - 3, WOOD[2]); g.rect(cx + 6, foot - 4, 3, 3, IRON[3]);
  }
  g.rect(cx + 3, f.bodyTop + 2, 2, 7, DIBBLE.scarf);
  g.outline(OUT);
  return g.rows();
}
// Dibble coming up out of a drift: just the ears, then the head, then up to the waist, shaking ash.
function dibbleRise(frame) {
  const g = new Grid(22, 22);
  const full = dibble(frame === 4 ? 3 : 0);
  const show = [4, 9, 14, 20, 20][frame];
  full.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === '.' || y > show) return;
    const yy = y + (20 - show) - 0;
    if (yy < 22) g.cells[yy] && (g.cells[yy][x + 2] = AR_PALETTE[c]);
  }));
  ashFoot(g, 0, 21, 21, frame < 3 ? 6 : 3, SOFT);
  if (frame >= 2) for (let i = 0; i < 6; i++) g.set(2 + Math.floor(roll(i + frame * 7) * 18), 4 + Math.floor(roll(i + frame * 5) * 10), SOFT[3]);
  return g.rows();
}

// --- The tea-tray kids: on their trays, sliding (leaning back, ears and scarves streaming),
// and Midge: a small mouse girl sat on her tray, looking up, holding an empty reel. ---
// (27 Nov 2026) The body stays put from frame to frame (it used to hop a pixel side to side, which
// shivered at speed); only the arms and scarf flap. `sat`: sat still on the tray at the top or bottom,
// hands on the rim, no spray.
function trayKid(o, frame, tray = '#c8a050', sat = false) {
  const g = new Grid(24, 20);
  // The tray: a round tin tea tray, rim catching the light.
  ell(g, 12, 17, 9, 2.5, tray, '#e8c870', '#8a6a30');
  g.rect(4, 17, 16, 1, '#8a6a30');
  const f = folk({ ...o, w: 24, h: 18, bodyTop: 7 }, { blink: false });
  f.g.cells.forEach((row, y) => row.forEach((c, x) => { if (c && y < 15) g.set(x - 1, y + 1, c); }));
  if (sat) {
    // Hands down on the tray's rim; the scarf hanging.
    g.line(6, 9, 5, 14, o.coatLo); g.line(16, 9, 17, 14, o.coatLo);
    if (o.scarf) g.line(9, 9, 8, 12, o.scarf);
    g.outline(OUT);
    return g.rows();
  }
  // Arms flung up, the wind streaming the scarf back.
  g.line(5, 8, 2, 3 - (frame % 2), o.coatLo); g.line(18, 8, 21, 3 + (frame % 2), o.coatLo);
  if (o.scarf) { g.line(9, 8, 1, 6 + (frame % 2), o.scarf); g.line(9, 9, 2, 8 - (frame % 2), o.scarf); }
  // Ash spraying off the tray's front edge.
  for (let i = 0; i < 6; i++) g.set(19 + Math.floor(roll(i + frame * 11) * 5), 13 + Math.floor(roll(i + frame * 3) * 5), i % 2 ? SOFT[3] : SOFT[2]);
  g.outline(OUT);
  return g.rows();
}
const KID_A = { head: { rx: 4, ry: 4 }, fur: '#8a7a64', furHi: '#a8987e', furLo: '#6a5a48', muzzle: '#c8b8a0', ears: 'round', snout: 0, coat: '#6a8a3a', coatHi: '#84a84a', coatLo: '#4e6a2a', scarf: '#d8a840', bodyW: 5 };
const KID_B = { head: { rx: 4, ry: 4 }, fur: '#c8b8a4', furHi: '#e0d4c4', furLo: '#a89884', muzzle: '#f0e8dc', ears: 'long', snout: 0, coat: '#8a3a5a', coatHi: '#a84a70', coatLo: '#6a2a44', scarf: '#5a8ac0', bodyW: 5 };
const MIDGE = { w: 20, h: 18, bodyTop: 8, head: { rx: 4, ry: 4 }, fur: '#a89a8c', furHi: '#c4b8aa', furLo: '#86786a', muzzle: '#e0d4c8', ears: 'round', inner: '#e0a8a0', snout: 0, coat: '#c8a040', coatHi: '#e0bc5a', coatLo: '#a07e2a', bodyW: 5, whiskers: '#e8e0d8' };
// (draft, 28 Nov 2026) `withReel: false`: once she has given Gran-gran's reel away (midges_kite), her lap is empty
// till the kite comes home (hd_midge_empty).
function midge(frame = 0, withReel = true) {
  const g = new Grid(22, 20);
  ell(g, 11, 17, 9, 2.5, '#9a9aa0', '#c8c8d0', '#6a6a72');
  const f = folk({ ...MIDGE, w: 22 }, { blink: frame === 3 });
  // She looks up: the head drawn a pixel higher, eyes up (the shine at the top).
  f.g.cells.forEach((row, y) => row.forEach((c, x) => { if (c && y < 16) g.set(x, y + 1, c); }));
  // The reel in her lap: a wooden spool with no string on it.
  if (withReel) { g.rect(8, 12, 6, 4, WOOD[2]); g.rect(8, 12, 6, 1, WOOD[3]); g.rect(10, 13, 2, 2, WOOD[0]); }
  g.outline(OUT);
  return g.rows();
}

// --- Haw, the heron who watches the north: tall, grey, hunched in a coat, a spyglass. ---
function haw(frame = 0) {
  const g = new Grid(18, 34);
  // Long thin legs.
  g.rect(7, 24, 1, 10, '#c8a040'); g.rect(10, 24, 1, 10, '#c8a040');
  g.rect(5, 33, 4, 1, '#a88030'); g.rect(9, 33, 4, 1, '#a88030');
  // The coat: a long grey-blue greatcoat, hunched.
  ell(g, 9, 18, 6, 8, '#4a5a6a', '#62788a', '#34404c');
  g.rect(4, 18, 11, 7, '#4a5a6a'); g.rect(10, 19, 4, 6, '#34404c');
  // The neck curling up, the head, the long beak.
  g.rect(8, 7, 3, 6, '#b8bcc4'); g.rect(8, 7, 1, 6, '#d8dce4');
  ell(g, 9, 5, 3, 2.5, '#b8bcc4', '#d8dce4', '#8a8e96');
  g.rect(3, 6, 4, 1, '#c8a040'); g.rect(1, 6, 2, 1, '#a88030');
  g.rect(8, 2, 6, 1, '#2a2a30'); g.line(13, 2, 16, 4, '#2a2a30');
  g.set(8, 4 + (frame === 3 ? 1 : 0), DARK);
  // The spyglass under one wing.
  g.rect(12, 15, 5, 2, '#8a6a30'); g.rect(16, 15, 1, 2, '#c8a050');
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// FERRIS, "the Seventh Hero": a young fox in a coat stitched from six heroes' armour.
// =====================================================================
// About the hero's height and skinny with it. Orange fur, a white bib and tail tip. Over
// a ragged red coat, pieces of six different armours: a steel pauldron on one shoulder, a
// bronze one on the other, a mail skirt, a leather bracer, a green-enamelled gorget, a dented
// helm pushed back on his head with its plume half gone. A mended sword (a bound split in the
// blade) and a round shield far too big for him with somebody else's crest (a blue tower).
// Cocky: chin up, chest out. 20 x 26.
const FOX = { fur: '#d0702a', hi: '#e89048', lo: '#a04e1a', bib: '#f0e8dc' };
// (draft, 27 Nov 2026) More of him moving: `strut` (walk with the chest out and the sword up, a high
// bob), `swing` (the flourish: the sword at an angle in degrees, 0 straight up, 90 straight out to his
// right, drawn on a wider canvas so the blade fits; the body stays in the same place), and `bow` (how
// many pixels his head and shoulders dip, for the bow at the end of the flourish).
// (draft, 4 Dec 2026) And for his fight at the cave mouth (src/data/art/ferrisBattle.js, which draws him
// with this same function so he is the same fox): `wide` (the wide canvas whatever the sword does),
// `guard` (0..1: the shield brought up in front of him), `noShield` and `noHelm` (they've been knocked
// off him), `flinch` (eyes screwed shut, ears back), `scared` (ears flat, eyes wide, the sword drooping)
// and `lean` (pixels his head and chest lean back).
export function tatter(frame = 0, opts = {}) {
  const wide = opts.swing !== undefined || Boolean(opts.wide);
  const g = new Grid(wide ? 34 : 22, 27);
  const cx = wide ? 17 : 11;
  if (opts.strut) { opts = { ...opts, walk: true, proud: true }; }
  const st = opts.walk ? frame % 4 : 0;
  const bob = opts.walk ? (st % 2) : 0;
  const puff = (opts.proud ? -1 : 0) + (opts.bow ?? 0) + (opts.scared ? 1 : 0);
  // The tail behind, big, white-tipped, swinging.
  const sw = [0, 1, 0, -1][frame % 4];
  ell(g, cx + 7 + sw, 18 - bob, 3, 5, FOX.fur, FOX.hi, FOX.lo);
  ell(g, cx + 8 + sw, 14 - bob, 2, 2, FOX.bib);
  // Boots (two different ones).
  g.rect(cx - 4, 24 - (st === 1 ? 1 : 0), 3, 3, '#3a2a1a');
  g.rect(cx + 1, 24 - (st === 3 ? 1 : 0), 3, 3, '#5a4a3a');
  g.rect(cx + 1, 24 - (st === 3 ? 1 : 0), 3, 1, '#8a7a5a');
  // A mail skirt over thin legs.
  g.rect(cx - 4, 18 - bob, 8, 5, '#7a7a82');
  for (let y = 18; y < 23; y += 2) for (let x = cx - 4 + (y % 4 ? 1 : 0); x < cx + 4; x += 2) g.set(x, y - bob, '#a8a8b0');
  // The ragged red coat, chest out.
  ell(g, cx, 14 - bob + puff, 5, 5, '#8a2a24', '#a8403a', '#6a1e1a');
  g.rect(cx - 2, 11 - bob + puff, 4, 6, FOX.bib);
  // A leather breastplate strap, and a green-enamelled gorget at the throat.
  g.line(cx - 4, 11 - bob, cx + 3, 18 - bob, '#5a3a20');
  g.rect(cx - 3, 9 - bob + puff, 7, 2, '#3a7a5a'); g.rect(cx - 3, 9 - bob + puff, 7, 1, '#5aa07a');
  // Pauldrons: steel on the left, bronze on the right, neither the same size.
  ell(g, cx - 5, 11 - bob + puff, 3, 2, '#9aa0a8', '#c8ccd4', '#6a7078');
  ell(g, cx + 5, 11 - bob + puff, 2.6, 2, '#a87a3a', '#c8984a', '#7a5428');
  // The head: a fox's, narrow muzzle, big ears.
  const hy = 5 - bob + puff;
  if (opts.scared || opts.flinch) {
    // Ears flat, out to the sides.
    g.poly([[cx - 3, hy - 1], [cx - 9, hy - 2], [cx - 4, hy + 2]], FOX.fur);
    g.poly([[cx + 3, hy - 1], [cx + 9, hy - 2], [cx + 4, hy + 2]], FOX.fur);
    g.set(cx - 7, hy - 1, '#3a1a10'); g.set(cx + 7, hy - 1, '#3a1a10');
  } else {
    g.poly([[cx - 5, hy + 1], [cx - 4, hy - 6], [cx - 1, hy - 2]], FOX.fur);
    g.poly([[cx + 5, hy + 1], [cx + 4, hy - 6], [cx + 1, hy - 2]], FOX.fur);
    g.set(cx - 4, hy - 4, '#3a1a10'); g.set(cx + 4, hy - 4, '#3a1a10');
  }
  ell(g, cx, hy, 4.4, 3.6, FOX.fur, FOX.hi, FOX.lo);
  ell(g, cx, hy + 2.5, 2.4, 1.6, FOX.bib);
  g.rect(cx - 1, hy + 3, 2, 1, DARK);
  // Eyes: bright, a bit too wide (he's trying).
  if (opts.flinch) { g.rect(cx - 3, hy, 2, 1, DARK); g.set(cx - 4, hy - 1, DARK); g.rect(cx + 2, hy, 2, 1, DARK); g.set(cx + 4, hy - 1, DARK); }
  else if (opts.scared) { g.rect(cx - 4, hy - 2, 3, 3, '#ffffff'); g.rect(cx + 2, hy - 2, 3, 3, '#ffffff'); g.set(cx - 3, hy - 1, DARK); g.set(cx + 3, hy - 1, DARK); g.rect(cx - 1, hy + 4, 2, 1, '#4a1a10'); }
  else if (frame === 3 && !opts.walk) { g.rect(cx - 3, hy, 2, 1, DARK); g.rect(cx + 2, hy, 2, 1, DARK); } else { g.rect(cx - 3, hy - 1, 2, 2, DARK); g.rect(cx + 2, hy - 1, 2, 2, DARK); g.set(cx - 3, hy - 1, '#ffffff'); g.set(cx + 2, hy - 1, '#ffffff'); }
  if (opts.talk && frame % 2) g.rect(cx - 1, hy + 4, 3, 1, '#4a1a10');
  // The dented helm, pushed back, half a plume.
  if (!opts.noHelm) {
    ell(g, cx, hy - 3, 4, 2, '#8a8e96', '#b8bcc4', '#5a5e66');
    g.rect(cx - 4, hy - 2, 9, 1, '#5a5e66');
    g.set(cx - 1, hy - 4, '#5a5e66');
    g.line(cx, hy - 5, cx - 3, hy - 9 + (frame % 2), '#c83a3a'); g.line(cx + 1, hy - 5, cx - 1, hy - 8, '#e05a4a');
  }
  // The shield: round, too big, a blue tower on it (someone else's crest), on his left arm.
  if (!opts.noShield) {
    // (`guard`: brought up and across in front of him, a little bigger for being nearer.)
    const gd = opts.guard ?? 0;
    const sx = cx - 7 + Math.round(gd * 4), sy = 17 - bob - Math.round(gd * 5), grow = gd > 0.6 ? 1 : 0;
    ell(g, sx, sy, 4 + grow, 5 + grow, '#c8c0a8', '#e0d8c0', '#9a9480');
    ell(g, sx, sy, 3 + grow, 4 + grow, '#3a5a8a');
    g.rect(sx - 1, sy - 2, 2, 4, '#e0d8c0'); g.rect(sx - 2, sy - 2, 4, 1, '#e0d8c0');
  }
  // The mended sword in his right hand, point down (or up, proud), a bound split in the blade.
  if (opts.swing !== undefined) {
    // The flourish: the hand at the hilt, the blade out along the angle, the guard across it.
    const a = (opts.swing * Math.PI) / 180;
    const hx = cx + 7, hy2 = 13 - bob + (opts.bow ?? 0);
    const ux = Math.sin(a), uy = -Math.cos(a);
    const tip = (len) => [Math.round(hx + ux * len), Math.round(hy2 + uy * len)];
    const [gx, gy] = tip(1);
    const [bx, by] = tip(13);
    const [px2, py2] = tip(-3);
    g.line(hx, hy2, px2, py2, '#5a3a20');
    g.line(gx, gy, bx, by, '#c8ccd4');
    g.line(gx + (Math.abs(uy) > 0.5 ? 1 : 0), gy + (Math.abs(uy) > 0.5 ? 0 : 1), bx + (Math.abs(uy) > 0.5 ? 1 : 0), by + (Math.abs(uy) > 0.5 ? 0 : 1), '#9aa0a8');
    const [sx, sy] = tip(6);
    g.set(sx, sy, '#8a5a2a');
    g.line(Math.round(gx - uy * 2), Math.round(gy + ux * 2), Math.round(gx + uy * 2), Math.round(gy - ux * 2), '#a87a3a');
  } else if (opts.proud) {
    g.rect(cx + 7, Math.max(0, -bob), 1, 13 - bob, '#c8ccd4'); g.rect(cx + 8, 1 - bob, 1, 11, '#9aa0a8'); g.rect(cx + 6, 6 - bob, 3, 1, '#8a5a2a');
    g.rect(cx + 5, 13 - bob, 5, 1, '#a87a3a'); g.rect(cx + 7, 14 - bob, 1, 3, '#5a3a20');
  } else {
    g.rect(cx + 7, 13 - bob, 1, 2, '#5a3a20'); g.rect(cx + 5, 15 - bob, 5, 1, '#a87a3a');
    g.rect(cx + 7, 16 - bob, 1, 10, '#c8ccd4'); g.rect(cx + 8, 16 - bob, 1, 9, '#9aa0a8'); g.rect(cx + 6, 20 - bob, 3, 1, '#8a5a2a');
  }
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// THE TOWN'S THINGS
// =====================================================================

// The town gate from the road, once the folk have dug through: the arch, its burnt board,
// and through it a fresh-cut tunnel in the ash, shored with planks, a warm light at the end.
function gateDug() {
  const g = new Grid(56, 56);
  // The tunnel behind the arch: the ash cut away, dark, a glow far in.
  g.rect(14, 22, 28, 34, '#3a3632');
  ell(g, 28, 34, 11, 13, '#2a2624');
  ell(g, 28, 38, 8, 10, '#1a1614');
  ell(g, 28, 40, 3, 4, '#5a3a1a');
  ell(g, 28, 41, 1.5, 2, '#a86a2a');
  // Planks shoring it.
  g.rect(15, 24, 3, 32, WOOD[1]); g.rect(38, 24, 3, 32, WOOD[1]); g.rect(15, 23, 26, 3, WOOD[2]); g.rect(15, 23, 26, 1, WOOD[3]);
  // Posts.
  g.rect(4, 14, 9, 42, STONE[2]); g.rect(43, 14, 9, 42, STONE[2]);
  for (let y = 16; y < 56; y += 5) { g.rect(4, y, 9, 1, STONE[1]); g.rect(43, y, 9, 1, STONE[1]); }
  g.rect(4, 14, 2, 42, STONE[3]); g.rect(43, 14, 2, 42, STONE[3]);
  // The arch.
  for (let a = 0; a <= 40; a++) {
    const t = (a / 40) * Math.PI;
    g.rect(Math.round(28 - Math.cos(t) * 20) - 3, Math.round(16 - Math.sin(t) * 12) - 2, 6, 5, STONE[2]);
    g.set(Math.round(28 - Math.cos(t) * 20), Math.round(16 - Math.sin(t) * 12) - 2, STONE[3]);
  }
  g.line(18, 8, 18, 18, STONE[0]); g.line(38, 8, 38, 18, STONE[0]);
  g.rect(15, 18, 26, 6, WOOD[1]); g.rect(15, 18, 26, 1, WOOD[2]);
  for (const x of [18, 22, 27, 31, 35]) g.rect(x, 20, 2, 3, CHAR[1]);
  g.rect(20, 3, 16, 2, CHAR[2]);
  g.rect(4, 13, 9, 1, ASH[3]); g.rect(43, 13, 9, 1, ASH[3]);
  // The spoil thrown out of the tunnel, heaped at the posts' feet, a shovel left stuck in it.
  g.poly([[0, 56], [16, 56], [14, 46], [6, 44], [0, 48]], SOFT[1]);
  g.poly([[40, 56], [56, 56], [56, 48], [50, 44], [42, 46]], SOFT[1]);
  g.rect(2, 46, 10, 1, SOFT[3]); g.rect(44, 46, 10, 1, SOFT[3]);
  g.line(48, 38, 46, 46, WOOD[2]); g.rect(44, 45, 4, 4, IRON[3]);
  g.outline(OUT);
  return g.rows();
}

// The inside of the gate, from the trench: the back of the arch and the fresh tunnel's mouth,
// shored with planks and a lintel beam.
function tunnelMouth() {
  const g = new Grid(40, 40);
  g.rect(4, 6, 32, 34, '#4a4642');
  ell(g, 20, 22, 13, 14, '#2a2624');
  g.rect(9, 22, 23, 18, '#2a2624');
  ell(g, 20, 26, 9, 11, DARK);
  g.rect(12, 26, 17, 14, DARK);
  // The gate's arch, far in, the road's light grey through it.
  ell(g, 20, 24, 4, 5, '#6a6660'); g.rect(16, 24, 9, 16, '#6a6660'); ell(g, 20, 25, 3, 4, '#8a8680'); g.rect(17, 25, 7, 15, '#8a8680');
  g.rect(4, 4, 32, 4, WOOD[1]); g.rect(4, 4, 32, 1, WOOD[3]);
  g.rect(4, 8, 4, 32, WOOD[1]); g.rect(32, 8, 4, 32, WOOD[1]); g.rect(4, 8, 1, 32, WOOD[2]); g.rect(32, 8, 1, 32, WOOD[2]);
  g.rect(5, 0, 30, 4, SOFT[1]); g.rect(5, 0, 30, 1, SOFT[3]);
  g.outline(OUT);
  return g.rows();
}

// The town's shovels, stuck upright in the drift by the gate like a fence: a dozen of them,
// every handle a different wood, every one with a name burnt into it.
function shovelRack() {
  const g = new Grid(48, 30);
  for (let i = 0; i < 11; i++) {
    const x = 2 + i * 4 + Math.round(roll(i + 3) * 2);
    const lean = Math.round((roll(i + 7) - 0.5) * 3);
    const top = 2 + Math.round(roll(i + 11) * 5);
    const wood = [WOOD[1], WOOD[2], WOOD[3], '#8a6a3a'][i % 4];
    g.line(x, top, x + lean, 22, wood);
    g.rect(x - 1, top, 3, 1, wood);
    g.rect(x + lean - 2, 21, 5, 5, IRON[2 + (i % 2)]);
    g.rect(x + lean - 2, 21, 5, 1, IRON[3]);
    g.set(x + lean, 12 + (i % 3), CHAR[1]);
  }
  ashFoot(g, 0, 47, 29, 6, SOFT);
  g.outline(OUT);
  return g.rows();
}

// HEARTH, on a board on two posts: the name, and under it how many folk, the number chalked
// and rubbed out and chalked again, smaller every time, down to the last.
function popBoard() {
  const g = new Grid(36, 34);
  g.rect(4, 12, 3, 22, WOOD[1]); g.rect(29, 12, 3, 22, WOOD[1]);
  g.rect(1, 2, 34, 18, WOOD[2]); g.rect(1, 2, 34, 1, WOOD[3]); g.rect(1, 19, 34, 1, WOOD[0]);
  // The name, cut deep: H E A R T H (blocks of letters, pale in the dark wood).
  const L = '#d8cfb8';
  [[4, 5], [9, 5], [14, 5], [19, 5], [24, 5], [29, 5]].forEach(([x, y]) => { g.rect(x, y, 3, 4, L); g.set(x + 1, y + 1, WOOD[2]); });
  // Under it, chalk numbers struck through, and the last one not.
  for (let r = 0; r < 3; r++) {
    g.rect(4 + r * 9, 12, 6, 2, '#b8b4ac');
    g.line(3 + r * 9, 14, 11 + r * 9, 11, '#e8e4dc');
  }
  g.rect(29, 12, 3, 3, '#f0ece4');
  g.rect(1, 1, 34, 1, SOFT[3]);
  ashFoot(g, 0, 35, 33, 3, SOFT);
  g.outline(OUT);
  return g.rows();
}

// A barrow of ash, the shovel across it.
function barrow() {
  const g = new Grid(28, 18);
  g.poly([[3, 6], [22, 6], [19, 13], [6, 13]], WOOD[1]);
  g.rect(3, 6, 20, 1, WOOD[3]);
  ell(g, 12, 5, 9, 3, SOFT[1], SOFT[3], SOFT[0]);
  ell(g, 7, 14, 3, 3, IRON[1]); g.set(7, 14, IRON[3]);
  g.line(19, 12, 27, 16, WOOD[2]); g.line(18, 13, 27, 17, WOOD[2]);
  g.line(2, 3, 20, 2, WOOD[3]); g.rect(0, 3, 4, 3, IRON[3]);
  g.outline(OUT);
  return g.rows();
}

// The peddler's wagon: a covered cart, its side let down as a counter, pots and pans hung on
// hooks under the canvas, a crate of loaves, two wheels sunk in swept ash. Four tiles wide.
function wagon() {
  const g = new Grid(64, 46);
  // Wheels.
  for (const wx of [12, 50]) { ell(g, wx, 38, 7, 7, WOOD[0]); ell(g, wx, 38, 5, 5, WOOD[2]); ell(g, wx, 38, 1.5, 1.5, IRON[2]); for (let a = 0; a < 6; a++) g.line(wx, 38, wx + Math.round(Math.cos(a) * 5), 38 + Math.round(Math.sin(a) * 5), WOOD[1]); }
  // The bed and the let-down counter.
  g.rect(4, 26, 56, 8, WOOD[1]); g.rect(4, 26, 56, 1, WOOD[3]);
  g.rect(8, 32, 48, 3, WOOD[2]); g.rect(8, 32, 48, 1, WOOD[3]);
  // The canvas hood, patched, grey with ash on the top.
  g.poly([[4, 26], [6, 8], [14, 3], [50, 3], [58, 8], [60, 26]], '#a89a80');
  for (let x = 10; x < 56; x += 11) g.rect(x, 4, 1, 22, '#8a7c64');
  g.rect(14, 2, 36, 2, SOFT[3]);
  g.rect(20, 10, 8, 6, '#8a6a4a'); g.rect(40, 14, 7, 5, '#6a7a5a');
  // The dark inside, with the stock.
  g.rect(10, 12, 44, 13, '#3a2e24');
  // Pans and a kettle on hooks.
  for (const [x, c] of [[14, IRON[2]], [22, '#a8643a'], [30, IRON[3]], [46, '#a8643a']]) { g.set(x, 12, IRON[0]); ell(g, x, 16, 2.5, 2, c); g.rect(x, 13, 1, 2, IRON[0]); }
  // Loaves in a crate, a jar row on the counter.
  g.rect(36, 19, 10, 6, WOOD[2]); for (let i = 0; i < 3; i++) ell(g, 38 + i * 3, 19, 1.6, 1.2, '#c8904a', '#e0a860');
  for (let i = 0; i < 6; i++) { g.rect(12 + i * 4, 29, 3, 3, [GLASS[1], POT[2], GREEN[1]][i % 3]); g.set(12 + i * 4, 29, '#e8e4dc'); }
  // Shafts down on the ground.
  g.line(60, 30, 63, 40, WOOD[2]);
  ashFoot(g, 0, 63, 45, 2, SOFT);
  g.outline(OUT);
  return g.rows();
}

// A broom leant by a door, and the neat curve of a swept doorstep (flat).
function broomLean() {
  const g = new Grid(10, 26);
  g.line(6, 1, 3, 20, WOOD[2]);
  g.poly([[1, 19], [6, 19], [8, 25], [0, 25]], '#a88a4a');
  g.rect(1, 19, 6, 1, '#c8a860');
  g.outline(OUT);
  return g.rows();
}
function sweptStep() {
  const g = new Grid(32, 10);
  // A half-ring of ash swept back from the step, the step's stones dark and clean.
  for (let a = 0; a <= 30; a++) {
    const t = (a / 30) * Math.PI;
    g.rect(Math.round(16 - Math.cos(t) * 14), Math.round(1 + Math.sin(t) * 7), 2, 2, SOFT[2]);
  }
  g.rect(9, 0, 14, 2, '#5e5a55');
  return g.rows();
}

// A chimney stack standing up out of the drift, smoke going up from the pot (an animation).
function chimneyStack(frame) {
  const g = new Grid(20, 40);
  g.rect(5, 14, 10, 24, BRICK[2]);
  for (let y = 16; y < 38; y += 3) for (let x = 5 + ((y / 3) % 2 ? 0 : 2); x < 15; x += 4) g.rect(x, y, 3, 1, BRICK[1]);
  g.rect(5, 14, 2, 24, BRICK[3]);
  g.rect(3, 12, 14, 3, BRICK[1]); g.rect(3, 12, 14, 1, BRICK[3]);
  g.rect(7, 8, 6, 4, '#8a5a3a'); g.rect(7, 8, 6, 1, '#a8704a');
  g.rect(3, 11, 14, 1, SOFT[3]);
  // Smoke: three soft puffs rising and drifting with the frame.
  for (let i = 0; i < 3; i++) {
    const y = 6 - ((frame + i * 2) % 6);
    ell(g, 10 + Math.round(Math.sin(frame + i) * 2) + i, y, 2 + i * 0.4, 1.5, '#8a8680');
  }
  ashFoot(g, 0, 19, 39, 5, SOFT);
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// THE CELLAR ROW
// =====================================================================
// Thimble's front door (redrawn 28 Nov 2026 to hang in the doorway of hd_thimble_house): heavy
// planks, two battens with iron strap hinges, a ring, a little barred grille with the kitchen's
// warm light behind it; barred from inside. Open: swung in against the jamb, and through it the
// step down, lamplight on the treads and the kitchen wall. Two tiles wide, fills the doorway.
function cellarDoor(open) {
  const g = new Grid(32, 32);
  if (open) {
    // (28 Nov 2026, redrawn) A dark doorway with the kitchen's warm light coming up from below: the
    // top of the opening in shadow, the light growing towards the steps, three treads going DOWN
    // into it (each one lower and brighter), and the door swung in flat against the left jamb.
    g.rect(0, 0, 32, 30, '#1a100a');
    const glow = ['#2a1a10', '#3a2416', '#4e321c', '#664024', '#80522c', '#9a6634'];
    for (let i = 0; i < glow.length; i++) g.rect(7, 4 + i * 3, 23, 3, glow[i]);
    // The far wall's lamp, low down, and its light on the back of the stair.
    g.rect(22, 14, 2, 3, '#ffd890'); g.set(22, 13, IRON[2]); g.set(23, 13, IRON[2]);
    g.rect(20, 17, 6, 1, '#b07a40');
    // The steps down: the nearest at the threshold, each further one lower in the opening and lit more.
    for (const [y, x0, c, edge] of [[19, 11, '#8a5a30', '#b88050'], [23, 9, '#7a4e2a', '#a87040'], [27, 7, '#6a4224', '#98643a']]) {
      g.rect(x0, y, 30 - x0, 3, c);
      g.rect(x0, y, 30 - x0, 1, edge);
      g.rect(x0, y + 3, 30 - x0, 1, '#2a1a10');
    }
    // The door, swung in against the left jamb: its edge-on planks and the strap hinges.
    g.rect(0, 0, 7, 30, WOOD[1]);
    for (let y = 0; y < 30; y += 4) g.rect(1, y, 5, 1, WOOD[0]);
    g.rect(6, 0, 1, 30, WOOD[3]);
    for (const y of [5, 21]) g.rect(0, y, 6, 2, IRON[2]);
    g.rect(2, 13, 3, 3, LIT[1]);
    g.rect(30, 0, 2, 30, '#120a06');
    g.rect(0, 30, 32, 2, STONE[2]); g.rect(0, 30, 32, 1, STONE[3]);
  } else {
    g.rect(0, 0, 32, 30, WOOD[2]);
    for (let x = 0; x < 32; x += 4) { g.rect(x, 0, 1, 30, WOOD[3]); g.rect(x + 3, 0, 1, 30, WOOD[0]); }
    for (const y of [4, 21]) {
      g.rect(0, y, 32, 3, WOOD[1]); g.rect(0, y, 32, 1, WOOD[3]);
      g.rect(0, y + 1, 21, 1, IRON[2]);
      for (let x = 2; x < 21; x += 5) g.set(x, y + 1, IRON[3]);
    }
    // The grille, and the warm light behind it.
    g.rect(12, 9, 8, 7, TIMBERS[0]); g.rect(13, 10, 6, 5, LIT[1]); g.rect(13, 10, 3, 2, LIT[2]);
    for (const x of [14, 16]) g.rect(x, 10, 1, 5, IRON[1]);
    // The ring.
    ell(g, 25, 15, 2, 2, IRON[2]); g.set(25, 15, WOOD[1]); g.set(25, 13, IRON[3]);
    // A little ash blown against the foot.
    g.rect(0, 28, 5, 2, SOFT[2]); g.rect(27, 28, 5, 2, SOFT[2]); g.set(1, 27, SOFT[3]);
    g.rect(0, 30, 32, 2, STONE[2]); g.rect(0, 30, 32, 1, STONE[3]);
  }
  g.outline(OUT);
  return g.rows();
}
// The bar inside the cellar door: a beam across two iron brackets. On: lifted and stood aside.
function doorBar(lifted) {
  const g = new Grid(20, 22);
  g.rect(2, 8, 3, 6, IRON[2]); g.rect(15, 8, 3, 6, IRON[2]);
  if (!lifted) { g.rect(0, 9, 20, 4, WOOD[2]); g.rect(0, 9, 20, 1, WOOD[3]); }
  else { g.line(16, 2, 18, 21, WOOD[2]); g.line(17, 2, 19, 21, WOOD[2]); g.set(17, 2, WOOD[3]); }
  g.outline(OUT);
  return g.rows();
}
// Cellar shelves: jars of pickles and jam, a hundred years' worth of somebody's summers.
function jarShelf() {
  const g = new Grid(32, 26);
  g.rect(1, 2, 2, 24, WOOD[1]); g.rect(29, 2, 2, 24, WOOD[1]);
  for (const y of [8, 16, 24]) { g.rect(1, y, 30, 2, WOOD[2]); g.rect(1, y, 30, 1, WOOD[3]); }
  const fills = ['#a83a2a', '#c8a040', '#6a8a3a', '#8a3a5a', '#d87a3a'];
  for (const y of [3, 11, 19]) for (let i = 0; i < 6; i++) {
    if (roll(i + y) > 0.85) continue;
    const x = 4 + i * 4;
    g.rect(x, y, 3, 5, GLASS[2]); g.rect(x, y + 1, 3, 4, fills[(i + y) % 5]); g.rect(x, y, 3, 1, '#d8c8a8'); g.set(x, y + 1, '#ffffff');
  }
  g.outline(OUT);
  return g.rows();
}
// A rack of apples kept the old way, each one not touching the next.
function appleRack() {
  const g = new Grid(30, 14);
  g.rect(1, 2, 28, 10, WOOD[1]); g.rect(1, 2, 28, 1, WOOD[3]);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) ell(g, 4 + i * 4, 5 + r * 4, 1.5, 1.3, i % 3 ? '#a83a2a' : '#c8a040', '#e86a4a');
  g.rect(3, 12, 2, 2, WOOD[0]); g.rect(25, 12, 2, 2, WOOD[0]);
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// THIMBLE'S HOUSE (draft, 28 November 2026): the one house on the cellar row dug out whole, roof
// and all, and its kitchen inside (hearth_thimbles_kitchen). The house is one picture nine tiles
// wide standing on the row's wall tiles (they're solid; the picture is `walkable` and only for
// looking at); its door and the coal chute are their own props laid over it.
// =====================================================================
const SLATES = ['#34323a', '#3e3c44', '#48464e', '#5a5862'];
const LIMEWASH = ['#a39b8d', '#ada597', '#b7afa0'];
const ASHCAP = ['#8e8a83', '#a39f97', '#b4b0a8', '#c9c5bd'];
const TIMBERS = ['#241a14', '#3a2c22', '#54402e'];
const LIT = ['#8a5a2a', '#d89850', '#f0c070', '#ffe0a0'];

// A window with depth: a dark reveal at the top and side, warm panes (the range is banked in
// there), glazing bars, and a sill standing proud of the wall with its pot of green.
function houseWindow(g, x, y, w, h, pot = 0) {
  g.rect(x - 2, y - 2, w + 4, h + 3, TIMBERS[1]);
  g.rect(x - 2, y - 2, w + 4, 1, TIMBERS[2]);
  g.rect(x, y, w, h, LIT[1]);
  g.rect(x + 1, y + 2, Math.ceil(w / 2) - 2, 3, LIT[2]);
  g.set(x + 2, y + 3, LIT[3]);
  g.rect(x, y + h - 3, w, 3, LIT[0]);
  g.rect(x, y, w, 2, TIMBERS[0]);
  g.rect(x, y, 1, h, TIMBERS[0]);
  g.rect(x + Math.floor(w / 2), y, 1, h, TIMBERS[1]);
  g.rect(x, y + Math.floor(h / 2), w, 1, TIMBERS[1]);
  g.rect(x - 3, y + h + 1, w + 6, 2, WOOD[3]);
  g.rect(x - 3, y + h + 1, w + 6, 1, '#9a8264');
  g.rect(x - 2, y + h + 3, w + 4, 1, '#77705f');
  const px0 = x + Math.floor(w / 2) + (pot ? 2 : -6);
  g.rect(px0, y + h - 3, 5, 4, POT[1]);
  g.rect(px0, y + h - 3, 5, 1, POT[2]);
  ell(g, px0 + 2, y + h - 5, 3, 2, GREEN[1], GREEN[2], GREEN[0]);
  if (pot) g.set(px0 + 2, y + h - 7, '#d8c040');
}

// The house: a hipped roof of slates under a thick cap of ash, a brick chimney smoking, a little
// dormer with its window lit, and below the eaves a timber-framed front gone grey, three windows,
// the doorway (the door is hd_cellar_door) and the coal chute's hatch low in the wall (the ash
// packed in it is hd_soft_drift). Ash is banked up against both ends; the east end shows its own
// wall, in shade. 144 x 108: frame turns the smoke.
function thimbleHouse(frame) {
  const W = 144;
  const H = 108;
  const g = new Grid(W, H);
  const EAVE = 74;
  const RIDGE = 22;
  const FOOT = H - 1;
  const run = (y) => Math.max(0, 20 * (EAVE - y) / (EAVE - RIDGE));
  const lft = (y) => Math.round(2 + run(y));
  const rgt = (y) => Math.round(W - 3 - run(y));

  // --- The walls: limewash gone grey, on a stone plinth. ---
  const WL = 4;
  const WR = 135;
  g.rect(WL, EAVE, WR - WL + 1, FOOT - EAVE + 1, LIMEWASH[1]);
  for (let i = 0; i < 46; i++) {
    const x = WL + Math.floor(roll(i * 3 + 1) * (WR - WL - 6));
    const y = EAVE + 4 + Math.floor(roll(i * 5 + 2) * 22);
    g.rect(x, y, 2 + Math.floor(roll(i + 9) * 5), 1, LIMEWASH[i % 2 ? 0 : 2]);
  }
  // The east end, in shade: you can see it's a house, not a front.
  g.rect(WR + 1, EAVE, 6, FOOT - EAVE + 1, '#857e72');
  g.rect(WR + 1, EAVE, 6, 6, '#6e675c');
  g.rect(WR + 6, EAVE, 1, FOOT - EAVE + 1, '#6a6358');
  // Soot run down from the eaves.
  for (let i = 0; i < 12; i++) {
    const x = WL + 2 + Math.floor(roll(i * 11 + 4) * (WR - WL - 4));
    g.rect(x, EAVE + 4, 1, 2 + Math.floor(roll(i * 7 + 3) * 6), '#7a7266');
  }
  // The timber frame: corner posts, a post by the chute, the door's jambs, a rail at the sills.
  for (const [x, w] of [[WL, 3], [48, 2], [WR - 2, 3]]) {
    g.rect(x, EAVE, w, FOOT - EAVE - 7, TIMBERS[1]);
    g.rect(x, EAVE, 1, FOOT - EAVE - 7, TIMBERS[2]);
  }
  g.rect(WL, 97, WR - WL + 1, 2, TIMBERS[1]);
  g.rect(WL, 97, WR - WL + 1, 1, TIMBERS[2]);
  // The plinth: coursed stone, dark at the foot.
  for (let y = 100; y <= FOOT; y++) g.rect(WL, y, WR - WL + 7, 1, STONE[2]);
  g.rect(WL, 100, WR - WL + 7, 1, STONE[3]);
  for (let row = 0; row < 2; row++) {
    const y = 101 + row * 4;
    g.rect(WL, y + 3, WR - WL + 7, 1, STONE[1]);
    for (let x = WL + (row ? 3 : 0); x < WR + 7; x += 7 + (x % 3)) g.rect(x, y, 1, 3, STONE[1]);
  }
  g.rect(WL, FOOT, WR - WL + 7, 1, '#3e3834');

  // --- Three windows, warm. ---
  houseWindow(g, 13, 80, 16, 12, 0);
  houseWindow(g, 55, 80, 17, 12, 1);
  houseWindow(g, 118, 80, 12, 12, 0);

  // --- The coal chute's hatch, low in the wall: a timber frame, and the lid hooked up open. ---
  g.rect(33, 93, 14, 14, TIMBERS[1]);
  g.rect(33, 93, 14, 1, TIMBERS[2]);
  g.rect(35, 95, 10, 12, CHAR[0]);
  g.rect(34, 85, 12, 7, WOOD[2]);
  g.rect(34, 85, 12, 1, WOOD[3]);
  for (const x of [37, 40, 43]) g.rect(x, 86, 1, 6, WOOD[1]);
  for (const x of [36, 43]) { g.rect(x, 88, 2, 6, IRON[1]); g.set(x, 88, IRON[3]); }
  g.set(40, 84, IRON[3]);
  g.rect(39, 83, 3, 1, IRON[2]);

  // --- The doorway: jambs, a heavy lintel, the dark where the door hangs (hd_cellar_door). ---
  g.rect(80, 76, 32, 32, CHAR[1]);
  for (const x of [76, 112]) { g.rect(x, 74, 4, FOOT - 74 + 1, TIMBERS[1]); g.rect(x, 74, 1, FOOT - 74 + 1, TIMBERS[2]); }
  g.rect(74, 72, 44, 5, TIMBERS[1]);
  g.rect(74, 72, 44, 1, TIMBERS[2]);
  g.set(79, 74, IRON[3]);
  g.set(112, 74, IRON[3]);

  // --- The roof: hipped, slated, the eaves standing out past the walls. ---
  for (let y = RIDGE; y <= EAVE + 2; y++) g.rect(lft(y), y, rgt(y) - lft(y) + 1, 1, SLATES[1]);
  for (let y = RIDGE + 2, row = 0; y < EAVE; y += 5, row++) {
    for (let x = lft(y + 2) - (row % 2 ? 3 : 0); x <= rgt(y + 2); x += 7) {
      const a = Math.max(x, lft(y + 3));
      const b = Math.min(x + 5, rgt(y + 3));
      if (b <= a) continue;
      g.rect(a, y, b - a + 1, 4, SLATES[Math.floor(roll(x * 3 + y) * 3)]);
      g.rect(a, y, b - a + 1, 1, SLATES[3]);
      g.rect(a, y + 4, b - a + 1, 1, SLATES[0]);
    }
  }
  // Ash along the hips, where it lodges.
  for (let y = RIDGE; y <= EAVE; y++) {
    g.rect(lft(y), y, 2, 1, ASHCAP[2]);
    g.rect(rgt(y) - 1, y, 2, 1, ASHCAP[1]);
  }
  // The cap of ash on the upper roof, its lower edge soft and uneven, drips hanging off it.
  for (let x = lft(RIDGE + 30); x <= rgt(RIDGE + 30); x++) {
    const edge = RIDGE + 18 + Math.round(Math.sin(x * 0.11) * 4 + Math.sin(x * 0.37) * 1.5 + roll(x + 5) * 2);
    for (let y = RIDGE; y <= edge; y++) if (x >= lft(y) && x <= rgt(y)) g.set(x, y, y < RIDGE + 4 ? ASHCAP[3] : y > edge - 2 ? ASHCAP[1] : ASHCAP[2]);
    if (x > lft(edge) && x < rgt(edge)) g.set(x, edge + 1, '#6e6a64');
    if (roll(x * 7 + 1) < 0.08 && x > lft(edge + 3) && x < rgt(edge + 3)) g.rect(x, edge + 1, 1, 2 + Math.floor(roll(x) * 2), ASHCAP[1]);
  }
  // A few streaks of ash lying along the lower courses.
  for (let i = 0; i < 16; i++) {
    const y = RIDGE + 26 + Math.floor(roll(i * 13 + 7) * 22);
    const x = lft(y) + 4 + Math.floor(roll(i * 17 + 3) * (rgt(y) - lft(y) - 14));
    g.rect(x, y, 3 + Math.floor(roll(i + 21) * 7), 1, ASHCAP[2]);
  }
  // The ridge, heaped round with ash.
  for (let x = lft(RIDGE) - 1; x <= rgt(RIDGE) + 1; x++) {
    const top = RIDGE - 3 - Math.round(Math.sin((x - 20) / 104 * Math.PI) * 2 + roll(x + 2));
    g.rect(x, top, 1, RIDGE - top + 1, ASHCAP[2]);
    g.set(x, top, ASHCAP[3]);
  }
  // The eaves: a dark drip edge, the ash lipping over it, and the shadow they throw on the wall.
  g.rect(0, EAVE + 1, W, 2, '#2a2830');
  g.rect(0, EAVE + 3, W, 1, '#1e1c22');
  for (let x = 0; x < W; x++) {
    g.set(x, EAVE, ASHCAP[roll(x + 31) > 0.4 ? 2 : 1]);
    if (roll(x * 5 + 9) < 0.1) g.rect(x, EAVE + 1, 1, 2, ASHCAP[1]);
  }
  for (let x = WL; x <= WR + 6; x++) {
    if (x >= 74 && x <= 117) continue;
    for (let y = EAVE + 4; y < EAVE + 7; y++) if (g.get(x, y) && g.get(x, y) !== TIMBERS[1]) g.set(x, y, y === EAVE + 4 ? '#6e675c' : '#857e72');
  }

  // --- The dormer: a little gable standing out of the ash, its window lit. ---
  g.rect(88, 42, 21, 16, LIMEWASH[1]);
  g.rect(88, 42, 2, 16, TIMBERS[1]);
  g.rect(107, 42, 2, 16, TIMBERS[1]);
  g.rect(93, 45, 11, 10, TIMBERS[1]);
  g.rect(94, 46, 9, 8, LIT[1]);
  g.rect(94, 46, 9, 1, TIMBERS[0]);
  g.rect(95, 47, 3, 2, LIT[2]);
  g.rect(98, 46, 1, 8, TIMBERS[1]);
  g.rect(94, 50, 9, 1, TIMBERS[1]);
  g.rect(92, 55, 13, 1, WOOD[3]);
  g.poly([[84, 43], [98, 30], [112, 43]], SLATES[1]);
  g.line(84, 43, 98, 30, ASHCAP[3]);
  g.line(98, 30, 112, 43, ASHCAP[2]);
  g.poly([[89, 39], [98, 31], [107, 39]], ASHCAP[2]);
  g.rect(84, 43, 29, 1, '#2a2830');
  ell(g, 98, 59, 14, 3, ASHCAP[1], ASHCAP[3]);

  // --- The chimney, standing up off the ridge, smoking. ---
  g.rect(24, 12, 13, 26, BRICK[2]);
  for (let y = 14; y < 38; y += 3) for (let x = 24 + ((y / 3) % 2 ? 0 : 2); x < 37; x += 4) g.rect(x, y, 3, 1, BRICK[1]);
  g.rect(24, 12, 2, 26, BRICK[3]);
  g.rect(22, 9, 17, 3, BRICK[1]);
  g.rect(22, 9, 17, 1, SOFT[3]);
  g.rect(25, 4, 4, 5, '#8a5a3a'); g.rect(25, 4, 4, 1, '#a8704a');
  g.rect(31, 5, 4, 4, '#8a5a3a'); g.rect(31, 5, 4, 1, '#a8704a');
  ell(g, 30, 37, 10, 3, ASHCAP[2], ASHCAP[3]);
  for (let i = 0; i < 3; i++) {
    const y = 3 - ((frame + i * 2) % 6) * 0.6;
    ell(g, 28 + i * 4 + Math.round(Math.sin(frame + i) * 1.5), y, 2 + i * 0.4, 1.4, i % 2 ? '#9a968e' : '#8a8680');
  }

  // --- Ash banked up against both ends. ---
  for (let x = 0; x <= 13; x++) {
    const top = FOOT - Math.round(17 * Math.pow(1 - x / 14, 1.4) + roll(x + 41) * 1.5);
    g.rect(x, top, 1, FOOT - top + 1, SOFT[2]);
    g.set(x, top, SOFT[3]);
    if (x < 5) g.rect(x, top + 2, 1, FOOT - top - 1, SOFT[1]);
  }
  for (let x = 133; x < W; x++) {
    const top = FOOT - Math.round(10 * Math.pow((x - 132) / 11, 1.3) + roll(x + 43) * 1.5);
    g.rect(x, top, 1, FOOT - top + 1, SOFT[1]);
    g.set(x, top, SOFT[3]);
  }
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// THIMBLE'S KITCHEN (draft, 28 November 2026): inside the house, down the step.
// =====================================================================
// The range, built into a brick chimney breast: a mantel with a candle and a tin on it, the iron
// range in the arch, its fire banked low and glowing (frame: the coals), the kettle on the top.
function kitchenRange(frame) {
  const g = new Grid(36, 46);
  g.rect(2, 0, 32, 46, BRICK[2]);
  for (let y = 2; y < 46; y += 3) for (let x = 2 + ((y / 3) % 2 ? 0 : 2); x < 34; x += 4) g.rect(x, y, 3, 1, BRICK[1]);
  g.rect(2, 0, 2, 46, BRICK[3]);
  // The mantel shelf, and on it a candle, a tin and a jar.
  g.rect(0, 12, 36, 3, WOOD[2]); g.rect(0, 12, 36, 1, WOOD[3]); g.rect(2, 15, 2, 2, WOOD[1]); g.rect(32, 15, 2, 2, WOOD[1]);
  g.rect(6, 7, 2, 5, '#e8e0d0'); g.set(6, 6, '#ffd890'); g.set(7, 5, frame % 2 ? '#ffc04a' : '#ffd890');
  g.rect(13, 8, 5, 4, '#7a2a22'); g.rect(13, 8, 5, 1, '#a84a3a'); g.set(15, 10, '#d8c040');
  g.rect(26, 7, 4, 5, GLASS[2]); g.rect(26, 8, 4, 4, '#a83a2a'); g.rect(26, 7, 4, 1, '#d8c8a8');
  // The arch, and the range in it.
  g.rect(5, 19, 26, 27, CHAR[1]);
  ell(g, 18, 20, 13, 3, CHAR[1]);
  g.rect(6, 27, 24, 19, IRON[1]);
  g.rect(6, 27, 24, 2, IRON[2]); g.rect(6, 27, 24, 1, IRON[3]);
  g.rect(6, 44, 24, 2, IRON[0]);
  // The firebox: bars, and the coals behind them breathing.
  g.rect(13, 32, 10, 8, CHAR[0]);
  const coal = [[HOT[0], HOT[1], HOT[0], HOT[2]], [HOT[1], HOT[0], HOT[2], HOT[0]], [HOT[0], HOT[2], HOT[1], HOT[1]]][frame % 3];
  for (let i = 0; i < 4; i++) { g.rect(14 + i * 2, 36, 2, 3, coal[i]); g.set(14 + i * 2, 35, coal[(i + 1) % 4]); }
  for (let x = 14; x < 23; x += 2) g.rect(x, 32, 1, 8, IRON[0]);
  // The oven doors either side, brass knobs.
  g.rect(7, 31, 5, 9, IRON[2]); g.set(10, 35, '#c8a050');
  g.rect(24, 31, 5, 9, IRON[2]); g.set(25, 35, '#c8a050');
  // The kettle on the top plate.
  ell(g, 22, 24, 4, 3, IRON[2], IRON[3], IRON[1]);
  g.rect(18, 26, 9, 1, IRON[1]);
  g.line(26, 23, 29, 21, IRON[2]);
  g.rect(21, 20, 3, 1, IRON[3]);
  g.outline(OUT);
  return g.rows();
}

// The bench the jam lives on, under the chute: jars along it, two on their sides, one gone over
// the edge and hanging by its lid-string, jam on the plank and down the front. Two tiles.
const JAM = ['#4a1222', '#7a1e3a', '#a8304a', '#d85a6a'];
function jamBench() {
  const g = new Grid(32, 22);
  g.rect(2, 13, 2, 9, WOOD[1]); g.rect(28, 13, 2, 9, WOOD[1]);
  g.rect(0, 11, 32, 3, WOOD[2]); g.rect(0, 11, 32, 1, WOOD[3]);
  const fills = ['#a83a2a', '#c8a040', '#6a8a3a', '#8a3a5a'];
  for (const [i, x] of [[0, 2], [1, 7], [3, 25]]) {
    g.rect(x, 5, 4, 6, GLASS[2]); g.rect(x, 6, 4, 5, fills[i]); g.rect(x, 5, 4, 1, '#d8c8a8'); g.set(x, 6, '#ffffff');
  }
  // On their sides, rolled together.
  for (const x of [12, 17]) { g.rect(x, 7, 5, 4, GLASS[2]); g.rect(x + 1, 7, 4, 4, JAM[2]); g.rect(x, 7, 1, 4, '#d8c8a8'); g.set(x + 2, 8, '#ffffff'); }
  // Jam out over the plank and running down the front.
  g.rect(11, 10, 13, 1, JAM[1]); g.rect(13, 11, 9, 1, JAM[2]);
  for (const [x, len] of [[14, 4], [17, 7], [20, 3]]) { g.rect(x, 12, 1, len, JAM[1]); g.set(x, 12 + len, JAM[2]); }
  // The one that went over: dangling off the bench end by its string, swinging a little.
  g.line(31, 11, 31, 15, '#c8b890');
  g.rect(29, 15, 4, 5, GLASS[2]); g.rect(29, 16, 4, 4, JAM[2]); g.rect(29, 15, 4, 1, '#d8c8a8');
  g.outline(OUT);
  return g.rows();
}
// What came off the bench: a puddle of jam on the boards, bits of jar, the lids, one jar rolled
// away whole, and a trail of small jammy boot prints going off toward the door (flat).
function jamSpill() {
  const g = new Grid(36, 16);
  ell(g, 12, 7, 10, 4, JAM[1]);
  ell(g, 10, 6, 6, 2, JAM[2]);
  g.rect(7, 5, 3, 1, JAM[3]);
  ell(g, 19, 10, 4, 2, JAM[1]);
  for (const [x, y] of [[4, 4], [16, 5], [9, 9], [20, 8]]) { g.set(x, y, GLASS[3]); g.set(x + 1, y, GLASS[2]); }
  ell(g, 6, 11, 2, 1, '#d8c8a8');
  g.rect(14, 2, 5, 3, GLASS[2]); g.rect(15, 2, 4, 3, '#c8a040'); g.rect(14, 2, 1, 3, '#d8c8a8');
  for (let i = 0; i < 4; i++) {
    const x = 23 + i * 3;
    const y = 9 + (i % 2) * 3;
    g.rect(x, y, 2, 2, i < 2 ? JAM[1] : JAM[0]);
  }
  return g.rows();
}

// The coal chute's inside: the square of the hatch high in the wall, grey daylight in it now he's
// dug it, a plank trough down from it, and the heap at its foot: coal, and a great deal of ash with a
// Bramble-shaped dent in the top. Two tiles.
function chuteHeap() {
  const g = new Grid(32, 40);
  // The hatch, in the wall: a timber frame and the light.
  g.rect(2, 2, 14, 13, TIMBERS[1]);
  g.rect(4, 4, 10, 9, '#9a9ea4');
  g.rect(4, 4, 10, 3, '#b8bcc0');
  g.rect(4, 11, 10, 2, SOFT[1]);
  // The trough, on two legs.
  g.poly([[4, 13], [14, 13], [24, 30], [16, 32]], WOOD[1]);
  g.line(4, 13, 16, 32, WOOD[3]);
  g.line(14, 13, 24, 30, WOOD[0]);
  g.rect(9, 20, 2, 20, WOOD[1]); g.rect(19, 26, 2, 14, WOOD[1]);
  // The heap.
  for (let x = 4; x < 32; x++) {
    const d = (x - 19) / 13;
    const top = Math.round(26 + 11 * d * d + roll(x + 3) * 1.5);
    for (let y = top; y < 40; y++) g.set(x, y, roll(x * 9 + y) > 0.55 ? CHAR[2] : SOFT[1]);
    g.set(x, top, roll(x) > 0.5 ? SOFT[3] : CHAR[3]);
  }
  ell(g, 19, 31, 4, 2, SOFT[0]);
  ell(g, 19, 32, 3, 1, '#5e5a55');
  for (const [x, y] of [[6, 38], [28, 37], [12, 36], [25, 34]]) { g.rect(x, y, 2, 2, CHAR[1]); g.set(x, y, '#5a5450'); }
  g.outline(OUT);
  return g.rows();
}

// The spider. A LITTLE one: its web in a corner of the plaster, and itself on a thread below it,
// going up and down (frame).
function littleSpider(frame) {
  const g = new Grid(16, 30);
  const W = '#d8d4cc';
  for (const r of [2, 4, 6]) {
    g.line(8 - r, 6, 8, 6 - r, W); g.line(8, 6 - r, 8 + r, 6, W);
    g.line(8 + r, 6, 8, 6 + r, W); g.line(8, 6 + r, 8 - r, 6, W);
  }
  g.line(1, 6, 15, 6, W); g.line(8, 0, 8, 12, W);
  const sy = [19, 21, 22, 21][frame % 4];
  g.line(8, 7, 8, sy - 2, '#c8c4bc');
  ell(g, 8, sy, 1.6, 1.6, '#1a1614');
  g.rect(7, sy - 2, 3, 1, '#2a2420');
  for (const dx of [-3, -2, 2, 3]) g.line(8, sy, 8 + dx, sy + (Math.abs(dx) === 3 ? 1 : -1), '#1a1614');
  g.set(7, sy - 1, '#ffffff'); g.set(9, sy - 1, '#ffffff');
  return g.rows();
}

// The way on: steps down at the kitchen's far end, through a low brick arch into the next cellar,
// a stub of candle in a niche beside it. Two tiles.
function cellarSteps() {
  const g = new Grid(32, 40);
  g.rect(1, 4, 30, 36, BRICK[2]);
  for (let y = 6; y < 40; y += 3) for (let x = 1 + ((y / 3) % 2 ? 0 : 2); x < 31; x += 4) g.rect(x, y, 3, 1, BRICK[1]);
  ell(g, 16, 14, 11, 9, BRICK[1]);
  ell(g, 16, 15, 9, 8, CHAR[0]);
  g.rect(7, 15, 18, 25, CHAR[0]);
  for (let s = 0; s < 4; s++) {
    const y = 37 - s * 4;
    const inset = s * 2;
    g.rect(7 + inset, y, 18 - inset * 2, 2, s ? STONE[s === 1 ? 2 : 1] : STONE[3]);
    g.rect(7 + inset, y, 18 - inset * 2, 1, s ? STONE[s === 1 ? 3 : 2] : STONE[4]);
  }
  // The niche and its candle stub.
  g.rect(26, 18, 4, 5, CHAR[1]); g.rect(27, 20, 2, 3, '#e8e0d0'); g.set(27, 19, '#ffd890');
  g.outline(OUT);
  return g.rows();
}

// The kitchen table, scrubbed pale: a teapot under a striped cosy, two cups, a jar of jam with the
// spoon left in, and a note propped against the pot. Two tiles.
function kitchenTable() {
  const g = new Grid(36, 26);
  g.rect(3, 15, 2, 11, WOOD[1]); g.rect(31, 15, 2, 11, WOOD[1]); g.rect(7, 16, 2, 9, WOOD[0]); g.rect(27, 16, 2, 9, WOOD[0]);
  g.rect(1, 11, 34, 5, '#a88a62'); g.rect(1, 11, 34, 1, '#c8aa80'); g.rect(1, 15, 34, 1, '#7a6040');
  // The pot in its cosy.
  ell(g, 13, 7, 5, 5, '#a83a2a');
  for (let y = 3; y < 12; y += 3) g.rect(8, y, 11, 1, '#d8a840');
  g.rect(12, 1, 3, 2, '#e8e0d0');
  g.rect(8, 11, 11, 1, '#7a2a22');
  // The note against it.
  g.poly([[18, 5], [24, 4], [25, 11], [19, 11]], '#e8e0d0');
  g.line(19, 7, 23, 6, '#4a4a5a'); g.line(20, 9, 23, 8, '#4a4a5a');
  // Cups, and the jam with its spoon.
  g.rect(4, 8, 3, 3, '#e8e0d0'); g.set(7, 9, '#e8e0d0');
  g.rect(28, 8, 3, 3, '#e8e0d0'); g.set(27, 9, '#e8e0d0');
  g.rect(31, 6, 3, 5, GLASS[2]); g.rect(31, 7, 3, 4, JAM[2]); g.line(33, 3, 32, 6, IRON[3]);
  g.outline(OUT);
  return g.rows();
}

// Inside the door: the step down, two worn stone treads, and on the top one a smear of jam (flat).
function kitchenStep() {
  const g = new Grid(32, 12);
  g.rect(2, 1, 28, 5, STONE[2]); g.rect(2, 1, 28, 1, STONE[3]);
  g.rect(4, 6, 24, 5, STONE[1]); g.rect(4, 6, 24, 1, STONE[2]);
  ell(g, 16, 3, 6, 1, STONE[3]);
  ell(g, 21, 3, 2, 1, JAM[1]); g.set(20, 3, JAM[2]);
  return g.rows();
}

// The oak bar off the door, on the boards where Bramble dropped it (as long as he is).
function barDown() {
  const g = new Grid(30, 8);
  g.rect(1, 2, 28, 4, WOOD[2]); g.rect(1, 2, 28, 1, WOOD[3]); g.rect(1, 5, 28, 1, WOOD[1]);
  g.set(6, 3, WOOD[1]); g.set(21, 4, WOOD[1]);
  g.outline(OUT);
  return g.rows();
}
// Last night's slide:a great soft fan of ash come down off the bank across the row, burying
// it to the lintels. Three tiles wide (stands on solid tiles).
function slide() {
  const g = new Grid(56, 44);
  for (let x = 0; x < 56; x++) {
    const d = (x - 20) / 36;
    const t = Math.round(2 + 30 * Math.max(0, d) ** 1.4 + Math.abs(Math.min(0, d)) * 20 + roll(x + 2) * 2);
    g.rect(x, t, 1, 44 - t, SOFT[1]);
    g.set(x, t, SOFT[3]);
    if (roll(x + 9) > 0.6) g.set(x, t + 1, SOFT[2]);
  }
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(roll(i + 101) * 54) + 1;
    const y = 14 + Math.floor(roll(i + 131) * 28);
    if (g.get(x, y)) g.rect(x, y, 2 + (i % 3), 1, i % 2 ? SOFT[0] : SOFT[2]);
  }
  // A broken shutter and a chimney pot carried down in it.
  g.rect(14, 30, 8, 3, '#5a4a3a'); g.rect(14, 30, 8, 1, '#7a6a52');
  g.rect(34, 24, 4, 5, BRICK[2]); g.rect(34, 24, 4, 1, BRICK[3]);
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// THE SMITHY
// =====================================================================
// The forge that never went out: a low brick hearth in a dug-out cellar, its coals deep red
// and a hundred years old, a hood going up into the dark, the bellows. Three tiles wide.
function forge(frame) {
  const g = new Grid(48, 44);
  // The hood and flue.
  g.poly([[8, 18], [14, 2], [34, 2], [40, 18]], BRICK[1]);
  for (let y = 4; y < 18; y += 3) g.line(10, y, 38, y, BRICK[0]);
  g.rect(14, 0, 20, 3, BRICK[2]);
  // The hearth: brick, a deep mouth, the coals.
  g.rect(4, 18, 40, 24, BRICK[2]);
  for (let y = 20; y < 42; y += 4) for (let x = 4 + ((y / 4) % 2 ? 0 : 3); x < 44; x += 7) g.rect(x, y, 5, 1, BRICK[1]);
  g.rect(4, 18, 40, 2, BRICK[3]);
  g.rect(10, 24, 28, 12, '#1a0c08');
  const glow = [HOT[0], HOT[1], HOT[2]];
  for (let i = 0; i < 26; i++) {
    const x = 11 + Math.floor(roll(i + 300) * 26);
    const y = 30 + Math.floor(roll(i + 330) * 6);
    const k = (i + frame) % 5;
    g.rect(x, y, 2, 1, k < 2 ? glow[0] : k < 4 ? glow[1] : glow[2]);
  }
  ell(g, 24, 32, 7, 2, glow[1]);
  ell(g, 24, 32, 3, 1, glow[2]);
  // Sparks going up.
  for (let i = 0; i < 4; i++) g.set(16 + i * 5 + (frame % 2), 26 - ((frame + i * 3) % 4), i % 2 ? HOT[2] : HOT[1]);
  // The bellows on the left.
  g.poly([[0, 30], [6, 26], [6, 36]], '#6a4024'); g.rect(0, 29, 2, 3, WOOD[2]);
  g.rect(4, 42, 40, 2, '#3a2a20');
  g.outline(OUT);
  return g.rows();
}
// A rack of tongs and hammers on the wall.
function toolRack() {
  const g = new Grid(32, 22);
  g.rect(1, 2, 30, 3, WOOD[1]); g.rect(1, 2, 30, 1, WOOD[3]);
  for (let i = 0; i < 6; i++) {
    const x = 4 + i * 5;
    g.set(x, 4, IRON[0]);
    if (i % 2) { g.rect(x, 5, 1, 13, IRON[2]); g.rect(x - 1, 17, 3, 3, IRON[1]); }
    else { g.line(x - 1, 5, x - 2, 19, IRON[2]); g.line(x + 1, 5, x + 2, 19, IRON[2]); }
  }
  g.outline(OUT);
  return g.rows();
}
// A quench tub, a skin of ash on the water.
function quench() {
  const g = new Grid(20, 16);
  ell(g, 10, 8, 8, 6, WOOD[1]); g.rect(2, 8, 17, 7, WOOD[1]);
  ell(g, 10, 6, 7, 3, '#3a4a4e'); ell(g, 9, 5, 3, 1, '#7a8a8a');
  g.rect(2, 9, 17, 1, IRON[2]); g.rect(2, 13, 17, 1, IRON[2]);
  g.outline(OUT);
  return g.rows();
}
// Ash swept into a neat drift along a wall (flat, against the bottom of the wall).
function sweptDrift() {
  const g = new Grid(48, 8);
  for (let x = 0; x < 48; x++) {
    const t = Math.round(2 + Math.sin(x * 0.3) * 1.2 + roll(x + 7) * 1.5);
    g.rect(x, t, 1, 8 - t, SOFT[1]);
    g.set(x, t, SOFT[3]);
  }
  return g.rows();
}

// =====================================================================
// THE INN
// =====================================================================
// The board of old pictures: a whole wall of them pinned up, the green town as it was, each
// one a little frame of colour in the grey: the square, the fields, the hill with a kite, the
// fair, the mill, a wedding. Four tiles wide.
function pictureBoard() {
  const g = new Grid(64, 30);
  g.rect(0, 0, 64, 30, WOOD[1]); g.rect(0, 0, 64, 1, WOOD[3]); g.rect(0, 29, 64, 1, WOOD[0]);
  const pics = [[3, 3, 14, 10], [20, 2, 12, 9], [35, 4, 12, 8], [50, 2, 11, 11], [4, 16, 10, 10], [17, 14, 13, 12], [33, 15, 12, 10], [48, 16, 13, 10]];
  pics.forEach(([x, y, w, h], i) => {
    g.rect(x - 1, y - 1, w + 2, h + 2, '#e8dcc0');
    // Sky, a green field, and a little thing in each (a roof, a tree, a kite, a tent).
    g.rect(x, y, w, Math.ceil(h / 2), i % 3 === 1 ? '#a8c8d8' : '#c8d8e0');
    g.rect(x, y + Math.ceil(h / 2), w, Math.floor(h / 2), [GREEN[2], GREEN[1], GREEN[3]][i % 3]);
    if (i % 4 === 0) { g.rect(x + 3, y + h / 2 - 3, 5, 3, '#c8a888'); g.poly([[x + 2, y + h / 2 - 3], [x + 5, y + 1], [x + 9, y + h / 2 - 3]], '#8a3a2a'); }
    if (i % 4 === 1) { ell(g, x + w / 2, y + h / 2 - 1, 3, 3, GREEN[0]); g.rect(x + w / 2, y + h / 2 + 1, 1, 3, WOOD[1]); }
    if (i % 4 === 2) { g.poly([[x + w - 4, y + 1], [x + w - 2, y + 3], [x + w - 4, y + 5], [x + w - 6, y + 3]], '#e0c040'); g.line(x + w - 4, y + 5, x + 3, y + h - 2, '#5a5a5a'); }
    if (i % 4 === 3) { g.poly([[x + 2, y + h - 2], [x + w / 2, y + 2], [x + w - 2, y + h - 2]], '#e8e0d0'); g.rect(x + w / 2 - 1, y + h - 4, 2, 2, '#c83a3a'); }
    g.set(x + Math.floor(w / 2), y - 2, '#a83a2a');
  });
  g.outline(OUT);
  return g.rows();
}
// The inn's window: ash right up to the sill on the other side of the glass, grey light.
function ashWindow() {
  const g = new Grid(24, 22);
  g.rect(1, 1, 22, 18, WOOD[1]);
  g.rect(3, 3, 18, 14, '#8a8680');
  g.rect(3, 3, 18, 5, '#a8a49c');
  // The ash on the far side of the glass, its face pressed flat against it, soft-edged.
  for (let x = 3; x < 21; x++) { const t = 8 + Math.round(Math.sin(x * 0.5) * 1.5); g.rect(x, t, 1, 17 - t, '#6e6a64'); g.set(x, t, '#9a968e'); }
  g.rect(11, 3, 1, 14, WOOD[1]); g.rect(3, 9, 18, 1, WOOD[1]);
  g.rect(0, 19, 24, 3, WOOD[2]); g.rect(0, 19, 24, 1, WOOD[3]);
  // A pot of green on the inside sill, all the same.
  g.rect(9, 15, 6, 4, POT[2]); g.rect(9, 15, 6, 1, POT[3]); ell(g, 12, 13, 3, 2, GREEN[1], GREEN[2]);
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// THE POT GARDEN
// =====================================================================
// The window-house: a lean-to glasshouse made of a hundred old windows taken out of the
// buried houses, every frame a different size and colour, leaded and plain, round-topped and
// square, a hundred years of houses holding the warmth in. Five tiles wide.
function windowHouse() {
  const g = new Grid(80, 56);
  // The frame: posts and a sloping roof.
  g.poly([[2, 20], [40, 2], [78, 20], [78, 54], [2, 54]], '#2a2420');
  const frames = ['#5a3a2a', '#3a4a5a', '#6a5a3a', '#4a3a4a', '#3e5234', '#7a3a2a', '#e8e0d0'];
  // Windows packed into it, mismatched.
  let x = 4;
  let k = 0;
  while (x < 74) {
    const w = 7 + Math.floor(roll(k + 1) * 6);
    let y = 22;
    while (y < 50) {
      const h = 6 + Math.floor(roll(k * 7 + y) * 7);
      const hh = Math.min(h, 52 - y);
      const fc = frames[(k + y) % frames.length];
      g.rect(x, y, Math.min(w, 76 - x), hh, fc);
      g.rect(x + 1, y + 1, Math.min(w, 76 - x) - 2, hh - 2, roll(k + y) > 0.5 ? GLASS[1] : GLASS[2]);
      if (roll(k * 3 + y) > 0.7) g.rect(x + 1, y + 1, 2, 1, GLASS[3]);
      // Greens growing up behind the glass.
      g.rect(x + 1, y + hh - 3, Math.min(w, 76 - x) - 2, 2, GREEN[1 + (k % 2)]);
      y += hh;
      k++;
    }
    x += w;
  }
  // The roof panes, slanting.
  for (let i = 0; i < 9; i++) {
    const rx = 8 + i * 7;
    const ry = 20 - Math.round((rx < 40 ? rx - 2 : 78 - rx) * 0.47);
    g.rect(rx, ry + 2, 6, 3, GLASS[2]);
    g.set(rx + 1, ry + 2, GLASS[3]);
  }
  g.line(2, 20, 40, 2, WOOD[2]); g.line(40, 2, 78, 20, WOOD[2]);
  g.rect(38, 0, 4, 4, SOFT[3]);
  // A door in the middle, a round-topped one from a chapel.
  g.rect(34, 34, 12, 20, '#5a3a22'); ell(g, 40, 34, 6, 4, '#5a3a22'); g.rect(36, 36, 8, 18, GLASS[1]); g.rect(39, 36, 1, 18, '#5a3a22');
  g.rect(0, 54, 80, 2, '#4a4038');
  g.outline(OUT);
  return g.rows();
}
// The tub tree: a small apple tree in half a barrel, the only tree in Hearth with leaves.
function tubTree(frame) {
  const g = new Grid(40, 52);
  // The tub.
  g.rect(9, 36, 22, 14, WOOD[1]); g.rect(9, 36, 22, 2, WOOD[3]); g.rect(9, 40, 22, 1, IRON[2]); g.rect(9, 46, 22, 1, IRON[2]);
  for (const x of [13, 18, 23, 27]) g.rect(x, 38, 1, 12, WOOD[0]);
  // Trunk and branches.
  g.rect(18, 22, 4, 15, WOOD[1]); g.rect(18, 22, 1, 15, WOOD[2]);
  g.line(19, 24, 10, 14, WOOD[1]); g.line(21, 22, 30, 12, WOOD[1]);
  // The crown, stirring a little.
  const s = frame % 2;
  ell(g, 20, 14, 15, 11, GREEN[1], GREEN[2], GREEN[0]);
  ell(g, 12 + s, 10, 6, 5, GREEN[2], GREEN[3]);
  ell(g, 28 - s, 12, 6, 5, GREEN[1], GREEN[2], GREEN[0]);
  for (const [ax, ay] of [[14, 16], [24, 9], [29, 17], [10, 12], [20, 20]]) { g.rect(ax, ay, 2, 2, '#c83a2a'); g.set(ax, ay, '#e86a4a'); }
  g.outline(OUT);
  return g.rows();
}
// Pots of green on a shelf (three kinds, so the tiers don't look stamped).
function potShelf(kind) {
  const g = new Grid(32, 20);
  g.rect(0, 15, 32, 3, WOOD[2]); g.rect(0, 15, 32, 1, WOOD[3]); g.rect(2, 18, 2, 2, WOOD[0]); g.rect(28, 18, 2, 2, WOOD[0]);
  for (let i = 0; i < 4; i++) {
    const x = 2 + i * 8 + Math.round(roll(i + kind * 9) * 2);
    const big = roll(i * 5 + kind) > 0.5;
    const pw = big ? 6 : 5;
    g.rect(x, 15 - (big ? 6 : 5), pw, big ? 6 : 5, POT[1 + ((i + kind) % 3)]);
    g.rect(x, 15 - (big ? 6 : 5), pw, 1, POT[3]);
    const kindOf = (i + kind) % 4;
    if (kindOf === 0) ell(g, x + pw / 2, 7, 3, 3, GREEN[1], GREEN[2], GREEN[0]);
    if (kindOf === 1) { g.rect(x + 2, 3, 1, 7, GREEN[0]); g.rect(x, 5, 2, 1, GREEN[2]); g.rect(x + 3, 4, 2, 1, GREEN[2]); g.set(x + 2, 2, '#e0c040'); }
    if (kindOf === 2) { ell(g, x + pw / 2, 8, 3, 2, GREEN[2], GREEN[3]); g.set(x + 1, 7, '#e8e0f0'); g.set(x + 4, 8, '#e8e0f0'); }
    if (kindOf === 3) { g.rect(x + 1, 5, 1, 5, GREEN[1]); g.rect(x + 3, 4, 1, 6, GREEN[1]); g.rect(x + 2, 6, 1, 4, GREEN[0]); }
  }
  g.outline(OUT);
  return g.rows();
}
// One pot standing alone on the floor, with a seedling hardly up (Bramble's, later).
function potSeedling() {
  const g = new Grid(12, 14);
  g.rect(2, 6, 8, 8, POT[2]); g.rect(2, 6, 8, 1, POT[3]); g.rect(3, 13, 6, 1, POT[0]);
  g.rect(3, 7, 6, 1, '#3a2a1a');
  g.rect(6, 3, 1, 4, GREEN[2]); g.set(5, 3, GREEN[3]); g.set(7, 2, GREEN[3]);
  g.outline(OUT);
  return g.rows();
}
// An empty pot with a stick in it and a label: "BRAMBLE'S. FOR LATER." (draft)
function potEmpty() {
  const g = new Grid(12, 18);
  g.rect(2, 10, 8, 8, POT[2]); g.rect(2, 10, 8, 1, POT[3]); g.rect(3, 17, 6, 1, POT[0]);
  g.rect(3, 11, 6, 1, '#3a2a1a');
  g.rect(6, 1, 1, 10, WOOD[3]); g.rect(4, 1, 5, 3, '#e8e0d0');
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// THE OLD SQUARE (then and now)
// =====================================================================
// The top of the clock tower, all that shows of it: the clock face, stopped at ten past four,
// its little slate roof and weather-cock above the drift. Two tiles wide.
function clockTop() {
  const g = new Grid(32, 56);
  g.rect(6, 22, 20, 30, STONE[2]); g.rect(6, 22, 2, 30, STONE[3]);
  for (let y = 26; y < 52; y += 5) g.rect(6, y, 20, 1, STONE[1]);
  g.poly([[3, 23], [16, 8], [29, 23]], '#3a3840'); g.line(3, 23, 16, 8, '#56545e');
  g.rect(15, 1, 2, 8, IRON[1]); g.line(11, 3, 21, 3, IRON[2]); g.poly([[18, 1], [22, 3], [18, 5]], IRON[2]);
  // The face.
  ell(g, 16, 34, 7, 7, '#e8e0cc'); ell(g, 16, 34, 6, 6, '#f4ecd8');
  for (let h = 0; h < 12; h++) { const a = (h / 12) * Math.PI * 2; g.set(16 + Math.round(Math.sin(a) * 5), 34 - Math.round(Math.cos(a) * 5), '#4a4038'); }
  g.line(16, 34, 18, 33, '#2a2420');   // the hour hand, just past four
  g.line(16, 34, 18, 31, '#2a2420');   // the minute hand, at two (ten past)
  g.rect(3, 22, 26, 1, SOFT[3]);
  ashFoot(g, 0, 31, 55, 6, SOFT);
  g.outline(OUT);
  return g.rows();
}
// The stone hare of the square: just his ears and the top of his head out of the ash.
function hareEars() {
  const g = new Grid(20, 26);
  g.rect(5, 2, 3, 14, STONE[2]); g.rect(5, 2, 1, 14, STONE[3]); ell(g, 6, 2, 1.5, 2, STONE[2]);
  g.rect(11, 4, 3, 12, STONE[2]); g.rect(11, 4, 1, 12, STONE[3]); ell(g, 12, 4, 1.5, 2, STONE[2]);
  ell(g, 10, 18, 6, 4, STONE[2], STONE[3], STONE[1]);
  g.set(7, 18, STONE[0]); g.set(12, 18, STONE[0]);
  g.rect(5, 1, 3, 1, SOFT[3]); g.rect(11, 3, 3, 1, SOFT[3]);
  ashFoot(g, 0, 19, 25, 5, SOFT);
  g.outline(OUT);
  return g.rows();
}
// The linden's crown, burnt black, coming up out of the drift: a few bare limbs.
function lindenTop() {
  const g = new Grid(48, 40);
  g.rect(22, 22, 5, 18, CHAR[2]);
  const limbs = [[24, 24, 8, 4], [24, 22, 14, 6], [25, 24, 40, 8], [24, 20, 30, 2], [24, 26, 44, 18], [23, 26, 4, 16]];
  for (const [x0, y0, x1, y1] of limbs) g.thick(x0, y0, x1, y1, 2, CHAR[1]);
  for (const [x, y] of [[8, 4], [14, 6], [40, 8], [30, 2], [44, 18], [4, 16]]) { g.line(x, y, x + (x < 24 ? -3 : 3), y - 3, CHAR[1]); g.line(x, y, x + (x < 24 ? 2 : -2), y - 4, CHAR[1]); }
  ashFoot(g, 6, 42, 39, 6, SOFT);
  g.outline(OUT);
  return g.rows();
}
// The tops of two market-stall poles, a scrap of awning still on one.
function stallPoles() {
  const g = new Grid(36, 30);
  g.rect(6, 4, 2, 26, WOOD[1]); g.rect(28, 6, 2, 24, WOOD[1]);
  g.poly([[7, 4], [29, 6], [24, 11], [10, 9]], '#8a5a3a');
  for (let x = 10; x < 26; x += 4) g.rect(x, 8, 2, 2, '#c8a860');
  ashFoot(g, 0, 35, 29, 5, SOFT);
  g.outline(OUT);
  return g.rows();
}
// The old picture of the square on an easel the folk set up at the bowl's rim, under a scrap
// of oilcloth: a small painting in a gilt frame.
function easel() {
  const g = new Grid(26, 34);
  g.line(5, 33, 11, 3, WOOD[2]); g.line(21, 33, 15, 3, WOOD[2]); g.line(13, 6, 13, 33, WOOD[1]);
  g.rect(3, 6, 20, 16, '#c8a040'); g.rect(3, 6, 20, 1, '#e8c860');
  g.rect(5, 8, 16, 12, '#c8d8e0');
  g.rect(5, 14, 16, 6, GREEN[2]);
  g.rect(12, 9, 3, 6, STONE[3]); g.poly([[11, 9], [13, 7], [16, 9]], '#3a3840');
  ell(g, 18, 12, 3, 3, GREEN[1]);
  g.rect(7, 13, 1, 3, STONE[2]); g.rect(8, 12, 1, 4, STONE[2]);
  g.rect(3, 22, 20, 2, WOOD[2]);
  g.poly([[2, 4], [24, 4], [22, 7], [4, 7]], '#6a7a5a');
  g.outline(OUT);
  return g.rows();
}
// The tin box under the linden, dug up: dented, the lid's painting of the square nearly gone,
// "OPEN IN 100 YEARS" still there in white letters.
function tinBox(open) {
  const g = new Grid(20, 14);
  g.rect(2, 5, 16, 8, '#5a6a7a'); g.rect(2, 5, 16, 1, '#7a8a9a'); g.rect(2, 12, 16, 1, '#3a4a5a');
  if (open) { g.rect(2, 0, 16, 5, '#5a6a7a'); g.rect(3, 6, 14, 5, '#e8e0cc'); g.rect(4, 7, 5, 4, '#f4ecd8'); g.rect(10, 6, 6, 5, '#d8c8a8'); }
  else { g.rect(2, 3, 16, 3, '#6a7a8a'); for (let i = 0; i < 6; i++) g.set(4 + i * 2, 4, '#e8e4dc'); }
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// THE TRAY RUN
// =====================================================================
function teaTray(kind) {
  const g = new Grid(18, 8);
  const c = ['#c8a050', '#9a9aa0', '#a8643a'][kind];
  ell(g, 9, 4, 8, 3, c, '#e8e0c0', '#6a5a40');
  ell(g, 9, 4, 6, 2, c);
  g.outline(OUT);
  return g.rows();
}
// The finish line: a post with a scrap of red flag, a line scratched across the ash.
function finishFlag(frame) {
  const g = new Grid(20, 30);
  g.rect(4, 4, 2, 26, WOOD[2]); g.rect(4, 4, 1, 26, WOOD[3]);
  const f = frame % 2;
  g.poly([[6, 5], [17, 7 + f], [6, 12]], '#b83a2c'); g.line(6, 7, 15, 8 + f, '#d85a40');
  ashFoot(g, 0, 10, 29, 2, SOFT);
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// THE NORTH TRENCH
// =====================================================================
// Haw's watch tower: a ladder of old doors nailed one above the other up the bank, a little
// platform on top with a rail, a coat on a peg. Two tiles wide, very tall.
function watchTower() {
  const g = new Grid(32, 84);
  g.rect(4, 10, 3, 74, WOOD[1]); g.rect(25, 10, 3, 74, WOOD[1]);
  const doors = ['#6a2a22', '#3a4a5a', '#5a4a22', '#3e5234', '#7a5a3a'];
  for (let i = 0; i < 5; i++) {
    const y = 16 + i * 13;
    g.rect(7, y, 18, 12, doors[i]);
    g.rect(9, y + 2, 14, 1, '#2a201a'); g.rect(20, y + 6, 2, 1, '#c8a050');
  }
  for (let y = 18; y < 84; y += 6) g.rect(2, y, 28, 1, WOOD[2]);
  g.rect(0, 8, 32, 3, WOOD[2]); g.rect(0, 8, 32, 1, WOOD[3]);
  g.rect(1, 0, 2, 8, WOOD[1]); g.rect(29, 0, 2, 8, WOOD[1]); g.rect(1, 2, 30, 1, WOOD[1]);
  g.rect(22, 3, 4, 5, '#4a5a6a');
  g.outline(OUT);
  return g.rows();
}
// The warning board: a slab of planks nailed to a post, scratched with marks in fives for
// every night the sky went that colour, and a few words burnt in.
function warningBoard() {
  const g = new Grid(36, 36);
  g.rect(16, 18, 4, 18, WOOD[1]);
  g.rect(1, 1, 34, 20, WOOD[2]); g.rect(1, 1, 34, 1, WOOD[3]); g.rect(1, 20, 34, 1, WOOD[0]);
  // Tallies in fives, row after row, in two hands.
  for (let r = 0; r < 3; r++) for (let n = 0; n < 5; n++) {
    const x = 4 + n * 6;
    const y = 4 + r * 5;
    for (let s = 0; s < 4; s++) g.rect(x + s, y, 1, 3, '#2a1e16');
    g.line(x - 1, y + 2, x + 4, y, '#2a1e16');
  }
  // A smear of blue-green chalk at the corner, rubbed in.
  g.rect(28, 15, 4, 3, '#3a8a8a'); g.set(29, 15, '#5ac0b8');
  g.outline(OUT);
  return g.rows();
}
// The end of the digging: a last shovel left standing where the trench stops, and a rope
// strung across on two stakes with a rag on it.
function lastRope(frame) {
  const g = new Grid(48, 22);
  g.rect(3, 6, 2, 16, WOOD[1]); g.rect(43, 6, 2, 16, WOOD[1]);
  const sag = (x) => 7 + Math.round(Math.sin(((x - 4) / 40) * Math.PI) * 3);
  for (let x = 4; x <= 43; x++) g.set(x, sag(x), '#8a7a5a');
  const f = frame % 2;
  g.poly([[22, sag(22)], [26, sag(26)], [25 + f, sag(24) + 6], [22 - f, sag(22) + 5]], '#b83a2c');
  ashFoot(g, 0, 47, 21, 2, SOFT);
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// The sprites
// =====================================================================
export const HD_PROP_SPRITES = {
  hd_soft_drift: softDrift(0), hd_soft_drift_dig: softDrift(1), hd_soft_drift_dug: softDrift(2),
  hd_soft_mound: softMound(0), hd_soft_mound_dig: softMound(1), hd_soft_mound_dug: softMound(2),
  hd_gate_dug: gateDug(),
  hd_tunnel_mouth: tunnelMouth(),
  hd_shovel_rack: shovelRack(),
  hd_pop_board: popBoard(),
  hd_barrow: barrow(),
  hd_wagon: wagon(),
  hd_broom_lean: broomLean(),
  hd_swept_step: sweptStep(),
  hd_chimney: chimneyStack(0),
  hd_cellar_door: cellarDoor(false), hd_cellar_door_open: cellarDoor(true),
  hd_door_bar: doorBar(false), hd_door_bar_on: doorBar(true),
  // (draft, 28 Nov 2026) Thimble's house and its kitchen.
  hd_thimble_house: thimbleHouse(0), hd_kitchen_range: kitchenRange(0), hd_jam_bench: jamBench(), hd_jam_spill: jamSpill(),
  hd_chute_heap: chuteHeap(), hd_little_spider: littleSpider(0), hd_cellar_steps: cellarSteps(), hd_kitchen_table: kitchenTable(),
  hd_kitchen_step: kitchenStep(), hd_bar_down: barDown(),
  hd_jar_shelf: jarShelf(),
  hd_apple_rack: appleRack(),
  hd_slide: slide(),
  hd_forge: forge(0),
  hd_tool_rack: toolRack(),
  hd_quench: quench(),
  hd_swept_drift: sweptDrift(),
  hd_picture_board: pictureBoard(),
  hd_ash_window: ashWindow(),
  hd_window_house: windowHouse(),
  hd_tub_tree: tubTree(0),
  hd_pots_a: potShelf(0), hd_pots_b: potShelf(1), hd_pots_c: potShelf(2),
  hd_pot_seedling: potSeedling(),
  hd_pot_empty: potEmpty(),
  hd_clock_top: clockTop(),
  hd_hare_ears: hareEars(),
  hd_linden_top: lindenTop(),
  hd_stall_poles: stallPoles(),
  hd_easel: easel(),
  hd_tin_box: tinBox(false), hd_tin_box_open: tinBox(true),
  hd_tray_a: teaTray(0), hd_tray_b: teaTray(1), hd_tray_c: teaTray(2),
  hd_finish_flag: finishFlag(0),
  hd_watch_tower: watchTower(),
  hd_warning_board: warningBoard(),
  hd_last_rope: lastRope(0),
  // The folk, standing (first frames of their animations below).
  hd_tamp: tamp(0), hd_delve: delve(0),
  hd_sweeper_stoat: sweeper(STOAT, 0, 1), hd_sweeper_vole: sweeper(VOLE, 0, -1), hd_sweeper_hare: sweeper(HARE, 0, 1),
  hd_peddler: peddler(0),
  hd_wether: wether(0),
  hd_nan_pell: nanPell(0),
  hd_hettie: hettieFigure(0), hd_hettie_forge: hettieForge(0),
  hd_sallow: sallow(0),
  hd_dibble: dibble(0), hd_dibble_shovel: dibble(0, { shovel: true }), hd_dibble_rise: dibbleRise(4),
  hd_kid_tray_a: trayKid(KID_A, 0), hd_kid_tray_b: trayKid(KID_B, 0, '#a8643a'),
  hd_midge: midge(0),
  hd_midge_empty: midge(0, false),
  hd_haw: haw(0),
  hd_tatter: tatter(0), hd_tatter_proud: tatter(0, { proud: true }),
};

// --- Animations ---
const four = (fn) => ({ a: fn(0), b: fn(1), c: fn(2), d: fn(3) });
export const HD_FORGE_SPRITES = { a: forge(0), b: forge(1), c: forge(2), d: forge(3), e: forge(4) };
export const HD_CHIMNEY_SPRITES = { a: chimneyStack(0), b: chimneyStack(1), c: chimneyStack(2), d: chimneyStack(3), e: chimneyStack(4), f: chimneyStack(5) };
export const HD_THIMBLE_HOUSE_SPRITES = { a: thimbleHouse(0), b: thimbleHouse(1), c: thimbleHouse(2), d: thimbleHouse(3), e: thimbleHouse(4), f: thimbleHouse(5) };
export const HD_KITCHEN_RANGE_SPRITES = { a: kitchenRange(0), b: kitchenRange(1), c: kitchenRange(2) };
export const HD_LITTLE_SPIDER_SPRITES = four(littleSpider);
export const HD_TUB_TREE_SPRITES = { a: tubTree(0), b: tubTree(0), c: tubTree(1), d: tubTree(1) };
export const HD_FINISH_FLAG_SPRITES = { a: finishFlag(0), b: finishFlag(1) };
export const HD_LAST_ROPE_SPRITES = { a: lastRope(0), b: lastRope(1) };
export const HD_TAMP_SPRITES = { a: tamp(0), b: tamp(1), c: tamp(2), d: tamp(3) };
export const HD_TAMP_DIG_SPRITES = { a: tamp(0, { dig: true }), b: tamp(1, { dig: true }), c: tamp(2, { dig: true }), d: tamp(3, { dig: true }) };
export const HD_DELVE_SPRITES = four(delve);
export const HD_SWEEPER_STOAT_SPRITES = four((f) => sweeper(STOAT, f, 1));
export const HD_SWEEPER_VOLE_SPRITES = four((f) => sweeper(VOLE, (f + 1) % 4, -1));
export const HD_SWEEPER_HARE_SPRITES = four((f) => sweeper(HARE, (f + 2) % 4, 1));
export const HD_PEDDLER_SPRITES = { a: peddler(0), b: peddler(0), c: peddler(2), d: peddler(0) };
export const HD_WETHER_SPRITES = four(wether);
export const HD_NAN_PELL_SPRITES = four(nanPell);
export const HD_HETTIE_SPRITES = { a: hettieFigure(0), b: hettieFigure(0), c: hettieFigure(0), d: hettieFigure(3) };
export const HD_HETTIE_FORGE_SPRITES = four(hettieForge);
export const HD_SALLOW_SPRITES = four(sallow);
export const HD_DIBBLE_SPRITES = four((f) => dibble(f));
export const HD_DIBBLE_HOP_SPRITES = four((f) => dibble(f, { hop: true }));
export const HD_DIBBLE_RISE_SPRITES = { a: dibbleRise(0), b: dibbleRise(1), c: dibbleRise(2), d: dibbleRise(3), e: dibbleRise(4) };
export const HD_KID_TRAY_A_SPRITES = { a: trayKid(KID_A, 0), b: trayKid(KID_A, 1) };
export const HD_KID_TRAY_B_SPRITES = { a: trayKid(KID_B, 0, '#a8643a'), b: trayKid(KID_B, 1, '#a8643a') };
export const HD_MIDGE_SPRITES = { a: midge(0), b: midge(0), c: midge(0), d: midge(3) };
export const HD_MIDGE_EMPTY_SPRITES = { a: midge(0, false), b: midge(0, false), c: midge(0, false), d: midge(3, false) };
export const HD_HAW_SPRITES = { a: haw(0), b: haw(0), c: haw(0), d: haw(3) };
export const HD_TATTER_SPRITES = { a: tatter(0), b: tatter(1), c: tatter(2), d: tatter(3) };
export const HD_TATTER_TALK_SPRITES = four((f) => tatter(f, { talk: true }));
export const HD_TATTER_PROUD_SPRITES = four((f) => tatter(f, { proud: true, talk: true }));
export const HD_TATTER_WALK_SPRITES = four((f) => tatter(f, { walk: true }));
const mirror = (rows) => rows.map((row) => [...row].reverse().join(''));
export const HD_TATTER_WALK_LEFT_SPRITES = { a: mirror(tatter(0, { walk: true })), b: mirror(tatter(1, { walk: true })), c: mirror(tatter(2, { walk: true })), d: mirror(tatter(3, { walk: true })) };
// (draft, 27 Nov 2026) Ferris moving properly: the strut (chest out, sword up, both ways), and the flourish,
// eight frames: the sword up, swept out to his right and down, a deep bow, and back up.
export const HD_TATTER_STRUT_SPRITES = four((f) => tatter(f, { strut: true }));
export const HD_TATTER_STRUT_LEFT_SPRITES = four((f) => mirror(tatter(f, { strut: true })));
export const HD_TATTER_FLOURISH_SPRITES = {
  a: tatter(0, { swing: 0, proud: true }), b: tatter(1, { swing: 35, proud: true }), c: tatter(2, { swing: 70, proud: true }),
  d: tatter(3, { swing: 105, proud: true }), e: tatter(0, { swing: 135, proud: true, bow: 2 }), f: tatter(1, { swing: 150, proud: true, bow: 3 }),
  g: tatter(2, { swing: 150, proud: true, bow: 3 }), h: tatter(3, { swing: 60, proud: true, bow: 1 }),
};

// How many tiles wide the big ones stand.
export const HD_FOOTPRINTS = {
  hd_gate_dug: 3, hd_tunnel_mouth: 2, hd_shovel_rack: 3, hd_pop_board: 2, hd_barrow: 2, hd_wagon: 4, hd_swept_step: 2,
  hd_cellar_door: 2, hd_cellar_door_open: 2, hd_jar_shelf: 2, hd_apple_rack: 2, hd_slide: 3, hd_forge: 3, hd_tool_rack: 2,
  hd_swept_drift: 3, hd_picture_board: 4, hd_ash_window: 2, hd_window_house: 5, hd_tub_tree: 2, hd_pots_a: 2, hd_pots_b: 2,
  hd_pots_c: 2, hd_clock_top: 2, hd_linden_top: 3, hd_stall_poles: 2, hd_easel: 2, hd_watch_tower: 2, hd_warning_board: 2,
  hd_last_rope: 3, hd_hettie_forge: 2, hd_nan_pell: 2, hd_wether: 1, hd_sallow: 1,
  hd_thimble_house: 9, hd_kitchen_range: 2, hd_jam_bench: 2, hd_jam_spill: 2, hd_chute_heap: 2, hd_cellar_steps: 2,
  hd_kitchen_table: 2, hd_kitchen_step: 2, hd_bar_down: 2,
};

// =====================================================================
// PORTRAITS (32x32, an idle face, a blink, expressions as patches) for Hettie and Ferris.
// =====================================================================
function face32(draw) {
  const g = Array.from({ length: 32 }, () => Array(32).fill('.'));
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < 32 && y < 32) g[y][x] = c; };
  const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
  const oval = (cx, cy, rx, ry, c, hi, lo) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const n = (x - cx) / rx;
      const m = (y - cy) / ry;
      if (n * n + m * m > 1) continue;
      const v = -0.6 * n - 0.8 * m;
      px(x, y, hi && v > 0.55 ? hi : lo && v < -0.5 ? lo : c);
    }
  };
  draw({ px, rect, oval });
  const out = g.map((row) => row.slice());
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    if (g[y][x] !== '.') continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g[y + dy]?.[x + dx] && g[y + dy][x + dx] !== '.')) out[y][x] = 'k';
  }
  return out.map((row) => row.join(''));
}
function patchesOf(base, rows) {
  const out = [];
  rows.forEach((row, y) => {
    if (row === base[y]) return;
    let x0 = 0;
    while (row[x0] === base[y][x0]) x0++;
    let x1 = row.length - 1;
    while (row[x1] === base[y][x1]) x1--;
    out.push([y, x0, row.slice(x0, x1 + 1)]);
  });
  return out;
}
function portrait(palette, faceFn, sets) {
  const base = { eyes: 'open', brow: 'plain', mouth: 'none' };
  const idle = faceFn(base);
  const blink = faceFn({ ...base, blink: true });
  const expressions = {};
  for (const [name, s] of Object.entries(sets)) expressions[name] = { patches: patchesOf(idle, faceFn({ ...base, ...s })), ...(s.closed ? { closed: true } : {}) };
  const eyes = idle.map((row, i) => (row === blink[i] ? -1 : i)).filter((i) => i >= 0);
  return { palette, eyes, expressions, idle, blink };
}

// Hettie: a broad white badger face, black stripes over the eyes, grey at the snout, small
// ears, a smut of soot on the nose, a leather collar, looking at you steadily.
// (draft) Her eyes are a warm brown so they show against the black stripes.
const HETTIE_PAL = { k: '#120c10', w: '#ffffff', W: '#e8e4dc', g: '#c8c4bc', G: '#8a8680', b: '#24201e', B: '#3e3a38', n: '#141010', p: '#4a3a3a', l: '#6a4024', L: '#8a5634', s: '#3a2a22', r: '#c87a6a', e: '#7a4a2a' };
function hettieFace(f) {
  return face32(({ px, rect, oval }) => {
    rect(4, 26, 24, 6, 'l'); rect(4, 26, 24, 1, 'L'); rect(10, 27, 12, 5, 's');
    oval(16, 16, 12.5, 11, 'W', 'w', 'g');
    oval(5, 7, 3, 3, 'b'); oval(27, 7, 3, 3, 'b'); px(5, 7, 'B'); px(27, 7, 'B');
    // The stripes: from the ears down over the eyes to the snout.
    for (let y = 6; y < 22; y++) { const w = y < 14 ? 4 : 3; const sx = 7 + Math.round((y - 6) * 0.35); rect(sx, y, w, 1, 'b'); rect(32 - sx - w, y, w, 1, 'b'); }
    oval(16, 23, 5.5, 4, 'g', 'W', 'G');
    rect(13, 21, 6, 3, 'n'); px(14, 21, 'G');
    rect(9, 14, 1, 1, 'G');
    // Eyes, (draft) centred in the stripes (left eye 10-12, right 19-21), shine on the outer corner.
    const y = 15;
    for (const [x, out] of [[10, 0], [19, 2]]) {
      if (f.blink) rect(x, y + 1, 3, 1, 'e');
      else if (f.eyes === 'arc') { px(x, y + 1, 'g'); px(x + 1, y, 'g'); px(x + 2, y + 1, 'g'); }
      else if (f.eyes === 'narrow') { rect(x, y + 1, 3, 1, 'e'); px(x + out, y + 1, 'w'); }
      else if (f.eyes === 'level') { rect(x, y + 1, 3, 1, 'e'); px(x + (out ? 0 : 2), y, 'e'); px(x + 1, y, 'e'); px(x + out, y + 1, 'w'); }
      else if (f.eyes === 'wide') { rect(x, y - 1, 3, 3, 'e'); px(x + out, y - 1, 'w'); }
      else { rect(x, y, 3, 2, 'e'); px(x + out, y, 'w'); }
    }
    // (draft) Brows as grey tufts, so they read on the black.
    if (f.brow === 'stern') { px(9, 12, 'G'); px(10, 12, 'G'); px(11, 13, 'G'); px(12, 13, 'G'); px(22, 12, 'G'); px(21, 12, 'G'); px(20, 13, 'G'); px(19, 13, 'G'); }
    if (f.brow === 'soft') { rect(10, 13, 3, 1, 'G'); rect(19, 13, 3, 1, 'G'); }
    if (f.brow === 'up') { rect(10, 12, 3, 1, 'G'); rect(19, 12, 3, 1, 'G'); }
    if (f.brow === 'tilt') { px(10, 13, 'G'); px(11, 13, 'G'); px(12, 12, 'G'); rect(19, 12, 3, 1, 'G'); }
    // (draft) Mouths sit under the nose, on the grey of her snout.
    if (f.mouth === 'smile') { px(13, 24, 'p'); rect(14, 25, 4, 1, 'p'); px(18, 24, 'p'); }
    if (f.mouth === 'grim') rect(14, 25, 4, 1, 'p');
    if (f.mouth === 'side') rect(16, 25, 3, 1, 'p');
    if (f.mouth === 'open') { rect(14, 24, 4, 2, 'p'); rect(15, 25, 2, 1, 'r'); }
    // Soot on the nose and a grey whisker or two.
    px(17, 20, 'G'); px(18, 19, 'G');
    px(7, 23, 'G'); px(25, 23, 'G');
  });
}
export const HETTIE_PORTRAIT = portrait(HETTIE_PAL, hettieFace, {
  stern: { brow: 'stern', mouth: 'grim', eyes: 'level' },
  smile: { eyes: 'arc', mouth: 'smile', brow: 'soft', closed: true },
  thinking: { eyes: 'narrow', brow: 'tilt', mouth: 'side' },
  surprised: { eyes: 'wide', brow: 'up', mouth: 'open' },
  gruff: { brow: 'stern', eyes: 'level' },
});

// Ferris: a bright orange fox face, white cheeks, big ears, a dented helm pushed back with a
// red plume, a green gorget, eyes a bit too wide.
const TATTER_PAL = { k: '#120c10', w: '#ffffff', o: '#d0702a', O: '#e89048', d: '#a04e1a', c: '#f0e8dc', C: '#d8ccbc', n: '#141010', e: '#2a1410', h: '#8a8e96', H: '#b8bcc4', j: '#5a5e66', r: '#c83a3a', R: '#e05a4a', g: '#3a7a5a', G: '#5aa07a', m: '#6a1e14', t: '#3a1a10' };
function tatterFace(f) {
  return face32(({ px, rect, oval }) => {
    rect(5, 27, 22, 5, 'g'); rect(5, 27, 22, 1, 'G');
    // Ears up past the helm.
    for (let y = 0; y < 10; y++) { const w = Math.max(1, Math.round(y * 0.6)); rect(5 + (9 - y) * 0.2, y + 2, w, 1, 'o'); rect(27 - w - (9 - y) * 0.2, y + 2, w, 1, 'o'); }
    px(6, 7, 't'); px(7, 8, 't'); px(25, 7, 't'); px(24, 8, 't');
    oval(16, 17, 11, 10, 'o', 'O', 'd');
    oval(10, 21, 5, 4, 'c'); oval(22, 21, 5, 4, 'c');
    oval(16, 23, 4, 3, 'c', 'c', 'C');
    rect(14, 21, 4, 2, 'n'); px(15, 21, 'C');
    // The helm.
    oval(16, 8, 10, 4, 'h', 'H', 'j');
    rect(6, 10, 21, 1, 'j');
    px(12, 6, 'j'); px(13, 7, 'j');
    for (let i = 0; i < 6; i++) { px(15 - i, 4 - Math.round(i * 0.6), i % 2 ? 'R' : 'r'); px(16 - i, 3 - Math.round(i * 0.5), 'r'); }
    const y = 15;
    for (const x of [9, 20]) {
      if (f.blink) rect(x, y + 1, 4, 1, 'e');
      else if (f.eyes === 'wide') { rect(x, y - 1, 4, 4, 'e'); px(x, y - 1, 'w'); px(x + 1, y - 1, 'w'); }
      else if (f.eyes === 'arc') { px(x, y + 1, 'e'); px(x + 1, y, 'e'); px(x + 2, y, 'e'); px(x + 3, y + 1, 'e'); }
      else if (f.eyes === 'down') { rect(x, y + 1, 4, 2, 'e'); px(x, y + 1, 'w'); }
      else { rect(x, y, 4, 3, 'e'); px(x, y, 'w'); }
    }
    if (f.brow === 'proud') { rect(8, 12, 5, 1, 'd'); rect(20, 12, 5, 1, 'd'); px(8, 13, 'd'); px(24, 13, 'd'); }
    if (f.brow === 'worry') { rect(9, 12, 3, 1, 'd'); px(12, 11, 'd'); rect(21, 12, 3, 1, 'd'); px(20, 11, 'd'); }
    // (draft) Mouths tucked up under the nose instead of on the chin.
    if (f.mouth === 'grin') { rect(12, 23, 8, 1, 'm'); rect(13, 24, 6, 1, 'w'); rect(14, 25, 4, 1, 'm'); px(11, 22, 'm'); px(20, 22, 'm'); }
    if (f.mouth === 'open') { rect(14, 23, 4, 1, 'm'); rect(13, 24, 6, 1, 'm'); rect(14, 25, 4, 1, 'm'); px(15, 24, 't'); px(16, 24, 't'); }
    if (f.mouth === 'wobble') { px(12, 24, 'm'); rect(13, 23, 2, 1, 'm'); rect(15, 24, 2, 1, 'm'); rect(17, 23, 2, 1, 'm'); px(19, 24, 'm'); }
    if (f.sweat) { px(26, 13, 'H'); px(26, 14, 'H'); px(25, 15, 'H'); }
  });
}
export const TATTER_PORTRAIT = portrait(TATTER_PAL, tatterFace, {
  proud: { brow: 'proud', mouth: 'grin' },
  shout: { brow: 'proud', mouth: 'open', eyes: 'wide' },
  surprised: { eyes: 'wide', mouth: 'open' },
  flustered: { eyes: 'wide', brow: 'worry', mouth: 'wobble', sweat: true },
  sad: { eyes: 'down', brow: 'worry' },
  smile: { eyes: 'arc', mouth: 'grin', closed: true },
});

// =====================================================================
// (draft) More of the town: the tray kids trudging back up, and the two hanging signs.
// =====================================================================
// A kid trudging back up the drift, dragging the tray behind on a string.
function kidTrudge(o, frame, tray = '#c8a050') {
  const g = new Grid(24, 22);
  ell(g, 5, 19, 4, 1.5, tray, '#e8c870', '#8a6a30');
  g.line(8, 18, 12, 14, '#8a7a5a');
  const f = folk({ ...o, w: 24, h: 22, bodyTop: 11 }, { step: (frame % 2) + 1, item: true });
  f.g.cells.forEach((row, y) => row.forEach((c, x) => { if (c) g.set(x + 3, y, c); }));
  g.rect(14, 15, 2, 3, o.coatLo);
  g.outline(OUT);
  return g.rows();
}
// A sign on an iron bracket fixed to the wall: the board hangs from the arm on two rings.
// Inn: a fire banked under a pot. Smith: an anvil.
function bracketSign(kind) {
  const g = new Grid(22, 26);
  // The bracket: a plate on the wall, an arm out, a curl under it.
  g.rect(0, 2, 3, 8, IRON[1]); g.set(1, 3, IRON[3]); g.set(1, 8, IRON[3]);
  g.rect(2, 4, 19, 2, IRON[2]); g.rect(2, 4, 19, 1, IRON[3]);
  g.line(3, 9, 10, 6, IRON[2]);
  g.set(6, 6, IRON[1]); g.set(18, 6, IRON[1]);
  g.rect(6, 6, 1, 3, IRON[1]); g.rect(18, 6, 1, 3, IRON[1]);
  // The board.
  g.rect(3, 9, 19, 14, WOOD[2]); g.rect(3, 9, 19, 1, WOOD[3]); g.rect(3, 22, 19, 1, WOOD[0]);
  if (kind === 'inn') {
    ell(g, 12, 18, 5, 2, HOT[1]); g.rect(9, 16, 7, 2, HOT[0]); g.set(12, 15, HOT[2]); g.set(10, 16, HOT[2]);
    g.rect(8, 12, 9, 3, IRON[1]); g.rect(8, 12, 9, 1, IRON[2]); g.rect(11, 11, 3, 1, IRON[1]);
  } else {
    g.rect(7, 13, 11, 3, IRON[1]); g.rect(7, 13, 11, 1, IRON[3]); g.rect(5, 14, 2, 1, IRON[1]);
    g.rect(10, 16, 5, 3, IRON[1]); g.rect(8, 19, 9, 2, IRON[0]);
  }
  g.rect(3, 8, 19, 1, SOFT[3]);
  g.outline(OUT);
  return g.rows();
}
Object.assign(HD_PROP_SPRITES, {
  hd_sign_inn: bracketSign('inn'),
  hd_sign_smith: bracketSign('smith'),
  hd_kid_walk_a: kidTrudge(KID_A, 0),
  // (27 Nov 2026) Sat still on their trays at the top and bottom of the run (hearthLife.js).
  hd_kid_tray_a_sat: trayKid(KID_A, 0, '#c8a050', true), hd_kid_tray_b_sat: trayKid(KID_B, 0, '#a8643a', true),
});
// (draft, 27 Nov 2026) One roof slate, for Ferris to throw at the Barrow Tortoise (the_roof_farm).
function roofSlate() {
  const g = new Grid(9, 6);
  g.poly([[1, 2], [7, 1], [8, 3], [2, 4]], '#4a4e58');
  g.line(2, 2, 7, 1, '#6a6e78');
  g.set(4, 3, '#3a3e48');
  g.outline(OUT);
  return g.rows();
}
HD_PROP_SPRITES.hd_roof_slate = roofSlate();
export const HD_KID_TRAY_A_WALK_SPRITES = { a: kidTrudge(KID_A, 0), b: kidTrudge(KID_A, 1) };
export const HD_KID_TRAY_B_WALK_SPRITES = { a: kidTrudge(KID_B, 0, '#a8643a'), b: kidTrudge(KID_B, 1, '#a8643a') };

// (draft, 27 Nov 2026) The gate dug through, for gate_choked (ash_town_gate): Tamp comes up out of
// the ash in the arch, nose first, and goes back down the same way; and the gate itself, from choked to
// dug, a stage at a time (the town gate's own picture, then hd_gate_dug's). Played as animations.
// From a figure's rows: up out of a heap of ash, `show` rows of it above the ash (taller each frame).
function riseFrom(full, w, h, frame) {
  const g = new Grid(w + 4, h + 2);
  const show = [Math.round(h * 0.22), Math.round(h * 0.45), Math.round(h * 0.7), h, h][frame];
  full.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === '.' || y > show) return;
    const yy = y + (h - show);
    if (yy < h + 2) g.cells[yy] && (g.cells[yy][x + 2] = AR_PALETTE[c]);
  }));
  ashFoot(g, 0, w + 3, h + 1, frame < 3 ? 6 : 3, SOFT);
  // Ash thrown up off him as he comes, a few grains in the air.
  if (frame >= 1) for (let i = 0; i < 7; i++) g.set(1 + Math.floor(roll(i + frame * 7) * (w + 2)), 2 + Math.floor(roll(i * 3 + frame * 5) * (h - 6)), SOFT[3]);
  return g.rows();
}
const tampRise = (frame) => riseFrom(tamp(frame === 4 ? 3 : 0, { dig: true }), 20, 22, frame);
export const HD_TAMP_RISE_SPRITES = { a: tampRise(0), b: tampRise(1), c: tampRise(2), d: tampRise(3), e: tampRise(4) };
export const HD_TAMP_SINK_SPRITES = { a: tampRise(3), b: tampRise(2), c: tampRise(1), d: tampRise(0), e: riseFrom([], 20, 22, 0) };
// The town gate, being dug through from the far side: 0 choked; 1 a spade blade pokes out low in the
// arch; 2 a hole a mole could get his head through; 3 a hole a person could stoop into; 4 dug, shored.
function gateDigging(stage) {
  const base = stage >= 4 ? gateDug() : AR_PROP_SPRITES.ar_town_gate;
  const g = new Grid(56, 56);
  base.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') g.cells[y][x] = AR_PALETTE[c]; }));
  if (stage === 0 || stage >= 4) return g.rows();
  // The ash packed in the arch, a shade lighter where it's been disturbed.
  g.poly([[14, 56], [42, 56], [42, 26], [36, 22], [20, 22], [14, 26]], ASH[2]);
  for (let i = 0; i < 18; i++) g.set(15 + Math.floor(roll(i * 5 + stage) * 26), 24 + Math.floor(roll(i * 7 + stage) * 30), ASH[3]);
  if (stage === 1) {
    // A spade blade through the ash, low down, and the ash cracking round it.
    g.rect(26, 44, 5, 4, STONE[3]); g.rect(26, 44, 5, 1, ASH[4]); g.rect(27, 48, 3, 1, STONE[1]);
    g.line(22, 45, 25, 46, ASH[0]); g.line(32, 46, 35, 44, ASH[0]); g.line(28, 49, 27, 52, ASH[0]);
  } else {
    const [rx, ry, cy] = stage === 2 ? [5, 5, 48] : [10, 12, 42];
    ell(g, 28, cy, rx, ry, '#2a2624');
    ell(g, 28, cy + 2, rx - 2, ry - 2, '#1a1614');
    // A ragged rim of ash round the hole, and spoil heaped at the arch's feet.
    for (let a = 0; a < 24; a++) {
      const t = (a / 24) * Math.PI * 2;
      g.set(Math.round(28 + Math.cos(t) * (rx + 1)), Math.round(cy + Math.sin(t) * (ry + 1)), ASH[4]);
    }
    if (stage === 3) {
      g.poly([[2, 56], [16, 56], [14, 49], [6, 48]], SOFT[1]);
      g.poly([[40, 56], [54, 56], [50, 48], [42, 49]], SOFT[1]);
      ell(g, 28, cy + 6, 1.5, 2, '#5a3a1a');
    }
  }
  return g.rows();
}
export const HD_GATE_DIG_SPRITES = { a: gateDigging(0), b: gateDigging(1), c: gateDigging(2), d: gateDigging(3), e: gateDigging(4) };
// The stages one by one, for a scene to swap between (gate_choked).
Object.assign(HD_PROP_SPRITES, { hd_gate_dig_1: gateDigging(1), hd_gate_dig_2: gateDigging(2), hd_gate_dig_3: gateDigging(3) });
