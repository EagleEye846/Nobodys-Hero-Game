import {
  melody, repeat, hits, sustained, rest as restBars, chordLine, tight, transpose, under, scatter, held,
} from './parts/chapter7.js';
import { PETAL_TUNE, PETAL_CHORDS } from './petalRoadTheme.js';

// "Just a Test" (draft, 27 November 2026): the fireworks show, watched from the moat bank after the contest.
// The firework-maker's big moment (every shell he has ever fired was "just a test"; this is what they were
// for). The valley's tune ("Everything's in Flower", petalRoadTheme.js), quiet and slow, with long gaps
// left in it for the bangs; then the big ones, and the tune in full for the finale, the biggest and
// prettiest the chapter gets before the mountain. Soft all the same: no brass on top, no kit. Not wired
// into anything yet: chapter 7 is plan first.
//
// THE TUNE AND THE GAPS. The valley's tune is four two-bar phrases. Here a low flute plays one, and then
// two bars are left for the shell. Each phrase already ends climbing (D E F# A): that climb is the shell
// going up. What comes down in the gap is the chapter's PETAL CELL (parts/chapter7.js: 6 5 3 2, then 1,
// late), slow, on bells and glass, from high up: four sparks falling and the last one late, the way the
// last spark of a willow shell hangs. A soft far drum is the bang (`boom`). If the scene fires its own
// bangs on the downbeat of each gap, drop the `boom` track (one line in each section) and keep the sparks.
//
// B (the big ones): they come every bar now, the cell quick, high and low by turns, over strings climbing
// a step a bar; a roll and a cymbal carry it into
// C (the finale): the valley's tune in full, no gaps: violins and flute, soft horns and voices under it,
// the harp running; then the whole thing once more a step higher, in E.
// D (the smoke): one last slow willow in E; then everything stops, and one small high note is left on its
// own for two bars, steady, not falling (the light on the mountain that is not a firework). The plucked
// strings say the cell once, plain, in D, and the flute begins again.
//
// D major (the last of the finale in E). 4/4 at 80 (one step a 16th, 16 to a bar; a bar is 3 s). The
// intro plays once (4 bars); then it loops from A, 46 bars, about 2m18s:
//   intro   4  night: low strings, a harp; one far shell, a test
//   A      16  THE TUNE, quiet, a phrase at a time on a low flute; a shell in each gap
//   B       8  THE BIG ONES: a shell a bar, the strings climbing; a roll
//   C      16  THE FINALE: the tune in full in D, then in E, everybody
//   D       6  THE SMOKE: a last willow; the one steady light; the cell, plain

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Just a Test', name, section, bars, BAR);

// --- The valley's tune, a phrase (two bars) at a time ---
const BARS = PETAL_TUNE.split('|').map((bar) => bar.trim()).filter(Boolean);
const phrase = (n) => `${BARS[2 * n]} | ${BARS[2 * n + 1]}`;
const GAP = '. . . . . . . . | . . . . . . . .';
const QUIET = transpose(tune([phrase(0), GAP, phrase(1), GAP, phrase(2), GAP, phrase(3), GAP].join(' | ')), -12);
const TUNE = tune(PETAL_TUNE);

// --- Harmony, a bar each. In A the second pair of each four is the gap. ---
const A_CHORDS = 'D G Bm G D A F#m A Bm D G Gm A D Bm D';
const B_CHORDS = 'G A F#m Bm G A Bm A';
const E_CHORDS = PETAL_CHORDS.split(' ').map((c) => ({ D: 'E', G: 'A', A: 'B', Bm: 'C#m' }[c])).join(' ');   // E A E B C#m A B E

// --- The sparks: the cell slow (quarters, the last one a quarter late), two bars, from four heights ---
const WILLOW_D = 'B6 - A6 - F#6 - E6 - | . . D6 - - - . .';       // from D: over B minor, landing on G
const WILLOW_A = 'F#6 - E6 - C#6 - B5 - | . . A5 - - - . .';      // from A: over F sharp minor, landing on A
const WILLOW_LOW = 'B5 - A5 - F#5 - E5 - | . . D5 - - - . .';     // from D, lower: over G, landing on G minor
const SPARKS = tune([GAP, WILLOW_D, GAP, WILLOW_A, GAP, WILLOW_D, GAP, WILLOW_A].join(' | '));
// The third and fourth shells are double: glass under the bells, an octave down, then a fourth down.
const SPARKS_UNDER = tune([GAP, GAP, GAP, GAP, GAP, WILLOW_LOW, GAP, WILLOW_LOW].join(' | '));
// The bangs: the downbeat of each gap (bars 3, 7, 11 and 15).
const BANGS = scatter(16, BAR, [[2, 0, 'C4'], [6, 0, 'C4'], [10, 0, 'C4'], [14, 0, 'C4']]).map((n) => (typeof n === 'number' ? 'x' : n));

// --- THE BIG ONES (B): the cell quick, a shell a bar, high and low by turns ---
const QUICK_D = 'B6 A6 F#6 E6 . D6 - -';
const QUICK_A = 'F#6 E6 C#6 B5 . A5 - -';
const NONE = '. . . . . . . .';
// Bells: from A over the A and F sharp minor bars, and on top of the glass for the last two from D.
const BIG_HIGH = tune([NONE, QUICK_A, QUICK_A, NONE, QUICK_D, QUICK_A, QUICK_D, QUICK_A].join(' | '));
// Glass: from D, an octave down, over the G and B minor bars.
const BIG_LOW = transpose(tune([QUICK_D, NONE, NONE, QUICK_D, QUICK_D, NONE, QUICK_D, NONE].join(' | ')), -12);
const CLIMB = tune(`
  D5 - - - - - - - | E5 - - - - - - - | F#5 - - - - - - - | A5 - - - - - F#5 - |
  B5 - - - - - - - | C#6 - - - - - - - | D6 - - - - - - - | E6 - - - - - - - |
`);
const BIG_BANGS = hits(`
  x............... | x............... | x............... | x............... |
  x.......x....... | x.......x....... | x.......x....... | x...x...x...x...
`);

// --- THE SMOKE (D) ---
const LAST_WILLOW = tune('C#7 - B6 - G#6 - F#6 - | . . E6 - - - . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . .');
const LIGHT = [...rest(2), ...held('A5', 2 * BAR), ...rest(2)];
const PLAIN = [...rest(4), ...tune('B4 - A4 - F#4 - E4 - | . . D4 - - - . .')];

// --- The harp (root, tenth, fifth, tenth in quarters; running 16ths for the finale), the bass ---
const up = (floor) => (n) => (typeof n === 'number' && n < floor ? n + 12 : n);
const STRUM = [0, '-', '-', '-', 'tenth', '-', '-', '-', 7, '-', '-', '-', 'tenth', '-', '-', '-'];
const strum = (chords) => chordLine(chords, STRUM, 2).map(up(41));
const RUN = [0, 7, 'tenth', 19, 24, 19, 'tenth', 7, 0, 7, 'tenth', 19, 24, 19, 'tenth', 7];
const run = (chords) => chordLine(chords, RUN, 2).map(up(41));
const ONE = [0, ...Array(15).fill('-')];
const low = (chords) => chordLine(chords, ONE, 2).map(up(48));
const HALVES = [0, '-', '-', '-', '-', '-', '-', '-', 7, '-', '-', '-', '-', '-', '-', '-'];
const halves = (chords) => chordLine(chords, HALVES, 2).map(up(36));
const drumOn = (chords) => chordLine(chords, [0, ...Array(15).fill('.')], 2).map(up(42)).map((n) => (typeof n === 'number' && n > 53 ? n - 12 : n));
// The cymbal swell is loudest 3.18 s in (sampleSets.js): 17 steps at 80.
const SWELL_STEPS = 17;
const swellInto = (bars) => [...rest(bars).slice(SWELL_STEPS), ...held(60, SWELL_STEPS)];
// Bells on the cell where the tune says it (bars 1, 3 and 7).
const CELL_BELLS = tune(`
  B5 A5 F#5 E5 . D5 - - | . . . . . . . . | B5 A5 F#5 E5 . D5 - - | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | F#5 E5 D5 B4 . A4 - - | . . . . . . . . |
`);

const E = (track) => transpose(track, 2);   // the last time round: a whole step up
const twice = (track) => [...track, ...E(track)];

export const FIREWORKS_THEME = {
  title: 'Just a Test',
  bpm: 80,
  stepsPerBeat: 4,
  // Level with the area songs at its loudest (tools/loudnessCheck.html); most of it sits well under.
  volume: 1.55,

  instruments: {
    flute: { sample: 'flute', volume: 0.2, attack: 0.08, release: 0.7, reverb: 0.7, pan: 0.05, muffle: 4600, humanize: { time: 0.016, volume: 0.12 } },
    fluteHigh: { sample: 'flute', volume: 0.13, attack: 0.05, release: 0.5, reverb: 0.65, pan: 0.1, muffle: 6000, humanize: { time: 0.014, volume: 0.1 } },
    clarinet: { sample: 'clarinet', volume: 0.08, attack: 0.07, release: 0.5, reverb: 0.5, pan: -0.2, humanize: { time: 0.012, volume: 0.1 } },
    violins: { sample: 'violins', volume: 0.13, attack: 0.15, release: 0.9, reverb: 0.7, pan: 0.25, muffle: 3600, humanize: { time: 0.012, volume: 0.08 } },
    climb: { sample: 'violins', volume: 0.075, attack: 0.9, release: 1.2, reverb: 0.7, pan: 0.25, muffle: 3000 },
    violinsPad: { sample: 'violins', volume: 0.045, attack: 0.9, release: 1.5, reverb: 0.7, pan: 0.3, muffle: 2600 },
    violas: { sample: 'violas', volume: 0.055, attack: 0.9, release: 1.5, reverb: 0.6, pan: -0.15, muffle: 1800 },
    low: { sample: 'violas', volume: 0.05, attack: 1.2, release: 1.6, reverb: 0.6, pan: -0.25, muffle: 1300 },
    horns: { sample: 'hornsSoft', volume: 0.075, attack: 0.6, release: 1.4, reverb: 0.65, pan: -0.2, muffle: 1500 },
    voices: { sample: 'choir', volume: 0.06, attack: 0.7, release: 1.4, reverb: 0.7, pan: 0.05 },
    harp: { sample: 'harp', volume: 0.11, ring: true, reverb: 0.5, pan: 0.2, humanize: { time: 0.012, volume: 0.12 } },
    run: { sample: 'harp', volume: 0.06, ring: true, reverb: 0.55, pan: -0.2, humanize: { time: 0.01, volume: 0.2 } },
    koto: { sample: 'harp', volume: 0.13, ring: true, reverb: 0.4, pan: -0.25, humanize: { time: 0.01, volume: 0.15 } },
    pick: { sample: 'violinsPizz', volume: 0.05, ring: true, reverb: 0.35, pan: -0.25, humanize: { time: 0.01, volume: 0.15 } },
    bass: { sample: 'bassPizz', volume: 0.14, ring: true, reverb: 0.35, pan: 0.05, humanize: { time: 0.01, volume: 0.12 } },
    sparks: { sample: 'glock', volume: 0.045, ring: true, reverb: 0.8, pan: 0.3, echo: { time: 0.75, feedback: 0.35, mix: 0.35 } },
    sparksUnder: { sample: 'glass', volume: 0.06, ring: true, reverb: 0.8, pan: -0.3, echo: { time: 0.56, feedback: 0.3, mix: 0.3 } },
    bells: { sample: 'glock', volume: 0.04, ring: true, reverb: 0.65, pan: 0.3, echo: { time: 0.56, feedback: 0.2, mix: 0.18 } },
    light: { sample: 'vibesBowed', volume: 0.05, attack: 0.6, release: 2, reverb: 0.8, pan: 0.15 },
    boom: { sample: 'concertBassDrum', drum: 'sample', volume: 0.2, ring: true, reverb: 0.75, muffle: 420, humanize: { time: 0.02, volume: 0.2 } },
    timpani: { sample: 'timpani', volume: 0.09, ring: true, reverb: 0.5, pan: -0.15, muffle: 700 },
    roll: { sample: 'timpaniRoll', volume: 0.08, attack: 1.6, release: 0.5, reverb: 0.6, pan: -0.15, muffle: 600 },
    swell: { sample: 'cymbalSwell', volume: 0.07, release: 0.04, reverb: 0.5 },
  },

  sections: {
    intro: fit('intro', {
      low: low('D D D D'),
      violas: sustained('D D D D', BAR, 2, 3),
      harp: strum('D D D D'),
      boom: [...rest(2), ...hits('........x.......'), ...rest(1)],
      sparks: [...rest(2), ...tune('. . . . . B6 - - | - - . . . . . .')],
    }, 4),

    A: fit('A', {
      flute: QUIET,
      sparks: SPARKS,
      sparksUnder: SPARKS_UNDER,
      boom: BANGS,
      harp: strum(A_CHORDS),
      low: low(A_CHORDS),
      violas: sustained(A_CHORDS, BAR, 1, 3),
      violinsPad: [...rest(8), ...sustained(A_CHORDS, BAR, 2, 4).slice(8 * BAR)],
    }, 16),

    B: fit('B', {
      sparks: BIG_HIGH,
      sparksUnder: BIG_LOW,
      boom: BIG_BANGS,
      climb: CLIMB,
      clarinet: under(CLIMB, 2, 'D5'),
      harp: strum(B_CHORDS),
      bass: halves(B_CHORDS),
      low: low(B_CHORDS),
      violas: sustained(B_CHORDS, BAR, 1, 3),
      horns: [...rest(4), ...sustained(B_CHORDS, BAR, 0, 3).slice(4 * BAR)],
      roll: [...rest(6), ...held('A2', 2 * BAR)],
      swell: swellInto(8),
    }, 8),

    C: fit('C', {
      violins: twice(TUNE),
      fluteHigh: twice(TUNE),
      clarinet: twice(under(TUNE, 5, 'D5')),
      bells: twice(transpose(CELL_BELLS, 12)),
      run: [...run(PETAL_CHORDS), ...run(E_CHORDS)],
      harp: [...strum(PETAL_CHORDS), ...strum(E_CHORDS)],
      bass: [...halves(PETAL_CHORDS), ...halves(E_CHORDS)],
      low: [...low(PETAL_CHORDS), ...low(E_CHORDS)],
      violas: [...sustained(PETAL_CHORDS, BAR, 1, 3), ...sustained(E_CHORDS, BAR, 1, 3)],
      horns: [...sustained(PETAL_CHORDS, BAR, 0, 3), ...sustained(E_CHORDS, BAR, 0, 3)],
      voices: [...sustained(PETAL_CHORDS, BAR, 2, 3), ...sustained(E_CHORDS, BAR, 2, 3)],
      timpani: [...drumOn(PETAL_CHORDS), ...drumOn(E_CHORDS)],
      boom: hits(`
        x............... | ................ | x............... | ................ |
        x............... | ................ | x............... | ........x....... |
        x............... | ................ | x............... | ................ |
        x............... | x............... | x.......x....... | x...............
      `),
      roll: [...rest(7), ...held('A2', BAR), ...rest(8)],
      swell: [...swellInto(8), ...rest(8)],
    }, 16),

    D: fit('D', {
      sparks: LAST_WILLOW,
      boom: ['x', ...Array(6 * BAR - 1).fill('.')],
      low: [...low('E E'), ...rest(2), ...low('D D')],
      violas: [...sustained('E E', BAR, 2, 3), ...rest(4)],
      light: LIGHT,
      koto: PLAIN,
      pick: PLAIN,
      harp: [...rest(5), ...chordLine('D', ['.', '.', '.', '.', 0, '-', 7, '-', 'tenth', '-', '-', '-', '-', '-', '-', '-'], 3)],
    }, 6),
  },

  order: ['intro', 'A', 'B', 'C', 'D'],
  loopFrom: 1,
};
