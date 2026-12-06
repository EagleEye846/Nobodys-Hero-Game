import { midi, rest as restBars, held, tight } from './parts/chapter6.js';

// "In, and Out" (draft, 26 November 2026): the song for the Breathing Hills, chapter 6's twelfth area. Low
// bare hills of warm cracked ground, and every so often the whole land breathes out. Nobody ever says what's
// breathing. The rooms' own breath (src/overworld/breathingHills.js) is the beat; this sits under it and is
// VERY quiet, hardly a song: a slow breath of low strings and air, and the chapter's motif slowed right down.
// The Wallow keeps its silence (no music there at all).
//
// THE BREATH: one bar in, one bar out, about thirteen seconds the pair, the pace the hills breathe at. In:
// low strings swell out of nothing on F sharp and its fifth, and die away. Out: air (a real gust of wind,
// slowed and muffled till it is only a breath).
//
// THE MOTIF: the chapter's EMBER CELL (parts/chapter6.js), F# G# A C#, then D falling to C#, one note to a
// bar, six and a half seconds each, on a bowed vibraphone far off: so slow you may not hear it as a tune.
//
// UNDER THE HILLS (C): the low strings stop sitting on F sharp and go down a note a breath: C#, B, A, F#.
// That is the Cinderwyrm's own motif ("What Burned", cinderwyrmTheme.js: the ember cell upside down), a
// whole area before you meet it, with nothing said. A heartbeat, twice, almost too low to hear. High
// violins have only the cell's sigh, D to C#.
//
// F# minor, the chapter's home key. 4/4 at 37 (one step a 16th, 16 to a bar; a bar is 6.5 s). No intro; it
// loops whole, 24 bars, about 2m36s:
//   A  8  THE BREATH alone: low strings in, air out
//   B  8  THE MOTIF, a note a bar, on the bowed vibraphone; the breath goes on
//   C  8  UNDER THE HILLS: the low strings fall C#, B, A, F#; a heartbeat; the sigh far up

const BAR = 16;
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('In, and Out', name, section, bars, BAR);
// One long note at the start of a bar: it swells for most of the bar and lets go.
const breathIn = (note, steps = 10) => [...held(midi(note), steps), ...Array(BAR - steps).fill('.')];
// A line of them, a note every second bar ('.' for a breath left empty).
const breaths = (notes) => notes.split(/\s+/).filter(Boolean).flatMap((n) => [...(n === '.' ? rest(1) : breathIn(n)), ...rest(1)]);
// Air on every second bar (windGust 60-67, small to big).
const air = (gusts) => gusts.flatMap((g) => [...rest(1), g, ...Array(BAR - 1).fill('.')]);
// A note a bar.
const slow = (notes) => notes.split(/\s+/).filter(Boolean).flatMap((n) => (n === '.' ? rest(1) : [...held(midi(n), BAR - 3), '.', '.', '.']));
const HEART = ['x', '.', '.', 'x', ...Array(BAR - 4).fill('.')];

export const BREATHING_HILLS_THEME = {
  title: 'In, and Out',
  bpm: 37,
  stepsPerBeat: 4,
  // Far quieter than any other area song, on purpose: the room's breath is the beat.
  volume: 1.6,

  instruments: {
    low: { sample: 'cellos', volume: 0.075, attack: 2.6, release: 3, reverb: 0.6, pan: -0.1, muffle: 700 },
    fifth: { sample: 'violas', volume: 0.04, attack: 3, release: 3, reverb: 0.65, pan: 0.2, muffle: 900 },
    air: { sample: 'windGust', volume: 0.1, ring: true, detune: -700, reverb: 0.6, pan: 0.15, muffle: 800 },
    cell: { sample: 'vibesBowed', volume: 0.04, attack: 1.6, release: 3.5, reverb: 0.8, pan: 0.25, muffle: 2200 },
    far: { sample: 'violins', volume: 0.018, attack: 2.2, release: 3.5, reverb: 0.85, pan: -0.3, muffle: 2400 },
    heart: { sample: 'concertBassDrum', drum: 'sample', volume: 0.12, ring: true, reverb: 0.3, muffle: 260 },
  },

  sections: {
    A: fit('A', {
      low: breaths('F#2 F#2 F#2 F#2'),
      fifth: breaths('. C#3 . C#3'),
      air: air([62, 60, 63, 61]),
    }, 8),

    B: fit('B', {
      low: breaths('F#2 F#2 D2 F#2'),
      fifth: breaths('C#3 . A2 C#3'),
      air: air([61, 63, 60, 62]),
      cell: slow('F#4 G#4 A4 C#5 D5 C#5 . .'),
    }, 8),

    C: fit('C', {
      low: breaths('C#3 B2 A2 F#2'),
      air: air([63, 61, 64, 60]),
      far: slow('. . . . D5 C#5 . .'),
      heart: [...rest(1), ...HEART, ...rest(1), ...HEART, ...rest(1), ...HEART, ...rest(2)],
    }, 8),
  },

  order: ['A', 'B', 'C'],
  loopFrom: 0,
};
