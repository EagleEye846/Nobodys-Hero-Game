import {
  melody, arpeggio, sustained, chordLine, rest, hits, repeat, tight, scatter,
} from './parts/chapter6.js';

// "The Afternoon Shift" (draft, 24 November 2026): the song for the Flint Pits, chapter 6's tenth area, the
// old flint mines under the High Downs. Close, dark, ticking. After the biggest sky in the game, the smallest
// space. Soft, as area songs are (no cellos, no brass): a little ticking figure on the glockenspiel like a
// knapper chipping, or a clock in a room nobody's in; a high piano with the tune; a harp; violas held low;
// plucked basses walking quietly underneath, the way you walk in the dark. Real recorded instruments.
//
// THE HOOK is the chapter's EMBER CELL (parts/chapter6.js: 1 2 b3 5 b6 5) in D minor, D E F A, Bb A, on a
// high piano: it climbs, sighs, climbs again higher, and comes down by step to the D.
//
// THE MIDDLE (B) goes up into F major, a flute far off, as if the shift were remembering the daylight up top;
// then the hook comes back with the violas under it and a held note on the bowed vibraphone for the payoff.
//
// D minor, 4/4 at 80 BPM, one step a 16th (a bar is 3 seconds). The intro plays once (2 bars), then it loops
// from A, 24 bars, about 72 seconds:
//
//   intro   2 bars  the tick alone, then the harp
//   A       8 bars  THE HOOK on the piano; the tick, the harp, the violas
//   B       8 bars  THE DAYLIGHT: a far flute in F major; the walk stops, the tick goes on
//   A2      8 bars  the hook again, the bowed vibes over it, the basses walking

const BAR = 16;
const tune = (text) => melody(text, 2);
const fit = (name, section, bars) => tight('The Afternoon Shift', name, section, bars, BAR);

const HOOK_CHORDS = 'Dm Bb Dm Gm C A Gm Dm';
const B_CHORDS = 'F C Bb F C Dm A A';

const HOOK = tune(`
  . . D5 - E5 - F5 A5 | Bb5 - A5 - - - . . |
  . . D5 - E5 - F5 A5 | C6 - Bb5 - A5 - - - |
  G5 - - F5 E5 - D5 - | E5 - F5 - G5 - A5 - |
  Bb5 - A5 - G5 - E5 - | D5 - - - - - . . |
`);
const DAYLIGHT = tune(`
  A4 - C5 - F5 - - E5 | D5 - C5 - A4 - - - |
  Bb4 - D5 - F5 - G5 - | A5 - - - - - . . |
  G5 - F5 - E5 - D5 - | C5 - D5 - E5 - F5 - |
  E5 - - - A4 - - - | A4 - - - - - . . |
`);

// The tick: two notes, back and forth, like a pick on flint.
const TICK = repeat(tune('A5 . D6 . A5 . D6 .'), 1);
const TICK_SOFT = tune('A5 . . . A5 . . .');
// The walk: a plucked bass on the root and fifth, in eighths, quiet.
const WALK = [0, '.', '.', '.', 7, '.', '.', '.', 12, '.', '.', '.', 7, '.', '.', '.'];
// The harp: root, fifth, a high third, in a slow roll.
const ROLL = [0, '-', 7, '-', 12, '-', 'tenth', '-', 12, '-', 7, '-', 'tenth', '-', 7, '-'];
// A drip now and then.
const DRIPS = (bars, at) => scatter(bars, BAR, at);

export const FLINT_PITS_THEME = {
  title: 'The Afternoon Shift',
  bpm: 80,
  stepsPerBeat: 4,
  volume: 1.5,

  instruments: {
    piano: { sample: 'grandPiano', volume: 0.3, ring: true, reverb: 0.6, pan: 0.1, humanize: { time: 0.012, volume: 0.1 } },
    tick: { sample: 'glock', volume: 0.07, ring: true, reverb: 0.55, pan: -0.25, muffle: 3200, humanize: { time: 0.01, volume: 0.2 } },
    harp: { sample: 'harp', volume: 0.2, ring: true, reverb: 0.6, pan: -0.15, humanize: { time: 0.012, volume: 0.15 } },
    violas: { sample: 'violas', volume: 0.08, attack: 1.2, release: 1.8, reverb: 0.65, pan: -0.1, muffle: 1500 },
    walk: { sample: 'bassPizz', volume: 0.22, ring: true, reverb: 0.4, pan: 0.05, humanize: { time: 0.01, volume: 0.12 } },
    flute: { sample: 'flute', volume: 0.14, attack: 0.12, release: 0.8, reverb: 0.75, pan: 0.3, muffle: 3500, humanize: { time: 0.014, volume: 0.1 } },
    glow: { sample: 'vibesBowed', volume: 0.07, attack: 0.9, release: 1.8, reverb: 0.7, pan: 0.15, muffle: 2600 },
    drip: { sample: 'chimes', volume: 0.06, ring: true, reverb: 0.85, pan: 0.35, muffle: 2000, echo: { time: 0.7, feedback: 0.3, mix: 0.3 } },
  },

  sections: {
    intro: fit('intro', {
      tick: [...repeat(TICK_SOFT, 1), ...TICK],
      harp: [...rest(1, BAR), ...arpeggio('Dm', BAR, 3, ROLL)],
      violas: [...rest(1, BAR), ...sustained('Dm', BAR, 0, 3)],
    }, 2),

    A: fit('A', {
      piano: HOOK,
      tick: repeat(TICK, 8),
      harp: arpeggio(HOOK_CHORDS, BAR, 3, ROLL),
      violas: sustained(HOOK_CHORDS, BAR, 0, 3),
      drip: DRIPS(8, [[3, 10, 'D6'], [7, 6, 'A5']]),
    }, 8),

    B: fit('B', {
      flute: DAYLIGHT,
      tick: repeat(TICK_SOFT, 8),
      harp: arpeggio(B_CHORDS, BAR, 3, ROLL),
      violas: sustained(B_CHORDS, BAR, 1, 3),
      glow: sustained(B_CHORDS, BAR, 2, 4),
      drip: DRIPS(8, [[1, 4, 'F6'], [5, 12, 'C6']]),
    }, 8),

    A2: fit('A2', {
      piano: HOOK,
      tick: repeat(TICK, 8),
      harp: arpeggio(HOOK_CHORDS, BAR, 3, ROLL),
      violas: sustained(HOOK_CHORDS, BAR, 0, 3),
      glow: sustained(HOOK_CHORDS, BAR, 2, 4),
      walk: chordLine(HOOK_CHORDS, WALK, 1),
      drip: DRIPS(8, [[2, 2, 'A5']]),
    }, 8),
  },

  order: ['intro', 'A', 'B', 'A2'],
  loopFrom: 1,
};
