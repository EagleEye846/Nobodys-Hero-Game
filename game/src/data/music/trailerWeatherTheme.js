import { melody, chordLine, sustained, arpeggio, transpose, hits, repeat, midi } from '../../audio/notation.js';

// "The Weather Side" (draft title): the song for the second Chapter 5
// trailer (tools/trailer5b.html), 27 November 2026. It replaces "All Her
// Tides" (trailerTideBTheme.js, a reel: too cheerful), which is kept, and
// backed up in notes/music-backup-2026-11-26/. The first trailer's song
// ("Hold the Tide", trailerTideTheme.js) is untouched.
//
// Minor, brooding, then huge: built the way "First to Fall"
// (trailerFirstTheme.js) was, but at sea. A real orchestra and choir
// (recordings from assets/audio/samples/, not synths), the real sea
// (seaWaves), real wind (windGust), a sail cracking (sailSnap) and a ship's
// timbers creaking (shipTimbers).
//
// THE THEME is slow and broad, in D minor, on the chapter's own tunes
// (parts/chapter5.js): the coast cell (A D D E) stretched out, falling back
// (F, E D), climbing the second time (F, G A), and HADDOCK'S MOTIF in the
// minor (F E D, down to A) over the dominant to send it round:
//     A - D - - - D E | F - - - - - E D | G - - - - - F E | E - - - - - - -
//     A - D - - - D E | F - - - - - G A | Bb - A - G - E - | F - E - D - A -
// Chords, one a bar: D minor, B flat, G minor, A; D minor, B flat, C, A.
// In the hush the crew of the ghost ship sing the last line of their own
// shanty, "Port Tomorrow" (parts/ghostShip.js), the way they always do: it
// stops a semitone short of home. The finale lands the note for them.
//
// 160 BPM, a step is a 16th, a bar is 1.5 seconds. 43.5 bars, about 65
// seconds:
//
//   open      8 bars  0:00  a black screen and one low note. A plucked
//                           "pop" as each of the three steps out of the dark
//                           (D, then F, then A: the chord, a note a person),
//                           a few plucked notes of the coast cell between;
//                           then ONE HIT for the name, a roll...
//   surge     4 bars  0:12  ...and it launches: the theme's second half on
//                           the strings, horns and choir over driving
//                           basses and drums
//   turn      4 bars  0:18  one gust and a low hit. Then the cell creeps up
//                           through the low brass, a step a bar, the drums
//                           rolling tighter... and stops
//   (two beats of dead silence: `gaps`)
//   drop      8 bars  0:24  THE DROP: a wave, a gong, a BRAAAM; the theme
//                           on all the brass with the choir singing it,
//                           the strings racing under it, war drums
//   hush      4 bars  0:36  one deep hit, then only the sea, a ship's bell
//                           and timbers, and the crew: "Port tomorrow..."
//   (two beats of dead silence)
//   finale    8 bars  0:42  up a step: everything, faster drums; it stops dead
//   (two beats of dead silence)
//   title   2.5 bars  0:54  ONE HIT, and another a bar later
//   tag       5 bars  0:58  the sea, quietly, under the last words; two
//                           notes; a full stop
//
// tools/trailer5b.html cuts its shots on these bars. The only synths are a
// kick and a sub-boom under the big hits, for punch.

const BAR = 16;
const HALF = 8;
const rest = (bars) => Array(Math.round(bars * BAR)).fill('.');
const held = (note, steps) => [typeof note === 'number' ? note : midi(note), ...Array(steps - 1).fill('-')];
const tune = (text) => melody(text, 2); // each token an 8th note
const run = (text) => melody(text, 1);  // each token a 16th
const silent = (steps) => Array(steps).fill('.');
// Any note above `top` dropped an octave: for an instrument whose real
// recordings stop there, so nothing plays stretched far off its own note.
const fold = (steps, top) => steps.map((n) => (typeof n === 'number' && n > top ? n - 12 : n));
// The last `steps` of every track in a section cut dead.
const cutEnd = (section, steps) => Object.fromEntries(Object.entries(section).map(([track, notes]) => [track, [...notes.slice(0, notes.length - steps), ...silent(steps)]]));

// --- The theme, in D minor. (Chords are written a half bar each, so every
// bar's chord is there twice.) ---
const THEME_A = 'A4 - D5 - - - D5 E5 | F5 - - - - - E5 D5 | G5 - - - - - F5 E5 | E5 - - - - - - - |';
const THEME_B = 'A4 - D5 - - - D5 E5 | F5 - - - - - G5 A5 | Bb5 - A5 - G5 - E5 - | F5 - E5 - D5 - A4 - |';
// For the finale: the last bar hammered out in four, and then nothing.
const THEME_B_STOP = 'A4 - D5 - - - D5 E5 | F5 - - - - - G5 A5 | Bb5 - A5 - G5 - E5 - | F5 E5 D5 A4 . . . . |';
const HOOK = tune(`${THEME_A} ${THEME_B}`);
const HOOK_STOP = tune(`${THEME_A} ${THEME_B_STOP}`);
const A_CHORDS = 'Dm Dm Bb Bb Gm Gm A A';
const B_CHORDS = 'Dm Dm Bb Bb C C A A';
const CHORDS = `${A_CHORDS} ${B_CHORDS}`;
// The drop's first bar is the BRAAAM's: the stabs come in after it.
const CHORDS_AFTER_ONE = CHORDS.split(' ').slice(2).join(' ');

// --- The turn: the cell creeping up a step a bar through the low brass
// (D minor, E flat, then the A that waits). ---
const CREEP = tune('A2 D3 D3 E3 F3 - E3 D3 | Bb2 Eb3 Eb3 F3 Gb3 - F3 Eb3 | A2 A2 A2 A2 . . . . |');
const TRUMPET_CALL = tune('. . . . . . . . | Bb4 Eb5 Eb5 F5 Gb5 - F5 Eb5 | E5 E5 E5 E5 . . . . |');
const RUN_UP = run('A5 B5 C#6 D6 E6 F6 G6 A6 . . . . . . . .');

// --- The hush: the last line of "Port Tomorrow" the way the ghosts know
// it (in D here; the section is played a step up). It stops on the C sharp. ---
const NO_PORT = tune('. . . . D4 - - D4 | E4 - F4 - - E4 D4 - | C4 - E4 - C#4 - - - | - - . . . . . . |');

// --- The title: the cell once more, on a music box; two notes for the tag. ---
const TITLE_BOX = tune('. . . . . . . . | A4 D5 D5 E5 F5 - - - | . . . . ');
const TAG_BOX = tune('A4 - - - D5 - - - ');

// --- Patterns, as semitones above each chord's root, one per half bar. ---
// The bright band: the bass on the beat, the fifth between (oom-pah).
const BOUNCE = [0, '.', '.', '.', 7, '.', '.', '.'];
const OFFBEAT = ['.', '.', 12, '.', '.', '.', 12, '.'];
const OFFBEAT_3 = ['.', '.', 'tenth', '.', '.', '.', 'tenth', '.'];
const OFFBEAT_5 = ['.', '.', 19, '.', '.', '.', 19, '.'];
const HARP_UP = [0, 7, 12, 'tenth', 19, 'tenth', 12, 7];
// The storm: driving 8ths and 16ths.
const DRIVE = [0, '.', 0, 12, '.', 0, 12, 7];
const DIG = [0, '.', '.', 0, '.', '.', 0, 0];
const RACE = [0, 7, 12, 'third', 12, 7, 'tenth', 7];
const RACE_UP = [12, 'tenth', 19, 24, 19, 'tenth', 12, 7];
const PEDAL_8 = [0, '.', 0, '.', 0, '.', 0, '.'];
const PEDAL_16 = Array(8).fill(0);
const HAMMER = [12, '.', '.', 12, '.', '.', 19, '.'];
// The whole brass on the 3-3-2.
const STAB = [0, '.', '.', 0, '.', '.', 0, '.'];
const STAB_5 = [7, '.', '.', 7, '.', '.', 7, '.'];

// --- Timpani: every chord's root lands between F2 and E3, where the real
// drums are tuned. -5 is the fifth below. ---
const timpRoot = (chord) => 41 + ((midi(`${chord.replace(/m$/, '')}4`) % 12) - 5 + 12) % 12;
const timp = (chords, pattern) => chords.split(/\s+/).filter(Boolean).flatMap((chord) => pattern.map((p) => (typeof p === 'number' ? timpRoot(chord) + p : p)));
const T_ON_ONE = [0, ...Array(7).fill('.')];
const T_POUND = [0, '.', '.', 0, '.', '.', -5, '.'];
const T_GALLOP = [0, '.', 0, 0, '.', 0, -5, 0];
const T_QUARTERS = [0, '-', '-', '-', 0, '-', '-', '-'];
const T_EIGHTHS = [0, '-', 0, '-', 0, '-', 0, '-'];
const timpRoll = (chord, steps = BAR) => held(timpRoot(chord), steps);

// --- Drums (a bar each). ---
const HIT = hits('x....... ........');
const STAMP = hits('x....... x.......');
const CLAP = hits('....x... ....x...');
const CLAP_2 = hits('....x... ....x.x.');
const SHAKE = hits('x.xxx.xx x.xxx.xx');
const TAMB = hits('..x...x. ..x...x.');
const BASS_DRUM = hits('x....... x.......');
const TAIKO = hits('x..x..x. x..x..x.');
const TAIKO_16 = hits('x.xxx.xx x.xxx.xx');
const TAIKO_HI = hits('....x..x ..x.x.xx');
const TAIKO_HI_2 = hits('x.xx.xx. x.xx.xxx');
const SNARE = hits('....x... ....x...');
const SNARE_2 = hits('....x..x .x..x.xx');
const SNARE_16 = hits('..x.x.xx ..x.x.xx');
const FILL = hits('x.x.xxxx xxxxxxxx');
const KICK = hits('x.....x. ..x.....');
const KICK_4 = hits('x...x... x...x...');
const TOM = hits('..x...x. ..x..x..');
const CRACK = hits('......x. ........');
const FOUR = hits('x.x.x.x. ........');
const every = (bars, n, hit = HIT) => Array.from({ length: bars }, (_, i) => (i % n === 0 ? hit : rest(1))).flat();
// The cymbal swell is loudest 3.18s in (sampleSets.js): at 160 BPM that's
// 34 steps, so it starts 34 steps before where it should peak.
const SWELL_STEPS = 34;
const swellInto = (bars, silentSteps = 0) => {
  const before = bars * BAR - SWELL_STEPS - silentSteps;
  return [...silent(before), ...held(60, SWELL_STEPS), ...silent(silentSteps)];
};

// --- The sea. Each note of seaWaves is a different real wave (60 small,
// 67 the biggest); `wave` lets one break somewhere in a bar. ---
const wave = (note, at = 0, bars = 1) => [...silent(at), note, ...silent(Math.round(bars * BAR) - at - 1)];
// Single notes (or 'x' drum hits) at given steps of the 8-bar opening.
const put = (notes) => Array.from({ length: 8 * BAR }, (_, i) => (notes[i] == null ? '.' : notes[i] === 'x' ? 'x' : typeof notes[i] === 'number' ? notes[i] : midi(notes[i])));
const bell = (bars, n, note = 'D5') => every(bars, n, [midi(note), ...silent(15)]);

// Shifts every pitched track in a section, leaving the drums and the sea alone.
const UNPITCHED = ['kick', 'boom', 'snare', 'snareRoll', 'taikoBuild', 'impact', 'crash', 'gong', 'bassDrum', 'bigDrum', 'tom', 'taiko', 'taikoHigh', 'swell', 'taikoFar', 'stamp', 'clap', 'shaker', 'tamb', 'crack', 'waves', 'wavesNear', 'wavesDeep', 'wind', 'timbers'];
function shiftSection(section, semitones) {
  return Object.fromEntries(Object.entries(section).map(([track, steps]) => [track, UNPITCHED.includes(track) ? steps : transpose(steps, semitones)]));
}
// The hush, the finale and everything after are written in D minor and
// played a step up.
const UP = 2;

// Three choir parts singing a row of chords: the root low, the fifth, the
// third on top.
const choirOn = (chords, steps = HALF) => ({
  choirLow: sustained(chords, steps, 0, 3),
  choirMid: sustained(chords, steps, 2, 3),
  choirTop: sustained(chords, steps, 1, 4),
});

const CHOIR = { sample: 'choir', volume: 0.5, attack: 0.12, release: 0.5, reverb: 0.5 };
const CHOIR_SOFT = { sample: 'choir', volume: 0.2, attack: 0.9, release: 1.2, reverb: 0.6 };
const CHOIR_SWELL = { sample: 'choir', volume: 0.6, attack: 2.6, release: 0.08, reverb: 0.1 };

export const TRAILER_WEATHER_THEME = {
  title: 'The Weather Side',
  bpm: 160,
  stepsPerBeat: 4,
  loop: false,
  // Lots of real instruments at once, through a limiter (see songOutput in
  // src/audio/music.js), so it can be loud without the hits clipping.
  volume: 0.62,
  limit: 1.4,
  // The two beats before the drop, the finale and the title: dead silence,
  // sea and all (see `gaps` in src/audio/music.js).
  gaps: [[15.5 * BAR, 16 * BAR], [27.5 * BAR, 28 * BAR], [35.5 * BAR, 36 * BAR]],

  instruments: {
    // --- The sea and the weather: real recordings (see sampleSets.js). ---
    wavesNear: { sample: 'seaWaves', volume: 0.3, ring: true, offset: 1.4, reverb: 0.25 },
    waves: { sample: 'seaWaves', volume: 0.16, ring: true, reverb: 0.3, pan: -0.1 },
    // A big wave, a little slowed: heavier, for the storm's downbeats.
    wavesDeep: { sample: 'seaWaves', volume: 0.42, ring: true, offset: 1.4, detune: -300, reverb: 0.3 },
    wind: { sample: 'windGust', volume: 0.3, ring: true, reverb: 0.2, pan: 0.15 },
    crack: { sample: 'sailSnap', drum: 'sample', volume: 0.4, ring: true, reverb: 0.3, pan: -0.2 },
    // The ghost ship's own timbers, creaking.
    timbers: { sample: 'shipTimbers', volume: 0.3, ring: true, reverb: 0.4, pan: 0.2 },

    // --- The dockside band. ---
    pianoDeep: { sample: 'grandPiano', volume: 0.5, ring: true, reverb: 0.55 },
    // The fiddle: a solo violin, close and fairly dry, like one man on a quay.
    fiddle: { sample: 'soloViolin', volume: 0.56, attack: 0.015, release: 0.15, reverb: 0.3, pan: 0.08, humanize: { time: 0.008, volume: 0.12 } },
    flute: { sample: 'flute', volume: 0.26, attack: 0.03, release: 0.25, reverb: 0.4, pan: -0.15 },
    whistle: { sample: 'recorder', volume: 0.2, attack: 0.02, release: 0.2, reverb: 0.4, pan: 0.25 },
    harp: { sample: 'harp', volume: 0.2, ring: true, reverb: 0.4, pan: -0.2, humanize: { time: 0.008, volume: 0.15 } },
    box: { sample: 'glock', volume: 0.22, ring: true, reverb: 0.65, pan: 0.1 },
    boxHarp: { sample: 'harp', volume: 0.2, ring: true, reverb: 0.55, pan: -0.15 },
    boxFar: { sample: 'glock', volume: 0.07, ring: true, reverb: 0.8, pan: -0.2 },
    hornsSoft: { sample: 'hornsSoft', volume: 0.4, attack: 0.05, release: 0.4, reverb: 0.45 },
    bassPizz: { sample: 'bassPizz', volume: 0.5, ring: true, reverb: 0.25, humanize: { time: 0.006, volume: 0.12 } },
    cellosPizz: { sample: 'cellosPizz', volume: 0.34, ring: true, reverb: 0.3, pan: -0.2, humanize: { time: 0.008, volume: 0.15 } },
    violinsPizz: { sample: 'violinsPizz', volume: 0.3, ring: true, reverb: 0.3, pan: 0.25, humanize: { time: 0.008, volume: 0.15 } },
    violinsPizzLow: { sample: 'violinsPizz', volume: 0.26, ring: true, reverb: 0.3, pan: -0.25, humanize: { time: 0.008, volume: 0.15 } },
    cellos: { sample: 'cellos', volume: 0.28, attack: 0.1, release: 0.5, reverb: 0.35, pan: -0.2 },
    violinsTrem: { sample: 'violinsTrem', volume: 0.16, attack: 0.3, release: 0.7, reverb: 0.5, pan: 0.25 },
    vibesBowed: { sample: 'vibesBowed', volume: 0.15, attack: 0.3, release: 0.9, reverb: 0.55 },
    // A ship's bell.
    shipBell: { sample: 'chimes', volume: 0.24, ring: true, reverb: 0.6, pan: 0.3 },
    // Boots on the boards, hands, and a shaker.
    stamp: { sample: 'concertBassDrum', drum: 'sample', volume: 0.5, ring: true, reverb: 0.3 },
    clap: { sample: 'claps', drum: 'sample', volume: 0.4, ring: true, reverb: 0.3, pan: 0.15, humanize: { time: 0.004, volume: 0.15 } },
    tamb: { sample: 'frameDrum', drum: 'sample', volume: 0.3, ring: true, reverb: 0.3, pan: -0.15, humanize: { time: 0.004, volume: 0.15 } },
    shaker: { sample: 'shaker', drum: 'sample', volume: 0.16, ring: true, reverb: 0.2, pan: 0.3, humanize: { time: 0.003, volume: 0.25 } },
    // The crew singing: the choir on the tune.
    choirTune: { sample: 'choir', volume: 0.62, attack: 0.04, release: 0.25, reverb: 0.45 },
    choirShout: { sample: 'choir', volume: 0.5, attack: 0.01, release: 0.12, reverb: 0.4 },
    // The ghosts singing: slow to speak, a long way off.
    choirGhost: { sample: 'choir', volume: 0.46, attack: 0.25, release: 0.9, reverb: 0.75 },
    choirLowSoft: CHOIR_SOFT,
    choirMidSoft: CHOIR_SOFT,
    choirTopSoft: CHOIR_SOFT,
    bassoon: { sample: 'bassoon', volume: 0.3, attack: 0.04, release: 0.3, reverb: 0.4, pan: 0.15 },
    violas: { sample: 'violas', volume: 0.3, attack: 0.12, release: 0.5, reverb: 0.45, pan: -0.15 },
    cellosTune: { sample: 'cellos', volume: 0.5, attack: 0.08, release: 0.45, reverb: 0.4, pan: -0.2 },
    timpSoft: { sample: 'timpani', volume: 0.34, ring: true, reverb: 0.3 },
    taikoFar: { sample: 'tenorDrum', drum: 'sample', volume: 0.3, ring: true, reverb: 0.5 },
    choirLowSwell: CHOIR_SWELL,
    choirMidSwell: CHOIR_SWELL,
    choirTopSwell: CHOIR_SWELL,

    // --- The turn: everything choked (each note stops dead), so the
    // silence before the drop really is silent. ---
    violinsBuild: { sample: 'violinsSpic', volume: 0.34, release: 0.06, reverb: 0.1, pan: 0.3, humanize: { time: 0.006, volume: 0.15 } },
    cellosBuild: { sample: 'cellosSpic', volume: 0.42, release: 0.06, reverb: 0.08, pan: -0.2, humanize: { time: 0.006, volume: 0.15 } },
    bassBuild: { sample: 'bassSpic', volume: 0.42, release: 0.06, reverb: 0.06 },
    trumpetBuild: { sample: 'trumpet', volume: 0.34, release: 0.1, reverb: 0.12, pan: -0.1 },
    tromboneBuild: { sample: 'trombone', volume: 0.5, release: 0.1, reverb: 0.1, pan: -0.15 },
    tubaBuild: { sample: 'tuba', volume: 0.48, release: 0.1, reverb: 0.08 },
    timpBuild: { sample: 'timpani', volume: 0.55, release: 0.08, reverb: 0.08 },
    taikoBuild: { sample: 'tenorDrum', drum: 'sample', volume: 0.58, release: 0.12, gate: 2.5, reverb: 0.08 },
    snareRoll: { sample: 'snare', drum: 'sample', volume: 0.18, release: 0.08, reverb: 0.08, humanize: { time: 0.003, volume: 0.25 } },
    swell: { sample: 'cymbalSwell', volume: 0.42, release: 0.04, reverb: 0.08 },

    // --- The loud half. The tune in four octaves: piccolo and bells on top,
    // the violins and two trumpets at pitch, the violas and a trombone under
    // them, the horns and a second trombone under that, the choir singing it. ---
    trumpet: { sample: 'trumpet', volume: 0.52, release: 0.12, reverb: 0.35, pan: 0.1 },
    trumpetTwo: { sample: 'trumpet', volume: 0.38, release: 0.12, reverb: 0.4, pan: -0.12, detune: 7, humanize: { time: 0.008, volume: 0.1 } },
    violinsTune: { sample: 'violins', volume: 0.38, attack: 0.03, release: 0.3, reverb: 0.4, pan: -0.2 },
    piccolo: { sample: 'piccolo', volume: 0.24, release: 0.12, reverb: 0.35, pan: 0.2 },
    glock: { sample: 'glock', volume: 0.24, ring: true, reverb: 0.4, pan: -0.1, humanize: { time: 0.006, volume: 0.15 } },
    horns: { sample: 'horns', volume: 0.58, release: 0.18, reverb: 0.35, pan: -0.1 },
    violasTune: { sample: 'violas', volume: 0.34, attack: 0.03, release: 0.25, reverb: 0.35, pan: -0.25 },
    trombone: { sample: 'trombone', volume: 0.48, release: 0.18, reverb: 0.3, pan: -0.15 },
    tromboneLow: { sample: 'trombone', volume: 0.48, release: 0.18, reverb: 0.3, pan: 0.12, detune: -6 },
    tuba: { sample: 'tuba', volume: 0.55, release: 0.25, reverb: 0.25 },
    stabBrass: { sample: 'trombone', volume: 0.38, release: 0.08, reverb: 0.3, pan: 0.15 },
    stabHorns: { sample: 'horns', volume: 0.36, release: 0.08, reverb: 0.3, pan: -0.2 },
    choirLow: CHOIR,
    choirMid: CHOIR,
    choirTop: CHOIR,
    violins: { sample: 'violins', volume: 0.36, attack: 0.04, release: 0.4, reverb: 0.35, pan: 0.25 },
    violinsSpic: { sample: 'violinsSpic', volume: 0.36, release: 0.06, reverb: 0.25, pan: 0.3, humanize: { time: 0.006, volume: 0.15 } },
    violasSpic: { sample: 'violinsSpic', volume: 0.3, release: 0.06, reverb: 0.25, pan: -0.3, humanize: { time: 0.006, volume: 0.15 } },
    cellosSpic: { sample: 'cellosSpic', volume: 0.5, release: 0.06, reverb: 0.2, pan: -0.2, humanize: { time: 0.006, volume: 0.15 } },
    bassSpic: { sample: 'bassSpic', volume: 0.55, release: 0.06, reverb: 0.15 },
    piano: { sample: 'piano', volume: 0.5, ring: true, reverb: 0.3, humanize: { time: 0.008, volume: 0.15 } },
    timpani: { sample: 'timpani', volume: 0.72, ring: true, reverb: 0.3 },
    timpRoll: { sample: 'timpaniRoll', volume: 0.6, release: 0.3, reverb: 0.3 },
    bassDrum: { sample: 'bassDrum', drum: 'sample', volume: 0.8, ring: true, reverb: 0.3 },
    bigDrum: { sample: 'concertBassDrum', drum: 'sample', volume: 0.6, ring: true, reverb: 0.35 },
    tom: { sample: 'tom', drum: 'sample', volume: 0.42, ring: true, reverb: 0.25, pan: -0.2, humanize: { time: 0.004, volume: 0.2 } },
    taiko: { sample: 'tenorDrum', drum: 'sample', volume: 0.64, ring: true, reverb: 0.25, humanize: { time: 0.004, volume: 0.15 } },
    taikoHigh: { sample: 'tenorDrumHigh', drum: 'sample', volume: 0.44, ring: true, reverb: 0.25, pan: 0.2, humanize: { time: 0.004, volume: 0.2 } },
    snare: { sample: 'snare', drum: 'sample', volume: 0.46, ring: true, reverb: 0.25, humanize: { time: 0.003, volume: 0.2 } },
    crash: { sample: 'crash', drum: 'sample', volume: 0.45, ring: true, reverb: 0.3 },
    // The BRAAAM: low trombones, a tuba and horns on one note, each a
    // little out with the others.
    braam: { sample: 'trombone', volume: 0.8, release: 0.6, reverb: 0.45 },
    braamFlat: { sample: 'trombone', volume: 0.6, release: 0.6, reverb: 0.45, detune: -14, pan: -0.3 },
    braamLow: { sample: 'tuba', volume: 0.7, release: 0.6, reverb: 0.4, detune: 9 },
    braamHorn: { sample: 'horns', volume: 0.5, release: 0.6, reverb: 0.45, detune: 12, pan: 0.3 },
    impact: { sample: 'bassDrumDeep', drum: 'sample', volume: 1, ring: true, reverb: 0.4 },
    gong: { sample: 'gong', drum: 'sample', volume: 0.6, ring: true, reverb: 0.3 },
    kick: { drum: 'kick', volume: 0.5 },
    boom: { drum: 'boom', volume: 0.9 },
  },

  sections: {
    // A black screen and one low note. Thunder, far and then near, for the
    // hero. A few plucked notes of the coast cell; two little bells for the
    // question mark; a plucked pop each for Ves and Bramble (F, A); then one hit for the name, and a roll into the launch.
    open: {
      cellos: [...held('D2', 7 * BAR), ...rest(1)],
      pianoDeep: [...held('D1', 4 * BAR), ...rest(4)],
      bassPizz: put({ 28: 'A1', 32: 'D2', 36: 'D2', 40: 'E2', 48: 'F2', 72: 'D2', 76: 'E2', 80: 'A2', 104: 'A1', 108: 'D2' }),
      // Thunder for the hero: a far one, then the near one he arrives on.
      bigDrum: put({ 8: 'x', 10: 'x', 16: 'x' }),
      bassDrum: put({ 16: 'x' }),
      tom: put({ 9: 'x', 11: 'x', 17: 'x', 19: 'x', 22: 'x' }),
      wind: put({ 0: 64 }),
      wavesDeep: put({ 16: 65 }),
      // The question mark.
      glock: put({ 44: 'A6', 46: 'Bb6' }),
      // Ves and Bramble: a pluck each.
      cellosPizz: put({ 48: 'F3', 80: 'A3' }),
      violinsPizz: put({ 44: 'A4', 46: 'Bb4', 48: 'F4', 80: 'A4' }),
      box: put({ 48: 'F6', 80: 'A6' }),
      clap: put({ 48: 'x', 80: 'x' }),
      tamb: put({ 56: 'x', 60: 'x', 88: 'x', 92: 'x', 94: 'x' }),
      // The name.
      impact: put({ 112: 'x' }),
      boom: put({ 112: 'x' }),
      crash: put({ 112: 'x' }),
      gong: put({ 112: 'x' }),
      timpani: put({ 112: 'D3' }),
      braam: [...rest(7), ...held('D2', 12), ...silent(4)],
      braamLow: [...rest(7), ...held('D1', 12), ...silent(4)],
      choirLow: [...rest(7), ...held('D3', BAR)],
      choirMid: [...rest(7), ...held('A3', BAR)],
      choirTop: [...rest(7), ...held('D4', BAR)],
      snareRoll: [...rest(7), ...hits('........ xxxxxxxx')],
      taikoBuild: [...rest(7), ...hits('........ x.x.xxxx')],
      waves: [...rest(2), ...wave(61, 8), ...rest(2), ...wave(62, 8), ...rest(2)],
    },

    // It launches: the theme's second half on the violins, violas, horns
    // and the choir, over driving cellos and basses, racing violins, timpani
    // and drums; a wave and a hit on the first beat.
    surge: {
      violinsTune: HOOK.slice(4 * BAR),
      violasTune: transpose(HOOK.slice(4 * BAR), -12),
      choirTune: transpose(HOOK.slice(4 * BAR), -12),
      horns: transpose(HOOK.slice(4 * BAR), -24),
      tuba: sustained(B_CHORDS, HALF, 0, 2),
      violinsSpic: arpeggio(B_CHORDS, HALF, 4, RACE),
      cellosSpic: chordLine(B_CHORDS, DRIVE, 2),
      bassSpic: chordLine(B_CHORDS, DIG, 1),
      violinsTrem: sustained(B_CHORDS, HALF, 2, 4),
      timpani: timp(B_CHORDS, T_POUND),
      taiko: repeat(TAIKO, 4),
      snare: [...repeat(SNARE, 3), ...FILL],
      bassDrum: repeat(BASS_DRUM, 4),
      kick: repeat(KICK, 4),
      impact: [...HIT, ...rest(3)],
      boom: [...HIT, ...rest(1), ...HIT, ...rest(1)],
      crash: [...HIT, ...rest(1), ...HIT, ...rest(1)],
      wavesDeep: [...wave(66), ...rest(3)],
      wind: [...wave(65), ...rest(3)],
      crack: repeat(CRACK, 4),
    },

    // One gust, one low hit, a bell. Then the
    // cell creeps up through the low brass a step a bar with the crew
    // singing it, a trumpet takes it up, the sail cracks, the strings race,
    // the drums roll tighter... and it all stops dead.
    turn: {
      wind: [...wave(67), ...rest(1), ...wave(66), ...rest(1)],
      wavesDeep: [...wave(66), ...rest(3)],
      pianoDeep: [...held('D1', BAR), ...rest(3)],
      gong: [...HIT, ...rest(3)],
      impact: [...HIT, ...rest(3)],
      boom: [...HIT, ...rest(3)],
      shipBell: [...silent(8), midi('D5'), ...silent(7), ...rest(3)],
      crack: [...rest(1), ...CRACK, ...hits('..x...x. ..x...x.'), ...rest(1)],
      tromboneBuild: [...rest(1), ...CREEP],
      tubaBuild: [...rest(1), ...CREEP],
      hornsSoft: [...rest(1), ...CREEP],
      choirTune: [...rest(1), ...transpose(CREEP, 12)],
      trumpetBuild: [...rest(1), ...TRUMPET_CALL],
      violinsBuild: [...rest(1), ...arpeggio('Dm Dm', HALF, 4, [0, '.', 7, '.', 12, '.', 7, '.']), ...arpeggio('Eb Eb', HALF, 4, RACE), ...RUN_UP],
      cellosBuild: [...rest(1), ...chordLine('Dm Dm', PEDAL_8, 2), ...chordLine('Eb Eb', PEDAL_16, 2), ...chordLine('A', PEDAL_16, 2), ...silent(8)],
      bassBuild: [...rest(1), ...chordLine('Dm Dm', PEDAL_8, 1), ...chordLine('Eb Eb', PEDAL_16, 1), ...chordLine('A', PEDAL_16, 1), ...silent(8)],
      choirLowSwell: [...rest(1), ...held('A2', 2 * BAR + 8), ...silent(8)],
      choirMidSwell: [...rest(1), ...held('E3', 2 * BAR + 8), ...silent(8)],
      choirTopSwell: [...rest(1), ...held('C#4', 2 * BAR + 8), ...silent(8)],
      timpBuild: [...rest(1), ...timp('Dm Dm', T_QUARTERS), ...timp('Eb Eb', T_EIGHTHS), ...timp('A', PEDAL_16), ...silent(8)],
      snareRoll: [...rest(1), ...hits('x.x.x.x. x.x.x.x.'), ...hits('xxxxxxxx xxxxxxxx'), ...hits('xxxxxxxx ........')],
      taikoBuild: [...rest(1), ...hits('x..x..x.x..x..x.'), ...hits('x.x.x.x.x.x.x.x.'), ...hits('xxxxxxxx........')],
      swell: swellInto(4, 8),
    },

    // THE DROP. A wave, a gong, bass drums, a crash and a low BRAAAM on the
    // downbeat; then the theme on two trumpets, the violins, the piccolo and
    // bells, with the violas, the trombones and the horns under it in
    // octaves, and the choir singing it; the rest of the brass stabbing the
    // 3-3-2; the strings racing; the basses digging in; war drums; the
    // ship's bell; the sail cracking.
    drop: {
      trumpet: HOOK,
      trumpetTwo: HOOK,
      violinsTune: HOOK,
      piccolo: transpose(HOOK, 12),
      glock: transpose(HOOK, 12),
      choirTune: transpose(HOOK, -12),
      violasTune: transpose(HOOK, -12),
      horns: transpose(HOOK, -24),
      trombone: fold(transpose(HOOK, -12), 65),
      tromboneLow: transpose(HOOK, -24),
      braam: [...held('D2', 14), '.', '.', ...rest(7)],
      braamFlat: [...held('D2', 14), '.', '.', ...rest(7)],
      braamLow: [...held('D1', 14), '.', '.', ...rest(7)],
      braamHorn: [...held('D3', 14), '.', '.', ...rest(7)],
      wavesDeep: [...wave(67), ...rest(3), ...wave(65), ...rest(3)],
      tuba: sustained(CHORDS, HALF, 0, 2),
      ...choirOn(CHORDS),
      stabBrass: [...rest(1), ...chordLine(CHORDS_AFTER_ONE, STAB, 2)],
      stabHorns: [...rest(1), ...chordLine(CHORDS_AFTER_ONE, STAB_5, 2)],
      violins: sustained(CHORDS, HALF, 1, 4),
      violinsTrem: sustained(CHORDS, HALF, 2, 4),
      violinsSpic: arpeggio(CHORDS, HALF, 4, RACE),
      violasSpic: arpeggio(CHORDS, HALF, 3, RACE_UP),
      cellosSpic: chordLine(CHORDS, DRIVE, 2),
      bassSpic: chordLine(CHORDS, DIG, 1),
      timpani: [...timp(CHORDS.split(' ').slice(0, 14).join(' '), T_POUND), ...rest(1)],
      timpRoll: [...rest(7), ...timpRoll('A')],
      bassDrum: repeat(BASS_DRUM, 8),
      bigDrum: every(8, 1),
      tom: repeat(TOM, 8),
      taiko: repeat(TAIKO, 8),
      taikoHigh: [...repeat(TAIKO_HI, 3), ...FILL, ...repeat(TAIKO_HI, 3), ...FILL],
      snare: [...repeat(SNARE, 3), ...FILL, ...repeat(SNARE, 3), ...FILL],
      kick: repeat(KICK, 8),
      shipBell: bell(8, 2),
      crack: repeat(CRACK, 8),
      crash: every(8, 2),
      gong: every(8, 8),
      // The first hit doubled: the landing, and the bounce.
      impact: [...hits('x...x... ........'), ...every(7, 4)],
      boom: [...hits('x...x... ........'), ...every(7, 2)],
    },

    // The bottom drops out: one deep hit and a wave, then only the sea, a
    // bell far off, a ship's timbers, and the crew of the ghost ship singing
    // the end of their shanty: it stops a semitone short. Two beats of
    // silence.
    hush: shiftSection(cutEnd({
      impact: [...HIT, ...rest(3)],
      boom: [...HIT, ...rest(3)],
      wavesNear: [...wave(66), ...rest(3)],
      waves: [...rest(1), ...wave(63, 4), ...wave(60, 8), ...rest(1)],
      timbers: [...silent(12), 60, ...silent(3), ...rest(1), ...silent(8), 62, ...silent(7), ...rest(1)],
      shipBell: [...silent(8), midi('D5'), ...silent(7), ...rest(1), ...silent(8), midi('D5'), ...silent(7), ...rest(1)],
      choirGhost: NO_PORT,
      hornsSoft: transpose(NO_PORT, -12),
      boxFar: transpose(NO_PORT, 24),
      cellos: [...held('D2', 3 * BAR), ...rest(1)],
      vibesBowed: [...held('D4', 2 * BAR), ...held('A3', 2 * BAR)],
      violinsTrem: [...rest(2), ...held('A5', 2 * BAR)],
    }, 8), UP),

    // Up a step, and everything there is: the theme on the trumpets,
    // violins, piccolo and bells with the choir singing it, the horns and
    // trombones under them, the piano hammering, the drums in 16ths. In the
    // last bar Haddock's four notes go by as four blows, and then nothing.
    finale: shiftSection(cutEnd({
      trumpet: HOOK_STOP,
      trumpetTwo: HOOK_STOP,
      violinsTune: HOOK_STOP,
      piccolo: transpose(HOOK_STOP, 12),
      glock: transpose(HOOK_STOP, 12),
      choirTune: transpose(HOOK_STOP, -12),
      violasTune: transpose(HOOK_STOP, -12),
      horns: transpose(HOOK_STOP, -24),
      trombone: fold(transpose(HOOK_STOP, -12), 63),
      tromboneLow: transpose(HOOK_STOP, -24),
      braam: [...held('D2', 14), '.', '.', ...rest(3), ...held('D2', 14), '.', '.', ...rest(3)],
      braamFlat: [...held('D2', 14), '.', '.', ...rest(7)],
      braamLow: [...held('D1', 14), '.', '.', ...rest(3), ...held('D1', 14), '.', '.', ...rest(3)],
      braamHorn: [...held('D3', 14), '.', '.', ...rest(7)],
      wavesDeep: [...wave(67), ...rest(3), ...wave(66), ...rest(3)],
      tuba: sustained(CHORDS, HALF, 0, 2),
      ...choirOn(CHORDS),
      stabBrass: [...rest(1), ...chordLine(CHORDS.split(' ').slice(2, 14).join(' '), STAB, 2), ...rest(1)],
      stabHorns: [...rest(1), ...chordLine(CHORDS.split(' ').slice(2, 14).join(' '), STAB_5, 2), ...rest(1)],
      violins: sustained(CHORDS, HALF, 1, 4),
      violinsTrem: sustained(CHORDS, HALF, 2, 4),
      piano: chordLine(CHORDS, HAMMER, 3),
      violinsSpic: arpeggio(CHORDS, HALF, 4, RACE),
      violasSpic: arpeggio(CHORDS, HALF, 3, RACE_UP),
      cellosSpic: chordLine(CHORDS, PEDAL_16, 2),
      bassSpic: chordLine(CHORDS, DIG, 1),
      // (The last bar's drums are the choked ones, and the last crash is at
      // bar 6, so the silence is silent.)
      timpani: [...timp(CHORDS.split(' ').slice(0, 14).join(' '), T_GALLOP), ...rest(1)],
      timpBuild: [...rest(7), ...timp('Dm', [0, '.', 0, '.', 0, '.', 0, '.']), ...silent(8)],
      bassDrum: [...repeat(KICK_4, 7), ...rest(1)],
      bigDrum: [...every(7, 1), ...rest(1)],
      tom: [...repeat(TOM, 7), ...rest(1)],
      taiko: [...repeat(TAIKO_16, 7), ...rest(1)],
      taikoBuild: [...rest(7), ...FOUR],
      taikoHigh: [...repeat(TAIKO_HI_2, 3), ...FILL, ...repeat(TAIKO_HI_2, 2), ...FILL, ...rest(1)],
      snare: [...repeat(SNARE_16, 3), ...FILL, ...repeat(SNARE_2, 2), ...FILL, ...rest(1)],
      snareRoll: [...rest(7), ...FOUR],
      kick: [...repeat(KICK_4, 7), ...FOUR],
      shipBell: [...bell(6, 2), ...rest(2)],
      crack: [...repeat(hits('..x...x. ..x...x.'), 7), ...rest(1)],
      crash: [...every(7, 2), ...rest(1)],
      gong: [...HIT, ...rest(7)],
      impact: [...hits('x...x... ........'), ...rest(3), ...HIT, ...rest(3)],
      boom: [...every(7, 1), ...FOUR],
      pianoDeep: [...chordLine(CHORDS.split(' ').slice(0, 12).join(' '), T_ON_ONE, 1), ...rest(2)],
    }, 8), UP),

    // ONE HIT, for the title: the whole orchestra and the choir on one note
    // and its fifth, held, with a roll under it dying away, and a wave; a
    // second hit a bar later; the music box takes the cell once more, in
    // the major.
    title: shiftSection({
      trumpet: [...held('D5', 2 * BAR), ...rest(0.5)],
      trumpetTwo: [...held('A4', 2 * BAR), ...rest(0.5)],
      violinsTune: held('D6', 2.5 * BAR),
      horns: [...held('D3', 2 * BAR), ...rest(0.5)],
      trombone: [...held('A2', 2 * BAR), ...rest(0.5)],
      tromboneLow: [...held('D2', 2 * BAR), ...rest(0.5)],
      cellosSpic: [...chordLine('D D D D', PEDAL_16, 2), ...rest(0.5)],
      braam: [...held('D2', 2 * BAR), ...rest(0.5)],
      braamFlat: [...held('D2', 2 * BAR), ...rest(0.5)],
      braamLow: [...held('D1', 2 * BAR), ...rest(0.5)],
      tuba: [...held('D2', 2 * BAR), ...rest(0.5)],
      choirLow: held('D3', 2.5 * BAR),
      choirMid: held('A3', 2.5 * BAR),
      choirTop: held('D4', 2.5 * BAR),
      cellos: held('D2', 2.5 * BAR),
      pianoDeep: held('D1', 2.5 * BAR),
      piano: [...held('D2', BAR), ...rest(1.5)],
      timpani: [...timp('D D', T_ON_ONE), ...timp('D D', T_ON_ONE), ...rest(0.5)],
      timpRoll: [...timpRoll('D', 2 * BAR), ...rest(0.5)],
      box: transpose(TITLE_BOX, 12),
      boxHarp: TITLE_BOX,
      wavesDeep: wave(67, 0, 2.5),
      bassDrum: [...HIT, ...rest(1.5)],
      bigDrum: [...HIT, ...HIT, ...rest(0.5)],
      taiko: [...HIT, ...HIT, ...rest(0.5)],
      gong: [...HIT, ...rest(1.5)],
      impact: [...HIT, ...HIT, ...rest(0.5)],
      crash: [...HIT, ...HIT, ...rest(0.5)],
      kick: [...HIT, ...rest(1.5)],
      boom: [...HIT, ...HIT, ...rest(0.5)],
      bassSpic: [...chordLine('D D D D', PEDAL_16, 1), ...rest(0.5)],
    }, UP),

    // The sea, quietly, under the trailer's last words; then two notes of
    // the cell on the music box, and a full stop.
    tag: shiftSection({
      waves: [...wave(63, 0), ...wave(61, 8), ...wave(62, 0), ...wave(60, 8), ...rest(1)],
      box: [...rest(3.5), ...transpose(TAG_BOX, 12), ...rest(0.5)],
      boxHarp: [...rest(3.5), ...TAG_BOX, ...rest(0.5)],
      pianoDeep: [...rest(4.5), ...held('D1', 8)],
      cellosPizz: [...rest(4.5), ...held('D2', 8)],
      impact: [...rest(4.5), ...hits('x.......')],
      boom: [...rest(4.5), ...hits('x.......')],
    }, UP),
  },

  order: ['open', 'surge', 'turn', 'drop', 'hush', 'finale', 'title', 'tag'],
};

// Every track of a section has to be the section's length: a miscounted bar
// would slide everything after it off the trailer's cuts.
const LENGTHS = { open: 8, surge: 4, turn: 4, drop: 8, hush: 4, finale: 8, title: 2.5, tag: 5 };
for (const [name, bars] of Object.entries(LENGTHS)) {
  for (const [track, steps] of Object.entries(TRAILER_WEATHER_THEME.sections[name])) {
    if (steps.length !== bars * BAR) throw new Error(`The Weather Side: ${name}.${track} is ${steps.length} steps, not ${bars * BAR}`);
  }
}
