import { UI_SCALE as S } from '../config.js';
import { textFile } from '../engine/textLoader.js';
import { makeSprite } from '../engine/sprite.js';
import * as hud from './hud.js';
import { drawText } from '../ui/text.js';
import { SNATCH, FERRIS_WAY } from './attacks/ferris.js';
import { FERRIS_SNATCH, FERRIS_BITS, FERRIS_BATTLE_PALETTE } from '../data/art/ferrisBattle.js';
// The jaws: the Cinderwyrm's head in the chosen design, shut to wide (everything about them comes from this one file).
import { MEGA_JAWS } from '../data/art/cinderwyrmJaws.js';

// FERRIS's stage (draft, 4 Dec 2026; src/data/enemies/ferris.js: his last phase has `stage: 'ferris'`).
// It does nothing until his finishing move, THE SEVENTH FLOURISH (ferrisSeventh in
// src/battle/attacks/ferris.js), which leaves its clock on the box as `box.tear.ferris`. From the moment
// the song cracks (`c` seconds ago; the times are SNATCH in that file), this draws the snatch:
//   - he counts his strokes out loud, ONE to SIX, and SEVEN as the band comes in;
//   - the band falls away: his sword stops half way, the stage goes dark, and behind him, where the cave
//     is, an ember light opens like an eye;
//   - he says the wrong thing (his [snatch says] lines), shaking; he turns round, the shield coming up;
//   - JAWS FROM THE DARK: a head bigger than the stage comes out behind him, its snout knocks the shield
//     off his arm (it goes spinning up and away over the party), the jaws shut on him on the gong (white;
//     his HP bar drops to nothing, no number; his helm goes straight up), hold, and go back in;
//   - the dark, empty. Then the fight simply ends (battle.takeFoe) and the room's scene carries on.
// As the phase starts it also picks which way round the fight came (fought, or talked half way): his
// phase's `beats`, and FERRIS_WAY for the attack.

const SCALE = 2; // how big the battle draws him
const fer = (battle) => (battle.phase === 'dodge' ? hud.BOX.tear?.ferris ?? null : null);
const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
const clamp01 = (u) => Math.min(1, Math.max(0, u));
const hash = (i) => { const n = Math.sin(i * 127.1) * 43758.5453; return n - Math.floor(n); };

let ART = null;
function art() {
  if (ART) return ART;
  const sprites = (list) => list.map((rows) => makeSprite(rows, FERRIS_BATTLE_PALETTE));
  ART = {
    poses: Object.fromEntries(Object.entries(FERRIS_SNATCH).map(([name, list]) => [name, sprites(list)])),
    shield: sprites(FERRIS_BITS.shieldSpin),
    helm: sprites(FERRIS_BITS.helm),
    jaws: MEGA_JAWS.frames.map((rows) => makeSprite(rows, MEGA_JAWS.palette)),
  };
  return ART;
}

// How much of its fire shows, and how dark it is, `c` seconds after the crack.
const green = (c) => ease((c - SNATCH.GREEN) / 5.5) * (1 - ease((c - SNATCH.BACK - 0.3) / 1.2));
const dark = (c) => ease((c - SNATCH.GREEN) / 1.6);

// Which picture of him, and how much he's shaking.
function pose(st) {
  const c = st.c;
  const flip = Math.floor(st.t * 6) % 2;
  const P = art().poses;
  if (c < SNATCH.GREEN) return { sprite: P.stalled[flip], shake: c > 1.5 ? 0.5 : 0 };
  if (c < SNATCH.TURN) return { sprite: P.scared[flip], shake: 0.6 + 0.8 * clamp01((c - SNATCH.GREEN) / 5) };
  if (c < SNATCH.TURN + 0.36) return { sprite: P.turning[c < SNATCH.TURN + 0.18 ? 0 : 1], shake: 1 };
  if (c < SNATCH.SHIELD) return { sprite: P.back[flip], shake: 1.5 };
  return { sprite: P.bare[flip], shake: 2 };
}

function drawHim(ctx, st, x, y, w, h) {
  const { sprite, shake } = pose(st);
  const dx = Math.round(Math.sin(st.t * 53) * shake);
  ctx.drawImage(sprite, x + dx, y, w, h);
}

export const FERRIS_STAGE = {
  // As his last phase starts: fought down, or talked half way round?
  start(battle, foe) {
    const talked = foe.hp > foe.maxHp * 0.5;
    FERRIS_WAY.talked = talked;
    FERRIS_WAY.st = null;
    const phase = battle.bossPhase(foe);
    if (phase?.beats) phase.beat = talked ? phase.beats.talked : phase.beats.fought;
    return {};
  },

  skip() {},

  // (4 Dec 2026, Patrick: the snatch "got skipped and stopped partway, music stopped, he was invincible")
  // If the finishing move's turn ends before the stage has finished the picture (cut short), the dragon has
  // still taken him: the fight ends as it would have (update, next frame), instead of leaving him stuck on
  // his phase's floor with the song run out.
  turnOver() {
    const st = FERRIS_WAY.st;
    if (st && !st.done) st.cut = true;
  },

  update(battle) {
    const cut = FERRIS_WAY.st;
    if (cut?.cut && !cut.done) {
      cut.done = true;
      cut.taken = true;
      if (battle.phased) {
        battle.phased.hp = 0;
        battle.takeFoe(battle.phased);
      }
      return;
    }
    const st = fer(battle);
    const foe = battle.phased;
    if (!st || !foe) return;
    if (!st.taken && st.c >= SNATCH.SNAP) {
      // The jaws shut. His HP is simply gone: no number.
      st.taken = true;
      foe.hp = 0;
      battle.stageFlash = 0.9;
      battle.shake = 0.7;
    }
    if (st.c >= SNATCH.LUNGE && st.c < SNATCH.SNAP) battle.shake = Math.max(battle.shake, 0.12);
    if (!st.done && st.c >= SNATCH.END) {
      st.done = true;
      battle.takeFoe(foe);
    }
  },

  // The dark, and its fire opening behind him like an eye.
  drawBack(ctx, battle) {
    const st = fer(battle);
    if (!st || st.c < SNATCH.GREEN) return;
    const W = 320;
    const H = hud.STAGE_HEIGHT;
    const c = st.c;
    const g = green(c);
    ctx.save();
    ctx.fillStyle = `rgba(3, 8, 8, ${(0.82 * dark(c)).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    if (g > 0.01) {
      const cx = 300;
      const cy = 84;
      const flick = 0.9 + 0.1 * Math.sin(st.t * 9);
      const wash = ctx.createRadialGradient(cx, cy, 6, cx, cy, 60 + 190 * g);
      wash.addColorStop(0, `rgba(222, 90, 22, ${(0.5 * g * flick).toFixed(3)})`);
      wash.addColorStop(1, 'rgba(222, 90, 22, 0)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, W, H);
      // The slit of it, opening.
      ctx.globalCompositeOperation = 'lighter';
      for (const [k, a] of [[1, 0.25], [0.62, 0.45], [0.3, 0.8]]) {
        ctx.fillStyle = `rgba(${k < 0.4 ? '255, 240, 180' : '222, 90, 22'}, ${(a * g * flick).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(cx, cy, (14 + 46 * g) * k, (3 + 74 * g * g) * k, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      // Embers coming out of it, low, along the ground toward you.
      for (let i = 0; i < 16; i++) {
        const k = (st.t * (0.12 + (i % 4) * 0.03) + hash(i)) % 1;
        ctx.fillStyle = `rgba(222, 90, 22, ${(0.8 * g * (1 - k)).toFixed(3)})`;
        ctx.fillRect(Math.round(cx - k * 250), Math.round(110 + hash(i + 7) * 46 - k * 18 + Math.sin(st.t * 2 + i) * 3), 1, 1);
      }
    }
    ctx.restore();
  },

  // Him: left alone until the song cracks; then stalled, frightened, turned. Once the head is coming he
  // is drawn over it instead (drawUi), and after it shuts, not at all.
  drawFoe(ctx, battle, foe, x, y, w, h) {
    const st = fer(battle);
    if (!st || st.c < 0) return false;
    if (st.c >= SNATCH.LUNGE) return true;
    // (Where he stands, without the battle's idle bob: he has stopped dead.)
    drawHim(ctx, st, foe.pos.x, foe.pos.y, w, h);
    return true;
  },

  drawUi(ctx, battle) {
    const st = fer(battle);
    const foe = battle.phased;
    if (!st || !foe) return;
    const c = st.c;
    const lines = textFile(foe.data.textFile);
    const say = (line, since) => {
      if (!line) return;
      const shown = line.slice(0, Math.ceil(clamp01(since / Math.max(0.3, line.length / 34)) * line.length));
      hud.drawSpeech(ctx, shown, foe.pos.x * S - 4, (foe.pos.y + 14) * S, battle.foeStatusTop(foe));
    };
    // His count, called out over his head (not in a bubble: the strokes are in the box): ONE to SIX on
    // each stroke, SEVEN as the band comes in.
    if (st.count > 0 && c < 1.7 && st.t - st.countAt < (st.count === 7 ? 1.7 : 0.62)) {
      const word = ((st.talked ? lines['snatch count talked'] : lines['snatch count'])?.[st.talked ? 0 : st.count - 1] ?? '').split('\n').join(' ');
      const pop = 1 - clamp01((st.t - st.countAt) / 0.12);
      drawText(ctx, word, Math.round(foe.center.x * S), Math.round((foe.pos.y - 16 - 4 * pop) * S), { size: st.count === 7 ? 26 : 22, align: 'center', color: '#ffe08a', outline: '#1a1424' });
    }
    // And what he says once the light has come.
    for (let i = SNATCH.SAYS.length - 1; i >= 0; i--) {
      if (c < SNATCH.SAYS[i]) continue;
      const until = i + 1 < SNATCH.SAYS.length ? SNATCH.SAYS[i + 1] - 0.15 : SNATCH.LUNGE + 0.1;
      if (c < until) say(lines['snatch says']?.[i], c - SNATCH.SAYS[i]);
      break;
    }
    if (c < SNATCH.LUNGE - 0.05) return;

    // --- The jaws, in the stage's own pixels, over everything on it ---
    const A = art();
    const W = 320;
    const H = hud.STAGE_HEIGHT;
    ctx.save();
    ctx.scale(S, S);
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    const w = foe.sprite.width * SCALE;
    const h = foe.sprite.height * SCALE;
    const mid = { x: foe.pos.x + w / 2, y: foe.pos.y + h / 2 };
    const k = MEGA_JAWS.scale;
    const head = A.jaws[A.jaws.length - 1];
    // Out of the dark (fast, a little past him, and back onto him), held shut, then back in (slow, then gone).
    const out = clamp01((c - SNATCH.LUNGE) / (SNATCH.SNAP - SNATCH.LUNGE - 0.06));
    const lunge = 1 - (1 - out) ** 3 + Math.sin(out * Math.PI) * 0.06;
    const back = ease((c - SNATCH.BACK) / (SNATCH.GONE - SNATCH.BACK)) ** 2;
    const away = (1 - lunge) * 340 + back * 380;
    // Shutting: wide until just before the gong, shut on it.
    const shut = clamp01((c - (SNATCH.SNAP - 0.09)) / 0.09);
    const frame = A.jaws[Math.round((1 - shut) * (A.jaws.length - 1))];
    const jx = Math.round(mid.x - MEGA_JAWS.mouth.x * k + away);
    const jy = Math.round(mid.y - MEGA_JAWS.mouth.y * k + (shut >= 1 && c < SNATCH.BACK ? Math.sin(st.t * 40) * 1.5 * (1 - clamp01((c - SNATCH.SNAP) / 0.4)) : 0));
    if (c < SNATCH.GONE) {
      // Its own light on the dark behind it.
      const glow = ctx.createRadialGradient(jx + 80, mid.y, 10, jx + 80, mid.y, 170);
      glow.addColorStop(0, `rgba(222, 90, 22, ${(0.35 * (1 - back)).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(222, 90, 22, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(frame, jx, jy, head.width * k, head.height * k);
    }
    // Him, in its mouth, until it shuts: the jaws close over him from above and below.
    if (c < SNATCH.SNAP && shut < 0.7) {
      ctx.save();
      const gap = (1 - shut / 0.7) * (h + 8);
      ctx.beginPath();
      ctx.rect(foe.pos.x - 8, mid.y - gap / 2, w + 16, gap);
      ctx.clip();
      drawHim(ctx, st, foe.pos.x, foe.pos.y, w, h);
      ctx.restore();
    }
    // The shield, knocked off his arm: spinning up and away to the left, over the party's heads.
    const sT = c - SNATCH.SHIELD;
    if (sT >= 0 && sT < 1.3) {
      const img = A.shield[Math.floor(sT * 26) % A.shield.length];
      const x = mid.x + 12 - 215 * sT;
      const y = mid.y + 4 - 190 * sT + 70 * sT * sT;
      ctx.drawImage(img, Math.round(x - img.width), Math.round(y - img.height), img.width * 2, img.height * 2);
      // (A streak behind it, so the eye follows it out.)
      ctx.fillStyle = 'rgba(224, 216, 192, 0.35)';
      for (let i = 1; i <= 3; i++) ctx.fillRect(Math.round(x + i * 9), Math.round(y - 1 + i * 5), 4, 2);
    }
    // His helm, straight up out of the teeth as they meet, turning over.
    const hT = c - SNATCH.SNAP;
    if (hT >= 0 && hT < 1.6) {
      const img = A.helm[Math.floor(hT * 14) % A.helm.length];
      const x = mid.x - 6 - 26 * hT;
      const y = mid.y - 30 - 210 * hT + 90 * hT * hT;
      ctx.drawImage(img, Math.round(x - img.width), Math.round(y - img.height), img.width * 2, img.height * 2);
    }
    ctx.restore();
  },
};
