import { textFile } from '../engine/textLoader.js';
import { sfx } from '../audio/music.js';
import * as hud from './hud.js';
import { SCREEN } from './attacks/screen_tiger.js';
import * as stage from './tigerStage.js';

// (draft, 11 Dec 2026) THE SCREEN TIGER's rules for its fight (src/data/enemies/screen_tiger.js; the plan is
// notes/docs/chapter-7-boss-designs.md part 2). One of battleScene.js's WAVE2 modules: every hook here does
// nothing unless the tiger is in the fight (scene.tiger).
//
// IN AND OUT OF THE PAINT.
//   - IN a panel it is safe: FIGHTs and spells do one tenth (IN_PAINT). Only its eyes show, in a panel of the
//     gold screen at the back (tigerStage.js).
//   - OUT, it takes everything. It comes out two ways:
//       a clean pounce: a turn with EYES IN THE PAINT (tigerPounce) in it where nothing of the pounce touched
//       anybody. It lands outside the screen and can't help posing. Out for your next turn.
//       LOOK AWAY (a TALK): it comes out at once to be looked at, and stays out for your next turn.
//   - Two turns out in a row and it gets self-conscious ("Don't STARE.") and steps back in, whatever you do.
//     Stare (a TALK) sends it back in at once.
//   - It starts out (it has just made its entrance), and in OUT OF THE PAINT (its last phase) it is always out.
//   - With its MERCY full it steps into the panel with the good light to show off, and stays there: that is when
//     the screen can be folded (its TALK `Fold the screen`, or MERCY's spare; both end the same way).
// THE POSE: after every attack, while it's out, it strikes the next of its four poses (tigerStage.js holds it).
// THE SCREEN: how many panels of the box are open (SCREEN.panels in attacks/screen_tiger.js): six in THE POSE,
//   four in FOLDING (the outer two swing shut), six again once it has no frame.
// TALK: `Back away slowly` shows only while it's out (the marker OUT in its `said`), `Fold the screen` only while
//   it's in (IN). `Scream` is worth more straight after a clean pounce (CLAP_CLEAN). What it says back comes before
//   its next attack (`outburst: <which>` in its text file), and news of it going in and out takes the flavour's
//   place once each.

const IN_PAINT = 0.1;
const MAX_OUT = 2;
const CLAP_CLEAN = 4;
const PANELS = [6, 4, 6];
const OUT = '(out)';
const IN = '(in)';
const POSES = ['roar', 'look', 'prowl', 'lie'];
// (draft, 12 Dec 2026) The attacks that count as a pounce (dodged clean, it lands outside the screen), and what
// it does from inside the paint, most turns it's hiding: PAPER TIGERS.
const POUNCES = ['tigerPounce', 'tigerMany'];
const MANY = 'tigerMany';
const MANY_CHANCE = 0.75;

const tigerOf = (scene) => scene.tiger ?? null;
const lines = (t, section) => textFile(t.foe.data.textFile)[section] ?? [];
const lastPhase = (t) => (t.foe.phase ?? 0) >= 2;

function sync(t) {
  const said = (t.foe.said ??= new Set());
  said.delete(t.out ? IN : OUT);
  said.add(t.out ? OUT : IN);
}

function setOut(scene, t, out) {
  if (t.out === out) return false;
  t.out = out;
  t.turnAt = scene.time;
  if (!out) t.panel = (t.panel + 1 + Math.floor(Math.random() * 4)) % 6;
  sync(t);
  sfx(out ? 'whoosh' : 'rustle');
  return true;
}

export function battleStart(scene) {
  const foe = scene.foes.find((other) => other.data.tiger);
  if (!foe) {
    scene.tiger = null;
    return;
  }
  scene.tiger = {
    foe, out: true, streak: 1, looked: false, pounced: false, touched: false, clean: false, showing: false,
    news: [], line: null, panel: 1, turnAt: -9, pose: null, poseAt: -9, poses: 0, extra: null,
  };
  SCREEN.panels = PANELS[0];
  SCREEN.shutL = 0;
  SCREEN.shutR = 0;
  sync(scene.tiger);
}

export function battleEnd() {
  SCREEN.panels = 6;
  SCREEN.shutL = 0;
  SCREEN.shutR = 0;
}

export function phaseEntered(scene, { foe, index }) {
  const t = tigerOf(scene);
  if (!t || foe !== t.foe) return;
  SCREEN.panels = PANELS[Math.min(index, PANELS.length - 1)];
  // Too cross to go back in.
  if (index >= 2 && !t.showing) setOut(scene, t, true);
}

// In the paint, everything slides off the gold.
export function foeDamage(scene, damage, { foe }) {
  const t = tigerOf(scene);
  if (!t || foe !== t.foe || t.out || damage <= 0) return undefined;
  if (!t.told || scene.turn !== t.told) {
    t.told = scene.turn;
    scene.addPopup('IN THE PAINT', foe.center.x, foe.pos.y + 16, hud.COLORS.dim);
  }
  return Math.max(1, Math.round(damage * IN_PAINT));
}

export function talk(scene, { foe, option }) {
  const t = tigerOf(scene);
  if (!t || foe !== t.foe || !option) return;
  const what = option.tiger;
  if (what === 'look') {
    t.looked = true;
    t.line = 'look';
    if (!t.showing && setOut(scene, t, true)) t.extra = 'look out';
  } else if (what === 'stare') {
    t.line = 'stare';
    t.streak = 0;
    t.looked = false;
    if (!lastPhase(t) && setOut(scene, t, false)) t.extra = 'stare in';
  } else if (what === 'clap') {
    if (t.clean && foe.state === 'active') {
      foe.calm = Math.min(100, foe.calm + CLAP_CLEAN);
      t.extra = 'clap clean';
    }
    t.line = 'clap';
  } else if (what) t.line = what;
}

export function talkText(scene, text, { foe }) {
  const t = tigerOf(scene);
  if (!t || foe !== t.foe || !t.extra) return undefined;
  const more = lines(t, t.extra)[0];
  t.extra = null;
  return more ? `${text} ${more}` : undefined;
}

// What it says back, before its next attack.
export function taunts(scene, list, { foe }) {
  const t = tigerOf(scene);
  if (!t || foe !== t.foe || !t.line) return undefined;
  const own = lines(t, `outburst: ${t.line}`);
  t.line = null;
  return own.length ? own : undefined;
}

export function enemyTurnStart(scene, { attacks }) {
  const t = tigerOf(scene);
  if (!t) return;
  t.pounced = (attacks ?? []).some((attack) => POUNCES.includes(attack.name));
  SCREEN.cues.length = 0;
  // (For the checks: how many of your turns it spent out of the paint.)
  t.turns = (t.turns ?? 0) + 1;
  if (t.out) t.outTurns = (t.outTurns ?? 0) + 1;
  if (t.clean) t.cleans = (t.cleans ?? 0) + 1;
  t.touched = false;
  t.pose = null;
  SCREEN.panels = PANELS[Math.min(t.foe.phase ?? 0, PANELS.length - 1)];
  SCREEN.shutL = 0;
  SCREEN.shutR = 0;
}

export function memberHurt(scene, { bullet }) {
  const t = tigerOf(scene);
  if (!t) return;
  if (POUNCES.includes(bullet?.firedBy?.name)) t.touched = true;
  // (For the checks) the ultimate's hits, by which part of it they came in.
  const part = hud.BOX.tear?.tiger?.part;
  if (part) (t.ultHits ??= {})[part] = (t.ultHits[part] ?? 0) + 1;
}

// (draft, 12 Dec 2026) Hiding in its panel as its turn comes: the painting splits (called just before it picks
// its attack; `copyNext` is the attack it will make).
export function attackers(scene) {
  const t = tigerOf(scene);
  if (!t || t.foe.state !== 'active' || t.out || t.showing || lastPhase(t)) return undefined;
  if (t.foe.lastPattern !== MANY && Math.random() < MANY_CHANCE) t.foe.copyNext = MANY;
  return undefined;
}

// (draft, 12 Dec 2026) What the attacks ask of the stage as they go (cue() in attacks/screen_tiger.js): a shake
// on the big hits, and the tiger's own clip (swipe / roar / pounceOut, tigerStage.js) while it's out.
export function dodgeUpdate(scene) {
  const t = tigerOf(scene);
  while (SCREEN.cues.length) {
    const c = SCREEN.cues.shift();
    if (!t) continue;
    if (c.shake) scene.shake = Math.max(scene.shake ?? 0, c.shake);
    if (c.clip) stage.playTigerClip?.(scene, c.clip, c.seconds);
  }
}

export function enemyTurnEnd(scene) {
  const t = tigerOf(scene);
  stage.stopTigerClip?.(scene);
  if (!t || t.foe.state !== 'active') return;
  t.clean = t.pounced && !t.touched;
  const pens = hud.BOX.tear?.tiger?.pens;
  if (pens !== undefined) t.pens = pens;
  if (t.showing) {
    // It's where the light is best, and it isn't moving.
  } else if (lastPhase(t)) {
    setOut(scene, t, true);
    if (t.clean) t.news.push('news: clean');
  } else {
    const wants = t.clean || t.looked;
    if (wants && t.streak < MAX_OUT) {
      const came = setOut(scene, t, true);
      t.streak++;
      if (t.clean) t.news.push('news: clean');
      else if (came) t.news.push('news: out');
    } else {
      if (t.out) t.news.push(t.streak >= MAX_OUT ? 'news: stare' : 'news: back in');
      if (t.out && t.streak >= MAX_OUT) t.line ??= 'self';
      setOut(scene, t, false);
      t.streak = 0;
    }
  }
  t.looked = false;
  // The pose, held a beat too long.
  if (t.out) {
    t.pose = POSES[t.poses++ % POSES.length];
    t.poseAt = scene.time;
  }
}

// News of it in place of the flavour, once each; and a reminder while it hides.
export function flavor(scene) {
  const t = tigerOf(scene);
  if (!t || t.foe.state !== 'active') return undefined;
  while (t.news.length) {
    const line = lines(t, t.news.shift())[0];
    if (line) return line;
  }
  if (t.showing) return lines(t, 'flavor: showing')[0];
  if (!t.out) {
    const hid = lines(t, 'flavor: in');
    if (hid.length) return hid[scene.turn % hid.length];
  }
  return undefined;
}

export function update(scene) {
  const t = tigerOf(scene);
  if (!t || t.foe.state !== 'active') return;
  // MERCY full: into the panel with the good light, to be admired.
  if (!t.showing && t.foe.calm >= 100 && scene.phase !== 'dodge') {
    t.showing = true;
    t.panel = 5;
    setOut(scene, t, false);
    t.news.push('news: showing');
  }
  sync(t);
}

// For the test page and the checks.
export function describeTiger(scene) {
  const t = tigerOf(scene);
  if (!t) return 'no tiger';
  return `${t.showing ? 'SHOWING OFF' : t.out ? 'OUT' : 'IN'} (out ${t.streak} running${t.clean ? ', clean pounce' : ''})`;
}
