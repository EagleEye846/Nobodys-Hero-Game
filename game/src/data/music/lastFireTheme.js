import { melody } from '../../audio/notation.js';
import { rest as restBars, held, midi } from './parts/chapter3.js';

// "A Pocketful at a Time": the music of THE LAST FIRE (camps_last_fire), the sixth old camp on
// the road and the newest: the child's. A blanket patched in three colours over a stick, her list
// pinned to it, and a ring of white pebbles round a fire long out, carried here a pocketful at a
// time. The other five camps keep "Six Stones" (lastCampTheme.js); hers has a tune of its own,
// the sort of tune a small girl would hum to herself to keep going: three beats in a bar, in D,
// mostly steps, no hard notes in it.
//
// It starts where "Six Stones" does. The same six notes (D A F# E C# B), but on a music box, quick
// and light, like pebbles put down in a ring; and then her own note from that song, the one small
// B on the piano. In "Six Stones" that note is the last thing laid on and it doesn't come home.
// Here, at the very end, it does: B, and then up to D.
//
// In between: the tune on the music box, nearly alone; the tune again, whistled (an ocarina),
// with the harp and soft violas under it; a middle on her piano that is the violin's tune from
// "Six Stones" put into three (F# B C#, D, B...), in B minor, the sad part; then the tune a last
// time with everybody, quietly.
//
// Very quiet, never a boss song: no drums, no cellos, no brass. Real recordings only. D major
// (B minor in the middle), 76 BPM, 3/4 (6 steps a bar, one step an 8th; a bar is about 2.4
// seconds). 40 bars, about 1m35s, the whole song loops:
//
//   pebbles  4 bars  0:00  the six notes on the music box, one a beat; then her B on the piano
//                          over a G in the harp
//   alone    8 bars  0:09  the tune on the music box, one harp note a bar
//   hummed   8 bars  0:28  the tune whistled; harp in threes, violas far back, the music box
//                          answering now and then
//   list     8 bars  0:47  the piano: the "Six Stones" tune in three, B minor, ending away
//                          from home on F sharp minor
//   anyway   8 bars  1:06  the tune again, whistle and music box together, a violin holding
//                          long notes behind
//   embers   4 bars  1:25  the harp slows; the piano's B, and then D. Home, and round again
// (draft, 28 November 2026)

const BAR = 6;
const rest = (bars) => restBars(bars, BAR);
const beats = (text) => melody(text, 2);   // each token a quarter note, three to a bar
const bars = (names) => names.split(/\s+/).filter(Boolean).flatMap((name) => held(midi(name), BAR)); // one long note a bar
const tight = (name, section, count) => {
  for (const [track, steps] of Object.entries(section)) {
    if (steps.length !== count * BAR) throw new Error(`A Pocketful at a Time ${name}: '${track}' is ${steps.length} steps, not ${count} bars`);
  }
  return section;
};

// Her tune: two short lines that go up and a longer one that comes down, twice; the second time
// it reaches the top D and walks home.
const TUNE = 'F#5 - A5 | B5 - A5 | F#5 E5 D5 | E5 - - | F#5 - A5 | B5 - D6 | A5 F#5 E5 | D5 - -';
// The harp under it, a root, a fifth and a third to each bar: D G Bm A, D G A D.
const HARP = 'D3 A3 F#4 | G2 D3 B3 | B2 F#3 D4 | A2 E3 C#4 | D3 A3 F#4 | G2 D3 B3 | A2 E3 C#4 | D3 A3 D4';
const GROUND = 'F#3 G3 F#3 E3 F#3 G3 E3 F#3';

export const LAST_FIRE_THEME = {
  title: 'A Pocketful at a Time',
  bpm: 76,
  stepsPerBeat: 2,
  volume: 1.5,

  instruments: {
    // The music box when it has the tune to itself, and (quieter) when it only answers.
    boxLead: { sample: 'glock', volume: 0.3, ring: true, reverb: 0.6, pan: 0.2, echo: { time: 0.79, feedback: 0.25, mix: 0.2 }, humanize: { time: 0.02, volume: 0.15 } },
    box: { sample: 'glock', volume: 0.15, ring: true, reverb: 0.6, pan: 0.25, echo: { time: 0.79, feedback: 0.25, mix: 0.2 }, humanize: { time: 0.02, volume: 0.15 } },
    piano: { sample: 'grandPiano', volume: 0.24, ring: true, reverb: 0.7, pan: 0.1, humanize: { time: 0.025, volume: 0.15 } },
    whistle: { sample: 'ocarina', volume: 0.12, attack: 0.09, release: 0.8, reverb: 0.7, pan: -0.1, humanize: { time: 0.015, volume: 0.1 } },
    harp: { sample: 'harp', volume: 0.2, ring: true, reverb: 0.6, pan: -0.2, humanize: { time: 0.015, volume: 0.2 } },
    violas: { sample: 'violas', volume: 0.09, attack: 1.4, release: 2.4, reverb: 0.65, pan: -0.05 },
    violin: { sample: 'soloViolin', volume: 0.07, attack: 0.9, release: 2.2, reverb: 0.8, pan: 0.3 },
  },

  sections: {
    // Six pebbles, and then hers.
    pebbles: tight('pebbles', {
      boxLead: beats('D5 A5 F#5 | E6 C#6 B5 | . . . | . . .'),
      piano: beats('. . . | . . . | B4 - - | - - -'),
      harp: beats('. . . | . . . | G2 D3 B3 | . . .'),
      violas: [...rest(2), ...held(midi('G3'), 2 * BAR)],
    }, 4),

    // The tune, nearly by itself.
    alone: tight('alone', {
      boxLead: beats(TUNE),
      harp: bars('D3 G2 B2 A2 D3 G2 A2 D3'),
    }, 8),

    // Whistled.
    hummed: tight('hummed', {
      whistle: beats(TUNE),
      harp: beats(HARP),
      violas: bars(GROUND),
      box: beats('. . . | . . D6 | . . . | . . C#6 | . . . | . . . | . . . | . F#5 A5'),
    }, 8),

    // The list: the "Six Stones" tune in three, on her piano.
    list: tight('list', {
      piano: beats('F#4 B4 C#5 | D5 - B4 | A4 F#4 A4 | E4 - - | G4 - B4 | A4 - F#4 | E4 D4 E4 | F#4 - -'),
      harp: beats('B2 F#3 D4 | G2 D3 B3 | D3 A3 F#4 | A2 E3 C#4 | G2 D3 B3 | D3 A3 F#4 | E3 B3 G4 | F#2 C#3 A3'),
      violas: bars('F#3 G3 F#3 E3 G3 F#3 G3 F#3'),
      box: beats('. . . | . . . | . . . | . . E6 | . . . | . . . | . . . | . C#6 .'),
    }, 8),

    // Everybody, quietly.
    anyway: tight('anyway', {
      whistle: beats(TUNE),
      box: beats('F#6 . . | B5 . . | F#5 E5 D5 | E6 . . | F#6 . . | B5 - D6 | A5 F#5 E5 | D6 . .'),
      harp: beats(HARP),
      violas: bars(GROUND),
      violin: bars('A4 B4 D5 C#5 A4 B4 C#5 A4'),
    }, 8),

    // The fire's out. Her note, and then home.
    embers: tight('embers', {
      harp: beats('G2 D3 B3 | . . . | D3 A3 F#4 | . . .'),
      violas: [...held(midi('G3'), 2 * BAR), ...held(midi('F#3'), 2 * BAR - 2), '.', '.'],
      piano: beats('B4 - - | - - - | D5 - - | - - -'),
    }, 4),
  },

  order: ['pebbles', 'alone', 'hummed', 'list', 'anyway', 'embers'],
  loopFrom: 0,
};
