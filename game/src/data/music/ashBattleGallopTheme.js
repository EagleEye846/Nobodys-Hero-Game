import { melody, hits, repeat, arpeggio, chordLine, sustained, transpose } from '../../audio/notation.js';
import { ORCHESTRA, timp, held } from './parts/usurper.js';
import { SAMPLE_SETS } from '../../audio/sampleSets.js';

// "Cinders at the Heels" (draft): one of three candidate songs for the
// ordinary fights in the ash wastes (chapter 6), next to the one in use
// ("Ash in the Teeth", ashBattleTheme.js). Something comes running at you
// out of the grey and won't stop. Dark, never cheery: E minor, in a hard
// 12/8 gallop, low strings and drums driving, and a hook you can hum. All
// real recorded instruments.
//
// THE GALLOP: every dotted beat goes long, short-short (da... da-da), on
// spiccato cellos and basses, the tenor drums on the beat and toms galloping
// with them later. Over it, racing spiccato violins in 16ths, low, out of
// the tune's way. No claps, no oom-pa-pa.
//
// THE HOOK is the chapter's EMBER CELL (parts/chapter6.js) in E minor, put
// on horseback: E, F# G, up to B, then C falling to B, the half step that
// goes out like an ember. The first half runs down to the low B and waits
// on a D chord; the second half climbs to the high E, sighs C to B again,
// and comes home through B major (D sharp, the leading note). Eight bars,
// sung twice: first on the violins with the cellos an octave down, then on
// the trumpets with trombones and horns two octaves under.
//
// THE CALL (B): long low notes on horns, trombones and cellos over A minor
// and F major (the flat second, the one dark borrowed chord), with the high
// violins shivering on a held E above it all, like heat over the ground.
//
// THE PIVOT (C, about 55% in): the gallop stops. A heartbeat on the timpani,
// a low choir sings the hook at half speed over a cello tremolo, sparks on
// the glass. Then the build (D): the ember cell climbing a step a bar (E,
// F, G, A) on the brass, the gallop back on the toms, a snare roll, the B
// major chord stacking up; everything stops dead for the last beat.
//
// E minor, F major (bII) the borrowed colour, B major to pull home. 12/8 at
// 126 (a dotted quarter a beat), one step a 16th, 24 to the bar (a bar is
// about 1.9 seconds). The intro plays once (2 bars); then it loops from A,
// 46 bars, about 1m28s:
//
//   intro   2 bars  the gallop and the racing violins; a crash into A
//   A       8 bars  THE HOOK on the violins, cellos an octave down
//   A1      8 bars  THE HOOK on the trumpets, trombones and horns under,
//                   the violins an octave up; toms gallop with the strings
//   B       8 bars  THE CALL on low brass and cellos, Am to F; violins
//                   shiver on a high E
//   C       8 bars  THE PIVOT: no gallop, a heartbeat, the hook at half
//                   speed on the choir, sparks
//   D       6 bars  the build: the ember cell climbing; stops dead
//   E       8 bars  THE DROP: gong, deep drum, low brass; the hook on every
//                   seat, home through B major

const BAR = 24;
const tune = (text) => melody(text, 2);   // each token an 8th: 12 to a bar
const rest = (bars) => Array(bars * BAR).fill('.');
const tight = (name, section, bars) => {
  for (const [track, steps] of Object.entries(section)) {
    if (steps.length !== bars * BAR) throw new Error(`Cinders at the Heels ${name}: '${track}' is ${steps.length} steps, not ${bars} bars`);
  }
  return section;
};
const once = (pattern, bars) => [...pattern, ...Array(bars * BAR - pattern.length).fill('.')];
// Stop dead for the last beat (a dotted quarter is 6 steps).
const stopAt = (steps, keep = 18) => [...steps.slice(0, steps.length - BAR + keep), ...Array(BAR - keep).fill('.')];
// The cymbal swell is loudest 3.18 seconds in: about 40 steps at 126.
const SWELL_STEPS = 40;
const swellInto = (bars, keep = 0) => {
  const len = Math.min(SWELL_STEPS, bars * BAR - keep);
  return [...Array(bars * BAR - keep - len).fill('.'), ...held(60, len), ...Array(keep).fill('.')];
};
const beat = (pattern, bars) => repeat(hits(pattern), bars);
// A doubling that leaves out any note more than five semitones from one of
// its instrument's recordings, so nothing sounds stretched.
const playable = (track, set) => track.map((n) => (
  typeof n === 'number' && SAMPLE_SETS[set].notes.every((r) => Math.abs(r - n) > 5) ? '.' : n));
const half = (steps) => steps.flatMap((s) => [s, typeof s === 'number' ? '-' : s]);
const sparks = (bars, at) => {
  const out = rest(bars);
  for (const [bar, step, note] of at) out[bar * BAR + step] = note;
  return out;
};

// --- Harmony, a bar each ---
const HOOK_CHORDS = 'Em C Bm D Em Am B Em';
const B_CHORDS = 'Am Am F F Em Em F B';
const C_CHORDS = 'Em Em C C Bm Bm D D';
const D_CHORDS = 'Em F G Am B B';

// --- THE HOOK, 8 bars, one token an 8th, grouped in threes ---
const HOOK = tune(`
  E5 - F#5  G5 - -  B5 - -  - - .   | C6 - -  B5 - -  A5 - G5  F#5 - E5 |
  F#5 - -  D5 - -  B4 - -  D5 - F#5 | A5 - -  - - -  G5 - -  F#5 - .   |
  E5 - F#5  G5 - -  B5 - -  E6 - -  | C6 - -  B5 - -  A5 - -  G5 - A5  |
  B5 - -  A5 - -  F#5 - -  D#5 - F#5 | E5 - -  - - -  - - -  . . .    |
`);
// The walking bass under the hook: the root, and a step into the next bar.
const BASS = tune(`
  E2 - -  E2 - -  E3 - -  D3 - -  | C2 - -  C2 - -  C3 - -  B2 - - |
  B1 - -  B1 - -  B2 - -  C#3 - - | D2 - -  D2 - -  D3 - -  D#2 - - |
  E2 - -  E2 - -  E3 - -  G2 - -  | A2 - -  A2 - -  A3 - -  A#2 - - |
  B1 - -  B1 - -  B2 - -  D#2 - - | E2 - -  E2 - -  B1 - -  E2 - - |
`);

// --- THE CALL (B), long and low ---
const CALL = tune(`
  E4 - -  - - -  A4 - -  C5 - -  | B4 - -  A4 - -  E4 - -  - - . |
  F4 - -  - - -  A4 - -  C5 - -  | D5 - -  C5 - -  A4 - -  - - . |
  G4 - -  - - -  B4 - -  E5 - -  | F#5 - -  E5 - -  B4 - -  - - . |
  C5 - -  - - -  A4 - -  F4 - -  | D#4 - -  - - -  F#4 - -  B4 - - |
`);

// --- THE PIVOT: the hook's first four bars at half speed ---
const SLOW = half(HOOK.slice(0, 4 * BAR));

// --- THE BUILD: the ember cell climbing a step a bar ---
const cellOn = (a, b, c, d, e, f) => `${a} - ${b}  ${c} - -  ${d} - -  ${e} - ${f}`;
const BUILD = tune(`
  ${cellOn('E4', 'F#4', 'G4', 'B4', 'C5', 'B4')} | ${cellOn('F4', 'G4', 'Ab4', 'C5', 'Db5', 'C5')} |
  ${cellOn('G4', 'A4', 'Bb4', 'D5', 'Eb5', 'D5')} | ${cellOn('A4', 'B4', 'C5', 'E5', 'F5', 'E5')} |
  B4 - -  D#5 - -  F#5 - -  A5 - - | B5 - -  - - -  - - -  . . . |
`);

// --- The racing violins: 16ths, low, on whatever chord is under them ---
const RACE = [12, 7, 'tenth', 7, 12, 7, 14, 7, 'tenth', 7, 12, 7, 12, 7, 'tenth', 7, 19, 7, 14, 12, 'tenth', 12, 7, 'tenth'];
const race = (chords) => arpeggio(chords, BAR, 3, RACE);
// The gallop: long, short-short on every dotted beat.
const GALLOP = [0, '.', '.', 0, 0, '.', 0, '.', '.', 0, 0, '.', 0, '.', '.', 0, 0, '.', 12, '.', '.', 0, 0, '.'];
const ROOTS = [0, ...Array(11).fill('-'), 7, ...Array(11).fill('-')];
const T_GALLOP = [0, '.', '.', '.', '.', '.', 0, '.', '.', '.', '.', '.', 0, '.', '.', 0, 0, '.', -5, '.', '.', '.', '.', '.'];
const T_HEART = [0, '.', 0, ...Array(21).fill('.')];

// --- Drums, a bar each (24 steps: four dotted beats of six) ---
const TAIKO = 'x.....x.....x.....x..x..';
const TAIKO_HI = '......x...........x.....';
const TOMS = 'x..xx.x..xx.x..xx.x..xx.';
const SNARE = '......x...........x.....';
const SNARE_FILL = '......x...........xxxxxx';
const SNARE_BUILD = 'x..x..x..x..x..x..x..x..';
const SNARE_ROLL = 'xxxxxxxxxxxxxxxxxxxxxxxx';
const KICK = 'x...........x...........';
const KICK_FOUR = 'x.....x.....x.....x.....';
const HEART = 'x.x.....................';
const CRASH = 'x.......................';

export const ASH_BATTLE_GALLOP_THEME = {
  title: 'Cinders at the Heels',
  bpm: 126,
  stepsPerBeat: 6,
  volume: 0.88,

  instruments: {
    ...ORCHESTRA,
    race: { ...ORCHESTRA.race, volume: 0.2 },
    pound: { ...ORCHESTRA.pound, volume: 0.36 },
    basses: { ...ORCHESTRA.basses, volume: 0.42 },
    cellos: { ...ORCHESTRA.cellos, volume: 0.36 },
    impact: { ...ORCHESTRA.impact, volume: 0.55 },
    gong: { ...ORCHESTRA.gong, volume: 0.45 },
    braam: { ...ORCHESTRA.braam, volume: 0.5 },
    braamLow: { ...ORCHESTRA.braamLow, volume: 0.48 },
    taiko: { ...ORCHESTRA.taiko, volume: 0.45 },
    taikoHigh: { ...ORCHESTRA.taikoHigh, volume: 0.3 },
    crash: { ...ORCHESTRA.crash, volume: 0.3 },
    timpani: { ...ORCHESTRA.timpani, volume: 0.5 },
    snare: { ...ORCHESTRA.snare, volume: 0.3 },
    roll: { ...ORCHESTRA.roll, volume: 0.2 },
    swell: { ...ORCHESTRA.swell, volume: 0.36 },
    violins: { ...ORCHESTRA.violins, volume: 0.32 },
    violinsHigh: { ...ORCHESTRA.violinsHigh, volume: 0.24 },
    violas: { sample: 'violas', volume: 0.22, attack: 0.03, release: 0.3, reverb: 0.4, pan: 0.2, humanize: { time: 0.006, volume: 0.08 } },
    trumpets: { ...ORCHESTRA.trumpets, volume: 0.34 },
    horns: { ...ORCHESTRA.horns, volume: 0.4 },
    trombones: { ...ORCHESTRA.trombones, volume: 0.4 },
    tuba: { ...ORCHESTRA.tuba, volume: 0.4 },
    // Heat over the ground: the high violins shivering on one note.
    shiver: { sample: 'violinsTrem', volume: 0.12, attack: 0.4, release: 0.6, reverb: 0.5, pan: 0.3 },
    // The pivot: a low choir, a cello tremolo, the wind, sparks.
    choir: { sample: 'choir', volume: 0.26, attack: 0.3, release: 0.8, reverb: 0.6 },
    lowTrem: { sample: 'cellosTrem', volume: 0.22, attack: 0.5, release: 0.6, reverb: 0.4, pan: -0.2 },
    wind: { sample: 'cymbalSwell', volume: 0.22, release: 0.3, reverb: 0.5, muffle: 1800 },
    sparks: { sample: 'glass', volume: 0.09, ring: true, reverb: 0.45, pan: -0.35, humanize: { time: 0.006, volume: 0.3 } },
    // The hooves.
    toms: { sample: 'tom', drum: 'sample', volume: 0.3, ring: true, reverb: 0.25, pan: -0.15, humanize: { time: 0.005, volume: 0.25 } },
    kick: { sample: 'concertBassDrum', drum: 'sample', volume: 0.5, ring: true, reverb: 0.25 },
  },

  sections: {
    // The gallop and the racing violins; a crash into A.
    intro: tight('intro', {
      pound: chordLine('Em Em', GALLOP, 2),
      basses: [...rest(1), ...chordLine('Em', GALLOP, 1)],
      race: [...rest(1), ...race('Em')],
      taiko: beat(TAIKO, 2),
      timpani: [...rest(1), ...timp('Em', T_GALLOP)],
      swell: swellInto(2),
    }, 2),

    // THE HOOK on the violins, cellos an octave down.
    A: tight('A', {
      violins: HOOK,
      cellos: transpose(HOOK, -12),
      race: race(HOOK_CHORDS),
      pound: chordLine(HOOK_CHORDS, GALLOP, 2),
      basses: BASS,
      timpani: timp(HOOK_CHORDS, T_GALLOP),
      taiko: beat(TAIKO, 8),
      snare: [...beat(SNARE, 7), ...hits(SNARE_FILL)],
      kick: beat(KICK, 8),
      sparks: sparks(8, [[1, 9, 86], [4, 3, 82], [6, 15, 86]]),
      crash: once(hits(CRASH), 8),
    }, 8),

    // THE HOOK on the trumpets; trombones and horns two octaves under, the
    // violins an octave up; the toms gallop with the strings.
    A1: tight('A1', {
      trumpets: HOOK,
      trombones: playable(transpose(HOOK, -24), 'trombone'),
      horns: playable(transpose(HOOK, -24), 'horns'),
      violinsHigh: transpose(HOOK, 12).map((n) => (typeof n === 'number' && n > 88 ? n - 12 : n)),
      violas: transpose(HOOK, -12),
      cellos: transpose(HOOK, -12),
      race: race(HOOK_CHORDS),
      pound: chordLine(HOOK_CHORDS, GALLOP, 2),
      basses: BASS,
      timpani: timp(HOOK_CHORDS, T_GALLOP),
      taiko: beat(TAIKO, 8),
      taikoHigh: beat(TAIKO_HI, 8),
      toms: beat(TOMS, 8),
      snare: [...beat(SNARE, 7), ...hits(SNARE_FILL)],
      kick: beat(KICK, 8),
      crash: [...once(hits(CRASH), 4), ...once(hits(CRASH), 4)],
    }, 8),

    // THE CALL on low brass and cellos, A minor to F; the violins shiver on
    // a high E.
    B: tight('B', {
      horns: playable(transpose(CALL, -12), 'horns'),
      trombones: playable(transpose(CALL, -12), 'trombone'),
      tuba: [...rest(4), ...playable(transpose(CALL, -24), 'tuba').slice(4 * BAR)],
      cellos: CALL,
      violas: CALL,
      shiver: [...held('E6', 4 * BAR), ...held('F6', 2 * BAR), ...held('E6', BAR), ...held('D#6', BAR)],
      race: race(B_CHORDS),
      basses: chordLine(B_CHORDS, ROOTS, 2),
      pound: chordLine(B_CHORDS, GALLOP, 2),
      timpani: timp(B_CHORDS, T_GALLOP),
      taiko: beat(TAIKO, 8),
      toms: [...rest(4), ...beat(TOMS, 4)],
      snare: [...beat(SNARE, 6), ...hits(SNARE_BUILD), ...hits(SNARE_ROLL)],
      kick: beat(KICK, 8),
      crash: once(hits(CRASH), 8),
    }, 8),

    // THE PIVOT: the gallop stops; a heartbeat; the hook at half speed on
    // the choir over a cello tremolo; sparks.
    C: tight('C', {
      choir: transpose(SLOW, -12),
      hornsSoft: [...rest(4), ...playable(transpose(SLOW.slice(4 * BAR), -24), 'hornsSoft')],
      lowTrem: sustained(C_CHORDS, BAR, 0, 2),
      shiver: [...rest(4), ...held('B5', 4 * BAR)],
      wind: [...swellInto(4), ...swellInto(4)],
      timpani: timp(C_CHORDS, T_HEART),
      kick: [...beat(HEART, 6), ...beat(KICK, 2)],
      race: [...rest(6), ...race('D D')],
      sparks: sparks(8, [[0, 4, 86], [1, 13, 82], [2, 2, 78], [3, 17, 86], [5, 7, 82], [6, 1, 86], [7, 11, 78]]),
    }, 8),

    // The build: the ember cell climbing on the brass, the gallop back on
    // the toms, a snare roll; stops dead for the last beat.
    D: tight('D', {
      horns: stopAt(playable(transpose(BUILD, -12), 'horns')),
      trombones: stopAt(playable(transpose(BUILD, -12), 'trombone')),
      tuba: stopAt(playable(transpose(BUILD, -24), 'tuba')),
      trumpets: stopAt([...rest(2), ...BUILD.slice(2 * BAR)]),
      violas: stopAt(BUILD),
      violins: stopAt(transpose(BUILD, 12).map((n) => (typeof n === 'number' && n > 88 ? n - 12 : n))),
      race: stopAt(race(D_CHORDS)),
      pound: stopAt(chordLine(D_CHORDS, GALLOP, 2)),
      basses: stopAt(chordLine(D_CHORDS, ROOTS, 2)),
      timpani: stopAt(timp(D_CHORDS, T_GALLOP)),
      toms: stopAt(beat(TOMS, 6)),
      taiko: stopAt(beat(TAIKO, 6)),
      roll: stopAt([...rest(2), ...beat(SNARE_BUILD, 2), ...beat(SNARE_ROLL, 2)]),
      swell: swellInto(6, BAR - 18),
    }, 6),

    // THE DROP: gong, deep drum, low brass; the hook on every seat, home
    // through B major.
    E: tight('E', {
      gong: once(hits('x'), 8),
      impact: once(hits('x'), 8),
      braam: [...held('E3', 2 * BAR), ...rest(6)],
      braamLow: [...held('E2', 2 * BAR), ...rest(6)],
      trumpets: HOOK,
      trombones: playable(transpose(HOOK, -24), 'trombone'),
      horns: playable(transpose(HOOK, -24), 'horns'),
      tuba: playable(transpose(HOOK, -24), 'tuba'),
      violins: HOOK,
      violinsHigh: transpose(HOOK, 12).map((n) => (typeof n === 'number' && n > 88 ? n - 12 : n)),
      violas: transpose(HOOK, -12),
      cellos: transpose(HOOK, -12),
      choir: transpose(HOOK, -12),
      race: race(HOOK_CHORDS),
      pound: chordLine(HOOK_CHORDS, GALLOP, 2),
      basses: BASS,
      timpani: timp(HOOK_CHORDS, T_GALLOP),
      taiko: beat(TAIKO, 8),
      taikoHigh: beat(TAIKO_HI, 8),
      toms: beat(TOMS, 8),
      snare: [...beat(SNARE, 7), ...hits(SNARE_FILL)],
      kick: beat(KICK_FOUR, 8),
      sparks: sparks(8, [[1, 6, 86], [5, 10, 82]]),
      crash: [...once(hits(CRASH), 4), ...once(hits(CRASH), 4)],
      wind: [...rest(6), ...swellInto(2)],
    }, 8),
  },

  order: ['intro', 'A', 'A1', 'B', 'C', 'D', 'E'],
  loopFrom: 1,
};
