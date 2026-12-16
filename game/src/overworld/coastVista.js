import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { vistaHash as hash } from '../engine/noise.js';
import { timeOfDay } from './daylight.js';
import { tsukiParts, moonAt } from './tsukiVista.js';

// THE COAST from the River Road (chapter 7, area 9, draft 11 December 2026): the view behind the River Road's
// outdoor rooms (rr_1 to rr_6). A room asks for it with `vista: { kind: 'coast', big }` and shows it through its
// open air (`_` tiles), like the valley's view of Mount Tsuki (tsukiVista.js), whose mountain, sky, clouds,
// moon and stars it shares.
//
// Out past the end of the valley the land runs down to the sea. Far off the sea lies flat to the sky on the
// left; on the right a blue coast of low hills, and out of them Mount Tsuki, white, the snow lying lower than it
// did at the start of the chapter (the cold came down after the bell: tsukiVista's `creep` band, always on
// here). In front of it, on a green rise by the water, the white castle town of Whitewall: a tiered white keep
// with grey roofs and a gold glint at the ridge, a turret, a white wall along the shore, little white houses
// down the slope. Below the horizon the coastal plain (fields, a frost in some of them, a village or two, the
// river winding out to the sea), and nearest, the valley's blossom orchards falling away, frost on their tops.
// Each layer slides at its own speed as the camera moves, with a thin haze between the layers (only in the
// view: nothing tints the room).
//
// `vista.big` (0 to 1): how near Whitewall is. Small and far at rr_1, big at rr_6 (the town grows a lot, the
// mountain a little, the sea comes nearer). `vista.horizon` (screen pixels, default 136) sets where the sea
// meets the sky, for rooms whose open sky is low or high on the screen; `view.rise` lifts it as in tsukiVista.
// The hour comes from daylight.js (`night`, `dusk`): gold at dusk, pink at dawn, moonlit at night with lamps lit
// in the castle and the town.

const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const makeCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

// --- Whitewall: the castle on its rise, the town below it, painted once per size ---
const WALL = '#f6f5ef';
const WALL_SHADE = '#c6ccd8';
const WALL_MID = '#e4e6ea';
const EAVE_SHADOW = '#a9b0c0';
const ROOF = '#5f6d85';
const ROOF_HI = '#8e9cb3';
const ROOF_DARK = '#414c60';
const STONE = ['#aaa69b', '#9e9a90', '#b5b1a6'];
const GOLD = '#e8c35a';
const WINDOW = '#4c5262';

// One tier-roof (draft, 13 Dec 2026: was a flat grey band): wider than the wall below, its rows stepping in as
// they go up so it slopes, the eave line dipping in the middle and its ends turned up, lit along the top, a dark
// drip edge and a little tile texture, so it reads as a curved roof and not a strip.
function roof(g, x, y, w, h) {
  const step = Math.max(1, Math.round(w / (h * 6)));
  for (let r = 0; r < h; r++) {
    const inset = Math.min(Math.floor(w / 3), r * step);
    const rw = w - inset * 2;
    const col = r === h - 1 ? ROOF_HI : r === 0 ? ROOF_DARK : ROOF;
    px(g, col, x + inset, y - 1 - r, rw, 1);
    if (r > 0 && r < h - 1 && rw > 6) for (let i = 2; i < rw - 2; i += 3) px(g, hash(x * 3.1 + i + r * 7.7) < 0.5 ? ROOF_DARK : ROOF_HI, x + inset + i, y - 1 - r, 1, 1);
  }
  // The eave sags a pixel in the middle and kicks up at the ends.
  if (w > 10) px(g, ROOF_DARK, x + Math.round(w * 0.3), y, Math.round(w * 0.4), 1);
  const lift = Math.max(1, Math.round(h * 0.6));
  px(g, ROOF, x - 1, y - 1 - lift, 1, lift);
  px(g, ROOF, x + w, y - 1 - lift, 1, lift);
  px(g, ROOF_HI, x - 1, y - 1 - lift, 1, 1);
  px(g, ROOF_HI, x + w, y - 1 - lift, 1, 1);
}

// A white plaster wall: lit on the left, shading off to the right in steps, a few specks of wear, and a band of
// shadow under the eave above it.
function plaster(g, x, y, w, h) {
  for (let i = 0; i < w; i++) {
    const k = i / Math.max(1, w - 1);
    const col = k < 0.55 ? WALL : k < 0.78 ? WALL_MID : WALL_SHADE;
    px(g, col, x + i, y, 1, h);
    if (h > 3 && hash(x * 1.7 + i * 5.3 + y) < 0.12) px(g, k < 0.55 ? WALL_MID : '#c3c8d2', x + i, y + 1 + Math.floor(hash(i + y * 3.1) * (h - 2)), 1, 1);
  }
  px(g, EAVE_SHADOW, x, y, w, h > 4 ? 2 : 1);
  if (h > 4) px(g, '#c9ccd2', x, y + h - 1, w, 1);
}

// The keep: a stone base with sloping sides, then four white tiers, each under its own roof, stepping in,
// windows in the walls (their places kept in `lights` for the night), gold at the ridge ends. `s` is the width
// of the bottom tier in pixels (about 8 to 40). Returns the keep's top.
export function whiteCastle(g, cx, by, s, lights = []) {
  const bh = Math.max(2, Math.round(s * 0.3));
  const bw = Math.round(s * 1.05);
  for (let r = 0; r < bh; r++) {
    const w = bw + Math.round((r / bh) * s * 0.16) * 2;
    for (let x = 0; x < w; x++) px(g, STONE[Math.floor(hash(x * 3.7 + r * 11.3 + s) * 3)], cx - w / 2 + x, by - bh + r);
    // (draft, 13 Dec 2026) Coursed stone, not ruled stripes: short staggered joints, a lit top, darker toward the foot.
    if (s > 16 && r % 3 === 2) for (let x = (r % 6 === 2 ? 0 : 2); x < w; x += 4) px(g, '#8a867c', cx - w / 2 + x, by - bh + r, 2, 1);
    if (r === 0) px(g, '#c4c0b4', cx - w / 2 + 1, by - bh, w - 2, 1);
    if (r > bh * 0.6) for (let x = 0; x < w; x++) if (hash(x * 1.9 + r * 4.1) < 0.35) px(g, '#86837a', cx - w / 2 + x, by - bh + r);
  }
  // Moss and grass creeping up the base's foot, so it grows out of the hill.
  if (s > 16) {
    const w = bw + Math.round(s * 0.16) * 2;
    for (let x = 0; x < w; x++) {
      const tall = Math.floor(hash(x * 2.7 + s) * 3);
      if (tall) px(g, tall > 1 ? '#6f8f78' : '#86aa82', cx - w / 2 + x, by - tall, 1, tall);
    }
  }
  // A turret on the base to the left: one small white tier under a roof.
  if (s >= 12) {
    const tw = Math.round(s * 0.34);
    const th = Math.max(2, Math.round(s * 0.18));
    const tx = Math.round(cx - bw / 2 - tw * 0.2);
    plaster(g, tx, by - bh - th, tw, th);
    roof(g, tx - 1, by - bh - th, tw + 2, Math.max(1, Math.round(s * 0.07)));
    if (th >= 3) { px(g, WINDOW, tx + Math.round(tw / 2) - 1, by - bh - th + 1, 1, 1); lights.push([tx + Math.round(tw / 2) - 1, by - bh - th + 1, 1, 1]); }
  }
  let y = by - bh;
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const w = Math.max(3, Math.round(s * (1 - i * 0.2)));
    const wallH = Math.max(2, Math.round(s * (i === 0 ? 0.24 : 0.18)));
    const roofH = Math.max(1, Math.round(s * 0.08));
    const eave = Math.max(1, Math.round(s * 0.09));
    const x = Math.round(cx - w / 2);
    plaster(g, x, y - wallH, w, wallH);
    // Windows along the middle of the wall: not a ruled row: some shuttered, some missing, a beam between.
    if (wallH >= 3 && w >= 7) {
      const step = Math.max(3, Math.round(s * 0.13));
      const ww = s >= 28 ? 2 : 1;
      const wy = y - Math.ceil(wallH / 2) - (s >= 28 ? 1 : 0);
      if (s >= 24) px(g, '#b9bfcb', x + 1, wy + (s >= 28 ? 2 : 1), w - 2, 1);
      let n = 0;
      for (let wx = x + 2; wx + ww <= x + w - 2; wx += step, n++) {
        const roll = hash(wx * 2.3 + i * 11.1 + s);
        if (roll < 0.18) continue;
        const shut = roll > 0.8;
        px(g, shut ? '#8d93a2' : WINDOW, wx, wy, ww, s >= 28 ? 2 : 1);
        if (!shut) lights.push([wx, wy, ww, s >= 28 ? 2 : 1]);
      }
    }
    y -= wallH;
    roof(g, x - eave, y, w + eave * 2, roofH);
    // A little gable on the second roof once it's big enough to see.
    if (i === 1 && s >= 18) {
      const gw = Math.round(s * 0.3);
      for (let k = 0; k < Math.ceil(gw / 2); k++) px(g, ROOF, cx - gw / 2 + k, y - roofH - k, gw - k * 2, 1);
      px(g, WALL, cx - 1, y - roofH - Math.floor(gw / 4), 2, Math.max(1, Math.floor(gw / 5)));
    }
    y -= roofH;
    if (i === tiers - 1) {
      px(g, GOLD, x - eave - 1, y - 2, 1, 2);
      px(g, GOLD, x + w + eave, y - 2, 1, 2);
    }
  }
  return y;
}

// A small white house with a grey roof.
function house(g, x, y, u, lights) {
  const w = Math.max(2, Math.round(u * (1.8 + hash(x * 1.3 + y) * 1.6)));
  const hw = Math.max(1, Math.round(u * 1.2));
  const hr = Math.max(1, Math.round(u * 0.9));
  px(g, WALL, x, y - hw, w, hw);
  px(g, WALL_SHADE, x + w - 1, y - hw, 1, hw);
  px(g, hash(x * 7.1 + y * 3.3) < 0.3 ? '#6e6a78' : ROOF, x - 1, y - hw - hr, w + 2, hr);
  if (hr > 1) px(g, ROOF_HI, x, y - hw - hr, w, 1);
  if (hw >= 2 && hash(x + y * 9.1) < 0.6) lights.push([x + 1, y - hw + Math.floor(hw / 2), 1, 1]);
}

// The rise with the town on it and the castle on top. The canvas's bottom row is the waterline.
function paintTown(big) {
  const s = Math.round(10 + big * 30);
  const u = 1 + big * 0.9;
  const hillW = Math.round(s * 5.6);
  const hillH = Math.round(s * 1.3);
  const cw = hillW + 20;
  const ch = hillH + Math.round(s * 1.6) + 12;
  const c = makeCanvas(cw, ch);
  const g = c.getContext('2d');
  const lights = [];
  const base = ch - 1;
  const cx = cw / 2;
  const hillTop = (x) => {
    // A rounded rise peaking under the castle, with a lower shoulder running out toward the sea (left).
    const a = (x - cx) / (hillW * 0.3);
    const b = (x - cx + hillW * 0.26) / (hillW * 0.24);
    const c2 = (x - cx - hillW * 0.24) / (hillW * 0.2);
    const shape = Math.max(Math.exp(-a * a), 0.5 * Math.exp(-b * b), 0.38 * Math.exp(-c2 * c2));
    if (shape < 0.04) return base + 1;
    return base - shape * hillH + (hash(Math.round(x) * 0.7) - 0.5) * 1.2;
  };

  // The rise: green, lit on the left, shaded right, a cliff of grey rock where it meets the water.
  for (let x = 0; x < cw; x++) {
    const top = Math.round(hillTop(x));
    if (base - top < 2) continue;
    for (let y = top; y <= base; y++) {
      const k = (y - top) / Math.max(1, base - top);
      const shade = x > cx + (y - top) * 0.4 + hillW * 0.12;
      const cliff = base - top > 7 && y > base - Math.min((base - top) * 0.4, Math.max(2, hillH * 0.1) + hash(x * 2.1) * 2);
      let col;
      if (cliff) col = shade ? '#7c7a82' : '#9a968e';
      else col = shade ? ['#6f8f78', '#678771'][Math.floor(hash(x * 5.1 + y) * 2)] : ['#8db188', '#86aa82', '#94b88e'][Math.floor(hash(x * 3.3 + y * 1.7) * 3)];
      if (!cliff && k < 0.12) col = shade ? '#7a9a80' : '#a3c497';
      px(g, col, x, y);
    }
  }
  // Blossom trees dotted on the rise, some touched with frost.
  for (let i = 0; i < 26; i++) {
    const x = cx + (hash(i + 30) - 0.5) * hillW * 0.85;
    const top = hillTop(x);
    if (top > base - 2) continue;
    const y = top + 1 + hash(i + 31) * (base - top) * 0.6;
    const r = Math.max(1, Math.round(u * 0.9));
    // A round crown: a cross of rows, dark under, pink over, frost or a light speck on top.
    const col = ['#f4b6cf', '#f7c4d7', '#ee9fbf'][i % 3];
    px(g, '#c47296', x - r, y - r + 2, r * 2 + 1, r * 2 - 1);
    px(g, '#c47296', x - r + 1, y + r, r * 2 - 1, 1);
    px(g, col, x - r, y - r + 1, r * 2 + 1, r * 2 - 1);
    px(g, col, x - r + 1, y - r, r * 2 - 1, r * 2 + 1 - 1);
    px(g, hash(i + 32) < 0.45 ? '#f4f8fc' : '#fff0f6', x - r + 1, y - r, Math.max(1, r), 1);
  }
  // The town: rows of houses stepping down the slope below the castle, thinning toward the edges.
  for (let row = 0; row < 5; row++) {
    const spread = hillW * (0.14 + row * 0.07);
    const count = Math.round(3 + row * 1.5 + big * 3);
    for (let i = 0; i < count; i++) {
      const x = Math.round(cx - spread + (i + hash(row * 17 + i) * 0.6) * (spread * 2) / count);
      if (hash(row * 23 + i * 5) < 0.25) continue;
      const top = hillTop(x);
      const y = Math.round(top + 3 + row * (hillH * 0.13) + hash(row * 7 + i + 3) * 2);
      if (y > base - Math.max(2, hillH * 0.22)) continue;
      house(g, x, y, u, lights);
    }
  }
  // The white wall along the foot of the rise, a gate in it, its grey cap.
  const wallY = Math.round(base - Math.max(2, hillH * 0.2));
  const wallH = Math.max(1, Math.round(u * 1.3));
  // (polish A, 13 Dec 2026) Not one ruled white bar: the wall rides a little up and down with the ground, its
  // foot in shade, and square towers stand up out of it every so often with their own grey caps.
  const towerEvery = Math.max(6, Math.round(u * 9));
  const towerW = Math.max(2, Math.round(u * 1.6));
  const x0w = Math.round(cx - hillW * 0.42);
  for (let x = x0w; x < cx + hillW * 0.42; x++) {
    if (Math.round(hillTop(x)) > wallY - wallH) continue;
    const lift = Math.round(Math.sin((x - x0w) * 0.07) * u * 0.5);
    const top = wallY - wallH - lift;
    const tower = (x - x0w) % towerEvery < towerW;
    const th = tower ? Math.max(1, Math.round(u * 1.2)) : 0;
    px(g, WALL, x, top - th, 1, wallH + lift + th);
    px(g, WALL_SHADE, x, wallY - 1, 1, 1);
    px(g, ROOF, x, top - th - 1, 1, 1);
    if (tower && (x - x0w) % towerEvery === towerW - 1) px(g, ROOF_DARK, x, top - th, 1, th + wallH + lift);
    if (tower && th > 1 && (x - x0w) % towerEvery === Math.floor(towerW / 2)) px(g, WINDOW, x, top - th + 1, 1, 1);
  }
  const gateX = Math.round(cx - hillW * 0.12);
  px(g, ROOF_DARK, gateX, wallY - wallH, Math.max(2, Math.round(u * 2)), wallH);
  px(g, ROOF, gateX - 1, wallY - wallH - 2, Math.max(2, Math.round(u * 2)) + 2, 2);
  // The castle on the crown.
  const keepFoot = Math.round(hillTop(cx) + 1 + s * 0.22);
  whiteCastle(g, cx, keepFoot, s, lights);
  // (draft, 13 Dec 2026) Pines and blossom crowding round the keep's foot, so the stone base doesn't sit on the
  // hill like a cut-out with a ruled bottom edge.
  for (let i = 0; i < 9 + Math.round(big * 8); i++) {
    const k = (i + 0.5) / (9 + Math.round(big * 8));
    const x = Math.round(cx - s * 0.85 + k * s * 1.7 + (hash(i + 60) - 0.5) * s * 0.15);
    const y = keepFoot + Math.round(hash(i + 61) * Math.max(1, s * 0.08));
    const r = Math.max(1, Math.round(u * (0.6 + hash(i + 62) * 0.6)));
    if (hash(i + 63) < 0.45) {
      // a dark pine: a little stacked cone
      for (let k2 = 0; k2 <= r * 2; k2++) px(g, k2 % 2 ? '#4f6e58' : '#5b7d62', x - Math.floor(k2 / 2), y - r * 2 + k2, Math.floor(k2 / 2) * 2 + 1, 1);
    } else {
      px(g, '#c47296', x - r, y - r + 1, r * 2 + 1, r * 2);
      px(g, ['#f4b6cf', '#f7c4d7', '#ee9fbf'][i % 3], x - r, y - r, r * 2 + 1, r * 2 - 1 || 1);
      px(g, '#fff0f6', x - r + 1, y - r, Math.max(1, r), 1);
    }
  }
  return { canvas: c, lights, width: cw, height: ch };
}

// --- The coastal plain and the near orchards, painted once (a strip that wraps sideways) ---
const LW = 480;
const LH = 104;
const FIELD = ['#a1c38b', '#9bbe87', '#a8c890', '#b0ca93', '#97ba84'];
const CANOPY = ['#f4b6cf', '#f7c4d7', '#ee9fbf', '#fbd6e3'];
const HAZE = [226, 232, 242];
const mixHex = (hex, to, t) => {
  const p = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${p.map((v, i) => Math.round(v + (to[i] - v) * t)).join(', ')})`;
};
export const shoreAt = (x) => 2 + Math.sin(x * (Math.PI * 2 / LW) * 2 + 0.6) * 3 + Math.sin(x * (Math.PI * 2 / LW) * 5) * 1.5;
function paintLand() {
  const c = makeCanvas(LW, LH);
  const g = c.getContext('2d');
  // Field rows, thin and pale far off, wider and greener near; a frost lying white over some.
  let y = 0;
  let row = 0;
  while (y < LH) {
    const k = y / LH;
    const rh = 2 + Math.round(k * k * 8);
    const cell = 8 + Math.round(k * 50);
    let x = -Math.round(hash(row * 3.3) * cell);
    let n = 0;
    while (x < LW) {
      const w = Math.round(cell * (0.6 + hash(row * 31 + n) * 0.8));
      const roll = hash(row * 17.7 + n * 3.1);
      let col = FIELD[Math.floor(roll * 5)];
      col = mixHex(col, HAZE, (1 - k) * 0.55);
      g.fillStyle = col;
      g.fillRect(x, y, w, rh);
      if (k > 0.3) { g.fillStyle = mixHex('#7c9e70', HAZE, (1 - k) * 0.5); g.fillRect(x, y, 1, rh); }
      if (roll > 0.82 && k > 0.2) { g.fillStyle = mixHex('#e6eef2', HAZE, (1 - k) * 0.4); g.fillRect(x + 1, y, Math.max(1, Math.round(w * 0.4)), 1); }
      x += w;
      n++;
    }
    if (rh > 1) { g.fillStyle = mixHex('#759a6c', HAZE, (1 - k) * 0.5); g.fillRect(0, y + rh - 1, LW, 1); }
    y += rh;
    row++;
  }
  // Villages: a cluster of little roofs here and there.
  for (let i = 0; i < 7; i++) {
    const vx = hash(i + 200) * LW;
    const vy = 6 + hash(i + 201) * 30;
    const k = vy / LH;
    for (let h = 0; h < 6; h++) {
      const hx = vx + (hash(i * 9 + h) - 0.5) * 18 * (0.5 + k);
      const hy = vy + (hash(i * 9 + h + 50) - 0.5) * 6;
      const w = 2 + Math.round(k * 4);
      g.fillStyle = mixHex('#f2f0ea', HAZE, (1 - k) * 0.4);
      g.fillRect(Math.round(hx), Math.round(hy), w, 1 + Math.round(k * 2));
      g.fillStyle = mixHex(h % 3 ? '#5f6d85' : '#6e6a78', HAZE, (1 - k) * 0.45);
      g.fillRect(Math.round(hx) - 1, Math.round(hy) - 1, w + 2, 1 + Math.round(k));
    }
  }
  // The river winding out across the plain to the sea, and the old road beside it.
  for (let yy = 0; yy < LH; yy++) {
    const k = yy / LH;
    const rx = 150 + Math.sin(yy * 0.045 + 0.4) * (14 + k * 50) + k * 120;
    const w = 1 + Math.round(k * 6);
    g.fillStyle = mixHex('#86c0da', HAZE, (1 - k) * 0.4);
    g.fillRect(Math.round(rx), yy, w, 1);
    if (hash(yy * 7.7) < 0.3) { g.fillStyle = '#eef8fc'; g.fillRect(Math.round(rx + hash(yy) * w), yy, 1, 1); }
    const roadX = rx + 8 + k * 26 + Math.sin(yy * 0.08) * 3;
    g.fillStyle = mixHex('#d9ceb4', HAZE, (1 - k) * 0.4);
    g.fillRect(Math.round(roadX), yy, Math.max(1, Math.round(k * 3)), 1);
  }
  // The valley's orchards falling away: blossom clumps, few and far off at the top, packed and big at the
  // bottom, each with a darker underside and a white touch of frost on top.
  for (let i = 0; i < 500; i++) {
    const k = hash(i + 400) ** 0.6;
    const yy = 12 + k * (LH - 30);
    const kk = yy / LH;
    if (hash(i + 401) > kk * 1.25) continue;
    const xx = hash(i + 402) * LW;
    const r = 1 + Math.round(kk * kk * 6);
    const fade = (1 - kk) * 0.4;
    for (const wrap of [0, -LW, LW]) {
      const cx = xx + wrap;
      g.fillStyle = mixHex('#c47296', HAZE, fade);
      g.beginPath(); g.arc(cx, yy + 1, r + 0.4, 0, Math.PI * 2); g.fill();
      g.fillStyle = mixHex(CANOPY[i % 4], HAZE, fade);
      g.beginPath(); g.arc(cx - 0.4, yy - 0.4, r, 0, Math.PI * 2); g.fill();
      if (r >= 2 && hash(i + 403) < 0.55) { g.fillStyle = '#f2f7fc'; g.fillRect(Math.round(cx - r * 0.6), Math.round(yy - r + 0.2), Math.max(1, Math.round(r * 0.9)), 1); }
    }
  }
  // Nearest, the orchards close up: row on row of crowns, the slope of the valley going down toward the plain.
  for (let row = 0; row < 26; row++) {
    const k = row / 25;
    const yy = LH * (0.42 + k * 0.62);
    const r = 2 + Math.round(k * 5);
    const step = r * 1.5;
    const edge = (x) => Math.sin(x * (Math.PI * 2 / LW) * 3 + 1.1) * 0.5 + 0.5;
    for (let x = (row % 2) * step * 0.5; x < LW; x += step) {
      const roll = hash(row * 91.7 + x * 0.31);
      if (roll > 0.25 + k * 1.2 - edge(x) * 0.35) continue;
      for (const wrap of [0, -LW, LW]) {
        const cx = x + wrap + roll * step * 0.4;
        const cy = yy + (hash(row * 7.3 + x) - 0.5) * r;
        g.fillStyle = '#b8668c';
        g.beginPath(); g.arc(cx, cy + 1.2, r + 0.5, 0, Math.PI * 2); g.fill();
        g.fillStyle = CANOPY[Math.floor(roll * 4 * 3.99) % 4];
        g.beginPath(); g.arc(cx - 0.5, cy - 0.5, r, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#fff0f6';
        g.fillRect(Math.round(cx - r * 0.5), Math.round(cy - r * 0.6), 2, 1);
        if (roll < 0.45) { g.fillStyle = '#f2f7fc'; g.fillRect(Math.round(cx - r * 0.7), Math.round(cy - r + 0.3), Math.round(r * 1.2), 1); }
      }
    }
  }
  // The shore along the top: sand and a white fringe of surf (the sea above it is drawn live).
  for (let x = 0; x < LW; x++) {
    const top = Math.round(shoreAt(x));
    g.clearRect(x, 0, 1, top);
    g.fillStyle = '#e4dcc6';
    g.fillRect(x, top, 1, 1);
  }
  return c;
}

// The far coast: low blue hills along the right of the horizon (the sea runs on to the sky on the left).
function farCoast(ctx, P, horizon, drift, night, glow, morning) {
  const day = ['#a9b6cc', '#9aa9c2'];
  const lit = morning ? ['#e8b4c6', '#d8a2b8'] : ['#d8a88e', '#c89482'];
  const dark = ['#3a3e72', '#34386a'];
  for (let layer = 0; layer < 2; layer++) {
    const col = P.rgb(P.mix(P.mix(day[layer], lit[layer], glow * 0.6), dark[layer], night));
    for (let x = 0; x < W; x++) {
      const wx = x + drift * (0.02 + layer * 0.02);
      const ramp = Math.max(0, Math.min(1, (x - W * (0.36 - layer * 0.04)) / (W * 0.2)));
      if (ramp <= 0) continue;
      const h = ramp * ramp * (3 - 2 * ramp) * ((layer ? 7 : 11) + P.n1(wx, 71 + layer * 7, 30) * (layer ? 5 : 9));
      const y = Math.round(horizon - h + layer * 3);
      px(ctx, col, x, y, 1, horizon - y + 2);
    }
  }
}

const layers = {};
const lay = (name, make) => (layers[name] ??= make());

export function drawCoastVista(ctx, view, time) {
  const P = tsukiParts();
  const rise = view.rise ?? 0;
  const drift = view.driftX ?? 0;
  const night = view.night ?? 0;
  const dusk = view.dusk ?? 0;
  const t = timeOfDay();
  const morning = P.isMorning(t);
  const big = Math.max(0, Math.min(1, view.big ?? 0));
  const horizon = Math.round((view.horizon ?? 136) + Math.min(70, rise * 0.15));
  const glow = Math.min(1, Math.sqrt(dusk) * 1.15) * (1 - night * 0.6);
  const glowSky = morning ? P.SKY_DAWN : P.SKY_DUSK;
  const skyAt = (i) => P.mix(P.mix(P.SKY_DAY[i], glowSky[i], glow), P.SKY_NIGHT[i], night);
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, P.rgb(skyAt(0)));
  sky.addColorStop(0.62, P.rgb(skyAt(1)));
  sky.addColorStop(1, P.rgb(P.mix(skyAt(2), [226, 236, 246], 0.35 * (1 - night))));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, horizon + 1);
  if (night > 0.04) {
    for (const s of P.STARS) {
      if (s.y > horizon - 12) continue;
      const x = ((s.x - drift * 0.01) % W + W) % W;
      const tw = 0.55 + 0.45 * Math.sin(time * 1.6 + s.phase);
      ctx.fillStyle = `rgba(${s.tint}, ${(night * night * s.bright * tw).toFixed(3)})`;
      ctx.fillRect(Math.round(x), Math.round(s.y), s.size, s.size);
    }
  }
  const moon = night > 0.02 ? moonAt(t, drift, horizon) : null;
  if (moon?.up) P.drawMoon(ctx, moon.x, moon.y, Math.min(1, night * 1.4));
  const cloudLit = P.mix(P.mix([255, 255, 255], morning ? [255, 214, 226] : [255, 214, 160], glow), [120, 132, 190], night);
  const cloudBelly = P.mix(P.mix([214, 226, 240], morning ? [236, 160, 190] : [232, 150, 110], glow), [56, 64, 120], night);
  P.CLOUDS.forEach((c, i) => {
    const x = ((c.x + time * c.speed - drift * 0.02) % (W + 140)) - 70;
    P.blob(ctx, P.cloudLobes(x, c.y + 2, c.w * 1.3, i), cloudLit, 0.8 - night * 0.35, cloudBelly, 0.35);
  });

  // Mount Tsuki behind the town, the white lying lower now (the creep band painted in for good).
  const mtn = lay('mountain', () => {
    const c = makeCanvas(P.MW, P.MH);
    const g = c.getContext('2d');
    g.drawImage(P.mountain, 0, 0);
    if (P.creep) g.drawImage(P.creep, 0, 0);
    return c;
  });
  const scale = 0.62 + big * 0.22;
  const mw = Math.round(P.MW * scale);
  const mh = Math.round(P.MH * scale);
  const mx = Math.round(W * 0.66 - mw * 0.55 - drift * 0.012);
  const my = horizon - mh + 5;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(mtn, mx, my, mw, mh);
  if (glow > 0.02) {
    ctx.globalAlpha = Math.min(1, glow * 0.9);
    ctx.drawImage(morning ? lay('mtnDawn', () => P.recolour(mtn, P.sunriseSnow)) : lay('mtnDusk', () => P.recolour(mtn, P.sunsetSnow)), mx, my, mw, mh);
  }
  if (night > 0.02) {
    ctx.globalAlpha = night;
    ctx.drawImage(lay('mtnNight', () => P.recolour(mtn, P.moonlit)), mx, my, mw, mh);
  }
  ctx.restore();
  farCoast(ctx, P, horizon, drift, night, glow, morning);
  // A thin haze along the far horizon, so the coast and the mountain's foot sit back.
  const hazeC = P.mix(P.mix([234, 240, 248], morning ? [255, 220, 230] : [255, 226, 200], glow), [130, 146, 206], night);
  const lobes = [];
  for (let k = 0; k < 10; k++) {
    const cx = ((k * (W + 200) / 10 + hash(k + 700) * 50 + time * 0.8 - drift * 0.025) % (W + 200)) - 100;
    lobes.push([cx, horizon - 1 + (hash(k + 720) - 0.5) * 4, 30 + hash(k + 740) * 34, 3 + hash(k + 760) * 4]);
  }
  P.blob(ctx, lobes, hazeC, 0.35);

  // The sea, pale at the horizon, deeper nearer, with glints sliding (the moon's path on it by night).
  const seaTop = horizon + 1;
  const shoreY = horizon + Math.round(10 + big * 14);
  const seaFar = P.mix(P.mix('#c4dcea', morning ? [250, 206, 220] : [250, 210, 170], glow * 0.7), [52, 62, 120], night);
  const seaNear = P.mix(P.mix('#6f9fc8', morning ? [200, 150, 180] : [200, 140, 120], glow * 0.5), [28, 38, 88], night);
  const sea = ctx.createLinearGradient(0, seaTop, 0, shoreY + 8);
  sea.addColorStop(0, P.rgb(seaFar));
  sea.addColorStop(1, P.rgb(seaNear));
  ctx.fillStyle = sea;
  ctx.fillRect(0, seaTop, W, Math.max(0, H - seaTop));
  ctx.fillStyle = P.rgb(P.mix(seaFar, [255, 255, 255], 0.5), 0.7);
  ctx.fillRect(0, seaTop, W, 1);
  for (let i = 0; i < 46; i++) {
    const k = hash(i + 800);
    const y = seaTop + 1 + Math.round(k * k * (shoreY - seaTop + 6));
    const x = ((hash(i + 810) * W * 1.5 + time * (2 + k * 4) - drift * (0.02 + k * 0.1)) % (W + 20) + W + 20) % (W + 20) - 10;
    const a = Math.max(0, Math.sin(time * (1.2 + hash(i + 820)) + i * 2.1)) * (0.35 + k * 0.45) * (1 - night * 0.6);
    if (a < 0.05) continue;
    ctx.fillStyle = `rgba(245, 252, 255, ${a.toFixed(3)})`;
    ctx.fillRect(Math.round(x), y, 1 + Math.round(k * 3), 1);
  }
  if (moon?.up && night > 0.2) {
    for (let y = seaTop + 1; y < shoreY + 8; y += 2) {
      const w = 2 + (y - seaTop) * 0.4;
      const wob = Math.sin(time * 1.5 + y * 0.9) * 2;
      ctx.fillStyle = `rgba(230, 236, 255, ${(0.4 * night * (0.5 + 0.5 * Math.sin(time * 2 + y))).toFixed(3)})`;
      ctx.fillRect(Math.round(moon.x - w / 2 + wob), y, Math.round(w * 0.6), 1);
    }
  }

  // Whitewall on its rise at the water's edge.
  const key = Math.round(big * 10);
  const town = lay(`town${key}`, () => paintTown(key / 10));
  const tx = Math.round(W * 0.6 - town.width / 2 - drift * 0.03);
  const ty = shoreY + 2 - town.height;
  // (draft, 13 Dec 2026) The town is painted on its own small canvas first, then hazed over toward the sky's
  // colour (more at its foot, where the sea mist lies), so it sits back in the distance like the mountain
  // instead of standing out crisp and bright like a sticker. The lamps go on after, shining through.
  const tc = lay(`townScratch${key}`, () => makeCanvas(town.width, town.height));
  const tg = tc.getContext('2d');
  tg.globalCompositeOperation = 'source-over';
  tg.globalAlpha = 1;
  tg.clearRect(0, 0, town.width, town.height);
  tg.drawImage(town.canvas, 0, 0);
  if (glow > 0.02) {
    tg.globalAlpha = glow * 0.5;
    tg.drawImage(morning ? lay(`townDawn${key}`, () => P.recolour(town.canvas, P.sunriseSnow)) : lay(`townDusk${key}`, () => P.recolour(town.canvas, P.sunsetSnow)), 0, 0);
    tg.globalAlpha = 1;
  }
  if (night > 0.02) {
    tg.globalAlpha = night;
    tg.drawImage(lay(`townNight${key}`, () => P.recolour(town.canvas, P.moonlit)), 0, 0);
    tg.globalAlpha = 1;
  }
  tg.globalCompositeOperation = 'source-atop';
  const veil = tg.createLinearGradient(0, 0, 0, town.height);
  veil.addColorStop(0, P.rgb(hazeC, (0.08 + night * 0.2).toFixed(3)));
  veil.addColorStop(0.7, P.rgb(hazeC, (0.14 + night * 0.24).toFixed(3)));
  veil.addColorStop(1, P.rgb(hazeC, (0.3 + night * 0.24).toFixed(3)));
  tg.fillStyle = veil;
  tg.fillRect(0, 0, town.width, town.height);
  tg.globalCompositeOperation = 'source-over';
  ctx.drawImage(tc, tx, ty);
  // A low bank of sea mist across the foot of the rise.
  const footLobes = [];
  for (let k = 0; k < 7; k++) footLobes.push([tx + town.width * (0.08 + k * 0.14) + Math.sin(time * 0.2 + k) * 3, ty + town.height - 2, town.width * 0.1, 2 + hash(k + 780) * 2]);
  P.blob(ctx, footLobes, hazeC, 0.45);
  if (night > 0.02) {
    // Lamps lit in the castle and the houses.
    town.lights.forEach(([lx, ly, lw, lh], i) => {
      if (hash(i + 900) < 0.25) return;
      const a = night * (0.75 + 0.25 * Math.sin(time * (1 + hash(i + 910)) + i));
      ctx.fillStyle = `rgba(255, 214, 130, ${a.toFixed(3)})`;
      ctx.fillRect(tx + lx, ty + ly, lw, lh);
    });
  }
  // Surf breaking at the foot of the rise.
  for (let x = 0; x < town.width; x += 2) {
    if (Math.sin(x * 0.4 + time * 1.4) < 0.2) continue;
    ctx.fillStyle = `rgba(245, 250, 255, ${(0.6 - night * 0.3).toFixed(3)})`;
    ctx.fillRect(tx + x, ty + town.height - 1, 2, 1);
  }

  // (draft, 15 Dec 2026) `view.sea` (the sea meadows, sm_): no coastal plain under the town, just open sea down to the
  // bottom of the view, in rows of swell with white lacing that slides, glints and a lap of foam at the nearest edge.
  if (view.sea) {
    const nearTop = shoreY + 6;
    for (let y = nearTop; y < H; y += 3) {
      const k = (y - nearTop) / Math.max(1, H - nearTop);
      const speed = 6 + k * 16;
      const len = 10 + Math.round(k * 26);
      for (let i = 0; i < 9; i++) {
        const h0 = hash(y * 3.7 + i * 11.3);
        const x = ((h0 * (W + 80) + time * speed - drift * (0.05 + k * 0.2)) % (W + 80) + W + 80) % (W + 80) - 40;
        const swell = Math.sin(time * (0.7 + h0) + y + i);
        if (swell < -0.2) continue;
        ctx.fillStyle = `rgba(236, 248, 255, ${((0.18 + k * 0.4) * (0.5 + 0.5 * swell) * (1 - night * 0.6)).toFixed(3)})`;
        ctx.fillRect(Math.round(x), y, len, 1);
        if (k > 0.25 && swell > 0.55) ctx.fillRect(Math.round(x + len * 0.25), y + 1, Math.round(len * 0.5), 1);
      }
      ctx.fillStyle = `rgba(40, 90, 140, ${(0.05 + k * 0.12).toFixed(3)})`;
      ctx.fillRect(0, y + 2, W, 1);
    }
  } else {
  // The plain and the orchards nearest, with the surf along the shore.
  const land = lay('land', paintLand);
  const landNight = night > 0.02 ? lay('landNight', () => P.recolour(land, P.moonlit)) : null;
  const landDusk = glow > 0.02 ? lay(morning ? 'landDawn' : 'landDusk', () => P.recolour(land, morning ? P.sunriseSnow : P.sunsetSnow)) : null;
  const shift = ((drift * 0.12) % LW + LW) % LW;
  for (let x = -shift; x < W; x += LW) {
    ctx.drawImage(land, Math.round(x), shoreY);
    if (landDusk) { ctx.globalAlpha = glow * 0.4; ctx.drawImage(landDusk, Math.round(x), shoreY); }
    if (landNight) { ctx.globalAlpha = night; ctx.drawImage(landNight, Math.round(x), shoreY); }
    ctx.globalAlpha = 1;
  }
  if (shoreY + LH < H) {
    ctx.fillStyle = P.rgb(P.mix('#e88fb4', [98, 70, 140], night));
    ctx.fillRect(0, shoreY + LH, W, H - shoreY - LH);
  }
  for (let x = 0; x < W; x++) {
    const wx = x + shift;
    if (Math.sin(wx * 0.21 + time * 1.1) + Math.sin(wx * 0.05 - time * 0.4) < 0.4) continue;
    ctx.fillStyle = `rgba(250, 252, 255, ${(0.7 - night * 0.35).toFixed(3)})`;
    ctx.fillRect(x, shoreY + Math.round(shoreAt(wx)) - 1, 1, 1);
  }
  }
  // Birds over the water by day (gulls now, out here).
  if (night < 0.6) {
    const bird = P.rgb(P.mix('#606a80', [30, 30, 50], glow), (1 - night / 0.6).toFixed(3));
    for (const b of P.BIRDS) {
      const x = ((b.x + time * b.speed * 0.7) % (W + 40)) - 20;
      const y = b.y + 20 + Math.sin(time * 1.1 + b.x) * 4;
      const flap = Math.floor(time * 3 + b.x) % 2;
      px(ctx, bird, x, y, 1, 1);
      px(ctx, bird, x - 2, y - flap, 2, 1);
      px(ctx, bird, x + 1, y - flap, 2, 1);
    }
  }
}
