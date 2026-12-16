import { melody, repeat, hits, sustained, rest as restBars, chordLine, tight, transpose, stopdown } from './parts/chapter7.js';

// "Cold Feet" (draft, 15 December 2026): the ordinary fights of the Castle Walls (chapter 7, area 13). A
// scrap on a slippery roof in the small hours: nimble, sharp, a bit comic, never cheery. A small band with
// a lot of air in it: one plucked lead, wood blocks, a tight small drum, a plucked bass.
//
// THE HOOK (sing it): THE WATCHMAN'S TWO KNOCKS (tock, tock: the wood block alone, with the bass under it)
// answered by THE SLIP, four notes straight down on the plucked lead (C B G F#) and a hard landing on E:
// the foot going out from under you. The second time it slips from higher (E C B G) and lands on the
// F sharp of a B major chord, which is the wrong roof. Then the tune runs along the ridge, and at the end
// of every eight bars it falls off properly: five quick notes down to E, and a hole.
// The two knocks are the same two as the area song's ("Rime on the Slates", castleWallsTheme.js), at a run.
//
// B (THE WOBBLE): the tune drops to the low strings' side of the roof and skitters over jabbing cellos.
// It starts to go (four slow notes down), and then the song goes to HALF TIME for two bars: one long note
// shaking on the violas with a flute trilling over it (arms going round), and two slow knocks. Balance
// caught. Then off again, the hook and a run up.
//
// No shamisen recording in the set yet, so the lead is a plucked violin, dry and close, with a plucked
// cello an octave under it for the twang (as in "Brolly Up", oldBrollyTheme.js). The wood blocks are the
// clay drum set's two logs; the tight small drum is the high tenor drum, with a frame drum for its floor.
//
// E minor, with B major for the wrong roofs. 4/4 at 168 (one step a 16th, 16 to a bar; a bar is 1.43 s).
// The intro plays once (2 bars); then it loops from A, 68 bars, about 1m37s:
//   intro  2  THE TWO KNOCKS alone, twice; the small drum runs in
//   A     16  THE HOOK and the ridge tune on the plucked lead; a flute runs up between phrases
//   A2    16  again, glass bells on the slips, the flute on the ridge tune, a shaker
//   B     16  THE WOBBLE: low and skittering over jabbing cellos; HALF TIME for two bars; off again
//   A3    16  everybody: bowed violins biting on the tune with the lead, bells, flute, cellos
//   Z      4  on tiptoe back up the roof; a beat of nothing; round to the knocks

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar ('B5/A5' is two 16ths)
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Cold Feet', name, section, bars, BAR);
const rows = (...patterns) => patterns.flat();
const beat = (pattern, bars) => repeat(hits(pattern), bars);

// --- Harmony, a bar each ---
const H1_CHORDS = 'Em Em C B Em Am B Em';
const H2_CHORDS = 'Em Em C B C Am B Em';
const H_CHORDS = `${H1_CHORDS} ${H2_CHORDS}`;
const B_CHORDS = 'Am Am Em Em C C B B  C B Em Em C B Am B';
const Z_CHORDS = 'Em Em Em B';

// --- THE HOOK, one token an 8th. The first half of bars 1 and 3 is the two knocks' (the wood block). ---
export const COLD_FEET_SLIP = '. . . . C6 B5 G5 F#5 | E5 - . E5 . B4 E5 .';
const HOOK_TOP = `${COLD_FEET_SLIP} | . . . . E6 C6 B5 G5 | F#5 - . F#5 . D#5 F#5 . |`;
const HOOK_1 = tune(`
  ${HOOK_TOP}
  G5 - F#5 E5 - B4 E5 F#5 | A5 - G5 E5 - C5 E5 A5 | B5 - A5/G5 F#5 - D#5 F#5 B5 | E5 - . . B5/A5 G5/F#5 E5 . |
`);
const HOOK_2 = tune(`
  ${HOOK_TOP}
  G5 - A5 B5 - C6 B5 - | A5 - G5 E5 - A5 C6 - | B5 - F#5 B5 - D#6 B5 - | E6 - . . B5/A5 G5/F#5 E5 . |
`);
const HOOK = [...HOOK_1, ...HOOK_2];

// Glass bells on the slips and the falls, an octave up.
const SLIP_BELLS_8 = `
  . . . . C6 B5 G5 F#5 | E5 - . . . . . . | . . . . E6 C6 B5 G5 | F#5 - . . . . . . |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . B5/A5 G5/F#5 E5 . |
`;
const SLIP_BELLS = transpose(tune(`${SLIP_BELLS_8} ${SLIP_BELLS_8}`), 12);

// The flute running up between phrases (the end of bars 4 and 12), and on the ridge tune in A2 and A3.
const RUN_UP = tune('. . . . . . B5/D#6 F#6/B6');
const RUNS = rows(rest(3), RUN_UP, rest(7), RUN_UP, rest(4));
const ridge = (track) => track.map((n, i) => { const bar = Math.floor(i / BAR) % 8; return bar >= 4 ? n : RUNS[i]; });

// --- THE WOBBLE (B): low and skittering; four slow notes down; HALF TIME; the hook; a run up ---
const WOBBLE = tune(`
  E5 . E5 C5 . A4 C5 E5 | A5 - - G5/F#5 E5 - C5 - | E5 . E5 B4 . G4 B4 E5 | G5 - - F#5/E5 B4 - . . |
  E5 . E5 C5 . G4 C5 E5 | G5 - - A5/G5 E5 - G5 - | F#5 . F#5 D#5 . B4 D#5 F#5 | B5 - A5 - F#5 - D#5 - |
  C5 - - - - - - - | B4 - - - - - - . |
  ${HOOK_TOP}
  A5 - G5 E5 - A5 C6 - | F#5 . F#5 B5 . B5 D#6 . |
`);
// Arms going round: the flute trilling over the long note, then a little fall into the second slow knock.
const TRILL = tune(`
  B5/C6 B5/C6 B5/C6 B5/C6 B5/C6 B5/C6 B5/C6 B5/C6 | B5 - - - . . . . |
`);

// --- Z: on tiptoe back up the roof ---
const TIPTOE = tune('E5 . E5 . B4 . E5 . | G5 . G5 . E5 . G5 . | B5 . B5 . G5 . B5 . | D#6 . B5 . F#5 . . .');

// --- The plucked bass: the two knocks (one, two), then round the fifth ---
const BOUNCE = [0, '.', '.', '.', 0, '.', '.', '.', '.', '.', 7, '.', 0, '.', 7, '.'];
const bass = (chords) => chordLine(chords, BOUNCE, 2);
// Low strings jabbing in B, and in A3.
const JAB = [0, '.', '.', '.', 0, '.', '.', '.', '.', '.', 0, '.', '.', '.', 7, '.'];
const jab = (chords) => chordLine(chords, JAB, 2);

// --- The wood blocks (the clay drum set's logs: 67 high, 66 low), the small drum, the frame drum ---
const _ = '.';
const KNOCK = [67, _, _, _, 67, _, _, _, _, _, _, _, _, _, _, _];           // THE TWO KNOCKS
const TICK = [_, _, 66, _, _, _, 66, _, _, _, 66, _, _, _, 66, 67];         // ticking between, a skip at the end
const SLOW_KNOCK = [67, _, _, _, _, _, _, _, 67, _, _, _, _, _, _, _];      // the same two at half time
const SHIME_K = hits('..........x...xx');     // under the slip
const SHIME = hits('....x..x..x.x...');
const SHIME_TURN = hits('....x..x..x.xxxx');
const FRAME_K = hits('x...x.....x.....');
const FRAME = hits('x.....x...x.....');
const SHAKE = 'x.x.x.x.x.x.x.x.';
// Eight bars: knocks in bars 1 and 3, a turn at the end.
const eight = (k, n, t = n) => rows(k, n, k, n, n, n, n, t);
const BLOCK_8 = eight(KNOCK, TICK);
const SHIME_8 = eight(SHIME_K, SHIME, SHIME_TURN);
const FRAME_8 = eight(FRAME_K, FRAME);
const twice = (track) => [...track, ...track];

export const CASTLE_WALLS_BATTLE_THEME = {
  title: 'Cold Feet',
  bpm: 168,
  stepsPerBeat: 4,
  // A small band: level with the other fight songs (tools/loudnessCheck.html).
  volume: 1.8,

  instruments: {
    // The shamisen's part: a plucked violin, dry and close, and a plucked cello an octave under for the twang.
    pluck: { sample: 'violinsPizz', volume: 0.34, ring: true, reverb: 0.2, pan: 0.12, humanize: { time: 0.005, volume: 0.12 } },
    twang: { sample: 'cellosPizz', volume: 0.2, ring: true, reverb: 0.2, pan: 0.12, humanize: { time: 0.005, volume: 0.12 } },
    // Bowed violins, short, biting on the tune in A3.
    bite: { sample: 'violinsSpic', volume: 0.16, release: 0.06, reverb: 0.25, pan: -0.25, humanize: { time: 0.005, volume: 0.15 } },
    flute: { sample: 'flute', volume: 0.22, attack: 0.02, release: 0.15, reverb: 0.4, pan: -0.15, humanize: { time: 0.006, volume: 0.1 } },
    bells: { sample: 'glock', volume: 0.1, ring: true, reverb: 0.45, pan: 0.3 },
    bass: { sample: 'bassPizz', volume: 0.36, ring: true, reverb: 0.2, pan: 0.05, humanize: { time: 0.005, volume: 0.1 } },
    // The low strings, for B and A3.
    jab: { sample: 'cellosSpic', volume: 0.22, release: 0.05, reverb: 0.25, pan: -0.2, humanize: { time: 0.005, volume: 0.15 } },
    violas: { sample: 'violas', volume: 0.1, attack: 0.2, release: 0.6, reverb: 0.45, pan: 0.2 },
    shake: { sample: 'violasTrem', volume: 0.2, attack: 0.08, release: 0.3, reverb: 0.4, pan: 0.15 },
    // The wood blocks, the tight small drum, its floor.
    block: { sample: 'clayDrum', volume: 0.2, ring: true, reverb: 0.25, pan: 0.25, humanize: { time: 0.004, volume: 0.15 } },
    shime: { sample: 'tenorDrumHigh', drum: 'sample', volume: 0.2, ring: true, reverb: 0.25, pan: -0.2, muffle: 5000, humanize: { time: 0.004, volume: 0.25 } },
    frame: { sample: 'frameDrum', drum: 'sample', volume: 0.24, ring: true, reverb: 0.3, pan: 0, humanize: { time: 0.005, volume: 0.2 } },
    shaker: { sample: 'shaker', drum: 'sample', volume: 0.05, ring: true, reverb: 0.2, pan: -0.35, humanize: { time: 0.004, volume: 0.35 } },
  },

  sections: {
    // THE TWO KNOCKS alone, twice; the small drum runs in.
    intro: fit('intro', {
      block: rows(KNOCK, KNOCK),
      bass: [...rest(1), ...chordLine('Em', [0, _, _, _, 0, _, _, _, _, _, _, _, _, _, _, _], 2)],
      shime: [...rest(1), ...hits('........x.x.xxxx')],
    }, 2),

    // THE HOOK and the ridge tune on the plucked lead.
    A: fit('A', {
      pluck: HOOK,
      twang: transpose(HOOK, -12),
      flute: RUNS,
      bass: bass(H_CHORDS),
      block: twice(BLOCK_8),
      shime: twice(SHIME_8),
      frame: twice(FRAME_8),
    }, 16),

    // Again: glass bells on the slips, the flute on the ridge tune.
    A2: fit('A2', {
      pluck: HOOK,
      twang: transpose(HOOK, -12),
      bells: SLIP_BELLS,
      flute: ridge(HOOK),
      bass: bass(H_CHORDS),
      block: twice(BLOCK_8),
      shime: twice(SHIME_8),
      frame: twice(FRAME_8),
      shaker: beat(SHAKE, 16),
    }, 16),

    // THE WOBBLE: low and skittering over jabbing cellos; HALF TIME for two bars; then off again.
    B: fit('B', {
      pluck: WOBBLE,
      twang: transpose(WOBBLE, -12),
      flute: rows(rest(8), TRILL, rest(3), RUN_UP, rest(2)),
      shake: rows(rest(8), [...sustained('C', BAR, 0, 3)], rest(7)),
      violas: [...sustained('Am Am Em Em C C B B', BAR, 1, 3), ...rest(1), ...sustained('B', BAR, 1, 3), ...rest(6)],
      jab: [...jab('Am Am Em Em C C B B'), ...rest(2), ...jab('Em Em C B Am B')],
      bass: [
        ...bass('Am Am Em Em C C B B'),
        ...chordLine('C', [0, ...Array(15).fill(_)], 2), ...chordLine('B', [0, _, _, _, _, _, _, _, 0, _, _, _, _, _, _, _], 2),
        ...bass('Em Em C B Am B'),
      ],
      block: rows(repeat(TICK, 8), rest(1), SLOW_KNOCK, KNOCK, TICK, KNOCK, TICK, TICK, TICK),
      shime: rows(repeat(SHIME, 7), SHIME_TURN, rest(1), hits('............xxxx'), SHIME_K, SHIME, SHIME_K, SHIME, SHIME, hits('x.x.x.xxx.xxxxxx')),
      frame: rows(repeat(FRAME, 8), hits('x...............'), hits('x.......x.......'), FRAME_K, FRAME, FRAME_K, FRAME, FRAME, FRAME),
    }, 16),

    // Everybody: bowed violins biting on the tune, bells, the flute, the cellos.
    A3: fit('A3', {
      pluck: HOOK,
      twang: transpose(HOOK, -12),
      bite: HOOK,
      bells: SLIP_BELLS,
      flute: ridge(HOOK),
      jab: jab(H_CHORDS),
      bass: bass(H_CHORDS),
      block: twice(BLOCK_8),
      shime: twice(SHIME_8),
      frame: twice(FRAME_8),
      shaker: beat(SHAKE, 16),
    }, 16),

    // On tiptoe back up the roof; a beat of nothing; round to the knocks.
    Z: fit('Z', stopdown({
      pluck: TIPTOE,
      twang: transpose(TIPTOE, -12),
      bass: chordLine(Z_CHORDS, [0, _, _, _, _, _, _, _, 7, _, _, _, _, _, _, _], 2),
      block: repeat(TICK, 4),
      frame: rows(repeat(hits('x...............'), 3), hits('x...x...x.......')),
      shime: rows(rest(2), hits('..........x.x...'), hits('x.x.x.xxxxxx....')),
    }, 4), 4),
  },

  order: ['intro', 'A', 'A2', 'B', 'A3', 'Z'],
  loopFrom: 1,
};
