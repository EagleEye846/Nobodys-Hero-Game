import { melody, chordLine, sustained, arpeggio, transpose, hits, repeat, midi } from '../../audio/notation.js';

// "First to Fall" (draft title): the song for the Chapter 4 trailer
// (tools/trailer4.html), played by a real orchestra and choir (recordings
// from assets/audio/samples/, not synths), the way "Nobody Came"
// (trailerTheme.js) was. Written new on 24 November 2026; the song that was
// here before ("Once, Somebody Came") is kept in notes/music-backup-2026-11-24/.
//
// Two small tunes, and the whole song is the one answering the other:
//
//   THE FALLING STAR (parts/starGuardians.js): the high note, down to the
//     fifth, a semitone slip, and the drop onto the low note. On the
//     dominant here (G D C# G), so the note it lands on is...
//   THE FIRST CELL (parts/chapter4.js): up a fourth, up a third, a step
//     back (G C Eb D in C minor; it's also how "Once, a Promise" starts,
//     so it's the game's own theme in a minor coat). The star falls, lands,
//     and the hook climbs out of where it landed.
//
// The hook is eight bars: the cell, a reach up a sixth, down, the cell
// again, a higher reach, and the star falling through the last bar back onto
// the note the cell starts from. It's heard three times: alone on a solo
// violin in the dark, on all the brass at the drop, and on everything there
// is, a step higher, with the choir singing it, for the finale. (Its first
// half is on the music box from the second bar, so the tune is there from
// the start.)
//
// C minor, then D minor; 150 BPM, a step is a 16th note, so a bar is 1.6
// seconds. 55 bars, about 90 seconds with the last note ringing:
//
//   intro     8 bars  0:00  black: one low piano note; the hook's first half,
//                           alone on a music box; a choir breathes in; a
//                           horn asks the cell; the star falls into...
//   theme     8 bars  0:13  the hook, alone, on a solo violin over glass
//                           and plucked cellos; a heartbeat starts
//   build     4 bars  0:26  the strings race, the cell creeps up through
//                           the low brass, the choir swells... then two
//                           beats of dead silence
//   (two beats of dead silence: `gaps`, so not even the hall rings on)
//   drop      8 bars  0:32  THE DROP: the hook on all the brass, war drums
//   shower    8 bars  0:45  the star falling from higher and higher on the
//                           trumpets, the low brass answering with the cell,
//                           the bass climbing a step a bar
//   hush      4 bars  0:58  the bottom drops out: the choir, and the cell in
//                           its own bright key on a music box; a roll...
//   finale    8 bars  1:04  up a step: the hook on everything, the choir
//                           singing it; the star falls, two beats of silence
//   title     4 bars  1:17  ONE HIT for the title card; the music box asks
//                           the cell once more, in the major
//   tag       3 bars  1:23  near-silence (room for the king in the trailer),
//                           two notes of it, and a full stop
//
// tools/trailer4.html cuts its shots on these bars. The only synths are a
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

// --- The hook, in C minor. ---
const HOOK_HEAD = `
  G4 C5 - Eb5 - - D5 - | Eb5 - - C5 - - Ab5 - | G5 - - - F5 - Eb5 - | F5 - - D5 - - Bb4 - |
  G4 C5 - Eb5 - - D5 - | Eb5 - - Ab5 - - C6 - | Bb5 - - Ab5 - - F5 - |
`;
// Its last bar: the star, falling onto the note the cell starts from.
const HOOK = tune(`${HOOK_HEAD} G5 D5 Db5 - G4 - - - |`);
// For the finale: the star in two beats, and then nothing.
const HOOK_STOP = tune(`${HOOK_HEAD} G5 D5 Db5 G4 . . . . |`);
const CHORDS = 'Cm Ab Eb Bb Cm Ab Db G';

// --- The intro. The star, far off and slow (a note every two beats, then
// longer); and the cell, asked by one horn. ---
const STAR_LAND = tune('G5 - D5 - Db5 - - - | ');
const HORN_ASKS = tune('G3 - - - C4 - - - | Eb4 - - - D4 - - - | - - - - - - - - | - - - - . . . .');
// The glass: the cell's four notes turning over and over, and never
// changing while the chords move under it.
const GLASS = tune('G5 C6 Eb6 D6 G5 C6 Eb6 D6');
const glass = (bars) => repeat(GLASS, bars);

// --- The build. The cell creeping up through the low brass, a horn climb,
// and the violins running up into the silence. ---
const CREEP = tune('G2 - - - C3 - - - | Eb3 - - - D3 - - - | G2 - - - - - - - | G2 - - - . . . .');
const HORN_CLIMB = tune('B3 - - - D4 - - - | F4 - Ab4 - . . . .');
const RUN_UP = run('G5 Ab5 A5 Bb5 B5 C6 C#6 D6 . . . . . . . .');

// --- The shower: the star from C, from E flat, from G; the cell answering
// underneath in whatever key the bass has climbed to; then stars on every
// beat, and eight hammer blows on the dominant. ---
const STAR_CALLS = tune(`
  C6 G5 Gb5 - C5 - - - | . . . . . . . . | Eb6 Bb5 A5 - Eb5 - - - | . . . . . . . . |
  G6 D6 Db6 - G5 - - - | . . . . . . . . | Bb5 F5 E5 Bb4 D6 A5 Ab5 D5 |
`);
// The eight hammer blows, in 16ths: the 3-3-2 and a run of four.
const BLOWS = (note) => run(`${note} . . ${note} . . ${note} . ${note} . ${note} . ${note} ${note} ${note} ${note}`);
const STAR_SHOWER = [...STAR_CALLS, ...BLOWS('G5')];
// While the low brass answer, the violins and piccolo scatter upward.
const SCATTER = run(`
  . . . . . . . . . . . . . . . . | F5 Bb5 D6 F6 D6 Bb5 F6 Bb6 F6 D6 Bb5 D6 F6 Bb6 D7 . |
  . . . . . . . . . . . . . . . . | C6 F6 Ab6 C7 Ab6 F6 C7 F6 Ab6 C7 F6 Ab6 C7 Ab6 C7 . |
  . . . . . . . . . . . . . . . . | Eb6 Ab6 C7 Eb7 C7 Ab6 Eb7 Ab6 C7 Eb7 Ab6 C7 Eb7 C7 Eb7 . |
  . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . . |
`);
const CELL_ANSWERS = tune(`
  . . . . . . . . | F3 Bb3 - D4 - - C4 - | . . . . . . . . | C4 F4 - Ab4 - - G4 - |
  . . . . . . . . | Eb4 Ab4 - C5 - - Bb4 - | Bb3 - - - D4 - - - |
`);
const SHOWER_CHORDS = 'Cm Bb Eb Fm Gm Ab Bb G';
// The bass, a step a bar: C D Eb F G Ab Bb B.
const SHOWER_BASS = 'C D Eb F G Ab Bb B';

// --- The hush: the cell in its own bright key (A flat), slowly, on the
// music box; a solo violin leaning up into the new key. ---
const BOX_CELL = tune('Eb5 - - - Ab5 - - - | C6 - - - Bb5 - - - | . . . . . . . . | . . . . . . . .');
const LEAN = tune('. . . . . . . . | . . . . . . . . | F5 - - - Bb5 - - - | C#6 - - - - - - -');
const HUSH_CHORDS = 'Ab Fm Bb A';

// --- The title: one note, held; and the cell once more, in the major. ---
const TITLE_BOX = tune('. . . . . . . . | . . . . G5 - C6 - | E6 - - - D6 - - - | - - - - - - - -');
const TAG_BOX = tune('G5 - - - C6 - - - | . . . . . . . .');

// --- Patterns, as semitones above each chord's root. ---
const DRIVE = [0, '.', 0, 12, '.', 0, 12, '.', 0, '.', 0, 12, '.', 0, 12, 7];
const DRIVE_OCT = [0, '.', 0, 12, '.', 0, 12, '.', 0, '.', 0, 12, '.', 0, 12, 12];
const DIG = [0, '.', '.', 0, '.', '.', 0, '.', 0, '.', '.', 0, '.', '.', 0, 0];
const RACE = [0, 7, 12, 'third', 12, 7, 'tenth', 7];
const RACE_UP = [12, 'tenth', 19, 24, 19, 'tenth', 12, 7];
const EIGHTHS = [0, '.', 7, '.', 12, '.', 7, '.'];
const HAMMER = [12, '.', '.', 12, '.', '.', 12, '.', 12, '.', '.', 12, '.', '.', 19, '.'];
const WALK = [0, '-', '-', '-', 'third', '-', '-', '-', 7, '-', '-', '-', 'third', '-', '-', '-'];
const PEDAL_8 = [0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.'];
const PEDAL_16 = Array(16).fill(0);
const PEDAL_STOP = [...Array(8).fill(0), ...silent(8)];
// The whole orchestra on the 3-3-2, for the stabs under the tune.
const STAB = [0, '.', '.', 0, '.', '.', 0, '.', '.', '.', 0, '.', 0, '.', '.', '.'];

// --- Timpani: every chord's root lands between F2 and E3, where the real
// drums are tuned. -5 is the fifth below. ---
const timpRoot = (chord) => 41 + ((midi(`${chord.replace(/m$/, '')}4`) % 12) - 5 + 12) % 12;
const timp = (chords, pattern) => chords.split(/\s+/).filter(Boolean).flatMap((chord) => pattern.map((p) => (typeof p === 'number' ? timpRoot(chord) + p : p)));
const T_ON_ONE = [0, ...Array(15).fill('.')];
const T_HEART = [0, '.', '.', 0, ...Array(12).fill('.')];
const T_QUARTERS = [0, '-', '-', '-', 0, '-', '-', '-', 0, '-', '-', '-', 0, '-', '-', '-'];
const T_EIGHTHS = [0, '-', 0, '-', 0, '-', 0, '-', 0, '-', 0, '-', 0, '-', -5, '-'];
const T_STOP = [0, 0, 0, 0, 0, 0, 0, 0, ...silent(8)];
const T_POUND = [0, '.', '.', 0, '.', '.', -5, '.', 0, '.', '.', 0, '.', '.', -5, 0];
const T_GALLOP = [0, '.', 0, 0, '.', 0, -5, '.', 0, '.', 0, 0, '.', 0, -5, 0];
const timpRoll = (chord, steps = BAR) => held(timpRoot(chord), steps);

// --- Drums. ---
const HIT = hits('x....... ........');
const BASS_DRUM = hits('x....... x.......');
const TAIKO = hits('x..x..x. x..x..x.');
const TAIKO_2 = hits('x.xx.xx. x.xx.xx.');
const TAIKO_HI = hits('....x..x ..x.x.xx');
const TAIKO_HI_2 = hits('x.xx.xx. x.xx.xxx');
const SNARE = hits('....x... ....x...');
const SNARE_2 = hits('....x..x .x..x.xx');
const FILL = hits('x.x.xxxx xxxxxxxx');
const KICK = hits('x.....x. ..x.....');
const KICK_4 = hits('x...x... x...x...');
const TOM = hits('..x...x. ..x..x..');
const PICK = hits('..x...x. ..x...x.');
const HAMMERS = hits('x..x..x. x.x.xxxx');
const every = (bars, n) => Array.from({ length: bars }, (_, i) => (i % n === 0 ? HIT : rest(1))).flat();
// The cymbal swell is loudest 3.18s in (sampleSets.js): at 150 BPM that's
// 32 steps, two bars, so it starts two bars before where it should peak.
const SWELL_STEPS = 32;
const swellInto = (bars, silentSteps = 0) => {
  const before = bars * BAR - SWELL_STEPS - silentSteps;
  return [...silent(before), ...held(60, SWELL_STEPS), ...silent(silentSteps)];
};

// Shifts every pitched track in a section, leaving the drums alone.
const UNPITCHED = ['kick', 'boom', 'snare', 'snareRoll', 'taikoBuild', 'impact', 'crash', 'gong', 'bassDrum', 'bigDrum', 'tom', 'taiko', 'taikoHigh', 'swell', 'frameDrum', 'anvil', 'anvilFar'];
function shiftSection(section, semitones) {
  return Object.fromEntries(Object.entries(section).map(([track, steps]) => [track, UNPITCHED.includes(track) ? steps : transpose(steps, semitones)]));
}
// The finale and everything after it are written in C minor and played a step up.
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
// The same choir, swelling over two bars and a bit: the build's crescendo.
const CHOIR_SWELL = { sample: 'choir', volume: 0.6, attack: 3.6, release: 0.08, reverb: 0.1 };

export const TRAILER_FIRST_THEME = {
  title: 'First to Fall',
  bpm: 150,
  stepsPerBeat: 4,
  loop: false,
  // Lots of real instruments at once, through a limiter (see songOutput in
  // src/audio/music.js), so it can be loud without the hits clipping.
  volume: 0.62,
  limit: 1.4,
  // The two beats before the drop and before the title, and the last beat
  // of the hush: dead silence, hall and all (see `gaps` in src/audio/music.js).
  gaps: [[19.5 * BAR, 20 * BAR], [39.75 * BAR, 40 * BAR], [47.5 * BAR, 48 * BAR]],

  instruments: {
    // --- The quiet half. ---
    pianoDeep: { sample: 'grandPiano', volume: 0.5, ring: true, reverb: 0.55 },
    pianoBell: { sample: 'grandPiano', volume: 0.42, ring: true, reverb: 0.6 },
    // The music box, far off: a glockenspiel in a lot of hall.
    box: { sample: 'glock', volume: 0.22, ring: true, reverb: 0.65, pan: 0.1 },
    boxHarp: { sample: 'harp', volume: 0.2, ring: true, reverb: 0.55, pan: -0.15 },
    glass: { sample: 'glass', volume: 0.13, ring: true, reverb: 0.55, pan: 0.2, humanize: { time: 0.008, volume: 0.2 } },
    glassHarp: { sample: 'harp', volume: 0.12, ring: true, reverb: 0.45, pan: -0.25, humanize: { time: 0.01, volume: 0.2 } },
    soloViolin: { sample: 'soloViolin', volume: 0.42, release: 0.4, reverb: 0.5, pan: 0.1 },
    flute: { sample: 'flute', volume: 0.18, attack: 0.03, release: 0.3, reverb: 0.45, pan: -0.1 },
    hornsSoft: { sample: 'hornsSoft', volume: 0.32, attack: 0.2, release: 0.6, reverb: 0.5 },
    violas: { sample: 'violas', volume: 0.17, attack: 0.15, release: 0.5, reverb: 0.45, pan: -0.15 },
    cellos: { sample: 'cellos', volume: 0.28, attack: 0.1, release: 0.5, reverb: 0.35, pan: -0.2 },
    cellosPizz: { sample: 'cellosPizz', volume: 0.3, ring: true, reverb: 0.3, pan: -0.2, humanize: { time: 0.008, volume: 0.15 } },
    violinsTrem: { sample: 'violinsTrem', volume: 0.16, attack: 0.3, release: 0.7, reverb: 0.5, pan: 0.25 },
    violasTrem: { sample: 'violasTrem', volume: 0.16, attack: 0.3, release: 0.7, reverb: 0.5, pan: -0.2 },
    vibesBowed: { sample: 'vibesBowed', volume: 0.17, attack: 0.3, release: 0.9, reverb: 0.55 },
    choirLowSoft: CHOIR_SOFT,
    choirMidSoft: CHOIR_SOFT,
    choirTopSoft: CHOIR_SOFT,
    choirLowSwell: CHOIR_SWELL,
    choirMidSwell: CHOIR_SWELL,
    choirTopSwell: CHOIR_SWELL,

    // --- The build: everything choked (each note stops dead), so the
    // silence before the drop really is silent. ---
    violinsBuild: { sample: 'violinsSpic', volume: 0.22, release: 0.06, reverb: 0.1, pan: 0.3, humanize: { time: 0.006, volume: 0.15 } },
    cellosBuild: { sample: 'cellosSpic', volume: 0.26, release: 0.06, reverb: 0.08, pan: -0.2, humanize: { time: 0.006, volume: 0.15 } },
    bassBuild: { sample: 'bassSpic', volume: 0.28, release: 0.06, reverb: 0.06 },
    hornsBuild: { sample: 'trumpet', volume: 0.24, release: 0.1, reverb: 0.1, pan: -0.1 },
    tromboneBuild: { sample: 'trombone', volume: 0.28, release: 0.1, reverb: 0.1, pan: -0.15 },
    tubaBuild: { sample: 'tuba', volume: 0.3, release: 0.1, reverb: 0.08 },
    timpBuild: { sample: 'timpani', volume: 0.36, release: 0.08, reverb: 0.08 },
    timpSoft: { sample: 'timpani', volume: 0.3, ring: true, reverb: 0.3 },
    taikoBuild: { sample: 'tenorDrum', drum: 'sample', volume: 0.42, release: 0.12, gate: 2.5, reverb: 0.08 },
    snareRoll: { sample: 'snare', drum: 'sample', volume: 0.16, release: 0.08, reverb: 0.08, humanize: { time: 0.003, volume: 0.25 } },
    swell: { sample: 'cymbalSwell', volume: 0.4, release: 0.04, reverb: 0.08 },

    // --- The loud half. The tune in four octaves: violins and piccolo on
    // top, three trumpets at pitch, horns and a trombone under them, and a
    // second trombone under that. ---
    trumpet: { sample: 'trumpet', volume: 0.5, release: 0.15, reverb: 0.35, pan: 0.1 },
    trumpetTwo: { sample: 'trumpet', volume: 0.36, release: 0.15, reverb: 0.4, pan: -0.12, detune: 7, humanize: { time: 0.008, volume: 0.1 } },
    violinsHigh: { sample: 'violins', volume: 0.36, attack: 0.03, release: 0.35, reverb: 0.4, pan: 0.25 },
    violinsTune: { sample: 'violins', volume: 0.36, attack: 0.03, release: 0.35, reverb: 0.4, pan: -0.2 },
    piccolo: { sample: 'piccolo', volume: 0.26, release: 0.15, reverb: 0.35, pan: 0.2 },
    glock: { sample: 'glock', volume: 0.26, ring: true, reverb: 0.4, pan: -0.1, humanize: { time: 0.006, volume: 0.15 } },
    horns: { sample: 'horns', volume: 0.55, release: 0.2, reverb: 0.35, pan: -0.1 },
    // The tune an octave down on the violas (the horns play it two down:
    // their recordings have a gap where one octave down would sit).
    violasTune: { sample: 'violas', volume: 0.34, attack: 0.03, release: 0.3, reverb: 0.35, pan: -0.25 },
    trombone: { sample: 'trombone', volume: 0.46, release: 0.2, reverb: 0.3, pan: -0.15 },
    tromboneLow: { sample: 'trombone', volume: 0.46, release: 0.2, reverb: 0.3, pan: 0.12, detune: -6 },
    tuba: { sample: 'tuba', volume: 0.55, release: 0.25, reverb: 0.25 },
    // The orchestra's stabs on the 3-3-2 under the tune.
    stabBrass: { sample: 'trombone', volume: 0.36, release: 0.08, reverb: 0.3, pan: 0.15 },
    stabHorns: { sample: 'horns', volume: 0.34, release: 0.08, reverb: 0.3, pan: -0.2 },
    choirLow: CHOIR,
    choirMid: CHOIR,
    choirTop: CHOIR,
    // The choir on the tune itself, for the finale.
    choirTune: { sample: 'choir', volume: 0.62, attack: 0.05, release: 0.3, reverb: 0.45 },
    violins: { sample: 'violins', volume: 0.36, attack: 0.04, release: 0.4, reverb: 0.35, pan: 0.25 },
    violinsSpic: { sample: 'violinsSpic', volume: 0.36, release: 0.06, reverb: 0.25, pan: 0.3, humanize: { time: 0.006, volume: 0.15 } },
    violasSpic: { sample: 'violinsSpic', volume: 0.3, release: 0.06, reverb: 0.25, pan: -0.3, humanize: { time: 0.006, volume: 0.15 } },
    cellosSpic: { sample: 'cellosSpic', volume: 0.48, release: 0.06, reverb: 0.2, pan: -0.2, humanize: { time: 0.006, volume: 0.15 } },
    bassSpic: { sample: 'bassSpic', volume: 0.55, release: 0.06, reverb: 0.15 },
    piano: { sample: 'piano', volume: 0.5, ring: true, reverb: 0.3, humanize: { time: 0.008, volume: 0.15 } },
    timpani: { sample: 'timpani', volume: 0.72, ring: true, reverb: 0.3 },
    timpRoll: { sample: 'timpaniRoll', volume: 0.6, release: 0.3, reverb: 0.3 },
    bassDrum: { sample: 'bassDrum', drum: 'sample', volume: 0.8, ring: true, reverb: 0.3 },
    bigDrum: { sample: 'concertBassDrum', drum: 'sample', volume: 0.6, ring: true, reverb: 0.35 },
    tom: { sample: 'tom', drum: 'sample', volume: 0.42, ring: true, reverb: 0.25, pan: -0.2, humanize: { time: 0.004, volume: 0.2 } },
    taiko: { sample: 'tenorDrum', drum: 'sample', volume: 0.62, ring: true, reverb: 0.25, humanize: { time: 0.004, volume: 0.15 } },
    taikoHigh: { sample: 'tenorDrumHigh', drum: 'sample', volume: 0.42, ring: true, reverb: 0.25, pan: 0.2, humanize: { time: 0.004, volume: 0.2 } },
    snare: { sample: 'snare', drum: 'sample', volume: 0.46, ring: true, reverb: 0.25, humanize: { time: 0.003, volume: 0.2 } },
    crash: { sample: 'crash', drum: 'sample', volume: 0.45, ring: true, reverb: 0.3 },
    // A pick on rock, down a drift: the mines, in the drums.
    anvil: { sample: 'anvil', drum: 'sample', volume: 0.3, ring: true, reverb: 0.45, pan: 0.3, humanize: { time: 0.004, volume: 0.2 } },
    anvilFar: { sample: 'anvil', drum: 'sample', volume: 0.16, ring: true, reverb: 0.8, pan: -0.3 },
    // The BRAAAM: low trombones, a tuba and horns on one note, each a
    // little out with the others.
    braam: { sample: 'trombone', volume: 0.8, release: 0.6, reverb: 0.45 },
    braamFlat: { sample: 'trombone', volume: 0.6, release: 0.6, reverb: 0.45, detune: -14, pan: -0.3 },
    braamLow: { sample: 'tuba', volume: 0.7, release: 0.6, reverb: 0.4, detune: 9 },
    braamHorn: { sample: 'horns', volume: 0.5, release: 0.6, reverb: 0.45, detune: 12, pan: 0.3 },
    // The deepest bass drum, on the downbeats that matter.
    impact: { sample: 'bassDrumDeep', drum: 'sample', volume: 1, ring: true, reverb: 0.4 },
    gong: { sample: 'gong', drum: 'sample', volume: 0.6, ring: true, reverb: 0.3 },
    kick: { drum: 'kick', volume: 0.5 },
    boom: { drum: 'boom', volume: 0.9 },
  },

  sections: {
    // Black. One low note on the piano. The star, far off, on a music box,
    // slipping onto a note that grates against it; the choir breathes in
    // under it; one horn asks the cell and gets no answer; the glass starts
    // to turn.
    intro: {
      pianoDeep: [...held('C1', 4 * BAR), ...held('C1', 4 * BAR)],
      pianoBell: [...held('C2', 4 * BAR), ...held('C2', 4 * BAR)],
      // The hook's first half, alone on the music box: the tune is there
      // from the second bar. Then the star, falling into the violin's hook.
      box: [...rest(1), ...transpose(HOOK.slice(0, 4 * BAR), 12), ...rest(2), ...transpose(STAR_LAND, 12)],
      boxHarp: [...rest(1), ...HOOK.slice(0, 4 * BAR), ...rest(2), ...STAR_LAND],
      cellos: [...rest(2), ...held('C2', 6 * BAR)],
      vibesBowed: [...rest(2), ...held('G3', 3 * BAR), ...held('Ab3', 3 * BAR)],
      ...rename({
        choirLow: [...rest(3), ...held('C3', 3 * BAR), ...held('Ab2', 2 * BAR)],
        choirMid: [...rest(3), ...held('G3', 3 * BAR), ...held('Eb3', 2 * BAR)],
        choirTop: [...rest(4), ...held('Eb4', 2 * BAR), ...held('C4', 2 * BAR)],
      }, 'Soft'),
      violinsTrem: [...rest(4), ...held('G5', 4 * BAR)],
      hornsSoft: [...rest(5), ...HORN_ASKS.slice(0, 3 * BAR)],
      glass: [...rest(6), ...glass(2)],
      timpSoft: [...rest(6), ...timp('C C', T_HEART)],
    },

    // The hook, alone: a solo violin up high over the glass and plucked
    // cellos walking; half way, the strings and horns come in under it, a
    // flute joins, the heartbeat starts, and the violins start to tick.
    theme: {
      soloViolin: transpose(HOOK, 12),
      flute: [...rest(4), ...HOOK.slice(4 * BAR)],
      glass: glass(8),
      glassHarp: glass(8),
      cellosPizz: chordLine(CHORDS, WALK, 2),
      violas: sustained(CHORDS, BAR, 1, 3),
      ...rename(choirOn(CHORDS), 'Soft'),
      cellos: [...rest(4), ...sustained('Cm Ab Db G', BAR, 0, 2)],
      hornsSoft: [...rest(4), ...sustained('Cm Ab Db G', BAR, 2, 3)],
      violinsTrem: [...rest(4), ...sustained('Cm Ab Db G', BAR, 2, 5)],
      timpSoft: [...rest(2), ...timp('Eb Bb C Ab Db G', T_HEART)],
      violinsBuild: [...rest(4), ...arpeggio('Cm Ab Db G', BAR, 4, EIGHTHS)],
      taikoBuild: [...rest(6), ...hits('x.......x.......'), ...hits('x...x...x...x...')],
      anvilFar: [...rest(1), ...hits('........x.......'), ...rest(1), ...hits('........x.......'), ...rest(1), ...hits('........x.......'), ...rest(2)],
    },

    // Everything winds up: the strings go from 8ths to 16ths, the cell
    // creeps up through the low brass, the horns climb, the choir and the
    // cymbal swell, the drums roll tighter... and it all stops dead, two
    // beats before the drop.
    build: {
      glass: [...glass(2), ...rest(2)],
      violinsBuild: [...arpeggio('Ab', BAR, 4, EIGHTHS), ...arpeggio('Db G', BAR, 4, RACE), ...RUN_UP],
      cellosBuild: [...chordLine('Ab Db', PEDAL_8, 2), ...chordLine('G', PEDAL_16, 2), ...chordLine('G', PEDAL_STOP, 2)],
      bassBuild: [...chordLine('Ab Db', PEDAL_8, 1), ...chordLine('G', PEDAL_16, 1), ...chordLine('G', PEDAL_STOP, 1)],
      tromboneBuild: CREEP,
      tubaBuild: CREEP,
      hornsBuild: [...rest(2), ...HORN_CLIMB],
      choirLowSwell: [...rest(1), ...held('G2', 2 * BAR + 8), ...silent(8)],
      choirMidSwell: [...rest(1), ...held('D3', 2 * BAR + 8), ...silent(8)],
      choirTopSwell: [...rest(1), ...held('B3', 2 * BAR + 8), ...silent(8)],
      timpBuild: [...timp('Ab Db', T_QUARTERS), ...timp('G', T_EIGHTHS), ...timp('G', T_STOP)],
      snareRoll: [...rest(1), ...hits('x.x.x.x. x.x.x.x.'), ...hits('xxxxxxxx xxxxxxxx'), ...hits('xxxxxxxx ........')],
      taikoBuild: [...hits('x...x...x...x...'), ...hits('x...x...x...x...'), ...hits('x.x.x.x.x.x.x.x.'), ...hits('xxxxxxxx........')],
      swell: swellInto(4, 8),
    },

    // THE DROP. Gong, bass drums, crash and a low BRAAAM on the downbeat;
    // then the hook on three trumpets, horns and trombones in three
    // octaves with the violins on top, the choir on the chords, the rest of
    // the brass stabbing the 3-3-2, the strings racing, the basses digging
    // in, timpani and war drums pounding, a pick ringing on the off-beats.
    drop: {
      trumpet: HOOK,
      trumpetTwo: HOOK,
      violinsHigh: transpose(HOOK, 12),
      violinsTune: HOOK,
      violasTune: transpose(HOOK, -12),
      horns: transpose(HOOK, -24),
      trombone: fold(transpose(HOOK, -12), 65),
      tromboneLow: transpose(HOOK, -24),
      braam: [...held('C2', 14), '.', '.', ...rest(7)],
      braamFlat: [...held('C2', 14), '.', '.', ...rest(7)],
      braamLow: [...held('C1', 14), '.', '.', ...rest(7)],
      braamHorn: [...held('C3', 14), '.', '.', ...rest(7)],
      tuba: sustained(CHORDS, BAR, 0, 1),
      ...choirOn(CHORDS),
      stabBrass: [...rest(1), ...chordLine('Ab Eb Bb Cm Ab Db G', STAB, 2)],
      stabHorns: [...rest(1), ...chordLine('Ab Eb Bb Cm Ab Db G', STAB.map((p) => (p === 0 ? 7 : p)), 2)],
      violins: sustained(CHORDS, BAR, 1, 4),
      violinsTrem: sustained(CHORDS, BAR, 2, 5),
      violinsSpic: arpeggio(CHORDS, BAR, 4, RACE),
      violasSpic: arpeggio(CHORDS, BAR, 3, RACE_UP),
      cellosSpic: chordLine(CHORDS, DRIVE, 2),
      bassSpic: chordLine(CHORDS, DIG, 1),
      timpani: [...timp('Cm Ab Eb Bb Cm Ab Db', T_POUND), ...rest(1)],
      timpRoll: [...rest(7), ...timpRoll('G')],
      bassDrum: repeat(BASS_DRUM, 8),
      bigDrum: every(8, 1),
      tom: repeat(TOM, 8),
      taiko: repeat(TAIKO, 8),
      taikoHigh: [...repeat(TAIKO_HI, 3), ...FILL, ...repeat(TAIKO_HI, 3), ...FILL],
      snare: [...repeat(SNARE, 3), ...FILL, ...repeat(SNARE, 3), ...FILL],
      kick: repeat(KICK, 8),
      anvil: repeat(PICK, 8),
      crash: every(8, 2),
      gong: every(8, 8),
      // The first hit doubled: the landing, and the bounce.
      impact: [...hits('x...x... ........'), ...every(7, 4)],
      boom: [...hits('x...x... ........'), ...every(7, 2)],
    },

    // The shower. The star from C on the trumpets and violins; the low
    // brass answer with the cell; the star from E flat, the cell; from G,
    // the cell; then stars on every half bar, and the whole orchestra
    // hammering the dominant. Under it the bass climbs a step every bar and
    // the drums double up.
    shower: {
      trumpet: STAR_SHOWER,
      trumpetTwo: [...STAR_CALLS, ...BLOWS('D5')],
      choirTune: [...transpose(STAR_CALLS, -12), ...rest(1)],
      violinsTune: STAR_SHOWER,
      violinsHigh: [...transpose(STAR_CALLS, 12).map((n, i) => (SCATTER[i] !== '.' ? SCATTER[i] : n)), ...BLOWS('G6')],
      glock: [...transpose(STAR_CALLS, 12), ...rest(1)],
      piccolo: [...transpose(STAR_CALLS, 12).map((n, i) => (SCATTER[i] !== '.' ? SCATTER[i] : n)), ...BLOWS('G6')],
      horns: [...transpose(CELL_ANSWERS, -12), ...BLOWS('G3')],
      violasTune: [...CELL_ANSWERS, ...BLOWS('B3')],
      trombone: [...fold(CELL_ANSWERS, 65), ...BLOWS('G3')],
      tromboneLow: [...transpose(CELL_ANSWERS, -12), ...BLOWS('G2')],
      stabBrass: chordLine(SHOWER_BASS, STAB, 2),
      stabHorns: chordLine(SHOWER_CHORDS, STAB.map((p) => (p === 0 ? 7 : p)), 2),
      braam: [...held('C2', 12), ...silent(4), ...rest(7)],
      braamLow: [...held('C1', 12), ...silent(4), ...rest(7)],
      tuba: sustained(SHOWER_BASS, BAR, 0, 1),
      ...choirOn(SHOWER_CHORDS),
      violins: sustained(SHOWER_CHORDS, BAR, 1, 4),
      violinsTrem: sustained(SHOWER_CHORDS, BAR, 2, 5),
      piano: chordLine(SHOWER_BASS, HAMMER, 2),
      violinsSpic: arpeggio(SHOWER_CHORDS, BAR, 4, RACE),
      violasSpic: arpeggio(SHOWER_CHORDS, BAR, 3, RACE_UP),
      cellosSpic: chordLine(SHOWER_BASS, DRIVE_OCT, 2),
      bassSpic: chordLine(SHOWER_BASS, DIG, 1),
      timpani: [...timp('C D Eb F G Ab Bb', T_GALLOP), ...rest(1)],
      timpRoll: [...rest(7), ...timpRoll('G')],
      bassDrum: repeat(BASS_DRUM, 8),
      bigDrum: every(8, 1),
      tom: repeat(TOM, 8),
      taiko: [...repeat(TAIKO_2, 7), ...HAMMERS],
      taikoHigh: [...repeat(TAIKO_HI_2, 7), ...FILL],
      snare: [...repeat(SNARE_2, 7), ...FILL],
      kick: repeat(KICK_4, 8),
      anvil: repeat(PICK, 8),
      crash: [...every(6, 2), ...every(2, 1)],
      gong: every(8, 4),
      impact: every(8, 4),
      boom: every(8, 2),
    },

    // The bottom drops out: one deep hit, ringing, and then only the choir
    // and low strings on chords that lean toward a new key; the music box
    // plays the cell in its own bright key, slowly; a solo violin leans up
    // toward the new key's top note; a roll, the swell... one beat of
    // silence.
    hush: cutEnd({
      impact: [...HIT, ...rest(3)],
      gong: [...HIT, ...rest(3)],
      boom: [...HIT, ...rest(3)],
      box: BOX_CELL,
      boxHarp: transpose(BOX_CELL, -12),
      soloViolin: LEAN,
      ...rename(choirOn(HUSH_CHORDS), 'Soft'),
      choirLowSwell: [...rest(2), ...held('A2', 2 * BAR)],
      choirTopSwell: [...rest(2), ...held('E4', 2 * BAR)],
      cellos: sustained(HUSH_CHORDS, BAR, 0, 2),
      violasTrem: sustained(HUSH_CHORDS, BAR, 2, 3),
      violinsTrem: sustained(HUSH_CHORDS, BAR, 1, 5),
      vibesBowed: sustained(HUSH_CHORDS, BAR, 0, 4),
      timpBuild: [...rest(1), ...timp('F Bb', T_HEART), ...rest(1)],
      timpRoll: [...rest(3), ...timpRoll('A')],
      snareRoll: [...rest(3), ...hits('x.x.x.x. xxxxxxxx')],
      taikoBuild: [...rest(3), ...hits('x...x...x.x.x.x.')],
      swell: swellInto(4, 4),
    }, 4),

    // Up a step, and everything there is: the hook on the trumpets,
    // violins, piccolo and bells with the choir singing it, the horns and
    // trombones under them, the piano hammering, the drums doubled. In the
    // last bar the star falls in two beats, and then nothing.
    finale: shiftSection(cutEnd({
      trumpet: HOOK_STOP,
      trumpetTwo: HOOK_STOP,
      violinsTune: HOOK_STOP,
      violinsHigh: transpose(HOOK_STOP, 12),
      piccolo: transpose(HOOK_STOP, 12),
      glock: transpose(HOOK_STOP, 12),
      choirTune: transpose(HOOK_STOP, -12),
      violasTune: transpose(HOOK_STOP, -12),
      horns: transpose(HOOK_STOP, -24),
      trombone: fold(transpose(HOOK_STOP, -12), 63),
      tromboneLow: transpose(HOOK_STOP, -24),
      braam: [...held('C2', 14), '.', '.', ...rest(7)],
      braamFlat: [...held('C2', 14), '.', '.', ...rest(7)],
      braamLow: [...held('C1', 14), '.', '.', ...rest(7)],
      braamHorn: [...held('C3', 14), '.', '.', ...rest(7)],
      tuba: sustained(CHORDS, BAR, 0, 1),
      ...choirOn(CHORDS),
      stabBrass: [...rest(1), ...chordLine('Ab Eb Bb Cm Ab Db', STAB, 2), ...rest(1)],
      stabHorns: [...rest(1), ...chordLine('Ab Eb Bb Cm Ab Db', STAB.map((p) => (p === 0 ? 7 : p)), 2), ...rest(1)],
      violins: sustained(CHORDS, BAR, 1, 4),
      violinsTrem: sustained(CHORDS, BAR, 2, 5),
      piano: chordLine(CHORDS, HAMMER, 3),
      violinsSpic: arpeggio(CHORDS, BAR, 4, RACE),
      violasSpic: arpeggio(CHORDS, BAR, 3, RACE_UP),
      cellosSpic: chordLine(CHORDS, DRIVE, 2),
      bassSpic: chordLine(CHORDS, DIG, 1),
      // (The last two bars' drums are the choked ones, and the last crash
      // is at bar 5, so the silence is silent.)
      timpani: [...timp('Cm Ab Eb Bb Cm Ab', T_GALLOP), ...rest(2)],
      timpBuild: [...rest(6), ...timp('Db', T_GALLOP), ...timp('G', [0, '.', 0, '.', 0, '.', 0, '.', ...silent(8)])],
      bassDrum: [...repeat(BASS_DRUM, 6), ...rest(2)],
      bigDrum: [...every(6, 1), ...rest(2)],
      tom: [...repeat(TOM, 6), ...rest(2)],
      taiko: [...repeat(TAIKO_2, 6), ...rest(2)],
      taikoBuild: [...rest(6), ...TAIKO_2, ...hits('x.x.x.x.........')],
      taikoHigh: [...repeat(TAIKO_HI_2, 5), ...FILL, ...rest(2)],
      snare: [...repeat(SNARE_2, 5), ...FILL, ...rest(2)],
      snareRoll: [...rest(6), ...hits('x.x.x.x.x.x.xxxx'), ...hits('x.x.x.x.........')],
      kick: [...repeat(KICK_4, 7), ...hits('x.x.x.x.........')],
      anvil: [...repeat(PICK, 6), ...rest(2)],
      crash: [...every(6, 2), ...rest(2)],
      gong: [...HIT, ...rest(7)],
      impact: [...hits('x...x... ........'), ...rest(3), ...HIT, ...rest(3)],
      boom: [...every(6, 1), ...rest(2)],
      pianoDeep: [...chordLine('Cm Ab Eb Bb Cm Ab', T_ON_ONE, 1), ...rest(2)],
      cellos: [...sustained('Cm Ab Eb Bb Cm Ab Db', BAR, 0, 2), ...rest(1)],
    }, 8), UP),

    // ONE HIT, for the title: the whole orchestra and the choir on one note
    // and its fifth, held, with a roll under it dying away; then the music
    // box asks the cell once more, in the major, over the last of the choir.
    title: shiftSection({
      trumpet: [...held('C5', 2 * BAR), ...rest(2)],
      trumpetTwo: [...held('G4', 2 * BAR), ...rest(2)],
      violinsHigh: [...held('C6', 3 * BAR), ...rest(1)],
      horns: [...held('C3', 2 * BAR), ...rest(2)],
      trombone: [...held('G2', 2 * BAR), ...rest(2)],
      tromboneLow: [...held('C2', 2 * BAR), ...rest(2)],
      cellosSpic: [...chordLine('C C', PEDAL_16, 2), ...rest(2)],
      braam: [...held('C2', 2 * BAR), ...rest(2)],
      braamFlat: [...held('C2', 2 * BAR), ...rest(2)],
      braamLow: [...held('C1', 2 * BAR), ...rest(2)],
      tuba: [...held('C2', 2 * BAR), ...rest(2)],
      choirLow: held('C3', 4 * BAR),
      choirMid: held('G3', 4 * BAR),
      choirTop: held('C4', 4 * BAR),
      cellos: held('C2', 4 * BAR),
      pianoDeep: held('C1', 4 * BAR),
      piano: [...held('C2', BAR), ...rest(3)],
      timpani: [...timp('C', T_ON_ONE), ...rest(3)],
      timpRoll: [...timpRoll('C', 2 * BAR), ...rest(2)],
      box: TITLE_BOX,
      boxHarp: transpose(TITLE_BOX, -12),
      bassDrum: [...HIT, ...rest(3)],
      bigDrum: [...HIT, ...HIT, ...rest(2)],
      taiko: [...HIT, ...rest(3)],
      gong: [...HIT, ...rest(3)],
      impact: [...HIT, ...HIT, ...rest(2)],
      crash: [...HIT, ...rest(3)],
      kick: [...HIT, ...rest(3)],
      boom: [...HIT, ...HIT, ...rest(2)],
      bassSpic: [...chordLine('C C', PEDAL_16, 1), ...rest(2)],
    }, UP),

    // Two notes of the cell on the music box, a pick somewhere far down...
    // and a full stop.
    // (Three bars: a bar and a half left nearly empty for the king's voice
    // in the trailer, then the two notes, then the full stop on the half bar.)
    tag: shiftSection({
      box: [...rest(1.5), ...TAG_BOX.slice(0, 8 * 2), ...rest(0.5)],
      boxHarp: [...rest(1.5), ...transpose(TAG_BOX.slice(0, 8 * 2), -12), ...rest(0.5)],
      pianoDeep: [...rest(2.5), ...held('C1', 8)],
      cellosPizz: [...rest(2.5), ...held('C2', 8)],
      impact: [...rest(2.5), ...hits('x.......')],
      boom: [...rest(2.5), ...hits('x.......')],
    }, UP),
  },

  order: ['intro', 'theme', 'build', 'drop', 'shower', 'hush', 'finale', 'title', 'tag'],
};
