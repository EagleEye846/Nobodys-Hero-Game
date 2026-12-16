import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import {
  hash, clamp, ease, lerp, mix, rgb, wrap, makeCanvas, dot, n1, parts, skyColours, sky, clouds, mountain,
  hills, mist, PETALS, petal, petals, TILE, WOOD, PLASTER, BLOSSOM, toNight, crown, person,
  trioSprite, drawTrio, TRIO_SPRITE_W, TRIO_SPRITE_H, TRIO_SPRITE_MID,
} from './petalVisions.js';

// (draft, 15 Dec 2026) THE GLIDE OVER THE BAY (sm_launch in seaMeadows.js), as a whole-screen vision, 'bayGlide'.
// A sister to the way down from the bell ('petalDrift', petalVisions.js): the same three of you, the
// same sky, clouds, mountain, petals and pixel size, all borrowed from that file and none of it changed. The shots
// are its own: an evening over the sea, the sun going down ahead of you.
//   'leap'    side on to the cliff: the cherry leaning out over the lip, the sea a long way down. You drop, her
//             umbrella catches, and the wind off the bay takes the three of you out over the water.
//   'skim'    far off and wide, low over the bay: three small figures and their reflection, gulls alongside, the
//             sun's road on the water, a red gate standing in the shallows, the cherry cliffs falling behind.
//   'near'    the three of you, near, going flat out, Bramble hanging on the end of the chain, the sun half
//             under the sea behind, gulls keeping up.
//   'town'    wide again, at dusk: the town on the shore coming up out of the dark, lanterns lit all along its
//             road and lying in the water under the quay.
//   'street'  down over the roofs into the festival road: stalls, strings of red lanterns, people looking up.
//   'cover'   the same, lost in blossom (the scene's petal wipe takes over from it).
// Everything is painted at the game's own pixel size on a hidden canvas and put on the screen whole, so one mood can
// fade into the next.

// --- Small things shared by the shots -------------------------------------------------------------------
// (16 Dec 2026) The three of you are their ordinary game sprites, drawn as on the way down from the bell
// (petalVisions.js `trioSprite`, `drawTrio`): 1 to 1 for the far shots and their reflection, twice for the near ones.
const SMALL_W = TRIO_SPRITE_W;
const SMALL_H = TRIO_SPRITE_H;
const SMALL_ANCHOR = TRIO_SPRITE_MID;
let mirrorBuf = null;
const smallTrio = trioSprite;
const drawTrio2x = (g, x, y, t, o) => drawTrio(g, x, y, 2, t, o);
// The sun, low: its glow, and its disc in three flat tones, cut off by the horizon.
function sun(g, x, y, r, k, horizon) {
  const glow = g.createRadialGradient(x, Math.min(y, horizon), 4, x, Math.min(y, horizon), r * 9);
  glow.addColorStop(0, `rgba(255, 226, 160, ${(0.7 * (1 - k * 0.7)).toFixed(3)})`);
  glow.addColorStop(0.3, `rgba(255, 170, 110, ${(0.3 * (1 - k * 0.6)).toFixed(3)})`);
  glow.addColorStop(1, 'rgba(255, 150, 100, 0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, W, horizon + 1);
  const rim = rgb(mix([255, 188, 110], [250, 120, 96], k));
  const mid = rgb(mix([255, 222, 150], [255, 166, 110], k));
  const core = rgb(mix([255, 246, 210], [255, 214, 150], k));
  const X = Math.round(x);
  const Y = Math.round(y);
  for (let dy = -r; dy <= r; dy++) {
    if (Y + dy >= horizon) break;
    for (const [rr, col] of [[r, rim], [r * 0.8, mid], [r * 0.52, core]]) {
      const hw = Math.round(Math.sqrt(Math.max(0, rr * rr - dy * dy)));
      if (hw > 0 && Math.abs(dy) <= rr) dot(g, col, X - hw, Y + dy, hw * 2, 1);
    }
  }
}
// The sea, from the horizon down: the sky lying in it far off, deep and blue near; rows of short waves, small and
// close together far off, long and wide apart near, each a pale crest over a dark trough. `scroll` slides them by
// (the near ones fastest); `high` (0 to 1) is how far above it you are (from high up even the near waves are small).
function sea(g, t, k, horizon, o = {}) {
  const cols = skyColours(k);
  const far = mix(cols[3], mix([170, 130, 180], [48, 54, 124], k), 0.28);
  const midC = mix([130, 110, 178], [30, 36, 104], k);
  const near = mix([74, 80, 152], [14, 18, 66], k);
  const grad = g.createLinearGradient(0, horizon, 0, H);
  grad.addColorStop(0, rgb(far));
  grad.addColorStop(0.12, rgb(mix(far, midC, 0.25)));
  grad.addColorStop(0.5, rgb(midC));
  grad.addColorStop(1, rgb(near));
  g.fillStyle = grad;
  g.fillRect(0, horizon, W, H - horizon);
  dot(g, rgb(mix(cols[3], [255, 255, 255], 0.3), 0.75), 0, horizon, W, 1);
  const scroll = o.scroll ?? 0;
  const high = o.high ?? 0;
  const rows = o.rows ?? 26;
  const light = mix(far, [255, 244, 226], 0.55);
  const dark = mix(near, [8, 8, 44], 0.35);
  for (let i = 0; i < rows; i++) {
    const u = (i + 0.3) / rows;
    const d = u ** 1.7;
    const y = Math.round(horizon + 2 + d * (H - horizon + 6));
    if (y >= H) break;
    const size = d * (1 - high * 0.78);
    const len = Math.max(1, Math.round(1 + size * 16));
    const gap = 13 + size * 44 + hash(i + 77) * 9;
    const off = scroll * (0.08 + d * (1.1 - high * 0.7)) + hash(i * 7.3) * 100 + Math.sin(t * 0.9 + i) * 2 * size;
    const base = Math.floor(off / gap);
    for (let m = -1; m * gap < W + gap; m++) {
      const n = hash(i * 31.7 + (m - base) * 5.3);
      if (n < 0.3) continue;
      const x = off - base * gap + m * gap + (n - 0.5) * gap * 0.6;
      const l = Math.max(1, Math.round(len * (0.5 + n * 0.7)));
      dot(g, rgb(light, (0.25 + 0.45 * n) * (1 - k * 0.5)), x, y, l, 1);
      if (size > 0.2) dot(g, rgb(dark, 0.45), x + 2, y + 1, l, 1);
      if (size > 0.55 && n > 0.7) dot(g, rgb(light, 0.5 * (1 - k * 0.5)), x + 2, y - 1, Math.max(1, l - 5), 1);
    }
  }
}
// The sun's road on the water: short bright dashes under it, few and narrow far off, wide and scattered near.
function glitter(g, t, x0, horizon, k, n = 80, spread = 30) {
  for (let i = 0; i < n; i++) {
    const s = hash(i + 2100) ** 1.5;
    const tw = Math.sin(t * (2.4 + hash(i + 2101) * 3.5) + i * 2.1);
    if (tw < 0.1) continue;
    const y = Math.round(horizon + 1 + s * (H - horizon));
    const x = x0 + (hash(i + 2102) - 0.5) * 2 * (3 + s * spread);
    const c = i % 3 ? [255, 240, 196] : [255, 200, 140];
    dot(g, rgb(mix(c, [255, 150, 120], k * 0.6), clamp(tw * 1.4) * (1 - k * 0.55)), x, y, 1 + Math.round(s * 5), 1);
  }
}
// A headland across the water: a pale cliff with blossom all along its top. `nose`: which end drops sheer into the
// sea ('left' or 'right'; neither, it's a hump). `haze`: how far off it is.
function headland(g, x0, x1, base, hgt, k, seed, o = {}) {
  const sk = skyColours(k)[3];
  const haze = (o.haze ?? 0.4) * (1 - k * 0.5);
  const tone = (c, n) => rgb(mix(mix(c, n, k), sk, haze));
  const capLit = tone([255, 220, 210], [124, 114, 180]);
  const cap = tone([240, 160, 188], [80, 68, 138]);
  const capDk = tone([192, 112, 152], [50, 42, 106]);
  const rockLit = tone([232, 196, 164], [94, 92, 152]);
  const rock = tone([180, 134, 130], [58, 54, 114]);
  const rockDk = tone([122, 86, 112], [34, 32, 86]);
  for (let x = Math.max(0, Math.floor(x0)); x < Math.min(W, x1); x++) {
    const wx = x - Math.floor(x0);
    const u = (x - x0) / (x1 - x0);
    const shape = o.nose === 'left' ? clamp(u / 0.05) * clamp((1 - u) / 0.75) ** 0.8
      : o.nose === 'right' ? clamp((1 - u) / 0.05) * clamp(u / 0.75) ** 0.8 : Math.sin(u * Math.PI) ** 0.6;
    const h = hgt * shape * (0.62 + 0.38 * n1(wx, seed, 26)) + n1(wx, seed + 9, 5) * 1.5 * shape;
    if (h < 0.8) continue;
    const y = Math.round(base - h);
    const capH = Math.max(1, Math.round(Math.min(h * 0.45, 2 + hgt * 0.16) + n1(wx, seed + 3, 7) * 2));
    const col = n1(wx, seed + 20, 9) * 0.7 + hash(Math.floor(wx / 2) * 3.3 + seed) * 0.3;
    dot(g, col > 0.6 ? rockLit : col > 0.36 ? rock : rockDk, x, y, 1, base - y);
    if (hash(wx * 2.1 + seed) > 0.8) dot(g, rockDk, x, y + capH + 1 + Math.round(hash(wx + seed) * Math.max(0, base - y - capH - 3)), 1, 2);
    dot(g, rockDk, x, base - 1, 1, 1);
    dot(g, cap, x, y, 1, capH);
    dot(g, capLit, x, y, 1, hash(wx * 1.7 + seed) > 0.5 && capH > 2 ? 2 : 1);
    if (capH > 1 && hash(wx * 4.3 + seed) > 0.4) dot(g, capDk, x, y + capH - 1, 1, 1);
    if (hash(wx * 5.1 + seed) > 0.62) dot(g, `rgba(255, 250, 240, ${(0.7 - k * 0.35).toFixed(2)})`, x, base, 1, 1);
  }
}
// The town, far off along a shore: a few small roofs, and lights coming on (`lit` 0 to 1 how many).
function farTown(g, t, x0, x1, base, k, lit, seed) {
  const n = Math.round((x1 - x0) / 5);
  for (let i = 0; i < n; i++) {
    const x = Math.round(x0 + (i + hash(i + seed) * 0.8) * ((x1 - x0) / n));
    if (x < -4 || x > W) continue;
    const up = Math.round(hash(i * 3.1 + seed) * 4);
    dot(g, rgb(mix([232, 214, 200], [70, 70, 124], k)), x, base - 2 - up, 3, 2);
    dot(g, rgb(mix([86, 80, 110], [24, 26, 70], k)), x - 1, base - 3 - up, 5, 1);
    if (hash(i * 5.7 + seed) < lit) {
      const red = i % 3 === 0;
      dot(g, `rgba(255, ${red ? 120 : 214}, ${red ? 80 : 130}, ${(0.75 + 0.25 * Math.sin(t * 4 + i * 1.9)).toFixed(2)})`, x + 1, base - 1 - up, 1, 1);
    }
  }
}
// A gull, going left: `span` its wing's length in pixels (3 a speck, 6 middling, 10 near), `ph` where its beat is.
// The near ones get the same dark outline as the three of you.
function gull(g, x, y, span, ph, k) {
  const X = Math.round(x);
  const Y = Math.round(y);
  const beat = Math.sin(ph);
  const white = rgb(mix([255, 250, 240], [150, 156, 214], k * 0.8));
  const grey = rgb(mix([190, 196, 212], [96, 104, 170], k * 0.8));
  const tip = rgb(mix([58, 50, 70], [26, 24, 60], k));
  if (span <= 3) {
    const up = beat > 0.3 ? -1 : beat < -0.3 ? 1 : 0;
    dot(g, white, X - 1, Y, 3, 1);
    dot(g, grey, X - 2, Y + up, 1, 1); dot(g, grey, X + 2, Y + up, 1, 1);
    if (up) { dot(g, tip, X - 3, Y + up * 2, 1, 1); dot(g, tip, X + 3, Y + up * 2, 1, 1); }
    return;
  }
  const s = span / 10;
  const bl = Math.max(2, Math.round(5 * s));
  const bh = Math.max(1, Math.round(2 * s));
  const px = new Map();
  const put = (xx, yy, c) => px.set(`${Math.round(xx)},${Math.round(yy)}`, [Math.round(xx), Math.round(yy), c]);
  // A wing: a long triangle from the back to its tip, white along its leading edge, the tip dark.
  const wing = (b, near) => {
    const A = [X - bl * 0.45, Y - bh + 1];
    const B = [X + bl * 0.7, Y - bh + 1];
    const T = [X + bl * 0.5 + (near ? 2 : 4) * s + Math.abs(b) * 2 * s, Y - bh + 1 - b * span * (b > 0 ? 1 : 0.75)];
    const den = (B[1] - T[1]) * (A[0] - T[0]) + (T[0] - B[0]) * (A[1] - T[1]);
    if (Math.abs(den) < 0.5) { for (let i = 0; i <= span; i++) put(A[0] + i, A[1], i > span - 3 ? tip : grey); return; }
    for (let yy = Math.floor(Math.min(A[1], T[1])); yy <= Math.ceil(Math.max(A[1], T[1])); yy++) {
      for (let xx = Math.floor(Math.min(A[0], T[0])); xx <= Math.ceil(Math.max(B[0], T[0])); xx++) {
        const wa = ((B[1] - T[1]) * (xx - T[0]) + (T[0] - B[0]) * (yy - T[1])) / den;
        const wb = ((T[1] - A[1]) * (xx - T[0]) + (A[0] - T[0]) * (yy - T[1])) / den;
        const wt = 1 - wa - wb;
        if (wa < -0.04 || wb < -0.04 || wt < -0.04) continue;
        put(xx, yy, wt > 0.68 ? tip : wb < 0.2 ? (near ? white : grey) : near ? grey : rgb(mix([150, 156, 180], [80, 88, 150], k * 0.8)));
      }
    }
  };
  wing(Math.sin(ph - 0.5), false);
  // The tail, the body (its belly in shade), the head and its yellow bill.
  for (let i = 0; i < Math.round(4 * s) + 1; i++) { put(X + bl + i, Y - 1, i >= Math.round(3 * s) ? tip : grey); if (i < 2 * s) put(X + bl + i, Y, grey); }
  for (let i = -bl; i <= bl; i++) {
    const hh = Math.round(bh * Math.sqrt(1 - (i / (bl + 0.5)) ** 2));
    for (let j = -hh; j <= hh; j++) put(X + i, Y + j, j === hh && hh > 0 ? grey : white);
  }
  const hr = Math.max(1, Math.round(1.6 * s));
  for (let j = -hr; j <= hr; j++) for (let i = -hr; i <= hr; i++) if (i * i + j * j <= hr * hr + 1) put(X - bl + i, Y - bh + j, white);
  put(X - bl - hr - 1, Y - bh, '#f2b84a');
  if (span >= 7) { put(X - bl - hr - 2, Y - bh, '#d8862c'); put(X - bl - hr - 1, Y - bh + 1, '#f2b84a'); put(X - bl - 1, Y - bh - 1, tip); }
  wing(beat, true);
  if (span >= 7) {
    g.fillStyle = '#120c1c';
    for (const [xx, yy] of px.values()) for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!px.has(`${xx + ox},${yy + oy}`)) g.fillRect(xx + ox, yy + oy, 1, 1);
  }
  for (const [xx, yy, c] of px.values()) { g.fillStyle = c; g.fillRect(xx, yy, 1, 1); }
}
// Blossom in the evening: a clump lit from the upper left, in five tones, speckled along where they meet.
const BLOOM = [[255, 238, 224], [255, 206, 214], [244, 160, 190], [204, 114, 160], [138, 76, 134]];
function bloom(g, cx, cy, r, seed) {
  for (let dy = -Math.ceil(r); dy <= r; dy++) {
    const hw = Math.sqrt(Math.max(0, r * r - dy * dy)) + (hash(seed + dy * 3.3) - 0.5) * Math.min(3, r * 0.3);
    if (hw < 0.6) continue;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const light = (-(x - cx) / r) * 0.5 - (dy / r) * 0.8 + (hash(seed + x * 7.7 + dy * 13.1) - 0.5) * 0.55;
      const tone = light > 0.62 ? 0 : light > 0.24 ? 1 : light > -0.26 ? 2 : light > -0.72 ? 3 : 4;
      g.fillStyle = rgb(BLOOM[tone]);
      g.fillRect(x, Math.round(cy + dy), 1, 1);
    }
  }
}
const blooms = (g, list, seed) => [...list].sort((a, b) => a[1] - b[1]).forEach(([x, y, r], i) => bloom(g, x, y, r, seed + i * 17));
// A bough: dark bark, the sun along its left.
function bough(g, x0, y0, x1, y1, w0, w1) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const w = Math.max(1, Math.round(lerp(w0, w1, u)));
    const x = Math.round(lerp(x0, x1, u) - w / 2);
    const y = Math.round(lerp(y0, y1, u));
    dot(g, '#3a2620', x, y, w, 1);
    if (w > 2) dot(g, '#5c3c2c', x + 1, y, w - 2, 1);
    dot(g, w > 1 ? '#a06c44' : '#5c3c2c', x, y, 1, 1);
  }
}
// A lit paper lantern, small (3 by 5), for the far strings.
function smallLantern(g, x, y) {
  dot(g, '#2a1c24', x - 1, y, 3, 1);
  dot(g, '#e8442c', x - 1, y + 1, 3, 3);
  dot(g, '#ffd27a', x, y + 1, 1, 3);
  dot(g, '#ff8a48', x - 1, y + 2, 1, 1);
  dot(g, '#2a1c24', x - 1, y + 4, 3, 1);
}
// A lit paper lantern, near: round, ribbed, black caps, a tassel; outlined.
const LANTERN_ROWS = [5, 7, 9, 9, 9, 9, 9, 9, 7, 5];
function bigLantern(g, x, y, sway = 0) {
  const X = Math.round(x);
  const Y = Math.round(y);
  dot(g, '#120c1c', X - 3, Y - 1, 7, 4);
  dot(g, '#3a2a34', X - 2, Y, 5, 2); dot(g, '#6a5660', X - 2, Y, 2, 1);
  LANTERN_ROWS.forEach((w, r) => {
    const yy = Y + 2 + r;
    const hw = (w - 1) / 2;
    dot(g, '#120c1c', X - hw - 1, yy, w + 2, 1);
    for (let i = -hw; i <= hw; i++) {
      const dx = Math.abs(i + 0.6) / (hw + 0.5);
      const dyy = Math.abs(r - 4.5) / 5.5;
      const q = dx * dx + dyy * dyy * 0.7;
      let c = q < 0.1 ? '#fff0b8' : q < 0.3 ? '#ffc864' : q < 0.62 ? '#ff7e3c' : '#e23c28';
      if (r % 3 === 2 && q >= 0.3) c = q < 0.62 ? '#e85c30' : '#b82a22';
      if (i === hw && r > 2) c = '#a82420';
      dot(g, c, X + i, yy, 1, 1);
    }
  });
  dot(g, '#120c1c', X - 3, Y + 12, 7, 3);
  dot(g, '#3a2a34', X - 2, Y + 12, 5, 2);
  const tx = X + Math.round(sway);
  dot(g, '#120c1c', tx - 1, Y + 14, 3, 5);
  dot(g, '#f2c450', tx, Y + 14, 1, 4);
}
// One soft warm glow, painted once and put down wherever something is lit.
let glowSprite = null;
function glow(g, x, y, r, a) {
  if (!glowSprite) {
    glowSprite = makeCanvas(64, 64);
    const gg = glowSprite.getContext('2d');
    const h = gg.createRadialGradient(32, 32, 0, 32, 32, 32);
    h.addColorStop(0, 'rgba(255, 176, 92, 1)');
    h.addColorStop(1, 'rgba(255, 160, 80, 0)');
    gg.fillStyle = h;
    gg.fillRect(0, 0, 64, 64);
  }
  g.globalAlpha = a;
  g.drawImage(glowSprite, x - r, y - r, r * 2, r * 2);
  g.globalAlpha = 1;
}

// --- Town pieces (painted in daylight colours, the night put over them after, then whatever is lit) ---------
// A town house from the front, dark timber: a tiled roof with its eave to you, an upper floor with one long
// lattice window, a narrow tiled pent roof, and a shop front under it: a doorway with a cloth across its top and a
// lattice either side. `S` 1 small (far rows), 2 near. Gives back what's lit in it.
const NOREN = ['#33427a', '#a82a24', '#e8dcc8', '#33427a', '#5e7a4a'];
function machiya(g, x, y, w, S, seed) {
  const rh = S === 2 ? 14 : 8;
  const uh = S === 2 ? 12 : 7;
  const ph = S === 2 ? 5 : 3;
  const gh = S === 2 ? 24 : 13;
  for (let r = 0; r < rh; r++) {
    const u = r / (rh - 1);
    const inset = Math.round((1 - u) ** 1.4 * w * 0.15);
    const x0 = x + inset;
    const rw = w - inset * 2;
    for (let i = 0; i < rw; i++) {
      const joint = (i + (r % 2) * 2 + seed) % 4 === 0;
      g.fillStyle = r === 0 ? TILE[3] : r === rh - 1 ? TILE[0] : joint ? TILE[0] : TILE[(r % 2) + 1];
      g.fillRect(x0 + i, y + r, 1, 1);
    }
    if (r === 0) { dot(g, TILE[4], x0 + 1, y, rw - 2, 1); dot(g, TILE[3], x0 - 1, y - 1, 3, 1); dot(g, TILE[3], x0 + rw - 2, y - 1, 3, 1); }
    if (r > 0 && r < rh - 1) for (let i = 0; i < rw; i += 3) if (hash(seed * 3.1 + r * 7 + i) > 0.82) dot(g, BLOSSOM[(i + r) % 3], x0 + i, y + r, 1, 1);
  }
  dot(g, TILE[0], x - 2, y + rh - 2, 2, 1); dot(g, TILE[0], x + w, y + rh - 2, 2, 1);
  const out = [];
  // The upper floor.
  const ux = x + 2 * S;
  const uw = w - 4 * S;
  const uy = y + rh;
  dot(g, WOOD[1], ux, uy, uw, uh);
  dot(g, WOOD[0], ux, uy, uw, S);
  dot(g, WOOD[0], ux, uy, S, uh); dot(g, WOOD[0], ux + uw - S, uy, S, uh);
  dot(g, WOOD[2], ux + S, uy + uh - 1, uw - 2 * S, 1);
  out.push({ kind: 'lattice', x: ux + 2 * S, y: uy + S + 1, w: uw - 4 * S, h: uh - S - 3, lit: hash(seed * 5.3) > 0.2, S });
  // The pent roof.
  const py = uy + uh;
  for (let r = 0; r < ph; r++) {
    for (let i = -2 - r; i < w + 2 + r; i++) {
      g.fillStyle = r === 0 ? TILE[3] : r === ph - 1 ? TILE[0] : (i + seed) % 4 === 0 ? TILE[0] : TILE[1 + (r % 2)];
      g.fillRect(x + i, py + r, 1, 1);
    }
  }
  // The shop front.
  const gy = py + ph;
  dot(g, WOOD[1], x + S, gy, w - 2 * S, gh);
  dot(g, WOOD[0], x + S, gy, w - 2 * S, 1);
  dot(g, WOOD[0], x + S, gy, S, gh); dot(g, WOOD[0], x + w - 2 * S, gy, S, gh);
  dot(g, '#8a8490', x + S, gy + gh - S, w - 2 * S, S);
  const dw = S === 2 ? 16 : 7;
  const dx = x + Math.round((w - dw) * (0.3 + hash(seed * 2.9) * 0.4));
  out.push({ kind: 'door', x: dx, y: gy + 2, w: dw, h: gh - 2 - S, lit: true, S, cloth: NOREN[seed % NOREN.length] });
  for (const [a, b] of [[x + 2 * S + 1, dx - S - 1], [dx + dw + S + 1, x + w - 2 * S - 1]]) {
    if (b - a >= 3 * S) out.push({ kind: 'lattice', x: a, y: gy + 2 + S, w: b - a, h: gh - 5 * S, lit: hash(seed * 7.1 + a) > 0.3, S });
  }
  return out;
}
// A festival stall: two poles, a striped awning with a scalloped hem, a counter with a cloth front and its wares
// laid out, a lantern hung at each corner. Gives back what's lit and where its lanterns hang.
const AWNING = [['#c8382e', '#f6eee0'], ['#33427a', '#f6eee0'], ['#e0a83a', '#f6eee0'], ['#c8382e', '#f2c86a'], ['#5e8a44', '#f6eee0']];
function stall(g, x, y, w, S, seed, lanterns) {
  const ah = S === 2 ? 9 : 5;
  const ch = S === 2 ? 10 : 5;
  const hgt = S === 2 ? 34 : 17;
  const top = y - hgt;
  const [c0, c1] = AWNING[seed % AWNING.length];
  dot(g, WOOD[1], x, top + 2, S, hgt - 2); dot(g, WOOD[1], x + w - S, top + 2, S, hgt - 2);
  dot(g, WOOD[3], x, top + 2, 1, hgt - 2); dot(g, WOOD[3], x + w - S, top + 2, 1, hgt - 2);
  const lit = { kind: 'stall', x: x + S, y: top + ah, w: w - 2 * S, h: hgt - ah - ch, lit: true, S };
  for (let r = 0; r < ah; r++) {
    const grow = Math.round((r / ah) * 2 * S);
    for (let i = -grow; i < w + grow; i++) {
      const stripe = Math.floor((i + grow + 40) / (2 * S + 1)) % 2;
      let c = stripe ? c0 : c1;
      if (r === 0) c = '#fffaf0';
      if (r === ah - 1 && (i + grow + 40) % (2 * S + 1) === 0) continue;
      g.fillStyle = c;
      g.fillRect(x + i, top + r, 1, 1);
    }
  }
  const cy = y - ch;
  dot(g, WOOD[2], x - 1, cy, w + 2, S); dot(g, WOOD[3], x - 1, cy, w + 2, 1);
  dot(g, c0, x, cy + S, w, ch - S);
  for (let i = S; i < w - S; i += 2 * S + 1) dot(g, c1, x + i, cy + S, S, ch - S);
  dot(g, WOOD[0], x, y - 1, w, 1);
  for (let i = 2; i < w - 3; i += S === 2 ? 5 : 3) {
    const n = hash(seed * 4.1 + i);
    dot(g, n > 0.66 ? '#d8402e' : n > 0.33 ? '#f2c450' : '#f6eee0', x + i, cy - S, S, S);
    if (S === 2) dot(g, '#fffaf0', x + i, cy - 2, 1, 1);
  }
  lanterns.push({ x: x - S, y: top + ah + 1, big: false }, { x: x + w - 1 + S, y: top + ah + 1, big: false });
  return [lit];
}
// Lights what's lit in a layer, after the night's gone over it.
function lightFronts(g, wins) {
  for (const w of wins) {
    if (!w.lit) { dot(g, '#1c2248', w.x, w.y, w.w, w.h); continue; }
    if (w.kind === 'stall') {
      dot(g, '#e89a48', w.x, w.y, w.w, w.h);
      dot(g, '#ffc866', w.x, w.y + Math.floor(w.h / 3), w.w, w.h - Math.floor(w.h / 3));
      dot(g, '#ffe6a8', w.x + 1, w.y + w.h - 2, w.w - 2, 2);
      // Whoever keeps it, a dark head and shoulders against the light.
      const hx = w.x + Math.floor(w.w / 2) - w.S;
      dot(g, '#3a2440', hx, w.y + w.h - 3 * w.S, 2 * w.S, 3 * w.S);
      dot(g, '#3a2440', hx - w.S, w.y + w.h - w.S - 1, 4 * w.S, w.S + 1);
      continue;
    }
    dot(g, '#ffc866', w.x, w.y, w.w, w.h);
    dot(g, '#fff0c0', w.x + 1, w.y + 1, Math.max(1, w.w - 2), Math.max(1, w.h - 2));
    if (w.kind === 'lattice') {
      for (let i = 1; i < w.w; i += 2) dot(g, '#5a3420', w.x + i, w.y, 1, w.h);
      if (w.h > 4) dot(g, '#5a3420', w.x, w.y + Math.floor(w.h / 2), w.w, 1);
    } else {
      // The cloth across the doorway's top, the lamp behind it; a slit or two; its mark.
      const nh = Math.max(2, Math.round(w.h * (w.S === 2 ? 0.46 : 0.36)));
      if (w.S === 2) {
        dot(g, '#f6c06a', w.x, w.y, w.w, w.h); dot(g, '#ffe0a0', w.x + 2, w.y + nh, w.w - 4, w.h - nh - 3);
        dot(g, '#d8923e', w.x, w.y + w.h - 3, w.w, 3);
        dot(g, '#5a3420', w.x + Math.floor(w.w / 2), w.y + nh, 1, w.h - nh);
      }
      dot(g, w.cloth, w.x, w.y, w.w, nh);
      const pale = w.cloth === '#e8dcc8';
      for (let i = 1; i < 3; i++) dot(g, w.S === 2 ? (pale ? '#b8a890' : '#1c2248') : '#ffd890', w.x + Math.round((w.w * i) / 3), w.y + 1, 1, nh - 1);
      if (w.S === 2) {
        const cx = w.x + Math.floor(w.w / 2) - 1;
        dot(g, pale ? '#a82a24' : '#fff6e0', cx, w.y + 3, 3, 3); dot(g, w.cloth, cx + 1, w.y + 4, 1, 1);
        for (let i = 0; i < w.w; i += 2) dot(g, pale ? '#b8a890' : '#1c2248', w.x + i, w.y + nh - 1, 1, 1);
      }
      dot(g, '#c88a40', w.x, w.y + w.h - 1, w.w, 1);
    }
  }
}
// A string of lit lanterns between two points, sagging. Paints the cord; gives back where the lanterns hang.
function cord(g, ax, ay, bx, by, sag, n, out, big = false) {
  const steps = Math.ceil(Math.abs(bx - ax));
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    dot(g, '#2a1c24', lerp(ax, bx, u), lerp(ay, by, u) + Math.sin(u * Math.PI) * sag, 1, 1);
  }
  for (let i = 1; i < n; i++) {
    const u = i / n;
    out.push({ x: Math.round(lerp(ax, bx, u)), y: Math.round(lerp(ay, by, u) + Math.sin(u * Math.PI) * sag) + 1, big });
  }
}
const post = (g, x, y, h) => { dot(g, WOOD[1], x - 1, y, 2, h); dot(g, WOOD[3], x - 1, y, 1, h); dot(g, WOOD[0], x - 2, y + h - 1, 4, 1); dot(g, WOOD[0], x - 2, y, 4, 1); };

// --- 'leap': off the cherry cliff ---------------------------------------------------------------------
// The cliff, painted once: side on, its face to the left and the evening on it, grass along the top, the old
// cherry leaning out over the lip and a younger one behind, the stone lantern from the cliff top.
const CLIFF_W = 200;
const CLIFF_H = 340;
const CLIFF_TOP = 104;
let cliff = null;
function paintCliff() {
  const c = makeCanvas(CLIFF_W, CLIFF_H);
  const g = c.getContext('2d');
  const top = (x) => CLIFF_TOP + n1(x, 7, 34) * 5 + (x < 74 ? ((74 - x) / 36) ** 2 * 8 : 0);
  const edge = (y) => 40 + (y - CLIFF_TOP) * 0.11 + (n1(y, 3, 16) - 0.5) * 16 - Math.max(0, 1 - (y - CLIFF_TOP) / 14) * 7;
  const ROCK = [[226, 178, 140], [176, 124, 116], [128, 88, 108], [80, 56, 90]];
  for (let y = CLIFF_TOP - 2; y < CLIFF_H; y++) {
    const xe = Math.round(edge(y));
    for (let x = xe; x < CLIFF_W; x++) {
      if (y < top(x)) continue;
      const d = (x - xe) / 40;
      // Beds of rock of uneven thickness, tilted and wandering; a crack here and there; the face's edge in the sun.
      const v = y - x * 0.16 + n1(x, 13, 46) * 22 + n1(x + y, 29, 17) * 6;
      const bedAt = v / 19 + n1(v, 37, 60) * 2.4;
      const bed = Math.floor(bedAt);
      const inBed = bedAt - bed;
      const cx = x + n1(y, 41 + bed, 14) * 8;
      const crack = hash(Math.floor(cx / 23) * 7.1 + bed * 3.3) > 0.6 && Math.floor(cx) % 23 === Math.floor(hash(bed * 9.9) * 23);
      let tone = 1 + Math.floor(hash(bed * 5.7) * 2);
      if (inBed < 0.09) tone = Math.max(0, tone - 1);
      if (inBed > 0.93 || crack) tone = 3;
      if (d < 0.14) tone = Math.max(0, tone - 1);
      if (n1(x + bed * 31, 53, 6) * n1(y, 59, 5) > 0.55) tone = Math.min(3, tone + 1);
      const deep = clamp((y - CLIFF_TOP) / 230);
      g.fillStyle = rgb(mix(ROCK[tone], [52, 38, 84], deep * 0.45 + clamp(d / 6) * 0.34));
      g.fillRect(x, y, 1, 1);
    }
  }
  // Ledges sticking out of the face, grass and a little blossom on them.
  for (let i = 0; i < 6; i++) {
    const y = CLIFF_TOP + 34 + i * 36 + Math.round(hash(i + 3) * 14);
    const xe = Math.round(edge(y));
    const w = 6 + Math.round(hash(i + 9) * 8);
    for (let r = 0; r < 4; r++) dot(g, rgb(ROCK[r < 1 ? 0 : 2]), xe + 2 - w + r * 2, y + r, w - r * 2, 1);
    dot(g, '#86a452', xe + 3 - w, y - 1, w - 2, 1);
    dot(g, '#f9a9c6', xe - 2 - (i % 3), y - 1, 2, 1);
  }
  // The younger cherry, back from the edge.
  const t2 = Math.round(top(158));
  bough(g, 160, t2 + 2, 157, t2 - 22, 5, 3);
  bough(g, 157, t2 - 22, 146, t2 - 36, 3, 2);
  bough(g, 157, t2 - 22, 170, t2 - 38, 3, 2);
  blooms(g, [[156, t2 - 50, 17], [138, t2 - 40, 13], [176, t2 - 42, 14], [162, t2 - 66, 12], [190, t2 - 34, 11], [146, t2 - 60, 10]], 400);
  // The stone lantern (nobody has lit it).
  const lx = 128;
  const ly = Math.round(top(lx)) + 1;
  const ST = ['#5a5266', '#847a86', '#a89a9c', '#e8c8a0'];
  dot(g, ST[0], lx - 7, ly - 3, 15, 3); dot(g, ST[2], lx - 7, ly - 3, 15, 1);
  dot(g, ST[1], lx - 3, ly - 14, 7, 11); dot(g, ST[3], lx - 3, ly - 14, 2, 11); dot(g, ST[0], lx + 2, ly - 14, 2, 11);
  dot(g, ST[1], lx - 6, ly - 17, 13, 3); dot(g, ST[2], lx - 6, ly - 17, 13, 1);
  dot(g, ST[1], lx - 5, ly - 26, 11, 9); dot(g, '#2a2440', lx - 3, ly - 24, 7, 6); dot(g, ST[1], lx, ly - 24, 1, 6);
  dot(g, ST[3], lx - 5, ly - 26, 2, 9);
  for (let r = 0; r < 5; r++) dot(g, r === 0 ? ST[3] : r < 3 ? ST[2] : ST[0], lx - 10 + r * 2 - (r === 4 ? -8 : 0), ly - 27 - (4 - r), r === 4 ? 1 : 21 - r * 4, 1);
  dot(g, ST[0], lx - 10, ly - 27, 21, 1);
  dot(g, ST[1], lx - 1, ly - 34, 3, 3); dot(g, ST[3], lx - 1, ly - 34, 1, 1);
  // The grass along the top: the sun on it, tufts over the edge, blossom fallen in it.
  for (let x = 30; x < CLIFF_W; x++) {
    const y = Math.round(top(x));
    if (x < edge(y + 1) - 4) continue;
    const thick = 5 + Math.round(n1(x, 23, 9) * 3) + (x < 44 ? Math.round((44 - x) * 0.5 * hash(x)) : 0);
    for (let r = 0; r < thick; r++) {
      const n = hash(x * 5.1 + r * 9.7);
      g.fillStyle = r === 0 ? (n > 0.4 ? '#f0d884' : '#b4c468') : r < 3 ? (n > 0.5 ? '#86a452' : '#6c8e4a') : (n > 0.5 ? '#4e7046' : '#3c5a44');
      g.fillRect(x, y + r, 1, 1);
    }
    if (hash(x * 2.3) > 0.62) dot(g, hash(x) > 0.5 ? '#f0d884' : '#86a452', x, y - 1 - Math.round(hash(x * 7) * 2), 1, 2);
    if (hash(x * 4.9) > 0.8) dot(g, ['#f9a9c6', '#ffc6da', '#ffe2ec'][x % 3], x, y + Math.round(hash(x * 3) * 3), 2, 1);
  }
  // The old cherry: its trunk leaning out, one long bough over the drop.
  const tb = Math.round(top(96)) + 3;
  bough(g, 98, tb, 92, tb - 24, 8, 6);
  bough(g, 92, tb - 24, 80, tb - 44, 6, 4);
  bough(g, 92, tb - 24, 108, tb - 48, 5, 3);
  bough(g, 80, tb - 44, 54, tb - 52, 4, 2);
  bough(g, 54, tb - 52, 30, tb - 42, 2, 1);
  bough(g, 80, tb - 44, 76, tb - 66, 3, 2);
  for (const [rx, ry] of [[-4, 0], [4, 1], [-7, 2]]) dot(g, '#3a2620', 96 + rx, tb + ry, 4, 2);
  blooms(g, [[82, tb - 64, 22], [110, tb - 62, 20], [58, tb - 58, 17], [96, tb - 84, 18], [34, tb - 44, 11], [126, tb - 48, 14], [70, tb - 80, 14], [20, tb - 34, 7], [46, tb - 70, 10], [118, tb - 78, 11]], 100);
  return c;
}
function drawLeap(g, t, mt) {
  const go = ease((mt - 0.8) / 4.4);
  const pan = go * 96;
  const horizon = Math.round(152 - go * 8);
  const k = 0.1;
  const sunX = 62 + pan * 0.08;
  sky(g, t, k, horizon);
  sun(g, sunX, horizon - 15, 13, k, horizon);
  clouds(g, t, k, 14, 112, -pan * 0.3, 3);
  mountain(g, 236 + pan * 0.12, horizon + 3, 0.44, k, 0.7);
  headland(g, 150 + pan * 0.16, 420, horizon + 1, 15, k, 31, { nose: 'left', haze: 0.5 });
  headland(g, -70 + pan * 0.1, 44 + pan * 0.1, horizon + 1, 7, k, 57, { nose: 'right', haze: 0.6 });
  farTown(g, t, -30 + pan * 0.1, 30 + pan * 0.1, horizon + 1, k, 0, 5);
  sea(g, t, k, horizon, { scroll: pan * 1.2 + t * 3, high: 1 });
  glitter(g, t, sunX, horizon, k, 90, 22);
  mist(g, t, horizon + 2, [255, 226, 200], 0.28, 500, 8, 3, 1);
  // A long way down: rocks standing in the water under the cliff, the swell going white round them.
  for (let i = 0; i < 5; i++) {
    const rx = 96 + i * 20 + hash(i + 610) * 14 + pan * 0.85;
    const ry = 204 + hash(i + 611) * 30 - go * 4;
    const rw = 5 + Math.round(hash(i + 612) * 7);
    dot(g, '#5a4468', rx, ry - 2, rw, 3); dot(g, '#c89c8c', rx, ry - 3, Math.ceil(rw / 2), 1); dot(g, '#f29cba', rx + 1, ry - 4, 2, 1);
    const f = 0.5 + 0.5 * Math.sin(t * 1.6 + i * 2);
    dot(g, `rgba(255, 250, 240, ${(0.45 + 0.4 * f).toFixed(2)})`, rx - 2 - f * 2, ry + 1, rw + 4 + Math.round(f * 4), 1);
    dot(g, `rgba(255, 250, 240, ${(0.3 * f).toFixed(2)})`, rx - 4, ry + 3, rw + 8, 1);
  }
  cliff ??= paintCliff();
  const shake = mt > 0.45 && mt < 1 ? Math.round(Math.sin(mt * 70) * 1.5 * (1 - (mt - 0.45) / 0.55)) : 0;
  const cliffX = Math.round(166 + pan);
  g.drawImage(cliff, cliffX + shake, 118 - CLIFF_TOP);
  // The wind off the bay through the cherry: blossom torn out of it.
  petals(g, t, { n: 30, seed: 20, vx: 60 + go * 50, vy: -14, size: 2, sway: 5, alpha: 0.9 });
  for (let i = 0; i < 30; i++) {
    const life = wrap(t * (0.5 + hash(i + 70) * 0.4) + hash(i + 71), 1);
    const bx = cliffX + 30 + hash(i + 72) * 100 + life * (40 + hash(i + 73) * 60);
    const by = 118 - 96 + hash(i + 74) * 56 + life * life * 40 - life * 12;
    petal(g, bx, by, i % 4 ? 2 : 3, Math.floor(t * 7 + i) % 4, PETALS[i % 4], 1 - life * 0.6);
  }
  // The three of you: off the lip and dropping, the umbrella half shut; it fills, snaps full, and the wind has you.
  const at = 0.45;
  const drop = mt < at ? (mt / at) ** 2 * 24 : 24 - ease((mt - at) / 1.5) * 30;
  const yank = mt > at ? Math.sin(Math.min(1, (mt - at) / 0.5) * Math.PI) * -5 : 0;
  const x = 116 - go * 6 + Math.sin(t * 1.1) * 4 * go;
  const y = 64 + drop + yank + Math.sin(t * 2.1) * 2.5 * clamp(mt - 0.6);
  drawTrio2x(g, x, y, t, { warm: 0.36, cool: 0.14 });
  petals(g, t, { n: 12, seed: 60, vx: 110 + go * 60, vy: -24, size: 3, sway: 8, alpha: 0.95 });
  petals(g, t, { n: 6, seed: 90, vx: 190, vy: -40, size: 5, sway: 10, streak: 5, alpha: 0.95 });
}

// --- 'skim': low over the bay ----------------------------------------------------------------------------
// The red gate standing in the shallows, on its rock.
function seaGate(g, x, y, k) {
  const X = Math.round(x);
  const red = rgb(mix([226, 72, 48], [110, 44, 84], k));
  const redLit = rgb(mix([255, 150, 96], [150, 70, 110], k));
  const dark = rgb(mix([92, 40, 60], [40, 24, 66], k));
  dot(g, rgb(mix([110, 84, 110], [40, 38, 90], k)), X - 12, y - 2, 25, 3);
  dot(g, rgb(mix([200, 160, 140], [80, 78, 140], k)), X - 11, y - 3, 14, 1);
  for (const px of [X - 8, X + 6]) { dot(g, red, px, y - 22, 3, 20); dot(g, redLit, px, y - 22, 1, 20); dot(g, dark, px + 2, y - 22, 1, 20); dot(g, dark, px - 1, y - 4, 5, 2); }
  dot(g, dark, X - 14, y - 27, 29, 2); dot(g, rgb(mix([70, 60, 84], [30, 28, 70], k)), X - 15, y - 28, 31, 1);
  dot(g, dark, X - 16, y - 29, 2, 1); dot(g, dark, X + 15, y - 29, 2, 1);
  dot(g, red, X - 12, y - 25, 25, 2); dot(g, redLit, X - 12, y - 25, 25, 1);
  dot(g, red, X - 10, y - 19, 21, 2); dot(g, redLit, X - 10, y - 19, 21, 1);
  dot(g, red, X - 1, y - 23, 3, 4);
}
// A fishing boat, small and far: a dark hull, a mast, a lamp at the stern (lit as the evening goes).
function boat(g, t, x, y, k) {
  const X = Math.round(x);
  const hull = rgb(mix([84, 56, 60], [30, 26, 66], k));
  dot(g, hull, X - 6, y - 2, 13, 2); dot(g, hull, X - 5, y, 11, 1); dot(g, hull, X - 8, y - 3, 3, 1); dot(g, hull, X + 6, y - 3, 2, 1);
  dot(g, rgb(mix([200, 150, 120], [80, 76, 130], k)), X - 6, y - 3, 12, 1);
  dot(g, hull, X, y - 12, 1, 9);
  dot(g, rgb(mix([246, 230, 210], [120, 120, 180], k)), X - 4, y - 11, 4, 7); dot(g, rgb(mix([210, 180, 170], [90, 90, 150], k)), X - 4, y - 5, 4, 1);
  dot(g, hull, X + 5, y - 7, 1, 4);
  dot(g, `rgba(255, 200, 110, ${(0.5 + k).toFixed(2)})`, X + 5, y - 8, 1, 2);
  dot(g, 'rgba(255, 250, 240, 0.6)', X - 9, y + 1, 18, 1);
}
function drawSkim(g, t, mt) {
  const k = 0.2 + 0.22 * clamp(mt / 12);
  const horizon = 64;
  const travel = mt * 15;
  const sunX = 96 + travel * 0.04;
  sky(g, t, k, horizon);
  sun(g, sunX, horizon - 6 + mt * 0.7, 12, k, horizon);
  clouds(g, t, k, 4, 44, -travel * 0.25, 1.6);
  mountain(g, 236 + travel * 0.05, horizon + 3, 0.4, k, 0.7);
  // The cherry cliffs you came off, falling behind on the right; the town's shore ahead, low on the left.
  headland(g, 200 + travel * 0.14, 470 + travel * 0.14, horizon + 1, 27, k, 31, { nose: 'left', haze: 0.32 });
  headland(g, -90 + travel * 0.07, 58 + travel * 0.07, horizon + 1, 9, k, 57, { nose: 'right', haze: 0.55 });
  farTown(g, t, -40 + travel * 0.07, 44 + travel * 0.07, horizon + 1, k, clamp((mt - 1) / 9), 5);
  sea(g, t, k, horizon, { scroll: travel * 2.4 });
  glitter(g, t, sunX, horizon, k, 110, 34);
  // Out on the water: a boat far off, a stack with a cherry on it, the red gate nearer, each going by at its own pace.
  boat(g, t, 150 + travel * 0.2, horizon + 12, k);
  {
    const sx = Math.round(46 + travel * 0.34);
    const sy = horizon + 32;
    const rockC = rgb(mix([150, 108, 118], [50, 46, 104], k));
    const rockD = rgb(mix([104, 74, 104], [34, 32, 86], k));
    for (let r = 0; r < 20; r++) {
      const l = Math.round(4 + r * 0.3 + hash(r + 5) * 1.6);
      const rr = Math.round(5 + r * 0.25 + hash(r + 9) * 1.6);
      dot(g, rockC, sx - l, sy - 20 + r, l + rr, 1);
      dot(g, rgb(mix([232, 196, 164], [94, 92, 152], k)), sx - l, sy - 20 + r, 2 + (r % 5 === 0 ? 1 : 0), 1);
      dot(g, rockD, sx + rr - 3, sy - 20 + r, 3, 1);
      if (r % 6 === 4) dot(g, rockD, sx - l + 3, sy - 20 + r, l + rr - 6, 1);
    }
    bough(g, sx + 1, sy - 20, sx + 3, sy - 27, 2, 1);
    blooms(g, [[sx + 3, sy - 30, 7], [sx - 4, sy - 26, 5], [sx + 9, sy - 25, 5]], 900);
    dot(g, 'rgba(255, 250, 240, 0.75)', sx - 9, sy, 22, 1);
    dot(g, 'rgba(255, 250, 240, 0.4)', sx - 6, sy + 2, 14, 1);
  }
  {
    const gx = -6 + travel * 0.62;
    const gy = horizon + 62;
    seaGate(g, gx, gy, k);
    // Its reflection, broken by the swell.
    for (let r = 0; r < 20; r += 2) {
      const wob = Math.round(Math.sin(t * 2.4 + r * 0.7) * (1 + r * 0.08));
      const a = 0.4 * (1 - r / 22);
      for (const px of [gx - 8, gx + 6]) dot(g, rgb(mix([226, 72, 48], [110, 44, 84], k), a), px + wob, gy + 2 + r, 3, 1);
      if (r > 14) dot(g, rgb(mix([226, 72, 48], [110, 44, 84], k), a), gx - 12 + wob, gy + 2 + r, 25, 1);
    }
    dot(g, 'rgba(255, 250, 240, 0.7)', gx - 15, gy + 1, 30, 1);
  }
  petals(g, t, { n: 60, seed: 100, vx: 10, vy: -3, size: 1, sway: 3, alpha: 0.85, dim: k * 0.5 });
  petals(g, t, { n: 34, seed: 200, vx: 24, vy: -6, size: 2, sway: 6, alpha: 0.9, dim: k * 0.4 });
  // The three of you, small, low over the water; what the water shows of you.
  const x = 250 - mt * 11.5 + Math.sin(t * 0.7) * 4;
  const y = 98 + Math.sin(t * 1.1) * 3 + Math.sin(mt * 0.5) * 4;
  const waterY = 140;
  const small = smallTrio(t, { warm: 0.34 * (1 - k), cool: 0.14 + k * 0.2, dim: k * 0.12 });
  const tx = Math.round(x - SMALL_ANCHOR.x);
  const ty = Math.round(y - SMALL_ANCHOR.y);
  mirrorBuf ??= makeCanvas(SMALL_W, SMALL_H);
  {
    const mg = mirrorBuf.getContext('2d');
    mg.globalCompositeOperation = 'source-over';
    mg.clearRect(0, 0, SMALL_W, SMALL_H);
    mg.drawImage(small, 0, 0);
    mg.globalCompositeOperation = 'source-atop';
    mg.fillStyle = rgb(mix([120, 96, 160], [30, 34, 100], k), 0.4);
    mg.fillRect(0, 0, SMALL_W, SMALL_H);
  }
  g.save();
  g.globalAlpha = 0.62;
  for (let r = 0; r < SMALL_H; r++) {
    const dy = 2 * waterY - (ty + r);
    if (dy < waterY || dy >= H) continue;
    const below = dy - waterY;
    if ((dy + Math.floor(t * 5)) % 4 === 3) continue;
    const wob = Math.round(Math.sin(t * 3 + dy * 0.42) * (0.8 + below * 0.04));
    g.drawImage(mirrorBuf, 0, r, SMALL_W, 1, tx + wob, dy, SMALL_W, 1);
  }
  g.restore();
  // The water under them, ruffled by their going over; a few petals laid down on it behind.
  for (let i = 0; i < 9; i++) {
    const life = wrap(t * 0.7 + i / 9, 1);
    dot(g, `rgba(255, 246, 230, ${(0.6 * (1 - life)).toFixed(2)})`, x + 4 + life * 70 + (i % 3) * 5, waterY + 1 + (i % 4) * 3, 3 + Math.round(life * 8), 1);
  }
  for (let i = 0; i < 10; i++) {
    const life = wrap(t * 0.5 + hash(i + 440), 1);
    petal(g, x + 22 + life * 50 + Math.sin(life * 7 + i) * 4, y + 4 - life * 6 + (hash(i + 441) - 0.5) * 24, 2, Math.floor(t * 6 + i) % 4, PETALS[i % 4], 0.9 * (1 - life));
  }
  // Gulls keeping you company (and theirs in the water, a pale smear each).
  const gulls = [[-36, -8, 8, 0], [-56, 16, 7, 1.7], [44, -30, 7, 3.1], [-22, 34, 5, 4.4], [78, 2, 3, 5.2]];
  for (const [ox, oy, span, ph] of gulls) {
    const gx = x + 22 + ox + Math.sin(t * 0.9 + ph) * 5;
    const gy = y + oy + Math.sin(t * 1.4 + ph * 2) * 3;
    const ry = 2 * waterY - gy + 20;
    if (ry < H) dot(g, 'rgba(255, 250, 244, 0.3)', gx - span + Math.sin(t * 3 + ph) * 1.5, ry, span * 2, 1);
    gull(g, gx, gy, span, t * 9 + ph, k);
  }
  g.drawImage(small, tx, ty);
  petals(g, t, { n: 14, seed: 300, vx: 64, vy: -14, size: 3, sway: 10, alpha: 0.95, dim: k * 0.3 });
  petals(g, t, { n: 6, seed: 400, vx: 140, vy: -30, size: 5, sway: 14, streak: 5, alpha: 0.95, dim: k * 0.25 });
}

// --- 'near': the three of you, going flat out ------------------------------------------------------------------
function drawNear(g, t, mt) {
  const k = 0.44 + 0.16 * clamp(mt / 9);
  const horizon = Math.round(180 - mt * 0.8);
  const travel = mt * 70;
  sky(g, t, k, horizon, mt * 3);
  sun(g, 70 + mt * 0.6, horizon + 6 + mt * 1.1, 30, k, horizon);
  clouds(g, t, k, 6, 128, -travel * 0.3, 6, 0.85);
  mountain(g, 262 + mt * 0.6, horizon + 3, 0.5, k, 0.7);
  // The shore you're making for, its lights on.
  headland(g, 120 + mt * 1.2, 420, horizon + 1, 12, k, 57, { nose: 'left', haze: 0.45 });
  farTown(g, t, 140 + mt * 1.2, 330, horizon + 1, k, 0.5 + 0.4 * clamp(mt / 6), 5);
  sea(g, t, k, horizon, { scroll: travel * 1.6, rows: 16 });
  glitter(g, t, 70 + mt * 0.6, horizon, k, 70, 44);
  gull(g, 278 + Math.sin(t * 0.6) * 8, 44 + Math.sin(t * 1.1) * 5, 5, t * 8, k);
  gull(g, 300 + Math.sin(t * 0.5 + 1) * 8, 62 + Math.sin(t * 1.3 + 2) * 4, 3, t * 9 + 2, k);
  gull(g, 30 + Math.sin(t * 0.7 + 2) * 6, 40 + Math.sin(t * 1.2 + 1) * 4, 4, t * 8.5 + 4, k);
  petals(g, t, { n: 56, seed: 700, vx: 40, vy: -8, size: 1, sway: 3, alpha: 0.8, dim: k * 0.5 });
  petals(g, t, { n: 30, seed: 760, vx: 84, vy: -14, size: 2, sway: 6, alpha: 0.9, dim: k * 0.4 });
  petals(g, t, { n: 12, seed: 800, vx: 130, vy: -22, size: 3, sway: 8, streak: 3, alpha: 0.95, dim: k * 0.3 });
  // A gull keeping up, close in on the far side of you.
  gull(g, 58 + Math.sin(t * 0.8) * 7, 122 + Math.sin(t * 1.5) * 5, 13, t * 7.5, k * 0.6);
  const x = 132 + Math.sin(t * 0.8) * 6 + Math.sin(t * 0.33) * 4 + (1 - ease(mt / 1.4)) * 14;
  const y = 80 + Math.sin(t * 1.3) * 3;
  drawTrio2x(g, x, y, t, { warm: 0.36 * (1 - k * 0.4), cool: 0.24, dim: 0.05 });
  gull(g, 258 + Math.sin(t * 0.9 + 1) * 8, 146 + Math.sin(t * 1.6 + 2) * 5, 16, t * 7 + 2.5, k * 0.5);
  petals(g, t, { n: 9, seed: 860, vx: 230, vy: -36, size: 5, sway: 12, streak: 6, alpha: 0.95, dim: k * 0.2 });
  // The corners, soft and dark.
  const vg = g.createRadialGradient(W / 2, H * 0.42, 100, W / 2, H * 0.42, 240);
  vg.addColorStop(0, 'rgba(8, 8, 40, 0)');
  vg.addColorStop(1, 'rgba(8, 8, 40, 0.42)');
  g.fillStyle = vg;
  g.fillRect(0, 0, W, H);
}

// The hills behind the town, in the dusk, from `top` down: two dark wooded slopes one behind the other, blossom
// showing pale along them, a window here and there.
function slopes(g, t, top, seed) {
  for (let layer = 0; layer < 2; layer++) {
    const base = layer ? [44, 54, 92] : [30, 36, 84];
    for (let x = 0; x < W; x++) {
      const y = Math.round(top + layer * 22 + n1(x + seed, 81 + layer * 7, 70) * 16 + n1(x + seed, 85 + layer, 9) * 2);
      dot(g, rgb(base), x, y, 1, H - y);
      const n = hash(x * 3.3 + layer * 9 + seed);
      if (n > 0.5) dot(g, rgb(mix(base, [176, 140, 214], 0.3 + layer * 0.25)), x, y, 1, 1 + (n > 0.8 ? 1 : 0));
    }
    for (let i = 0; i < 110; i++) {
      const x = hash(i * 1.7 + layer * 40 + seed) * W;
      const y = Math.round(top + layer * 22 + n1(x + seed, 81 + layer * 7, 70) * 16 + 3 + hash(i * 2.9 + layer * 50) ** 1.3 * 44);
      const r = 2 + Math.round(hash(i + layer * 60) * 2) + layer;
      const c = mix(base, [176, 140, 214], hash(i * 5.1) > 0.4 ? 0.2 + layer * 0.14 : 0.06);
      for (let dy = -r; dy <= r - 1; dy++) {
        const hw = Math.round(Math.sqrt(r * r - dy * dy) * 1.3 + (hash(i + dy * 3.3) - 0.5));
        dot(g, rgb(dy < -r * 0.3 ? mix(c, [220, 190, 240], 0.22) : dy > r * 0.2 ? mix(c, [16, 18, 60], 0.35) : c), x - hw, y + dy, hw * 2, 1);
      }
    }
  }
  for (let i = 0; i < 14; i++) dot(g, `rgba(255, 206, 120, ${(0.5 + 0.3 * Math.sin(t * 4 + i)).toFixed(3)})`, hash(i + 31 + seed) * W, top + 16 + hash(i + 32) * 40, 1, 1);
}

// --- 'town': the lanterned shore, coming up out of the dusk ---------------------------------------------------------
// Painted once, in two layers: the hill behind (blossom, roofs, the pagoda), and the road along the water (houses,
// stalls, strings of lanterns, the town out on it, the quay and its boats).
const shore = { back: null, road: null, backLights: [], lanterns: [], folk: [] };
const ROAD_Y = 44; // where the houses stand, down the road layer
function pagoda(g, cx, base, wins) {
  let y = base;
  for (let tier = 2; tier >= 0; tier--) {
    const bw = 7 + tier * 3;
    const rw = 15 + tier * 5;
    dot(g, '#a8382c', cx - Math.floor(bw / 2), y - 6, bw, 6);
    dot(g, '#7a2420', cx + Math.floor(bw / 2) - 1, y - 6, 1, 6);
    wins.push({ kind: 'plain', x: cx - 1, y: y - 4, w: 3, h: 3, lit: true });
    dot(g, TILE[0], cx - Math.floor(rw / 2), y - 7, rw, 1);
    dot(g, TILE[2], cx - Math.floor(rw / 2) + 1, y - 8, rw - 2, 1);
    dot(g, TILE[3], cx - Math.floor(rw / 2) + 3, y - 9, rw - 6, 1);
    dot(g, TILE[1], cx - Math.floor(rw / 2) - 1, y - 8, 1, 1); dot(g, TILE[1], cx + Math.floor(rw / 2) + 1, y - 8, 1, 1);
    y -= 9;
  }
  dot(g, '#c8a050', cx, y - 7, 1, 7); dot(g, '#c8a050', cx - 1, y - 4, 3, 1); dot(g, '#c8a050', cx - 1, y - 2, 3, 1);
}
function paintShore() {
  const p = parts();
  {
    const c = makeCanvas(W, 96);
    const g = c.getContext('2d');
    const wins = [];
    // The hill: dark with trees, blossom all over it.
    for (let x = 0; x < W; x++) {
      const top = Math.round(26 - Math.sin((x / W) * Math.PI * 0.9 + 0.5) * 12 + n1(x, 91, 40) * 8);
      dot(g, '#6a7a5e', x, top, 1, 96 - top);
      dot(g, '#8a9a6a', x, top, 1, 2);
    }
    for (let i = 0; i < 70; i++) {
      const x = hash(i + 1300) * W;
      const yy = 22 + hash(i + 1301) * 60;
      if (hash(i + 1302) < 0.2) { dot(g, '#3a5a48', x - 2, yy - 6, 5, 8); dot(g, '#4e7052', x - 1, yy - 9, 3, 4); dot(g, '#4e7052', x, yy - 11, 1, 2); } else crown(g, x, yy, 5 + hash(i + 1303) * 5, 1310 + i * 3);
    }
    pagoda(g, 258, 40, wins);
    // Two rows of roofs up the slope, trees between.
    for (let row = 0; row < 2; row++) {
      const n = 8 - row;
      for (let i = 0; i <= n; i++) {
        const seed = 500 + row * 31 + i;
        const w = 26 + Math.round(hash(seed + 1) * 10) + row * 4;
        const x = Math.round(-12 + (i * (W + 10)) / n + (hash(seed + 2) - 0.5) * 10 + row * 12);
        const y = 34 + row * 24 + Math.round(hash(seed + 3) * 5);
        if (hash(seed + 4) > 0.8) { crown(g, x + w / 2, y + 10, 11 + row * 2, seed * 3); continue; }
        wins.push(...machiya(g, x, y, w, 1, seed));
        if (hash(seed + 5) > 0.5) crown(g, x - 3, y + 16, 7 + row * 2, seed * 5);
      }
    }
    shore.back = p.recolour(c, toNight);
    const lg = shore.back.getContext('2d');
    lightFronts(lg, wins.filter((w) => w.kind !== 'plain'));
    for (const w of wins) if (w.kind === 'plain') dot(lg, '#ffd27a', w.x, w.y, w.w, w.h);
    shore.backLights = wins.filter((w) => w.lit);
  }
  {
    const c = makeCanvas(W, 84);
    const g = c.getContext('2d');
    const wins = [];
    const lanterns = [];
    // Blossom behind the roofs, so the row has no ruled top.
    for (let i = 0; i < 12; i++) crown(g, 10 + i * 28 + hash(i + 400) * 10, 10 + hash(i + 401) * 6, 9 + hash(i + 402) * 4, 410 + i * 7);
    // Houses and stalls, turn about, along the far side of the road.
    const row = [['h', 40], ['s', 22], ['h', 36], ['s', 20], ['s', 22], ['h', 42], ['s', 22], ['h', 36], ['s', 20], ['h', 40], ['s', 22]];
    let x = -6;
    row.forEach(([kind, w], i) => {
      if (kind === 'h') wins.push(...machiya(g, x, ROAD_Y - 31, w, 1, 40 + i));
      else wins.push(...stall(g, x + 2, ROAD_Y, w - 4, 1, 3 + i, lanterns));
      x += w + 1;
    });
    // The road: trodden earth, blossom lying on it.
    for (let y = ROAD_Y; y < ROAD_Y + 14; y++) {
      for (let xx = 0; xx < W; xx++) {
        const n = hash(xx * 3.7 + y * 9.1);
        g.fillStyle = y === ROAD_Y ? '#8a6a4c' : n > 0.9 ? '#d8b88c' : n > 0.5 ? '#c4a076' : n > 0.12 ? '#b8946a' : '#a07e58';
        g.fillRect(xx, y, 1, 1);
        if (n > 0.975) dot(g, BLOSSOM[(xx + y) % 3], xx, y, 2, 1);
      }
    }
    // The quay: a stone wall down to the water, its top worn pale, posts to tie up to.
    const qy = ROAD_Y + 14;
    for (let y = qy; y < qy + 9; y++) {
      for (let xx = 0; xx < W; xx++) {
        const rowI = Math.floor((y - qy - 1) / 3);
        const joint = (y - qy - 1) % 3 === 0 || (xx + rowI * 5) % 11 === 0;
        g.fillStyle = y === qy ? '#d8d0c8' : joint ? '#6a6474' : hash(Math.floor((xx + rowI * 5) / 11) * 3.3 + rowI) > 0.5 ? '#948c98' : '#a49ca4';
        g.fillRect(xx, y, 1, 1);
      }
    }
    for (let xx = 14; xx < W; xx += 44) { dot(g, WOOD[0], xx, qy - 3, 3, 6); dot(g, WOOD[2], xx, qy - 3, 1, 6); }
    // Strings of lanterns along the road's two sides, on posts.
    for (let xx = -10; xx < W; xx += 54) {
      post(g, xx, ROAD_Y - 22, 22);
      cord(g, xx, ROAD_Y - 21, xx + 54, ROAD_Y - 21, 5, 6, lanterns);
    }
    for (let xx = 18; xx < W; xx += 62) {
      post(g, xx, qy - 16, 17);
      cord(g, xx, qy - 15, xx + 62, qy - 15, 5, 6, lanterns);
    }
    // Boats tied up under the wall.
    for (const [bx, bw] of [[52, 30], [214, 34]]) {
      const by = qy + 9;
      dot(g, WOOD[0], bx, by, bw, 4); dot(g, WOOD[0], bx + 2, by + 4, bw - 4, 1); dot(g, WOOD[2], bx - 2, by - 1, bw + 4, 1);
      dot(g, WOOD[0], bx - 3, by - 2, 2, 1); dot(g, WOOD[0], bx + bw + 1, by - 2, 2, 1);
      dot(g, WOOD[1], bx + 8, by - 5, 12, 4); dot(g, TILE[1], bx + 7, by - 6, 14, 1);
      dot(g, WOOD[0], bx + bw - 5, by - 9, 1, 8);
      lanterns.push({ x: bx + bw - 5, y: by - 12, big: false });
    }
    shore.road = p.recolour(c, toNight);
    const lg = shore.road.getContext('2d');
    lightFronts(lg, wins);
    for (const l of lanterns) smallLantern(lg, l.x, l.y);
    shore.lanterns = lanterns;
    shore.roadLights = wins.filter((w) => w.lit);
    // The town, out along its road.
    const cloth = ['#c8382e', '#46589a', '#e0b84a', '#5e8a44', '#ee8db2', '#f6eef0', '#8a6a30', '#33427a'];
    const fur = ['#f2d6b0', '#e8a060', '#f6eef0', '#8a6a52', '#c8c0b8', '#e0b890'];
    shore.folk = Array.from({ length: 30 }, (_, i) => ({
      x: Math.round(8 + (i / 30) * 304 + (hash(i + 55) - 0.5) * 8), y: ROAD_Y + 4 + Math.round(hash(i + 56) * 8), cloth: cloth[i % cloth.length], fur: fur[(i * 3) % fur.length],
      ears: i % 3, does: i % 4 === 3 ? 'hop' : i % 4 === 0 ? 'wave' : 'point', when: 0.6 + hash(i + 57) * 3, tall: 0,
    })).sort((a, b) => a.y - b.y);
  }
}
function drawTown(g, t, mt) {
  if (!shore.back) paintShore();
  const k = 0.76 + 0.06 * clamp(mt / 8);
  const d = ease(mt / 6.2);
  const down = 1 - d;
  const horizon = Math.round(74 + down * 60);
  sky(g, t, k, horizon, mt * 4);
  // The last of the evening, low on the left where the sun went.
  const last = g.createRadialGradient(40, horizon + 4, 4, 40, horizon + 4, 170);
  last.addColorStop(0, 'rgba(255, 150, 110, 0.34)');
  last.addColorStop(1, 'rgba(255, 130, 110, 0)');
  g.fillStyle = last;
  g.fillRect(0, 0, W, horizon + 2);
  clouds(g, t, k, horizon - 120, horizon - 16, mt * 3, 2, 0.7);
  mountain(g, 226, horizon + 6, 0.52, k, 0.7);
  hills(g, horizon, 700, 0, k, 20);
  hills(g, horizon + 5, 800, 1, k, 15);
  g.fillStyle = '#141642';
  g.fillRect(0, horizon + 8, W, H);
  slopes(g, t, horizon + 6, 0);
  mist(g, t, horizon + 8, [120, 124, 200], 0.25, 720, 9, 5, 1.5);
  const backY = Math.round(70 + down * 110);
  const roadY = Math.round(126 + down * 170);
  const seaY = roadY + ROAD_Y + 23;
  g.drawImage(shore.back, 0, backY);
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const w of shore.backLights) glow(g, w.x + w.w / 2, backY + w.y + w.h / 2, 9, 0.22);
  g.restore();
  mist(g, t, backY + 74, [160, 130, 190], 0.16, 760, 8, 5, 2);
  if (roadY < H) {
    // The water under the quay, first: dark, the lanterns lying in it in broken lines.
    if (seaY < H) {
      sea(g, t, 0.92, seaY, { scroll: t * 4, rows: 12 });
      for (const [i, l] of shore.lanterns.entries()) {
        const far = l.y < ROAD_Y - 6;
        for (let r = far ? 4 : 0; r < 26; r++) {
          const yy = seaY + 1 + r * 2;
          if (yy >= H) break;
          if (hash(i * 3.1 + r * 7.7 + Math.floor(t * 4 + i) * 1.3) < 0.42) continue;
          const wob = Math.sin(t * 2.2 + r * 0.8 + i) * (1 + r * 0.12);
          dot(g, `rgba(255, ${r % 3 ? 120 : 190}, ${r % 3 ? 70 : 110}, ${((far ? 0.4 : 0.6) * (1 - r / 28)).toFixed(2)})`, l.x - 1 + wob, yy, 2 + (r > 8 ? 1 : 0), 1);
        }
      }
    }
    g.drawImage(shore.road, 0, roadY);
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const w of shore.roadLights) glow(g, w.x + w.w / 2, roadY + w.y + w.h / 2, w.kind === 'stall' ? 12 : 10, w.kind === 'stall' ? 0.2 : 0.24);
    shore.lanterns.forEach((l, i) => glow(g, l.x, roadY + l.y + 2, 7, 0.3 + 0.06 * Math.sin(t * 5 + i * 1.7)));
    // Their light lying along the road.
    const pool = g.createLinearGradient(0, roadY + ROAD_Y - 2, 0, roadY + ROAD_Y + 16);
    pool.addColorStop(0, 'rgba(255, 170, 90, 0.4)');
    pool.addColorStop(1, 'rgba(255, 160, 80, 0.12)');
    g.fillStyle = pool;
    g.fillRect(0, roadY + ROAD_Y, W, 14);
    g.restore();
    for (const f of shore.folk) person(g, f, f.x, roadY + f.y, t, mt - 3);
  }
  // The town's light, standing over it in the dusk.
  g.save();
  g.globalCompositeOperation = 'lighter';
  const dome = g.createRadialGradient(160, roadY + 30, 10, 160, roadY + 30, 180);
  dome.addColorStop(0, 'rgba(255, 160, 96, 0.22)');
  dome.addColorStop(1, 'rgba(255, 150, 90, 0)');
  g.fillStyle = dome;
  g.fillRect(0, 0, W, H);
  g.restore();
  petals(g, t, { n: 50, seed: 900, vx: 8, vy: -12, size: 1, sway: 3, alpha: 0.7, dim: 0.5 });
  petals(g, t, { n: 26, seed: 950, vx: 16, vy: -24, size: 2, sway: 6, alpha: 0.85, dim: 0.4 });
  // The three of you, small against it, coming in over the water.
  const x = 226 - d * 62 + Math.sin(t * 0.7) * 5;
  const y = 34 + d * 22 + Math.sin(t * 1.2) * 3;
  for (let i = 0; i < 10; i++) {
    const life = wrap(t * 0.5 + hash(i + 440), 1);
    petal(g, x + 18 + life * 44 + Math.sin(life * 7 + i) * 4, y + 2 - life * 14 + (hash(i + 441) - 0.5) * 22, 2, Math.floor(t * 6 + i) % 4, mix(PETALS[i % 4], [112, 104, 170], 0.3), 0.9 * (1 - life));
  }
  gull(g, x - 40 + Math.sin(t * 0.8) * 5, y + 16 + Math.sin(t * 1.3) * 3, 4, t * 8, k);
  g.drawImage(smallTrio(t, { warm: 0.12, cool: 0.2, dim: 0.16, under: 0.08 + d * 0.3 }), Math.round(x - SMALL_ANCHOR.x), Math.round(y - SMALL_ANCHOR.y));
  petals(g, t, { n: 10, seed: 980, vx: 30, vy: -50, size: 3, sway: 9, alpha: 0.9, dim: 0.4 });
  petals(g, t, { n: 4, seed: 990, vx: 60, vy: -90, size: 5, sway: 12, streak: 5, alpha: 0.9, dim: 0.3 });
}

// One of the town, nearer than the square's were: half as big again as `person` (who still does for the children),
// in a robe with a sash, looking up; the same night on them and the same three things to do when they see you.
function townsfolk(g, f, x, y, t, mt) {
  const seen = mt > f.when;
  const hop = seen && f.does === 'hop' ? Math.round(Math.abs(Math.sin((t + f.x) * 6)) * 3) : 0;
  const X = Math.round(x);
  const Y = Math.round(y) - hop;
  const night = [50, 52, 124];
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const skin = rgb(mix(hx(f.fur), night, 0.2));
  const cl = rgb(mix(hx(f.cloth), night, 0.28));
  const clDark = rgb(mix(hx(f.cloth), [20, 20, 70], 0.55));
  const sash = rgb(mix(hx(f.cloth), [255, 240, 220], 0.6));
  const hair = rgb(mix(hx(f.hair), night, 0.25));
  const lit = 'rgba(255, 206, 130, 0.6)';
  dot(g, 'rgba(20, 18, 60, 0.45)', X - 3, Math.round(y), 7, 1);
  dot(g, '#1e1c40', X - 2, Y - 2, 2, 2); dot(g, '#1e1c40', X + 1, Y - 2, 2, 2);
  dot(g, cl, X - 3, Y - 9, 6, 7); dot(g, cl, X - 2, Y - 10, 4, 1);
  dot(g, clDark, X + 2, Y - 9, 1, 7); dot(g, clDark, X - 3, Y - 3, 6, 1);
  dot(g, sash, X - 3, Y - 6, 6, 1);
  dot(g, skin, X - 2, Y - 15, 5, 5); dot(g, skin, X - 1, Y - 16, 3, 1);
  dot(g, hair, X - 2, Y - 16 + (seen ? 3 : 0), 5, seen ? 3 : 2); if (seen) { dot(g, hair, X - 2, Y - 15, 1, 2); dot(g, hair, X + 2, Y - 15, 1, 2); }
  if (f.ears === 1) { dot(g, skin, X - 2, Y - 18, 1, 2); dot(g, skin, X + 2, Y - 18, 1, 2); }
  if (f.ears === 2) { dot(g, skin, X - 3, Y - 15, 1, 2); dot(g, skin, X + 3, Y - 15, 1, 2); }
  dot(g, lit, X - 3, Y - 9, 1, 6); dot(g, lit, X - 2, Y - 15, 1, 4);
  const side = x < 160 ? 1 : -1;
  const arm = Y - 9;
  if (!seen) { dot(g, clDark, X - 4, arm, 1, 5); dot(g, clDark, X + 3, arm, 1, 5); return; }
  if (f.does === 'point') {
    dot(g, clDark, X - side * 4 - (side < 0 ? 1 : 0), arm, 1, 5);
    const ax = X + side * 3 - (side < 0 ? 1 : 0);
    dot(g, cl, ax, arm - 1, 2, 2); dot(g, cl, ax + side, arm - 3, 2, 2); dot(g, skin, ax + side * 2, arm - 5, 2, 2);
  } else {
    const w = f.does === 'wave' ? Math.floor(t * 6 + f.x) % 2 : 0;
    dot(g, cl, X - 4, arm - 2, 1, 3); dot(g, cl, X + 3, arm - 2, 1, 3);
    dot(g, cl, X - 5 - w, arm - 4, 2, 2); dot(g, cl, X + 3 + w, arm - 4, 2, 2);
    dot(g, skin, X - 5 - w, arm - 6, 2, 2); dot(g, skin, X + 3 + w, arm - 6, 2, 2);
  }
}

// --- 'street': down into the festival road ---------------------------------------------------------------------
const street = { far: null, front: null, lights: [], lanterns: [], small: [], folk: [] };
const STREET_GROUND = 76; // where the houses stand, down the far layer
function paintStreet() {
  const p = parts();
  {
    const c = makeCanvas(W, 184);
    const g = c.getContext('2d');
    const wins = [];
    const lanterns = [];
    for (let i = 0; i < 13; i++) crown(g, 4 + i * 26 + hash(i + 400) * 10, 16 + hash(i + 401) * 6, 9 + hash(i + 402) * 4, 410 + i * 7);
    const row = [['h', 72], ['s', 40], ['h', 66], ['s', 38], ['s', 40], ['h', 74]];
    let x = -8;
    row.forEach(([kind, w], i) => {
      if (kind === 'h') wins.push(...machiya(g, x, STREET_GROUND - 55, w, 2, 20 + i));
      else wins.push(...stall(g, x + 3, STREET_GROUND, w - 6, 2, 1 + i, lanterns));
      x += w + 1;
    });
    // The road: trodden earth, cart ruts along it, stones, blossom.
    for (let y = STREET_GROUND; y < 184; y++) {
      for (let xx = 0; xx < W; xx++) {
        const n = hash(xx * 3.7 + y * 9.1);
        const rut = (y - STREET_GROUND === 15 || y - STREET_GROUND === 31 || y - STREET_GROUND === 50 || y - STREET_GROUND === 72) && n1(xx + y * 7, 3, 14) > 0.3;
        g.fillStyle = y === STREET_GROUND ? '#7a5c42' : rut ? '#a07e58' : n > 0.965 ? '#dcbc90' : n < 0.03 ? '#a8845c' : n1(xx + y * 13, 5, 26) > 0.5 ? '#c4a076' : '#bc986e';
        g.fillRect(xx, y, 1, 1);
        if (n > 0.988) dot(g, BLOSSOM[(xx + y) % 3], xx, y, 2, 1);
        else if (n < 0.004) { dot(g, '#8a8490', xx, y, 2, 1); dot(g, '#b8b0b8', xx, y - 1, 2, 1); }
      }
    }
    // Posts down the far side with strings of lanterns between them; a banner of pennants over the middle.
    const posts = [10, 92, 228, 310];
    for (const px of posts) post(g, px, STREET_GROUND - 60, 64);
    for (let i = 0; i + 1 < posts.length; i++) cord(g, posts[i], STREET_GROUND - 59, posts[i + 1], STREET_GROUND - 59, 8, i === 1 ? 6 : 4, lanterns, true);
    street.far = p.recolour(c, toNight);
    const lg = street.far.getContext('2d');
    lightFronts(lg, wins);
    for (const l of lanterns) if (!l.big) smallLantern(lg, l.x, l.y);
    street.lights = wins.filter((w) => w.lit);
    street.small = lanterns.filter((l) => !l.big);
    street.lanterns = lanterns.filter((l) => l.big);
    const cloth = ['#c8382e', '#46589a', '#e0b84a', '#5e8a44', '#ee8db2', '#f6eef0', '#8a6a30', '#33427a'];
    const fur = ['#f2d6b0', '#e8a060', '#f6eef0', '#8a6a52', '#c8c0b8', '#e0b890'];
    const spots = [];
    for (let i = 0; i < 40; i++) {
      const side = i % 2 ? 1 : -1;
      const yy = STREET_GROUND + 6 + Math.round(hash(i + 56) * 34);
      const clear = yy > STREET_GROUND + 12 ? 40 : 8;
      spots.push([Math.round(160 + side * (clear + hash(i + 55) ** 0.9 * (150 - clear))), yy]);
    }
    for (const xx of [34, 46, 128, 142, 172, 186, 272, 286]) spots.push([xx, STREET_GROUND + 3]);
    street.folk = spots.map(([xx, yy], i) => ({ x: xx, y: yy, cloth: cloth[i % cloth.length], fur: fur[(i * 3) % fur.length], ears: i % 3, does: i % 4 === 3 ? 'hop' : i % 4 === 0 ? 'wave' : 'point', when: 0.3 + hash(i + 57) * 2.4, tall: yy > STREET_GROUND + 20 ? 1 : 0, kid: i % 4 === 1, hair: ['#3a2a30', '#5a3a2a', '#2a2a40', '#8a8490'][i % 4] }))
      .sort((a, b) => a.y - b.y);
  }
  // The near roofs, right under you: big tiles, blossom in the gutters; a tree's crown at each.
  {
    const c = makeCanvas(W, 110);
    const g = c.getContext('2d');
    const big = (x0, x1, y0, seed) => {
      for (let y = y0; y < 110; y++) {
        const r = y - y0;
        const inset = Math.round(Math.max(0, 10 - r) ** 1.3 * 0.6);
        for (let x = x0 + inset; x < x1 - inset; x++) {
          const row = Math.floor(r / 5);
          const joint = (x + (row % 2) * 4 + seed) % 8 === 0;
          const lip2 = r % 5 === 4;
          g.fillStyle = r < 2 ? TILE[4] : r < 4 ? TILE[3] : joint || lip2 ? TILE[0] : (x + (row % 2) * 4 + seed) % 8 < 3 ? TILE[2] : TILE[1];
          g.fillRect(x, y, 1, 1);
          if (r > 5 && hash(x * 3.7 + y * 9.1 + seed) > 0.985) dot(g, BLOSSOM[(x + y) % 3], x, y, 2, 1);
        }
      }
      dot(g, TILE[3], x0 + 6, y0 - 3, 10, 3); dot(g, TILE[3], x1 - 16, y0 - 3, 10, 3);
      dot(g, TILE[4], x0 + 6, y0 - 3, 10, 1); dot(g, TILE[4], x1 - 16, y0 - 3, 10, 1);
    };
    big(-30, 96, 40, 3);
    big(236, 350, 30, 6);
    crown(g, 112, 92, 22, 300);
    crown(g, 222, 88, 20, 320);
    street.front = p.recolour(c, toNight);
  }
}
function drawStreet(g, t, mt) {
  if (!street.far) paintStreet();
  const k = 0.88;
  const d = ease(mt / 9);
  const down = 1 - d;
  const horizon = Math.round(70 + down * 40);
  sky(g, t, k, horizon, mt * 4);
  mountain(g, 70, horizon + 8, 0.5, 0.93, 0.7);
  hills(g, horizon, 900, 0, 0.92, 18);
  g.fillStyle = '#141642';
  g.fillRect(0, horizon + 6, W, H);
  slopes(g, t, horizon + 4, 300);
  mist(g, t, horizon + 8, [120, 124, 200], 0.25, 720, 9, 5, 1.5);
  mist(g, t, horizon + 30, [150, 130, 190], 0.14, 760, 8, 6, 2);
  const farY = Math.round(62 + down * 150);
  const frontY = Math.round(178 + down * 250);
  if (farY < H) {
    g.drawImage(street.far, 0, farY);
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const w of street.lights) {
      glow(g, w.x + w.w / 2, farY + w.y + w.h / 2, w.kind === 'stall' ? 30 : 17, w.kind === 'stall' ? 0.4 : 0.3);
      // Its light lying out across the road.
      if (w.kind !== 'lattice' || w.y > STREET_GROUND - 30) glow(g, w.x + w.w / 2, farY + STREET_GROUND + 12, w.kind === 'stall' ? 36 : 22, 0.26);
    }
    g.restore();
    for (const f of street.folk) (f.kid ? person : townsfolk)(g, f, f.x, farY + f.y, t, mt - 1.6);
    // The lanterns, lit and swinging a little on their strings.
    g.save();
    g.globalCompositeOperation = 'lighter';
    street.small.forEach((l, i) => glow(g, l.x, farY + l.y + 2, 8, 0.3 + 0.06 * Math.sin(t * 5 + i * 1.7)));
    g.restore();
    street.lanterns.forEach((l, i) => {
      const sway = Math.sin(t * 1.8 + i * 1.3) * 1.2;
      g.save();
      g.globalCompositeOperation = 'lighter';
      glow(g, l.x, farY + l.y + 7, 20, 0.3 + 0.05 * Math.sin(t * 5 + i * 1.7));
      g.restore();
      bigLantern(g, l.x, farY + l.y, sway);
    });
  }
  // The town's light, standing over it.
  g.save();
  g.globalCompositeOperation = 'lighter';
  const dome = g.createRadialGradient(160, farY + 60, 10, 160, farY + 60, 190);
  dome.addColorStop(0, 'rgba(255, 160, 96, 0.22)');
  dome.addColorStop(1, 'rgba(255, 150, 90, 0)');
  g.fillStyle = dome;
  g.fillRect(0, 0, W, H);
  g.restore();
  petals(g, t, { n: 50, seed: 900, vx: 8, vy: -14, size: 1, sway: 3, alpha: 0.7, dim: 0.6 });
  petals(g, t, { n: 26, seed: 950, vx: 16, vy: -30, size: 2, sway: 6, alpha: 0.85, dim: 0.5 });
  const x = 136 + Math.sin(t * 0.7) * 7;
  const y = 46 + d * 18 + Math.sin(t * 1.2) * 3;
  drawTrio2x(g, x, y, t, { warm: 0.05, cool: 0.2, dim: 0.18, under: 0.14 + d * 0.34 });
  if (frontY < H) g.drawImage(street.front, 0, frontY);
  petals(g, t, { n: 10, seed: 980, vx: 30, vy: -70, size: 3, sway: 9, alpha: 0.9, dim: 0.4 });
  petals(g, t, { n: 4, seed: 990, vx: 60, vy: -120, size: 5, sway: 12, streak: 5, alpha: 0.9, dim: 0.3 });
}

// --- 'cover': lost in blossom ---------------------------------------------------------------------------
function drawCover(g, t, mt, streetTime) {
  drawStreet(g, t, streetTime);
  const k = ease(mt / 0.9);
  for (let i = 0; i < Math.round(k * 260); i++) {
    const x = wrap(hash(i + 1500) * (W + 40) - t * (40 + hash(i + 1501) * 80), W + 40) - 20;
    const y = wrap(hash(i + 1502) * (H + 40) - t * (60 + hash(i + 1503) * 90), H + 40) - 20;
    petal(g, x, y, i % 3 ? 5 : 3, Math.floor(t * 7 + i) % 4, PETALS[i % 4], 1);
  }
  g.fillStyle = `rgba(243, 167, 196, ${ease((mt - 0.25) / 0.75).toFixed(3)})`;
  g.fillRect(0, 0, W, H);
}

// --- The vision -----------------------------------------------------------------------------------------
const FADE = 0.9;
const MOODS = { leap: drawLeap, skim: drawSkim, near: drawNear, town: drawTown, street: drawStreet };
const state = { mood: null, start: 0, prev: null, last: -1, bufA: null, bufB: null };
function paint(g, mood, t, mt) {
  g.save();
  g.imageSmoothingEnabled = false;
  if (mood === 'cover') drawCover(g, t, mt, state.prev?.mood === 'street' ? t - state.prev.start : 9 + mt);
  else (MOODS[mood] ?? drawLeap)(g, t, mt);
  g.restore();
}
export function drawBayGlide(ctx, t, mood, moodTime) {
  if (!state.bufA) { state.bufA = makeCanvas(W, H); state.bufB = makeCanvas(W, H); }
  // A new showing (the clock's gone back): forget the last one.
  if (t < state.last - 0.25) { state.mood = null; state.prev = null; }
  state.last = t;
  if (mood !== state.mood) {
    state.prev = state.mood ? { mood: state.mood, start: state.start } : null;
    state.mood = mood;
    state.start = t - moodTime;
  }
  const mt = t - state.start;
  paint(state.bufA.getContext('2d'), mood, t, mt);
  const alpha = ctx.globalAlpha;
  ctx.imageSmoothingEnabled = false;
  if (state.prev && mood !== 'cover' && mt < FADE) {
    paint(state.bufB.getContext('2d'), state.prev.mood, t, t - state.prev.start);
    ctx.drawImage(state.bufB, 0, 0);
    ctx.globalAlpha = alpha * ease(mt / FADE);
  }
  ctx.drawImage(state.bufA, 0, 0);
  ctx.globalAlpha = alpha;
}

export const BAY_VISIONS = { bayGlide: drawBayGlide };
