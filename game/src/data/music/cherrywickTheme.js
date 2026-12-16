import {
  melody, repeat, hits, sustained, rest as restBars, chordLine, tight, transpose, fills,
} from './parts/chapter7.js';

// "Petals in the Batter" (draft, 15 December 2026): Cherrywick by day, chapter 7's festival town. Cherry
// trees over every street, food stalls down the middle, paper lanterns on strings, carp streamers on the
// poles and a drum tower you can hear from the gate. The chapter's big town, so this is its bounciest area
// song: a tune to hum on the way round the stalls. Still an area song (a flute, plucked strings, a plucked
// bass, festival drums and a wood block; no cellos, no brass, no kit), but it never stops skipping.
//
// THE TUNE (sing it) is a festival-flute tune on the town's OWN five notes: C D F G A (1 2 4 5 6, the
// festival scale: no third). The valley and the old castle town sing on 1 2 3 5 6; taking the third out and
// putting the fourth in is what makes this place sound like a street with a drum in it. It opens with a hop
// up the fourth and a tumble back (G, C!, A G F G), answers low (A F D F), does it again and goes over the
// top (D C A G). The second half is two knocks on one note and a swing up (A A, C A G; then F F, A G F:
// the crowd's heave, twice), a run up the five notes, home, and a three-note tag (G A C) that the crowd
// claps back. Bars 1 and 2 are the hook. SAVED IN CHERRYWICK_TUNE (with CHERRYWICK_CHORDS, half bars) so
// the town's indoors, stalls and fights can take it.
//
// THE HEAVE (the percussion's call and answer): the big drum says it (don, don, don) in the first half of
// a bar and the crowd claps it back in the second, the way a float gets carried: one side shouts, the other
// answers. It opens the song, the drum tower section is made of it, and it closes the loop.
//
// THE WOOD BLOCK is the town's clock: a high and a low log drum, tick-tock in 8ths with a skip in it. It
// starts the song alone and only stops for the blossom.
//
// The plucked strings: no koto or shamisen recording in the set yet, so the shamisen is plucked violins
// (dry, close) playing open fifths, never the third, with the harp played dry under them (`shami`, `koto`).
// The festival flute is the orchestra's flute, played short and bright. The big drum is the low tom with the
// concert bass drum soft under its first beat, the small one the high tenor drum (`taiko`, `donLow`,
// `shime`). Swap in real recordings in one line each when there are some.
//
// B (lantern row): the chords turn to A minor and the third comes back (Am F C G). An oboe in long notes
// over a flowing harp, the drums down to the wood block and the small drum: the shady side of the street.
// A3: the tune comes down an octave to a clarinet and the plucked strings; the flute only darts in the gaps.
// D (the drum tower): the band stops. The big drum calls, the crowd claps it back, four bars; then the
// plucked strings take the tune's two knocks and everybody piles in behind them.
// E (carp streamers): a second strain for the plucked strings, quick and curly; the flute answers it.
// C (under the blossom): the drums stop. The chapter's PETAL CELL (parts/chapter7.js: 6 5 3 2, then 1,
// late), slow, on the flute, with the third the town's tune never plays: A G E D, a gap, C. A clarinet says
// it back from E. Glass petals over a harp. Then the wood block starts up and the flute climbs out.
// B2: lantern row again, in the sun this time: flute and soft violins, the big drum under it.
// A2 (the payoff): flute with a piccolo an octave over it, plucked strings on the tune, bells on the hook,
// the crowd clapping on two and four.
//
// C major, on the five notes C D F G A. 4/4 at 132 (one step a 16th, 16 to a bar; a bar is 1.82 s). The
// intro plays once (4 bars); then it loops from A, 74 bars, about 2m15s:
//   intro  4  THE WOOD BLOCK alone; THE HEAVE (drum, then claps); the plucked strings; a flute runs up
//   A      8  THE TUNE on the flute; plucked strings, plucked bass, wood block, the small drum
//   A1     8  again, plucked violins on the tune, a clarinet in long notes under it; the big drum, a shaker
//   B      8  LANTERN ROW: an oboe, a flowing harp; the third comes back
//   A3     8  the tune low on a clarinet and the plucked strings; the flute in the gaps
//   D      8  THE DRUM TOWER: the heave alone, then the two knocks and everybody
//   E      8  CARP STREAMERS: the plucked strings' own strain; the flute answers
//   C      8  UNDER THE BLOSSOM: the petal cell, slow; glass petals; the flute climbs out
//   B2     8  lantern row in the sun: flute and soft violins
//   A2     8  THE PAYOFF: flute and piccolo, bells on the hook, everybody clapping
//   tail   2  the heave over the plucked strings, round to A

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar ('A5/G5' is two 16ths)
const riff = (text) => melody(text, 1);   // each token a 16th
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Petals in the Batter', name, section, bars, BAR);

// --- Harmony: A and E in half bars; B and C a bar each ---
export const CHERRYWICK_CHORDS = 'C C F F C C G G Am Am F F Dm G C C';
const B_CHORDS = 'Am F C G Am F G G';
const C_CHORDS = 'F C Am Am F C G G';
const D_CHORDS = 'Am Am F F Am Am G G';
const whole = (chords) => chords.split(/\s+/).flatMap((c) => [c, c]).join(' ');   // bar chords as half bars

// --- THE TUNE, 8 bars, one token an 8th. Bars 1 and 2 are the hook; bars 5 and 6 the two knocks. ---
export const CHERRYWICK_HOOK = 'G5 - C6 - A5/G5 F5 G5 - | A5 - F5 - D5 F5 - . |';
const KNOCKS = 'A5 A5 . C6 - A5 G5 - | F5 F5 . A5 - G5 F5 - |';
const RUN = 'D5 F5 G5 A5 C6 - D6 - |';
export const CHERRYWICK_TUNE = `
  ${CHERRYWICK_HOOK} G5 - C6 - A5/G5 F5 G5 - | D6 - C6 A5 - G5 - . |
  ${KNOCKS} ${RUN} C6 - - . G5/A5 C6 . . |
`;
const TUNE = tune(CHERRYWICK_TUNE);

// A clarinet in long notes under the tune (chord notes; it may use the third, quietly).
const UNDER = tune(`
  E5 - - - - - D5 - | C5 - - - A4 - - - | E5 - - - - - D5 - | B4 - - - D5 - - - |
  C5 - - - E5 - - - | C5 - - - A4 - - - | A4 - - - B4 - - - | G4 - - - - - . . |
`);
// The flute in the gaps of the low verse (A3).
const DARTS = tune(`
  . . . . . . . . | . . . . . . C6/D6 F6 | . . . . . . . . | . . . . . . G6/F6 D6 |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . A5/C6 D6/G6 |
`);

// --- LANTERN ROW (B): long notes, and the third is back ---
const LANTERNS = tune(`
  A5 - - E5 - - G5 A5 | C6 - - A5 - - F5 - | G5 - - E5 - - C5 E5 | D5 - - - - . G5 A5 |
  C6 - - A5 - - C6 D6 | C6 - - A5 - F5 A5 - | G5 - A5 B5 - D6 - B5 | D6 - - - - - . . |
`);

// --- THE DRUM TOWER (D), second half: the two knocks, twice, and the run out ---
const TOWER = tune(`
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
  ${KNOCKS} A5 A5 . C6 - A5 G5 - | ${RUN}
`);

// --- CARP STREAMERS (E): the plucked strings' strain (bars 1 to 4, 7 and 8), the flute's answer (5 to 8) ---
const CARP = tune(`
  C5/D5 F5 G5 - A5/G5 F5 G5 - | A5 - C6 A5 - G5 F5 - | C5/D5 F5 G5 - A5/G5 F5 D5 - | G5 - - . D5/F5 G5 . . |
  . . . . . . . . | . . . . . . . . | F5 G5 A5 C6 D6 - C6 A5 | G5 - - - . . . . |
`);
const CARP_ANSWER = tune(`
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
  C6 - A5 C6 - A5 G5 - | A5 - F5 A5 - F5 D5 - | F5 G5 A5 C6 D6 - C6 A5 | G5 - - - . . . . |
`);

// --- UNDER THE BLOSSOM (C): the petal cell slow, the last note late; the clarinet's answer; the climb ---
const BLOSSOM = tune(`
  A5 - - - G5 - - - | E5 - - - D5 - - - | . . C5 - - - - - | - - - - . . . . |
  . . . . . . . . | . . . . . . . . | D5 - F5 - G5 - A5 - | C6 - D6 - - - - - |
`);
const BLOSSOM_ANSWER = tune(`
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
  E5 - - - D5 - - - | C5 - - - A4 - - - | . . G4 - - - - - | - - - - . . . . |
`);
const GLASS = tune(`
  . . . . . . G5 . | . . . . . . D6 . | . . . . . . . A5 | . . G5 . . D6 . . |
  . . . . . . A5 . | . . . . . . G5 . | . . . . . . . . | . . . . . . . . |
`);

// --- The plucked strings: open fifths, never the third (root, fifth, octave: ton, te-ton, te-ton) ---
const fold = (ceiling) => (n) => (typeof n === 'number' && n > ceiling ? n - 12 : n);
const PLUCK = [0, '.', 7, 12, '.', 7, 12, '.'];
const PLUCK_LIGHT = [0, '.', '.', 12, '.', '.', 7, '.'];
const shami = (chords, pattern = PLUCK) => chordLine(chords, pattern, 4).map(fold(77));
const koto = (chords, pattern = PLUCK) => chordLine(chords, pattern, 3);

// --- The bass (three, three and two), the harp ---
const BOUNCE = [0, '.', '.', 0, '.', '.', 7, '.'];
const bass = (chords) => chordLine(chords, BOUNCE, 2);
const STEP = [0, '.', '.', '.', 7, '.', '.', '.'];
const stepBass = (chords) => chordLine(chords, STEP, 2);
const up = (floor) => (n) => (typeof n === 'number' && n < floor ? n + 12 : n);
const FLOW = [0, '-', 7, '-', 'tenth', '-', 12, '-', 'tenth', '-', 7, '-', 'tenth', '-', 7, '-'];
const flow = (chords) => chordLine(chords, FLOW, 2).map(up(41));

// --- The wood block: 'h' the high log drum, 'l' the low one ---
const blocks = (text) => [...text.replace(/[\s|]/g, '')].map((c) => (c === 'h' ? 67 : c === 'l' ? 66 : '.'));
const WOOD = blocks('h.l.h.lhh.l.h.l.');
const WOOD_PLAIN = blocks('h.l.h.l.h.l.h.l.');
const WOOD_SOFT = blocks('h...l...h...l...');

// --- The drums ---
const SHIME = hits('x.x.xxx.x.x.xxx.');           // the small drum: ten, ten, teke-ten
const SHIME_TURN = hits('x.x.xxx.xxx.xxxx');
const SHIME_LIGHT = hits('....x.x.....x.xx');
const DON = hits('x..x..x.....x...');             // the big drum, with the bass
const DON_BIG = hits('x..x..x...x.x...');
const DON_SLOW = hits('x.........x.....');
const LOW = hits('x...............');
// THE HEAVE: the drum calls in the first half of the bar, the claps answer in the second.
const CALL = hits('x.x.x...........');
const ANSWER = hits('........x.x.x...');
const CALL_BUSY = hits('x.xxx.x.........');
const ANSWER_BUSY = hits('........x.xxx.x.');
const WIND_UP = hits('x.x.x.x.x.xxxxxx');
const CLAP_BEATS = hits('x...x...x...x...');
const CLAP_BACK = hits('....x.......x...');       // two and four
const CLAP_TAG = hits('............x.x.');        // after the tune's three-note tag
const SHAKE = hits('x.xxx.xxx.xxx.xx');
// Bells on the hook (bars 1 to 3) and the tag, where the tune says them.
const HOOK_BELLS = tune(`
  G6 - C7 - . . G6 - | A6 - . . . . . . | G6 - C7 - . . G6 - | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | C7 - - . G6/A6 C7 . . |
`);
const RUN_UP = riff('. . . . . . . . D5 F5 G5 A5 C6 D6 . .');

export const CHERRYWICK_THEME = {
  title: 'Petals in the Batter',
  bpm: 132,
  stepsPerBeat: 4,
  // An area song: level with the others (tools/loudnessCheck.html).
  volume: 1.4,

  instruments: {
    flute: { sample: 'flute', volume: 0.17, attack: 0.02, release: 0.25, reverb: 0.5, pan: 0.1, humanize: { time: 0.01, volume: 0.1 } },
    fluteSoft: { sample: 'flute', volume: 0.14, attack: 0.06, release: 0.6, reverb: 0.65, pan: 0.1, muffle: 5000, humanize: { time: 0.014, volume: 0.1 } },
    piccolo: { sample: 'piccolo', volume: 0.035, attack: 0.02, release: 0.25, reverb: 0.55, pan: 0.25, muffle: 7000, humanize: { time: 0.01, volume: 0.1 } },
    oboe: { sample: 'oboe', volume: 0.11, attack: 0.06, release: 0.5, reverb: 0.55, pan: -0.1, muffle: 3600, humanize: { time: 0.012, volume: 0.1 } },
    clarinet: { sample: 'clarinet', volume: 0.16, attack: 0.03, release: 0.3, reverb: 0.45, pan: -0.1, humanize: { time: 0.01, volume: 0.1 } },
    clarinetLow: { sample: 'clarinet', volume: 0.075, attack: 0.06, release: 0.5, reverb: 0.5, pan: -0.25, humanize: { time: 0.012, volume: 0.1 } },
    lead: { sample: 'violinsPizz', volume: 0.11, ring: true, reverb: 0.3, pan: 0.1, humanize: { time: 0.006, volume: 0.12 } },
    leadKoto: { sample: 'harp', volume: 0.1, ring: true, reverb: 0.3, pan: 0.05, humanize: { time: 0.006, volume: 0.15 } },
    shami: { sample: 'violinsPizz', volume: 0.06, ring: true, reverb: 0.22, pan: -0.3, humanize: { time: 0.007, volume: 0.18 } },
    koto: { sample: 'harp', volume: 0.1, ring: true, reverb: 0.28, pan: -0.25, humanize: { time: 0.007, volume: 0.15 } },
    harp: { sample: 'harp', volume: 0.12, ring: true, reverb: 0.5, pan: 0.2, humanize: { time: 0.01, volume: 0.12 } },
    bass: { sample: 'bassPizz', volume: 0.15, ring: true, reverb: 0.3, pan: 0.05, humanize: { time: 0.007, volume: 0.12 } },
    violins: { sample: 'violins', volume: 0.085, attack: 0.2, release: 0.9, reverb: 0.65, pan: 0.25, muffle: 3200, humanize: { time: 0.012, volume: 0.08 } },
    violas: { sample: 'violas', volume: 0.05, attack: 0.8, release: 1.4, reverb: 0.6, pan: -0.15, muffle: 1800 },
    violinsPad: { sample: 'violins', volume: 0.04, attack: 0.9, release: 1.5, reverb: 0.7, pan: 0.3, muffle: 2600 },
    bells: { sample: 'glock', volume: 0.04, ring: true, reverb: 0.6, pan: 0.3, echo: { time: 0.34, feedback: 0.2, mix: 0.18 } },
    glass: { sample: 'glass', volume: 0.05, ring: true, reverb: 0.75, pan: 0.35, echo: { time: 0.45, feedback: 0.3, mix: 0.3 } },
    wood: { sample: 'clayDrum', volume: 0.05, ring: true, reverb: 0.3, pan: 0.3, humanize: { time: 0.006, volume: 0.25 } },
    shime: { sample: 'tenorDrumHigh', drum: 'sample', volume: 0.04, ring: true, reverb: 0.3, pan: 0.2, muffle: 4500, humanize: { time: 0.006, volume: 0.3 } },
    taiko: { sample: 'tom', drum: 'sample', volume: 0.1, ring: true, reverb: 0.4, pan: -0.1, muffle: 1500, humanize: { time: 0.008, volume: 0.2 } },
    donLow: { sample: 'concertBassDrum', drum: 'sample', volume: 0.05, ring: true, reverb: 0.4, muffle: 900 },
    claps: { sample: 'claps', drum: 'sample', volume: 0.045, ring: true, reverb: 0.4, pan: 0.1, humanize: { time: 0.01, volume: 0.25 } },
    shaker: { sample: 'shaker', drum: 'sample', volume: 0.025, ring: true, reverb: 0.3, pan: -0.3, humanize: { time: 0.006, volume: 0.35 } },
  },

  sections: {
    intro: fit('intro', {
      wood: [...WOOD_PLAIN, ...repeat(WOOD, 3)],
      taiko: [...rest(1), ...CALL, ...CALL, ...CALL_BUSY],
      donLow: [...rest(1), ...repeat(LOW, 3)],
      claps: [...rest(1), ...ANSWER, ...ANSWER, ...ANSWER_BUSY],
      shami: [...rest(2), ...shami('C C G G')],
      koto: [...rest(2), ...koto('C C G G')],
      bass: [...rest(2), ...stepBass('C C G G')],
      flute: [...rest(3), ...RUN_UP],
    }, 4),

    A: fit('A', {
      flute: TUNE,
      shami: shami(CHERRYWICK_CHORDS),
      koto: koto(CHERRYWICK_CHORDS),
      bass: bass(CHERRYWICK_CHORDS),
      wood: repeat(WOOD, 8),
      shime: fills(SHIME_LIGHT, SHIME, 8, 4),
      claps: [...rest(7), ...CLAP_TAG],
    }, 8),

    A1: fit('A1', {
      flute: TUNE,
      lead: TUNE,
      clarinetLow: UNDER,
      shami: shami(CHERRYWICK_CHORDS),
      koto: koto(CHERRYWICK_CHORDS),
      bass: bass(CHERRYWICK_CHORDS),
      wood: repeat(WOOD, 8),
      shime: fills(SHIME, SHIME_TURN, 8, 4),
      taiko: repeat(DON, 8),
      donLow: repeat(LOW, 8),
      shaker: repeat(SHAKE, 8),
      claps: [...rest(7), ...CLAP_TAG],
    }, 8),

    B: fit('B', {
      oboe: LANTERNS,
      harp: flow(B_CHORDS),
      koto: koto(whole(B_CHORDS), PLUCK_LIGHT),
      bass: stepBass(whole(B_CHORDS)),
      violas: sustained(B_CHORDS, BAR, 1, 3),
      wood: repeat(WOOD_PLAIN, 8),
      shime: fills(SHIME_LIGHT, SHIME, 8, 4),
      taiko: repeat(DON_SLOW, 8),
    }, 8),

    A3: fit('A3', {
      clarinet: transpose(TUNE, -12),
      lead: TUNE,
      leadKoto: TUNE,
      flute: DARTS,
      shami: shami(CHERRYWICK_CHORDS),
      koto: koto(CHERRYWICK_CHORDS),
      bass: bass(CHERRYWICK_CHORDS),
      wood: repeat(WOOD, 8),
      shime: fills(SHIME, SHIME_TURN, 8, 4),
      taiko: repeat(DON, 8),
      claps: [...rest(7), ...CLAP_TAG],
    }, 8),

    D: fit('D', {
      taiko: [...CALL, ...CALL_BUSY, ...CALL, ...WIND_UP, ...repeat(DON_BIG, 3), ...WIND_UP],
      donLow: repeat(LOW, 8),
      claps: [...ANSWER, ...ANSWER_BUSY, ...ANSWER, ...CLAP_BEATS, ...repeat(ANSWER, 3), ...CLAP_BEATS],
      wood: [...repeat(WOOD_SOFT, 4), ...repeat(WOOD, 4)],
      shime: [...rest(4), ...repeat(SHIME, 3), ...SHIME_TURN],
      lead: TOWER,
      leadKoto: TOWER,
      shami: [...rest(4), ...shami(D_CHORDS)],
      koto: [...rest(4), ...koto(D_CHORDS)],
      bass: [...rest(4), ...bass(D_CHORDS)],
    }, 8),

    E: fit('E', {
      lead: CARP,
      leadKoto: CARP,
      flute: CARP_ANSWER,
      shami: shami(CHERRYWICK_CHORDS, PLUCK_LIGHT),
      koto: koto(CHERRYWICK_CHORDS),
      bass: bass(CHERRYWICK_CHORDS),
      wood: repeat(WOOD, 8),
      shime: fills(SHIME, SHIME_TURN, 8, 4),
      taiko: [...repeat(DON, 7), ...DON_SLOW],
      shaker: repeat(SHAKE, 8),
    }, 8),

    C: fit('C', {
      fluteSoft: BLOSSOM,
      clarinetLow: BLOSSOM_ANSWER,
      glass: GLASS,
      harp: flow(C_CHORDS),
      violas: sustained(C_CHORDS, BAR, 1, 3),
      violinsPad: sustained(C_CHORDS, BAR, 2, 4),
      bass: chordLine(C_CHORDS, [0, ...Array(15).fill('.')], 2),
      wood: [...rest(6), ...WOOD_SOFT, ...WOOD_PLAIN],
      taiko: [...rest(7), ...WIND_UP],
    }, 8),

    B2: fit('B2', {
      fluteSoft: LANTERNS,
      violins: LANTERNS,
      harp: flow(B_CHORDS),
      shami: shami(whole(B_CHORDS), PLUCK_LIGHT),
      koto: koto(whole(B_CHORDS), PLUCK_LIGHT),
      bass: bass(whole(B_CHORDS)),
      violas: sustained(B_CHORDS, BAR, 1, 3),
      wood: repeat(WOOD, 8),
      shime: [...repeat(SHIME_LIGHT, 3), ...SHIME, ...repeat(SHIME, 3), ...SHIME_TURN],
      taiko: [...repeat(DON_SLOW, 4), ...repeat(DON, 3), ...WIND_UP],
      donLow: repeat(LOW, 8),
    }, 8),

    A2: fit('A2', {
      flute: TUNE,
      piccolo: transpose(TUNE, 12),
      lead: TUNE,
      leadKoto: TUNE,
      clarinetLow: UNDER,
      bells: HOOK_BELLS,
      shami: shami(CHERRYWICK_CHORDS),
      koto: koto(CHERRYWICK_CHORDS),
      bass: bass(CHERRYWICK_CHORDS),
      violinsPad: sustained(CHERRYWICK_CHORDS, BAR / 2, 2, 4),
      wood: repeat(WOOD, 8),
      shime: fills(SHIME, SHIME_TURN, 8, 4),
      taiko: repeat(DON_BIG, 8),
      donLow: repeat(LOW, 8),
      claps: [...repeat(CLAP_BACK, 7), ...CLAP_TAG],
      shaker: repeat(SHAKE, 8),
    }, 8),

    tail: fit('tail', {
      taiko: [...CALL, ...CALL_BUSY],
      donLow: repeat(LOW, 2),
      claps: [...ANSWER, ...ANSWER_BUSY],
      wood: repeat(WOOD, 2),
      shami: shami('C C G G'),
      koto: koto('C C G G'),
      bass: stepBass('C C G G'),
    }, 2),
  },

  order: ['intro', 'A', 'A1', 'B', 'A3', 'D', 'E', 'C', 'B2', 'A2', 'tail'],
  loopFrom: 1,
};
