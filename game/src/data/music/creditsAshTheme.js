import {
  melody, repeat, hits, midi, rest as restBars, chordLine, tight, transpose, stopdown,
} from './parts/chapter6.js';

// "Ash on Our Boots" (draft, 5 December 2026): the credits song at the end of Chapter Six, "What Burned".
// The long grey walk is done, the fire under the mountain is out, and the three of them are walking home fast,
// downhill, with grass coming up under their feet at dusk. Glad, proud, a bit of the ash still on them.
// It is ONE BIG NEW TUNE, not a look back over the chapter's songs (the old credits, "Standing on Grass", did
// that and sounded like an area song; it is kept in notes/music-backup-2026-12-05/). Brisk and driving: a
// piano, a real drum kit and the orchestra, the tune out in front all the way.
//
// THE TUNE. Everything grows from one small climb, THE WALK HOME: E A B C# (5 1 2 3 in A major): up a fourth,
// then two steps. It is the ember cell's climb (parts/chapter6.js: 1 2 b3 5) come up major, and it lands
// home instead of sighing.
//   - verse:   the climb said plainly in even 8ths, low, on the fiddle, and a phrase that falls back after it.
//   - chorus:  the same four notes, broad and pushed off the beat (E A, B C#...), twice; then the tune's top
//              note (F#), the long way down, and the climb once more from a step higher. Trumpet and violins.
//   - ash:     everything stops. The ember cell itself, once, on the music box in F sharp minor (F# G# A C#,
//              D falling to C#), the only old tune in the song. The fiddle answers it with the walk home.
//   - last:    the chorus up a step, in B major, twice, everybody. The second time it does not cadence
//              the plain way: G, A, then B (the flat sixth and flat seventh: the big door-opening step).
//   - home:    the climb twice more, quietly, fiddle then piano; G and A again with everyone climbing; one
//              long B chord, and a last short one to shut the door. It ends; it does not ring on or loop.
//
// A major; B major from the last chorus. 4/4 at 132 (one step a 16th, 16 to a bar; a bar is 1.82 s).
// Plays once: 88 bars, about 2m40s. All real recordings (VSCO 2, VCSL, and the real kit); no synth presets.
//   intro    8  0:00  the piano's left hand and its pushed chords; then the chorus's first line, small
//   verse    8  0:15  the fiddle; plucked bass, a hi-hat, the kick on one and three
//   verse2   8  0:29  again with the whole kit, short bowed strings running; the flute joins half way
//   lift     4  0:44  the violins climb D, E, F sharp minor, E; the snare builds; a cymbal swells
//   chorus   8  0:51  A major: THE TUNE, trumpet and violins, the kit flat out
//   chorus2  8  1:05  again: the flute on top, the piano rolling, bells, voices; it comes home to A
//   ash      8  1:20  no drums: the ember cell on the music box; the fiddle answers; a heartbeat
//   verse3   8  1:35  the verse low on the cellos and a trombone, the kit coming back, violins over
//   build    4  1:49  E, then F sharp: everybody climbing, the snare rolling; one beat of nothing
//   last     8  1:56  B major: THE TUNE, everybody; the brass in octaves, the cellos singing it too, a tuba
//   last2    8  2:11  again; G, A, B
//   home     8  2:25  the climb, quietly, twice; G, A; the long chord; the last short one (2:40)

const BAR = 16;
const HALF = 8;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Ash on Our Boots', name, section, bars, BAR);
const lift = (track, floor) => track.map((n) => (typeof n === 'number' && n < floor ? n + 12 : n));
const silent = (steps) => Array(steps).fill('.');

// One pattern a bar per chord, like chordLine(); 'G/A' is a bar split between two chords.
const line = (chords, pattern, octave = 2) => chords.split(/\s+/).filter(Boolean).flatMap((symbol) => {
  const [first, second = first] = symbol.split('/');
  const a = chordLine(first, pattern, octave);
  if (second === first) return a;
  const b = chordLine(second, pattern, octave);
  const tail = b.slice(HALF);
  if (tail[0] === '-') tail[0] = b[0];
  return [...a.slice(0, HALF), ...tail];
});
// One held note a chord: 0 the root, 'third', or 7 the fifth. They let go just before the next.
const hold = (chords, voice, octave = 3) => line(chords, [voice, ...Array(13).fill('-'), '.', '.'], octave);

// --- Harmony, a bar each ---
const INTRO_CHORDS = 'A E F#m D A E F#m D';
const VERSE_CHORDS = 'A D F#m E A D Bm E';
const LIFT_CHORDS = 'D E F#m E';
const CHORUS_CHORDS = 'A E F#m D D A Bm E';        // leaves the door open
const CHORUS_HOME = 'A E F#m D D A E A';           // comes home
const ASH_CHORDS = 'F#m D Bm C# D E Bm E';
const BUILD_CHORDS = 'E E F# F#';
const LAST_CHORDS = 'B F# G#m E E B C#m F#';
const LAST_HOME = 'B F# G#m E E B G/A B';          // the flat sixth and seventh, then home
const HOME_CHORDS = 'E F# G#m E G A B B';

// --- The tune ---
// THE WALK HOME, plainly: the verse.
const VERSE_START = `
  . E4 A4 B4 C#5 - B4 A4 | - F#4 - A4 - - . . |
  . F#4 A4 B4 C#5 - E5 C#5 | - B4 - G#4 - - . . |
  . E4 A4 B4 C#5 - B4 A4 | - F#4 - D5 - - C#5 B4 |
`;
const VERSE = tune(`${VERSE_START} - D5 - C#5 B4 - A4 - | B4 - - - - - . . |`);
// The second time it turns up at the end, towards the lift.
const VERSE_UP = tune(`${VERSE_START} - D5 - C#5 B4 - C#5 - | E5 - - - - - . . |`);
const LIFT = tune(`
  F#4 - A4 - D5 - C#5 - | B4 - - G#4 B4 - - - | F#4 - A4 - C#5 - F#5 - | E5 - - - - - . . |
`);
// The chorus: six bars, and three ways out of it.
const CHORUS_START = `
  E4 A4 - B4 C#5 - - B4 | - A4 B4 - G#4 - E4 - |
  E4 A4 - B4 C#5 - - E5 | - D5 C#5 - A4 - - - |
  F#5 - E5 - D5 - C#5 B4 | - C#5 - - A4 - E4 - |
`;
const CHORUS = tune(`${CHORUS_START} F#4 B4 - C#5 D5 - - C#5 | - B4 - - - - E4 - |`);
const CHORUS_END = tune(`${CHORUS_START} E4 B4 - C#5 D5 - - B4 | - A4 - - - - - - |`);
// Written in A like the others; it is only ever played a step up, over G, A, then B.
const CHORUS_BIG = tune(`${CHORUS_START} C5 - - C5 D5 - - D5 | E5 - - - - - - - |`);
// The piano's small first go at it.
const HOOK = CHORUS.slice(0, 4 * BAR);

// THE EMBER CELL (parts/chapter6.js), once, in four: F# G# A C#, and D falling to C#.
const EMBER = tune(`
  F#4 - G#4 A4 C#5 - - - | D5 - - - C#5 - - - | . . . . . . . . | . . . . . . . . |
`);
const EMBER_UNDER = tune('B3 - - - D4 - - - | C#4 - - - - - - .');
// The fiddle's answer: the walk home, slow.
const ANSWER = tune(`
  . E4 A4 B4 C#5 - - - | - B4 - - E5 - - - | . F#4 B4 C#5 D5 - - - | E5 - - - - - - . |
`);
const BUILD = tune(`
  B4 - C#5 - D5 - E5 - | E5 - F#5 - G#5 - - - | C#5 - D#5 - E5 - F#5 - | F#5 - - - - - - - |
`);
// Home, in B: the climb twice, then up through G and A.
const HOME_FIDDLE = tune('. F#4 B4 C#5 D#5 - C#5 B4 | - A#4 - C#5 - - . .');
const HOME_PIANO = tune('. F#4 B4 C#5 D#5 - F#5 D#5 | - B4 - G#4 - - . .');
const HOME_CLIMB = tune('G4 - B4 - D5 - G5 - | A4 - C#5 - E5 - A5 -');

// --- The band ---
// The piano's left hand, and the plucked bass.
const OCTAVES = [0, '.', 12, '.', 0, '.', 12, '.', 0, '.', 12, '.', 7, '.', 12, '.'];
const WALK = [0, '.', '.', '.', '.', '.', 0, '.', 7, '.', '.', '.', 0, '.', '.', '.'];
const DRIVE = [0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 7, '.', 0, '.'];
const ON_ONE = [0, ...Array(15).fill('.')];
// Chords pushed 3-3-2, the walk under the whole song.
const PUSH = (v) => [v, '-', '-', '-', '-', '.', v, '-', '-', '-', '-', '.', v, '-', '-', '.'];
const comp = (chords) => ({
  compA: line(chords, PUSH(0), 3),
  compB: line(chords, PUSH('third'), 3),
  compC: line(chords, PUSH(7), 3),
});
// The piano's right hand rolling over the big parts, and the bells picking the top of it out.
const ROLL = ['tenth', '.', 19, '.', 24, '.', 19, '.', 'tenth', '.', 19, '.', 24, '.', 19, '.'];
const BELLS = ['tenth', '.', '.', '.', 19, '.', '.', '.', 24, '.', '.', '.', 19, '.', '.', '.'];
// Short bowed strings running in 8ths.
const RUN = [12, '.', 'tenth', '.', 19, '.', 'tenth', '.', 12, '.', 'tenth', '.', 19, '.', 'tenth', '.'];

// --- The kit (rockKit: 60 kick, 61 snare, 62 rim, 63 soft snare, 64-67 toms, 68 hat, 71 open hat, 72 crash) ---
const kit = (pattern, note, bars = 1) => repeat(hits(pattern).map((h) => (h === 'x' ? note : '.')), bars);
const KICK_FOUR = 'x...x...x...x...';
const KICK_PUSH = 'x.....x...x.....';
const KICK_SOFT = 'x.........x.....';
const KICK_HEART = 'x.x.............';
const BACKBEAT = '....x.......x...';
const HAT = 'x.x.x.x.x.x.x.x.';
const SNARE_8THS = 'x.x.x.x.x.x.x.x.';
const SNARE_16THS = 'xxxxxxxxxxxxxxxx';
const SNARE_FILL = '....x.......x.xx';
const ON_THE_ONE = 'x...............';
// A fill round the toms, high to low.
const TOM_FILL = [...silent(8), 64, '.', 64, 65, '.', 65, 66, 67];
// The cymbal swell is loudest 3.18 s in, about 28 steps: start it so it tops out on `peak`.
const swellTo = (steps, peak) => Array.from({ length: steps }, (_, i) => (i === peak - 28 ? 60 : i > peak - 28 && i < peak ? '-' : '.'));

// The big chorus, in either key. `full` is the second time round: the flute, the bells, the voices.
const big = (chords, lead, { full = false, low = false, ending = BACKBEAT } = {}) => ({
  trumpet: lead,
  violins: lead,
  // The last time, the cellos and a second trumpet take the tune too, an octave under.
  trumpetLow: low ? transpose(lead, -12) : rest(8),
  lowTune: low ? transpose(lead, -12) : rest(8),
  flute: full ? transpose(lead, 12) : rest(8),
  roll: full ? line(chords, ROLL, 4) : rest(8),
  bells: full ? line(chords, BELLS, 5) : rest(8),
  ...comp(chords),
  left: line(chords, OCTAVES, 2),
  bass: line(chords, DRIVE, 2),
  cellosShort: line(chords, DRIVE, 2),
  strings: line(chords, RUN, 3),
  horns: hold(chords, 0, 3),
  hornsLow: full ? hold(chords, 0, 2) : rest(8),
  violas: hold(chords, 'third', 3),
  choir: full ? hold(chords, 7, 3) : rest(8),
  tuba: low ? lift(hold(chords, 0, 1), 29) : rest(8),
  trombone: low ? hold(chords, 7, 2) : rest(8),
  timpani: lift(line(chords, ON_ONE, 2), 40),
  kick: kit(KICK_FOUR, 60, 8),
  snare: [...kit(BACKBEAT, 61, 7), ...kit(ending, 61)],
  toms: [...rest(3), ...TOM_FILL, ...rest(4)],
  hat: kit(HAT, 68, 8),
  crash: [...kit(ON_THE_ONE, 72), ...rest(3), ...kit(ON_THE_ONE, 72), ...rest(3)],
});

export const CREDITS_ASH_THEME = {
  title: 'Ash on Our Boots',
  bpm: 132,
  stepsPerBeat: 4,
  // Level with the other chapters' credits songs.
  volume: 1.15,
  // It plays once, and ends on its last chord.
  loop: false,

  instruments: {
    // The tune.
    fiddle: { sample: 'soloViolin', volume: 0.24, attack: 0.05, release: 0.4, reverb: 0.45, pan: -0.1, muffle: 5600, humanize: { time: 0.012, volume: 0.1 } },
    flute: { sample: 'flute', volume: 0.13, attack: 0.04, release: 0.4, reverb: 0.55, pan: 0.25, humanize: { time: 0.01, volume: 0.1 } },
    trumpet: { sample: 'trumpet', volume: 0.2, attack: 0.03, release: 0.35, reverb: 0.5, pan: 0.1, humanize: { time: 0.006, volume: 0.08 } },
    trumpetLow: { sample: 'trumpet', volume: 0.15, attack: 0.03, release: 0.35, reverb: 0.5, pan: -0.05, humanize: { time: 0.006, volume: 0.08 } },
    violins: { sample: 'violins', volume: 0.22, attack: 0.06, release: 0.5, reverb: 0.55, pan: -0.25, humanize: { time: 0.008, volume: 0.08 } },
    keys: { sample: 'grandPiano', volume: 0.2, ring: true, reverb: 0.4, pan: 0.05, humanize: { time: 0.01, volume: 0.12 } },
    lowTune: { sample: 'cellos', volume: 0.24, attack: 0.06, release: 0.5, reverb: 0.45, pan: 0.2, humanize: { time: 0.01, volume: 0.1 } },
    lowBrass: { sample: 'trombone', volume: 0.1, attack: 0.06, release: 0.5, reverb: 0.5, pan: -0.15, muffle: 2400, humanize: { time: 0.008, volume: 0.08 } },
    // The piano: left hand, pushed chords, and the right hand rolling.
    left: { sample: 'grandPiano', volume: 0.13, ring: true, reverb: 0.3, pan: -0.15, humanize: { time: 0.008, volume: 0.12 } },
    compA: { sample: 'grandPiano', volume: 0.075, ring: true, reverb: 0.35, pan: -0.05, humanize: { time: 0.008, volume: 0.12 } },
    compB: { sample: 'grandPiano', volume: 0.075, ring: true, reverb: 0.35, pan: 0, humanize: { time: 0.008, volume: 0.12 } },
    compC: { sample: 'grandPiano', volume: 0.075, ring: true, reverb: 0.35, pan: 0.05, humanize: { time: 0.008, volume: 0.12 } },
    roll: { sample: 'grandPiano', volume: 0.06, ring: true, reverb: 0.45, pan: 0.3, humanize: { time: 0.008, volume: 0.15 } },
    bells: { sample: 'glock', volume: 0.04, ring: true, reverb: 0.55, pan: 0.35, humanize: { time: 0.008, volume: 0.15 } },
    // Underneath.
    bass: { sample: 'bassPizz', volume: 0.2, ring: true, reverb: 0.25, pan: 0.05, humanize: { time: 0.006, volume: 0.12 } },
    cellosShort: { sample: 'cellosSpic', volume: 0.13, release: 0.08, reverb: 0.25, pan: 0.2, humanize: { time: 0.006, volume: 0.15 } },
    strings: { sample: 'violinsSpic', volume: 0.07, release: 0.08, reverb: 0.3, pan: -0.3, humanize: { time: 0.006, volume: 0.18 } },
    violas: { sample: 'violas', volume: 0.09, attack: 0.25, release: 0.7, reverb: 0.55, pan: 0.2, muffle: 3000 },
    violinsHigh: { sample: 'violins', volume: 0.07, attack: 0.4, release: 0.9, reverb: 0.6, pan: -0.3, muffle: 4200 },
    horns: { sample: 'hornsSoft', volume: 0.14, attack: 0.15, release: 0.6, reverb: 0.55, pan: -0.2 },
    hornsLow: { sample: 'hornsSoft', volume: 0.1, attack: 0.15, release: 0.6, reverb: 0.55, pan: -0.1 },
    choir: { sample: 'choir', volume: 0.09, attack: 0.25, release: 0.8, reverb: 0.65, muffle: 3200 },
    trombone: { sample: 'trombone', volume: 0.15, attack: 0.08, release: 0.6, reverb: 0.45, pan: -0.15 },
    tuba: { sample: 'tuba', volume: 0.2, attack: 0.08, release: 0.6, reverb: 0.4 },
    // The ash: the music box (a soft piano up high, a glockenspiel over it, a little flat), a clarinet, a low string.
    box: { sample: 'grandPiano', volume: 0.2, ring: true, muffle: 3600, detune: -12, reverb: 0.55, pan: -0.05, humanize: { time: 0.014, volume: 0.12 } },
    boxTop: { sample: 'glock', volume: 0.035, ring: true, detune: -14, reverb: 0.6, pan: 0.15, humanize: { time: 0.014, volume: 0.15 } },
    clarinet: { sample: 'clarinet', volume: 0.11, attack: 0.1, release: 0.7, reverb: 0.5, pan: -0.15, humanize: { time: 0.012, volume: 0.1 } },
    drone: { sample: 'cellos', volume: 0.1, attack: 0.6, release: 1.2, reverb: 0.55, pan: 0.15, muffle: 1800 },
    // The kit, the timpani, the cymbals.
    kick: { sample: 'rockKit', volume: 0.3, ring: true, reverb: 0.1, humanize: { time: 0.003, volume: 0.1 } },
    snare: { sample: 'rockKit', volume: 0.16, ring: true, reverb: 0.2, pan: 0.05, humanize: { time: 0.003, volume: 0.15 } },
    rollSnare: { sample: 'rockKit', volume: 0.09, ring: true, reverb: 0.25, pan: 0.05, humanize: { time: 0.004, volume: 0.3 } },
    toms: { sample: 'rockKit', volume: 0.16, ring: true, reverb: 0.2, pan: -0.1, humanize: { time: 0.003, volume: 0.15 } },
    hat: { sample: 'rockKit', volume: 0.05, ring: true, reverb: 0.1, pan: 0.25, humanize: { time: 0.004, volume: 0.35 } },
    crash: { sample: 'rockKit', volume: 0.12, ring: true, reverb: 0.3, pan: -0.2 },
    shaker: { sample: 'shaker', drum: 'sample', volume: 0.035, ring: true, reverb: 0.25, pan: 0.3, humanize: { time: 0.006, volume: 0.35 } },
    timpani: { sample: 'timpani', volume: 0.22, ring: true, reverb: 0.4 },
    timpRoll: { sample: 'timpaniRoll', volume: 0.2, attack: 0.8, release: 0.3, reverb: 0.4 },
    swell: { sample: 'cymbalSwell', volume: 0.14, release: 0.3, reverb: 0.4 },
  },

  sections: {
    // The piano alone, already walking; then the tune's first line, small, and the kick under it.
    intro: fit('intro', {
      left: line(INTRO_CHORDS, OCTAVES, 2),
      ...comp(INTRO_CHORDS),
      shaker: repeat(hits(HAT), 8),
      keys: [...rest(4), ...transpose(HOOK, 12)],
      violas: [...rest(4), ...hold('A E F#m D', 'third', 3)],
      kick: [...rest(4), ...kit(KICK_FOUR, 60, 4)],
      snare: [...rest(7), ...kit(SNARE_FILL, 61)],
    }, 8),

    verse: fit('verse', {
      fiddle: VERSE,
      ...comp(VERSE_CHORDS),
      bass: line(VERSE_CHORDS, WALK, 2),
      violas: hold(VERSE_CHORDS, 'third', 3),
      kick: kit(KICK_SOFT, 60, 8),
      snare: [...kit(BACKBEAT, 62, 7), ...kit(SNARE_FILL, 61)],
      hat: kit(HAT, 68, 8),
      shaker: repeat(hits(HAT), 8),
    }, 8),

    verse2: fit('verse2', {
      fiddle: VERSE_UP,
      flute: [...rest(4), ...transpose(VERSE_UP, 12).slice(4 * BAR)],
      ...comp(VERSE_CHORDS),
      left: line(VERSE_CHORDS, OCTAVES, 2),
      bass: line(VERSE_CHORDS, DRIVE, 2),
      strings: line(VERSE_CHORDS, RUN, 3),
      violas: hold(VERSE_CHORDS, 'third', 3),
      horns: hold(VERSE_CHORDS, 0, 3),
      kick: kit(KICK_PUSH, 60, 8),
      snare: [...kit(BACKBEAT, 61, 7), ...kit(SNARE_FILL, 61)],
      hat: kit(HAT, 68, 8),
      crash: [...kit(ON_THE_ONE, 72), ...rest(7)],
    }, 8),

    lift: fit('lift', {
      violins: LIFT,
      fiddle: LIFT,
      ...comp(LIFT_CHORDS),
      left: line(LIFT_CHORDS, OCTAVES, 2),
      bass: line(LIFT_CHORDS, DRIVE, 2),
      cellosShort: line(LIFT_CHORDS, DRIVE, 2),
      horns: hold(LIFT_CHORDS, 0, 3),
      violas: hold(LIFT_CHORDS, 'third', 3),
      kick: kit(KICK_FOUR, 60, 4),
      rollSnare: [...kit(SNARE_8THS, 63, 2), ...kit(SNARE_16THS, 63, 2)],
      toms: [...rest(3), ...TOM_FILL],
      timpRoll: [...rest(2), midi('E3'), ...Array(2 * BAR - 1).fill('-')],
      swell: swellTo(4 * BAR, 4 * BAR),
    }, 4),

    chorus: fit('chorus', big(CHORUS_CHORDS, CHORUS, { ending: SNARE_FILL }), 8),
    chorus2: fit('chorus2', big(CHORUS_HOME, CHORUS_END, { full: true }), 8),

    // No drums. The ember cell, once; the fiddle answers with the walk home; a heartbeat under the end of it.
    ash: fit('ash', {
      box: [...transpose(EMBER, 12), ...rest(4)],
      boxTop: [...transpose(EMBER, 24), ...rest(4)],
      clarinet: [...rest(2), ...EMBER_UNDER, ...rest(4)],
      fiddle: [...rest(4), ...ANSWER],
      drone: hold(ASH_CHORDS, 0, 2),
      violas: hold(ASH_CHORDS, 'third', 3),
      violinsHigh: [...rest(4), ...hold('D E Bm E', 7, 4)],
      left: [...rest(4), ...line('D E Bm E', WALK, 2)],
      kick: [...rest(6), ...kit(KICK_HEART, 60, 2)],
      crash: [...kit(ON_THE_ONE, 72), ...rest(7)],
    }, 8),

    // The verse again, low, the kit coming back a piece at a time.
    verse3: fit('verse3', {
      lowTune: transpose(VERSE_UP, -12),
      lowBrass: transpose(VERSE_UP, -12),
      ...comp(VERSE_CHORDS),
      left: line(VERSE_CHORDS, OCTAVES, 2),
      bass: line(VERSE_CHORDS, DRIVE, 2),
      strings: line(VERSE_CHORDS, RUN, 3),
      violinsHigh: [...rest(4), ...hold('A D Bm E', 7, 4)],
      kick: kit(KICK_FOUR, 60, 8),
      hat: kit(HAT, 68, 8),
      snare: [...rest(4), ...kit(BACKBEAT, 61, 3), ...kit(SNARE_FILL, 61)],
    }, 8),

    // Everybody climbing, and one beat of nothing before the last chorus.
    build: fit('build', stopdown({
      trumpet: BUILD,
      violins: BUILD,
      flute: transpose(BUILD, 12),
      ...comp(BUILD_CHORDS),
      left: line(BUILD_CHORDS, OCTAVES, 2),
      bass: line(BUILD_CHORDS, DRIVE, 2),
      cellosShort: line(BUILD_CHORDS, DRIVE, 2),
      strings: line(BUILD_CHORDS, RUN, 3),
      horns: hold(BUILD_CHORDS, 0, 3),
      violas: hold(BUILD_CHORDS, 'third', 3),
      kick: kit(KICK_FOUR, 60, 4),
      rollSnare: [...kit(SNARE_8THS, 63, 2), ...kit(SNARE_16THS, 63, 2)],
      timpRoll: [midi('E3'), ...Array(2 * BAR - 1).fill('-'), midi('F#2'), ...Array(2 * BAR - 1).fill('-')],
      swell: swellTo(4 * BAR, 4 * BAR - 4),
    }, 4), 4),

    last: fit('last', big(LAST_CHORDS, transpose(CHORUS, 2), { full: true, low: true, ending: SNARE_FILL }), 8),
    last2: fit('last2', big(LAST_HOME, transpose(CHORUS_BIG, 2), { full: true, low: true, ending: SNARE_16THS }), 8),

    // The climb, quietly, twice. G, A, everybody climbing. The long chord; the short one.
    home: fit('home', {
      fiddle: [...HOME_FIDDLE, ...rest(6)],
      keys: [...rest(2), ...transpose(HOME_PIANO, 12), ...rest(4)],
      flute: [...rest(2), ...transpose(HOME_PIANO, 12), ...transpose(HOME_CLIMB, 12), midi('B5'), ...Array(13).fill('-'), '.', '.', midi('B5'), '-', ...silent(14)],
      trumpet: [...rest(4), ...HOME_CLIMB, midi('B5'), ...Array(13).fill('-'), '.', '.', midi('B4'), '-', ...silent(14)],
      violins: [...rest(4), ...HOME_CLIMB, midi('B5'), ...Array(13).fill('-'), '.', '.', midi('B4'), '-', ...silent(14)],
      ...Object.fromEntries(Object.entries(comp('E F# G#m E G A')).map(([name, track]) => [name, [...track, ...rest(2)]])),
      left: [...line('E F# G#m E', WALK, 2), ...line('G A', OCTAVES, 2), midi('B1'), ...silent(15), midi('B1'), ...silent(15)],
      bass: [...line('E F# G#m E', WALK, 2), ...line('G A', DRIVE, 2), midi('B2'), ...silent(15), midi('B2'), ...silent(15)],
      cellosShort: [...rest(4), ...line('G A', DRIVE, 2), ...rest(1), midi('B2'), ...silent(15)],
      violas: [...hold('E F# G#m E G A B', 'third', 3), midi('D#4'), '-', ...silent(14)],
      horns: [...rest(4), ...hold('G A B', 0, 3), midi('B3'), '-', ...silent(14)],
      hornsLow: [...rest(4), ...hold('G A B', 0, 2), midi('B2'), '-', ...silent(14)],
      choir: [...rest(4), ...hold('G A B', 7, 3), ...rest(1)],
      tuba: [...rest(4), ...lift(hold('G A B', 0, 1), 29), midi('B1'), '-', ...silent(14)],
      trombone: [...rest(4), ...hold('G A B', 7, 2), midi('F#3'), '-', ...silent(14)],
      bells: [...rest(6), ...line('B', BELLS, 5), ...rest(1)],
      timpRoll: [...rest(6), midi('B2'), ...Array(13).fill('-'), '.', '.', ...rest(1)],
      timpani: [...rest(4), ...lift(line('G A', ON_ONE, 2), 40), ...rest(1), midi('B2'), ...silent(15)],
      kick: [...kit(KICK_SOFT, 60, 4), ...kit(KICK_FOUR, 60, 2), ...kit(ON_THE_ONE, 60, 2)],
      hat: [...kit(HAT, 68, 4), ...rest(4)],
      rollSnare: [...rest(4), ...kit(SNARE_8THS, 63), ...kit(SNARE_16THS, 63), ...rest(2)],
      snare: [...rest(6), ...kit(ON_THE_ONE, 61, 2)],
      swell: [...swellTo(6 * BAR, 6 * BAR), ...rest(2)],
      crash: [...kit(ON_THE_ONE, 72), ...rest(5), ...kit(ON_THE_ONE, 72), ...rest(1)],
    }, 8),
  },

  order: ['intro', 'verse', 'verse2', 'lift', 'chorus', 'chorus2', 'ash', 'verse3', 'build', 'last', 'last2', 'home'],
};
