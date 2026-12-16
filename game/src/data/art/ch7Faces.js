// Chapter 7's people, close up, for the dialogue box (draft, 28 November 2026):
// the faces of the folk in ch7Folk.js who talk. Same format as portraits.js:
// 32x32, an idle face and a blinking one, and `expressions`, each a few
// changes to the idle face as [row, column, pixels]; `eyes` are the rows the
// eyes are on. Every face is drawn from a few settings (eyes, brows, mouth,
// a blush, a drop of sweat) and every expression is the same face with other
// settings, so they always match. The expressions are named as the chapter 7
// script names them ({gruff}, {proud} ...).
//
// They're keyed `c7_<who>` (C7_PORTRAITS, merged into PORTRAITS): rename the
// keys to the NPC ids when the rooms are built.

class Cv {
  constructor(w, h) { this.w = w; this.h = h; this.g = Array.from({ length: h }, () => Array(w).fill('.')); }
  get(x, y) { return this.g[Math.round(y)]?.[Math.round(x)]; }
  px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h && c) this.g[y][x] = c; return this; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c); return this; }
  ell(cx, cy, rx, ry, c, hi = null, lo = null) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx; const b = (y - cy) / ry;
        if (a * a + b * b > 1) continue;
        const v = -0.6 * a - 0.8 * b;
        this.px(x, y, hi && v > 0.5 ? hi : lo && v < -0.45 ? lo : c);
      }
    }
    return this;
  }
  line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.px(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c);
    return this;
  }
  on(x, y, c) { const v = this.get(x, y); if (v && v !== '.') this.px(x, y, c); return this; }
  outline(c = 'k') {
    const keep = this.g.map((row) => [...row]);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (keep[y][x] !== '.') continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => (keep[y + dy]?.[x + dx] ?? '.') !== '.')) this.g[y][x] = c;
    }
    return this;
  }
  rows() { return this.g.map((row) => row.join('')); }
}
const mir = (x) => 31 - x;
const both = (c, x, y, col) => { c.px(x, y, col); c.px(mir(x), y, col); };

// --- Portrait plumbing (as in coastFolk.js) ---
const differingRows = (a, b) => a.map((row, i) => (row === b[i] ? -1 : i)).filter((i) => i >= 0);
function patchesFor(base, rows) {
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
function makePortrait(palette, draw, base, expressions) {
  const idle = draw(base);
  const blink = draw({ ...base, blink: true });
  const out = {};
  for (const [name, settings] of Object.entries(expressions)) {
    const rows = draw({ ...base, ...settings });
    out[name] = { patches: patchesFor(idle, rows), ...(settings.closed ? { closed: true } : {}) };
    // (draft, 7 Dec 2026) `steam: n`: the face has n frames of steam to cycle through (settings.steam is the frame drawn, 1 to n).
    if (settings.steam) out[name].frames = Array.from({ length: settings.steam }, (_, k) => patchesFor(idle, draw({ ...base, ...settings, steam: k + 1 })));
  }
  return { palette, eyes: differingRows(idle, blink), expressions: out, idle, blink };
}

// Colours every face has (a face's own table adds to and overrides them).
const BASE = {
  k: '#1a1020', n: '#221820', w: '#ffffff', o: '#6a2a36', T: '#d8586a', b: '#a8dcff', c: '#f08a9a', x: '#d8343a',
  u: '#f2ece0', m: '#f4eedc',
};

// The moods, by the script's names. Each face starts from its own base (open
// eyes, flat brows, its usual mouth) and these change it.
const MOODS = {
  smile: { mouth: 'smile' },
  laughing: { eyes: 'arc', mouth: 'open', closed: true },
  awed: { eyes: 'wide', brow: 'raised', mouth: 'o' },
  thinking: { eyes: 'side', brow: 'one', mouth: 'side' },
  thoughtful: { eyes: 'down', mouth: 'flat' },
  huffy: { eyes: 'half', brow: 'cross', mouth: 'pout', blush: true },
  proud: { eyes: 'arc', brow: 'raised', mouth: 'smirk', closed: true },
  gruff: { eyes: 'half', brow: 'cross', mouth: 'frown' },
  stern: { brow: 'cross', mouth: 'flat' },
  angry: { eyes: 'angry', brow: 'cross', mouth: 'shout', vein: true },
  bored: { eyes: 'half', brow: 'flat', mouth: 'flat' },
  glee: { eyes: 'arc', mouth: 'big', blush: true, closed: true },
  surprised: { eyes: 'wide', brow: 'raised', mouth: 'o' },
  worried: { brow: 'worried', mouth: 'wobble', sweat: true },
  shout: { eyes: 'angry', brow: 'cross', mouth: 'big' },
  whisper: { eyes: 'side', brow: 'worried', mouth: 'small' },
  sheepish: { eyes: 'arc', brow: 'worried', mouth: 'smile', sweat: true, blush: true, closed: true },
  determined: { brow: 'cross', mouth: 'grin' },
  grin: { mouth: 'grin' },
  tired: { eyes: 'half', brow: 'worried', mouth: 'flat', sweat: true },
  // (draft, 7 Dec 2026) Red in the face and steaming (`red`, and `steam` frames: see faceOf and the heron's `top`).
  fuming: { eyes: 'angry', brow: 'cross', mouth: 'shout', vein: true, red: true, steam: 4, closed: true },
  // (draft, 7 Dec 2026) Livid: beyond fuming (the heron's: see her `over` and `top`).
  livid: { eyes: 'angry', brow: 'cross', mouth: 'shout', vein: true, red: true, steam: 4, livid: true, closed: true },
};

// --- The parts ---
// Eyes at x 10-12 and 19-21, rows ey to ey+2.
function eyes(c, f, ey, s) {
  const look = f.blink ? 'blink' : f.eyes ?? 'open';
  const iris = s.iris ?? 'n';
  [10, 19].forEach((x, i) => {
    const inner = i ? x : x + 2;
    const outer = i ? x + 2 : x;
    switch (look) {
      case 'blink': c.rect(x, ey + 2, 3, 1, 'n'); break;
      case 'arc': c.px(x, ey + 2, 'n'); c.px(x + 1, ey + 1, 'n'); c.px(x + 2, ey + 2, 'n'); break;
      case 'half': c.rect(x, ey + 1, 3, 2, iris); c.rect(x, ey + 1, 3, 1, s.lid ?? 'D'); c.px(inner, ey + 2, 'n'); break;
      case 'down': c.rect(x, ey + 2, 3, 1, iris); c.rect(x, ey + 1, 3, 1, s.lid ?? 'D'); c.px(x + 1, ey + 2, 'n'); break;
      case 'wide': c.rect(x, ey - 1, 3, 4, iris); c.px(outer, ey - 1, 'w'); c.px(x + 1, ey + 1, 'n'); break;
      case 'side': c.rect(x, ey, 3, 3, iris); c.rect(x + 2, ey, 1, 3, 'n'); c.px(x, ey, 'w'); break;
      case 'angry': c.rect(x, ey + 1, 3, 2, iris); c.px(inner, ey + 1, s.lid ?? 'D'); c.px(x + 1, ey + 2, 'n'); c.px(outer, ey + 1, 'w'); break;
      case 'shut': c.px(x, ey + 1, 'n'); c.px(x + 1, ey + 2, 'n'); c.px(x + 2, ey + 1, 'n'); break;
      default: c.rect(x, ey, 3, 3, iris); if (iris !== 'n') c.rect(x + 1, ey, 1, 3, 'n'); c.px(outer, ey, 'w');
    }
  });
}
function browsAt(c, f, by, col) {
  if (!col) return;
  const k = f.brow ?? 'flat';
  [[9, 0], [20, 1]].forEach(([x, i]) => {
    const inn = i ? x : x + 3;
    const out = i ? x + 3 : x;
    if (k === 'cross') { c.px(out, by - 1, col); c.line(i ? x + 1 : x + 2, by, i ? x : x + 3, by + 1, col); c.px(i ? x + 2 : x + 1, by - 1, col); c.px(i ? x + 1 : x + 2, by, col); }
    else if (k === 'worried') { c.px(out, by + 1, col); c.px(i ? x + 2 : x + 1, by, col); c.px(i ? x + 1 : x + 2, by, col); c.px(inn, by - 1, col); }
    else if (k === 'raised') c.rect(x, by - 2, 4, 1, col);
    else if (k === 'one') c.rect(x, i ? by : by - 2, 4, 1, col);
    else c.rect(x, by, 4, 1, col);
  });
}
// Mouth at about row my, centred on 15.5.
function mouth(c, f, my, col = 'n') {
  const m = f.mouth ?? 'small';
  switch (m) {
    case 'smile': c.px(13, my, col); c.rect(14, my + 1, 4, 1, col); c.px(18, my, col); break;
    case 'open': c.px(12, my, col); c.rect(13, my + 1, 6, 1, col); c.rect(14, my + 2, 4, 1, col); c.px(19, my, col); c.rect(13, my, 6, 1, col); c.rect(14, my + 1, 4, 1, 'o'); break;
    case 'big': c.rect(13, my, 6, 4, col); c.rect(14, my + 1, 4, 2, 'o'); c.rect(14, my + 2, 4, 1, 'T'); break;
    case 'shout': c.rect(13, my, 6, 3, col); c.rect(14, my, 4, 1, 'w'); c.rect(14, my + 1, 4, 1, 'o'); c.rect(14, my + 2, 4, 1, 'w'); break;
    case 'grin': c.rect(13, my, 6, 2, col); c.rect(14, my, 4, 1, 'w'); c.px(12, my - 1, col); c.px(19, my - 1, col); break;
    case 'o': c.rect(15, my, 2, 2, col); c.px(15, my, 'o'); break;
    case 'small': c.rect(15, my + 1, 2, 1, col); break;
    case 'flat': c.rect(13, my + 1, 6, 1, col); break;
    case 'frown': c.px(13, my + 2, col); c.rect(14, my + 1, 4, 1, col); c.px(18, my + 2, col); break;
    case 'pout': c.rect(15, my + 1, 2, 1, col); c.px(14, my + 2, col); c.px(17, my + 2, col); break;
    case 'wobble': c.px(13, my + 2, col); c.px(14, my + 1, col); c.px(15, my + 2, col); c.px(16, my + 1, col); c.px(17, my + 2, col); c.px(18, my + 1, col); break;
    case 'smirk': c.rect(13, my + 1, 4, 1, col); c.px(17, my, col); c.px(18, my - 1, col); break;
    case 'side': c.rect(16, my + 1, 3, 1, col); break;
    default: break;
  }
}
// A beak instead of a mouth: shut, or open for the loud moods.
function beak(c, f, by, s) {
  const open = ['open', 'big', 'shout', 'grin', 'o'].includes(f.mouth);
  const wide = s.beakW ?? 4;
  const x0 = Math.round(16 - wide / 2);
  if (!open) {
    c.rect(x0, by, wide, 2, 'Y'); c.rect(x0 + 1, by + 2, wide - 2, 1, 'y');
    if (f.mouth === 'frown' || f.mouth === 'pout') { c.px(x0 - 1, by + 2, 'y'); c.px(x0 + wide, by + 2, 'y'); }
    if (f.mouth === 'smile' || f.mouth === 'smirk') { c.px(x0 + wide, by + 1, 'y'); if (f.mouth === 'smile') c.px(x0 - 1, by + 1, 'y'); }
    return;
  }
  const gap = f.mouth === 'big' || f.mouth === 'shout' ? 2 : 1;
  c.rect(x0, by - 1, wide, 2, 'Y'); c.rect(x0 + 1, by + 1, wide - 2, gap, 'o'); c.rect(x0, by + 1 + gap, wide, 1, 'y');
  if (f.mouth === 'big') c.rect(x0 + 1, by + 2, wide - 2, 1, 'T');
}
// Blush, sweat, a cross vein.
function extras(c, f, s) {
  if (f.blush) { c.rect(6, 21, 3, 1, 'c'); c.rect(23, 21, 3, 1, 'c'); }
  if (f.sweat) { c.px(26, 9, 'b'); c.rect(25, 10, 3, 2, 'b'); c.px(26, 12, 'b'); c.px(25, 10, 'w'); }
  if (f.vein) { c.px(25, 5, 'x'); c.px(27, 5, 'x'); c.px(26, 6, 'x'); c.px(25, 7, 'x'); c.px(27, 7, 'x'); }
}
// The clothes at the bottom: the robe's shoulders, the crossed collar.
function clothes(c, s) {
  for (let y = 26; y < 32; y++) for (let x = 2; x < 30; x++) c.px(x, y, x < 7 ? 'r' : x > 24 ? 'Q' : 'R');
  if (s.collar !== false) {
    c.line(10, 26, 16, 31, s.collarC ?? 'u'); c.line(11, 26, 17, 31, s.collarC ?? 'u');
    c.line(22, 26, 18, 30, s.collarC ?? 'u'); c.line(21, 26, 17, 30, s.collarC ?? 'u');
    c.line(12, 26, 17, 31, 'Q');
  }
}

// --- Heads, by kind ---
// Each draws the head (and ears, muzzle) and returns where the eyes, brows
// and mouth go, and which colour the brows are.
const HEADS = {
  tanuki(c, f, s) {
    c.ell(5, 6, 3.6, 3.6, 'D'); c.ell(5, 6, 1.6, 1.6, 'i');
    if (s.foldEar) { c.ell(27, 9, 4, 2.2, 'D'); c.rect(25, 8, 3, 1, 'F'); } else { c.ell(26, 6, 3.6, 3.6, 'D'); c.ell(26, 6, 1.6, 1.6, 'i'); }
    c.ell(15.5, 16, 12.6, 10.6, 'F', 'f', 'D');
    c.ell(11, 16.5, 4.6, 3.6, 'M'); c.ell(20, 16.5, 4.6, 3.6, 'M');
    c.ell(15.5, 22.5, 5.6, 3.8, 'i', 'i', 'I');
    c.ell(15.5, 19.8, 2.2, 1.4, 'n'); c.px(15, 19, 'w');
    return { ey: 15, by: 12, my: 22, brow: s.browC ?? 'D' };
  },
  tortoise(c, f, s) {
    c.ell(15.5, 16, 11.4, 10.6, 'F', 'f', 'D');
    c.rect(11, 25, 10, 2, 'F');
    c.ell(15.5, 22, 7, 3.6, 'i', 'i', 'I');
    c.px(14, 19, 'D'); c.px(17, 19, 'D');
    // Wrinkles of age.
    c.px(7, 19, 'D'); c.px(8, 20, 'D'); c.px(24, 19, 'D'); c.px(23, 20, 'D');
    return { ey: 14, by: 11, my: 22, brow: 'D' };
  },
  fox(c, f, s) {
    [[4, 1], [27, -1]].forEach(([x, d]) => {
      for (let j = 0; j < 9; j++) { const w = Math.min(6, 1 + Math.floor(j * 0.7)); const x0 = d > 0 ? x : x - w + 1; c.rect(x0, j, w, 1, 'F'); if (j > 2) c.rect(d > 0 ? x0 + 1 : x0 + 1, j, Math.max(1, w - 3), 1, 'D'); }
      c.px(x, 0, s.earTip ?? 'D'); c.px(x, 1, s.earTip ?? 'D'); c.px(x + d, 1, s.earTip ?? 'D');
    });
    c.ell(15.5, 16, 12.4, 10.4, 'F', 'f', 'D');
    c.ell(9, 22, 5.2, 4, 'i', 'i', 'I'); c.ell(22, 22, 5.2, 4, 'i', 'i', 'I'); c.ell(15.5, 22.6, 4.6, 3.6, 'i', 'i', 'I');
    c.ell(15.5, 19.6, 2, 1.3, 'n'); c.px(15, 19, 'w');
    return { ey: 15, by: 12, my: 22, brow: s.browC };
  },
  mouse(c, f, s) {
    c.ell(5, 8, 5, 5, 'F', 'f', 'D'); c.ell(5.4, 8.4, 2.8, 2.8, 'P');
    c.ell(26, 8, 5, 5, 'F', 'f', 'D'); c.ell(25.6, 8.4, 2.8, 2.8, 'P');
    c.ell(15.5, 17, 11.4, 9.6, 'F', 'f', 'D');
    c.ell(15.5, 22.6, 5.2, 3.4, 'i', 'i', 'I');
    c.ell(15.5, 20, 1.6, 1.2, 'P');
    return { ey: 15, by: 12, my: 22, brow: s.browC ?? 'D', whiskers: 21 };
  },
  cat(c, f, s) {
    [[5, 1], [26, -1]].forEach(([x, d]) => {
      for (let j = 0; j < 7; j++) { const w = 1 + Math.floor(j * 0.8); const x0 = d > 0 ? x : x - w + 1; c.rect(x0, 3 + j, w, 1, 'F'); if (j > 1) c.rect(x0 + (d > 0 ? 1 : 1), 3 + j, Math.max(1, w - 3), 1, 'P'); }
    });
    c.ell(15.5, 17, 12.2, 9.8, 'F', 'f', 'D');
    c.ell(15.5, 22.6, 5.4, 3.4, 'i', 'i', 'I');
    c.ell(15.5, 20, 1.6, 1.1, 'P');
    return { ey: 15, by: 12, my: 22, brow: s.browC, whiskers: 21 };
  },
  rabbit(c, f, s) {
    // Long ears; the right one flops over.
    c.rect(8, 0, 5, 9, 'F'); c.rect(9, 1, 3, 8, 'P'); c.rect(8, 0, 5, 1, 'f');
    if (s.flop) { c.rect(19, 4, 5, 5, 'F'); c.rect(22, 2, 7, 4, 'F'); c.rect(23, 3, 5, 2, 'P'); }
    else { c.rect(19, 0, 5, 9, 'F'); c.rect(20, 1, 3, 8, 'P'); }
    c.ell(15.5, 17, 11.6, 9.8, 'F', 'f', 'D');
    c.ell(15.5, 22.6, 5, 3.2, 'i', 'i', 'I');
    c.ell(15.5, 20, 1.6, 1.1, 'P');
    return { ey: 15, by: 12, my: 22, brow: s.browC };
  },
  dog(c, f, s) {
    [[4, 1], [27, -1]].forEach(([x, d]) => {
      for (let j = 0; j < 7; j++) { const w = 1 + Math.floor(j * 0.9); const x0 = d > 0 ? x : x - w + 1; c.rect(x0, 2 + j, w, 1, 'F'); if (j > 2) c.rect(x0 + 1, 2 + j, Math.max(1, w - 3), 1, 'D'); }
    });
    c.ell(15.5, 16.5, 12.4, 10.2, 'F', 'f', 'D');
    c.ell(15.5, 22.4, 7.4, 4.4, 'i', 'i', 'I');
    c.rect(10, 12, 2, 1, 'i'); c.rect(20, 12, 2, 1, 'i');
    c.ell(15.5, 19.4, 2.2, 1.4, 'n'); c.px(15, 19, 'w');
    return { ey: 15, by: 12, my: 22, brow: s.browC };
  },
  weasel(c, f, s) {
    c.ell(6, 8, 3, 3, 'F', 'f', 'D'); c.ell(25, 8, 3, 3, 'F', 'f', 'D');
    c.ell(15.5, 16.4, 11.6, 10, 'F', 'f', 'D');
    c.ell(15.5, 23, 8, 4, 'i', 'i', 'I');
    c.ell(15.5, 19.6, 1.8, 1.2, 'n');
    return { ey: 14, by: 11, my: 22, brow: s.browC ?? 'D' };
  },
  macaque(c, f, s) {
    c.ell(15.5, 15.6, 13, 11.4, 'F', 'f', 'D');
    c.ell(3, 17, 2, 2.6, 'X'); c.ell(28, 17, 2, 2.6, 'X');
    c.ell(15.5, 18, 8.4, 8, 'X', 'X', 'Z');
    c.rect(9, 12, 14, 2, 'D');
    c.px(14, 20, 'Z'); c.px(17, 20, 'Z');
    return { ey: 15, by: 12, my: 22, brow: 'Z', lid: 'Z' };
  },
  bird(c, f, s) {
    c.ell(15.5, 16, 12, 10.6, 'F', 'f', 'D');
    if (s.cap) { c.ell(15.5, 9.6, 11.6, 6, 'H', 'L', 'h'); c.rect(5, 13, 22, 1, 'F'); for (let x = 5; x < 27; x++) if (c.get(x, 13) === 'F' && (x < 9 || x > 22)) c.px(x, 13, 'h'); }
    if (s.cheek) { c.ell(6, 19, 2, 1.6, 'n'); c.ell(25, 19, 2, 1.6, 'n'); }
    if (s.mask) { c.ell(11, 16, 4, 3.4, 'X'); c.ell(20, 16, 4, 3.4, 'X'); }
    if (s.bib) { c.rect(13, 24, 6, 2, 'n'); c.rect(12, 25, 8, 1, 'n'); }
    if (s.collarRing) c.rect(6, 25, 20, 1, 'i');
    return { ey: 14, by: 11, beak: 19, brow: s.browC ?? 'h' };
  },
  owl(c, f, s) {
    c.rect(4, 1, 4, 5, 'F'); c.rect(24, 1, 4, 5, 'F'); c.px(4, 0, 'D'); c.px(27, 0, 'D');
    c.ell(15.5, 15.6, 13.4, 11.4, 'F', 'f', 'D');
    c.ell(10.5, 16, 5.6, 5.4, 'i', 'i', 'I'); c.ell(20.5, 16, 5.6, 5.4, 'i', 'i', 'I');
    c.rect(14, 11, 4, 1, 'D');
    return { ey: 14, by: 11, beak: 19, brow: s.browC ?? 'D' };
  },
  bear(c, f, s) {
    c.ell(5, 6, 4, 4, 'F', 'f', 'D'); c.ell(5, 6, 2, 2, 'D'); c.ell(26, 6, 4, 4, 'F', 'f', 'D'); c.ell(26, 6, 2, 2, 'D');
    c.ell(15.5, 16.5, 12.6, 10.4, 'F', 'f', 'D');
    c.ell(15.5, 22.4, 6.4, 4.2, 'i', 'i', 'I');
    c.ell(15.5, 19.6, 2.8, 1.6, 'n'); c.px(14, 19, 'w');
    return { ey: 14, by: 11, my: 22, brow: 'D' };
  },
};
// Whiskers, after the outline.
function whiskers(c, y) {
  c.line(9, y, 1, y - 2, 'm'); c.line(9, y + 1, 1, y + 2, 'm');
  c.line(22, y, 30, y - 2, 'm'); c.line(22, y + 1, 30, y + 2, 'm');
}

// A face from a spec: kind, its extras before (`under`) and after the outline
// (`top`), and how its brows and eyes sit.
function faceOf(s) {
  return (f) => {
    const c = new Cv(32, 32);
    clothes(c, s);
    if (s.behind) s.behind(c, f);
    const at = HEADS[s.kind](c, f, s);
    if (s.under) s.under(c, f, at);
    eyes(c, { ...f, eyes: f.eyes === 'open' && s.eyesBase ? s.eyesBase : f.eyes }, at.ey, { ...s, lid: s.lid ?? at.lid });
    browsAt(c, f, at.by, s.noBrows ? null : (s.browC ?? at.brow));
    if (at.beak !== undefined) beak(c, f, at.beak, s); else mouth(c, f, at.my, s.mouthC ?? 'n');
    if (s.over) s.over(c, f, at);
    extras(c, f, s);
    c.outline('k');
    if (at.whiskers) whiskers(c, at.whiskers);
    if (s.top) s.top(c, f, at);
    return c.rows();
  };
}
function face(s, palette, moods, base = {}) {
  const ex = {};
  for (const m of moods) ex[m] = { ...MOODS[m], ...(s.moods?.[m] ?? {}) };
  return makePortrait({ ...BASE, ...palette }, faceOf(s), { eyes: 'open', brow: 'flat', mouth: 'small', ...base }, ex);
}

// --- Hats and hair ---
function headbandFace(c, y, col = 'H', lo = 'h') {
  for (let x = 0; x < 32; x++) {
    if (![undefined, '.', 'k'].includes(c.get(x, y))) c.px(x, y, col);
    if (![undefined, '.', 'k'].includes(c.get(x, y + 1))) c.px(x, y + 1, lo);
  }
  c.rect(27, y - 1, 3, 3, col); c.px(30, y - 2, lo); c.px(30, y + 2, lo); c.px(30, y - 1, 'k'); c.px(30, y + 1, 'k');
}
function strawHatFace(c) {
  for (let j = 0; j < 9; j++) { const w = 4 + j * 3.4; c.rect(Math.round(15.5 - w / 2 + 0.5), j, Math.round(w), 1, j === 8 ? 'h' : 'H'); if (j % 3 === 1) c.rect(Math.round(15.5 - w / 2 + 0.5), j, 2, 1, 'L'); }
}
function scarfFace(c) {
  c.ell(15.5, 8, 13, 7, 'H', 'L', 'h');
  c.rect(3, 10, 26, 2, 'h'); c.rect(3, 9, 26, 1, 'H');
  for (let x = 6; x < 26; x += 4) c.px(x, 6, 'L');
}

// =====================================================================
// THE FACES
// =====================================================================
export const C7_PORTRAITS = {};

// Grandfather Billet: the tanuki smith. Big white brows, the folded ear, a
// white headband, a grey muzzle, kind half-shut eyes; he smiles nearly all the time.
C7_PORTRAITS.c7_billet = face({
  kind: 'tanuki', foldEar: true, browC: 'B', lid: 'M',
  over(c, f) {
    // Bushy brows, a tuft each side.
    c.px(8, 12, 'B'); c.px(23, 12, 'B'); c.rect(8, 11, 2, 1, 'B'); c.rect(22, 11, 2, 1, 'B');
    // Grey whiskers on the muzzle.
    c.px(10, 23, 'I'); c.px(9, 24, 'I'); c.px(21, 23, 'I'); c.px(22, 24, 'I');
  },
  top(c) {
    // The headband.
    for (let x = 5; x < 27; x++) { if (c.get(x, 7) !== 'k') c.px(x, 7, 'H'); if (c.get(x, 8) !== 'k') c.px(x, 8, 'H'); if (c.get(x, 9) !== 'k') c.px(x, 9, 'h'); }
    c.px(4, 7, 'k'); c.px(27, 7, 'k'); c.px(4, 8, 'k'); c.px(27, 8, 'k');
    c.rect(2, 6, 2, 3, 'H'); c.px(1, 5, 'h'); c.px(1, 9, 'h');
    // The red cord at his shoulders.
    c.line(4, 27, 9, 31, 'X'); c.line(27, 27, 22, 31, 'X');
  },
  moods: { gruff: { eyes: 'half', brow: 'cross', mouth: 'flat' }, huffy: { eyes: 'half', brow: 'cross', mouth: 'pout', blush: false } },
}, {
  F: '#9a7f60', f: '#c2a682', D: '#5e4834', M: '#5e4636', i: '#efe6d0', I: '#bfae92', B: '#f6f2e8',
  R: '#3e4f7a', r: '#5a6c9c', Q: '#2b3758', H: '#f2ece0', h: '#c4bcae', X: '#d8483a',
}, ['smile', 'laughing', 'awed', 'thinking', 'huffy', 'proud', 'gruff'], { mouth: 'smile' });

// The tea-house sisters: sparrows, each grumpier.
const SPARROW_FACE = { F: '#f4ecdc', f: '#fffaf0', D: '#cfc2a8', H: '#8c5230', L: '#ad6c42', h: '#62381e', Y: '#8a7c84', y: '#564a52' };
C7_PORTRAITS.c7_tea_sister_1 = face({ kind: 'bird', cap: true, cheek: true, bib: true, beakW: 4 },
  { ...SPARROW_FACE, R: '#4a78a8', r: '#6a98c4', Q: '#33577e' },
  ['gruff', 'proud', 'stern', 'smile'], { brow: 'flat', mouth: 'flat' });
C7_PORTRAITS.c7_tea_sister_2 = face({
  kind: 'bird', cap: true, cheek: true, bib: true, beakW: 4,
  under(c) { c.ell(3, 14, 2, 3, 'f'); c.ell(28, 14, 2, 3, 'f'); },
}, { ...SPARROW_FACE, R: '#a8683e', r: '#c4865a', Q: '#7a4826' },
  ['huffy', 'gruff', 'angry', 'stern'], { brow: 'cross', eyes: 'half', mouth: 'frown' });
C7_PORTRAITS.c7_tea_sister_3 = face({
  kind: 'bird', cap: true, cheek: true, bib: true, beakW: 4, collar: false,
  under(c) { c.ell(2, 15, 2.6, 4, 'f'); c.ell(29, 15, 2.6, 4, 'f'); c.px(6, 4, 'f'); c.px(25, 3, 'f'); c.px(24, 2, 'f'); },
  over(c) { c.rect(2, 25, 28, 4, 'S'); c.rect(2, 28, 28, 1, 's'); c.rect(20, 29, 4, 3, 'S'); },
}, { ...SPARROW_FACE, R: '#38466e', r: '#4e5e8a', Q: '#262f4e', S: '#e8c050', s: '#b8902c' },
  ['gruff', 'huffy', 'angry', 'bored'], { brow: 'cross', eyes: 'half', mouth: 'frown' });

// The caretakers.
const TORT_FACE = { F: '#8c9c64', f: '#aabb82', D: '#5e6e42', i: '#dcd8aa', I: '#b2ae80' };
C7_PORTRAITS.c7_caretaker = face({ kind: 'tortoise', eyesBase: 'half', top(c) { strawHatFace(c); } },
  { ...TORT_FACE, R: '#b08040', r: '#c89a5a', Q: '#7e5628', H: '#e2c27a', L: '#f2dc9e', h: '#b0904a' },
  ['determined', 'gruff', 'thinking', 'smile', 'laughing', 'worried', 'surprised', 'thoughtful', 'proud'], { mouth: 'flat' });
C7_PORTRAITS.c7_caretaker_wife = face({ kind: 'tortoise', eyesBase: 'half', top(c) { scarfFace(c); } },
  { ...TORT_FACE, R: '#7a4a72', r: '#966490', Q: '#56304f', H: '#e8e0c8', L: '#fff8e6', h: '#bcb29a' },
  ['bored', 'proud', 'smile'], { mouth: 'small' });

// The firework-maker: no eyebrows (bare pink where they were), soot. Two
// more faces for the running gag: one brow drawn on, then two, not level.
const FOX_FACE = { F: '#e07a34', f: '#f6a05a', D: '#a8501e', i: '#f8efe0', I: '#d6c8b0', P: '#e8a0a0', S: '#2e2a2e',
  R: '#2f3f6a', r: '#46598a', Q: '#212c4c', H: '#efe8dc', h: '#bdb4a6' };
function fireworkFace(brows) {
  return {
    kind: 'fox', earTip: 'S', noBrows: true,
    over(c, f) {
      // Bare patches where the brows were, and soot.
      const raise = f.brow === 'raised' ? -1 : f.brow === 'cross' ? 1 : 0;
      c.rect(9, 12 + raise, 4, 1, 'P'); c.rect(19, 12 + raise, 4, 1, 'P');
      if (brows >= 1) { c.rect(8, 10 + raise, 5, 2, 'n'); c.px(8, 12 + raise, 'n'); }
      if (brows >= 2) { c.line(19, 11 + raise, 23, 10 + raise, 'n'); c.line(19, 12 + raise, 23, 11 + raise, 'n'); }
      [[5, 18], [6, 19], [7, 17], [24, 20], [25, 21], [23, 22], [14, 9], [16, 8], [17, 9]].forEach(([x, y]) => c.on(x, y, 'S'));
    },
    top(c) {
      for (let x = 4; x < 28; x++) { if (c.get(x, 8) !== 'k' && c.get(x, 8) !== '.') c.px(x, 8, 'H'); }
      c.px(20, 8, 'S'); c.px(21, 8, 'S'); c.px(11, 8, 'h');
    },
  };
}
const FW_MOODS = ['proud', 'surprised', 'glee', 'thinking', 'shout'];
C7_PORTRAITS.c7_firework_maker = face(fireworkFace(0), FOX_FACE, FW_MOODS, { mouth: 'smile' });
C7_PORTRAITS.c7_firework_maker_one_brow = face(fireworkFace(1), FOX_FACE, FW_MOODS, { mouth: 'smile' });
C7_PORTRAITS.c7_firework_maker_two_brows = face(fireworkFace(2), FOX_FACE, FW_MOODS, { mouth: 'smile' });

// The umbrella grandmother: spectacles, a white bun with its pin.
C7_PORTRAITS.c7_umbrella_gran = face({
  kind: 'mouse', eyesBase: 'half',
  behind(c) { c.ell(15.5, 4, 5, 3.4, 'H', 'H', 'h'); c.line(8, 2, 22, 5, 'Y'); c.px(23, 4, 'p'); c.px(22, 3, 'p'); },
  over(c) {
    c.rect(7, 8, 18, 3, 'H'); c.rect(7, 10, 18, 1, 'h');
    // Spectacles: two gold rings and the bridge.
    [9, 18].forEach((x) => { c.rect(x, 13, 5, 1, 'Y'); c.rect(x, 18, 5, 1, 'Y'); c.rect(x - 1, 14, 1, 4, 'Y'); c.rect(x + 5, 14, 1, 4, 'Y'); });
    c.rect(15, 14, 2, 1, 'Y');
  },
}, { F: '#a49a92', f: '#c8bfb6', D: '#6e6660', i: '#efe6e0', I: '#cbbfb8', P: '#eea2aa', H: '#f4f0ea', h: '#c8c2ba', Y: '#d8b048', p: '#f080a0',
  R: '#7a3e62', r: '#985a80', Q: '#562a44' },
['gruff', 'laughing', 'smile', 'proud', 'thinking'], { mouth: 'flat' });

// The stallholders.
C7_PORTRAITS.c7_goldfish_stall = face({ kind: 'cat', iris: 'E', top(c) { headbandFace(c, 9); } },
  { F: '#2e2a36', f: '#4a4456', D: '#1c1a22', i: '#f2eee6', I: '#c8c2b6', P: '#f0a0b0', E: '#f2d040', H: '#f4f0e6', h: '#c8c2b6',
    R: '#3a7ab8', r: '#a8d0f0', Q: '#285a8a' },
  ['smile', 'proud'], { mouth: 'smile' });
C7_PORTRAITS.c7_ring_stall = face({ kind: 'rabbit', flop: true },
  { F: '#d8b894', f: '#f0d8b8', D: '#a6845e', i: '#faf2e6', I: '#d6c8b0', P: '#f0a0a8', R: '#f0c040', r: '#f8dc80', Q: '#c09018' },
  ['smile', 'surprised'], { mouth: 'smile' });
C7_PORTRAITS.c7_top_stall = face({ kind: 'dog', eyesBase: 'half', browC: 'D', top(c) { headbandFace(c, 9); } },
  { F: '#d88a44', f: '#eeaa66', D: '#9e5a26', i: '#f6ecda', I: '#d0c2a8', H: '#2a2a30', h: '#14141a', R: '#5a5a62', r: '#76767e', Q: '#3c3c44' },
  ['gruff', 'smile'], { brow: 'cross', mouth: 'frown' });
C7_PORTRAITS.c7_gallery_stall = face({ kind: 'weasel' },
  { F: '#9a6a3c', f: '#bc8a58', D: '#6a4422', i: '#f2e4c4', I: '#cdbb98', R: '#a03a3a', r: '#c45656', Q: '#742424' },
  ['smile', 'worried'], { mouth: 'smile', brow: 'worried' });
C7_PORTRAITS.c7_ice_stall = face({ kind: 'weasel', over(c) { c.rect(4, 26, 24, 2, 'A'); for (let x = 4; x < 28; x += 3) c.px(x, 27, 'a'); } },
  { F: '#f6f4f0', f: '#ffffff', D: '#c8c6d0', i: '#fffef8', I: '#dedad0', A: '#f0f0f0', a: '#e05050', R: '#8ec8e8', r: '#b8e0f4', Q: '#5e9ac0' },
  ['smile', 'worried'], { mouth: 'smile' });
C7_PORTRAITS.c7_prize_stall = face({ kind: 'bird', mask: true, collarRing: true, beakW: 4 },
  { F: '#2e7a5e', f: '#46a07e', D: '#1e5440', i: '#f4efe4', X: '#d83a30', Y: '#f2d48a', y: '#c8a860', h: '#1e5440', R: '#8a5a32', r: '#a8784c', Q: '#64401e' },
  ['smile', 'proud'], { mouth: 'smile' });

// The gate-tenders.
const MONKEY_FACE = { F: '#8a7a6c', f: '#aa9a8a', D: '#5e5046', X: '#e88a86', Z: '#b85a5a' };
C7_PORTRAITS.c7_gate_tender_old = face({ kind: 'macaque', eyesBase: 'half', over(c) { c.rect(9, 12, 14, 1, 'f'); c.px(5, 24, 'f'); c.px(26, 24, 'f'); } },
  { F: '#e6e0d8', f: '#fffaf2', D: '#b4aca0', X: '#e88a86', Z: '#b85a5a', R: '#6a5a8a', r: '#8676a6', Q: '#4a3e66' },
  ['proud', 'glee', 'thinking', 'smile'], { mouth: 'smile' });
C7_PORTRAITS.c7_gate_tender = face({ kind: 'macaque', over(c) { c.line(3, 27, 9, 31, 'Y'); c.line(4, 26, 10, 31, 'y'); } },
  { ...MONKEY_FACE, R: '#c04a3a', r: '#d8685a', Q: '#8a3026', Y: '#d8c08a', y: '#a88c5a' },
  ['thinking', 'smile', 'proud'], { mouth: 'flat' });
C7_PORTRAITS.c7_gate_tender_young = face({ kind: 'macaque', over(c) { c.rect(15, 19, 2, 2, 'x'); } },
  { ...MONKEY_FACE, F: '#9a8a7a', R: '#c04a3a', r: '#d8685a', Q: '#8a3026' },
  ['smile', 'thinking'], { mouth: 'smile' });

// Petalford's folk.
C7_PORTRAITS.c7_townswoman = face({ kind: 'rabbit', over(c) { [[6, 28], [24, 27], [13, 30]].forEach(([x, y]) => { c.px(x, y, 'p'); c.px(x + 1, y, 'q'); }); } },
  { F: '#f2ece4', f: '#ffffff', D: '#c8bcb2', i: '#fffaf4', I: '#dcd0c4', P: '#f0a0b0', R: '#f0a8c0', r: '#f8c8d8', Q: '#c87898', p: '#ffffff', q: '#d0507a' },
  // (draft, 12 Dec 2026) More moods for the Moat's washer twins, who borrow this face.
  ['whisper', 'smile', 'glee', 'bored', 'thinking', 'surprised', 'proud'], { mouth: 'smile' });
C7_PORTRAITS.c7_townsman = face({ kind: 'dog' },
  { F: '#d8964e', f: '#f0b670', D: '#a0642a', i: '#f8eedc', I: '#d6c6a8', R: '#4a8a5a', r: '#6aaa78', Q: '#2e6440' },
  ['glee', 'thinking', 'surprised', 'sheepish', 'smile'], { mouth: 'smile' });
C7_PORTRAITS.c7_speech_giver = face({ kind: 'owl', iris: 'E', eyesBase: 'half', lid: 'f', over(c) { c.px(7, 28, 'u'); c.px(24, 28, 'u'); } },
  { F: '#a8946e', f: '#c8b490', D: '#76664a', i: '#f0e6d0', I: '#c8bca4', E: '#f0b030', Y: '#d8b878', y: '#a08850', R: '#2a2630', r: '#403a48', Q: '#1a1720' },
  ['proud', 'smile'], { mouth: 'flat' });
C7_PORTRAITS.c7_bandleader = face({ kind: 'bear', top(c) { headbandFace(c, 8); } },
  { F: '#7a5236', f: '#9a6e4c', D: '#523420', i: '#d8b890', I: '#b0906a', H: '#f4f0e6', h: '#c8c2b6', R: '#c8402e', r: '#e06a50', Q: '#902a1e' },
  ['shout', 'grin'], { mouth: 'smile' });
C7_PORTRAITS.c7_petal_kid = face({
  kind: 'rabbit', eyesBase: 'open',
  top(c) {
    // Her straw hat, the one she's allowed.
    c.ell(15.5, 6, 15, 2.6, 'H', 'L', 'h'); c.ell(15.5, 3.6, 7, 3, 'H', 'L', 'h'); c.rect(9, 5, 14, 1, 'x');
    c.outline('k');
  },
}, { F: '#c89a6a', f: '#e4ba8a', D: '#946a40', i: '#faf0e0', I: '#d8c6a8', P: '#f0a0a8', R: '#f2d24a', r: '#f8e888', Q: '#c09a20', H: '#e8c878', L: '#f8e0a0', h: '#b8964a' },
['grin', 'proud', 'shout', 'glee', 'awed'], { mouth: 'smile' });

// (draft, 5 Dec 2026) The Petal Road's two. The tea-house owner: an old calico cat, half-shut eyes that
// miss nothing, a ginger patch over one eye; her sleeves tied back with a red cord.
C7_PORTRAITS.c7_tea_owner = face({
  kind: 'cat', eyesBase: 'half', browC: 'D',
  over(c) {
    // The ginger patch over her left eye and ear, a dark one by her right ear.
    c.rect(7, 9, 5, 3, 'O'); c.rect(6, 11, 4, 2, 'O'); c.rect(21, 10, 3, 2, 'o');
    // Grey hairs at the muzzle.
    c.px(11, 23, 'I'); c.px(20, 23, 'I');
  },
  top(c) { c.line(4, 27, 9, 31, 'X'); c.line(27, 27, 22, 31, 'X'); },
}, { F: '#f2ece2', f: '#ffffff', D: '#c8bcae', i: '#fffaf2', I: '#dcd0c0', P: '#f0a0b0', O: '#e09a4a', o: '#3a2e2a', R: '#7a5a3e', r: '#9a7a58', Q: '#563e2a', X: '#c84a3a' },
['smile', 'thinking', 'proud'], { mouth: 'smile' });
// The lookout kid: a young pup, a grass stalk in the corner of the mouth.
C7_PORTRAITS.c7_lookout_kid = face({
  kind: 'dog', eyesBase: 'open',
  top(c) { c.line(19, 24, 25, 22, 'g'); c.px(26, 21, 'G'); c.px(27, 21, 'G'); },
}, { F: '#e0b070', f: '#f4cc90', D: '#a8783e', i: '#faf0dc', I: '#dccaa8', R: '#d84a3a', r: '#f06a5a', Q: '#a03028', g: '#8ac06a', G: '#d8e090' },
['bored', 'surprised', 'shout', 'proud', 'smile', 'worried'], { mouth: 'small' });

// (draft, 7 Dec 2026) PETALFORD's people.
// The sword teacher: a red fox, amber eyes, one brow always a little up, a lopsided grin; grey coming in
// at her cheeks, a nick out of one ear; a dark indigo practice top with the red cord that ties her sleeves
// back crossing her shoulders.
C7_PORTRAITS.c7_dojo_teacher = face({
  kind: 'fox', iris: 'E', browC: 'D', collarC: 'u',
  under(c) {
    // The nick out of her left ear.
    c.px(5, 3, '.'); c.px(6, 4, '.');
    // Grey at the cheeks.
    for (const [x, y] of [[4, 21], [5, 23], [6, 22], [27, 21], [26, 23], [25, 22]]) c.on(x, y, 'G');
  },
  top(c) { c.line(4, 27, 9, 31, 'X'); c.line(27, 27, 22, 31, 'X'); },
  moods: { sly: { eyes: 'half', brow: 'one', mouth: 'smirk' }, grin: { mouth: 'grin', brow: 'one' } },
}, {
  F: '#c8461e', f: '#e8683a', D: '#8a2e14', i: '#fbf2e6', I: '#d8c8b4', E: '#f0b030', G: '#cfc8c0', X: '#d83a2e',
  R: '#3a3450', r: '#544c70', Q: '#262236',
}, ['grin', 'sly', 'proud', 'laughing', 'smile', 'surprised', 'thinking', 'stern', 'determined'], { mouth: 'smirk', brow: 'one' });
// The storekeeper: a weasel, quick eyes, a pencil behind his ear.
C7_PORTRAITS.c7_storekeeper = face({
  kind: 'weasel',
  top(c) { c.line(23, 6, 29, 10, 'Y'); c.px(29, 10, 'y'); },
}, { F: '#a87848', f: '#c89a68', D: '#704a28', i: '#f4e6c8', I: '#d0bc98', Y: '#e8c060', y: '#3a3040', R: '#3e6a44', r: '#5a8a5e', Q: '#2c4e32' },
['smile', 'thinking', 'proud', 'worried', 'surprised'], { mouth: 'smile' });
// The sweet-shop keeper: a round golden mouse, plump cheeks, a white headscarf.
C7_PORTRAITS.c7_sweets_keeper = face({
  kind: 'mouse',
  under(c) { c.ell(6, 21, 3, 2.4, 'f'); c.ell(25, 21, 3, 2.4, 'f'); },
  top(c) { scarfFace(c); },
}, { F: '#e0b070', f: '#f4cc90', D: '#a8783e', i: '#fff6e8', I: '#e0cfb0', P: '#f0a0a8', H: '#f8f6f0', L: '#ffffff', h: '#d8d2c8', R: '#f08aa8', r: '#f8b0c4', Q: '#c05a7a' },
['smile', 'glee', 'laughing', 'worried', 'surprised'], { mouth: 'smile' });
// The innkeeper: a round beaming tanuki, eyes nearly shut with smiling, the towel on his shoulder.
C7_PORTRAITS.c7_innkeeper = face({
  kind: 'tanuki', lid: 'M', eyesBase: 'half',
  top(c) { c.rect(3, 26, 6, 6, 'H'); c.rect(3, 31, 6, 1, 'h'); c.px(4, 27, 'h'); },
}, { F: '#8a7058', f: '#ab9070', D: '#5a4636', M: '#3a2c24', i: '#efe4cc', I: '#c2b090', H: '#f4f2ea', h: '#cfcabe', R: '#33427a', r: '#46589a', Q: '#24305a' },
['smile', 'laughing', 'thinking', 'sheepish', 'surprised'], { mouth: 'smile' });
// The banner-bearer: a young white dog, keen.
C7_PORTRAITS.c7_banner_bearer = face({ kind: 'dog', browC: 'D' },
  { F: '#f4f0e8', f: '#ffffff', D: '#c8c0b4', i: '#fffaf2', I: '#dcd4c8', R: '#d8642e', r: '#f08a50', Q: '#a8481e' },
  ['glee', 'shout', 'sheepish', 'smile', 'worried'], { mouth: 'smile' });
// The singer: a grey tabby cat, green eyes, stripes on her brow.
C7_PORTRAITS.c7_song_singer = face({
  kind: 'cat', iris: 'E', browC: 'D',
  under(c) { c.rect(14, 7, 1, 4, 'D'); c.rect(17, 7, 1, 4, 'D'); c.rect(11, 8, 1, 3, 'D'); c.rect(20, 8, 1, 3, 'D'); },
}, { F: '#a8a49c', f: '#c8c4bc', D: '#6e6a64', i: '#f4f0ea', I: '#d4d0c8', P: '#f0a0b0', E: '#88c060', R: '#7ab0d8', r: '#a0cce8', Q: '#4a80a8' },
['smile', 'glee', 'awed', 'surprised', 'sheepish'], { mouth: 'open' });

// (draft, 6 Dec 2026) THE RIVER's people (area 4).
// The ferryman: an old otter, grey right through his face, small round ears set low, a broad pale muzzle with long
// drooping grey whiskers, heavy lids, cross grey brows; the battered flat straw hat with its frayed brim and a straw
// poking out of the crown; the straw rain cape over his shoulders. Grumpy is his resting face.
HEADS.otter = (c, f, s) => {
  c.ell(4.5, 13, 2.8, 2.6, 'F', 'f', 'D'); c.ell(4.5, 13, 1.2, 1.2, 'D');
  c.ell(27, 13, 2.8, 2.6, 'F', 'f', 'D'); c.ell(27, 13, 1.2, 1.2, 'D');
  c.ell(15.5, 16.5, 13, 10, 'F', 'f', 'D');
  for (const [x, y] of [[9, 9], [12, 8], [19, 8], [22, 10], [7, 12], [25, 13], [14, 10], [17, 9]]) c.px(x, y, 'G');
  c.ell(15.5, 22.4, 9.4, 4.8, 'i', 'i', 'I');
  for (const [x, y] of [[11, 22], [13, 23], [11, 24], [20, 22], [18, 23], [20, 24]]) c.px(x, y, 'I');
  c.ell(15.5, 19.4, 2.6, 1.5, 'n'); c.px(14, 19, 'w');
  void f; void s;
  return { ey: 14, by: 11, my: 23, brow: 'B', whiskers: 22 };
};
C7_PORTRAITS.c7_ferryman = face({
  kind: 'otter', lid: 'D', eyesBase: 'half',
  over(c) {
    // The straw rain cape over his shoulders, in streaks.
    for (let y = 27; y < 32; y++) for (let x = 1; x < 31; x++) c.px(x, y, (x * 3 + (y > 29 ? 1 : 0)) % 4 === 0 ? 'y' : y === 27 ? 'L' : 'Y');
  },
  top(c) {
    // The hat: a wide frayed brim across his brow, a low crown, a dark band, the straw out of the hole.
    for (let x = 0; x < 32; x++) { const frayed = (x * 7 + 3) % 5 === 0; c.px(x, 6, frayed ? 'y' : 'Y'); if (!frayed && x > 0 && x < 31) c.px(x, 7, 'y'); }
    c.rect(9, 1, 14, 5, 'Y'); c.rect(9, 1, 14, 1, 'L'); c.rect(9, 4, 14, 1, 'h'); c.rect(8, 1, 1, 5, 'k'); c.rect(23, 1, 1, 5, 'k'); c.rect(9, 0, 14, 1, 'k');
    c.px(18, 2, 'y'); c.line(18, 1, 21, 0, 'L');
  },
  moods: { gruff: { eyes: 'half', brow: 'cross', mouth: 'frown' }, bored: { eyes: 'half', brow: 'flat', mouth: 'flat' } },
}, {
  F: '#6e5a48', f: '#8e7a66', D: '#4a3c30', i: '#d8d0c2', I: '#aaa092', G: '#b4aea4', m: '#c4c0b8', B: '#dcd8d0',
  R: '#4e5e7e', r: '#64769a', Q: '#36425a', Y: '#c4a65a', y: '#8a6c34', L: '#dcc27a', h: '#5a3e22',
}, ['gruff', 'bored', 'huffy', 'stern', 'surprised', 'thinking', 'worried', 'sheepish', 'smile'], { eyes: 'half', brow: 'cross', mouth: 'frown' });
// The tea-house heron: a white face under a grey crown, the black stripe from her eye back into the long crest
// plume, a long yellow bill, yellow eyes half shut and calm (she sees everything and says nothing about the sweet).
HEADS.heron = (c, f, s) => {
  c.rect(11, 22, 10, 6, 'i');
  c.ell(15.5, 14.5, 10.4, 9.2, 'F', 'f', 'D');
  c.ell(15.5, 17, 8.4, 6.4, 'i', 'i', 'I');
  c.rect(5, 12, 6, 2, 'H'); c.rect(21, 12, 6, 2, 'H');
  c.line(24, 9, 31, 14, 'H'); c.line(24, 10, 30, 17, 'H'); c.line(23, 8, 29, 9, 'H');
  void f; void s;
  return { ey: 13, by: 10, beak: 19, brow: null };
};
C7_PORTRAITS.c7_tea_heron = face({
  kind: 'heron', iris: 'E', lid: 'D', eyesBase: 'half', beakW: 2, noBrows: true,
  over(c, f) {
    // (draft, 7 Dec 2026) Fuming: the white face and the grey crown go red (the plum collar and the yellow bill stay).
    if (f.red) {
      // (8 Dec: all of her, down to the collar, and the grey shading too: only part of her face went red before.)
      const to = { i: 'V', I: 'v', f: 'V', F: 'e', D: 'e' };
      for (let y = 0; y < 28; y++) for (let x = 0; x < 32; x++) { const ch = c.get(x, y); if (to[ch]) c.px(x, y, to[ch]); }
    }
    // The long bill, on down over her collar (open for the loud moods).
    const open = ['open', 'big', 'shout', 'grin', 'o'].includes(f.mouth);
    c.rect(15, 21, 2, 6, 'Y'); c.rect(16, 21, 1, 6, 'y'); c.px(15, 27, 'y');
    if (open) c.rect(15, 22, 2, 1, 'o');
    // (draft, 7 Dec 2026) Livid: the bill thrown wide open (a red gape with the tongue in it), the feathers on her crown
    // standing up in spikes and the ruffled cheeks, a second pair of veins.
    if (f.livid) {
      c.rect(13, 20, 6, 2, 'Y'); c.rect(14, 22, 4, 4, 'o'); c.rect(15, 24, 2, 2, 'T'); c.rect(13, 26, 6, 1, 'y'); c.rect(14, 22, 1, 4, 'y'); c.rect(17, 22, 1, 4, 'y');
      for (const [x, h] of [[8, 4], [11, 6], [14, 7], [17, 7], [20, 6], [23, 4]]) for (let j = 0; j < h; j++) c.px(x + (x > 15 ? j * 0.25 : x < 15 ? -j * 0.25 : 0), 6 - j + (x < 10 || x > 21 ? 2 : 0), j === h - 1 ? 'V' : j > 1 ? 'v' : 'e');
      // Ruffled cheeks: little tufts sticking out each side.
      for (const [y, l] of [[14, 2], [17, 3], [20, 2]]) { c.rect(5 - l, y, l, 1, 'v'); c.rect(27, y, l, 1, 'v'); }
      c.px(7, 5, 'x'); c.px(9, 5, 'x'); c.px(8, 6, 'x');
    }
  },
  top(c, f) {
    // (draft, 7 Dec 2026) Steam out of her head: puffs rising from over each ear and from the crown, four frames, each puff
    // growing and thinning as it climbs (only over empty pixels, so it never covers her).
    if (!f.steam) return;
    const k = f.steam - 1;
    // Livid: more puffs, and they swell much bigger.
    const puffs = f.livid ? [[7, 8, -3, 0], [24, 4, 2, 2], [15, 3, -1, 1], [5, 15, -3, 3], [11, 4, -2, 3], [26, 12, 3, 1], [20, 3, 1, 3], [3, 8, -4, 2]] : [[7, 8, -3, 0], [24, 4, 2, 2], [15, 3, -1, 1], [5, 15, -3, 3], [11, 4, -2, 3]];
    for (const [px, py, drift, off] of puffs) {
      const t = ((k + off) % 4) / 4;
      const x = px + drift * t * 2; const y = py - t * 8;
      const r = (1 + t * 1.6) * (f.livid ? 1.5 : 1);
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.6 || c.get(x + i, y + j) !== '.') continue;
        c.px(x + i, y + j, d > r - 0.4 ? 'S' : 'W');
      }
    }
  },
}, {
  F: '#9aa4b0', f: '#c4ccd6', D: '#6a7480', i: '#f4f6f8', I: '#d0d6dc', Y: '#e8c040', y: '#b08a20', H: '#2a2a32', E: '#e8c040',
  R: '#8a6a9a', r: '#a888b8', Q: '#5e4870', u: '#f4f0f4', V: '#e2523c', v: '#b83a2e', e: '#9a2e2a', S: '#b8c6d4', W: '#f4f8fc',
}, ['smile', 'laughing', 'thinking', 'surprised', 'sheepish', 'proud', 'stern', 'fuming', 'livid'], { eyes: 'half', mouth: 'smile' });

// (draft, 11 Dec 2026; redrawn after an old screen painting the same day) The Screen Tiger (its battle art is
// src/data/art/ch7ScreenTiger.js; match it): the tiger of an Edo folding screen in sumi ink with an ochre wash. A big
// round head, round ears, large round staring gold eyes in pale fur, a short broad muzzle with pale whisker pads, a
// rose nose pad and a cat's mouth, a fringe of pale cheek fur, bold tapering brush stripes. Few colours. Its moods
// are small changes (the brows' angle, the eyes narrowing, the teeth), never a cartoon face.
// Settings: eyes open|half|side|angry|wide|blink, brow raised|flat|cross|one, mouth cat|smile|smirk|flat|pout|shout|o.
function tigerFace(f) {
  const c = new Cv(32, 32);
  // A brush stroke: thick where the brush lands, lifting to a point.
  const brush = (x0, y0, x1, y1, thick = 2, col = 'i') => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    const flat = Math.abs(x1 - x0) >= Math.abs(y1 - y0);
    for (let i = 0; i <= n; i++) {
      const k = i / n; const x = x0 + (x1 - x0) * k; const y = y0 + (y1 - y0) * k;
      c.px(x, y, col);
      if (thick > 1 && k < 0.5) c.px(flat ? x : x + 1, flat ? y + 1 : y, col);
    }
  };
  const both = (fn) => { fn((x) => x, 1); fn(mir, -1); };
  // (draft, 12 Dec 2026) A short neck widening into the shoulders, joined to the head, two stripes, dithered out at the bottom edge.
  for (let y = 24; y < 32; y++) {
    const hw = Math.min(12, 5.5 + (y - 24));
    for (let x = Math.round(15.5 - hw); x <= Math.round(15.5 + hw); x++) {
      if (y === 31 && x % 2 === 0) continue;
      c.px(x, y, 'o');
    }
  }
  brush(9, 27, 13, 29, 1); brush(22, 27, 18, 29, 1); brush(5, 30, 9, 31, 1); brush(26, 30, 22, 31, 1);
  // Round ears, pale inside.
  both((m) => { c.ell(m(6.5), 6, 3.2, 3.2, 'o'); c.ell(m(7), 6.6, 1.4, 1.4, 'c'); });
  // (draft, 12 Dec 2026) The cheek ruffs: soft pointed tufts sweeping out and down from the cheeks, joined to the face.
  // outer edge and inner edge per row: three tufts, each a pointed lock sweeping out and down
  const ruff = { 15: [6, 8], 16: [4, 8], 17: [3, 8], 18: [1, 8], 19: [0, 7], 20: [2, 7], 21: [4, 8], 22: [3, 8], 23: [2, 8], 24: [1, 7], 25: [3, 7], 26: [5, 8], 27: [6, 8] };
  both((m) => {
    for (const [ys, [x0, x1]] of Object.entries(ruff)) for (let x = x0; x <= x1; x++) c.px(m(x), +ys, 'c');
    [[3, 22], [4, 22], [5, 23]].forEach(([x, y]) => c.px(m(x), y, 'i'));
  });
  // The head: big and round.
  c.ell(15.5, 14.5, 11.6, 10.6, 'o');
  // A small rounded pale muzzle (two whisker pads and the chin), pale cheek fur by the jaw; the bridge stays ochre.
  both((m) => { c.ell(m(13.4), 21, 2.4, 1.8, 'c'); c.ell(m(6.2), 19.6, 2.2, 1.8, 'c'); });
  c.ell(15.5, 23.4, 2.2, 1.2, 'c');
  // Stripes: down the forehead, round the temples, through the cheeks.
  brush(15, 4, 15, 7, 1); brush(16, 4, 16, 6, 1);
  both((m) => {
    brush(m(11), 4, m(12), 6, 1); brush(m(4), 10, m(8), 11); brush(m(4), 13, m(7), 14);
    brush(m(4), 16.5, m(8), 17.5, 1); brush(m(6), 22, m(9), 22.5, 1);
  });
  // Eyes: large, round, staring, in pale fur.
  const e = f.blink ? 'blink' : f.eyes ?? 'open';
  const look = f.eyes === 'side' ? 1 : 0;
  both((m, s) => {
    const cx = 10.5;
    c.ell(m(cx), 13, 3.1, 2.9, 'c');
    if (e === 'blink') { [[8, 13], [9, 14], [10, 14], [11, 14], [12, 14], [13, 13]].forEach(([x, y]) => c.px(m(x), y, 'i')); return; }
    const r = e === 'wide' ? 2.6 : 2.3;
    c.ell(m(cx), 13, r, r, 'a');
    // the lid line over it
    [[8, 11], [9, 10], [10, 10], [11, 10], [12, 10], [13, 11]].forEach(([x, y]) => c.px(m(x), y, 'i'));
    if (e === 'half') { c.rect(m(cx) - 2.5 + 0.5, 11, 5, 2, 'o'); [[8, 12], [9, 12], [10, 12], [11, 12], [12, 12], [13, 12]].forEach(([x, y]) => c.px(m(x), y, 'i')); }
    if (e === 'angry') [[11, 11], [12, 12], [13, 12]].forEach(([x, y]) => c.px(m(x), y, 'i'));
    // the pupil, round (a dot when wide); both look the same way across the face in 'side'
    const px = (s > 0 ? 10 : 20) + look; // (its left edge; both shift the same way)
    if (e === 'wide') c.px(px + 0.5, 13, 'k');
    else c.rect(px, 13 - (e === 'half' ? 0 : 1), 2, e === 'half' ? 1 : 2, 'k');
    if (e !== 'half') c.px(m(9), 12, 'A');
  });
  // A pale spot over each eye, as a tiger has, and the brow under it: down at the middle when it's cross.
  const b = f.brow ?? 'raised';
  const brow = (side, kind) => {
    const m = side ? mir : (x) => x;
    if (kind === 'raised') { brush(m(7), 9, m(13), 8, 1); }
    else if (kind === 'flat') { brush(m(7), 9, m(13), 9, 1); }
    else { brush(m(7), 8, m(13), 10, 1); }
  };
  if (b === 'one') { brow(0, 'raised'); brow(1, 'cross'); } else { brow(0, b); brow(1, b); }
  // The nose pad, and the mouth: a short line down from it, then out each way.
  c.rect(13, 18, 6, 1, 'n'); c.rect(14, 19, 4, 1, 'n'); c.rect(15, 20, 2, 1, 'n');
  const m = f.mouth ?? 'cat';
  const ink = (pts) => pts.forEach(([x, y]) => c.px(x, y, 'i'));
  const fang = (pts) => pts.forEach(([x, y]) => c.px(x, y, 'e'));
  ink([[15, 21], [16, 21]]);
  if (m === 'shout') {
    c.ell(15.5, 24.2, 4.4, 2.8, 'm'); ink([[11, 22], [12, 22], [19, 22], [20, 22]]);
    fang([[12, 23], [12, 24], [19, 23], [19, 24], [13, 26], [18, 26]]);
  } else if (m === 'o') {
    c.ell(15.5, 23.6, 1.6, 1.4, 'm'); ink([[14, 22], [17, 22]]);
  } else {
    const line = {
      cat: [[14, 22], [13, 22], [12, 22], [17, 22], [18, 22], [19, 22], [11, 21], [20, 21]],
      smile: [[14, 22], [13, 22], [12, 21], [11, 21], [17, 22], [18, 22], [19, 21], [20, 21], [10, 20], [21, 20]],
      smirk: [[14, 22], [13, 22], [12, 22], [11, 22], [17, 22], [18, 22], [19, 21], [20, 20]],
      flat: [[14, 22], [13, 22], [12, 22], [11, 22], [17, 22], [18, 22], [19, 22], [20, 22]],
      pout: [[14, 22], [13, 22], [12, 23], [11, 23], [17, 22], [18, 22], [19, 23], [20, 23]],
    }[m] ?? [];
    ink(line);
    // teeth when it means it
    if (f.eyes === 'angry' || m === 'smile') fang([[13, 23], [18, 23]]);
  }
  // a pale spot over each eye, as a tiger has
  if (f.eyes === 'angry') both((m) => { [[7, 6], [8, 6], [9, 7], [10, 7], [11, 8], [12, 8], [13, 9]].forEach(([x, y]) => c.px(m(x), y, 'c')); });
  else both((m) => { c.rect(m(m === mir ? 10 : 9), 6, 2, 1, 'c'); c.rect(m(m === mir ? 11 : 8), 7, 4, 1, 'c'); });
  c.outline('k');
  // Whiskers, flicked out past the cheeks.
  return c.rows();
}
C7_PORTRAITS.c7_screen_tiger = makePortrait({
  k: '#0b0907', i: '#120d0a', j: '#4a4452', o: '#a06c34', O: '#704a26', y: '#b8844a', c: '#e8d8b2', C: '#b8a47e',
  e: '#f6eedb', n: '#4e221c', m: '#4e1a12', g: '#e0b84c', G: '#8a6420', h: '#fff2a8', w: '#1c1612', a: '#f2b632',
  A: '#fff3b4', W: '#b8844a', p: '#f2dc9a', q: '#eadfc0', Q: '#a89878', r: '#c22a1c', R: '#f2a090',
}, tigerFace, { eyes: 'open', brow: 'raised', mouth: 'cat' }, {
  proud: { eyes: 'half', brow: 'raised', mouth: 'smirk' },
  bored: { eyes: 'half', brow: 'flat', mouth: 'flat' },
  huffy: { eyes: 'side', brow: 'cross', mouth: 'pout' },
  stern: { eyes: 'open', brow: 'cross', mouth: 'flat' },
  sly: { eyes: 'side', brow: 'one', mouth: 'smirk' },
  angry: { eyes: 'angry', brow: 'cross', mouth: 'smile' },
  smile: { eyes: 'half', brow: 'raised', mouth: 'cat' },
  surprised: { eyes: 'open', brow: 'raised', mouth: 'flat' },
});
// (draft, 11 Dec 2026) The River Road's well village (rr_3): the two old neighbours either side of the one well.
// She: an old rabbit in an indigo headscarf. He: an old grey dog with big white brows and a towel round his neck.
C7_PORTRAITS.c7_well_her = face({ kind: 'rabbit', eyesBase: 'half', top(c) { scarfFace(c); } },
  { F: '#cbbfae', f: '#e2d8ca', D: '#9a8e7e', i: '#f4eee4', I: '#d4cabc', P: '#d8a0a0', R: '#7e5a72', r: '#9a768c', Q: '#5a3e52',
    H: '#3e5486', L: '#5a72a6', h: '#2a3a60' },
  ['angry', 'huffy', 'worried', 'tired', 'smile', 'thinking'], { mouth: 'flat' });
C7_PORTRAITS.c7_well_him = face({ kind: 'dog', eyesBase: 'half', browC: 'Y',
  over(c) { c.rect(4, 27, 24, 3, 'S'); c.rect(4, 29, 24, 1, 's'); c.rect(20, 28, 4, 4, 'S'); } },
  { F: '#a89e94', f: '#c8c0b6', D: '#786e66', i: '#efe8de', I: '#c8beb2', Y: '#ffffff', R: '#6a4e36', r: '#8a6a4e', Q: '#4a3424',
    S: '#e8e2d2', s: '#bab2a0' },
  ['angry', 'smile', 'huffy', 'thinking'], { mouth: 'flat' });

// (draft, 13 Dec 2026) The mask-makers' lane (ww_5): the mask-maker (a macaque with three masks pushed up on his
// head) and the doll-painter (an old owl, half-shut eyes, always looking down at her brush).
C7_PORTRAITS.c7_mask_maker = face({
  kind: 'macaque',
  top(c) {
    // The three masks, stacked up over his brow: a white fox, a red demon (gold horns), a cat at the back.
    c.ell(15.5, 3, 7, 2.6, 'u', 'u', 'h'); c.px(10, 0, 'u'); c.px(21, 0, 'u'); c.px(13, 3, 'k'); c.px(18, 3, 'k');
    c.ell(17, 5.4, 7.4, 2.6, 'H', 'L', 'h'); c.px(11, 3, 'Y'); c.px(23, 3, 'Y'); c.px(14, 5, 'Y'); c.px(20, 5, 'Y');
    c.ell(15, 8, 8, 2.4, 'U', 'U', 'u'); c.px(11, 8, 'H'); c.px(19, 8, 'H'); c.px(15, 7, 'H');
  },
}, { ...MONKEY_FACE, R: '#3a3a44', r: '#55556a', Q: '#26262e', U: '#fffaf0', u: '#e8e0d0', H: '#d84a3a', L: '#ec7a5a', h: '#a03028', Y: '#f0c040' },
  ['smile', 'thinking', 'awed', 'surprised', 'proud', 'glee', 'sheepish', 'worried'], { mouth: 'smile' });
C7_PORTRAITS.c7_doll_painter = face({ kind: 'owl', iris: 'E', eyesBase: 'half', lid: 'f',
  over(c) { c.line(24, 26, 29, 31, 'J'); c.px(23, 25, 'H'); c.px(7, 28, 'u'); } },
  { F: '#a08a7a', f: '#c4ae9c', D: '#6e5a4c', i: '#f0e6d0', I: '#c8bca4', E: '#f0b030', R: '#6a3050', r: '#8a4a6a', Q: '#4a2038',
    u: '#f4f0e6', H: '#d84a3a', J: '#8a6038' },
  ['smile', 'proud', 'thinking', 'thoughtful', 'surprised', 'bored'], { mouth: 'small' });

// (draft, 12 Dec 2026) The face kit, for the Moat's people (ch7MoatFolk.js).
export const C7_FACE_KIT = { Cv, face, HEADS, MOODS, headbandFace, strawHatFace, scarfFace, mir, both };
