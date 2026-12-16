import {
  melody, repeat, hits, sustained, rest as restBars, chordLine, tight, transpose, fills, stopdown,
} from './parts/chapter7.js';
import { ORCHESTRA } from './parts/usurper.js';

// "Slipped the Pole" (draft, 11 December 2026): the ordinary fights of chapter 7's second act, on the River
// Road (orchards in frost, the streamer village, the tea stall, the castle town coming into view). The cloth
// carp have slipped their poles and the wind has them. A road song: it never stops moving, it has the wind
// at its back, and it snaps. In the minor, bright on top, never cheery.
//
// THE FLAP (the hook, what you remember first): a cloth carp cracking in the wind. High, low, high (A down a
// fifth to D and back up), twice, in a 3+3+2 push, then a flick up to C. The answer steps down and waits.
// The second time the flap climbs out of the top: C, D, E. Then four bars that ride down from the high F,
// and the bite: the bright B natural over G major (the road's open air) turns to B flat in the very next bar.
// First ending hangs on A major; second ending comes home through a fall from the high E.
//
// THE GALLOP is the engine: bowed violins bouncing short, long-short-short on root, fifth, octave, all the
// way through. The basses push 3+3+2 under it. It never changes shape.
//
// THE SAIL: a real sail cracking is the backbeat (two and four), with a real gust of wind at the top of
// each big section. Tenor drums gallop with the strings; a snare joins when it gets rough.
//
// D minor, with the Dorian B natural. 4/4 at 168 (one step a 16th, 16 to a bar; a bar is 1.43 s). The intro
// plays once (2 bars); then it loops from A, 64 bars, about 1m31s:
//   intro  2  THE GALLOP alone, a gust; the drums catch it up
//   A      8  THE FLAP on a fiddle and plucked violins; gallop, plucked bass, sail on the backbeat
//   A1     8  the second ending on the violins and piccolo; low strings and snare join
//   B      8  THE LONG STRAIGHT: a long tune on oboe and soft horns, half time; the gallop far off
//   G      4  THE GUST: the gallop on a held A; the flap in pieces; the drums wind up
//   R      8  THE TEETH: brass stabs 3+3+2 with the low strings; the piccolo throws the flap back
//   K      4  THE BREAK: the flap alone, slow and low; the drums wind up; a beat of nothing
//   D      8  THE DROP: the flap on trumpets, violins, piccolo; the bass drum on every beat
//   D1     8  the second ending; bells on the flap
//   E      8  THE RUN-IN: the long straight's tune again, loud, on horns and trumpets at full gallop

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Slipped the Pole', name, section, bars, BAR);
const fold = (track, top) => track.map((n) => (typeof n === 'number' && n > top ? n - 12 : n));
const first = (bars) => ['x', ...Array(bars * BAR - 1).fill('.')];
const beat = (pattern, bars) => repeat(hits(pattern), bars);
// One gust of wind at the top, left to blow itself out.
const gust = (bars, note = 62) => [note, ...Array(bars * BAR - 1).fill('.')];

// --- Harmony, a bar each ---
const H1_CHORDS = 'Dm Dm Bb C Dm G Bb A';
const H2_CHORDS = 'Dm Dm Bb C Dm G C Dm';
const B_CHORDS = 'Bb C Dm Dm Bb C A A';
const R_CHORDS = 'Dm Dm F G Dm Dm Bb A';

// --- THE FLAP, one token an 8th ---
const FLAP = 'A5 - D5 A5 - D5 C6 A5';
const HOOK_TOP = `${FLAP} | G5 - F5 G5 A5 - - . | A5 - D5 A5 - D5 C6 D6 | E6 - D6 C6 A5 - - . |`;
const HOOK_1 = tune(`
  ${HOOK_TOP}
  F6 - E6 D6 - C6 A5 - | B5 - A5 G5 - A5 B5 - | Bb5 - A5 G5 - F5 E5 - | C#5 - E5 A5 - C#6 - - |
`);
const HOOK_2 = tune(`
  ${HOOK_TOP}
  F6 - E6 D6 - C6 A5 - | B5 - A5 G5 - B5 D6 - | E6 D6 C6 A5 . G5 - A5 | D6 - - - A5 D6 . . |
`);

// --- THE LONG STRAIGHT (B, and loud in E): long notes, the road running out ahead ---
const STRAIGHT = tune(`
  D5 - - - F5 - - - | E5 - - - G5 - E5 - | F5 - - A5 - - G5 F5 | D5 - - - - - . . |
  D5 - - - F5 - - - | G5 - - - E5 - C5 - | C#5 - - E5 - - A5 - | A5 - - - C#6 - E6 - |
`);

// --- THE GUST (G): the flap in pieces over a held A ---
const PIECES = tune(`
  A5 - D5 A5 . . . . | A5 - D5 A5 - D5 . . | A5 - E5 A5 - E5 C#6 A5 | C#6 - A5 C#6 - E6 - - |
`);

// --- THE TEETH (R): the flap thrown back in the gaps, from D, from G, climbing, then up the A chord ---
const ANSWERS = tune(`
  . . . . . . . . | A5 - D5 A5 - D5 F5 A5 | . . . . . . . . | D6 - G5 D6 - G5 B5 D6 |
  . . . . . . . . | A5 - D5 A5 - D5 C6 D6 | . . . . . . . . | E6 - C#6 A5 E6 - C#6 - |
`);

// --- THE BREAK (K): the flap slow (a token a quarter), two bars ---
const SLOW_FLAP = melody('A3 D3 A3 D3 | C4 A3 - -', 4);

// --- THE GALLOP: long-short-short on root, fifth, octave, a ninth to turn it round ---
const GALLOP = [0, '.', 0, 0, 7, '.', 7, 7, 12, '.', 12, 12, 14, '.', 12, 7];
const gallop = (chords, octave = 4) => chordLine(chords, GALLOP, octave);
// The same on the low strings, plainer: root and fifth.
const TROT = [0, '.', 0, 0, 7, '.', 7, 7, 0, '.', 0, 0, 7, '.', 12, 7];
const trot = (chords, octave = 2) => chordLine(chords, TROT, octave);
// The bass: a 3+3+2 push on the root, the fifth to turn the bar round.
const PUSH = [0, '-', '.', 0, '-', '.', 0, '-', 0, '-', '.', 0, '-', '.', 7, '-'];
const push = (chords, octave = 2) => chordLine(chords, PUSH, octave);
const LONG = [0, ...Array(9).fill('-'), 0, '-', '-', '-', 7, '-'];
// Brass stabs for the teeth: 3+3+2, short, the last one doubled.
const STAB = [0, '.', '.', 0, '.', '.', 0, '.', '.', 0, '.', '.', 0, '.', 0, '.'];
const stab = (chords, octave) => chordLine(chords, STAB, octave);

// --- Drums ---
const DRUM = 'x.xxx.xxx.xxx.xx';      // the tenor drum gallops with the strings
const DRUM_TURN = 'x.xxx.xxxxxxxxxx';
const drum = (bars) => fills(hits(DRUM), hits(DRUM_TURN), bars, 4);
const HIGH = '..x...x...x...x.';
const SAIL = '....x.......x...';      // the sail cracks on two and four
const SAIL_HALF = '........x.......';
const SNARE = '....x..x....x...';
const SNARE_TURN = '....x..x....xxxx';
const snare = (bars) => fills(hits(SNARE), hits(SNARE_TURN), bars, 4);
const KICK = 'x.....x...x.....';
const KICK_FOUR = 'x...x...x...x...';
const SHAKE = 'x.xxx.xxx.xxx.xx';
// Bells on the flap where the hook says it (bars 1 and 3), an octave up.
const FLAP_BELLS = transpose(tune(`
  ${FLAP} | . . . . . . . . | ${FLAP} | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | E6 D6 C6 A5 . . . . | D6 - - - . . . . |
`), 12);

export const RIVER_ROAD_BATTLE_THEME = {
  title: 'Slipped the Pole',
  bpm: 168,
  stepsPerBeat: 4,
  // Level with the other fight songs (tools/loudnessCheck.html).
  volume: 1.05,

  instruments: {
    // The tune.
    fiddle: { ...ORCHESTRA.soloViolin, volume: 0.4, release: 0.15, humanize: { time: 0.006, volume: 0.08 } },
    snap: { sample: 'violinsPizz', volume: 0.2, ring: true, reverb: 0.25, pan: 0.2, humanize: { time: 0.005, volume: 0.12 } },
    violins: { ...ORCHESTRA.violins, volume: 0.32 },
    piccolo: { sample: 'piccolo', volume: 0.13, attack: 0.02, release: 0.2, reverb: 0.4, pan: 0.3 },
    trumpets: { ...ORCHESTRA.trumpets, volume: 0.3 },
    horns: { ...ORCHESTRA.horns, volume: 0.3 },
    hornsSoft: { ...ORCHESTRA.hornsSoft, volume: 0.3, attack: 0.08 },
    oboe: { sample: 'oboe', volume: 0.3, attack: 0.03, release: 0.25, reverb: 0.4, pan: 0.15, humanize: { time: 0.008, volume: 0.08 } },
    bells: { sample: 'glock', volume: 0.12, ring: true, reverb: 0.45, pan: 0.3 },
    // The gallop.
    race: { ...ORCHESTRA.race, volume: 0.24 },
    pound: { ...ORCHESTRA.pound, volume: 0.32 },
    bones: { ...ORCHESTRA.trombones, volume: 0.34, release: 0.08 },
    // Underneath.
    bass: { sample: 'bassPizz', volume: 0.4, ring: true, reverb: 0.2, humanize: { time: 0.005, volume: 0.1 } },
    basses: { ...ORCHESTRA.basses, volume: 0.42 },
    violas: { sample: 'violas', volume: 0.14, attack: 0.3, release: 0.8, reverb: 0.5, pan: 0.2 },
    cellos: { ...ORCHESTRA.cellos, volume: 0.22, attack: 0.1 },
    // The wind and the sail (real recordings), and the drums.
    wind: { sample: 'windGust', volume: 0.1, ring: true, reverb: 0.6, pan: 0.25, muffle: 2600 },
    sail: { sample: 'sailSnap', drum: 'sample', volume: 0.3, ring: true, reverb: 0.3, pan: -0.2, humanize: { time: 0.004, volume: 0.15 } },
    drum: { ...ORCHESTRA.taiko, volume: 0.4 },
    high: { ...ORCHESTRA.taikoHigh, volume: 0.26 },
    snare: { ...ORCHESTRA.snare, volume: 0.26 },
    shaker: { sample: 'shaker', drum: 'sample', volume: 0.1, ring: true, reverb: 0.2, pan: -0.3, humanize: { time: 0.005, volume: 0.3 } },
    kick: { sample: 'concertBassDrum', drum: 'sample', volume: 0.5, ring: true, reverb: 0.2 },
    crash: { ...ORCHESTRA.crash, volume: 0.24 },
  },

  sections: {
    // THE GALLOP alone, a gust; the drums catch it up.
    intro: fit('intro', {
      race: gallop('Dm Dm'),
      wind: gust(2),
      drum: [...rest(1), ...hits(DRUM_TURN)],
      sail: [...rest(1), ...hits(SAIL)],
    }, 2),

    // THE FLAP on a fiddle and plucked violins.
    A: fit('A', {
      fiddle: HOOK_1,
      snap: HOOK_1,
      race: gallop(H1_CHORDS),
      bass: push(H1_CHORDS),
      drum: drum(8),
      sail: beat(SAIL, 8),
      shaker: beat(SHAKE, 8),
      kick: beat(KICK, 8),
    }, 8),

    // The second ending on the violins, the piccolo on top; the low strings and the snare join.
    A1: fit('A1', {
      violins: HOOK_2,
      fiddle: HOOK_2,
      piccolo: fold(transpose(HOOK_2, 12), 98),
      snap: HOOK_2,
      race: gallop(H2_CHORDS),
      pound: trot(H2_CHORDS),
      bass: push(H2_CHORDS),
      drum: drum(8),
      high: beat(HIGH, 8),
      sail: beat(SAIL, 8),
      snare: snare(8),
      shaker: beat(SHAKE, 8),
      kick: beat(KICK, 8),
    }, 8),

    // THE LONG STRAIGHT: half time; the gallop far off; one crack of the sail a bar.
    B: fit('B', {
      oboe: STRAIGHT,
      hornsSoft: transpose(STRAIGHT, -12),
      violas: sustained(B_CHORDS, BAR, 1, 3),
      cellos: sustained(B_CHORDS, BAR, 0, 2),
      snap: gallop(B_CHORDS),
      bass: chordLine(B_CHORDS, LONG, 2),
      wind: [...gust(4), ...gust(4, 57)],
      sail: beat(SAIL_HALF, 8),
      shaker: beat(SHAKE, 8),
      kick: beat('x...............', 8),
    }, 8),

    // THE GUST: the gallop on a held A; the flap in pieces; the drums wind up.
    G: fit('G', {
      fiddle: PIECES,
      snap: PIECES,
      race: gallop('A A A A'),
      pound: [...rest(2), ...trot('A A')],
      basses: chordLine('A A A A', PUSH, 2),
      wind: gust(4, 64),
      drum: [...beat('x.......x.......', 1), ...beat('x...x...x...x...', 1), ...beat(DRUM, 1), ...hits(DRUM_TURN)],
      snare: [...rest(3), ...hits('x.x.x.x.xxxxxxxx')],
      sail: beat(SAIL, 4),
    }, 4),

    // THE TEETH: brass stabs with the low strings; the piccolo and fiddle throw the flap back.
    R: fit('R', {
      piccolo: ANSWERS,
      fiddle: ANSWERS,
      snap: ANSWERS,
      horns: stab(R_CHORDS, 3),
      bones: stab(R_CHORDS, 2),
      race: gallop(R_CHORDS),
      pound: trot(R_CHORDS),
      basses: push(R_CHORDS),
      bass: push(R_CHORDS),
      drum: drum(8),
      high: beat(HIGH, 8),
      sail: beat(SAIL, 8),
      snare: snare(8),
      kick: beat(KICK, 8),
      crash: first(8),
    }, 8),

    // THE BREAK: the flap alone, slow and low; the drums wind up; a beat of nothing.
    K: fit('K', stopdown({
      pound: [...SLOW_FLAP, ...trot('Bb A')],
      bass: [...SLOW_FLAP, ...rest(2)],
      race: [...rest(2), ...gallop('Bb A')],
      basses: [...rest(3), ...push('A')],
      wind: gust(4, 57),
      sail: [...beat(SAIL_HALF, 2), ...beat(SAIL, 2)],
      drum: [...rest(2), ...hits('x...x...x...x...'), ...hits('x.x.x.x.xxxxxxxx')],
    }, 4), 4),

    // THE DROP: the flap on trumpets, violins and piccolo; the bass drum on every beat.
    D: fit('D', {
      trumpets: transpose(HOOK_1, -12),
      violins: HOOK_1,
      piccolo: fold(transpose(HOOK_1, 12), 98),
      snap: HOOK_1,
      race: gallop(H1_CHORDS),
      pound: trot(H1_CHORDS),
      bones: push(H1_CHORDS, 2),
      basses: push(H1_CHORDS),
      bass: push(H1_CHORDS),
      wind: gust(8),
      drum: drum(8),
      high: beat(HIGH, 8),
      sail: beat(SAIL, 8),
      snare: snare(8),
      kick: beat(KICK_FOUR, 8),
      crash: first(8),
    }, 8),

    // The second ending; bells on the flap.
    D1: fit('D1', {
      trumpets: transpose(HOOK_2, -12),
      violins: HOOK_2,
      piccolo: fold(transpose(HOOK_2, 12), 98),
      snap: HOOK_2,
      bells: FLAP_BELLS,
      race: gallop(H2_CHORDS),
      pound: trot(H2_CHORDS),
      bones: push(H2_CHORDS, 2),
      basses: push(H2_CHORDS),
      bass: push(H2_CHORDS),
      drum: drum(8),
      high: beat(HIGH, 8),
      sail: beat(SAIL, 8),
      snare: snare(8),
      kick: beat(KICK_FOUR, 8),
      crash: [...first(4), ...first(4)],
    }, 8),

    // THE RUN-IN: the long straight's tune, loud, at full gallop; the castle in sight.
    E: fit('E', {
      horns: transpose(STRAIGHT, -12),
      trumpets: STRAIGHT,
      violins: STRAIGHT,
      race: gallop(B_CHORDS),
      pound: trot(B_CHORDS),
      bones: push(B_CHORDS, 2),
      basses: push(B_CHORDS),
      bass: push(B_CHORDS),
      wind: gust(8, 64),
      drum: drum(8),
      high: beat(HIGH, 8),
      sail: beat(SAIL, 8),
      snare: [...snare(4), ...beat(SNARE, 3), ...hits('....x..xx.x.xxxx')],
      kick: beat(KICK_FOUR, 8),
      crash: first(8),
    }, 8),
  },

  order: ['intro', 'A', 'A1', 'B', 'G', 'R', 'K', 'D', 'D1', 'E'],
  loopFrom: 1,
};
