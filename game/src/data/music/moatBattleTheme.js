import {
  melody, repeat, hits, sustained, rest as restBars, chordLine, tight, transpose, fills, stopdown,
} from './parts/chapter7.js';
import { ORCHESTRA } from './parts/usurper.js';

// "Hook, Line and Scarper" (draft, 12 December 2026): the ordinary fights of the Moat (a goldfish in a ball
// of water, a gull that robs you, a net with a grudge, a paper squid, a crab made of barnacles). Harbour
// thieves, the lot of them. Drums up front, a tune with its hand in your pocket. Quick and sharp, in the
// minor: cheeky, never cheery.
//
// THE DRUMS lead: big drums playing the jig's own skip (DON, a gap, don; DON, a gap, don), a small drum on
// the 8th between, so the three together never stop. They start the song alone, and they answer the tune:
// every second bar the tune stops short and the small drum says two words back.
//
// THE HOOK is the Moat's own tune ("Flags Out, Nets In", moatTheme.js: A - D B - A | F# - A E) TURNED SHARP:
// the same shape in B minor, so the note it leans on is no longer a sunny B but a G that should not be
// there (F# - B G - F# | D - F# C#), and it is cut off short each time. Then it climbs (B C# D) and walks
// down to a hard F sharp major. The second ending goes over the top, and in bar 14 comes THE SWIPE: a
// C major chord, a half step above home, where nothing should be (E, C natural, E), then straight down the
// F sharp chord and home. That bar is the cheek.
//
// THE JIG underneath: bowed violins running root, fifth, octave in 8ths, low strings and a plucked bass on
// the drums' skip. It keeps its shape all the way through.
//
// THE SEA: one real wave (the seaWaves recordings, the big ones) breaking over the wall at the top of the
// big sections. A wooden tock (the clay drum's log) on the skip: the zip lines' knots.
//
// B minor. 6/8 at 144 dotted quarters a minute (one step a 16th, 12 to a bar; a bar is 0.83 s). The intro
// plays once (4 bars); then it loops from A, 96 bars, about 1m20s:
//   intro  4  THE DRUMS alone, a wave over the wall; the bass catches up
//   A     16  THE HOOK, both endings, on a flute, a fiddle and plucked violins; the drums answer
//   T      8  THE SNATCH: the hook lifted a fourth higher (it has got something of yours), then back, to F sharp
//   B     16  THE LONG QUAY: a long tune on an oboe and soft horns; the jig far off, plucked
//   G      8  THE WIND-UP: the hook in pieces over a held F sharp; the drums fill the gaps
//   D     16  THE DROP: the hook on trumpets, violins and piccolo; the bass drum on both beats
//   K      8  THE BREAK: the hook alone, slow and low, plucked; the drums wind up; a beat of nothing
//   E     16  THE RUN: the long quay's tune, loud, on horns and trumpets at full jig
//   Z      8  the hook's second ending once more, everybody, bells on it; round to A

const BAR = 12;
const tune = (text) => melody(text, 2);   // each token an 8th: 6 to a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Hook, Line and Scarper', name, section, bars, BAR);
const fold = (track, top) => track.map((n) => (typeof n === 'number' && n > top ? n - 12 : n));
const first = (bars) => ['x', ...Array(bars * BAR - 1).fill('.')];
const beat = (pattern, bars) => repeat(hits(pattern), bars);
// One wave breaking at the top, left to ring ('C4' the smallest to 'G4' the biggest: 67).
const wave = (bars, note = 67) => [note, ...Array(bars * BAR - 1).fill('.')];

// --- Harmony, a bar each ---
const H1_CHORDS = 'Bm A Bm Bm G Em Bm F#';
const H2_CHORDS = 'Bm A Bm Bm G C F# Bm';
const H_CHORDS = `${H1_CHORDS} ${H2_CHORDS}`;
const T_CHORDS = 'Em Bm Em Em Bm A F# F#';
const B_CHORDS = 'Em Em Bm Bm Em Em F# F#  Em Em Bm Bm G A Bm F#';

// --- THE HOOK, one token an 8th. It stops short in bars 2 and 4: the drums answer there. ---
const HOOK_TOP = 'F#5 - B5 G5 - F#5 | D5 - F#5 C#5 - . | F#5 - B5 G5 - F#5 | D5 C#5 D5 B4 - . |';
const HOOK_1 = tune(`
  ${HOOK_TOP}
  B5 - C#6 D6 - C#6 | B5 - G5 F#5 - - | G5 - B5 F#5 - D5 | C#5 - D5 C#5 - A#4 |
`);
const HOOK_2 = tune(`
  ${HOOK_TOP}
  B5 - C#6 D6 - F#6 | E6 - - C6 - E6 | D6 - C#6 A#5 - F#5 | B5 - - - . . |
`);
const HOOK = [...HOOK_1, ...HOOK_2];

// --- THE SNATCH (T): the hook from E, then back where it was, and up the F sharp chord ---
const SNATCH = tune(`
  B5 - E6 C6 - B5 | G5 - B5 F#5 - . | B5 - E6 C6 - B5 | G5 F#5 G5 E5 - . |
  F#5 - B5 G5 - F#5 | D5 - F#5 C#5 - . | C#5 - F#5 A#5 - C#6 | F#5 - - - . . |
`);

// --- THE LONG QUAY (B, and loud in E): long notes, the wall running on ahead ---
const QUAY = tune(`
  E5 - - G5 - - | B5 - - - A5 G5 | F#5 - - D5 - - | B4 - - - . . |
  E5 - - G5 - - | B5 - - - C#6 D6 | C#6 - - A#5 - - | F#5 - - - . . |
  E5 - - G5 - - | B5 - - - A5 G5 | F#5 - - D5 - - | B4 - - - . . |
  G5 - - B5 - - | A5 - - C#6 - - | D6 - - C#6 - B5 | F#5 - - - A#5 - |
`);

// --- THE WIND-UP (G): the hook in pieces over a held F sharp; the gaps are the drums' ---
const PIECES = tune(`
  F#5 - B5 G5 . . | . . . . . . | F#5 - B5 G5 - F#5 | . . . . . . |
  F#5 - C#6 A#5 - F#5 | F#5 - C#6 A#5 - F#5 | A#5 - C#6 F#6 - C#6 | F#6 - - - . . |
`);

// --- THE BREAK (K): the hook slow (a token a dotted quarter, two to a bar), four bars ---
const SLOW_HOOK = melody('F#3 B3 | G3 F#3 | D3 F#3 | C#3 -', 6);

// --- THE JIG: root, fifth, octave in 8ths, a flick to turn it round ---
const JIG = [0, '.', 7, '.', 12, '.', 12, '.', 7, '.', 0, 7];
const jig = (chords, octave = 4) => chordLine(chords, JIG, octave);
// The low strings on the drums' skip: long, short; long, short.
const SKIP = [0, '.', '.', '.', 0, '.', 0, '.', '.', '.', 7, '.'];
const skip = (chords, octave = 2) => chordLine(chords, SKIP, octave);
// The bass the same, the long notes held.
const PUSH = [0, '-', '-', '.', 0, '.', 0, '-', '-', '.', 7, '.'];
const push = (chords, octave = 2) => chordLine(chords, PUSH, octave);
const LONG = [0, '-', '-', '-', '-', '-', '-', '-', '-', '.', 7, '-'];
// Brass stabs for the drop: on one, on two, and the skip into the next bar.
const STAB = [0, '.', '.', '.', '.', '.', 0, '.', '.', '.', 0, '.'];
const stab = (chords, octave) => chordLine(chords, STAB, octave);

// --- Drums ---
const DRUM = 'x...x.x...x.';         // DON, a gap, don; DON, a gap, don
const DRUM_TURN = 'x...x.x.xxxx';
const drum = (bars) => fills(hits(DRUM), hits(DRUM_TURN), bars, 4);
const HIGH = '..x.....x...';         // the small drum on the 8th between
const HIGH_ANSWER = '..x.....x.xx';  // and its two words back, where the hook stops short
const high = (bars) => fills(hits(HIGH), hits(HIGH_ANSWER), bars, 2);
const SNARE = '......x.....';
const SNARE_TURN = '......x..xxx';
const snare = (bars) => fills(hits(SNARE), hits(SNARE_TURN), bars, 4);
const KICK = 'x...........';
const KICK_TWO = 'x.....x.....';
const SHAKE = 'x.x.x.x.x.x.';
// The wooden tock (the clay drum's high log, note 67) on the skip.
const tock = (bars, pattern = '....x.....x.') => repeat(hits(pattern).map((h) => (h === 'x' ? 67 : h)), bars);
// Bells on the hook where it says it, and on the swipe, an octave up.
const HOOK_BELLS = transpose(tune(`
  F#5 - B5 G5 - F#5 | . . . . . . | F#5 - B5 G5 - F#5 | . . . . . . |
  . . . . . . | E6 - - C6 - E6 | . . . . . . | B5 - - - . . |
`), 12);

export const MOAT_BATTLE_THEME = {
  title: 'Hook, Line and Scarper',
  bpm: 144,
  stepsPerBeat: 6,
  // Level with the other fight songs (tools/loudnessCheck.html).
  volume: 1.05,

  instruments: {
    // The tune.
    shaku: { sample: 'flute', volume: 0.3, attack: 0.02, release: 0.15, reverb: 0.4, pan: 0.1, humanize: { time: 0.006, volume: 0.08 } },
    fiddle: { ...ORCHESTRA.soloViolin, volume: 0.36, release: 0.15, humanize: { time: 0.006, volume: 0.08 } },
    snap: { sample: 'violinsPizz', volume: 0.2, ring: true, reverb: 0.25, pan: 0.2, humanize: { time: 0.005, volume: 0.12 } },
    violins: { ...ORCHESTRA.violins, volume: 0.32 },
    piccolo: { sample: 'piccolo', volume: 0.13, attack: 0.02, release: 0.2, reverb: 0.4, pan: 0.3 },
    trumpets: { ...ORCHESTRA.trumpets, volume: 0.3 },
    horns: { ...ORCHESTRA.horns, volume: 0.3 },
    hornsSoft: { ...ORCHESTRA.hornsSoft, volume: 0.3, attack: 0.08 },
    oboe: { sample: 'oboe', volume: 0.3, attack: 0.03, release: 0.25, reverb: 0.4, pan: 0.15, humanize: { time: 0.008, volume: 0.08 } },
    bells: { sample: 'glock', volume: 0.12, ring: true, reverb: 0.45, pan: 0.3 },
    // The jig.
    race: { ...ORCHESTRA.race, volume: 0.24 },
    pound: { ...ORCHESTRA.pound, volume: 0.32 },
    bones: { ...ORCHESTRA.trombones, volume: 0.34, release: 0.08 },
    // Underneath.
    bass: { sample: 'bassPizz', volume: 0.4, ring: true, reverb: 0.2, humanize: { time: 0.005, volume: 0.1 } },
    basses: { ...ORCHESTRA.basses, volume: 0.42 },
    violas: { sample: 'violas', volume: 0.14, attack: 0.3, release: 0.8, reverb: 0.5, pan: 0.2 },
    cellos: { ...ORCHESTRA.cellos, volume: 0.22, attack: 0.1 },
    // The real sea (seaWaves: a CC0 beach recording), and the drums, up front.
    waves: { sample: 'seaWaves', volume: 0.16, ring: true, reverb: 0.25 },
    drum: { ...ORCHESTRA.taiko, volume: 0.5 },
    high: { ...ORCHESTRA.taikoHigh, volume: 0.32 },
    tock: { sample: 'clayDrum', volume: 0.16, ring: true, reverb: 0.25, pan: -0.3, humanize: { time: 0.004, volume: 0.2 } },
    snare: { ...ORCHESTRA.snare, volume: 0.22 },
    shaker: { sample: 'shaker', drum: 'sample', volume: 0.1, ring: true, reverb: 0.2, pan: -0.3, humanize: { time: 0.005, volume: 0.3 } },
    kick: { sample: 'concertBassDrum', drum: 'sample', volume: 0.5, ring: true, reverb: 0.2 },
    crash: { ...ORCHESTRA.crash, volume: 0.24 },
  },

  sections: {
    // THE DRUMS alone, a wave over the wall; the bass catches up.
    intro: fit('intro', {
      waves: wave(4),
      drum: [...beat(DRUM, 3), ...hits(DRUM_TURN)],
      high: [...rest(2), ...hits(HIGH), ...hits(HIGH_ANSWER)],
      tock: [...rest(1), ...tock(3)],
      kick: beat(KICK, 4),
      bass: [...rest(2), ...push('Bm Bm')],
    }, 4),

    // THE HOOK, both endings, on a flute, a fiddle and plucked violins.
    A: fit('A', {
      shaku: HOOK,
      fiddle: HOOK,
      snap: HOOK,
      race: jig(H_CHORDS),
      bass: push(H_CHORDS),
      drum: drum(16),
      high: high(16),
      tock: tock(16),
      shaker: beat(SHAKE, 16),
      kick: beat(KICK, 16),
    }, 16),

    // THE SNATCH: the hook a fourth higher, the piccolo on top; the low strings join.
    T: fit('T', {
      shaku: SNATCH,
      piccolo: fold(transpose(SNATCH, 12), 98),
      violins: SNATCH,
      snap: SNATCH,
      race: jig(T_CHORDS),
      pound: skip(T_CHORDS),
      bass: push(T_CHORDS),
      drum: drum(8),
      high: high(8),
      tock: tock(8),
      snare: snare(8),
      shaker: beat(SHAKE, 8),
      kick: beat(KICK, 8),
    }, 8),

    // THE LONG QUAY: the big drums on one only; the jig far off, plucked.
    B: fit('B', {
      oboe: QUAY,
      hornsSoft: transpose(QUAY, -12),
      violas: sustained(B_CHORDS, BAR, 1, 3),
      cellos: sustained(B_CHORDS, BAR, 0, 2),
      snap: jig(B_CHORDS),
      bass: chordLine(B_CHORDS, LONG, 2),
      waves: [...wave(8, 64), ...wave(8, 65)],
      drum: beat('x.........x.', 16),
      tock: tock(16),
      shaker: beat(SHAKE, 16),
    }, 16),

    // THE WIND-UP: the jig on a held F sharp; the hook in pieces; the drums fill the gaps.
    G: fit('G', {
      shaku: PIECES,
      fiddle: PIECES,
      snap: PIECES,
      race: jig('F# F# F# F# F# F# F# F#'),
      pound: [...rest(4), ...skip('F# F# F# F#')],
      basses: chordLine('F# F# F# F# F# F# F# F#', PUSH, 2),
      drum: [
        ...hits('x...........'), ...hits('x...x.x.xxxx'), ...hits('x...........'), ...hits('x.x.x.xxxxxx'),
        ...beat(DRUM, 2), ...hits(DRUM_TURN), ...hits('x.x.x.xxxxxx'),
      ],
      high: [...hits('............'), ...hits('..x.x...x.xx'), ...hits('............'), ...hits('..xx..xx..xx'), ...beat(HIGH, 4)],
      snare: [...rest(7), ...hits('x.x.x.xxxxxx')],
      tock: tock(8),
    }, 8),

    // THE DROP: the hook on trumpets, violins and piccolo; a wave over the wall; the bass drum on both beats.
    D: fit('D', {
      trumpets: transpose(HOOK, -12),
      violins: HOOK,
      shaku: HOOK,
      piccolo: fold(transpose(HOOK, 12), 98),
      snap: HOOK,
      horns: stab(H_CHORDS, 3),
      race: jig(H_CHORDS),
      pound: skip(H_CHORDS),
      bones: push(H_CHORDS, 2),
      basses: push(H_CHORDS),
      bass: push(H_CHORDS),
      waves: wave(16),
      drum: drum(16),
      high: high(16),
      tock: tock(16),
      snare: snare(16),
      kick: beat(KICK_TWO, 16),
      crash: [...first(8), ...first(8)],
    }, 16),

    // THE BREAK: the hook alone, slow and low; the drums wind up; a beat of nothing.
    K: fit('K', stopdown({
      pound: [...SLOW_HOOK, ...skip('G G F# F#')],
      bass: [...SLOW_HOOK, ...rest(4)],
      race: [...rest(4), ...jig('G G F# F#')],
      basses: [...rest(6), ...push('F# F#')],
      waves: wave(8, 65),
      tock: tock(8),
      high: [...rest(2), ...hits(HIGH_ANSWER), ...hits(HIGH_ANSWER), ...beat(HIGH, 4)],
      drum: [...rest(4), ...hits('x.....x.....'), ...hits(DRUM), ...hits(DRUM_TURN), ...hits('x.x.x.xxxxxx')],
    }, 6), 8),

    // THE RUN: the long quay's tune, loud, at full jig; the gate in sight.
    E: fit('E', {
      horns: transpose(QUAY, -12),
      trumpets: QUAY,
      violins: QUAY,
      race: jig(B_CHORDS),
      pound: skip(B_CHORDS),
      bones: push(B_CHORDS, 2),
      basses: push(B_CHORDS),
      bass: push(B_CHORDS),
      waves: wave(16),
      drum: drum(16),
      high: high(16),
      tock: tock(16),
      snare: [...snare(12), ...beat(SNARE, 3), ...hits('......x.xxxx')],
      kick: beat(KICK_TWO, 16),
      crash: [...first(8), ...first(8)],
    }, 16),

    // The second ending once more, everybody; bells on the hook and the swipe.
    Z: fit('Z', {
      trumpets: transpose(HOOK_2, -12),
      violins: HOOK_2,
      shaku: HOOK_2,
      piccolo: fold(transpose(HOOK_2, 12), 98),
      snap: HOOK_2,
      bells: HOOK_BELLS,
      horns: stab(H2_CHORDS, 3),
      race: jig(H2_CHORDS),
      pound: skip(H2_CHORDS),
      bones: push(H2_CHORDS, 2),
      basses: push(H2_CHORDS),
      bass: push(H2_CHORDS),
      drum: drum(8),
      high: high(8),
      tock: tock(8),
      snare: snare(8),
      kick: beat(KICK_TWO, 8),
      crash: first(8),
    }, 8),
  },

  order: ['intro', 'A', 'T', 'B', 'G', 'D', 'K', 'E', 'Z'],
  loopFrom: 1,
};
