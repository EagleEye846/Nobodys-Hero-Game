import { textFile } from '../engine/textLoader.js';
import { sfx } from '../audio/music.js';
import * as hud from './hud.js';
import { PRIZE, HOME, Lob } from './attacks/grand_prize.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { giveGear } from '../data/gear.js';

// (draft, 14 Dec 2026) THE GRAND PRIZE's rules for its fight (src/data/enemies/grand_prize.js; the plan is
// notes/docs/chapter-7-area12-festival.md, "The Grand Prize"). One of battleScene.js's WAVE2 modules: every hook
// here does nothing unless the cup is in the fight (scene.prize).
//
// THE CROWD is its MERCY (foe.calm), drawn as a strip of heads along the front of the stage (prizeStage.js).
//   - It starts at 10 (WORLD_STATE.contestCrowd, 0 to 20, once the contest's rounds set it).
//   - Every time a bar falls and it changes the rules, the crowd comes over by 10 (BAR_CROWD).
//   - Every 25 on your side takes half a second off its next attack, never under 9 seconds (CUT_EVERY, CUT,
//     SHORTEST): they drown it out. Not the ultimate.
//   - Under 10 (FLOWERS_UNDER), the crowd throws it flowers: three bouquets come in as its attack ends.
// THE BARS: its phase is its bar (PRIZE.bar tells the attacks which set to play). `Applaud the other entrants`
//   can be done again each time a bar falls, and `Shake its handle` shows once one has (the marker FELL).
// THE LEADS: SPOTLIGHTS, THE PODIUM, THE JUDGES' CARDS and LAP OF HONOUR have the box to themselves: the lighter
//   second attack is taken off a turn they lead (LEADS).
// TALK: what it says back comes before its next attack (`outburst: <which>` in its text file), and news of the
//   crowd takes the flavour's place once each.

const BAR_CROWD = 10;
const CUT_EVERY = 25;
const CUT = 0.5;
const SHORTEST = 9;
const FLOWERS_UNDER = 10;
const FELL = '(a bar fell)';
const LEADS = ['prizeSpotlight', 'prizePodium', 'prizeCards', 'prizeLap'];
const FINALE = 'prizeSuddenDeath';

const prizeOf = (scene) => scene.prize ?? null;
const lines = (p, section) => textFile(p.foe.data.textFile)[section] ?? [];

export function battleStart(scene) {
  const foe = scene.foes.find((other) => other.data.prize);
  PRIZE.bar = 0;
  PRIZE.lap = false;
  PRIZE.cues.length = 0;
  if (!foe) {
    scene.prize = null;
    return;
  }
  scene.prize = {
    foe, cut: 0, flowers: false, thrown: 0, line: null, news: [], clip: null, judges: null, flipAt: -9, was: 0,
    turns: 0, cuts: 0, hits: {},
  };
  foe.calm = Math.max(0, Math.min(20, WORLD_STATE.contestCrowd ?? 10));
  scene.prize.was = foe.calm;
}

// Beaten or spared, it hands over its next brass plate (a keepsake; its words are in the [victory] and [pacified] lines).
const PLATE = 'fn_hundred_first_plate';
export function knockout(scene, { foe }) { if (foe.data.prize) giveGear(PLATE); }
export function spare(scene, { foe }) { if (foe.data.prize) giveGear(PLATE); }

export function battleEnd() {
  PRIZE.bar = 0;
  PRIZE.lap = false;
  Object.assign(hud.BOX, HOME);
  delete hud.BOX.hint;
}

// A bar has fallen: best of three, best of five. The crowd doesn't care for it.
export function phaseEntered(scene, { foe, index }) {
  const p = prizeOf(scene);
  if (!p || foe !== p.foe) return;
  PRIZE.bar = index;
  p.flipAt = scene.time;
  const said = (foe.said ??= new Set());
  said.add(FELL);
  said.delete('Applaud the other entrants');
  if (foe.calm < 100) {
    foe.calm = Math.min(100, foe.calm + BAR_CROWD);
    scene.addPopup(`CROWD +${BAR_CROWD}`, foe.center.x, foe.pos.y + 30, hud.COLORS.calm);
  }
  p.news.push('news: goalposts');
}

export function talk(scene, { foe, option }) {
  const p = prizeOf(scene);
  if (!p || foe !== p.foe || !option) return;
  const what = option.prize;
  if (what === 'argue') { p.judges = { card: '2', at: scene.time }; sfx('clack'); }
  if (what === 'together' || what === 'lap' || what === 'bow') sfx('crowdCheer');
  if (what) p.line = what;
}

// What it says back, before its next attack.
export function taunts(scene, list, { foe }) {
  const p = prizeOf(scene);
  if (!p || foe !== p.foe || !p.line) return undefined;
  const own = lines(p, `outburst: ${p.line}`);
  p.line = null;
  return own.length ? own : undefined;
}

// Just before it picks its attack: which bar's set it plays.
export function attackers(scene) {
  const p = prizeOf(scene);
  if (p) PRIZE.bar = p.foe.phase ?? 0;
  return undefined;
}

export function enemyTurnStart(scene, { attacks }) {
  const p = prizeOf(scene);
  if (!p) return;
  PRIZE.cues.length = 0;
  p.turns++;
  p.cut = 0;
  p.flowers = false;
  p.thrown = 0;
  const list = attacks ?? [];
  if (!list.length || list.some((attack) => attack.name === FINALE || attack.pattern?.keepsTime)) return;
  // One that leads has the box to itself.
  if (LEADS.includes(list[0].name) && list.length > 1) {
    scene.attacks = list.filter((attack) => attack === list[0] || attack.foe !== p.foe);
    scene.turnLength = Math.max(...scene.attacks.map((attack) => attack.delay + attack.pattern.duration));
  }
  // The crowd drowns it out; or, on its side, throws it flowers.
  const steps = Math.floor(p.foe.calm / CUT_EVERY);
  if (steps > 0 && scene.turnLength > SHORTEST) {
    const before = scene.turnLength;
    scene.turnLength = Math.max(SHORTEST, before - steps * CUT);
    p.cut = before - scene.turnLength;
    p.cuts++;
  } else if (p.foe.calm < FLOWERS_UNDER) {
    p.flowers = true;
    scene.turnLength += 1;
  }
  p.length = scene.turnLength;
}

export function dodgeUpdate(scene) {
  const p = prizeOf(scene);
  while (PRIZE.cues.length) {
    const c = PRIZE.cues.shift();
    if (!p) continue;
    if (c.shake) scene.shake = Math.max(scene.shake ?? 0, c.shake);
    if (c.clip && p.foe.anim?.[c.clip]?.sprites?.length) p.clip = { name: c.clip, at: scene.time, until: scene.time + (c.seconds || 0.9) };
  }
  if (!p || !p.flowers) return;
  // The crowd is with it: three bouquets as its attack ends, to wherever you're standing.
  const left = scene.turnLength - scene.dodgeTime;
  const due = left < 2.0 ? 1 + Math.floor((2.0 - left) / 0.45) : 0;
  const box = hud.BOX;
  while (p.thrown < Math.min(3, due)) {
    p.thrown++;
    const lob = new Lob({
      x: Math.max(box.x + 8, Math.min(box.x + box.w - 8, scene.soul.x)), y: Math.max(box.y + 8, Math.min(box.y + box.h - 8, scene.soul.y)),
      warn: 0.8, r: 8, from: p.thrown % 2 ? 1 : -1,
    });
    lob.dmg = scene.bossPhase(p.foe)?.damage ?? p.foe.data.damage;
    scene.bullets.push(lob);
    sfx('whoosh');
  }
}

export function memberHurt(scene, { bullet }) {
  const p = prizeOf(scene);
  if (!p) return;
  // (For the checks) hits by attack, and the ultimate's by part.
  const part = hud.BOX.tear?.prize?.part;
  const key = part ? `ult ${part}` : bullet?.firedBy?.name ?? 'other';
  p.hits[key] = (p.hits[key] ?? 0) + 1;
}

export function enemyTurnEnd(scene) {
  const p = prizeOf(scene);
  if (!p) return;
  p.clip = null;
  PRIZE.lap = false;
  // (An attack cut short may have left the box opened out.)
  if (!hud.BOX.tear) Object.assign(hud.BOX, HOME);
  if (hud.BOX.hint?.startsWith('UPSTAGED')) delete hud.BOX.hint;
  if (p.foe.state !== 'active') return;
  if (p.cut > 0 && !p.toldCut) { p.toldCut = true; p.news.push('news: drowned'); }
  if (p.flowers && !p.toldFlowers) { p.toldFlowers = true; p.news.push('news: flowers'); }
}

export function update(scene) {
  const p = prizeOf(scene);
  if (!p || p.foe.state !== 'active') return;
  // The crowd coming over: news at half, and when they're all yours.
  const c = p.foe.calm;
  if (c >= 50 && p.was < 50) p.news.push('news: half');
  if (c >= 100 && p.was < 100) p.news.push('news: all');
  p.was = c;
}

// News of the crowd in place of the flavour, once each.
export function flavor(scene) {
  const p = prizeOf(scene);
  if (!p || p.foe.state !== 'active') return undefined;
  while (p.news.length) {
    const line = lines(p, p.news.shift())[0];
    if (line) return line;
  }
  return undefined;
}

// For the test page and the checks.
export function describePrize(scene) {
  const p = prizeOf(scene);
  if (!p) return 'no prize';
  const bar = ['THE FINAL', 'BEST OF THREE', 'BEST OF FIVE'][p.foe.phase ?? 0];
  return `${bar}, crowd ${p.foe.calm}${p.cut ? `, attack cut ${p.cut.toFixed(1)} s` : ''}${p.flowers ? ', flowers' : ''}`;
}
