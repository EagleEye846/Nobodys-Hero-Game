import { hits, repeat, arpeggio, chordLine, sustained, transpose } from '../../audio/notation.js';
import { ORCHESTRA, BAR, tune, rest, timp as timpAll, held, POUND, DIG, RACE, T_POUND, T_HEART, T_ROLL, TAIKO, TAIKO_HI, SNARE, FILL, KICK, BUILD_8THS, BUILD_16THS } from './parts/usurper.js';
import { SAMPLE_SETS } from '../../audio/sampleSets.js';

// "What Burned" (draft, 23 November 2026): THE CINDERWYRM's song, chapter 6's
// main boss, the black dragon in its cave at the end of the ember lands; the
// thing that burned the land. Very old, very tired, still on fire. Toby Fox's
// way of doing a boss: its own motif woven through every section, the
// chapter's tune pulled into the fight, a quiet turn, and home before the
// loop. All real recorded instruments.
//
// ITS MOTIF is the chapter's ember cell (parts/chapter6.js: 1 2 b3 5, then the
// b6 falling to 5) turned upside down and slowed right down. The ember climbs
// F# G# A C# and sighs down, D to C#; the dragon falls C# B A F#, and its sigh
// goes the other way, E# up to F#. In F# minor, the chapter's home key: the
// land's own fire. Old and slow, on low brass and a choir, over a fast pulse
// (150, the strings pounding 16ths under half-note brass). Eight bars:
// F#m C# F#m D A E D G, the last bar the one borrowed chord, G (the flat
// second: menace), falling back into F# minor every time.
//
// THE SECOND THEME is the ember cell itself, the chapter's hook crammed into
// 4/4 and pushed, as the chapter's fights do: F# G# A C#, D down to C#.
//
// The ember rising and the dragon falling are each other upside down, so at
// the climb they play together, the ember on the violins and woodwinds over
// the dragon on all the brass.
//
//   intro   8 bars  0:00  the cave breathing: a low drone, its heart, the
//                         motif once on a far horn; the strings come up
//   A      16 bars  0:13  ITS MOTIF on horns, trombones and choir over the
//                         pounding strings; then trumpets and everything
//   B      16 bars  0:38  THE EMBER in 4/4 on violins and flute; the second
//                         time the dragon's motif slow under it on horns
//   C       8 bars  1:04  the build (it rises: phase 2 starts here): the
//                         motif's head a step higher each bar; stops dead
//   D      24 bars  1:17  THE DROP (and the ultimate's slam): gong, braam,
//                         the motif on every seat; then call and answer, the
//                         dragon falling on horns, the ember rising on trumpets
//   E      12 bars  1:55  THE TURN (the old fire: "Tired. Of fire."): no
//                         drums, no bass; the motif at half speed in D major
//                         on a solo violin, harp and a choir. Its heart, faint
//   F       8 bars  2:15  it gets up again: the motif in G minor, a semitone
//                         up, low strings and horns, the drums coming back
//   G      16 bars  2:28  THE CLIMB (the ultimate's last act): G minor, the
//                         dragon on the brass and the ember on the violins at
//                         once, both themes together
//   H       8 bars  2:54  home: G minor falls back to F# minor (the flat
//                         second resolving); the motif low, alone
//
// The intro plays once; then it loops from A, 108 bars, about 2m53s.
//
//   nova   16 bars  (a coda, only reached by name) THE LAST BLOW: one great hit, then the
//                         motif broken, slow and dying, and nothing

const tight = (name, section, bars) => {
  for (const [track, steps] of Object.entries(section)) {
    if (steps.length !== bars * BAR) throw new Error(`What Burned ${name}: '${track}' is ${steps.length} steps, not ${bars} bars`);
  }
  return section;
};
const once = (pattern, bars) => [...pattern, ...Array(bars * BAR - pattern.length).fill('.')];
const stopAt = (steps, keep = 8) => [...steps.slice(0, steps.length - BAR + keep), ...Array(BAR - keep).fill('.')];
const beat = (pattern, bars) => repeat(pattern, bars);
const near = (n, set) => SAMPLE_SETS[set].notes.some((r) => Math.abs(r - n) <= 5);
// A line moved into the range a sample set really has.
const fit = (track, set) => track.map((n) => {
  if (typeof n !== 'number' || near(n, set)) return n;
  if (near(n - 12, set)) return n - 12;
  if (near(n + 12, set)) return n + 12;
  return '.';
});
const up = (steps, semitones) => transpose(steps, semitones);
const capAt = (steps, top) => steps.map((n) => (typeof n === 'number' && n > top ? n - 12 : n));
const timp = (names, pattern) => timpAll(names, pattern);
const SWELL_STEPS = 32;
const swellInto = (bars) => [...Array(bars * BAR - SWELL_STEPS).fill('.'), ...held(60, SWELL_STEPS)];
const crashes = (bars, every) => Array.from({ length: bars / every }, () => once(hits('x'), every)).flat();
const snares = (bars) => [...beat(SNARE, bars - 1), ...FILL];
const CRACKLE = [hits('x.x..x.x ..x.x..x'), hits('.x..x.x. x..x.x.x')];
const crackle = (bars) => Array.from({ length: bars }, (_, i) => CRACKLE[i % 2]).flat();

// --- Harmony, a bar each ---
const MOTIF_CHORDS = 'F#m C# F#m D A E D G';
const MOTIF_16 = `${MOTIF_CHORDS} ${MOTIF_CHORDS}`;
const EMBER_CHORDS = 'F#m A F#m Bm A D Bm C#';
const EMBER_16 = `${EMBER_CHORDS} ${EMBER_CHORDS}`;
const C_CHORDS = 'F#m Bm C#m D E D E C#';
const CALL_CHORDS = 'F#m F#m F#m F#m G G G C#';
const D_CHORDS = `${MOTIF_16} ${CALL_CHORDS}`;
const E_CHORDS = 'D D Bm Bm D D G G Bm G A A';
const UP_CHORDS = 'Gm D Gm Eb Bb F Eb Ab';
const UP_16 = `${UP_CHORDS} ${UP_CHORDS}`;
const H_CHORDS = 'Gm D F#m C# F#m C# F#m F#m';

// --- ITS MOTIF (8 bars) ---
const MOTIF = tune(`
  C#5 - - - B4 - A4 - | F#4 - - - - - E#4 - | F#4 - - - - - . . | . . A4 B4 C#5 - D5 - |
  E5 - - - D5 - C#5 - | A4 - - - - - G#4 - | A4 - - - B4 - C#5 - | D5 - - - C#5 - . . |
`);
const MOTIF_16_LINE = [...MOTIF, ...MOTIF];

// --- THE EMBER, in 4/4 (8 bars) ---
const EMBER = tune(`
  F#4 G#4 A4 C#5 - - D5 - | C#5 - - - - - . . | F#4 G#4 A4 C#5 - - E5 - | D5 - - - C#5 - B4 - |
  A4 B4 C#5 E5 - - F#5 - | E5 - - - D5 - C#5 - | B4 - D5 - C#5 - A4 - | G#4 - - - - - . . |
`);
// The dragon slow under it (its motif in long notes, horns).
const SLOW = tune(`
  C#4 - - - - - - - | - - - - - - - - | B3 - - - - - - - | A3 - - - - - - - |
  F#3 - - - - - - - | - - - - - - - - | E#3 - - - - - - - | F#3 - - - - - . . |
`);

// --- The build: the motif's head, a step higher every bar ---
const BUILD = tune(`
  C#4 - B3 - A3 - F#3 - | D4 - C#4 - B3 - G#3 - | E4 - D4 - C#4 - A3 - | F#4 - E4 - D4 - B3 - |
  G#4 - F#4 - E4 - C#4 - | A4 - G#4 - F#4 - D4 - | B4 - A4 - G#4 - E4 - | C#5 - - - - - - - |
`);

// --- The drop's second half: the dragon falls (horns), the ember rises (trumpets) ---
const CALLS_HORNS = tune(`
  C#4 - B3 - A3 - F#3 - | - - - - - - . . | . . . . . . . . | . . . . . . . . |
  D4 - C#4 - B3 - G3 - | - - - - - - . . | . . . . . . . . | . . . . . . . . |
`);
const CALLS_TRUMPETS = tune(`
  . . . . . . . . | . . . . . . . . | F#4 G#4 A4 C#5 - - D5 - | C#5 - - - - - . . |
  . . . . . . . . | . . . . . . . . | G4 A4 B4 D5 - - E5 - | C#5 - - - - - - . |
`);

// --- THE TURN, in D major: the motif at half speed ---
const TENDER = tune(`
  A4 - - - - - - - | G4 - - - F#4 - - - | D4 - - - - - - - | - - - - C#4 - - - |
  D4 - - - - - - - | - - - - . . . . | . . . . . . . . | . . . . . . . . |
  F#4 - - - E4 - - - | D4 - - - B3 - - - | C#4 - - - - - - - | - - - - - - . . |
`);
// The choir's answer in the gap (bars 6-8): the ember, slow, just its sigh.
const SIGH = tune(`
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
  . . . . . . . . | . . . . A4 - - - | B4 - - - - - - - | A4 - - - - - . . |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
`);

// --- The climb, in G minor (a semitone up): both themes at once ---
const MOTIF_UP = up(MOTIF_16_LINE, 1);
// (The ember's last bar would be G# against the climb's Ab chord: it holds on its fifth instead.)
const EMBER_UP_8 = up([...EMBER.slice(0, 7 * BAR), ...tune('C#5 - - - - - - .')], 1);
const EMBER_UP = [...EMBER_UP_8, ...EMBER_UP_8];

// --- Home: G minor falls back to F# minor; the motif low, alone ---
const HOME = tune(`
  D5 - C5 - Bb4 - G4 - | F#4 - - - G4 - - - | C#5 - B4 - A4 - F#4 - | E#4 - - - F#4 - - - |
  C#4 - - - B3 - A3 - | F#3 - - - - - E#3 - | F#3 - - - - - - - | - - - - - - . . |
`);

// --- The last blow (the coda): the motif at half speed, coming apart. It never gets home: it stops on
// the E# that always rose to F#, and this time doesn't ---
const DYING = tune(`
  C#5 - - - - - - - | B4 - - - . . . . | A4 - - - - - - - | F#4 - - - - - - - |
  - - - - . . . . | . . . . . . . . | E#4 - - - - - - - | - - - - . . . . |
`);
const DYING_LOW = tune(`
  C#4 - - - - - - - | . . . . B3 - - - | . . . . . . . . | A3 - - - - - - - |
  . . . . . . . . | E#3 - - - - - - - |
`);
const HEART_ONE = [0, ...Array(15).fill('.')];

// --- Low strings, a bar each ---
const ROOTS = [0, '-', '-', '-', '-', '-', '-', '-', 0, '-', '-', '-', '-', '-', '-', '-'];
const STAB = [0, '.', '.', '.', '.', '.', '.', '.', '.', '.', 0, '.', '.', '.', '.', '.'];
const HARP = [0, '-', 7, '-', 12, '-', 'tenth', '-', 19, '-', 'tenth', '-', 12, '-', 7, '-'];
const T_SLOW = [0, ...Array(7).fill('.'), 0, ...Array(7).fill('.')];

export const CINDERWYRM_THEME = {
  title: 'What Burned',
  bpm: 150,
  stepsPerBeat: 4,
  volume: 0.88,

  instruments: {
    ...ORCHESTRA,
    pound: { ...ORCHESTRA.pound, volume: 0.36 },
    basses: { ...ORCHESTRA.basses, volume: 0.46 },
    race: { ...ORCHESTRA.race, volume: 0.17 },
    impact: { ...ORCHESTRA.impact, volume: 0.6 },
    gong: { ...ORCHESTRA.gong, volume: 0.48 },
    braam: { ...ORCHESTRA.braam, volume: 0.62 },
    braamLow: { ...ORCHESTRA.braamLow, volume: 0.58 },
    crash: { ...ORCHESTRA.crash, volume: 0.28 },
    taiko: { ...ORCHESTRA.taiko, volume: 0.5 },
    taikoHigh: { ...ORCHESTRA.taikoHigh, volume: 0.3 },
    timpani: { ...ORCHESTRA.timpani, volume: 0.55 },
    trumpets: { ...ORCHESTRA.trumpets, volume: 0.34 },
    horns: { ...ORCHESTRA.horns, volume: 0.48 },
    trombones: { ...ORCHESTRA.trombones, volume: 0.42 },
    tuba: { ...ORCHESTRA.tuba, volume: 0.42 },
    cellos: { ...ORCHESTRA.cellos, volume: 0.34 },
    violins: { ...ORCHESTRA.violins, volume: 0.3 },
    violinsHigh: { ...ORCHESTRA.violinsHigh, volume: 0.22 },
    snare: { ...ORCHESTRA.snare, volume: 0.34 },
    violas: { sample: 'violas', volume: 0.22, attack: 0.03, release: 0.3, reverb: 0.4, pan: 0.2, humanize: { time: 0.006, volume: 0.08 } },
    flute: { sample: 'flute', volume: 0.2, attack: 0.03, release: 0.3, reverb: 0.45, pan: 0.25, humanize: { time: 0.006, volume: 0.08 } },
    choir: { sample: 'choir', volume: 0.26, attack: 0.3, release: 0.9, reverb: 0.6 },
    // Its motif, far off in the dark (the intro).
    farHorn: { sample: 'hornsSoft', volume: 0.3, attack: 0.15, release: 1.0, reverb: 0.75, pan: 0.2, muffle: 2000, echo: { time: 0.8, feedback: 0.3, mix: 0.3 } },
    hornsSoft: { sample: 'hornsSoft', volume: 0.3, attack: 0.3, release: 0.8, reverb: 0.5 },
    soloViolin: { sample: 'soloViolin', volume: 0.4, attack: 0.15, release: 0.9, reverb: 0.6, pan: -0.1, humanize: { time: 0.014, volume: 0.1 } },
    harp: { sample: 'harp', volume: 0.18, ring: true, reverb: 0.55, pan: 0.2, humanize: { time: 0.01, volume: 0.12 } },
    lowTrem: { sample: 'cellosTrem', volume: 0.22, attack: 0.6, release: 0.7, reverb: 0.45, pan: -0.2 },
    violinsTrem: { sample: 'violinsTrem', volume: 0.13, attack: 0.5, release: 0.8, reverb: 0.5, pan: 0.25 },
    // Its fire: a shaker crackling, and the cymbal swell low like a roar drawn in.
    crackle: { sample: 'shaker', drum: 'sample', volume: 0.13, ring: true, reverb: 0.2, pan: 0.3, humanize: { time: 0.006, volume: 0.45 } },
    breath: { sample: 'cymbalSwell', volume: 0.22, release: 0.3, reverb: 0.5, muffle: 1200 },
    kick: { sample: 'concertBassDrum', drum: 'sample', volume: 0.55, ring: true, reverb: 0.3 },
    heart: { sample: 'timpani', volume: 0.32, ring: true, reverb: 0.5, muffle: 900 },
  },

  sections: {
    // The cave breathing: a drone, its heart, the motif once far off; the strings come up.
    intro: tight('intro', {
      lowTrem: [...sustained('F#m F#m F#m F#m F#m F#m', BAR, 0, 2), ...rest(2)],
      choir: [...rest(2), ...sustained('F#m F#m C# C#', BAR, 0, 3), ...rest(2)],
      heart: [...timp('F#m F#m F#m F#m', T_HEART), ...rest(4)],
      farHorn: [...rest(2), ...once(MOTIF.slice(0, 3 * BAR), 4), ...rest(2)],
      crackle: crackle(8),
      breath: [...swellInto(3), ...rest(5)],
      pound: [...rest(4), ...chordLine('F#m F#m C# C#', POUND, 2)],
      basses: [...rest(6), ...chordLine('C# C#', DIG, 1)],
      taiko: [...rest(6), ...beat(TAIKO, 2)],
      timpani: [...rest(6), ...timp('C# C#', T_ROLL)],
      swell: swellInto(8),
    }, 8),

    // ITS MOTIF on horns, trombones and the choir; then trumpets and everything.
    A: tight('A', {
      horns: fit(transpose(MOTIF_16_LINE, -12), 'horns'),
      trombones: fit(transpose(MOTIF_16_LINE, -12), 'trombone'),
      tuba: [...rest(8), ...transpose(MOTIF, -24)],
      choir: sustained(MOTIF_16, BAR, 1, 3),
      trumpets: [...rest(8), ...MOTIF],
      violins: [...rest(8), ...MOTIF],
      violas: [...rest(8), ...transpose(MOTIF, -12)],
      cellos: chordLine(MOTIF_16, ROOTS, 2),
      race: [...rest(8), ...arpeggio(MOTIF_CHORDS, BAR, 4, RACE)],
      basses: chordLine(MOTIF_16, DIG, 1),
      pound: chordLine(MOTIF_16, POUND, 2),
      timpani: timp(MOTIF_16, T_POUND),
      taiko: beat(TAIKO, 16),
      taikoHigh: [...rest(8), ...beat(TAIKO_HI, 8)],
      snare: [...rest(8), ...snares(8)],
      kick: beat(KICK, 16),
      crackle: crackle(16),
      crash: crashes(16, 8),
    }, 16),

    // THE EMBER in 4/4 on violins and flute; the second time the dragon slow under it.
    B: tight('B', {
      violins: [...EMBER, ...EMBER],
      flute: [...up(EMBER, 12), ...up(EMBER, 12)],
      violas: [...transpose(EMBER, -12), ...EMBER],
      violinsHigh: [...rest(8), ...capAt(up(EMBER, 12), 88)],
      horns: [...chordLine(EMBER_CHORDS, STAB, 3), ...fit(SLOW, 'horns')],
      trombones: [...chordLine(EMBER_CHORDS, STAB, 2), ...fit(SLOW, 'trombone')],
      tuba: [...rest(8), ...transpose(SLOW, -12)],
      race: arpeggio(EMBER_16, BAR, 4, RACE),
      basses: chordLine(EMBER_16, DIG, 1),
      pound: chordLine(EMBER_16, POUND, 2),
      timpani: timp(EMBER_16, T_POUND),
      taiko: beat(TAIKO, 16),
      taikoHigh: beat(TAIKO_HI, 16),
      snare: [...snares(8), ...snares(8)],
      kick: beat(KICK, 16),
      crackle: crackle(16),
      crash: crashes(16, 8),
    }, 16),

    // The build: the motif's head a step higher each bar; stops dead.
    C: tight('C', {
      horns: stopAt(fit(BUILD, 'horns')),
      trombones: stopAt(fit(transpose(BUILD, -12), 'trombone')),
      tuba: stopAt(transpose(BUILD, -24)),
      trumpets: stopAt([...rest(4), ...up(BUILD.slice(4 * BAR), 12)]),
      cellos: stopAt(BUILD),
      violinsTrem: stopAt(sustained(C_CHORDS, BAR, 0, 5)),
      lowTrem: stopAt(sustained(C_CHORDS, BAR, 0, 2)),
      basses: stopAt(chordLine(C_CHORDS, ROOTS, 1)),
      timpani: stopAt([...timp(C_CHORDS.split(' ').slice(0, 6).join(' '), T_POUND), ...timp('C# C#', T_ROLL)]),
      taiko: stopAt(beat(TAIKO, 8)),
      roll: stopAt([...rest(4), ...beat(BUILD_8THS, 2), ...beat(BUILD_16THS, 2)]),
      crackle: stopAt(crackle(8)),
      swell: stopAt(swellInto(8), 16),
    }, 8),

    // THE DROP: gong, braam, the motif on every seat and the choir; then the
    // dragon falling against the ember rising, horns to trumpets.
    D: tight('D', {
      gong: [...once(hits('x'), 8), ...once(hits('x'), 8), ...once(hits('x'), 8)],
      impact: [...once(hits('x'), 8), ...once(hits('x'), 8), ...once(hits('x'), 4), ...once(hits('x'), 4)],
      braam: [...held('F#2', 2 * BAR), ...rest(6), ...held('G2', BAR), ...rest(15)],
      braamLow: [...held('F#1', 2 * BAR), ...rest(6), ...held('G1', BAR), ...rest(15)],
      trumpets: [...MOTIF_16_LINE, ...CALLS_TRUMPETS],
      horns: [...fit(transpose(MOTIF_16_LINE, -12), 'horns'), ...fit(CALLS_HORNS, 'horns')],
      trombones: [...fit(transpose(MOTIF_16_LINE, -12), 'trombone'), ...fit(transpose(CALLS_HORNS, -12), 'trombone')],
      tuba: [...transpose(MOTIF_16_LINE, -24), ...transpose(CALLS_HORNS, -24)],
      cellos: [...transpose(MOTIF_16_LINE, -12), ...chordLine(CALL_CHORDS, ROOTS, 2)],
      violas: [...MOTIF_16_LINE, ...sustained(CALL_CHORDS, BAR, 1, 4)],
      violins: [...MOTIF_16_LINE, ...CALLS_TRUMPETS],
      violinsHigh: [...rest(8), ...capAt(up(MOTIF, 12), 88), ...rest(8)],
      flute: [...rest(8), ...capAt(up(MOTIF, 12), 93), ...rest(8)],
      choir: [...sustained(MOTIF_16, BAR, 1, 3), ...sustained(CALL_CHORDS, BAR, 0, 4)],
      race: arpeggio(D_CHORDS, BAR, 4, RACE),
      basses: chordLine(D_CHORDS, DIG, 1),
      pound: chordLine(D_CHORDS, POUND, 2),
      timpani: timp(D_CHORDS, T_POUND),
      taiko: beat(TAIKO, 24),
      taikoHigh: beat(TAIKO_HI, 24),
      snare: [...snares(8), ...snares(8), ...snares(8)],
      kick: beat(KICK, 24),
      crackle: crackle(24),
      crash: crashes(24, 4),
    }, 24),

    // THE TURN: no drums, no bass. The motif at half speed in D major on a solo
    // violin, a harp and the choir; its heart, faint, at the end.
    E: tight('E', {
      soloViolin: TENDER,
      harp: arpeggio(E_CHORDS, BAR, 3, HARP),
      choir: [...sustained(E_CHORDS.split(' ').slice(0, 5).join(' '), BAR, 0, 3), ...fit(SIGH.slice(5 * BAR, 8 * BAR), 'choir'), ...sustained('Bm G A A', BAR, 1, 3)],
      hornsSoft: [...rest(8), ...sustained('Bm G A A', BAR, 0, 3)],
      violinsTrem: [...rest(4), ...sustained('D D G G Bm G A A', BAR, 2, 4)],
      breath: [...swellInto(4), ...rest(4), ...swellInto(4)],
      heart: [...rest(9), ...timp('A A A', T_HEART)],
      crackle: [...rest(2), ...crackle(10)].map((n, i) => (i % 3 ? '.' : n)),
    }, 12),

    // It gets up again: the motif in G minor, a semitone up; the drums come back.
    F: tight('F', {
      cellos: MOTIF_UP.slice(0, 8 * BAR).map((n) => (typeof n === 'number' ? n - 12 : n)),
      horns: fit(transpose(MOTIF_UP.slice(0, 8 * BAR), -12), 'horns'),
      trombones: [...rest(4), ...fit(transpose(MOTIF_UP.slice(4 * BAR, 8 * BAR), -12), 'trombone')],
      tuba: [...rest(4), ...transpose(MOTIF_UP.slice(4 * BAR, 8 * BAR), -24)],
      violinsTrem: sustained(UP_CHORDS, BAR, 0, 5),
      basses: chordLine(UP_CHORDS, DIG, 1),
      pound: [...rest(2), ...chordLine(UP_CHORDS.split(' ').slice(2).join(' '), POUND, 2)],
      timpani: timp(UP_CHORDS, T_SLOW),
      taiko: [...rest(2), ...beat(TAIKO, 6)],
      kick: beat(KICK, 8),
      roll: [...rest(4), ...beat(BUILD_8THS, 3), ...BUILD_16THS],
      crackle: crackle(8),
      swell: swellInto(8),
    }, 8),

    // THE CLIMB: G minor, both themes at once: the dragon on the brass, the
    // ember on the violins and the flute.
    G: tight('G', {
      gong: [...once(hits('x'), 8), ...once(hits('x'), 8)],
      impact: [...once(hits('x'), 8), ...once(hits('x'), 8)],
      braam: [...held('G2', BAR), ...rest(7), ...held('G2', BAR), ...rest(7)],
      trumpets: MOTIF_UP,
      horns: fit(transpose(MOTIF_UP, -12), 'horns'),
      trombones: fit(transpose(MOTIF_UP, -12), 'trombone'),
      tuba: transpose(MOTIF_UP, -24),
      cellos: transpose(MOTIF_UP, -12),
      violins: EMBER_UP,
      violinsHigh: capAt(up(EMBER_UP, 12), 88),
      flute: capAt(up(EMBER_UP, 12), 93),
      violas: EMBER_UP,
      choir: sustained(UP_16, BAR, 1, 3),
      race: arpeggio(UP_16, BAR, 4, RACE),
      basses: chordLine(UP_16, DIG, 1),
      pound: chordLine(UP_16, POUND, 2),
      timpani: timp(UP_16, T_POUND),
      taiko: beat(TAIKO, 16),
      taikoHigh: beat(TAIKO_HI, 16),
      snare: [...snares(8), ...snares(8)],
      kick: beat(KICK, 16),
      crackle: crackle(16),
      crash: crashes(16, 4),
      swell: [...swellInto(8), ...rest(8)],
    }, 16),

    // Home: G minor falls back to F# minor; the motif low, alone at the end.
    H: tight('H', {
      horns: fit(transpose(HOME, -12), 'horns'),
      cellos: HOME.map((n) => (typeof n === 'number' ? n - 12 : n)),
      trumpets: [...HOME.slice(0, 4 * BAR), ...rest(4)],
      trombones: [...fit(transpose(HOME.slice(0, 4 * BAR), -12), 'trombone'), ...rest(4)],
      tuba: [...chordLine('Gm D F#m C#', ROOTS, 1), ...rest(4)],
      choir: sustained(H_CHORDS, BAR, 1, 3),
      lowTrem: sustained(H_CHORDS, BAR, 0, 2),
      basses: [...chordLine('Gm D F#m C#', DIG, 1), ...rest(4)],
      pound: [...chordLine('Gm D F#m C# F#m C#', POUND, 2), ...rest(2)],
      timpani: [...timp('Gm D F#m C#', T_POUND), ...timp('F#m C#', T_HEART), ...timp('C# C#', T_ROLL)],
      taiko: [...beat(TAIKO, 4), ...rest(2), ...beat(TAIKO, 2)],
      heart: [...rest(4), ...timp('F#m C#', T_HEART), ...rest(2)],
      roll: [...rest(6), ...beat(BUILD_8THS, 1), ...BUILD_16THS],
      crackle: crackle(8),
      swell: swellInto(8),
    }, 8),

    // THE LAST BLOW (the hero's light going off inside its chest: src/battle/wyrmStage.js). One great hit
    // (braam, gong, the choir) under the light's own sound; then its motif, broken, slow and dying: a
    // solo violin, then a far horn an octave down, its heart missing beats under it, and nothing.
    nova: tight('nova', {
      braam: [...held('F#2', 2 * BAR), ...rest(14)],
      braamLow: [...held('F#1', 2 * BAR), ...rest(14)],
      impact: once(hits('x'), 16),
      gong: once(hits('x'), 16),
      crash: once(hits('x'), 16),
      timpani: [...timp('F#m', T_ROLL), ...rest(15)],
      choir: [...sustained('F#m F#m F#m', BAR, 1, 3), ...rest(13)],
      lowTrem: [...rest(1), ...sustained('F#m F#m F#m F#m F#m F#m F#m', BAR, 0, 2), ...rest(8)],
      soloViolin: [...rest(2), ...DYING, ...rest(6)],
      farHorn: [...rest(10), ...fit(DYING_LOW, 'horns')],
      heart: [...rest(2), ...timp('F#m F#m', T_HEART), ...rest(1), ...timp('F#m', T_HEART), ...rest(2), ...timp('F#m', HEART_ONE), ...rest(3), ...timp('F#m', HEART_ONE), ...rest(3)],
    }, 16),
  },

  order: ['intro', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
  loopFrom: 1,
  // Only reached by name (music.play('cinderwyrm', null, 'nova')): it plays once and ends.
  coda: ['nova'],
};
