import { melody, midi, hits, repeat, transpose, chordLine, arpeggio, sustained } from '../../audio/notation.js';

// "Behold, the Seventh!" (draft, 4 Dec 2026): Ferris's battle theme, for the fight at the dragon's cave
// mouth in chapter 6. He has decided this is the last fight of the whole story and that he is the one
// winning it, so the song is a final-boss theme that is a size too big for him: his little brass band
// from "A Minor Setback" (ferrisTheme.js) with a whole orchestra standing behind it. Heroic, with an
// edge; not cheery. All real recordings (VSCO 2 and VCSL, sampleSets.js).
//
// SECTION NAMES (for the fight code):
//   The fight plays the song from the top: 'intro' once, then the loop from 'behold' round to 'turn'.
//   At the snatch, when the dragon takes him, start the song from 'crack'. 'crack' is a coda: it is
//   never part of the loop, it is only reached by name, it plays once and rings out into silence.
//   'heart' (the quiet one) is a good place to start from for a low-HP or TALK beat, if wanted.
//
// His motif is BEHOLD: a dotted call up the chord, and then it reaches for the top note and lands one
// short, on the SEVENTH. In his own theme that's F F Bb D F, A in B-flat major. Here it's dragged into
// G minor (the key of the quiet violin part of his theme): D D G Bb D, and the seventh is F#, the
// leading note, hanging over a D major chord. What happens to it through the fight:
//
//   intro     8 bars  12 s  (once) his parade snare, and BEHOLD alone on one trumpet, so you know the
//                           tune before the drop; then a build, and a beat of silence
//   behold   16 bars  24 s  THE DROP: the hook. BEHOLD punched into a 3-3-2 on trumpets and violins,
//                           the seventh hanging every other bar; the "grand dotted steps down" from his
//                           march answer it; war drums with his parade snare on top
//   race     16 bars  24 s  he races you: the horns with his march's dotted steps (one bar is the old
//                           tune note for note) over strings running a six-note figure that never fits
//                           the bar; trumpets and piccolo trills (his showing off) for the second half
//   strut    16 bars  24 s  the mean streak: half time. His bassoon strut in minor, the oom-pah gone
//                           sour, BEHOLD butting in, and the chromatic slide down (the minor setback)
//   ladder    8 bars  12 s  BEHOLD climbing a semitone a bar, more brass each rung; it lands on a D
//                           major chord with the seventh (F#) on top, ringing
//   heart    20 bars  22 s  THE PIVOT, 6/8: the band stops. A solo violin with the quiet part of his
//            (of 6/8)       theme, re-barred into a lilt; the borrowed E-flat minor at the ache (its G-flat
//                           turns into the F#); it ends on A, the seventh of his home key
//   rally     8 bars  12 s  back to 4/4: BEHOLD called twice, each higher, a run up, a beat of silence
//   seventh  24 bars  36 s  THE SECOND DROP, B-flat major, his own key: his whole march tune at half
//                           speed over everything at full speed, and at bar 15 the seventh goes UP, to
//                           B-flat, with everyone. Then eight bars of the hook, and it reaches again...
//                           over borrowed chords (Gb, Ab) that never get home
//   turn      8 bars  12 s  E-flat minor, BEHOLD crawling, then D; the build again, silence, the drop
//
//   crack    14 bars  21 s  (coda, by name only) the drop again: BEHOLD on the whole band, up to the
//                           seventh... and the band isn't there. The trumpet holds it alone and it
//                           slides down. The fog (low tremolo strings, sinking) comes in under it. He
//                           tries again, further off, and it sags; the bassoon falls downstairs; a
//                           gong; two notes of a third try; a heartbeat; nothing. Two bars of silence.
//
// The loop (behold to turn) is 2m46s; the pivot (heart) starts 51% in. G minor, 160 BPM, one step a
// 16th, so a bar is 16 steps (1.5 s). The borrowed chords are E-flat minor (his ache chord, from his
// theme) and the Gb, Ab at the end of the climax.

const BAR = 16;
const SIX = 12; // a bar of 6/8
const rest = (bars) => Array(bars * BAR).fill('.');
const tune = (text) => melody(text, 2);   // each token an 8th
const broad = (text) => melody(text, 4);  // each token a quarter: the same tune at half speed
const held = (note, steps) => [typeof note === 'number' ? note : midi(note), ...Array(steps - 1).fill('-')];
const bars = (pattern, n) => repeat(hits(pattern), n);
// A hit on the first step of every `n`th bar.
const every = (count, n) => Array.from({ length: count }, (_, i) => hits(i % n === 0 ? 'x...............' : '................')).flat();
// A pattern for `count` bars with a fill on every `n`th.
const FILL = 'x.x.xxxxxxxxxxxx';
const fills = (pattern, count, n) => Array.from({ length: count }, (_, i) => hits((i + 1) % n === 0 ? FILL : pattern)).flat();
// A track that sits out its first `n` bars.
const after = (n, track) => [...rest(n), ...track.slice(n * BAR)];
// Silences the last beat of a track (the beat of nothing before a drop).
const cut = (track, steps = 4) => [...track.slice(0, track.length - steps), ...Array(steps).fill('.')];
// Every part of a section padded with rests to its length; a part that runs over is a mistake.
function section(name, steps, parts) {
  return Object.fromEntries(Object.entries(parts).map(([track, events]) => {
    if (events.length > steps) throw new Error(`Behold, the Seventh!, ${name}: '${track}' is ${events.length} steps, over ${steps}`);
    return [track, [...events, ...Array(steps - events.length).fill('.')]];
  }));
}
const stopdown = (parts) => Object.fromEntries(Object.entries(parts).map(([track, events]) => [track, cut(events)]));

// --- Timpani: five real drums, every root between F2 and E3. ---
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pitchClass = (name) => (PC[name[0]] + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0) + 12) % 12;
const timpRoot = (name) => 41 + ((pitchClass(name) - 5 + 12) % 12);
const timp = (chords, pattern) => chords.split(/\s+/).filter(Boolean).flatMap((name) => pattern.map((p) => (typeof p === 'number' ? timpRoot(name) + p : p)));
const T_POUND = [0, '.', '.', 0, '.', '.', -5, '.', 0, '.', '.', 0, '.', '.', -5, 0];
const T_HALF = [0, '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', 0, 0];
const T_QUARTERS = [0, '.', '.', '.', 0, '.', '.', '.', 0, '.', '.', '.', 0, '.', '.', '.'];

// --- Patterns (semitones above the chord's root). ---
const POUND = [0, 0, 12, 0, 0, 12, 0, 0, 12, 0, 0, 12, 0, 12, 0, 12];     // low strings, 16ths
const DIG = [0, '.', '.', 0, '.', '.', 0, '.', 0, '.', '.', 0, '.', '.', 0, 0]; // basses on the 3-3-2
const RACE = [0, 7, 12, 'third', 12, 7, 'tenth', 7];                       // racing violins
const SWAY = [0, 7, 12, 'third', 12, 7];                                   // six notes in a bar of 16: 6+6+4
const HAMMER = [12, '.', '.', 12, '.', '.', 12, '.', 12, '.', '.', 12, '.', '.', 19, '.'];
const EIGHTHS = [0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.'];
const SIXTEENTHS = Array(16).fill(0);
const PLUCK = [0, '.', 'third', '.', 7, '.', 'third', '.', 0, '.', 'third', '.', 7, '.', 'third', '.'];
// The oom-pah of his march: the tuba on one and three, the trombones off the beat.
const OOM = [0, '.', '.', '.', '.', '.', '.', '.', -5, '.', '.', '.', '.', '.', '.', '.'];
const PAH = ['.', '.', '.', '.', 'third', '.', '.', '.', '.', '.', '.', '.', 'third', '.', '.', '.'];
const PAH_HI = ['.', '.', '.', '.', 7, '.', '.', '.', '.', '.', '.', '.', 7, '.', '.', '.'];
// 6/8: a harp ripple, and a held note.
const RIPPLE6 = [0, '-', 7, '-', 12, '-', 'tenth', '-', 12, '-', 7, '-'];

// --- Drums. ---
const PARADE = 'x..xx.x.x..xx.x.';   // his parade snare, from the march
const BACKBEAT = '....x.......x...';
const TAIKO = 'x..x..x.x..x..x.';
const GALLOP = 'x.xxx.xxx.xxx.xx';
const KICK = 'x.....x...x.....';
const FOUR = 'x...x...x...x...';
const HAT_8 = 'x.x.x.x.x.x.x.x.';
const HAT_16 = 'xxxxxxxxxxxxxxxx';
// The cymbal swell is loudest 3.18 s in (sampleSets.js): 34 steps at 160.
const SWELL_STEPS = 34;
const swellInto = (n) => [...Array(n * BAR - SWELL_STEPS).fill('.'), ...held(60, SWELL_STEPS)];

// --- BEHOLD in G minor: D D G Bb D, and the seventh, F#. One bar of call, one of the seventh hanging. ---
const CALL = 'D5/D5 G5 - Bb5 - - D6 -';
export const FERRIS_BATTLE_HOOK = tune(`${CALL} | F#6 - - - - - D6 -`);

// --- behold: the hook. The call, the seventh, and his march's dotted steps down, on a 3-3-2. ---
const A_CHORDS = 'Gm D Eb F Gm D Eb D Cm Gm Eb D Eb F Eb D';
const LEAD = tune(`
  ${CALL} | F#6 - - - - - D6 - | Eb6 - - D6 - - Bb5 - | C6 - - - A5 - F5 - |
  ${CALL} | F#6 - - - A5 - D6 - | G6 - - F6 - - Eb6 - | D6 - - - - - A5/Bb5 C6/D6 |
  Eb6 - - C6 - - G5 - | D6 - - Bb5 - - G5 - | Eb6 - - G6 - - Eb6 - | D6 - - - F#5 - A5 - |
  G5 -/G5 Bb5 - Eb6 -/D6 C6 -/Bb5 | A5 - C6 - F6 - Eb6 - | Bb5 -/C6 D6 - Eb6 - G6 - | F#6 - - - - - . . |
`);

// --- race: his march's dotted steps, in minor (bar 5 is the old tune note for note). ---
const B_CHORDS = 'Gm Gm F F Eb Eb D D Gm Gm Bb Bb Cm Cm D D';
const RUNNER = tune(`
  G4 -/G4 Bb4 - D5 -/C5 Bb4 -/G4 | D5 - - - . . D4/E4 F#4/G4 | A4 -/A4 C5 - F5 -/Eb5 D5 -/C5 | A4 - - - . . F4/G4 A4/Bb4 |
  G5 -/F5 Eb5 -/D5 C5 - G5 - | D5 - Bb4 - . . Bb4/C5 D5/Eb5 | F#5 - - D5 - - A4 - | D5 - - - - - . . |
  G4 -/G4 Bb4 - D5 -/C5 Bb4 -/G4 | D5 - - - . . D5/E5 F#5/G5 | F5 -/Eb5 D5 -/C5 Bb4 - F5 - | D5 - - - . . Bb4/C5 D5/Eb5 |
  G5 -/F5 Eb5 -/D5 C5 - Eb5 - | G5 - - Eb5 - - C5 - | D5 -/E5 F#5 - G5 - A5 - | F#5 - - - - - . . |
`);
// The piccolo showing off in the gaps (the trills from his march), second half only.
const TRILLS = tune(`
  . . . . . . . . | . . . . G6/A6 G6/A6 G6 - | . . . . . . . . | . . . . F6/G6 F6/G6 F6 - |
  . . . . . . . . | . . . . Bb6/C7 Bb6/C7 Bb6 - | . . . . . . . . | . . . . A6/Bb6 A6/Bb6 A6 - |
`);

// --- strut: the bassoon, chest out, in minor; the slide down at the end of each half. ---
const C_CHORDS = 'Gm Gm Cm Cm D D Gm D Eb Eb Cm Cm A A D D';
const STRUT = tune(`
  Bb3 . G3 . D3 . G3 . | Bb3 . G3 . D3 . Bb3 -/A3 | C4 . G3 . Eb3 . C4 -/B3 | C4 - . . . . . . |
  D4 . A3 . F#3 . D3 . | F#3 . A3 . C4 -/C#4 D4 . | G3 . Bb3 . D4 . F#4 . | F#4 -/F4 E4 -/Eb4 D4 - - . |
  Eb4 . Bb3 . G3 . Bb3 . | Eb4 . G4 . Bb4 -/A4 G4 . | C4 . Eb4 . G4 . Eb4 -/D4 | C4 - . . . . . . |
  C#4 . E4 . A4 . E4 . | C#4 . E4 . G4 -/G#4 A4 . | D4 -/D4 F#4 - A4 - C5 - | C5 -/B4 Bb4 -/A4 . . . . |
`);
// BEHOLD butting in where the bassoon stops for breath.
const BUTT_IN = tune(`
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . D4 -/D4 G4 - Bb4 . |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . C4 -/C4 Eb4 - G4 . |
`);

// --- ladder: the call a semitone higher every bar, landing on D major with the seventh on top. ---
const LADDER = 'Gm G#m Am Bbm Bm Cm C#m';
const LADDER_NOTES = ['G', 'G#', 'A', 'Bb', 'B', 'C', 'C#'];
const RUNG = tune('D4/D4 G4 - Bb4 - - D5 -');
const rungs = (from, octaves = 0) => Array.from({ length: 7 }, (_, i) => (i >= from ? transpose(RUNG, i + 12 * octaves) : rest(1))).flat();
const climb = (octave, pattern) => LADDER_NOTES.flatMap((name, i) => {
  const note = midi(`${name}${octave}`) + (i >= 5 ? 12 : 0);
  return pattern.map((p) => (typeof p === 'number' ? note + p : p));
});
const HOLD_BAR = [0, ...Array(15).fill('-')];

// --- heart: the quiet part of his theme in 6/8 (each token an 8th, six to a bar). ---
const H_CHORDS = 'Gm D Cm D Eb Bb Ebm D Gm D Cm D Eb Bb Ebm F Eb F D D';
const H_VIOLIN = tune(`
  D5 - - G5 - Bb5 | A5 - - - G5 F#5 | G5 - D5 Eb5 - C5 | D5 - - - - . |
  Bb4 - C5 D5 - Eb5 | F5 - - Eb5 - D5 | Bb4 - Db5 Eb5 - Gb5 | F#5 - - - - - |
  D5/D5 G5 - Bb5 - D6 | F#6 - - - E6 D6 | Eb6 - - C6 - G5 | A5 - - F#5 - - |
  G5 - Bb5 Eb6 - D6 | D6 - - Bb5 - F5 | Gb5 - Eb5 Gb5 - Bb5 | A5 - - - - - |
  G5 - - Bb5 - - | A5 - - C6 - - | D6 - - - - - | - - - - - - |
`);
const rest6 = (n) => Array(n * SIX).fill('.');

// --- rally: the call twice, each higher, then a run up the dominant of B-flat. ---
const R_CHORDS = 'Gm D Cm Eb F F F F';
const RALLY = tune(`
  ${CALL} | F#6 - - - D6 - A5 - | G5/G5 C6 - Eb6 - - G6 - | G6 - - - Eb6 - Bb5 - |
  C5 - D5 - Eb5 - F5 - | G5 - A5 - Bb5 - C6 - | D6 - Eb6 - F6 - - - | - - - - - - - - |
`);

// --- seventh: his march, whole, at half speed, in his own key; and the seventh goes up. ---
const MARCH_CHORDS = 'Bb Bb F F Eb Eb Bb Bb Cm Cm F F Gm F Bb Bb';
const MARCH = broad(`
  F4 -/F4 Bb4 - | D5 - F5 - | A5 - - - | - - . . | G5 -/F5 Eb5 -/D5 | C5 - G5 - | D5 - Bb4 - | . . F4/G4 A4/Bb4 |
  C5 -/C5 Eb5 - | G5 -/F5 Eb5 -/C5 | A4 - C5 - | F5 - Eb5 - | D5 -/Eb5 F5 - | G5 - A5 - | Bb5 - - - | - - . . |
`);
// Then the hook again, in B-flat, reaching over chords that aren't his (Gb, Ab) and never get home.
const REACH_CHORDS = 'Bb F Gb Ab Bb F Gb Ab';
const REACH = tune(`
  F4/F4 Bb4 - D5 - - F5 - | A5 - - - - - F5 - | Gb5 - - F5 - - Db5 - | Eb5 - - - C5 - Ab4 - |
  F4/F4 Bb4 - D5 - - F5 - | A5 - - - - - F5 - | Bb5 - - Gb5 - - Db5 - | C5 - - Eb5 - - Ab5 - |
`);
const CLIMAX_CHORDS = `${MARCH_CHORDS} ${REACH_CHORDS}`;
const CLIMAX_TUNE = [...MARCH, ...REACH];
// The piccolo trilling on the long notes of the march.
const CLIMAX_TRILLS = tune(`
  . . . . . . . . | . . . . . . . . | A6/Bb6 A6/Bb6 A6/Bb6 A6/Bb6 A6 - - - | . . . . . . . . |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | F6/G6 F6/G6 F6 - . . . . |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
  . . . . . . . . | . . . . F6/G6 A6/Bb6 C7 - | Bb6/C7 Bb6/C7 Bb6/C7 Bb6/C7 Bb6 - - - | . . . . . . . . |
`);

// --- turn: the call crawling back through E-flat minor (his ache) to D, and the build. ---
const CRAWL = tune(`
  Bb4/Bb4 Eb5 - Gb5 - - Bb5 - | Bb5 - - - Gb5 - Eb5 - | A4/A4 D5 - F#5 - - A5 - | C6 - - - A5 - F#5 - |
`);
// The build, four bars on the dominant: strings from 8ths to 16ths, the snare rolling tighter, the
// horns climbing, a cymbal swell, and everything stops a beat early.
const HORN_CLIMB = tune('D4 - - - F#4 - - - | A4 - C5 - D5 - . .');
const RUN_UP = tune('A5/Bb5 C6/D6 E6/F#6 G6/A6 . . . .');
function build(from) {
  const tracks = {
    raceSoft: [...arpeggio('Gm Eb', BAR, 4, [0, '.', 7, '.', 12, '.', 7, '.']), ...arpeggio('D', BAR, 4, RACE), ...RUN_UP],
    poundSoft: [...chordLine('Gm Eb', EIGHTHS, 2), ...chordLine('D', SIXTEENTHS, 2), ...cut(chordLine('D', SIXTEENTHS, 2))],
    bassesSoft: [...chordLine('Gm Eb', EIGHTHS, 1), ...chordLine('D', SIXTEENTHS, 1), ...cut(chordLine('D', SIXTEENTHS, 1))],
    hornsBuild: [...rest(2), ...HORN_CLIMB],
    timpSoft: [...timp('Gm Eb', T_QUARTERS), ...timp('D', EIGHTHS), ...cut(timp('D', SIXTEENTHS))],
    roll: [...hits(PARADE), ...hits(PARADE), ...hits(HAT_8), ...hits('xxxxxxxxxxxx....')],
    taikoSoft: [...rest(2), ...hits(FOUR), ...hits('x.x.x.x.x.x.....')],
    swell: cut(swellInto(4)),
  };
  return Object.fromEntries(Object.entries(tracks).map(([name, steps]) => [name, [...rest(from), ...steps]]));
}

export const FERRIS_BATTLE_THEME = {
  title: 'Behold, the Seventh!',
  bpm: 160,
  stepsPerBeat: 4,
  // A whole orchestra at once: turned down so the drops don't clip.
  volume: 0.75,

  instruments: {
    // His band: the trumpet with the tune, horns, trombones, tuba, the bassoon, the piccolo, the snare.
    trumpets: { sample: 'trumpet', volume: 0.42, attack: 0.01, release: 0.15, reverb: 0.38, pan: 0.1, humanize: { time: 0.006, volume: 0.08 } },
    trumpetSolo: { sample: 'trumpet', volume: 0.36, attack: 0.01, release: 0.25, reverb: 0.5, pan: 0.1, humanize: { time: 0.008, volume: 0.1 } },
    trumpetFar: { sample: 'trumpet', volume: 0.14, attack: 0.03, release: 0.6, reverb: 0.8, pan: 0.25, muffle: 2400, humanize: { time: 0.015, volume: 0.15 } },
    horns: { sample: 'horns', volume: 0.46, attack: 0.02, release: 0.2, reverb: 0.4, pan: -0.15, humanize: { time: 0.006, volume: 0.08 } },
    hornsSoft: { sample: 'hornsSoft', volume: 0.3, attack: 0.2, release: 0.5, reverb: 0.45, pan: -0.2 },
    hornsBuild: { sample: 'horns', volume: 0.3, attack: 0.02, release: 0.2, reverb: 0.4, pan: -0.15 },
    trombones: { sample: 'trombone', volume: 0.44, release: 0.2, reverb: 0.32, pan: -0.1 },
    pah: { sample: 'trombone', volume: 0.3, attack: 0.01, release: 0.08, reverb: 0.3, pan: 0.2, humanize: { time: 0.005, volume: 0.15 } },
    pahHi: { sample: 'trombone', volume: 0.24, attack: 0.01, release: 0.08, reverb: 0.3, pan: 0.3, humanize: { time: 0.005, volume: 0.15 } },
    tuba: { sample: 'tuba', volume: 0.46, release: 0.3, reverb: 0.25 },
    oom: { sample: 'tuba', volume: 0.5, attack: 0.01, release: 0.12, reverb: 0.25, humanize: { time: 0.005, volume: 0.1 } },
    braam: { sample: 'trombone', volume: 0.72, release: 0.7, reverb: 0.45 },
    braamLow: { sample: 'tuba', volume: 0.68, release: 0.7, reverb: 0.4 },
    bassoon: { sample: 'bassoon', volume: 0.7, attack: 0.02, release: 0.1, reverb: 0.3, pan: -0.1, humanize: { time: 0.008, volume: 0.1 } },
    piccolo: { sample: 'piccolo', volume: 0.09, attack: 0.01, release: 0.1, reverb: 0.35, pan: 0.35, humanize: { time: 0.005, volume: 0.1 } },
    glock: { sample: 'glock', volume: 0.07, ring: true, reverb: 0.45, pan: 0.4 },
    // The orchestra standing behind the band.
    violins: { sample: 'violins', volume: 0.38, attack: 0.03, release: 0.35, reverb: 0.38, pan: 0.25 },
    violinsHigh: { sample: 'violins', volume: 0.26, attack: 0.05, release: 0.4, reverb: 0.4, pan: -0.25 },
    soloViolin: { sample: 'soloViolin', volume: 0.55, attack: 0.06, release: 0.45, reverb: 0.5, pan: 0.1, humanize: { time: 0.012, volume: 0.1 } },
    violas: { sample: 'violas', volume: 0.16, attack: 0.4, release: 0.9, reverb: 0.5, pan: 0.2 },
    cellos: { sample: 'cellos', volume: 0.4, release: 0.4, reverb: 0.32, pan: -0.25 },
    cellosSoft: { sample: 'cellos', volume: 0.16, attack: 0.3, release: 0.8, reverb: 0.45, pan: -0.2 },
    race: { sample: 'violinsSpic', volume: 0.26, release: 0.05, reverb: 0.25, pan: 0.3, humanize: { time: 0.005, volume: 0.15 } },
    raceSoft: { sample: 'violinsSpic', volume: 0.17, release: 0.05, reverb: 0.25, pan: 0.3, humanize: { time: 0.005, volume: 0.15 } },
    pound: { sample: 'cellosSpic', volume: 0.4, release: 0.05, reverb: 0.2, pan: -0.2, humanize: { time: 0.005, volume: 0.15 } },
    poundSoft: { sample: 'cellosSpic', volume: 0.26, release: 0.05, reverb: 0.2, pan: -0.2, humanize: { time: 0.005, volume: 0.15 } },
    basses: { sample: 'bassSpic', volume: 0.46, release: 0.06, reverb: 0.15, humanize: { time: 0.005, volume: 0.12 } },
    bassesSoft: { sample: 'bassSpic', volume: 0.3, release: 0.06, reverb: 0.15 },
    pizz: { sample: 'cellosPizz', volume: 0.4, ring: true, reverb: 0.25, pan: 0.15, humanize: { time: 0.005, volume: 0.15 } },
    harp: { sample: 'harp', volume: 0.3, ring: true, reverb: 0.5, pan: -0.25, humanize: { time: 0.012, volume: 0.2 } },
    piano: { sample: 'piano', volume: 0.42, ring: true, reverb: 0.4, humanize: { time: 0.01, volume: 0.15 } },
    choir: { sample: 'choir', volume: 0.2, attack: 0.3, release: 0.8, reverb: 0.6 },
    // The fog (crack only): low tremolo strings, sinking.
    fog: { sample: 'cellosTrem', volume: 0.3, attack: 1.2, release: 1.5, reverb: 0.6, pan: -0.15 },
    fogHigh: { sample: 'violasTrem', volume: 0.14, attack: 1.5, release: 1.5, reverb: 0.65, pan: 0.2 },
    fogFar: { sample: 'cellosTrem', volume: 0.13, attack: 1.5, release: 3, reverb: 0.75, pan: -0.1, muffle: 1400 },
    // Percussion.
    timpani: { sample: 'timpani', volume: 0.62, ring: true, reverb: 0.3 },
    timpSoft: { sample: 'timpani', volume: 0.34, release: 0.08, reverb: 0.2 },
    timpFar: { sample: 'timpani', volume: 0.22, ring: true, reverb: 0.6 },
    timpRoll: { sample: 'timpaniRoll', volume: 0.5, release: 0.3, reverb: 0.3 },
    timpRollSoft: { sample: 'timpaniRoll', volume: 0.2, attack: 0.3, release: 1.2, reverb: 0.5 },
    swell: { sample: 'cymbalSwell', volume: 0.45, release: 0.04, reverb: 0.3 },
    snare: { sample: 'snare', drum: 'sample', volume: 0.36, ring: true, reverb: 0.25, pan: 0.05, humanize: { time: 0.003, volume: 0.2 } },
    snareSoft: { sample: 'snareSoft', drum: 'sample', volume: 0.26, ring: true, reverb: 0.3, pan: 0.05, humanize: { time: 0.004, volume: 0.25 } },
    roll: { sample: 'snare', drum: 'sample', volume: 0.18, release: 0.08, reverb: 0.3, humanize: { time: 0.003, volume: 0.25 } },
    taiko: { sample: 'tenorDrum', drum: 'sample', volume: 0.55, ring: true, reverb: 0.25, humanize: { time: 0.004, volume: 0.15 } },
    taikoSoft: { sample: 'tenorDrum', drum: 'sample', volume: 0.45, release: 0.12, gate: 2.5, reverb: 0.2 },
    taikoHigh: { sample: 'tenorDrumHigh', drum: 'sample', volume: 0.34, ring: true, reverb: 0.25, pan: 0.2, humanize: { time: 0.004, volume: 0.2 } },
    bassDrum: { sample: 'bassDrum', drum: 'sample', volume: 0.7, ring: true, reverb: 0.3 },
    impact: { sample: 'bassDrumDeep', drum: 'sample', volume: 0.9, ring: true, reverb: 0.4 },
    crash: { sample: 'crash', drum: 'sample', volume: 0.4, ring: true, reverb: 0.3 },
    gong: { sample: 'gong', drum: 'sample', volume: 0.5, ring: true, reverb: 0.35 },
    gongFar: { sample: 'gong', drum: 'sample', volume: 0.3, ring: true, reverb: 0.7 },
    hat: { sample: 'hatClosed', drum: 'sample', volume: 0.05, ring: true, reverb: 0.15, pan: 0.25, humanize: { time: 0.003, volume: 0.3 } },
  },

  sections: {
    // His parade snare, and the hook alone on one trumpet over a heartbeat; cellos creep in; the build.
    intro: section('intro', 8 * BAR, {
      trumpetSolo: transpose(LEAD.slice(0, 4 * BAR), -12),
      snareSoft: bars(PARADE, 4),
      timpani: timp('Gm D Eb F', [0, '.', '.', 0, ...Array(12).fill('.')]),
      cellosSoft: [...rest(2), ...sustained('Eb F', BAR, 0, 2)],
      ...build(4),
    }),

    // THE DROP. A gong, the deep drum and a low brass blast; two bars of just the brass, the basses and
    // the drums; then the strings pile in; the piano and the 16th hats from the halfway bar.
    behold: section('behold', 16 * BAR, {
      gong: every(16, 16),
      impact: every(16, 8),
      crash: every(16, 4),
      braam: [...cut(held('G2', BAR)), ...rest(7), ...cut(held('C3', BAR))],
      braamLow: cut(held('G1', BAR)),
      trumpets: transpose(LEAD, -12),
      violins: LEAD,
      trombones: transpose(LEAD, -24),
      horns: after(2, sustained(A_CHORDS, BAR, 0, 3)),
      tuba: after(2, sustained(A_CHORDS, BAR, 0, 2)),
      choir: after(2, sustained(A_CHORDS, BAR, 1, 3)),
      race: after(2, arpeggio(A_CHORDS, BAR, 4, RACE)),
      pound: after(2, chordLine(A_CHORDS, POUND, 2)),
      basses: chordLine(A_CHORDS, DIG, 1),
      piano: after(8, chordLine(A_CHORDS, HAMMER, 3)),
      timpani: timp(A_CHORDS, T_POUND),
      bassDrum: bars(KICK, 16),
      taiko: bars(TAIKO, 16),
      snare: fills(PARADE, 16, 8),
      hat: [...bars(HAT_8, 8), ...bars(HAT_16, 8)],
    }),

    // The race: horns with the dotted steps, the strings never fitting the bar, a gallop under it;
    // then trumpets and violins take the tune and the piccolo shows off.
    race: section('race', 16 * BAR, {
      crash: every(16, 8),
      horns: RUNNER,
      trumpets: after(8, RUNNER),
      violins: after(8, transpose(RUNNER, 12)),
      piccolo: [...rest(8), ...TRILLS],
      trombones: after(8, sustained(B_CHORDS, BAR, 0, 3)),
      tuba: sustained(B_CHORDS, BAR, 0, 2),
      choir: after(8, sustained(B_CHORDS, BAR, 2, 3)),
      race: arpeggio(B_CHORDS, BAR, 4, SWAY),
      pound: chordLine(B_CHORDS, POUND, 2),
      basses: chordLine(B_CHORDS, EIGHTHS, 1),
      timpani: timp(B_CHORDS, T_HALF),
      bassDrum: bars(FOUR, 16),
      taiko: bars(GALLOP, 16),
      snare: fills(BACKBEAT, 16, 8),
      hat: bars(HAT_8, 16),
    }),

    // Half time. The bassoon and plucked cellos, the oom-pah gone sour, the trumpet butting in; the
    // trombones join the strut for the second half and it ends reaching up a D7 and sliding off.
    strut: section('strut', 16 * BAR, {
      gong: every(16, 16),
      bassoon: STRUT,
      trombones: after(8, transpose(STRUT, -12)),
      trumpetSolo: BUTT_IN,
      pizz: chordLine(C_CHORDS, PLUCK, 2),
      oom: chordLine(C_CHORDS, OOM, 2),
      pah: chordLine(C_CHORDS, PAH, 3),
      pahHi: chordLine(C_CHORDS, PAH_HI, 3),
      cellosSoft: after(8, sustained(C_CHORDS, BAR, 0, 2)),
      timpani: after(8, timp(C_CHORDS, T_HALF)),
      bassDrum: bars('x.........x.....', 16),
      snare: bars('........x.......', 16),
      taiko: [...rest(8), ...bars('x.............xx', 8)],
      hat: bars(HAT_8, 16),
      impact: [...rest(8), ...every(8, 8)],
    }),

    // The ladder: one semitone a bar. Trombones, then horns, then trumpets, then violins; the drums
    // tighten into a roll; and the top is one D major chord, struck and left ringing.
    ladder: section('ladder', 8 * BAR, {
      trombones: [...rungs(0, -1), ...sustained('D', BAR, 0, 3)],
      horns: [...rungs(2), ...sustained('D', BAR, 2, 3)],
      trumpets: [...rungs(4), ...held('F#5', BAR)],
      violins: [...rungs(5, 1), ...held('F#5', BAR)],
      violinsHigh: [...rest(7), ...held('D6', BAR)],
      race: [...climb(4, SIXTEENTHS), ...rest(1)],
      pound: [...climb(2, POUND), ...rest(1)],
      basses: [...climb(1, T_QUARTERS), ...held('D2', BAR)],
      tuba: [...climb(2, HOLD_BAR), ...held('D2', BAR)],
      choir: [...sustained(LADDER, BAR, 2, 3), ...sustained('D', BAR, 1, 4)],
      timpani: [...timp(LADDER, T_QUARTERS), ...rest(1)],
      timpRoll: [...rest(7), ...held(timpRoot('D'), BAR)],
      bassDrum: [...bars(FOUR, 7), ...hits('x...............')],
      taiko: [...bars(FOUR, 5), ...hits(HAT_8), ...hits(HAT_16), ...hits('x...............')],
      snare: [...bars(PARADE, 5), ...hits(HAT_8), ...hits(HAT_16), ...hits('x...............')],
      crash: [...every(7, 2), ...hits('x...............')],
      impact: [...rest(7), ...hits('x...............')],
    }),

    // 6/8. The band stops: the solo violin, a harp, soft strings. The violins and horns come in under
    // the second time; a soft snare creeps back at the end, on the way to the rally.
    heart: section('heart', 20 * SIX, {
      soloViolin: H_VIOLIN,
      harp: arpeggio(H_CHORDS, SIX, 3, RIPPLE6),
      cellosSoft: sustained(H_CHORDS, SIX, 0, 2),
      violas: [...rest6(4), ...sustained(H_CHORDS, SIX, 1, 3).slice(4 * SIX)],
      hornsSoft: [...rest6(8), ...sustained(H_CHORDS, SIX, 2, 3).slice(8 * SIX)],
      violinsHigh: [...rest6(16), ...sustained('Eb F D D', SIX, 1, 5)],
      timpFar: [...rest6(8), ...timp('Gm D Cm D Eb Bb Ebm F', [0, ...Array(SIX - 1).fill('.')])],
      snareSoft: [...rest6(16), ...hits('x.....x.....'), ...hits('x.....x..x..'), ...hits('x..x..x..x..'), ...hits('x.xx.xx.xxxx')],
      timpRollSoft: [...rest6(18), ...held(timpRoot('D'), 2 * SIX)],
    }),

    // Back in 4/4: the call, and again higher, then a run up; everything stops a beat before the drop.
    rally: stopdown(section('rally', 8 * BAR, {
      trumpets: transpose(RALLY, -12),
      violins: RALLY,
      trombones: transpose(RALLY, -24),
      horns: sustained(R_CHORDS, BAR, 0, 3),
      tuba: sustained(R_CHORDS, BAR, 0, 2),
      choir: sustained(R_CHORDS, BAR, 1, 3),
      race: arpeggio(R_CHORDS, BAR, 4, RACE),
      pound: chordLine(R_CHORDS, POUND, 2),
      basses: chordLine(R_CHORDS, DIG, 1),
      timpani: [...timp('Gm D Cm Eb', T_POUND), ...timp('F F', T_QUARTERS)],
      timpRoll: [...rest(6), ...held(timpRoot('F'), 2 * BAR)],
      bassDrum: [...bars(KICK, 4), ...bars(FOUR, 4)],
      taiko: bars(TAIKO, 8),
      snare: [...bars(PARADE, 6), ...hits(HAT_8), ...hits(HAT_16)],
      hat: bars(HAT_8, 8),
      crash: every(8, 4),
      swell: swellInto(8),
    })),

    // THE SECOND DROP, B-flat. The march, broad, on trumpets, horns and violins with the glockenspiel
    // (his medals) on top; everything under it at full speed. The seventh goes up at bar 15. Then the
    // hook, reaching, over chords that aren't his.
    seventh: section('seventh', 24 * BAR, {
      gong: every(24, 16),
      impact: every(24, 8),
      crash: every(24, 2),
      braam: cut(held('Bb2', BAR)),
      braamLow: cut(held('Bb1', BAR)),
      trumpets: CLIMAX_TUNE,
      horns: CLIMAX_TUNE,
      violins: CLIMAX_TUNE,
      trombones: transpose(CLIMAX_TUNE, -12),
      glock: transpose(MARCH, 12),
      piccolo: CLIMAX_TRILLS,
      violinsHigh: sustained(CLIMAX_CHORDS, BAR, 1, 5),
      tuba: sustained(CLIMAX_CHORDS, BAR, 0, 2),
      choir: sustained(CLIMAX_CHORDS, BAR, 2, 3),
      piano: chordLine(CLIMAX_CHORDS, HAMMER, 3),
      race: arpeggio(CLIMAX_CHORDS, BAR, 4, RACE),
      pound: chordLine(CLIMAX_CHORDS, POUND, 2),
      basses: chordLine(CLIMAX_CHORDS, DIG, 1),
      timpani: timp(CLIMAX_CHORDS, T_POUND),
      bassDrum: bars(FOUR, 24),
      taiko: bars(TAIKO, 24),
      taikoHigh: fills('....x..x..x.x.xx', 24, 8),
      snare: fills(PARADE, 24, 8),
      hat: bars(HAT_16, 24),
    }),

    // Half time: the call crawling on trombones and violins, E-flat minor then D; then the build
    // again, the silence, and round to the drop.
    turn: section('turn', 8 * BAR, {
      crash: hits('x...............'),
      gong: hits('x...............'),
      trombones: transpose(CRAWL, -12),
      violins: CRAWL,
      hornsSoft: sustained('Ebm Ebm D D', BAR, 1, 3),
      cellos: sustained('Ebm Ebm D D', BAR, 0, 2),
      choir: sustained('Ebm Ebm D D', BAR, 2, 3),
      timpani: timp('Ebm Ebm D D', [0, ...Array(15).fill('.')]),
      bassDrum: bars('x...............', 4),
      ...build(4),
    }),

    // THE CRACK (the snatch). The drop again, the whole band on the call, up to the seventh... and the
    // band falls away under it. The trumpet holds the note alone and it slides down. The fog comes in
    // low and sinks. He tries again from further off and it sags; the bassoon falls downstairs (from
    // his march); a gong; two notes of a third try; a heartbeat; and two bars of nothing.
    crack: section('crack', 14 * BAR, {
      crash: hits('x...............'),
      impact: hits('x...............'),
      bassDrum: hits('x.....x...x.....'),
      trumpets: tune('D4/D4 G4 - Bb4 - - D5 - | F#5 - - - - - - - | - - - - - - F5 - | E5 - - - Eb5 - - .'),
      violins: tune(`${CALL} | F#6 - - - . . . .`),
      horns: tune('G3 - - - - - - - | A3 - - . . . . .'),
      trombones: tune('D3/D3 G3 - Bb3 - - D4 - | D3 - . . . . . .'),
      basses: [...chordLine('Gm', DIG, 1), ...tune('D2 . . D2 . . . .')],
      snare: [...hits(PARADE), ...hits(PARADE), ...hits('x..xx.x.x.......')],
      snareSoft: [...rest(3), ...hits('....x.......x...'), ...hits('x...............')],
      timpRollSoft: [...rest(2), ...held(timpRoot('D'), 2 * BAR)],
      fog: [...rest(2), ...held('G2', 2 * BAR), ...held('F#2', 2 * BAR), ...held('F2', 2 * BAR)],
      fogHigh: [...rest(3), ...held('D4', 2 * BAR), ...held('Db4', 3 * BAR)],
      fogFar: [...rest(8), ...held('E2', 4 * BAR)],
      trumpetFar: [...rest(4), ...broad('D4 -/D4 G4 - | Bb4 - A4 .'), ...rest(2), ...broad('D4 -/D4 . .')],
      bassoon: [...rest(6), ...tune('F3 - E3 - Eb3 - D3 .')],
      gongFar: [...rest(7), ...hits('x...............')],
      timpFar: [...rest(9), ...tune('. . . . G2 . . G2 | . . . . G2 . . G2 | . . . . G2 . . .')],
    }),
  },

  // The intro plays once; the fight loops from the drop.
  order: ['intro', 'behold', 'race', 'strut', 'ladder', 'heart', 'rally', 'seventh', 'turn'],
  loopFrom: 1,
  // The snatch: reached only by name; plays once and rings out.
  coda: ['crack'],
};
