import { melody, hits, repeat, arpeggio, chordLine, sustained, transpose } from '../../audio/notation.js';
import { ORCHESTRA, BAR, tune, rest, timp, held, POUND, DIG, T_POUND, T_ROLL, TAIKO, FILL, BUILD_8THS, BUILD_16THS } from './parts/usurper.js';
import { scatter } from './parts/chapter7.js';
import { FESTIVAL_TUNE } from './festivalNightTheme.js';

// "I'd Like to Thank Myself" (draft, 27 November 2026; rebuilt 14 December):
// THE GRAND PRIZE's song, the midboss of chapter 7's second act: the blossom
// contest's gold cup, tall as Bramble, which woke up, found it liked being
// held up and clapped, and has awarded itself to itself every year since. A
// ham. Speaks in acceptance speeches. Cannot picture second place and is not
// nasty about it. A show band with teeth: trumpets, trombones, saxes, a
// plucked bass with low strings digging in under it, a tuba, piano on the
// off beats, a kit, and the crowd clapping. Swagger, not cheer.
//
// ITS MOTIF, THE FANFARE: ta-ta ta TAA, TAA, TAAA (5 5 5 1, 3, 5): two quick
// notes and a leap of a fourth, then straight up the chord and held, pleased
// with itself. In A flat: Eb Eb Eb Ab, C, Eb. It is planted in the contest's
// song as the judges' ta-da ("Scores on the Boards", contestTheme.js). It
// keeps starting again: bars 1, 5 and 7 of the tune are the fanfare, each
// from a higher step, and the tune never ends, it only arrives back at its
// own first bar by the long way round (the flat sixth, the flat seventh:
// E, G flat), so every time round it has won again.
// THE FANFARE IS MAJOR AND THE BAND IS NOT. That is the joke and the bite:
// the cup plays in A flat, and the band under it vamps in F minor, driving,
// so it is a fight and not a parade. The G flat at the end of the tune falls
// to F minor by a half step (the one borrowed chord). Eight bars:
// Fm Fm Db Eb, Db Eb E Gb.
//
// ITS THREE BARS, EACH IN A SHOWIER KEY. Each time its HP runs out it calls
// best of three, then five, then seven, and gets up. So the song comes to a
// great big finish, stops, and starts again a step higher: A flat (over F
// minor), B flat (over G minor), C (over A minor). A fight can jump to 'A2'
// and 'A3' as the bars go, and to 'D' for SUDDEN DEATH.
//
// THE CROWD has the festival's tune ("Everybody's Out",
// festivalNightTheme.js: the petal cell at a run, F# E C# B, a gap, A, and
// two knocks) on a flute, bells, plucked strings and clapping. It comes
// round once in each bar of the fight, and each time the crowd has moved:
//   B1  the cup drowns it: the fanfare barges into every hole, then over
//       the top of the lot
//   B2  they trade, two bars each
//   B3  the crowd's tune comes out on top, the saxes and the piano have
//       gone over to it, and it gets the one proper ending in the song
//       (G to C); the cup's fanfare can't get past its third note
//
//   intro   4 bars  0:00  a drum roll; the fanfare, alone; ta-da
//   A1     16 bars  0:06  ROUND ONE, A flat over F minor: the tune on
//                         trumpets and saxes; then trombones answering,
//                         bells, the low strings, the crowd clapping
//   B1      8 bars  0:30  THE CROWD, drowned
//   X1      2 bars  0:42  a great big finish. Applause. "Best of three."
//   A2     16 bars  0:45  ROUND TWO, B flat over G minor, a piccolo on top
//   B2      8 bars  1:09  THE CROWD and the cup, trading
//   L       8 bars  1:21  THE LAP OF HONOUR, G minor: a winner's march gone
//                         wrong; a wheel of 16ths going round and round over
//                         a bass walking down, the fanfare poking in
//   C      12 bars  1:33  THE SPEECH: no drums, no bass. The fanfare slow
//                         and sincere in G minor, one sax and a piano.
//                         Somebody claps too early
//   X2      2 bars  1:51  three false starts, climbing. "Five. Seven."
//   A3     16 bars  1:54  ROUND THREE, C over A minor: everything, a choir,
//                         timpani
//   B3      8 bars  2:18  THE CROWD, on top
//   D      16 bars  2:30  SUDDEN DEATH, C minor ("I've just decided"): the
//                         fanfare in the minor over pounding low strings;
//                         then the podium, three steps swapping places while
//                         the fanfare climbs down them
//   H       4 bars  2:54  the long way round, E and G flat, and round one
//
// 4/4 at 160 (one step a 16th; a bar is 1.5 s). The intro plays once; then
// it loops from A1, 116 bars, 2m54s (3m00s with the intro).

const NAME = "I'd Like to Thank Myself";
const tight = (name, section, bars) => {
  for (const [track, steps] of Object.entries(section)) {
    if (steps.length !== bars * BAR) throw new Error(`${NAME} ${name}: '${track}' is ${steps.length} steps, not ${bars} bars`);
  }
  return section;
};
const slow = (text) => melody(text, 4);      // each token a quarter note
const once = (pattern, bars) => [...pattern, ...Array(bars * BAR - pattern.length).fill('.')];
const beat = (pattern, bars) => repeat(pattern, bars);
const up = (steps, semitones) => transpose(steps, semitones);
// A line kept under a seat's top note (anything over it goes down an octave), or over its lowest.
const cap = (steps, top) => steps.map((n) => (typeof n === 'number' && n > top ? n - 12 : n));
const floorAt = (steps, low) => steps.map((n) => (typeof n === 'number' && n < low ? n + 12 : n));
// Only the listed bars of a track; the rest silent.
const only = (track, bars) => track.map((n, i) => (bars.includes(Math.floor(i / BAR)) ? n : '.'));
const crashes = (bars, every) => Array.from({ length: bars / every }, () => once(hits('x'), every)).flat();
// The cymbal swell is loudest 3.18 s in: 34 steps at 160.
const SWELL_STEPS = 34;
const swellInto = (bars) => [...Array(bars * BAR - SWELL_STEPS).fill('.'), ...held(60, SWELL_STEPS)];
// Chords moved up with the tune: 'Fm Db' up 2 is 'Gm Eb'.
const KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const SHARPS = { 'C#': 'Db', 'D#': 'Eb', 'F#': 'Gb', 'G#': 'Ab', 'A#': 'Bb' };
const lift = (chords, semitones) => chords.split(/\s+/).filter(Boolean).map((c) => {
  const minor = c.endsWith('m');
  const root = minor ? c.slice(0, -1) : c;
  return KEYS[(KEYS.indexOf(SHARPS[root] ?? root) + semitones + 12) % 12] + (minor ? 'm' : '');
}).join(' ');
const twice = (chords) => `${chords} ${chords}`;

// --- Harmony, a bar each ---
const TUNE_CHORDS = 'Fm Fm Db Eb Db Eb E Gb';
// The festival's tune (in A), led from its minor side.
const CROWD_CHORDS = 'F#m D A E F#m D E F#m';
const LAP_CHORDS = 'Gm F Eb D';
const SPEECH_CHORDS = 'Gm Gm Eb Eb Bb Bb F F Cm Cm D D';
const DEATH_CHORDS = 'Cm Cm Ab Ab Fm Fm G G';
const PODIUM_CHORDS = 'Cm Cm Bb Bb Ab Ab G G';
const D_CHORDS = `${DEATH_CHORDS} ${PODIUM_CHORDS}`;
const HOME_CHORDS = 'E E Gb Gb';

// --- THE TUNE (8 bars, A flat over F minor, one token an 8th): bars 1, 5 and 7 are the fanfare ---
const TUNE = tune(`
  Eb4/Eb4 Eb4 Ab4 - C5 - Eb5 - | - - F5 Eb5 C5 - Ab4 C5 | Db5 - - F5 - Eb5 Db5 - | Eb5 - - Bb4 - - . . |
  Ab4/Ab4 Ab4 Db5 - F5 - Ab5 - | - - Bb5 Ab5 G5 - Eb5 G5 | B4/B4 B4 E5 - G#5 - B5 - | Bb5 - - - Db6 - - . |
`);
// The trombones answering where the tune takes its bow: ta-ta ta TAA.
const ANSWER = tune(`
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . Bb3/Bb3 Bb3 Eb4 - |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . Db4/Db4 Db4 Gb4 - |
`);

// --- THE CROWD: the festival's tune (A major as written; moved to each round's key) ---
const CROWD = tune(FESTIVAL_TUNE);
// B1 (A flat): the cup barging into the holes, then over the top of the lot.
const UPSTAGE = tune(`
  . . . . . . . . | . . . . . Eb4/Eb4 Eb4 Ab4 | - - . . . . . . | . . . . . Eb4/Eb4 Eb4 Ab4 |
  - C5 - Eb5 - - - . | Ab4/Ab4 Ab4 Db5 - F5 - Ab5 - | Bb4/Bb4 Bb4 Eb5 - G5 - Bb5 - | C6 - - - - - - . |
`);
// B3 (C): the cup can't get past its third note.
const CUT_OFF = tune(`
  . . . . . . . . | . . . . . C4/C4 C4 . | . . . . . . . . | . . . . . D4/D4 D4 . |
  . . . . . . . . | . . . . . C4/C4 C4 . | . . . . . D4/D4 D4 . | . . . . . . . . |
`);

// --- THE LAP OF HONOUR (G minor): a wheel of 16ths on each chord, going round ---
const WHEEL = [0, 'third', 7, 'third', 0, 'third', 7, 12, 11, 12, 7, 'third', 2, 'third', 0, -5];
// The fanfare poking in, and getting all the way out on the last bar.
const POKES = tune(`
  . . . . . . . . | . . . . C5/C5 C5 F5 - | . . . . . . . . | . . . . A4/A4 A4 D5 - |
  . . . . . . . . | . . . . C5/C5 C5 F5 - | . . . . Bb4/Bb4 Bb4 Eb5 - | A4/A4 A4 D5 - F#5 - A5 - |
`);

// --- THE SPEECH (12 bars, G minor, one token a quarter note): the fanfare, slow and sincere ---
const SPEECH = slow(`
  D4 D4 G4 - | Bb4 - D5 - | Eb5 - - D5 | Bb4 - G4 - | F4 F4 Bb4 - | D5 - F5 - |
  F5 - - C5 | A4 - - - | Eb5 - D5 C5 | G4 - - - | D5 - - - | F#4 - - . |
`);

// --- Three false starts, climbing (2 bars) ---
const FALSE_STARTS = tune('G4/G4 G4 . . B4/B4 B4 . . | D5/D5 D5 . . G5 - - .');

// --- SUDDEN DEATH (C minor): the fanfare in the minor ---
const DEATH = tune(`
  G4/G4 G4 C5 - Eb5 - G5 - | - - Eb5 G5 C6 - - - | Ab5 - Ab5 G5 F5 - Ab5 - | G5 - - - Eb5 - C5 - |
  F4/F4 F4 Ab4 - C5 - F5 - | Ab5 - - F5 - - C5 - | D5 - G5 - B5 - D6 - | - - - - G5 - - . |
`);
// The podium: the fanfare's head climbing down a step at a time, and getting up again.
const HEADS = tune(`
  G4/G4 G4 C5 - - - . . | . . . . . . . . | F4/F4 F4 Bb4 - - - . . | . . . . . . . . |
  Eb4/Eb4 Eb4 Ab4 - - - . . | . . . . . . . . | D4/D4 D4 G4 - B4 - D5 - | G5 - - - - - - . |
`);
// Three steps swapping places (16ths: first, second, third; third, first, second; and so on).
const STEPS = [0, 'third', 7, 7, 0, 'third', 'third', 7, 12, 12, 7, 'third', 0, 'third', 7, 12];

// --- Home (4 bars): the fanfare on E, on G flat, and the fifth of A flat held ---
const HOME = tune(`
  B4/B4 B4 E5 - G#5 - B5 - | - - - - - - - - | Db5/Db5 Db5 Gb5 - Bb5 - Db6 - | - - - - Eb6 - - . |
`);

// --- The band, a bar each ---
// THE VAMP: the plucked bass, strutting in 16ths (root, octave, third, fifth, the flat seventh).
const VAMP = [0, '.', 0, 12, '.', 0, 'third', '.', 7, '.', 7, 12, '.', 10, 7, 'third'];
// A marching bass in 8ths (root, fifth) for the lap.
const MARCH = [0, '.', 7, '.', 0, '.', 7, '.', 0, '.', 7, '.', 0, '.', 12, '.'];
// The tuba: two to a bar, and four.
const TWO = [0, '-', '-', '.', '.', '.', '.', '.', 7, '-', '-', '.', '.', '.', '.', '.'];
const FOUR = [0, '-', '.', '.', 0, '-', '.', '.', 7, '-', '.', '.', 7, '-', '.', '.'];
// Off-beat piano stabs, and the saxes punching three, three and two.
const stab = (note) => ['.', '.', note, '.', '.', '.', note, '.', '.', '.', note, '.', '.', '.', note, '.'];
const punch = (note) => [note, '.', '.', '.', '.', '.', note, '.', '.', '.', '.', '.', note, '.', note, '.'];
const ROOTS = [0, '-', '-', '-', '-', '-', '-', '-', 0, '-', '-', '-', '-', '-', '-', '-'];
const BROKEN = [0, '-', '-', '-', 7, '-', '-', '-', 'tenth', '-', '-', '-', 7, '-', '-', '-'];
const KICK_FOUR = hits('x...x... x...x...');
const KICK_TWO = hits('x....... x.......');
const BACKBEAT = hits('....x..x ....x...');
const HATS = hits('x.xxx.xx x.xxx.xx');
const RIDE = hits('x...x.x. x...x.x.');
const CLAP = hits('....x... ....x...');
const APPLAUSE = hits('....x... x.x.xxxx');     // the crowd, as the tune holds its last note
const DRUMMED = hits('x.xxx.xx x.xxxxxx');      // a parade snare
const snares = (bars) => [...beat(BACKBEAT, bars - 1), ...FILL];
const tubaLine = (chords, pattern) => floorAt(chordLine(chords, pattern, 1), 29);

// The band under `chords` (a bar each): plucked bass on the vamp, the low
// strings digging in, tuba, piano, saxes, kit.
function band(chords, { four = false } = {}) {
  const bars = chords.split(/\s+/).filter(Boolean).length;
  return {
    bass: chordLine(chords, VAMP, 2),
    drive: chordLine(chords, POUND, 2),
    tuba: tubaLine(chords, four ? FOUR : TWO),
    keys: chordLine(chords, stab(12), 3),
    keysTop: chordLine(chords, stab(19), 3),
    reeds: chordLine(chords, punch('tenth'), 3),
    kick: beat(KICK_FOUR, bars),
    snare: bars % 8 ? beat(BACKBEAT, bars) : Array.from({ length: bars / 8 }, () => snares(8)).flat(),
    hats: beat(HATS, bars),
  };
}

// One round of the tune (16 bars), `semitones` above A flat. `show` is how
// much band: 1, 2 or 3.
function round(semitones, show) {
  const chords = lift(TUNE_CHORDS, semitones);
  const both = twice(chords);
  const line = up(TUNE, semitones);
  const answer = up(ANSWER, semitones);
  const all = band(both, { four: show === 3 });
  const section = {
    trumpets: [...line, ...line],
    sax: up([...line, ...line], -12),
    bones: show >= 2 ? [...answer, ...answer] : [...rest(8), ...answer],
    ...all,
    drive: show >= 2 ? all.drive : [...rest(8), ...all.drive.slice(8 * BAR)],
    bells: [...rest(8), ...up(line, 12)],
    claps: [...rest(7), ...APPLAUSE, ...beat(CLAP, 7), ...APPLAUSE],
    crash: crashes(16, show === 3 ? 2 : 8),
  };
  if (show >= 2) {
    section.piccolo = cap(up([...line, ...line], 12), 96);
    section.ride = beat(RIDE, 16);
    section.claps = [...beat(CLAP, 7), ...APPLAUSE, ...beat(CLAP, 7), ...APPLAUSE];
  }
  if (show === 3) {
    section.choir = sustained(both, BAR, 1, 4);
    section.timpani = timp(both, T_POUND);
    section.bells = up([...line, ...line], 12);
    section.flute = cap(up([...line, ...line], 12), 93);
    section.swell = [...rest(8), ...swellInto(8)];
  }
  return tight(`A${show}`, section, 16);
}

// The crowd's tune in a round's key (`semitones` from A major), on its own seats.
function crowd(semitones) {
  const line = up(CROWD, semitones);
  return { flute: line, bells: up(line, 12), pizz: up(line, -12) };
}

export const GRAND_PRIZE_THEME = {
  title: NAME,
  bpm: 160,
  stepsPerBeat: 4,
  volume: 1.05,

  instruments: {
    trumpets: { ...ORCHESTRA.trumpets, volume: 0.36 },
    bones: { ...ORCHESTRA.trombones, volume: 0.36, release: 0.12 },
    sax: { sample: 'sax', volume: 0.3, attack: 0.01, release: 0.15, reverb: 0.3, pan: -0.2, humanize: { time: 0.006, volume: 0.08 } },
    reeds: { sample: 'sax', volume: 0.2, release: 0.06, reverb: 0.25, pan: 0.2, humanize: { time: 0.005, volume: 0.12 } },
    keys: { sample: 'grandPiano', volume: 0.24, release: 0.08, reverb: 0.25, pan: 0.15, humanize: { time: 0.005, volume: 0.12 } },
    keysTop: { sample: 'grandPiano', volume: 0.2, release: 0.08, reverb: 0.25, pan: 0.15, humanize: { time: 0.005, volume: 0.12 } },
    bells: { sample: 'glock', volume: 0.14, ring: true, reverb: 0.45, pan: 0.3 },
    piccolo: { sample: 'piccolo', volume: 0.1, attack: 0.02, release: 0.2, reverb: 0.4, pan: 0.3 },
    flute: { sample: 'flute', volume: 0.2, attack: 0.02, release: 0.25, reverb: 0.4, pan: 0.25, humanize: { time: 0.006, volume: 0.08 } },
    pizz: { sample: 'violinsPizz', volume: 0.26, ring: true, reverb: 0.3, pan: -0.25, humanize: { time: 0.005, volume: 0.15 } },
    choir: { sample: 'choir', volume: 0.22, attack: 0.2, release: 0.7, reverb: 0.55 },
    bass: { sample: 'bassPizz', volume: 0.5, ring: true, reverb: 0.2, humanize: { time: 0.005, volume: 0.1 } },
    tuba: { ...ORCHESTRA.tuba, volume: 0.42, release: 0.12 },
    timpani: { ...ORCHESTRA.timpani, volume: 0.5 },
    kick: { sample: 'concertBassDrum', drum: 'sample', volume: 0.42, ring: true, reverb: 0.2 },
    snare: { ...ORCHESTRA.snare, volume: 0.34 },
    roll: { ...ORCHESTRA.roll, volume: 0.2 },
    hats: { sample: 'hatClosed', drum: 'sample', volume: 0.13, ring: true, reverb: 0.15, pan: 0.2, humanize: { time: 0.004, volume: 0.3 } },
    ride: { sample: 'ride', drum: 'sample', volume: 0.1, ring: true, reverb: 0.25, pan: -0.2, humanize: { time: 0.004, volume: 0.2 } },
    claps: { sample: 'claps', drum: 'sample', volume: 0.3, ring: true, reverb: 0.4, humanize: { time: 0.008, volume: 0.2 } },
    crash: { ...ORCHESTRA.crash, volume: 0.28 },
    swell: { ...ORCHESTRA.swell, volume: 0.4 },
    // The band's low strings, digging in under the plucked bass.
    drive: { ...ORCHESTRA.pound, volume: 0.22 },
    // The speech.
    speech: { sample: 'sax', volume: 0.18, attack: 0.08, release: 0.6, reverb: 0.55, pan: -0.1, muffle: 2600, humanize: { time: 0.014, volume: 0.1 } },
    softKeys: { sample: 'grandPiano', volume: 0.13, ring: true, reverb: 0.5, pan: 0.1, muffle: 2200, humanize: { time: 0.012, volume: 0.15 } },
    hornsSoft: { sample: 'hornsSoft', volume: 0.13, attack: 0.3, release: 0.8, reverb: 0.5 },
    oneClap: { sample: 'claps', drum: 'sample', volume: 0.07, ring: true, reverb: 0.5, pan: 0.35 },
    glass: { sample: 'glass', volume: 0.14, ring: true, reverb: 0.7, pan: 0.3, echo: { time: 0.5, feedback: 0.3, mix: 0.3 } },
    // Sudden death: the orchestra's low strings and drums come in under the band.
    pound: { ...ORCHESTRA.pound, volume: 0.34 },
    basses: { ...ORCHESTRA.basses, volume: 0.46 },
    taiko: { ...ORCHESTRA.taiko, volume: 0.48 },
    impact: { ...ORCHESTRA.impact, volume: 0.55 },
    gong: { ...ORCHESTRA.gong, volume: 0.4 },
  },

  sections: {
    // A drum roll; the fanfare, alone; ta-da.
    intro: tight('intro', {
      roll: [...BUILD_8THS, ...BUILD_16THS, ...rest(2)],
      timpani: [...timp('Eb Eb', T_ROLL), ...timp('Ab', [0, ...Array(15).fill('.')]), ...timp('Ab', [0, '.', '.', '.', '.', '.', '.', '.', -5, '.', -5, '.', 0, '.', '.', '.'])],
      trumpets: [...rest(2), ...TUNE.slice(0, BAR), ...tune('Ab5 - - - . . . .')],
      bones: [...rest(2), ...up(TUNE.slice(0, BAR), -12), ...tune('Eb4 - - - . . . .')],
      sax: [...rest(2), ...up(TUNE.slice(0, BAR), -12), ...tune('C5 - - - . . . .')],
      tuba: [...rest(3), ...tune('Ab1 - - - . . . .')],
      crash: [...rest(3), ...once(hits('x'), 1)],
      kick: [...rest(3), ...once(hits('x'), 1)],
      claps: [...rest(3), ...hits('....x.x.x.xxxxxx')],
    }, 4),

    A1: round(0, 1),

    // THE CROWD, drowned: the festival's tune and clapping; the cup barges
    // into every hole, then plays over the top of the lot.
    B1: (() => {
      const chords = lift(CROWD_CHORDS, -1);
      const all = band(chords);
      return tight('B1', {
        ...crowd(-1),
        trumpets: UPSTAGE,
        bones: up(UPSTAGE, -12),
        sax: only(up(UPSTAGE, -12), [4, 5, 6, 7]),
        bass: all.bass,
        tuba: only(all.tuba, [4, 5, 6, 7]),
        drive: only(all.drive, [4, 5, 6, 7]),
        keys: only(all.keys, [4, 5, 6, 7]),
        keysTop: only(all.keysTop, [4, 5, 6, 7]),
        kick: [...beat(KICK_TWO, 4), ...beat(KICK_FOUR, 4)],
        snare: [...rest(4), ...beat(BACKBEAT, 3), ...FILL],
        hats: all.hats,
        claps: beat(CLAP, 8),
        crash: [...rest(4), ...once(hits('x'), 4)],
        swell: swellInto(8),
      }, 8);
    })(),

    // A great big finish. Applause. A drum roll: best of three.
    X1: tight('X1', {
      trumpets: tune('Ab5 - . . . . . . | . . . . . . . .'),
      bones: tune('Eb4 - . . . . . . | . . . . . . . .'),
      sax: tune('C5 - . . . . . . | . . . . . . . .'),
      tuba: tune('Ab1 - . . . . . . | . . . . . . . .'),
      bells: tune('Ab6 - . . . . . . | . . . . . . . .'),
      crash: once(hits('x'), 2),
      kick: once(hits('x'), 2),
      claps: hits('....x.x.x.x.x.x. x.x..x..x.......'),
      roll: [...rest(1), ...hits('........xxxxxxxx')],
      timpani: [...timp('Ab', [0, ...Array(15).fill('.')]), ...timp('F', ['.', '.', '.', '.', '.', '.', '.', '.', 0, 0, 0, 0, 0, 0, 0, 0])],
    }, 2),

    A2: round(2, 2),

    // THE CROWD and the cup, trading: two bars of the festival's tune, two
    // of the cup's, two more, and the cup's last two (the long way round).
    B2: (() => {
      const chords = 'Gm Eb Gm Gm Gm Eb Gb Ab';
      const theirs = [0, 1, 4, 5];
      const its = [2, 3, 6, 7];
      const all = band(chords);
      const people = crowd(1);
      const line = up(TUNE, 2);
      const cup = [...rest(2), ...line.slice(0, 2 * BAR), ...rest(2), ...line.slice(6 * BAR)];
      return tight('B2', {
        flute: only(people.flute, theirs),
        bells: only(people.bells, theirs),
        pizz: only(people.pizz, theirs),
        claps: [...beat(CLAP, 2), ...rest(2), ...beat(CLAP, 2), ...rest(1), ...APPLAUSE],
        trumpets: cup,
        sax: up(cup, -12),
        bones: up(cup, -12),
        piccolo: cap(only(up(cup, 12), [6, 7]), 96),
        bass: all.bass,
        tuba: only(all.tuba, its),
        drive: only(all.drive, its),
        keys: only(all.keys, its),
        keysTop: only(all.keysTop, its),
        reeds: only(all.reeds, its),
        kick: [...beat(KICK_TWO, 2), ...beat(KICK_FOUR, 2), ...beat(KICK_TWO, 2), ...beat(KICK_FOUR, 2)],
        snare: [...rest(2), ...beat(BACKBEAT, 2), ...rest(2), ...BACKBEAT, ...FILL],
        hats: all.hats,
        crash: [...rest(2), ...once(hits('x'), 4), ...once(hits('x'), 2)],
      }, 8);
    })(),

    // THE LAP OF HONOUR, G minor: a winner's march gone wrong. A wheel of
    // 16ths going round and round over a bass walking down; the fanfare
    // poking in, and out at last on the D.
    L: (() => {
      const chords = twice(LAP_CHORDS);
      const wheel = chordLine(chords, WHEEL, 4);
      return tight('L', {
        sax: wheel,
        keys: wheel,
        flute: [...rest(4), ...up(wheel, 12).slice(4 * BAR)],
        piccolo: [...rest(4), ...up(wheel, 12).slice(4 * BAR)],
        trumpets: POKES,
        bones: up(POKES, -12),
        bass: chordLine(chords, MARCH, 2),
        drive: [...rest(4), ...chordLine(LAP_CHORDS, POUND, 2)],
        tuba: tubaLine(chords, TWO),
        roll: beat(DRUMMED, 8),
        kick: beat(KICK_FOUR, 8),
        snare: [...rest(7), ...FILL],
        claps: beat(CLAP, 8),
        crash: crashes(8, 4),
        timpani: [...rest(7), ...timp('D', T_ROLL)],
      }, 8);
    })(),

    // THE SPEECH: no drums, no bass. The fanfare slow and sincere, one sax
    // and a piano. Somebody claps too early, and stops.
    C: tight('C', {
      speech: SPEECH,
      softKeys: chordLine(SPEECH_CHORDS, BROKEN, 3),
      hornsSoft: [...rest(4), ...sustained('Bb Bb F F Cm Cm D D', BAR, 0, 3)],
      glass: scatter(12, BAR, [[3, 8, 'G5'], [7, 8, 'A5'], [11, 0, 'F#5']]),
      oneClap: [...rest(7), ...hits('........x...x...'), ...hits('x...............'), ...rest(3)],
    }, 12),

    // Three false starts, climbing: five; seven.
    X2: tight('X2', {
      trumpets: FALSE_STARTS,
      bones: up(FALSE_STARTS, -12),
      sax: up(FALSE_STARTS, -12),
      roll: [...BUILD_8THS, ...BUILD_16THS],
      timpani: [...rest(1), ...timp('G', T_ROLL)],
      tuba: [...rest(1), ...tune('. . . . G1 - - .')],
      swell: held(60, 2 * BAR),
    }, 2),

    A3: round(4, 3),

    // THE CROWD, on top: the festival's tune on everything that isn't
    // brass (the saxes and the piano have gone over), the one proper ending
    // in the song, and the cup's fanfare cut off at its third note.
    B3: (() => {
      const chords = 'Am F C G Am F G C';
      const all = band(chords, { four: true });
      const people = crowd(3);
      const stop = (track) => track.map((n, i) => (i >= 7 * BAR + 8 ? '.' : n));
      return tight('B3', {
        flute: people.flute,
        piccolo: cap(people.bells, 96),
        bells: people.bells,
        pizz: people.pizz,
        sax: people.pizz,
        keys: people.pizz,
        keysTop: people.flute,
        choir: stop(sustained(chords, BAR, 1, 4)),
        trumpets: up(CUT_OFF, 12),
        bones: CUT_OFF,
        bass: stop(all.bass),
        drive: stop(all.drive),
        tuba: stop(all.tuba),
        kick: stop(all.kick),
        snare: [...beat(BACKBEAT, 7), ...hits('....x...xxxxxxxx')],
        hats: stop(all.hats),
        claps: [...beat(hits('....x.......x.x.'), 7), ...hits('....x...........')],
        timpani: [...stop(timp(chords, T_POUND)).slice(0, 7 * BAR), ...timp('C', [0, '.', '.', '.', '.', '.', '.', '.', -5, -5, -5, -5, -5, -5, -5, -5])],
        crash: crashes(8, 4),
      }, 8);
    })(),

    // SUDDEN DEATH, C minor: the fanfare in the minor over pounding low
    // strings; then the podium, three steps swapping places.
    D: tight('D', {
      gong: [...once(hits('x'), 8), ...once(hits('x'), 8)],
      impact: [...once(hits('x'), 8), ...once(hits('x'), 2), ...once(hits('x'), 2), ...once(hits('x'), 2), ...once(hits('x'), 2)],
      trumpets: [...DEATH, ...HEADS],
      sax: up([...DEATH, ...HEADS], -12),
      bones: [...up(DEATH, -12), ...up(HEADS, -12)],
      piccolo: [...rest(8), ...cap(arpeggio(PODIUM_CHORDS, BAR, 6, STEPS), 96)],
      bells: [...up(DEATH, 12), ...arpeggio(PODIUM_CHORDS, BAR, 5, STEPS)],
      pizz: [...arpeggio(DEATH_CHORDS, BAR, 4, STEPS), ...arpeggio(PODIUM_CHORDS, BAR, 4, STEPS)],
      choir: sustained(D_CHORDS, BAR, 1, 3),
      tuba: tubaLine(D_CHORDS, ROOTS),
      bass: chordLine(D_CHORDS, VAMP, 2),
      pound: chordLine(D_CHORDS, POUND, 2),
      basses: chordLine(D_CHORDS, DIG, 1).map((n) => (typeof n === 'number' && n < 28 ? n + 12 : n)),
      timpani: timp(D_CHORDS, T_POUND),
      taiko: beat(TAIKO, 16),
      kick: beat(KICK_FOUR, 16),
      snare: [...snares(8), ...snares(8)],
      hats: beat(HATS, 16),
      claps: [...rest(8), ...beat(CLAP, 7), ...APPLAUSE],
      crash: crashes(16, 4),
    }, 16),

    // The long way round: E, G flat, and home (to F minor, and round one).
    H: (() => {
      const all = band(HOME_CHORDS, { four: true });
      return tight('H', {
        trumpets: HOME,
        sax: up(HOME, -12),
        bones: cap(up(HOME, -12), 70),
        bells: up(HOME, 12),
        ...all,
        snare: [...beat(BACKBEAT, 3), ...FILL],
        choir: sustained(HOME_CHORDS, BAR, 1, 4),
        timpani: [...timp('E E Gb', T_POUND), ...timp('Eb', T_ROLL)],
        claps: beat(CLAP, 4),
        crash: crashes(4, 2),
        swell: swellInto(4),
      }, 4);
    })(),
  },

  order: ['intro', 'A1', 'B1', 'X1', 'A2', 'B2', 'L', 'C', 'X2', 'A3', 'B3', 'D', 'H'],
  loopFrom: 1,
};
