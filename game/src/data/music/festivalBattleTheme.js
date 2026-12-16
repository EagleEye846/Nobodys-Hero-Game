import {
  melody, repeat, hits, arpeggio, rest as restBars, chordLine, tight, transpose, fills, stopdown,
} from './parts/chapter7.js';
import { FESTIVAL_TUNE, FESTIVAL_SHOUTS, FESTIVAL_CELL } from './festivalNightTheme.js';
import { WHITEWALL_CELL } from './whitewallTheme.js';
import { ORCHESTRA } from './parts/usurper.js';

// "Stall Brawl" (draft, 28 November 2026): the ordinary fights of chapter 7's second act (Whitewall, the
// festival night, the Keep). Somebody has knocked a stall over and now it's everybody's business. The drums
// are up front and they don't stop. A fight song, in the minor, never cheery: the festival's own tune with
// the floor pulled out from under it. Not wired into any fight yet: chapter 7 is plan first.
//
// HOW IT COMES OUT OF THE TOWN'S SONGS: two things, both taken whole.
//   THE TUNE is the festival's ("Everybody's Out", festivalNightTheme.js: FESTIVAL_TUNE), not a note changed.
//     It was in A major; here home is F# and the chords under it are F#m, D, E, Bm and a C# major to pull
//     back. Its cell (F# E C# B, a gap, A) now starts on the key note and lands late on the minor third.
//     Where the crowd shouted back, the trombones do.
//   THE RIFF is Whitewall's hammered cell ("Hammers Before Breakfast", whitewallTheme.js: WHITEWALL_CELL,
//     each of the first and third notes struck twice), down in the cellos and a bassoon: F# F# E, C# C# B,
//     a gap, A. It never moves; the bass moves under it, so the same bar keeps meaning something new.
//
// THE DRUMS: the festival's own, hit harder. A big drum (don, don, don), a small tight one answering, a hand
// gong ticking, a bass drum. No festival drum recordings in the set yet: the big one is the tenor drum, the
// small one the high tenor drum, the gong the ride's bell (`don`, `ka`, `kane`). They start the song alone.
//
// B (the brawl): the low brass has its own tune, F#m against G major (the flat second: the one dark borrowed
// chord); the flutes throw the festival cell back in the gaps, the second time a step up, in G.
// C (the ring): the band stops. Drums and voices: the crowd chants the cell slow, claps answer. Then the
// riff comes back a seat at a time and the drums wind up; a beat of nothing.
// D (the drop): the tune on trumpets, violins and flute. B2: the brawl again, heavier. D1: the tune, the bass
// drum on every beat, bells on the cell.
//
// F# minor. 4/4 at 160 (one step a 16th, 16 to a bar; a bar is 1.5 s). The intro plays once (4 bars); then
// it loops from A, 56 bars, about 1m24s:
//   intro  4  THE DRUMS alone; the gong; THE RIFF
//   A      8  THE TUNE on the flute and plucked violins; the crowd shouting back
//   A1     8  again on the violins, the flute up high; the trombones shout back
//   B      8  THE BRAWL: the low brass tune, F#m and G; the cell thrown back
//   C      8  THE RING: drums and voices; the riff comes back; a beat of nothing
//   D      8  THE DROP: the tune on trumpets, violins, flute
//   B2     8  the brawl, heavier: trumpets on the answers, racing violins
//   D1     8  the tune; the bass drum on every beat; bells on the cell

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar ('F#5/E5' is two 16ths)
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Stall Brawl', name, section, bars, BAR);
const fold = (track, top) => track.map((n) => (typeof n === 'number' && n > top ? n - 12 : n));
const first = (bars) => ['x', ...Array(bars * BAR - 1).fill('.')];
const up = (floor) => (n) => (typeof n === 'number' && n < floor ? n + 12 : n);

// --- Harmony: the tune's chords in half bars; the brawl's a bar each ---
const TUNE_CHORDS = 'F#m F#m D D F#m F#m E E D D Bm Bm F#m C# F#m F#m';
const B_CHORDS = 'F#m F#m G G F#m F#m G C#';

// --- THE TUNE: the festival's, as the festival plays it ---
const TUNE = tune(FESTIVAL_TUNE);
// The shouts in the holes it leaves: the crowd's notes, and claps on them.
const SHOUTS = tune(FESTIVAL_SHOUTS);
const clapsOn = (track) => track.map((n) => (typeof n === 'number' ? 'x' : '.'));

// --- THE RIFF: Whitewall's hammered cell, moved from G to A and down two octaves. One bar; it never moves. ---
const HAMMER = transpose(tune(WHITEWALL_CELL), 2 - 24);   // F#3 F#3 E3, C#3 C#3 B2, a gap, A2
const hammer = (bars) => repeat(HAMMER, bars);
// In the brawl it sits out the G bars; the low strings pound the root there instead.
const POUND_G = chordLine('G', [0, '.', 0, '.', 0, '.', 0, 0, '.', 0, '.', 0, 0, '.', 0, '.'], 2);
const brawlRiff = (chords) => chords.split(/\s+/).flatMap((c) => (c === 'G' ? POUND_G : HAMMER));

// --- The bass that moves under it: a 3+3+2 push on each half bar's root ---
const PUSH = [0, '-', '.', 0, '-', '.', 0, '-'];
const push = (chords) => chordLine(chords, PUSH, 1).map(up(35));
const whole = (chords) => chords.split(/\s+/).flatMap((c) => [c, c]).join(' ');   // bar chords as half bars

// --- THE BRAWL (B): the low brass tune, and the cell thrown back (in A, then in G) ---
const BRAWL = tune(`
  F#3 - - A3 - B3 C#4 - | E4 - C#4 - . . . . | G3 - - B3 - D4 E4 - | D4 - B3 - . . . . |
  F#3 - - A3 - B3 C#4 - | E4 - F#4 - . . . . | G3 - - B3 - D4 G4 - | F4 - - - C#4 - . . |
`);
const THROWN = transpose(tune(`
  . . . . . . . . | . . . . ${FESTIVAL_CELL} | . . . . . . . . | . . . . E5/D5 B4/A4 ./G4 - |
  . . . . . . . . | . . . . ${FESTIVAL_CELL} | . . . . . . . . | . . . . . . . . |
`), 12);
// Racing violins under the heavier brawl: 16ths, low, out of the tune's way.
const RACE = [12, 7, 'tenth', 7, 12, 7, 14, 7, 'tenth', 7, 12, 7, 19, 7, 'tenth', 7];
const race = (chords) => arpeggio(chords, BAR, 3, RACE);

// --- THE RING (C): the crowd chants the cell slow, twice ---
const CHANT = tune(`
  F#4 - E4 - C#4 - B3 - | . . A3 - - - . . | F#4 - E4 - C#4 - B3 - | . . A3 - - - . . |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
`);
const RING_CLAPS = hits(`
  ................ | ............x.x. | ................ | ............x.x. |
  ................ | ............x.x. | x...x...x...x... | x.x.x.x.x.x.xxxx
`);

// --- The drums ---
const DON = hits('x..x..x...x.x...');            // the big drum
const DON_TURN = hits('x..x..x.x.x.xxxx');
const KA = hits('....x..x....x.xx');             // the small drum, answering
const KA_TURN = hits('..x..x..xx.xxxxx');
const KANE = hits('x..xx.x.x..xx.x.');           // the hand gong
const BIG = hits('x.........x.....');
const BIG_FOUR = hits('x...x...x...x...');
const don = (bars) => fills(DON, DON_TURN, bars, 4);
const ka = (bars) => fills(KA, KA_TURN, bars, 4);
// Bells on the cell where the tune says it (bars 1, 3 and 7), an octave up.
const CELL_BELLS = transpose(tune(`
  ${FESTIVAL_CELL} . . . . | . . . . . . . . | ${FESTIVAL_CELL} . . . . | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | C#6/B5 A5/F#5 ./E5 - . . . . | . . . . . . . . |
`), 12);

export const FESTIVAL_BATTLE_THEME = {
  title: 'Stall Brawl',
  bpm: 160,
  stepsPerBeat: 4,
  // Level with the other fight songs (tools/loudnessCheck.html).
  volume: 1.2,

  instruments: {
    // The tune.
    flute: { sample: 'flute', volume: 0.3, attack: 0.02, release: 0.2, reverb: 0.4, pan: 0.1, humanize: { time: 0.006, volume: 0.08 } },
    snap: { sample: 'violinsPizz', volume: 0.2, ring: true, reverb: 0.25, pan: 0.2, humanize: { time: 0.005, volume: 0.12 } },
    violins: { ...ORCHESTRA.violins, volume: 0.32 },
    trumpets: { ...ORCHESTRA.trumpets, volume: 0.3 },
    bells: { sample: 'glock', volume: 0.13, ring: true, reverb: 0.45, pan: 0.3 },
    // The shouts.
    chant: { sample: 'choir', volume: 0.3, attack: 0.02, release: 0.12, reverb: 0.4, pan: -0.05, humanize: { time: 0.012, volume: 0.15 } },
    crowd: { sample: 'choir', volume: 0.36, attack: 0.05, release: 0.3, reverb: 0.5, humanize: { time: 0.012, volume: 0.1 } },
    claps: { sample: 'claps', drum: 'sample', volume: 0.2, ring: true, reverb: 0.35, pan: 0.1, humanize: { time: 0.008, volume: 0.25 } },
    // The riff and the brawl.
    pound: { ...ORCHESTRA.pound, volume: 0.4 },
    bassoon: { sample: 'bassoon', volume: 0.3, release: 0.08, reverb: 0.25, pan: -0.15 },
    bones: { ...ORCHESTRA.trombones, volume: 0.4, release: 0.12 },
    tuba: { ...ORCHESTRA.tuba, volume: 0.36, release: 0.12 },
    race: { ...ORCHESTRA.race, volume: 0.16 },
    basses: { ...ORCHESTRA.basses, volume: 0.44 },
    // The drums, up front.
    don: { ...ORCHESTRA.taiko, volume: 0.6 },
    ka: { ...ORCHESTRA.taikoHigh, volume: 0.36 },
    kane: { sample: 'rideBell', drum: 'sample', volume: 0.07, ring: true, reverb: 0.25, pan: 0.3, humanize: { time: 0.004, volume: 0.3 } },
    big: { sample: 'concertBassDrum', drum: 'sample', volume: 0.55, ring: true, reverb: 0.25 },
    roll: { ...ORCHESTRA.roll, volume: 0.18 },
    crash: { ...ORCHESTRA.crash, volume: 0.24 },
  },

  sections: {
    // THE DRUMS alone; the gong; THE RIFF.
    intro: fit('intro', {
      don: [...repeat(DON, 3), ...DON_TURN],
      ka: [...rest(1), ...repeat(KA, 2), ...KA_TURN],
      kane: [...rest(2), ...repeat(KANE, 2)],
      pound: [...rest(2), ...hammer(2)],
      big: [...rest(2), ...repeat(BIG, 2)],
    }, 4),

    // THE TUNE on the flute and plucked violins; the crowd shouting back.
    A: fit('A', {
      flute: TUNE,
      snap: TUNE,
      chant: SHOUTS,
      claps: clapsOn(SHOUTS),
      pound: hammer(8),
      basses: push(TUNE_CHORDS),
      don: don(8),
      ka: ka(8),
      kane: repeat(KANE, 8),
      big: repeat(BIG, 8),
    }, 8),

    // Again on the violins, the flute up high; the trombones shout back.
    A1: fit('A1', {
      violins: TUNE,
      flute: fold(transpose(TUNE, 12), 96),
      snap: TUNE,
      chant: SHOUTS,
      bones: transpose(SHOUTS, -12),
      claps: clapsOn(SHOUTS),
      pound: hammer(8),
      bassoon: hammer(8),
      basses: push(TUNE_CHORDS),
      don: don(8),
      ka: ka(8),
      kane: repeat(KANE, 8),
      big: repeat(BIG, 8),
      crash: first(8),
    }, 8),

    // THE BRAWL: the low brass tune, F#m and G; the flutes throw the cell back.
    B: fit('B', {
      bones: BRAWL,
      bassoon: BRAWL,
      flute: THROWN,
      snap: THROWN,
      pound: brawlRiff(B_CHORDS),
      basses: push(whole(B_CHORDS)),
      don: don(8),
      ka: ka(8),
      kane: repeat(KANE, 8),
      big: repeat(BIG, 8),
      crash: first(8),
    }, 8),

    // THE RING: drums and voices; the riff comes back a seat at a time; a beat of nothing.
    C: fit('C', stopdown({
      crowd: CHANT,
      claps: RING_CLAPS,
      don: [...repeat(DON, 6), ...hits('x.x.x.x.x.x.x.x. | x.x.x.x.xxxxxxxx')],
      ka: [...rest(2), ...repeat(KA, 5), ...KA_TURN],
      kane: repeat(KANE, 8),
      pound: [...rest(4), ...hammer(4)],
      bassoon: [...rest(5), ...hammer(3)],
      bones: [...rest(6), ...hammer(2)],
      basses: [...rest(4), ...push('F#m F#m F#m F#m F#m F#m C# C#')],
      roll: [...rest(6), ...hits('x.x.x.x.x.x.x.x. | xxxxxxxxxxxxxxxx')],
    }, 4), 8),

    // THE DROP: the tune on trumpets, violins and flute.
    D: fit('D', {
      trumpets: transpose(TUNE, -12),
      violins: TUNE,
      flute: fold(transpose(TUNE, 12), 96),
      snap: TUNE,
      chant: SHOUTS,
      bones: transpose(SHOUTS, -12),
      claps: clapsOn(SHOUTS),
      pound: hammer(8),
      bassoon: hammer(8),
      basses: push(TUNE_CHORDS),
      tuba: push(TUNE_CHORDS),
      don: don(8),
      ka: ka(8),
      kane: repeat(KANE, 8),
      big: repeat(BIG, 8),
      crash: first(8),
    }, 8),

    // The brawl, heavier: trumpets on the answers, racing violins.
    B2: fit('B2', {
      bones: BRAWL,
      bassoon: BRAWL,
      tuba: transpose(BRAWL, -12),
      trumpets: transpose(THROWN, -12),
      flute: THROWN,
      snap: THROWN,
      race: race(B_CHORDS),
      pound: brawlRiff(B_CHORDS),
      basses: push(whole(B_CHORDS)),
      don: don(8),
      ka: ka(8),
      kane: repeat(KANE, 8),
      big: repeat(BIG, 8),
      crash: [...first(4), ...first(4)],
    }, 8),

    // The tune; the bass drum on every beat; bells on the cell.
    D1: fit('D1', {
      trumpets: transpose(TUNE, -12),
      violins: TUNE,
      flute: fold(transpose(TUNE, 12), 96),
      snap: TUNE,
      bells: CELL_BELLS,
      chant: SHOUTS,
      bones: transpose(SHOUTS, -12),
      claps: clapsOn(SHOUTS),
      race: race('F#m D F#m E D Bm F#m F#m'),
      pound: hammer(8),
      bassoon: hammer(8),
      basses: push(TUNE_CHORDS),
      tuba: push(TUNE_CHORDS),
      don: don(8),
      ka: ka(8),
      kane: repeat(KANE, 8),
      big: repeat(BIG_FOUR, 8),
      crash: [...first(4), ...first(4)],
    }, 8),
  },

  order: ['intro', 'A', 'A1', 'B', 'C', 'D', 'B2', 'D1'],
  loopFrom: 1,
};
