import { WORLD_STATE } from '../state/saveGame.js';
import { HERO_STATE } from '../characters/heroState.js';
import { ENEMIES } from '../data/enemies/index.js';
import { ARMOR } from '../data/armor.js';
import { BattleScene } from '../battle/battleScene.js';
import { textSection } from '../engine/textLoader.js';
import { sfx } from '../audio/music.js';

// THE DOJO'S PRACTICE (Chapter 7, Petalford, draft 7 December 2026). After `dojo_lesson`, the straw
// dummies in the dojo (src/data/enemies/straw_dummy.js) can be fought any time, for practice: no EXP, no
// gold, nothing sticks (BattleScene's `practice`). And the DUMMY COURSE: five bouts in a row, each a bit
// harder, and one hit on anyone ends the run. Clear it once for the prize (COURSE_PRIZE, a piece to wear);
// clearing it again gets you nothing but the satisfaction, and the BEST-RUN BOARD on the dojo's wall
// (`practice: 'board'`): the furthest bout you've reached, and once cleared, your best clear (fewest rounds,
// then the quickest time of fighting; both counted by the battle itself).
//
// Started from a prop with `practice: 'dummy'` or `practice: 'course'` (Z on it), or from a scene's
// `{ do: 'practice', kind: 'course' }` step (the teacher asking if you want a go). Before the lesson a
// practice prop is just a dummy: its own `text`, if it has one.
//
// WORLD_STATE.dojoCourse = { tries, best, clears, bestRounds, bestSeconds } (best: the furthest bout reached).

export const LESSON = 'dojo_lesson';
export const COURSE_CLEARED = 'dojo_course_cleared';
export const COURSE_PRIZE = 'sleeve_cord';
const TEXT = 'interactions/dojoPractice.txt';

// The five bouts: the dummy's numbers, harder each time. Bout 1 is only tufts; by bout 5 the rig is
// throwing everything it has, closer together. HP is small: the run is about not being hit, not about
// the dummy's HP (a bout is two or three rounds).
export const COURSE = [
  { hp: 0.35, density: 0.8, speed: 0.9, patterns: ['sdStrawToss', 'sdPegs', 'sdSandbags'] },
  { hp: 0.4, density: 0.95, speed: 0.95, patterns: ['sdStrawToss', 'sdPegs', 'sdSandbags'] },
  { hp: 0.45, density: 1.05, speed: 1, patterns: ['sdPegs', 'sdArmSwing', 'sdSandbags'] },
  { hp: 0.5, density: 1.2, speed: 1.05, patterns: ['sdStrawToss', 'sdPegs', 'sdArmSwing', 'sdSandbags'] },
  { hp: 0.55, density: 1.35, speed: 1.1, patterns: ['sdStrawToss', 'sdPegs', 'sdArmSwing', 'sdSandbags'] },
];

// A dummy for bout `i` of the course (0 to 4): the straw dummy's numbers, with that bout's.
export function courseDummy(i) {
  const base = ENEMIES.straw_dummy;
  const bout = COURSE[i];
  return {
    ...base,
    maxHp: Math.round(base.maxHp * bout.hp),
    difficulty: { density: bout.density, speed: bout.speed },
    patterns: base.patterns.filter((p) => bout.patterns.includes(p.name)),
    // The panel's opening line for this bout ([course_1]... in the dummy's text file).
    introSection: `course_${i + 1}`,
  };
}

function record() {
  WORLD_STATE.dojoCourse ??= { tries: 0, best: 0, clears: 0 };
  return WORLD_STATE.dojoCourse;
}

// Starts a practice bout ('dummy') or the course ('course') from the overworld scene. Returns false (and
// does nothing) before the lesson, so a prop's own words show instead. 'board' reads the BEST-RUN BOARD
// (any time: before anyone's run the course, it's blank).
export function startPractice(scene, kind = 'dummy') {
  if (kind === 'board') { readBoard(scene); return true; }
  if (!(WORLD_STATE.seenScenes ?? []).includes(LESSON)) return false;
  if (kind === 'course') runCourse(scene, 0, { rounds: 0, seconds: 0 });
  else practiceBout(scene);
  return true;
}

function battleOptions(scene, practice) {
  return { practice, stormOver: false, songs: scene.roomData?.battleSongs ?? null };
}

function practiceBout(scene) {
  const game = scene.game;
  sfx('flare');
  game.changeScene(new BattleScene([ENEMIES.straw_dummy], () => {
    game.changeScene(scene);
  }, scene.battleArea, battleOptions(scene, { noHit: false })));
}

// One bout of the course. `run` adds up the rounds (your turns, counted by the battle) and the seconds of
// fighting across the bouts, for the board.
function runCourse(scene, i, run) {
  const game = scene.game;
  const rec = record();
  if (i === 0) rec.tries++;
  rec.best = Math.max(rec.best, i + 1);
  sfx('flare');
  const battle = new BattleScene([courseDummy(i)], (result) => {
    // (The battle counts the enemy turns gone by; the turn you won on is one more.)
    run.rounds += battle.turn + (result === 'won' ? 1 : 0);
    run.seconds += battle.time;
    if (result === 'won' && i + 1 < COURSE.length) {
      runCourse(scene, i + 1, run);
      return;
    }
    game.changeScene(scene);
    if (result === 'won') {
      rec.clears++;
      const fewer = rec.bestRounds === undefined || run.rounds < rec.bestRounds || (run.rounds === rec.bestRounds && run.seconds < rec.bestSeconds);
      if (fewer) {
        rec.bestRounds = run.rounds;
        rec.bestSeconds = Math.round(run.seconds);
      }
      courseCleared(scene, fewer && rec.clears > 1);
      return;
    }
    // Hit, or stepped off: how far you got.
    const pages = textSection(TEXT, result === 'hit' ? 'course_hit' : 'course_left')
      .map((page) => page.replaceAll('{bout}', String(i + 1)).replaceAll('{best}', String(rec.best)));
    scene.textbox.open(pages);
  }, scene.battleArea, battleOptions(scene, { noHit: true }));
  game.changeScene(battle);
}

// The whole course without a hit. The first time: the prize. After that: well done, and the board.
function courseCleared(scene, newBest) {
  const seen = (WORLD_STATE.seenScenes ??= []);
  if (!seen.includes(COURSE_CLEARED)) {
    seen.push(COURSE_CLEARED);
    if (!HERO_STATE.armors.includes(COURSE_PRIZE)) HERO_STATE.armors.push(COURSE_PRIZE);
    sfx('heal');
    scene.textbox.open([...textSection(TEXT, 'course_cleared'), `You got the ${ARMOR[COURSE_PRIZE].name}! Wear it from EQUIP (press C).`]);
    return;
  }
  scene.textbox.open(textSection(TEXT, newBest ? 'course_cleared_best' : 'course_cleared_again'));
}

// A time in minutes and seconds: 3:07.
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.round(seconds) % 60).padStart(2, '0')}`;

// THE BEST-RUN BOARD (a prop with `practice: 'board'`): your best on the course. Before you've cleared it, the
// furthest bout you reached; after, how many clears and the best clear: fewest rounds, then the time.
export function readBoard(scene) {
  const rec = WORLD_STATE.dojoCourse;
  const fill = (page) => page
    .replaceAll('{best}', String(rec?.best ?? 0))
    .replaceAll('{tries}', String(rec?.tries ?? 0))
    .replaceAll('{clears}', String(rec?.clears ?? 0))
    .replaceAll('{rounds}', String(rec?.bestRounds ?? 0))
    .replaceAll('{time}', clock(rec?.bestSeconds ?? 0));
  const section = !rec?.tries ? 'board_empty' : rec.clears ? 'board_cleared' : 'board_trying';
  scene.textbox.open(textSection(TEXT, section).map(fill));
}
