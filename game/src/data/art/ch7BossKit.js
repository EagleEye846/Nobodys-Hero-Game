// (draft) A drawing kit for chapter 7's bosses (ch7GateTwins.js, ch7ScreenTiger.js, ch7GrandPrize.js,
// ch7OldCatfish.js, ch7LastFrost.js, ch7StaysUp.js). Like pixKit's Pix, but every shape can be drawn
// through a turn, a squash or a shift, so a whole body (or one part of it: a head, a lid, a wing)
// can rock, bow or lean without being drawn again by hand. Each pixel is worked out backwards from
// where it lands, so a turned shape stays solid, with no holes.
//
//   const g = new Canvas(60, 64);
//   g.push(); g.pivot(30, 60, 0.2);   // turn everything after this about (30, 60)
//   g.ell(30, 40, 12, 18, 'r');        // filled ellipse
//   g.pop();
//   g.outline('k');
//   return g.rows();

export class Canvas {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.g = Array.from({ length: h }, () => Array(w).fill('.'));
    this.m = [1, 0, 0, 1, 0, 0];
    this.stack = [];
  }

  // --- the transform (out = a*x + c*y + e, b*x + d*y + f) ---
  push() { this.stack.push(this.m.slice()); return this; }
  pop() { this.m = this.stack.pop() ?? [1, 0, 0, 1, 0, 0]; return this; }
  mul(n) {
    const [a, b, c, d, e, f] = this.m;
    const [A, B, C, D, E, F] = n;
    this.m = [a * A + c * B, b * A + d * B, a * C + c * D, b * C + d * D, a * E + c * F + e, b * E + d * F + f];
    return this;
  }
  move(x, y) { return this.mul([1, 0, 0, 1, x, y]); }
  turn(a) { const c = Math.cos(a); const s = Math.sin(a); return this.mul([c, s, -s, c, 0, 0]); }
  size(sx, sy = sx) { return this.mul([sx, 0, 0, sy, 0, 0]); }
  // Turn by `a` (radians, + is clockwise on screen) about (px, py).
  pivot(px, py, a) { return this.move(px, py).turn(a).move(-px, -py); }
  // Squash/stretch about (px, py).
  squash(px, py, sx, sy = 1) { return this.move(px, py).size(sx, sy).move(-px, -py); }

  fwd(x, y) { const [a, b, c, d, e, f] = this.m; return [a * x + c * y + e, b * x + d * y + f]; }
  inv(X, Y) {
    const [a, b, c, d, e, f] = this.m;
    const det = a * d - b * c || 1e-9;
    const x = X - e;
    const y = Y - f;
    return [(d * x - c * y) / det, (-b * x + a * y) / det];
  }

  // --- pixels (in screen space) ---
  get(x, y) {
    x = Math.round(x); y = Math.round(y);
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.g[y][x] : '.';
  }
  put(X, Y, c, only = null) {
    X = Math.round(X); Y = Math.round(Y);
    if (!c || X < 0 || Y < 0 || X >= this.w || Y >= this.h) return this;
    if (only && !only.includes(this.g[Y][X])) return this;
    this.g[Y][X] = c;
    return this;
  }
  // A single point in local space.
  dot(x, y, c, only = null) { const [X, Y] = this.fwd(x, y); return this.put(X, Y, c, only); }

  // Fills every screen pixel whose local point passes `test`, inside the local box.
  fill(x0, y0, x1, y1, test, c, only = null) {
    const pts = [this.fwd(x0, y0), this.fwd(x1, y0), this.fwd(x0, y1), this.fwd(x1, y1)];
    const X0 = Math.max(0, Math.floor(Math.min(...pts.map((p) => p[0])) - 1));
    const X1 = Math.min(this.w - 1, Math.ceil(Math.max(...pts.map((p) => p[0])) + 1));
    const Y0 = Math.max(0, Math.floor(Math.min(...pts.map((p) => p[1])) - 1));
    const Y1 = Math.min(this.h - 1, Math.ceil(Math.max(...pts.map((p) => p[1])) + 1));
    for (let Y = Y0; Y <= Y1; Y++) {
      for (let X = X0; X <= X1; X++) {
        const [x, y] = this.inv(X, Y);
        if (test(x, y)) this.put(X, Y, typeof c === 'function' ? c(x, y) : c, only);
      }
    }
    return this;
  }

  // Filled ellipse (the same soft edge as the Fairweather kit).
  ell(cx, cy, rx, ry, c, only = null) {
    const ax = rx + 0.35;
    const ay = ry + 0.35;
    return this.fill(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => ((x - cx) / ax) ** 2 + ((y - cy) / ay) ** 2 <= 1, c, only);
  }
  // Ellipse cut by a half-plane: keep where (x-cx)*nx + (y-cy)*ny >= k (a lit side, a shadow side).
  ellPart(cx, cy, rx, ry, nx, ny, k, c, only = null) {
    const ax = rx + 0.35;
    const ay = ry + 0.35;
    return this.fill(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => ((x - cx) / ax) ** 2 + ((y - cy) / ay) ** 2 <= 1 && (x - cx) * nx + (y - cy) * ny >= k, c, only);
  }
  rect(x, y, w, h, c, only = null) {
    return this.fill(x, y, x + w, y + h, (px, py) => px >= x - 0.5 && px < x + w - 0.5 && py >= y - 0.5 && py < y + h - 0.5, c, only);
  }
  poly(pts, c, only = null) {
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    return this.fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i];
        const [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, c, only);
  }
  // A line. Thin (t <= 1): stepped along in screen space, no gaps. Thick: a capsule `t` across.
  line(x0, y0, x1, y1, c, t = 1, only = null) {
    if (t <= 1) {
      const [X0, Y0] = this.fwd(x0, y0);
      const [X1, Y1] = this.fwd(x1, y1);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)) * 1.5));
      for (let i = 0; i <= n; i++) this.put(X0 + ((X1 - X0) * i) / n, Y0 + ((Y1 - Y0) * i) / n, c, only);
      return this;
    }
    const r = t / 2;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const L = dx * dx + dy * dy || 1e-9;
    return this.fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      return (x - x0 - k * dx) ** 2 + (y - y0 - k * dy) ** 2 <= r * r;
    }, c, only);
  }
  // A smooth curve through control points (Bezier), thickness `t` (or a function of 0..1 along it).
  curve(pts, c, t = 1, n = 24, only = null) {
    const p = bez(pts, n);
    for (let i = 0; i + 1 < p.length; i++) {
      const tt = typeof t === 'function' ? t(i / (p.length - 1)) : t;
      const cc = typeof c === 'function' ? c(i / (p.length - 1)) : c;
      this.line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], cc, tt, only);
    }
    return p;
  }
  // An ellipse's edge only.
  ring(cx, cy, rx, ry, c, only = null) {
    const n = Math.ceil((rx + ry) * 5);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      this.dot(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c, only);
    }
    return this;
  }
  // An arc of an ellipse's edge, angles in radians (0 = right, + = down).
  arc(cx, cy, rx, ry, a0, a1, c, only = null) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * (rx + ry) * 0.9));
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      this.dot(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c, only);
    }
    return this;
  }

  // --- whole-picture passes (screen space) ---
  // A one-pixel rim in `c` round everything drawn (not diagonally).
  outline(c, skip = '') {
    const add = [];
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (this.g[y][x] !== '.') continue;
        const n = [this.get(x - 1, y), this.get(x + 1, y), this.get(x, y - 1), this.get(x, y + 1)];
        if (n.some((v) => v !== '.' && !skip.includes(v))) add.push([x, y]);
      }
    }
    for (const [x, y] of add) this.g[y][x] = c;
    return this;
  }
  // Pixels of `from` whose neighbour at (dx, dy) is not in `body` turn `to`: a shaded or lit edge.
  edge(from, to, dx, dy, body = null, depth = 1) {
    const hit = [];
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (!from.includes(this.g[y][x])) continue;
        for (let k = 1; k <= depth; k++) {
          const v = this.get(x + dx * k, y + dy * k);
          if (v === '.' || (body && !body.includes(v))) { hit.push([x, y]); break; }
        }
      }
    }
    for (const [x, y] of hit) this.g[y][x] = to;
    return this;
  }
  swap(from, to) {
    for (const row of this.g) for (let x = 0; x < row.length; x++) if (from.includes(row[x])) row[x] = to;
    return this;
  }
  // Copies string rows in (screen space); '.' is see-through.
  stamp(rows, dx, dy, map = null) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') this.put(dx + i, dy + j, map ? (map[ch] ?? ch) : ch); }));
    return this;
  }
  rows() { return this.g.map((row) => row.join('')); }
}

// Points along a Bezier through `pts` (any number of control points).
export function bez(pts, n = 24) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    let p = pts.map((q) => q.slice());
    while (p.length > 1) p = p.slice(1).map((q, j) => [p[j][0] + (q[0] - p[j][0]) * t, p[j][1] + (q[1] - p[j][1]) * t]);
    out.push(p[0]);
  }
  return out;
}

// A steady random from a number, so speckles land in the same place every frame.
export const hash = (x, y, seed = 0) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

// A damped swing: the angle of something knocked over that rocks back, `k` 0..1 through the clip.
export const settle = (k, turns = 2.5, damp = 3.2) => Math.cos(Math.PI * 2 * turns * k) * Math.exp(-damp * k);

// Rows with pixels that fall: each coloured pixel moves down by `amount` times a steady random
// share (ink running off, snow coming down), the gaps left see-through.
export function run(rows, amount, seed = 3, keep = '') {
  const h = rows.length;
  const w = rows[0].length;
  const out = Array.from({ length: h }, () => Array(w).fill('.'));
  for (let y = h - 1; y >= 0; y--) {
    for (let x = 0; x < w; x++) {
      const c = rows[y][x];
      if (c === '.') continue;
      if (keep.includes(c)) { out[y][x] = c; continue; }
      const ny = Math.round(y + amount * (0.4 + hash(x, y, seed) * 1.2));
      if (ny < h) out[ny][x] = c;
    }
  }
  return out.map((r) => r.join(''));
}
