// Shared pieces of Chapter 7's songs (not songs themselves: tools/serve.py
// only lists the files directly in src/data/music/). Chapter 7 is Petalfall
// (draft): a valley in blossom, a white castle town, a mountain of red gates.
// The bright chapter. Everything here is a draft.
//
//   THE PETAL CELL (6 5 3 2, then 1, late): five notes drifting down the
//     five-note scale, the last one late, like a petal that takes its time.
//     In D: B A F# E, (wait) D. Four even notes, a gap where the fifth ought
//     to be, and the fifth an 8th after it. It is planted in the valley's
//     song ("Everything's in Flower", petalRoadTheme.js), where it opens the
//     flute's tune. The castle town hammers it (each note struck twice: E E
//     D B B A, G in G; "Hammers Before Breakfast", whitewallTheme.js). The
//     mountain turns it upside down ("Red Gate After Red Gate",
//     mountTsukiTheme.js): the same steps going up, E F# A B, (wait) C#,
//     which lands on the third of A: a question where the valley's is an
//     answer. Keep the gap: the late last note is the whole cell. Change the
//     key, the speed, the direction; never fill the gap in.
//
//   THE FIVE NOTES: 1 2 3 5 6 of the key (D E F# A B in D). The tunes stay
//     on them wherever they can; that, and the plucked strings and the
//     breathy flute, is where the place's colour comes from. The chords
//     underneath are the game's own.
//
// petalNotes('D5') gives the falling five from that tonic (B5 A5 F#5 E5 D5);
// petalRise('E4') the rising five from that note (E4 F#4 A4 B4 C#5).
// PETAL_CELL and PETAL_RISE are the two as text for melody(text, 2): one
// token an 8th, one 4/4 bar each.

import { midi } from '../../../audio/notation.js';

export { melody, midi, hits, repeat, transpose, arpeggio, sustained, chordLine } from '../../../audio/notation.js';
export { rest, held, until, after, every, fills, onNotes, heldNotes, stopdown, once, cut } from './chapter3.js';
export { tight, scatter } from './chapter5.js';

// Semitones above the tonic: 6, 5, 3, 2, then 1.
export const PETAL_STEPS = [9, 7, 4, 2, 0];
// The same steps upside down, from the note it starts on: up 2, 3, 2, 2.
export const PETAL_RISE_STEPS = [0, 2, 5, 7, 9];
// How long each note lasts, in 8ths: four even ones, an 8th of nothing, then the last.
export const PETAL_LENGTHS = [1, 1, 1, 1, 3];
export const PETAL_GAP = 1;

export const petalNotes = (tonic) => PETAL_STEPS.map((s) => midi(tonic) + s);
export const petalRise = (from) => PETAL_RISE_STEPS.map((s) => midi(from) + s);

// One bar each, 4/4, a token an 8th.
export const PETAL_CELL = 'B5 A5 F#5 E5 . D5 - -';      // in D
export const PETAL_RISE = 'E4 F#4 A4 B4 . C#5 - -';     // from E, in A

// A second voice some steps of the major scale under a tune (2 a third, 5 a
// sixth). `tonic` is any note of the key's tonic, as a name.
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
export const under = (track, degrees, tonic) => track.map((n) => {
  if (typeof n !== 'number') return n;
  const home = midi(tonic);
  const rel = n - home;
  let pc = ((rel % 12) + 12) % 12;
  let lift = 0;
  if (!MAJOR.includes(pc)) { pc -= 1; lift = 1; }   // a note outside the key keeps its sharp
  const at = MAJOR.indexOf(pc) - degrees;
  return home + 12 * (Math.floor(rel / 12) + Math.floor(at / 7)) + MAJOR[((at % 7) + 7) % 7] + lift;
});
