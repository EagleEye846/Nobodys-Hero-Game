import { melody, hits, repeat, arpeggio, chordLine, sustained, transpose } from '../../audio/notation.js';
import { ORCHESTRA, timp, held } from './parts/usurper.js';
import { SAMPLE_SETS } from '../../audio/sampleSets.js';
import { DOWNS_TUNE } from './downsTheme.js';

// "Every Seven Years" (draft, 26 November 2026): the Long Mare's fight, on the horse hill of the High Downs
// (chapter 6's fourth boss). A chalk horse cut into the hill, scoured clean every seven years for longer than
// anyone wrote down, and then not for a hundred. You clear the drift off her and she gets up. Proud, hurt,
// very fast. It replaces "Cinders at the Heels" (ashBattleGallopTheme.js), which lent her its gallop until the
// downs had a tune of their own. All real recorded instruments.
//
// THE TUNE is the downs' own ("Up Where It Clears", downsTheme.js: DOWNS_TUNE), note for note, on horseback:
// twice the speed, in a hard 12/8 gallop, and in D minor, with the two flats the downs lifted put back (F
// sharp to F, B to B flat). So its first six notes are the chapter's EMBER CELL (parts/chapter6.js) again as
// the ash has it: D E F A, B flat falling to A. A folk fiddle has it first, rough, with the violins; then the
// trumpets, a piccolo whistling over them; in the drop, everybody, and then the fiddle breaks into a reel.
//
// THE GALLOP: every dotted beat long, short-short, on spiccato cellos and basses, tenor drums and toms.
// Big, but the cellos stay under the tune.
// THE CALL (B): "A hundred years. And you came to LOOK." Long low notes on horns, trombones and cellos over
// G minor and E flat (the flat second, the one dark borrowed chord), the high violins shivering.
// THE PIVOT (C, about half way): the gallop stops. A heartbeat; and the tune as the downs sing it, in D
// major, at the downs' own speed, on the whistle over a harp: the horse clean on the hill, as she was.
// Then the build (D): the ember cell climbing a step a bar on the brass, stops dead; and the drop.
//
// D minor, E flat (bII) the borrowed colour, A major to pull home; D major in the pivot. 12/8 at 126 (a
// dotted quarter a beat), one step a 16th, 24 to the bar (a bar is 1.9 s). The intro plays once (2 bars);
// then it loops from A, 54 bars, about 1m43s:
//   intro   2  hooves: the gallop, the racing violins; a crash into A
//   A       8  THE TUNE on the fiddle and the violins
//   A1      8  THE TUNE on the trumpets, a piccolo over, low brass under; toms
//   B       8  THE CALL on low brass and cellos; violins shiver
//   C       8  THE PIVOT: no gallop; the downs' tune in D major on the whistle, a harp, a heartbeat
//   D       6  the build: the cell climbing; stops dead
//   E       8  THE DROP: gong, deep drum, low brass; the tune on every seat
//   E1      8  THE REEL: the tune again, the fiddle running 16ths over it, home through A major

const BAR = 24;
const HALF = 12;                          // half a bar: one bar of the downs' 6/8
const tune = (text) => melody(text, 2);   // each token an 8th: 12 to a bar
const rest = (bars) => Array(bars * BAR).fill('.');
const tight = (name, section, bars) => {
  for (const [track, steps] of Object.entries(section)) {
    if (steps.length !== bars * BAR) throw new Error(`Every Seven Years ${name}: '${track}' is ${steps.length} steps, not ${bars} bars`);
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
// A doubling that leaves out any note more than five semitones from one of its instrument's recordings.
const playable = (track, set) => track.map((n) => (
  typeof n === 'number' && SAMPLE_SETS[set].notes.every((r) => Math.abs(r - n) > 5) ? '.' : n));
const half = (steps) => steps.flatMap((s) => [s, typeof s === 'number' ? '-' : s]);
const fold = (track, top) => track.map((n) => (typeof n === 'number' && n > top ? n - 12 : n));
const lift = (track, floor) => track.map((n) => (typeof n === 'number' && n < floor ? n + 12 : n));
const sparks = (bars, at) => {
  const out = rest(bars);
  for (const [bar, step, note] of at) out[bar * BAR + step] = note;
  return out;
};
// A chord a bar, said twice, for the patterns that take a chord every half bar.
const twice = (chords) => chords.split(/\s+/).filter(Boolean).flatMap((c) => [c, c]).join(' ');

// --- Harmony: a chord every HALF bar under the tune (one for each bar of the downs' tune) ---
const TUNE_CHORDS = 'Dm Bb Dm A Dm Bb A Dm Bb Gm Dm A Dm Bb A Dm';
// A chord a bar for the rest.
const B_CHORDS = 'Gm Gm Eb Eb Dm Dm Eb A';
const C_CHORDS = 'D G D A D G A D';
const D_CHORDS = 'Dm Eb F Gm A A';

// --- THE TUNE: the downs', with its flats put back; and as the downs have it ---
const TUNE = tune(DOWNS_TUNE.replace(/F#/g, 'F').replace(/B(\d)/g, 'Bb$1'));
const TUNE_MAJOR = tune(DOWNS_TUNE);

// --- THE CALL (B), long and low ---
const CALL = tune(`
  D4 - -  - - -  G4 - -  Bb4 - -  | A4 - -  G4 - -  D4 - -  - - . |
  Eb4 - -  - - -  G4 - -  Bb4 - - | C5 - -  Bb4 - -  G4 - -  - - . |
  F4 - -  - - -  A4 - -  D5 - -   | E5 - -  D5 - -  A4 - -  - - . |
  Bb4 - -  - - -  G4 - -  Eb4 - - | C#4 - -  - - -  E4 - -  A4 - - |
`);

// --- THE PIVOT: the downs' tune, its first two phrases, at the downs' own speed ---
const SLOW = half(TUNE_MAJOR.slice(0, 8 * HALF));

// --- THE BUILD: the ember cell climbing a step a bar ---
const cellOn = (a, b, c, d, e, f) => `${a} - ${b}  ${c} - -  ${d} - -  ${e} - ${f}`;
const BUILD = tune(`
  ${cellOn('D4', 'E4', 'F4', 'A4', 'Bb4', 'A4')} | ${cellOn('Eb4', 'F4', 'Gb4', 'Bb4', 'B4', 'Bb4')} |
  ${cellOn('F4', 'G4', 'Ab4', 'C5', 'Db5', 'C5')} | ${cellOn('G4', 'A4', 'Bb4', 'D5', 'Eb5', 'D5')} |
  A4 - -  C#5 - -  E5 - -  G5 - - | A5 - -  - - -  - - -  . . . |
`);

// --- Patterns, each HALF a bar long (two dotted beats) ---
// The racing violins: 16ths, low, on whatever chord is under them.
const RACE = [12, 7, 'tenth', 7, 12, 7, 14, 7, 'tenth', 7, 12, 7];
const race = (chords) => arpeggio(chords, HALF, 3, RACE);
// The gallop: long, short-short on every dotted beat.
const GALLOP = [0, '.', '.', 0, 0, '.', 0, '.', '.', 0, 0, '.'];
const gallop = (chords, octave) => lift(chordLine(chords, GALLOP, octave), 28);
// The bass walking under the tune: the root twice, its octave, its fifth.
const WALK = [0, '-', '-', 0, '-', '-', 12, '-', '-', 7, '-', '-'];
const walk = (chords) => lift(chordLine(chords, WALK, 1), 28);
const ROOTS = [0, ...Array(11).fill('-')];
const roots = (chords) => lift(chordLine(chords, ROOTS, 1), 28);
const T_GALLOP = [0, '.', '.', '.', '.', '.', 0, '.', '.', 0, 0, '.'];
const T_HEART = [0, '.', 0, ...Array(21).fill('.')];
// THE REEL: the fiddle running 16ths up and down each chord.
const REEL = [0, 'third', 7, 12, 7, 'third', 0, 'third', 7, 12, 14, 12];
const reel = (chords) => arpeggio(chords, HALF, 5, REEL);
// The harp of the downs, at the downs' speed (a bar a chord).
const ROCK = [0, '-', '-', '-', 7, '-', '-', '-', 'tenth', '-', '-', '-', 12, '-', '-', '-', 'tenth', '-', '-', '-', 7, '-', '-', '-'];
const rock = (chords) => lift(chordLine(chords, ROCK, 2), 40);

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

export const LONG_MARE_THEME = {
  title: 'Every Seven Years',
  bpm: 126,
  stepsPerBeat: 6,
  volume: 0.84,

  instruments: {
    ...ORCHESTRA,
    race: { ...ORCHESTRA.race, volume: 0.2 },
    pound: { ...ORCHESTRA.pound, volume: 0.3 },
    basses: { ...ORCHESTRA.basses, volume: 0.42 },
    cellos: { ...ORCHESTRA.cellos, volume: 0.3 },
    impact: { ...ORCHESTRA.impact, volume: 0.55 },
    gong: { ...ORCHESTRA.gong, volume: 0.45 },
    braam: { ...ORCHESTRA.braam, volume: 0.5 },
    braamLow: { ...ORCHESTRA.braamLow, volume: 0.48 },
    taiko: { ...ORCHESTRA.taiko, volume: 0.45 },
    taikoHigh: { ...ORCHESTRA.taikoHigh, volume: 0.3 },
    crash: { ...ORCHESTRA.crash, volume: 0.3 },
    timpani: { ...ORCHESTRA.timpani, volume: 0.5 },
    heart: { ...ORCHESTRA.timpani, volume: 0.2 },
    snare: { ...ORCHESTRA.snare, volume: 0.3 },
    roll: { ...ORCHESTRA.roll, volume: 0.2 },
    swell: { ...ORCHESTRA.swell, volume: 0.36 },
    violins: { ...ORCHESTRA.violins, volume: 0.3 },
    violinsHigh: { ...ORCHESTRA.violinsHigh, volume: 0.22 },
    violas: { sample: 'violas', volume: 0.22, attack: 0.03, release: 0.3, reverb: 0.4, pan: 0.2, humanize: { time: 0.006, volume: 0.08 } },
    trumpets: { ...ORCHESTRA.trumpets, volume: 0.34 },
    horns: { ...ORCHESTRA.horns, volume: 0.4 },
    trombones: { ...ORCHESTRA.trombones, volume: 0.4 },
    tuba: { ...ORCHESTRA.tuba, volume: 0.4 },
    // The downs: a folk fiddle, close and rough; a piccolo for the whistle; the whistle itself in the pivot.
    fiddle: { sample: 'soloViolin', volume: 0.42, attack: 0.01, release: 0.2, reverb: 0.3, pan: -0.15, humanize: { time: 0.008, volume: 0.1 } },
    reel: { sample: 'soloViolin', volume: 0.3, attack: 0.005, release: 0.08, reverb: 0.3, pan: -0.25, humanize: { time: 0.006, volume: 0.15 } },
    piccolo: { sample: 'piccolo', volume: 0.16, attack: 0.02, release: 0.2, reverb: 0.4, pan: 0.3, humanize: { time: 0.006, volume: 0.08 } },
    whistle: { sample: 'recorder', volume: 0.18, attack: 0.04, release: 0.5, reverb: 0.6, pan: 0.15, humanize: { time: 0.012, volume: 0.1 } },
    harp: { sample: 'harp', volume: 0.13, ring: true, reverb: 0.5, pan: -0.2, humanize: { time: 0.01, volume: 0.12 } },
    // Heat over the ground: the high violins shivering on one note.
    shiver: { sample: 'violinsTrem', volume: 0.12, attack: 0.4, release: 0.6, reverb: 0.5, pan: 0.3 },
    choir: { sample: 'choir', volume: 0.24, attack: 0.3, release: 0.8, reverb: 0.6 },
    choirSoft: { sample: 'choir', volume: 0.1, attack: 0.8, release: 1.2, reverb: 0.7, muffle: 2400 },
    wind: { sample: 'windGust', volume: 0.3, ring: true, reverb: 0.5, pan: 0.2 },
    sparks: { sample: 'glass', volume: 0.09, ring: true, reverb: 0.45, pan: -0.35, humanize: { time: 0.006, volume: 0.3 } },
    // The hooves.
    toms: { sample: 'tom', drum: 'sample', volume: 0.3, ring: true, reverb: 0.25, pan: -0.15, humanize: { time: 0.005, volume: 0.25 } },
    kick: { sample: 'concertBassDrum', drum: 'sample', volume: 0.5, ring: true, reverb: 0.25 },
  },

  sections: {
    // Hooves: the gallop and the racing violins; a crash into A.
    intro: tight('intro', {
      pound: gallop('Dm Dm Dm Dm', 2),
      basses: [...rest(1), ...gallop('Dm Dm', 1)],
      race: [...rest(1), ...race('Dm Dm')],
      toms: beat(TOMS, 2),
      taiko: beat(TAIKO, 2),
      timpani: [...rest(1), ...timp('D D', T_GALLOP)],
      wind: once([66], 2),
      swell: swellInto(2),
    }, 2),

    // THE TUNE on the fiddle, rough, the violins with it.
    A: tight('A', {
      fiddle: transpose(TUNE, 12),
      violins: TUNE,
      race: race(TUNE_CHORDS),
      pound: gallop(TUNE_CHORDS, 2),
      basses: walk(TUNE_CHORDS),
      timpani: timp(TUNE_CHORDS.replace(/m/g, ''), T_GALLOP),
      taiko: beat(TAIKO, 8),
      snare: [...beat(SNARE, 7), ...hits(SNARE_FILL)],
      kick: beat(KICK, 8),
      sparks: sparks(8, [[1, 9, 86], [4, 3, 82], [6, 15, 86]]),
      crash: once(hits(CRASH), 8),
    }, 8),

    // THE TUNE on the trumpets, a piccolo whistling over them; trombones and horns under; toms.
    A1: tight('A1', {
      trumpets: TUNE,
      piccolo: transpose(TUNE, 12),
      trombones: playable(transpose(TUNE, -12), 'trombone'),
      horns: playable(transpose(TUNE, -12), 'horns'),
      violinsHigh: fold(transpose(TUNE, 12), 88),
      violas: TUNE,
      cellos: transpose(TUNE, -12),
      race: race(TUNE_CHORDS),
      pound: gallop(TUNE_CHORDS, 2),
      basses: walk(TUNE_CHORDS),
      timpani: timp(TUNE_CHORDS.replace(/m/g, ''), T_GALLOP),
      taiko: beat(TAIKO, 8),
      taikoHigh: beat(TAIKO_HI, 8),
      toms: beat(TOMS, 8),
      snare: [...beat(SNARE, 7), ...hits(SNARE_FILL)],
      kick: beat(KICK, 8),
      crash: [...once(hits(CRASH), 4), ...once(hits(CRASH), 4)],
    }, 8),

    // THE CALL on low brass and cellos, G minor to E flat; the violins shiver up high.
    B: tight('B', {
      horns: playable(transpose(CALL, -12), 'horns'),
      trombones: playable(transpose(CALL, -12), 'trombone'),
      tuba: [...rest(4), ...playable(transpose(CALL, -24), 'tuba').slice(4 * BAR)],
      cellos: CALL,
      violas: CALL,
      shiver: [...held('D6', 4 * BAR), ...held('Eb6', 2 * BAR), ...held('D6', BAR), ...held('C#6', BAR)],
      race: race(twice(B_CHORDS)),
      basses: lift(chordLine(B_CHORDS, [0, ...Array(11).fill('-'), 7, ...Array(11).fill('-')], 1), 28),
      pound: gallop(twice(B_CHORDS), 2),
      timpani: timp(twice(B_CHORDS).replace(/m/g, ''), T_GALLOP),
      taiko: beat(TAIKO, 8),
      toms: [...rest(4), ...beat(TOMS, 4)],
      snare: [...beat(SNARE, 6), ...hits(SNARE_BUILD), ...hits(SNARE_ROLL)],
      kick: beat(KICK, 8),
      crash: once(hits(CRASH), 8),
    }, 8),

    // THE PIVOT: the gallop stops; a heartbeat; the downs' own tune in D major on the whistle over a harp.
    C: tight('C', {
      whistle: SLOW,
      harp: rock(C_CHORDS),
      choirSoft: sustained(C_CHORDS, BAR, 1, 3),
      wind: sparks(8, [[0, 0, 64], [4, 0, 62]]),
      // (No bass under the calm: the heartbeat is only the timpani, soft, and the drum comes back for the last two bars.)
      heart: [...timp('D G D A D G', T_HEART), ...rest(2)],
      kick: [...rest(6), ...beat(KICK, 2)],
      race: [...rest(6), ...race('A A Dm Dm')],
      swell: [...rest(4), ...swellInto(4)],
      sparks: sparks(8, [[1, 13, 86], [3, 17, 82], [5, 7, 86], [7, 11, 78]]),
    }, 8),

    // The build: the ember cell climbing on the brass, the gallop back on the toms, a snare roll; stops dead.
    D: tight('D', {
      horns: stopAt(playable(transpose(BUILD, -12), 'horns')),
      trombones: stopAt(playable(transpose(BUILD, -12), 'trombone')),
      tuba: stopAt(playable(transpose(BUILD, -24), 'tuba')),
      trumpets: stopAt([...rest(2), ...BUILD.slice(2 * BAR)]),
      violas: stopAt(BUILD),
      violins: stopAt(fold(transpose(BUILD, 12), 88)),
      race: stopAt(race(twice(D_CHORDS))),
      pound: stopAt(gallop(twice(D_CHORDS), 2)),
      basses: stopAt(roots(twice(D_CHORDS))),
      timpani: stopAt(timp(twice(D_CHORDS).replace(/m/g, ''), T_GALLOP)),
      toms: stopAt(beat(TOMS, 6)),
      taiko: stopAt(beat(TAIKO, 6)),
      roll: stopAt([...rest(2), ...beat(SNARE_BUILD, 2), ...beat(SNARE_ROLL, 2)]),
      swell: swellInto(6, BAR - 18),
    }, 6),

    // THE DROP: gong, deep drum, low brass; the tune on every seat.
    E: tight('E', {
      gong: once(hits('x'), 8),
      impact: once(hits('x'), 8),
      braam: [...held('D3', 2 * BAR), ...rest(6)],
      braamLow: [...held('D2', 2 * BAR), ...rest(6)],
      trumpets: TUNE,
      fiddle: transpose(TUNE, 12),
      trombones: playable(transpose(TUNE, -12), 'trombone'),
      horns: playable(transpose(TUNE, -12), 'horns'),
      tuba: playable(transpose(TUNE, -24), 'tuba'),
      violins: TUNE,
      violinsHigh: fold(transpose(TUNE, 12), 88),
      violas: TUNE,
      cellos: transpose(TUNE, -12),
      race: race(TUNE_CHORDS),
      pound: gallop(TUNE_CHORDS, 2),
      basses: walk(TUNE_CHORDS),
      timpani: timp(TUNE_CHORDS.replace(/m/g, ''), T_GALLOP),
      taiko: beat(TAIKO, 8),
      taikoHigh: beat(TAIKO_HI, 8),
      toms: beat(TOMS, 8),
      snare: [...beat(SNARE, 7), ...hits(SNARE_FILL)],
      kick: beat(KICK_FOUR, 8),
      crash: [...once(hits(CRASH), 4), ...once(hits(CRASH), 4)],
    }, 8),

    // THE REEL: the tune again on brass, choir and piccolo, the fiddle running 16ths over it.
    E1: tight('E1', {
      impact: once(hits('x'), 8),
      trumpets: TUNE,
      piccolo: transpose(TUNE, 12),
      reel: reel(TUNE_CHORDS),
      choir: TUNE,
      trombones: playable(transpose(TUNE, -12), 'trombone'),
      horns: playable(transpose(TUNE, -12), 'horns'),
      tuba: playable(transpose(TUNE, -24), 'tuba'),
      violins: TUNE,
      violinsHigh: fold(transpose(TUNE, 12), 88),
      violas: TUNE,
      cellos: transpose(TUNE, -12),
      pound: gallop(TUNE_CHORDS, 2),
      basses: walk(TUNE_CHORDS),
      timpani: timp(TUNE_CHORDS.replace(/m/g, ''), T_GALLOP),
      taiko: beat(TAIKO, 8),
      taikoHigh: beat(TAIKO_HI, 8),
      toms: beat(TOMS, 8),
      snare: [...beat(SNARE, 3), ...hits(SNARE_FILL), ...beat(SNARE, 3), ...hits(SNARE_FILL)],
      kick: beat(KICK_FOUR, 8),
      sparks: sparks(8, [[1, 6, 86], [5, 10, 82]]),
      crash: [...once(hits(CRASH), 4), ...once(hits(CRASH), 4)],
      swell: [...rest(6), ...swellInto(2)],
    }, 8),
  },

  order: ['intro', 'A', 'A1', 'B', 'C', 'D', 'E', 'E1'],
  loopFrom: 1,
};
