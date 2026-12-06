import { melody, hits, repeat, arpeggio, chordLine, sustained, transpose } from '../../audio/notation.js';
import { ORCHESTRA, timp as timpAll, held } from './parts/usurper.js';
import { SAMPLE_SETS } from '../../audio/sampleSets.js';
import { ASH_HOOK } from './parts/chapter6.js';

// "Last of the Herd" (draft, 22 November 2026): THE HEATH HART's song, the
// mini-boss at Hearth's gate on the Ash Road. A huge old red stag, the last
// of the herd that grazed the heath before the fire, with embers still in
// his antlers. Proud, very old, grieving, not wicked. Toby Fox's way of
// doing a boss: his own call and his own tune woven through every section,
// the area's tune pulled into the fight, a quiet turn in the middle, and
// home before the loop. All real recorded instruments.
//
// HIS CALL (2 bars): a hunting horn's call, all open fifths and fourths,
// A D, up to A. It opens the song alone, far off, and nothing answers it.
// Every phrase of his tune leaves a gap for an answer; through the fight the
// horns put the call's first two notes (a fourth, rising) into those gaps,
// like the herd calling back. In the quiet turn the call goes out again and
// the gaps stay empty. In the climb the whole brass answers him at once.
//
// HIS TUNE (16 bars, D minor): it starts on the call's fourth (D, down to A,
// up to D) and climbs the chapter's ember cell, D E F A, then Bb falling to
// A: the chapter's sigh. The answer lifts through a G major chord (the
// Dorian B natural, the one proud borrowed chord: the stag standing up) and
// straight back into G minor (grief). The second half reaches a fourth
// higher, to G, and comes down home through C#. Trumpets and violins at
// pitch, horns and trombones an octave under, tuba two, a choir.
//
// THE SECOND THEME is the area's hook ("Footprints Fill In", ashTheme.js),
// the ember cell's waltz: already six eighths to a bar, so it drops into
// 6/8 note for note, moved from F# minor to D minor. Violins and flute; then
// trumpets with a high descant like a pipe over the heather.
//
// THE TURN (about 60% in): the gallop stops. The call goes out on one far
// horn in F major, echoes off the hills, and the answer never comes. A solo
// violin sings his tune at half speed in F major, the ember cell with its
// sigh still in it (Db falling to C, the flat sixth: the one dark chord),
// over a harp. Then he gets up: his tune in Eb minor, a semitone higher,
// and the climb, where the brass answers every call.
//
// D minor, G major (IV) the borrowed colour, F major for the turn and Eb
// minor for the climb. 6/8 at 98 to the dotted quarter, a gallop: one step a
// 16th, twelve to a bar (a bar is about 1.22 seconds). The intro plays once
// (8 bars); then it loops from A, 106 bars, about 2m10s:
//
//   intro   8 bars  0:00  the call alone, far off, unanswered; then the
//                         gallop on the low strings, the drums
//   A      16 bars  0:10  HIS TUNE on horns and cellos, then trumpets and
//                         the full gallop; the herd's answer in the gaps
//   B      16 bars  0:29  THE AREA'S HOOK in 6/8 on violins and flute, then
//                         on trumpets with a high descant
//   C       8 bars  0:49  the build: the call's fourth climbing a step a
//                         bar over a snare roll; stops dead
//   D      24 bars  0:59  THE DROP (kindled, and his finale's slam): gong,
//                         braam, his tune on every seat and a choir; then
//                         call and answer, horns to trumpets; a held A, and
//                         one empty bar
//   E      12 bars  1:28  THE TURN: no drums; the far horn's call, no
//                         answer; his tune at half speed on a solo violin
//   F       8 bars  1:43  he gets up: his tune in Eb minor, a semitone up
//   G      16 bars  1:53  THE CLIMB (his last stand): his tune in Eb minor
//                         on everything; the whole brass answers each call
//   H       6 bars  2:12  home: down Eb, B, Bb to A, the call low, round to A
//
// D is about 29.4 seconds long so that in his finale it runs from the slam
// to the last stand, and its empty last bar is the breath before the climb.

const BAR = 12;
const tune = (text) => melody(text, 2);   // each token an 8th: 6 to a bar
const rest = (bars) => Array(bars * BAR).fill('.');
const tight = (name, section, bars) => {
  for (const [track, steps] of Object.entries(section)) {
    if (steps.length !== bars * BAR) throw new Error(`Last of the Herd ${name}: '${track}' is ${steps.length} steps, not ${bars} bars`);
  }
  return section;
};
const once = (pattern, bars) => [...pattern, ...Array(bars * BAR - pattern.length).fill('.')];
// Everything after the first `keep` steps of the last bar goes quiet.
const stopAt = (steps, keep = 6) => [...steps.slice(0, steps.length - BAR + keep), ...Array(BAR - keep).fill('.')];
// The cymbal swell is loudest 3.18 seconds in: about 31 steps here.
const SWELL_STEPS = 31;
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
// The same track, laid end to end with a gap: [a, rest(n), b ...].
const seq = (...parts) => parts.flat();

// --- Harmony, a bar each ---
const TUNE_CHORDS = 'Dm Dm Bb F Bb G Gm A Dm Dm Bb F G Gm A Dm';
const TUNE_CHORDS_8 = 'Dm Dm Bb F Bb G Gm A';
const ASH_CHORDS = 'Dm Bb Gm F Dm Bb Gm A';
const ASH_CHORDS_16 = `${ASH_CHORDS} ${ASH_CHORDS}`;
const C_CHORDS = 'Dm Eb F G Bb C A A';
const CALLS_CHORDS = 'Dm Dm C C Bb Bb A A';
const D_CHORDS = `${TUNE_CHORDS} ${CALLS_CHORDS}`;
const E_CHORDS = 'F F F F F F Dm C F Am Db C';
const up1 = 'Ebm Ebm B F# B Ab Abm Bb Ebm Ebm B F# Ab Abm Bb Ebm';
const F_CHORDS = up1.split(' ').slice(0, 8).join(' ');
const G_CHORDS = up1;
const H_CHORDS = 'Ebm B Bb A A A';

// --- HIS CALL: A, D, up to A (2 bars) ---
const CALL = tune(`. . . A3 - D4 | A4 - - - - . |`);
// The herd's answer: the call's first two notes, a fourth rising, in the
// gap at the end of each of his phrases (bars 4, 8, 12 and 16).
const ANSWERS = tune(`
  . . . . . . | . . . . . . | . . . . . . | . . . C4 - F4 |
  . . . . . . | . . . . . . | . . . . . . | . . . E4 - A4 |
  . . . . . . | . . . . . . | . . . . . . | . . . C4 - F4 |
  . . . . . . | . . . . . . | . . . . . . | . . . A3 - D4 |
`);

// --- HIS TUNE (16 bars) ---
const HART = tune(`
  D4 - A3 D4 - E4 | F4 - - A4 - - | Bb4 - - A4 - - | A4 - - - - . |
  D5 - C5 Bb4 - A4 | B4 - - G4 - - | Bb4 - - A4 - G4 | E4 - - - - . |
  D4 - A3 D4 - E4 | F4 - - A4 - - | D5 - - - C5 Bb4 | A4 - - C5 - - |
  D5 - - G5 - - | F5 - E5 D5 - Bb4 | A4 - - C#5 - E5 | D5 - - - - . |
`);
const HART8 = HART.slice(0, 8 * BAR);

// --- The area's hook, in D minor (8 bars) ---
const ASH = transpose(tune(ASH_HOOK), -4);
// A long descant over its second time, high, like a pipe over the heather.
const DESCANT = tune(`
  A5 - - - - - | F5 - - - - - | G5 - - - - - | A5 - - - - - |
  A5 - - - - - | D6 - - - C6 - | Bb5 - - - - - | A5 - - - - . |
`);

// --- The build: the call's fourth, a step higher every bar ---
const BUILD = tune(`
  D4 - - A3 - D4 | Eb4 - - Bb3 - Eb4 | F4 - - C4 - F4 | G4 - - D4 - G4 |
  Bb4 - - F4 - Bb4 | C5 - - G4 - C5 | E5 - - A4 - C#5 | E5 - - - - - |
`);

// --- The drop's second half: call and answer, then a held A, then nothing ---
const CALLS_HORNS = tune(`
  . . . A3 - D4 | A4 - - - - . | . . . . . . | . . . . . . |
  . . . F3 - Bb3 | F4 - - - - . | . . . . . . | . . . . . . |
`);
const CALLS_TRUMPETS = tune(`
  . . . . . . | . . . . . . | . . . G4 - C5 | G5 - - - - . |
  . . . . . . | . . . . . . | A4 - C#5 E5 - - | - - - - - . |
`);
const HELD_A = (note) => [...rest(6), ...held(note, BAR + 6), ...rest(1)].slice(0, 8 * BAR);
// The drop's 24 bars, the tune then the calls; the last bar left empty.
const dropLine = (tuneLine, callLine) => stopAt([...tuneLine, ...callLine], 0);

// --- THE TURN, in F major ---
const FAR_CALL = tune(`. . . C4 - F4 | C5 - - - - . | . . . . . . | . . . . . . |`);
// His tune at half speed, in F major, the ember cell with its flat sixth.
const TENDER = tune(`
  F4 - - - - - | - - C4 - - - | F4 - - - - - | - - G4 - - - |
  A4 - - - - - | - - - C5 - - | Db5 - - - - - | C5 - - - - . |
`);

// --- The climb, in Eb minor ---
const HART_UP = up(HART, 1);
const ANSWERS_UP = up(ANSWERS, 1);
// The climb's stopdown: the last half of bar 8 goes quiet before bar 9's gong.
const breath = (steps) => steps.map((n, i) => (i >= 8 * BAR - 4 && i < 8 * BAR ? '.' : n));

// --- Home: down Eb, B, Bb, A; the call low, unanswered, on A ---
const HOME = tune(`
  Bb4 - - Gb4 - Eb4 | F#4 - - D#4 - B3 | Bb3 - - D4 - F4 | E4 - - C#4 - A3 |
  . . . A3 - D4 | A4 - - - - . |
`);

// --- The gallop and the low strings ---
const RIFF = [0, '.', 0, 0, 0, '.', 0, '.', 0, 0, 7, '.'];
const POUND = [0, '.', 7, '.', 'third', '.', 0, '.', 7, '.', 12, '.'];
const ROOTS = [0, '-', '-', '-', '-', '-', 7, '-', '-', '-', '-', '-'];
const RACE = [12, 7, 'third', 7, 0, 7, 12, 7, 'tenth', 12, 7, 'third'];
const HARP = [0, '-', 7, '-', 12, '-', 'tenth', '-', 12, '-', 7, '-'];
const STAB = [0, '.', '.', '.', 0, '.', 0, '.', '.', '.', '.', '.'];
const T_DRIVE = [0, '.', '.', '.', '.', '.', 0, '.', '.', -5, '.', '.'];
const T_GALLOP = [0, '.', 0, 0, '.', '.', 0, '.', 0, 0, '.', '.'];
const T_HEART = [0, '.', '.', 0, '.', '.', '.', '.', '.', '.', '.', '.'];
const T_ROLL = Array(BAR).fill(0);

// --- Drums, a bar each ---
const TAIKO = 'x.....x..x..';
const TAIKO_HI = '...x.x....xx';
const GALLOP = 'x.xx..x.xx..';
const SNARE = '......x.....';
const SNARE_FILL = '......x.xxxx';
const SNARE_BUILD = 'x.x.x.x.x.x.';
const SNARE_ROLL = 'xxxxxxxxxxxx';
const KICK = 'x........x..';
const CRASH = 'x...........';
const CRACKLE = ['x.xx..x.x.x.', '.x.x.xx..xx.'];
const crackle = (bars) => Array.from({ length: bars }, (_, i) => hits(CRACKLE[i % 2])).flat();
const snares = (bars) => [...beat(SNARE, bars - 1), ...hits(SNARE_FILL)];
const crashes = (bars, every) => Array.from({ length: bars / every }, () => once(hits(CRASH), every)).flat();

export const HEATH_HART_THEME = {
  title: 'Last of the Herd',
  bpm: 98,
  stepsPerBeat: 6,
  volume: 0.89,

  instruments: {
    ...ORCHESTRA,
    pound: { ...ORCHESTRA.pound, volume: 0.36 },
    basses: { ...ORCHESTRA.basses, volume: 0.44 },
    race: { ...ORCHESTRA.race, volume: 0.18 },
    impact: { ...ORCHESTRA.impact, volume: 0.55 },
    gong: { ...ORCHESTRA.gong, volume: 0.45 },
    braam: { ...ORCHESTRA.braam, volume: 0.6 },
    braamLow: { ...ORCHESTRA.braamLow, volume: 0.55 },
    crash: { ...ORCHESTRA.crash, volume: 0.3 },
    taiko: { ...ORCHESTRA.taiko, volume: 0.48 },
    taikoHigh: { ...ORCHESTRA.taikoHigh, volume: 0.3 },
    timpani: { ...ORCHESTRA.timpani, volume: 0.55 },
    trumpets: { ...ORCHESTRA.trumpets, volume: 0.36 },
    horns: { ...ORCHESTRA.horns, volume: 0.46 },
    trombones: { ...ORCHESTRA.trombones, volume: 0.4 },
    tuba: { ...ORCHESTRA.tuba, volume: 0.4 },
    cellos: { ...ORCHESTRA.cellos, volume: 0.36 },
    violins: { ...ORCHESTRA.violins, volume: 0.32 },
    violinsHigh: { ...ORCHESTRA.violinsHigh, volume: 0.24 },
    violas: { sample: 'violas', volume: 0.22, attack: 0.03, release: 0.3, reverb: 0.4, pan: 0.2, humanize: { time: 0.006, volume: 0.08 } },
    flute: { sample: 'flute', volume: 0.22, attack: 0.03, release: 0.3, reverb: 0.45, pan: 0.25, humanize: { time: 0.006, volume: 0.08 } },
    choir: { sample: 'choir', volume: 0.24, attack: 0.25, release: 0.8, reverb: 0.6 },
    // The herd's answer: horns over on the other side, further back.
    answer: { sample: 'horns', volume: 0.4, release: 0.4, reverb: 0.55, pan: 0.35, humanize: { time: 0.008, volume: 0.08 } },
    answerHigh: { sample: 'trumpet', volume: 0.3, release: 0.3, reverb: 0.5, pan: 0.35, humanize: { time: 0.008, volume: 0.08 } },
    // His call, far off over the heath, coming back off the hills.
    farHorn: { sample: 'hornsSoft', volume: 0.32, attack: 0.12, release: 0.9, reverb: 0.75, pan: -0.15, muffle: 2400, echo: { time: 0.62, feedback: 0.34, mix: 0.32 } },
    soloViolin: { sample: 'soloViolin', volume: 0.42, attack: 0.12, release: 0.8, reverb: 0.55, pan: 0.15, humanize: { time: 0.014, volume: 0.1 } },
    harp: { sample: 'harp', volume: 0.2, ring: true, reverb: 0.5, pan: -0.2, humanize: { time: 0.01, volume: 0.12 } },
    lowTrem: { sample: 'cellosTrem', volume: 0.22, attack: 0.5, release: 0.6, reverb: 0.4, pan: -0.2 },
    violinsTrem: { sample: 'violinsTrem', volume: 0.14, attack: 0.5, release: 0.8, reverb: 0.5, pan: 0.25 },
    // Hooves: low toms in the gallop.
    hooves: { sample: 'tom', drum: 'sample', volume: 0.26, ring: true, reverb: 0.25, pan: -0.15, humanize: { time: 0.005, volume: 0.2 } },
    crackle: { sample: 'shaker', drum: 'sample', volume: 0.15, ring: true, reverb: 0.2, pan: 0.3, humanize: { time: 0.006, volume: 0.45 } },
    kick: { sample: 'concertBassDrum', drum: 'sample', volume: 0.55, ring: true, reverb: 0.3 },
    wind: { sample: 'cymbalSwell', volume: 0.2, release: 0.3, reverb: 0.5, muffle: 1600 },
  },

  sections: {
    // The call alone, far off, unanswered; then the gallop comes up out of the ash.
    intro: tight('intro', {
      farHorn: once(CALL, 8),
      lowTrem: [...sustained('Dm Dm Dm Dm', BAR, 0, 2), ...rest(4)],
      crackle: crackle(8),
      wind: [...swellInto(3), ...rest(5)],
      timpani: [...rest(2), ...timp('Dm Dm', T_HEART), ...rest(4)],
      basses: [...rest(4), ...chordLine('Dm Dm Dm A', RIFF, 2)],
      pound: [...rest(6), ...chordLine('Dm A', POUND, 3)],
      hooves: [...rest(5), ...beat(GALLOP, 3)],
      taiko: [...rest(6), ...beat(TAIKO, 2)],
      swell: swellInto(8),
    }, 8),

    // HIS TUNE on horns and cellos, then the trumpets take it with the full gallop.
    A: tight('A', {
      cellos: HART,
      horns: fit(transpose(HART8, -12), 'horns').concat(fit(transpose(HART.slice(8 * BAR), -12), 'horns')),
      trombones: [...rest(8), ...fit(transpose(HART.slice(8 * BAR), -12), 'trombone')],
      tuba: [...rest(8), ...transpose(HART.slice(8 * BAR), -24)],
      trumpets: [...rest(8), ...HART.slice(8 * BAR)],
      violas: [...rest(8), ...HART.slice(8 * BAR)],
      answer: fit(ANSWERS, 'horns'),
      basses: chordLine(TUNE_CHORDS, RIFF, 2),
      pound: chordLine(TUNE_CHORDS, POUND, 3),
      timpani: [...timp(TUNE_CHORDS_8, T_DRIVE), ...timp(TUNE_CHORDS.split(' ').slice(8).join(' '), T_GALLOP)],
      taiko: beat(TAIKO, 16),
      taikoHigh: [...rest(8), ...beat(TAIKO_HI, 8)],
      hooves: beat(GALLOP, 16),
      snare: [...rest(8), ...snares(8)],
      kick: beat(KICK, 16),
      crackle: crackle(16),
      crash: crashes(16, 8),
    }, 16),

    // THE AREA'S HOOK in 6/8: violins and flute, then trumpets and a high descant.
    B: tight('B', {
      violins: [...up(ASH, 12), ...ASH],
      flute: [...up(ASH, 12), ...rest(8)],
      violas: [...ASH, ...transpose(ASH, -12)],
      cellos: [...rest(8), ...transpose(ASH, -12)],
      trumpets: [...rest(8), ...ASH],
      violinsHigh: [...rest(8), ...DESCANT],
      horns: chordLine(ASH_CHORDS_16, STAB, 2),
      trombones: chordLine(ASH_CHORDS_16, STAB.map((p) => (p === 0 ? 7 : p)), 2),
      answer: [...rest(2), ...fit(transpose(CALL, -12), 'horns'), ...rest(4), ...rest(2), ...fit(transpose(CALL, -12), 'horns'), ...rest(4)],
      race: arpeggio(ASH_CHORDS_16, BAR, 4, RACE),
      basses: chordLine(ASH_CHORDS_16, RIFF, 2),
      pound: chordLine(ASH_CHORDS_16, POUND, 3),
      timpani: timp(ASH_CHORDS_16, T_DRIVE),
      taiko: beat(TAIKO, 16),
      taikoHigh: beat(TAIKO_HI, 16),
      hooves: beat(GALLOP, 16),
      snare: [...snares(8), ...snares(8)],
      kick: beat(KICK, 16),
      crackle: crackle(16),
      crash: crashes(16, 8),
    }, 16),

    // The build: the call's fourth a step higher each bar; stops dead.
    C: tight('C', {
      horns: stopAt(fit(transpose(BUILD, -12), 'horns')),
      trombones: stopAt(fit(transpose(BUILD, -12), 'trombone')),
      tuba: stopAt(transpose(BUILD, -24)),
      trumpets: stopAt([...rest(4), ...BUILD.slice(4 * BAR)]),
      cellos: stopAt(BUILD),
      violinsTrem: stopAt(sustained(C_CHORDS, BAR, 0, 5)),
      lowTrem: stopAt(sustained(C_CHORDS, BAR, 0, 2)),
      basses: stopAt(chordLine(C_CHORDS, ROOTS, 2)),
      timpani: stopAt([...timp(C_CHORDS.split(' ').slice(0, 6).join(' '), T_GALLOP), ...timp('A A', T_ROLL)]),
      taiko: stopAt(beat(TAIKO, 8)),
      hooves: stopAt(beat(GALLOP, 8)),
      roll: stopAt([...rest(4), ...beat(SNARE_BUILD, 2), ...beat(SNARE_ROLL, 2)]),
      crackle: stopAt(crackle(8)),
      swell: swellInto(8, BAR - 6),
    }, 8),

    // THE DROP: gong, braam, his tune on every seat and a choir; then call
    // and answer, horns to trumpets; a held A; one empty bar.
    D: tight('D', {
      gong: [...once(hits('x'), 16), ...once(hits('x'), 8)],
      impact: [...once(hits('x'), 8), ...once(hits('x'), 8), ...once(hits('x'), 6), ...once(hits('x'), 2)],
      braam: [...held('D2', 2 * BAR), ...rest(14), ...rest(6), ...held('A2', BAR), ...rest(1)],
      braamLow: [...held('D1', 2 * BAR), ...rest(14), ...rest(6), ...held('A1', BAR), ...rest(1)],
      trumpets: dropLine(HART, CALLS_TRUMPETS),
      horns: dropLine(fit(transpose(HART, -12), 'horns'), fit(CALLS_HORNS, 'horns')),
      trombones: dropLine(fit(transpose(HART, -12), 'trombone'), seq(fit(transpose(CALLS_HORNS, -12), 'trombone').slice(0, 6 * BAR), HELD_A('A2').slice(6 * BAR))),
      tuba: dropLine(transpose(HART, -24), seq(rest(6), held('A1', 2 * BAR))),
      cellos: dropLine(transpose(HART, -12), seq(rest(6), held('C#3', BAR), rest(1))),
      violas: dropLine(HART, seq(rest(6), held('E4', BAR), rest(1))),
      violins: dropLine(HART, seq(sustained('Dm Dm C C Bb Bb', BAR, 2, 5), held('E5', BAR), rest(1))),
      violinsHigh: dropLine(capAt(up(HART, 12), 88), seq(rest(6), held('A5', BAR), rest(1))),
      flute: dropLine(capAt(up(HART, 12), 93), seq(rest(6), held('A5', BAR), rest(1))),
      answer: dropLine(fit(ANSWERS, 'horns'), rest(8)),
      choir: dropLine(sustained(TUNE_CHORDS, BAR, 2, 4), seq(sustained('Dm Dm C C Bb Bb A', BAR, 1, 4), rest(1))),
      race: dropLine(arpeggio(TUNE_CHORDS, BAR, 4, RACE), seq(arpeggio(CALLS_CHORDS.split(' ').slice(0, 6).join(' '), BAR, 4, RACE), rest(2))),
      basses: dropLine(chordLine(TUNE_CHORDS, RIFF, 2), seq(chordLine('Dm Dm C C Bb Bb', RIFF, 2), held('A1', BAR), rest(1))),
      pound: dropLine(chordLine(TUNE_CHORDS, POUND, 3), seq(chordLine('Dm Dm C C Bb Bb', POUND, 3), rest(2))),
      timpani: dropLine(timp(TUNE_CHORDS, T_GALLOP), seq(timp('Dm Dm C C Bb Bb', T_GALLOP), timp('A', T_ROLL), rest(1))),
      taiko: dropLine(beat(TAIKO, 16), seq(beat(TAIKO, 6), hits('x.....x.....'), rest(1))),
      taikoHigh: dropLine(beat(TAIKO_HI, 16), seq(beat(TAIKO_HI, 6), rest(2))),
      hooves: dropLine(beat(GALLOP, 16), seq(beat(GALLOP, 6), rest(2))),
      snare: dropLine(seq(snares(8), snares(8)), seq(beat(SNARE, 5), hits(SNARE_FILL), rest(2))),
      roll: dropLine(rest(16), seq(rest(6), beat(SNARE_ROLL, 1), rest(1))),
      kick: dropLine(beat(KICK, 16), seq(beat(KICK, 6), hits('x...........'), rest(1))),
      crackle: [...crackle(23), ...crackle(1)],
      crash: dropLine(crashes(16, 4), seq(once(hits(CRASH), 6), once(hits(CRASH), 2))),
      swell: dropLine(rest(16), seq(rest(3), swellInto(3), rest(2))),
    }, 24),

    // THE TURN: no drums. The call goes out on a far horn and nothing
    // answers; his tune at half speed on a solo violin, over a harp.
    E: tight('E', {
      farHorn: once(FAR_CALL, 12),
      lowTrem: sustained(E_CHORDS, BAR, 0, 2),
      harp: [...rest(4), ...arpeggio(E_CHORDS.split(' ').slice(4).join(' '), BAR, 3, HARP)],
      soloViolin: [...rest(4), ...TENDER],
      choir: [...rest(6), ...sustained('Dm C F Am Db C', BAR, 1, 4)],
      hornsSoft: [...rest(8), ...sustained('F Am Db C', BAR, 0, 2)],
      timpani: [...rest(10), ...timp('Db C', T_HEART)],
      wind: [...swellInto(4), ...rest(4), ...swellInto(4)],
      crackle: [...rest(2), ...crackle(10)],
    }, 12),

    // He gets up: his tune in Eb minor, a semitone up, the gallop coming back.
    F: tight('F', {
      cellos: HART_UP.slice(0, 8 * BAR),
      horns: fit(transpose(HART_UP.slice(0, 8 * BAR), -12), 'horns'),
      trombones: [...rest(4), ...fit(transpose(HART_UP.slice(4 * BAR, 8 * BAR), -12), 'trombone')],
      tuba: transpose(HART_UP.slice(0, 8 * BAR), -24),
      trumpets: [...rest(4), ...HART_UP.slice(4 * BAR, 8 * BAR)],
      violinsTrem: sustained(F_CHORDS, BAR, 0, 5),
      basses: chordLine(F_CHORDS, RIFF, 2),
      pound: [...rest(2), ...chordLine(F_CHORDS.split(' ').slice(2).join(' '), POUND, 3)],
      timpani: timp(F_CHORDS, T_DRIVE),
      hooves: beat(GALLOP, 8),
      taiko: [...rest(2), ...beat(TAIKO, 6)],
      kick: beat(KICK, 8),
      roll: [...rest(4), ...beat(SNARE_BUILD, 3), ...hits(SNARE_ROLL)],
      crackle: crackle(8),
      swell: swellInto(8),
    }, 8),

    // THE CLIMB: his tune in Eb minor on everything, and at last the whole
    // brass answers each call.
    G: tight('G', {
      gong: [...once(hits('x'), 8), ...once(hits('x'), 8)],
      impact: [...once(hits('x'), 8), ...once(hits('x'), 8)],
      braam: [...held('Eb2', BAR), ...rest(7), ...held('Eb2', BAR), ...rest(7)],
      trumpets: breath(HART_UP),
      violins: breath(HART_UP),
      violinsHigh: breath(capAt(up(HART_UP, 12), 88)),
      violas: breath(HART_UP),
      flute: breath(capAt(up(HART_UP, 12), 93)),
      horns: breath(fit(transpose(HART_UP, -12), 'horns')),
      trombones: breath(fit(transpose(HART_UP, -12), 'trombone')),
      tuba: breath(transpose(HART_UP, -24)),
      cellos: breath(transpose(HART_UP, -12)),
      // The herd answers: every horn, and the trumpets an octave up.
      answer: fit(transpose(ANSWERS_UP, -12), 'horns'),
      answerHigh: ANSWERS_UP,
      choir: breath(sustained(G_CHORDS, BAR, 2, 4)),
      race: breath(arpeggio(G_CHORDS, BAR, 4, RACE)),
      basses: breath(chordLine(G_CHORDS, RIFF, 2)),
      pound: breath(chordLine(G_CHORDS, POUND, 3)),
      timpani: breath(timp(G_CHORDS, T_GALLOP)),
      taiko: breath(beat(TAIKO, 16)),
      taikoHigh: breath(beat(TAIKO_HI, 16)),
      hooves: breath(beat(GALLOP, 16)),
      snare: breath([...snares(8), ...snares(8)]),
      kick: breath(beat(KICK, 16)),
      crackle: crackle(16),
      crash: crashes(16, 4),
      swell: [...swellInto(8), ...rest(8)],
    }, 16),

    // Home: down Eb, B, Bb to A; the call low on the horns, round to A.
    H: tight('H', {
      cellos: HOME,
      horns: fit(transpose(HOME, -12), 'horns'),
      trombones: [...fit(transpose(HOME.slice(0, 4 * BAR), -12), 'trombone'), ...rest(2)],
      tuba: [...chordLine('Ebm B Bb A', ROOTS, 1), ...held('A1', 2 * BAR)],
      lowTrem: sustained(H_CHORDS, BAR, 0, 2),
      basses: chordLine(H_CHORDS, RIFF, 2),
      pound: [...chordLine('Ebm B Bb A', POUND, 3), ...rest(2)],
      timpani: [...timp('Ebm B Bb A', T_DRIVE), ...timp('A A', T_ROLL)],
      hooves: beat(GALLOP, 6),
      taiko: beat(TAIKO, 6),
      roll: [...rest(4), ...beat(SNARE_BUILD, 1), ...hits(SNARE_ROLL)],
      crackle: crackle(6),
      swell: swellInto(6),
    }, 6),
  },

  order: ['intro', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
  loopFrom: 1,
};
