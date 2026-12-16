import { melody, hits, repeat, arpeggio, chordLine, sustained, transpose } from '../../audio/notation.js';
import { ORCHESTRA, timp, held } from './parts/usurper.js';
import { scatter } from './parts/chapter7.js';
import { SAMPLE_SETS } from '../../audio/sampleSets.js';

// "Sleep It Off" (draft, 27 November 2026): THE OLD CATFISH's song, the boss
// of chapter 7's second act: the huge, whiskered, mud-grey catfish pinned
// under the castle moat for a hundred years, which shakes the town when it
// thrashes. Sleepy, grumpy, enormous. Wants to be left alone and wakes up
// very cross. Heavy and lurching, a huge slow bass; funny and frightening by
// turns. Not wired into anything yet: chapter 7 is plan first.
//
// ITS RIFF, THE LURCH: a bass line that is always a little late. A long low
// G, a stumble, and then the next note lands where you had stopped
// expecting it (G, and late F, E flat, D; G, and late B flat, A flat left
// hanging). 12/8, so everything rolls. Tuba, bassoon and basses, with the
// big drum on the same late beat.
// ITS TUNE, THE GRUMBLE: a bassoon muttering up a fourth and round, and then
// a yawn (up to a long high D and nothing after it). G minor; the A flat
// (the flat second) is the one borrowed chord, and the tune leans on it in
// its seventh bar. Eight bars: Gm Gm Cm Gm, Gm Eb Ab Gm.
//
// THE QUAKE is the same two things with everything on them: the lurch on all
// the low brass and the strings pounding, G and A flat rocking under it like
// the box tilting.
// THE PETAL CELL (parts/chapter7.js) is the gourd, bobbing about on a flute
// and plucked strings, its last note late as ever, while a plucked bass
// keeps landing in the wrong place (it keeps missing).
//
//   intro   4 bars  0:00  it snores. Bubbles
//   A      16 bars  0:09  THE LURCH and THE GRUMBLE on a bassoon (funny);
//                         then a clarinet and a trombone join it
//   B       8 bars  0:46  THE QUAKE (frightening): gong, all the low brass,
//                         G and A flat rocking, horns and trumpets over it
//   C       8 bars  1:05  THE GOURD, B flat: the petal cell bobbing on flute
//                         and plucked strings; clay drums
//   D      12 bars  1:23  IT DOZES: no drums, no bass. Its tune as a lullaby
//                         in E flat, a flute over a harp
//   E       4 bars  1:51  and wakes up cross: the lurch creeping back; a roll
//   F      16 bars  2:00  THE QUAKE, A minor, a tone up: the grumble on
//                         trumpets and horns, the lurch on everything low.
//                         The heaviest part
//   G       8 bars  2:37  home, G minor: it sinks into the mud; the lurch
//                         alone; one long bubble
//
// 12/8 at 104 to the dotted quarter (one step a 16th, 24 to a bar; a bar is
// 2.3 s). The intro plays once; then it loops from A, 72 bars, about 2m46s.

const NAME = 'Sleep It Off';
const BAR = 24;
const tune = (text) => melody(text, 2);      // each token an 8th: 12 to a bar
const long = (text) => melody(text, 6);      // each token a dotted quarter: 4 to a bar
const rest = (bars) => Array(Math.round(bars * BAR)).fill('.');
const tight = (name, section, bars) => {
  for (const [track, steps] of Object.entries(section)) {
    if (steps.length !== bars * BAR) throw new Error(`${NAME} ${name}: '${track}' is ${steps.length} steps, not ${bars} bars`);
  }
  return section;
};
const once = (pattern, bars) => [...pattern, ...Array(bars * BAR - pattern.length).fill('.')];
const beat = (pattern, bars) => repeat(pattern, bars);
const up = (steps, semitones) => transpose(steps, semitones);
const twice = (x) => (typeof x === 'string' ? `${x} ${x}` : [...x, ...x]);
const near = (n, set) => SAMPLE_SETS[set].notes.some((r) => Math.abs(r - n) <= 5);
const fit = (track, set) => track.map((n) => {
  if (typeof n !== 'number' || near(n, set)) return n;
  if (near(n - 12, set)) return n - 12;
  if (near(n + 12, set)) return n + 12;
  return '.';
});
const floorAt = (steps, low) => steps.map((n) => (typeof n === 'number' && n < low ? n + 12 : n));
const cutEnd = (steps, keep) => [...steps.slice(0, steps.length - BAR + keep), ...Array(BAR - keep).fill('.')];
// The cymbal swell is loudest 3.18 s in: 33 steps here.
const SWELL_STEPS = 33;
const swellInto = (bars) => [...Array(bars * BAR - SWELL_STEPS).fill('.'), ...held(60, SWELL_STEPS)];
const crashes = (bars, every) => Array.from({ length: bars / every }, () => once(hits('x'), every)).flat();
const drum = (text) => hits(text);

// --- Harmony, a bar each ---
const TUNE_CHORDS = 'Gm Gm Cm Gm Gm Eb Ab Gm';
const QUAKE_CHORDS = 'Gm Ab Gm Ab Cm Ab D D';
const GOURD_CHORDS = 'Bb F Gm D Bb F Eb D';
const DOZE_CHORDS = 'Eb Eb Bb Bb Cm Cm Gm Gm Ab Ab D D';
const UP_CHORDS = 'Am Am Dm Am Am F Bb Am';

// --- THE LURCH, a bar on each chord (16ths) ---
const h = (n) => Array(n).fill('-');
// Home chord, first bar: the root, a stumble, and late: down a step, down two more.
const LURCH_A = [0, ...h(7), '.', '.', -2, ...h(5), -4, ...h(3), -5, ...h(3)];
// Home chord, second bar: the root, a stumble, and late: the third, the flat second left hanging.
const LURCH_B = [0, ...h(7), '.', '.', 3, ...h(5), 1, ...h(5), '.', '.'];
// Any other chord: the root, a stumble, and late: the fifth, the root, the root.
const LURCH_C = [0, ...h(7), '.', '.', 7, ...h(5), 0, ...h(3), 0, ...h(3)];
function lurch(chords, octave = 1) {
  const list = chords.split(/\s+/).filter(Boolean);
  let turn = 0;
  return list.flatMap((c) => chordLine(c, c === list[0] ? [LURCH_A, LURCH_B][turn++ % 2] : LURCH_C, octave));
}

// --- THE GRUMBLE (8 bars, G minor, one token an 8th); bar 2 is the yawn ---
const GRUMBLE = tune(`
  D4 - - G4 - A4 Bb4 - - A4 - G4 | D5 - - - - - . . . . . . | C5 - - Bb4 - A4 G4 - - F#4 - G4 | D4 - - - - - . . . Ab3 - - |
  D4 - - G4 - A4 Bb4 - - A4 - G4 | Eb5 - - - - - D5 - - C5 - Bb4 | Ab4 - - C5 - Eb5 D5 - - - - - | G4 - - - - - . . . . . . |
`);

// --- THE QUAKE (8 bars): horns and trumpets ---
const ALARM = tune(`
  D5 - - - - - Bb4 - - G4 - - | Eb5 - - - - - C5 - - Ab4 - - | D5 - - G5 - - - - - D5 - - | Eb5 - - Ab5 - - - - - . . . |
  G5 - - Eb5 - - C5 - - Eb5 - - | Ab5 - - Eb5 - - C5 - - Eb5 - - | D5 - - F#5 - - A5 - - - - - | C6 - - - - - - - - . . . |
`);

// --- THE GOURD (8 bars, B flat): the petal cell, bobbing ---
const GOURD = tune(`
  G5 F5 D5 C5 . Bb4 - - . F5 . D5 | . . C5 . . F5 . . A5 - - . | G5 F5 D5 C5 . Bb4 - - . G5 . D5 | . . F#5 . . A5 . . D6 - - . |
  Bb5 - A5 G5 - F5 D5 - F5 G5 - - | A5 - G5 F5 - C5 F5 - - . . . | G5 F5 D5 C5 . Bb4 - - . Eb5 . G5 | F#5 - - . . D5 - - . . . . |
`);
// The plucked bass landing in the wrong place.
const MISS = ['.', '.', '.', '.', 0, '.', '.', '.', '.', '.', '.', '.', '.', '.', 0, '.', '.', '.', '.', '.', 7, '.', '.', '.'];
// Clay drums pattering (the taps and the edge: notes 64, 65, 62).
const PATTER = [64, '.', 65, '.', '.', '.', 62, '.', 64, '.', 65, '.', 64, '.', '.', '.', 65, '.', 62, '.', 64, '.', 65, '.'];

// --- IT DOZES (12 bars, E flat, one token a dotted quarter): the tune as a lullaby ---
const LULLABY = long(`
  Bb4 - Eb5 F5 | G5 - - - | F5 - D5 Bb4 | D5 - - - | Eb5 - G5 Eb5 | C5 - - - |
  D5 - Bb4 G4 | Bb4 - - - | C5 - Eb5 Ab5 | G5 - Eb5 C5 | D5 - - - | F#4 - - . |
`);
const ROCK = [0, ...h(3), 7, ...h(3), 'tenth', ...h(3), 12, ...h(3), 'tenth', ...h(3), 7, ...h(3)];

// --- Patterns, a bar each ---
const POUND = repeat([0, 0, 12, 0, 0, 12], 4);
const RACE = [0, 7, 12, 'third', 12, 7];
const ROOTS = [0, ...h(11), 0, ...h(11)];
const WHOLE = [0, ...h(23)];
// The big drum on the lurch's late beats; a tom on the last two.
const BIG = drum('x.........x.............');
const TOM = drum('................x...x...');
const SHAKE = drum('x.x.x.x.x.x.x.x.x.x.x.x.');
const TAIKO = drum('x..x.xx..x.xx..x.xx..x.x');
const SNARE = drum('......x...........x.....');
const KICK = drum('x.....x.....x.....x.....');
const ROLL_8 = drum('x.x.x.x.x.x.x.x.x.x.x.x.');
const ROLL_16 = drum('xxxxxxxxxxxxxxxxxxxxxxxx');
const T_LURCH = [0, ...Array(9).fill('.'), 0, ...Array(5).fill('.'), -5, '.', '.', '.', 0, '.', '.', '.'];
const T_ROLL = [0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const BUBBLES = (bars, seed) => scatter(bars, BAR, Array.from({ length: bars }, (_, i) => [i, (seed + i * 7) % 20 + 2, ['G5', 'D6', 'Bb5', 'F6'][(seed + i) % 4]]));

export const OLD_CATFISH_THEME = {
  title: NAME,
  bpm: 104,
  stepsPerBeat: 6,
  volume: 1,

  instruments: {
    // The lurch.
    tuba: { ...ORCHESTRA.tuba, volume: 0.6, release: 0.2 },
    bassoonLow: { sample: 'bassoon', volume: 0.36, release: 0.15, reverb: 0.3, pan: -0.15 },
    bass: { sample: 'bassPizz', volume: 0.5, ring: true, reverb: 0.2 },
    basses: { ...ORCHESTRA.basses, volume: 0.5 },
    lowBrass: { ...ORCHESTRA.trombones, volume: 0.46 },
    snore: { sample: 'tuba', volume: 0.5, attack: 0.5, release: 0.8, reverb: 0.5, sag: 300 },
    // The grumble.
    bassoon: { sample: 'bassoon', volume: 0.42, attack: 0.02, release: 0.2, reverb: 0.35, pan: 0.1, humanize: { time: 0.008, volume: 0.1 } },
    clarinet: { sample: 'clarinet', volume: 0.26, attack: 0.02, release: 0.2, reverb: 0.4, pan: 0.2, humanize: { time: 0.008, volume: 0.1 } },
    bone: { ...ORCHESTRA.trombones, volume: 0.3 },
    trumpets: { ...ORCHESTRA.trumpets, volume: 0.36 },
    horns: { ...ORCHESTRA.horns, volume: 0.46 },
    choir: { sample: 'choir', volume: 0.22, attack: 0.3, release: 0.8, reverb: 0.6 },
    // The quake.
    pound: { ...ORCHESTRA.pound, volume: 0.34 },
    race: { ...ORCHESTRA.race, volume: 0.17 },
    lowTrem: { sample: 'cellosTrem', volume: 0.22, attack: 0.5, release: 0.7, reverb: 0.45, pan: -0.2 },
    highTrem: { sample: 'violinsTrem', volume: 0.13, attack: 0.4, release: 0.7, reverb: 0.5, pan: 0.25 },
    gong: { ...ORCHESTRA.gong, volume: 0.46 },
    impact: { ...ORCHESTRA.impact, volume: 0.6 },
    timpani: { ...ORCHESTRA.timpani, volume: 0.55 },
    taiko: { ...ORCHESTRA.taiko, volume: 0.5 },
    snare: { ...ORCHESTRA.snare, volume: 0.32 },
    kick: { sample: 'concertBassDrum', drum: 'sample', volume: 0.5, ring: true, reverb: 0.3 },
    roll: { ...ORCHESTRA.roll, volume: 0.2 },
    crash: { ...ORCHESTRA.crash, volume: 0.28 },
    swell: { ...ORCHESTRA.swell, volume: 0.4 },
    // The room: the big drum, a tom, a shaker, bubbles.
    big: { sample: 'bassDrumDeep', drum: 'sample', volume: 0.6, ring: true, reverb: 0.4 },
    tom: { sample: 'tom', drum: 'sample', volume: 0.4, ring: true, reverb: 0.35, pan: 0.2 },
    shake: { sample: 'shaker', drum: 'sample', volume: 0.08, ring: true, reverb: 0.2, pan: -0.3, humanize: { time: 0.006, volume: 0.3 } },
    bubble: { sample: 'violinsPizz', volume: 0.2, ring: true, reverb: 0.6, pan: 0.3, echo: { time: 0.29, feedback: 0.3, mix: 0.3 } },
    // The gourd.
    flute: { sample: 'flute', volume: 0.26, attack: 0.02, release: 0.2, reverb: 0.4, pan: 0.2, humanize: { time: 0.006, volume: 0.08 } },
    pizz: { sample: 'violinsPizz', volume: 0.3, ring: true, reverb: 0.3, pan: -0.2, humanize: { time: 0.006, volume: 0.15 } },
    bells: { sample: 'glock', volume: 0.13, ring: true, reverb: 0.45, pan: 0.3 },
    lowPizz: { sample: 'cellosPizz', volume: 0.45, ring: true, reverb: 0.3, pan: -0.1 },
    clay: { sample: 'clayDrum', volume: 0.3, ring: true, reverb: 0.3, pan: 0.15, humanize: { time: 0.006, volume: 0.25 } },
    // It dozes.
    softFlute: { sample: 'flute', volume: 0.17, attack: 0.1, release: 0.8, reverb: 0.65, pan: 0.1, muffle: 2800, humanize: { time: 0.014, volume: 0.1 } },
    harp: { sample: 'harp', volume: 0.15, ring: true, reverb: 0.55, pan: -0.15, muffle: 2400, humanize: { time: 0.012, volume: 0.15 } },
    bowed: { sample: 'vibesBowed', volume: 0.09, attack: 0.6, release: 1.4, reverb: 0.7, pan: 0.2 },
  },

  sections: {
    // It snores. Bubbles.
    intro: tight('intro', {
      snore: [...held('G1', BAR), ...rest(1), ...held('G1', BAR), ...rest(1)],
      lowTrem: sustained('Gm Gm Gm Gm', BAR, 0, 2),
      bubble: [...rest(1), ...BUBBLES(1, 3), ...rest(1), ...BUBBLES(1, 9)],
      clay: [...rest(1), ...PATTER.map((n, i) => (i % 3 ? '.' : n)), ...rest(1), ...PATTER],
      big: [...rest(3), ...BIG],
    }, 4),

    // THE LURCH and THE GRUMBLE on a bassoon; then a clarinet and a trombone join it.
    A: tight('A', {
      tuba: lurch(twice(TUNE_CHORDS)),
      bassoonLow: floorAt(lurch(twice(TUNE_CHORDS)), 29),
      bass: floorAt(lurch(twice(TUNE_CHORDS)), 28),
      bassoon: twice(GRUMBLE),
      clarinet: [...rest(8), ...up(GRUMBLE, 12)],
      bone: [...rest(8), ...fit(GRUMBLE, 'trombone')],
      lowTrem: [...rest(8), ...sustained(TUNE_CHORDS, BAR, 0, 2)],
      big: beat(BIG, 16),
      tom: beat(TOM, 16),
      shake: beat(SHAKE, 16),
      snare: [...rest(8), ...beat(SNARE, 8)],
      bubble: BUBBLES(16, 5),
      swell: [...rest(8), ...swellInto(8)],
    }, 16),

    // THE QUAKE: all the low brass, G and A flat rocking, horns and trumpets over it.
    B: tight('B', {
      gong: once(hits('x'), 8),
      impact: [...once(hits('x'), 2), ...once(hits('x'), 2), ...once(hits('x'), 2), ...once(hits('x'), 2)],
      trumpets: ALARM,
      horns: fit(up(ALARM, -12), 'horns'),
      choir: sustained(QUAKE_CHORDS, BAR, 1, 3),
      tuba: lurch(QUAKE_CHORDS),
      lowBrass: floorAt(lurch(QUAKE_CHORDS, 2), 34),
      bassoonLow: floorAt(lurch(QUAKE_CHORDS), 29),
      basses: floorAt(lurch(QUAKE_CHORDS), 28),
      pound: chordLine(QUAKE_CHORDS, POUND, 2),
      race: arpeggio(QUAKE_CHORDS, BAR, 4, RACE),
      highTrem: sustained(QUAKE_CHORDS, BAR, 2, 5),
      timpani: timp(QUAKE_CHORDS, T_LURCH),
      taiko: beat(TAIKO, 8),
      snare: beat(SNARE, 8),
      kick: beat(KICK, 8),
      big: beat(BIG, 8),
      crash: crashes(8, 2),
    }, 8),

    // THE GOURD: the petal cell bobbing; a plucked bass that keeps missing.
    C: tight('C', {
      flute: GOURD,
      pizz: up(GOURD, -12),
      bells: [...rest(4), ...GOURD.slice(4 * BAR)],
      lowPizz: chordLine(GOURD_CHORDS, MISS, 2),
      bassoon: chordLine(GOURD_CHORDS, MISS, 2),
      clay: beat(PATTER, 8),
      shake: beat(SHAKE, 8),
      tom: beat(TOM, 8),
      bubble: BUBBLES(8, 2),
    }, 8),

    // IT DOZES: no drums, no bass. Its tune as a lullaby, a flute over a harp.
    D: tight('D', {
      softFlute: LULLABY,
      harp: floorAt(chordLine(DOZE_CHORDS, ROCK, 3), 52),
      bowed: sustained(DOZE_CHORDS, BAR, 2, 4),
      bubble: scatter(12, BAR, [[3, 12, 'Bb5'], [7, 12, 'G5'], [10, 18, 'D6']]),
    }, 12),

    // And wakes up cross: the lurch creeping back; a roll.
    E: tight('E', {
      tuba: cutEnd(lurch('D D D D'), 16),
      bassoonLow: cutEnd(lurch('D D D D'), 16),
      lowTrem: cutEnd(sustained('D D D D', BAR, 0, 2), 16),
      highTrem: cutEnd([...rest(2), ...sustained('D D', BAR, 1, 4)], 16),
      big: cutEnd(beat(BIG, 4), 16),
      tom: cutEnd([...rest(1), ...beat(TOM, 3)], 16),
      timpani: cutEnd([...rest(2), ...timp('D D', T_ROLL)], 16),
      roll: cutEnd([...rest(2), ...ROLL_8, ...ROLL_16], 16),
      swell: cutEnd(swellInto(4), 20),
    }, 4),

    // THE QUAKE, A minor: the grumble on trumpets and horns, the lurch on everything low.
    F: tight('F', {
      gong: [...once(hits('x'), 8), ...once(hits('x'), 8)],
      impact: [...once(hits('x'), 4), ...once(hits('x'), 4), ...once(hits('x'), 4), ...once(hits('x'), 4)],
      trumpets: twice(up(GRUMBLE, 14)),
      horns: twice(fit(up(GRUMBLE, 2), 'horns')),
      clarinet: twice(up(GRUMBLE, 14)),
      choir: sustained(twice(UP_CHORDS), BAR, 1, 3),
      tuba: lurch(twice(UP_CHORDS)),
      lowBrass: floorAt(lurch(twice(UP_CHORDS), 2), 34),
      bassoonLow: floorAt(lurch(twice(UP_CHORDS)), 29),
      basses: floorAt(lurch(twice(UP_CHORDS)), 28),
      pound: chordLine(twice(UP_CHORDS), POUND, 2),
      race: arpeggio(twice(UP_CHORDS), BAR, 4, RACE),
      highTrem: [...rest(8), ...sustained(UP_CHORDS, BAR, 2, 5)],
      timpani: timp(twice(UP_CHORDS), T_LURCH),
      taiko: beat(TAIKO, 16),
      snare: beat(SNARE, 16),
      kick: beat(KICK, 16),
      big: beat(BIG, 16),
      crash: crashes(16, 4),
    }, 16),

    // Home: it sinks into the mud; the lurch alone; one long bubble.
    G: tight('G', {
      gong: once(hits('x'), 8),
      tuba: lurch('Gm Gm Gm Gm Gm Gm Gm Gm'),
      bassoonLow: [...floorAt(lurch('Gm Gm Gm Gm'), 29), ...rest(4)],
      bass: floorAt(lurch('Gm Gm Gm Gm Gm Gm Gm Gm'), 28),
      bassoon: [...GRUMBLE.slice(4 * BAR), ...rest(4)],
      lowTrem: sustained('Gm Gm Gm Gm Gm Gm Gm Gm', BAR, 0, 2),
      big: beat(BIG, 8),
      tom: [...beat(TOM, 4), ...rest(4)],
      shake: [...beat(SHAKE, 4), ...rest(4)],
      bubble: BUBBLES(8, 11),
      snore: [...rest(6), ...held('G1', BAR), ...rest(1)],
      clay: [...rest(7), ...PATTER],
    }, 8),
  },

  order: ['intro', 'A', 'B', 'C', 'D', 'E', 'F', 'G'],
  loopFrom: 1,
};
