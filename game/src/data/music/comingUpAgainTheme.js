import { midi } from './parts/chapter7.js';

// "Coming Up Again" (draft, 5 Dec 2026): a grand piano on its own, for a
// quiet spot in the valley where somebody planted something years ago and it
// still comes up. The second piano piece for chapter 7. "Two Stairs at a
// Time" climbs and makes a statement; this one runs. It should feel like
// remembering something good: warm, a bit sore, not jolly. What it borrows
// from the piano piece we like is how it works, never its notes
// (notes/music-reference/what-makes-egg-room-work.md).
//
// One piano, played with weight, pedal down and changed twice a bar.
// D major, four in a bar, 161.
//
// THE RUNNING NOTES never stop. From the first bar to the loop there is a
// note on every 8th, rolling up through the chord and back in the middle of
// the piano, the pedal letting each one ring into the next. In the first
// half it rocks in a small space (up three, back one, up three, back two);
// from the middle on it opens out into a wide wave from low down. The bass
// is an octave at the very bottom at the head of each bar.
//
// THE TUNE is four bars and it comes back all the time:
//
//     a long note, a quick one, two steady ones, drifting down
//       (F sharp, E, D, A);
//     an answer that turns round and goes up, and holds (B, C sharp, E);
//     the first bar again, note for note;
//     the answer again, ending somewhere else.
//
// Every phrase in the song is that first bar's rhythm (long, quick, steady,
// steady). In the middle part it starts a third lower, in the minor; at the
// top it starts on a high B.
//
// THE CHORDS are the warm ones. The tune starts on G, not on home (D), and
// walks G, A, F sharp minor, B minor, so it never quite sits down. The
// colours, each placed once and held:
//   B minor where the first part's tune reaches for home, and then a
//     C natural in the bass under a D chord;
//   G MAJOR TURNING TO G MINOR, a bar each: in the second part the tune's
//     first bar comes round a half step high and ends on a B flat; at the
//     top the tune itself goes B, then B flat;
//   an F sharp MAJOR chord (A sharp in the bass) to lean into the minor
//     middle;
//   B FLAT then C, a step under home each, with the tune's first bar gone
//     flat over them (F natural, E, D, B flat), before D major opens and
//     the tune comes back whole;
//   an E chord with a G sharp in the bass at the top.
// Home (D) is kept back: the bass only lands on it when the last part opens.
// It ends on A, hanging, and loops back to G.
//
// SHORT AGAINST LONG: the tune and the chords under it are held. In the
// second and middle parts there are dry chords, struck and let go at once,
// off the beat between the tune's notes, while the running notes carry on
// under them.
//
// The intro plays once (2 bars); then it loops from A, 34 bars, about 51
// seconds:
//
//   intro   2 bars    the running notes alone, over A
//   A       8 bars    the tune, in the middle of the piano; C natural
//   A2      8 bars    the tune with the octave below; dry chords; G minor;
//                     F sharp major
//   B       8 bars    B minor, the bass walking down; the tune's rhythm, low;
//                     B flat, C, growing
//   C       8 bars    D major: the tune whole, both hands wide; the high B,
//                     then B flat; A, hanging
//   out     2 bars    the running notes go up the piano and come back

const NAME = 'Coming Up Again';
const STEPS_PER_8TH = 2;

// ------------------------------------------------------------------ writing
// A part is a list of lines played together. A line is text, one token an
// 8th ('|' is only for the eye):
//   G4          a note            G4+B4+D5    a chord
//   -           hold it on        .           nothing
//   A4/B4       two 16ths
//   G4'         short and dry: let go at once, and the pedal doesn't catch it
//   G4^         an accent: one louder
//   {5}         from here on, play at 5 (1 is a whisper, 8 is everything)
// A line can have a pedal of its own, a token an 8th: 'P' puts it down (or
// changes it), '-' keeps it down, '.' is up. A note still sounding when
// its time is up rings on until the pedal next moves.
// A line can be played again an octave off (`also: [12]`), one softer.
// A line with `ring: true` (the tune) gets a faint, quick copy of each note
// an octave up: the ring a hard-struck string has, which the recordings are
// missing.

const LEVELS = [0, 0.05, 0.07, 0.095, 0.125, 0.165, 0.215, 0.28, 0.36];

function readLine(text, start = 4) {
  const events = [];   // { at, steps, notes, short, level }
  let level = start;
  let at = 0;
  let last = null;
  const one = (token, steps) => {
    if (token === '.') last = null;
    else if (token === '-') {
      if (!last) throw new Error(`${NAME}: a '-' with nothing to hold in: ${text}`);
      last.steps += steps;
    } else {
      const short = token.includes("'");
      const accent = token.includes('^');
      const notes = token.replace(/['^]/g, '').split('+').map(midi);
      last = { at, steps, notes, short, level: Math.min(8, level + (accent ? 1 : 0)) };
      events.push(last);
      if (short) last = null;
    }
    at += steps;
  };
  for (const token of text.split(/[\s|]+/).filter(Boolean)) {
    const mark = token.match(/^\{(\d)\}$/);
    if (mark) { level = Number(mark[1]); continue; }
    const parts = token.split('/');
    if (parts.length === 1) one(token, STEPS_PER_8TH); else parts.forEach((p) => one(p, 1));
  }
  return { events, length: at };
}

// Where the pedal next moves after `step` (or null if it's up there).
function pedalEnds(text) {
  const tokens = text.split(/[\s|]+/).filter(Boolean).join('').split('');
  return (step) => {
    const i = Math.floor(step / STEPS_PER_8TH);
    if (i >= tokens.length || tokens[i] === '.') return null;
    let k = i + 1;
    while (k < tokens.length && tokens[k] === '-') k++;
    return k * STEPS_PER_8TH;
  };
}

// Tracks are made as they're needed: one for each loudness, touch and part
// of the keyboard, and as many of each as there are notes sounding at once.
const used = new Map();   // track name -> its instrument
function instrumentFor(level, touch, note) {
  const band = note < 48 ? 'l' : note < 72 ? 'm' : 'h';
  const pan = { l: -0.2, m: 0, h: 0.2 }[band];
  const volume = touch === 'x' ? LEVELS[level] * 0.22 : LEVELS[level];
  return {
    key: `${touch}${level}${band}`,
    make: () => ({
      sample: 'grandPiano',
      volume,
      release: { n: 1, s: 0.13, x: 0.1 }[touch],
      reverb: touch === 's' ? 0.12 : 0.6,
      pan,
      // The recordings have next to nothing above 2 kHz, so every note gets
      // a lift around 3 kHz, more of it the harder the note is hit. A lift
      // (peaking), never a shelf: a shelf raises the recordings' hiss too.
      filter: { type: 'peaking', frequency: 3000, q: 0.8, gain: 12 + level * 0.5 },
      humanize: { time: 0.006, volume: 0.06 },
    }),
  };
}

function part(name, lines) {
  let length = null;
  const notes = [];   // { at, steps, note, level, touch }
  for (const line of lines) {
    const { events, length: n } = readLine(line.text, line.level);
    if (length !== null && n !== length) throw new Error(`${NAME} ${name}: a line is ${n} steps, the first is ${length}: ${line.text}`);
    length = n;
    const pedal = line.pedal ? pedalEnds(line.pedal) : () => null;
    for (const e of events) {
      let steps = e.steps;
      if (e.short) steps = 1;
      else {
        const end = pedal(e.at + e.steps - 1);
        if (end !== null) steps = Math.max(steps, end - e.at);
      }
      for (const shift of [0, ...(line.also ?? [])]) {
        const level = Math.max(1, e.level - (shift ? 1 : 0));
        for (const n of e.notes) {
          const note = n + shift;
          notes.push({ at: e.at, steps, note, level, touch: e.short ? 's' : 'n' });
          if (line.ring && !e.short && note >= 60 && note + 12 <= 100) {
            notes.push({ at: e.at, steps: 1, note: note + 12, level, touch: 'x' });
          }
        }
      }
    }
  }
  const section = {};
  const free = {};   // track -> the step it's free from
  notes.sort((a, b) => a.at - b.at);
  for (const n of notes) {
    const steps = Math.min(n.steps, length - n.at);
    const { key, make } = instrumentFor(n.level, n.touch, n.note);
    let lane = 1;
    while ((free[`${key}_${lane}`] ?? 0) > n.at) lane++;
    const track = `${key}_${lane}`;
    if (!used.has(track)) used.set(track, make());
    section[track] ??= Array(length).fill('.');
    section[track][n.at] = n.note;
    for (let k = 1; k < steps; k++) section[track][n.at + k] = '-';
    free[track] = n.at + steps;
  }
  return section;
}

const BAR = 'P-------';          // down for the bar
const HALF = 'P---P---';         // changed half way
const bars = (n, bar = HALF) => Array(n).fill(bar).join(' ');

// The running notes are leant on a little so they roll instead of ticking:
// the first note of each bar and the top of each wave are one louder.
// `tops` says which 8ths of the bar those are.
function roll(text, tops) {
  let i = 0;
  return text.split(/\s+/).filter(Boolean).map((token) => {
    if (token === '|' || token.startsWith('{')) return token;
    const at = i++ % 8;
    return tops.includes(at) ? `${token}^` : token;
  }).join(' ');
}
const SMALL = [0, 5];   // up three, back one, up three, back two
const WIDE = [0, 4];    // up five, back three

// ------------------------------------------------------------------ the music

const sections = {
  // The running notes on their own, over a low A, growing.
  intro: part('intro', [
    { level: 3, pedal: bars(2), text: roll(`
      A3 D4 E4 D4 E4 G4 E4 C#4 | {4} A3 D4 E4 D4 E4 G4 {5} E4 C#4`, SMALL) },
    { level: 5, pedal: bars(2, BAR), text: 'A1+A2 - - - - - - - | A2 - - - - - - -' },
  ]),

  //   G | A (its D hanging, then C sharp) | F sharp minor | B minor |
  //   G | A | B minor, where D was due | D over C natural
  A: part('A', [
    // The tune.
    { level: 7, ring: true, text: `
      {7} F#5 - - {6} E5 D5 - A4 - | {6} B4 - - C#5 {7} E5 - - - |
      {7} F#5 - - {6} E5 D5 - A4 - | {6} B4 - - D5 {7} C#5 - {6} D5 E5 |
      {7} F#5 - - {6} E5 D5 - A4 - | {6} B4 - - C#5 {7} E5 - F#5 - |
      {8} A5 - - - - - {7} F#5 - | E5 - - - - . {6} D5 E5` },
    // Under the tune's long notes: the rest of the chord.
    { level: 5, pedal: bars(8), text: `
      B4+D5 - - . . . . . | E4+G4 - - . A4+C#5 - - - |
      A4+C#5 - - . . . . . | D4+F#4 - - . F#4+A4 - . . |
      B4+D5 - - . . . . . | E4+G4 - - . A4+C#5 - . . |
      {6} D5+F#5 - - - - - . . | {5} A4+D5 - - - - . . .` },
    // The bass: an octave at the bottom.
    { level: 6, pedal: bars(8, BAR), text: `
      G1+G2 - - - - - - - | A1+A2 - - - - - - - |
      F#1+F#2 - - - - - - - | B1+B2 - - - - - - - |
      G1+G2 - - - - - - - | A1+A2 - - - - - - - |
      {7} B1+B2 - - - - - - - | {6} C2+C3 - - - - - - -` },
    // The running notes.
    { level: 4, pedal: bars(8), text: roll(`
      G3 D4 F#4 D4 F#4 A4 F#4 D4 | A3 D4 E4 D4 E4 G4 E4 C#4 |
      F#3 C#4 E4 C#4 E4 A4 E4 C#4 | B3 D4 F#4 D4 F#4 A4 F#4 D4 |
      G3 D4 F#4 D4 F#4 A4 F#4 D4 | A3 D4 E4 D4 E4 G4 E4 C#4 |
      {5} B3 D4 F#4 D4 F#4 A4 F#4 D4 | {4} A3 D4 E4 D4 F#4 A4 F#4 D4`, SMALL) },
  ]),

  //   G over B | A | F sharp minor | B minor |
  //   G | G MINOR over B flat | D over A | F sharp MAJOR over A sharp
  A2: part('A2', [
    // The tune again, and the octave below with it, in among the running notes.
    { level: 7, ring: true, also: [-12], text: `
      {8} F#5 - - {7} E5 D5 - A4 - | {7} B4 - - C#5 {8} E5 - - - |
      {8} F#5 - - {7} E5 D5 - A4 - | {7} B4 - - D5 {8} C#5 - {7} D5 E5 |
      {8} F#5 - - {7} E5 D5 - A4 - | {7} G5 - - {6} E5 D5 - Bb4 - |
      {8} F#5 - - - - - {7} E5 - | C#5 - - - - - - -` },
    // The chord under the tune, and dry chords off the beat.
    { level: 6, pedal: bars(8), text: `
      B4+D5 - - . . . . . | E4+G4 - - . A4+C#5 . {7} C#4+E4+A4' . |
      {6} A4+C#5 - - . . . . . | D4+F#4 - - . F#4+A4 . {7} D4+F#4+B4' . |
      {6} B4+D5 - - . . . . . | Bb4+D5 - - . . . {7} G3+Bb3+E4' . |
      {6} A4+D5 - - - - - . . | F#4+A#4 - - - . {7} E4+F#4+A#4' . E4+F#4+A#4'` },
    { level: 7, pedal: bars(8, BAR), text: `
      B1+B2 - - - - - - - | A1+A2 - - - - - - - |
      F#1+F#2 - - - - - - - | B1+B2 - - - - - - - |
      G1+G2 - - - - - - - | Bb1+Bb2 - - - - - - - |
      A1+A2 - - - - - - - | A#1+A#2 - - - - - - -` },
    { level: 5, pedal: bars(8), text: roll(`
      G3 D4 F#4 D4 F#4 A4 F#4 D4 | A3 D4 E4 D4 E4 G4 E4 C#4 |
      F#3 C#4 E4 C#4 E4 A4 E4 C#4 | B3 D4 F#4 D4 F#4 A4 F#4 D4 |
      G3 D4 F#4 D4 F#4 B4 F#4 D4 | G3 D4 E4 D4 E4 Bb4 E4 D4 |
      A3 D4 F#4 D4 F#4 A4 F#4 D4 | F#3 C#4 E4 C#4 E4 F#4 E4 C#4`, SMALL) },
  ]),

  //   B minor | F sharp minor over A | G | D over F sharp |
  //   E minor | D over F sharp | B FLAT | C
  B: part('B', [
    // The tune's rhythm, a third lower and in the minor; then flat; then up.
    { level: 6, ring: true, text: `
      {7} D5 - - {6} C#5 B4 - F#4 - | {6} A4 - - B4 {7} C#5 - - - |
      {7} D5 - - {6} C#5 B4 - G4 - | {6} A4 - - - . D4 F#4 A4 |
      {7} B4 - - {6} A4 G4 - E4 - | {6} F#4 - - A4 {7} D5 - - - |
      . . . . . . . . | . . . . . . . .` },
    { level: 7, ring: true, also: [12], text: `
      . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
      . . . . . . . . | . . . . . . . . |
      {8} F5 - - {7} E5 D5 - Bb4 - | {7} C5 - - D5 {8} E5 - G5 -` },
    { level: 5, pedal: bars(8), text: `
      F#4+B4 - - . . . {6} B3+D4+F#4' . | {5} C#4+F#4 - - . E4+A4 - . {6} C#4+E4+A4' |
      {5} G4+B4 - - . . . {6} B3+D4+G4' . | {5} D4+F#4 - - - . . . . |
      E4+G4 - - . . . {6} G3+B3+E4' . | {5} A3+D4 - - . F#4+A4 - - - |
      {6} Bb4+D5 - - . . . . . | E4+G4 - - . G4+C5 - {7} C5+E5 -` },
    { level: 6, pedal: bars(8, BAR), text: `
      B1+B2 - - - - - - - | A1+A2 - - - - - - - |
      G1+G2 - - - - - - - | F#1+F#2 - - - - - - - |
      E1+E2 - - - - - - - | F#1+F#2 - - - - - - - |
      {7} Bb1+Bb2 - - - - - - - | C2+C3 - - - {8} C1+C2 - - -` },
    // The running notes open out: a wide wave from low down.
    { level: 4, pedal: bars(8), text: roll(`
      F#3 B3 D4 F#4 A4 F#4 D4 B3 | E3 A3 C#4 E4 F#4 E4 C#4 A3 |
      D3 G3 B3 D4 F#4 D4 B3 G3 | D3 F#3 A3 D4 E4 D4 A3 F#3 |
      E3 G3 B3 D4 G4 D4 B3 G3 | D3 A3 D4 F#4 A4 F#4 D4 A3 |
      {5} F3 Bb3 D4 F4 A4 F4 D4 Bb3 | E3 G3 C4 E4 {6} G4 C5 E5 G5`, WIDE) },
  ]),

  //   D | A over C sharp | B minor | E over G sharp |
  //   G | G MINOR over B flat | D over A | A, its D hanging, then C sharp
  C: part('C', [
    // The tune whole, in octaves, the top one a touch softer.
    { level: 8, ring: true, also: [12], text: `
      {8} F#5 - - {7} E5 D5 - A4 - | {7} B4 - - C#5 {8} E5 - - - |
      {8} F#5 - - {7} E5 D5 - A4 - | {7} B4 - - D5 E5 - F#5 A5 |
      {8} B5^ - - A5 G5 - D5 - | {8} Bb5 - - {7} A5 G5 - D5 - |
      {8} F#5 - - - - - {7} D5 E5 | {8} E5 - - - - - - -` },
    { level: 6, pedal: bars(8), text: `
      A4+D5 - - . F#4+A4 - - - | E4+A4 - - . A4+C#5 - - - |
      B4+D5 - - . F#4+B4 - - - | E4+G#4 - - . G#4+B4 - . . |
      {7} D5+G5 - - . B4+D5 - . . | D5+G5 - - . Bb4+D5 - . . |
      A4+D5 - - - - - . . | {6} A4+D5 - - - A4+C#5 - - -` },
    { level: 8, pedal: bars(8, BAR), text: `
      D1+D2 - - - - - - - | C#2+C#3 - - - - - - - |
      B1+B2 - - - - - - - | G#1+G#2 - - - - - - - |
      G1+G2 - - - - - - - | Bb1+Bb2 - - - - - - - |
      A1+A2 - - - - - - - | {7} A1+A2 - - - - - - -` },
    { level: 5, pedal: bars(8), text: roll(`
      D3 A3 D4 F#4 A4 F#4 D4 A3 | E3 A3 C#4 E4 A4 E4 C#4 A3 |
      F#3 B3 D4 F#4 A4 F#4 D4 B3 | E3 B3 D4 E4 G#4 E4 D4 B3 |
      {6} D3 G3 B3 D4 G4 D4 B3 G3 | D3 G3 Bb3 D4 G4 E4 D4 Bb3 |
      D3 A3 D4 F#4 A4 F#4 D4 A3 | {5} E3 A3 D4 E4 G4 E4 D4 A3`, WIDE) },
  ]),

  // A: the running notes go up the piano and come back down to start again.
  out: part('out', [
    { level: 5, pedal: bars(2, BAR), text: `
      A2 E3 A3 C#4 E4 A4 C#5 E5 | {4} A5 E5 C#5 A4 E4 C#4 A3 E3` },
    { level: 6, pedal: bars(2, BAR), text: "A1+A2 - - - - - - - | - - - - - - {7} A1+A2' ." },
    { level: 6, text: ". . . . . . . . | . . . . . . C#4+E4+G4+A4' ." },
  ]),
};

export const COMING_UP_AGAIN_THEME = {
  title: NAME,
  bpm: 161,
  stepsPerBeat: 4,
  volume: 1.5,
  limit: 1.5,
  instruments: Object.fromEntries(used),
  sections,
  order: ['intro', 'A', 'A2', 'B', 'C', 'out'],
  loopFrom: 1,
};
