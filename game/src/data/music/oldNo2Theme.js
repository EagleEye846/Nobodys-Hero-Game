import { melody, midi, hits, repeat, arpeggio, chordLine, sustained, transpose } from '../../audio/notation.js';
import { ORCHESTRA, timp as timpAll, held } from './parts/usurper.js';
import { SAMPLE_SETS } from '../../audio/sampleSets.js';
import { ASH_HOOK } from './parts/chapter6.js';
import { CINDERFORD_HOOK, CINDERFORD_HOOK_CHORDS } from './cinderfordTheme.js';

// "Answering the Bell" (draft, 24 November 2026): OLD NO. 2's song, the
// mid-boss in Cinderford's Fire Square. The town's horse-drawn fire engine, a
// brass pump wagon with ladders and a bell. It went out at 3.52 with all
// hands and came back alone, and it has been trying to put the fire out for a
// hundred years. Brave, loud, dutiful, a little deaf; it won't stop, because
// stopping would mean it was too late. So: brassy and heroic, but sad, and a
// bit out of breath. Toby Fox's way of doing a boss (its own tune woven
// through every section, the area's tune pulled into the fight, a quiet turn
// in the middle, home before the loop). All real recorded instruments.
//
// THE FIRE BELL: a bell on G, rung 3+3+2 (x..x..x.x..x..x.), the engine
// clanging through the streets, all through the fight. It is the note the
// music box in "Ten to Four" (cinderfordTheme.js) can't play: the box's
// broken tooth is its high G. Wherever the town's tune leaves its gap, the
// fire bell rings the G into it.
//
// ITS TUNE (16 bars, C minor) grows out of the music box's opening cell,
// G C D Eb, then the G (the chapter's ember cell, 1 2 b3 5, with its fifth
// put back): a rising fourth and two steps, sped up and pushed, with the bell
// struck on the G the box leaves out. The first half climbs and lands on G
// and stops for breath (the engine panting: its pump chuffs, a deep gust of
// wind); the second time it reaches the chapter's sigh, Ab to G, which the
// box never finishes. The answer goes up to C, lifts through an F major chord
// (the borrowed major IV: the one proud chord, the crew standing up) and
// comes home through G. Trumpets and violins at pitch, horns and trombones an
// octave under, tuba two, a choir in the drop.
//
// THE SECOND THEME is the town's tune ("Ten to Four") at fight speed, gaps
// and all, with the brigade answering each gap: the bell, and the brass on G.
// The second time it is a step up, in D minor, and the bell rings A.
//
// THE BUCKET CHAIN (the build): the cell passed hand to hand, low strings
// then violins, a half step higher each bar, while the bell rings faster and
// faster, then one held G and nothing.
//
// THE TURN (about 60% in): the engine runs out of breath. No drums, no bass.
// The music box plays its phrase at its own slow speed, with the gap, and
// for once the bell doesn't answer. A solo violin says "Footprints Fill In"
// (ashTheme.js, the chapter's motif), its opening moved to C minor and
// stretched from 3/4 into 4/4, over a harp; a deep gust, one tired bell.
// Then it gets up again, a half step higher (C# minor), and climbs: its tune
// on everything, and in every breath the whole crew shouts the cell back:
// ALL HANDS. Home goes down a ladder of chords (C#m, C, B, Bb) to G, where
// the music box says its cell once more and the bell rings the gap.
//
// C minor (F major the borrowed colour; D minor for the second theme's
// lift), C# minor for the climb. 4/4 at 150 BPM, one step a 16th (a bar is
// 1.6 seconds). The intro plays once (8 bars); then it loops from A, 106
// bars, about 2m50s:
//
//   intro   8 bars  0:00  the fire bell alone, far off, coming nearer; the
//                         pump (low strings chuffing); the horns call the
//                         cell and the bell strikes the G
//   A      16 bars  0:13  ITS TUNE: horns and cellos, then trumpets and
//                         violins with the full drive; the pump and a gust
//                         in each breath, the bell on every G
//   B      16 bars  0:38  THE TOWN'S TUNE at fight speed on violins and
//                         flute, the brass and the bell filling each gap;
//                         then a step up (D minor) on trumpets with a descant
//   C       8 bars  1:04  THE BUCKET CHAIN (the build): the cell passed up
//                         the strings a half step a bar, the bell faster and
//                         faster; a held G, then half a bar of silence
//   D      24 bars  1:17  THE DROP (phase 2 starts here): gong, braam, its
//                         tune on every seat and a choir, the bell clanging;
//                         then the horns call the cell and the trumpets
//                         answer, three times climbing; a held G; one empty
//                         bar
//   E      12 bars  1:55  THE TURN, out of breath: no drums, no bass; the
//                         music box alone with its gap, no bell; "Footprints
//                         Fill In" on a solo violin; a gust, one tired bell
//   F       8 bars  2:14  it gets up: its tune in C# minor on cellos and
//                         horns, the pump and the bell coming back
//   G      16 bars  2:27  THE CLIMB (ALL HANDS, the finale plays from here):
//                         its tune in C# minor on everything, the bell on
//                         G#, the whole crew shouting the cell in every
//                         breath; a gong on bars 1 and 9
//   H       6 bars  2:53  home: down C#m, C, B, Bb to G; the music box's
//                         cell, the bell in the gap, round to A
//
// Section lengths for timing a fight to: D is 38.4 seconds (its last bar
// empty, the breath before whatever comes next), E 19.2, F 12.8, G 25.6.

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const rest = (bars) => Array(bars * BAR).fill('.');
const tight = (name, section, bars) => {
  for (const [track, steps] of Object.entries(section)) {
    if (steps.length !== bars * BAR) throw new Error(`Answering the Bell ${name}: '${track}' is ${steps.length} steps, not ${bars} bars`);
  }
  return section;
};
const once = (pattern, bars) => [...pattern, ...Array(bars * BAR - pattern.length).fill('.')];
// Everything after the first `keep` steps of the last bar goes quiet.
const stopAt = (steps, keep = 8) => [...steps.slice(0, steps.length - BAR + keep), ...Array(BAR - keep).fill('.')];
// The cymbal swell is loudest 3.18 seconds in: about 32 steps here.
const SWELL_STEPS = 32;
const swellInto = (bars, keep = 0) => {
  const len = Math.min(SWELL_STEPS, bars * BAR - keep);
  return [...Array(bars * BAR - keep - len).fill('.'), ...held(60, len), ...Array(keep).fill('.')];
};
const beat = (pattern, bars) => repeat(hits(pattern), bars);
const near = (n, set) => SAMPLE_SETS[set].notes.some((r) => Math.abs(r - n) <= 5);
// A line moved into the range a sample set really has: a note with no
// recording near it goes down an octave (or up, at the bottom), or rests.
const fit = (track, set) => track.map((n) => {
  if (typeof n !== 'number' || near(n, set)) return n;
  if (near(n - 12, set)) return n - 12;
  if (near(n + 12, set)) return n + 12;
  return '.';
});
const up = (steps, semitones) => transpose(steps, semitones);
const capAt = (steps, top) => steps.map((n) => (typeof n === 'number' && n > top ? n - 12 : n));
// The timpani, with any note over the top drum taken down an octave (and
// any under the bottom one up).
const timp = (names, pattern) => timpAll(names, pattern).map((n) => (typeof n !== 'number' ? n : n > 55 ? n - 12 : n < 39 ? n + 12 : n));
const seq = (...parts) => parts.flat();
const bars = (steps, from, to) => steps.slice(from * BAR, to * BAR);
// A pitched rhythm: every hit of the pattern on one note.
const ring = (note, pattern, count) => beat(pattern, count).map((s) => (s === 'x' ? midi(note) : s));
// Short brass hits dropped in at [bar, step, note], each held `len` steps.
const stabs = (count, events, len = 4) => {
  const out = rest(count);
  for (const [b, step, name] of events) {
    out[b * BAR + step] = midi(name);
    for (let i = 1; i < len; i++) out[b * BAR + step + i] = '-';
  }
  return out;
};

// --- Harmony, a bar each ---
const TUNE_CHORDS = 'Cm Ab Bb Eb Cm Fm G Cm Ab F Bb Eb Ab Fm G Cm';
const TUNE_CHORDS_8 = 'Cm Ab Bb Eb Cm Fm G Cm';
const TOWN_CHORDS = CINDERFORD_HOOK_CHORDS;               // Cm Ab Cm Fm Bb Cm Fm G
const TOWN_CHORDS_UP = 'Dm Bb Dm Gm C Dm Gm A';
const LADDER_CHORDS = 'Cm Dbm Dm Ebm Em Fm G G';
const CALLS_CHORDS = 'Cm Cm Ab Ab Bb Bb G G';
const D_CHORDS = `${TUNE_CHORDS} ${CALLS_CHORDS}`;
const E_CHORDS = 'Cm Cm Ab Ab Cm Cm Ab Fm Eb Eb G G';
const CLIMB_CHORDS = 'C#m A B E C#m F#m G# C#m A F# B E A F#m G# C#m';
const F_CHORDS = 'C#m A B E C#m F#m G# C#m';
const H_CHORDS = 'C#m C B Bb G G';

// --- ITS TUNE (16 bars): the box's cell with the G put back ---
const ENGINE = tune(`
  G4 - C5 - - D5 Eb5 - | G5 - - - F5 - Eb5 D5 | D5 - Eb5 - F5 - Ab5 - | G5 - - - . . . . |
  G4 - C5 - - D5 Eb5 - | G5 - - - Ab5 - - G5 | F5 - Eb5 - D5 - B4 - | C5 - - - . . . . |
  C6 - - Bb5 Ab5 - G5 - | F5 - - G5 A5 - - - | Bb5 - - Ab5 G5 - F5 - | Eb5 - - F5 G5 - - - |
  C6 - - Bb5 Ab5 - G5 - | F5 - G5 - Ab5 - B5 - | C6 - - - D6 - - - | C6 - - - . . . . |
`);
const ENGINE8 = bars(ENGINE, 0, 8);
// Where it strikes its G (and where it stops for breath): the bell's hits.
const STRIKES = [[1, 0], [3, 0], [5, 0], [5, 14], [8, 12], [9, 6], [11, 8], [12, 12]];
const strikes = (note, count = 16) => {
  const out = rest(count);
  for (const [b, step] of STRIKES) if (b < count) out[b * BAR + step] = midi(note);
  return out;
};
// Its breath: in bars 4 and 8 the tune stops; a deep gust, the pump wheezing.
const BREATHS = [[3, 8, 'G#3'], [7, 8, 'G3']];

// --- The town's tune, at fight speed (gaps and all) ---
const TOWN = tune(CINDERFORD_HOOK);
// Its gaps: bar 2's first half, bar 4's second half, all of bar 8.
const GAPS = [[1, 0], [3, 8], [7, 0], [7, 6], [7, 12]];
const gapStabs = (note, len = 4) => stabs(8, GAPS.map(([b, s]) => [b, s, note]), len);
// Over its second time: a descant, high and long.
const DESCANT = tune(`
  F6 - - - - - - - | D6 - - - - - - - | F6 - - - - - - - | G6 - - - - - - - |
  E6 - - - - - - - | F6 - - - - - - - | G6 - - - - - - - | E6 - - - - - - . |
`);

// --- THE BUCKET CHAIN: the cell passed up the strings, a half step a bar ---
const LINKS = [['G3', 3], ['Ab3', 3], ['A3', 3], ['Bb3', 3], ['B3', 3], ['C4', 3], ['D4', 4]];
const cellOn = (start, third) => {
  const s = midi(start);
  return [s, '-', s + 5, '-', s + 7, '-', s + 5 + third, '-'];
};
const CHAIN_LOW = seq(...LINKS.map(([n, t]) => [...cellOn(n, t), ...Array(8).fill('.')]), tune('G3 - - - - - - - |'));
const CHAIN_HIGH = seq(...LINKS.map(([n, t]) => [...Array(8).fill('.'), ...transpose(cellOn(n, t), 12)]), tune('B4 - - - - - - - |'));

// --- The drop's second half: the horns call, the trumpets answer ---
const CALLS_HORNS = tune(`
  G3 - C4 - - D4 Eb4 - | . . . . . . . . | Ab3 - C4 - - Eb4 F4 - | . . . . . . . . |
  Bb3 - D4 - - Eb4 F4 - | . . . . . . . . | B3 - - - D4 - F4 - | . . . . . . . . |
`);
const CALLS_TRUMPETS = tune(`
  . . . . . . . . | G5 - - - F5 - Eb5 D5 | . . . . . . . . | Ab5 - - - G5 - F5 Eb5 |
  . . . . . . . . | Bb5 - - - Ab5 - G5 F5 | D5 - - - F5 - B5 - | . . . . . . . . |
`);
// The drop's 24 bars, the tune then the calls; the last bar left empty.
const dropLine = (tuneLine, callLine) => stopAt([...tuneLine, ...callLine], 0);

// --- THE TURN: the box at its own speed; the chapter's motif on a violin ---
const BOX_SLOW = melody('. . G4 - C5 - D5 Eb5 | . . . . F5 - Eb5 - |', 4);
// "Footprints Fill In", its first four bars, in C minor, a token a quarter:
// 96 steps, six bars of 4/4.
const ASH_OPENING = ASH_HOOK.split('|').slice(0, 4).join('|');
const FOOTPRINTS = transpose(melody(ASH_OPENING, 4), 6);

// --- The climb: in C# minor; in every breath the crew shouts the cell ---
const ENGINE_UP = up(ENGINE, 1);
const ALL_HANDS = tune(`
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . G#4 C#5 D#5 E5 |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . G#4 C#5 . . |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . G#4 C#5 D#5 E5 |
`);
// The climb's stopdown: the last quarter of bar 8 goes quiet before bar 9's gong.
const breath = (steps) => steps.map((n, i) => (i >= 8 * BAR - 4 && i < 8 * BAR ? '.' : n));

// --- Home: down a ladder of chords to G ---
const HOME = tune(`
  C#5 - - B4 G#4 - E4 - | C5 - - Bb4 G4 - Eb4 - | B4 - - A4 F#4 - D#4 - | Bb4 - - Ab4 F4 - D4 - |
`);
const HOME_CELL = tune('. . G4 - C5 - D5 Eb5 | . . . . . . . . |');

// --- The strings' drive ---
const BASS = [0, '.', 0, 0, 12, '.', 0, '.', 0, '.', 0, 0, 7, '.', 12, '.'];
// The pump: a chuff-chuff on the off-beats.
const PUMP = ['.', '.', 7, 7, '.', '.', 'third', 'third', '.', '.', 7, 7, '.', '.', 'third', 'third'];
const RACE = [12, 7, 'third', 7, 0, 7, 'third', 7, 12, 7, 'tenth', 12, 7, 'third', 0, 'third'];
const ROOTS = [0, '-', '-', '-', '-', '-', '-', '-', 7, '-', '-', '-', '-', '-', '-', '-'];
const HARP = [0, '-', '-', '-', 7, '-', '-', '-', 12, '-', '-', '-', 'tenth', '-', '-', '-'];
// Brass hits in the bell's rhythm.
const STAB = [0, '-', '.', 0, '-', '.', 0, '.', '.', '.', '.', '.', '.', '.', '.', '.'];
const T_DRIVE = [0, '.', '.', 0, '.', '.', 0, '.', 0, '.', '.', '.', '.', '.', '.', '.'];
const T_GALLOP = [0, '.', '.', 0, '.', '.', 0, '.', 0, '.', '.', 0, '.', '.', 0, '.'];
const T_HEART = [0, '.', '.', 0, '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.'];
const T_ROLL = Array(BAR).fill(0);

// --- Drums and the bell, a bar each ---
const FIRE = 'x..x..x.x..x..x.';
const FIRE_HALF = 'x..x..x.........';
const FIRE_8THS = 'x.x.x.x.x.x.x.x.';
const FIRE_16THS = 'xxxxxxxxxxxxxxxx';
const ONE = 'x...............';
const TAIKO = 'x.......x..x....';
const TAIKO_HI = '......x.......xx';
const KICK = 'x.....x...x.....';
const SNARE = '....x.......x...';
const SNARE_FILL = '....x.......x.xx';
const SNARE_BUILD = 'x.x.x.x.x.x.x.x.';
const SNARE_ROLL = 'xxxxxxxxxxxxxxxx';
const CRASH = 'x...............';
const snares = (count) => [...beat(SNARE, count - 1), ...hits(SNARE_FILL)];
const crashes = (count, every) => Array.from({ length: count / every }, () => once(hits(CRASH), every)).flat();
const gusts = (count, events) => stabs(count, events, 1);

export const OLD_NO2_THEME = {
  title: 'Answering the Bell',
  bpm: 150,
  stepsPerBeat: 4,
  volume: 0.9,

  instruments: {
    ...ORCHESTRA,
    pound: { ...ORCHESTRA.pound, volume: 0.32 },
    basses: { ...ORCHESTRA.basses, volume: 0.42 },
    race: { ...ORCHESTRA.race, volume: 0.17 },
    impact: { ...ORCHESTRA.impact, volume: 0.55 },
    gong: { ...ORCHESTRA.gong, volume: 0.45 },
    braam: { ...ORCHESTRA.braam, volume: 0.6 },
    braamLow: { ...ORCHESTRA.braamLow, volume: 0.55 },
    crash: { ...ORCHESTRA.crash, volume: 0.28 },
    taiko: { ...ORCHESTRA.taiko, volume: 0.46 },
    taikoHigh: { ...ORCHESTRA.taikoHigh, volume: 0.28 },
    timpani: { ...ORCHESTRA.timpani, volume: 0.5 },
    bassDrum: { ...ORCHESTRA.bassDrum, volume: 0.5 },
    snare: { ...ORCHESTRA.snare, volume: 0.32 },
    trumpets: { ...ORCHESTRA.trumpets, volume: 0.38 },
    horns: { ...ORCHESTRA.horns, volume: 0.46 },
    trombones: { ...ORCHESTRA.trombones, volume: 0.4 },
    tuba: { ...ORCHESTRA.tuba, volume: 0.4 },
    cellos: { ...ORCHESTRA.cellos, volume: 0.34 },
    violins: { ...ORCHESTRA.violins, volume: 0.32 },
    violinsHigh: { ...ORCHESTRA.violinsHigh, volume: 0.22 },
    violas: { sample: 'violas', volume: 0.22, attack: 0.03, release: 0.3, reverb: 0.4, pan: 0.2, humanize: { time: 0.006, volume: 0.08 } },
    flute: { sample: 'flute', volume: 0.22, attack: 0.03, release: 0.3, reverb: 0.45, pan: 0.25, humanize: { time: 0.006, volume: 0.08 } },
    choir: { sample: 'choir', volume: 0.22, attack: 0.25, release: 0.8, reverb: 0.6 },
    // THE FIRE BELL: a tubular bell on G with a cymbal's bell for the clang.
    bell: { sample: 'chimes', volume: 0.26, ring: true, reverb: 0.4, pan: 0.2, humanize: { time: 0.004, volume: 0.12 } },
    clang: { sample: 'rideBell', drum: 'sample', volume: 0.16, ring: true, reverb: 0.3, pan: 0.2, humanize: { time: 0.003, volume: 0.25 } },
    // The same bell, streets away (the intro).
    bellFar: { sample: 'chimes', volume: 0.16, ring: true, reverb: 0.8, pan: -0.3, muffle: 1600, echo: { time: 0.4, feedback: 0.3, mix: 0.3 } },
    // The crew answering: horns and trumpets over on the other side.
    answer: { sample: 'horns', volume: 0.42, release: 0.3, reverb: 0.5, pan: 0.35, humanize: { time: 0.008, volume: 0.08 } },
    answerHigh: { sample: 'trumpet', volume: 0.32, release: 0.25, reverb: 0.45, pan: 0.35, humanize: { time: 0.008, volume: 0.08 } },
    // The engine out of breath: a deep gust of real wind.
    wheeze: { sample: 'windGust', volume: 0.22, ring: true, reverb: 0.4, pan: -0.2, muffle: 1400 },
    // The turn: Cinderford's music box, a solo violin, a harp, far horns.
    box: { sample: 'grandPiano', volume: 0.3, ring: true, detune: -12, drift: 5, reverb: 0.55, pan: 0.1, humanize: { time: 0.014, volume: 0.12 } },
    comb: { sample: 'glock', volume: 0.08, ring: true, detune: -22, drift: 8, wow: { cents: 12, rate: 0.5 }, reverb: 0.6, pan: 0.2, echo: { time: 0.4, feedback: 0.25, mix: 0.2 } },
    soloViolin: { sample: 'soloViolin', volume: 0.36, attack: 0.12, release: 0.8, reverb: 0.55, pan: 0.15, humanize: { time: 0.014, volume: 0.1 } },
    harp: { sample: 'harp', volume: 0.2, ring: true, reverb: 0.5, pan: -0.2, humanize: { time: 0.01, volume: 0.12 } },
    hornsSoft: { ...ORCHESTRA.hornsSoft, volume: 0.22, muffle: 2000 },
    // The crew's voices in the climb's shouts.
    crew: { sample: 'choir', volume: 0.2, attack: 0.03, release: 0.3, reverb: 0.5, pan: -0.2 },
    lowTrem: { sample: 'cellosTrem', volume: 0.22, attack: 0.5, release: 0.6, reverb: 0.4, pan: -0.2 },
    violinsTrem: { sample: 'violinsTrem', volume: 0.14, attack: 0.5, release: 0.8, reverb: 0.5, pan: 0.25 },
  },

  sections: {
    // The bell far off, coming nearer; the pump; the horns call the cell and
    // the bell strikes the G.
    intro: tight('intro', {
      bellFar: ring('G5', FIRE, 4).concat(rest(4)),
      bell: [...rest(4), ...ring('G5', FIRE_HALF, 1), ...ring('G5', ONE, 1), ...ring('G5', FIRE_HALF, 1), ...ring('G5', ONE, 1)],
      clang: [...rest(2), ...beat(FIRE, 6)],
      lowTrem: [...rest(2), ...sustained('Cm Cm', BAR, 0, 2), ...rest(4)],
      basses: [...rest(2), ...chordLine('Cm Cm Cm Cm Cm G', BASS, 2)],
      pound: [...rest(4), ...chordLine('Cm Cm Cm G', PUMP, 3)],
      horns: [...rest(4), ...fit(tune('G3 - C4 - - D4 Eb4 - | G4 - - - . . . . |'), 'horns'), ...rest(2)],
      trombones: [...rest(6), ...fit(tune('G3 - C4 - - D4 Eb4 - | G4 - - - . . . . |'), 'trombone')],
      trumpets: [...rest(6), ...tune('G4 - C5 - - D5 Eb5 - | G5 - - - . . . . |')],
      timpani: [...rest(2), ...timp('Cm Cm', T_HEART), ...timp('Cm Cm Cm G', T_DRIVE)],
      taiko: [...rest(4), ...beat(TAIKO, 4)],
      bassDrum: [...rest(4), ...once(hits('x'), 2), ...once(hits('x'), 2)],
      roll: [...rest(7), ...hits(SNARE_ROLL)],
      swell: swellInto(8),
    }, 8),

    // ITS TUNE: horns and cellos, then the trumpets and violins and the full
    // drive; it pants in each breath.
    A: tight('A', {
      horns: fit(transpose(ENGINE, -12), 'horns'),
      cellos: [...transpose(ENGINE8, -12), ...transpose(bars(ENGINE, 8, 16), -12)],
      trumpets: [...rest(8), ...bars(ENGINE, 8, 16)],
      violins: [...rest(8), ...bars(ENGINE, 8, 16)],
      trombones: [...rest(8), ...fit(transpose(bars(ENGINE, 8, 16), -12), 'trombone')],
      tuba: [...rest(8), ...chordLine(TUNE_CHORDS.split(' ').slice(8).join(' '), ROOTS, 2)],
      bell: strikes('G5'),
      clang: beat(FIRE, 16),
      wheeze: gusts(16, BREATHS),
      basses: chordLine(TUNE_CHORDS, BASS, 2),
      pound: chordLine(TUNE_CHORDS, PUMP, 3),
      timpani: [...timp(TUNE_CHORDS_8, T_DRIVE), ...timp(TUNE_CHORDS.split(' ').slice(8).join(' '), T_GALLOP)],
      taiko: beat(TAIKO, 16),
      taikoHigh: [...rest(8), ...beat(TAIKO_HI, 8)],
      snare: [...rest(8), ...snares(8)],
      bassDrum: beat(KICK, 16),
      crash: crashes(16, 8),
    }, 16),

    // THE TOWN'S TUNE at fight speed: violins and flute, the brigade filling
    // each gap with the bell and the brass on G; then a step up, on trumpets.
    B: tight('B', {
      violins: [...TOWN, ...up(TOWN, 2)],
      flute: [...up(TOWN, 12), ...rest(8)],
      violas: [...transpose(TOWN, -12), ...up(TOWN, 2)],
      trumpets: [...rest(8), ...up(TOWN, 2)],
      violinsHigh: [...rest(8), ...DESCANT],
      cellos: [...transpose(TOWN, -12), ...transpose(up(TOWN, 2), -12)],
      tuba: chordLine(`${TOWN_CHORDS} ${TOWN_CHORDS_UP}`, ROOTS, 2),
      bell: [...gapStabs('G5', 1), ...gapStabs('A5', 1)],
      answer: [...fit(gapStabs('G3'), 'horns'), ...fit(gapStabs('A3'), 'horns')],
      answerHigh: [...rest(8), ...gapStabs('A4')],
      trombones: [...gapStabs('G2'), ...gapStabs('A2')],
      horns: [...chordLine(TOWN_CHORDS, STAB, 3), ...chordLine(TOWN_CHORDS_UP, STAB, 3)],
      race: arpeggio(`${TOWN_CHORDS} ${TOWN_CHORDS_UP}`, BAR, 4, RACE),
      clang: beat(FIRE, 16),
      basses: chordLine(`${TOWN_CHORDS} ${TOWN_CHORDS_UP}`, BASS, 2),
      pound: chordLine(`${TOWN_CHORDS} ${TOWN_CHORDS_UP}`, PUMP, 3),
      timpani: timp(`${TOWN_CHORDS} ${TOWN_CHORDS_UP}`, T_DRIVE),
      taiko: beat(TAIKO, 16),
      taikoHigh: beat(TAIKO_HI, 16),
      snare: [...snares(8), ...snares(8)],
      bassDrum: beat(KICK, 16),
      crash: crashes(16, 8),
    }, 16),

    // THE BUCKET CHAIN: the cell passed up the strings a half step a bar, the
    // bell faster and faster; a held G; half a bar of nothing.
    C: tight('C', {
      cellos: stopAt(CHAIN_LOW),
      violas: stopAt([...transpose(CHAIN_HIGH, -12).slice(0, 7 * BAR), ...tune('D4 - - - - - - - |')]),
      violins: stopAt(CHAIN_HIGH),
      horns: stopAt(fit(sustained(LADDER_CHORDS, BAR, 0, 3), 'horns')),
      trombones: stopAt(fit(sustained(LADDER_CHORDS, BAR, 1, 3), 'trombone')),
      tuba: stopAt(sustained(LADDER_CHORDS, BAR, 0, 1)),
      trumpets: stopAt([...rest(4), ...sustained('Em Fm G G', BAR, 2, 4)]),
      violinsTrem: stopAt(sustained(LADDER_CHORDS, BAR, 1, 5)),
      basses: stopAt(chordLine(LADDER_CHORDS, BASS, 2)),
      bell: stopAt([...ring('G5', FIRE, 4), ...ring('G5', FIRE_8THS, 2), ...ring('G5', FIRE_16THS, 2)]),
      clang: stopAt([...beat(FIRE, 4), ...beat(FIRE_8THS, 2), ...beat(FIRE_16THS, 2)]),
      timpani: stopAt([...timp('Cm Dbm Dm Ebm Em Fm', T_GALLOP), ...timp('G G', T_ROLL)]),
      taiko: stopAt(beat(TAIKO, 8)),
      roll: stopAt([...rest(4), ...beat(SNARE_BUILD, 2), ...beat(SNARE_ROLL, 2)]),
      swell: swellInto(8, BAR - 8),
    }, 8),

    // THE DROP (phase 2): gong, braam, its tune on every seat and a choir, the
    // bell clanging; then the horns call and the trumpets answer; a held G;
    // one empty bar.
    D: tight('D', {
      gong: [...once(hits('x'), 16), ...once(hits('x'), 8)],
      impact: [...once(hits('x'), 8), ...once(hits('x'), 8), ...once(hits('x'), 6), ...once(hits('x'), 2)],
      braam: [...held('C2', 2 * BAR), ...rest(14), ...rest(6), ...held('G2', BAR), ...rest(1)],
      braamLow: [...held('C1', 2 * BAR), ...rest(14), ...rest(6), ...held('G1', BAR), ...rest(1)],
      trumpets: dropLine(ENGINE, CALLS_TRUMPETS),
      horns: dropLine(fit(transpose(ENGINE, -12), 'horns'), fit(CALLS_HORNS, 'horns')),
      trombones: dropLine(fit(transpose(ENGINE, -12), 'trombone'), seq(fit(transpose(CALLS_HORNS, -12), 'trombone').slice(0, 6 * BAR), held('G2', BAR), rest(1))),
      tuba: dropLine(transpose(ENGINE, -24), seq(rest(6), held('G1', 2 * BAR))),
      cellos: dropLine(transpose(ENGINE, -12), seq(rest(6), held('B2', BAR), rest(1))),
      violas: dropLine(ENGINE, seq(rest(6), held('D4', BAR), rest(1))),
      violins: dropLine(ENGINE, seq(sustained('Cm Cm Ab Ab Bb Bb', BAR, 2, 5), held('F5', BAR), rest(1))),
      violinsHigh: dropLine(capAt(up(ENGINE, 12), 88), seq(rest(6), held('B5', BAR), rest(1))),
      flute: dropLine(capAt(up(ENGINE, 12), 93), seq(rest(6), held('G5', BAR), rest(1))),
      choir: dropLine(sustained(TUNE_CHORDS, BAR, 2, 4), seq(sustained('Cm Cm Ab Ab Bb Bb G', BAR, 1, 4), rest(1))),
      bell: dropLine(ring('G5', FIRE, 16), seq(ring('G5', FIRE, 6), ring('G5', ONE, 1), rest(1))),
      clang: dropLine(beat(FIRE, 16), seq(beat(FIRE, 6), hits(ONE), rest(1))),
      race: dropLine(arpeggio(TUNE_CHORDS, BAR, 4, RACE), seq(arpeggio('Cm Cm Ab Ab Bb Bb', BAR, 4, RACE), rest(2))),
      basses: dropLine(chordLine(TUNE_CHORDS, BASS, 2), seq(chordLine('Cm Cm Ab Ab Bb Bb', BASS, 2), held('G1', BAR), rest(1))),
      pound: dropLine(chordLine(TUNE_CHORDS, PUMP, 3), seq(chordLine('Cm Cm Ab Ab Bb Bb', PUMP, 3), rest(2))),
      timpani: dropLine(timp(TUNE_CHORDS, T_GALLOP), seq(timp('Cm Cm Ab Ab Bb Bb', T_GALLOP), timp('G', T_ROLL), rest(1))),
      taiko: dropLine(beat(TAIKO, 16), seq(beat(TAIKO, 6), hits(ONE), rest(1))),
      taikoHigh: dropLine(beat(TAIKO_HI, 16), seq(beat(TAIKO_HI, 6), rest(2))),
      snare: dropLine(seq(snares(8), snares(8)), seq(beat(SNARE, 5), hits(SNARE_FILL), rest(2))),
      roll: dropLine(rest(16), seq(rest(6), beat(SNARE_ROLL, 1), rest(1))),
      bassDrum: dropLine(beat(KICK, 16), seq(beat(KICK, 6), hits(ONE), rest(1))),
      crash: dropLine(crashes(16, 4), seq(once(hits(CRASH), 6), once(hits(CRASH), 2))),
      swell: dropLine(rest(16), seq(rest(3), swellInto(3), rest(2))),
    }, 24),

    // THE TURN, out of breath: no drums, no bass. The music box alone with
    // its gap, and no bell; "Footprints Fill In" on a solo violin; a deep
    // gust and one tired bell.
    E: tight('E', {
      box: [...transpose(BOX_SLOW, 12), ...rest(8)],
      comb: [...transpose(BOX_SLOW, 24), ...rest(8)],
      soloViolin: [...rest(4), ...FOOTPRINTS, ...rest(2)],
      harp: [...rest(4), ...arpeggio(E_CHORDS.split(' ').slice(4).join(' '), BAR, 3, HARP)],
      choir: [...rest(2), ...sustained('Ab Ab Cm Cm Ab Fm Eb Eb G G', BAR, 1, 4)],
      hornsSoft: [...rest(6), ...sustained('Ab Fm Eb Eb G G', BAR, 0, 3)],
      wheeze: gusts(12, [[0, 0, 'G3'], [3, 8, 'G#3'], [10, 0, 'G3']]),
      bellFar: stabs(12, [[10, 8, 'G5']], 1),
      timpani: [...rest(10), ...timp('G G', T_HEART)],
    }, 12),

    // It gets up: its tune in C# minor on cellos and horns; the pump and the
    // bell come back.
    F: tight('F', {
      cellos: transpose(bars(ENGINE_UP, 0, 8), -12),
      horns: fit(transpose(bars(ENGINE_UP, 0, 8), -12), 'horns'),
      trombones: [...rest(4), ...fit(transpose(bars(ENGINE_UP, 4, 8), -12), 'trombone')],
      trumpets: [...rest(4), ...bars(ENGINE_UP, 4, 8)],
      violinsTrem: sustained(F_CHORDS, BAR, 0, 5),
      bell: [...ring('G#5', FIRE_HALF, 4), ...ring('G#5', FIRE, 4)],
      clang: [...rest(2), ...beat(FIRE_HALF, 2), ...beat(FIRE, 4)],
      basses: chordLine(F_CHORDS, BASS, 2),
      pound: [...rest(2), ...chordLine(F_CHORDS.split(' ').slice(2).join(' '), PUMP, 3)],
      timpani: timp(F_CHORDS, T_DRIVE),
      taiko: [...rest(2), ...beat(TAIKO, 6)],
      bassDrum: beat(KICK, 8),
      roll: [...rest(4), ...beat(SNARE_BUILD, 3), ...hits(SNARE_ROLL)],
      swell: swellInto(8),
    }, 8),

    // THE CLIMB (ALL HANDS): its tune in C# minor on everything, the bell on
    // G#, and in every breath the whole crew shouts the cell back.
    G: tight('G', {
      gong: [...once(hits('x'), 8), ...once(hits('x'), 8)],
      impact: [...once(hits('x'), 8), ...once(hits('x'), 8)],
      braam: [...held('C#2', BAR), ...rest(7), ...held('C#2', BAR), ...rest(7)],
      trumpets: breath(ENGINE_UP),
      violins: breath(ENGINE_UP),
      violinsHigh: breath(capAt(up(ENGINE_UP, 12), 88)),
      violas: breath(ENGINE_UP),
      flute: breath(capAt(up(ENGINE_UP, 12), 93)),
      horns: breath(fit(transpose(ENGINE_UP, -12), 'horns')),
      trombones: breath(fit(transpose(ENGINE_UP, -12), 'trombone')),
      tuba: breath(transpose(ENGINE_UP, -24)),
      cellos: breath(transpose(ENGINE_UP, -12)),
      // All hands: every horn, the trumpets an octave up, the choir.
      answer: fit(transpose(ALL_HANDS, -12), 'horns'),
      answerHigh: ALL_HANDS,
      crew: ALL_HANDS,
      choir: breath(sustained(CLIMB_CHORDS, BAR, 2, 4)),
      bell: breath(ring('G#5', FIRE, 16)),
      clang: breath(beat(FIRE, 16)),
      race: breath(arpeggio(CLIMB_CHORDS, BAR, 4, RACE)),
      basses: breath(chordLine(CLIMB_CHORDS, BASS, 2)),
      pound: breath(chordLine(CLIMB_CHORDS, PUMP, 3)),
      timpani: breath(timp(CLIMB_CHORDS, T_GALLOP)),
      taiko: breath(beat(TAIKO, 16)),
      taikoHigh: breath(beat(TAIKO_HI, 16)),
      snare: breath([...snares(8), ...snares(8)]),
      bassDrum: breath(beat(KICK, 16)),
      crash: crashes(16, 4),
      swell: [...swellInto(8), ...rest(8)],
    }, 16),

    // Home: down C#m, C, B, Bb to G; the music box says its cell once more
    // and the bell rings the gap; round to A.
    H: tight('H', {
      cellos: [...transpose(HOME, -12), ...rest(2)],
      horns: [...fit(transpose(HOME, -12), 'horns'), ...rest(2)],
      trumpets: [...HOME, ...rest(2)],
      trombones: [...fit(transpose(HOME, -24), 'trombone'), ...rest(2)],
      tuba: [...chordLine('C#m C B Bb', ROOTS, 2), ...held('G2', 2 * BAR)],
      box: [...rest(4), ...transpose(HOME_CELL, 12)],
      comb: [...rest(4), ...transpose(HOME_CELL, 24)],
      bell: [...ring('G#5', FIRE, 1), ...ring('G5', FIRE, 3), ...rest(1), ...stabs(1, [[0, 0, 'G5'], [0, 6, 'G5'], [0, 12, 'G5']], 1)],
      clang: [...beat(FIRE, 4), ...rest(1), ...hits('x.....x.....x...')],
      lowTrem: sustained(H_CHORDS, BAR, 0, 2),
      basses: [...chordLine('C#m C B Bb', BASS, 2), ...rest(2)],
      pound: [...chordLine('C#m C B Bb G G', PUMP, 3)],
      timpani: [...timp('C#m C B Bb', T_DRIVE), ...timp('G G', T_ROLL)],
      taiko: beat(TAIKO, 6),
      roll: [...rest(4), ...beat(SNARE_BUILD, 1), ...hits(SNARE_ROLL)],
      swell: swellInto(6),
    }, 6),
  },

  order: ['intro', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
  loopFrom: 1,
};
