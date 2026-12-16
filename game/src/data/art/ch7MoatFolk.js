// The Moat's people (chapter 7 area 10, mt_1 to mt_12), draft 12 December 2026.
// The town round Whitewall's moat lives off the sea, the locks and the
// festival: seals, gulls, a puffin or two and an old cormorant, in oilskins,
// knitted caps, jerseys, shawls and sea boots. Their colours are the town's:
// sea blue, slate, salt white, net brown, oilskin yellow and a touch of
// festival red, so they never read as the blossom valley's folk (who wear
// kimono, white socks and wooden sandals).
//
// Named folk (each with a face in C7MT_PORTRAITS below, keyed c7_mt_<who>):
//   tolly       the lock-man: an old grey seal terrified of water, forty years
//               on the locks; buttoned to the chin in oilskin, a sou'wester,
//               and a lifebelt round his middle that he never takes off
//   sprat       Mother Sprat, the rumour fishwife: a big herring gull in a red
//               headscarf and a shawl, a basket of sprats, beak always half open
//   fenwick     the goldfish breeder: a tall, gentle old cormorant in a tweed
//               coat and little round spectacles, a goldfish bowl in his hand
//   starch      the washer twins: two young seals, the same dress, the same
//   mangle      apron, the same kerchief. Starch's kerchief bow is starched
//               bolt upright; Mangle's flops. That's the only difference.
//   odo         the crab-race bookie: a short round puffin in a red flat cap
//               and a check waistcoat, a pencil behind his ear, a chalk slate
//   dibs        the cocky boat kid: a seal pup in a red bobble cap and a
//               striped jersey, an oar twice his size over his shoulder
//   hake        the stall-keeper (the tackle shop): a big seal in a slate
//               watch cap, sleeves rolled, a moustache like a scrubbing brush
//   kite_girl   a little tern in a yellow oilskin smock, flying a paper fish
//   clerk       the gate clerk: a thin black-backed gull, a green eyeshade, a
//               ledger, a pen, and no surprises left in him
//   president   the President of the Society (the Brolly fan club): a stout
//               old seal lady, a feathered hat, a sash, the biggest rosette in
//               town, and a black umbrella carried like a sceptre
//
// Ordinary townsfolk: fisher (seal, oilskin, a string of fish), fisher_b
// (gull, navy jersey, red cap), net_mender (old gull, shawl, a hank of net),
// porter (seal, a sack on his back), festival_hand (gull in a red jacket with
// a coil of bunting), townswoman (spotted seal, blue headscarf, basket),
// scraper (gull in slate oilskin scraping rime with a long scraper), kid and
// kid_b (a gull chick, a seal pup), and three Society members in the same red
// rosettes: society_a (seal gent), society_b (gull lady in a bonnet),
// society_c (old puffin with a stick).
//
// Built with the same body kit as ch7Folk.js (C7F_KIT): every figure has the
// same exports and names as the valley folk, with `mt_` in front:
//   C7F_MT_<WHO>_SPRITES (standing), C7F_MT_<WHO>_WALK_DOWN/UP/RIGHT/LEFT_SPRITES,
// so 'c7f_mt_tolly' and 'c7f_mt_tolly_walk_down' are animations, and
// 'c7f_mt_tolly', 'c7f_mt_tolly_back', 'c7f_mt_tolly_side' are prop looks
// (C7F_MT_PROP_LOOKS, merged into PROP_SPRITES in props.js).
// Contact sheets: tools/folkSheet.html?set=moat&grid=4 and ...?set=moat&faces=1&kf=6.
//
// Colours: private characters U+ED00 to U+EDFF (no other art file uses them).

import { C7F_KIT } from './ch7Folk.js';
import { C7_FACE_KIT } from './ch7Faces.js';

const { Cv, figure, HEADS, AFTER, BASE, flip, eyesFront, eyeSide, apron, headscarf, brows, handAt, closedBrolly, headband } = C7F_KIT;

// --- Private colour characters ---
export const C7F_MT_PALETTE = {};
const CHAR_OF = new Map();
let nextChar = 0xed00;
function pal(table) {
  const map = {};
  for (const [letter, color] of Object.entries(table)) {
    if (!CHAR_OF.has(color)) {
      if (nextChar > 0xedff) throw new Error(`ch7MoatFolk.js: out of colour characters at ${color}`);
      const ch = String.fromCharCode(nextChar++);
      CHAR_OF.set(color, ch);
      C7F_MT_PALETTE[ch] = color;
    }
    map[letter] = CHAR_OF.get(color);
  }
  return (rows) => rows.map((row) => [...row].map((ch) => map[ch] ?? ch).join(''));
}

// The town's colours.
const SEA = { R: '#3a6a8e', r: '#5a8cae', Q: '#28506e' };
const SLATE = { R: '#5a6470', r: '#76808c', Q: '#3e4652' };
const NAVY = { R: '#2e3e5a', r: '#46587a', Q: '#1e2a40' };
const OILSKIN = { R: '#e8c03a', r: '#f6da6a', Q: '#b8901c' };
const RED = { R: '#c8443a', r: '#e2645a', Q: '#902a24' };
const NET = { R: '#7a6040', r: '#9a7e58', Q: '#56422a' };
const TROUSERS = { V: '#4a525e', v: '#323842' };
const BOOTS = { B: '#2a2e34', b: '#16181c', Z: '#4a5058' };
const YBOOTS = { B: '#e8c03a', b: '#b8901c', Z: '#f6da6a' };
const RBOOTS = { B: '#c8443a', b: '#902a24', Z: '#e2645a' };
const ROSETTE = { X: '#d0443a', x: '#962a26', O: '#e8c860' };
// Seals: grey, brown, and a pale spotted harbour seal.
const GREY_SEAL = { F: '#7e868e', f: '#a0a8b0', D: '#565e66', i: '#c8ccd0', I: '#a4aab0' };
const BROWN_SEAL = { F: '#7a6a5e', f: '#9a8a7c', D: '#54483e', i: '#c4b8aa', I: '#a09484' };
const PALE_SEAL = { F: '#a8a49a', f: '#c8c4ba', D: '#7a766e', i: '#e2ded4', I: '#c0bcb2' };
const OLD_SEAL = { F: '#8e9298', f: '#b4b8bc', D: '#62666c', i: '#e4e2dc', I: '#c2c0ba' };
// Gulls, a puffin, a cormorant.
const HERRING_GULL = { F: '#f4f2ee', f: '#ffffff', D: '#c4c8cc', i: '#ffffff', Y: '#f0c030', y: '#c09018', X: '#d8443a' };
const BLACKBACK = { F: '#f2f0ec', f: '#ffffff', D: '#9aa0a8', i: '#ffffff', Y: '#e8c040', y: '#b89020', X: '#d8443a' };
const PUFFIN = { F: '#26282e', f: '#3c4048', D: '#14161a', i: '#f2f0ea', Y: '#f07a2a', y: '#4a5a78', X: '#d8443a' };
const CORMORANT = { F: '#2e3438', f: '#465a56', D: '#1a1e22', i: '#e8e4d8', Y: '#8a8070', y: '#5a524a', X: '#e8b040' };
const TERN = { F: '#f6f6f2', f: '#ffffff', D: '#c8ccd0', H: '#22242a', L: '#3a3e46', h: '#121418', Y: '#f08a2a', y: '#b85a18', X: '#d8443a' };
const GULL_CHICK = { F: '#9a8e80', f: '#b8ac9c', D: '#6e6458', i: '#d8d0c4', Y: '#4a4440', y: '#2a2624', X: '#4a4440' };

// =====================================================================
// NEW HEADS: seals and gulls (puffins and cormorants are gulls with another beak)
// =====================================================================
HEADS.seal = function seal(x) {
  const { c, s, cx, hy, back, side } = x;
  const r = s.headR ?? [4.8, 4.3];
  if (side) {
    c.ell(cx, hy, r[0] - 0.3, r[1], 'F', 'f', 'D');
    c.ell(cx + 3.2, hy + 1.6, 2.2, 1.6, 'i', 'i', 'I');
    c.px(Math.round(cx + 5.2), Math.round(hy + 0.8), 'n');
    s.spots?.forEach(([dx, dy]) => c.on(Math.round(cx - dx), Math.round(hy + dy), 'D'));
    eyeSide(x, cx + 1.2, Math.round(hy));
    return;
  }
  c.ell(cx, hy, r[0], r[1], 'F', 'f', 'D');
  s.spots?.forEach(([dx, dy]) => c.on(Math.round(cx + (back ? -dx : dx)), Math.round(hy + dy), 'D'));
  if (back) return;
  c.ell(cx - 1.2, hy + 2.4, 1.8, 1.3, 'i', 'i', 'I'); c.ell(cx + 1.2, hy + 2.4, 1.8, 1.3, 'i', 'i', 'I');
  c.rect(Math.round(cx - 0.5), Math.round(hy + 1.2), 2, 1, 'n');
  eyesFront(x, Math.round(hy + 0.2), 3);
};
AFTER.seal = function sealWhiskers(x) {
  const { c, cx, hy, front, side } = x;
  // Just a whisker's tip either side of the muzzle (whole lines read as a grille at this size).
  if (front) { c.px(Math.round(cx - 5), Math.round(hy + 2.4), 'm'); c.px(Math.round(cx + 5), Math.round(hy + 2.4), 'm'); }
  if (side) c.px(Math.round(cx + 6), Math.round(hy + 2.6), 'm');
};
// s.gull: { cap (a dark crown, H), face (a white face, i: the puffin), beak: 'hook' | 'long' | 'puffin', spot (the red spot) }
HEADS.gull = function gull(x) {
  const { c, s, cx, hy, back, side } = x;
  const g = s.gull ?? {};
  const r = s.headR ?? [4.6, 4.2];
  if (side) {
    c.ell(cx, hy, r[0] - 0.4, r[1], 'F', 'f', 'D');
    if (g.cap) c.ell(cx - 0.6, hy - 1.6, r[0] - 0.8, 2.4, 'H', 'L', 'h');
    if (g.face) c.ell(cx + 1.4, hy + 0.6, 2.4, 2.4, 'i');
    const bx = Math.round(cx + 3.8);
    const by = Math.round(hy + 0.6);
    if (g.beak === 'puffin') { c.rect(bx, by - 1, 3, 3, 'Y'); c.rect(bx, by - 1, 1, 3, 'y'); c.px(bx + 2, by, 'X'); c.px(bx + 3, by, 'Y'); }
    else {
      const L = g.beak === 'long' ? 4 : 3;
      c.rect(bx, by, L, 1, 'Y'); c.rect(bx, by + 1, L - 1, 1, 'y'); c.px(bx + L - 1, by + 1, 'Y');
      if (g.spot) c.px(bx + L - 2, by + 1, 'X');
    }
    if (g.specs) { c.px(Math.round(cx + 0.6), Math.round(hy - 0.4), 'O'); c.px(Math.round(cx + 2.8), Math.round(hy - 0.4), 'O'); }
    eyeSide(x, cx + 1.4, Math.round(hy));
    return;
  }
  c.ell(cx, hy, r[0], r[1], 'F', 'f', 'D');
  if (g.cap) c.ell(cx, hy - 1.8, r[0] - 0.3, 2.6, 'H', 'L', 'h');
  if (back) return;
  if (g.face) c.ell(cx, hy + 0.6, 3.6, 2.8, 'i');
  if (g.beak === 'puffin') {
    c.rect(Math.round(cx - 1), Math.round(hy + 1), 3, 3, 'Y'); c.rect(Math.round(cx - 1), Math.round(hy + 1), 3, 1, 'y'); c.px(Math.round(cx), Math.round(hy + 2), 'X');
  } else {
    c.rect(Math.round(cx - 0.5), Math.round(hy + 1.2), 2, 2, 'Y'); c.px(Math.round(cx + 0.5), Math.round(hy + 3.2), 'y');
    if (g.beak === 'long') c.px(Math.round(cx - 0.5), Math.round(hy + 3.2), 'Y');
    if (g.spot) c.px(Math.round(cx + 0.5), Math.round(hy + 2.2), 'X');
  }
  eyesFront(x, Math.round(hy + 0.2), 3);
  if (g.specs) { c.px(Math.round(cx - 4), Math.round(hy), 'O'); c.px(Math.round(cx - 0.5), Math.round(hy - 0.8), 'O'); c.px(Math.round(cx + 0.5), Math.round(hy - 0.8), 'O'); c.px(Math.round(cx + 4), Math.round(hy), 'O'); }
  if (g.brow) brows(x, 'cross', 'D', 3);
};

// =====================================================================
// THINGS THE MOAT WEARS AND CARRIES
// =====================================================================
const all = (...fns) => (x) => fns.forEach((f) => f && f(x));

// Sea boots instead of sandals: rubber, a turned-down cuff, up the shin
// (`tall`: over the trousers, so drawn in `over`), or peeping from a skirt.
function boots(x, { tall = 2 } = {}) {
  const { c, cx, H, hem, step, side } = x;
  if (!side) {
    [[Math.round(cx - 2.5), step === 1], [Math.round(cx + 1.5), step === 2]].forEach(([fx, up]) => {
      const y1 = H - 1 - (up ? 1 : 0);
      const y0 = Math.min(y1 - 1, hem - tall + 1 - (up ? 1 : 0));
      c.rect(fx, y0, 2, y1 - y0, 'B'); c.rect(fx + 1, y0 + 1, 1, y1 - y0 - 1, 'b');
      if (tall > 1) c.rect(fx, y0, 2, 1, 'Z');
      const tx = fx - (fx < cx ? 1 : 0);
      c.rect(tx, y1, 3, 1, 'B'); c.px(fx < cx ? tx : tx + 2, y1, 'b');
    });
    return;
  }
  const spots = step === 0 ? [[cx - 1.5, false]] : [[cx - 3, step === 2], [cx + 1, step === 1]];
  spots.forEach(([fx, up]) => {
    fx = Math.round(fx);
    const y1 = H - 1 - (up ? 1 : 0);
    const y0 = Math.min(y1 - 1, hem - tall + 1 - (up ? 1 : 0));
    c.rect(fx, y0, 3, y1 - y0 + 1, 'B'); c.px(fx, y1, 'b'); c.px(fx + 3, y1, 'B');
    if (tall > 1) c.rect(fx, y0, 3, 1, 'Z');
  });
}
const tallBoots = (x) => boots(x, { tall: 3 });
const lowBoots = (x) => boots(x, { tall: 1 });

// A roll-neck or a plain round neck instead of the kimono's crossed collar.
function rollNeck(x) {
  const { c, cx, top, side, back } = x;
  if (side) { c.rect(Math.round(cx - 1.5), top, 3, 1, 'r'); return; }
  c.rect(Math.round(cx - 2), top, 5, 1, back ? 'R' : 'r');
}
// Oilskin coat buttons down the front.
function buttons(x) {
  const { c, s, cx, top, front } = x;
  if (!front) return;
  for (let y = top + 2; y < top + (s.coat ?? 8); y += 2) c.px(Math.round(cx), y, 'Q');
}
// Horizontal jersey stripes in the second colour (W), on the cloth only.
function jerseyStripes(x) {
  const { c, s, top } = x;
  const to = top + (s.coat ?? 7);
  for (let y = top + 2; y < to; y += 2) for (let xx = 0; xx < x.W; xx++) if (['R', 'r', 'Q'].includes(c.get(xx, y))) c.px(xx, y, 'W');
}
// A sou'wester: a round crown, a brim that comes down long at the back.
function souwester(x) {
  const { c, cx, hy, back, side } = x;
  if (side) {
    c.ell(cx - 0.4, hy - 2.8, 3.8, 2.2, 'H', 'L', 'h');
    c.line(Math.round(cx - 6), Math.round(hy), Math.round(cx + 4.5), Math.round(hy - 2), 'H');
    c.line(Math.round(cx - 6), Math.round(hy + 1), Math.round(cx - 3), Math.round(hy), 'h');
    return;
  }
  c.ell(cx, hy - 3, 4, 2.3, 'H', 'L', 'h');
  c.rect(Math.round(cx - 5.5), Math.round(hy - 1.8), 12, 1, 'H');
  c.px(Math.round(cx - 6), Math.round(hy - 1), 'h'); c.px(Math.round(cx + 6), Math.round(hy - 1), 'h');
  if (back) c.rect(Math.round(cx - 5), Math.round(hy - 1), 11, 2, 'h');
}
// A knitted watch cap (C c), with a bobble if asked.
function watchCap(x, { bobble = false } = {}) {
  const { c, cx, hy, side } = x;
  const ox = side ? -0.4 : 0;
  c.ell(cx + ox, hy - 3.2, side ? 4.2 : 4.7, 2.4, 'C', 'C', 'c');
  c.rect(Math.round(cx + ox - (side ? 4 : 4.5)), Math.round(hy - 2), side ? 8 : 10, 1, 'c');
  if (bobble) c.ell(cx + ox - (side ? 1 : 0), hy - 5.8, 1.2, 1.1, 'W');
}
// A flat cap with a peak (C c).
function flatCap(x) {
  const { c, cx, hy, side, back } = x;
  if (side) { c.ell(cx - 0.4, hy - 2.6, 4.2, 1.9, 'C', 'C', 'c'); c.rect(Math.round(cx + 2), Math.round(hy - 1.6), 4, 1, 'c'); return; }
  c.ell(cx, hy - 2.8, 4.9, 1.9, 'C', 'C', 'c');
  if (!back) c.rect(Math.round(cx - 3), Math.round(hy - 1.4), 7, 1, 'c');
}
// A shawl over the shoulders (S s), pointed at the back.
function shawl(x) {
  const { c, cx, top, front, back, side } = x;
  for (let y = top; y < top + 4; y++) {
    const h = x.half(y) + 1.2;
    const ox = side ? -0.5 : 0;
    c.rect(Math.round(cx + ox - h), y, Math.round(h * 2) + 1, 1, y === top + 3 ? 's' : 'S');
  }
  if (front) { c.rect(Math.round(cx - 1), top + 4, 3, 1, 'S'); c.px(Math.round(cx), top + 5, 's'); }
  if (back) { c.rect(Math.round(cx - 2), top + 4, 5, 1, 'S'); c.rect(Math.round(cx - 1), top + 5, 3, 1, 'S'); c.px(Math.round(cx), top + 6, 's'); }
}
// The Society's red rosette (X x, a gold middle O), on the chest.
function rosette(x, { big = false } = {}) {
  const { c, cx, top, front, side } = x;
  if (!front && !side) return;
  const rx = side ? cx + 1.5 : cx - 2;
  const ry = top + 2;
  c.ell(rx, ry, big ? 1.8 : 1.2, big ? 1.8 : 1.2, 'X', 'X', 'x'); c.px(Math.round(rx), Math.round(ry), 'O');
  c.px(Math.round(rx - 0.5), Math.round(ry + (big ? 2.5 : 2)), 'X'); c.px(Math.round(rx + 0.5), Math.round(ry + (big ? 3 : 2)), 'x');
  if (big) c.px(Math.round(rx - 0.5), Math.round(ry + 3.5), 'X');
}
// A kerchief tied at the top (H white, L, h) with dots (X); the twins' bow:
// `stiff` (starched upright: Starch) or limp (Mangle).
function kerchief(x, { stiff }) {
  const { c, cx, hy, back, side } = x;
  headscarf(x, { col: 'H', lo: 'h', lit: 'L' });
  const kx = Math.round(side ? cx - 1 : back ? cx - 3 : cx + 3);
  const ky = Math.round(hy - 4.4);
  if (stiff) {
    // Starched stiff: a bow standing out flat to either side of the knot, like a propeller.
    // One flat tail out to the side, level with the knot (never up: it must not read as an ear).
    const d = back ? -1 : 1;
    c.px(kx, ky, 'h'); c.rect(d > 0 ? kx + 1 : kx - 5, ky, 5, 2, 'H'); c.rect(d > 0 ? kx + 1 : kx - 5, ky, 5, 1, 'L'); c.px(d > 0 ? kx + 5 : kx - 5, ky + 1, 'h');
  } else {
    // The same bow, gone limp: two ends hanging down beside her head.
    c.px(kx, ky, 'h'); c.rect(kx + 1, ky, 1, 3, 'H'); c.rect(kx + 2, ky + 1, 1, 3, 'h');
  }
}
// A lifebelt (X red, W white) round the middle.
function lifebelt(x) {
  const { c, s, cx, top, side } = x;
  const oy = top + (s.obiAt ?? 5);
  for (let y = oy - 1; y <= oy + 1; y++) {
    const h = x.half(y) + (y === oy ? 2 : 1.4);
    const ox = side ? -0.5 : 0;
    for (let xx = Math.round(cx + ox - h); xx <= Math.round(cx + ox + h); xx++) c.px(xx, y, Math.floor((xx + 30) / 3) % 2 ? 'X' : 'W');
  }
}
// A basket (U z) of silver sprats (s S) on the arm.
function fishBasket(x) {
  const { c, back } = x;
  if (back) return;
  const [hx, hy2] = handAt(x, { low: 5 });
  c.ell(hx + 1, hy2 + 1.5, 2.6, 2, 'U', 'U', 'z'); c.px(hx, hy2 - 1, 'e'); c.px(hx + 1, hy2 - 1, 'E'); c.px(hx + 2, hy2 - 1, 'e');
}

// =====================================================================
// MAKING THE SPRITES (as cast() in ch7Folk.js)
// =====================================================================
export const C7F_MT_PROP_LOOKS = {};
export const C7F_MT_CAST = [];
function cast(id, s, table) {
  const P = pal({ ...BASE, ...table });
  const make = (dir, p) => P(figure(s, dir, p).closed().rows());
  const idle = s.idle ?? [{ t: 0 }, { t: 0, blink: true }, { t: 1, bob: 1 }, { t: 2 }];
  const loop = {};
  idle.forEach((p, i) => { loop['abcd'[i]] = make('down', p); });
  const walk = (dir) => ({ a: make(dir, { t: 0 }), b: make(dir, { step: 1, t: 1 }), c: make(dir, { t: 2 }), d: make(dir, { step: 2, t: 3 }) });
  const right = walk('right');
  const out = { idle: loop, down: walk('down'), up: walk('up'), right, left: { a: flip(right.a), b: flip(right.b), c: flip(right.c), d: flip(right.d) } };
  C7F_MT_PROP_LOOKS[`c7f_mt_${id}`] = loop.a;
  C7F_MT_PROP_LOOKS[`c7f_mt_${id}_back`] = make('up', { t: 0 });
  C7F_MT_PROP_LOOKS[`c7f_mt_${id}_side`] = right.a;
  C7F_MT_CAST.push({ id: `mt_${id}`, name: s.name, ...out });
  return out;
}
const KID = { w: 14, h: 18, top: 9, neck: 3.8, eye: 'big', shoulders: 3, flare: 3.8, sleeve: 4, obiAt: 3 };

// =====================================================================
// THE NAMED FOLK
// =====================================================================
// Tolly: forty years on the locks and terrified of the water. Buttoned to the
// chin, the lifebelt always on, hands clutched in front, a little stooped.
cast('tolly', {
  name: 'Tolly', kind: 'seal', feet: 'none', coat: 10, legs: 'split', obi: false, noCollar: true, arms: 'fold', eye: 'calm',
  stoop: 0.6, shoulders: 3.8, flare: 4.6, obiAt: 5,
  over: all(buttons, lifebelt, tallBoots),
  head(x) { souwester(x); if (x.front) { x.c.px(Math.round(x.cx - 3), Math.round(x.hy - 1.4), 'W'); x.c.px(Math.round(x.cx + 3), Math.round(x.hy - 1.4), 'W'); } },
}, { ...OLD_SEAL, ...OILSKIN, ...TROUSERS, ...BOOTS, H: '#e8c03a', L: '#f6da6a', h: '#b8901c', X: '#d0443a', W: '#f4f2ee', u: '#f4f2ee' });

// Mother Sprat: big, loud, leaning in with the latest. Red headscarf, a shawl,
// the sprat basket; her beak's open on the beat (she's never not talking).
cast('sprat', {
  name: 'Mother Sprat', kind: 'gull', gull: { beak: 'hook', spot: true }, round: 6.2, feet: 'none', obi: false, noCollar: true, arms: 'tied',
  behind: lowBoots,
  over: all(shawl, (x) => apron(x, { w: 6 })),
  head(x) {
    headscarf(x, { col: 'H', lo: 'h', lit: 'L' });
    if (x.front && x.p.t === 1) x.c.px(Math.round(x.cx), Math.round(x.hy + 2.2), 'o');
    if (x.front) x.c.px(Math.round(x.cx + 4.5), Math.round(x.hy + 1.5), 'O');
  },
  item: fishBasket,
}, {
  ...HERRING_GULL, ...SEA, ...BOOTS, H: '#d0443a', L: '#e8665a', h: '#962a26', S: '#6a7684', s: '#4a5462', A: '#f2f0ea', a: '#c8c6be',
  U: '#9a7a4a', z: '#6a5030', e: '#a8b8c8', E: '#d8e4ee', o: '#6a2a36', O: '#e8c860',
});

// Fenwick: a tall, gentle old cormorant in tweed, specs, a goldfish bowl.
cast('fenwick', {
  name: 'Fenwick', kind: 'gull', gull: { beak: 'long', specs: true }, w: 16, h: 26, top: 13, shoulders: 3.2, flare: 4.2, headR: [4.4, 4.2],
  feet: 'none', coat: 9, legs: 'split', obi: false, noCollar: true, arms: 'hang', hand: 'D', handLo: 'D',
  over: all(rollNeck, (x) => { if (x.front) x.c.rect(Math.round(x.cx - 1), x.top + 1, 3, 5, 'A'); }, tallBoots),
  item(x) {
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 5 });
    c.ell(hx + 1, hy2 + 1, 2.6, 2.4, 'b', 'B', 'g'); c.rect(hx - 1, hy2 - 1, 5, 1, 'B');
    c.px(hx + 1 + (x.p.t % 2), hy2 + 1, 'O'); c.px(hx + (x.p.t % 2), hy2 + 1, 'o');
  },
}, {
  ...CORMORANT, ...NET, ...TROUSERS, ...BOOTS, A: '#c8b88a', b: '#bfe4f0', B: '#e8f8ff', g: '#8ab8cc', O: '#e8b040', o: '#f27a2a', r: '#8a7a58',
});

// The washer twins: identical young seals in sea-blue dresses, white aprons,
// sleeves tied back. The one difference is the kerchief's bow.
const TWIN = (stiff) => ({
  name: stiff ? 'Starch' : 'Mangle', kind: 'gull', gull: { beak: 'hook' }, feet: 'none', obi: false, noCollar: true, arms: 'tied', tasuki: 'W', shoulders: 3.4, flare: 4.6,
  behind: lowBoots,
  over: all(rollNeck, (x) => apron(x, { w: 6 })),
  head: (x) => kerchief(x, { stiff }),
});
const TWIN_COLOURS = { ...TERN, ...SEA, ...BOOTS, D: '#8a929c', H: '#a8cce0', L: '#d0e6f2', h: '#6a94b0', X: '#d0443a', W: '#f4f2ee', A: '#f4f2ee', a: '#c8c6be' };
cast('starch', TWIN(true), TWIN_COLOURS);
cast('mangle', TWIN(false), TWIN_COLOURS);

// Odo: the crab-race bookie. Short, round, pleased with himself: a puffin in
// a red flat cap and a check waistcoat, a pencil behind his ear, a slate.
cast('odo', {
  name: 'Odo', kind: 'gull', gull: { beak: 'puffin', face: true }, h: 22, top: 11, round: 5.4, feet: 'none', coat: 7, legs: 'split', obi: false, noCollar: true,
  eye: 'calm', lid: 'D', hand: 'D', handLo: 'D',
  over: all((x) => {
    const { c, top, s } = x;
    for (let y = top + 1; y < top + s.coat; y++) for (let xx = 0; xx < x.W; xx++) if (['R', 'r'].includes(c.get(xx, y)) && ((xx >> 1) + (y >> 1)) % 2) c.px(xx, y, 'W');
  }, rollNeck, tallBoots),
  head(x) { flatCap(x); if (!x.back) x.c.line(Math.round(x.cx + (x.side ? -2 : 4)), Math.round(x.hy - 1), Math.round(x.cx + (x.side ? -4 : 6)), Math.round(x.hy - 3), 'O'); },
  item(x) {
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 3 });
    c.rect(hx - 1, hy2 - 2, 4, 4, 'S'); c.rect(hx - 1, hy2 - 2, 4, 1, 'U');
    c.px(hx, hy2, 'W'); c.px(hx + 2, hy2 - 1 + (x.p.t % 2), 'W');
  },
}, {
  ...PUFFIN, ...NET, ...TROUSERS, ...BOOTS, W: '#d8c89a', C: '#c8443a', c: '#902a24', O: '#e8c860', S: '#3a4048', U: '#9a7a4a',
});

// Dibs: the cocky boat kid. A seal pup, red bobble cap pushed back, striped
// jersey, and an oar twice his size, held up like a flag.
cast('dibs', {
  ...KID, h: 24, top: 15, name: 'Dibs', kind: 'seal', headR: [4.4, 4], feet: 'none', coat: 5, legs: 'split', obi: false, noCollar: true,
  over: all(jerseyStripes, rollNeck, tallBoots),
  head(x) { watchCap(x, { bobble: true }); },
  behind(x) {
    const { c, cx, top, back, side } = x;
    const ox = side ? -4 : back ? 4 : -5;
    const bx = Math.round(cx + ox);
    c.rect(bx, top - 12, 1, 18, 'U');
    c.rect(bx - 1, top - 14 + (x.p.t === 1 ? 1 : 0), 3, 5, 'N'); c.rect(bx + 1, top - 14 + (x.p.t === 1 ? 1 : 0), 1, 5, 'z');
  },
}, {
  ...BROWN_SEAL, ...SEA, ...TROUSERS, ...YBOOTS, W: '#f4f2ee', C: '#c8443a', c: '#902a24', U: '#9a7a4a', N: '#b8945a', z: '#7a5a30',
});

// Hake: the tackle stall. A big seal, a slate watch cap, sleeves rolled, a
// canvas apron and a moustache like a scrubbing brush.
cast('hake', {
  name: 'Hake', kind: 'seal', headR: [5.2, 4.5], round: 6.4, feet: 'none', obi: false, noCollar: true, arms: 'tied', coat: 8, legs: 'split',
  over: all(rollNeck, (x) => apron(x, { w: 7 }), tallBoots),
  head(x) {
    watchCap(x);
    const { c, cx, hy, front, side } = x;
    if (front) { c.rect(Math.round(cx - 2), Math.round(hy + 2.2), 2, 1, 'M'); c.rect(Math.round(cx + 1), Math.round(hy + 2.2), 2, 1, 'M'); }
    if (side) c.rect(Math.round(cx + 3), Math.round(hy + 2.2), 2, 1, 'M');
  },
}, {
  ...GREY_SEAL, ...NAVY, ...TROUSERS, ...BOOTS, C: '#5a6470', c: '#3e4652', A: '#c8b88a', a: '#9a8a62', M: '#3a3e44',
});

// The kite girl: a little tern in a yellow smock. (moat polish 12 Dec 2026: the little carp she carried on her own
// sprite read as a flag on a pole; her kite is now the prop `mtp_kite` (moatProps.js), set on her tile, its string
// running down to her hand. Her arm is up holding it.)
cast('kite_girl', {
  ...KID, w: 22, h: 28, top: 19, name: 'Kite girl', kind: 'gull', gull: { cap: true, beak: 'hook' }, feet: 'none', obi: false, noCollar: true, coat: 6, legs: 'split',
  over: all(rollNeck, tallBoots),
  item(x) {
    // Just her fist, raised a little on the right, where a kite string would end.
    const { c, cx, top, back, side } = x;
    if (back || side) return;
    const hx = Math.round(cx + 3), hy2 = top + 2;
    c.rect(hx, hy2, 2, 2, 'F'); c.px(hx + 1, hy2 + 1, 'D');
  },
}, {
  ...TERN, ...OILSKIN, ...TROUSERS, ...RBOOTS, X: '#d8443a', x: '#962a26', W: '#f4f2ee', l: '#e8e4dc',
});

// (moat polish 12 Dec 2026, draft) The canal boatman (mt_2, the punt by the first hook line): he had the valley
// ferryman's kimono look. Now a big brown seal of the Moat: a navy jersey with white stripes, a red watch cap,
// sea boots, poling his punt side-on. 'c7f_mt_boatman_pole' (prop look, 2 tiles, facing right) and the animation of
// the same name (plant the pole, push, push through, lift it out), as the ferryman's poling.
const BOATMAN = {
  name: 'The boatman', kind: 'seal', headR: [4.8, 4.3], round: 6, feet: 'none', obi: false, noCollar: true, coat: 8, legs: 'split', arms: 'none',
  over: all(jerseyStripes, rollNeck, tallBoots),
  head(x) { watchCap(x); },
};
const BOATMAN_COLOURS = {
  ...BROWN_SEAL, ...NAVY, ...TROUSERS, ...BOOTS, W: '#e8ecf0', C: '#c8443a', c: '#902a24', J: '#8a6a3a', j: '#b8965e', Z: '#e4eef4',
};
const BOAT_P = pal({ ...BASE, ...BOATMAN_COLOURS });
function layOn(dst, src, ox, oy) {
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) { const v = src.g[y][x]; if (v !== '.') dst.px(x + ox, y + oy, v); }
}
function boatmanPole(phase) {
  const p = [{ t: 0 }, { t: 1, bob: 1, step: 1 }, { t: 2, bob: 1, step: 1 }, { t: 3 }][phase];
  const fig = figure(BOATMAN, 'right', p);
  const c = new Cv(32, 36);
  const ox = 10;
  const oy = 12;
  const cx = (fig.w - 1) / 2 + ox;
  const top = fig.h - 12 + oy + (p.bob ?? 0);
  const hand = [[3, 0], [4, 2], [4, 3], [3, -2]][phase];
  const slope = [-0.3, -0.7, -1.05, -0.55][phase];
  const hx = cx + hand[0];
  const hy = top + hand[1];
  const xAt = (y) => Math.round(hx + (y - hy) * slope);
  const yTop = hy - [13, 10, 7, 12][phase];
  const yFoot = phase === 3 ? 27 : 35;
  const [x0, y0, x1, y1] = [xAt(yTop), yTop, xAt(yFoot), yFoot];
  const pole = new Cv(32, 36);
  pole.thick(x0, y0, x1, y1, 2, 'J'); pole.line(x0, y0, x1, y1, 'j');
  pole.outline();
  layOn(c, fig, ox, oy);
  layOn(c, pole, 0, 0);
  // Jersey sleeves from the shoulder to his two hands on the pole.
  for (const y of [hy, hy + 4]) {
    const x = xAt(y);
    c.thick(Math.round(cx), top + 1, x, y, 2, 'R');
    c.px(Math.round(cx) - 1, top + 1, 'r');
    c.rect(x, y - 1, 2, 2, 'F'); c.px(x - 1, y - 1, 'k'); c.px(x + 2, y, 'k');
  }
  if (phase === 0 || phase === 1) { c.px(x1 - 2, 35, 'Z'); c.px(x1 + 2, 34, 'w'); c.px(x1 + 3, 35, 'Z'); }
  if (phase === 3) { c.px(x1, y1 + 2, 'Z'); c.px(x1 - 1, y1 + 5, 'Z'); }
  return BOAT_P(c.rows());
}
const BOAT_POLE = [0, 1, 2, 3].map(boatmanPole);
C7F_MT_PROP_LOOKS.c7f_mt_boatman_pole = BOAT_POLE[0];
C7F_MT_PROP_LOOKS.c7f_mt_boatman_pole_left = flip(BOAT_POLE[0]);
export const C7F_MT_FOOTPRINTS = { c7f_mt_boatman_pole: 2, c7f_mt_boatman_pole_left: 2 };
export const C7F_MT_BOATMAN_POLE_SPRITES = Object.fromEntries(BOAT_POLE.map((rows, i) => [`f${i + 1}`, rows]));
export const C7F_MT_BOATMAN_POLE_LEFT_SPRITES = Object.fromEntries(BOAT_POLE.map((rows, i) => [`f${i + 1}`, flip(rows)]));

// The gate clerk: a thin black-backed gull in slate, a green eyeshade, a ledger.
cast('clerk', {
  name: 'The gate clerk', kind: 'gull', gull: { beak: 'hook', spot: true, specs: true }, shoulders: 3.2, flare: 4.2, feet: 'none', coat: 9, legs: 'split',
  obi: false, noCollar: true, eye: 'calm', lid: 'D', arms: 'hang', hand: 'D', handLo: 'D',
  over: all((x) => { const { c, cx, top, front } = x; if (front) { c.rect(Math.round(cx - 1), top, 3, 2, 'W'); c.px(Math.round(cx), top + 2, 'X'); } }, buttons, tallBoots),
  head(x) {
    const { c, cx, hy, side, back } = x;
    if (back) { c.rect(Math.round(cx - 4), Math.round(hy - 2.4), 9, 1, 'G'); return; }
    if (side) { c.rect(Math.round(cx - 3), Math.round(hy - 2.4), 9, 1, 'G'); c.rect(Math.round(cx + 2), Math.round(hy - 1.6), 4, 1, 'g'); return; }
    c.rect(Math.round(cx - 4.5), Math.round(hy - 2.6), 10, 1, 'G'); c.rect(Math.round(cx - 3.5), Math.round(hy - 1.8), 8, 1, 'g');
  },
  item(x) {
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 4 });
    c.rect(hx - 2, hy2 - 2, 4, 5, 'N'); c.rect(hx - 1, hy2 - 1, 2, 3, 'W'); c.px(hx - 1, hy2 + (x.p.t % 2), 'n');
  },
}, {
  ...BLACKBACK, ...SLATE, ...TROUSERS, ...BOOTS, W: '#f4f2ee', G: '#4a8a5a', g: '#2e5e3a', N: '#56422a', O: '#c8b060', X: '#c8443a',
});

// The President of the Society: stout, gracious, a feathered hat, a sash, the
// biggest rosette in town, and the umbrella carried like a sceptre.
cast('president', {
  name: 'The President', kind: 'seal', headR: [4.8, 4.3], round: 6, feet: 'none', obi: false, noCollar: true, arms: 'hang',
  behind: lowBoots,
  over: all((x) => {
    const { c, cx, top, hem, front, back } = x;
    if (front || back) c.thick(Math.round(cx + (back ? 3 : -3)), top + 1, Math.round(cx + (back ? -3 : 3)), Math.round(top + (hem - top) * 0.6), 2, 'W');
    if (front) c.rect(Math.round(cx - 2), top, 5, 1, 'W');
  }, (x) => rosette(x, { big: true })),
  head(x) {
    const { c, cx, hy, side } = x;
    const ox = side ? -0.6 : 0;
    c.ell(cx + ox, hy - 3.4, 3.2, 1.6, 'C', 'C', 'c'); c.rect(Math.round(cx + ox - 4), Math.round(hy - 2.2), 9, 1, 'c');
    c.line(Math.round(cx + ox + 1), Math.round(hy - 4), Math.round(cx + ox - 3), Math.round(hy - 7), 'W');
  },
  item(x) {
    const { c, cx, top, H, back, side } = x;
    const bx = side ? cx + 3.5 : back ? cx - 6.5 : cx + 6.5;
    closedBrolly(c, bx, top - 4, H - 1);
  },
}, {
  ...PALE_SEAL, ...NAVY, ...ROSETTE, ...BOOTS, W: '#f4f2ee', C: '#2e3e5a', c: '#1e2a40', E: '#2a2e34', e: '#4a5058', j: '#c8b060', J: '#7a5a30',
});

// =====================================================================
// THE TOWNSFOLK
// =====================================================================
// A fisherman: a brown seal in oilskins and a sou'wester, a string of fish.
cast('fisher', {
  name: 'Fisherman', kind: 'seal', feet: 'none', coat: 9, legs: 'split', obi: false, noCollar: true,
  over: all(buttons, tallBoots),
  head: souwester,
  item(x) {
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 5 });
    c.line(hx, hy2, hx, hy2 + 4, 'l');
    c.rect(hx - 1, hy2 + 2 + (x.p.t % 2), 1, 3, 'e'); c.rect(hx + 1, hy2 + 3, 1, 3, 'E');
  },
}, { ...BROWN_SEAL, ...OILSKIN, ...TROUSERS, ...BOOTS, H: '#e8c03a', L: '#f6da6a', h: '#b8901c', l: '#c8c0b0', e: '#a8b8c8', E: '#d8e4ee' });

// A fisherman off the boats: a herring gull in a navy jersey and a red cap, arms folded.
cast('fisher_b', {
  name: 'Fisherman', kind: 'gull', gull: { beak: 'hook', spot: true, brow: true }, feet: 'none', coat: 8, legs: 'split', obi: false, noCollar: true, arms: 'fold',
  over: all(rollNeck, tallBoots),
  head: (x) => watchCap(x),
}, { ...HERRING_GULL, ...NAVY, V: '#7a6040', v: '#56422a', ...BOOTS, C: '#c8443a', c: '#902a24' });

// A net mender: an old gull in a brown shawl and a slate skirt, a hank of net.
cast('net_mender', {
  name: 'Net mender', kind: 'gull', gull: { beak: 'hook', spot: true }, feet: 'none', obi: false, noCollar: true, shoulders: 3.4, flare: 5, stoop: 0.5,
  behind: lowBoots,
  over: shawl,
  item(x) {
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 5 });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if ((i + j) % 2 === 0) c.px(hx - 1 + i, hy2 - 1 + j + (i > 1 && x.p.t % 2 ? 1 : 0), 'N');
    c.px(hx, hy2, 'O');
  },
}, { ...HERRING_GULL, D: '#aab0b6', ...SLATE, ...BOOTS, S: '#7a6040', s: '#56422a', N: '#9a7e58', O: '#c8443a' });

// A porter: a grey seal, a sack on his back, a flat cap, sleeves rolled.
cast('porter', {
  name: 'Porter', kind: 'seal', feet: 'none', coat: 7, legs: 'split', obi: false, noCollar: true, arms: 'tied',
  behind(x) {
    const { c, cx, top, side, back } = x;
    if (back) return;
    const bx = side ? cx - 4.5 : cx;
    c.ell(bx, top - 2, side ? 2.6 : 5.2, 4, 'U', 'U', 'z');
  },
  backOver(x) { const { c, cx, top } = x; c.ell(cx, top + 1, 5.4, 5, 'U', 'U', 'z'); c.rect(Math.round(cx - 1), top - 4, 3, 1, 'z'); },
  over: all(rollNeck, tallBoots),
  head: flatCap,
}, { ...GREY_SEAL, ...SEA, ...TROUSERS, ...BOOTS, U: '#c8b88a', z: '#9a8a62', C: '#5a6470', c: '#3e4652' });

// A festival hand: a common gull in a red jacket and a white headband, a coil of bunting.
cast('festival_hand', {
  name: 'Festival hand', kind: 'gull', gull: { beak: 'hook' }, feet: 'none', coat: 7, legs: 'split', obi: false, noCollar: true, arms: 'tied',
  over: all(rollNeck, tallBoots),
  head(x) { headband(x, x.hy - 2, { col: 'W', lo: 'j' }); },
  item(x) {
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 4 });
    c.ell(hx + 1, hy2 + 1, 2.2, 2.2, 'l');
    c.px(hx, hy2 - 1, 'X'); c.px(hx + 2, hy2, 'W'); c.px(hx + 1, hy2 + 3, 'b'); c.px(hx - 1, hy2 + 2, 'X'); c.px(hx + 3, hy2 + 2, 'b');
    c.px(hx + 1, hy2 + 1, '.');
  },
}, { ...HERRING_GULL, D: '#aab4bc', Y: '#d8c040', ...RED, ...TROUSERS, ...BOOTS, W: '#f4f2ee', j: '#c8c6be', l: '#c8c0b0', X: '#d8443a', b: '#3a6a8e' });

// A townswoman: a pale spotted seal, a sea-blue headscarf, a check apron, a basket.
cast('townswoman', {
  name: 'Townswoman', kind: 'seal', spots: [[-2, -2], [3, -1], [-3, 1], [1, -3]], feet: 'none', obi: false, noCollar: true, arms: 'tied',
  behind: lowBoots,
  over: all(rollNeck, (x) => { apron(x, { w: 6 }); const { c } = x; for (let y = 0; y < x.H; y++) for (let xx = 0; xx < x.W; xx++) if (c.get(xx, y) === 'A' && (xx + y) % 3 === 0) c.px(xx, y, 'a'); }),
  head: (x) => headscarf(x, { col: 'H', lo: 'h', lit: 'L' }),
  item: fishBasket,
}, { ...PALE_SEAL, ...SLATE, ...BOOTS, H: '#3a6a8e', L: '#5a8cae', h: '#28506e', A: '#f2f0ea', a: '#8aaac4', U: '#9a7a4a', z: '#6a5030', e: '#a8b8c8', E: '#d8e4ee' });

// A rime scraper: a gull in a slate oilskin with a long-handled scraper, at it all day.
cast('scraper', {
  name: 'Scraper', kind: 'gull', gull: { beak: 'hook', spot: true }, feet: 'none', coat: 9, legs: 'split', obi: false, noCollar: true, arms: 'none',
  idle: [{ t: 0 }, { t: 1 }, { t: 2 }, { t: 1, blink: true }],
  over: all(buttons, tallBoots),
  head: souwester,
  item(x) {
    const { c, cx, top, H, back, side, p } = x;
    const reach = [0, 2, 3, 2][p.t ?? 0];
    const d = back ? -1 : 1;
    const hx = Math.round(cx + (side ? 2 : 4) * d);
    c.rect(hx - d, top + 4, 2, 2, 'D');
    c.line(hx, top + 4, hx + (2 + reach) * d, H - 2, 'U');
    c.rect(hx + (1 + reach) * d - (d < 0 ? 2 : 0), H - 2, 3, 1, 'G');
  },
}, { ...HERRING_GULL, ...SLATE, ...TROUSERS, ...BOOTS, H: '#5a6470', L: '#76808c', h: '#3e4652', U: '#9a7a4a', G: '#a8b0b8' });

// The kids: a gull chick in a striped jersey, a seal pup in red.
cast('kid', {
  ...KID, name: 'Gull chick', kind: 'gull', gull: { beak: 'hook' }, headR: [4.4, 4], feet: 'none', coat: 5, legs: 'split', obi: false, noCollar: true,
  over: all(jerseyStripes, rollNeck, tallBoots),
}, { ...GULL_CHICK, ...SEA, ...TROUSERS, ...BOOTS, W: '#f4f2ee' });
cast('kid_b', {
  ...KID, name: 'Seal pup', kind: 'seal', headR: [4.4, 4], feet: 'none', coat: 5, legs: 'split', obi: false, noCollar: true,
  over: all(rollNeck, tallBoots),
  head: (x) => watchCap(x),
}, { ...PALE_SEAL, ...RED, V: '#3a6a8e', v: '#28506e', ...YBOOTS, C: '#3a6a8e', c: '#28506e' });

// The Society's members, all in the same red rosette.
cast('society_a', {
  name: 'Society member', kind: 'seal', feet: 'none', coat: 9, legs: 'split', obi: false, noCollar: true, arms: 'fold',
  over: all(rollNeck, buttons, rosette, tallBoots),
  head: flatCap,
}, { ...GREY_SEAL, ...NAVY, ...TROUSERS, ...BOOTS, ...ROSETTE, C: '#3e4652', c: '#2a3038' });
cast('society_b', {
  name: 'Society member', kind: 'gull', gull: { beak: 'hook', spot: true }, feet: 'none', obi: false, noCollar: true, arms: 'fold', shoulders: 3.4, flare: 5,
  behind: lowBoots,
  over: all(rollNeck, rosette),
  head(x) {
    const { c, cx, hy, back, side } = x;
    c.ell(cx + (side ? -0.8 : 0), hy - 1.6, side ? 4 : 5, 3.2, 'H', 'L', 'h');
    if (!back && !side) c.rect(Math.round(cx - 4), Math.round(hy - 0.2), 9, 1, 'h');
    if (!back) c.px(Math.round(cx + (side ? 0 : 3)), Math.round(hy + 2.6), 'X');
  },
}, { ...HERRING_GULL, ...SEA, ...BOOTS, ...ROSETTE, H: '#f4f2ee', L: '#ffffff', h: '#c8c6be' });
cast('society_c', {
  name: 'Society member', kind: 'gull', gull: { beak: 'puffin', face: true }, h: 22, top: 11, feet: 'none', coat: 8, legs: 'split', obi: false, noCollar: true,
  eye: 'calm', lid: 'D', hand: 'D', handLo: 'D', stoop: 0.6,
  over: all(rollNeck, rosette, tallBoots),
  item(x) {
    const { c, H, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 5 });
    c.rect(hx, hy2, 1, H - hy2 - 1, 'U'); c.rect(hx - 1, hy2, 2, 1, 'U');
  },
}, { ...PUFFIN, ...SLATE, ...TROUSERS, ...BOOTS, ...ROSETTE, U: '#7a5a30' });

// =====================================================================
// THE FACES (same format as ch7Faces.js; merged into PORTRAITS in portraits.js)
// =====================================================================
const { Cv: FCv, face, HEADS: FACE_HEADS } = C7_FACE_KIT;
void FCv;
FACE_HEADS.seal = function sealFace(c, f, s) {
  c.ell(15.5, 16, 12.4, 10.8, 'F', 'f', 'D');
  s.spots?.forEach(([x, y]) => c.on(x, y, 'D'));
  c.ell(12.6, 21.6, 3.6, 2.6, 'i', 'i', 'I'); c.ell(18.4, 21.6, 3.6, 2.6, 'i', 'i', 'I');
  c.ell(15.5, 19.2, 2.4, 1.5, 'n'); c.px(15, 18, 'w');
  // Whisker spots on the pads and a short whisker out each side (long ones read as a grille on so wide a face).
  [[11, 21], [13, 22], [10, 23], [20, 21], [18, 22], [21, 23]].forEach(([x, y]) => c.px(x, y, 'I'));
  c.line(8, 22, 5, 21, 'm'); c.line(23, 22, 26, 21, 'm');
  return { ey: 14, by: 11, my: 24, brow: s.browC ?? 'D' };
};
const ALL_MOODS = ['smile', 'thinking', 'worried', 'glee', 'surprised', 'proud', 'gruff', 'bored', 'huffy', 'shout'];
export const C7MT_PORTRAITS = {};

// Shoulders that aren't a kimono: a plain neckline (u) and buttons (Q).
function coatFace(c, { buttons: b = true, neck = 'u' } = {}) {
  c.rect(12, 26, 8, 1, neck); c.rect(13, 27, 6, 1, neck);
  if (b) { c.px(15, 29, 'Q'); c.px(15, 31, 'Q'); }
}
// A sou'wester (H L h) over the top of the head.
function souwesterFace(c) {
  c.ell(15.5, 4.5, 9, 4.5, 'H', 'L', 'h');
  c.rect(1, 7, 30, 2, 'H'); c.rect(1, 8, 30, 1, 'h');
  c.rect(0, 9, 3, 3, 'h'); c.rect(29, 9, 3, 3, 'h');
}
// A knitted cap (C c), ribbed, with an optional bobble (W).
function capFace(c, { bobble = false } = {}) {
  c.ell(15.5, 6, 12, 6, 'C', 'C', 'c');
  c.rect(3, 8, 26, 3, 'c'); for (let x = 4; x < 28; x += 2) c.px(x, 9, 'C');
  if (bobble) c.ell(15.5, 1.5, 3, 2, 'W');
}

// Tolly: grey and grizzled, heavy-lidded, sou'wester and the lifebelt.
C7MT_PORTRAITS.c7_mt_tolly = face({
  kind: 'seal', collar: false, lid: 'D', browC: 'W',
  over(c) {
    souwesterFace(c);
    c.rect(8, 11, 2, 1, 'W'); c.rect(22, 11, 2, 1, 'W');
    coatFace(c, { buttons: false, neck: 'R' });
    for (let x = 2; x < 30; x++) { const col = Math.floor(x / 4) % 2 ? 'X' : 'W'; c.px(x, 29, col); c.px(x, 30, col); c.px(x, 31, col); }
  },
}, { ...OLD_SEAL, ...OILSKIN, H: '#e8c03a', L: '#f6da6a', h: '#b8901c', X: '#d0443a', W: '#f4f2ee' }, ALL_MOODS, { eyes: 'half', mouth: 'flat' });

// Mother Sprat: a red headscarf, a gold earring, the shawl; leaning in.
C7MT_PORTRAITS.c7_mt_sprat = face({
  kind: 'bird', collar: false, beakW: 4, browC: 'D',
  over(c, f) {
    c.ell(15.5, 4.5, 12.5, 5, 'H', 'L', 'h'); c.rect(3, 8, 26, 1, 'h'); c.rect(26, 6, 4, 3, 'H'); c.px(30, 9, 'h');
    c.rect(2, 21, 2, 2, 'O');
    if (!['open', 'big', 'shout', 'grin', 'o'].includes(f.mouth)) c.px(17, 20, 'X');
    for (let x = 2; x < 30; x += 3) c.px(x, 31, 's');
  },
}, { ...HERRING_GULL, R: '#6a7684', r: '#8a96a4', Q: '#4a5462', H: '#d0443a', L: '#e8665a', h: '#962a26', s: '#4a5462', O: '#e8c860' },
ALL_MOODS.concat(['whisper']), { mouth: 'smile' });

// Fenwick: an old cormorant, round specs, a white throat, tweed.
C7MT_PORTRAITS.c7_mt_fenwick = face({
  kind: 'bird', collar: false, beakW: 3, browC: 'D', iris: 'E',
  under(c) { c.ell(15.5, 24, 6, 2.6, 'i'); },
  over(c) {
    for (const x0 of [9, 18]) { c.rect(x0, 13, 5, 1, 'O'); c.rect(x0, 17, 5, 1, 'O'); c.rect(x0, 14, 1, 3, 'O'); c.rect(x0 + 4, 14, 1, 3, 'O'); }
    c.rect(14, 14, 4, 1, 'O');
    c.px(17, 22, 'Y');
    coatFace(c, { buttons: false, neck: 'A' });
  },
}, { ...CORMORANT, ...NET, A: '#c8b88a', O: '#e8b040', E: '#4ab8a0' }, ALL_MOODS, { mouth: 'smile' });

// The twins: the same face; Starch's bow stands up, Mangle's hangs.
function twinFace(stiff) {
  return face({
    kind: 'bird', collar: false, beakW: 6, browC: 'D',
    over(c, f) {
      c.ell(15.5, 5, 12, 5, 'H', 'L', 'h'); c.rect(4, 8, 24, 1, 'h');
      // Kittiwake: a dark smudge behind each eye, grey on the nape and cheeks, a sloping brow into a yellow hooked beak with a red spot.
      c.ell(7, 16.5, 1.7, 2, 'K'); c.ell(24, 16.5, 1.7, 2, 'K');
      for (let y = 20; y < 26; y++) { c.rect(4 + (y - 20), y, 3, 1, 'D'); c.rect(27 - (y - 20) - 2, y, 3, 1, 'D'); }
      c.rect(11, 9, 3, 1, 'D'); c.rect(18, 9, 3, 1, 'D'); c.px(9, 10, 'D'); c.px(22, 10, 'D');
      c.px(11, 14, 'w'); c.px(20, 14, 'w');
      const open = ['open', 'big', 'shout', 'grin', 'o'].includes(f.mouth);
      if (!open) c.rect(13, 20, 6, 1, 'y');
      c.px(15, 21, 'X'); c.px(16, 21, 'X'); c.px(15, 22, 'y'); c.px(16, 22, 'y'); c.px(15, 23, 'y');
      // The knot on top: starched out flat both ways (Starch), or hanging limp (Mangle).
      if (stiff) { c.rect(24, 3, 2, 3, 'h'); c.rect(26, 3, 5, 3, 'H'); c.rect(26, 3, 5, 1, 'L'); }
      else { c.rect(24, 1, 2, 3, 'h'); c.rect(25, 4, 2, 5, 'H'); c.rect(27, 4, 2, 6, 'h'); }
      coatFace(c, { buttons: false });
      c.rect(9, 28, 14, 4, 'A');
    },
  }, { ...TERN, ...SEA, D: '#8a929c', K: '#4a5058', Y: '#f0c838', y: '#b89020', H: '#a8cce0', L: '#d0e6f2', h: '#6a94b0', X: '#d0443a', A: '#f4f2ee', u: '#f4f2ee', I: '#c8ccd0' }, ALL_MOODS, { mouth: 'smile' });
}
C7MT_PORTRAITS.c7_mt_starch = twinFace(true);
C7MT_PORTRAITS.c7_mt_mangle = twinFace(false);

// Odo: a puffin, smug half-lids, a red flat cap, a pencil behind the ear.
C7MT_PORTRAITS.c7_mt_odo = face({
  kind: 'bird', collar: false, beakW: 6, browC: 'D',
  under(c) { c.ell(15.5, 16.5, 10, 7.6, 'i', 'i', 'I'); },
  over(c, f) {
    if (!['open', 'big', 'shout', 'grin', 'o'].includes(f.mouth)) { c.rect(13, 20, 6, 1, 'X'); c.rect(13, 19, 1, 2, 'y'); }
    c.ell(15.5, 5, 12.5, 4, 'C', 'C', 'c'); c.rect(5, 8, 22, 1, 'c'); c.rect(8, 9, 16, 1, 'c');
    c.line(25, 9, 29, 5, 'O'); c.px(29, 5, 'k');
    coatFace(c, { buttons: true, neck: 'u' });
    for (let y = 28; y < 32; y++) for (let x = 2; x < 30; x++) if (((x >> 1) + (y >> 1)) % 2 && c.get(x, y) !== 'u') c.px(x, y, 'W');
  },
}, { ...PUFFIN, ...NET, I: '#c8c6be', W: '#d8c89a', C: '#c8443a', c: '#902a24', O: '#e8c860', u: '#f2f0ea' },
ALL_MOODS, { eyes: 'half', mouth: 'smirk' });

// Dibs: a brown seal pup, a red bobble cap, a gap-toothed grin.
C7MT_PORTRAITS.c7_mt_dibs = face({
  kind: 'seal', collar: false,
  over(c) {
    capFace(c, { bobble: true });
    coatFace(c, { buttons: false, neck: 'R' });
    for (let y = 27; y < 32; y += 2) for (let x = 2; x < 30; x++) c.px(x, y, 'W');
  },
}, { ...BROWN_SEAL, ...SEA, C: '#c8443a', c: '#902a24', W: '#f4f2ee' }, ALL_MOODS, { mouth: 'grin', brow: 'one' });

// Hake: a big grey seal, slate cap, a moustache.
C7MT_PORTRAITS.c7_mt_hake = face({
  kind: 'seal', collar: false,
  over(c) {
    capFace(c);
    c.rect(9, 21, 6, 2, 'M'); c.rect(17, 21, 6, 2, 'M'); c.px(8, 22, 'M'); c.px(23, 22, 'M');
    coatFace(c, { buttons: false, neck: 'R' });
    c.rect(10, 28, 12, 4, 'A');
  },
}, { ...GREY_SEAL, ...NAVY, C: '#5a6470', c: '#3e4652', M: '#3a3e44', A: '#c8b88a' }, ALL_MOODS, { mouth: 'flat' });

// The kite girl: a tern, black cap, red beak, yellow smock; eyes wide.
C7MT_PORTRAITS.c7_mt_kite_girl = face({
  kind: 'bird', collar: false, beakW: 4, browC: 'h',
  under(c) { c.ell(15.5, 7.6, 11.4, 4.6, 'H', 'L', 'h'); c.rect(4, 11, 3, 2, 'H'); c.rect(25, 11, 3, 2, 'H'); },
  over(c) { coatFace(c, { buttons: true, neck: 'r' }); },
}, { ...TERN, ...OILSKIN, I: '#c8ccd0' }, ALL_MOODS, { mouth: 'smile' });

// The gate clerk: a gull, green eyeshade, pince-nez, a stiff collar.
C7MT_PORTRAITS.c7_mt_clerk = face({
  kind: 'bird', collar: false, beakW: 4, browC: 'D',
  over(c, f) {
    c.rect(3, 7, 26, 3, 'G'); c.rect(3, 10, 26, 1, 'g'); c.rect(6, 11, 20, 1, 'g');
    for (const x0 of [9, 18]) { c.rect(x0, 13, 5, 1, 'O'); c.rect(x0, 17, 5, 1, 'O'); c.px(x0, 15, 'O'); c.px(x0 + 4, 15, 'O'); }
    c.px(14, 14, 'O'); c.px(17, 14, 'O');
    if (!['open', 'big', 'shout', 'grin', 'o'].includes(f.mouth)) c.px(17, 20, 'X');
    c.rect(11, 26, 10, 2, 'W'); c.px(15, 28, 'X'); c.px(16, 28, 'X');
  },
}, { ...BLACKBACK, ...SLATE, G: '#4a8a5a', g: '#2e5e3a', O: '#c8b060', W: '#f4f2ee' }, ALL_MOODS, { eyes: 'half', mouth: 'flat' });

// The President: a pale old seal lady, a hat with a feather, pearls, the rosette.
C7MT_PORTRAITS.c7_mt_president = face({
  kind: 'seal', collar: false, spots: [[7, 12], [24, 11], [9, 9], [22, 18]],
  over(c) {
    c.ell(15.5, 4.5, 9, 3.6, 'C', 'C', 'c'); c.rect(2, 7, 28, 2, 'c');
    c.line(20, 4, 29, 0, 'W'); c.line(21, 5, 30, 1, 'W'); c.px(30, 0, 'W');
    for (let x = 10; x < 22; x += 2) c.px(x, 26, 'W');
    c.ell(24, 29, 3, 2.6, 'X', 'X', 'x'); c.px(24, 29, 'O');
    c.line(3, 26, 13, 31, 'W'); c.line(4, 26, 14, 31, 'W');
  },
}, { ...PALE_SEAL, ...NAVY, ...ROSETTE, C: '#2e3e5a', c: '#1e2a40', W: '#f4f2ee' }, ALL_MOODS, { mouth: 'smile' });

// A net mender (for the townsfolk who talk on mt_4 and mt_3): an old gull in a brown shawl.
C7MT_PORTRAITS.c7_mt_mender = face({
  kind: 'bird', collar: false, beakW: 4, browC: 'D',
  over(c, f) {
    if (!['open', 'big', 'shout', 'grin', 'o'].includes(f.mouth)) c.px(17, 20, 'X');
    c.rect(8, 26, 16, 1, 'S'); for (let x = 3; x < 30; x += 3) c.px(x, 31, 'Q');
  },
}, { ...HERRING_GULL, D: '#aab0b6', R: '#7a6040', r: '#9a7e58', Q: '#56422a', S: '#56422a' }, ALL_MOODS, { mouth: 'smile' });

// =====================================================================
// THE EXPORTS (animations are found by name: C7F_MT_TOLLY_SPRITES is 'c7f_mt_tolly')
// =====================================================================
const BY = Object.fromEntries(C7F_MT_CAST.map((m) => [m.id.slice(3), m]));
export const C7F_MT_TOLLY_SPRITES = BY.tolly.idle;
export const C7F_MT_TOLLY_WALK_DOWN_SPRITES = BY.tolly.down;
export const C7F_MT_TOLLY_WALK_UP_SPRITES = BY.tolly.up;
export const C7F_MT_TOLLY_WALK_RIGHT_SPRITES = BY.tolly.right;
export const C7F_MT_TOLLY_WALK_LEFT_SPRITES = BY.tolly.left;
export const C7F_MT_SPRAT_SPRITES = BY.sprat.idle;
export const C7F_MT_SPRAT_WALK_DOWN_SPRITES = BY.sprat.down;
export const C7F_MT_SPRAT_WALK_UP_SPRITES = BY.sprat.up;
export const C7F_MT_SPRAT_WALK_RIGHT_SPRITES = BY.sprat.right;
export const C7F_MT_SPRAT_WALK_LEFT_SPRITES = BY.sprat.left;
export const C7F_MT_FENWICK_SPRITES = BY.fenwick.idle;
export const C7F_MT_FENWICK_WALK_DOWN_SPRITES = BY.fenwick.down;
export const C7F_MT_FENWICK_WALK_UP_SPRITES = BY.fenwick.up;
export const C7F_MT_FENWICK_WALK_RIGHT_SPRITES = BY.fenwick.right;
export const C7F_MT_FENWICK_WALK_LEFT_SPRITES = BY.fenwick.left;
export const C7F_MT_STARCH_SPRITES = BY.starch.idle;
export const C7F_MT_STARCH_WALK_DOWN_SPRITES = BY.starch.down;
export const C7F_MT_STARCH_WALK_UP_SPRITES = BY.starch.up;
export const C7F_MT_STARCH_WALK_RIGHT_SPRITES = BY.starch.right;
export const C7F_MT_STARCH_WALK_LEFT_SPRITES = BY.starch.left;
export const C7F_MT_MANGLE_SPRITES = BY.mangle.idle;
export const C7F_MT_MANGLE_WALK_DOWN_SPRITES = BY.mangle.down;
export const C7F_MT_MANGLE_WALK_UP_SPRITES = BY.mangle.up;
export const C7F_MT_MANGLE_WALK_RIGHT_SPRITES = BY.mangle.right;
export const C7F_MT_MANGLE_WALK_LEFT_SPRITES = BY.mangle.left;
export const C7F_MT_ODO_SPRITES = BY.odo.idle;
export const C7F_MT_ODO_WALK_DOWN_SPRITES = BY.odo.down;
export const C7F_MT_ODO_WALK_UP_SPRITES = BY.odo.up;
export const C7F_MT_ODO_WALK_RIGHT_SPRITES = BY.odo.right;
export const C7F_MT_ODO_WALK_LEFT_SPRITES = BY.odo.left;
export const C7F_MT_DIBS_SPRITES = BY.dibs.idle;
export const C7F_MT_DIBS_WALK_DOWN_SPRITES = BY.dibs.down;
export const C7F_MT_DIBS_WALK_UP_SPRITES = BY.dibs.up;
export const C7F_MT_DIBS_WALK_RIGHT_SPRITES = BY.dibs.right;
export const C7F_MT_DIBS_WALK_LEFT_SPRITES = BY.dibs.left;
export const C7F_MT_HAKE_SPRITES = BY.hake.idle;
export const C7F_MT_HAKE_WALK_DOWN_SPRITES = BY.hake.down;
export const C7F_MT_HAKE_WALK_UP_SPRITES = BY.hake.up;
export const C7F_MT_HAKE_WALK_RIGHT_SPRITES = BY.hake.right;
export const C7F_MT_HAKE_WALK_LEFT_SPRITES = BY.hake.left;
export const C7F_MT_KITE_GIRL_SPRITES = BY.kite_girl.idle;
export const C7F_MT_KITE_GIRL_WALK_DOWN_SPRITES = BY.kite_girl.down;
export const C7F_MT_KITE_GIRL_WALK_UP_SPRITES = BY.kite_girl.up;
export const C7F_MT_KITE_GIRL_WALK_RIGHT_SPRITES = BY.kite_girl.right;
export const C7F_MT_KITE_GIRL_WALK_LEFT_SPRITES = BY.kite_girl.left;
export const C7F_MT_CLERK_SPRITES = BY.clerk.idle;
export const C7F_MT_CLERK_WALK_DOWN_SPRITES = BY.clerk.down;
export const C7F_MT_CLERK_WALK_UP_SPRITES = BY.clerk.up;
export const C7F_MT_CLERK_WALK_RIGHT_SPRITES = BY.clerk.right;
export const C7F_MT_CLERK_WALK_LEFT_SPRITES = BY.clerk.left;
export const C7F_MT_PRESIDENT_SPRITES = BY.president.idle;
export const C7F_MT_PRESIDENT_WALK_DOWN_SPRITES = BY.president.down;
export const C7F_MT_PRESIDENT_WALK_UP_SPRITES = BY.president.up;
export const C7F_MT_PRESIDENT_WALK_RIGHT_SPRITES = BY.president.right;
export const C7F_MT_PRESIDENT_WALK_LEFT_SPRITES = BY.president.left;
export const C7F_MT_FISHER_SPRITES = BY.fisher.idle;
export const C7F_MT_FISHER_WALK_DOWN_SPRITES = BY.fisher.down;
export const C7F_MT_FISHER_WALK_UP_SPRITES = BY.fisher.up;
export const C7F_MT_FISHER_WALK_RIGHT_SPRITES = BY.fisher.right;
export const C7F_MT_FISHER_WALK_LEFT_SPRITES = BY.fisher.left;
export const C7F_MT_FISHER_B_SPRITES = BY.fisher_b.idle;
export const C7F_MT_FISHER_B_WALK_DOWN_SPRITES = BY.fisher_b.down;
export const C7F_MT_FISHER_B_WALK_UP_SPRITES = BY.fisher_b.up;
export const C7F_MT_FISHER_B_WALK_RIGHT_SPRITES = BY.fisher_b.right;
export const C7F_MT_FISHER_B_WALK_LEFT_SPRITES = BY.fisher_b.left;
export const C7F_MT_NET_MENDER_SPRITES = BY.net_mender.idle;
export const C7F_MT_NET_MENDER_WALK_DOWN_SPRITES = BY.net_mender.down;
export const C7F_MT_NET_MENDER_WALK_UP_SPRITES = BY.net_mender.up;
export const C7F_MT_NET_MENDER_WALK_RIGHT_SPRITES = BY.net_mender.right;
export const C7F_MT_NET_MENDER_WALK_LEFT_SPRITES = BY.net_mender.left;
export const C7F_MT_PORTER_SPRITES = BY.porter.idle;
export const C7F_MT_PORTER_WALK_DOWN_SPRITES = BY.porter.down;
export const C7F_MT_PORTER_WALK_UP_SPRITES = BY.porter.up;
export const C7F_MT_PORTER_WALK_RIGHT_SPRITES = BY.porter.right;
export const C7F_MT_PORTER_WALK_LEFT_SPRITES = BY.porter.left;
export const C7F_MT_FESTIVAL_HAND_SPRITES = BY.festival_hand.idle;
export const C7F_MT_FESTIVAL_HAND_WALK_DOWN_SPRITES = BY.festival_hand.down;
export const C7F_MT_FESTIVAL_HAND_WALK_UP_SPRITES = BY.festival_hand.up;
export const C7F_MT_FESTIVAL_HAND_WALK_RIGHT_SPRITES = BY.festival_hand.right;
export const C7F_MT_FESTIVAL_HAND_WALK_LEFT_SPRITES = BY.festival_hand.left;
export const C7F_MT_TOWNSWOMAN_SPRITES = BY.townswoman.idle;
export const C7F_MT_TOWNSWOMAN_WALK_DOWN_SPRITES = BY.townswoman.down;
export const C7F_MT_TOWNSWOMAN_WALK_UP_SPRITES = BY.townswoman.up;
export const C7F_MT_TOWNSWOMAN_WALK_RIGHT_SPRITES = BY.townswoman.right;
export const C7F_MT_TOWNSWOMAN_WALK_LEFT_SPRITES = BY.townswoman.left;
export const C7F_MT_SCRAPER_SPRITES = BY.scraper.idle;
export const C7F_MT_SCRAPER_WALK_DOWN_SPRITES = BY.scraper.down;
export const C7F_MT_SCRAPER_WALK_UP_SPRITES = BY.scraper.up;
export const C7F_MT_SCRAPER_WALK_RIGHT_SPRITES = BY.scraper.right;
export const C7F_MT_SCRAPER_WALK_LEFT_SPRITES = BY.scraper.left;
export const C7F_MT_KID_SPRITES = BY.kid.idle;
export const C7F_MT_KID_WALK_DOWN_SPRITES = BY.kid.down;
export const C7F_MT_KID_WALK_UP_SPRITES = BY.kid.up;
export const C7F_MT_KID_WALK_RIGHT_SPRITES = BY.kid.right;
export const C7F_MT_KID_WALK_LEFT_SPRITES = BY.kid.left;
export const C7F_MT_KID_B_SPRITES = BY.kid_b.idle;
export const C7F_MT_KID_B_WALK_DOWN_SPRITES = BY.kid_b.down;
export const C7F_MT_KID_B_WALK_UP_SPRITES = BY.kid_b.up;
export const C7F_MT_KID_B_WALK_RIGHT_SPRITES = BY.kid_b.right;
export const C7F_MT_KID_B_WALK_LEFT_SPRITES = BY.kid_b.left;
export const C7F_MT_SOCIETY_A_SPRITES = BY.society_a.idle;
export const C7F_MT_SOCIETY_A_WALK_DOWN_SPRITES = BY.society_a.down;
export const C7F_MT_SOCIETY_A_WALK_UP_SPRITES = BY.society_a.up;
export const C7F_MT_SOCIETY_A_WALK_RIGHT_SPRITES = BY.society_a.right;
export const C7F_MT_SOCIETY_A_WALK_LEFT_SPRITES = BY.society_a.left;
export const C7F_MT_SOCIETY_B_SPRITES = BY.society_b.idle;
export const C7F_MT_SOCIETY_B_WALK_DOWN_SPRITES = BY.society_b.down;
export const C7F_MT_SOCIETY_B_WALK_UP_SPRITES = BY.society_b.up;
export const C7F_MT_SOCIETY_B_WALK_RIGHT_SPRITES = BY.society_b.right;
export const C7F_MT_SOCIETY_B_WALK_LEFT_SPRITES = BY.society_b.left;
export const C7F_MT_SOCIETY_C_SPRITES = BY.society_c.idle;
export const C7F_MT_SOCIETY_C_WALK_DOWN_SPRITES = BY.society_c.down;
export const C7F_MT_SOCIETY_C_WALK_UP_SPRITES = BY.society_c.up;
export const C7F_MT_SOCIETY_C_WALK_RIGHT_SPRITES = BY.society_c.right;
export const C7F_MT_SOCIETY_C_WALK_LEFT_SPRITES = BY.society_c.left;
