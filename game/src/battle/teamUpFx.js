// GRAFT team-ups: how they look (draft, 6 Dec 2026; chunk A of notes/docs/skills-ch7-wave2.md).
//
// The name card (full the first time a team-up is used in a battle, a quick one after), and one combined
// animation per team-up. Nothing here changes a number: src/battle/teamUps.js runs the moves and says when each
// hit lands; this only draws, and plays the odd sound.
//
// The party are drawn from their real battle rigs (src/battle/partyMoves.js: the same body, arm and weapon as
// every FIGHT and spell), at their normal size, posed and moved here frame by frame. While a team-up plays, the
// members in it are `offstage` (battleScene.js's drawParty skips them) and drawn by these animations instead.
//
// An animation is { length, beats, uses, actors, back, front, events }:
//   length(A)   seconds, or a number
//   beats(A)    when each wave of hits lands (teamUps.js lands wave i at beats[i])
//   uses        who it moves (they're taken off the stage's own drawing while it plays)
//   actors(A,t) the members to draw at time t: [{ member, x, y, pose, rot, flip, alpha, pivot }] (feet at x, y).
//               Each is drawn again a moment earlier, faint, when it's moving fast (afterimages).
//   back / front(ctx, A, t)  props behind / in front of them
//   events      [[time, fn(A)]], each run once as the time passes (sounds, sparks)
// A is { scene, cast, foe, foes, waves, home, m (members by id), twist }.

import { UI_SCALE as S, UI_WIDTH, UI_HEIGHT } from '../config.js';
import { drawText, textWidth } from '../ui/text.js';
import { sfx } from '../audio/music.js';
import { makeSprite } from '../engine/sprite.js';
// (round four, 13 Dec 2026) The hero's own weapon in every team-up: its drawing, and each family's swing.
import { weaponArt as lookArt } from './weaponLook.js';
import { teamSwing, teamRun } from './weaponMoves.js';
import { ARROW } from '../data/art/battleWeapons.js';
import { crestSprite, TIP_COLORS, GRAFT_GOLD, BIRD_FRAMES, BIRD_PALETTE, PARCEL, PARCEL_PALETTE, ACORN, ACORN_PALETTE, propSprite } from '../data/art/graftCrest.js';

const SC = 2; // the sprites' scale on the stage
// partyMoves.js's canvas: its size and where the feet go on it (sprite pixels).
const AX = 48;
const AY = 70;
const CW = 96;
const CH = 84;
const FLOOR = 160;
const TAU = Math.PI * 2;

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const easeOut = (t) => 1 - (1 - clamp01(t)) ** 3;
const easeIn = (t) => clamp01(t) ** 2;
const easeInOut = (t) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};
const mix = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
// A hop from a to b, `height` high at its top.
const arc = (a, b, t, height) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) - Math.sin(clamp01(t) * Math.PI) * height });
// A little bounce in a run.
const stride = (t) => -Math.round(Math.abs(Math.sin(t * 22)) * 2);

// ---------------------------------------------------------------- drawing the party

const tall = (member) => member.sprite.height * SC;

// One member, feet at (x, y): posed (`pose`, partyMoves.js's own pose shape) or as the stage would draw them.
// `rot` turns them about a point `pivot` of the way up their body (0 feet, 0.5 middle); `flip` faces them left.
export function body(ctx, scene, member, x, y, { pose = null, rot = 0, flip = false, alpha = 1, pivot = 0.5 } = {}) {
  if (!member) return;
  const moves = scene.moves;
  const key = moves.rigKey(scene, member);
  ctx.save();
  ctx.globalAlpha *= alpha;
  const h = tall(member);
  if (rot) {
    const py = y - h * pivot;
    ctx.translate(x, py);
    ctx.rotate(rot);
    ctx.translate(-x, -py);
  }
  if (flip) {
    ctx.translate(x, 0);
    ctx.scale(-1, 1);
    ctx.translate(-x, 0);
  }
  if (!key || member.hurt) {
    const w = member.sprite.width * SC;
    ctx.drawImage(member.sprite, Math.round(x - w / 2), Math.round(y - h), w, h);
  } else if (pose) {
    // (round four) The hero's pose as his weapon's family holds it (a shield upright, a bow upright...).
    moves.compose(scene, member, key, moves.teamPose(scene, member, pose));
    ctx.drawImage(moves.canvas, Math.round(x - AX * SC), Math.round(y - AY * SC), CW * SC, CH * SC);
  } else {
    moves.drawMember(ctx, scene, member, Math.max(0, scene.party.indexOf(member)), Math.round(x), Math.round(y));
  }
  ctx.restore();
}

// Poses, in partyMoves.js's terms: angles are radians from straight up, more is further forward (at the enemies).
const kindOf = (scene, member) => scene.moves.weaponFor(scene, member);
export const P = {
  // Weapon in hand at `angle`, the arm at `arm` (or the same).
  hold: (scene, member, angle, arm = angle, extra = {}) => ({ weapon: scene.moves.hold(extra.kind ?? kindOf(scene, member), angle, arm, extra.reach ?? 1), ...extra }),
  // A run: leaning in, weapon low and forward.
  // (round four) The hero carries his weapon as he does standing (a hammer on his shoulder, a bow low...); a sword forward.
  run: (scene, member, t) => {
    const own = member === scene.hero ? teamRun(scene.moves.styleOf(scene, member), kindOf(scene, member)) : null;
    return { lean: 1, dy: stride(t), own: Boolean(own), weapon: own ?? scene.moves.hold(kindOf(scene, member), member === scene.hero ? 1.1 : 0.9, 1.3, 1) };
  },
  // A swing that's `p` of the way through (0 wound up behind, 1 follow-through), with its smear.
  swing: (scene, member, p, { big = true, colors = null } = {}) => {
    const kind = kindOf(scene, member);
    const angle = lerp(-2.3, 2.3, easeOut(p));
    const smears = { sword: ['#ffffff', '#bfe8ff', '#4fe3d0'], star: ['#ffffff', '#fff2a0', '#9ad8ff'], umbrella: ['#ffffff', '#d8f0fa', '#9a7ad8'], axe: ['#ffffff', '#ffd2a0', '#e0662c'] };
    // (round four) The hero's weapon's own blow in the same time: a hammer brought down, a spear thrust,
    // a shield bash, a punch, an arrow loosed. Blades, axes, staffs and the rest keep the cut.
    if (member === scene.hero) {
      const own = teamSwing(scene.moves.styleOf(scene, member), kind, p, colors ?? smears.sword, big);
      if (own) return { ...own, own: true };
    }
    return {
      lean: p > 0.2 ? 1 : 0, crouch: p > 0.5 ? 1 : 0,
      weapon: scene.moves.hold(kind, angle, lerp(-0.4, 2.1, easeOut(p)), 1),
      smear: p > 0.05 && p < 0.98 ? { from: -2.3, to: angle, colors: colors ?? smears[kind] ?? smears.sword, alpha: 1 - seg(p, 0.7, 1), big } : null,
    };
  },
  // Arm out with nothing in the hand (the weapon put down, thrown, or held by a prop drawn here).
  reach: (angle, arm = angle, extra = {}) => ({ arm: { angle, arm, reach: extra.reach ?? 1 }, bare: true, ...extra }),
  bare: (extra = {}) => ({ bare: true, ...extra }),
};

// ---------------------------------------------------------------- props

const sprites = {};
// (round four) Any weapon's drawing: the old kit's or a family's in its own colours (weaponLook.js).
const weaponArt = (kind) => (sprites[`w:${kind}`] ??= makeSprite(lookArt(kind).rows, lookArt(kind).palette));

// A weapon on its own (thrown, planted), its grip at (x, y), turned `angle` (0 = point up).
function weapon(ctx, kind, x, y, angle, scale = SC) {
  const art = lookArt(kind);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);
  ctx.drawImage(weaponArt(kind), -art.grip.x * scale, -art.grip.y * scale, art.rows[0].length * scale, art.rows.length * scale);
  ctx.restore();
}

// (round four) Ves's or Bramble's own piece for an old kit name ('umbrella', 'umbrellaOpen', 'axe').
function vesKind(scene, kind) {
  const ves = scene.party.find((p) => p.id === 'vesper');
  return ves ? scene.moves.realKind(scene.moves.lookOf(scene, ves), kind) : kind;
}

// (round four) An arrow in flight, its tip along `angle` (radians, 0 = to the right), with a streak behind.
function drawArrow(ctx, at, angle) {
  const sprite = sprites.arrow ??= makeSprite(ARROW.rows, ARROW.palette);
  ctx.save();
  ctx.translate(Math.round(at.x), Math.round(at.y));
  ctx.rotate(angle);
  ctx.globalAlpha *= 0.5;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-sprite.width * SC - 14, -1, 12, 2);
  ctx.globalAlpha /= 0.5;
  ctx.drawImage(sprite, -sprite.width * SC, -sprite.height * SC / 2, sprite.width * SC, sprite.height * SC);
  ctx.restore();
}

function prop(ctx, rows, palette, x, y, { scale = SC, rot = 0, alpha = 1, flip = false } = {}) {
  const sprite = propSprite(rows, palette);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(Math.round(x), Math.round(y));
  if (rot) ctx.rotate(rot);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(sprite, -sprite.width * scale / 2, -sprite.height * scale / 2, sprite.width * scale, sprite.height * scale);
  ctx.restore();
}

const px = (ctx, x, y, color, size = SC) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), size, size);
};

// A petal: two squares that tumble.
function petal(ctx, x, y, t, i = 0, colors = ['#ffd6e4', '#ff9ec0', '#ff7aa8']) {
  const flip = Math.floor(t * 9 + i) % 2;
  px(ctx, x, y, colors[i % colors.length]);
  px(ctx, x + (flip ? SC : 0), y + (flip ? 0 : SC), colors[(i + 1) % colors.length]);
}

// A star: a plus with a white heart.
function star(ctx, x, y, size = 2, color = '#ffe14d') {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x - size * 1.5), Math.round(y - size / 2), size * 3, size);
  ctx.fillRect(Math.round(x - size / 2), Math.round(y - size * 1.5), size, size * 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
}

// A zigzag of lightning from a to b.
function bolt(ctx, a, b, seed, { color = '#fff2a0', core = '#ffffff', width = 2 } = {}) {
  const n = 7;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const wob = i === 0 || i === n ? 0 : (Math.sin(seed * 13.1 + i * 7.7) * 7);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    pts.push({ x: a.x + dx * t + (-dy / len) * wob, y: a.y + dy * t + (dx / len) * wob });
  }
  ctx.save();
  ctx.lineJoin = 'miter';
  for (const [c, w] of [[color, width + 2], [core, width - 1 || 1]]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.stroke();
  }
  ctx.restore();
}

// The crosscut saw, its two handles at a and b, the blade's teeth down.
function saw(ctx, a, b, shift) {
  const y = Math.round((a.y + b.y) / 2);
  const x0 = Math.round(Math.min(a.x, b.x));
  const x1 = Math.round(Math.max(a.x, b.x));
  ctx.fillStyle = '#1a1420';
  ctx.fillRect(x0 + 4, y - 4, x1 - x0 - 8, 9);
  ctx.fillStyle = '#c8d0dc';
  ctx.fillRect(x0 + 5, y - 3, x1 - x0 - 10, 5);
  ctx.fillStyle = '#eef2f8';
  ctx.fillRect(x0 + 5, y - 3, x1 - x0 - 10, 1);
  // Teeth, sliding with the stroke.
  ctx.fillStyle = '#8a92a6';
  for (let x = x0 + 6 + (((Math.round(shift) % 4) + 4) % 4); x < x1 - 6; x += 4) ctx.fillRect(x, y + 2, 2, 2);
  // The handles, upright wooden pegs.
  for (const hx of [x0, x1]) {
    ctx.fillStyle = '#1a1420';
    ctx.fillRect(hx - 3, y - 9, 6, 15);
    ctx.fillStyle = '#a8743e';
    ctx.fillRect(hx - 2, y - 8, 4, 13);
    ctx.fillStyle = '#6a4422';
    ctx.fillRect(hx + 1, y - 8, 1, 13);
  }
}

// An open umbrella's canopy, wide, its middle at (x, y), the dome up (or down with `under`: the underside).
function canopy(ctx, x, y, w, { under = false, stars = false, t = 0, alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  const h = Math.round(w * 0.42);
  const rows = Math.max(2, Math.round(h / SC));
  for (let r = 0; r < rows; r++) {
    const k = under ? 1 - r / rows : r / rows;
    const half = Math.round((w / 2) * Math.sqrt(1 - (1 - k) ** 2) / SC) * SC;
    const yy = Math.round(y - (under ? -r : rows - r) * SC);
    ctx.fillStyle = '#1a0f1c';
    ctx.fillRect(Math.round(x - half - SC), yy, half * 2 + SC * 2, SC);
    ctx.fillStyle = under ? (r % 2 ? '#1c1540' : '#241c52') : r < 2 ? '#a8608a' : r % 3 === 0 ? '#5a2846' : '#7a3a5e';
    ctx.fillRect(Math.round(x - half), yy, half * 2, SC);
  }
  // The ribs' points along the rim.
  ctx.fillStyle = '#1a0f1c';
  for (let i = -2; i <= 2; i++) ctx.fillRect(Math.round(x + i * w / 5 - 1), Math.round(y), SC, SC);
  if (stars) {
    for (let i = 0; i < 9; i++) {
      const sx = x + (((i * 37) % 17) / 17 - 0.5) * w * 0.8;
      const sy = y + (under ? 1 : -1) * (2 + ((i * 11) % 7) * h / 9);
      if (Math.sin(t * 6 + i * 2) > -0.3) px(ctx, sx, sy, i % 3 ? '#ffe14d' : '#ffffff', i % 4 ? 1 : 2);
    }
  }
  ctx.restore();
}

// A snowball of radius r, rolling (spin turns its markings).
function snowball(ctx, x, y, r, spin) {
  r = Math.round(r);
  for (let dy = -r; dy <= r; dy += 1) {
    const half = Math.round(Math.sqrt(Math.max(0, r * r - dy * dy)));
    ctx.fillStyle = '#1a2030';
    ctx.fillRect(Math.round(x - half - 1), Math.round(y + dy), half * 2 + 2, 1);
  }
  for (let dy = -r + 1; dy <= r - 1; dy += 1) {
    const half = Math.round(Math.sqrt(Math.max(0, (r - 1) ** 2 - dy * dy)));
    ctx.fillStyle = dy > r * 0.35 ? '#a8c8e8' : dy > -r * 0.2 ? '#dceefa' : '#ffffff';
    ctx.fillRect(Math.round(x - half), Math.round(y + dy), half * 2, 1);
  }
  ctx.fillStyle = '#b8d4ee';
  for (let i = 0; i < 4; i++) {
    const a = spin + i * TAU / 4;
    ctx.fillRect(Math.round(x + Math.cos(a) * r * 0.55), Math.round(y + Math.sin(a) * r * 0.55), 2, 2);
  }
}

// A rainbow arc over the stage.
function rainbow(ctx, cx, cy, r, alpha) {
  const bands = ['#ff5470', '#ff8c1a', '#ffe14d', '#3ee08f', '#5fb8ff', '#9a7ad8'];
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.lineWidth = 3;
  bands.forEach((color, i) => {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r - i * 3, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  });
  ctx.restore();
}

// The pale-blue slingshot pellet, the sword's light in it.
function pellet(ctx, x, y, t) {
  px(ctx, x - 2, y - 2, '#9ad8ff', 4);
  px(ctx, x - 1, y - 1, '#ffffff', 2);
  if (Math.sin(t * 30) > 0) star(ctx, x, y, 1, '#bfe8ff');
}

// A slingshot in Bramble's hand: the Y and its band.
function slingshot(ctx, x, y, pull) {
  ctx.fillStyle = '#1a1020';
  ctx.fillRect(x - 1, y - 2, 4, 10);
  ctx.fillRect(x - 4, y - 8, 4, 8);
  ctx.fillRect(x + 2, y - 8, 4, 8);
  ctx.fillStyle = '#8a5a32';
  ctx.fillRect(x, y - 1, 2, 8);
  ctx.fillRect(x - 3, y - 7, 2, 7);
  ctx.fillRect(x + 3, y - 7, 2, 7);
  ctx.strokeStyle = '#c84a3a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - 2, y - 7);
  ctx.lineTo(x + 1 - pull, y - 5);
  ctx.lineTo(x + 4, y - 7);
  ctx.stroke();
}

// The bush the hero and Bramble hide in (the same one as Bramble's HIDE).
function bush(ctx, scene, x, y, alpha = 1) {
  const sprite = scene.moves.bushSprite();
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.drawImage(sprite, Math.round(x - sprite.width), Math.round(y - sprite.height * SC), sprite.width * SC, sprite.height * SC);
  ctx.restore();
}

// Just a member's head (the top of their sprite), peeking out of something at (x, y).
function head(ctx, member, x, y, rows = 9, flip = false) {
  const sprite = member.sprite;
  ctx.save();
  if (flip) {
    ctx.translate(Math.round(x), 0);
    ctx.scale(-1, 1);
    ctx.translate(-Math.round(x), 0);
  }
  ctx.drawImage(sprite, 0, 0, sprite.width, rows, Math.round(x - sprite.width), Math.round(y - rows * SC), sprite.width * SC, rows * SC);
  ctx.restore();
}

// A wooden A-frame with a log hung from it on two ropes (Ring Out), the log swung `swing` radians.
function logRig(ctx, x, y, swing, alpha) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  const top = y - 62;
  const legs = [[x - 30, y], [x - 22, top], [x + 22, top], [x + 30, y]];
  ctx.strokeStyle = '#1a1020';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(legs[0][0], legs[0][1]);
  ctx.lineTo(legs[1][0], legs[1][1]);
  ctx.moveTo(legs[3][0], legs[3][1]);
  ctx.lineTo(legs[2][0], legs[2][1]);
  ctx.moveTo(x - 26, top);
  ctx.lineTo(x + 26, top);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a32';
  ctx.lineWidth = 3;
  ctx.stroke();
  // The log, on its ropes, swinging about the crossbar.
  const len = 40;
  const lx = x + Math.sin(swing) * len;
  const ly = top + Math.cos(swing) * len;
  ctx.strokeStyle = '#d8c8a0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - 14, top);
  ctx.lineTo(lx - 14, ly - 5);
  ctx.moveTo(x + 14, top);
  ctx.lineTo(lx + 14, ly - 5);
  ctx.stroke();
  ctx.fillStyle = '#1a1020';
  ctx.fillRect(Math.round(lx - 24), Math.round(ly - 7), 48, 14);
  ctx.fillStyle = '#8a5a32';
  ctx.fillRect(Math.round(lx - 23), Math.round(ly - 6), 46, 12);
  ctx.fillStyle = '#a8743e';
  ctx.fillRect(Math.round(lx - 23), Math.round(ly - 6), 46, 3);
  ctx.fillStyle = '#c89a5e';
  ctx.fillRect(Math.round(lx + 19), Math.round(ly - 5), 3, 10);
  ctx.restore();
  return { x: lx, y: ly };
}

// ---------------------------------------------------------------- places

const feetOf = (scene, member) => scene.memberFeet(member);
const foeFeet = (foe) => Math.min(FLOOR - 4, foe.pos.y + foe.sprite.height * SC);
// Where one stands to hit it: just in front of it, on the ground.
const before = (foe, gap = 8) => ({ x: Math.max(96, foe.pos.x - gap), y: Math.max(96, foeFeet(foe)) });
const middleOf = (foes) => (foes.length
  ? { x: foes.reduce((s, f) => s + f.center.x, 0) / foes.length, y: foes.reduce((s, f) => s + f.center.y, 0) / foes.length }
  : { x: 230, y: 90 });

// The hit on a foe: a spray in the team-up's colours, a ring, a shake.
function impact(A, foe, colors = ['#ffffff', GRAFT_GOLD], { big = false, kind = 'slash' } = {}) {
  if (!foe) return;
  const { scene } = A;
  scene.fx.add('slash', { ...foe.center, colors });
  scene.bits.ring(foe.center.x, foe.center.y, { speed: big ? 170 : 110, color: colors[1] ?? '#ffffff', width: big ? 3 : 2 });
  scene.bits.scatter(foe.center.x, foe.center.y, big ? 16 : 9, colors, { speed: big ? 130 : 90 });
  if (kind === 'chop') for (let i = 0; i < 5; i++) scene.bits.chip(foe.center.x, foe.center.y, { vx: 40 + Math.random() * 60, vy: -60 - Math.random() * 60, floor: foeFeet(foe) });
  scene.shake = big ? 0.5 : 0.25;
}

// (draft, 8 Dec 2026) Wind: short pale streaks blowing from `from` to `to` in a band `band` tall, `k` (0-1) how much.
function gustStreaks(ctx, from, to, t, k, band = 24, color = '#d8f0fa') {
  if (k <= 0) return;
  const n = Math.round(6 + 18 * k);
  const len = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const ux = (to.x - from.x) / len;
  const uy = (to.y - from.y) / len;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const along = ((t * (1.6 + (i % 4) * 0.3)) + i * 0.137) % 1;
    const off = (((i * 37) % 23) / 23 - 0.5) * band;
    const x = from.x + ux * len * along - uy * off;
    const y = from.y + uy * len * along + ux * off;
    ctx.globalAlpha = k * (0.35 + 0.5 * Math.sin(along * Math.PI));
    ctx.fillStyle = i % 4 ? color : '#ffffff';
    const l = 4 + (i % 3) * 3;
    ctx.fillRect(Math.round(x - ux * l), Math.round(y), Math.max(1, Math.round(Math.abs(ux) * l)), 1);
  }
  ctx.restore();
}

// The wind getting up behind the hero while you wait for the full gale (Blown Away's gauge).
export function drawGustWind(ctx, scene, k, t) {
  const hero = scene.hero;
  const ves = scene.party.find((member) => member.id === 'vesper');
  if (!hero || hero.offstage) return;
  const at = scene.memberFeet(hero);
  const from = ves ? scene.memberFeet(ves) : { x: at.x - 30, y: at.y };
  gustStreaks(ctx, { x: Math.min(from.x, at.x) - 14, y: at.y - 18 }, { x: at.x + 34, y: at.y - 18 }, t, 0.15 + 0.85 * k, 30);
}

// ---------------------------------------------------------------- the animations

const TEAM_COLORS = (ids) => ids.map((id) => TIP_COLORS[id]);

export const ANIMS = {
  // Ves plants the umbrella like a pole; the hero runs up it and comes down sword-first; petals ring out.
  vault: {
    uses: ['hero', 'vesper'],
    length: (A) => (A.waves.length > 1 ? 2.75 : 2.3),
    beats: (A) => (A.waves.length > 1 ? [1.42, 1.85] : [1.42]),
    setup(A) {
      const h = A.home.hero;
      const f = before(A.foe, 14);
      A.pole = { x: Math.round(lerp(h.x, f.x, 0.5)), y: h.y };
      A.top = { x: A.pole.x, y: A.pole.y - 34 };
      A.over = { x: A.foe.center.x - 4, y: A.foe.pos.y - 26 };
      A.land = { x: A.foe.center.x - 4, y: Math.min(FLOOR - 2, A.foe.center.y + 16) };
      A.second = A.waves[1] ? (A.waves[1].foe ?? null) : null;
    },
    actors(A, t) {
      const { scene, m, home } = A;
      const out = [];
      // Ves: out to the pole, plants it, holds it steady, pulls it up and goes home.
      const vesAt = t < 0.35 ? mix(home.vesper, { x: A.pole.x - 10, y: A.pole.y }, easeInOut(t / 0.35))
        : t < 1.6 ? { x: A.pole.x - 10, y: A.pole.y }
          : mix({ x: A.pole.x - 10, y: A.pole.y }, home.vesper, easeInOut(seg(t, 1.6, 2.1)));
      const planted = t >= 0.35 && t < 1.55;
      out.push({ member: m.vesper, ...vesAt, pose: planted ? P.reach(1.25, 1.25, { lean: t < 1.45 ? 1 : 0 }) : t < 0.35 ? P.run(scene, m.vesper, t) : null });
      // The hero.
      let hero;
      if (t < 0.15) hero = { ...home.hero, pose: P.hold(scene, m.hero, 0.9, 1.4, { crouch: 1 }) };
      else if (t < 0.6) hero = { ...mix(home.hero, { x: A.pole.x - 3, y: A.pole.y }, easeIn(seg(t, 0.15, 0.6))), pose: P.run(scene, m.hero, t) };
      else if (t < 0.82) {
        const p = seg(t, 0.6, 0.82);
        hero = { x: A.pole.x - 3 + p * 4, y: lerp(A.pole.y, A.top.y, easeOut(p)), pose: { ...P.run(scene, m.hero, t * 1.3), lean: 1 }, rot: -0.25 };
      } else if (t < 1.3) {
        const p = seg(t, 0.82, 1.3);
        const at = arc(A.top, A.over, easeOut(p), 26);
        hero = { ...at, rot: easeInOut(p) * TAU, pose: P.hold(scene, m.hero, lerp(0.5, Math.PI, p), lerp(1.5, 2.9, p), { crouch: 1 }) };
      } else if (t < 1.42) {
        const p = seg(t, 1.3, 1.42);
        hero = { x: A.over.x, y: lerp(A.over.y, A.land.y, easeIn(p)), pose: { weapon: scene.moves.hold(kindOf(scene, m.hero), Math.PI, 3.0, 1), smear: { from: 2.2, to: Math.PI, colors: ['#ffffff', '#ff9ec0', '#4fe3d0'], alpha: 1, big: true }, crouch: 1 } };
      } else {
        const second = A.second && A.second !== A.foe;
        const back = second ? 1.95 : 1.7;
        if (second && t < 1.85) {
          const p = seg(t, 1.5, 1.85);
          const to = { x: A.second.center.x - 4, y: Math.min(FLOOR - 2, A.second.center.y + 16) };
          hero = { ...arc(A.land, to, easeInOut(p), 22), rot: p < 1 ? p * TAU * 0.5 : 0, pose: P.hold(scene, m.hero, lerp(1.5, Math.PI, p), 2.6) };
        } else if (t < back) hero = { ...(second ? { x: A.second.center.x - 4, y: Math.min(FLOOR - 2, A.second.center.y + 16) } : A.land), pose: P.hold(scene, m.hero, 2.4, 2.4, { crouch: 2 }) };
        else {
          const from = second ? { x: A.second.center.x - 4, y: Math.min(FLOOR - 2, A.second.center.y + 16) } : A.land;
          hero = { ...arc(from, home.hero, easeInOut(seg(t, back, back + 0.55)), 24), pose: P.hold(scene, m.hero, 0.6, 1.8) };
        }
      }
      out.push({ member: m.hero, ...hero });
      return out;
    },
    back(ctx, A, t) {
      // The umbrella, planted tip down, until she pulls it up.
      if (t >= 0.3 && t < 1.55) {
        const sway = t > 0.6 && t < 0.82 ? Math.sin(t * 60) * 0.04 : 0;
        weapon(ctx, vesKind(A.scene, 'umbrella'), A.pole.x, A.pole.y - 34 * (1 - seg(t, 1.45, 1.55) * 0.3), Math.PI + sway);
      }
    },
    events: [
      [0.34, (A) => { sfx('umbrella'); A.scene.bits.dust(A.pole.x, A.pole.y, 10, 6); }],
      [0.6, () => sfx('jump')],
      [0.82, () => sfx('whoosh')],
      [1.3, () => sfx('slash')],
      [1.42, (A) => {
        impact(A, A.foe, ['#ffffff', '#ff9ec0', '#4fe3d0'], { big: true });
        A.scene.fx.add('petals', { ...A.foe.center, style: 'ring' });
        A.scene.fx.add('petals', { ...A.foe.center, style: 'burst' });
        sfx('thud');
      }],
      [1.85, (A) => { if (A.second) { impact(A, A.second, ['#ffffff', '#ff9ec0']); sfx('slash'); } }],
    ],
  },

  // The petal flicks in, the cut goes through it, a fresh one flutters down and sticks.
  pinned: {
    uses: ['hero', 'vesper'],
    length: 1.7,
    beats: [0.62],
    actors(A, t) {
      const { scene, m, home } = A;
      const spot = before(A.foe, 10);
      let hero;
      if (t < 0.45) hero = { ...mix(home.hero, spot, easeIn(seg(t, 0.1, 0.45))), pose: P.run(scene, m.hero, t) };
      else if (t < 0.9) hero = { ...spot, pose: P.swing(scene, m.hero, seg(t, 0.48, 0.66), { colors: ['#ffffff', '#ff9ec0', '#4fe3d0'] }) };
      else hero = { ...arc(spot, home.hero, easeInOut(seg(t, 1.05, 1.5)), 18), pose: P.hold(scene, m.hero, 0.7, 1.6) };
      return [
        { member: m.vesper, ...home.vesper, pose: t < 0.5 ? P.hold(scene, m.vesper, lerp(0.2, 1.5, easeOut(t / 0.15)), 1.5) : null },
        { member: m.hero, ...hero },
      ];
    },
    front(ctx, A, t) {
      const c = A.foe.center;
      // The first petal: flicked off her umbrella's tip, pressed to it.
      if (t < 0.62) {
        const from = { x: A.home.vesper.x + 22, y: A.home.vesper.y - 34 };
        const p = easeOut(seg(t, 0, 0.32));
        const at = arc(from, { x: c.x - 4, y: c.y - 6 }, p, 20);
        petal(ctx, at.x, at.y, t);
      } else if (t < 1.0) {
        // Cut clean in two.
        const p = seg(t, 0.62, 1.0);
        ctx.globalAlpha = 1 - p;
        petal(ctx, c.x - 4 - p * 14, c.y - 6 - p * 10 + p * p * 30, t, 0);
        petal(ctx, c.x - 4 + p * 12, c.y - 6 - p * 6 + p * p * 34, t, 1);
        ctx.globalAlpha = 1;
      }
      // A fresh one flutters down onto it, and sticks.
      if (t > 0.85) {
        const p = seg(t, 0.85, 1.4);
        const y = lerp(A.foe.pos.y - 30, c.y - 2, easeOut(p));
        const x = c.x + 4 + Math.sin(p * 9) * 6 * (1 - p);
        petal(ctx, x, y, p < 1 ? t : 0);
        if (p >= 1 && Math.sin(t * 14) > 0.4) star(ctx, x + 2, y, 1, '#ffffff');
      }
    },
    events: [
      [0.05, () => sfx('flutter')],
      [0.5, () => sfx('slash')],
      [0.62, (A) => { impact(A, A.foe, ['#ffffff', '#ff9ec0', '#4fe3d0'], { big: true }); A.scene.fx.add('petals', { ...A.foe.center, style: 'burst' }); }],
      [1.4, () => sfx('ping')],
    ],
  },

  // Both strike at once, on three ("...and four").
  on_three: {
    uses: ['hero', 'vesper'],
    length: (A) => (A.waves.length > 1 ? 1.85 : 1.45),
    beats: (A) => (A.waves.length > 1 ? [0.5, 0.95] : [0.5]),
    actors(A, t) {
      const { scene, m, home } = A;
      const four = A.waves.length > 1;
      const hSpot = before(A.foe, 12);
      const vSpot = { x: hSpot.x - 6, y: hSpot.y - 30 };
      const out = Math.max(0.6, four ? 1.05 : 0.6);
      let hero;
      let ves;
      if (t < 0.38) {
        const p = easeIn(seg(t, 0.05, 0.38));
        hero = { ...mix(home.hero, hSpot, p), pose: P.run(scene, m.hero, t) };
        ves = { ...arc(home.vesper, vSpot, p, 24), pose: P.hold(scene, m.vesper, -0.6, -0.6) };
      } else if (t < out + 0.15) {
        const sw = seg(t, 0.4, 0.55);
        const sw2 = seg(t, 0.85, 1.0);
        hero = { ...hSpot, pose: four && t > 0.8 ? P.swing(scene, m.hero, 1 - sw2 * 0.9) : P.swing(scene, m.hero, sw, { colors: ['#ffffff', '#ffd25e', '#4fe3d0'] }) };
        ves = { x: vSpot.x, y: vSpot.y + easeIn(seg(t, 0.45, 0.6)) * 4, pose: { ...P.hold(scene, m.vesper, lerp(-0.6, 1.6, easeOut(sw)), 1.6), smear: sw > 0 && sw < 1 ? { jab: true, colors: ['#ffffff', '#d8f0fa', '#9a7ad8'], alpha: 1 - sw } : null } };
      } else {
        const p = easeInOut(seg(t, out + 0.15, out + 0.7));
        hero = { ...arc(hSpot, home.hero, p, 16), pose: P.hold(scene, m.hero, 0.7, 1.5) };
        ves = { ...arc(vSpot, home.vesper, p, 10), pose: null };
      }
      return [{ member: m.vesper, ...ves }, { member: m.hero, ...hero }];
    },
    events: [
      [0.42, () => sfx('slash')],
      [0.5, (A) => {
        impact(A, A.foe, ['#ffffff', '#ffd25e', '#9a7ad8'], { big: true });
        A.scene.fx.add('slash', { ...A.foe.center, colors: ['#ffffff', '#9a7ad8'] });
      }],
      [0.95, (A) => { if (A.waves.length > 1) { impact(A, A.foe, ['#ffffff', '#ffe14d']); sfx('slash'); } }],
    ],
  },

  // Ves spins in the middle of the line, umbrella open; the hero, gripping its shaft, swings round her and
  // cuts each enemy as he comes past.
  carousel: {
    uses: ['hero', 'vesper'],
    length: (A) => 0.9 + A.waves.length * 0.32 + 0.6,
    beats: (A) => A.waves.map((_, i) => 0.9 + i * 0.32),
    setup(A) {
      A.order = A.waves.map((w) => w.foe ?? A.foe);
    },
    actors(A, t) {
      const { scene, m, home } = A;
      const n = A.waves.length;
      const spinEnd = 0.9 + n * 0.32;
      // Her spot: drifts along the line, to each one in turn.
      const idx = Math.min(n - 1, Math.floor(Math.max(0, t - 0.75) / 0.32));
      const foeAt = (i) => A.order[Math.min(n - 1, Math.max(0, i))];
      const spotOf = (foe) => ({ x: Math.max(110, foe.pos.x - 22), y: Math.min(FLOOR - 2, foeFeet(foe)) });
      let spot;
      if (t < 0.75) spot = mix(home.vesper, spotOf(foeAt(0)), easeInOut(seg(t, 0.15, 0.75)));
      else if (t < spinEnd) spot = mix(spotOf(foeAt(idx)), spotOf(foeAt(idx + 1)), easeInOut(seg(t - 0.75 - idx * 0.32, 0.12, 0.32)));
      else spot = mix(spotOf(foeAt(n - 1)), home.vesper, easeInOut(seg(t, spinEnd + 0.05, spinEnd + 0.55)));
      const spinning = t > 0.55 && t < spinEnd + 0.1;
      const theta = (t - 0.55) * 19.5;
      const lift = spinning ? 10 : 0;
      const ves = { member: m.vesper, x: spot.x, y: spot.y - (spinning ? 2 : 0), pose: P.hold(scene, m.vesper, -0.1, -0.15, { kind: 'umbrellaOpen' }), flip: spinning && Math.cos(theta) < -0.2 };
      let hero;
      if (!spinning) {
        const from = t < 0.6 ? home.hero : { x: spot.x + 14, y: spot.y };
        const to = t < 0.6 ? { x: spot.x + 14, y: spot.y } : home.hero;
        const p = t < 0.6 ? easeInOut(seg(t, 0.2, 0.55)) : easeInOut(seg(t, spinEnd + 0.1, spinEnd + 0.55));
        hero = { ...mix(from, to, p), pose: P.run(scene, m.hero, t) };
      } else {
        // Round her: out in front (towards the enemies), then behind.
        const x = spot.x + Math.cos(theta) * 26;
        const y = spot.y - lift - 30 + 30 + Math.sin(theta) * 3;
        const tilt = -Math.cos(theta) * 0.9;
        const cutting = Math.cos(theta) > 0.6;
        hero = { x, y, rot: tilt, pivot: 0.85, flip: Math.sin(theta) < 0 && Math.cos(theta) < 0, behind: Math.sin(theta) < 0, pose: cutting ? P.swing(scene, m.hero, (Math.cos(theta) - 0.6) / 0.4) : P.hold(scene, m.hero, 1.6, 1.6) };
      }
      const list = [ves, { member: m.hero, ...hero }];
      return hero.behind ? list.reverse() : list;
    },
    events: [[0.55, () => sfx('twirl')]],
    // Each wave's own cut.
    onBeat(A, i) {
      const foe = A.order[i];
      impact(A, foe, ['#ffffff', '#4fe3d0', '#9a7ad8']);
      A.scene.fx.add('petals', { ...foe.center, style: 'burst' });
      sfx('slash');
    },
  },

  // She twirls the umbrella, and a little canopy of it spins off to guard your shadow.
  parasol_parry: {
    uses: ['vesper'],
    length: 1.35,
    beats: [],
    actors(A, t) {
      const { scene, m, home } = A;
      const spin = t < 0.75;
      return [{ member: m.vesper, ...home.vesper, flip: spin && Math.sin(t * 22) < 0, pose: spin ? P.hold(scene, m.vesper, -0.15, -0.2, { kind: 'umbrellaOpen', crouch: t > 0.6 ? 1 : 0 }) : null }];
    },
    front(ctx, A, t) {
      // The canopy flies off to where your shadow will be.
      if (t < 0.6) return;
      const p = easeOut(seg(t, 0.6, 1.2));
      const from = { x: A.home.vesper.x, y: A.home.vesper.y - 46 };
      const to = { x: 160, y: 84 };
      const at = arc(from, to, p, 20);
      ctx.save();
      ctx.globalAlpha = 1 - seg(t, 1.1, 1.35);
      canopy(ctx, at.x, at.y, 18 - p * 8);
      ctx.restore();
    },
    events: [[0.05, () => sfx('twirl')], [0.6, () => sfx('whoosh')], [1.15, () => sfx('shimmer')]],
  },

  // The sword spins out, the crook catches it, and back the other way.
  there_back: {
    uses: ['hero', 'vesper'],
    length: 2.15,
    beats: [0.6, 1.3],
    setup(A) {
      A.two = A.waves[1]?.foe ?? A.foe;
      A.hook = { x: Math.min(300, Math.max(A.foe.center.x, A.two.center.x) + 26), y: Math.min(A.foe.pos.y, A.two.pos.y) - 10 };
    },
    actors(A, t) {
      const { scene, m, home } = A;
      let hero;
      if (t < 0.28) hero = { ...home.hero, pose: { ...P.hold(scene, m.hero, lerp(0.55, -0.6, easeOut(t / 0.2)), -0.4), lean: 0 } };
      else if (t < 1.6) hero = { ...home.hero, pose: P.reach(lerp(1.6, 1.1, seg(t, 0.28, 0.5)), 1.4) };
      else hero = { ...home.hero, pose: P.hold(scene, m.hero, lerp(1.6, 0.6, seg(t, 1.6, 1.9)), 1.5) };
      // (round four) A bow isn't thrown: drawn, and an arrow loosed (it goes the same way round and back).
      if (t < 1.6 && scene.moves.styleOf(scene, m.hero) === 'bow') hero = { ...home.hero, pose: { ...P.swing(scene, m.hero, t < 0.28 ? seg(t, 0.02, 0.28) * 0.55 : 0.55 + seg(t, 0.28, 0.42) * 0.45), fam: null } };
      // Ves: up and over to catch it beyond them, then home.
      const hookFeet = { x: A.hook.x - 6, y: A.hook.y + 34 };
      let ves;
      if (t < 0.7) ves = { ...arc(home.vesper, hookFeet, easeInOut(seg(t, 0.2, 0.7)), 40), pose: P.hold(scene, m.vesper, -0.3, -0.3) };
      else if (t < 1.0) ves = { ...hookFeet, pose: P.hold(scene, m.vesper, lerp(-1.2, 2.0, easeOut(seg(t, 0.78, 0.95))), 1.6, { lean: 1 }), flip: true };
      else ves = { ...arc(hookFeet, home.vesper, easeInOut(seg(t, 1.05, 1.6)), 30), pose: null };
      return [{ member: m.vesper, ...ves }, { member: m.hero, ...hero }];
    },
    front(ctx, A, t) {
      // (round four) His own weapon thrown (spinning), or for a bow an arrow, flying point first.
      const kind = kindOf(A.scene, A.scene.hero);
      const bow = A.scene.moves.styleOf(A.scene, A.scene.hero) === 'bow';
      const hand = { x: A.home.hero.x + 10, y: A.home.hero.y - 22 };
      const a = A.foe.center;
      const b = A.two.center;
      const hook = { x: A.hook.x - 2, y: A.hook.y + 6 };
      const along = (u) => {
        if (u >= 0.28 && u < 0.6) return mix(hand, a, easeIn(seg(u, 0.28, 0.6)));
        if (u >= 0.6 && u < 0.82) return mix(a, hook, easeOut(seg(u, 0.6, 0.82)));
        if (u >= 0.82 && u < 0.95) return { x: hook.x + Math.cos(u * 30) * 4, y: hook.y + Math.sin(u * 30) * 4 };
        if (u >= 0.95 && u < 1.3) return mix(hook, b, easeIn(seg(u, 0.95, 1.3)));
        if (u >= 1.3 && u < 1.6) return arc(b, hand, easeOut(seg(u, 1.3, 1.6)), 16);
        return null;
      };
      const at = along(t);
      if (at && bow) {
        const next = along(t + 0.02) ?? at;
        drawArrow(ctx, at, Math.atan2(next.y - at.y, next.x - at.x));
      } else if (at) {
        // Ghosts of the last few turns, then the sword.
        for (let k = 2; k >= 1; k--) {
          ctx.globalAlpha = 0.18 * (3 - k);
          weapon(ctx, kind, at.x, at.y, t * 24 - k * 0.5);
        }
        ctx.globalAlpha = 1;
        weapon(ctx, kind, at.x, at.y, t * 24);
      }
    },
    events: [
      [0.28, () => sfx('whoosh')],
      [0.6, (A) => { impact(A, A.foe, ['#ffffff', '#4fe3d0']); sfx('slash'); }],
      [0.85, () => sfx('hook')],
      [1.3, (A) => { impact(A, A.two, ['#ffffff', '#9a7ad8']); sfx('slash'); }],
      [1.6, () => sfx('equipSword')],
    ],
  },

  // Sun through rain: she opens the umbrella, he raises the sword, a rainbow comes and stays.
  sunshower: {
    uses: ['hero', 'vesper'],
    length: 2.0,
    beats: [1.15],
    actors(A, t) {
      const { scene, m, home } = A;
      const up = easeOut(seg(t, 0, 0.25));
      return [
        { member: m.vesper, ...home.vesper, pose: P.hold(scene, m.vesper, lerp(0.3, -0.1, up), lerp(0.3, -0.2, up), { kind: 'umbrellaOpen' }) },
        { member: m.hero, ...home.hero, pose: P.hold(scene, m.hero, lerp(0.55, -0.05, up), lerp(2.5, -0.1, up), { glow: t < 1.3 ? { color: '#ffd25e', size: 2 + Math.round(Math.sin(t * 18) + 1) } : null }) },
      ];
    },
    back(ctx, A, t) {
      drawSunshower(ctx, A.scene, clamp01(t / 0.9), t);
    },
    front(ctx, A, t) {
      // Golden drops of sunlit rain, down on every enemy.
      if (t < 0.85 || t > 1.4) return;
      for (const foe of A.foes) {
        for (let i = 0; i < 6; i++) {
          const p = seg(t, 0.85 + i * 0.03, 1.15);
          if (p <= 0 || p >= 1) continue;
          px(ctx, foe.center.x - 12 + i * 5, lerp(foe.pos.y - 70, foe.center.y, easeIn(p)), i % 2 ? '#ffe14d' : '#bfe8ff');
        }
      }
    },
    events: [[0.05, () => sfx('umbrella')], [0.4, () => sfx('shimmer')], [1.15, (A) => { for (const foe of A.foes) impact(A, foe, ['#ffe14d', '#bfe8ff']); sfx('splashes'); }]],
  },

  // She opens the umbrella under the raised sword; its underside is a night sky, and the stars fall.
  star_canopy: {
    uses: ['hero', 'vesper'],
    length: 2.1,
    beats: [1.35],
    setup(A) {
      A.spot = { x: A.home.hero.x + 34, y: A.home.hero.y };
    },
    actors(A, t) {
      const { scene, m, home } = A;
      const go = easeInOut(seg(t, 0.05, 0.4));
      const back = easeInOut(seg(t, 1.5, 1.95));
      const heroAt = mix(mix(home.hero, A.spot, go), home.hero, back);
      const vesAt = mix(mix(home.vesper, { x: A.spot.x - 14, y: A.spot.y }, go), home.vesper, back);
      const up = easeOut(seg(t, 0.4, 0.6));
      return [
        { member: m.vesper, ...vesAt, pose: t > 0.35 && t < 1.55 ? P.hold(scene, m.vesper, lerp(0.5, 0.35, up), 0.4, { kind: 'umbrellaOpen', reach: 1.1 }) : null },
        { member: m.hero, ...heroAt, pose: t > 0.35 && t < 1.55 ? P.hold(scene, m.hero, lerp(0.55, -0.05, up), lerp(2.5, -0.1, up), { glow: { color: '#ffe14d', size: 2, star: true } }) : null },
      ];
    },
    front(ctx, A, t) {
      if (t < 0.55 || t > 1.5) return;
      // The underside full of stars (drawn over hers: the side you see from below).
      const c = { x: A.spot.x - 4, y: A.spot.y - 58 };
      canopy(ctx, c.x, c.y, 40, { under: true, stars: true, t, alpha: easeOut(seg(t, 0.55, 0.7)) * (1 - seg(t, 1.4, 1.5)) });
      // The stars dropping off it to each enemy.
      A.foes.forEach((foe, j) => {
        for (let i = 0; i < 3; i++) {
          const p = seg(t, 0.75 + i * 0.08 + j * 0.04, 1.35);
          if (p <= 0 || p >= 1) continue;
          const at = arc({ x: c.x + (i - 1) * 8, y: c.y + 6 }, foe.center, easeIn(p), 24);
          star(ctx, at.x, at.y, 2, i % 2 ? '#ffffff' : '#ffe14d');
        }
      });
    },
    events: [[0.45, () => sfx('umbrella')], [0.7, () => sfx('shimmer')], [1.35, (A) => { for (const foe of A.foes) { impact(A, foe, ['#ffe14d', '#ffffff']); A.scene.bits.star(foe.center.x, foe.center.y, { size: 14 }); } sfx('starGet'); }]],
  },

  // The last pull of the saw (the strokes themselves are drawn live by drawSaw), and home.
  saw_finish: {
    uses: ['hero', 'bramble'],
    length: 1.25,
    beats: [0.25],
    actors(A, t) {
      const { scene, m, home } = A;
      const s = sawSpots(A.foe);
      const p = easeInOut(seg(t, 0.55, 1.15));
      return [
        { member: m.hero, ...mix(s.hero, home.hero, p), pose: t < 0.5 ? P.reach(1.6, 1.6, { lean: t < 0.25 ? 0 : 1 }) : P.run(scene, m.hero, t) },
        { member: m.bramble, ...mix(s.bramble, home.bramble, p), flip: t < 0.55, pose: t < 0.5 ? P.reach(1.6, 1.6, { lean: t < 0.25 ? 1 : 0 }) : P.run(scene, m.bramble, t) },
      ];
    },
    front(ctx, A, t) {
      if (t > 0.5) return;
      const s = sawSpots(A.foe);
      const shift = easeIn(seg(t, 0, 0.25)) * 16;
      saw(ctx, { x: s.hero.x + 12 - shift, y: s.y }, { x: s.bramble.x - 12 - shift, y: s.y }, shift);
    },
    events: [[0.25, (A) => {
      impact(A, A.foe, ['#ffffff', '#e0c890', '#a8743e'], { big: true, kind: 'chop' });
      for (let i = 0; i < 10; i++) A.scene.bits.puff(A.foe.center.x + (Math.random() - 0.5) * 20, sawSpots(A.foe).y, { vy: -20, color: '#e0c890', r: 2, life: 0.8 });
      sfx('chop');
    }]],
  },

  // Bramble on the hero's shoulders: charging in, both swinging.
  piggyback: {
    uses: ['hero', 'bramble'],
    length: 1.7,
    beats: [0.58],
    actors(A, t) {
      const { scene, m, home } = A;
      const spot = before(A.foe, 12);
      let at;
      if (t < 0.45) at = mix(home.hero, spot, easeIn(seg(t, 0.05, 0.45)));
      else if (t < 0.95) at = spot;
      else at = mix(spot, home.hero, easeInOut(seg(t, 0.95, 1.45)));
      const sw = seg(t, 0.46, 0.62);
      const hero = { member: m.hero, ...at, pose: t < 0.45 || t > 0.95 ? P.run(scene, m.hero, t) : P.swing(scene, m.hero, sw) };
      // Bramble rides up top, and hops down at home.
      const shoulders = { x: at.x - 2, y: at.y - tall(m.hero) + 10 };
      let bram;
      if (t < 1.45) bram = { member: m.bramble, ...shoulders, pose: t < 0.42 || t > 0.95 ? P.hold(scene, m.bramble, -0.4, -0.4, { crouch: 1 }) : P.swing(scene, m.bramble, seg(t, 0.42, 0.58), { colors: ['#ffffff', '#ffd2a0', '#e0662c'] }) };
      else bram = { member: m.bramble, ...arc(shoulders, home.bramble, easeOut(seg(t, 1.45, 1.7)), 10), pose: null };
      return [hero, bram];
    },
    events: [[0.42, () => sfx('chop')], [0.5, () => sfx('slash')], [0.58, (A) => impact(A, A.foe, ['#ffffff', '#ff8c3a', '#4fe3d0'], { big: true, kind: 'chop' })]],
  },

  // Hands cupped, Bramble launched, a second bounce.
  leg_up: {
    uses: ['hero', 'bramble'],
    length: (A) => (A.waves.length > 1 && A.waves[1].foe ? 2.35 : 1.9),
    beats: (A) => (A.waves.length > 1 ? [0.88, 1.35] : [0.88]),
    setup(A) {
      A.boost = { x: A.home.hero.x + 34, y: A.home.hero.y };
    },
    actors(A, t) {
      const { scene, m, home } = A;
      const hero = { member: m.hero, ...(t < 0.25 ? mix(home.hero, A.boost, easeInOut(t / 0.25)) : t < 1.4 ? A.boost : mix(A.boost, home.hero, easeInOut(seg(t, 1.4, 1.8)))),
        pose: t < 0.25 || t > 1.4 ? null : P.reach(lerp(1.4, -0.2, easeOut(seg(t, 0.46, 0.56))), lerp(1.6, 0.1, easeOut(seg(t, 0.46, 0.56))), { crouch: t < 0.5 ? 2 : 0 }) };
      const hands = { x: A.boost.x + 8, y: A.boost.y - 8 };
      const target = { x: A.foe.center.x - 4, y: A.foe.center.y + 14 };
      const next = A.waves[1]?.foe ?? null;
      let bram;
      if (t < 0.45) bram = { ...mix(home.bramble, hands, easeIn(seg(t, 0.05, 0.45))), pose: P.run(scene, m.bramble, t) };
      else if (t < 0.88) {
        const p = seg(t, 0.5, 0.88);
        bram = { ...arc(hands, target, easeOut(p), 34), rot: p * TAU, pose: P.hold(scene, m.bramble, lerp(-1.6, 2.2, p), 1.8, { crouch: 1 }) };
      } else if (next && t < 1.35) {
        const p = seg(t, 0.9, 1.35);
        bram = { ...arc(target, { x: next.center.x - 4, y: next.center.y + 14 }, easeInOut(p), 26), rot: p * TAU, pose: P.swing(scene, m.bramble, seg(t, 1.22, 1.35)) };
      } else {
        const from = next ? { x: next.center.x - 4, y: next.center.y + 14 } : target;
        const start = next ? 1.4 : 0.95;
        bram = { ...arc(from, home.bramble, easeInOut(seg(t, start, start + 0.6)), 22), pose: P.hold(scene, m.bramble, 0.8, 1.6) };
      }
      return [hero, { member: m.bramble, ...bram }];
    },
    events: [
      [0.5, () => sfx('jump')],
      [0.88, (A) => { impact(A, A.foe, ['#ffffff', '#ff8c3a'], { big: true, kind: 'chop' }); sfx('chop'); }],
      [1.35, (A) => { const next = A.waves[1]?.foe; if (next) { impact(A, next, ['#ffffff', '#ff8c3a'], { kind: 'chop' }); sfx('chop'); } }],
    ],
  },

  // A pinch of the sword's light in the slingshot, and a little star stuck on the enemy.
  slingshot_star: {
    uses: ['hero', 'bramble'],
    length: 1.45,
    beats: [0.8],
    actors(A, t) {
      const { scene, m, home } = A;
      const near = { x: home.bramble.x + 22, y: home.bramble.y - 8 };
      const heroAt = t < 0.45 ? mix(home.hero, near, easeInOut(seg(t, 0, 0.25))) : mix(near, home.hero, easeInOut(seg(t, 0.5, 0.85)));
      return [
        { member: m.hero, ...heroAt, pose: P.hold(scene, m.hero, t < 0.45 ? 2.3 : 0.6, t < 0.45 ? 2.2 : 1.8, { glow: t > 0.2 && t < 0.4 ? { color: '#bfe8ff', size: 2 } : null }) },
        { member: m.bramble, ...home.bramble, pose: P.reach(1.5, 1.5, { lean: t > 0.5 && t < 0.6 ? 1 : 0 }) },
      ];
    },
    front(ctx, A, t) {
      const sx = A.home.bramble.x + 14;
      const sy = A.home.bramble.y - 22;
      const pull = t < 0.5 ? easeOut(seg(t, 0.25, 0.5)) * 4 : 0;
      if (t < 0.95) slingshot(ctx, sx, sy, pull);
      if (t >= 0.5 && t < 0.8) {
        const at = arc({ x: sx, y: sy - 6 }, A.foe.center, seg(t, 0.5, 0.8), 14);
        pellet(ctx, at.x, at.y, t);
      }
      if (t > 0.2 && t < 0.4) pellet(ctx, sx + 1, sy - 6, t);
    },
    events: [[0.25, () => sfx('ping')], [0.5, () => sfx('whoosh')], [0.8, (A) => { impact(A, A.foe, ['#ffffff', '#9ad8ff']); A.scene.bits.star(A.foe.center.x, A.foe.center.y, { size: 12 }); sfx('starGet'); }]],
  },

  // A notch, one big cut, and it tips over onto the rest.
  topple: {
    uses: ['hero', 'bramble'],
    length: (A) => (A.waves.length > 1 ? 2.3 : 1.9),
    beats: (A) => (A.waves.length > 1 ? [1.0, 1.45] : [1.0]),
    actors(A, t) {
      const { scene, m, home } = A;
      const spot = before(A.foe, 10);
      const bSpot = { x: spot.x - 4, y: spot.y };
      let bram;
      if (t < 0.32) bram = { ...mix(home.bramble, bSpot, easeIn(seg(t, 0, 0.32))), pose: P.run(scene, m.bramble, t) };
      else if (t < 0.62) bram = { ...bSpot, pose: P.swing(scene, m.bramble, seg(t, 0.34, 0.48)) };
      else bram = { ...mix(bSpot, home.bramble, easeInOut(seg(t, 0.62, 1.0))), pose: null };
      let hero;
      if (t < 0.4) hero = { ...home.hero, pose: P.hold(scene, m.hero, 0.6, 1.8) };
      else if (t < 0.78) hero = { ...mix(home.hero, { x: spot.x - 8, y: spot.y }, easeIn(seg(t, 0.4, 0.78))), pose: P.hold(scene, m.hero, lerp(0.6, -2.4, seg(t, 0.5, 0.78)), -0.6) };
      else if (t < 1.35) hero = { x: spot.x - 8, y: spot.y, pose: P.swing(scene, m.hero, seg(t, 0.86, 1.0)) };
      else hero = { ...arc({ x: spot.x - 8, y: spot.y }, home.hero, easeInOut(seg(t, 1.4, 1.85)), 16), pose: null };
      return [{ member: m.bramble, ...bram }, { member: m.hero, ...hero }];
    },
    front(ctx, A, t) {
      // The notch in it, a wedge of pale wood.
      if (t > 0.48 && t < 1.0) {
        const c = A.foe.center;
        ctx.fillStyle = '#1a1020';
        ctx.fillRect(Math.round(c.x - 12), Math.round(c.y + 4), 8, 6);
        ctx.fillStyle = '#e0c890';
        ctx.fillRect(Math.round(c.x - 11), Math.round(c.y + 5), 6, 4);
      }
      // TIMBER: a falling shadow sweeps from it across the others.
      if (A.waves.length > 1 && t > 1.0 && t < 1.5) {
        const p = easeIn(seg(t, 1.0, 1.45));
        const others = A.waves[1].foes ?? [];
        for (const foe of others) {
          const x = lerp(A.foe.center.x, foe.center.x, p);
          ctx.globalAlpha = 0.35 * (1 - seg(t, 1.4, 1.5));
          ctx.fillStyle = '#000000';
          ctx.fillRect(Math.round(Math.min(A.foe.center.x, x)), Math.round(foeFeet(foe) - 3), Math.round(Math.abs(x - A.foe.center.x)), 4);
          ctx.globalAlpha = 1;
        }
      }
    },
    events: [
      [0.4, (A) => { sfx('chop'); for (let i = 0; i < 5; i++) A.scene.bits.chip(A.foe.center.x - 8, A.foe.center.y + 6, { vx: -30 - Math.random() * 50, vy: -50 - Math.random() * 40, floor: foeFeet(A.foe) }); }],
      [0.9, () => sfx('slash')],
      [1.0, (A) => { impact(A, A.foe, ['#ffffff', '#ff8c1a', '#e0c890'], { big: true, kind: 'chop' }); sfx('creak'); }],
      [1.45, (A) => { for (const foe of A.waves[1]?.foes ?? []) { impact(A, foe, ['#e0c890', '#8a5a32']); A.scene.bits.dust(foe.center.x, foeFeet(foe), 30, 10); } sfx('thud'); }],
    ],
  },

  // Two heads poking out of the same bush.
  hide_seek: {
    uses: ['hero', 'bramble'],
    length: 1.2,
    beats: [],
    actors(A, t) {
      const { scene, m, home } = A;
      const spot = hideSpot(A.scene);
      const p = easeInOut(seg(t, 0.1, 0.5));
      const sink = easeIn(seg(t, 0.5, 0.75));
      if (t > 0.75) return [];
      return [
        { member: m.hero, ...mix(home.hero, { x: spot.x + 6, y: spot.y }, p), pose: P.run(scene, m.hero, t), alpha: 1 - sink },
        { member: m.bramble, ...mix(home.bramble, { x: spot.x - 6, y: spot.y }, p), pose: P.run(scene, m.bramble, t), alpha: 1 - sink },
      ].map((a) => ({ ...a, y: a.y + sink * 10 }));
    },
    front(ctx, A, t) {
      const spot = hideSpot(A.scene);
      const grow = easeOut(seg(t, 0, 0.3));
      ctx.save();
      ctx.globalAlpha = grow;
      bush(ctx, A.scene, spot.x, spot.y + 2);
      ctx.restore();
      if (t > 0.85) drawHidden(ctx, A.scene, t - 0.85);
    },
    events: [[0.1, () => sfx('duck')], [0.6, () => sfx('stepLeaves')]],
  },

  // Shoulder to shoulder through the line.
  barrel_through: {
    uses: ['hero', 'bramble'],
    length: 1.9,
    beats: (A) => A.waves.map((w) => 0.25 + 0.5 * clamp01(((w.foe ?? A.foe).center.x - 70) / 260)),
    actors(A, t) {
      const { scene, m, home } = A;
      const out = [];
      for (const [id, dy] of [['bramble', 6], ['hero', 0]]) {
        const member = m[id];
        let at;
        let alpha = 1;
        if (t < 0.8) {
          // Out of their places and through, off the right of the stage.
          const p = easeIn(seg(t, 0.05, 0.8));
          at = { x: lerp(home[id].x, 360, p), y: lerp(home[id].y, 140 + dy, Math.min(1, p * 3)) };
        } else if (t < 1.2) at = { x: 400, y: 140 };
        else {
          // ...and round again from the left, back to their places.
          const p = easeOut(seg(t, 1.2, 1.8));
          at = { x: lerp(-30, home[id].x, p), y: lerp(140 + dy, home[id].y, p) };
        }
        out.push({ member, ...at, alpha, pose: { lean: 1, crouch: 1, dy: stride(t), weapon: scene.moves.hold(kindOf(scene, member), 1.9, 1.9, 0.8) } });
      }
      return out;
    },
    events: [[0.05, () => sfx('charge')]],
    onBeat(A, i) {
      const foe = A.waves[i]?.foe;
      impact(A, foe, ['#ffffff', '#ff8c1a', '#e0662c'], { big: true });
      A.scene.bits.dust(foe.center.x, foeFeet(foe), 40, 12);
      sfx('thud');
    },
  },

  // Bramble hauls the hero up by the arm (the swing comes after, on its own bar).
  back_on_feet: {
    uses: ['hero', 'bramble'],
    length: 1.3,
    beats: [],
    actors(A, t) {
      const { scene, m, home } = A;
      const by = { x: home.hero.x - 16, y: home.hero.y };
      let bram;
      if (t < 0.35) bram = { ...mix(home.bramble, by, easeInOut(seg(t, 0, 0.35))), pose: P.run(scene, m.bramble, t) };
      else if (t < 0.95) bram = { ...by, pose: P.reach(lerp(1.7, 0.9, easeOut(seg(t, 0.4, 0.8))), lerp(1.7, 0.9, easeOut(seg(t, 0.4, 0.8))), { lean: -1, bare: false }) };
      else bram = { ...mix(by, home.bramble, easeInOut(seg(t, 0.95, 1.3))), pose: null };
      // The hero, flat out, hauled up about his feet.
      const up = easeOut(seg(t, 0.45, 0.85));
      const hero = { ...home.hero, rot: lerp(-Math.PI / 2, 0, up), pivot: 0.05, pose: up < 1 ? P.reach(lerp(-1.2, 0.2, up), lerp(-1.2, 0.2, up)) : P.hold(scene, m.hero, 0.6, 1.8, { crouch: t < 1.0 ? 1 : 0 }) };
      return [{ member: m.bramble, ...bram }, { member: m.hero, ...hero }];
    },
    events: [[0.4, () => sfx('lift')], [0.85, () => sfx('rally')]],
  },

  // The hero's swing, back on his feet, with Bramble swinging beside him.
  back_swing: {
    uses: ['hero', 'bramble'],
    length: 1.5,
    beats: [0.55],
    actors(A, t) {
      const { scene, m, home } = A;
      const spot = before(A.foe, 12);
      const bSpot = { x: spot.x - 16, y: Math.min(FLOOR - 2, spot.y + 8) };
      const go = easeIn(seg(t, 0.05, 0.42));
      const back = easeInOut(seg(t, 0.95, 1.45));
      return [
        { member: m.bramble, ...mix(mix(home.bramble, bSpot, go), home.bramble, back), pose: t < 0.42 || t > 0.95 ? P.run(scene, m.bramble, t) : P.swing(scene, m.bramble, seg(t, 0.44, 0.58)) },
        { member: m.hero, ...mix(mix(home.hero, spot, go), home.hero, back), pose: t < 0.42 || t > 0.95 ? P.run(scene, m.hero, t) : P.swing(scene, m.hero, seg(t, 0.42, 0.56)) },
      ];
    },
    events: [[0.45, () => sfx('slash')], [0.55, (A) => impact(A, A.foe, ['#ffffff', '#ff8c3a', '#4fe3d0'], { big: true })]],
  },

  // Bramble on the folded umbrella, flung over the enemy; he lands behind it, grinning.
  fling: {
    uses: ['vesper', 'bramble'],
    length: 1.75,
    beats: (A) => (A.waves.length > 1 ? [0.95, 1.12] : [0.95]),
    setup(A) {
      const last = A.waves[A.waves.length - 1]?.foe ?? A.foe;
      A.landAt = flingSpot(A.scene, last);
      A.seat = { x: A.home.vesper.x - 18, y: A.home.vesper.y - 30 };
    },
    actors(A, t) {
      const { scene, m, home } = A;
      // Ves: the umbrella held back like a catapult's arm, then swung over.
      const throwP = easeOut(seg(t, 0.52, 0.64));
      const ves = { member: m.vesper, ...home.vesper, pose: P.hold(scene, m.vesper, lerp(-1.25, 1.7, throwP), lerp(-1.1, 1.6, throwP), { lean: throwP > 0.3 ? 1 : 0, crouch: t < 0.5 ? 1 : 0 }) };
      let bram;
      if (t < 0.45) bram = { ...arc(home.bramble, A.seat, easeInOut(seg(t, 0.1, 0.45)), 14), pose: P.hold(scene, m.bramble, 0.4, 0.8, { crouch: 2 }) };
      else if (t < 0.6) bram = { x: A.seat.x + lerp(0, 18, throwP), y: A.seat.y - lerp(0, 16, throwP), pose: P.hold(scene, m.bramble, 0.4, 0.8, { crouch: 2 }) };
      else if (t < 1.2) {
        const p = seg(t, 0.6, 1.2);
        const over = { x: A.foe.center.x, y: A.foe.pos.y - 30 };
        const at = p < 0.6 ? arc({ x: A.seat.x + 18, y: A.seat.y - 16 }, over, easeOut(p / 0.6), 16) : mix(over, A.landAt, easeIn((p - 0.6) / 0.4));
        bram = { ...at, rot: p * TAU * 1.5, pose: P.swing(scene, m.bramble, seg(t, 0.85, 0.98)) };
      } else bram = { ...A.landAt, flip: true, pose: P.hold(scene, m.bramble, 0.5, 1.4, { crouch: t < 1.35 ? 2 : 0 }) };
      return [ves, { member: m.bramble, ...bram }];
    },
    events: [
      [0.5, () => sfx('whoosh')],
      [0.95, (A) => { impact(A, A.foe, ['#ffffff', '#ff8c3a'], { kind: 'chop' }); sfx('chop'); }],
      [1.12, (A) => { const two = A.waves[1]?.foe; if (two) { impact(A, two, ['#ffffff', '#ff8c3a']); sfx('chop'); } }],
      [1.2, (A) => { A.scene.bits.dust(A.landAt.x, A.landAt.y, 16, 8); sfx('land'); }],
    ],
  },

  // A brown-paper parcel handed round the three of them.
  parcel: {
    uses: [],
    length: 1.8,
    beats: [],
    front(ctx, A, t) {
      const ring = ['vesper', 'hero', 'bramble', 'vesper'].map((id) => A.m[id]).filter(Boolean).map((member) => {
        const f = feetOf(A.scene, member);
        return { x: f.x + 8, y: f.y - tall(member) * 0.55 };
      });
      const legs = ring.length - 1;
      const p = clamp01((t - 0.1) / 1.35) * legs;
      const i = Math.min(legs - 1, Math.floor(p));
      const at = arc(ring[i], ring[i + 1], easeInOut(p - i), 18);
      prop(ctx, PARCEL, PARCEL_PALETTE, at.x, at.y, { rot: Math.sin(t * 9) * 0.15 });
      if (t > 1.5) {
        const k = seg(t, 1.5, 1.8);
        const mid = A.scene.partyMiddle();
        ctx.globalAlpha = 1 - k;
        ctx.strokeStyle = GRAFT_GOLD;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(mid.x, mid.y + 10, 30 + k * 30, 12 + k * 10, 0, 0, TAU);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    },
    events: [[0.1, () => sfx('pickup')], [0.55, () => sfx('pickup')], [1.0, () => sfx('pickup')], [1.45, () => sfx('pouch')]],
  },

  // Bramble whistles, Ves rattles the umbrella at the trees; the bird arrives, furious.
  surprised_bird: {
    uses: ['vesper', 'bramble'],
    length: 1.7,
    beats: [],
    actors(A, t) {
      const { scene, m, home } = A;
      return [
        { member: m.vesper, ...home.vesper, pose: P.hold(scene, m.vesper, -0.3 + Math.sin(t * 30) * 0.25 * (t < 0.6 ? 1 : 0), -0.4) },
        { member: m.bramble, ...home.bramble, pose: P.reach(-0.2, -0.2, { bare: false, dy: t < 0.4 ? -1 : 0 }) },
      ];
    },
    front(ctx, A, t) {
      if (t < 0.45) return;
      const p = easeOut(seg(t, 0.45, 1.3));
      const at = arc({ x: -10, y: 10 }, { x: 230, y: 26 }, p, -16);
      drawBird(ctx, at.x, at.y, t, false);
      if (t > 1.0 && t < 1.5) drawText(ctx, '!', at.x + 10, at.y - 22, { size: 14, color: '#ff5470' });
    },
    events: [[0.05, () => sfx('whistle')], [0.5, () => sfx('flutter')], [1.1, () => sfx('squeak')]],
  },

  // Ves makes a puddle; Bramble cannonballs into it.
  puddle_jump: {
    uses: ['vesper', 'bramble'],
    length: 2.0,
    beats: [1.25],
    setup(A) {
      const mid = middleOf(A.foes);
      A.pool = { x: Math.max(130, Math.min(...A.foes.map((f) => f.pos.x)) - 24), y: Math.min(FLOOR - 4, Math.max(...A.foes.map(foeFeet))) };
      void mid;
    },
    actors(A, t) {
      const { scene, m, home } = A;
      const ves = { member: m.vesper, ...home.vesper, pose: t < 0.7 ? P.hold(scene, m.vesper, lerp(-0.2, 2.2, easeOut(seg(t, 0, 0.2))), 1.7, { kind: 'umbrellaOpen' }) : null };
      let bram;
      const takeOff = { x: A.pool.x - 46, y: A.pool.y };
      if (t < 0.75) bram = { ...mix(home.bramble, takeOff, easeIn(seg(t, 0.35, 0.75))), pose: P.run(scene, m.bramble, t) };
      else if (t < 1.25) {
        const p = seg(t, 0.75, 1.25);
        bram = { ...arc(takeOff, A.pool, p, 46), rot: p * TAU, pose: { crouch: 3, lean: 1, weapon: scene.moves.hold('axe', -0.6, 0.8, 0.6) } };
      } else if (t < 1.45) bram = { x: A.pool.x, y: A.pool.y + 14 - seg(t, 1.25, 1.45) * 14, alpha: seg(t, 1.25, 1.45), pose: null };
      else bram = { ...mix(A.pool, home.bramble, easeInOut(seg(t, 1.45, 1.95))), pose: P.run(scene, m.bramble, t) };
      return [ves, { member: m.bramble, ...bram }];
    },
    back(ctx, A, t) {
      // The puddle, filling, splashing out, and settling.
      const grow = easeOut(seg(t, 0.1, 0.6));
      const fade = 1 - seg(t, 1.6, 2.0);
      if (grow <= 0) return;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.fillStyle = '#1a3a6a';
      ctx.beginPath();
      ctx.ellipse(A.pool.x, A.pool.y, 26 * grow + 2, 5 * grow + 1, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#5fb8ff';
      ctx.beginPath();
      ctx.ellipse(A.pool.x, A.pool.y - 1, 24 * grow, 4 * grow, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#bfe8ff';
      ctx.fillRect(Math.round(A.pool.x - 10 * grow), Math.round(A.pool.y - 3), Math.round(8 * grow), 1);
      ctx.restore();
      // Rain off her umbrella into it.
      if (t < 0.65) {
        for (let i = 0; i < 8; i++) {
          const k = (t * 3 + i / 8) % 1;
          const x = lerp(A.home.vesper.x + 30, A.pool.x - 18 + i * 5, k);
          px(ctx, x, lerp(A.home.vesper.y - 40, A.pool.y - 2, k), '#bfe8ff');
        }
      }
    },
    events: [[0.1, () => sfx('splash')], [0.75, () => sfx('jump')], [1.25, (A) => {
      sfx('splashes');
      A.scene.bits.scatter(A.pool.x, A.pool.y - 4, 30, ['#bfe8ff', '#5fb8ff', '#ffffff'], { speed: 170, up: 120, gravity: 260, life: 1.0 });
      for (const foe of A.foes) { impact(A, foe, ['#bfe8ff', '#5fb8ff']); A.scene.bits.scatter(foe.center.x, foe.pos.y, 8, ['#bfe8ff', '#ffffff'], { speed: 50, up: 20 }); }
    }]],
  },

  // Sparks up the hatchet handle, his hair on end, and the lightning jumps foe to foe.
  lightning_hatchet: {
    uses: ['vesper', 'bramble'],
    length: (A) => 1.65 + Math.max(0, A.waves.length - 1) * 0.3,
    beats: (A) => A.waves.map((_, i) => 1.0 + i * 0.3),
    actors(A, t) {
      const { scene, m, home } = A;
      const spot = before(A.foe, 10);
      const charge = { x: home.bramble.x + 30, y: home.bramble.y - 6 };
      let bram;
      if (t < 0.3) bram = { ...mix(home.bramble, charge, easeInOut(t / 0.3)), pose: P.run(scene, m.bramble, t) };
      else if (t < 0.62) bram = { ...charge, pose: P.hold(scene, m.bramble, -0.2, -0.2, { dy: Math.round(Math.sin(t * 50)), tint: Math.sin(t * 40) > 0.3 ? { color: '#fff2a0', alpha: 0.35 } : null }) };
      else if (t < 0.92) bram = { ...mix(charge, spot, easeIn(seg(t, 0.62, 0.92))), pose: P.hold(scene, m.bramble, -1.6, -1.2) };
      else if (t < 1.3 + (A.waves.length - 1) * 0.3) bram = { ...spot, pose: P.swing(scene, m.bramble, seg(t, 0.92, 1.02)) };
      else bram = { ...mix(spot, home.bramble, easeInOut(seg(t, 1.3 + (A.waves.length - 1) * 0.3, A.length - 0.05))), pose: null };
      return [
        { member: m.vesper, ...home.vesper, pose: t < 0.7 ? P.hold(scene, m.vesper, 1.2, 1.2, { glow: { color: '#fff2a0', size: 2 } }) : null },
        { member: m.bramble, ...bram },
      ];
    },
    front(ctx, A, t) {
      const tip = { x: A.home.vesper.x + 24, y: A.home.vesper.y - 38 };
      const axe = { x: A.home.bramble.x + 36, y: A.home.bramble.y - 34 };
      if (t > 0.3 && t < 0.62 && Math.sin(t * 60) > -0.4) bolt(ctx, tip, axe, Math.floor(t * 20));
      // His hair on end: sparks round his head.
      if (t > 0.35 && t < 0.95) for (let i = 0; i < 3; i++) if (Math.sin(t * 40 + i * 2) > 0.2) px(ctx, axe.x - 22 + i * 4, axe.y - 4 - (i % 2) * 3, '#fff2a0');
      // The jumps, foe to foe.
      for (let i = 1; i < A.waves.length; i++) {
        const at = 1.0 + i * 0.3;
        if (t < at - 0.12 || t > at + 0.12) continue;
        const from = i === 1 ? A.foe : (A.waves[i - 1].foes?.[0] ?? A.foe);
        for (const foe of A.waves[i].foes ?? []) bolt(ctx, from.center, foe.center, Math.floor(t * 30) + foe.pos.x);
      }
    },
    events: [[0.3, () => sfx('flare')], [0.92, () => sfx('chop')]],
    onBeat(A, i) {
      const list = i === 0 ? [A.foe] : A.waves[i].foes ?? [];
      for (const foe of list) {
        impact(A, foe, ['#ffffff', '#fff2a0', '#7fd0ff'], { big: i === 0, kind: i === 0 ? 'chop' : 'slash' });
        A.scene.fx.add('spark', foe.center);
      }
      sfx(i === 0 ? 'boom' : 'flare');
    },
  },

  // Ves's snow, Bramble rolling it bigger and bigger across the line.
  snowball: {
    uses: ['vesper', 'bramble'],
    length: (A) => 0.75 + A.waves.length * 0.36 + 0.75,
    beats: (A) => A.waves.map((_, i) => 0.75 + (i + 1) * 0.36),
    setup(A) {
      A.path = [{ x: A.home.bramble.x + 30, y: FLOOR - 4 }, ...A.waves.map((w) => ({ x: (w.foe ?? A.foe).center.x - 8, y: Math.min(FLOOR - 4, foeFeet(w.foe ?? A.foe)) }))];
    },
    ball(A, t) {
      const n = A.waves.length;
      const legs = clamp01((t - 0.75) / (n * 0.36)) * n;
      const i = Math.min(n - 1, Math.floor(legs));
      const at = t < 0.75 ? A.path[0] : mix(A.path[i], A.path[i + 1], legs - i);
      const grow = A.cast?.grow ?? 1.4;
      const r = 4 + Math.min(14, 3.2 * Math.log(1 + (t < 0.75 ? t / 0.75 : 1) + legs) * (grow / 1.4) * 2.2);
      return { ...at, r };
    },
    actors(A, t) {
      const { scene, m, home } = A;
      const end = 0.75 + A.waves.length * 0.36;
      const ball = ANIMS.snowball.ball(A, Math.min(t, end));
      let bram;
      if (t < 0.75) bram = { ...mix(home.bramble, { x: A.path[0].x - 10, y: A.path[0].y }, easeInOut(seg(t, 0.2, 0.75))), pose: P.reach(1.7, 1.7, { lean: 1 }) };
      else if (t < end) bram = { x: ball.x - ball.r - 6, y: ball.y, pose: P.reach(1.6, 1.6, { lean: 1, dy: stride(t) }) };
      else bram = { ...mix({ x: ball.x - ball.r - 6, y: ball.y }, home.bramble, easeInOut(seg(t, end + 0.1, end + 0.7))), pose: P.run(scene, m.bramble, t) };
      return [
        { member: m.vesper, ...home.vesper, flip: t < 0.6 && Math.sin(t * 22) < 0, pose: t < 0.6 ? P.hold(scene, m.vesper, -0.15, -0.2, { kind: 'umbrellaOpen' }) : null },
        { member: m.bramble, ...bram },
      ];
    },
    front(ctx, A, t) {
      const end = 0.75 + A.waves.length * 0.36;
      if (t < 0.6) for (let i = 0; i < 10; i++) px(ctx, A.path[0].x - 16 + ((i * 7) % 30), (t * 90 + i * 13) % 50 + A.path[0].y - 50, '#ffffff');
      if (t > end + 0.05) return;
      const b = ANIMS.snowball.ball(A, t);
      snowball(ctx, b.x, b.y - b.r, b.r, t * 9);
    },
    events: [[0.05, () => sfx('twirl')], [0.75, () => sfx('push')]],
    onBeat(A, i) {
      const foe = A.waves[i].foe ?? A.foe;
      impact(A, foe, ['#ffffff', '#bfe8ff', '#dceefa'], { big: i === A.waves.length - 1 });
      if (i === A.waves.length - 1) A.scene.bits.scatter(foe.center.x, foe.center.y, 24, ['#ffffff', '#dceefa'], { speed: 140, up: 60 });
      sfx('thud');
    },
  },

  // Bramble empties his pockets into the upturned umbrella; Ves spins it.
  acorn_hail: {
    uses: ['vesper', 'bramble'],
    length: (A) => 0.75 + A.waves.length * 0.17 + 0.5,
    beats: (A) => A.waves.map((_, i) => 0.75 + i * 0.17 + 0.12),
    actors(A, t) {
      const { scene, m, home } = A;
      const spin = t > 0.6 && t < 0.75 + A.waves.length * 0.17;
      return [
        { member: m.vesper, ...home.vesper, flip: spin && Math.sin(t * 24) < 0, pose: P.hold(scene, m.vesper, Math.PI - 0.15, 2.6, { kind: 'umbrellaOpen' }) },
        { member: m.bramble, ...mix(home.bramble, { x: home.vesper.x - 14, y: home.bramble.y - 6 }, easeInOut(seg(t, 0, 0.25)) * (1 - easeInOut(seg(t, 0.62, 0.9)))), pose: t > 0.2 && t < 0.6 ? P.reach(2.0, 2.0, { dy: Math.round(Math.sin(t * 40)) }) : null },
      ];
    },
    front(ctx, A, t) {
      const bowl = { x: A.home.vesper.x + 16, y: A.home.vesper.y - 6 };
      // Out of his pockets into the bowl.
      if (t > 0.2 && t < 0.6) for (let i = 0; i < 4; i++) {
        const p = ((t - 0.2) * 4 + i / 4) % 1;
        const at = arc({ x: A.home.vesper.x - 6, y: A.home.bramble.y - 26 }, bowl, p, 12);
        prop(ctx, ACORN, ACORN_PALETTE, at.x, at.y, { rot: p * 5 });
      }
      // Each volley flies out at every enemy.
      A.waves.forEach((w, i) => {
        const start = 0.75 + i * 0.17 - 0.1;
        const p = seg(t, start, start + 0.22);
        if (p <= 0 || p >= 1) return;
        for (const foe of A.foes) {
          const at = arc(bowl, { x: foe.center.x + ((i * 7) % 11) - 5, y: foe.center.y + ((i * 5) % 9) - 4 }, p, 22);
          prop(ctx, ACORN, ACORN_PALETTE, at.x, at.y, { rot: t * 14 + i });
        }
      });
    },
    events: [[0.2, () => sfx('pouch')], [0.62, () => sfx('twirl')]],
    onBeat(A) {
      for (const foe of A.foes) {
        A.scene.bits.scatter(foe.center.x, foe.center.y, 3, ['#c08a4e', '#7a5a32'], { speed: 60 });
        foe.flash = 0.08;
      }
      sfx('knockShort');
    },
  },

  // The three of them swing a hung log; the note shakes the petals off everything.
  ring_out: {
    uses: ['hero', 'vesper', 'bramble'],
    length: 2.3,
    beats: [1.25],
    setup(A) {
      A.rig = { x: 150, y: 140 };
    },
    swingAt(t) {
      if (t < 0.35) return 0;
      if (t < 0.85) return -easeOut(seg(t, 0.35, 0.85)) * 0.75;
      if (t < 1.2) return lerp(-0.75, 0.55, easeIn(seg(t, 0.85, 1.2)));
      return 0.55 * Math.cos((t - 1.2) * 7) * Math.exp(-(t - 1.2) * 2.2);
    },
    actors(A, t) {
      const { scene, m, home } = A;
      const sw = ANIMS.ring_out.swingAt(t);
      const logAt = { x: A.rig.x + Math.sin(sw) * 40, y: A.rig.y - 62 + Math.cos(sw) * 40 };
      const holding = t > 0.3 && t < 1.15;
      const spots = { bramble: { x: logAt.x - 24, y: 150 }, vesper: { x: logAt.x - 8, y: 146 }, hero: { x: logAt.x + 8, y: 144 } };
      const go = easeInOut(seg(t, 0, 0.3));
      const back = easeInOut(seg(t, 1.6, 2.2));
      return ['bramble', 'vesper', 'hero'].map((id) => {
        const target = holding ? spots[id] : { x: A.rig.x - 30 + ['bramble', 'vesper', 'hero'].indexOf(id) * 16, y: 150 - ['bramble', 'vesper', 'hero'].indexOf(id) * 3 };
        const at = mix(mix(home[id], target, go), home[id], back);
        return { member: m[id], ...at, pose: holding ? P.reach(1.6, 1.6, { lean: t > 0.85 ? 1 : -1, bare: false }) : null };
      });
    },
    back(ctx, A, t) {
      const alpha = easeOut(seg(t, 0, 0.3)) * (1 - seg(t, 1.9, 2.3));
      logRig(ctx, A.rig.x, A.rig.y, ANIMS.ring_out.swingAt(t), alpha);
    },
    events: [[0.35, () => sfx('creak')], [0.85, () => sfx('whoosh')], [1.2, (A) => {
      sfx('toll');
      for (let k = 0; k < 3; k++) A.scene.bits.ring(A.rig.x + 30, A.rig.y - 30, { speed: 160 + k * 60, life: 0.9, color: k ? '#fff2a0' : '#ffffff', width: 3 });
      A.scene.fx.add('petals', { style: 'fall', points: A.foes.map((f) => f.center) });
      A.scene.fx.add('petals', { x: A.rig.x + 30, y: A.rig.y - 30, style: 'ring' });
    }], [1.25, (A) => { for (const foe of A.foes) impact(A, foe, ['#fff2a0', '#ffffff']); }]],
  },

  // All three charging in from three sides.
  three_as_one: {
    uses: ['hero', 'vesper', 'bramble'],
    length: 1.9,
    beats: [0.85],
    actors(A, t) {
      const { scene, m, home } = A;
      const mid = middleOf(A.foes);
      const go = easeIn(seg(t, 0.15, 0.82));
      const back = easeInOut(seg(t, 1.2, 1.8));
      const meet = { hero: { x: mid.x - 22, y: Math.min(FLOOR - 2, mid.y + 22) }, vesper: { x: mid.x - 4, y: mid.y - 6 }, bramble: { x: mid.x + 16, y: Math.min(FLOOR - 2, mid.y + 26) } };
      // Ves from above; Bramble round the back, in from the right.
      const ves = t < 0.82 ? arc(home.vesper, meet.vesper, go, 60) : mix(meet.vesper, home.vesper, back);
      const bramRound = t < 0.82 ? (go < 0.5 ? mix(home.bramble, { x: 340, y: FLOOR - 2 }, go * 2) : mix({ x: 340, y: FLOOR - 2 }, meet.bramble, (go - 0.5) * 2)) : mix(meet.bramble, home.bramble, back);
      const hero = t < 0.82 ? mix(home.hero, meet.hero, go) : mix(meet.hero, home.hero, back);
      const sw = seg(t, 0.72, 0.88);
      const posed = (member, run) => (t < 0.7 || t > 1.2 ? run : P.swing(scene, member, sw));
      return [
        { member: m.bramble, ...bramRound, flip: t < 0.82 && go > 0.5, pose: posed(m.bramble, P.run(scene, m.bramble, t)) },
        { member: m.hero, ...hero, pose: posed(m.hero, P.run(scene, m.hero, t)) },
        { member: m.vesper, ...ves, pose: t < 0.7 ? P.hold(scene, m.vesper, -0.1, -0.15, { kind: 'umbrellaOpen' }) : t < 1.2 ? P.swing(scene, m.vesper, sw) : null },
      ];
    },
    events: [[0.15, () => sfx('charge')], [0.8, () => sfx('slash')], [0.85, (A) => {
      const mid = middleOf(A.foes);
      for (const color of ['#ff8c1a', '#9a7ad8', '#e0662c']) A.scene.bits.ring(mid.x, mid.y, { speed: 120 + Math.random() * 80, color, width: 3, life: 0.6 });
      for (const foe of A.foes) impact(A, foe, ['#ffffff', '#ff8c1a', '#9a7ad8', '#e0662c'], { big: true });
      sfx('boom');
    }]],
  },

  // Bramble on the hero's shoulders on Ves's open umbrella, and down they all come.
  pyramid: {
    uses: ['hero', 'vesper', 'bramble'],
    length: (A) => (A.waves.length > 1 ? 2.75 : 2.45),
    beats: (A) => (A.waves.length > 1 ? [1.6, 1.95] : [1.6]),
    actors(A, t) {
      const { scene, m, home } = A;
      // The stack's base: Ves's hands on the handle, rising on the wind, then over the target, then down.
      const start = { x: home.vesper.x + 24, y: home.vesper.y };
      const high = { x: A.foe.center.x - 6, y: Math.max(48, A.foe.pos.y) - 8 };
      const land = { x: A.foe.center.x - 6, y: Math.min(FLOOR - 2, foeFeet(A.foe) + 4) };
      let base;
      if (t < 0.35) base = mix(home.vesper, start, easeInOut(t / 0.35));
      else if (t < 1.25) base = arc(start, high, easeInOut(seg(t, 0.35, 1.25)), 30);
      else if (t < 1.6) base = mix(high, land, easeIn(seg(t, 1.3, 1.6)));
      else base = land;
      const stacked = t > 0.3 && t < 1.75;
      const ves = { member: m.vesper, ...(t < 1.75 ? base : mix(land, home.vesper, easeInOut(seg(t, 1.85, 2.35)))), pose: t > 0.2 && t < 1.75 ? P.hold(scene, m.vesper, -0.05, -0.1, { kind: 'umbrellaOpen', reach: 1.2 }) : null };
      const topOfCanopy = { x: base.x + 2, y: base.y - tall(m.vesper) - 16 };
      const heroStack = { x: topOfCanopy.x, y: topOfCanopy.y };
      const bramStack = { x: heroStack.x - 2, y: heroStack.y - tall(m.hero) + 10 };
      const diving = t > 1.3 && t < 1.75;
      const hero = stacked
        ? { ...heroStack, pose: diving ? { weapon: scene.moves.hold(kindOf(scene, m.hero), lerp(0.5, Math.PI * 0.85, seg(t, 1.3, 1.5)), 2.6, 1), smear: t > 1.45 ? { from: 1.5, to: Math.PI * 0.85, colors: ['#ffffff', '#ffe14d', '#4fe3d0'], alpha: 1, big: true } : null, crouch: 1 } : P.hold(scene, m.hero, -0.1, -0.1, { glow: { color: '#ffe14d', size: 2, star: true } }) }
        : { ...(t <= 0.3 ? mix(home.hero, { x: start.x, y: start.y - 40 }, easeInOut(seg(t, 0, 0.3))) : mix(land, home.hero, easeInOut(seg(t, 1.8, 2.3)))), pose: P.run(scene, m.hero, t) };
      const bram = stacked
        ? { ...bramStack, pose: diving ? P.swing(scene, m.bramble, seg(t, 1.35, 1.55)) : P.hold(scene, m.bramble, -0.6, -0.5) }
        : { ...(t <= 0.3 ? mix(home.bramble, { x: start.x, y: start.y - 80 }, easeInOut(seg(t, 0, 0.3))) : mix(land, home.bramble, easeInOut(seg(t, 1.9, 2.4)))), pose: P.run(scene, m.bramble, t) };
      return [ves, { member: m.hero, ...hero }, { member: m.bramble, ...bram }];
    },
    events: [[0.3, () => sfx('umbrella')], [0.4, () => sfx('whoosh')], [1.3, () => sfx('charge')], [1.6, (A) => {
      impact(A, A.foe, ['#ffffff', '#ffe14d', '#ff8c1a', '#9a7ad8'], { big: true });
      for (const color of ['#ff8c1a', '#9a7ad8', '#e0662c']) A.scene.bits.ring(A.foe.center.x, A.foe.center.y, { speed: 140 + Math.random() * 80, color, width: 3, life: 0.7 });
      A.scene.bits.dust(A.foe.center.x, foeFeet(A.foe), 60, 16);
      A.scene.fx.add('petals', { ...A.foe.center, style: 'burst', big: true });
      sfx('boom');
    }], [1.95, (A) => { for (const foe of A.waves[1]?.foes ?? []) impact(A, foe, ['#ffffff', '#ffe14d']); sfx('thud'); }]],
  },

  // All three under the umbrella, in Bramble's trench.
  // ---- Ves's own (draft, 8 Dec 2026) ----

  // Ves fans one great gust behind the hero and lets him go on it: he's blown across, spinning sword-first, into one
  // enemy (at a full gale, on through a second), and tumbles home. How hard he flies is how well you timed it.
  blown_away: {
    uses: ['hero', 'vesper'],
    length: (A) => (A.waves.length > 1 ? 1.95 : 1.65),
    beats: (A) => (A.waves.length > 1 ? [0.62, 0.92] : [0.62]),
    setup(A) {
      A.s = A.cast.gust?.strength ?? 1;
      A.spot = before(A.foe, 10);
      A.second = A.waves[1]?.foe ?? null;
      A.spot2 = A.second ? before(A.second, 10) : null;
    },
    actors(A, t) {
      const { scene, m, home } = A;
      // Ves: one big fanning stroke of the open umbrella, held through, then back to rest.
      const fan = easeOut(seg(t, 0, 0.22));
      const ves = { member: m.vesper, ...home.vesper, pose: t < 0.95 ? P.hold(scene, m.vesper, lerp(-0.7, 1.7, fan), lerp(-0.5, 1.5, fan), { kind: 'umbrellaOpen', lean: t > 0.08 && t < 0.6 ? 1 : 0 }) : null };
      const spins = A.s >= 0.92 ? 2 : 1;
      const end = A.spot2 ?? A.spot;
      const backAt = A.spot2 ? 1.08 : 0.8;
      let hero;
      if (t < 0.12) hero = { ...home.hero, pose: P.hold(scene, m.hero, 1.4, 1.6, { crouch: 2 }) };
      else if (t < 0.62) {
        const p = seg(t, 0.12, 0.62);
        hero = { ...arc(home.hero, A.spot, easeIn(p), 8 + 16 * A.s), rot: easeInOut(p) * TAU * spins, pose: p < 0.8 ? P.hold(scene, m.hero, 1.7, 1.9, { lean: 1 }) : P.swing(scene, m.hero, seg(p, 0.8, 1)) };
      } else if (A.spot2 && t < 0.92) {
        const p = seg(t, 0.62, 0.92);
        hero = { ...arc(A.spot, A.spot2, easeOut(p), 14), rot: p * TAU, pose: p < 0.6 ? P.hold(scene, m.hero, 1.7, 1.9, { lean: 1 }) : P.swing(scene, m.hero, seg(p, 0.6, 1)) };
      } else if (t < backAt) hero = { ...end, pose: P.hold(scene, m.hero, 2.3, 2.3, { crouch: 2 }) };
      else hero = { ...arc(end, home.hero, easeInOut(seg(t, backAt, A.length - 0.05)), 22), rot: -seg(t, backAt, A.length - 0.05) * TAU, pose: P.hold(scene, m.hero, 0.6, 1.6, { crouch: 1 }) };
      return [ves, { member: m.hero, ...hero }];
    },
    back(ctx, A, t) {
      // The gust: streaks from her umbrella out along his flight, thicker the harder it blew.
      if (t > 0.75) return;
      const from = { x: A.home.vesper.x + 10, y: A.home.vesper.y - 30 };
      const to = { x: (A.spot2 ?? A.spot).x + 20, y: A.spot.y - 24 };
      gustStreaks(ctx, from, to, t, (0.35 + 0.65 * A.s) * (1 - seg(t, 0.55, 0.75)), 26);
    },
    events: [[0.02, () => sfx('umbrella')], [0.12, () => sfx('whoosh')], [0.5, () => sfx('slash')]],
    onBeat(A, i) {
      const foe = i === 0 ? A.foe : A.second;
      impact(A, foe, ['#ffffff', '#d8f0fa', '#b48cff'], { big: i === 0 && A.s >= 0.92 });
      sfx(i === 0 ? 'thud' : 'slash');
    },
  },

  // Bramble grabs the handle of her open umbrella; her wind geyser takes the pair of them up; he drifts over one
  // enemy, lets go and comes down hatchet-first. The umbrella drifts back down to her.
  dropping_in: {
    uses: ['vesper', 'bramble'],
    length: 2.05,
    beats: [1.32],
    setup(A) {
      A.grip = { x: A.home.vesper.x + 16, y: A.home.vesper.y };
      A.up = { x: A.grip.x + 4, y: A.grip.y - 34 };
      // Low enough that the umbrella over his head stays on screen.
      A.over = { x: A.foe.center.x - 6, y: Math.max(tall(A.m.bramble) + 30, A.foe.pos.y - 8) };
      A.land = { x: A.foe.center.x - 6, y: Math.min(FLOOR - 2, foeFeet(A.foe)) };
    },
    bramAt(A, t) {
      const { scene, m, home } = A;
      const sway = Math.sin(t * 6) * 0.1;
      if (t < 0.3) return { ...mix(home.bramble, A.grip, easeInOut(t / 0.3)), pose: P.run(scene, m.bramble, t) };
      if (t < 0.5) return { ...mix(A.grip, A.up, easeOut(seg(t, 0.3, 0.5))), rot: sway, pivot: 1, pose: P.reach(0.1, 0.1, { bare: false, dy: -1 }), hanging: true };
      if (t < 1.12) return { ...arc(A.up, A.over, easeInOut(seg(t, 0.5, 1.12)), 14), rot: sway, pivot: 1, pose: P.reach(0.1, 0.1, { bare: false }), hanging: true };
      if (t < 1.32) return { ...mix(A.over, A.land, easeIn(seg(t, 1.12, 1.32))), rot: seg(t, 1.12, 1.32) * 0.4, pose: P.swing(scene, m.bramble, seg(t, 1.14, 1.3)) };
      if (t < 1.5) return { ...A.land, pose: P.hold(scene, m.bramble, 2.2, 2.2, { crouch: 2 }) };
      return { ...arc(A.land, home.bramble, easeInOut(seg(t, 1.5, 1.98)), 22), pose: P.hold(scene, m.bramble, 0.5, 1.2) };
    },
    canopyAt(A, t) {
      const b = ANIMS.dropping_in.bramAt(A, Math.min(t, 1.12));
      const hand = { x: b.x + 3, y: b.y - tall(A.m.bramble) - 4 };
      if (t < 1.12) return hand;
      // Let go of: it bobs up a little, then drifts back down into her hand.
      const rest = { x: A.home.vesper.x + 8, y: A.home.vesper.y - 44 };
      return arc(hand, rest, easeInOut(seg(t, 1.12, 1.9)), 18);
    },
    actors(A, t) {
      const { scene, m, home } = A;
      let ves;
      if (t < 0.45) ves = P.hold(scene, m.vesper, -0.15, -0.2, { kind: 'umbrellaOpen', crouch: t > 0.25 ? 1 : 0 });
      else if (t < 1.9) ves = P.reach(lerp(0.2, 0.7, seg(t, 1.12, 1.6)), lerp(0.2, 0.7, seg(t, 1.12, 1.6)));
      else ves = null;
      const bram = ANIMS.dropping_in.bramAt(A, t);
      return [{ member: m.vesper, ...home.vesper, pose: ves }, { member: m.bramble, ...bram }];
    },
    back(ctx, A, t) {
      // The geyser under them as they go up.
      if (t > 0.25 && t < 0.8) {
        const k = 1 - seg(t, 0.6, 0.8);
        ctx.save();
        ctx.globalAlpha = 0.8 * k;
        for (let i = 0; i < 12; i++) {
          const rise = (t * 2.4 + i / 12) % 1;
          const x = A.grip.x - 8 + ((i * 5) % 17);
          ctx.fillStyle = i % 3 ? '#d8f0fa' : '#ffffff';
          ctx.fillRect(Math.round(x), Math.round(A.grip.y - rise * 60), 1, 5);
        }
        ctx.restore();
      }
      // The umbrella: in her hands until 0.45, then over his head, then drifting home.
      if (t < 0.45 || t >= 1.9) return;
      const at = ANIMS.dropping_in.canopyAt(A, t);
      ctx.fillStyle = '#1a0f1c';
      ctx.fillRect(Math.round(at.x), Math.round(at.y - 2), 1, 8);
      canopy(ctx, at.x, at.y - 2, 30);
    },
    events: [
      [0.3, (A) => { sfx('lift'); A.scene.bits.dust(A.grip.x, A.grip.y, 10, 6); }],
      [0.55, () => sfx('flutter')],
      [1.12, () => sfx('whoosh')],
      [1.86, () => sfx('umbrella')],
    ],
    onBeat(A) {
      impact(A, A.foe, ['#ffffff', '#ff8c3a', '#d8f0fa'], { big: true, kind: 'chop' });
      A.scene.bits.dust(A.land.x, A.land.y, 16, 8);
      sfx('chop');
    },
  },

  // All three step up; Ves spins the open umbrella, the hero and Bramble fan with their weapons, and one gust goes
  // through every enemy; then she swings it back, and a cool breeze comes back over the three of them.
  good_airing: {
    uses: ['hero', 'vesper', 'bramble'],
    length: 2.25,
    beats: [1.1],
    actors(A, t) {
      const { scene, m, home } = A;
      const go = easeInOut(seg(t, 0, 0.3)) * (1 - easeInOut(seg(t, 1.85, 2.2)));
      const at = (id) => ({ x: home[id].x + 12 * go, y: home[id].y });
      let vesPose = null;
      let flip = false;
      if (t >= 0.25 && t < 1.15) {
        vesPose = P.hold(scene, m.vesper, -0.15, -0.2, { kind: 'umbrellaOpen', crouch: t > 0.95 ? 1 : 0 });
        flip = Math.sin(t * 22) < 0;
      } else if (t >= 1.15 && t < 1.85) {
        const back = easeInOut(seg(t, 1.15, 1.45));
        vesPose = P.hold(scene, m.vesper, lerp(1.4, -1.3, back), lerp(1.3, -1.1, back), { kind: 'umbrellaOpen', lean: back > 0.5 ? 0 : 1 });
      }
      const fanning = t >= 0.3 && t < 1.1;
      const fan = (id, phase) => {
        if (!fanning) return null;
        const a = Math.sin((t - 0.3) * 17 + phase) * 1.9 + 0.4;
        return P.hold(scene, m[id], a, a * 0.8 + 0.3, { lean: 1 });
      };
      return [
        { member: m.vesper, ...at('vesper'), flip, pose: vesPose },
        { member: m.hero, ...at('hero'), pose: fan('hero', 0) },
        { member: m.bramble, ...at('bramble'), pose: fan('bramble', 1.7) },
      ];
    },
    front(ctx, A, t) {
      const mid = A.scene.partyMiddle();
      const foes = middleOf(A.foes);
      // Out: a broad gust from the party through the enemies.
      if (t > 0.45 && t < 1.3) gustStreaks(ctx, { x: mid.x, y: mid.y - 10 }, { x: foes.x + 60, y: foes.y }, t, 1 - seg(t, 1.1, 1.3), 60);
      // Back: a cool breeze over the party, with a glint here and there.
      if (t > 1.2 && t < 1.95) {
        const k = seg(t, 1.2, 1.4) * (1 - seg(t, 1.75, 1.95));
        gustStreaks(ctx, { x: mid.x + 70, y: mid.y - 6 }, { x: mid.x - 70, y: mid.y - 6 }, t, k, 50, '#c8f5dc');
        for (let i = 0; i < 8; i++) {
          if (Math.sin(t * 9 + i * 1.7) < 0.4) continue;
          px(ctx, mid.x - 50 + ((i * 29) % 100), mid.y - 40 + ((i * 17) % 50), i % 2 ? '#ffffff' : '#c8f5dc', 1);
        }
      }
    },
    events: [[0.28, () => sfx('twirl')], [0.6, () => sfx('whoosh')], [1.25, () => sfx('whoosh')]],
    onBeat(A) {
      for (const foe of A.foes) impact(A, foe, ['#ffffff', '#d8f0fa', '#b48cff']);
      sfx('thud');
    },
  },

  huddle: {
    uses: ['hero', 'vesper', 'bramble'],
    length: 1.9,
    beats: [],
    setup(A) {
      const mid = A.scene.partyMiddle();
      A.spot = { x: mid.x + 6, y: FLOOR - 10 };
    },
    actors(A, t) {
      const { scene, m, home } = A;
      const go = easeInOut(seg(t, 0, 0.45));
      const back = easeInOut(seg(t, 1.35, 1.85));
      const spots = { bramble: { x: A.spot.x - 14, y: A.spot.y + 4 }, vesper: { x: A.spot.x, y: A.spot.y }, hero: { x: A.spot.x + 14, y: A.spot.y + 2 } };
      return ['bramble', 'hero', 'vesper'].map((id) => {
        const at = mix(mix(home[id], spots[id], go), home[id], back);
        const digging = id === 'bramble' && t > 0.4 && t < 0.9;
        let pose = null;
        if (id === 'vesper' && t > 0.45 && t < 1.35) pose = P.hold(scene, m.vesper, -0.05, -0.1, { kind: 'umbrellaOpen', crouch: 2 });
        else if (digging) pose = P.hold(scene, m.bramble, lerp(2.4, 3.0, Math.abs(Math.sin(t * 16))), 2.4, { crouch: 2, lean: 1 });
        else if (t > 0.45 && t < 1.35) pose = P.hold(scene, m[id], 0.6, 1.8, { crouch: 2 });
        return { member: m[id], ...at, pose };
      });
    },
    front(ctx, A, t) {
      // The trench's lip, dug in front of them.
      const grow = easeOut(seg(t, 0.45, 0.9));
      if (grow > 0) drawTrench(ctx, A.spot.x, A.spot.y + 6, grow, 1);
    },
    events: [[0.45, () => sfx('umbrella')], [0.5, (A) => { for (let i = 0; i < 6; i++) A.scene.bits.chip(A.spot.x - 10, A.spot.y, { vx: -20 + Math.random() * 60, vy: -80 - Math.random() * 40, color: '#5a3a1e', floor: A.spot.y + 6 }); sfx('stepDirt'); }]],
  },
};

// ---------------------------------------------------------------- live pieces (drawn while a phase runs)

// Where the two stand on the saw: either side of the enemy.
export function sawSpots(foe) {
  const y = Math.min(FLOOR - 2, foeFeet(foe));
  const half = Math.max(18, foe.sprite.width * SC / 2 + 10);
  return { hero: { x: foe.center.x - half, y }, bramble: { x: Math.min(312, foe.center.x + half), y }, y: y - 18 };
}

// The saw going: `shift` how far it's pulled toward the hero (-1..1), `t` the time since it started, `walk`
// how far they've come out to it (0..1).
export function drawSaw(ctx, scene, foe, shift, t, walk) {
  const m = { hero: scene.hero, bramble: scene.party.find((p) => p.id === 'bramble') };
  // (8 Dec 2026) The real two step aside while these are drawn, or both showed twice ("it duped Bramble and the hero").
  // The cast's end puts them back (teamUps.js, cast.members).
  m.hero.offstage = true;
  if (m.bramble) m.bramble.offstage = true;
  const s = sawSpots(foe);
  const homeH = feetOf(scene, m.hero);
  const homeB = feetOf(scene, m.bramble);
  const w = easeInOut(walk);
  const off = shift * 10;
  const hAt = mix(homeH, { x: s.hero.x - Math.max(0, -off) * 0.4, y: s.hero.y }, w);
  // Bramble goes round behind it.
  const bAt = w < 1 ? arc(homeB, s.bramble, w, 30) : { x: s.bramble.x + Math.max(0, off) * 0.4, y: s.bramble.y };
  body(ctx, scene, m.bramble, bAt.x, bAt.y, { flip: true, pose: w < 1 ? P.run(scene, m.bramble, t) : P.reach(1.6, 1.6, { lean: off > 0 ? 1 : 0 }) });
  if (w >= 1) saw(ctx, { x: s.hero.x + 12 - off, y: s.y }, { x: s.bramble.x - 12 - off, y: s.y }, off);
  body(ctx, scene, m.hero, hAt.x, hAt.y, { pose: w < 1 ? P.run(scene, m.hero, t) : P.reach(1.6, 1.6, { lean: off < 0 ? 1 : 0 }) });
}

// Sawdust off a stroke.
export function sawdust(scene, foe, side) {
  const s = sawSpots(foe);
  for (let i = 0; i < 6; i++) scene.bits.puff(foe.center.x + (Math.random() - 0.5) * 16, s.y + 3, { vx: side * (20 + Math.random() * 40), vy: -10 - Math.random() * 20, r: 1.5, grow: 5, color: '#e0c890', life: 0.6 });
}

// Where Bramble lands behind an enemy he was flung over.
export function flingSpot(scene, foe) {
  return { x: Math.min(306, foe.pos.x + foe.sprite.width * SC + 10), y: Math.min(FLOOR - 2, foeFeet(foe)) };
}

// Where the hero and Bramble hide: between their places.
export function hideSpot(scene) {
  const h = feetOf(scene, scene.hero);
  const bram = scene.party.find((p) => p.id === 'bramble');
  const b = bram ? feetOf(scene, bram) : h;
  return { x: Math.round((h.x + b.x) / 2) + 4, y: Math.round((h.y + b.y) / 2) + 6 };
}

// The bush with their two heads in it (while they hide).
export function drawHidden(ctx, scene, t) {
  const spot = hideSpot(scene);
  const bram = scene.party.find((p) => p.id === 'bramble');
  const peek = Math.round(Math.max(0, Math.sin(t * 1.7)) * 3);
  const peek2 = Math.round(Math.max(0, Math.sin(t * 1.7 + 2)) * 3);
  // Heads first, then the bush over their necks.
  head(ctx, scene.hero, spot.x + 8, spot.y - 18 - peek, 7);
  if (bram) head(ctx, bram, spot.x - 6, spot.y - 16 - peek2, 7, true);
  bush(ctx, scene, spot.x, spot.y + 2);
}

// The bird, circling or diving.
export function drawBird(ctx, x, y, t, dive) {
  const frame = dive ? BIRD_FRAMES.dive : Math.floor(t * 10) % 2 ? BIRD_FRAMES.up : BIRD_FRAMES.down;
  prop(ctx, frame, BIRD_PALETTE, x, y, { flip: !dive && Math.cos(t * 1.3) < 0 });
}

// A sunshower over the whole stage: warm light, light rain, a rainbow. `k` how far in it is (0..1).
export function drawSunshower(ctx, scene, k, t) {
  if (k <= 0) return;
  ctx.save();
  ctx.globalAlpha = 0.16 * k;
  const glow = ctx.createLinearGradient(0, 0, 0, 164);
  glow.addColorStop(0, '#ffd25e');
  glow.addColorStop(1, 'rgba(255, 210, 94, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 320, 164);
  // Light shafts.
  ctx.globalAlpha = 0.09 * k;
  ctx.fillStyle = '#fff2b0';
  for (let i = 0; i < 4; i++) {
    const x = 40 + i * 80 + Math.sin(t * 0.6 + i) * 8;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 18, 0);
    ctx.lineTo(x + 52, 164);
    ctx.lineTo(x + 30, 164);
    ctx.fill();
  }
  // Rain, lit gold here and there.
  ctx.globalAlpha = 0.55 * k;
  for (let i = 0; i < 46; i++) {
    const x = ((i * 53) % 330) + ((t * 30) % 10) - 5;
    const y = (i * 37 + t * 210) % 180 - 10;
    ctx.fillStyle = i % 5 === 0 ? '#ffe14d' : '#bfe8ff';
    ctx.fillRect(Math.round(x), Math.round(y), 1, 4);
  }
  ctx.restore();
  rainbow(ctx, 210, 150, 150, 0.32 * k);
}

// The trench's earth lip in front of the party (Huddle), `k` how dug it is.
export function drawTrench(ctx, x, y, k, alpha) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  const w = Math.round(30 * k) + 6;
  ctx.fillStyle = '#1a1010';
  ctx.beginPath();
  ctx.ellipse(x + 20, y, w * 0.45 + 2, 6, 0, Math.PI, TAU);
  ctx.fill();
  ctx.fillStyle = '#5a3a1e';
  ctx.beginPath();
  ctx.ellipse(x + 20, y, w * 0.45, 5, 0, Math.PI, TAU);
  ctx.fill();
  ctx.fillStyle = '#7a5032';
  ctx.fillRect(Math.round(x + 20 - w * 0.3), Math.round(y - 4), Math.round(w * 0.5), 2);
  ctx.restore();
}

// The little canopy circling the shadow in the box (Parasol Parry), at (x, y).
export function drawParryCanopy(ctx, x, y, t) {
  const spin = Math.sin(t * 9) > 0;
  ctx.fillStyle = '#1a0f1c';
  ctx.fillRect(Math.round(x - 5), Math.round(y - 3), 10, 4);
  ctx.fillRect(Math.round(x - 3), Math.round(y - 5), 6, 2);
  ctx.fillStyle = spin ? '#a8608a' : '#7a3a5e';
  ctx.fillRect(Math.round(x - 4), Math.round(y - 2), 8, 2);
  ctx.fillStyle = spin ? '#7a3a5e' : '#a8608a';
  ctx.fillRect(Math.round(x - 2), Math.round(y - 4), 4, 2);
  ctx.fillStyle = '#f0c050';
  ctx.fillRect(Math.round(x), Math.round(y), 1, 3);
}

// A slingshot star stuck on a marked enemy, twinkling.
export function drawMark(ctx, foe, t) {
  const x = foe.pos.x + 4;
  const y = foe.pos.y + 4;
  star(ctx, x, y, Math.sin(t * 6) > 0 ? 2 : 1, '#bfe8ff');
}

// Drips off a soaked enemy.
export function drawSoaked(ctx, foe, t) {
  for (let i = 0; i < 3; i++) {
    const k = (t * 1.6 + i / 3) % 1;
    px(ctx, foe.pos.x + 6 + i * (foe.sprite.width * SC - 12) / 2, foe.center.y + k * 26, '#5fb8ff', 1);
  }
}

// A small star over each of the party still to be guarded by the Canopy of Stars.
export function drawCanopyGuard(ctx, scene, members, t) {
  for (const member of members) {
    if (member.hp <= 0) continue;
    const f = feetOf(scene, member);
    star(ctx, f.x, f.y - tall(member) - 8 + Math.sin(t * 4) * 2, 1, '#ffe14d');
  }
}

// ---------------------------------------------------------------- drawing a running animation

// Everything in an animation at time t (stage space). Its members are drawn here, not by the stage.
export function drawAnim(ctx, anim, A, t) {
  anim.back?.(ctx, A, t);
  const list = anim.actors?.(A, t) ?? [];
  const earlier = anim.actors?.(A, Math.max(0, t - 0.035)) ?? [];
  list.forEach((a, i) => {
    const was = earlier.find((e) => e.member === a.member) ?? earlier[i];
    // Afterimages behind anything moving fast.
    if (was && Math.hypot(a.x - was.x, a.y - was.y) > 3) {
      const ghost = { pose: a.pose, rot: was.rot ?? 0, flip: a.flip, pivot: a.pivot };
      body(ctx, A.scene, a.member, was.x - (a.x - was.x), was.y - (a.y - was.y), { ...ghost, alpha: 0.12 * (a.alpha ?? 1) });
      body(ctx, A.scene, a.member, was.x, was.y, { ...ghost, alpha: 0.28 * (a.alpha ?? 1) });
    }
    body(ctx, A.scene, a.member, a.x, a.y, { pose: a.pose, rot: a.rot ?? 0, flip: a.flip ?? false, alpha: a.alpha ?? 1, pivot: a.pivot ?? 0.5 });
  });
  anim.front?.(ctx, A, t);
}

// ---------------------------------------------------------------- the name card

// Its length: the full card, or the quick one.
export const CARD_FULL = 1.75;
export const CARD_QUICK = 0.6;

// Card petals (UI space): [{ x, y, vx, vy, t, life, color }].
function cardPetals(card, x, y) {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * TAU + Math.random() * 0.3;
    const v = 120 + Math.random() * 220;
    card.petals.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, life: 0.8 + Math.random() * 0.6, color: ['#ffd6e4', '#ff9ec0', '#ffffff', GRAFT_GOLD][i % 4] });
  }
}

export function startCard(card) {
  card.petals = [];
  card.stamped = false;
  card.slid = false;
  card.named = false;
}

export function updateCard(card, dt) {
  card.t = (card.t ?? 0) + dt;
  for (const p of card.petals) {
    p.t += dt;
    p.vy += 260 * dt;
    p.vx *= 1 - dt * 1.5;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  card.petals = card.petals.filter((p) => p.t < p.life);
  if (card.full) {
    if (!card.slid && card.t >= 0.15) { card.slid = true; sfx('whoosh'); }
    if (!card.stamped && card.t >= 0.55) { card.stamped = true; sfx('clack'); sfx('knockDry'); cardPetals(card, UI_WIDTH / 2, 150); }
    if (!card.named && card.t >= 0.68) { card.named = true; sfx('shimmer'); }
  } else if (!card.stamped && card.t >= 0.08) {
    card.stamped = true;
    sfx('clack');
  }
}

// The name, letters coloured by member, split down the middle (thirds for three).
function splitName(ctx, name, x, y, size, ids, reveal) {
  const w = textWidth(ctx, name, size);
  const left = x - w / 2;
  ids.forEach((id, i) => {
    ctx.save();
    ctx.beginPath();
    // (7 Dec 2026) The first slice starts 20 px early (for the outline), so it's 20 px wider too: it used to stop
    // short, leaving a blank strip in the middle of every name ("Le  Up", "Umbre  a Vault").
    ctx.rect(left + (w * i) / ids.length - (i === 0 ? 20 : 0), y - 10, w / ids.length + (i === 0 ? 20 : 0) + (i === ids.length - 1 ? 20 : 0), size + 20);
    ctx.rect(0, 0, 0, 0);
    ctx.clip();
    ctx.beginPath();
    ctx.rect(left - 20, y - 10, (w + 40) * reveal, size + 20);
    ctx.clip();
    drawText(ctx, name, x, y, { size, color: TIP_COLORS[id], align: 'center', outline: '#05030f', shadow: '#05030f' });
    ctx.restore();
  });
}

// The card, over everything (UI space).
export function drawCard(ctx, scene, card, team) {
  const t = card.t ?? 0;
  const ids = team.members;
  const end = card.full ? CARD_FULL : CARD_QUICK;
  const out = 1 - seg(t, end - 0.18, end);
  if (!card.full) {
    // The quick one: a gold band across the stage, the crest and the name.
    const inK = easeOut(seg(t, 0, 0.12));
    ctx.save();
    ctx.globalAlpha = out;
    const y = 124;
    ctx.fillStyle = 'rgba(5, 3, 12, 0.82)';
    ctx.fillRect(0, y - 34 * inK, UI_WIDTH, 68 * inK);
    ctx.fillStyle = GRAFT_GOLD;
    ctx.fillRect(0, y - 34 * inK, UI_WIDTH * inK, 2);
    ctx.fillRect(UI_WIDTH * (1 - inK), y + 34 * inK - 2, UI_WIDTH * inK, 2);
    const crest = crestSprite(ids);
    const size = 11 * 4;
    const nameSize = 38;
    const w = textWidth(ctx, team.name, nameSize) + size + 16;
    const x0 = UI_WIDTH / 2 - w / 2;
    ctx.drawImage(crest, Math.round(x0), Math.round(y - size / 2), size, size);
    splitName(ctx, team.name, x0 + size + 16 + textWidth(ctx, team.name, nameSize) / 2, y - nameSize / 2 - 2, nameSize, ids, easeOut(seg(t, 0.04, 0.22)));
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.globalAlpha = out;
  // 1. The battle dims.
  ctx.fillStyle = `rgba(5, 3, 12, ${0.78 * easeOut(seg(t, 0, 0.15))})`;
  ctx.fillRect(0, 0, UI_WIDTH, UI_HEIGHT);
  // Gold rays turning slowly behind where the crest lands.
  if (t > 0.5) {
    const k = easeOut(seg(t, 0.5, 0.8));
    ctx.save();
    ctx.translate(UI_WIDTH / 2, 150);
    ctx.rotate(t * 0.4);
    ctx.globalAlpha = out * 0.18 * k;
    ctx.fillStyle = GRAFT_GOLD;
    for (let i = 0; i < 12; i++) {
      ctx.rotate(TAU / 12);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-14, -260);
      ctx.lineTo(14, -260);
      ctx.fill();
    }
    ctx.restore();
  }
  // 2. Their battle sprites slide in from the sides and meet in the middle.
  const slide = easeOut(seg(t, 0.15, 0.55));
  const feetY = 330;
  const spots = ids.length > 2 ? [-104, 0, 104] : [-74, 74];
  const order = ids.length > 2 ? ['vesper', 'hero', 'bramble'] : ids;
  ctx.save();
  ctx.scale(S, S);
  order.forEach((id, i) => {
    const member = id === 'hero' ? scene.hero : scene.party.find((p) => p.id === id);
    if (!member) return;
    const from = (spots[i] < 0 || (spots[i] === 0 && i === 0) ? -1 : 1) * (UI_WIDTH / 2 + 80);
    const x = (UI_WIDTH / 2 + lerp(from, spots[i], slide)) / S;
    const y = feetY / S;
    ctx.save();
    // A touch larger than on the stage, the same proportions.
    ctx.translate(x, y);
    ctx.scale(1.35, 1.35);
    ctx.translate(-x, -y);
    const rightSide = spots[i] > 0;
    const pose = P.hold(scene, member, rightSide ? 0.9 : 0.9, 1.4, { lean: slide < 1 ? 1 : 0 });
    body(ctx, scene, member, x, y, { pose, flip: rightSide });
    ctx.restore();
  });
  ctx.restore();
  // 3. The crest stamps between them.
  if (t >= 0.42) {
    const p = seg(t, 0.42, 0.56);
    const scale = p < 1 ? lerp(3.2, 1, easeIn(p)) : 1 + Math.max(0, Math.sin((t - 0.56) * 30)) * 0.08 * (1 - seg(t, 0.56, 0.8));
    const size = 11 * 7 * scale;
    ctx.save();
    ctx.globalAlpha = out * Math.min(1, p * 2 + 0.2);
    if (t > 0.56) {
      ctx.shadowColor = GRAFT_GOLD;
      ctx.shadowBlur = 24 + Math.sin(t * 8) * 6;
    }
    ctx.drawImage(crestSprite(ids), Math.round(UI_WIDTH / 2 - size / 2), Math.round(150 - size / 2), Math.round(size), Math.round(size));
    ctx.restore();
    // A white flash ring as it lands.
    if (t > 0.56 && t < 0.9) {
      const k = seg(t, 0.56, 0.9);
      ctx.strokeStyle = `rgba(255, 242, 176, ${(1 - k) * out})`;
      ctx.lineWidth = 4 * (1 - k) + 1;
      ctx.beginPath();
      ctx.arc(UI_WIDTH / 2, 150, 40 + k * 90, 0, TAU);
      ctx.stroke();
    }
  }
  for (const p of card.petals) {
    ctx.globalAlpha = out * (1 - p.t / p.life);
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), 4, 4);
    ctx.fillRect(Math.round(p.x) + 4, Math.round(p.y) + 4, 3, 3);
  }
  ctx.globalAlpha = out;
  // 4. The name, big, the letters in their colours.
  if (t >= 0.62) splitName(ctx, team.name, UI_WIDTH / 2, 210, 54, ids, easeOut(seg(t, 0.62, 0.95)));
  // A thin gold rule under it.
  if (t >= 0.8) {
    const k = easeOut(seg(t, 0.8, 1.05));
    ctx.fillStyle = GRAFT_GOLD;
    ctx.fillRect(Math.round(UI_WIDTH / 2 - 130 * k), 272, Math.round(260 * k), 2);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- the crest on the TEAM button

// A gold glint running over the TEAM button when a team-up is ready (UI space), the button at x, y, w, h.
export function drawButtonGlint(ctx, x, y, w, h, t) {
  const k = (t * 0.6) % 1.6;
  if (k > 1) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 2, y + 2, w - 4, h - 4);
  ctx.clip();
  ctx.globalAlpha = 0.35 * Math.sin(k * Math.PI);
  ctx.fillStyle = '#fff2b0';
  const gx = x - 20 + k * (w + 40);
  ctx.beginPath();
  ctx.moveTo(gx, y);
  ctx.lineTo(gx + 8, y);
  ctx.lineTo(gx - 4, y + h);
  ctx.lineTo(gx - 12, y + h);
  ctx.fill();
  ctx.restore();
}

export { crestSprite, GRAFT_GOLD, TIP_COLORS };
