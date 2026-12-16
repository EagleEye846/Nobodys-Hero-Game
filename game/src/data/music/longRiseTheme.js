import { melody, chordLine, sustained, arpeggio, transpose, hits, repeat, midi } from '../../audio/notation.js';
import { PETAL_CELL } from './parts/chapter7.js';
import { PETAL_TUNE, PETAL_CHORDS } from './petalRoadTheme.js';

// "Every Petal in the Valley" (draft, second version, 28 November 2026): the
// Long Rise, chapter 7's set piece. All the blossom of the valley goes up the
// mountain's face in one stream, and the three of them ride it from the last
// gate to the summit. Plays once, 4:08. Not wired into a room yet. The first
// version (a slow-starting orchestral build with a silent drop) is kept in
// notes/music-backup-2026-11-28/.
//
// THE SHAPE is taken from the reference for this ride, "Sunset of the Seven
// Suns", which was measured, not transcribed (the numbers are in
// notes/docs/ch7-music-2026-11-27.md, "Long Rise rework"). What it does, and
// what this now does too:
//   - It is moving from its first bar. One plucked pulse on a 3-3-2 count
//     (ONE, two, three, ONE, two, three, ONE, two) never stops; here that is
//     THE STREAM, on the valley's koto (a harp played dry with a plucked
//     violin on every note), and it runs from the gate to the last bar.
//   - It never gets quiet to get big. Its loud parts are only 5 dB over its
//     soft ones. It grows by getting busier (6 notes a second, then 10 to
//     12) and by its bass dropping an octave for the last stretch.
//   - A high note the tune keeps coming home to, with the chords moving
//     under it and never settling on the home chord. That is the soaring.
//     Here: the stream's top note, and the big tune goes round IV V iii vi
//     (the valley's "going home" chords) without landing until the view.
//   - A breakdown with the drums out but the sound still warm and full,
//     over a bass climbing by step; then a last stretch over a bass that
//     climbs by half-steps and only arrives when the next thing starts.
//   - A singing lead that slides up into its notes. Ours is the violins and
//     the flute with one soft whistling voice on top of them (`sun`, the
//     only thing here that is not a recording: take it out in one line).
// The notes are all ours.
//
// WHAT IT'S MADE OF
//   THE PETAL CELL, RISING (parts/chapter7.js): the mountain's form, the same
//     steps going up: in D, A B D E, (wait) F#. It opens THE RISE, this
//     song's own tune (16 bars: the cell, answered on the 3-3-2 count, twice,
//     the second strain higher).
//   THE STREAM: the pulse. Four of the cell's five notes (A, D, E, and the
//     late F# as the bar's last note), its top A on the 3-3-2. It never
//     changes; the bass moves under it.
//   THE VALLEY'S TUNE ("Everything's in Flower", petalRoadTheme.js): the flute
//     plays its opening at the gate; at the view everything plays all of it;
//     the flute has its last line at the end.
//   HER MOTIF (vesTheme.js) when the umbrella opens; THE HERO'S FIFTH
//     ("Updraft") on the trumpets when the hook catches the rope; BRAMBLE'S
//     "three cuts and a tick" either side of it.
//   THE FROZEN NOTE: in the frost the stream thins to one note, F#, and the
//     high strings never let go of it (the Last Frost's held note, not
//     explained yet). A glass note is left hanging at the very end.
//   The Falling Star is left out on purpose: no star guardian is near.
//
// THE BIG IDEA (kept from the first version): the cell's last note is always
// late. In the chain the cell goes up and up and its last note never comes; in
// the breath a lone violin plays the four notes, slowly; the gap is the cloud
// top; and the late note is the first note of the view, on everything, and
// the first time the chords come home.
//
// Each stage is a step higher: C major, D major, B minor for the frost, then
// E major for the view. 4/4 at 120 (the reference's speed), one step a 32nd,
// a bar is 2 s. A miss in the ride can start the song again from any stage's
// first section (gate, cedarsA, cloud, breath).
//
//   STAGE 1, THE LIFT (C major, 20 bars, 0:00): the pulse, at walking weight
//   gate       4  the stream is already going past: the koto, wind, the flute
//                 with the valley's tune; a horn turns the cell upside down
//   liftA      8  they step off: the cell on a horn and a clarinet over the
//                 stream, plucked cellos on the 3-3-2, a hand drum
//   liftB      8  THE RISE, soft, on the flute; then the cell twice, a step
//                 higher each time, a roll, and off
//   STAGE 2, CEDARS AND FALLS (D major, 32 bars, 0:40): the big tune
//   cedarsA    8  THE RISE: violins, flute and the whistle; racing strings on
//                 the stream; the bass and the drums on the 3-3-2
//   cedarsB    8  the second strain, round the waterfall, climbing out of the
//                 key (Bb, C)...
//   fall       2  ...and the stream gives out: one hit, a harp falling; only
//                 the stream's top note still ticking
//   glide      6  the umbrella opens (a real snap of cloth): HER MOTIF on the
//                 oboe, then the flute, over the walking-weight pulse
//   cedarsC    8  up the cliff: THE RISE with the brass on it
//   STAGE 3, THE CLOUD AND THE FROST (B minor, 36 bars, 1:44)
//   cloud      8  the drums stop. Warm low chords over a bass climbing by
//                 step, a clarinet with the cell; then glass ticking faster
//   frost     16  the ride doubles: the heaviest part. THE RISE in the minor
//                 on the brass over a bass climbing in half-steps an octave
//                 down; the frozen note held; glass shattering behind
//   hook       4  Bramble thrown clear; THE HERO'S FIFTH; Bramble back on
//   chain      8  the three in a chain: the cell climbing, its last note
//                 never coming, the bass still climbing; it cuts
//   STAGE 4, ABOVE THE CLOUD (E major, 36 bars, 2:56)
//   breath     2  silence; a lone violin, four notes
//   view      16  THE VIEW: the late note on everything, and home at last.
//                 THE RISE, then the valley's tune in full
//   held       8  the view, held: the walking-weight pulse again under one
//                 great chord, horns and trumpets calling the cell across it
//   settle    10  set down in snow and petals: the stream thinning out, a
//                 horn, a solo violin, the flute with the valley's last line;
//                 bells let the cell fall, the last note late; a glass note

const BAR = 32;
const TITLE = 'Every Petal in the Valley';
const rest = (bars) => Array(Math.round(bars * BAR)).fill('.');
const held = (note, steps) => [note, ...Array(steps - 1).fill('-')];
const m = (text) => melody(text, 4);    // one token an 8th
const m16 = (text) => melody(text, 2);  // one token a 16th
const m32 = (text) => melody(text, 1);  // one token a 32nd
// Patterns are written a 16th an entry; this makes them steps.
const fine = (steps) => steps.flatMap((s) => [s, typeof s === 'number' ? '-' : s === 'x' ? '.' : s]);
const words = (text) => text.split(/\s+/).filter(Boolean);
// A track of `bars` bars, silent except for the pieces laid in at the bars
// given (0 is the first bar; 2.5 is half way through the third).
const lay = (bars, ...pieces) => {
  const out = rest(bars);
  for (const [bar, steps] of pieces) {
    const at = Math.round(bar * BAR);
    if (at + steps.length > out.length) throw new Error(`${TITLE}: a piece at bar ${bar} runs past the end of its ${bars} bars`);
    steps.forEach((step, i) => { out[at + i] = step; });
  }
  return out;
};
// A section: every track must be exactly `bars` long.
const section = (name, bars, tracks) => {
  for (const [track, steps] of Object.entries(tracks)) {
    if (steps.length !== bars * BAR) throw new Error(`${TITLE}, ${name}: '${track}' is ${steps.length} steps, not ${bars * BAR}`);
  }
  return tracks;
};
// A section written in D and played in another key. The wind, the cloth, the
// clay taps (each note a different recording) and the timpani (tuned for the
// real key already) stay where they are.
const FIXED = ['timpani', 'timpSoft', 'timpRoll', 'swell', 'wind', 'snap', 'tap'];
// The basses' and the tuba's lowest recordings are weak: a note under
// `floor` goes up an octave.
const above = (floor, steps) => steps.map((step) => (typeof step === 'number' && step < floor ? step + 12 : step));
const inKey = (semitones, tracks) => Object.fromEntries(Object.entries(tracks).map(([track, steps]) => {
  if (FIXED.includes(track)) return [track, steps];
  const shifted = transpose(steps, semitones);
  return [track, track === 'bassSpic' || track === 'bassPizz' ? above(28, shifted) : /^tuba/.test(track) ? above(29, shifted) : shifted];
}));

// Chords are written a bar each; 'C/A' is a bar split in two.
const halves = (bar) => { const [a, b = a] = bar.split('/'); return [a, b]; };
// A 16-entry pattern (semitones above each chord's root) under the chords.
const over = (chords, pattern, octave) => words(chords).flatMap((bar) => {
  const [a, b] = halves(bar);
  return fine([...chordLine(a, pattern.slice(0, 8), octave), ...chordLine(b, pattern.slice(8), octave)]);
});
// One held note a chord: voice 0 the root, 1 the third, 2 the fifth.
const pad = (chords, voice, octave) => words(chords).flatMap((bar) => {
  const [a, b] = halves(bar);
  return a === b ? sustained(a, BAR, voice, octave) : [...sustained(a, BAR / 2, voice, octave), ...sustained(b, BAR / 2, voice, octave)];
});
// Broken chords in 16ths (an 8-entry shape, twice a bar).
const arp = (chords, shape, octave) => words(chords).flatMap((bar) => {
  const [a, b] = halves(bar);
  return fine([...arpeggio(a, 8, octave, shape), ...arpeggio(b, 8, octave, shape)]);
});
// A 16-entry pattern on each of the notes named, a bar a note (for a bass
// line that has to climb through the octave, not jump about inside one).
const on = (notes, pattern) => words(notes).flatMap((n) => fine(pattern.map((p) => (typeof p === 'number' ? midi(n) + p : p))));
const long = (notes) => words(notes).flatMap((n) => held(midi(n), BAR));

// --- The keys: everything below is written in D (or B minor). ---
const LIFT = -2;   // stage 1 sounds in C
const VIEW = 2;    // stage 4 sounds in E

// --- THE STREAM (a token a 16th): the top A on the 3-3-2, the cell's D and E
// under it, and the late F# as the bar's last note. ---
const STREAM = m16('A5 . D5 E5 . . A5 . D5 E5 . . A5 . E5 F#5');
// The same at full flood: every 16th.
const FLOOD = m16('A5 A4 D5 E5 A4 D5 A5 A4 D5 E5 A4 D5 A5 D5 E5 F#5');
// Where the chords leave the key the stream bends with them.
const STREAM_B = m16('F#5 . B4 C#5 . . F#5 . B4 C#5 . . F#5 . C#5 D#5');
const FLOOD_BB = m16('A5 A4 D5 F5 A4 D5 A5 A4 D5 F5 A4 D5 A5 D5 F5 G5');
const FLOOD_C = m16('G5 G4 C5 E5 G4 C5 G5 G4 C5 E5 G4 C5 G5 C5 E5 G5');
const STREAM_CLOUD = m16('A5 . D5 E5 . . A5 . C#5 F#5 . . F#5 . C#5 F#5');
// Only its top note (the fall), and only the frozen note (the frost).
const STREAM_TOP = m16('A5 . . . . . A5 . . . . . A5 . . .');
const STREAM_FROZEN = m16('F#5 . . . . . F#5 . . . . . F#5 . . F#5');

// --- The tunes, one token an 8th. ---
// The cell going up, as the mountain has it: 5 6 1 2, then 3, late.
const RISE_CELL = 'A4 B4 D5 E5 . F#5 - -';
// THE RISE: the cell, answered on the 3-3-2, twice.
const RISE_CHORDS = 'G A F#m Bm G A Bm C/A';
const RISE_TEXT = `
  ${RISE_CELL} | A5 - - F#5 - - E5 - | F#5 - - A5 - - C#6 - | B5 - - - - - A5 F#5 |
  A4 B4 D5 E5 . F#5 - A5 | B5 - - A5 - - E6 - | D6 - - - - - C#6 B5 | C6 - - G5 A5 - - - |
`;
const RISE = m(RISE_TEXT);
// Its second strain (round the waterfall): higher; the cell's four notes at
// the top with no fifth, and then it climbs out of the key.
const SECOND_CHORDS = 'G A F#m Bm G A Bb C';
const SECOND = m(`
  B5 - - D6 - - B5 - | C#6 - - E6 - - C#6 A5 | A5 - - C#6 - - E6 - | D6 - - - - - B5 D6 |
  E6 - - D6 - - B5 - | A5 B5 D6 E6 . . . . | D6 - - - Bb5 - D6 - | E6 - - - C6 - E6 - |
`);
// The rise at walking weight, for stepping off: the cell and a plain answer.
const LIFT_CHORDS = 'Bm Bm G A Bm D G A';
const LIFT_TUNE = m(`
  ${RISE_CELL} | - - - - . . . . | D5 - - E5 - - B4 - | A4 - - - - - . . |
  A4 B4 D5 E5 . F#5 - A5 | - - F#5 - - E5 D5 - | B4 - - D5 - - E5 - | E5 - - - - - . . |
`);
// The lift-off: the cell twice, a step higher each time.
const OFF_CHORDS = 'G B';
const OFF = m('D5 E5 G5 A5 . B5 - - | F#5 G#5 B5 C#6 . D#6 - -');
// The rise in the minor, for the frost. Its cell lands on F#, the frozen
// note. The bass under it climbs B C# D D# E F# G A#.
const FROST_CHORDS = 'Bm A D B Em D G F#';
const FROST_BASS = 'B1 C#2 D2 D#2 E2 F#2 G2 A#2';
const FROST = m(`
  ${RISE_CELL} | E5 - - C#5 - - E5 - | F#5 - - A5 - - F#5 - | F#5 - - D#5 - - B5 - |
  A4 B4 D5 E5 . F#5 - B5 | A5 - - F#5 - - D6 - | B5 - - D6 - - E6 - | C#6 - - - A#5 - F#5 - |
`);
// The view: the rise again, but its first bar is only the late note (the
// lone violin has just played the four before it), and the chords are home.
const VIEW_CHORDS = 'D A F#m Bm G A Bm C/A';
const VIEW_RISE = [...m('F#5 - - - - - - -'), ...RISE.slice(BAR)];
// The valley's tune, whole, as "Everything's in Flower" has it.
const VALLEY = m(PETAL_TUNE);
const VALLEY_OPENING = VALLEY.slice(0, 2 * BAR);
const VALLEY_LAST_LINE = VALLEY.slice(6 * BAR);
const FALLING_CELL = m(PETAL_CELL);
const RISING_CELL = m(RISE_CELL);

// Her motif (vesTheme.js: C C, up to A, Bb G A), in D: on the oboe as the
// umbrella opens; then the flute, a step up, climbing on instead of settling.
const HERS = m('A4/A4 F#5 - - G5 E5 F#5 - | - - - - - - . .');
const HERS_ON = m('B4/B4 G5 - - A5 G5 A5 - | B5 - - - - - . .');
// The hero's fifth ("Updraft": the fifth up, a turn, and down), in B minor;
// here it doesn't come down.
const HERO = m('B4 - F#5 - - E5 F#5 A5 | G5 - F#5 - A5 - B5 -');
// Bramble's notch, "three cuts and a tick" (brambleTheme.js). Thrown clear,
// the tick doesn't come: three cuts and a slip down. Back on, it does.
const BRAMBLE_SLIP = m16('F#5 F#5 F#5 - E5 - D5 - - -');
const BRAMBLE_TICK = m16('E5 E5 E5 - A5 - - - B5 - - -');

// The chain: the cell's four notes, climbing, and never its fifth. The high
// voices say them; the brass says them back an octave under. In 8ths, then
// in 16ths over a bass that has stopped on the note before home.
const CHAIN_CHORDS = 'G E A F# B B B B';
const CHAIN_BASS = 'G1 G#1 A1 A#1 B1 B1 B1 B1';
const CHAIN_CELLS_8 = ['D5 E5 G5 A5', 'E5 F#5 A5 B5', 'A5 B5 D6 E6', 'F#5 G#5 B5 C#6'];
const CHAIN_CELLS_16 = ['B4 C#5 E5 F#5', 'F#5 G#5 B5 C#6', 'B5 C#6 E6 F#6', 'B5 C#6 E6 F#6'];
const CHAIN_CALL = [
  ...CHAIN_CELLS_8.flatMap((cell) => m(`${cell} . . . .`)),
  ...CHAIN_CELLS_16.flatMap((cell) => m16(`${cell} . . . . ${cell} . . . .`)),
];
const CHAIN_ANSWER = [
  ...CHAIN_CELLS_8.flatMap((cell) => transpose(m(`. . . . ${cell}`), -12)),
  ...CHAIN_CELLS_16.slice(0, 3).flatMap((cell) => transpose(m16(`. . . . ${cell} . . . . ${cell}`), -12)),
  // The last bar's last answer never comes: that is the cut.
  ...transpose(m16(`. . . . ${CHAIN_CELLS_16[3]} . . . . . . . .`), -12),
];

// Petals: quick runs of the five notes, a token a 32nd.
const PETALS_UP = m32('A4 B4 D5 E5 F#5 A5 B5 D6 E6 F#6 A6 B6 D7 . . .');
const PETALS_DOWN = m32('F#6 E6 D6 B5 A5 F#5 E5 D5 B4 A4 F#4 E4 D4 B3 A3 F#3');
const PETALS_OFF = m32('F#4 G#4 B4 C#5 D#5 F#5 G#5 B5 C#6 D#6 F#6 G#6 B6 . . .');

// Glass shattering down a chord in the back half of every other bar (the
// frost): four notes, three times over.
const shatter = (four) => [...rest(1.5), ...m32(four), ...m32(four), ...m32(four), ...rest(0.125)];

// --- Patterns, a 16th an entry, as semitones above each chord's root. ---
// The 3-3-2: plucked at walking weight, with a lift into the next bar.
const WALK = [0, '.', '.', '.', '.', '.', 0, '.', '.', '.', '.', '.', 0, '.', 7, '.'];
const TRESILLO = [0, '.', '.', '.', '.', '.', 0, '.', '.', '.', '.', '.', 0, '.', '.', '.'];
// The same driven: cellos with pushes and octaves, the basses digging in.
const DRIVE = [0, '.', '.', 0, '.', 12, 0, '.', '.', 0, '.', 12, 0, '.', 12, 7];
const DIG = [0, '.', '.', '.', '.', '.', 0, '.', '.', '.', '.', '.', 0, '.', '.', 0];
// The frost, twice as fast: a gallop over a bass on every beat. (Roots and
// octaves only: the frost's bass notes aren't always its chords' roots.)
const GALLOP = [0, '.', 0, 0, 0, '.', 0, 0, 12, '.', 0, 0, 0, '.', 0, 0];
const STAMP = [0, '.', '.', '.', 0, '.', 0, '.', 0, '.', '.', '.', 0, '.', '.', 0];
const PEDAL_8 = [0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.'];
const PEDAL_16 = Array(16).fill(0);
// Racing 16th-note violins (an 8-entry shape).
const RACE = [0, 7, 12, 'third', 12, 7, 'tenth', 7];
// The cloud: the chord climbing on the 3-3-2, a note a count.
const CLIMB = [0, '.', '.', '.', '.', '.', 'third', '.', '.', '.', '.', '.', 7, '.', '.', '.'];
// A harp ripple in 8ths.
const RIPPLE = [0, '-', 7, '-', 12, '-', 'tenth', '-', 19, '-', 'tenth', '-', 12, '-', 7, '-'];

// --- Timpani: every note lands between F2 and E3, where the real drums are
// tuned. `key` is the section's key shift. ---
const timpNote = (name, key) => 41 + ((((midi(`${name.replace(/m$/, '')}4`) + key - 5) % 12) + 12) % 12);
const timp = (notes, pattern, key = 0) => words(notes).flatMap((n) => (
  fine(pattern.map((p) => (typeof p === 'number' ? timpNote(n, key) + p : p)))
));
const T_ON_ONE = [0, ...Array(15).fill('.')];
const T_QUARTERS = [0, '.', '.', '.', 0, '.', '.', '.', 0, '.', '.', '.', 0, '.', '.', '.'];
const T_332 = [0, '.', '.', '.', '.', '.', 0, '.', '.', '.', '.', '.', 0, '.', -5, '.'];
const T_POUND = [0, '.', '.', 0, '.', '.', 0, '.', 0, '.', '.', 0, '.', '.', -5, 0];
const timpRoll = (name, key = 0, bars = 1) => held(timpNote(name, key), bars * BAR);

// --- Drums, a character a 16th. ---
const d = (text, times = 1) => repeat(fine(hits(text)), times);
const ONE = d('x....... ........');
const every = (bars, n, first = 0) => Array.from({ length: bars }, (_, i) => (i % n === first ? ONE : rest(1))).flat();
const COUNT_332 = 'x.....x. ....x...';
const COUNT_332_PUSH = 'x.....x. ....x.x.';
const QUICK_332 = 'x..x..x. x..x..x.';
const BACKBEAT = '....x... ....x...';
const FOUR = 'x...x... x...x...';
const GALLOP_DRUM = 'x.xxx.xx x.xxx.xx';
const HIGH_DRUM = '....x..x ..x.x.xx';
const FILL = 'x.x.xxxx xxxxxxxx';
const SHAKE_8 = 'x.x.x.x. x.x.x.x.';
const SHAKE_16 = 'xxxxxxxx xxxxxxxx';
const ROLL_8 = d(SHAKE_8);
const ROLL_16 = d(SHAKE_16);
const ROLL_32 = Array(BAR).fill('x');
const ROLL_UP = [...d('x.x.x.x.'), ...Array(BAR / 2).fill('x')];
// A drag into the backbeat: three 32nds before it.
const DRAG = rest(1).map((step, i) => (i >= 21 && i <= 23 ? 'x' : step));
// Clay finger taps between the counts (64 and 65 are the two taps).
const TAPS = m16('. . E4 . F4 . . . . . E4 . . F4 E4 .');
// The cymbal swell is loudest 3.18 s in (sampleSets.js): 51 steps at 120.
const SWELL_STEPS = 51;
const swellInto = (bars) => [...rest(bars).slice(SWELL_STEPS), ...held(60, SWELL_STEPS)];

// The breath is the first half bar of stage 4: dead silent, hall and all.
const BREATH_AT = (20 + 32 + 36) * BAR;

export const LONG_RISE_THEME = {
  title: TITLE,
  bpm: 120,
  stepsPerBeat: 8,
  loop: false,
  // A whole orchestra at once: turned down so the big hits don't clip.
  volume: 0.68,
  gaps: [[BREATH_AT, BREATH_AT + BAR / 2]],

  instruments: {
    // The stream: the valley's koto (a dry harp with a plucked violin on
    // every note for the bite of the pick), and the same in racing strings.
    koto: { sample: 'harp', volume: 0.46, ring: true, reverb: 0.25, pan: -0.25, humanize: { time: 0.006, volume: 0.15 } },
    pick: { sample: 'violinsPizz', volume: 0.3, ring: true, reverb: 0.2, pan: -0.25, humanize: { time: 0.006, volume: 0.15 } },
    // The stream heard through cloud.
    kotoFar: { sample: 'harp', volume: 0.3, ring: true, reverb: 0.5, pan: -0.25, muffle: 1500, humanize: { time: 0.008, volume: 0.15 } },
    violinsSpic: { sample: 'violinsSpic', volume: 0.34, release: 0.06, reverb: 0.25, pan: 0.3, humanize: { time: 0.005, volume: 0.15 } },
    // The lead: violins and flute, and one whistling voice that slides up
    // into each note (the one thing here that isn't a recording).
    sun: {
      voices: [{ wave: 'triangle', level: 0.8 }, { wave: 'sine', octave: 1, level: 0.2 }],
      attack: 0.03, decay: 0.3, sustain: 0.85, release: 0.22, gate: 0.97,
      vibrato: { rate: 5.6, depth: 20, delay: 0.2 }, bend: { cents: -110, time: 0.07 },
      volume: 0.06, reverb: 0.45, pan: 0.05,
    },
    flute: { sample: 'flute', volume: 0.5, attack: 0.03, release: 0.3, reverb: 0.45, pan: 0.2 },
    oboe: { sample: 'oboe', volume: 0.42, attack: 0.03, release: 0.3, reverb: 0.4, pan: -0.1 },
    clarinet: { sample: 'clarinet', volume: 0.5, attack: 0.04, release: 0.4, reverb: 0.45, pan: -0.2 },
    piccolo: { sample: 'piccolo', volume: 0.22, release: 0.2, reverb: 0.4, pan: 0.3 },
    recorder: { sample: 'recorder', volume: 0.5, release: 0.12, reverb: 0.35, pan: 0.25 },
    // Bells and glass.
    glock: { sample: 'glock', volume: 0.28, ring: true, reverb: 0.45, pan: 0.35 },
    glass: { sample: 'glass', volume: 0.3, ring: true, reverb: 0.55, pan: 0.3 },
    vibes: { sample: 'vibesBowed', volume: 0.35, attack: 0.1, release: 0.8, reverb: 0.55, pan: -0.3 },
    harp: { sample: 'harp', volume: 0.34, ring: true, reverb: 0.4, pan: 0.25, humanize: { time: 0.008, volume: 0.2 } },
    harpSoft: { sample: 'harp', volume: 0.3, ring: true, reverb: 0.5, pan: 0.25, humanize: { time: 0.012, volume: 0.2 } },
    // Strings.
    soloViolin: { sample: 'soloViolin', volume: 0.5, attack: 0.05, release: 0.5, reverb: 0.5, pan: 0.15 },
    violins: { sample: 'violins', volume: 0.48, attack: 0.04, release: 0.4, reverb: 0.35, pan: 0.25 },
    violinsSoft: { sample: 'violins', volume: 0.26, attack: 0.3, release: 0.7, reverb: 0.45, pan: 0.25 },
    violinsTrem: { sample: 'violinsTrem', volume: 0.2, attack: 0.25, release: 0.6, reverb: 0.45, pan: 0.3 },
    violas: { sample: 'violas', volume: 0.34, attack: 0.08, release: 0.5, reverb: 0.35, pan: 0.05, muffle: 3200 },
    cellos: { sample: 'cellos', volume: 0.44, attack: 0.06, release: 0.5, reverb: 0.3, pan: -0.25 },
    cellosBig: { sample: 'cellos', volume: 0.8, attack: 0.05, release: 0.5, reverb: 0.3, pan: -0.2 },
    cellosSoft: { sample: 'cellos', volume: 0.3, attack: 0.2, release: 0.6, reverb: 0.4, pan: -0.25, muffle: 2400 },
    cellosPizz: { sample: 'cellosPizz', volume: 0.42, ring: true, reverb: 0.25, pan: -0.15, humanize: { time: 0.006, volume: 0.15 } },
    bassPizz: { sample: 'bassPizz', volume: 0.45, ring: true, reverb: 0.2, humanize: { time: 0.006, volume: 0.12 } },
    cellosSpic: { sample: 'cellosSpic', volume: 0.62, release: 0.06, reverb: 0.2, pan: -0.2, humanize: { time: 0.005, volume: 0.15 } },
    bassSpic: { sample: 'bassSpic', volume: 0.95, release: 0.06, reverb: 0.15 },
    // Brass, and the choir.
    hornsSoft: { sample: 'hornsSoft', volume: 0.5, attack: 0.08, release: 0.5, reverb: 0.45, pan: -0.1 },
    horns: { sample: 'horns', volume: 0.52, release: 0.25, reverb: 0.38, pan: -0.1 },
    trumpet: { sample: 'trumpet', volume: 0.38, release: 0.18, reverb: 0.38, pan: 0.1 },
    trombone: { sample: 'trombone', volume: 0.4, release: 0.25, reverb: 0.3, pan: -0.15 },
    tuba: { sample: 'tuba', volume: 0.7, release: 0.3, reverb: 0.25 },
    tubaBig: { sample: 'tuba', volume: 1.4, release: 0.4, reverb: 0.3 },
    braam: { sample: 'trombone', volume: 0.6, release: 0.6, reverb: 0.45 },
    // The same players at the view, with nothing held back.
    violinsBig: { sample: 'violins', volume: 0.54, attack: 0.04, release: 0.5, reverb: 0.4, pan: 0.25 },
    hornsBig: { sample: 'horns', volume: 0.58, release: 0.3, reverb: 0.4, pan: -0.1 },
    trumpetBig: { sample: 'trumpet', volume: 0.48, release: 0.22, reverb: 0.4, pan: 0.1 },
    choirHigh: { sample: 'choir', volume: 0.36, attack: 0.2, release: 0.7, reverb: 0.5, pan: 0.15 },
    choirLow: { sample: 'choir', volume: 0.36, attack: 0.2, release: 0.7, reverb: 0.5, pan: -0.15 },
    // Drums.
    timpani: { sample: 'timpani', volume: 0.6, ring: true, reverb: 0.3 },
    timpSoft: { sample: 'timpani', volume: 0.3, ring: true, reverb: 0.35 },
    timpRoll: { sample: 'timpaniRoll', volume: 0.5, release: 0.3, reverb: 0.3 },
    swell: { sample: 'cymbalSwell', volume: 0.36, release: 0.04, reverb: 0.3 },
    frameDrum: { sample: 'frameDrum', drum: 'sample', volume: 0.5, ring: true, reverb: 0.25, pan: -0.15, humanize: { time: 0.004, volume: 0.2 } },
    tap: { sample: 'clayDrum', volume: 0.3, ring: true, reverb: 0.3, pan: 0.2, humanize: { time: 0.005, volume: 0.3 } },
    shaker: { sample: 'shaker', drum: 'sample', volume: 0.2, ring: true, reverb: 0.15, pan: 0.3, humanize: { time: 0.004, volume: 0.3 } },
    snareSoft: { sample: 'snareSoft', drum: 'sample', volume: 0.4, ring: true, reverb: 0.3 },
    snare: { sample: 'snare', drum: 'sample', volume: 0.4, ring: true, reverb: 0.25, humanize: { time: 0.003, volume: 0.2 } },
    snareRoll: { sample: 'snare', drum: 'sample', volume: 0.15, release: 0.08, reverb: 0.3, humanize: { time: 0.003, volume: 0.25 } },
    taiko: { sample: 'tenorDrum', drum: 'sample', volume: 0.5, ring: true, reverb: 0.25, humanize: { time: 0.004, volume: 0.15 } },
    taikoSoft: { sample: 'tenorDrum', drum: 'sample', volume: 0.32, ring: true, reverb: 0.25, humanize: { time: 0.004, volume: 0.2 } },
    taikoHigh: { sample: 'tenorDrumHigh', drum: 'sample', volume: 0.34, ring: true, reverb: 0.25, pan: 0.2, humanize: { time: 0.004, volume: 0.2 } },
    bassDrum: { sample: 'bassDrum', drum: 'sample', volume: 0.9, ring: true, reverb: 0.3 },
    heart: { sample: 'bassDrum', drum: 'sample', volume: 0.4, ring: true, reverb: 0.4 },
    impact: { sample: 'bassDrumDeep', drum: 'sample', volume: 1, ring: true, reverb: 0.4 },
    crash: { sample: 'crash', drum: 'sample', volume: 0.36, ring: true, reverb: 0.3 },
    gong: { sample: 'gong', drum: 'sample', volume: 0.5, ring: true, reverb: 0.3 },
    claps: { sample: 'claps', drum: 'sample', volume: 0.4, ring: true, reverb: 0.25 },
    // Real wind, and a real snap of cloth for the umbrella opening.
    wind: { sample: 'windGust', volume: 0.3, attack: 0.4, release: 1.2, reverb: 0.3 },
    snap: { sample: 'sailSnap', volume: 0.6, ring: true, reverb: 0.35 },
  },

  sections: {
    // ===== STAGE 1, THE LIFT (C major) =====

    // The last gate, and nothing past it but air: the stream is already
    // going by. The koto, wind, plucked cellos on the 3-3-2; the flute
    // plays the start of the valley's tune (the cell falling); then a horn
    // turns the cell upside down, and petals go up past them.
    gate: section('gate', 4, inKey(LIFT, {
      koto: repeat(STREAM, 4),
      pick: repeat(STREAM, 4),
      cellosPizz: on('B2 B2 G2 A2', WALK),
      violas: lay(4, [1, pad('Bm G A', 1, 3)]),
      cellosSoft: lay(4, [1, pad('Bm G A', 0, 2)]),
      flute: lay(4, [1, VALLEY_OPENING]),
      hornsSoft: lay(4, [3, transpose(RISING_CELL, -12)]),
      harp: lay(4, [3.5, PETALS_UP]),
      shaker: lay(4, [2, d(SHAKE_8, 2)]),
      wind: lay(4, [0, held(64, 48)], [2, held(66, 60)]),
    })),

    // They step off. The cell on a horn and a clarinet over the stream,
    // with a plain answer; a hand drum on the 3-3-2, finger taps between.
    liftA: section('liftA', 8, inKey(LIFT, {
      koto: repeat(STREAM, 8),
      pick: repeat(STREAM, 8),
      clarinet: LIFT_TUNE,
      hornsSoft: transpose(LIFT_TUNE, -12),
      cellosPizz: on('B2 B2 G2 A2 B2 D3 G2 A2', WALK),
      violas: pad(LIFT_CHORDS, 1, 3),
      cellosSoft: pad(LIFT_CHORDS, 0, 2),
      flute: lay(8, [7.5, m('A5 C#6 E6 -')]),
      frameDrum: d(COUNT_332, 8),
      tap: repeat(TAPS, 8),
      shaker: d(SHAKE_8, 8),
      timpSoft: timp('B B G A B D G A', T_ON_ONE, LIFT),
    })),

    // THE RISE, soft, on the flute and the violins, a clarinet under them;
    // the plucked basses come in. Then the lift-off: the cell twice, a step
    // higher each time, a roll, petals, and the swell into D major.
    liftB: section('liftB', 8, inKey(LIFT, {
      koto: [...repeat(STREAM, 7), ...STREAM_B],
      pick: [...repeat(STREAM, 7), ...STREAM_B],
      flute: [...RISE.slice(0, 6 * BAR), ...OFF],
      violinsSoft: [...RISE.slice(0, 6 * BAR), ...OFF],
      clarinet: transpose([...RISE.slice(0, 6 * BAR), ...OFF], -12),
      cellosPizz: on('G2 A2 F#2 B2 G2 A2 G2 B2', WALK),
      bassPizz: on('G1 A1 F#1 B1 G1 A1 G1 B1', TRESILLO),
      violas: pad(`G A F#m Bm G A ${OFF_CHORDS}`, 1, 3),
      hornsSoft: pad(`G A F#m Bm G A ${OFF_CHORDS}`, 2, 3),
      cellosSoft: pad(`G A F#m Bm G A ${OFF_CHORDS}`, 0, 2),
      frameDrum: d(COUNT_332_PUSH, 8),
      tap: repeat(TAPS, 8),
      shaker: d(SHAKE_8, 8),
      taikoSoft: lay(8, [4, d(COUNT_332, 4)]),
      timpSoft: lay(8, [0, timp('G A F# B G A', T_ON_ONE, LIFT)]),
      timpani: lay(8, [6, timp('G', T_QUARTERS, LIFT)], [7, timp('B', T_POUND, LIFT)]),
      snareRoll: lay(8, [6, ROLL_8], [7, ROLL_UP]),
      harp: lay(8, [7.5, PETALS_OFF]),
      swell: swellInto(8),
    })),

    // ===== STAGE 2, CEDARS AND FALLS (D major) =====

    // Between the tops of the cedars. THE RISE: violins, flute and the
    // whistle; the stream at full flood on racing strings; cellos, basses
    // and the big drum on the 3-3-2, a quicker 3-3-2 on the hand drums over
    // it. The chords go round and never land on D.
    cedarsA: section('cedarsA', 8, inKey(0, {
      violins: RISE,
      flute: RISE,
      sun: RISE,
      horns: pad(RISE_CHORDS, 2, 3),
      violas: pad(RISE_CHORDS, 1, 3),
      cellos: pad(RISE_CHORDS, 0, 2),
      violinsSpic: repeat(FLOOD, 8),
      koto: repeat(STREAM, 8),
      pick: repeat(STREAM, 8),
      cellosSpic: over(RISE_CHORDS, DRIVE, 2),
      bassSpic: over(RISE_CHORDS, DIG, 1),
      harp: lay(8, [3.5, PETALS_DOWN], [7.5, PETALS_UP]),
      timpani: timp('G A F# B G A B C', T_332),
      bassDrum: d(COUNT_332, 8),
      taikoSoft: d(QUICK_332, 8),
      snareSoft: d(BACKBEAT, 8),
      snareRoll: repeat(DRAG, 8),
      shaker: d(SHAKE_16, 8),
      crash: every(8, 8),
    })),

    // Round the waterfall, one braid in front and one behind: the second
    // strain on the violins and the whistle, the flute and oboe taking
    // every other phrase, the trumpet joining as it climbs out of the key.
    cedarsB: section('cedarsB', 8, inKey(0, {
      violins: SECOND,
      sun: SECOND,
      flute: lay(8, [2, SECOND.slice(2 * BAR, 4 * BAR)], [6, SECOND.slice(6 * BAR)]),
      oboe: lay(8, [2, SECOND.slice(2 * BAR, 4 * BAR)], [6, SECOND.slice(6 * BAR)]),
      glock: lay(8, [5, SECOND.slice(5 * BAR, 5.5 * BAR)]),
      trumpet: lay(8, [4, transpose(SECOND.slice(4 * BAR), -12)]),
      horns: pad(SECOND_CHORDS, 2, 3),
      violas: pad(SECOND_CHORDS, 1, 3),
      cellos: pad(SECOND_CHORDS, 0, 2),
      violinsSpic: [...repeat(FLOOD, 6), ...FLOOD_BB, ...FLOOD_C],
      koto: [...repeat(STREAM, 6), ...rest(2)],
      pick: [...repeat(STREAM, 6), ...rest(2)],
      cellosSpic: over(SECOND_CHORDS, DRIVE, 2),
      bassSpic: over(SECOND_CHORDS, DIG, 1),
      harp: lay(8, [3.5, PETALS_DOWN]),
      timpani: [...timp('G A F# B G A', T_332), ...timp('Bb C', T_POUND)],
      bassDrum: d(COUNT_332, 8),
      taikoSoft: d(QUICK_332, 8),
      snareSoft: d(BACKBEAT, 8),
      shaker: d(SHAKE_16, 8),
      snareRoll: [...repeat(DRAG, 6), ...ROLL_UP, ...ROLL_32],
    })),

    // The stream gives out under them. The climb ought to land on D; it
    // lands on B minor instead, one hit, and the harp falls away down the
    // five notes into the wind. Only the stream's top note is left, ticking.
    fall: section('fall', 2, inKey(0, {
      trumpet: lay(2, [0, held(midi('D5'), 4)]),
      horns: lay(2, [0, held(midi('F#4'), 4)]),
      trombone: lay(2, [0, held(midi('B2'), 4)]),
      violinsSpic: lay(2, [0, [midi('B5')]]),
      cellosSpic: lay(2, [0, [midi('B2')]]),
      bassDrum: lay(2, [0, ['x']]),
      taiko: lay(2, [0, ['x']]),
      koto: repeat(STREAM_TOP, 2),
      harp: lay(2, [0.25, m16('F#6 E6 D6 B5 A5 F#5 E5 D5 B4 A4 F#4 E4 D4 B3 A3 F#3')]),
      glock: lay(2, [0.25, m16('F#6 E6 D6 B5 A5 F#5 E5 D5')]),
      violinsTrem: lay(2, [0.25, m('F#5 - E5 - D5 - B4 - | A4 - - - - -')]),
      cellosSoft: lay(2, [0.5, held(midi('B2'), 48)]),
      wind: lay(2, [0.5, held(67, 48)]),
      timpRoll: lay(2, [1, timpRoll('B')]),
    })),

    // The umbrella opens (the snap), and they float: the pulse at walking
    // weight again. Her motif on the oboe; the flute takes it a step up and
    // keeps climbing; then a horn calls the cell from below, and a run and a
    // roll take them back in.
    glide: section('glide', 6, inKey(0, {
      snap: lay(6, [0, held(58, 12)]),
      koto: repeat(STREAM, 6),
      pick: repeat(STREAM, 6),
      cellosPizz: on('G2 D3 E2 B2 G2 A2', WALK),
      bassPizz: on('G1 D2 E1 B1 G1 A1', TRESILLO),
      harpSoft: over('G D Em Bm G A', RIPPLE, 3),
      violinsSoft: pad('G D Em Bm G A', 1, 4),
      violas: pad('G D Em Bm G A', 2, 3),
      cellosSoft: pad('G D Em Bm G A', 0, 2),
      oboe: lay(6, [0, HERS]),
      flute: lay(6, [2, HERS_ON]),
      hornsSoft: lay(6, [4, transpose(RISING_CELL, -12)]),
      violins: lay(6, [5.5, m16('A4 B4 C#5 D5 E5 F#5 G5 A5')]),
      frameDrum: d(COUNT_332, 6),
      tap: repeat(TAPS, 6),
      shaker: d(SHAKE_8, 6),
      wind: lay(6, [0, held(63, 80)]),
      timpRoll: lay(6, [5, timpRoll('A')]),
      snareRoll: lay(6, [5, ROLL_UP]),
      swell: swellInto(6),
    })),

    // Up the cliff. THE RISE with the brass on it: trumpets and horns under
    // the violins, trombones and tuba holding the floor, a real snare now.
    cedarsC: section('cedarsC', 8, inKey(0, {
      violins: RISE,
      flute: RISE,
      sun: RISE,
      trumpet: transpose(RISE, -12),
      horns: transpose(RISE, -12),
      trombone: pad(RISE_CHORDS, 0, 2),
      tuba: pad(RISE_CHORDS, 0, 1),
      cellos: pad(RISE_CHORDS, 0, 2),
      violas: pad(RISE_CHORDS, 1, 3),
      glock: lay(8, [0, transpose(RISING_CELL, 12)], [4, transpose(RISING_CELL, 12)]),
      violinsSpic: repeat(FLOOD, 8),
      koto: repeat(STREAM, 8),
      pick: repeat(STREAM, 8),
      cellosSpic: over(RISE_CHORDS, DRIVE, 2),
      bassSpic: over(RISE_CHORDS, DIG, 1),
      harp: lay(8, [3.5, PETALS_DOWN]),
      timpani: timp('G A F# B G A B C', T_POUND),
      bassDrum: d(COUNT_332, 8),
      taiko: d(QUICK_332, 8),
      taikoHigh: [...d(HIGH_DRUM, 7), ...d(FILL)],
      snare: [...d(BACKBEAT, 7), ...d(FILL)],
      snareRoll: repeat(DRAG, 7).concat(rest(1)),
      shaker: d(SHAKE_16, 8),
      crash: every(8, 4),
      impact: every(8, 8),
    })),

    // ===== STAGE 3, THE CLOUD AND THE FROST (B minor) =====

    // Into the cloud: white all round, and the drums stop. The stream is
    // still there, muffled, the only thing to see. Warm low chords
    // over a bass climbing by step (E, F#, G, A, A#), a harp climbing each
    // chord on the 3-3-2, a clarinet with the cell, twice, the second from
    // higher. Then a glass note from below, ticking faster and faster.
    cloud: section('cloud', 8, inKey(0, {
      hornsSoft: pad('Em F#m G A/F# Em F#m G A/F#', 0, 3),
      violas: pad('Em F#m G A/F# Em F#m G A/F#', 1, 3),
      cellosSoft: pad('Em F#m G A/F# Em F#m G A/F#', 2, 2),
      cellos: repeat(m('E2 - - - - - - - | F#2 - - - - - - - | G2 - - - - - - - | A2 - - - A#2 - - -'), 2),
      bassPizz: repeat(m('E2 - - E2 - - E2 - | F#2 - - F#2 - - F#2 - | G2 - - G2 - - G2 - | A2 - - A2 - - A#2 -'), 2),
      harpSoft: over('Em F#m G A/F# Em F#m G A/F#', CLIMB, 3),
      kotoFar: repeat([...repeat(STREAM, 3), ...STREAM_CLOUD], 2),
      clarinet: lay(8, [0, m(`${RISE_CELL} | - - - - . . . .`)], [4, m('D5 E5 G5 A5 . B5 - - | - - - - . . . .')]),
      vibes: lay(8, [1.5, m('B5 - - - | F#5 - - - - - - -')], [5.5, m('E5 - - -')]),
      heart: every(8, 1),
      glass: lay(8, [6, [...m('F#6 F#6 F#6 F#6'), ...m16('F#6 F#6 F#6 F#6 F#6 F#6 F#6 F#6')]], [7, [...m16('F#6 F#6 F#6 F#6 F#6 F#6 F#6 F#6'), ...m32('F#6 F#6 F#6 F#6 F#6 F#6 F#6 F#6 F#6 F#6 F#6 F#6 F#6 F#6 F#6 F#6')]]),
      wind: lay(8, [0, held(61, 80)], [4, held(62, 80)]),
      timpRoll: lay(8, [7, timpRoll('F#')]),
      snareRoll: lay(8, [7, ROLL_UP]),
      swell: swellInto(8),
    })),

    // The frost. The ride doubles: the big drum on every beat, everything
    // galloping, and the bass an octave down, climbing a half-step or a step
    // a bar and only getting home when it starts again. THE RISE in the
    // minor on the horns and trombones; the second time the trumpets,
    // violins, flute and whistle on top. The stream is one frozen note, the
    // high strings hold it the whole way, and glass shatters down behind.
    frost: section('frost', 16, inKey(0, {
      trumpet: lay(16, [8, transpose(FROST, -12)]),
      horns: repeat(transpose(FROST, -12), 2),
      trombone: repeat(transpose(FROST, -24), 2),
      violins: lay(16, [8, FROST]),
      flute: lay(16, [8, FROST]),
      sun: lay(16, [8, FROST]),
      violinsTrem: repeat(held(midi('F#5'), 2 * BAR), 8),
      koto: repeat(STREAM_FROZEN, 16),
      pick: repeat(STREAM_FROZEN, 16),
      tubaBig: repeat(long(FROST_BASS), 2),
      cellosBig: repeat(transpose(long(FROST_BASS), 12), 2),
      violas: pad(`${FROST_CHORDS} ${FROST_CHORDS}`, 1, 3),
      violinsSpic: arp(`${FROST_CHORDS} ${FROST_CHORDS}`, RACE, 4),
      cellosSpic: repeat(on(FROST_BASS, GALLOP), 2),
      braam: repeat(transpose(long(FROST_BASS), 12), 2),
      bassSpic: repeat(on(FROST_BASS, STAMP), 2),
      glass: repeat(['F#6 E6 C#6 A5', 'F#6 D#6 B5 F#5', 'F#6 E6 D6 A5', 'F#6 C#6 A#5 F#5'].flatMap(shatter), 2),
      glock: repeat(['F#6 E6 C#6 A5', 'F#6 D#6 B5 F#5', 'F#6 E6 D6 A5', 'F#6 C#6 A#5 F#5'].flatMap((four) => [...rest(1.5), ...m16(`${four} . . . .`)]), 2),
      timpani: repeat(timp('B C# D D# E F# G A#', T_POUND), 2),
      bassDrum: d(FOUR, 16),
      taiko: d(GALLOP_DRUM, 16),
      taikoHigh: [...d(HIGH_DRUM, 7), ...d(FILL), ...d(HIGH_DRUM, 7), ...d(FILL)],
      snare: [...d(BACKBEAT, 7), ...d(FILL), ...d(BACKBEAT, 7), ...d(FILL)],
      snareRoll: [...repeat(DRAG, 7), ...rest(1), ...repeat(DRAG, 7), ...rest(1)],
      crash: every(16, 4),
      gong: every(16, 16),
      impact: every(16, 8),
    })),

    // Bramble is thrown clear: one hit, and three cuts with no tick,
    // slipping down, on a little whistle over a roll. The hero's fifth on
    // the trumpets and horns as the hook catches the gate's rope, and this
    // time it doesn't come back down. A hit: he's back on, and so is his tick.
    hook: section('hook', 4, inKey(0, {
      recorder: lay(4, [0.25, BRAMBLE_SLIP], [3.125, BRAMBLE_TICK]),
      piccolo: lay(4, [3.125, transpose(BRAMBLE_TICK, 12)]),
      claps: lay(4, [3.125, d('xxx.x...')]),
      trumpet: lay(4, [0, held(midi('D5'), 4)], [1, HERO], [3, held(midi('E5'), 4)]),
      horns: lay(4, [0, held(midi('B3'), 4)], [1, transpose(HERO, -12)], [3, held(midi('C#4'), 4)]),
      trombone: lay(4, [0, held(midi('G2'), 4)], [1, pad('Bm G', 0, 2)], [3, held(midi('A2'), 4)]),
      koto: repeat(STREAM_FROZEN, 4),
      violinsSpic: lay(4, [1, arp('Bm G', RACE, 4)]),
      cellosSpic: lay(4, [1, over('Bm', PEDAL_8, 2)], [2, over('G', PEDAL_16, 2)]),
      bassSpic: lay(4, [1, over('Bm G', PEDAL_8, 1)]),
      tuba: lay(4, [1, long('B1 G1')]),
      timpRoll: lay(4, [0, timpRoll('G')]),
      timpani: lay(4, [1, timp('B G', T_QUARTERS)], [3, timp('A', T_ON_ONE)]),
      snareRoll: lay(4, [1, ROLL_16], [2, ROLL_32]),
      snare: lay(4, [3.5, d('xxxxxxxx')]),
      taiko: lay(4, [0, ['x']], [1, d(FOUR)], [2, d(SHAKE_8)], [3, ['x']]),
      bassDrum: lay(4, [0, ['x']], [1, d(FOUR, 2)], [3, ['x']]),
      crash: lay(4, [0, ['x']], [3, ['x']]),
      impact: lay(4, [3, ['x']]),
      wind: lay(4, [0, held(66, 28)]),
    })),

    // The three of them in a chain on one thin stream. The cell's four
    // notes, climbing, on the violins, flute and whistle, the brass saying
    // them back; the bass still climbing by half-steps (G, G#, A, A#) until
    // it stops on the note under home; then the cells twice as fast, and the
    // fifth note never comes. Everything swells, and cuts dead.
    chain: section('chain', 8, inKey(0, {
      violins: CHAIN_CALL,
      flute: CHAIN_CALL,
      sun: CHAIN_CALL,
      trumpet: CHAIN_ANSWER,
      horns: CHAIN_ANSWER,
      trombone: pad(CHAIN_CHORDS, 2, 2),
      tubaBig: long(CHAIN_BASS),
      cellosBig: transpose(long(CHAIN_BASS), 12),
      violas: pad(CHAIN_CHORDS, 1, 3),
      violinsTrem: lay(8, [4, repeat(held(midi('F#6'), 2 * BAR), 2)]),
      violinsSpic: arp(CHAIN_CHORDS, RACE, 4),
      cellosSpic: transpose([...on('G1 G#1 A1 A#1', GALLOP), ...on('B1 B1 B1 B1', PEDAL_16)], 12),
      bassSpic: [...on('G1 G#1 A1 A#1', STAMP), ...on('B1 B1 B1 B1', PEDAL_8)],
      timpani: timp('G G# A A# B B B B', T_POUND),
      timpRoll: lay(8, [6, timpRoll('B', 0, 2)]),
      taiko: [...d(FOUR, 4), ...d(SHAKE_8, 2), ...d(GALLOP_DRUM, 2)],
      snareRoll: [...repeat(ROLL_8, 4), ...repeat(ROLL_16, 2), ...ROLL_UP, ...ROLL_32],
      bassDrum: d(FOUR, 8),
      snare: lay(8, [0, d(BACKBEAT, 7)], [7, d(FILL)]),
      taikoHigh: lay(8, [4, d(HIGH_DRUM, 4)]),
      crash: every(8, 4),
      swell: swellInto(8),
    })),

    // ===== STAGE 4, ABOVE THE CLOUD (E major) =====

    // One breath. Silence; then a lone violin, the cell's four notes,
    // slowly; and the gap where the fifth ought to be.
    breath: section('breath', 2, inKey(VIEW, {
      soloViolin: lay(2, [0.5, [...held(midi('A4'), 8), ...held(midi('B4'), 8), ...held(midi('D5'), 8), ...held(midi('E5'), 16)]]),
    })),

    // THE VIEW. The late note, on everything, and the chords come home for
    // the first time: gong, the deep drum, the low brass, the bass an
    // octave down. THE RISE on violins, trumpets, horns and the whistle
    // over the choir, the stream in flood under it; then the valley's own
    // tune, all of it, because all of it is down there.
    view: section('view', 16, inKey(VIEW, {
      violinsBig: [...VIEW_RISE, ...VALLEY],
      flute: [...VIEW_RISE, ...VALLEY],
      sun: [...VIEW_RISE, ...VALLEY],
      trumpetBig: transpose([...VIEW_RISE, ...VALLEY], -12),
      hornsBig: [...transpose(RISING_CELL, -12), ...transpose(VIEW_RISE, -12).slice(BAR), ...transpose(VALLEY, -12)],
      trombone: pad(`${VIEW_CHORDS} ${PETAL_CHORDS}`, 0, 2),
      tubaBig: pad(`${VIEW_CHORDS} ${PETAL_CHORDS}`, 0, 1),
      braam: lay(16, [0, held(midi('D2'), 24)], [8, held(midi('D2'), 24)]),
      choirHigh: pad(`${VIEW_CHORDS} ${PETAL_CHORDS}`, 1, 4),
      choirLow: pad(`${VIEW_CHORDS} ${PETAL_CHORDS}`, 2, 3),
      violas: pad(`${VIEW_CHORDS} ${PETAL_CHORDS}`, 1, 3),
      cellosBig: pad(`${VIEW_CHORDS} ${PETAL_CHORDS}`, 0, 2),
      violinsTrem: repeat(held(midi('A5'), 2 * BAR), 8),
      violinsSpic: repeat(FLOOD, 16),
      koto: repeat(STREAM, 16),
      pick: repeat(STREAM, 16),
      harp: lay(16, [3.5, PETALS_DOWN], [7.5, PETALS_UP], [11.5, PETALS_DOWN], [15.5, PETALS_DOWN]),
      glock: lay(16, [4, transpose(RISING_CELL, 12)], [8, transpose(FALLING_CELL, 12)], [10, transpose(FALLING_CELL, 12)]),
      cellosSpic: over(`${VIEW_CHORDS} ${PETAL_CHORDS}`, DRIVE, 2),
      bassSpic: over(`${VIEW_CHORDS} ${PETAL_CHORDS}`, STAMP, 1),
      timpani: timp('D A F# B G A B C D G D A B G A D', T_POUND, VIEW),
      bassDrum: d(COUNT_332, 16),
      taiko: d(QUICK_332, 16),
      snare: [...d(BACKBEAT, 7), ...d(FILL), ...d(BACKBEAT, 7), ...d(FILL)],
      snareRoll: [...repeat(DRAG, 7), ...rest(1), ...repeat(DRAG, 7), ...rest(1)],
      shaker: d(SHAKE_16, 16),
      crash: every(16, 2),
      gong: every(16, 8),
      impact: every(16, 4),
    })),

    // The view, held: one great chord (E, a glow of A, and E again) with the
    // pulse at walking weight under it again, the violins and flute stepping
    // up across it, the horns and then the trumpets calling the cell, then
    // both. The brass and choir let go first; the strings hold on.
    held: section('held', 8, inKey(VIEW, {
      violinsBig: [...held(midi('F#5'), 2 * BAR), ...held(midi('G5'), 2 * BAR), ...held(midi('A5'), 2 * BAR), ...held(midi('A5'), 2 * BAR)],
      flute: [...held(midi('F#6'), 2 * BAR), ...held(midi('G6'), 2 * BAR), ...held(midi('A6'), 2 * BAR), ...rest(2)],
      hornsBig: lay(8, [0, transpose(RISING_CELL, -12)], [4, transpose(RISING_CELL, -12)]),
      trumpetBig: lay(8, [2, m('D5 E5 G5 A5 . B5 - -')], [4, RISING_CELL]),
      trombone: lay(8, [0, pad('D D G G D D', 0, 2)]),
      tubaBig: pad('D D G G D D D D', 0, 1),
      choirHigh: lay(8, [0, pad('D D G G D D', 1, 4)]),
      choirLow: lay(8, [0, pad('D D G G D D', 2, 3)]),
      violas: pad('D D G G D D D D', 1, 3),
      cellosBig: pad('D D G G D D D D', 0, 2),
      koto: repeat(STREAM, 8),
      pick: repeat(STREAM, 8),
      cellosPizz: on('D3 D3 G2 G2 D3 D3 D3 D3', WALK),
      bassPizz: on('D2 D2 G1 G1 D2 D2 D2 D2', TRESILLO),
      frameDrum: d(COUNT_332, 8),
      tap: repeat(TAPS, 8),
      shaker: d(SHAKE_8, 8),
      taikoSoft: lay(8, [0, d(COUNT_332, 6)]),
      timpani: lay(8, [0, timp('D', T_ON_ONE, VIEW)], [2, timp('G', T_ON_ONE, VIEW)], [4, timp('D', T_ON_ONE, VIEW)]),
      bassDrum: lay(8, [0, ['x']], [2, ['x']], [4, ['x']]),
      crash: lay(8, [0, ['x']], [4, ['x']]),
      impact: lay(8, [0, ['x']]),
    })),

    // Set down at the summit's steps, in falling snow and petals. The
    // stream thins out: a horn with the cell, a solo violin answering; the
    // flute with the valley's opening and its last line; then only the
    // stream's top note, the bells let the cell fall, slowly, and its last
    // note takes its time. One glass note stays.
    settle: section('settle', 10, inKey(VIEW, {
      koto: [...repeat(STREAM, 6), ...repeat(STREAM_TOP, 2), ...rest(2)],
      pick: [...repeat(STREAM, 4), ...rest(6)],
      cellosPizz: lay(10, [0, on('D3 D3 B2 G2 D3 G2 A2 D3', WALK)]),
      harpSoft: lay(10, [0, over('D D Bm G D G A D', RIPPLE, 3)], [8.5, held(midi('D3'), 16)]),
      violinsSoft: pad('D D Bm G D G A D D D', 1, 4),
      violas: lay(10, [0, pad('D D Bm G D G A D', 2, 3)]),
      cellosSoft: pad('D D Bm G D G A D D D', 0, 2),
      hornsSoft: lay(10, [0, transpose(RISING_CELL, -12)]),
      soloViolin: lay(10, [2, m('F#5 - - A5 - - C#6 - | B5 - - - - - . .')]),
      flute: lay(10, [4, VALLEY_OPENING], [6, VALLEY_LAST_LINE]),
      glock: lay(10, [8, m('B6 - A6 - F#6 - E6 -')], [9.25, held(midi('D6'), 16)]),
      glass: lay(10, [9.25, held(midi('F#6'), 24)]),
      frameDrum: lay(10, [0, d(COUNT_332, 4)]),
      shaker: lay(10, [0, d(SHAKE_8, 6)]),
      wind: lay(10, [6, held(61, 96)]),
    })),
  },

  order: [
    'gate', 'liftA', 'liftB',
    'cedarsA', 'cedarsB', 'fall', 'glide', 'cedarsC',
    'cloud', 'frost', 'hook', 'chain',
    'breath', 'view', 'held', 'settle',
  ],
};
