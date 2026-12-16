import { UI_SCALE as S } from '../config.js';
import { makeSprite } from '../engine/sprite.js';
import { textFile } from '../engine/textLoader.js';
import * as hud from './hud.js';
import { flashScale } from '../state/settings.js';
import {
  SCREEN_TIGER_PALETTE, SCREEN_TIGER_ANIM, screenTigerPoseClips, SCREEN_TIGER_PAPER_ANIM, SCREEN_TIGER_SKETCH_ANIM,
  SCREEN_TIGER_PAINTED_PALETTE, SCREEN_TIGER_PAINTED_PANEL_SPRITE, SCREEN_TIGER_PAINTED_SPRITES, SCREEN_TIGER_PAINTED_INKING,
} from '../data/art/ch7ScreenTiger.js';
import { BACK_SCREEN, BACK_PANEL } from './screenHallBackdrop.js';
import { FULL, PANEL, INK, drawLeapTiger, drawEyes } from './attacks/screen_tiger.js';

// (draft, 11 Dec 2026) THE SCREEN TIGER's stage (src/data/enemies/screen_tiger.js: every phase has
// `stage: 'tiger'`). What it does:
//   - IN THE PAINT (src/battle/screenTiger.js keeps the rule, as battle.tiger): while it hides in a panel the
//     tiger isn't drawn on the stage; its panel of the gold screen at the back shows it as an old painting (draft,
//     12 Dec 2026: seated, faded ink and ochre on worn leaf), its eyes still moving: looking about, blinking.
//     The painting inks in as it goes in and empties as it comes out.
//     Going in and coming out it thins to a line like a sheet of paper turning (its `turn` clip).
//   - THE POSE: after every attack, while it's out, it strikes one of its four poses and holds it a beat too long.
//   - THE BOX IS THE SCREEN: gold leaf with fold lines every panel, in a black lacquer frame.
//   - A HUNDRED TIGERS (tigerHundred in attacks/screenTigerFinale.js leaves what it wants shown as
//     `box.tear.tiger`): the hall goes dark, its line in a bubble as the song stops ("You want to look?" /
//     "LOOK."), then the screen unfolds right round the stage, a tiger in every panel, and the box is a bare
//     field of gold. In THE RAIN they all run. At the end the ink runs off it and the first sketch under the
//     paint sits blinking in the puddle.
//
// (draft, 12 Dec 2026) CLIPS FOR THE ATTACKS: playTigerClip(battle, name, seconds)
//   Shows the foe's clip `name` in place of whatever it's doing, for `seconds` (default: the clip's own length),
//   from its first frame; a clip shorter than `seconds` holds its last frame. Call it from an attack's update, e.g.
//   `playTigerClip(battle, 'swipe')` as a paw-swipe pattern starts. The names, in every form's ANIM
//   (src/data/art/ch7ScreenTiger.js; ink, paper and cross each have their own look of them):
//     'swipe'      ~1.0 s  paw up, claws out, raked down: three ink strokes tear through the air in front of it
//     'roar'       ~1.2 s  rears, jaw wide, stripes shaking, ears flat, then snaps it shut
//     'pounceOut'  ~1.6 s  low on its belly, haunches wiggling, leaps, lands pinning the floor, looks up
//     'windup'     ~1.4 s  the crouch before a pounce (rump up, wiggle, spring) (also shown before every attack)
//     'hurt'       ~0.6 s  the flinch; 'idle' the living loop
//   It shows only while the tiger is out of the paint (in its panel only its eyes show), and gives way to its
//   turning in or out, being hit, and the finale. Returns true if the clip exists. `stopTigerClip(battle)` ends it.

const ult = (battle) => (battle.phase === 'dodge' ? hud.BOX.tear?.tiger ?? null : null);
const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
const W = 320;
const ARENA = { x: 26, y: 28, w: 268, h: 110 };
const TURN_SECONDS = 0.5;
export const POSE_SECONDS = 2.8;

let ART = null;
function art() {
  if (ART) return ART;
  const make = (rows) => makeSprite(rows, SCREEN_TIGER_PALETTE);
  ART = {
    turn: SCREEN_TIGER_ANIM.turn.frames.map(make),
    painted: Object.values(SCREEN_TIGER_PAINTED_SPRITES).map((rows) => makeSprite(rows, SCREEN_TIGER_PAINTED_PALETTE)),
    inking: SCREEN_TIGER_PAINTED_INKING.map((rows) => makeSprite(rows, SCREEN_TIGER_PAINTED_PALETTE)),
    panel: makeSprite(SCREEN_TIGER_PAINTED_PANEL_SPRITE, SCREEN_TIGER_PAINTED_PALETTE),
    sketch: SCREEN_TIGER_SKETCH_ANIM.idle?.frames?.map(make) ?? [],
    // (draft, 11 Dec 2026) the paper form's (phase 2, FOLDING)
    paperTurn: SCREEN_TIGER_PAPER_ANIM.turn.frames.map(make),
    // (draft, 12 Dec 2026) the poses as clips: eased into, then held alive
    poses: clipsOf(screenTigerPoseClips('ink'), make),
    paperPoses: clipsOf(screenTigerPoseClips('paper'), make),
  };
  return ART;
}
const clipsOf = (set, make) => Object.fromEntries(Object.entries(set).map(([k, c]) => [k, { into: c.into.map(make), hold: c.hold.map(make) }]));
const POSE_FPS = 12;
const HOLD_FPS = 6;

// (draft, 12 Dec 2026) See the note at the top.
export function playTigerClip(battle, name, seconds) {
  const t = battle?.tiger;
  const clip = t?.foe?.anim?.[name];
  if (!clip?.sprites?.length) return false;
  t.clip = { name, at: battle.time, until: battle.time + (seconds ?? clip.sprites.length / clip.fps) };
  return true;
}
export function stopTigerClip(battle) {
  if (battle?.tiger) battle.tiger.clip = null;
}

export const TIGER_STAGE = {
  // (12 Dec 2026) its pictures are made as the phase starts, not the first time it poses mid-fight.
  start() { art(); return {}; },
  skip() {},

  ownsStage(battle) {
    return Boolean(ult(battle)) && hud.BOX.w >= 160;
  },

  update(battle) {
    const st = ult(battle);
    if (st && st.flashedAt === undefined && st.t >= st.flashAt) st.flashedAt = st.t;
    if (st?.shake) { battle.shake = Math.max(battle.shake ?? 0, st.shake); st.shake = 0; }
  },

  // In the paint: its panel of the screen at the back shows it as an old painting, the eyes still moving.
  drawBack(ctx, battle) {
    const t = battle.tiger;
    const st = ult(battle);
    if (st) {
      ctx.fillStyle = `rgba(12, 8, 6, ${(0.6 * st.loom).toFixed(3)})`;
      ctx.fillRect(0, 0, W, hud.STAGE_HEIGHT);
    }
    if (!t || t.foe.state !== 'active' || st) return;
    const since = battle.time - t.turnAt;
    const turning = since < TURN_SECONDS;
    if (t.out && !turning) return;
    // how much of the painting is there: inking in as it goes in, emptying as it comes out
    const u = turning ? Math.min(1, since / TURN_SECONDS) : 1;
    const there = t.out ? 1 - u : u;
    if (there <= 0) return;
    const p = t.panel % 6;
    const x = BACK_SCREEN.x + p * BACK_PANEL + 2;
    const y = BACK_SCREEN.y + (p % 2 ? 2 : 0);
    const a = art();
    ctx.save();
    ctx.globalAlpha = ease(there * 1.6);
    ctx.drawImage(a.panel, x, y);
    ctx.restore();
    let sprite;
    if (there < 1) sprite = a.inking[Math.min(a.inking.length - 1, Math.floor(there * a.inking.length))];
    else sprite = a.painted[Math.floor(battle.time * 3) % a.painted.length];
    ctx.drawImage(sprite, x, y);
  },

  drawFoe(ctx, battle, foe, x, y, w, h) {
    const t = battle.tiger;
    if (!t || foe !== t.foe || foe.state !== 'active') return false;
    const st = ult(battle);
    if (st) return st.torn > 0.3;
    const k = w / foe.sprite.width;
    const put = (sprite) => ctx.drawImage(sprite, x, y + h - sprite.height * k, sprite.width * k, sprite.height * k);
    const since = battle.time - t.turnAt;
    if (since < TURN_SECONDS) {
      // Turning like a sheet of paper: thinner going in, fuller coming out.
      const frames = (t.foe.phase ?? 0) === 1 ? art().paperTurn : art().turn;
      const u = Math.min(0.999, since / TURN_SECONDS);
      const half = Math.floor(frames.length / 2);
      const i = (t.out ? half : 0) + Math.floor(u * half);
      put(frames[Math.max(0, Math.min(frames.length - 1, i))]);
      return true;
    }
    if (!t.out) return true;
    // An attack's clip (playTigerClip), unless it's being hit.
    const hit = battle.time - (foe.hitAt ?? -99) < 0.6;
    if (t.clip && battle.time < t.clip.until && !hit) {
      const clip = foe.anim?.[t.clip.name];
      if (clip?.sprites?.length) {
        const i = Math.min(clip.sprites.length - 1, Math.floor((battle.time - t.clip.at) * clip.fps));
        put(clip.sprites[i]);
        return true;
      }
    }
    // Posing, a beat too long (not while it's being hit: its own clips show then): eased into, then held, alive.
    if (t.pose && battle.time - t.poseAt < POSE_SECONDS && battle.phase !== 'fightResult' && battle.phase !== 'dodge') {
      const c = ((t.foe.phase ?? 0) === 1 ? art().paperPoses : art().poses)[t.pose];
      if (!c) return false;
      const since2 = battle.time - t.poseAt;
      const inT = c.into.length / POSE_FPS;
      put(since2 < inT ? c.into[Math.floor(since2 * POSE_FPS)] : c.hold[Math.floor((since2 - inT) * HOLD_FPS) % c.hold.length]);
      return true;
    }
    return false;
  },

  // A HUNDRED TIGERS: the screen unfolded right round the stage, a tiger in every panel.
  drawOver(ctx, battle) {
    const st = ult(battle);
    if (!st) return;
    const H = hud.STAGE_HEIGHT;
    const a = Math.min(st.torn, 1 - st.spent * 0.6);
    if (a > 0.01) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#0e0a08';
      ctx.fillRect(0, 0, W, ARENA.y);
      ctx.fillRect(0, ARENA.y + ARENA.h, W, H - ARENA.y - ARENA.h);
      ctx.fillRect(0, ARENA.y, ARENA.x, ARENA.h);
      ctx.fillRect(ARENA.x + ARENA.w, ARENA.y, W - ARENA.x - ARENA.w, ARENA.h);
      const run = st.run ?? 0;
      const panel = (px, py, pw, ph, i) => {
        ctx.fillStyle = i % 2 ? '#b8923a' : '#c9a544';
        ctx.fillRect(px + 1, py + 1, pw - 2, ph - 2);
        ctx.fillStyle = '#e2c468';
        ctx.fillRect(px + 1, py + 1, 1, ph - 2);
      };
      // Along the top and the bottom: a small tiger in each, every one in a different pose.
      for (let i = 0; i < 8; i++) {
        const px = i * 40;
        for (const [py, ph] of [[0, ARENA.y - 1], [ARENA.y + ARENA.h + 1, H - ARENA.y - ARENA.h - 1]]) {
          panel(px, py, 40, ph, i + (py ? 1 : 0));
          const cy = py + ph / 2 + 2;
          const bob = Math.sin(st.t * 3 + i * 1.7 + py) * 0.8;
          if (run < 0.95) {
            ctx.save();
            ctx.globalAlpha = a * (1 - run * 0.8);
            drawLeapTiger(ctx, px + 20, cy + bob, (i + (py ? 1 : 0)) % 2 ? Math.PI : 0, 0.62, 1, i % 3 === 0 ? 1 : 0);
            ctx.restore();
          }
          // THE RAIN: each one streaks downward.
          if (run > 0) {
            ctx.fillStyle = INK.k;
            for (let s = 0; s < 5; s++) ctx.fillRect(px + 10 + s * 5, cy - 2, 2, Math.round((4 + ((s * 7 + i * 3) % 9)) * run * 2));
            ctx.fillStyle = INK.t;
            ctx.fillRect(px + 15, cy, 1, Math.round(6 * run));
          }
        }
      }
      // Down the sides: narrow panels, only eyes.
      for (let i = 0; i < 4; i++) {
        const py = ARENA.y + i * (ARENA.h / 4);
        for (const px of [0, ARENA.x + ARENA.w + 1]) {
          panel(px, py, ARENA.x - 1, ARENA.h / 4, i);
          drawEyes(ctx, px + (ARENA.x - 1) / 2, py + ARENA.h / 8 + run * 3, { size: 0.9, open: Math.floor(st.t * 2 + i + px) % 7 === 0 ? 0.15 : 1 - run * 0.6, look: Math.sin(st.t + i) });
        }
      }
      ctx.restore();
    }
    // What's left in the puddle: the first sketch under the paint, blinking.
    if (st.spent > 0) {
      const frames = art().sketch;
      const cx = ARENA.x + ARENA.w / 2;
      const cy = ARENA.y + ARENA.h - 14;
      ctx.save();
      ctx.globalAlpha = st.spent * (1 - ease((st.t - st.flashAt - 2.6) / 0.6));
      ctx.fillStyle = 'rgba(21, 17, 13, 0.8)';
      ctx.beginPath(); ctx.ellipse(cx, cy, 44, 6, 0, 0, Math.PI * 2); ctx.fill();
      if (frames.length) {
        const sprite = frames[Math.floor(st.t * 3) % frames.length];
        ctx.drawImage(sprite, Math.round(cx - sprite.width / 2), Math.round(cy - sprite.height + 6));
      }
      ctx.restore();
    }
    if (st.flashedAt !== undefined) {
      const k = 1 - (st.t - st.flashedAt) / 0.9;
      if (k > 0) {
        ctx.fillStyle = `rgba(250, 236, 190, ${(k * k * 0.8 * flashScale()).toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);
      }
    }
  },

  // The box is the screen: gold leaf, a fold line every panel.
  drawBoxBack(ctx, battle, open) {
    if (!battle.tiger) return false;
    const st = ult(battle);
    const r = hud.boxRect(open);
    const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
    g.addColorStop(0, '#c9a544');
    g.addColorStop(0.55, '#bb9436');
    g.addColorStop(1, '#a8822e');
    ctx.fillStyle = g;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    // Squares of leaf: faint seams.
    ctx.fillStyle = 'rgba(248, 229, 154, 0.22)';
    for (let y = r.y + 20 * S; y < r.y + r.h - 2; y += 20 * S) ctx.fillRect(r.x, y, r.w, 1);
    if (st && hud.BOX.w >= 160) {
      ctx.fillStyle = 'rgba(248, 229, 154, 0.16)';
      for (let x = r.x + 20 * S; x < r.x + r.w - 2; x += 20 * S) ctx.fillRect(x, r.y, 1, r.h);
      // THE RAIN's wash, sweeping.
      if (st.wash) {
        ctx.fillStyle = 'rgba(21, 17, 13, 0.16)';
        ctx.fillRect(Math.max(r.x, (st.wash.x - st.wash.half) * S), r.y, Math.min(r.x + r.w, (st.wash.x + st.wash.half) * S) - Math.max(r.x, (st.wash.x - st.wash.half) * S), r.h);
      }
      return true;
    }
    // The folds between panels (they stay put as the ends swing shut).
    for (let i = 1; i < 6; i++) {
      const x = (FULL.x + i * PANEL) * S;
      if (x <= r.x + 2 || x >= r.x + r.w - 2) continue;
      ctx.fillStyle = 'rgba(92, 69, 20, 0.85)';
      ctx.fillRect(x - 1, r.y, 2, r.h);
      ctx.fillStyle = 'rgba(248, 229, 154, 0.5)';
      ctx.fillRect(x + 1, r.y, 1, r.h);
    }
    return true;
  },

  // Black lacquer, brass at the corners.
  drawBoxBorder(ctx, battle, open) {
    if (!battle.tiger || open < 1) return false;
    const r = hud.boxRect(open);
    const b = 3 * S;
    ctx.fillStyle = '#0e0a08';
    ctx.fillRect(r.x - b, r.y - b, r.w + b * 2, b);
    ctx.fillRect(r.x - b, r.y + r.h, r.w + b * 2, b);
    ctx.fillRect(r.x - b, r.y, b, r.h);
    ctx.fillRect(r.x + r.w, r.y, b, r.h);
    ctx.fillStyle = '#3a2a20';
    ctx.fillRect(r.x - b, r.y - b, r.w + b * 2, 1);
    ctx.fillStyle = '#e8c24a';
    for (const [cx, cy] of [[r.x - b, r.y - b], [r.x + r.w - b, r.y - b], [r.x - b, r.y + r.h - b], [r.x + r.w - b, r.y + r.h - b]]) {
      ctx.fillRect(cx, cy, b * 2, b * 2);
      ctx.fillStyle = '#8a6a1e';
      ctx.fillRect(cx + b - 1, cy + b - 1, 2, 2);
      ctx.fillStyle = '#e8c24a';
    }
    return true;
  },

  // Its line as the song stops.
  drawUi(ctx, battle) {
    const st = ult(battle);
    const foe = battle.phased;
    if (!st?.say || !foe) return;
    const line = textFile(foe.data.textFile)['finale foe']?.[st.say - 1];
    if (!line) return;
    hud.drawSpeech(ctx, line, 200 * S, 40 * S, battle.foeStatusTop(foe));
  },
};
