import { midi } from './parts/chapter7.js';

// "A Place Set" (draft, 5 Dec 2026): a grand piano on its own, for somewhere
// in the valley that is kept ready and stands empty. The third piano piece
// for chapter 7. "Two Stairs at a Time" climbs; "Coming Up Again" runs and
// never stops. This one is about the gaps. It says a little, and then it
// waits while that rings, and the waiting is the full part. Minor, low on
// the piano, and kind with it. What it borrows from the piano piece we like
// is how it works, never its notes
// (notes/music-reference/what-makes-egg-room-work.md).
//
// One piano, played with weight, the pedal down through every wait.
// E minor, 161, phrases of uneven length (it isn't counted in fours).
//
// THE TUNE is four notes, a snap and a lean:
//
//     THE SNAP: a quick E and straight onto a long G (short, LONG).
//     THE LEAN: a jump up to a note that doesn't belong to the chord coming
//       in under it, held, and then one step down onto the note that does
//       (LONG, and let go).
//
// The snap never changes. The lean does: the jump is a third the first time
// (B, falling to A), then a fifth (D, to C), a sixth (E, to D), and at last
// a seventh (F sharp, to E). Same four notes' worth of rhythm each time, one
// wider reach. The chord lands with the leaning note, low octave just
// ahead of it, and after the step down there is nothing new for half a
// second or more while it rings. The middle part turns it over: the snap
// falls, the lean comes from underneath and steps up, and each one sits
// lower than the last. The tune has no pedal of its own, so the lean clears
// when it resolves.
//
// THE RUNNING NOTES come in bursts, four to nine quick notes, up through the
// chord that is ringing or down out of it, and stop. Nothing runs for long.
// Between bursts there are single notes left by themselves in the pedal.
//
// THE WAITS: after every landing; after the bursts; and the longest ones
// after the notes that don't belong. The first time round the tune starts
// with no bass under it at all.
//
// THE CHORDS, under each lean:
//   A minor; then F, a half step above home, with home's E still in it;
//   B MINOR (the D natural); then A MAJOR with C sharp in the bass, where
//   the key says A minor, and B MAJOR over D sharp: both kinds of B, a few
//   bars apart.
//   The second time, the bass climbs C sharp, D sharp, and then drops to a
//   low C instead of landing on E: C major, the tune's G on top.
//   The last time it does land: E MAJOR, a G sharp on top, the only time
//   home is major. Then the G sinks to G natural, there is a bare B with no
//   third, one D sharp by itself, late, and the tune starts again.
//
// SHORT AGAINST LONG: nearly everything rings. Two or three chords are
// struck and let go at once, with the pedal up.
//
// The intro plays once; then it loops from A, about 35 bars, 52 seconds:
//
//   intro   a low E, a few notes up from it, left hanging
//   A       the tune four times, alone, each lean wider; B major, hanging
//   A2      the tune with the bass under it and the octave below; the climb
//           C sharp, D sharp, and the drop to C
//   B       the tune turned over, sinking: C, A minor, F sharp under it; then
//           the tune by itself, and single notes
//   C       the tune at full weight; F; the climb again, and E MAJOR;
//           the bare B, the D sharp

const NAME = 'A Place Set';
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
// A token can start a 16th late ('./G4'): the bass of a landing is struck
// like that, just ahead of the beat, the way a hand spreads a big chord. A line can be played again an octave off (`also: [12]`), one softer.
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
      // Let go, a held note is gone in about half a second: the waits are
      // real ones, with only the room left in them.
      release: { n: 0.6, s: 0.13, x: 0.1 }[touch],
      // Plenty of room on the held notes: the gaps are filled by what rings.
      reverb: touch === 's' ? 0.2 : 0.75,
      pan,
      // The recordings have next to nothing above 2 kHz, so every note gets
      // a lift around 3 kHz, more of it the harder the note is hit. A lift
      // (peaking), never a shelf: a shelf raises the recordings' hiss too.
      filter: { type: 'peaking', frequency: 3000, q: 0.8, gain: 12 + level * 0.5 },
      humanize: { time: 0.006, volume: 0.06 },
    }),
  };
}

function partOf(name, lines) {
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

// One pedal for the whole piano: every line of a part shares it.
const part = (name, pedal, lines) => partOf(name, lines.map((line) => ({ pedal, ...line })));

// ------------------------------------------------------------------ the music

const sections = {
  // A low E; a few notes up from it; the last one left.
  intro: part('intro', 'P------- --', [
    { level: 6, text: 'E1+E2 - - - - - - - | - -' },
    { level: 5, text: '. . . B2 E3 F#3 G3 B3 | - -' },
  ]),

  // The tune, alone, four times. Landings: A minor | F | B minor |
  // A over C sharp, the tune stepping down by itself, B MAJOR over D sharp.
  A: part('A', `
      P---P--- -------- ..
      P---P--- ------..
      P---P--- --------
      P---P--- --P-P-P- ------`, [
    // The tune.
    { level: 6, ring: true, pedal: '', text: `
      {5} E4 {6} G4 - - {7} B4^ - - {6} A4 | - - - . . . . . | . .
      {5} E4 {6} G4 - - {7} D5^ - - {6} C5 | - - - - . . . . |
      {5} E4 {6} G4 - - {7} E5^ - - {6} D5 | - - - - . . . . |
      {6} E4 {7} G4 - - {8} F#5 - - {7} E5 | - - {6} D5 - C#5 - {7} B4 - | - - - - . .` },
    // The chord under the landing; once, the same again softer a beat on.
    { level: 5, text: `
      . . . . C4+E4 - - . | . . . . . . . . | . .
      . . . . A3+E4 - {4} A3+C4 - | . . . . . . . . |
      {5} . . . . D4+F#4 - - . | . . . . . . . . |
      . . . . {6} A3+E4 - - . | . . . . . . {5} F#3+B3 - | - - . . . .` },
    // The bass, a touch ahead of the landing.
    { level: 6, text: `
      . . . ./A1+A2 - - - - | - - - - - - - - | - -
      . . . ./F1+F2 - - - - | - - - - - - - - |
      . . . ./B1+B2 - - - - | - - - - - - - - |
      . . . {7} ./C#2+C#3 - - - - | - - - - - {6} ./D#2+D#3 - - | - - - - - -` },
    // The bursts, and the single notes.
    { level: 5, text: `
      . . . . . . E3 A3 | C4 E4 G4 E4 D4 C4 A3 E3 | - -
      . . . . . . . . | C3 F3 A3 C4 E4 A4 - - |
      . . . . . . F#3 - | B3 - F#4 D4 B3 F#3 D3 B2 |
      . . . . . . E3 A3 | C#4 E4 . . . . . . | . A3 - - {6} B1 -` },
  ]),

  // The tune with the bass under it. Landings: A minor | F | B minor |
  // A over C sharp, then B over D sharp, a chord on each step up.
  A2: part('A2', `
      P---P--- ------..
      P---P--- -----.P-
      P---P--- --------
      P---P--- ----P---`, [
    { level: 7, ring: true, also: [-12], pedal: '', text: `
      {6} E4 {7} G4 - - {8} B4^ - - {7} A4 | - - - - . . . . |
      {6} E4 {7} G4 - - {8} D5^ - - {7} C5 | - - - - . . . . |
      {6} E4 {7} G4 - - {8} E5^ - - {7} D5 | - - - - . . . . |
      {6} E4 {7} G4 - - {8} F#5 - - {7} E5 | - - - - {8} F#5 - - -` },
    { level: 5, text: `
      . . G3 - {6} C4+E4 - {5} C4+E4 . | . . . . . . . . |
      {5} . . G3 - {6} A3+C4+E4 - {5} A3+C4 . | . . . . . {7} F3+A3+C4' . . |
      {5} . . G3 - {6} D4+F#4 - {5} B3+D4 . | . . . . . . . . |
      {5} . . G3 - {6} A3+E4 - - . | . . . . F#3+B3 - - .` },
    { level: 7, text: `
      E1+E2 - - ./A1+A2 - - - - | - - - - - - {5} B1' . |
      {7} E1+E2 - - ./F1+F2 - - - - | - - - - - - - - |
      E1+E2 - - ./B1+B2 - - - - | - - - - - - - - |
      E1+E2 - - {8} ./C#2+C#3 - - - - | - - - ./D#2+D#3 - - - -` },
    { level: 5, text: `
      . . . . . . . E3 | A3 B3 C4 E4 A4 E4 - - |
      . . . . . . . . | C3 F3 A3 C4 . . . . |
      . . . . . . . F#3 | B3 D4 F#4 D4 B3 F#3 D3 B2 |
      . . . . . . . E3 | A3 C#4 E4 A4 . B3 D#4 F#4` },
  ]),

  // The drop to C, and the tune turned over, sinking:
  // C | A minor | A minor with F sharp under it | the tune alone; a low B; B minor in
  // single notes.
  B: part('B', `
      P------P --------
      P---P--- --------
      P---P--- --------
      P---P--- P------- ----`, [
    { level: 7, ring: true, pedal: '', text: `
      {8} G5^ - - - {7} D5 - - E5 | - - - - . . . . |
      {6} E5 {7} C5 - - B4^ - - {6} C5 | - - - - . . . . |
      {5} C5 {6} A4 - - G4^ - - {5} A4 | - - - - . . . . |
      {5} A4 F#4 - - E4^ - - F#4 | - - - - . . . . | . . . .` },
    { level: 6, text: `
      ./E4+G4+B4 - - . {5} G3+B3 - - {6} G3+C4 | - - - . . . . . |
      {5} ./C4 - - . ./A3+E4 - C4+E4 . | . . . . . . . . |
      ./C4 - - . ./C4+E4 - A3+C4 . | . . . . . . . . |
      . . . . . . . . | . . D4 - - F#3 - - | - . . .` },
    { level: 8, text: `
      C1+C2 - - - - - - - | - - - - - - - - |
      {6} A1+A2 - - - - - - - | - - - - - - - - |
      F#1+F#2 - - - - - - - | - - - - - - - - |
      . . . . . . . B1 | - - - - - - - - | - - - -` },
    { level: 5, text: `
      . . . . . . . . | . . G4 E4 C4 G3 E3 . |
      . . . . . . . . | C5 A4 E4 C4 A3 E3 - - |
      . . . . . . . . | A4 E4 C4 A3 F#3 . . . |
      . . . . . . . . | . . . . . . . . | {5} B2 D3 {6} F#3 B3` },
  ]),

  // The tune at full weight: A minor | F | A over C sharp, B over D sharp,
  // E MAJOR, and up the piano | G natural, a bare B, one D sharp.
  C: part('C', `
      P---P--- ------..
      P---P--- ------.P
      P---P--- ----P--- P------- ----
      P---P--- ----`, [
    { level: 8, ring: true, also: [-12], pedal: '', text: `
      {7} E4 {8} G4 - - B4^ - - {7} A4 | - - - - . . . . |
      {7} E4 {8} G4 - - D5^ - - {7} C5 | - - - - . . . . |
      {7} E4 {8} G4 - - F#5^ - - E5 | - - - - {8} F#5 - - - | G#5^ - - - - - - - | - - - - |
      . . . . . . . . | . . . .` },
    // The end by itself: the G sunk back to G natural, the F sharp over B.
    { level: 5, ring: true, text: `
      . . . . . . . . | . . . . . . . . |
      . . . . . . . . | . . . . . . . . |
      . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . |
      G4 E4 - - F#4 - - - | - - - -` },
    { level: 6, text: `
      G3+B3 - - - C4+E4 - C4+E4 - | . . . . . . . . |
      G3+B3 - - - A3+C4+E4 - A3+C4 - | . . . . . . . {7} E3+G3+B3' |
      {6} G3+B3 - - - A3+E4 - - . | . . . . F#3+B3 - - . | {7} G#3+B3+E4 - - - - - - - | - - - - |
      . . . . . . . . | . . . .` },
    { level: 8, text: `
      E1+E2 - - ./A1+A2 - - - - | - - - - - - {6} B1' . |
      {8} E1+E2 - - ./F1+F2 - - - - | - - - - - - - E1+E2' |
      . . . ./C#2+C#3 - - - - | - - - ./D#2+D#3 - - - ./E1+E2 | - - - - - - - - | - - - - |
      . . . {5} ./B1+B2 - - - - | - - - -` },
    { level: 5, text: `
      . . . . . . E3 A3 | C4 E4 A4 E4 A4 C5 E5 - |
      . . . . . . . . | F3 A3 C4 F4 A4 C5 . . |
      . . . . . . . E3 | A3 C#4 E4 A4 . B3 D#4 F#4 | . . . B3 E4 G#4 B4 E5 | {6} B5 - {5} E5 - |
      . . . . . . . {4} A3 | - {5} D#4 - -` },
  ]),
};

export const PLACE_SET_THEME = {
  title: NAME,
  bpm: 161,
  stepsPerBeat: 4,
  volume: 1.8,
  limit: 1.5,
  instruments: Object.fromEntries(used),
  sections,
  order: ['intro', 'A', 'A2', 'B', 'C'],
  loopFrom: 1,
};
