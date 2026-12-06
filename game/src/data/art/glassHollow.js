// Props for chapter 6's STAR DETOUR (the glass hollow and the glass spire, rooms gh_*) and for the hunt for
// Highflyer's three bows (the kite hill in the Grey Meadow, the old camp, the vent in the Bellows), and the
// cleft behind Pim's hollow that the way in starts from. (draft, 23 November 2026)
//
// Where the star came down a hundred years ago the sand ran to glass: a hollow of warm green-black glass,
// and in the middle of it a SPIRE the star threw up as it landed, a tall tube of fused glass (the way
// lightning makes glass in sand) with a hot updraft roaring up it day and night. These are its pieces:
// glass shards standing out of the ground, the spire's foot with its arch, glass shelves, a glass hatch
// jammed in the tube, a dead brazier of the old fire-watchers', the bubble windows of the quiet bulb.
//
// Drawn with ashProps.js's painter and colours (its palette, so the same characters), 16 pixels to a tile,
// standing on the bottom edge and centred over the footprint. Every id starts `gh_`.

import { Grid, roll, OUT, ASH, CHAR, STONE, WOOD, HOT, RAG, AR_PALETTE } from './ashProps.js';

// Bottle glass, smoky green, from deep to the shine; and amber glass where the heat was most.
const GL = ['#12201f', '#1e3634', '#2e5250', '#467a72', '#7ab0a0', '#c4ecdc'];
const AM = ['#3a2410', '#6a4018', '#a86a2a', '#e0a050', '#fcd890'];
const STAR = ['#4ab8e0', '#bff4ff', '#ffffff'];
const LINEN = ['#5c7848', '#86a46a', '#b0923a', '#e2c45a'];
const SOCK = ['#c44a3e', '#f6f0e4'];
const PIN = ['#34507e', '#5a7ab8', '#e6e6ea'];
const STRING = ['#9a9282', '#d8d0bc'];

export const GH_PALETTE = AR_PALETTE;

// A blade of glass standing out of the ground, leaning, with a shine down one edge.
function shard(w, h, lean, seed) {
  const g = new Grid(w, h);
  const base = h - 1;
  const tip = [Math.round(w / 2 + lean), 1];
  const pts = [[2, base], [w - 3, base], tip];
  g.poly(pts, GL[2]);
  g.poly([[Math.round(w / 2), base], [w - 3, base], tip], GL[1]);
  // the shine, and a vein of amber where the heat ran
  g.line(3, base - 1, tip[0] - 1, tip[1] + 2, GL[4]);
  g.line(4, base - 2, tip[0] - 1, tip[1] + 5, GL[3]);
  if (roll(seed) > 0.4) g.line(Math.round(w / 2) + 1, base - 2, tip[0], Math.round(h / 2), AM[2]);
  g.set(tip[0], tip[1], GL[5]);
  g.rect(1, base, w - 2, 1, CHAR[1]);
  g.outline(OUT);
  return g.rows();
}

// A cluster: two or three blades together.
function shardCluster(seed) {
  const g = new Grid(32, 30);
  const blades = [[4, 22, -2], [14, 29, 3], [24, 18, 1]];
  for (const [x0, hh, lean] of blades) {
    const top = 29 - hh;
    const tipx = x0 + 3 + lean;
    g.poly([[x0, 29], [x0 + 7, 29], [tipx, top]], GL[2]);
    g.poly([[x0 + 4, 29], [x0 + 7, 29], [tipx, top]], GL[1]);
    g.line(x0 + 1, 28, tipx, top + 2, GL[4]);
    if (roll(seed + x0) > 0.5) g.line(x0 + 5, 27, tipx + 1, top + 8, AM[3]);
    g.set(tipx, top, GL[5]);
  }
  g.rect(1, 29, 30, 1, CHAR[1]);
  g.outline(OUT);
  return g.rows();
}

// The spire's foot, as seen from the hollow: a great tube of fused glass going up out of the picture,
// and in it a low arch where the glass ran thin and broke (the way in). 3 tiles wide.
function spireFoot(open) {
  const g = new Grid(48, 64);
  for (let y = 0; y < 64; y++) {
    const flare = Math.max(0, (y - 40) / 24) * 6;
    const x0 = Math.round(6 - flare + Math.sin(y * 0.3) * 0.6);
    const x1 = Math.round(42 + flare + Math.sin(y * 0.27 + 1) * 0.6);
    g.rect(x0, y, x1 - x0, 1, GL[1]);
    g.rect(x0, y, 2, 1, GL[3]);
    g.rect(x0 + 5, y, 1, 1, GL[4]);
    g.rect(x1 - 4, y, 3, 1, GL[0]);
    // rings where the glass ran, one over another
    if (y % 9 === 3) g.rect(x0 + 1, y, x1 - x0 - 2, 1, GL[2]);
    // amber veins near the bottom
    if (y > 44 && roll(y * 3.1) > 0.6) g.set(x0 + 8 + Math.round(roll(y) * 24), y, AM[2]);
  }
  // The arch.
  for (let y = 40; y < 64; y++) {
    const half = y < 48 ? Math.round(Math.sqrt(Math.max(0, 64 - (48 - y) * (48 - y))) ) : 8;
    g.rect(24 - half, y, half * 2, 1, open ? '#060a0a' : GL[0]);
    if (open) { g.set(24 - half, y, GL[4]); g.set(24 + half - 1, y, GL[0]); }
  }
  if (open) for (let i = 0; i < 6; i++) g.set(18 + i * 2, 50 + (i % 3) * 3, HOT[i % 2 ? 1 : 2]);
  g.outline(OUT);
  return g.rows();
}

// A shelf of fused glass bulging off the tube's inside wall (decor beside the jump shelves).
function bulge(seed) {
  const g = new Grid(20, 12);
  g.oval(10, 7, 9, 4, GL[2]);
  g.oval(8, 6, 6, 2, GL[3]);
  g.line(4, 5, 12, 4, GL[5]);
  if (roll(seed) > 0.5) g.line(12, 8, 17, 8, AM[2]);
  g.outline(OUT);
  return g.rows();
}

// The jammed hatch: a disc of glass the size of a door, fallen across the tube and wedged. Shut, it lies
// flat across the way; lifted (the brazier's updraft), it stands on its edge against the wall.
function hatch(open) {
  const g = new Grid(32, open ? 34 : 22);
  if (!open) {
    g.oval(16, 13, 15, 7, GL[2]);
    g.oval(16, 12, 12, 5, GL[3]);
    g.oval(13, 11, 6, 2, GL[4]);
    g.line(6, 13, 26, 15, GL[1]);
    g.line(10, 9, 22, 8, GL[5]);
    g.rect(2, 19, 28, 2, CHAR[1]);
  } else {
    // (draft, 30 Nov 2026) Tipped up on its edge flat against the west wall of the neck ("against the wall", as its
    // text says), seen edge-on: a thin sliver at the very left, so the way through is clear and you don't walk
    // through the middle of it (it stood in the middle before).
    g.oval(3, 17, 2, 15, GL[2]);
    g.line(3, 4, 3, 30, GL[4]);
    g.line(2, 8, 2, 14, GL[5]);
    g.rect(0, 32, 7, 2, CHAR[1]);
  }
  g.outline(OUT);
  return g.rows();
}

// The quiet bulb's window: a round pane of the spire's glass gone clear, sky beyond (the kite in it is
// its own animation, GH_KITE_GLINT or the overworld kite, set over it in the room). 3 tiles wide.
function bulbWindow() {
  const g = new Grid(48, 40);
  g.oval(24, 20, 22, 18, GL[2]);
  g.oval(24, 20, 19, 15, '#2a3446');
  g.oval(24, 24, 18, 10, '#3a3e4e');
  g.oval(24, 30, 18, 6, '#5a3a2e');
  for (let i = 0; i < 9; i++) g.set(10 + roll(i + 3) * 28, 8 + roll(i + 9) * 10, i % 3 ? '#6a7290' : '#c8d0e8');
  g.line(10, 10, 16, 6, GL[5]);
  g.line(9, 14, 12, 11, GL[4]);
  g.outline(OUT);
  return g.rows();
}

// A dead brazier of the old fire-watchers: an iron basket on three legs, the last of a fire in it gone grey.
function brazier() {
  const g = new Grid(16, 20);
  g.line(4, 19, 6, 10, STONE[1]);
  g.line(11, 19, 9, 10, STONE[1]);
  g.line(8, 19, 8, 10, STONE[0]);
  g.poly([[2, 4], [13, 4], [11, 11], [4, 11]], CHAR[2]);
  g.rect(2, 4, 12, 1, STONE[2]);
  g.rect(4, 5, 8, 2, ASH[2]);
  g.set(6, 5, ASH[3]);
  g.outline(OUT);
  return g.rows();
}

// The kite hill's post: an old fence post burnt to a black stub, a twist of string still knotted round it,
// its loose end burnt off. (The knot: two turns, the end tucked back under itself.)
function kitePost() {
  const g = new Grid(14, 28);
  g.rect(5, 6, 4, 22, CHAR[2]);
  g.rect(5, 6, 1, 22, CHAR[3]);
  g.rect(5, 5, 4, 1, CHAR[1]);
  g.set(6, 4, CHAR[1]);
  // the string, round twice, tucked, and a short end blowing
  g.rect(4, 12, 6, 1, STRING[1]);
  g.rect(4, 14, 6, 1, STRING[1]);
  g.set(9, 13, STRING[0]);
  g.line(10, 13, 13, 11, STRING[0]);
  g.set(13, 11, HOT[0]);
  g.rect(3, 27, 8, 1, ASH[1]);
  g.outline(OUT);
  return g.rows();
}

// A burnt branch stuck in the ash with a faded green ribbon bow caught on it (bow one); and bare.
function bowBranch(bow) {
  const g = new Grid(20, 26);
  g.line(10, 25, 9, 8, CHAR[2]);
  g.line(9, 14, 4, 8, CHAR[2]);
  g.line(9, 11, 15, 5, CHAR[2]);
  g.line(15, 5, 17, 3, CHAR[1]);
  g.set(4, 7, CHAR[1]);
  g.rect(6, 25, 9, 1, ASH[1]);
  if (bow) {
    g.poly([[15, 6], [11, 3], [11, 9]], '#7a9a5e');
    g.poly([[15, 6], [19, 3], [19, 9]], '#5c7848');
    g.set(15, 6, '#3a4a2e');
    g.line(15, 7, 14, 11, '#7a9a5e');
    g.line(15, 7, 17, 12, '#5c7848');
  }
  g.outline(OUT);
  return g.rows();
}

// An old pack's strap on the ground, a little striped sock tied to it in a bow (bow two); and bare.
function strapBow(bow) {
  const g = new Grid(20, 12);
  g.thick(1, 9, 18, 7, 2, WOOD[2]);
  g.set(8, 8, '#8a8a8a');
  g.rect(7, 7, 3, 3, STONE[3]);
  g.set(8, 8, STONE[0]);
  if (bow) {
    // two turns round the strap, the end tucked back under
    g.rect(12, 6, 1, 4, SOCK[1]);
    g.rect(14, 6, 1, 4, SOCK[1]);
    g.poly([[13, 5], [9, 1], [9, 6]], SOCK[0]);
    g.poly([[13, 5], [17, 1], [17, 6]], SOCK[1]);
    g.set(10, 3, SOCK[1]); g.set(16, 3, SOCK[0]);
    g.set(13, 5, '#7a2e28');
  }
  g.outline(OUT);
  return g.rows();
}

// A scrap of blue-check pinafore tied in a bow, caught on a spur of rock by a vent, flapping (bow three).
function ventBow(f) {
  const g = new Grid(16, 16);
  g.poly([[3, 15], [12, 15], [9, 9], [6, 10]], STONE[1]);
  g.line(6, 10, 8, 8, STONE[2]);
  const up = f % 2;
  g.poly([[8, 7 - up], [3, 3 - up * 2], [3, 9 - up]], PIN[1]);
  g.poly([[8, 7 - up], [13, 4 - up], [13, 10 - up]], PIN[0]);
  g.set(5, 5 - up, PIN[2]); g.set(11, 7 - up, PIN[2]);
  g.set(8, 7 - up, '#1e2e4a');
  g.line(12, 10 - up, 13, 12 - up, HOT[0]);
  g.outline(OUT);
  return g.rows();
}

// The cleft at the back of Pim's hollow: a split in the basalt, hot air shimmering out of it, a green-glass
// gleam far in. Its mouth is choked with soft ash (a dig mound in front of it); this is the split itself.
// (draft, 28 Nov 2026) `gleam: false`: the same split with nothing in it but dark (gh_cleft_dark), shown until
// Bramble feels the draught (kite_draught), so the way in can't be spotted before the kite's trail is followed.
function cleft(f, gleam = true) {
  const g = new Grid(16, 30);
  g.poly([[5, 29], [11, 29], [9, 2], [7, 2]], '#0a0808');
  g.line(7, 4, 6, 28, '#1a1412');
  if (!gleam) return g.rows();
  for (let i = 0; i < 4; i++) g.set(8 + (i % 2), 8 + i * 5 + (f % 2), GL[3 + (i + f) % 2]);
  g.set(8, 22, AM[3]);
  return g.rows();
}

// --- The kite's trail (draft, 28 Nov 2026): the clues that lead to the glass spire, and Midge's reel. ---

// Midge's notice in Hearth's old square: a stick pushed into the ash with a sheet of paper nailed to it, a
// kite drawn on it in crayon (a green and yellow diamond with a face) and big wobbly letters under it.
function lostNotice() {
  const g = new Grid(16, 26);
  // the stick, and the ash heaped round its foot
  g.rect(7, 12, 2, 14, WOOD[2]);
  g.rect(7, 12, 1, 14, WOOD[3]);
  g.rect(4, 25, 8, 1, ASH[2]);
  // the paper, a little crooked, curling at a corner
  g.poly([[1, 1], [14, 0], [15, 14], [2, 15]], '#e8e0cc');
  g.line(2, 15, 15, 14, '#c4baa4');
  g.set(14, 1, '#c4baa4'); g.set(13, 1, '#d6ccb6');
  // the nail
  g.set(8, 2, STONE[1]);
  // the kite in crayon: a diamond, green over yellow, a face, a squiggle of tail
  g.poly([[8, 3], [11, 6], [8, 10], [5, 6]], LINEN[1]);
  g.poly([[5, 6], [11, 6], [8, 10]], LINEN[3]);
  g.set(7, 5, '#1a1614'); g.set(9, 5, '#1a1614');
  g.set(7, 7, '#c0403a'); g.set(8, 7, '#c0403a'); g.set(9, 7, '#c0403a');
  g.line(8, 10, 10, 12, '#c0403a'); g.set(11, 12, '#5a7ab8');
  // the writing: three wobbly lines of big letters
  for (let x = 3; x < 13; x += 2) g.set(x, 12 + (x % 4 ? 0 : 1), '#3a3a6a');
  g.outline(OUT);
  return g.rows();
}

// A torn length of the kite's tail, snagged on a thorn stub growing out of the chalk: green and buttercup linen,
// knotted every hand's width where a bow was tied on, most of the knots empty. It streams out on the wind (2 frames).
function tailSnag(f) {
  const g = new Grid(30, 22);
  // the thorn stub, bent flat by the wind, and its roots in the chalk
  g.thick(5, 21, 7, 9, 2, CHAR[2]);
  g.line(7, 9, 4, 5, CHAR[2]);
  g.line(7, 12, 11, 9, CHAR[2]);
  g.set(3, 4, CHAR[1]); g.set(12, 8, CHAR[1]); g.set(5, 7, CHAR[3]);
  g.rect(2, 21, 9, 1, '#c8c4b4');
  // the tail, caught at the branch's end, streaming east and rippling
  let y = 9;
  for (let x = 11; x < 29; x++) {
    const wave = Math.round(Math.sin(x * 0.55 + f * 1.6) * 1.4);
    const c = Math.floor((x - 11) / 3) % 2 ? LINEN[1] : LINEN[3];
    g.set(x, y + wave, c);
    g.set(x, y + wave + 1, x % 3 ? c : LINEN[2]);
    // a knot every hand's width, with nothing tied in it
    if ((x - 11) % 5 === 3) { g.set(x, y + wave - 1, LINEN[0]); g.set(x, y + wave + 2, LINEN[0]); }
    if (x % 6 === 0) y += 1;
  }
  // the torn end, frayed
  g.set(28, y + 1, LINEN[2]); g.set(27, y + 3, LINEN[3]);
  g.outline(OUT);
  return g.rows();
}

// An old fire-watchers' sighting post at the head of the Bellows: an iron stake with a ring welded on at eye
// height, for lining up on fires far off. Look through it and you look up over the rocks.
function sightPost() {
  const g = new Grid(14, 30);
  g.rect(6, 10, 2, 20, STONE[1]);
  g.rect(6, 10, 1, 20, STONE[2]);
  // the ring
  g.oval(7, 6, 4, 4, STONE[2]);
  g.oval(7, 6, 2, 2, null);
  g.set(5, 3, STONE[3]); g.set(4, 5, STONE[3]);
  // rust down it, and a stone or two wedged round its foot
  g.set(6, 14, RAG[0]); g.set(7, 19, RAG[0]); g.set(6, 23, RAG[1]);
  g.rect(3, 28, 3, 2, STONE[2]); g.rect(9, 28, 3, 2, STONE[1]);
  g.outline(OUT);
  return g.rows();
}

// Gran-gran's reel, strung new, held out in Midge's scene: a wooden spool with a fat roll of new string.
function reel() {
  const g = new Grid(10, 10);
  g.rect(1, 1, 8, 2, WOOD[3]);
  g.rect(1, 7, 8, 2, WOOD[2]);
  g.rect(2, 3, 6, 4, STRING[1]);
  g.line(2, 4, 7, 4, STRING[0]);
  g.rect(4, 0, 2, 1, WOOD[1]);
  g.rect(4, 9, 2, 1, WOOD[1]);
  g.outline(OUT);
  return g.rows();
}

// A hand-cut step down into the hollow's glass, and the glass lip at the spire's top (decor).
function lipRim() {
  const g = new Grid(32, 10);
  for (let x = 0; x < 32; x++) {
    const h = 4 + Math.round(Math.sin(x * 0.5) * 1.5 + roll(x) * 2);
    g.rect(x, 10 - h, 1, h, x % 5 ? GL[2] : GL[3]);
    g.set(x, 10 - h, GL[5]);
  }
  g.outline(OUT);
  return g.rows();
}

// Glass ground cracked like ice, warm amber under it (flat decor).
function glassCrack(seed) {
  const g = new Grid(24, 12);
  let x = 2;
  let y = 6;
  for (let i = 0; i < 12; i++) {
    const nx = x + 2;
    const ny = Math.max(1, Math.min(10, y + Math.round((roll(seed + i) - 0.5) * 4)));
    g.line(x, y, nx, ny, AM[2]);
    if (i % 3 === 1) g.line(nx, ny, nx + 1, ny + (roll(seed * 2 + i) > 0.5 ? 2 : -2), AM[1]);
    x = nx;
    y = ny;
  }
  return g.rows();
}

// Heat shimmer and a cinder going up (flat decor over a vent of hot air in the spire).
function updraft(f) {
  const g = new Grid(16, 24);
  for (let i = 0; i < 5; i++) {
    const y = (i * 5 + f * 3) % 24;
    g.set(5 + (i % 3) * 3 + (f % 2), y, i % 2 ? HOT[1] : '#d8d0c0');
  }
  return g.rows();
}

export const GH_PROP_SPRITES = {
  gh_shard_a: shard(12, 22, -2, 1),
  gh_shard_b: shard(10, 16, 2, 2),
  gh_shard_c: shard(14, 28, 1, 3),
  gh_shards: shardCluster(4),
  gh_spire_foot: spireFoot(false),
  gh_spire_foot_open: spireFoot(true),
  gh_bulge: bulge(5),
  gh_bulge_b: bulge(6),
  gh_hatch: hatch(false),
  gh_hatch_open: hatch(true),
  gh_bulb_window: bulbWindow(),
  gh_brazier: brazier(),
  gh_kite_post: kitePost(),
  gh_bow_branch: bowBranch(true),
  gh_bow_branch_bare: bowBranch(false),
  gh_strap_bow: strapBow(true),
  gh_strap: strapBow(false),
  gh_vent_bow: ventBow(0),
  gh_cleft: cleft(0),
  gh_cleft_dark: cleft(0, false),
  gh_lost_notice: lostNotice(),
  gh_tail_snag: tailSnag(0),
  gh_sight_post: sightPost(),
  gh_reel: reel(),
  gh_lip_rim: lipRim(),
  gh_glass_crack: glassCrack(7),
  gh_glass_crack_b: glassCrack(13),
  gh_updraft: updraft(0),
};

export const GH_VENT_BOW_SPRITES = { f1: ventBow(0), f2: ventBow(1) };
export const GH_CLEFT_SPRITES = { f1: cleft(0), f2: cleft(1) };
export const GH_TAIL_SNAG_SPRITES = { f1: tailSnag(0), f2: tailSnag(1), f3: tailSnag(2) };
export const GH_UPDRAFT_SPRITES = { f1: updraft(0), f2: updraft(1), f3: updraft(2), f4: updraft(3) };

// How many tiles wide the big ones stand.
export const GH_FOOTPRINTS = {
  gh_shards: 2, gh_tail_snag: 2, gh_spire_foot: 3, gh_spire_foot_open: 3, gh_hatch: 2, gh_hatch_open: 2, gh_bulb_window: 3, gh_lip_rim: 2, gh_glass_crack: 2, gh_glass_crack_b: 2,
};
