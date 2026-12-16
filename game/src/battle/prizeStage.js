import { UI_SCALE as S } from '../config.js';
import { textFile } from '../engine/textLoader.js';
import * as hud from './hud.js';
import { PRIZE, PZ, drawWord, wordWidth } from './attacks/grand_prize.js';
import { ARENA } from './attacks/grandPrizeFinale.js';

// (draft, 14 Dec 2026) THE GRAND PRIZE's stage (src/data/enemies/grand_prize.js: every phase has
// `stage: 'prize'`). What it does:
//   - THE JUDGES: three of them at their table at the back, under a banner that says what the contest is now
//     (THE FINAL, BEST OF 3, BEST OF 5). When a bar falls their cards flip and the banner changes. `Argue with the
//     judges` gets a 2 held up.
//   - THE CROWD: a strip of heads along the front of the stage. It is the MERCY bar (src/battle/grandPrize.js):
//     the heads from the left, your side, as far along as the crowd has come over, hop and wave teal flags; the
//     rest wave gold ones for the cup.
//   - Its clips for the attacks (cue() in attacks/grand_prize.js): the windup (arms wide, the lid pops, a bow).
//   - LAP OF HONOUR: it leaves its spot (it's in the box, going round).
//   - SUDDEN DEATH (prizeSuddenDeath in attacks/grandPrizeFinale.js leaves what it wants shown as
//     `box.tear.prize`): its three lines in a bubble as the song stops, then the stage goes dark round the podium
//     and the box is the whole stage, lit from the rig.

const ult = (battle) => (battle.phase === 'dodge' ? hud.BOX.tear?.prize ?? null : null);
const W = 320;
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const BANNERS = ['THE FINAL', 'BEST OF 3', 'BEST OF 5'];
const SCORES = [['9', '9', '10'], ['7', '8', '7'], ['5', '6', '4']];
const JUDGE_X = [137, 160, 183];
const JUDGE_LOOKS = [
  { hat: '#3a64d0', robe: '#5a4a8a', skin: '#f0c8a0' },
  { hat: '#d03a3a', robe: '#3a5a4a', skin: '#e0b088' },
  { hat: '#2f9a52', robe: '#7a4a3a', skin: '#f4d2b0' },
];
const HEADS = 27;
const MASKS = ['#f7a8c4', '#ffffff', '#fff07a', '#7ae0f0', '#f08a7a', '#c09af0', '#7ad08a'];

function drawJudges(ctx, battle, p) {
  const bar = Math.min(2, p.foe.phase ?? 0);
  const flip = (battle.time - p.flipAt) / 0.9;
  const flipping = flip >= 0 && flip < 1;
  // The banner, hung from the lantern string.
  const text = flipping && flip < 0.5 ? BANNERS[Math.max(0, bar - 1)] : BANNERS[bar];
  const bw = 66;
  const bx = 160 - bw / 2;
  const squash = flipping ? Math.max(0.1, Math.abs(Math.cos(flip * Math.PI))) : 1;
  ctx.fillStyle = PZ.m; ctx.fillRect(bx + 4, 0, 1, 3); ctx.fillRect(bx + bw - 5, 0, 1, 3);
  ctx.save();
  ctx.translate(160, 8);
  ctx.scale(1, squash);
  ctx.fillStyle = PZ.m; ctx.fillRect(-bw / 2, -6, bw, 12);
  ctx.fillStyle = bar === 0 ? '#f6ecd2' : bar === 1 ? '#fde0e8' : '#fff07a';
  ctx.fillRect(-bw / 2 + 1, -5, bw - 2, 10);
  ctx.fillStyle = PZ.r; ctx.fillRect(-bw / 2 + 1, -5, bw - 2, 1); ctx.fillRect(-bw / 2 + 1, 4, bw - 2, 1);
  drawWord(ctx, text, -wordWidth(text) / 2, -2, PZ.m, 1);
  ctx.restore();
  // The three judges behind their table.
  JUDGE_X.forEach((x, i) => {
    const look = JUDGE_LOOKS[i];
    const nod = Math.round(Math.sin(battle.time * 1.7 + i * 2.1) * 0.6);
    ctx.fillStyle = PZ.m; ctx.fillRect(x - 5, 17 + nod, 10, 15);
    ctx.fillStyle = look.robe; ctx.fillRect(x - 4, 25 + nod, 8, 7);
    ctx.fillStyle = look.skin; ctx.fillRect(x - 3, 19 + nod, 6, 6);
    ctx.fillStyle = look.hat; ctx.fillRect(x - 4, 17 + nod, 8, 3);
    ctx.fillStyle = PZ.m; ctx.fillRect(x - 2, 21 + nod, 1, 1); ctx.fillRect(x + 1, 21 + nod, 1, 1);
    // their card, held up beside them
    const argued = p.judges && battle.time - p.judges.at < 4 && i === 1;
    const score = argued ? p.judges.card : flipping && flip < 0.5 ? SCORES[Math.max(0, bar - 1)][i] : SCORES[bar][i];
    const up = argued ? 3 : flipping ? 2 : 0;
    ctx.save();
    ctx.translate(x + 9, 20 - up);
    ctx.scale(flipping ? Math.max(0.12, Math.abs(Math.cos(flip * Math.PI * 2))) : 1, 1);
    ctx.fillStyle = PZ.m; ctx.fillRect(-5, -6, 10 + (score.length > 1 ? 4 : 0), 11);
    ctx.fillStyle = PZ.w; ctx.fillRect(-4, -5, 8 + (score.length > 1 ? 4 : 0), 9);
    drawWord(ctx, score, -3 + (score.length > 1 ? -1 : 1), -3, argued ? PZ.r : PZ.m, 1);
    ctx.restore();
    ctx.fillStyle = look.skin; ctx.fillRect(x + 4, 24 + nod - up, 2, 3);
  });
  // The table, with its cloth.
  ctx.fillStyle = PZ.m; ctx.fillRect(122, 31, 76, 9);
  ctx.fillStyle = '#b02a3a'; ctx.fillRect(123, 32, 74, 7);
  ctx.fillStyle = PZ.G; ctx.fillRect(123, 32, 74, 1);
  for (let x = 126; x < 196; x += 6) { ctx.fillStyle = PZ.Y; ctx.fillRect(x, 38, 2, 1); }
  // (the blue ribbon, second place, lying on it all fight)
  ctx.fillStyle = PZ.b; ctx.fillRect(157, 33, 4, 4);
  ctx.fillStyle = PZ.B; ctx.fillRect(158, 34, 2, 2);
}

// The crowd: heads and masks along the front of the stage. `share` of them, from the left, are with you.
function drawCrowd(ctx, battle, p) {
  const H = hud.STAGE_HEIGHT;
  const share = Math.max(0, Math.min(1, p.foe.calm / 100));
  const yours = Math.round(share * HEADS);
  const roar = ult(battle) ? 1 : 0;
  ctx.fillStyle = '#140e22';
  ctx.fillRect(0, H - 6, W, 6);
  for (let i = 0; i < HEADS; i++) {
    const mine = i < yours;
    const x = 5 + i * ((W - 10) / (HEADS - 1));
    const speed = mine || roar ? 9 : 3.2;
    const hop = Math.max(0, Math.sin(battle.time * speed + i * 1.9)) * (mine || roar ? 3 : 1);
    const y = H - 9 - hop - (i % 3 === 1 ? 1 : 0);
    // shoulders and head, dark against the footlights
    ctx.fillStyle = '#140e22';
    ctx.fillRect(Math.round(x - 5), Math.round(y + 5), 10, 10);
    ctx.fillRect(Math.round(x - 3), Math.round(y - 1), 7, 7);
    ctx.fillStyle = i % 4 === 0 ? '#3a2c52' : '#2a2040';
    ctx.fillRect(Math.round(x - 2), Math.round(y), 5, 5);
    // a festival mask pushed up on some, a hat on others
    if (i % 3 === 0) { ctx.fillStyle = MASKS[i % MASKS.length]; ctx.fillRect(Math.round(x - 2), Math.round(y), 5, 2); ctx.fillStyle = '#140e22'; ctx.fillRect(Math.round(x - 1), Math.round(y) + 1, 1, 1); ctx.fillRect(Math.round(x + 1), Math.round(y) + 1, 1, 1); }
    else if (i % 3 === 1) { ctx.fillStyle = '#5a4a7a'; ctx.fillRect(Math.round(x - 3), Math.round(y - 1), 7, 1); }
    // the flag they wave: teal for you, gold for the cup
    const wave = Math.round(Math.sin(battle.time * (mine ? 11 : 4) + i) * 1.5);
    const fx = Math.round(x + 4);
    const fy = Math.round(y - 5 - hop * 0.5);
    ctx.fillStyle = '#140e22'; ctx.fillRect(fx, fy, 1, 8);
    ctx.fillStyle = mine ? '#4fe3d0' : PZ.G;
    ctx.fillRect(fx + 1, fy + (wave > 0 ? 1 : 0), 4, 3);
    ctx.fillStyle = mine ? '#c8fff6' : PZ.Y;
    ctx.fillRect(fx + 1, fy + (wave > 0 ? 1 : 0), 4, 1);
  }
  // Where the crowd divides.
  if (yours > 0 && yours < HEADS) {
    const x = Math.round(5 + (yours - 0.5) * ((W - 10) / (HEADS - 1)));
    ctx.fillStyle = PZ.L; ctx.fillRect(x, H - 4, 1, 4);
  }
}

export const PRIZE_STAGE = {
  start() {
    return {};
  },

  // The judges and their banner, behind everyone.
  drawBack(ctx, battle) {
    const p = battle.prize;
    if (!p) return;
    drawJudges(ctx, battle, p);
  },

  drawFoe(ctx, battle, foe, x, y, w, h) {
    const p = battle.prize;
    if (!p || foe !== p.foe || foe.state !== 'active') return false;
    const st = ult(battle);
    if (st) return st.torn > 0.3;
    // Off round the box on its lap.
    if (battle.phase === 'dodge' && PRIZE.lap) return true;
    // An attack's clip (cue), unless it's being hit.
    const hit = battle.time - (foe.hitAt ?? -99) < 0.6;
    if (p.clip && battle.phase === 'dodge' && battle.time < p.clip.until && !hit) {
      const clip = foe.anim?.[p.clip.name];
      if (clip?.sprites?.length) {
        const i = Math.min(clip.sprites.length - 1, Math.floor((battle.time - p.clip.at) * clip.fps));
        const sprite = clip.sprites[i];
        const k = w / foe.sprite.width;
        ctx.drawImage(sprite, x, y + h - sprite.height * k, sprite.width * k, sprite.height * k);
        return true;
      }
    }
    return false;
  },

  // The crowd along the front; and in SUDDEN DEATH the stage goes dark round the podium.
  drawOver(ctx, battle) {
    const p = battle.prize;
    if (!p) return;
    const st = ult(battle);
    if (st && st.torn > 0.01) {
      const H = hud.STAGE_HEIGHT;
      ctx.save();
      ctx.globalAlpha = st.torn * 0.82;
      ctx.fillStyle = '#0c0818';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    drawCrowd(ctx, battle, p);
  },

  // SUDDEN DEATH: the box is the whole stage, at night, lit from the rig.
  drawBoxBack(ctx, battle, open) {
    const st = ult(battle);
    if (!st || st.torn < 0.05) return false;
    const r = hud.boxRect(open);
    const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
    g.addColorStop(0, '#171034');
    g.addColorStop(1, '#3a2452');
    ctx.fillStyle = g;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    // Three beams, one on each step, swinging a little; the brightest on whoever's first.
    ctx.save();
    ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
    for (const s of st.steps ?? []) {
      const cx = (s.x + ARENA.w / 6) * S;
      const sway = Math.sin(st.t * 0.9 + s.i * 2.1) * 10 * S;
      ctx.fillStyle = s.rank === 1 ? 'rgba(255, 236, 170, 0.16)' : 'rgba(170, 160, 230, 0.07)';
      ctx.beginPath();
      ctx.moveTo(cx + sway - 6 * S, r.y);
      ctx.lineTo(cx + sway + 6 * S, r.y);
      ctx.lineTo(cx + 38 * S, s.y * S);
      ctx.lineTo(cx - 38 * S, s.y * S);
      ctx.closePath();
      ctx.fill();
    }
    // Streamers coming down the full width, and confetti in the air.
    for (let i = 0; i < 40; i++) {
      const x = r.x + hash(i + 900) * r.w;
      const y = r.y + ((hash(i + 940) * r.h + st.t * (18 + hash(i + 980) * 26) * S) % r.h);
      ctx.fillStyle = ['rgba(247, 168, 196, 0.5)', 'rgba(122, 224, 240, 0.5)', 'rgba(255, 240, 122, 0.5)', 'rgba(255, 255, 255, 0.45)'][i % 4];
      ctx.fillRect(Math.round(x + Math.sin(st.t * 2 + i) * 4 * S), Math.round(y), S, (i % 3 ? 1 : 2) * S);
    }
    ctx.restore();
    return true;
  },

  // Its three lines as the song stops.
  drawUi(ctx, battle) {
    const st = ult(battle);
    const foe = battle.phased;
    if (!st?.say || !foe) return;
    const line = textFile(foe.data.textFile)['finale foe']?.[st.say - 1];
    if (!line) return;
    hud.drawSpeech(ctx, line, (foe.pos.x + 6) * S, 44 * S, battle.foeStatusTop(foe));
  },
};
