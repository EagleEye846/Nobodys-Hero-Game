import { makeSprite } from '../engine/sprite.js';
import { textFile } from '../engine/textLoader.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import * as hud from './hud.js';
import {
  LOUD_ONE_PALETTE, LOUD_ONE_ANIM, LOUD_ONE_CROSS_ANIM, QUIET_ONE_PALETTE, QUIET_ONE_ANIM, QUIET_ONE_CROSS_ANIM,
} from '../data/art/ch7GateTwins.js';

// (draft, 6 Dec 2026) THE GATE TWINS' rules for their fight (src/data/enemies/gate_twin_loud.js and
// gate_twin_quiet.js; the plan is notes/docs/chapter-7-boss-designs.md part 1). One of battleScene.js's
// WAVE2 modules: every hook here does nothing unless both twins are in the fight (scene.twins).
//
// TWO BODIES. The loud one holds the phases (they go by both bars together, battleScene hpShare); the quiet
//   one is moved on with it (phaseEntered).
//   - MANNERS: they take turns. One leads in full, the other comes in lighter (turnDensity), leader swapping
//     each turn. BAD MANNERS: both in full. AS ONE: one attack for both (the phase's `team`, chance 1).
//   - KEEP THEM LEVEL. More than OFFENCE_GAP of a bar apart, the healthier one takes offence: its cross
//     look, its attacks thicker this turn (OFFENCE_DENSITY), its hits OFFENCE_HIT harder.
//   - NEITHER FALLS ALONE (MANNERS and BAD MANNERS): brought down to a SLIVER of its bar while the other still
//     has a third of its own, a twin sits back on its plinth, stone-still: it doesn't attack, nothing more
//     can be taken off it, and the other fights on offended every turn. Both stand again once the other is
//     down to a third, or as AS ONE begins.
//   - Floors on both bars together, so one big turn can't skip a phase (PHASE_FLOORS), and the quiet one is
//     held over its share too until the ultimate has played (the loud one's own `finale.hold` does it).
//   - Whichever falls, its attacks stop there and then (battleScene attackStopped, `pair`).
// THE MANNERS BOARD: bow, rinse, feet, blades, hush. The loud one's TALK has one option for each (shown only
//   while it's unticked: the marker `!<manner>` in its `said`). Each one done ticks the board, takes some
//   off both twins' next attack (CALM_DENSITY) and gives the other twin the same MERCY too (the one you
//   aimed it at gets it from the TALK). The loud one praises it before its next attack. Ticks come off:
//   - blades: the hero's next FIGHT (it's on the peg; spells are a loophole the loud one grumbles about);
//   - blades and feet: Bramble FIGHTing (back through the mud for his axe), or wiping your feet while his
//     axe is down (the first time always, then now and then: AXE_TRIP);
//   - hush: two enemy turns later (the rice cake's eaten), or Bramble TALKing (with his mouth full).
//   Each undo sets the loud one off: offended next turn, and it says so.
//   Seen scenes tg_bowed, tg_rinsed and tg_wiped (done in tg_2 before the fight) start their ticks on.
// MERCY. At the end of each enemy turn the board pays: all five ticked, BOARD_ALL to the quiet one and
//   BOARD_ALL_LOUD to the loud one; four, BOARD_FOUR to the quiet one. The quiet one's MERCY can't fill
//   without all five ticked at once (QUIET_CAP); full, the hero can Bow to it and it gives way. The loud
//   one's can't fill until its brother has (LOUD_CAP); then Say nothing, three times. Once the quiet one is
//   spared the ultimate can't come (it takes two).

const SLIVER = 0.03;
const SIT_WHILE = 1 / 3;
const OFFENCE_GAP = 0.14;
const OFFENCE_DENSITY = 1.15;
const OFFENCE_HIT = 6;
const CALM_DENSITY = 0.85;
// The turn-taking: who leads (in full) and who follows (lighter), as a share of their density.
// (The battle already thins each of two attackers to 0.8: COMBINED_DENSITY.)
const LEAD = 1.25;
// (8 Dec 2026, second pass: "way too easy") The one that follows comes in nearly full now (was 0.85). (draft)
const FOLLOW = 1.05;
const BOTH = 1.25;
const PHASE_FLOORS = [0.52, 0.2, 0];
const QUIET_HOLD = 0.06;
const AXE_TRIP = 0.4;
const HUSH_TURNS = 2;
const BOARD_ALL = 5;
const BOARD_ALL_LOUD = 3;
const BOARD_FOUR = 2;
const QUIET_CAP = 95;
const LOUD_CAP = 90;
export const MANNERS = ['bow', 'rinse', 'feet', 'blades', 'hush'];
const GAVE_WAY = '(the quiet one gave way)';

function compile(anim, palette) {
  const out = { chips: anim.chips ?? null };
  for (const [name, clip] of Object.entries(anim)) {
    if (name === 'chips' || !clip?.frames) continue;
    out[name] = { sprites: clip.frames.map((rows) => makeSprite(rows, palette)), fps: clip.fps ?? 8, holds: clip.holds ?? null };
  }
  return out;
}
// Each twin's three looks: as it is, cross (offended), and sat on its plinth (its `sit` clip, nothing else).
let LOOKS = null;
function looks() {
  if (LOOKS) return LOOKS;
  const make = (anim, cross, palette) => {
    const base = compile(anim, palette);
    const angry = compile(cross, palette);
    return { base, cross: angry, sit: { ...base, idle: base.sit, windup: null, hurt: null } };
  };
  LOOKS = { loud: make(LOUD_ONE_ANIM, LOUD_ONE_CROSS_ANIM, LOUD_ONE_PALETTE), quiet: make(QUIET_ONE_ANIM, QUIET_ONE_CROSS_ANIM, QUIET_ONE_PALETTE) };
  return LOOKS;
}

const twinsOf = (scene) => scene.twins ?? null;
const isTwin = (t, foe) => Boolean(t && (foe === t.loud || foe === t.quiet));
const partnerOf = (t, foe) => (foe === t.loud ? t.quiet : t.loud);
const inFight = (foe) => foe.state === 'active';
const ticks = (t) => MANNERS.filter((m) => (m === 'hush' ? t.board.hush > 0 : t.board[m])).length;
const allFive = (t) => ticks(t) === MANNERS.length;
const loudLine = (t, section) => textFile(t.loud.data.textFile)[section]?.[0] ?? null;

// Each unticked manner shows on the loud one's TALK list (its option is `after: '!<manner>'`).
function syncMarkers(t) {
  const said = (t.loud.said ??= new Set());
  for (const m of MANNERS) {
    const on = m === 'hush' ? t.board.hush > 0 : t.board[m];
    if (on) said.delete(`!${m}`);
    else said.add(`!${m}`);
  }
}

function untick(t, list, outburst) {
  let lost = false;
  for (const m of list) {
    if (m === 'hush' ? t.board.hush > 0 : t.board[m]) lost = true;
    if (m === 'hush') t.board.hush = 0;
    else t.board[m] = false;
  }
  if (lost && outburst) t.outburst = outburst;
  syncMarkers(t);
  return lost;
}

function giveCalm(scene, foe, amount) {
  if (!inFight(foe) || amount <= 0) return;
  const before = foe.calm;
  foe.calm = Math.min(100, foe.calm + amount);
  capCalm(scene.twins);
  if (foe.calm > before) scene.addPopup(`MERCY +${foe.calm - before}`, foe.center.x, foe.pos.y + 24, hud.COLORS.calm);
}

function capCalm(t) {
  if (!allFive(t) && t.quiet.state === 'active') t.quiet.calm = Math.min(t.quiet.calm, QUIET_CAP);
  if (t.quiet.state !== 'pacified' && t.loud.state === 'active') t.loud.calm = Math.min(t.loud.calm, LOUD_CAP);
}

// Its look now: sat, cross, or as it is (swapped only when it changes).
function setLook(t, foe) {
  if (!inFight(foe)) return;
  const set = looks()[foe === t.loud ? 'loud' : 'quiet'];
  const want = foe.sitting ? 'sit' : foe.offendedLook ? 'cross' : 'base';
  if (foe.look === want) return;
  foe.look = want;
  foe.anim = set[want];
}

// How the two bars stand: the healthier one is offended when they're far apart, or when the other sits.
function weighUp(t) {
  for (const foe of [t.loud, t.quiet]) foe.offendedLook = false;
  if (!inFight(t.loud) || !inFight(t.quiet)) return;
  if (t.loud.sitting) t.quiet.offendedLook = true;
  else if (t.quiet.sitting) t.loud.offendedLook = true;
  else {
    const gap = t.loud.hp / t.loud.maxHp - t.quiet.hp / t.quiet.maxHp;
    if (gap > OFFENCE_GAP) t.loud.offendedLook = true;
    if (gap < -OFFENCE_GAP) t.quiet.offendedLook = true;
  }
}

function standUp(scene, t) {
  let stood = false;
  for (const foe of [t.loud, t.quiet]) {
    if (!foe.sitting) continue;
    foe.sitting = false;
    stood = true;
  }
  if (stood) {
    t.news.push('news: stands');
    sfx('thud');
    scene.shake = Math.max(scene.shake ?? 0, 0.25);
  }
}

// ---------------------------------------------------------------- hooks

export function battleStart(scene) {
  const loud = scene.foes.find((foe) => foe.data.twin === 'loud');
  const quiet = scene.foes.find((foe) => foe.data.twin === 'quiet');
  if (!loud || !quiet) {
    scene.twins = null;
    return;
  }
  const seen = WORLD_STATE.seenScenes ?? [];
  const t = {
    loud, quiet,
    board: { bow: seen.includes('tg_bowed'), rinse: seen.includes('tg_rinsed'), feet: seen.includes('tg_wiped'), blades: false, hush: 0 },
    lead: loud,
    outburst: null,
    praise: null,
    calmTurn: false,
    news: [],
    trips: 0,
    pending: null,
  };
  scene.twins = t;
  syncMarkers(t);
  for (const foe of [loud, quiet]) {
    foe.sitting = false;
    setLook(t, foe);
  }
}

// The quiet one moves on with the loud one; AS ONE stands them both up.
export function phaseEntered(scene, { foe, index }) {
  const t = twinsOf(scene);
  if (!t || foe !== t.loud) return;
  t.quiet.phase = Math.min(index, (t.quiet.data.phases?.length ?? 1) - 1);
  t.quiet.phaseTurns = 0;
  if (index >= 2) standUp(scene, t);
}

// Every hit on a twin: the floors on both bars, the quiet one's hold, and sitting back on the plinth.
export function foeDamage(scene, damage, { foe }) {
  const t = twinsOf(scene);
  if (!isTwin(t, foe) || damage <= 0) return undefined;
  if (foe.sitting) return 0;
  const phase = t.loud.phase ?? 0;
  const pair = [t.loud, t.quiet].filter((other) => other.state !== 'pacified');
  const max = pair.reduce((sum, other) => sum + other.maxHp, 0);
  const total = pair.reduce((sum, other) => sum + Math.max(0, other.hp), 0);
  const floor = t.loud.state === 'active' ? PHASE_FLOORS[Math.min(phase, PHASE_FLOORS.length - 1)] : 0;
  if (floor) damage = Math.min(damage, Math.max(0, Math.floor(total - floor * max)));
  if (foe === t.quiet && t.loud.state === 'active' && !t.loud.finaleDone && t.quiet.state === 'active') {
    damage = Math.min(damage, Math.max(0, foe.hp - Math.ceil(foe.maxHp * QUIET_HOLD)));
  }
  const other = partnerOf(t, foe);
  if (phase < 2 && inFight(other) && other.hp > other.maxHp * SIT_WHILE) {
    const sliver = Math.ceil(foe.maxHp * SLIVER);
    if (foe.hp - damage <= sliver) {
      damage = Math.max(0, foe.hp - sliver);
      foe.sitting = true;
      t.news.push(`flavor: sitting ${foe === t.loud ? 'loud' : 'quiet'}`);
      sfx('thud');
    }
  }
  return damage;
}

// Who attacks, and how hard, this turn.
export function attackers(scene, chosen) {
  const t = twinsOf(scene);
  if (!t) return undefined;
  const standing = chosen.filter((foe) => !foe.sitting);
  for (const foe of scene.foes) {
    foe.turnDensity = 1;
    foe.offended = false;
  }
  // The ultimate's turn: the loud one alone (it is both of them).
  const finale = scene.bossPhase(t.loud)?.finale;
  if (finale && inFight(t.loud) && !t.loud.finaleDone && scene.hpShare(t.loud) < finale.below && standing.includes(t.loud)) return [t.loud];
  if (!standing.length) return undefined;
  const phase = t.loud.phase ?? 0;
  let list = standing;
  if (standing.length === 2) {
    if (phase === 0) {
      t.lead = t.lead === t.loud ? t.quiet : t.loud;
      list = [t.lead, partnerOf(t, t.lead)];
      list[0].turnDensity = LEAD;
      list[1].turnDensity = FOLLOW;
    } else {
      // (AS ONE: the loud one leads its tag-team, the quiet one sits it out: pickTeamUp.)
      list = [t.loud, t.quiet];
      for (const foe of list) foe.turnDensity = phase >= 2 ? LEAD : BOTH;
    }
  }
  weighUp(t);
  for (const foe of list) {
    const angry = foe.offendedLook || (foe === t.loud && t.outburst);
    if (angry) {
      foe.offended = true;
      foe.turnDensity *= OFFENCE_DENSITY;
    }
    if (t.calmTurn) foe.turnDensity *= CALM_DENSITY;
  }
  t.calmTurn = false;
  return list;
}

// The loud one does the talking when there's something to say.
export function tauntSpeaker(scene, speaker) {
  const t = twinsOf(scene);
  if (!t || !inFight(t.loud) || t.loud.sitting) return undefined;
  if (t.outburst || t.praise) return t.loud;
  return undefined;
}

export function taunts(scene, lines, { foe }) {
  const t = twinsOf(scene);
  if (!t || foe !== t.loud) return undefined;
  const file = textFile(t.loud.data.textFile);
  const section = t.outburst ? `outburst: ${t.outburst}` : t.praise ? `praise: ${t.praise}` : null;
  t.outburst = null;
  t.praise = null;
  return section && file[section]?.length ? file[section] : undefined;
}

// A hit on someone, harder from a twin that's taken offence.
export function memberHitScale(scene, damage, { bullet }) {
  const t = twinsOf(scene);
  const foe = bullet?.firedBy?.foe;
  if (!t || !isTwin(t, foe)) return undefined;
  const teamed = foe === t.loud && t.quiet.teamWith === t.loud && t.quiet.offended;
  return foe.offended || teamed ? damage + OFFENCE_HIT : undefined;
}

// The manners, done (the hero's TALK), and Bramble's TALK with his mouth full.
export function talk(scene, { member, foe, option }) {
  const t = twinsOf(scene);
  if (!t) return;
  if (!option) {
    if (member?.id === 'bramble' && t.board.hush > 0) untick(t, ['hush'], 'shout');
    return;
  }
  const manner = option.manner;
  if (!manner || !isTwin(t, foe)) return;
  if (manner === 'feet' && t.board.blades && (t.trips === 0 || Math.random() < AXE_TRIP)) {
    // He wipes his feet... and goes back through the mud for his axe.
    t.trips++;
    untick(t, ['blades', 'feet'], 'feet');
    t.pending = 'axe trip';
    t.news.push('news: feet');
    return;
  }
  if (manner === 'hush') t.board.hush = HUSH_TURNS;
  else t.board[manner] = true;
  syncMarkers(t);
  t.calmTurn = true;
  t.praise = allFive(t) ? 'all' : manner;
  // The other twin is calmed too (the one you aimed it at gets the TALK's own MERCY).
  giveCalm(scene, partnerOf(t, foe), option.calm ?? 0);
  sfx('spare');
}

export function talkText(scene, text, { option }) {
  const t = twinsOf(scene);
  if (!t || !t.pending || !option?.manner) return undefined;
  const extra = loudLine(t, t.pending);
  t.pending = null;
  return extra ? `${text} ${extra}` : undefined;
}

// A FIGHT: the hero's sword is off the peg; Bramble goes back through the mud for his axe.
export function fightDone(scene, { striker }) {
  const t = twinsOf(scene);
  if (!t || !striker) return;
  if (!striker.ally) {
    if (untick(t, ['blades'], 'blade')) scene.smokeLine ??= 'You take your sword back off the peg. THE LOUD ONE sees.';
  } else if (striker.id === 'bramble') {
    if (untick(t, ['blades', 'feet'], 'feet')) scene.smokeLine ??= 'Bramble goes back through the mud to get his axe.';
  }
}

// A spell while the sword's on the peg: not on the board. Yet.
export function spellCast(scene) {
  const t = twinsOf(scene);
  if (t && t.board.blades && !t.outburst) t.outburst = 'sparks';
}

// The board pays out, and the rice cake gets eaten.
export function enemyTurnEnd(scene) {
  const t = twinsOf(scene);
  if (!t) return;
  for (const foe of scene.foes) {
    foe.turnDensity = 1;
    foe.offended = false;
  }
  const n = ticks(t);
  if (n === MANNERS.length) {
    giveCalm(scene, t.quiet, BOARD_ALL);
    giveCalm(scene, t.loud, BOARD_ALL_LOUD);
  } else if (n === MANNERS.length - 1) giveCalm(scene, t.quiet, BOARD_FOUR);
  if (t.board.hush > 0 && --t.board.hush === 0) {
    t.news.push('news: hush over');
    syncMarkers(t);
  }
}

// After the turn's burns and blooms (which go round the battle's floors): keep the rules, stand them up.
export function roundEnd(scene) {
  const t = twinsOf(scene);
  if (!t) return;
  const phase = t.loud.phase ?? 0;
  for (const foe of [t.loud, t.quiet]) {
    if (!inFight(foe)) continue;
    const other = partnerOf(t, foe);
    const sliver = Math.ceil(foe.maxHp * SLIVER);
    if (phase < 2 && inFight(other) && other.hp > other.maxHp * SIT_WHILE && foe.hp <= sliver) {
      foe.hp = Math.max(foe.hp, sliver);
      if (!foe.sitting) {
        foe.sitting = true;
        t.news.push(`flavor: sitting ${foe === t.loud ? 'loud' : 'quiet'}`);
      }
    }
    const hold = Math.ceil(foe.maxHp * QUIET_HOLD);
    if (!t.loud.finaleDone && inFight(t.loud) && inFight(t.quiet) && foe.hp < hold && foe.hp <= 0) foe.hp = 1;
  }
  const sat = [t.loud, t.quiet].find((foe) => foe.sitting);
  if (sat) {
    const other = partnerOf(t, sat);
    if (phase >= 2 || !inFight(other) || other.hp <= other.maxHp * SIT_WHILE) standUp(scene, t);
  }
}

// The quiet one gives way first: then the loud one has three silences left in it, and no ultimate.
export function spare(scene, { foe }) {
  const t = twinsOf(scene);
  if (!t || foe !== t.quiet) return;
  (t.loud.said ??= new Set()).add(GAVE_WAY);
  t.loud.finaleDone = true;
  t.loud.calm = Math.max(t.loud.calm, 70);
  t.loud.sitting = false;
  t.news.push('news: quiet gave way');
}

export function knockout(scene, { foe }) {
  const t = twinsOf(scene);
  if (!t || !isTwin(t, foe)) return;
  foe.sitting = false;
  const other = partnerOf(t, foe);
  other.sitting = false;
}

// (For the checks) the ultimate's hits, by which part of it they came in.
export function memberHurt(scene) {
  const t = twinsOf(scene);
  const part = hud.BOX.tear?.twins?.part;
  if (!t || !part) return;
  (t.ultHits ??= {})[part] = (t.ultHits[part] ?? 0) + 1;
}

// News from the board in place of the flavour, once each.
export function flavor(scene, text) {
  const t = twinsOf(scene);
  if (!t) return undefined;
  while (t.news.length) {
    const section = t.news.shift();
    const line = loudLine(t, section);
    if (line) return line;
  }
  const sat = [t.loud, t.quiet].find((foe) => foe.sitting && inFight(foe));
  if (sat && scene.turn % 2 === 0) return loudLine(t, `flavor: sitting ${sat === t.loud ? 'loud' : 'quiet'}`) ?? undefined;
  return undefined;
}

export function update(scene) {
  const t = twinsOf(scene);
  if (!t) return;
  capCalm(t);
  if (scene.phase !== 'dodge') weighUp(t);
  for (const foe of [t.loud, t.quiet]) setLook(t, foe);
  // Choosing whom to hit or talk to: the cursor starts on one that's standing.
  if (scene.phase === 'target' && t.lastPhase !== 'target') {
    const active = scene.activeFoes();
    const first = active.findIndex((foe) => !foe.sitting);
    if (active[scene.cursor]?.sitting && first >= 0) scene.cursor = first;
  }
  t.lastPhase = scene.phase;
}

// For the test page and the checks: the board as words.
export function describeBoard(scene) {
  const t = twinsOf(scene);
  if (!t) return 'no twins';
  return MANNERS.map((m) => `${m}:${(m === 'hush' ? t.board.hush > 0 : t.board[m]) ? 'Y' : '-'}`).join(' ');
}
