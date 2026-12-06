import { melody, hits, repeat, chordLine, sustained, transpose } from '../../audio/notation.js';
import { ORCHESTRA, timp, held } from './parts/usurper.js';
import { SAMPLE_SETS } from '../../audio/sampleSets.js';

// "Coals Underfoot" (draft): one of three candidate songs for the ordinary
// fights in the ash wastes (chapter 6), next to the one in use ("Ash in the
// Teeth", ashBattleTheme.js). A dance on ground that's still hot: you can't
// stand still on it, so nobody does. Dark, never cheery: F# minor (the ash
// wastes' own key), in five, a rough fiddle out front over a drone and frame
// drums, like a dance somebody kept up after everyone had gone. All real
// recorded instruments.
//
// IN FIVE: every bar is 5/4, grouped 3+3+2+2 in 8ths, so the bar speeds up
// at the end and throws you into the next one. The cellos and basses stamp
// the grouping in spiccato; frame drums on the long groups, a high tenor
// drum and a soft snare on the short ones. No claps, no oom-pa-pa.
//
// THE HOOK is the chapter's EMBER CELL (parts/chapter6.js) in its home key,
// quick: F# G# A, up to C#, then D falling to C#, the half step that goes
// out like an ember, every note landing on the start of a group. It turns
// down through G# to F#, says the cell again on D, climbs to the high F#,
// then the G major bar (the flat second, the one dark borrowed chord) cuts
// across the five in even quarters, and C# major pulls it round. The second
// time it comes home: G major straight to F# minor. On a rough solo fiddle,
// then on the violins with the fiddle, low brass two octaves under.
//
// UNDER IT: a drone, the cellos and violas holding each chord's root and
// fifth, the way a fiddler's bottom strings would.
//
// THE CALL (B): a low, slow tune on a clarinet, horns and cellos over B
// minor and G, with a C# over the G (the sharp fourth) for one cold bar;
// the fiddle answers each half with a quick climb.
//
// THE PIVOT (C, about 60% in): the dance falters. The drums stop but for a
// heartbeat on the frame drum; the fiddle plays the hook alone at half
// speed over a low choir and a cello tremolo, sparks on the glass. Then the
// build (D): the hook's first bar climbing a step at a time, snare 8ths to
// 16ths, and everything stops dead for the last group; and the drop (E):
// gong, deep drum, low brass, the whole band on the hook.
//
// F# minor, G major (bII) the borrowed colour, C# major to pull home. 5/4
// at 160 BPM, one step a 16th, 20 to the bar (a bar is about 1.9 seconds).
// The intro plays once (2 bars); then it loops from A, 42 bars, about
// 1m19s:
//
//   intro   2 bars  the drone and the stamping strings; the drums come in
//   A       8 bars  THE HOOK on the rough fiddle, ending on C#
//   A1      8 bars  THE HOOK on violins and fiddle, low brass under; home
//   B       8 bars  THE CALL on clarinet, horns and cellos; fiddle answers
//   C       6 bars  THE PIVOT: a heartbeat; the hook at half speed on the
//                   fiddle alone, a low choir, sparks
//   D       4 bars  the build: the hook's first bar climbing; stops dead
//   E       8 bars  THE DROP: the hook on every seat, home through G

const BAR = 20;
const tune = (text) => melody(text, 2);   // each token an 8th: 10 to a bar
const rest = (bars) => Array(bars * BAR).fill('.');
const tight = (name, section, bars) => {
  for (const [track, steps] of Object.entries(section)) {
    if (steps.length !== bars * BAR) throw new Error(`Coals Underfoot ${name}: '${track}' is ${steps.length} steps, not ${bars} bars`);
  }
  return section;
};
const once = (pattern, bars) => [...pattern, ...Array(bars * BAR - pattern.length).fill('.')];
// Stop dead for the last group (the last two 8ths).
const stopAt = (steps, keep = 16) => [...steps.slice(0, steps.length - BAR + keep), ...Array(BAR - keep).fill('.')];
// The cymbal swell is loudest 3.18 seconds in: about 34 steps at 160.
const SWELL_STEPS = 34;
const swellInto = (bars, keep = 0) => {
  const len = Math.min(SWELL_STEPS, bars * BAR - keep);
  return [...Array(bars * BAR - keep - len).fill('.'), ...held(60, len), ...Array(keep).fill('.')];
};
const beat = (pattern, bars) => repeat(hits(pattern), bars);
const playable = (track, set) => track.map((n) => (
  typeof n === 'number' && SAMPLE_SETS[set].notes.every((r) => Math.abs(r - n) > 5) ? '.' : n));
const half = (steps) => steps.flatMap((s) => [s, typeof s === 'number' ? '-' : s]);
const sparks = (bars, at) => {
  const out = rest(bars);
  for (const [bar, step, note] of at) out[bar * BAR + step] = note;
  return out;
};

// --- Harmony, a bar each ---
const HOOK_CHORDS = 'F#m F#m D E F#m Bm G C#';
const HOME_CHORDS = 'F#m F#m D E F#m Bm G F#m';
const B_CHORDS = 'Bm Bm G G D D C# C#';
const C_CHORDS = 'F#m F#m F#m F#m D D';
const D_CHORDS = 'F#m G#m A C#';

// --- THE HOOK, 8 bars, one token an 8th, grouped 3+3+2+2 ---
const HOOK_BARS = `
  F#5 G#5 A5  C#6 - -  D6 -  C#6 -  | B5 A5 G#5  A5 - -  F#5 -  - -    |
  F#5 G#5 A5  D6 - -   E6 -  D6 -   | C#6 B5 A5  G#5 - -  E5 -  - -    |
  F#5 G#5 A5  C#6 - -  D6 -  C#6 -  | D6 C#6 B5  F#6 - -  E6 -  D6 -   |
  D6 - B5 - G5 - A5 - B5 -           |`;
const HOOK = tune(`${HOOK_BARS} C#6 - -  G#5 - -  E#5 -  C#5 - |`);
const HOME = tune(`${HOOK_BARS} C#6 B5 A5  G#5 - -  F#5 -  - - |`);

// --- THE CALL (B) ---
const CALL = tune(`
  B4 - -  - - -  D5 -  C#5 - | B4 - -  F#4 - -  - -  . .  |
  G4 - -  - - -  B4 -  D5 -  | C#5 - -  B4 - -  - -  . .  |
  A4 - -  - - -  D5 -  F#5 - | E5 - -  D5 - -  A4 -  - -  |
  G#4 - -  - - -  B4 -  E#5 - | G#5 - -  - - -  . .  . .  |
`);
// The fiddle's answers: a quick climb at the end of every other bar.
const ANSWER = tune(`
  . . .  . . .  . .  . .     | . . .  . . .  B5 C#6  D6 F#6 |
  . . .  . . .  . .  . .     | . . .  . . .  G5 A5  B5 D6   |
  . . .  . . .  . .  . .     | . . .  . . .  A5 B5  C#6 E6  |
  . . .  . . .  . .  . .     | . . .  . . .  E#5 G#5  B5 C#6 |
`);

// --- THE PIVOT: the hook's first three bars at half speed ---
const SLOW = half(HOOK.slice(0, 3 * BAR));

// --- THE BUILD: the hook's first bar climbing ---
const BUILD = tune(`
  F#4 G#4 A4  C#5 - -  D5 -  C#5 - | G#4 A#4 B4  D#5 - -  E5 -  D#5 - |
  A4 B4 C#5  E5 - -  F#5 -  E5 -   | C#5 - -  E#5 - -  G#5 -  . .     |
`);

// --- The strings stamp 3+3+2+2 (semitones above each chord's root) ---
const STOMP = [0, '.', '.', 0, '.', '.', 0, '.', '.', 0, '.', '.', 7, '.', 7, '.', 0, '.', 12, '.'];
const ROOTS = [0, ...Array(11).fill('-'), 7, '-', '-', '-', 0, '-', '-', '-'];
const T_FIVE = [0, '.', '.', '.', '.', '.', 0, '.', '.', '.', '.', '.', -5, '.', '.', '.', 0, '.', '.', '.'];
const T_HEART = [0, '.', '.', 0, ...Array(16).fill('.')];
// The drone: each chord's root and fifth, held.
const droneLow = (chords) => sustained(chords, BAR, 0, 2);
const droneFifth = (chords) => sustained(chords, BAR, 2, 3);

// --- Drums, a bar each (20 steps: 6 + 6 + 4 + 4) ---
const DOUM = 'x...........x.......';
const TEK = '......x..x......x.x.';
const RIM = '......x.........x...';
const RIM_FILL = '......x.....x.x.xxxx';
const KICK = 'x...................';
const KICK_DROP = 'x.....x.....x...x...';
const SNARE_BUILD = 'x.x.x.x.x.x.x.x.x.x.';
const SNARE_ROLL = 'xxxxxxxxxxxxxxxxxxxx';
const HEART = 'x..x................';
const CRASH = 'x...................';

export const ASH_BATTLE_FIDDLE_THEME = {
  title: 'Coals Underfoot',
  bpm: 160,
  stepsPerBeat: 4,
  volume: 0.88,

  instruments: {
    ...ORCHESTRA,
    pound: { ...ORCHESTRA.pound, volume: 0.36 },
    basses: { ...ORCHESTRA.basses, volume: 0.42 },
    cellos: { ...ORCHESTRA.cellos, volume: 0.36 },
    impact: { ...ORCHESTRA.impact, volume: 0.55 },
    gong: { ...ORCHESTRA.gong, volume: 0.45 },
    braam: { ...ORCHESTRA.braam, volume: 0.5 },
    braamLow: { ...ORCHESTRA.braamLow, volume: 0.48 },
    crash: { ...ORCHESTRA.crash, volume: 0.28 },
    timpani: { ...ORCHESTRA.timpani, volume: 0.46 },
    roll: { ...ORCHESTRA.roll, volume: 0.2 },
    swell: { ...ORCHESTRA.swell, volume: 0.34 },
    violins: { ...ORCHESTRA.violins, volume: 0.32 },
    violinsHigh: { ...ORCHESTRA.violinsHigh, volume: 0.22 },
    trumpets: { ...ORCHESTRA.trumpets, volume: 0.32 },
    horns: { ...ORCHESTRA.horns, volume: 0.4 },
    trombones: { ...ORCHESTRA.trombones, volume: 0.4 },
    tuba: { ...ORCHESTRA.tuba, volume: 0.4 },
    // The rough fiddle out front: close, the bottom thinned.
    fiddle: { sample: 'soloViolin', volume: 0.5, release: 0.1, reverb: 0.28, pan: 0.1, filter: { type: 'highpass', frequency: 260, q: 0.7 }, humanize: { time: 0.006, volume: 0.1 } },
    // The drone, the way a fiddler's bottom strings would hold it.
    drone: { sample: 'cellos', volume: 0.22, attack: 0.2, release: 0.4, reverb: 0.35, pan: -0.2 },
    droneFifth: { sample: 'violas', volume: 0.16, attack: 0.2, release: 0.4, reverb: 0.35, pan: 0.2 },
    violas: { sample: 'violas', volume: 0.22, attack: 0.03, release: 0.3, reverb: 0.4, pan: 0.2, humanize: { time: 0.006, volume: 0.08 } },
    clarinet: { sample: 'clarinet', volume: 0.28, attack: 0.04, release: 0.3, reverb: 0.35, pan: -0.15, humanize: { time: 0.008, volume: 0.08 } },
    // The pivot: a low choir, a cello tremolo, sparks.
    choir: { sample: 'choir', volume: 0.24, attack: 0.3, release: 0.8, reverb: 0.6 },
    lowTrem: { sample: 'cellosTrem', volume: 0.2, attack: 0.5, release: 0.6, reverb: 0.4, pan: -0.2 },
    sparks: { sample: 'glass', volume: 0.09, ring: true, reverb: 0.45, pan: -0.35, humanize: { time: 0.006, volume: 0.3 } },
    // The drums: frame drums, a high tenor drum, a soft snare, a bass drum.
    doum: { sample: 'frameDrum', drum: 'sample', volume: 0.42, ring: true, reverb: 0.2, humanize: { time: 0.003, volume: 0.15 } },
    tek: { sample: 'tenorDrumHigh', drum: 'sample', volume: 0.24, ring: true, reverb: 0.2, pan: 0.2, humanize: { time: 0.003, volume: 0.25 } },
    rim: { ...ORCHESTRA.rim, volume: 0.28 },
    heartbeat: { sample: 'frameDrum', drum: 'sample', volume: 0.3, ring: true, reverb: 0.35, muffle: 900 },
    kick: { sample: 'concertBassDrum', drum: 'sample', volume: 0.5, ring: true, reverb: 0.25 },
  },

  sections: {
    // The drone and the stamping strings; the drums come in.
    intro: tight('intro', {
      drone: droneLow('F#m F#m'),
      droneFifth: droneFifth('F#m F#m'),
      pound: chordLine('F#m F#m', STOMP, 2),
      doum: [...rest(1), ...hits(DOUM)],
      tek: [...rest(1), ...hits(TEK)],
      swell: swellInto(2),
    }, 2),

    // THE HOOK on the rough fiddle, ending on C#.
    A: tight('A', {
      fiddle: HOOK,
      drone: droneLow(HOOK_CHORDS),
      droneFifth: droneFifth(HOOK_CHORDS),
      pound: chordLine(HOOK_CHORDS, STOMP, 2),
      basses: chordLine(HOOK_CHORDS, ROOTS, 2),
      timpani: timp(HOOK_CHORDS, T_FIVE),
      doum: beat(DOUM, 8),
      tek: beat(TEK, 8),
      rim: [...beat(RIM, 7), ...hits(RIM_FILL)],
      kick: beat(KICK, 8),
      crash: once(hits(CRASH), 8),
      sparks: sparks(8, [[1, 13, 86], [5, 4, 82]]),
    }, 8),

    // THE HOOK on violins and fiddle, low brass two octaves under; home.
    A1: tight('A1', {
      fiddle: HOME,
      violins: HOME,
      violas: transpose(HOME, -12),
      cellos: transpose(HOME, -24),
      horns: playable(transpose(HOME, -24), 'horns'),
      trombones: playable(transpose(HOME, -24), 'trombone'),
      clarinet: transpose(HOME, -12),
      pound: chordLine(HOME_CHORDS, STOMP, 2),
      basses: chordLine(HOME_CHORDS, ROOTS, 2),
      timpani: timp(HOME_CHORDS, T_FIVE),
      doum: beat(DOUM, 8),
      tek: beat(TEK, 8),
      rim: [...beat(RIM, 7), ...hits(RIM_FILL)],
      kick: beat(KICK_DROP, 8),
      crash: [...once(hits(CRASH), 4), ...once(hits(CRASH), 4)],
    }, 8),

    // THE CALL on clarinet, horns and cellos; the fiddle answers each half.
    B: tight('B', {
      clarinet: CALL,
      horns: playable(transpose(CALL, -12), 'horns'),
      cellos: transpose(CALL, -12),
      fiddle: ANSWER,
      violins: transpose(ANSWER, -12),
      drone: droneLow(B_CHORDS),
      droneFifth: droneFifth(B_CHORDS),
      tuba: playable(chordLine(B_CHORDS, ROOTS, 1), 'tuba'),
      pound: chordLine(B_CHORDS, STOMP, 2),
      timpani: timp(B_CHORDS, T_FIVE),
      doum: beat(DOUM, 8),
      tek: [...rest(4), ...beat(TEK, 4)],
      rim: [...beat(RIM, 6), ...hits(SNARE_BUILD), ...hits(RIM_FILL)],
      kick: beat(KICK, 8),
      crash: once(hits(CRASH), 8),
    }, 8),

    // THE PIVOT: the dance falters. A heartbeat; the hook at half speed on
    // the fiddle alone over a low choir and a cello tremolo; sparks.
    C: tight('C', {
      fiddle: SLOW,
      choir: [...held('F#3', 4 * BAR), ...held('D3', 2 * BAR)],
      lowTrem: sustained(C_CHORDS, BAR, 0, 2),
      heartbeat: beat(HEART, 6),
      timpani: [...rest(4), ...timp('D D', T_HEART)],
      sparks: sparks(6, [[0, 7, 86], [1, 15, 78], [2, 3, 82], [3, 11, 86], [4, 5, 78], [5, 13, 82]]),
      swell: [...rest(3), ...swellInto(3)],
    }, 6),

    // The build: the hook's first bar climbing; snare 8ths to 16ths; stops
    // dead for the last group.
    D: tight('D', {
      violins: stopAt(transpose(BUILD, 12)),
      violas: stopAt(BUILD),
      fiddle: stopAt([...rest(2), ...transpose(BUILD.slice(2 * BAR), 12)]),
      horns: stopAt(playable(transpose(BUILD, -12), 'horns')),
      trombones: stopAt(playable(transpose(BUILD, -12), 'trombone')),
      tuba: stopAt(playable(chordLine(D_CHORDS, ROOTS, 1), 'tuba')),
      pound: stopAt(chordLine(D_CHORDS, STOMP, 2)),
      basses: stopAt(chordLine(D_CHORDS, ROOTS, 2)),
      timpani: stopAt(timp(D_CHORDS, T_FIVE)),
      doum: stopAt(beat(DOUM, 4)),
      roll: stopAt([...beat(SNARE_BUILD, 2), ...beat(SNARE_ROLL, 2)]),
      swell: swellInto(4, BAR - 16),
    }, 4),

    // THE DROP: gong, deep drum, low brass; the hook on every seat, home
    // through G.
    E: tight('E', {
      gong: once(hits('x'), 8),
      impact: once(hits('x'), 8),
      braam: [...held('F#2', 2 * BAR), ...rest(6)],
      braamLow: [...held('F#1', 2 * BAR), ...rest(6)],
      fiddle: HOME,
      violins: HOME,
      violinsHigh: transpose(HOME, -12),
      trumpets: transpose(HOME, -12),
      violas: transpose(HOME, -12),
      clarinet: transpose(HOME, -12),
      cellos: transpose(HOME, -24),
      horns: playable(transpose(HOME, -24), 'horns'),
      trombones: playable(transpose(HOME, -24), 'trombone'),
      tuba: playable(chordLine(HOME_CHORDS, ROOTS, 1), 'tuba'),
      choir: transpose(HOME, -12),
      drone: droneLow(HOME_CHORDS),
      pound: chordLine(HOME_CHORDS, STOMP, 2),
      basses: chordLine(HOME_CHORDS, ROOTS, 2),
      timpani: timp(HOME_CHORDS, T_FIVE),
      doum: beat(DOUM, 8),
      tek: beat(TEK, 8),
      rim: [...beat(RIM, 7), ...hits(RIM_FILL)],
      kick: beat(KICK_DROP, 8),
      sparks: sparks(8, [[2, 9, 86], [6, 3, 82]]),
      crash: [...once(hits(CRASH), 4), ...once(hits(CRASH), 4)],
    }, 8),
  },

  order: ['intro', 'A', 'A1', 'B', 'C', 'D', 'E'],
  loopFrom: 1,
};
