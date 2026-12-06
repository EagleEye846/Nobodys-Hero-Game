import {
  melody, arpeggio, sustained, chordLine, rest, hits, repeat, tight, transpose, scatter, held, midi,
} from './parts/chapter6.js';

// "Hairline Cracks" (draft, 29 Nov 2026): the fight song for the Glass Hollow, the star's crater (the
// droplet, the lightning-glass tangle, the heap of shards, the glass moth). Glassy and eerie: the tune is
// played on the glass itself, a real glockenspiel with a harp under it for a body (the nearest thing the
// recordings have to a celesta), a singing wine glass and tubular chimes for the long notes, and a ride
// cymbal's bell ticking like something cooling. Under all that it drives: spiccato cellos sawing the root
// in sixteenths, grouped in threes so the accent keeps sliding across the beat, spiccato basses, a deep
// drum on every beat. Strange and fragile, never cheery. All real recorded instruments.
//
// THE HOOK is the chapter's EMBER CELL (parts/chapter6.js) seen in the glass, upside down: where the ember
// climbs three steps and leaps (1 2 b3 5) and its half step falls (b6 to 5), this one comes DOWN three
// steps and drops, and its half step rises. In E minor: F# E D# B, A# up to B. It still lands on the
// fifth, as the cell always must, but from underneath, through the two notes that don't belong to the
// key (D sharp and A sharp), which is where the eeriness comes from. The glockenspiel says it alone in
// the first bar. In the hook it comes three times: on E, on A (B A G# E, D# E) and at the end of the
// phrase. In B the gems throw it back in quick sixteenths over a slow low tune; in the spire it is slowed
// to a note every half bar on the wine glass.
//
// E minor, with F major (the flat second) the one borrowed chord and B major to pull home. 4/4 at 148
// BPM, one step a 16th: a bar is 1.62 seconds. The intro plays once (2 bars); then it loops from A, 32
// bars, about 52 seconds (times from the start of the intro):
//
//   intro   2 bars  0:00  the cell alone on the glockenspiel over tremolo violas; the cellos start sawing
//   A       8 bars  0:03  THE HOOK on glockenspiel and harp, the cello pulse, deep drum, the bell ticking
//   B       8 bars  0:16  the tangle: a slow tune low on cellos and violas, the harp branching in
//                         sixteenths, the gems throwing the cell back every other bar
//   spire   8 bars  0:29  the drums stop: the cell slow on the wine glass, then glass and chimes
//                         together; tremolo violins, the hot wind coming up; the pulse and a snare roll
//                         climb back in over the last two bars
//   A2      8 bars  0:42  the hook again, fuller: plucked violins with it, chimes on the bar, bowed
//                         cellos under the bass, the glockenspiel an octave over for the second half

const BAR = 16;
const NAME = 'Hairline Cracks';
const tune = (text) => melody(text, 2);   // each token an 8th
const riff = (text) => melody(text, 1);   // each token a 16th
const fit = (name, section, bars) => tight(NAME, name, section, bars, BAR);
const up = transpose;

// --- Harmony, a bar each ---
const CHORDS = 'Em Em C B Em Am F B';
const B_CHORDS = 'Am Am Em Em F F B B';
const SPIRE_CHORDS = 'Am E B Em Em B F# B';

// --- THE HOOK (8 bars): the cell on E, an answer, the cell leaning on C, a hang on B; the cell on E, on
// A, a fall over the borrowed F, and out through B major. ---
const HOOK = tune(`
  F#5 E5 D#5 B4 A#4 - B4 - | . . E5 G5 F#5 - - - |
  G5 F#5 E5 C5 B4 - C5 - | D#5 - - F#5 E5 - D#5 - |
  F#5 E5 D#5 B4 A#4 - B4 - | B5 A5 G#5 E5 D#5 - E5 - |
  C6 - A5 - F5 - E5 - | F#5 - D#5 - B4 - - . |
`);

// --- The tangle's slow tune (B), low: up the chord and a sigh, four times. ---
const LOW_TUNE = tune(`
  E4 - - - A4 - C5 - | B4 - - A4 G#4 - - - |
  G4 - - - B4 - E5 - | D#5 - - B4 A#4 - B4 - |
  A4 - - - C5 - F5 - | E5 - - C5 B4 - C5 - |
  D#5 - - - F#5 - A5 - | G5 - F#5 - D#5 - B4 - |
`);
// The gems throw the cell back in sixteenths: on A, on E, on the borrowed F, then a run up into the spire.
const THROWN = riff(`
  . . . . . . . . . . . . . . . . | . . . . . . . . B6 A6 G#6 E6 D#6 - E6 - |
  . . . . . . . . . . . . . . . . | . . . . . . . . F#6 E6 D#6 B5 A#5 - B5 - |
  . . . . . . . . . . . . . . . . | . . . . . . . . G6 F6 E6 C6 B5 - C6 - |
  . . . . . . . . . . . . . . . . | . . . . . . . . B5 D#6 F#6 A6 B6 - - - |
`);

// --- The spire: the cell a note every half bar, first up on A, then home on E. ---
const SLOW_CELL = [
  ...held('B5', 8), ...held('A5', 8), ...held('G#5', 8), ...held('E5', 8), ...held('D#5', 16), ...held('E5', 16),
  ...held('F#5', 8), ...held('E5', 8), ...held('D#5', 8), ...held('B4', 8), ...held('A#4', 16), ...held('B4', 16),
];

// --- Patterns, a bar each (semitones above the bar's root) ---
// The cello pulse: sixteenths on the root, the octave marking every third one, so the accent slides
// across the beat and only lines up again at the bar.
const PULSE = [0, 0, 12, 0, 0, 12, 0, 0, 12, 0, 0, 12, 0, 12, 0, 7];
// The same with gaps, for the tangle: it lets the harp through.
const PULSE_THIN = [0, '.', 12, 0, '.', 12, 0, '.', 12, 0, '.', 12, 0, 12, '.', 7];
// The basses: the root on the one and with the threes.
const BASS = [0, '.', '.', '.', '.', '.', 0, '.', '.', 0, '.', '.', 0, '.', 7, '.'];
const BASS_HEART = [0, ...Array(15).fill('.')];
// The harp branching: up the chord and back, never the same way down.
const BRANCH = [0, 7, 12, 'tenth', 19, 'tenth', 12, 7, 0, 7, 'tenth', 19, 24, 19, 'tenth', 12];

// --- Drums, a bar each ---
const KICK = hits('x...x...x...x...');
const HEART = hits('x.........x.....');
const BELL = hits('..x...x...x...x.');
const BELL_BUSY = hits('..x..xx...x..xx.');
const HAT = hits('x.xxx.xxx.xxx.xx');
const SNARE = hits('....x.......x...');
const SNARE_BUILD = hits('x.x.x.x.x.x.x.x.');
const ROLL = hits('x.x.x.x.xxxxxxxx');
const TOM_FILL = hits('........x.x.xxxx');

// Cracks: single high notes on the wine glass, here and there.
const cracks = (bars, at) => scatter(bars, BAR, at);

export const GLASS_BATTLE_THEME = {
  title: NAME,
  bpm: 148,
  stepsPerBeat: 4,
  volume: 1.3,

  instruments: {
    // The glass: the tune on a real glockenspiel, a harp under it for a body.
    glock: { sample: 'glock', volume: 0.3, ring: true, reverb: 0.4, pan: 0.1, filter: { type: 'lowpass', frequency: 8500 }, humanize: { time: 0.003, volume: 0.1 } },
    harp: { sample: 'harp', volume: 0.3, ring: true, reverb: 0.35, pan: -0.1, humanize: { time: 0.004, volume: 0.1 } },
    sparkle: { sample: 'glock', volume: 0.1, ring: true, reverb: 0.5, pan: 0.3, humanize: { time: 0.003, volume: 0.15 } },
    pizz: { sample: 'violinsPizz', volume: 0.2, ring: true, reverb: 0.3, pan: -0.25, humanize: { time: 0.005, volume: 0.15 } },
    // The harp branching in the tangle.
    branch: { sample: 'harp', volume: 0.15, ring: true, reverb: 0.4, pan: 0.3, humanize: { time: 0.004, volume: 0.2 } },
    // The long notes: a singing wine glass, tubular chimes, bowed vibes.
    glass: { sample: 'glass', volume: 0.2, offset: 1.4, attack: 0.25, release: 1.2, reverb: 0.55, pan: 0.2 },
    crack: { sample: 'glass', volume: 0.09, ring: true, reverb: 0.5, pan: -0.35, humanize: { time: 0.006, volume: 0.3 } },
    chimes: { sample: 'chimes', volume: 0.16, ring: true, reverb: 0.5, pan: -0.2 },
    vibes: { sample: 'vibesBowed', volume: 0.09, attack: 0.5, release: 1, reverb: 0.5, pan: 0.15 },
    // The strings: the pulse, the slow tune, the shimmer.
    pulse: { sample: 'cellosSpic', volume: 0.3, ring: true, reverb: 0.25, pan: -0.15, humanize: { time: 0.004, volume: 0.18 } },
    basses: { sample: 'bassSpic', volume: 0.36, ring: true, reverb: 0.2, humanize: { time: 0.004, volume: 0.12 } },
    cellos: { sample: 'cellos', volume: 0.24, attack: 0.06, release: 0.4, reverb: 0.35, pan: -0.2, humanize: { time: 0.006, volume: 0.08 } },
    violas: { sample: 'violas', volume: 0.16, attack: 0.06, release: 0.4, reverb: 0.4, pan: 0.2, humanize: { time: 0.006, volume: 0.08 } },
    violasTrem: { sample: 'violasTrem', volume: 0.12, attack: 0.6, release: 0.8, reverb: 0.55, pan: 0.25 },
    violinsTrem: { sample: 'violinsTrem', volume: 0.1, attack: 0.8, release: 1, reverb: 0.6, pan: -0.25 },
    // The hot wind up the spire.
    wind: { sample: 'windGust', volume: 0.12, ring: true, reverb: 0.6, pan: 0.2, muffle: 1600 },
    // Drums: a deep drum on the beat, the bell of a ride cymbal ticking, a hat, a soft snare, a tom.
    kick: { sample: 'bassDrumDeep', drum: 'sample', volume: 0.3, ring: true, reverb: 0.25, humanize: { time: 0.003, volume: 0.1 } },
    bell: { sample: 'rideBell', drum: 'sample', volume: 0.07, ring: true, reverb: 0.35, pan: 0.35, humanize: { time: 0.004, volume: 0.3 } },
    hat: { sample: 'hatClosed', drum: 'sample', volume: 0.06, ring: true, reverb: 0.2, pan: -0.3, humanize: { time: 0.004, volume: 0.4 } },
    snare: { sample: 'snareSoft', drum: 'sample', volume: 0.18, release: 0.08, reverb: 0.3, humanize: { time: 0.003, volume: 0.2 } },
    tom: { sample: 'tom', drum: 'sample', volume: 0.26, ring: true, reverb: 0.3, pan: -0.2, humanize: { time: 0.004, volume: 0.2 } },
  },

  sections: {
    // The cell alone on the glockenspiel; the cellos start sawing.
    intro: fit('intro', {
      glock: [...riff('F#6 - E6 - D#6 - B5 - A#5 - - - B5 - - -'), ...rest(1, BAR)],
      harp: [...riff('F#5 - E5 - D#5 - B4 - A#4 - - - B4 - - -'), ...rest(1, BAR)],
      violasTrem: sustained('Em Em', BAR, 2, 3),
      pulse: [...rest(1, BAR), ...chordLine('Em', PULSE, 2)],
      bell: repeat(BELL, 2),
      crack: cracks(2, [[0, 14, 'F#6'], [1, 6, 'A#5']]),
      tom: [...rest(1, BAR), ...TOM_FILL],
    }, 2),

    // THE HOOK on glockenspiel and harp.
    A: fit('A', {
      glock: up(HOOK, 12),
      harp: HOOK,
      pulse: chordLine(CHORDS, PULSE, 2),
      basses: chordLine(CHORDS, BASS, 1),
      violasTrem: sustained(CHORDS, BAR, 2, 3),
      kick: repeat(KICK, 8),
      bell: repeat(BELL, 8),
      hat: [...rest(4, BAR), ...repeat(HAT, 4)],
      snare: [...rest(4, BAR), ...repeat(SNARE, 4)],
      crack: cracks(8, [[1, 2, 'A#5'], [3, 12, 'F#6'], [6, 14, 'D6']]),
    }, 8),

    // The tangle: a slow tune low down, the harp branching, the gems throwing the cell back.
    B: fit('B', {
      cellos: up(LOW_TUNE, -12),
      violas: LOW_TUNE,
      branch: arpeggio(B_CHORDS, BAR, 3, BRANCH),
      glock: THROWN,
      harp: up(THROWN, -12),
      pulse: chordLine(B_CHORDS, PULSE_THIN, 2),
      basses: chordLine(B_CHORDS, BASS, 1),
      kick: repeat(KICK, 8),
      bell: repeat(BELL_BUSY, 8),
      hat: repeat(HAT, 8),
      snare: repeat(SNARE, 8),
      tom: [...rest(7, BAR), ...TOM_FILL],
    }, 8),

    // The spire: the drums stop; the cell slow on the wine glass; the wind comes up; the pulse climbs
    // back in.
    spire: fit('spire', {
      glass: SLOW_CELL,
      chimes: [...rest(4, BAR), ...up(SLOW_CELL.slice(4 * BAR), -12)],
      vibes: sustained(SPIRE_CHORDS, BAR, 1, 4),
      violinsTrem: sustained(SPIRE_CHORDS, BAR, 2, 4),
      violasTrem: [...rest(4, BAR), ...sustained('Em B F# B', BAR, 0, 3)],
      branch: [...rest(4, BAR), ...arpeggio('Em B', BAR, 4, [0, '.', '.', 7, '.', '.', 12, '.', '.', 'tenth', '.', '.', 19, '.', '.', '.']), ...rest(2, BAR)],
      crack: cracks(8, [[0, 6, 'E6'], [1, 11, 'G#5'], [2, 4, 'F#6'], [3, 9, 'B5'], [4, 13, 'F#6'], [5, 5, 'D#6']]),
      wind: [...held(62, 2 * BAR), ...rest(2, BAR), ...held(64, 2 * BAR), ...held(67, 2 * BAR)],
      basses: [...chordLine('Am E B Em Em B', BASS_HEART, 1), ...chordLine('F# B', BASS, 1)],
      pulse: [...rest(6, BAR), ...chordLine('F#', PULSE_THIN, 2), ...chordLine('B', PULSE, 2)],
      kick: [...repeat(HEART, 6), ...repeat(KICK, 2)],
      bell: [...repeat(hits('......x.........'), 6), ...repeat(BELL, 2)],
      snare: [...rest(6, BAR), ...SNARE_BUILD, ...ROLL],
      tom: [...rest(7, BAR), ...TOM_FILL],
    }, 8),

    // The hook again, fuller.
    A2: fit('A2', {
      glock: up(HOOK, 12),
      harp: HOOK,
      pizz: HOOK,
      sparkle: [...rest(4, BAR), ...up(HOOK.slice(4 * BAR), 24)],
      chimes: sustained(CHORDS, BAR, 0, 4),
      pulse: chordLine(CHORDS, PULSE, 2),
      basses: chordLine(CHORDS, BASS, 1),
      cellos: sustained(CHORDS, BAR, 0, 2),
      violasTrem: sustained(CHORDS, BAR, 2, 3),
      violinsTrem: sustained(CHORDS, BAR, 1, 4),
      kick: repeat(KICK, 8),
      bell: repeat(BELL_BUSY, 8),
      hat: repeat(HAT, 8),
      snare: [...repeat(SNARE, 7), ...ROLL],
      tom: [...rest(7, BAR), ...TOM_FILL],
      crack: cracks(8, [[1, 2, 'A#5'], [5, 12, 'F#6']]),
    }, 8),
  },

  order: ['intro', 'A', 'B', 'spire', 'A2'],
  loopFrom: 1,
};
