import {
  melody, repeat, hits, rest as restBars, chordLine, tight, transpose, fills,
} from './parts/chapter7.js';
import { FESTIVAL_CELL } from './festivalNightTheme.js';

// "Three Goes a Coin" (draft, 27 November 2026; given its own tune 14 December): the stall games (goldfish
// scooping, the ring toss, the cork-gun gallery and the rest). A short, quick loop that sits under thirty
// seconds of somebody concentrating: light and cheeky, plucked strings and a high flute, the small drum doing
// most of the work and the stallholder's hand gong counting.
//
// THE JINGLE (sing it) is the festival's cell with the stallholder's patter on the end. The cell at a run, as
// the festival plays it ("Everybody's Out", festivalNightTheme.js: F# E C# B, a gap, A), and then THREE
// KNOCKS going up the chord, C# E A: three goes. The answer starts off the beat and hops up (F# A B, A); the
// second time it hops down instead (B A F#, E). The second phrase ends on the festival's seventh bar (the
// cell from C#) and three slow knocks coming down, A, E, A: three, goes, a coin. Bars 1 and 2 are the hook.
// The middle four bars are the festival tune's fifth and sixth (the ones it shares with Whitewall's day
// song), walked down a step, then two knocks and a run up; and the jingle again with the crowd in it.
//
// The gong counts the beat the way the day's small hammer does (it is the same anvil recording), and the
// small drum sits on two and four like the big one.
//
// SPEEDING UP: the song is written once, at the first speed. A game that gets faster plays the same song
// with a higher `bpm` each round ({ ...STALL_GAMES_THEME, bpm: 152 } and so on): 138, 152, 168 is the
// suggestion. Nothing in it is too quick to play at 168.
//
// A major. 4/4 at 138 (one step a 16th, 16 to a bar; a bar is 1.74 s). No intro: it starts on the jingle,
// and the last bar's three knocks hand straight back to it. 16 bars, about 28 s:
//   A   8  THE JINGLE on plucked strings, twice (the second ending comes home); small drum, gong, plucked bass
//   B   4  the middle: a high flute over the plucked strings; the big drum comes in
//   A1  4  the jingle, flute on top; the crowd shouts in the gap and claps the three knocks

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Three Goes a Coin', name, section, bars, BAR);

// --- Harmony, in half bars ---
const OPEN_CHORDS = 'A A D D A A E E';    // the first phrase: ends waiting
const HOME_CHORDS = 'A A D D A E A A';    // the second: comes home
const MID_CHORDS = 'F#m F#m D D A A E E';

// --- THE JINGLE. Saved so the result stings and Bramble's turn can take it. ---
export const STALL_HOOK = `${FESTIVAL_CELL} C#5 E5 A5 . | . F#5 A5 B5 - A5 . . |`;
const OPEN = `${STALL_HOOK} ${FESTIVAL_CELL} C#5 E5 A5 . | . B5 A5 F#5 - E5 . . |`;
const HOME = `${STALL_HOOK} C#6/B5 A5/F#5 ./E5 - F#5 - B5 - | A5 . E5 . A4 . . . |`;
const MIDDLE = 'A5 - A5 F#5 - E5 F#5 - | F#5 - F#5 E5 - C#5 E5 - | E5 - E5 C#5 - B4 C#5 - | E5 . E5 . E5/F#5 A5/B5 C#6 . |';
export const STALL_TUNE = `${OPEN} ${HOME} ${MIDDLE} ${HOME}`;   // 16 bars

const JINGLE = tune(`${OPEN} ${HOME}`);
const MID = tune(MIDDLE);
const LAST = tune(HOME);

// The crowd, in the gap after the answer; and claps on the three slow knocks.
const SHOUTS = tune('. . . . . . . . | . . . . . . A4/. A4/. | . . . . . . . . | . . . . . . . .');
const LAST_CLAPS = hits('................ | ............x.x. | ................ | x...x...x.......');

const up = (floor) => (n) => (typeof n === 'number' && n < floor ? n + 12 : n);
const BOUNCE = [0, '.', '.', '.', 7, '.', 0, '.'];
const bass = (chords) => chordLine(chords, BOUNCE, 2).map(up(38));
const CHICK = ['.', '.', 'tenth', '.', '.', '.', 19, '.'];
const chick = (chords) => chordLine(chords, CHICK, 3);
const KARA = hits('....x..x....x.xx');           // two and four, and a run in
const KARA_BUSY = hits('x.xxx..xx.xxx.xx');
const KARA_TURN = hits('....x..x..x.xxxx');
const KARA_STOP = hits('x...x...x.......');       // with the three knocks
const KANE = hits('x.x.....x.x.....');           // the day's small hammer, plain
const KANE_STOP = hits('x...x...x.......');
const DON = hits('x.........x.....');
const DON_STOP = hits('x...x...x.......');

export const STALL_GAMES_THEME = {
  title: 'Three Goes a Coin',
  bpm: 138,
  stepsPerBeat: 4,
  volume: 1.4,

  instruments: {
    lead: { sample: 'violinsPizz', volume: 0.12, ring: true, reverb: 0.3, pan: 0.1, humanize: { time: 0.006, volume: 0.12 } },
    koto: { sample: 'harp', volume: 0.12, ring: true, reverb: 0.3, pan: -0.1, humanize: { time: 0.006, volume: 0.15 } },
    flute: { sample: 'flute', volume: 0.14, attack: 0.02, release: 0.2, reverb: 0.45, pan: 0.15, humanize: { time: 0.008, volume: 0.1 } },
    strum: { sample: 'harp', volume: 0.1, ring: true, reverb: 0.35, pan: -0.3, humanize: { time: 0.008, volume: 0.15 } },
    pick: { sample: 'violinsPizz', volume: 0.05, ring: true, reverb: 0.25, pan: -0.3, humanize: { time: 0.008, volume: 0.15 } },
    bass: { sample: 'bassPizz', volume: 0.15, ring: true, reverb: 0.3, pan: 0.05, humanize: { time: 0.006, volume: 0.12 } },
    chant: { sample: 'choir', volume: 0.08, attack: 0.02, release: 0.12, reverb: 0.5, humanize: { time: 0.015, volume: 0.15 } },
    claps: { sample: 'claps', drum: 'sample', volume: 0.05, ring: true, reverb: 0.4, pan: 0.1, humanize: { time: 0.01, volume: 0.25 } },
    taiko: { sample: 'tom', drum: 'sample', volume: 0.11, ring: true, reverb: 0.4, pan: -0.1, muffle: 1500, humanize: { time: 0.008, volume: 0.2 } },
    shime: { sample: 'tenorDrumHigh', drum: 'sample', volume: 0.05, ring: true, reverb: 0.3, pan: 0.2, muffle: 4500, humanize: { time: 0.006, volume: 0.3 } },
    kane: { sample: 'anvil', drum: 'sample', volume: 0.016, ring: true, reverb: 0.35, pan: 0.35, humanize: { time: 0.006, volume: 0.3 } },
  },

  sections: {
    A: fit('A', {
      lead: JINGLE,
      koto: JINGLE,
      strum: chick(`${OPEN_CHORDS} ${HOME_CHORDS}`),
      pick: chick(`${OPEN_CHORDS} ${HOME_CHORDS}`),
      bass: [...bass(OPEN_CHORDS), ...bass('A A D D A E'), ...tune('A2 . E2 . A2 . . .')],
      shime: [...repeat(KARA, 3), ...KARA_TURN, ...repeat(KARA, 3), ...KARA_STOP],
      kane: [...repeat(KANE, 7), ...KANE_STOP],
    }, 8),

    B: fit('B', {
      flute: transpose(MID, 12),
      lead: MID,
      koto: MID,
      strum: chick(MID_CHORDS),
      pick: chick(MID_CHORDS),
      bass: bass(MID_CHORDS),
      shime: fills(KARA_BUSY, KARA_TURN, 4, 4),
      kane: repeat(KANE, 4),
      taiko: repeat(DON, 4),
    }, 4),

    A1: fit('A1', {
      flute: transpose(LAST, 12),
      lead: LAST,
      koto: LAST,
      chant: SHOUTS,
      claps: LAST_CLAPS,
      strum: chick(HOME_CHORDS),
      pick: chick(HOME_CHORDS),
      bass: [...bass('A A D D A E'), ...tune('A2 . E2 . A2 . . .')],
      shime: [...repeat(KARA_BUSY, 3), ...KARA_STOP],
      kane: [...repeat(KANE, 3), ...KANE_STOP],
      taiko: [...repeat(DON, 3), ...DON_STOP],
    }, 4),
  },

  order: ['A', 'B', 'A1'],
};
