import { melody } from '../../audio/notation.js';
import { rest as restBars, held, midi } from './parts/chapter3.js';

// "Six Stones": the music of the six heroes' last camp (Chapter 6, area 4): the cairn, the
// scholar's shelf, the two trees, the goat's crag, the singing bowl and the last fire. Six came,
// one at a time, over many years, and each stopped in the same place and put a stone on the
// cairn. So the song is a cairn: six notes, one on another, each on its own instrument, each left
// ringing while the next is laid on top. The lowest is a soft horn, long and tall (the knight);
// then a clarinet, careful (the scholar); then two solo violins on one note (the sisters, though
// only one came); then a glockenspiel, high and a bit silly, one tap like a little bell (the goat);
// then a choir, very far back (the singer); and last, on top, one small note on a piano, which
// doesn't come home (the child). Under them, the violas hold the ground.
//
// Then a harp lays the six notes down as one phrase and a solo violin sings a short tune over
// it, in B minor, with the G that keeps it tender; it ends on F sharp, not at home, and the wind
// takes over: nothing but the violas and, once, the goat's bell. Then the stones again.
//
// Very quiet, never a boss song: no drums, no cellos, no brass but one soft horn note. Real
// recordings only. D major turning to B minor, 60 BPM, 4/4 (16 steps a bar, a bar is 4 seconds).
// 16 bars, about 64 seconds, the whole song loops:
//
//   stones  6 bars  0:00  the six notes laid one on another, each left ringing (D3 A3 F#4 E5
//                         C#5 B4); the ground under them D, then G for the last two (the choir's
//                         C# over G is the one bright, strange colour)
//   cairn   8 bars  0:24  the harp's arpeggios, Bm G D A Bm G Em F#; the violin's tune; the
//                         horn and the clarinet holding roots and thirds far back
//   wind    2 bars  0:56  the violas alone on D, and one tap of the goat's bell
// (draft, 22 November 2026)

const BAR = 16;
const rest = (bars) => restBars(bars, BAR);
const beats = (text) => melody(text, 4);   // each token a quarter note, four to a bar
const tight = (name, section, bars) => {
  for (const [track, steps] of Object.entries(section)) {
    if (steps.length !== bars * BAR) throw new Error(`Six Stones ${name}: '${track}' is ${steps.length} steps, not ${bars} bars`);
  }
  return section;
};

export const LAST_CAMP_THEME = {
  title: 'Six Stones',
  bpm: 60,
  stepsPerBeat: 4,
  volume: 1.35,

  instruments: {
    // The six stones.
    horn: { sample: 'hornsSoft', volume: 0.17, attack: 1.6, release: 3, reverb: 0.7, pan: -0.3 },
    clarinet: { sample: 'clarinet', volume: 0.2, attack: 0.5, release: 2.2, reverb: 0.7, pan: -0.15, humanize: { time: 0.02, volume: 0.1 } },
    violin: { sample: 'soloViolin', volume: 0.16, attack: 0.7, release: 2.4, reverb: 0.75, pan: 0.2, humanize: { time: 0.02, volume: 0.1 } },
    violin2: { sample: 'soloViolin', volume: 0.1, attack: 0.9, release: 2.4, reverb: 0.8, pan: 0.35 },
    bell: { sample: 'glock', volume: 0.17, ring: true, reverb: 0.7, pan: 0.3, humanize: { time: 0.03, volume: 0.15 } },
    choir: { sample: 'choir', volume: 0.1, attack: 2, release: 3.5, reverb: 0.85, pan: 0 },
    piano: { sample: 'grandPiano', volume: 0.24, ring: true, reverb: 0.75, pan: 0.1, humanize: { time: 0.03, volume: 0.15 } },
    // The ground, the harp, and the tune.
    violas: { sample: 'violas', volume: 0.1, attack: 2.4, release: 3, reverb: 0.6, pan: -0.05 },
    harp: { sample: 'harp', volume: 0.2, ring: true, reverb: 0.65, pan: -0.2, humanize: { time: 0.015, volume: 0.2 } },
    tune: { sample: 'soloViolin', volume: 0.19, attack: 0.35, release: 1.8, reverb: 0.75, pan: 0.15, humanize: { time: 0.02, volume: 0.12 } },
  },

  sections: {
    // One stone a bar, each left ringing as the next goes on top.
    stones: tight('stones', {
      horn: [...held(midi('D3'), 3 * BAR), ...rest(3)],
      clarinet: [...rest(1), ...held(midi('A3'), 3 * BAR), ...rest(2)],
      violin: [...rest(2), ...held(midi('F#4'), 3 * BAR), ...rest(1)],
      violin2: [...rest(2), ...held(midi('F#4'), 3 * BAR), ...rest(1)],
      bell: beats('. . . . | . . . . | . . . . | E5 . . . | . . . . | . . . .'),
      choir: [...rest(4), ...held(midi('C#5'), 2 * BAR - 4), '.', '.', '.', '.'],
      piano: beats('. . . . | . . . . | . . . . | . . . . | . . . . | B4 . . .'),
      violas: [...held(midi('D3'), 4 * BAR), ...held(midi('G3'), 2 * BAR)],
    }, 6),

    // The six laid down as one phrase on the harp, and the violin's tune over it.
    cairn: tight('cairn', {
      harp: beats('B2 F#3 B3 D4 | G2 D3 G3 B3 | D3 A3 D4 F#4 | A2 E3 A3 C#4 | B2 F#3 B3 D4 | G2 D3 G3 B3 | E3 B3 E4 G4 | F#2 C#3 F#3 A#3'),
      tune: beats('F#4 - B4 C#5 | D5 - - B4 | A4 - F#4 A4 | E4 - - - | F#4 - B4 C#5 | D5 - E5 F#5 | G5 - F#5 E5 | C#5 - - .'),
      horn: [...rest(4), ...held(midi('B2'), 2 * BAR), ...held(midi('E3'), BAR), ...held(midi('F#2'), BAR)],
      clarinet: [...held(midi('D4'), 2 * BAR), ...held(midi('F#4'), BAR), ...held(midi('E4'), BAR), ...rest(4)],
      violas: [...held(midi('F#3'), BAR), ...held(midi('G3'), BAR), ...held(midi('F#3'), BAR), ...held(midi('E3'), BAR), ...held(midi('F#3'), BAR), ...held(midi('G3'), BAR), ...held(midi('G3'), BAR), ...held(midi('F#3'), BAR)],
    }, 8),

    // The wind: the ground alone, and once, the goat's bell.
    wind: tight('wind', {
      violas: held(midi('D3'), 2 * BAR),
      bell: beats('. . . . | . . E5 .'),
    }, 2),
  },

  order: ['stones', 'cairn', 'wind'],
  loopFrom: 0,
};
