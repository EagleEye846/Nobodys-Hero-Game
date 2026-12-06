import {
  melody, arpeggio, sustained, chordLine, rest, hits, repeat, tight, transpose,
} from './parts/chapter6.js';

// "Flint and Steel" (draft, 24 November 2026): the fight song for the Flint Pits (the Knapper and the Fug),
// the cave rule's own fight for chapter 6's mines. Tight and percussive, dark, not cheery. A real anvil
// struck on the off-beats like flint on steel; toms and a frame drum in a tumbling groove; spiccato strings
// sawing the ember cell round and round underneath; and over it an oboe with the hook, close and nasal, the
// sound of a tunnel.
//
// THE HOOK is the Flint Pits' song turned to a fight: the same ember cell (D E F A, Bb A) in D minor, now
// fast and jabbing, two quick climbs and a fall. In B the strings take the cell and the oboe answers it a
// fourth up; C drops to the anvil and the ticking alone (the shift's clock), building back to A.
//
// D minor, 4/4 at 144 BPM, one step a 16th. The intro plays once (2 bars), then it loops from A, 28 bars,
// about 47 seconds:
//
//   intro   2 bars  the anvil and the spiccato cell
//   A       8 bars  THE HOOK on the oboe, the full groove
//   B       8 bars  the strings take the cell, the oboe answers higher
//   C       4 bars  the breakdown: anvil, ticking, a tom roll back in
//   A2      8 bars  the hook doubled by the clarinet an octave down

const BAR = 16;
const tune = (text) => melody(text, 2);
const riff = (text) => melody(text, 1);
const fit = (name, section, bars) => tight('Flint and Steel', name, section, bars, BAR);

const CHORDS = 'Dm Dm Bb A Dm Dm Gm A';
const B_CHORDS = 'Gm Gm Dm Dm Bb C A A';
const C_CHORDS = 'Dm Dm Bb A';

const HOOK = tune(`
  D5 E5 F5 A5 Bb5 - A5 - | . . D5 E5 F5 A5 C6 - |
  Bb5 - A5 - G5 F5 E5 - | A5 - - - . . . . |
  D5 E5 F5 A5 Bb5 - A5 - | . . F5 G5 A5 C6 D6 - |
  C6 - Bb5 - A5 G5 E5 - | D5 - - - . . . . |
`);
const ANSWER = tune(`
  . . . . G5 A5 Bb5 D6 | Eb6 - D6 - . . . . |
  . . . . D5 E5 F5 A5 | Bb5 - A5 - . . . . |
  . . . . F5 G5 A5 C6 | D6 - C6 - Bb5 - A5 - |
  E5 - F5 - G5 - A5 - | A5 - - - . . . . |
`);
// The cell sawn round and round in sixteenths by the spiccato strings.
const CELL = [0, 2, 3, 7, 8, 7, 3, 2, 0, 2, 3, 7, 8, 7, 12, 7];
// The bass: the root driving in eighths with a kick up to the fifth.
const BASS = [0, '.', 0, '.', 0, '.', 7, '.', 0, '.', 0, '.', 12, '.', 7, '.'];

// The groove.
const ANVIL = hits('....x.......x...');
const ANVIL_BUSY = hits('..x.x.....x.x..x');
const KICK = hits('x.....x...x.....');
const TOM = hits('..x.....x..x..x.');
const FRAME = hits('x.xxx.xxx.xxx.xx');
const SNARE = hits('....x.......x...');
const TICK = hits('x.x.x.x.x.x.x.x.');
const ROLL = hits('x.x.x.x.xxxxxxxx');

export const FLINT_BATTLE_THEME = {
  title: 'Flint and Steel',
  bpm: 144,
  stepsPerBeat: 4,
  volume: 1.2,

  instruments: {
    oboe: { sample: 'oboe', volume: 0.3, attack: 0.02, release: 0.2, reverb: 0.4, pan: 0.1, humanize: { time: 0.005, volume: 0.1 } },
    clarinet: { sample: 'clarinet', volume: 0.22, attack: 0.03, release: 0.2, reverb: 0.4, pan: -0.15, humanize: { time: 0.006, volume: 0.1 } },
    spic: { sample: 'violinsSpic', volume: 0.22, ring: true, reverb: 0.35, pan: -0.2, humanize: { time: 0.004, volume: 0.15 } },
    lowSpic: { sample: 'bassSpic', volume: 0.3, ring: true, reverb: 0.3, pan: 0.0, humanize: { time: 0.004, volume: 0.12 } },
    violasTrem: { sample: 'violasTrem', volume: 0.12, attack: 0.6, release: 0.8, reverb: 0.55, pan: 0.25 },
    choir: { sample: 'choir', volume: 0.12, attack: 0.6, release: 1, reverb: 0.6 },
    tickGlock: { sample: 'glock', volume: 0.08, ring: true, reverb: 0.5, pan: 0.35, muffle: 3600 },
    anvil: { sample: 'anvil', drum: 'sample', volume: 0.2, ring: true, reverb: 0.45, pan: 0.3, humanize: { time: 0.004, volume: 0.2 } },
    kick: { sample: 'bassDrumDeep', drum: 'sample', volume: 0.34, ring: true, reverb: 0.3, humanize: { time: 0.003, volume: 0.1 } },
    tom: { sample: 'tom', drum: 'sample', volume: 0.28, ring: true, reverb: 0.35, pan: -0.2, humanize: { time: 0.004, volume: 0.2 } },
    frame: { sample: 'frameDrum', drum: 'sample', volume: 0.16, ring: true, reverb: 0.25, pan: 0.15, humanize: { time: 0.003, volume: 0.25 } },
    snare: { sample: 'snareSoft', drum: 'sample', volume: 0.18, release: 0.08, reverb: 0.3, humanize: { time: 0.003, volume: 0.2 } },
  },

  sections: {
    intro: fit('intro', {
      spic: chordLine('Dm Dm', CELL, 4),
      anvil: repeat(ANVIL, 2),
      kick: [...rest(1, BAR), ...KICK],
    }, 2),

    A: fit('A', {
      oboe: HOOK,
      spic: chordLine(CHORDS, CELL, 4),
      lowSpic: chordLine(CHORDS, BASS, 1),
      choir: sustained(CHORDS, BAR, 0, 3),
      anvil: repeat(ANVIL, 8),
      kick: repeat(KICK, 8),
      tom: repeat(TOM, 8),
      frame: repeat(FRAME, 8),
      snare: repeat(SNARE, 8),
    }, 8),

    B: fit('B', {
      oboe: ANSWER,
      spic: chordLine(B_CHORDS, CELL, 4),
      lowSpic: chordLine(B_CHORDS, BASS, 1),
      violasTrem: sustained(B_CHORDS, BAR, 1, 3),
      anvil: repeat(ANVIL_BUSY, 8),
      kick: repeat(KICK, 8),
      tom: repeat(TOM, 8),
      frame: repeat(FRAME, 8),
    }, 8),

    C: fit('C', {
      anvil: repeat(ANVIL, 4),
      tickGlock: [...repeat(riff('A5 . D6 . A5 . D6 . A5 . D6 . A5 . D6 .'), 4)],
      violasTrem: sustained(C_CHORDS, BAR, 0, 3),
      lowSpic: [...rest(2, BAR), ...chordLine('Bb A', BASS, 1)],
      tom: [...rest(3, BAR), ...ROLL],
      frame: [...rest(2, BAR), ...repeat(TICK, 2)],
    }, 4),

    A2: fit('A2', {
      oboe: HOOK,
      clarinet: transpose(HOOK, -12),
      spic: chordLine(CHORDS, CELL, 4),
      lowSpic: chordLine(CHORDS, BASS, 1),
      choir: sustained(CHORDS, BAR, 0, 3),
      violasTrem: sustained(CHORDS, BAR, 1, 3),
      anvil: repeat(ANVIL_BUSY, 8),
      kick: repeat(KICK, 8),
      tom: repeat(TOM, 8),
      frame: repeat(FRAME, 8),
      snare: repeat(SNARE, 8),
    }, 8),
  },

  order: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};
