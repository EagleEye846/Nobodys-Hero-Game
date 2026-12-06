// NPC IDLE LIFE (draft): people standing about shouldn't be statues. Every
// standing townsperson fidgets now and then, notices you from further off,
// and the ones with a trade do a tiny bit of it.
//
// Nothing is redrawn. Every pose is the character's own picture (whatever
// frame they are showing) cut into three bands, head / body / legs, and slid
// a pixel or two against each other, or the whole picture turned round, the
// way the cutscenes turn people. Blinking is the same trick as blink.js (the
// eyes are found in the picture and turned to fur or skin for a moment).
//
//   fidgets   shift weight, scratch the head, sigh and settle, glance the
//             other way, nod: one every few seconds, never the same twice in a row
//   trade     a sweeper sweeps, a fisher bobs a rod, a mender stitches, a
//             drummer taps, kids hop, a bell-ringer sways (IDLE_TRADES)
//   noticing  they turn to face you when you walk up within NOTICE_RANGE
//             (npcReactions.js does the close-up glance and the talk-turn,
//             and wins when it is active), and look back the way they were
//             a moment after you've gone
//
// Rules it keeps:
//   * only drawn: nobody's footprint or collision moves, so nothing can block a path
//   * it only runs while you are free to walk (the overworld calls
//     updateNpcIdle then); a cutscene, a text box, a shop, anything else
//     pauses it, and a picture not updated for a moment is drawn plain
//   * a cutscene that hides or walks a character takes over: nothing is
//     drawn if they're hidden, or walking (prop.walk moving)
//   * opt out in a room's props with `idle: false`
//   * `idle: 'sweep'` (or any act name below) picks a trade by hand
//   * a prop's own animation is left alone: it only gets posed or turned

export const NOTICE_RANGE = 60;
const NOTICE_HOLD = 1.8;
const STALE_MS = 250;
const GAP = [2.4, 6.5];
const rand = (a, b) => a + Math.random() * (b - a);
const now = () => performance.now();

// Things in the people lists that are not people (a chair, a nest, a stall).
const NOT_A_PERSON = /(sleeper|chair|post|tin|nest|stove|shelf|pole|hammock|cradle|molehill|pile|table|pigeonhole|forge|stall|duck|lamp|stand|hatch|bell$|rumbold|bother|slowly|wade|gull)/;

// Trades by the look of the picture: [pattern, act].
export const IDLE_TRADES = [
  [/sweeper/, 'sweep'],
  [/fisher/, 'bob'],
  [/mender|knit|tansy/, 'stitch'],
  [/drummer/, 'tap'],
  [/kid|pup|otter/, 'hop'],
  [/herald_bell|glowworm/, 'sway'],
];

const ease = (k) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 2;
// 0 -> 1 over [a, a+rise], holds until b, then 1 -> 0 over fall.
const hump = (t, a, rise, b, fall) => (t < a ? 0 : t < a + rise ? ease((t - a) / rise) : t < b ? 1 : t < b + fall ? 1 - ease((t - b) / fall) : 0);

// Each act: how long it takes, and where the head and body are `t` seconds in.
// head/body are [dx, dy] in pixels; `lift` raises everything; `flip` turns the picture.
export const ACTS = {
  shift: { len: 1.8, at: (t) => { const k = Math.round(hump(t, 0.2, 0.3, 1.2, 0.3)); return { head: [k, 0], body: [k, 0] }; } },
  scratch: { len: 1.1, at: (t) => { const on = t > 0.15 && t < 0.95; return { head: [on && Math.floor((t - 0.15) / 0.13) % 2 === 0 ? 1 : 0, on ? 1 : 0], body: [0, 0] }; } },
  sigh: { len: 2.0, at: (t) => ({ head: [0, Math.round(hump(t, 1.2, 0.2, 1.5, 0.3)) - Math.round(hump(t, 0.1, 0.5, 0.8, 0.3))], body: [0, 0] }) },
  nod: { len: 1.0, at: (t) => ({ head: [0, Math.round(hump(t, 0.1, 0.15, 0.4, 0.2))], body: [0, 0] }) },
  glance: { len: 1.9, at: (t) => ({ flip: t > 0.3 && t < 1.5 }) },
  sweep: { len: 3.2, at: (t) => { const s = Math.sin(t * 7); const on = t > 0.2 && t < 3.0; return { head: [on ? Math.round(s * 0.7) : 0, 0], body: [on ? Math.round(s * 1.3) : 0, 0] }; } },
  bob: { len: 3.4, at: (t) => { const lean = hump(t, 0.2, 0.5, 1.8, 0.4); const dip = hump(t, 2.0, 0.08, 2.15, 0.25); return { head: [-Math.round(lean) + Math.round(dip * 2), Math.round(dip)], body: [-Math.round(lean * 0.6) + Math.round(dip), 0] }; } },
  stitch: { len: 3.2, at: (t) => { const on = hump(t, 0.2, 0.3, 2.7, 0.3); return { head: [0, Math.round(on)], body: [on > 0.5 && Math.floor(t / 0.4) % 2 ? 1 : 0, 0] }; } },
  tap: { len: 2.4, at: (t) => { const on = t > 0.2 && t < 2.2 && (t * 3.3) % 1 < 0.3; return { head: [0, on ? 1 : 0], body: [0, on ? 1 : 0] }; } },
  hop: { len: 1.3, at: (t) => ({ lift: t < 1 ? Math.round(Math.max(0, Math.sin(t * 6.3)) * 2) : 0 }) },
  sway: { len: 3.0, at: (t) => { const s = Math.round(Math.sin(t * 2.1) * 0.9); return { head: [s, 0], body: [s, 0] }; } },
};
const PLAIN = ['shift', 'scratch', 'sigh', 'glance', 'nod'];

function tradeOf(prop) {
  if (typeof prop.idle === 'string' && ACTS[prop.idle]) return prop.idle;
  for (const [re, act] of IDLE_TRADES) if (re.test(prop.baseLook ?? '')) return act;
  return null;
}

// Who fidgets: a one-tile, small, standing person (not a chair or a stall), not opted out.
export function livelyPerson(prop) {
  return Boolean(
    (prop.npc || prop.shop) && prop.idle !== false && !prop.hidden && !prop.stroll && !prop.member && !prop.cast &&
    prop.width === 16 && (prop.sprite?.width ?? 99) <= 24 && (prop.sprite?.height ?? 99) <= 34 &&
    !NOT_A_PERSON.test(prop.baseLook ?? ''),
  );
}

function lifeOf(prop) {
  return (prop.idleLife ??= {
    clock: Math.random() * 3, next: rand(...GAP), act: null, t: 0, last: null,
    face: null, hold: 0, stamp: 0, blinkAt: rand(1.5, 4), shut: false,
  });
}

// Called each frame the hero is free to walk about (OverworldScene.update).
export function updateNpcIdle(scene, dt) {
  const player = scene.player;
  for (const prop of scene.room.props) {
    if (!livelyPerson(prop)) continue;
    const life = lifeOf(prop);
    life.stamp = now();
    life.clock += dt;
    // A cutscene has them: let go of anything half done.
    if (prop.walk && !prop.walk.still) { life.act = null; continue; }
    // Noticing you.
    if (player && !player.hidden) {
      const dx = player.x - (prop.x + prop.width / 2);
      const d = Math.hypot(dx, player.y - (prop.y + 16));
      if (d < NOTICE_RANGE && player.moving && Math.abs(dx) > 3) {
        life.face = dx < 0 ? 'left' : 'right';
        life.hold = NOTICE_HOLD;
        life.act = null;
      }
    }
    if (life.hold > 0) {
      life.hold -= dt;
      if (life.hold <= 0) { life.face = null; life.next = life.clock + rand(1.2, 2.5); }
    }
    // Blinking (only pictures with eyes change, see eyesShut).
    if (life.clock >= life.blinkAt) {
      life.shut = life.clock < life.blinkAt + 0.11;
      if (!life.shut) life.blinkAt = life.clock + rand(2.6, 5.6);
    }
    // Fidgets and trades.
    if (life.act) {
      life.t += dt;
      if (life.t >= ACTS[life.act].len) { life.act = null; life.next = life.clock + rand(...GAP); }
    } else if (life.hold <= 0 && life.clock >= life.next) {
      const trade = tradeOf(prop);
      let pick = trade && Math.random() < 0.45 ? trade : PLAIN[Math.floor(Math.random() * PLAIN.length)];
      if (pick === life.last) pick = PLAIN[Math.floor(Math.random() * PLAIN.length)];
      life.act = pick;
      life.last = pick;
      life.t = 0;
    }
  }
}

// What to draw for `prop` this frame: null (plain), or { flip, frame, head, body, lift, posed }
// (`frame` is the eyes-shut copy while blinking).
export function npcIdleLook(prop, frame) {
  const life = prop.idleLife;
  if (!life || now() - life.stamp > STALE_MS || !livelyPerson(prop) || (prop.walk && !prop.walk.still)) return null;
  const out = { name: prop.baseLook, flip: false, frame: null, head: [0, 0], body: [0, 0], lift: 0, posed: false };
  if (!prop.walk && life.face) out.flip = life.face === 'left';
  if (life.act) {
    const a = ACTS[life.act].at(life.t);
    if (a.head) out.head = a.head;
    if (a.body) out.body = a.body;
    if (a.lift) out.lift = a.lift;
    if (a.flip && !life.face && !prop.walk) out.flip = true;
  }
  if (life.shut) out.frame = eyesShut(frame);
  out.posed = Boolean(out.head[0] || out.head[1] || out.body[0] || out.body[1] || out.lift);
  return out.posed || out.flip || out.frame || life.face ? out : null;
}

// Draws `frame` in three bands (head, body, legs) with the offsets in `look`.
export function drawPosed(ctx, frame, x, y, look) {
  const { width: w, height: h } = frame;
  const hh = Math.max(4, Math.round(h * 0.34));
  const bh = Math.max(hh + 2, Math.round(h * 0.68));
  const [hx, hy] = look.head;
  const [bx, by] = look.body;
  const top = y - look.lift;
  ctx.drawImage(frame, 0, bh, w, h - bh, x, top + bh, w, h - bh);
  ctx.drawImage(frame, 0, hh, w, bh - hh, x + bx, top + hh + by, w, bh - hh);
  // A head raised leaves a gap at the neck: the neck row, stretched, fills it.
  if (hy < 0) ctx.drawImage(frame, 0, hh, w, 1, x + bx, top + hh + by + hy, w, -hy);
  // The head: only the columns the head itself spans move; a broom handle or a
  // rod held up beside it stays where it is (found from the top row of the picture).
  const [c0, c1] = headSpan(frame, hh, look.name);
  if (hx || hy || by) {
    if (c0 > 0) ctx.drawImage(frame, 0, 0, c0, hh, x, top + by * 0, c0, hh);
    if (c1 < w) ctx.drawImage(frame, c1, 0, w - c1, hh, x + c1, top + by * 0, w - c1, hh);
  }
  ctx.drawImage(frame, c0, 0, c1 - c0, hh, x + c0 + hx, top + hy + by, c1 - c0, hh);
}

// Columns that stay put when the head moves: a broom handle or rod held up
// beside the head. By picture name, [from, to). (A table, because a held
// thing touches the head's outline and can't be told apart from it by pixels.)
export const HELD_COLUMNS = {
  st_sweeper: [13, 16],
};
function headSpan(frame, hh, name) {
  const held = HELD_COLUMNS[name];
  if (!held) return [0, frame.width];
  return held[0] > frame.width / 2 ? [0, held[0]] : [held[1], frame.width];
}

// ---- Blinking, for any face: a dark pixel with the same face colour left, right
// and above it is an eye. The copy has each one turned to that colour (the lowest
// of a tall eye a shade darker, the lid). Pictures without eyes have no copy.
const copies = new WeakMap();
export function eyesShut(image) {
  if (!image) return null;
  if (copies.has(image)) return copies.get(image);
  let copy = null;
  try {
    const { width: w, height: h } = image;
    const src = document.createElement('canvas');
    src.width = w;
    src.height = h;
    const sctx = src.getContext('2d');
    sctx.drawImage(image, 0, 0);
    const px = sctx.getImageData(0, 0, w, h);
    const d = px.data;
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h || d[(y * w + x) * 4 + 3] < 200 ? -1
      : (d[(y * w + x) * 4] << 16) | (d[(y * w + x) * 4 + 1] << 8) | d[(y * w + x) * 4 + 2]);
    const dark = (c) => c >= 0 && ((c >> 16) & 255) + ((c >> 8) & 255) + (c & 255) < 150;
    const eyes = [];
    for (let y = 1; y < Math.ceil(h * 0.55); y++) {
      for (let x = 1; x < w - 1; x++) {
        const c = at(x, y);
        const f = at(x - 1, y);
        if (dark(c) && f >= 0 && !dark(f) && f === at(x + 1, y) && f === at(x, y - 1)) eyes.push([x, y, f]);
      }
    }
    // One to four eyes is a face; more is a pattern (stripes, buttons).
    if (eyes.length && eyes.length <= 4) {
      for (const [x, y, f] of eyes) {
        const lid = !eyes.some(([ex, ey]) => ex === x && ey === y + 1);
        const k = lid ? 0.78 : 1;
        const i = (y * w + x) * 4;
        d[i] = Math.round(((f >> 16) & 255) * k);
        d[i + 1] = Math.round(((f >> 8) & 255) * k);
        d[i + 2] = Math.round((f & 255) * k);
      }
      sctx.putImageData(px, 0, 0);
      copy = src;
    }
  } catch {
    copy = null;
  }
  copies.set(image, copy);
  return copy;
}
