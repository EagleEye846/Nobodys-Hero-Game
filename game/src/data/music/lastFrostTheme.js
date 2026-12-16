import { melody, hits, repeat, arpeggio, chordLine, sustained, transpose } from '../../audio/notation.js';
import { ORCHESTRA, BAR, tune, rest, timp, held, POUND, DIG, RACE, T_POUND, T_HEART, T_ROLL, TAIKO, TAIKO_HI, SNARE, FILL, KICK, BUILD_8THS, BUILD_16THS } from './parts/usurper.js';
import { HERO_CALL } from './parts/chapter3.js';
import { scatter } from './parts/chapter7.js';
import { PETAL_TUNE, PETAL_CHORDS } from './petalRoadTheme.js';
import { SAMPLE_SETS } from '../../audio/sampleSets.js';

// "Not One Petal" (draft, 27 November 2026): THE LAST FROST's song, chapter
// 7's main boss, the tall crane of blue ice at the top of the red gates,
// who freezes every blossom at its fullest so that nothing ever falls. On
// top it is fussy and proud (it tuts, it straightens a twig, it marks your
// dodging out of ten); underneath it cannot bear endings. The biggest song
// of the chapter. Not wired into anything yet: chapter 7 is plan first.
//
// ITS MOTIF, THE HELD NOTE. The chapter's petal cell (parts/chapter7.js) is
// B A F# E, a gap, and D late: five notes falling. The frost has caught the
// first one. Its tune is that B held and held, with one prim little turn
// round it (C# B A# B: the tut) and a drop that always climbs straight back
// to the B. Every phrase ends where it began; nothing lands. In B minor,
// the valley's D major seen from its cold side, so the cell's first note is
// the frost's home note. Eight bars: Bm G D A, Bm G E F#. The E major is the
// one borrowed chord (the major fourth: proud).
//
// THE SECOND THEME is the cell itself, quick and bright as the fights have
// it, with the last note taken out: B A F# E, the gap, and nothing. In B
// the whole band stops dead in the gap (it holds its breath; a bell hangs),
// twice, and then everything falls at once. That is its first attack, as
// music.
//
// THE HERO'S CALL (D up to A, from "Updraft") answers the motif in D.
// THE VALLEY'S TUNE ("Everything's in Flower", petalRoadTheme.js) comes
// back whole in the thaw, with the cell's last note landing at last.
//
//   intro   8 bars  0:00  nearly still: one glass B, held. Wind. The turn,
//                         once. The cell tries; the last bar is silence
//                         ("Stay.")
//   A      16 bars  0:11  THE SLAM: gong, braam, THE HELD NOTE on horns and
//                         violins over pounding strings; then trumpets,
//                         flute, bells and everything
//   B      16 bars  0:34  THE CELL, FROZEN: four notes, the band stops, a
//                         bell hangs; twice; then it all falls at once. The
//                         second time the brass tuts in the gaps
//   C       8 bars  0:57  THE FUSS: D major, an oboe and a clarinet being
//                         very exact about it over plucked strings and a
//                         bassoon. Marks out of ten
//   D      16 bars  1:09  D minor, a third up: the motif on every seat;
//                         then the crane low on the horns and the hero's
//                         call answering on the trumpets, twice
//   E      16 bars  1:31  THE GRIEF: no drums, no bass. The motif at half
//                         speed on one violin over a piano; a choir starts
//                         the cell, twice, and cannot finish it
//   F       8 bars  1:54  it gathers itself: the turn climbing on low
//                         strings and horns, the drums creeping back; stops
//                         dead
//   G      16 bars  2:06  THE ICE STORM, C# minor, a tone up: the motif on
//                         all the brass and the cell falling faster and
//                         faster over it, never landing. The heaviest part
//   R       4 bars  2:29  it freezes again: the storm cut off, the cell
//                         without its last note, the B held; a roll
//
//   thaw   16 bars        THE THAW, D major. A CODA: never in the loop, heard
//                         once, only when asked for by name (a scene's
//                         { do: 'music', song: 'lastFrost', section: 'thaw' },
//                         for the spare or the end of the ultimate). The
//                         cell, whole, the D landing late on a gong; the
//                         valley's tune on everything; and it ends, warm,
//                         on the cell slow with its last note in. 23 s, and
//                         it rings out
//
// B minor, 4/4 at 168 (one step a 16th; a bar is 1.43 s). The intro plays
// once; then it loops from A, 100 bars, about 2m23s. A fight can start it at
// 'A' (the slam after "Stay.").

const NAME = 'Not One Petal';
const tight = (name, section, bars) => {
  for (const [track, steps] of Object.entries(section)) {
    if (steps.length !== bars * BAR) throw new Error(`${NAME} ${name}: '${track}' is ${steps.length} steps, not ${bars} bars`);
  }
  return section;
};
const riff = (text) => melody(text, 1);      // each token a 16th
const slow = (text) => melody(text, 4);      // each token a quarter note
const once = (pattern, bars) => [...pattern, ...Array(bars * BAR - pattern.length).fill('.')];
const stopAt = (steps, keep = 8) => [...steps.slice(0, steps.length - BAR + keep), ...Array(BAR - keep).fill('.')];
const beat = (pattern, bars) => repeat(pattern, bars);
const near = (n, set) => SAMPLE_SETS[set].notes.some((r) => Math.abs(r - n) <= 5);
// A line moved into the range a sample set really has.
const fit = (track, set) => track.map((n) => {
  if (typeof n !== 'number' || near(n, set)) return n;
  if (near(n - 12, set)) return n - 12;
  if (near(n + 12, set)) return n + 12;
  return '.';
});
const up = (steps, semitones) => transpose(steps, semitones);
// The bells kept up where they ring (anything under D5 goes up an octave).
const ring = (steps) => steps.map((n) => (typeof n === 'number' && n < 74 ? n + 12 : n));
// It holds its breath: the second half of each listed bar goes silent.
const freeze = (track, bars) => track.map((n, i) => (bars.includes(Math.floor(i / BAR)) && i % BAR >= 8 ? '.' : n));
// The cymbal swell is loudest 3.18 s in: 36 steps at 168.
const SWELL_STEPS = 36;
const swellInto = (bars) => [...Array(bars * BAR - SWELL_STEPS).fill('.'), ...held(60, SWELL_STEPS)];
const crashes = (bars, every) => Array.from({ length: bars / every }, () => once(hits('x'), every)).flat();
const snares = (bars) => [...beat(SNARE, bars - 1), ...FILL];
const bars = (chords, from, to) => chords.split(/\s+/).slice(from, to).join(' ');

// --- Harmony, a bar each ---
const MOTIF_CHORDS = 'Bm G D A Bm G E F#';
const MOTIF_16 = `${MOTIF_CHORDS} ${MOTIF_CHORDS}`;
const CELL_CHORDS = 'G A Bm Bm G A D F#';
const CELL_16 = `${CELL_CHORDS} ${CELL_CHORDS}`;
const FUSS_CHORDS = 'D A Bm F# G D E A';
const DM_CHORDS = 'Dm Bb F C Dm Bb G A';
const CALL_CHORDS = 'Dm Dm Bb Bb Gm Gm A A';
const D_CHORDS = `${DM_CHORDS} ${CALL_CHORDS}`;
const GRIEF_CHORDS = 'G G D D Em Em Bm Bm C C G G Em Em F# F#';
const F_CHORDS = 'Bm Bm G G E E F# F#';
const STORM_CHORDS = 'C#m A E B C#m A F# A';
const STORM_16 = `${STORM_CHORDS} ${STORM_CHORDS}`;
const END_CHORDS = 'G A D D';
const THAW_CHORDS = `D D G A ${PETAL_CHORDS} ${END_CHORDS}`;

// --- ITS MOTIF, THE HELD NOTE (8 bars, one token an 8th) ---
const MOTIF = tune(`
  B5 - - - C#6/B5 A#5/B5 F#5 - | B5 - - - - - D6 - | D6 - C#6 - A5 - F#5 - | B5 - - - - - . . |
  B5 - - - C#6/B5 A#5/B5 F#5 - | B5 - - - - D6 E6 - | F#6 - E6 - D6 - B5 - | A#5 - - - C#6 - - . |
`);
const MOTIF_2 = [...MOTIF, ...MOTIF];

// --- THE CELL, FROZEN (8 bars): four notes, the gap, nothing; then it all falls ---
const FROZEN = tune(`
  B5 A5 F#5 E5 . . . . | B5 A5 F#5 E5 . . . . | D6/C#6 B5/A5 F#5/E5 D5/C#5 B4 - - - | . . . . F#5 - A5 - |
  E6 D6 B5 A5 . . . . | F#6 E6 C#6 B5 . . . . | F#6/E6 D6/B5 A5/F#5 E5/D5 B4/A4 F#4/E4 - - | C#5 - - - A#4 - - . |
`);
// The bell left hanging in each gap.
const HANG = scatter(8, BAR, [[0, 8, 'B6'], [1, 8, 'B6'], [4, 8, 'B6'], [5, 8, 'B6']]);
// The brass tutting in the gaps, the second time.
const TUTS = tune(`
  . . . . C#5/B4 A4/B4 F#4 . | . . . . C#5/B4 A4/B4 F#4 . | . . . . . . . . | B3 - - - - - - . |
  . . . . E5/D5 C#5/D5 B4 . | . . . . F#5/E5 D5/E5 C#5 . | . . . . . . . . | F#4 - - - F#4 - - . |
`);

// --- THE FUSS (8 bars, D major): an oboe, and a clarinet under it ---
const FUSS = tune(`
  F#5 . F#5 . A5/G5 F#5/G5 A5 . | E5 . E5 . G5/F#5 E5/F#5 G5 . | D5 . F#5 . B5 . A5/G5 F#5/E5 | F#5 - - - A#5 . C#6 . |
  B5 . B5 . D6/C#6 B5/C#6 D6 . | A5 . A5 . B5/A5 G5/A5 B5 . | G#5 . B5 . E6 . D6/C#6 B5/G#5 | A5 - C#6 - E6 - - . |
`);
const FUSS_UNDER = tune(`
  D5 . D5 . F#5/E5 D5/E5 F#5 . | C#5 . C#5 . E5/D5 C#5/D5 E5 . | B4 . D5 . F#5 . F#5/E5 D5/C#5 | C#5 - - - F#5 . A#5 . |
  G5 . G5 . B5/A5 G5/A5 B5 . | F#5 . F#5 . G5/F#5 E5/F#5 G5 . | E5 . G#5 . B5 . B5/A5 G#5/E5 | E5 - A5 - C#6 - - . |
`);

// --- D minor, a third up: the motif (a sixth down, where the trumpets ring) ---
const MOTIF_DM = up(MOTIF, -9);
// The crane low (horns), and the hero's call answering (trumpets).
const CRANE_CALLS = tune(`
  D4 - - - E4/D4 C#4/D4 A3 - | D4 - - - - - . . | . . . . . . . . | . . . . . . . . |
  G4 - - - A4/G4 F#4/G4 D4 - | G4 - - - - - . . | . . . . . . . . | . . . . . . . . |
`);
const HERO_ANSWERS = tune(`
  . . . . . . . . | . . . . . . . . | ${HERO_CALL} |
  . . . . . . . . | . . . . . . . . | A4 - E5 - - D5 E5 G5 | F5 - E5 - C#5 - A4 - |
`);

// --- THE GRIEF (16 bars, one token a quarter note): the motif at half speed;
// the choir starts the cell, twice, and the last note does not come ---
const GRIEF = slow(`
  B4 - - - | - - A4 B4 | A4 - - - | F#4 - - - | B4 - - - | - - A4 B4 | F#4 - - - | - - . . |
  . . . . | . . . . | . . . . | . . . . | E4 - - - | F#4 - G4 - | F#4 - - - | - - - . |
`);
const GRIEF_CELL = slow(`
  . . . . | . . . . | . . . . | . . . . | . . . . | . . . . | . . . . | . . . . |
  B4 A4 F#4 E4 | . . . . | B4 A4 F#4 E4 | . . . . | . . . . | . . . . | . . . . | . . . . |
`);
const GRIEF_GLASS = scatter(16, BAR, [[1, 8, 'B5'], [5, 8, 'B5'], [9, 4, 'B5'], [11, 4, 'B5'], [15, 0, 'F#5']]);

// --- It gathers itself (8 bars): the turn, climbing a chord at a time ---
const GATHER = tune(`
  B3 - - - C#4/B3 A#3/B3 F#3 - | B3 - - - - - - - | D4 - - - E4/D4 C#4/D4 B3 - | D4 - - - - - - - |
  E4 - - - F#4/E4 D#4/E4 B3 - | E4 - - - - - - - | F#4 - - - G4/F#4 E#4/F#4 C#4 - | F#4 - - - - - - - |
`);

// --- THE ICE STORM (C# minor): the motif, and the cell falling over it ---
// (The motif's last bar would be B# against the A chord that opens the thaw: it climbs to A instead.)
const MOTIF_STORM_8 = [...up(MOTIF, -10).slice(0, 7 * BAR), ...tune('E5 - - - A5 - - .')];
const MOTIF_STORM = [...MOTIF_STORM_8, ...MOTIF_STORM_8];
const FALLING = tune(`
  C#6 B5 G#5 F#5 . C#6/B5 G#5/F#5 . | F#6 E6 C#6 B5 . F#6/E6 C#6/B5 . | C#6 B5 G#5 F#5 . C#6/B5 G#5/F#5 . | G#6 F#6 D#6 C#6 . G#6/F#6 D#6/C#6 . |
  C#6 B5 G#5 F#5 . C#6/B5 G#5/F#5 . | F#6 E6 C#6 B5 . F#6/E6 C#6/B5 . | D#6 C#6 A#5 G#5 . D#6/C#6 A#5/G#5 . | F#6 E6 C#6 B5 . . . . |
`);

// --- THE THAW (D major) ---
// The cell, whole, three times (in D, in G, in A), the last note late every time.
const WHOLE = tune(`
  B5 A5 F#5 E5 . D5 - - | - - - - - - . . | E6 D6 B5 A5 . G5 - - | F#6 E6 C#6 B5 . A5 - - |
`);
// Everything it held, falling at once (the harp, bar 2).
const CASCADE = [...rest(1), ...riff('D6 B5 A5 F#5 E5 D5 B4 A4 F#4 E4 D4 B3 A3 F#3 E3 D3'), ...rest(2)];
const VALLEY = tune(PETAL_TUNE);
// The thaw's last four bars: the cell slow, and the D in, late, and left to ring.
const LANDED = tune(`
  B5 - A5 - F#5 - E5 - | . . . . D5 - - - | - - - - - - - - | - - - - - - - - |
`);
const HARP_SLOW = [0, '-', 7, '-', 12, '-', 'tenth', '-', 19, '-', 'tenth', '-', 12, '-', 7, '-'];
// And it freezes again: the cell loses its last note; the B is held; the motif's last bar, low.
const REFREEZE = tune(`
  B5 A5 F#5 E5 . . . . | B5 - - - - - - - | - - - - - - - - | - - - - - - . . |
`);
const REFREEZE_LOW = tune(`
  . . . . . . . . | . . . . . . . . | F#4 - - - - - - - | A#4 - - - C#5 - - . |
`);

// --- Patterns, a bar each ---
const ROOTS = [0, '-', '-', '-', '-', '-', '-', '-', 0, '-', '-', '-', '-', '-', '-', '-'];
const WHOLE_NOTE = [0, ...Array(15).fill('-')];
const T_SLOW = [0, ...Array(7).fill('.'), 0, ...Array(7).fill('.')];
// The fuss: a bassoon on one and three with the fifth between, plucked 16ths over it.
const OOM = [0, '.', '.', '.', 7, '.', '.', '.', 0, '.', '.', '.', 7, '.', '.', '.'];
const PLUCK = [0, 'third', 7, 12, 7, 'third', 12, 7, 0, 'third', 7, 12, 'tenth', 12, 7, 'third'];
const RIM = hits('....x... ....x..x');
const TICK = hits('x.x.x.x. x.x.x.xx');
const SLEET = hits('x.xxx.xx x.xxx.xx');
const KICK_FOUR = hits('x...x... x...x...');
// The grief's piano: a broken chord in quarter notes.
const BROKEN = [0, '-', '-', '-', 7, '-', '-', '-', 'tenth', '-', '-', '-', 7, '-', '-', '-'];
// The thaw's drums: a bright march.
const MARCH = hits('x...x.xx x...x.x.');

export const LAST_FROST_THEME = {
  title: NAME,
  bpm: 168,
  stepsPerBeat: 4,
  volume: 0.88,

  instruments: {
    ...ORCHESTRA,
    pound: { ...ORCHESTRA.pound, volume: 0.34 },
    basses: { ...ORCHESTRA.basses, volume: 0.46 },
    race: { ...ORCHESTRA.race, volume: 0.17 },
    impact: { ...ORCHESTRA.impact, volume: 0.6 },
    gong: { ...ORCHESTRA.gong, volume: 0.46 },
    braam: { ...ORCHESTRA.braam, volume: 0.6 },
    braamLow: { ...ORCHESTRA.braamLow, volume: 0.56 },
    crash: { ...ORCHESTRA.crash, volume: 0.28 },
    taiko: { ...ORCHESTRA.taiko, volume: 0.5 },
    taikoHigh: { ...ORCHESTRA.taikoHigh, volume: 0.3 },
    timpani: { ...ORCHESTRA.timpani, volume: 0.55 },
    trumpets: { ...ORCHESTRA.trumpets, volume: 0.36 },
    horns: { ...ORCHESTRA.horns, volume: 0.46 },
    trombones: { ...ORCHESTRA.trombones, volume: 0.4 },
    tuba: { ...ORCHESTRA.tuba, volume: 0.42 },
    cellos: { ...ORCHESTRA.cellos, volume: 0.34 },
    violins: { ...ORCHESTRA.violins, volume: 0.32 },
    snare: { ...ORCHESTRA.snare, volume: 0.34 },
    violas: { sample: 'violas', volume: 0.22, attack: 0.03, release: 0.3, reverb: 0.4, pan: 0.2, humanize: { time: 0.006, volume: 0.08 } },
    flute: { sample: 'flute', volume: 0.22, attack: 0.02, release: 0.3, reverb: 0.45, pan: 0.25, humanize: { time: 0.006, volume: 0.08 } },
    piccolo: { sample: 'piccolo', volume: 0.1, attack: 0.02, release: 0.25, reverb: 0.45, pan: 0.3, humanize: { time: 0.006, volume: 0.08 } },
    choir: { sample: 'choir', volume: 0.26, attack: 0.3, release: 0.9, reverb: 0.6 },
    violinsTrem: { sample: 'violinsTrem', volume: 0.13, attack: 0.5, release: 0.8, reverb: 0.5, pan: 0.25 },
    lowTrem: { sample: 'cellosTrem', volume: 0.2, attack: 0.6, release: 0.7, reverb: 0.45, pan: -0.2 },
    kick: { sample: 'concertBassDrum', drum: 'sample', volume: 0.55, ring: true, reverb: 0.3 },
    // Ice: bells on the tune, a glass note held, bowed metal under it.
    bells: { sample: 'glock', volume: 0.16, ring: true, reverb: 0.5, pan: 0.3 },
    hang: { sample: 'glock', volume: 0.2, ring: true, reverb: 0.7, pan: 0.3, echo: { time: 0.36, feedback: 0.35, mix: 0.35 } },
    glass: { sample: 'glass', volume: 0.3, ring: true, reverb: 0.75, pan: 0.2, echo: { time: 0.54, feedback: 0.3, mix: 0.3 } },
    bowed: { sample: 'vibesBowed', volume: 0.2, attack: 0.6, release: 1.4, reverb: 0.7, pan: -0.2 },
    wind: { sample: 'windGust', volume: 0.16, ring: true, reverb: 0.5 },
    // The fuss.
    oboe: { sample: 'oboe', volume: 0.3, attack: 0.02, release: 0.12, reverb: 0.35, pan: -0.15, humanize: { time: 0.005, volume: 0.08 } },
    clarinet: { sample: 'clarinet', volume: 0.24, attack: 0.02, release: 0.12, reverb: 0.35, pan: 0.15, humanize: { time: 0.005, volume: 0.08 } },
    bassoon: { sample: 'bassoon', volume: 0.36, release: 0.1, reverb: 0.3, pan: -0.1 },
    pizz: { sample: 'violinsPizz', volume: 0.3, ring: true, reverb: 0.3, pan: 0.25, humanize: { time: 0.005, volume: 0.15 } },
    lowPizz: { sample: 'cellosPizz', volume: 0.4, ring: true, reverb: 0.3, pan: -0.2, humanize: { time: 0.005, volume: 0.12 } },
    // The storm's weight: the tuba again, a whole bar to a note.
    stormBass: { sample: 'bassSpic', volume: 0.6, release: 0.06, reverb: 0.15, humanize: { time: 0.005, volume: 0.12 } },
    braamRoots: { sample: 'tuba', volume: 0.62, attack: 0.02, release: 0.3, reverb: 0.3 },
    tick: { sample: 'hatClosed', drum: 'sample', volume: 0.12, ring: true, reverb: 0.2, pan: 0.2, humanize: { time: 0.004, volume: 0.3 } },
    // The grief, and the thaw.
    soloViolin: { sample: 'soloViolin', volume: 0.25, attack: 0.15, release: 0.9, reverb: 0.6, pan: -0.1, muffle: 3200, humanize: { time: 0.014, volume: 0.1 } },
    keys: { sample: 'grandPiano', volume: 0.17, ring: true, reverb: 0.55, pan: 0.1, muffle: 2400, humanize: { time: 0.012, volume: 0.15 } },
    hornsSoft: { sample: 'hornsSoft', volume: 0.15, attack: 0.3, release: 0.8, reverb: 0.5 },
    griefChoir: { sample: 'choir', volume: 0.15, attack: 0.25, release: 1.2, reverb: 0.7 },
    griefBowed: { sample: 'vibesBowed', volume: 0.1, attack: 0.6, release: 1.4, reverb: 0.7, pan: -0.2 },
    griefGlass: { sample: 'glass', volume: 0.16, ring: true, reverb: 0.75, pan: 0.2, echo: { time: 0.54, feedback: 0.3, mix: 0.3 } },
    harp: { sample: 'harp', volume: 0.3, ring: true, reverb: 0.5, pan: 0.2, humanize: { time: 0.006, volume: 0.1 } },
  },

  sections: {
    // Nearly still: one glass B, held. Wind. The turn, once. The cell tries. Silence.
    intro: tight('intro', {
      glass: [...held('B5', 2 * BAR), ...held('B5', 2 * BAR), ...held('B5', 2 * BAR), ...rest(2)],
      bowed: [...held('B4', 6 * BAR), ...rest(2)],
      choir: [...rest(2), ...held('B3', 4 * BAR), ...rest(2)],
      wind: scatter(8, BAR, [[0, 0, 'D4'], [3, 4, 'E4'], [5, 8, 'C#4']]),
      bells: [...rest(4), ...tune('B5 - - - C#6/B5 A#5/B5 F#5 - | B5 - - - - - - -'), ...rest(2)],
      flute: [...rest(6), ...tune('B5 A5 F#5 E5 . . . .'), ...rest(1)],
    }, 8),

    // THE SLAM: the held note on horns and violins; then trumpets and everything.
    A: tight('A', {
      gong: [...once(hits('x'), 8), ...once(hits('x'), 8)],
      impact: [...once(hits('x'), 8), ...once(hits('x'), 8)],
      braam: [...held('B2', BAR + 8), ...Array(8).fill('.'), ...rest(14)],
      braamLow: [...held('B1', BAR + 8), ...Array(8).fill('.'), ...rest(14)],
      horns: fit(up(MOTIF_2, -12), 'horns'),
      trombones: fit(up(MOTIF_2, -24), 'trombone'),
      tuba: [...rest(8), ...chordLine(MOTIF_CHORDS, ROOTS, 1)],
      trumpets: [...rest(8), ...up(MOTIF, -12)],
      violins: MOTIF_2,
      violas: up(MOTIF_2, -12),
      flute: [...rest(8), ...MOTIF],
      bells: [...rest(8), ...MOTIF],
      choir: sustained(MOTIF_16, BAR, 1, 3),
      cellos: chordLine(MOTIF_16, ROOTS, 2),
      race: arpeggio(MOTIF_16, BAR, 4, RACE),
      basses: chordLine(MOTIF_16, DIG, 1),
      pound: chordLine(MOTIF_16, POUND, 2),
      timpani: timp(MOTIF_16, T_POUND),
      taiko: beat(TAIKO, 16),
      taikoHigh: [...rest(8), ...beat(TAIKO_HI, 8)],
      snare: [...beat(SNARE, 8), ...snares(8)],
      kick: beat(KICK, 16),
      tick: beat(SLEET, 16),
      crash: crashes(16, 4),
    }, 16),

    // THE CELL, FROZEN: four notes, the band stops, a bell hangs; then it
    // all falls at once. The second time nobody stops and the brass tuts.
    B: tight('B', {
      violins: [...FROZEN, ...FROZEN],
      flute: [...FROZEN, ...FROZEN],
      bells: ring([...FROZEN, ...FROZEN]),
      violas: up([...FROZEN, ...FROZEN], -12),
      hang: [...HANG, ...HANG],
      trumpets: [...rest(8), ...TUTS],
      horns: [...freeze(sustained(CELL_CHORDS, BAR, 0, 3), [0, 1, 4, 5]), ...fit(TUTS, 'horns')],
      trombones: [...rest(8), ...fit(up(TUTS, -12), 'trombone')],
      choir: [...freeze(sustained(CELL_CHORDS, BAR, 1, 3), [0, 1, 4, 5]), ...sustained(CELL_CHORDS, BAR, 1, 3)],
      tuba: [...rest(8), ...chordLine(CELL_CHORDS, ROOTS, 1)],
      race: [...freeze(arpeggio(CELL_CHORDS, BAR, 4, RACE), [0, 1, 4, 5]), ...arpeggio(CELL_CHORDS, BAR, 4, RACE)],
      basses: [...freeze(chordLine(CELL_CHORDS, DIG, 1), [0, 1, 4, 5]), ...chordLine(CELL_CHORDS, DIG, 1)],
      pound: [...freeze(chordLine(CELL_CHORDS, POUND, 2), [0, 1, 4, 5]), ...chordLine(CELL_CHORDS, POUND, 2)],
      timpani: [...freeze(timp(CELL_CHORDS, T_POUND), [0, 1, 4, 5]), ...timp(CELL_CHORDS, T_POUND)],
      taiko: [...freeze(beat(TAIKO, 8), [0, 1, 4, 5]), ...beat(TAIKO, 8)],
      taikoHigh: [...freeze(beat(TAIKO_HI, 8), [0, 1, 4, 5]), ...beat(TAIKO_HI, 8)],
      snare: [...freeze(snares(8), [0, 1, 4, 5]), ...snares(8)],
      kick: [...freeze(beat(KICK, 8), [0, 1, 4, 5]), ...beat(KICK, 8)],
      crash: [...scatter(8, BAR, []).map((n, i) => ([2 * BAR, 6 * BAR].includes(i) ? 'x' : n)), ...crashes(8, 4)],
    }, 16),

    // THE FUSS: an oboe and a clarinet being very exact about it.
    C: tight('C', {
      oboe: FUSS,
      clarinet: FUSS_UNDER,
      bells: [...rest(4), ...FUSS.slice(4 * BAR)],
      bassoon: chordLine(FUSS_CHORDS, OOM, 2),
      lowPizz: chordLine(FUSS_CHORDS, OOM, 2),
      pizz: arpeggio(FUSS_CHORDS, BAR, 4, PLUCK),
      rim: beat(RIM, 8),
      tick: beat(TICK, 8),
      taiko: [...rest(6), ...beat(TAIKO, 2)],
      timpani: [...rest(7), ...timp('A', T_ROLL)],
      roll: [...rest(6), ...BUILD_8THS, ...BUILD_16THS],
      swell: swellInto(8),
    }, 8),

    // D minor, a third up: the motif on every seat; then the crane low on
    // the horns and the hero's call answering on the trumpets.
    D: tight('D', {
      gong: [...once(hits('x'), 8), ...once(hits('x'), 8)],
      impact: [...once(hits('x'), 8), ...once(hits('x'), 4), ...once(hits('x'), 4)],
      trumpets: [...MOTIF_DM, ...HERO_ANSWERS],
      violins: [...MOTIF_DM, ...HERO_ANSWERS],
      flute: [...up(MOTIF_DM, 12), ...up(HERO_ANSWERS, 12)],
      bells: [...up(MOTIF_DM, 12), ...rest(8)],
      horns: [...fit(up(MOTIF_DM, -12), 'horns'), ...fit(CRANE_CALLS, 'horns')],
      trombones: [...fit(up(MOTIF_DM, -12), 'trombone'), ...fit(up(CRANE_CALLS, -12), 'trombone')],
      tuba: [...chordLine(DM_CHORDS, ROOTS, 1), ...fit(up(CRANE_CALLS, -24), 'tuba')],
      violas: [...MOTIF_DM, ...sustained(CALL_CHORDS, BAR, 1, 4)],
      choir: [...sustained(DM_CHORDS, BAR, 1, 3), ...sustained(CALL_CHORDS, BAR, 0, 3)],
      cellos: chordLine(D_CHORDS, ROOTS, 2),
      race: arpeggio(D_CHORDS, BAR, 4, RACE),
      basses: chordLine(D_CHORDS, DIG, 1),
      pound: chordLine(D_CHORDS, POUND, 2),
      timpani: timp(D_CHORDS, T_POUND),
      taiko: beat(TAIKO, 16),
      taikoHigh: beat(TAIKO_HI, 16),
      snare: [...snares(8), ...snares(8)],
      kick: beat(KICK, 16),
      tick: beat(SLEET, 16),
      crash: crashes(16, 4),
    }, 16),

    // THE GRIEF: no drums, no bass. The motif at half speed on one violin
    // over a piano; a choir starts the cell, twice, and cannot finish it.
    E: tight('E', {
      soloViolin: GRIEF,
      griefChoir: GRIEF_CELL,
      keys: chordLine(GRIEF_CHORDS, BROKEN, 3),
      griefBowed: sustained(GRIEF_CHORDS, BAR, 2, 3),
      hornsSoft: [...rest(8), ...sustained(bars(GRIEF_CHORDS, 8, 16), BAR, 0, 3)],
      griefGlass: GRIEF_GLASS,
    }, 16),

    // It gathers itself: the turn climbing, the drums creeping back; stops dead.
    F: tight('F', {
      cellos: stopAt(GATHER),
      violas: stopAt([...rest(2), ...up(GATHER.slice(2 * BAR), 12)]),
      horns: stopAt([...rest(2), ...fit(GATHER.slice(2 * BAR), 'horns')]),
      trombones: stopAt([...rest(4), ...fit(GATHER.slice(4 * BAR), 'trombone')]),
      trumpets: stopAt([...rest(4), ...up(GATHER.slice(4 * BAR), 12)]),
      violinsTrem: stopAt(sustained(F_CHORDS, BAR, 0, 5)),
      lowTrem: stopAt([...rest(2), ...sustained(bars(F_CHORDS, 2, 8), BAR, 0, 2)]),
      basses: stopAt([...rest(2), ...chordLine(bars(F_CHORDS, 2, 8), ROOTS, 1)]),
      timpani: stopAt([...timp(bars(F_CHORDS, 0, 4), T_HEART), ...timp(bars(F_CHORDS, 4, 6), T_POUND), ...timp('F# F#', T_ROLL)]),
      taiko: stopAt([...rest(4), ...beat(TAIKO, 4)]),
      kick: stopAt([...rest(2), ...beat(KICK, 6)]),
      roll: stopAt([...rest(4), ...beat(BUILD_8THS, 2), ...beat(BUILD_16THS, 2)]),
      swell: stopAt(swellInto(8), 14),
    }, 8),

    // THE ICE STORM, C# minor: the motif on all the brass, the cell falling
    // faster and faster over it and never landing.
    G: tight('G', {
      gong: [...once(hits('x'), 8), ...once(hits('x'), 8)],
      impact: [...once(hits('x'), 4), ...once(hits('x'), 4), ...once(hits('x'), 4), ...once(hits('x'), 4)],
      braam: [...held('C#3', BAR), ...rest(7), ...held('C#3', BAR), ...rest(7)],
      braamLow: [...held('C#2', BAR), ...rest(7), ...held('C#2', BAR), ...rest(7)],
      trumpets: MOTIF_STORM,
      violins: MOTIF_STORM,
      horns: fit(up(MOTIF_STORM, -12), 'horns'),
      trombones: fit(up(MOTIF_STORM, -12), 'trombone'),
      tuba: chordLine(STORM_16, ROOTS, 2),
      braamRoots: chordLine(STORM_16, WHOLE_NOTE, 2),
      stormBass: chordLine(STORM_16, POUND, 2).map((n) => (typeof n === 'number' && n > 47 ? n - 12 : n)),
      cellos: up(MOTIF_STORM, -12),
      flute: [...FALLING, ...FALLING],
      piccolo: [...rest(8), ...FALLING],
      bells: [...FALLING, ...FALLING],
      violas: up([...FALLING, ...FALLING], -12),
      choir: sustained(STORM_16, BAR, 1, 3),
      race: arpeggio(STORM_16, BAR, 4, RACE),
      basses: chordLine(STORM_16, DIG, 2),
      pound: chordLine(STORM_16, POUND, 2),
      timpani: timp(STORM_16, T_POUND),
      taiko: beat(TAIKO, 16),
      taikoHigh: beat(TAIKO_HI, 16),
      snare: [...snares(8), ...snares(8)],
      kick: beat(KICK_FOUR, 16),
      tick: beat(SLEET, 16),
      crash: crashes(16, 2),
      swell: [...rest(8), ...swellInto(8)],
    }, 16),

    // It freezes again (the way home): the storm cut off; the cell without
    // its last note; the B held; the motif's last bar, low; a roll.
    R: tight('R', {
      crash: once(hits('x'), 4),
      impact: once(hits('x'), 4),
      flute: REFREEZE,
      bells: [...REFREEZE.slice(0, BAR), ...rest(3)],
      horns: [...rest(2), ...fit(REFREEZE_LOW.slice(2 * BAR), 'horns')],
      trombones: [...rest(2), ...fit(up(REFREEZE_LOW.slice(2 * BAR), -12), 'trombone')],
      glass: [...rest(1), ...held('B5', 2 * BAR), ...rest(1)],
      bowed: [...held('B4', 3 * BAR), ...rest(1)],
      violinsTrem: sustained('Bm G F# F#', BAR, 0, 5),
      lowTrem: [...rest(2), ...sustained('F# F#', BAR, 0, 2)],
      timpani: [...rest(2), ...timp('F# F#', T_ROLL)],
      roll: [...rest(2), ...BUILD_8THS, ...BUILD_16THS],
      swell: swellInto(4),
    }, 4),

    // THE THAW (a coda: never in the loop, only played by name, once), D
    // major: the cell, whole; the valley's tune on everything; and it ends,
    // warm, on the cell slow with its last note in.
    thaw: tight('thaw', {
      gong: [...Array(10).fill('.'), 'x', ...Array(5).fill('.'), ...rest(15)],
      impact: [...Array(10).fill('.'), 'x', ...Array(5).fill('.'), ...rest(3), ...once(hits('x'), 8), ...rest(4)],
      trumpets: [...up(WHOLE, -12), ...VALLEY, ...rest(4)],
      violins: [...WHOLE, ...VALLEY, ...rest(4)],
      flute: [...WHOLE, ...up(VALLEY, 12), ...LANDED],
      bells: [...ring([...WHOLE, ...VALLEY]), ...LANDED],
      violas: [...up(WHOLE, -12), ...up(VALLEY, -12), ...sustained(END_CHORDS, BAR, 1, 4)],
      harp: [...CASCADE, ...arpeggio(PETAL_CHORDS, BAR, 4, RACE), ...arpeggio(END_CHORDS, BAR, 4, HARP_SLOW)],
      horns: sustained(THAW_CHORDS, BAR, 0, 3),
      trombones: [...sustained(bars(THAW_CHORDS, 0, 12), BAR, 2, 2), ...rest(4)],
      tuba: [...chordLine(bars(THAW_CHORDS, 0, 12), ROOTS, 1), ...chordLine(END_CHORDS, WHOLE_NOTE, 2)],
      choir: sustained(THAW_CHORDS, BAR, 1, 3),
      cellos: chordLine(THAW_CHORDS, ROOTS, 2),
      race: [...arpeggio(bars(THAW_CHORDS, 0, 12), BAR, 4, RACE), ...rest(4)],
      basses: [...chordLine(bars(THAW_CHORDS, 0, 12), DIG, 1), ...rest(4)],
      pound: [...chordLine(bars(THAW_CHORDS, 0, 12), POUND, 2), ...rest(4)],
      timpani: [...timp(bars(THAW_CHORDS, 0, 12), T_POUND), ...timp(END_CHORDS, T_HEART)],
      taiko: [...beat(TAIKO, 12), ...rest(4)],
      snare: [...rest(4), ...beat(MARCH, 8), ...rest(4)],
      kick: [...beat(KICK, 12), ...rest(4)],
      crash: [...crashes(12, 4), ...once(hits('x'), 4)],
    }, 16),
  },

  order: ['intro', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'R'],
  coda: ['thaw'],
  loopFrom: 1,
};
