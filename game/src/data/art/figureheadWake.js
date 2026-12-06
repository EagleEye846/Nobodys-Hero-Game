import { Pix } from './ch5Kit.js';
import { FAIRWEATHER_PALETTE, figure as lady } from './fairweather.js';

// THE FIGUREHEAD WAKING (Chapter 5, the ship's perch): Madam Fairweather as she is in the overworld, the carved figurehead
// off the bow of the Fair Return, drawn big (136 x 112) with the things she is fixed to: the bowsprit coming out of the
// end of the deck planks, rising to pass behind her; the knee of timber at her back, her iron strap bolted to it, her gown
// running down into its gilt scroll; the heavy cutwater, bolted; the iron bobstay from the spar's end down to her foot.
// Dark water and foam round her base. Still dressed for the party: a paper lantern hung from the spar, a streamer gone
// slack on the bitts, a goblet tipped over on the cutwater.
//
// She is the same carving as in her fight (src/data/art/fairweather.js, `figure`: the painted mask, the one-block body,
// a mitten hand over the star, the other held open), turned round to face the way the ship goes (right, out to sea).
// Every clip below is that picture drawn a little differently:
//   sleep    dark: her mask turned back over her shoulder to the empty deck, eyes shut, the star a faint glimmer
//   shudder  she hears you: the wood creaks and shakes, the elbow splits, flakes of old paint come off
//   eyes     the painted eyes open (still on the deck), the light comes up under her hand
//   turn     her head comes round with a creak, full face, to you
//   hand     the open hand turns over, palm up, toward you
//   awake    looking at you, the light pulsing under her hand; a glance back at the empty deck, then at you again
//   laugh    delighted, shaking with it, the mask jolting
//   dark     after the fight: facing the deck, eyes shut, the star gone out
//   empty    (2026-11-17) the bow with her gone off it: the spar, the bare knee with her strap hanging loose, the cutwater,
//            the water. What the perch shows before you take the shard; she's somewhere down in the sea.
//   rise     her on her own, no ship and no water, eyes shut, for coming up out of the sea (the scene's `sink` step
//            draws what's under the surface dark). Once she's up she's swapped for the full clips, ship and all.
// The first 36 columns are empty: the picture is centred on the two-tile prop but the deck planks that end at
// the prop's left edge are the room's own tiles. (draft)
//
// 22 November 2026 (draft): her star is a STAR-TIARA (see fairweather.js, `crown`), and her open hand is held to the
// bowsprit: a carved brace hangs from the spar with an iron cuff at its foot, and when she settles back on her bracket
// the cuff shuts on her wrist. The tiara is what lies on the bowsprit; it tears out of your hand and flies to her, too
// high, and she RIPS her arm free of the brace to catch it:
//   rip      she strains at the cuff, the brace bends and splits and snaps, splinters fly, the arm swings up
//   crown    the tiara caught in her raised hand, tossed up, turning over her head, and down on to her hair
//   tiara    the star-tiara on its own (the prop on the bowsprit, and flying to her)
//   bare     after she's beaten: dark, the tiara gone off her hair   sink  her alone, going back under
//   gone     the bow with her gone and the brace broken (after she's beaten)
// From the rip on, the brace is a broken stub on the spar and the cuff hangs open on her wrist.
export const FIGUREHEAD_WAKE_PALETTE = {
  ...FAIRWEATHER_PALETTE,
  // rope
  q: '#6c5e44', Q: '#a8987a',
  // the dark water round her foot
  8: '#0b1a1e', 9: '#14292e', A: '#23484e',
  // fog lying on the water
  B: 'rgba(150, 190, 200, 0.26)', C: 'rgba(190, 222, 228, 0.4)',
  // the star's light in the air
  L: 'rgba(150, 210, 255, 0.14)', l: 'rgba(150, 210, 255, 0.3)',
};

const PAD = 36; // empty columns at the left (see above)
const DW = 100; // the picture's own width
const DH = 112;
const STAR = [72, 58]; // where the shard used to be, in her breast: it places her picture (below)
const GLOW = [74, 27]; // the star in her tiara (22 November 2026): the halo and the rings of light come from here
const BRACE_X = 86; // the brace hanging from the spar to her open wrist
// Where her own picture (64 wide, drawn facing left) goes, turned round: her star (18, 34) lands on STAR.
const LADY_X = STAR[0] - (63 - 18);
const LADY_Y = STAR[1] - 34;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const spar = (t) => [38 + (92 - 38) * t, 78 + (38 - 78) * t];

// The ship she is fixed to (drawn once): deck planks' end, spar, knee, cutwater, bobstay, and what's left of the party.
function shipParts() {
  const p = new Pix(DW, DH);
  // The bobstay: iron chain from the spar's end down to the foot of her stem.
  const chain = (x0, y0, x1, y1) => {
    const n = 40;
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      const y = y0 + ((y1 - y0) * i) / n;
      p.set(x, y, i % 3 === 0 ? 'J' : i % 3 === 1 ? 'j' : 'I');
      if (i % 3 === 0) p.set(x + 1, y, 'j');
    }
  };
  chain(91, 42, 74, 99);
  // The end of the deck: the planks run on and narrow into the heel of the spar.
  p.poly([[16, 64], [30, 64], [44, 76], [48, 88], [44, 100], [30, 112], [16, 112]], '3');
  p.rect(16, 64, 18, 2, '4');
  p.poly([[30, 64], [44, 76], [45, 78], [30, 66]], '5');
  for (const y of [80, 96]) p.rect(16, y, 20, 1, '2');
  for (const x of [24, 31]) { p.rect(x, 66, 1, 14, '2'); p.rect(x + 3, 82, 1, 14, '2'); p.rect(x, 98, 1, 14, '2'); }
  p.rect(16, 64, 2, 48, '4');
  // The bitts: two stout posts the spar is lashed down to.
  for (const x of [36, 42]) { p.rect(x, 66, 3, 12, '2'); p.rect(x, 66, 3, 2, '4'); p.set(x + 1, 67, 'J'); }
  // The bowsprit: a round spar, lit on top, rising to pass behind her.
  for (let i = 0; i <= 80; i++) {
    const [x, y] = spar(i / 80);
    p.ellipse(x, y, 4.2, 4.2, '4');
    p.ellipse(x, y + 2, 3, 1.8, '3');
    p.ellipse(x, y - 2.2, 2.6, 1.2, '5');
  }
  for (const t of [0.1, 0.45, 0.78]) {
    const [x, y] = spar(t);
    p.rect(x - 1, y - 5, 3, 9, 'I');
    p.set(x, y - 5, 'J'); p.set(x, y - 4, 'j');
  }
  // Lashing at the bitts: turns of rope.
  for (let k = 0; k < 4; k++) { const [x, y] = spar(0.04 + k * 0.025); p.line(x - 2, y - 4, x + 2, y + 4, 'Q'); p.line(x - 1, y - 4, x + 3, y + 4, 'q'); }
  // The tip: a cap of iron with a ring for the stay.
  p.rect(90, 35, 4, 7, 'I'); p.rect(91, 34, 2, 1, 'J'); p.ring(93, 44, 2, 2, 'J');
  // The knee: a curved timber at her back, rising out of the cutwater; her strap is bolted to it.
  const knee = [[48, 104], [51, 92], [54, 78], [58, 66], [61, 54]];
  for (let i = 0; i + 1 < knee.length; i++) {
    p.line(knee[i][0], knee[i][1], knee[i + 1][0], knee[i + 1][1], '3', 10);
    p.line(knee[i][0] - 3, knee[i][1], knee[i + 1][0] - 3, knee[i + 1][1], '2', 3);
    p.line(knee[i][0] + 3, knee[i][1], knee[i + 1][0] + 3, knee[i + 1][1], '4', 2);
  }
  // The cutwater: the heavy block she stands on, through-bolted, a gilt moulding along its top.
  p.rect(34, 96, 40, 10, '2');
  p.rect(34, 96, 40, 2, '4');
  p.rect(34, 96, 40, 1, 'c');
  p.rect(34, 104, 40, 2, '1');
  for (const x of [38, 48, 58, 68]) { p.ring(x, 100, 1.6, 1.6, 'J'); p.set(x, 100, 'I'); }
  p.outline('k');
  // What's left of the party. A paper lantern on a cord from the ring at the spar's end, still hung.
  const [lx, ly] = [94, 39];
  p.line(lx, ly + 4, lx, ly + 7, 'q');
  p.set(lx, ly + 7, 'b');
  p.rect(lx - 1, ly + 8, 3, 4, '$');
  p.line(lx + 1, ly + 8, lx + 1, ly + 11, '+');
  p.set(lx, ly + 9, '+'); p.set(lx - 2, ly + 9, '$'); p.set(lx + 2, ly + 9, '+'); p.set(lx - 2, ly + 10, '$'); p.set(lx + 2, ly + 10, '+');
  p.set(lx, ly + 12, 'b'); p.set(lx, ly + 13, '$');
  // A streamer knotted round a bitt, gone slack, trailing down the post.
  for (let y = 68; y < 80; y++) p.set(43 + Math.round(Math.sin(y * 0.6) * 0.8), y, Math.floor((y - 68) / 3) % 2 ? '*' : '&');
  p.rect(42, 68, 3, 1, '&');
  // A goblet, tipped over on the cutwater.
  for (const [x, y, c] of [[64, 94, 'b'], [66, 94, 'c'], [67, 94, 'c'], [68, 94, 'd'], [63, 95, 'a'], [64, 95, 'b'], [65, 95, 'c'], [66, 95, 'c']]) p.set(x, y, c);
  for (const [x, y] of [[62, 94], [63, 94], [65, 94], [69, 94], [62, 95], [67, 95], [68, 95], [64, 93], [65, 93], [66, 93], [67, 93], [68, 93]]) if (p.get(x, y) === '.') p.set(x, y, 'k');
  return p;
}
const SHIP = shipParts().rows();

// The star-tiara on its own, `x`, `y` its middle (in the picture), lit or not.
function tiara(p, x, y, lit = true) {
  p.line(x - 5, y + 2, x - 3, y, 'c'); p.line(x - 3, y, x + 3, y, 'd'); p.line(x + 3, y, x + 5, y + 2, 'c');
  p.line(x - 5, y + 3, x + 5, y + 3, 'b');
  p.set(x - 4, y + 1, 'b'); p.set(x + 4, y + 1, 'b');
  p.set(x - 3, y - 1, 'c'); p.set(x + 3, y - 1, 'c');
  p.set(x - 2, y - 2, 'd'); p.set(x + 2, y - 2, 'd');
  const [mid, arm] = lit ? ['w', 's'] : ['S', 'Z'];
  p.set(x, y - 2, mid);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.set(x + dx, y - 2 + dy, arm);
  p.set(x, y + 1, 'b');
}

// The brace that held her open hand to the bowsprit: a carved timber hanging from the spar, lashed with iron, an
// iron cuff at its foot. `state`: whole (cuff shut, or open when `open`), bend (0-1: straining, splitting), broken
// (a splintered stub on the spar). `snap`: seconds since it snapped (the splinters flying).
function brace(p, state, { bend = 0, open = false, snap = 0 } = {}) {
  const top = 44;
  const foot = 56;
  if (state === 'broken') {
    p.rect(BRACE_X - 2, top, 5, 5, 'k');
    p.rect(BRACE_X - 1, top, 3, 4, '4');
    p.set(BRACE_X - 1, top, '5'); p.set(BRACE_X + 1, top + 1, '3');
    for (const [dx, dy] of [[-1, 4], [0, 5], [1, 4], [0, 6], [-1, 5]]) p.set(BRACE_X + dx, top + dy, 'W');
    p.rect(BRACE_X - 2, top - 1, 5, 1, 'I'); p.set(BRACE_X, top - 1, 'J');
  } else {
    const bx = (y) => BRACE_X + Math.round(bend * 2 * Math.sin(((y - top) / (foot - top)) * Math.PI));
    for (let y = top; y <= foot - 2; y++) {
      p.set(bx(y) - 2, y, 'k'); p.set(bx(y) - 1, y, '5'); p.set(bx(y), y, '4'); p.set(bx(y) + 1, y, '3'); p.set(bx(y) + 2, y, 'k');
    }
    p.rect(BRACE_X - 2, top - 1, 5, 1, 'I'); p.set(BRACE_X, top - 1, 'J');
    p.rect(bx(top + 5) - 2, top + 5, 5, 1, 'I'); p.set(bx(top + 5), top + 5, 'J');
    // Splitting along the grain as she pulls.
    if (bend > 0.3) for (let y = top + 2; y < top + 2 + Math.round(bend * 8); y++) p.set(bx(y), y, y % 2 ? 'W' : 'k');
    if (open) {
      // The cuff, open and empty, hanging at the brace's foot.
      p.set(BRACE_X - 1, foot - 1, 'I'); p.set(BRACE_X + 1, foot - 1, 'I'); p.set(BRACE_X - 2, foot, 'j'); p.set(BRACE_X + 2, foot, 'j');
    }
  }
  // The splinters, flying out and falling, after it snaps.
  if (snap > 0) {
    for (let i = 0; i < 22; i++) {
      const a = -Math.PI / 2 + (hash(i * 3.3) - 0.5) * 2.6;
      const v = 22 + hash(i * 5.1) * 30;
      const x = BRACE_X + Math.cos(a) * v * snap;
      const y = 52 + Math.sin(a) * v * snap + 40 * snap * snap;
      if (y > 104) continue;
      p.set(x, y, ['W', '4', '5', 'W', 'J', '3'][i % 6]);
      if (i % 2 === 0) p.set(x + 1, y, 'W');
      if (i % 4 === 0) p.set(x, y + 1, '5');
    }
  }
}

// Dark water and foam round her base.
function waterBack(p, ph) {
  p.ellipse(54, 104, 36, 7, '8');
  p.ellipse(54, 102, 29, 5, '9');
  for (let k = 0; k < 3; k++) {
    const r = 18 + k * 8 + ((ph * 3) % 8);
    for (let a = 0; a < 6.28; a += 0.12) {
      const x = 54 + Math.cos(a) * r * 1.3;
      const y = 104 + Math.sin(a) * r * 0.2;
      if (hash(a * 9 + k + ph) > 0.35 && y < 110) p.put(x, y, 'A', ['.']);
    }
  }
}
function waterFront(p, ph) {
  for (let i = 0; i < 26; i++) {
    const x = 28 + i * 2.1 + Math.sin(ph * 1.3 + i) * 1.3;
    const y = 104 + Math.sin(i * 1.7 + ph * 1.1) * 1.6 + (i % 3);
    p.set(x, y, i % 4 === 0 ? 'F' : 'f');
    if (i % 3 === 0) p.set(x + 1, y + 1, 'f');
  }
  for (const [x, y] of [[40, 106], [52, 107], [64, 106], [72, 104]]) p.rect(x + Math.round(Math.sin(ph + x)), y, 4, 1, 'f');
}
// Fog lying on the water round her (only over what is empty: she is never hazed over).
function fogBands(p, density, shift) {
  if (density <= 0) return;
  for (const [y, ry, k] of [[96, 3, 0], [103, 3, 1], [109, 3, 2]]) {
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 34 + shift * (k % 2 ? -1 : 1) * 1.5 + k * 11) % 130) - 12;
      const rx = (14 + (i % 2) * 6 + k * 2) * Math.min(1, density);
      p.ellipse(cx, y, rx, ry * Math.min(1, density) + 0.5, k === 1 ? 'C' : 'B', ['.']);
    }
  }
}

// One picture. `o`: her pose (see `figure` in fairweather.js: look, mood, hand, far, elbow, leak, star, cracks, jolt...)
// plus dx/dy (a shake), ph (the water), fog (0 to 1), fogShift, peel (how far through falling the flakes of old
// paint are, 0 none), pulse (a ring of light), halo (0-3, the light in the air round the star).
// (22 November 2026, draft) Also: `brace` (whole, bend, broken; `bend`, `snap`), `crown` and `cuff` (passed to her),
// `held` (a loose tiara at [x, y] in the picture: in her hand, or in the air).
function fig(over = {}) {
  const o = {
    look: 'deck', mood: 'shut', hand: 'down', star: 'dim', leak: 0, cracks: 1, elbow: 1, halo: 0,
    dx: 0, dy: 0, ph: 0, fog: 1, fogShift: 0, peel: 0, pulse: 0,
    crown: 'head', cuff: 'torn', brace: 'broken', bend: 0, snap: 0, held: null, ...over,
  };
  // `alone`: only her (no ship, water or fog). `empty`: only the ship and the water, her gone.
  const p = new Pix(DW, DH);
  if (!o.alone) {
    waterBack(p, o.ph);
    p.stamp(SHIP, 0, 0);
    brace(p, o.brace, { bend: o.bend, open: o.empty, snap: 0 });
  }
  if (o.empty) {
    // Her iron strap, bolted to the knee still, its far end hanging loose where it held her.
    p.rect(57, 60, 3, 5, 'I'); p.set(58, 61, 'J');
    p.line(58, 65, 61, 74, 'I', 2); p.set(61, 75, 'J');
    // The pale scar on the knee's face where she was fixed for a hundred years.
    for (let y = 40; y < 92; y += 2) p.put(53 + (y > 70 ? -2 : 0) + ((y * 7) % 3), y, '5', ['3', '4']);
  } else {
    // Her, turned round to face out to sea.
    const her = lady(o, true).map((row) => [...row].reverse().join(''));
    p.stamp(her, LADY_X + o.dx, LADY_Y + o.dy);
  }
  if (o.snap > 0 && !o.alone) brace(p, 'none', { snap: o.snap });
  if (o.held) tiara(p, o.held[0] + o.dx, o.held[1] + o.dy, o.star !== 'out');
  if (!o.alone) waterFront(p, o.ph);
  // The glow in the air round her: a soft halo where there is nothing else.
  if (o.halo > 0) {
    const [sx, sy] = o.held ?? GLOW;
    const r = [0, 14, 22, 30][o.halo];
    for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) {
      if (p.get(x, y) !== '.') continue;
      const dist = Math.hypot((x - sx - o.dx) * 0.85, (y - sy - o.dy) * 1.1);
      if (dist < r * 0.55 && (x + y) % 2 === 0) p.set(x, y, 'l');
      else if (dist < r && (x + y) % 3 === 0) p.set(x, y, 'L');
    }
  }
  if (o.pulse) {
    const [sx, sy] = o.held ?? GLOW;
    p.ring(sx + o.dx, sy + o.dy, o.pulse * 1.05, o.pulse * 0.9, 'l', 1.4);
  }
  if (!o.alone) fogBands(p, o.fog, o.fogShift);
  // Flakes of old paint coming away and falling: `peel` is how long they have been falling.
  if (o.peel) {
    const kinds = ['P', 'p', 'g', 'W', 'c', 'H'];
    for (let i = 0; i < 22; i++) {
      const bornAt = hash(i * 4.1) * 2.2;
      const t = o.peel - bornAt;
      if (t < 0) continue;
      const x = 46 + hash(i * 1.7) * 36 + Math.sin(t * 3 + i) * 2.2;
      const y0 = 28 + hash(i * 2.9) * 50;
      const y = y0 + t * (14 + hash(i * 5.3) * 10);
      if (y > 100) continue;
      p.set(x, y, kinds[i % kinds.length]);
      if (i % 3 === 0) p.set(x + 1, y, kinds[i % kinds.length]);
    }
  }
  // Nothing left of the end of the planks: those columns are the deck, which is the room's own.
  for (let y = 0; y < DH; y++) for (let x = 0; x < 16; x++) p.set(x, y, '.');
  return p.rows().map((row) => '.'.repeat(PAD) + row);
}

// Awake: full face to you, the light up under her hand.
const AWAKE = { look: 'front', mood: 'look', hand: 'up', star: 'lit', leak: 2, halo: 2, fog: 0.3 };
// (22 November 2026) Before the rip: the tiara not hers yet, her hand cuffed to the brace.
const HELD = { crown: 'none', cuff: 'bolted', brace: 'whole' };

// ---- the clips ----
export const FIGUREHEAD_WAKE_SLEEP_SPRITES = {
  f1: fig({ ...HELD, ph: 0, fogShift: 0 }),
  f2: fig({ ...HELD, ph: 1.2, fogShift: 3 }),
  f3: fig({ ...HELD, ph: 2.4, fogShift: 6 }),
  f4: fig({ ...HELD, ph: 3.6, fogShift: 9 }),
};
export const FIGUREHEAD_WAKE_SHUDDER_SPRITES = {
  f1: fig({ ...HELD, dx: 1, ph: 0.5, star: 'lit', leak: 1, halo: 1, peel: 0.3, fogShift: 2, halo: 0, pulse: 0 }),
  f2: fig({ ...HELD, dx: -1, dy: 1, ph: 0.9, peel: 0.6, fogShift: 3, elbow: 2, halo: 0, pulse: 0 }),
  f3: fig({ ...HELD, dx: 1, ph: 1.3, star: 'lit', leak: 1, halo: 1, peel: 0.9, fogShift: 4, elbow: 2, fall: 1, halo: 0, pulse: 0 }),
  f4: fig({ ...HELD, dx: -1, dy: -1, ph: 1.7, peel: 1.2, fogShift: 5, elbow: 2, fall: 2, jolt: [1, 0], halo: 0, pulse: 0 }),
  f5: fig({ ...HELD, dx: 2, ph: 2.1, star: 'lit', leak: 2, halo: 1, peel: 1.5, fogShift: 6, elbow: 2, fall: 3, halo: 0, pulse: 0 }),
  f6: fig({ ...HELD, dx: -1, dy: 1, ph: 2.5, peel: 1.8, fogShift: 7, elbow: 2, fall: 4, jolt: [-1, 0], halo: 0, pulse: 0 }),
};
export const FIGUREHEAD_WAKE_EYES_SPRITES = {
  f1: fig({ ...HELD, mood: 'shut', star: 'lit', leak: 1, halo: 1, elbow: 2, peel: 1.4, fog: 0.8, ph: 0, halo: 0, pulse: 0 }),
  f2: fig({ ...HELD, mood: 'half', star: 'lit', leak: 1, halo: 2, elbow: 2, peel: 1.7, fog: 0.7, ph: 0.6, halo: 0, pulse: 0 }),
  f3: fig({ ...HELD, mood: 'half', star: 'lit', leak: 2, halo: 2, elbow: 2, peel: 2.0, fog: 0.6, ph: 1.2, halo: 0, pulse: 0 }),
  f4: fig({ ...HELD, mood: 'sad', star: 'lit', leak: 2, halo: 2, elbow: 2, peel: 2.2, fog: 0.5, ph: 1.8, halo: 0, pulse: 0 }),
  f5: fig({ ...HELD, mood: 'sad', star: 'lit', leak: 3, halo: 3, elbow: 2, peel: 2.2, fog: 0.4, ph: 2.4, pulse: 8, halo: 0, pulse: 0 }),
  f6: fig({ ...HELD, mood: 'sad', star: 'lit', leak: 3, halo: 3, elbow: 2, fog: 0.4, ph: 3, pulse: 14, halo: 0, pulse: 0 }),
};
export const FIGUREHEAD_WAKE_TURN_SPRITES = {
  f1: fig({ ...HELD, ...AWAKE, look: 'deck', mood: 'sad', hand: 'down', elbow: 2, halo: 3, dx: 1, ph: 0.3, halo: 0, pulse: 0 }),
  f2: fig({ ...HELD, ...AWAKE, look: 'deck', mood: 'look', hand: 'down', elbow: 2, halo: 3, dx: -1, ph: 0.6, jolt: [-1, 0], halo: 0, pulse: 0 }),
  f3: fig({ ...HELD, ...AWAKE, mood: 'look', hand: 'down', elbow: 2, halo: 3, dx: 1, ph: 0.9, peel: 0.4, jolt: [1, 0], halo: 0, pulse: 0 }),
  f4: fig({ ...HELD, ...AWAKE, mood: 'look', hand: 'down', elbow: 2, halo: 3, dx: -2, ph: 1.2, peel: 0.7, halo: 0, pulse: 0 }),
  f5: fig({ ...HELD, ...AWAKE, mood: 'look', hand: 'down', elbow: 2, halo: 3, dx: 1, ph: 1.5, peel: 1.0, nod: 1, halo: 0, pulse: 0 }),
  f6: fig({ ...HELD, ...AWAKE, mood: 'look', hand: 'down', elbow: 2, halo: 3, ph: 1.8, peel: 1.3, nod: 1, halo: 0, pulse: 0 }),
};
export const FIGUREHEAD_WAKE_HAND_SPRITES = {
  f1: fig({ ...HELD, ...AWAKE, hand: 'down', elbow: 2, halo: 3, ph: 0, nod: 1, halo: 0, pulse: 0 }),
  f2: fig({ ...HELD, ...AWAKE, hand: 'side', elbow: 2, halo: 3, ph: 0.5, dy: -1, halo: 0, pulse: 0 }),
  f3: fig({ ...HELD, ...AWAKE, hand: 'side', elbow: 2, halo: 3, ph: 1, peel: 0.3, halo: 0, pulse: 0 }),
  f4: fig({ ...HELD, ...AWAKE, hand: 'up', elbow: 2, halo: 3, ph: 1.5, dy: -1, peel: 0.6, leak: 3, halo: 0, pulse: 0 }),
  f5: fig({ ...HELD, ...AWAKE, hand: 'up', elbow: 2, halo: 3, ph: 2, pulse: 10, leak: 3, halo: 0, pulse: 0 }),
};
export const FIGUREHEAD_WAKE_AWAKE_SPRITES = {
  f1: fig({ ...AWAKE, ph: 0 }),
  f2: fig({ ...AWAKE, leak: 3, halo: 3, ph: 1, pulse: 9, dy: -1 }),
  f3: fig({ ...AWAKE, look: 'deck', mood: 'sad', leak: 2, halo: 3, ph: 2, pulse: 17 }),
  f4: fig({ ...AWAKE, leak: 1, halo: 2, ph: 3, dy: -1 }),
};
export const FIGUREHEAD_WAKE_LAUGH_SPRITES = {
  f1: fig({ ...AWAKE, mood: 'delight', leak: 3, halo: 3, ph: 0, dx: 1, jolt: [0, -1] }),
  f2: fig({ ...AWAKE, mood: 'delight', far: 'beckon', elbow: 2, leak: 3, halo: 3, ph: 0.8, dx: -1, dy: -1 }),
  f3: fig({ ...AWAKE, mood: 'delight', leak: 3, halo: 3, ph: 1.6, dx: 1, pulse: 12, jolt: [1, 0] }),
  f4: fig({ ...AWAKE, mood: 'delight', far: 'beckon', elbow: 2, leak: 3, halo: 3, ph: 2.4, dx: -1, dy: 1, jolt: [0, 1] }),
};
// (spared: she has given the star out of her tiara, and keeps the empty band)
export const FIGUREHEAD_WAKE_DARK_SPRITES = {
  f1: fig({ mood: 'shut', star: 'out', fog: 1, ph: 0, elbow: 2, crown: 'empty' }),
  f2: fig({ mood: 'shut', star: 'out', fog: 1, ph: 1.5, fogShift: 4, elbow: 2, crown: 'empty' }),
  f3: fig({ mood: 'shut', star: 'out', fog: 1, ph: 3, fogShift: 8, elbow: 2, crown: 'empty' }),
};
// (22 November 2026, draft) After the fight, telling you her story: beaten, spent (the tiara knocked askew, the light
// low, her head down a little); spared, calm (the tiara straight, her painted smile).
export const FIGUREHEAD_WAKE_SPENT_SPRITES = {
  f1: fig({ look: 'front', mood: 'sad', hand: 'side', star: 'dim', crownSlip: 1, nod: 1, halo: 1, fog: 0.6, ph: 0, elbow: 2, cracks: 2 }),
  f2: fig({ look: 'front', mood: 'sad', hand: 'side', star: 'dim', crownSlip: 1, nod: 1, halo: 1, fog: 0.6, ph: 1.2, fogShift: 3, elbow: 2, cracks: 2 }),
  f3: fig({ look: 'deck', mood: 'sad', hand: 'side', star: 'dim', crownSlip: 1, nod: 1, halo: 1, fog: 0.6, ph: 2.4, fogShift: 6, elbow: 2, cracks: 2 }),
  f4: fig({ look: 'front', mood: 'shut', hand: 'side', star: 'dim', crownSlip: 1, nod: 1, halo: 1, fog: 0.6, ph: 3.6, fogShift: 9, elbow: 2, cracks: 2 }),
};
export const FIGUREHEAD_WAKE_CALM_SPRITES = {
  f1: fig({ look: 'front', mood: 'serene', hand: 'up', star: 'lit', leak: 1, halo: 1, fog: 0.5, ph: 0, elbow: 2 }),
  f2: fig({ look: 'front', mood: 'serene', hand: 'up', star: 'lit', leak: 1, halo: 1, fog: 0.5, ph: 1.2, fogShift: 3, elbow: 2 }),
  f3: fig({ look: 'deck', mood: 'sad', hand: 'up', star: 'lit', leak: 1, halo: 1, fog: 0.5, ph: 2.4, fogShift: 6, elbow: 2 }),
  f4: fig({ look: 'front', mood: 'serene', hand: 'up', star: 'lit', leak: 1, halo: 1, fog: 0.5, ph: 3.6, fogShift: 9, elbow: 2 }),
};
// (22 November 2026, draft) Beaten: dark, and the tiara gone off her hair (it's in your hand).
export const FIGUREHEAD_WAKE_BARE_SPRITES = {
  f1: fig({ mood: 'shut', star: 'out', fog: 1, ph: 0, elbow: 2, crown: 'none' }),
  f2: fig({ mood: 'shut', star: 'out', fog: 1, ph: 1.5, fogShift: 4, elbow: 2, crown: 'none' }),
  f3: fig({ mood: 'shut', star: 'out', fog: 1, ph: 3, fogShift: 8, elbow: 2, crown: 'none' }),
};
// (22 November 2026, draft) THE RIP: the tiara has flown past her, too high, and her hand is cuffed to the brace. She
// strains at it (the brace bends, splits along the grain), it snaps, splinters fly, and the arm swings up, open.
// Played once, about 12 frames a second; it ends with the hand up where the tiara hangs (picture 88, 41).
const RIP = { look: 'front', star: 'lit', leak: 0, halo: 0, fog: 0.3, crown: 'none', far: 'open', hand: 'up', elbow: 2 };
export const FIGUREHEAD_WAKE_RIP_SPRITES = {
  f01: fig({ ...RIP, mood: 'look', cuff: 'bolted', brace: 'whole', ph: 0 }),
  f02: fig({ ...RIP, mood: 'look', cuff: 'bolted', brace: 'whole', bend: 0.15, dx: 1, ph: 0.2 }),
  f03: fig({ ...RIP, mood: 'oh', cuff: 'bolted', brace: 'whole', bend: 0.35, dx: -1, ph: 0.4 }),
  f04: fig({ ...RIP, mood: 'oh', cuff: 'bolted', brace: 'whole', bend: 0.55, dx: 1, ph: 0.6, peel: 0.3, jolt: [1, 0] }),
  f05: fig({ ...RIP, mood: 'oh', cuff: 'bolted', brace: 'whole', bend: 0.75, dx: -1, ph: 0.8, peel: 0.5, far: 'lift', lift: 0.04 }),
  f06: fig({ ...RIP, mood: 'oh', cuff: 'bolted', brace: 'whole', bend: 0.95, dx: 2, ph: 1.0, peel: 0.7, far: 'lift', lift: 0.08, jolt: [-1, 0] }),
  f07: fig({ ...RIP, mood: 'delight', cuff: 'torn', brace: 'broken', snap: 0.05, ph: 1.2, peel: 0.9, far: 'lift', lift: 0.25, dx: -1 }),
  f08: fig({ ...RIP, mood: 'delight', cuff: 'torn', brace: 'broken', snap: 0.15, ph: 1.4, peel: 1.1, far: 'lift', lift: 0.5 }),
  f09: fig({ ...RIP, mood: 'delight', cuff: 'torn', brace: 'broken', snap: 0.27, ph: 1.6, peel: 1.3, far: 'lift', lift: 0.75, dy: -1 }),
  f10: fig({ ...RIP, mood: 'delight', cuff: 'torn', brace: 'broken', snap: 0.4, ph: 1.8, peel: 1.5, far: 'lift', lift: 0.9, dy: -1 }),
  f11: fig({ ...RIP, mood: 'delight', cuff: 'torn', brace: 'broken', snap: 0.55, ph: 2.0, peel: 1.7, far: 'lift', lift: 1 }),
  f12: fig({ ...RIP, mood: 'delight', cuff: 'torn', brace: 'broken', snap: 0.7, ph: 2.2, peel: 1.9, far: 'lift', lift: 1 }),
};
// (22 November 2026, draft) THE CROWNING: the tiara caught in the raised hand, tossed up, turning over her head, and
// down on to her hair; the light comes up, and the arm comes down, held out to you again.
const CR = { look: 'front', mood: 'delight', star: 'lit', fog: 0.3, elbow: 2, crown: 'none', far: 'lift' };
export const FIGUREHEAD_WAKE_CROWN_SPRITES = {
  f01: fig({ ...CR, lift: 1, held: [88, 41], leak: 1, halo: 2, pulse: 6, snap: 0.85, ph: 2.4 }),
  f02: fig({ ...CR, lift: 1, held: [87, 30], leak: 1, halo: 2, pulse: 11, snap: 1.0, ph: 2.6 }),
  f03: fig({ ...CR, lift: 0.9, held: [84, 19], leak: 1, halo: 2, snap: 1.15, ph: 2.8 }),
  f04: fig({ ...CR, lift: 0.78, held: [80, 13], leak: 1, halo: 2, ph: 3.0 }),
  f05: fig({ ...CR, lift: 0.66, held: [77, 13], leak: 1, halo: 2, ph: 3.2 }),
  f06: fig({ ...CR, lift: 0.55, held: [75, 17], leak: 1, halo: 2, ph: 3.4 }),
  f07: fig({ ...CR, lift: 0.45, held: [74, 22], leak: 1, halo: 2, ph: 3.6 }),
  f08: fig({ ...CR, crown: 'head', lift: 0.35, leak: 3, halo: 3, pulse: 7, dy: 1, ph: 3.8 }),
  f09: fig({ ...CR, crown: 'head', lift: 0.2, leak: 3, halo: 3, pulse: 14, ph: 4.0 }),
  f10: fig({ ...CR, crown: 'head', lift: 0.08, leak: 3, halo: 3, pulse: 21, dy: -1, ph: 4.2 }),
  f11: fig({ ...AWAKE, mood: 'delight', leak: 2, halo: 3, pulse: 28, ph: 4.4 }),
  f12: fig({ ...AWAKE, mood: 'delight', leak: 2, halo: 2, ph: 4.6 }),
};
// (22 November 2026, draft) The star-tiara on its own: on the end of the bowsprit before the scene, and flying to her.
function tiaraPic(k) {
  const p = new Pix(16, 12);
  tiara(p, 8, 7, true);
  if (k % 2) { p.set(4, 3, 'x'); p.set(12, 3, 'x'); } else { p.set(8, 1, 'x'); p.set(3, 6, 'x'); p.set(13, 6, 'x'); }
  p.outline('k');
  return p.rows();
}
export const FIGUREHEAD_WAKE_TIARA_SPRITES = { f1: tiaraPic(0), f2: tiaraPic(1) };
// (2026-11-17) The bow with her gone (see `empty` above), and her alone coming up out of the sea, eyes shut, the star dim.
// (22 November 2026: the brace whole on the spar, its cuff hanging open, waiting for her)
export const FIGUREHEAD_WAKE_EMPTY_SPRITES = {
  f1: fig({ empty: true, brace: 'whole', ph: 0, fogShift: 0 }),
  f2: fig({ empty: true, brace: 'whole', ph: 1.2, fogShift: 3 }),
  f3: fig({ empty: true, brace: 'whole', ph: 2.4, fogShift: 6 }),
  f4: fig({ empty: true, brace: 'whole', ph: 3.6, fogShift: 9 }),
};
// (22 November 2026, draft) After she's beaten and gone under: the brace a broken stub.
export const FIGUREHEAD_WAKE_GONE_SPRITES = {
  f1: fig({ empty: true, ph: 0, fogShift: 0 }),
  f2: fig({ empty: true, ph: 1.2, fogShift: 3 }),
  f3: fig({ empty: true, ph: 2.4, fogShift: 6 }),
  f4: fig({ empty: true, ph: 3.6, fogShift: 9 }),
};
// (coming up out of the sea, before the ship has her: no tiara, no cuff)
export const FIGUREHEAD_WAKE_RISE_SPRITES = {
  f1: fig({ alone: true, mood: 'shut', star: 'out', elbow: 2, crown: 'none', cuff: 'none' }),
  f2: fig({ alone: true, mood: 'shut', star: 'out', elbow: 2, dx: 1, crown: 'none', cuff: 'none' }),
  f3: fig({ alone: true, mood: 'shut', star: 'out', elbow: 2, dx: -1, crown: 'none', cuff: 'none' }),
};
// (22 November 2026, draft) Going back under after she's beaten: the cuff broken on her wrist, the tiara gone.
export const FIGUREHEAD_WAKE_SINK_SPRITES = {
  f1: fig({ alone: true, mood: 'shut', star: 'out', elbow: 2, crown: 'none' }),
  f2: fig({ alone: true, mood: 'shut', star: 'out', elbow: 2, dx: 1, crown: 'none' }),
  f3: fig({ alone: true, mood: 'shut', star: 'out', elbow: 2, dx: -1, crown: 'none' }),
};
