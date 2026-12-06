// Small helpers shared by chapter 7's monster art (ch7ValleyMonsters.js,
// ch7TownMonsters.js, ch7MountMonsters.js). They work on the string rows every
// sprite uses, or on a Pix from pixKit.js.

// The picture leaned over: the feet stay put and each row above slides
// sideways, the top one by `amount` pixels (a tilt without drawing it again).
export function lean(rows, amount) {
  const h = rows.length;
  const w = rows[0].length;
  return rows.map((row, y) => {
    const dx = Math.round(((h - 1 - y) / (h - 1)) * amount);
    let out = '';
    for (let x = 0; x < w; x++) out += row[x - dx] ?? '.';
    return out;
  });
}

// The picture pressed down toward its feet (`amount` 0 as drawn, 0.5 half as tall).
export function press(rows, amount) {
  const h = rows.length;
  const blank = '.'.repeat(rows[0].length);
  const keep = Math.max(1, Math.round(h * (1 - amount)));
  const out = [];
  for (let y = 0; y < h; y++) {
    const from = y - (h - keep);
    out.push(from < 0 ? blank : rows[Math.min(h - 1, Math.round((from * (h - 1)) / Math.max(1, keep - 1)))]);
  }
  return out;
}

// A fallen cherry petal, two or three pixels, lying at one of four angles.
export function petal(g, x, y, turn = 0, light = 'p', deep = 'P') {
  const shapes = [[[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1]], [[0, 1], [1, 0], [1, 1]], [[0, 0], [1, 0], [0, 1]]];
  shapes[((turn % 4) + 4) % 4].forEach(([dx, dy], i) => g.set(x + dx, y + dy, i === 2 ? deep : light));
  return g;
}

// A ring (an ellipse's edge only).
export function ring(g, cx, cy, rx, ry, c) {
  const n = Math.ceil((rx + ry) * 4);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    g.set(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
  }
  return g;
}

// A simple pair of looks for an eye two pixels square at (x, y):
// 'on' open, 'glare' open under a slanted lid, 'x' crossed, 'glad' a happy
// arc, 'shut' a line. `white`, `dark` and `lid` are palette letters.
export function eye(g, x, y, look, { white = 'e', dark = 'k', lid = 'k', side = 1 } = {}) {
  if (look === 'x') {
    for (const [dx, dy] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) g.set(x + dx - (side > 0 ? 0 : 1), y + dy - 1, dark);
  } else if (look === 'glad') {
    g.set(x, y + 1, dark); g.set(x + 1, y, dark); g.set(x + 2, y + 1, dark);
  } else if (look === 'shut') {
    g.set(x, y + 1, dark); g.set(x + 1, y + 1, dark);
  } else {
    g.rect(x, y, 2, 2, white);
    g.set(x + (side > 0 ? 0 : 1), y + 1, dark);
    g.set(x + (side > 0 ? 0 : 1), y, look === 'wide' ? white : dark);
    if (look === 'glare') { g.set(x + (side > 0 ? 1 : 0), y, lid); g.set(x + (side > 0 ? 0 : 1), y - 1, lid); }
  }
  return g;
}
