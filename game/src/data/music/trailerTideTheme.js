import { melody, chordLine, sustained, arpeggio, transpose, hits, repeat, midi } from '../../audio/notation.js';

// "Hold the Tide" (draft title): the song for the Chapter 5 trailer
// (tools/trailer5.html). A sea shanty turned into a storm: a real orchestra
// and choir (recordings from assets/audio/samples/, not synths), built the
// way "First to Fall" (trailerFirstTheme.js) was, with the real sea in it:
// waves breaking (seaWaves, a CC0 beach recording), wind (windGust) and a
// sail cracking (sailSnap). Rewritten 25 November 2026; the first version
// ("Haul Away", in 12/8) is in notes/music-backup-2026-11-25/.
//
// THE HOOK is a shanty you could sing after one hearing: a chant on one
// note, a leap up a fourth, the note again, a step up (A A A D, D E: the
// coast cell, parts/chapter5.js), falling back (F E D). The same chant
// again, climbing this time (F G A). Then the answer, higher (C C C A,
// G; B flat A G), a run down over the A chord, and HADDOCK'S MOTIF (F E D,
// down to A) to finish, which sends it round again. D minor; the chords
// go D minor, B flat, D minor, F, C, G minor, A, D minor.
//
// It's sung by everyone from the second bar (a choir, low horns, a
// fiddle, boots on the deck), so the tune is there from the start, and it's
// heard four more times: with the band, on all the brass and the choir at
// the drop, faster and harder in the gale, and a step higher for the finale.
//
// 150 BPM, a step is a 16th note, a bar is 1.6 seconds. 51 bars, about 82
// seconds with the last note ringing:
//
//   intro     4 bars  0:00  one wave breaks in the dark; then the crew sings
//                           the chant over boots and hands, and shouts HEY
//   theme     8 bars  0:06  the whole hook with the band: fiddle, trumpet,
//                           drums, strings, the brass shouting HEY on the
//                           long notes, the ship's bell
//   build     4 bars  0:19  the storm: the chant creeps up through the low
//                           brass a step a bar, the trumpet takes it up, the
//                           sail cracks, everything races... and stops
//   (two beats of dead silence: `gaps`)
//   drop      8 bars  0:26  THE DROP: a wave, a gong, a BRAAAM; the hook on
//                           all the brass with the choir singing it
//   gale      8 bars  0:38  faster and harder: drums in 16ths, the strings
//                           sawing, the answer first, then the chant; eight
//                           hammer blows
//   hush      4 bars  0:51  the bottom drops out: the sea, the choir, the
//                           chant on a music box in the major
//   finale    8 bars  0:58  up a step: everything, the choir singing it; it
//                           stops dead
//   title   2.5 bars  1:10  ONE HIT, and another a bar later
//   tag     4.5 bars  1:14  the sea, quietly, under the last words; two
//                           notes; a full stop
//
// tools/trailer5.html cuts its shots on these bars. The only synths are a
// kick and a sub-boom under the big hits, for punch.

const BAR = 16;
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

// --- The hook, in D minor. ---
const CALL = 'A4 - A4 A4 D5 - D5 E5 | F5 - E5 - D5 - - - | A4 - A4 A4 D5 - D5 E5 | F5 - G5 - A5 - - - |';
const ANSWER = 'C6 - C6 C6 A5 - - G5 | Bb5 - A5 - G5 - - - | A5 - G5 - F5 - E5 - |';
// Haddock's motif: the hook's last bar, landing on the A (it goes round).
const FOGHORN = 'F5 - E5 - D5 - A4 - |';
const HOOK = tune(`${CALL} ${ANSWER} ${FOGHORN}`);
// For the finale: the foghorn in quick notes, and then nothing.
const HOOK_STOP = tune(`${CALL} ${ANSWER} F5 E5 D5 A4 . . . . |`);
const HOOK_CALL = tune(CALL);
const CHORDS = 'Dm Bb Dm F C Gm A Dm';
const CALL_CHORDS = 'Dm Bb Dm F';

// --- The build: the chant creeping up a step a bar through the low brass
// (D minor, E flat, F, then the A that waits), the trumpet taking it up,
// the violins running up into the silence. ---
const CREEP = tune('A2 - A2 A2 D3 - D3 E3 | Bb2 - Bb2 Bb2 Eb3 - Eb3 F3 | C3 - C3 C3 F3 - F3 G3 | A3 - - - . . . . |');
const BUILD_CHORDS = 'Dm Eb F A';
const TRUMPET_CALL = tune('. . . . . . . . | . . . . . . . . | A4 - A4 A4 D5 - D5 E5 | F5 G5 A5 - . . . . |');
const RUN_UP = run('A5 Bb5 B5 C6 C#6 D6 E6 F6 . . . . . . . .');

// --- The gale: the answer first, then the chant, then eight blows. ---
const GALE_TUNE = tune(`${ANSWER} ${FOGHORN} ${CALL.split('|').slice(0, 3).join('|')} |`);
const GALE_CHORDS = 'C Gm A Dm Dm Bb Dm';
const GALE_BASS = 'C G A D D Bb D';
// The eight hammer blows, in 16ths: the 3-3-2 and a run of four.
const BLOWS = (note) => run(`${note} . . ${note} . . ${note} . ${note} . ${note} . ${note} ${note} ${note} ${note}`);

// --- The hush: the chant on the music box, in the major; a fiddle far off. ---
const BOX_CALL = tune('A4 - A4 A4 D5 - D5 E5 | F#5 - E5 - D5 - - - | . . . . . . . . | . . . . . . . . |');
const FAR_FIDDLE = tune('. . . . . . . . | . . . . . . . . | A4 - - - D5 - - - | E5 - - - - - - - |');
const HUSH_CHORDS = 'D G Bm A';

// --- The title: the chant once more, in the major (written in D, played a
// step up); and two notes of it for the tag. ---
const TITLE_BOX = tune('. . . . . . . . | A4 - A4 A4 D5 - D5 E5 | F#5 - - - . . . . ');
const TAG_BOX = tune('A4 - - - D5 - - - ');

// --- Patterns, as semitones above each chord's root. ---
const DRIVE = [0, '.', 0, 12, '.', 0, 12, '.', 0, '.', 0, 12, '.', 0, 12, 7];
const DIG = [0, '.', '.', 0, '.', '.', 0, '.', 0, '.', '.', 0, '.', '.', 0, 0];
const RACE = [0, 7, 12, 'third', 12, 7, 'tenth', 7];
const RACE_UP = [12, 'tenth', 19, 24, 19, 'tenth', 12, 7];
const EIGHTHS = [0, '.', 7, '.', 12, '.', 7, '.'];
const HAMMER = [12, '.', '.', 12, '.', '.', 12, '.', 12, '.', '.', 12, '.', '.', 19, '.'];
const PEDAL_8 = [0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.'];
const PEDAL_16 = Array(16).fill(0);
const PEDAL_STOP = [...Array(8).fill(0), ...silent(8)];
// The whole orchestra on the 3-3-2, for the stabs under the tune.
const STAB = [0, '.', '.', 0, '.', '.', 0, '.', '.', '.', 0, '.', 0, '.', '.', '.'];
// HEY: one stab on the last beat of every other bar, where the tune holds.
const HEY = [...silent(12), 0, '.', '.', '.'];
const heyOn = (chords, pattern, octave) => chordLine(chords, pattern, octave).map((n, i) => (Math.floor(i / BAR) % 2 === 1 ? n : '.'));
// The harp on the beat, the chord broken up and back.
const HARP_8 = [0, '.', 7, '.', 12, '.', 'tenth', '.', 12, '.', 7, '.', 'third', '.', 7, '.'];

// --- Timpani: every chord's root lands between F2 and E3, where the real
// drums are tuned. -5 is the fifth below. ---
const timpRoot = (chord) => 41 + ((midi(`${chord.replace(/m$/, '')}4`) % 12) - 5 + 12) % 12;
const timp = (chords, pattern) => chords.split(/\s+/).filter(Boolean).flatMap((chord) => pattern.map((p) => (typeof p === 'number' ? timpRoot(chord) + p : p)));
const T_ON_ONE = [0, ...Array(15).fill('.')];
const T_QUARTERS = [0, '-', '-', '-', 0, '-', '-', '-', 0, '-', '-', '-', 0, '-', '-', '-'];
const T_EIGHTHS = [0, '-', 0, '-', 0, '-', 0, '-', 0, '-', 0, '-', 0, '-', -5, '-'];
const T_STOP = [0, 0, 0, 0, 0, 0, 0, 0, ...silent(8)];
const T_POUND = [0, '.', '.', 0, '.', '.', -5, '.', 0, '.', '.', 0, '.', '.', -5, 0];
const T_GALLOP = [0, '.', 0, 0, '.', 0, -5, '.', 0, '.', 0, 0, '.', 0, -5, 0];
const timpRoll = (chord, steps = BAR) => held(timpRoot(chord), steps);

// --- Drums. ---
const HIT = hits('x....... ........');
// The deck: a stamp on one and three, a hand on two and four.
const STAMP = hits('x....... x.......');
const CLAP = hits('....x... ....x...');
const CLAP_2 = hits('....x... ....x.x.');
const BASS_DRUM = hits('x....... x.......');
const TAIKO = hits('x..x..x. x..x..x.');
const TAIKO_2 = hits('x.xx.xx. x.xx.xx.');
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
const HAMMERS = hits('x..x..x. x.x.xxxx');
// The sail cracking, on the off-beats.
const CRACK = hits('......x. ........');
const every = (bars, n, hit = HIT) => Array.from({ length: bars }, (_, i) => (i % n === 0 ? hit : rest(1))).flat();
// The cymbal swell is loudest 3.18s in (sampleSets.js): at 150 BPM that's
// 32 steps, two bars, so it starts two bars before where it should peak.
const SWELL_STEPS = 32;
const swellInto = (bars, silentSteps = 0) => {
  const before = bars * BAR - SWELL_STEPS - silentSteps;
  return [...silent(before), ...held(60, SWELL_STEPS), ...silent(silentSteps)];
};

// --- The sea. Each note of seaWaves is a different real wave (60 small,
// 67 the biggest); `wave` lets one break somewhere in a bar. ---
const wave = (note, at = 0, bars = 1) => [...silent(at), note, ...silent(Math.round(bars * BAR) - at - 1)];
const bell = (bars, n) => every(bars, n, [midi('D5'), ...silent(15)]);

// Shifts every pitched track in a section, leaving the drums and the sea alone.
const UNPITCHED = ['kick', 'boom', 'snare', 'snareRoll', 'taikoBuild', 'impact', 'crash', 'gong', 'bassDrum', 'bigDrum', 'tom', 'taiko', 'taikoHigh', 'swell', 'stamp', 'clap', 'crack', 'waves', 'wavesNear', 'wavesDeep', 'wind'];
function shiftSection(section, semitones) {
  return Object.fromEntries(Object.entries(section).map(([track, steps]) => [track, UNPITCHED.includes(track) ? steps : transpose(steps, semitones)]));
}
// The finale and everything after it are written in D minor and played a step up.
const UP = 2;

// Three choir parts singing a row of chords: the root low, the fifth, the
// third on top.
const choirOn = (chords, steps = BAR) => ({
  choirLow: sustained(chords, steps, 0, 3),
  choirMid: sustained(chords, steps, 2, 3),
  choirTop: sustained(chords, steps, 1, 4),
});
const rename = (parts, suffix) => Object.fromEntries(Object.entries(parts).map(([name, steps]) => [name + suffix, steps]));

const CHOIR = { sample: 'choir', volume: 0.5, attack: 0.12, release: 0.5, reverb: 0.5 };
const CHOIR_SOFT = { sample: 'choir', volume: 0.17, attack: 0.9, release: 1.2, reverb: 0.6 };
const CHOIR_SWELL = { sample: 'choir', volume: 0.6, attack: 3.6, release: 0.08, reverb: 0.1 };

export const TRAILER_TIDE_THEME = {
  title: 'Hold the Tide',
  bpm: 150,
  stepsPerBeat: 4,
  loop: false,
  // Lots of real instruments at once, through a limiter (see songOutput in
  // src/audio/music.js), so it can be loud without the hits clipping.
  volume: 0.62,
  limit: 1.4,
  // The two beats before the drop and before the title, and the last beat
  // of the hush: dead silence, sea and all (see `gaps` in src/audio/music.js).
  gaps: [[15.5 * BAR, 16 * BAR], [35.75 * BAR, 36 * BAR], [43.5 * BAR, 44 * BAR]],

  instruments: {
    // --- The sea and the weather: real recordings (see sampleSets.js). ---
    // The first wave, alone in the dark, started a little way in so it
    // breaks just after the song begins.
    wavesNear: { sample: 'seaWaves', volume: 0.36, ring: true, offset: 1.4, reverb: 0.25 },
    waves: { sample: 'seaWaves', volume: 0.16, ring: true, reverb: 0.3, pan: -0.1 },
    // A big wave, a little slowed: heavier, for the storm's downbeats.
    wavesDeep: { sample: 'seaWaves', volume: 0.42, ring: true, offset: 1.4, detune: -300, reverb: 0.3 },
    wind: { sample: 'windGust', volume: 0.26, ring: true, reverb: 0.2, pan: 0.15 },
    crack: { sample: 'sailSnap', drum: 'sample', volume: 0.4, ring: true, reverb: 0.3, pan: -0.2 },

    // --- The crew and the band. ---
    pianoDeep: { sample: 'grandPiano', volume: 0.5, ring: true, reverb: 0.55 },
    // The fiddle: a solo violin, close and fairly dry, like one man on deck.
    fiddle: { sample: 'soloViolin', volume: 0.5, attack: 0.02, release: 0.2, reverb: 0.3, pan: 0.08, humanize: { time: 0.008, volume: 0.12 } },
    flute: { sample: 'flute', volume: 0.22, attack: 0.03, release: 0.3, reverb: 0.4, pan: -0.15 },
    harp: { sample: 'harp', volume: 0.24, ring: true, reverb: 0.4, pan: -0.2, humanize: { time: 0.008, volume: 0.15 } },
    box: { sample: 'glock', volume: 0.22, ring: true, reverb: 0.65, pan: 0.1 },
    boxHarp: { sample: 'harp', volume: 0.2, ring: true, reverb: 0.55, pan: -0.15 },
    hornsSoft: { sample: 'hornsSoft', volume: 0.42, attack: 0.05, release: 0.4, reverb: 0.45 },
    bassoon: { sample: 'bassoon', volume: 0.3, attack: 0.04, release: 0.3, reverb: 0.4, pan: 0.15 },
    violas: { sample: 'violas', volume: 0.17, attack: 0.15, release: 0.5, reverb: 0.45, pan: -0.15 },
    cellos: { sample: 'cellos', volume: 0.28, attack: 0.1, release: 0.5, reverb: 0.35, pan: -0.2 },
    cellosPizz: { sample: 'cellosPizz', volume: 0.34, ring: true, reverb: 0.3, pan: -0.2, humanize: { time: 0.008, volume: 0.15 } },
    violinsTrem: { sample: 'violinsTrem', volume: 0.16, attack: 0.3, release: 0.7, reverb: 0.5, pan: 0.25 },
    vibesBowed: { sample: 'vibesBowed', volume: 0.15, attack: 0.3, release: 0.9, reverb: 0.55 },
    // A ship's bell, out in the weather.
    shipBell: { sample: 'chimes', volume: 0.22, ring: true, reverb: 0.6, pan: 0.3 },
    // The deck: boots on the boards and hands.
    stamp: { sample: 'concertBassDrum', drum: 'sample', volume: 0.5, ring: true, reverb: 0.3 },
    clap: { sample: 'frameDrum', drum: 'sample', volume: 0.42, ring: true, reverb: 0.3, pan: 0.15, humanize: { time: 0.004, volume: 0.15 } },
    // The crew singing: the choir on the tune.
    choirTune: { sample: 'choir', volume: 0.62, attack: 0.04, release: 0.25, reverb: 0.45 },
    choirShout: { sample: 'choir', volume: 0.5, attack: 0.01, release: 0.12, reverb: 0.4 },
    choirLowSoft: CHOIR_SOFT,
    choirMidSoft: CHOIR_SOFT,
    choirTopSoft: CHOIR_SOFT,
    choirLowSwell: CHOIR_SWELL,
    choirMidSwell: CHOIR_SWELL,
    choirTopSwell: CHOIR_SWELL,

    // --- The build: everything choked (each note stops dead), so the
    // silence before the drop really is silent. ---
    violinsBuild: { sample: 'violinsSpic', volume: 0.34, release: 0.06, reverb: 0.1, pan: 0.3, humanize: { time: 0.006, volume: 0.15 } },
    cellosBuild: { sample: 'cellosSpic', volume: 0.42, release: 0.06, reverb: 0.08, pan: -0.2, humanize: { time: 0.006, volume: 0.15 } },
    bassBuild: { sample: 'bassSpic', volume: 0.42, release: 0.06, reverb: 0.06 },
    trumpetBuild: { sample: 'trumpet', volume: 0.34, release: 0.1, reverb: 0.12, pan: -0.1 },
    tromboneBuild: { sample: 'trombone', volume: 0.5, release: 0.1, reverb: 0.1, pan: -0.15 },
    tubaBuild: { sample: 'tuba', volume: 0.48, release: 0.1, reverb: 0.08 },
    timpBuild: { sample: 'timpani', volume: 0.55, release: 0.08, reverb: 0.08 },
    timpSoft: { sample: 'timpani', volume: 0.3, ring: true, reverb: 0.3 },
    taikoBuild: { sample: 'tenorDrum', drum: 'sample', volume: 0.58, release: 0.12, gate: 2.5, reverb: 0.08 },
    snareRoll: { sample: 'snare', drum: 'sample', volume: 0.18, release: 0.08, reverb: 0.08, humanize: { time: 0.003, volume: 0.25 } },
    swell: { sample: 'cymbalSwell', volume: 0.42, release: 0.04, reverb: 0.08 },

    // --- The loud half. The tune in four octaves: piccolo and bells on top,
    // the violins and two trumpets at pitch, the violas and a trombone under
    // them, the horns and a second trombone under that, the choir singing it. ---
    trumpet: { sample: 'trumpet', volume: 0.52, release: 0.15, reverb: 0.35, pan: 0.1 },
    trumpetTwo: { sample: 'trumpet', volume: 0.38, release: 0.15, reverb: 0.4, pan: -0.12, detune: 7, humanize: { time: 0.008, volume: 0.1 } },
    violinsTune: { sample: 'violins', volume: 0.38, attack: 0.03, release: 0.35, reverb: 0.4, pan: -0.2 },
    piccolo: { sample: 'piccolo', volume: 0.24, release: 0.15, reverb: 0.35, pan: 0.2 },
    glock: { sample: 'glock', volume: 0.24, ring: true, reverb: 0.4, pan: -0.1, humanize: { time: 0.006, volume: 0.15 } },
    horns: { sample: 'horns', volume: 0.58, release: 0.2, reverb: 0.35, pan: -0.1 },
    violasTune: { sample: 'violas', volume: 0.34, attack: 0.03, release: 0.3, reverb: 0.35, pan: -0.25 },
    trombone: { sample: 'trombone', volume: 0.48, release: 0.2, reverb: 0.3, pan: -0.15 },
    tromboneLow: { sample: 'trombone', volume: 0.48, release: 0.2, reverb: 0.3, pan: 0.12, detune: -6 },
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
    // One wave breaks in the dark. Then the crew sings the first half of the
    // hook: the choir, the fiddle, low horns and a bassoon, boots on the
    // deck and hands, a drone of cellos; the wind getting up.
    intro: {
      wavesNear: [...wave(67), ...rest(3)],
      wind: [...wave(63, 8), ...rest(2), ...wave(65, 0)],
      waves: [...rest(2), ...wave(62, 4), ...rest(1)],
      choirTune: [...rest(1), ...transpose(HOOK_CALL.slice(0, 2 * BAR), -12), ...rest(1)],
      fiddle: [...rest(1), ...HOOK_CALL.slice(0, 2 * BAR), ...rest(1)],
      hornsSoft: [...rest(1), ...transpose(HOOK_CALL.slice(0, 2 * BAR), -24), ...rest(1)],
      bassoon: [...rest(1), ...transpose(HOOK_CALL.slice(0, 2 * BAR), -24), ...rest(1)],
      cellos: [...rest(1), ...sustained('Dm Bb Dm', BAR, 0, 2)],
      pianoDeep: [...rest(1), ...held('D1', 3 * BAR)],
      stamp: [...rest(1), ...repeat(STAMP, 3)],
      clap: [...rest(1), ...repeat(CLAP, 2), ...CLAP_2],
      taikoBuild: [...rest(3), ...hits('x...x...x.x.x.xx')],
      choirShout: [...rest(3), ...silent(12), midi('D4'), '.', '.', '.'],
    },

    // The whole hook with the band: the fiddle and a trumpet, the choir
    // singing it under them; the harp and strings driving, the deck drums,
    // HEY on every long note, the ship's bell; the sea under it.
    theme: {
      fiddle: HOOK,
      trumpetBuild: [...rest(4), ...HOOK.slice(4 * BAR)],
      flute: [...rest(4), ...transpose(HOOK.slice(4 * BAR), 12)],
      choirTune: transpose(HOOK, -12),
      hornsSoft: [...transpose(HOOK.slice(0, 4 * BAR), -24), ...sustained('C Gm A Dm', BAR, 0, 3)],
      harp: chordLine(CHORDS, HARP_8, 3),
      cellosSpic: chordLine(CHORDS, PEDAL_8, 2),
      bassSpic: [...rest(4), ...chordLine('C Gm A Dm', DIG, 1)],
      cellos: sustained(CHORDS, BAR, 0, 2),
      violas: sustained(CHORDS, BAR, 1, 3),
      violinsTrem: [...rest(4), ...sustained('C Gm A Dm', BAR, 2, 4)],
      stabBrass: heyOn(CHORDS, HEY, 2),
      stabHorns: heyOn(CHORDS, HEY.map((p) => (p === 0 ? 7 : p)), 2),
      choirShout: heyOn(CHORDS, HEY.map((p) => (p === 0 ? 12 : p)), 3),
      stamp: repeat(STAMP, 8),
      clap: [...repeat(CLAP, 3), ...CLAP_2, ...repeat(CLAP, 3), ...CLAP_2],
      taiko: [...rest(4), ...repeat(TAIKO, 4)],
      snare: [...rest(4), ...repeat(SNARE, 3), ...FILL],
      timpSoft: [...timp('Dm Bb Dm F', T_ON_ONE), ...rest(4)],
      shipBell: bell(8, 4),
      waves: [...wave(64, 8), ...rest(3), ...wave(61, 8), ...rest(3)],
    },

    // The storm. A gust on the downbeat; the chant creeps up through the low
    // brass a step a bar; the trumpet takes it up; the sail cracks; the
    // strings go from 8ths to 16ths and run up; the choir and the cymbal
    // swell; the drums roll tighter... and it all stops dead.
    build: {
      wind: [...wave(66), ...rest(1), ...wave(67), ...rest(1)],
      wavesDeep: [...rest(2), ...wave(66), ...rest(1)],
      crack: [...CRACK, ...hits('......x. ......x.'), ...hits('..x...x. ..x...x.'), ...rest(1)],
      tromboneBuild: CREEP,
      tubaBuild: CREEP,
      // The crew singing the chant as it climbs.
      choirTune: transpose(CREEP, 12),
      hornsSoft: CREEP,
      trumpetBuild: TRUMPET_CALL,
      violinsBuild: [...arpeggio('Dm', BAR, 4, EIGHTHS), ...arpeggio('Eb F', BAR, 4, RACE), ...RUN_UP],
      cellosBuild: [...chordLine('Dm Eb', PEDAL_8, 2), ...chordLine('F', PEDAL_16, 2), ...chordLine('A', PEDAL_STOP, 2)],
      bassBuild: [...chordLine('Dm Eb', PEDAL_8, 1), ...chordLine('F', PEDAL_16, 1), ...chordLine('A', PEDAL_STOP, 1)],
      choirLowSwell: [...rest(1), ...held('A2', 2 * BAR + 8), ...silent(8)],
      choirMidSwell: [...rest(1), ...held('E3', 2 * BAR + 8), ...silent(8)],
      choirTopSwell: [...rest(1), ...held('C#4', 2 * BAR + 8), ...silent(8)],
      timpBuild: [...timp('Dm Eb', T_QUARTERS), ...timp('F', T_EIGHTHS), ...timp('A', T_STOP)],
      snareRoll: [...rest(1), ...hits('x.x.x.x. x.x.x.x.'), ...hits('xxxxxxxx xxxxxxxx'), ...hits('xxxxxxxx ........')],
      taikoBuild: [...hits('x..x..x.x..x..x.'), ...hits('x.x.x.x.x.x.x.x.'), ...hits('x.x.x.x.x.x.x.x.'), ...hits('xxxxxxxx........')],
      stamp: [...repeat(STAMP, 2), ...rest(2)],
      swell: swellInto(4, 8),
    },

    // THE DROP. A wave, a gong, bass drums, a crash and a low BRAAAM on the
    // downbeat; then the hook on two trumpets, the violins, the piccolo and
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
      tuba: sustained(CHORDS, BAR, 0, 2),
      ...choirOn(CHORDS),
      stabBrass: [...rest(1), ...chordLine('Bb Dm F C Gm A Dm', STAB, 2)],
      stabHorns: [...rest(1), ...chordLine('Bb Dm F C Gm A Dm', STAB.map((p) => (p === 0 ? 7 : p)), 2)],
      violins: sustained(CHORDS, BAR, 1, 4),
      violinsTrem: sustained(CHORDS, BAR, 2, 4),
      violinsSpic: arpeggio(CHORDS, BAR, 4, RACE),
      violasSpic: arpeggio(CHORDS, BAR, 3, RACE_UP),
      cellosSpic: chordLine(CHORDS, DRIVE, 2),
      bassSpic: chordLine(CHORDS, DIG, 1),
      timpani: [...timp('Dm Bb Dm F C Gm A', T_POUND), ...rest(1)],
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

    // The gale: faster and harder. The answer first, high, then the chant;
    // the drums in 16ths, the cellos and basses sawing 16ths, the strings
    // racing, the piano hammering; and eight hammer blows on the A to end.
    gale: {
      trumpet: [...GALE_TUNE, ...BLOWS('A5')],
      trumpetTwo: [...GALE_TUNE, ...BLOWS('E5')],
      violinsTune: [...GALE_TUNE, ...BLOWS('A5')],
      piccolo: [...transpose(GALE_TUNE, 12), ...BLOWS('A6')],
      glock: [...transpose(GALE_TUNE, 12), ...rest(1)],
      choirTune: [...transpose(GALE_TUNE, -12), ...BLOWS('A4')],
      violasTune: [...transpose(GALE_TUNE, -12), ...BLOWS('C#4')],
      horns: [...transpose(GALE_TUNE, -24), ...BLOWS('A2')],
      trombone: [...fold(transpose(GALE_TUNE, -12), 65), ...BLOWS('E3')],
      tromboneLow: [...transpose(GALE_TUNE, -24), ...BLOWS('A2')],
      braam: [...held('C2', 14), '.', '.', ...rest(3), ...held('D2', 14), '.', '.', ...rest(3)],
      braamLow: [...held('C1', 14), '.', '.', ...rest(3), ...held('D1', 14), '.', '.', ...rest(3)],
      wavesDeep: [...wave(66), ...rest(3), ...wave(67), ...rest(3)],
      tuba: [...sustained(GALE_BASS, BAR, 0, 2), ...BLOWS('A1')],
      ...choirOn(`${GALE_CHORDS} A`),
      stabBrass: [...chordLine(GALE_BASS, STAB, 2), ...rest(1)],
      stabHorns: [...chordLine(GALE_CHORDS, STAB.map((p) => (p === 0 ? 7 : p)), 2), ...rest(1)],
      violins: [...sustained(GALE_CHORDS, BAR, 1, 4), ...rest(1)],
      violinsTrem: [...sustained(`${GALE_CHORDS} A`, BAR, 2, 4)],
      piano: [...chordLine(GALE_BASS, HAMMER, 2), ...BLOWS('A2')],
      violinsSpic: [...arpeggio(GALE_CHORDS, BAR, 4, RACE), ...BLOWS('E5')],
      violasSpic: [...arpeggio(GALE_CHORDS, BAR, 3, RACE_UP), ...BLOWS('A4')],
      cellosSpic: [...chordLine(GALE_BASS, PEDAL_16, 2), ...BLOWS('A2')],
      bassSpic: [...chordLine(GALE_BASS, PEDAL_16, 1), ...BLOWS('A1')],
      timpani: [...timp('C G A D D Bb D', T_GALLOP), ...BLOWS('A2')],
      bassDrum: [...repeat(KICK_4, 7), ...HAMMERS],
      bigDrum: [...every(7, 1), ...HAMMERS],
      tom: [...repeat(TOM, 7), ...rest(1)],
      taiko: [...repeat(TAIKO_16, 7), ...HAMMERS],
      taikoHigh: [...repeat(TAIKO_HI_2, 3), ...FILL, ...repeat(TAIKO_HI_2, 3), ...FILL],
      snare: [...repeat(SNARE_16, 3), ...FILL, ...repeat(SNARE_16, 3), ...HAMMERS],
      kick: [...repeat(KICK_4, 7), ...HAMMERS],
      shipBell: [...bell(7, 2), ...rest(1)],
      crack: [...repeat(hits('..x...x. ..x...x.'), 7), ...rest(1)],
      crash: [...every(7, 2), ...HIT],
      gong: [...HIT, ...rest(3), ...HIT, ...rest(3)],
      impact: [...every(7, 2), ...HAMMERS],
      boom: [...every(7, 1), ...HAMMERS],
    },

    // The bottom drops out: one deep hit and a wave, then only the sea, the
    // choir and a bowed bell; the chant on a music box, in the major; the
    // fiddle far off; a roll, the swell... one beat of silence.
    hush: cutEnd({
      impact: [...HIT, ...rest(3)],
      boom: [...HIT, ...rest(3)],
      wavesNear: [...wave(66), ...rest(3)],
      waves: [...rest(1), ...wave(63, 4), ...wave(60, 8), ...wave(64, 0)],
      box: transpose(BOX_CALL, 12),
      boxHarp: BOX_CALL,
      fiddle: FAR_FIDDLE,
      ...rename(choirOn(HUSH_CHORDS), 'Soft'),
      choirLowSwell: [...rest(2), ...held('A2', 2 * BAR)],
      choirTopSwell: [...rest(2), ...held('E4', 2 * BAR)],
      violinsTrem: sustained(HUSH_CHORDS, BAR, 1, 5),
      vibesBowed: sustained(HUSH_CHORDS, BAR, 0, 4),
      timpRoll: [...rest(3), ...timpRoll('A')],
      snareRoll: [...rest(3), ...hits('x.x.x.x. xxxxxxxx')],
      taikoBuild: [...rest(3), ...hits('x...x...x.x.x.x.')],
      swell: swellInto(4, 4),
    }, 4),

    // Up a step, and everything there is: the hook on the trumpets,
    // violins, piccolo and bells with the choir singing it, the horns and
    // trombones under them, the piano hammering, the drums doubled. In the
    // last bar the foghorn goes by in four quick notes, and then nothing.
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
      braam: [...held('D2', 14), '.', '.', ...rest(7)],
      braamFlat: [...held('D2', 14), '.', '.', ...rest(7)],
      braamLow: [...held('D1', 14), '.', '.', ...rest(7)],
      braamHorn: [...held('D3', 14), '.', '.', ...rest(7)],
      wavesDeep: [...wave(67), ...rest(7)],
      tuba: sustained(CHORDS, BAR, 0, 2),
      ...choirOn(CHORDS),
      stabBrass: [...rest(1), ...chordLine('Bb Dm F C Gm', STAB, 2), ...rest(2)],
      stabHorns: [...rest(1), ...chordLine('Bb Dm F C Gm', STAB.map((p) => (p === 0 ? 7 : p)), 2), ...rest(2)],
      violins: sustained(CHORDS, BAR, 1, 4),
      violinsTrem: sustained(CHORDS, BAR, 2, 4),
      piano: chordLine(CHORDS, HAMMER, 3),
      violinsSpic: arpeggio(CHORDS, BAR, 4, RACE),
      violasSpic: arpeggio(CHORDS, BAR, 3, RACE_UP),
      cellosSpic: chordLine(CHORDS, PEDAL_16, 2),
      bassSpic: chordLine(CHORDS, DIG, 1),
      // (The last two bars' drums are the choked ones, and the last crash
      // is at bar 5, so the silence is silent.)
      timpani: [...timp('Dm Bb Dm F C Gm', T_GALLOP), ...rest(2)],
      timpBuild: [...rest(6), ...timp('A', T_GALLOP), ...timp('Dm', [0, '.', 0, '.', 0, '.', 0, '.', ...silent(8)])],
      bassDrum: [...repeat(KICK_4, 6), ...rest(2)],
      bigDrum: [...every(6, 1), ...rest(2)],
      tom: [...repeat(TOM, 6), ...rest(2)],
      taiko: [...repeat(TAIKO_16, 6), ...rest(2)],
      taikoBuild: [...rest(6), ...TAIKO_2, ...hits('x.x.x.x.........')],
      taikoHigh: [...repeat(TAIKO_HI_2, 5), ...FILL, ...rest(2)],
      snare: [...repeat(SNARE_2, 5), ...FILL, ...rest(2)],
      snareRoll: [...rest(6), ...hits('x.x.x.x.x.x.xxxx'), ...hits('x.x.x.x.........')],
      kick: [...repeat(KICK_4, 7), ...hits('x.x.x.x.........')],
      shipBell: [...bell(6, 2), ...rest(2)],
      crack: [...repeat(CRACK, 6), ...rest(2)],
      crash: [...every(6, 2), ...rest(2)],
      gong: [...HIT, ...rest(7)],
      impact: [...hits('x...x... ........'), ...rest(3), ...HIT, ...rest(3)],
      boom: [...every(6, 1), ...rest(2)],
      pianoDeep: [...chordLine('Dm Bb Dm F C Gm', T_ON_ONE, 1), ...rest(2)],
      cellos: [...sustained('Dm Bb Dm F C Gm A', BAR, 0, 2), ...rest(1)],
    }, 8), UP),

    // ONE HIT, for the title: the whole orchestra and the choir on one note
    // and its fifth, held, with a roll under it dying away, and a wave; a
    // second hit a bar later; then the music box takes the chant once more,
    // in the major.
    title: shiftSection({
      trumpet: [...held('D5', 2 * BAR), ...rest(0.5)],
      trumpetTwo: [...held('A4', 2 * BAR), ...rest(0.5)],
      violinsTune: held('D6', 2.5 * BAR),
      horns: [...held('D3', 2 * BAR), ...rest(0.5)],
      trombone: [...held('A2', 2 * BAR), ...rest(0.5)],
      tromboneLow: [...held('D2', 2 * BAR), ...rest(0.5)],
      cellosSpic: [...chordLine('D D', PEDAL_16, 2), ...rest(0.5)],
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
      timpani: [...timp('D', T_ON_ONE), ...timp('D', T_ON_ONE), ...rest(0.5)],
      timpRoll: [...timpRoll('D', 2 * BAR), ...rest(0.5)],
      box: transpose(TITLE_BOX.slice(0, 2.5 * BAR), 12),
      boxHarp: TITLE_BOX.slice(0, 2.5 * BAR),
      wavesDeep: wave(67, 0, 2.5),
      bassDrum: [...HIT, ...rest(1.5)],
      bigDrum: [...HIT, ...HIT, ...rest(0.5)],
      taiko: [...HIT, ...HIT, ...rest(0.5)],
      gong: [...HIT, ...rest(1.5)],
      impact: [...HIT, ...HIT, ...rest(0.5)],
      crash: [...HIT, ...HIT, ...rest(0.5)],
      kick: [...HIT, ...rest(1.5)],
      boom: [...HIT, ...HIT, ...rest(0.5)],
      bassSpic: [...chordLine('D D', PEDAL_16, 1), ...rest(0.5)],
    }, UP),

    // The sea, quietly, under the trailer's last words (a sunny beach);
    // then two notes of the chant on the music box, and a full stop.
    tag: shiftSection({
      waves: [...wave(63, 0), ...wave(61, 8), ...wave(62, 0), ...rest(1.5)],
      box: [...rest(3), ...transpose(TAG_BOX, 12), ...rest(0.5)],
      boxHarp: [...rest(3), ...TAG_BOX, ...rest(0.5)],
      pianoDeep: [...rest(4), ...held('D1', 8)],
      cellosPizz: [...rest(4), ...held('D2', 8)],
      impact: [...rest(4), ...hits('x.......')],
      boom: [...rest(4), ...hits('x.......')],
    }, UP),
  },

  order: ['intro', 'theme', 'build', 'drop', 'gale', 'hush', 'finale', 'title', 'tag'],
};
