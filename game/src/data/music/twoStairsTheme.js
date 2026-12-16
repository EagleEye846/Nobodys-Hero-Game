import { midi } from './parts/chapter7.js';

// "Two Stairs at a Time" (draft, 5 Dec 2026): a grand piano on its own, for
// a room in Petalfall with a wooden stair in it. Written again from nothing.
// The goes before it are in notes/music-backup-2026-12-04/: they were soft,
// or walked, or hopped about and came out jolly and boxed in. This one is
// about going UP: it climbs, sighs, climbs further, and near the end it
// comes out above the trees. Minor, and kind with it; never cheery. What it
// borrows from the piano piece we like is how it works, never its notes
// (notes/music-reference/what-makes-egg-room-work.md and scan-feed.md).
//
// One piano, played with weight, the pedal down and changed with the chords
// so it rings and clears. G minor, four in a bar, 161.
//
// THE TUNE is a reach and a sigh:
//
//     THE REACH: three quick notes up in thirds, two stairs at a time
//       (G, B flat, D), landing on a long note one third higher still (F),
//       a note that leans on the chord under it.
//     THE SIGH: the long note steps down, twice, and lets go (E flat, D,
//       then B flat).
//
// It does that twice, the second a step higher, and then it stops sighing:
// the third phrase walks straight up the scale, a chord under every step
// and the bass walking up with it, to a long high note that rings. Every
// phrase after that is the same shape: a rise by step, a crown at the top
// hit hardest and held, a fall away. Each crown is higher than the last:
// the tune starts in the middle of the piano and ends two octaves up.
//
// THE PETALS: in the middle the valley's own five notes turn up (the petal
// cell from "Everything's in Flower": four notes drifting down, a gap, the
// fifth one late), each fall answered by the same steps going up.
//
// SHORT AGAINST LONG: nearly everything rings. A handful of chords are
// struck hard and let go at once, pedal up: one at the end of the first
// part, three at the end of the second, one to stop the big run dead, with
// a gap after it, one before the reach that starts it all again. They are
// the full stops.
//
// THE ODD NOTES are few, so they sting:
//   the second time round, the second sigh starts a fourth higher than
//     it did, over A FLAT, a half step above home, and has the A flat in it;
//   E natural and F sharp in the long climb that follows, where the key
//     says E flat and F;
//   one A flat at the very top of the run before the last part;
//   and the B NATURAL at the end: the last part climbs E flat, F, and
//     comes out on G MAJOR, held, and the reach goes up it once more and
//     lands on an F sharp, high up, left ringing. Then the B sinks back to
//     B flat on the way down, and it starts again in minor.
//
// Major chords are for the crowns; under the first one the chord turns
// minor while the top note holds.
//
// The intro plays once (2 bars); then it loops from A, about 34 bars, 50
// seconds:
//
//   intro   2 bars      a low G, thirds piling up over it; the reach
//   A       8 bars      reach and sigh twice; the first climb; D, hanging
//   A2      7 bars      the tune in octaves; A flat; the long climb, eight
//                       steps, a chord on each; the crown; three hard
//                       chords and a gap
//   B       8 and three quarters    the petals, falling and rising; the
//                       sigh, high up; the run, two octaves and more; one
//                       hard chord; a gap
//   C       8 bars      the top, both hands wide apart: the sigh, then the
//                       sigh turned round and climbing; G major
//   down    2 bars      falling thirds, the B gone flat; the reach again

const NAME = 'Two Stairs at a Time';
const STEPS_PER_8TH = 2;

// ------------------------------------------------------------------ writing
// A part is a list of lines played together. A line is text, one token an
// 8th ('|' is only for the eye):
//   G4          a note            G4+Bb4+D5   a chord
//   -           hold it on        .           nothing
//   A4/B4       two 16ths
//   G4'         short and dry: let go at once, and the pedal doesn't catch it
//   G4^         an accent: one louder
//   {5}         from here on, play at 5 (1 is a whisper, 8 is everything)
// Each line has a pedal of its own, a token an 8th: 'P' puts it down (or
// changes it), '-' keeps it down, '.' is up. A note still sounding when
// its time is up rings on until the pedal next moves.
// A line can also be played again an octave off (`also: [-12]`), one softer.
// And every note from middle C up that isn't short gets a faint, quick copy
// of itself an octave up (and two octaves up, on the hardest hits): the
// ring a hard-struck string has, which the recordings are missing.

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
  const pan = { l: -0.22, m: 0, h: 0.22 }[band];
  const volume = touch === 'x' ? LEVELS[level] * 0.22 : LEVELS[level];
  return {
    key: `${touch}${level}${band}`,
    make: () => ({
      sample: 'grandPiano',
      volume,
      release: { n: 1, s: 0.13, x: 0.1 }[touch],
      reverb: touch === 's' ? 0.1 : 0.55,
      pan,
      // The recordings have next to nothing above 2 kHz, so every note gets
      // a lift around 3 kHz, more of it the harder the note is hit. A lift,
      // not a shelf: a shelf raised everything above it too, the recordings'
      // hiss with it, and it came out as static under the whole song.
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
          // The ring of a struck string: quick, faint, an octave up (and
          // two, on the hardest hits). Not on the low notes: there it only boxes.
          if (!e.short && note >= 60) {
            if (note + 12 <= 100) notes.push({ at: e.at, steps: 1, note: note + 12, level, touch: 'x' });
            if (note + 24 <= 100 && level >= 7) notes.push({ at: e.at, steps: 1, note: note + 24, level: level - 2, touch: 'x' });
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

// Pedals, a bar each. Under the tune the pedal only matters where a note
// should ring past its written length: the long landings, the reach (its
// three notes pile up), the crowns.
const BAR = 'P-------';          // down for the bar
const HALF = 'P---P---';         // changed half way
const WALK = 'P-P-P-P-';         // changed every beat: the climbs
const SIGH = 'P--PP-P-';         // the tune's long note, then each step clean
const LAND = 'P----P--';         // a held note ringing on, then the reach piling up
const HELD = 'P----PPP';         // a held note ringing on, then clean steps
const OFF = '........';
const ped = (...bars) => bars.join(' ');
const times = (n, bar) => Array(n).fill(bar);

// ------------------------------------------------------------------ the music

const sections = {
  // A low G and its fifth, thirds piling up over them with the pedal down;
  // then D in the bass, and the reach.
  intro: part('intro', [
    { level: 7, pedal: ped(BAR, 'P--.....'), text: "G1+G2 - - - - - - - | D2+D3 - - . {8} D1+D2' . . ." },
    { level: 4, pedal: ped(BAR, 'P--.....'), text: ". D3 G3 Bb3 {5} D4 F4 A4 C5 | {6} D5+G5 - - . {7} F#3+A3+C4+D4' . . ." },
    { level: 6, pedal: ped(OFF, LAND), text: '. . . . . . . . | . . . . . G3 Bb3 D4' },
  ]),

  //   Gm | A half-diminished | Cm over B flat | D, its G hanging |
  //   Cm over E flat, Dm over F, Gm, A diminished | B flat, turning to Gm under
  //   the held note | Cm | D hanging, then D major, one short hard chord
  A: part('A', [
    // The tune, in the middle of the piano.
    { level: 6, pedal: ped(SIGH, LAND, SIGH, HELD, WALK, 'P-----PP', SIGH, 'P--..P--'), text: `
      {8} F4 - - {7} Eb4 D4 - {6} Bb3 - | {7} C4 - - - . {6} A3 C4 {7} Eb4 |
      {8} G4 - - {7} F4 Eb4 - {6} C4 - | {7} D4 - - - . {6} D4 Eb4 {7} F4 |
      G4 - A4 - {8} Bb4 - C5 - | {8} D5 - - - - - {7} C5 Bb4 |
      {8} Bb4 - - {7} A4 G4 - {6} Eb4 - | {7} G4 - - F#4 - {6} G3 Bb3 {7} D4` },
    // Under the tune's long notes and the climb: the rest of the chord.
    { level: 5, pedal: ped(HALF, HALF, HALF, HALF, WALK, HALF, HALF, 'P--P-...'), text: `
      {7} Bb3+D4 - - . . . . . | {6} Eb3+G3 - - - . . . . |
      C4+Eb4 - - . . . . . | G3+A3 - - - . . . . |
      C4+Eb4 - D4+F4 - {7} D4+G4 - Eb4+A4 - | F4/Bb4 . . . G4+Bb4 - - - |
      {6} Eb4+G4 - - . . . . . | A3+D4 - - {7} F#3+A3+D4' . . . .` },
    // The left hand: a low octave, then single notes rolling over it.
    { level: 7, pedal: ped(BAR, BAR, BAR, BAR, WALK, BAR, BAR, 'P--P-...'), text: `
      {8} G1+G2 - - - - - - - | {7} A1+A2 - - - - - - - |
      Bb1+Bb2 - - - - - - - | D2+D3 - - - - - - - |
      Eb2+Eb3 - F2+F3 - G2+G3 - A2+A3 - | {8} Bb1+Bb2 - - - - - - - |
      {7} C2+C3 - - - - - - - | D2+D3 - - {8} D1+D2' . . . .` },
    { level: 5, pedal: ped(BAR, BAR, BAR, BAR, WALK, HALF, BAR, 'P--P-...'), text: `
      . D3 G3 Bb3 G3 D3 G2 D3 | . Eb3 G3 A3 G3 Eb3 A2 Eb3 |
      . F3 G3 Bb3 G3 F3 Bb2 F3 | . A2 D3 G3 A3 G3 D3 A2 |
      . Bb2 . D3 . D3 . Eb3 | . F2 Bb2 D3 . G2 D3 G3 |
      . G2 C3 Eb3 G3 Eb3 C3 G2 | . A2 D3 . . . . .` },
  ]),

  //   Gm | A half-diminished | A FLAT | Gm over B flat, A minor over C,
  //   D, Cm over E flat (the climb) | Dm over F, Gm, A diminished, Gm over
  //   B flat | E flat, the crown, turning to Cm under it | D hanging, D, D
  A2: part('A2', [
    // The tune again, and the octave above with it.
    { level: 7, also: [12], pedal: ped(SIGH, LAND, SIGH, WALK, WALK, BAR, 'P--.....'), text: `
      {8} F4 - - {7} Eb4 D4 - {6} Bb3 - | {7} C4 - - - . {6} C4 Eb4 {7} G4 |
      {8} Bb4 - - {7} Ab4 G4 - F4 - | D4 - E4 - F#4 - G4 - |
      A4 - Bb4 - {8} C5 - D5 - | G5 - - - - - - - |
      {7} G4 - - F#4' . F#4' . .` },
    { level: 5, pedal: ped(HALF, HALF, HALF, WALK, WALK, HALF, 'P--.....'), text: `
      Bb3+D4 - - . {7} D3+G3+Bb3' . . . | {5} Eb3+G3 - - - . . . . |
      {6} C4+Eb4 - - . {7} Eb3+Ab3+C4' . . . | {5} G3+Bb3 - A3+C4 - A3+D4 - C4+Eb4 - |
      {6} D4+F4 - D4+G4 - Eb4+A4 - D4+G4 - | G4/Bb4 D5 . . G4+C5+Eb5 - - - |
      {7} A3+D4 - - A3+D4' . A3+C4+D4' . .` },
    { level: 7, pedal: ped(BAR, BAR, BAR, WALK, WALK, BAR, 'P--.....'), text: `
      G1+G2 - - - - - - - | A1+A2 - - - - - - - |
      Ab1+Ab2 - - - - - - - | Bb1+Bb2 - C2+C3 - D2+D3 - Eb2+Eb3 - |
      F2+F3 - G2+G3 - A2+A3 - Bb2+Bb3 - | {8} Eb1+Eb2 - - - - - - - |
      {7} D2+D3 - - D2+D3' . D1+D2' . .` },
    { level: 5, pedal: ped(BAR, BAR, BAR, WALK, WALK, BAR, 'P--.....'), text: `
      . D3 G3 Bb3 G3 D3 G2 D3 | . Eb3 G3 A3 G3 Eb3 A2 Eb3 |
      . Eb3 Ab3 C4 Ab3 Eb3 Ab2 Eb3 | . D3 . G2 . A2 . Bb2 |
      . D3 . D3 . Eb3 . D3 | . Bb2 Eb3 G3 Bb3 - - - |
      . A2 D3 . . . . .` },
    // The crown's own fall: the chord, drifting down from the top.
    { level: 5, pedal: ped(...times(5, BAR), HALF, BAR), text: `
      . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
      . . . . . . . . | . . D6 Bb5 G5 Eb5 C5 G4 | . . . . . . . .` },
  ]),

  //   Cm | Dm | Cm, E flat in the bass | Gm, F in the bass |
  //   Gm | D over A | Gm, B flat in the bass | B flat with A flat on top:
  //   the run
  B: part('B', [
    // The petals: four notes down, a gap, the fifth late; then the same
    // steps going up.
    { level: 6, also: [-12], pedal: ped(BAR, BAR, BAR, BAR, SIGH, HELD, HELD, OFF, '......'), text: `
      G5 F5 D5 C5 . Bb4 - - | C5 D5 F5 G5 . A5 - - |
      {7} D6 C6 A5 G5 . F5 - - | . F5 G5 Bb5 C6 - D6^ - |
      {8} Eb6 - - {7} D6 C6 - {6} Bb5 - | {7} A5 - - - . {6} A5 Bb5 {7} C6 |
      {8} D6 - - - {7} C6 Bb5 {6} G5 F5 | . . . . . . . . | . . . . . .` },
    // Short chords off the beat, dry; later the chord under the tune.
    { level: 6, pedal: ped(...times(4, OFF), HALF, HALF, HALF, OFF, '......'), text: `
      . . Eb3+G3+C4' . . . G3+C4' . | . . A3+D4+F4' . . . A3+F4' . |
      . . G3+A3+C4' . . . G3+C4' . | . . G3+Bb3+D4' . . . Bb3+D4' . |
      {6} G4+Bb4 - - . . . . . | C5+Eb5+F#5 - - - . . . . |
      G4+Bb4+D5 - - - . . . . | . . . . . . . . | . . . . {8} Ab3+D4+F4+Bb4' .` },
    { level: 6, pedal: ped(...times(8, BAR), '----..'), text: `
      C2+C3 - - - - - - - | D2+D3 - - - - - - - |
      Eb2+Eb3 - - - - - - - | F2+F3 - - - - - - - |
      {7} G1+G2 - - - - - - - | A1+A2 - - - - - - - |
      Bb1+Bb2 - - - - - - - | {6} Bb1+Bb2 - - - - - - - | . . . . {8} Bb1+Bb2' .` },
    { level: 4, pedal: ped(...times(8, BAR), '----..'), text: `
      . G2 Eb3 G3 . C3 Eb3 . | . A2 F3 A3 . D3 F3 . |
      . G2 C3 G3 . C3 A3 . | . G2 D3 G3 . D3 Bb3 . |
      {5} . D3 G3 Bb3 D4 Bb3 G3 D3 | . D3 A3 C4 D4 C4 A3 D3 |
      . D3 G3 Bb3 D4 Bb3 G3 D3 | . . . . . . . . | . . . . . .` },
    // The run: both hands, thirds, two octaves and more, into a gap.
    { level: 5, also: [-12], pedal: ped(...times(7, BAR), HALF, 'P---..'), text: `
      . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
      . . . . . . . . | . . . . . . . . | . . . . . . . . |
      Bb3 D4 F4 Ab4 {6} C5 Eb5 G5 Bb5 | {7} D6 F6 Ab6^ - . .` },
  ]),

  //   Cm | Dm | Gm | Gm, F in the bass | E flat | F | G MAJOR | G
  C: part('C', [
    // The tune in octaves, the top one a touch softer.
    { level: 8, also: [12], pedal: ped(SIGH, LAND, SIGH, LAND, SIGH, SIGH, BAR, '--------'), text: `
      {8} G5 - - {7} F5 G5 - Bb5 - | {8} C6 - - - . {7} Bb4 D5 F5 |
      {8} A5 - - {7} G5 F5 - D5 - | D5 - - - . C5 Eb5 G5 |
      {8} Bb5^ - - A5 Bb5 - G5 - | F5 - - G5 A5 - C6 - |
      B5^ - - - - - - - | - - - - - - - -` },
    { level: 6, pedal: ped(...times(6, HALF), BAR, '--------'), text: `
      Bb4+Eb5 - - . Bb4+Eb5 - . . | D5+F5+A5 - - - . . . . |
      Bb4+D5+F5 - - . Bb4+D5 - . . | G4+Bb4 - - - Eb4+G4 - - - |
      D5+G5 - - . Bb4+Eb5 - . . | A4+C5 - - . C5+F5 - . . |
      {7} D5/G5 A5 . . . . . . | . . . . . . . .` },
    { level: 8, pedal: ped(BAR, BAR, BAR, HALF, BAR, BAR, BAR, '--------'), text: `
      C1+C2 - - - - - - - | D1+D2 - - - - - - - |
      G1+G2 - - - - - - - | G1+G2 - - - F1+F2 - - - |
      Eb1+Eb2 - - - - - - - | F1+F2 - - - - - - - |
      G1+G2 - - - - - - - | - - - - - - - -` },
    { level: 6, pedal: ped(BAR, BAR, BAR, HALF, BAR, BAR, BAR, '--------'), text: `
      . G2 C3 Eb3 G3 Bb3 G3 Eb3 | . A2 D3 F3 C4 F3 D3 F3 |
      . D3 G3 Bb3 D4 F4 D4 Bb3 | . D3 G3 Bb3 . C3 Eb3 G3 |
      . Bb2 Eb3 G3 Bb3 Eb4 G4 Bb4 | . C3 F3 A3 C4 F4 A4 C5 |
      . D3 G3 B3 D4 A4 B4 D5 | . {7} G5 B5 D6 {8} F#6 - - -` },
  ]),

  //   Cm over E flat, falling | D; the reach
  down: part('down', [
    { level: 6, pedal: ped(HALF, 'P--..P--'), text: 'Bb6 G6 Eb6 C6 {5} A5 G5 Eb5 C5 | A4 F#4 D4 . . {6} G3 Bb3 D4' },
    { level: 5, pedal: ped(BAR, 'P--.....'), text: "Eb2+Eb3 - - - - - - - | D2+D3 - - . {7} D1+D2' . . ." },
    { level: 5, pedal: ped(BAR, OFF), text: ". G3+C4+Eb4 - - - - - - | . . . . {6} F#3+A3+C4+D4' . . ." },
  ]),
};

export const TWO_STAIRS_THEME = {
  title: NAME,
  bpm: 161,
  stepsPerBeat: 4,
  volume: 1.4,
  limit: 1.5,
  instruments: Object.fromEntries(used),
  sections,
  order: ['intro', 'A', 'A2', 'B', 'C', 'down'],
  loopFrom: 1,
};
