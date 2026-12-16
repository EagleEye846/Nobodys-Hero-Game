import {
  melody, repeat, hits, sustained, rest as restBars, chordLine, tight, transpose, under, fills, after,
} from './parts/chapter7.js';
import { WHITEWALL_TUNE } from './whitewallTheme.js';

// "Everybody's Out" (draft, 27 November 2026; longer and re-drummed 14 December): the festival night, chapter
// 7's loudest, happiest stretch. Whitewall re-dressed for one evening: streamers on every line, stalls down
// the middle of the streets, cooking fires, masks, everybody out. The liveliest area song in the game:
// festival drums, high flutes and a crowd that shouts back. Still an area song (no brass, no kit, no cellos),
// but it never stands still.
//
// THE FESTIVAL TUNE (sing it) is the chapter's PETAL CELL (parts/chapter7.js: 6 5 3 2, then 1, late) at a
// run: the four notes tumble out in 16ths, a 16th of nothing, and the last one lands late. In A: F# E C# B,
// a gap, A. Then two knocks on E, like the drum (don, don). The answer climbs, and the crowd shouts into the
// hole it leaves. Bar 7 is the cell from C# (C# B A F#, a gap, E). It stays on the five notes A B C# E F#.
// SAVED IN FESTIVAL_TUNE (with FESTIVAL_CHORDS, half bars) so the stall games, the parade and the act two
// fights can take it. Played with melody(FESTIVAL_TUNE, 4) it is the cell at walking pace again: that is the
// parade ("Last Year's Floats", paradeTheme.js).
//
// THE SAME TOWN. By day Whitewall is two hammers ("Hammers Before Breakfast", whitewallTheme.js): a small one
// (tink, tink) and a big one answering on beats two and four. Tonight the smiths have shut up shop and the
// hammers have joined the band. The song starts on the day's small hammer, alone, to the note; it turns out
// to be the hand gong, and it keeps the smith's rhythm all night (`kane`). The big hammer's answer on two and
// four is the small drum's back beat (`shime`). And in the quiet verse (S, between the stalls) a low flute
// plays the day's own tune, moved up to A, over a harp, with both hammers soft underneath: the street you
// walked this morning, after dark.
//
// THE DRUMS are the festival's own: a big drum (don, da-don), a small tight one on the back beat with a
// little run into it, and the hand gong ticking over the top. No festival drum recordings in the set yet, so
// the big drum is the low tom with the concert bass drum soft under its first beat, the small one the high
// tenor drum and the gong the anvil recording, small and bright (`taiko`, `donLow`, `shime`, `kane`). The
// plucked strings are the harp played dry with a plucked violin on every note (`koto`, `pick`), as in the
// valley and the town. The chant is the choir, cut short, and claps.
//
// B (food row): the drums ease off; an oboe sways over a flowing harp (D E C#m F#m), with one G major bar
// near the end (the one borrowed colour: smoke off the grills going up past the roofs). The plucked strings
// answer with the cell.
// A3: the tune comes down an octave to the clarinet and the flute plays in the holes instead of the crowd.
// D (the drum tower): the band stops. The drums call a bar, the crowd claps it back and shouts on the knocks.
// The three calls are the tune's own rhythms (bar 1, bar 5, and a busy one), saved in FESTIVAL_DRUM_CALLS for
// the drum-along stall. Then everybody plays the first one together, twice.
// S (between the stalls): round the back, where it's quieter. The day's tune on a low flute, a harp, the two
// hammers, far off. Then the cell at a walk on a clarinet, the flute joining a third above.
// C (the chant): drums and voices. The crowd sings the cell slow (F# E C# B, a gap, A), claps answer, the
// flutes join, the drums wind up.
// A2 (the payoff): flutes in octaves, soft violins, bells on the cell, the crowd clapping on two and four.
//
// A major. 4/4 at 126 (one step a 16th, 16 to a bar; a bar is 1.9 s). The intro plays once (4 bars); then
// it loops from A, 74 bars, about 2m21s:
//   intro  4  the day's small hammer alone, then the big one; THE DRUMS crash in; a flute runs up
//   A      8  THE TUNE on the flute; drums, plucked strings, the crowd shouting back
//   A1     8  again, plucked violins on the tune, a clarinet a sixth under, a shaker
//   B      8  FOOD ROW: an oboe, a flowing harp, the smoke's bar
//   A3     8  the tune low on the clarinet; the flute in the holes
//   D      8  THE DRUM TOWER: the drums call, the crowd answers; then all together
//   S      8  BETWEEN THE STALLS: the day's tune on a low flute, harp, the hammers soft
//   S2     8  the cell at a walk on the clarinet, the flute a third over it; the big drum finds its feet
//   C      8  THE CHANT: drums and voices; the cell slow; the drums wind up
//   A2     8  THE PAYOFF: flutes in octaves, violins, bells on the cell, everybody clapping
//   tail   2  drums and plucked strings, a shout, round to A

const BAR = 16;
const HALF = 8;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar ('F#5/E5' is two 16ths)
const riff = (text) => melody(text, 1);   // each token a 16th
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight("Everybody's Out", name, section, bars, BAR);

// --- Harmony: A in half bars, B and C a bar each ---
export const FESTIVAL_CHORDS = 'A A D D A A E E F#m F#m D D A E A A';
const B_CHORDS = 'D E C#m F#m D E G E';
const S_CHORDS = 'A A F#m F#m D D E E A A F#m F#m D E A A';   // the day's chords, up a tone (half bars)
const S2_CHORDS = 'D A F#m C#m D A E E';
// A bar each, section by section, for a mix that adds its own part (festivalGardenTheme.js). null: leave it out.
export const FESTIVAL_BARS = {
  intro: 'A A A A', A: 'A D A E F#m D A A', A1: 'A D A E F#m D A A', A3: 'A D A E F#m D A A',
  A2: 'A D A E F#m D A A', B: B_CHORDS, D: null, S: 'A F#m D E A F#m D A', S2: S2_CHORDS,
  C: 'A A A A A A E E', tail: 'A E',
};

// --- THE TUNE, 8 bars, one token an 8th. Bars 1 and 3 are the cell at a run; bar 7 the cell from C#. ---
export const FESTIVAL_CELL = 'F#5/E5 C#5/B4 ./A4 -';   // half a bar
export const FESTIVAL_TUNE = `
  ${FESTIVAL_CELL} E5 - E5 . | F#5 - E5 F#5 A5 - . . | ${FESTIVAL_CELL} C#5 - E5 . | F#5 E5 C#5 E5 B4 - . . |
  A5 - A5 F#5 - E5 F#5 - | A5 - B5 A5 - F#5 E5 - | C#6/B5 A5/F#5 ./E5 - F#5 - B5 - | A5 - . A5 . . . . |
`;
const TUNE = tune(FESTIVAL_TUNE);

// --- The crowd shouting back, in the holes the tune leaves (two short shouts each time) ---
export const FESTIVAL_SHOUTS = `
  . . . . . . . . | . . . . . . A4/. A4/. | . . . . . . . . | . . . . . . B4/. B4/. |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . A4/. A4/. . |
`;
const SHOUTS = tune(FESTIVAL_SHOUTS);
const clapsOn = (track) => track.map((n) => (typeof n === 'number' ? 'x' : '.'));

// --- FOOD ROW (B) ---
const FOOD = tune(`
  A5 - F#5 A5 - - B5 A5 | B5 - E5 B5 - - C#6 B5 | C#6 - B5 - E5 - - - | F#5 - A5 - C#6 - - . |
  A5 - F#5 A5 - - B5 A5 | B5 - E5 B5 - - C#6 E6 | D6 - - B5 - - G5 - | B5 - - - - - . . |
`);
// The plucked strings answer with the cell, in the fourth bar and the last.
const ANSWER = tune(`
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . ${FESTIVAL_CELL} |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . C#6/B5 A5/F#5 ./E5 - |
`);

// --- THE CHANT (C): the cell slow, three times; then the flutes run up ---
const CHANT = tune(`
  F#4 - E4 - C#4 - B3 - | . . A3 - - - . . | C#5 - B4 - A4 - F#4 - | . . E4 - - - . . |
  F#4 - E4 - C#4 - B3 - | . . A3 - - - . . | . . . . . . . . | . . . . . . . . |
`);
const CHANT_CLAPS = hits(`
  ................ | ............x.x. | ................ | ............x.x. |
  ................ | ............x.x. | x...x...x...x... | x.x.x.x.x.x.xxxx
`);
const CHANT_FLUTE = tune(`
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
  F#5 - E5 - C#5 - B4 - | . . A4 - - - . . | E5 - - - F#5 - - - | A5 - B5 - A4/B4 C#5/E5 F#5/A5 B5/C#6 |
`);

// --- A3: the flute in the holes the tune leaves, and long over bars 5 and 6 ---
const HOLES = tune(`
  . . . . . . . . | . . . . . . A5/B5 C#6 | . . . . . . . . | . . . . . . E6/C#6 B5 |
  C#6 - - - - - B5 - | A5 - - - F#5 - . . | . . . . . . . . | . . . . E5/F#5 A5/B5 C#6 . |
`);

// --- BETWEEN THE STALLS (S): the day's tune, up a tone to A. Then (S2) the cell at a walk, twice. ---
const DAY = transpose(tune(WHITEWALL_TUNE), 2);
const WALK = tune(`
  F#5 - E5 - C#5 - B4 - | . . A4 - - - C#5 E5 | C#6 - B5 - A5 - F#5 - | . . E5 - - - . . |
  F#5 - E5 - C#5 - B4 - | . . A4 - - - B4 C#5 | E5 - - - F#5 - - - | B5 - - - - - . . |
`);
const WALK_PICKUP = tune(`
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . C#6/B5 A5/F#5 ./E5 - |
`);

// --- THE DRUM TOWER (D): three calls, one bar each; the crowd claps each one back. ---
// The first is the tune's first bar (the cell at a run, the late note, two knocks), the second its fifth bar.
export const FESTIVAL_DRUM_CALLS = ['xxxx.x..x...x...', 'x...x.x...x.x...', 'x..x..x.x.x.xxxx'];
const [CALL1, CALL2, CALL3] = FESTIVAL_DRUM_CALLS;
const NONE = '................';
const TOWER_TAIKO = hits(`.....x..x...x... | ${NONE} | ${CALL2} | ${NONE} | x..x..x.x.x..... | ${NONE} | .....x..x...x... | .....x..x...x...`);
const TOWER_SHIME = hits(`xxxx............ | ${NONE} | ${CALL2} | ${NONE} | ..........x.xxxx | ${NONE} | xxxx............ | xxxx............`);
const TOWER_CLAPS = hits(`${NONE} | ${CALL1} | ${NONE} | ${CALL2} | ${NONE} | x..x..x.x.x.x.x. | ${CALL1} | ${CALL1}`);
const TOWER_SHOUTS = tune(`
  . . . . . . . . | . . . . A4/. . A4/. . | . . . . . . . . | . . . . . B4/. B4/. . |
  . . . . . . . . | . . . . . . C#5/. C#5/. | . . . . A4/. . A4/. . | . . . . A4/. . E5/. . |
`);
const TOWER_BAND = tune(`
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | ${FESTIVAL_CELL} E5 - E5 . | ${FESTIVAL_CELL} E5 - A5 . |
`);
const TOWER_BASS = tune(`
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | . . . . A2 - A2 - | . . . . E2 - A2 - |
`);

// --- The plucked strings: a two-bar skip on the five notes, and off-beat chords ---
const SKIP = riff(`
  A4 . E5 E5 . E5 F#5 . E5 . C#5 E5 . B4 A4 . |
  A4 . E5 E5 . E5 F#5 . A5 . F#5 E5 . C#5 B4 .
`);
const skip = (bars) => repeat(SKIP, bars / 2);
const CHICK = ['.', '.', 'tenth', '.', '.', '.', 19, '.'];
const chick = (chords) => chordLine(chords, CHICK, 3);
const whole = (chords) => chords.split(/\s+/).flatMap((c) => [c, c]).join(' ');   // bar chords as half bars

// --- The bass, the harp, the drums ---
const up = (floor) => (n) => (typeof n === 'number' && n < floor ? n + 12 : n);
const BOUNCE = [0, '.', 0, '.', 7, '.', 0, '.'];
const bass = (chords) => chordLine(chords, BOUNCE, 2).map(up(38));
const STEP = [0, '.', '.', '.', 7, '.', '.', '.'];
const stepBass = (chords) => chordLine(chords, STEP, 2).map(up(38));
const FLOW = [0, '-', 7, '-', 'tenth', '-', 12, '-', 'tenth', '-', 7, '-', 'tenth', '-', 7, '-'];
const flow = (chords) => chordLine(chords, FLOW, 2).map(up(41));
const HFLOW = [0, '-', 7, '-', 'tenth', '-', 7, '-'];      // the same, for chords half a bar long
const halfFlow = (chords) => chordLine(chords, HFLOW, 2).map(up(41));
const ROOTS = [0, '-', '-', '-', '-', '-', '.', '.'];
const DON = hits('x.....x.x.....x.');           // the big drum: don, da-don, and a push into the next bar
const DON_TURN = hits('x...x..x..x.x...');
const DON_SOFT = hits('x.........x.....');
const DON_LOW = hits('x...............');       // the deep one, on the first beat only
const KARA = hits('....x..x....x.xx');          // the small drum: the big hammer's two and four, and a run in
const KARA_TURN = hits('....x..x..x.xxxx');
// The hand gong is the day's small hammer, to the note (whitewallTheme.js, SMALL and SMALL_PLAIN).
const KANE = hits('x.x...x.x.x...xx');
const KANE_PLAIN = hits('x.x.....x.x.....');
const BIG = hits('....x.......x...');            // the big hammer, and the crowd's claps in the payoff
const SHAKE = hits('x.xxx.xxx.xxx.xx');
const don = (bars) => fills(DON, DON_TURN, bars, 4);
const kara = (bars) => fills(KARA, KARA_TURN, bars, 4);
const either = (a, b) => a.map((v, i) => (v === 'x' || b[i] === 'x' ? 'x' : '.'));
// Bells on the cell where the tune says it (bars 1, 3 and 7), an octave up.
const CELL_BELLS = transpose(tune(`
  ${FESTIVAL_CELL} . . . . | . . . . . . . . | ${FESTIVAL_CELL} . . . . | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | C#6/B5 A5/F#5 ./E5 - . . . . | . . . . . . . . |
`), 12);

export const FESTIVAL_NIGHT_THEME = {
  title: "Everybody's Out",
  bpm: 126,
  stepsPerBeat: 4,
  // An area song: level with the others (tools/loudnessCheck.html).
  volume: 1.32,

  instruments: {
    flute: { sample: 'flute', volume: 0.17, attack: 0.02, release: 0.25, reverb: 0.5, pan: 0.1, humanize: { time: 0.01, volume: 0.1 } },
    fluteHigh: { sample: 'piccolo', volume: 0.05, attack: 0.02, release: 0.2, reverb: 0.5, pan: 0.25, humanize: { time: 0.01, volume: 0.1 } },
    fluteLow: { sample: 'flute', volume: 0.15, attack: 0.04, release: 0.4, reverb: 0.6, pan: 0.1, muffle: 5200, humanize: { time: 0.012, volume: 0.1 } },
    oboe: { sample: 'oboe', volume: 0.1, attack: 0.05, release: 0.4, reverb: 0.5, pan: -0.1, muffle: 3800, humanize: { time: 0.012, volume: 0.1 } },
    clarinet: { sample: 'clarinet', volume: 0.16, attack: 0.03, release: 0.3, reverb: 0.45, pan: -0.1, humanize: { time: 0.01, volume: 0.1 } },
    clarinetLow: { sample: 'clarinet', volume: 0.085, attack: 0.03, release: 0.25, reverb: 0.45, pan: -0.25, humanize: { time: 0.01, volume: 0.1 } },
    lead: { sample: 'violinsPizz', volume: 0.08, ring: true, reverb: 0.3, pan: 0.15, humanize: { time: 0.008, volume: 0.12 } },
    koto: { sample: 'harp', volume: 0.11, ring: true, reverb: 0.3, pan: -0.3, humanize: { time: 0.008, volume: 0.15 } },
    pick: { sample: 'violinsPizz', volume: 0.05, ring: true, reverb: 0.25, pan: -0.3, humanize: { time: 0.008, volume: 0.15 } },
    strum: { sample: 'harp', volume: 0.09, ring: true, reverb: 0.35, pan: 0.3, humanize: { time: 0.008, volume: 0.15 } },
    harp: { sample: 'harp', volume: 0.12, ring: true, reverb: 0.5, pan: 0.2, humanize: { time: 0.01, volume: 0.12 } },
    bass: { sample: 'bassPizz', volume: 0.15, ring: true, reverb: 0.3, pan: 0.05, humanize: { time: 0.008, volume: 0.12 } },
    violins: { sample: 'violins', volume: 0.07, attack: 0.08, release: 0.5, reverb: 0.6, pan: 0.2, muffle: 3400, humanize: { time: 0.012, volume: 0.08 } },
    violas: { sample: 'violas', volume: 0.05, attack: 0.6, release: 1.2, reverb: 0.6, pan: -0.15, muffle: 1800 },
    bells: { sample: 'glock', volume: 0.04, ring: true, reverb: 0.6, pan: 0.3 },
    chant: { sample: 'choir', volume: 0.1, attack: 0.02, release: 0.12, reverb: 0.5, pan: -0.05, humanize: { time: 0.015, volume: 0.15 } },
    crowd: { sample: 'choir', volume: 0.12, attack: 0.06, release: 0.3, reverb: 0.55, humanize: { time: 0.015, volume: 0.1 } },
    claps: { sample: 'claps', drum: 'sample', volume: 0.06, ring: true, reverb: 0.4, pan: 0.1, humanize: { time: 0.01, volume: 0.25 } },
    taiko: { sample: 'tom', drum: 'sample', volume: 0.13, ring: true, reverb: 0.4, pan: -0.1, muffle: 1500, humanize: { time: 0.008, volume: 0.2 } },
    donLow: { sample: 'concertBassDrum', drum: 'sample', volume: 0.07, ring: true, reverb: 0.4, muffle: 900, humanize: { time: 0.006, volume: 0.15 } },
    shime: { sample: 'tenorDrumHigh', drum: 'sample', volume: 0.05, ring: true, reverb: 0.3, pan: 0.2, muffle: 4500, humanize: { time: 0.006, volume: 0.3 } },
    kane: { sample: 'anvil', drum: 'sample', volume: 0.014, ring: true, reverb: 0.35, pan: 0.35, humanize: { time: 0.006, volume: 0.35 } },
    // The day's big hammer (whitewallTheme.js, `big`), a little further off: the intro and the quiet verse only.
    big: { sample: 'anvil', drum: 'sample', volume: 0.035, ring: true, reverb: 0.5, pan: -0.3, muffle: 1800, humanize: { time: 0.008, volume: 0.15 } },
    shaker: { sample: 'shaker', drum: 'sample', volume: 0.025, ring: true, reverb: 0.3, pan: -0.3, humanize: { time: 0.006, volume: 0.35 } },
    // The drum tower (D): the same drums and the same crowd, up close.
    towerTaiko: { sample: 'tom', drum: 'sample', volume: 0.24, ring: true, reverb: 0.45, pan: -0.1, muffle: 2200, humanize: { time: 0.008, volume: 0.15 } },
    towerLow: { sample: 'concertBassDrum', drum: 'sample', volume: 0.13, ring: true, reverb: 0.45, muffle: 1000, humanize: { time: 0.006, volume: 0.1 } },
    towerShime: { sample: 'tenorDrumHigh', drum: 'sample', volume: 0.1, ring: true, reverb: 0.35, pan: 0.2, muffle: 5000, humanize: { time: 0.006, volume: 0.25 } },
    towerClaps: { sample: 'claps', drum: 'sample', volume: 0.12, ring: true, reverb: 0.45, pan: 0.1, humanize: { time: 0.012, volume: 0.2 } },
    towerShouts: { sample: 'choir', volume: 0.17, attack: 0.02, release: 0.14, reverb: 0.55, pan: -0.05, humanize: { time: 0.015, volume: 0.12 } },
  },

  sections: {
    intro: fit('intro', {
      kane: [...KANE_PLAIN, ...repeat(KANE, 3)],
      big: [...rest(1), ...repeat(BIG, 2), ...rest(1)],
      taiko: [...rest(2), ...DON, ...DON_TURN],
      donLow: [...rest(2), ...DON_LOW, ...rest(1)],
      shime: [...rest(2), ...KARA, ...KARA_TURN],
      koto: [...rest(2), ...skip(2)],
      pick: [...rest(2), ...skip(2)],
      flute: [...rest(3), ...tune('. . . . E5/F#5 A5/B5 C#6 .')],
    }, 4),

    A: fit('A', {
      flute: TUNE,
      chant: SHOUTS,
      claps: clapsOn(SHOUTS),
      koto: skip(8),
      pick: skip(8),
      bass: bass(FESTIVAL_CHORDS),
      taiko: don(8),
      shime: kara(8),
      kane: repeat(KANE, 8),
    }, 8),

    A1: fit('A1', {
      flute: TUNE,
      lead: TUNE,
      clarinetLow: under(TUNE, 5, 'A4'),
      chant: SHOUTS,
      claps: clapsOn(SHOUTS),
      koto: skip(8),
      pick: skip(8),
      strum: chick(FESTIVAL_CHORDS),
      bass: bass(FESTIVAL_CHORDS),
      violas: sustained(FESTIVAL_CHORDS, HALF, 1, 3),
      taiko: don(8),
      shime: kara(8),
      kane: repeat(KANE, 8),
      shaker: repeat(SHAKE, 8),
    }, 8),

    B: fit('B', {
      oboe: FOOD,
      lead: ANSWER,
      pick: ANSWER,
      harp: flow(B_CHORDS),
      strum: chick(whole(B_CHORDS)),
      bass: stepBass(whole(B_CHORDS)),
      violas: sustained(B_CHORDS, BAR, 1, 3),
      taiko: repeat(DON_SOFT, 8),
      kane: repeat(KANE, 8),
      shaker: repeat(SHAKE, 8),
    }, 8),

    A3: fit('A3', {
      clarinet: transpose(TUNE, -12),
      lead: transpose(TUNE, -12),
      flute: HOLES,
      koto: skip(8),
      pick: skip(8),
      strum: chick(FESTIVAL_CHORDS),
      bass: bass(FESTIVAL_CHORDS),
      violas: sustained(FESTIVAL_CHORDS, HALF, 1, 3),
      taiko: don(8),
      shime: kara(8),
      kane: repeat(KANE, 8),
      shaker: repeat(SHAKE, 8),
    }, 8),

    D: fit('D', {
      towerTaiko: TOWER_TAIKO,
      towerLow: hits(`........x...x... | ${NONE} | x.........x..... | ${NONE} | x.......x....... | ${NONE} | ........x...x... | ........x...x...`),
      towerShime: TOWER_SHIME,
      towerClaps: TOWER_CLAPS,
      towerShouts: TOWER_SHOUTS,
      kane: repeat(hits('x...x...x...x...'), 8),
      koto: TOWER_BAND,
      pick: TOWER_BAND,
      lead: TOWER_BAND,
      flute: after(7, transpose(TOWER_BAND, 12)),
      bass: TOWER_BASS,
    }, 8),

    S: fit('S', {
      fluteLow: DAY,
      harp: halfFlow(S_CHORDS),
      bass: chordLine(S_CHORDS, ROOTS, 2).map(up(38)),
      violas: sustained(S_CHORDS, HALF, 1, 3),
      kane: repeat(KANE_PLAIN, 8),
      big: [...rest(2), ...repeat(BIG, 6)],
    }, 8),

    S2: fit('S2', {
      clarinet: WALK,
      fluteLow: after(4, under(WALK, -2, 'A4')),
      lead: WALK_PICKUP,
      pick: WALK_PICKUP,
      harp: flow(S2_CHORDS),
      bass: stepBass(whole(S2_CHORDS)),
      violas: sustained(S2_CHORDS, BAR, 1, 3),
      kane: repeat(KANE_PLAIN, 8),
      big: repeat(BIG, 8),
      taiko: [...rest(4), ...repeat(DON_SOFT, 4)],
    }, 8),

    C: fit('C', {
      crowd: CHANT,
      flute: CHANT_FLUTE,
      claps: CHANT_CLAPS,
      taiko: [...repeat(DON_SOFT, 4), ...repeat(DON, 2), ...hits('x.x.x.x.x.x.x.x. | x.x.x.x.xxxxxxxx')],
      shime: [...rest(4), ...repeat(KARA, 3), ...KARA_TURN],
      kane: [...rest(2), ...repeat(KANE, 6)],
      koto: [...rest(4), ...skip(4)],
      bass: chordLine('A A A A A A E E', [0, ...Array(15).fill('.')], 2).map(up(38)),
    }, 8),

    A2: fit('A2', {
      flute: TUNE,
      fluteHigh: transpose(TUNE, 12),
      lead: TUNE,
      violins: TUNE,
      clarinetLow: under(TUNE, 5, 'A4'),
      bells: CELL_BELLS,
      chant: SHOUTS,
      claps: either(clapsOn(SHOUTS), repeat(BIG, 8)),
      koto: skip(8),
      pick: skip(8),
      strum: chick(FESTIVAL_CHORDS),
      harp: flow('A D A E F#m D A A'),
      bass: bass(FESTIVAL_CHORDS),
      violas: sustained(FESTIVAL_CHORDS, HALF, 1, 3),
      taiko: don(8),
      donLow: repeat(DON_LOW, 8),
      shime: kara(8),
      kane: repeat(KANE, 8),
      shaker: repeat(SHAKE, 8),
    }, 8),

    tail: fit('tail', {
      taiko: [...DON, ...DON_TURN],
      shime: [...KARA, ...KARA_TURN],
      kane: repeat(KANE, 2),
      koto: skip(2),
      pick: skip(2),
      bass: stepBass('A A E E'),
      chant: tune('. . . . . . . . | . . . . A4/. A4/. . .'),
      claps: hits('................ | ........x.x.....'),
    }, 2),
  },

  order: ['intro', 'A', 'A1', 'B', 'A3', 'D', 'S', 'S2', 'C', 'A2', 'tail'],
  loopFrom: 1,
};
