import { melody, hits, repeat, arpeggio, chordLine, sustained, transpose } from '../../audio/notation.js';
import { ORCHESTRA, timp as timpAll, held } from './parts/usurper.js';
import { SAMPLE_SETS } from '../../audio/sampleSets.js';

// "A Hundred Springs" (draft, 23 November 2026): THE BARROW TORTOISE's song,
// chapter 6's midboss in the buried woods and fields. A very old tortoise
// that belonged to the buried farm, with the children's kitchen garden still
// growing on its back, the only green for miles. Ancient, slow, patient,
// kind, and very, very heavy. Toby Fox's way of doing a boss: its own tune
// woven through every section, the area's tune pulled into the fight, a
// quiet turn in the middle, and home before the loop. All real recorded
// instruments.
//
// ITS TUNE (8 bars, A minor): it opens with THE EMBER CELL (parts/chapter6.js)
// in A minor, slowly: E up to A, B, C, up to E, then F falling to E, the
// chapter's sigh. Its first four notes (5 1 2 3) are the same shape the
// area's hook opens with ("Green Under Grey", buriedWoodsTheme.js: A D E F#),
// so the tortoise's tune is the wood's own tune gone grey and slow. The
// answer lifts through a D major chord (the Dorian F#, the one borrowed
// colour: the green coming up) and comes home on A.
//
// IN FLOWER (the drop) the same tune moves up a third inside the same notes,
// into C major: the ember cell becomes 5 1 2 3, 5 6 5. The sigh is still
// there, still landing on the fifth, but now it sounds like a garden. Each
// half ends in a STAMP bar on Bb (the flat seventh): three tutti stamps, the
// shell coming down, and a short brass answer, then home to C.
//
// THE SECOND THEME is the area's hook itself, in its own D major (D is IV of
// A minor, the same borrowed chord): first on a muffled oboe, as if heard
// from under the ash, as the area song does it, then clear on flute and
// violins, over the tortoise's plod.
//
// THE TURN (about 60% in): the drums stop. Far off and muffled, a recorder
// plays the first half of its tune in F major, the way the farm children
// must have played it to it; it stops, asking. The cellos (the tortoise)
// play the answer, slowly, and in the last two bars the recorder comes back
// and plays it with them. Then it gets up: the tune in D minor on the low
// brass, and the climb, the tune in D major (the wood's own key) on
// everything, the stamps now on C.
//
// A minor, D major (IV) the borrowed colour, C major for the drop, F major
// for the turn, D major for the climb. 4/4 at 84 BPM, a heavy half-time plod
// with the garden growing in 16ths over it (one step a 16th; a bar is about
// 2.86 seconds). The intro plays once (4 bars); then it loops from A, 66
// bars, about 3m09s:
//
//   intro   4 bars  0:00  the ash: a drone, its slow heartbeat, a crackle;
//                         the tuba lifts the ember cell up out of the drift
//   A      16 bars  0:11  ITS TUNE on horns and cellos, the plod; then the
//                         trumpets and violins have it, the full kit
//   B       8 bars  0:57  THE AREA'S HOOK in D major: buried oboe, then
//                         flute and violins, clear
//   C       4 bars  1:20  the build: F G Ab Bb, the cell's opening climbing
//                         a chord a bar; stops dead
//   D      11 bars  1:31  THE DROP (in flower, and its finale's slam): gong,
//                         braam, the tune in C major on every seat, a choir;
//                         a stamp bar on Bb after each half; a held Bb and
//                         a breath
//   E       8 bars  2:02  THE TURN: no drums; the far recorder, the cellos'
//                         answer, the two of them together
//   F       4 bars  2:25  it gets up: the tune in D minor, low brass
//   G      11 bars  2:37  THE CLIMB (its shell's last slide): the tune in D
//                         major on everything; the stamps on C; a held C
//   H       4 bars  3:08  home: F, G, E; the ember cell low, round to A
//
// Its finale (btLastSpring) jumps to D 0.45 s after the stinger (whose C
// major chime leads straight into D's C major), and to G at 31.0 s. D's
// first STAMP bar (bar 5) ends at 14.7 s, just as the seed act turns (the
// act swell lands on bar 6); D's last bar holds Bb for two beats and then
// goes silent, so the jump to G comes out of half a second of nothing. G's
// stamp bar on C is under the last chime (lastTortoise, C G E C) at 43.3 s.

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const rest = (bars) => Array(bars * BAR).fill('.');
const tight = (name, section, bars) => {
  for (const [track, steps] of Object.entries(section)) {
    if (steps.length !== bars * BAR) throw new Error(`A Hundred Springs ${name}: '${track}' is ${steps.length} steps, not ${bars} bars`);
  }
  return section;
};
const once = (pattern, bars) => [...pattern, ...Array(bars * BAR - pattern.length).fill('.')];
// Everything after the first `keep` steps of the last bar goes quiet.
const stopAt = (steps, keep = 8) => [...steps.slice(0, steps.length - BAR + keep), ...Array(BAR - keep).fill('.')];
// The cymbal swell is loudest 3.18 seconds in: about 18 steps at 84 BPM.
const SWELL_STEPS = 18;
const swellInto = (bars, keep = 0) => {
  const len = Math.min(SWELL_STEPS, bars * BAR - keep);
  return [...Array(bars * BAR - keep - len).fill('.'), ...held(60, len), ...Array(keep).fill('.')];
};
const beat = (pattern, bars) => repeat(hits(pattern), bars);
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
const timp = (names, pattern) => timpAll(names, pattern).map((n) => (typeof n !== 'number' ? n : n > 55 ? n - 12 : n < 39 ? n + 12 : n));
const seq = (...parts) => parts.flat();
const bars = (steps, from, to) => steps.slice(from * BAR, to * BAR);
// The breath bar: a note held two beats, then nothing.
const breathOn = (note) => [...held(note, 8), ...Array(8).fill('.')];
const words = (chords, from, to) => chords.split(' ').slice(from, to).join(' ');

// --- Harmony, a bar each ---
const A_CHORDS = 'Am F Dm E Am D G Am';
const A_CHORDS_16 = `${A_CHORDS} ${A_CHORDS}`;
const B_CHORDS = 'D G Bm A Bm G A D';
const C_CHORDS = 'F G Ab Bb';
// In flower: the tune's two halves, each with its stamp bar, then a breath.
const D_CHORDS = 'C Em F G Bb C F G C Bb';      // (and the breath on Bb)
const E_CHORDS = 'F Am Bb C F Bb C F';
const F_CHORDS = 'Dm Bb Gm A';
const G_CHORDS = 'D F#m G A C D G A D C';       // (and a held C)
const H_CHORDS = 'F G E E';
const INTRO_CHORDS = 'Am Am Am Am';

// --- ITS TUNE, A minor (8 bars) ---
const TUNE = tune(`
  E4 - A4 - - - B4 C5 | E5 - - - F5 - E5 - | D5 - C5 B4 C5 - A4 - | B4 - - - - - . . |
  E4 - A4 - - - B4 C5 | E5 - - - F#5 - A5 - | G5 - - E5 D5 - C5 B4 | A4 - - - - - . . |
`);
// The ember cell, lifted out of the drift on the tuba (2 bars).
const LIFT = tune(`E2 - A2 - - - B2 C3 | E3 - - - F3 - E3 - |`);

// --- IN FLOWER: the same tune a third up inside the same notes, C major ---
const FLOWER = tune(`
  G4 - C5 - - - D5 E5 | G5 - - - A5 - G5 - | F5 - E5 D5 E5 - C5 - | D5 - - - - - . . |
  G4 - C5 - - - D5 E5 | G5 - - - A5 - C6 - | B5 - - G5 F5 - E5 D5 | C5 - - - - - . . |
`);
// The stamp bars on Bb: the brass answer between the stamps.
const STAMP_1 = tune(`F5 - - D5 - - Bb4 - |`);
const STAMP_2 = tune(`F5 - - D5 - - C5 D5 |`);
const BREATH_NOTE = tune(`F5 - - - . . . . |`);
// The drop's line: half, stamp, half, stamp, breath (11 bars).
const dropLine = (line, s1, s2, last) => seq(bars(line, 0, 4), s1, bars(line, 4, 8), s2, last);
const FLOWER_LINE = dropLine(FLOWER, STAMP_1, STAMP_2, BREATH_NOTE);

// --- THE AREA'S HOOK ("Green Under Grey"), D major, as the area song has it ---
const HOOK = tune(`
  A4 - D5 E5 F#5 - A5 - | - - G5 F#5 E5 - D5 - |
  A4 - D5 E5 F#5 - B5 - | - - A5 - - - . . |
  B4 - C#5 D5 F#5 - - - | G5 - - F#5 - - . . |
  E5 - F#5 G5 A5 - C#5 - | D5 - - - - - . . |
`);
// Long notes over its clear second half.
const HOOK_DESCANT = tune(`
  F#5 - - - - - - - | B5 - - - - - - - | D6 - - - - - C#6 - | D6 - - - - - . . |
`);

// --- The build: the cell's opening (5 1 2 3) on F, G, Ab, Bb ---
const BUILD = tune(`
  C4 - F4 - G4 - A4 - | D4 - G4 - A4 - B4 - | Eb4 - Ab4 - Bb4 - C5 - | F4 - Bb4 - C5 - D5 - |
`);

// --- THE TURN, F major: the children's half, the tortoise's answer ---
const TURN = up(FLOWER, -7);
const RECORDER = seq(bars(TURN, 0, 4), rest(2), up(bars(TURN, 6, 8), 12));
const ANSWER = seq(rest(4), bars(TURN, 4, 8));

// --- It gets up: the tune's first half in D minor ---
const RISE = up(bars(TUNE, 0, 4), 5);

// --- THE CLIMB, D major ---
const CLIMB = up(FLOWER, 2);
const CLIMB_LINE = dropLine(CLIMB, up(STAMP_1, 2), up(STAMP_2, 2), tune(`G5 - - - - - - - |`));
const CLIMB_DESCANT = tune(`
  A5 - - - - - - - | B5 - - - - - - - | D6 - - - - - - - | E6 - - - - - - - | E6 - - - - - - - |
  F#6 - - - - - - - | E6 - - - - - - - | D6 - - - C#6 - - - | D6 - - - - - - - | E6 - - - - - - - | G6 - - - - - - - |
`);

// --- Home: F, G, E; then the cell itself, low, round into A ---
const HOME = tune(`
  C5 - - A4 - - F4 - | D5 - - B4 - - G4 - | E4 - A4 - - - B4 C5 | E5 - - - F5 - E5 - |
`);

// --- The plod and the garden ---
const RIFF = [0, '-', '-', '.', '.', '.', 0, '-', 0, '-', '-', '.', 7, '.', 12, '.'];
const POUND = [0, '.', 0, 0, 12, '.', 0, '.', 0, '.', 0, 0, 7, '.', 12, '.'];
const ROOTS = [0, ...Array(BAR - 1).fill('-')];
// The garden growing: six notes going round in a bar of sixteen, so the
// vine never sits square on the plod.
const GROW = [0, 7, 12, 'tenth', 12, 7];
const HARP = [0, '-', 7, '-', 12, '-', 'tenth', '-', 14, '-', 'tenth', '-', 12, '-', 7, '-'];
const STAB = [0, '.', '.', '.', '.', '.', 0, '.', '.', '.', '.', '.', 0, '-', '-', '.'];
const T_TREAD = [0, '.', '.', '.', '.', '.', '.', '.', -5, '.', '.', '.', '.', '.', '.', '.'];
const T_DRIVE = [0, '.', '.', '.', '.', '.', 0, '.', 0, '.', '.', '.', -5, '.', 0, '.'];
const T_STAMP = [0, '.', '.', '.', '.', '.', 0, '.', '.', '.', '.', '.', 0, '.', '.', '.'];
const T_HEART = [0, '.', '.', 0, ...Array(12).fill('.')];
const T_ROLL = Array(BAR).fill(0);

// --- Drums, a bar each ---
const KICK = 'x.........x.....';
const SNARE = '........x.......';
const SNARE_FILL = '........x...xxxx';
const TAIKO = 'x......x..x.....';
const TAIKO_HI = '....x.......x.x.';
const STAMP = 'x.....x.....x...';
const SNARE_BUILD = 'x...x...x...x...';
const SNARE_RUN = 'x.x.x.x.x.x.x.x.';
const SNARE_ROLL = 'xxxxxxxxxxxxxxxx';
const CRASH = 'x...............';
const CRACKLE = ['x.x..x.xx.x..x.x', '.xx.x..x.x.xx..x'];
const crackle = (n) => Array.from({ length: n }, (_, i) => hits(CRACKLE[i % 2])).flat();
const snares = (n) => [...beat(SNARE, n - 1), ...hits(SNARE_FILL)];
const crashes = (n, every) => Array.from({ length: n / every }, () => once(hits(CRASH), every)).flat();
// The drums of a half and its stamp bar: the groove, then three stamps.
const halfAndStamp = (groove) => [...beat(groove, 4), ...hits(STAMP)];
const drumsDrop = (groove, last = rest(1)) => [...halfAndStamp(groove), ...halfAndStamp(groove), ...last];
// A chord pattern over the drop's ten bars (stamp bars stabbed), then the breath.
const dropChords = (chords, pattern, octave, breathNote) => {
  const list = chords.split(' ');
  const out = list.flatMap((name, i) => chordLine(name, (i === 4 || i === 9) ? STAB : pattern, octave));
  return [...out, ...(breathNote ? breathOn(breathNote) : rest(1))];
};

export const BARROW_TORTOISE_THEME = {
  title: 'A Hundred Springs',
  bpm: 84,
  stepsPerBeat: 4,
  volume: 0.85,

  instruments: {
    ...ORCHESTRA,
    pound: { ...ORCHESTRA.pound, volume: 0.32 },
    basses: { ...ORCHESTRA.basses, volume: 0.46 },
    impact: { ...ORCHESTRA.impact, volume: 0.6 },
    gong: { ...ORCHESTRA.gong, volume: 0.45 },
    braam: { ...ORCHESTRA.braam, volume: 0.6 },
    braamLow: { ...ORCHESTRA.braamLow, volume: 0.55 },
    crash: { ...ORCHESTRA.crash, volume: 0.3 },
    taiko: { ...ORCHESTRA.taiko, volume: 0.52 },
    taikoHigh: { ...ORCHESTRA.taikoHigh, volume: 0.28 },
    timpani: { ...ORCHESTRA.timpani, volume: 0.6 },
    trumpets: { ...ORCHESTRA.trumpets, volume: 0.36 },
    horns: { ...ORCHESTRA.horns, volume: 0.48 },
    trombones: { ...ORCHESTRA.trombones, volume: 0.4 },
    tuba: { ...ORCHESTRA.tuba, volume: 0.42 },
    cellos: { ...ORCHESTRA.cellos, volume: 0.38 },
    violins: { ...ORCHESTRA.violins, volume: 0.32 },
    violinsHigh: { ...ORCHESTRA.violinsHigh, volume: 0.22 },
    snare: { ...ORCHESTRA.snare, volume: 0.36 },
    violas: { sample: 'violas', volume: 0.22, attack: 0.03, release: 0.3, reverb: 0.4, pan: 0.2, humanize: { time: 0.006, volume: 0.08 } },
    flute: { sample: 'flute', volume: 0.22, attack: 0.03, release: 0.3, reverb: 0.45, pan: 0.25, humanize: { time: 0.006, volume: 0.08 } },
    choir: { sample: 'choir', volume: 0.24, attack: 0.3, release: 0.9, reverb: 0.6 },
    // The stamps: trombones and horns on the chord, short and heavy.
    stampLow: { sample: 'trombone', volume: 0.34, release: 0.25, reverb: 0.35, pan: -0.2, humanize: { time: 0.004, volume: 0.06 } },
    stampHigh: { sample: 'horns', volume: 0.36, release: 0.25, reverb: 0.4, pan: 0.2, humanize: { time: 0.004, volume: 0.06 } },
    // The garden growing: plucked violins going round, and a harp.
    garden: { sample: 'violinsPizz', volume: 0.2, ring: true, reverb: 0.35, pan: 0.3, humanize: { time: 0.005, volume: 0.15 } },
    harp: { sample: 'harp', volume: 0.2, ring: true, reverb: 0.5, pan: -0.2, humanize: { time: 0.01, volume: 0.12 } },
    // The area's hook, heard from under the ash.
    buried: { sample: 'oboe', volume: 0.24, attack: 0.1, release: 0.8, reverb: 0.7, pan: 0.1, muffle: 1300, humanize: { time: 0.012, volume: 0.1 } },
    // The children's recorder, far off, a hundred years back.
    recorder: { sample: 'recorder', volume: 0.3, attack: 0.05, release: 0.6, reverb: 0.7, pan: -0.15, muffle: 2600, echo: { time: 0.54, feedback: 0.3, mix: 0.3 }, humanize: { time: 0.016, volume: 0.12 } },
    answer: { sample: 'cellos', volume: 0.36, attack: 0.12, release: 0.8, reverb: 0.5, pan: -0.1, humanize: { time: 0.012, volume: 0.08 } },
    lowTrem: { sample: 'cellosTrem', volume: 0.22, attack: 0.5, release: 0.6, reverb: 0.4, pan: -0.2, muffle: 2000 },
    violinsTrem: { sample: 'violinsTrem', volume: 0.13, attack: 0.5, release: 0.8, reverb: 0.5, pan: 0.25 },
    // Embers: three quick notes on the glass.
    embers: { sample: 'glass', volume: 0.08, ring: true, reverb: 0.6, pan: 0.35, echo: { time: 0.36, feedback: 0.25, mix: 0.25 } },
    crackle: { sample: 'shaker', drum: 'sample', volume: 0.14, ring: true, reverb: 0.2, pan: 0.3, humanize: { time: 0.006, volume: 0.45 } },
    kick: { sample: 'concertBassDrum', drum: 'sample', volume: 0.6, ring: true, reverb: 0.3 },
    wind: { sample: 'cymbalSwell', volume: 0.2, release: 0.3, reverb: 0.5, muffle: 1600 },
  },

  sections: {
    // The ash: a drone, its slow heartbeat, a crackle; the tuba lifts the
    // ember cell up out of the drift; the plod comes in under it.
    intro: tight('intro', {
      lowTrem: sustained(INTRO_CHORDS, BAR, 0, 2),
      wind: [...swellInto(2), ...rest(2)],
      crackle: [...rest(1), ...crackle(3)],
      timpani: [...timp('Am Am', T_HEART), ...timp('Am Am', T_TREAD)],
      kick: [...once(hits('x'), 1), ...once(hits('x'), 1), ...beat(KICK, 2)],
      tuba: [...rest(2), ...LIFT],
      braamLow: [...rest(2), ...held('A1', 2 * BAR - 4), ...rest(0), '.', '.', '.', '.'],
      embers: [...rest(1), ...tune('. . . . . E5 F#5 A5'), ...rest(2)],
      basses: [...rest(3), ...chordLine('Am', RIFF, 2)],
      garden: [...rest(3), ...arpeggio('Am', BAR, 4, GROW)],
      swell: [...rest(2), ...swellInto(2)],
    }, 4),

    // ITS TUNE: horns and cellos, the plod; then the trumpets and violins
    // take it with the full kit, the low brass under.
    A: tight('A', {
      horns: [...fit(transpose(TUNE, -12), 'horns'), ...fit(transpose(TUNE, -12), 'horns')],
      cellos: [...transpose(TUNE, -12), ...transpose(TUNE, -12)],
      violas: [...rest(4), ...bars(TUNE, 4, 8), ...TUNE],
      trumpets: [...rest(8), ...TUNE],
      violins: [...rest(8), ...TUNE],
      trombones: [...rest(8), ...fit(transpose(TUNE, -12), 'trombone')],
      tuba: [...rest(8), ...transpose(TUNE, -24)],
      violinsTrem: [...rest(8), ...sustained(A_CHORDS, BAR, 2, 5)],
      garden: arpeggio(A_CHORDS_16, BAR, 4, GROW),
      harp: [...arpeggio(A_CHORDS, BAR, 3, HARP), ...rest(8)],
      basses: chordLine(A_CHORDS_16, RIFF, 2),
      pound: [...rest(8), ...chordLine(A_CHORDS, POUND, 3)],
      timpani: [...timp(A_CHORDS, T_TREAD), ...timp(A_CHORDS, T_DRIVE)],
      taiko: beat(TAIKO, 16),
      taikoHigh: [...rest(8), ...beat(TAIKO_HI, 8)],
      snare: [...rest(4), ...beat(SNARE, 3), ...hits(SNARE_FILL), ...snares(8)],
      kick: beat(KICK, 16),
      crackle: crackle(16),
      crash: [...once(hits(CRASH), 8), ...crashes(8, 4)],
      embers: [...rest(3), ...tune('. . . . . E5 F#5 A5'), ...rest(7), ...tune('. . . . . E5 F#5 A5'), ...rest(4)],
    }, 16),

    // THE AREA'S HOOK in D major: the buried oboe, then flute and violins clear.
    B: tight('B', {
      buried: [...bars(HOOK, 0, 4), ...rest(4)],
      flute: [...rest(4), ...up(bars(HOOK, 4, 8), 12)],
      violins: [...rest(4), ...bars(HOOK, 4, 8)],
      violinsHigh: [...rest(4), ...HOOK_DESCANT],
      violas: [...rest(4), ...transpose(bars(HOOK, 4, 8), -12)],
      lowTrem: [...sustained(words(B_CHORDS, 0, 4), BAR, 0, 2), ...rest(4)],
      horns: [...rest(4), ...chordLine(words(B_CHORDS, 4, 8), STAB, 3).map((n) => (typeof n === 'number' ? fit([n], 'horns')[0] : n))],
      garden: arpeggio(B_CHORDS, BAR, 4, GROW),
      harp: arpeggio(B_CHORDS, BAR, 3, HARP),
      basses: chordLine(B_CHORDS, RIFF, 2),
      pound: [...rest(4), ...chordLine(words(B_CHORDS, 4, 8), POUND, 3)],
      timpani: timp(B_CHORDS, T_TREAD),
      taiko: beat(TAIKO, 8),
      snare: [...rest(4), ...snares(4)],
      kick: beat(KICK, 8),
      crackle: crackle(8),
      crash: [...rest(4), ...once(hits(CRASH), 4)],
    }, 8),

    // The build: the cell's opening on F, G, Ab, Bb, a snare roll; stops dead.
    C: tight('C', {
      horns: stopAt(fit(transpose(BUILD, -12), 'horns')),
      cellos: stopAt(transpose(BUILD, -12)),
      trombones: stopAt([...rest(2), ...fit(transpose(bars(BUILD, 2, 4), -12), 'trombone')]),
      tuba: stopAt(chordLine(C_CHORDS, ROOTS, 1)),
      trumpets: stopAt([...rest(2), ...bars(BUILD, 2, 4)]),
      violins: stopAt([...rest(1), ...up(bars(BUILD, 1, 4), 12)]),
      violinsTrem: stopAt(sustained(C_CHORDS, BAR, 2, 5)),
      lowTrem: stopAt(sustained(C_CHORDS, BAR, 0, 2)),
      basses: stopAt(chordLine(C_CHORDS, RIFF, 2)),
      garden: stopAt(arpeggio(C_CHORDS, BAR, 4, GROW)),
      timpani: stopAt([...timp('F G', T_DRIVE), ...timp('Ab Bb', T_ROLL)]),
      taiko: stopAt(beat(TAIKO, 4)),
      roll: stopAt([...beat(SNARE_BUILD, 1), ...beat(SNARE_RUN, 1), ...beat(SNARE_ROLL, 2)]),
      kick: stopAt(beat(KICK, 4)),
      crackle: stopAt(crackle(4)),
      swell: swellInto(4, BAR - 8),
    }, 4),

    // THE DROP, IN FLOWER: gong, braam, the tune in C major on every seat and
    // a choir; a stamp bar on Bb after each half; a held Bb and a breath.
    D: tight('D', {
      gong: [...once(hits('x'), 5), ...once(hits('x'), 6)],
      impact: [...once(hits('x'), 4), ...hits(STAMP), ...once(hits('x'), 4), ...hits(STAMP), ...hits('x...............')],
      braam: [...held('C2', 2 * BAR), ...rest(8), ...breathOn('F2')],
      braamLow: [...held('C1', 2 * BAR), ...rest(8), ...breathOn('Bb1')],
      trumpets: FLOWER_LINE,
      violins: FLOWER_LINE,
      violinsHigh: capAt(up(FLOWER_LINE, 12), 88),
      flute: capAt(up(FLOWER_LINE, 12), 93),
      violas: up(FLOWER_LINE, -12),
      horns: fit(transpose(FLOWER_LINE, -12), 'horns'),
      trombones: fit(transpose(FLOWER_LINE, -12), 'trombone'),
      tuba: transpose(FLOWER_LINE, -24),
      cellos: transpose(FLOWER_LINE, -12),
      stampLow: [...rest(4), ...chordLine('Bb', STAB.map((p) => (p === 0 ? 7 : p)), 2), ...rest(4), ...chordLine('Bb', STAB.map((p) => (p === 0 ? 7 : p)), 2), ...breathOn('F3')],
      stampHigh: [...rest(4), ...chordLine('Bb', STAB.map((p) => (p === 0 ? 'third' : p)), 3), ...rest(4), ...chordLine('Bb', STAB.map((p) => (p === 0 ? 'third' : p)), 3), ...breathOn('D4')],
      choir: [...sustained(words(D_CHORDS, 0, 10), BAR, 2, 4), ...breathOn('F4')],
      garden: [...arpeggio(D_CHORDS, BAR, 4, GROW), ...rest(1)],
      harp: [...arpeggio(D_CHORDS, BAR, 3, HARP), ...rest(1)],
      basses: dropChords(D_CHORDS, RIFF, 2, 'Bb1'),
      pound: dropChords(D_CHORDS, POUND, 3, null),
      timpani: [...timp(words(D_CHORDS, 0, 4), T_DRIVE), ...timp('Bb', T_STAMP), ...timp(words(D_CHORDS, 5, 9), T_DRIVE), ...timp('Bb', T_ROLL), ...timp('Bb', T_HEART).map((n, i) => (i < 8 ? n : '.'))],
      taiko: drumsDrop(TAIKO),
      taikoHigh: [...beat(TAIKO_HI, 4), ...rest(1), ...beat(TAIKO_HI, 4), ...rest(2)],
      snare: [...beat(SNARE, 3), ...hits(SNARE_FILL), ...hits(STAMP), ...beat(SNARE, 3), ...hits(SNARE_FILL), ...hits(STAMP), ...rest(1)],
      kick: drumsDrop(KICK, hits('x...............')),
      crackle: [...crackle(10), ...rest(1)],
      crash: [...once(hits(CRASH), 5), ...once(hits(CRASH), 4), ...hits('x.....x.....x...'), ...hits('x...............')],
      embers: [...rest(1), ...tune('. . . . . G5 A5 C6'), ...rest(5), ...tune('. . . . . G5 A5 C6'), ...rest(3)],
      swell: [...rest(3), ...swellInto(2), ...rest(3), ...swellInto(2), ...rest(1)],
    }, 11),

    // THE TURN: no drums. The far recorder plays the first half in F major and
    // stops, asking; the cellos answer; in the last two bars the recorder
    // comes back and plays it with them.
    E: tight('E', {
      recorder: fit(RECORDER, 'recorder'),
      answer: fit(transpose(ANSWER, -12), 'cellos'),
      lowTrem: sustained(E_CHORDS, BAR, 0, 2),
      harp: [...rest(1), ...arpeggio(words(E_CHORDS, 1, 8), BAR, 3, HARP)],
      choir: [...rest(4), ...sustained(words(E_CHORDS, 4, 8), BAR, 1, 4)],
      hornsSoft: [...rest(6), ...sustained(words(E_CHORDS, 6, 8), BAR, 0, 2)],
      timpani: [...rest(7), ...timp('F', T_HEART)],
      wind: [...swellInto(3), ...rest(5)],
      crackle: [...rest(2), ...crackle(2), ...rest(4)],
      embers: [...rest(5), ...tune('. . . . . C6 D6 F6'), ...rest(2)],
    }, 8),

    // It gets up: the tune's first half in D minor on the low brass; the plod
    // comes back, the roll, into the climb.
    F: tight('F', {
      horns: fit(transpose(RISE, -12), 'horns'),
      cellos: transpose(RISE, -12),
      trombones: [...rest(2), ...fit(transpose(bars(RISE, 2, 4), -12), 'trombone')],
      tuba: transpose(RISE, -24),
      violinsTrem: sustained(F_CHORDS, BAR, 0, 5),
      lowTrem: sustained(F_CHORDS, BAR, 0, 2),
      basses: chordLine(F_CHORDS, RIFF, 2),
      pound: [...rest(2), ...chordLine(words(F_CHORDS, 2, 4), POUND, 3)],
      garden: [...rest(1), ...arpeggio(words(F_CHORDS, 1, 4), BAR, 4, GROW)],
      timpani: timp(F_CHORDS, T_DRIVE),
      taiko: [...rest(1), ...beat(TAIKO, 3)],
      kick: beat(KICK, 4),
      roll: [...rest(2), ...beat(SNARE_RUN, 1), ...hits(SNARE_ROLL)],
      crackle: crackle(4),
      swell: swellInto(4),
    }, 4),

    // THE CLIMB: the tune in D major, the wood's own key, on everything; the
    // stamps on C; a held C, and the roll into home.
    G: tight('G', {
      gong: [...once(hits('x'), 5), ...once(hits('x'), 6)],
      impact: [...once(hits('x'), 4), ...hits(STAMP), ...once(hits('x'), 4), ...hits(STAMP), ...hits('x...............')],
      braam: [...held('D2', BAR), ...rest(3), ...held('C2', BAR), ...rest(5), ...held('C2', BAR)],
      trumpets: CLIMB_LINE,
      violins: CLIMB_LINE,
      violinsHigh: CLIMB_DESCANT.map((n) => (typeof n === 'number' && n > 88 ? n - 12 : n)),
      flute: capAt(up(CLIMB_LINE, 12), 93),
      violas: up(CLIMB_LINE, -12),
      horns: fit(transpose(CLIMB_LINE, -12), 'horns'),
      trombones: fit(transpose(CLIMB_LINE, -12), 'trombone'),
      tuba: transpose(CLIMB_LINE, -24),
      cellos: transpose(CLIMB_LINE, -12),
      stampLow: [...rest(4), ...chordLine('C', STAB.map((p) => (p === 0 ? 7 : p)), 2), ...rest(4), ...chordLine('C', STAB.map((p) => (p === 0 ? 7 : p)), 2), ...held('G2', BAR)],
      stampHigh: [...rest(4), ...chordLine('C', STAB.map((p) => (p === 0 ? 'third' : p)), 3), ...rest(4), ...chordLine('C', STAB.map((p) => (p === 0 ? 'third' : p)), 3), ...held('E3', BAR)],
      choir: sustained(`${G_CHORDS} C`, BAR, 2, 4),
      garden: arpeggio(`${G_CHORDS} C`, BAR, 4, GROW),
      harp: arpeggio(`${G_CHORDS} C`, BAR, 3, HARP),
      basses: [...dropChords(G_CHORDS, RIFF, 2, null).slice(0, 10 * BAR), ...held('C2', BAR)],
      pound: [...dropChords(G_CHORDS, POUND, 3, null).slice(0, 10 * BAR), ...chordLine('C', POUND, 3)],
      timpani: [...timp(words(G_CHORDS, 0, 4), T_DRIVE), ...timp('C', T_STAMP), ...timp(words(G_CHORDS, 5, 9), T_DRIVE), ...timp('C', T_STAMP), ...timp('C', T_ROLL)],
      taiko: drumsDrop(TAIKO, hits(SNARE_BUILD)),
      taikoHigh: [...beat(TAIKO_HI, 4), ...rest(1), ...beat(TAIKO_HI, 4), ...rest(2)],
      snare: [...beat(SNARE, 3), ...hits(SNARE_FILL), ...hits(STAMP), ...beat(SNARE, 3), ...hits(SNARE_FILL), ...hits(STAMP), ...rest(1)],
      roll: [...rest(10), ...hits(SNARE_ROLL)],
      kick: drumsDrop(KICK, hits(KICK)),
      crackle: crackle(11),
      crash: [...crashes(4, 2), ...hits('x.....x.....x...'), ...crashes(4, 2), ...hits('x.....x.....x...'), ...hits(CRASH)],
      embers: [...rest(2), ...tune('. . . . . A5 B5 D6'), ...rest(5), ...tune('. . . . . A5 B5 D6'), ...rest(2)],
      swell: [...rest(8), ...swellInto(3)],
    }, 11),

    // Home: F, G, E; the ember cell low on the horns and cellos, round into A.
    H: tight('H', {
      horns: fit(transpose(HOME, -12), 'horns'),
      cellos: transpose(HOME, -12),
      trombones: [...fit(transpose(bars(HOME, 0, 2), -12), 'trombone'), ...rest(2)],
      tuba: chordLine(H_CHORDS, ROOTS, 1),
      lowTrem: sustained(H_CHORDS, BAR, 0, 2),
      basses: chordLine(H_CHORDS, RIFF, 2),
      pound: [...chordLine(words(H_CHORDS, 0, 2), POUND, 3), ...rest(2)],
      garden: arpeggio(H_CHORDS, BAR, 4, GROW),
      timpani: [...timp('F G', T_DRIVE), ...timp('E', T_TREAD), ...timp('E', T_ROLL)],
      taiko: beat(TAIKO, 4),
      snare: [...beat(SNARE, 3), ...hits(SNARE_FILL)],
      kick: beat(KICK, 4),
      crackle: crackle(4),
      swell: swellInto(4),
    }, 4),
  },

  order: ['intro', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
  loopFrom: 1,
};
