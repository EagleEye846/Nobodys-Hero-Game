import { melody, hits, repeat, arpeggio, chordLine, sustained, transpose } from '../../audio/notation.js';
import { ORCHESTRA, held } from './parts/usurper.js';
import { SAMPLE_SETS } from '../../audio/sampleSets.js';

// "What the Fire Left" (draft): the fight song of chapter 6's GREY STRETCH
// (the Ashwater, Cinderford and the Kilnworks; decided 26 November 2026: one
// song for all three). It began as one of three candidates for the ash
// wastes' fights, next to "Ash in the Teeth" (ashBattleTheme.js), which the
// Ash Road keeps. Whatever's left out here is thin, hungry and quick. Dark, never cheery: G minor, a low riff that
// never lets go, a drum kit, reeds singing over it. All real recorded
// instruments.
//
// THE RIFF: one bar of 16ths in the cellos and basses, grouped 3+3+3+3+4:
// the root kicked back up to its octave, then down to the seventh, the
// fifth, the fourth, and a flat fifth (the blue note) that slides back up
// to the fifth. It moves with the chords but never changes shape. It's
// what you remember first.
//
// THE HOOK falls where the ash song's hook climbs: it starts high and comes
// down in a 3+3+2 push (DAAA da-DA da), and every second bar ends on the
// chapter's sigh, the EMBER CELL's last two notes (parts/chapter6.js): the
// flat sixth falling to the fifth (E flat to D, A flat to G, B flat to A).
// It sits across the riff's 3+3+3+3+4, so the two never line up the same
// way twice in a row. Sixteen bars: the first eight end hanging on D, on an
// oboe and a clarinet in octaves; the second eight come home to G, on the
// violins, the oboe an octave up. The second time round, the C minor bar
// turns to A flat (the flat second, the one dark borrowed chord).
//
// THE KIT: closed hi-hats in 8ths, snare on 2 and 4, a bass drum on the
// 3+3+2. In the call (B) it drops to half time on the ride, and the riff
// goes to the low brass while horns and cellos lay a long line over C
// minor, A flat and E flat, a bowed vibraphone ringing on top, cold.
//
// THE PIVOT (C, about 60% in): the kit and the riff stop. A grand piano
// plays the hook alone at half speed, low and soft, over the bowed vibes,
// a hi-hat ticking very quietly, sparks on the glass. Then the build (D):
// the riff on everything, climbing a chord a bar, snare 8ths to 16ths,
// stops dead for the last beat; and the drop (E): gong, deep drum, low
// brass, the whole hook on trumpets, violins and reeds.
//
// G minor, A flat (bII) the borrowed colour, D major to pull home. 4/4 at
// 168 BPM, one step a 16th (a bar is about 1.4 seconds). The intro plays
// once (2 bars); then it loops from A, 60 bars, about 1m26s:
//
//   intro   2 bars  THE RIFF alone; the hats come in
//   A       8 bars  THE HOOK (first half) on oboe and clarinet; the kit
//   A1      8 bars  THE HOOK (second half) on the violins, oboe up high
//   B       8 bars  THE CALL: half time on the ride; the riff on low
//                   brass; horns and cellos over Cm, Ab, Eb, D
//   B1      8 bars  THE CELL: full kit again; the violins climb the whole
//                   ember cell from G, from C, from E flat; trumpets join
//   C       8 bars  THE PIVOT: no kit, no riff; the hook at half speed on a
//                   low piano, bowed vibes, sparks
//   D       4 bars  the build: the riff on everything; stops dead
//   E      16 bars  THE DROP: the whole hook on every seat; the second
//                   eight with the bass drum on every beat
//
// REWORKED 26 Nov (draft; the old one is in notes/music-backup-2026-11-26/):
// now that it is the whole stretch's song it runs longer and says the
// chapter's motif outright. New section B1: after the call, the kit comes
// back and the violins and oboe climb the EMBER CELL whole (1 2 b3 5, the b6
// falling to the 5: G A Bb D, Eb D), then from C, then from E flat with the
// trumpets, landing on D major; until now the song only ever had the cell's
// last two notes. The drop is heavier than the verses: racing spiccato
// violins in 16ths under the hook, and in its second eight the bass drum on
// every beat and the horns answering each line with the cell's sigh.

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const rest = (bars) => Array(bars * BAR).fill('.');
const tight = (name, section, bars) => {
  for (const [track, steps] of Object.entries(section)) {
    if (steps.length !== bars * BAR) throw new Error(`What the Fire Left ${name}: '${track}' is ${steps.length} steps, not ${bars} bars`);
  }
  return section;
};
const once = (pattern, bars) => [...pattern, ...Array(bars * BAR - pattern.length).fill('.')];
const stopAt = (steps, keep = 12) => [...steps.slice(0, steps.length - BAR + keep), ...Array(BAR - keep).fill('.')];
// The cymbal swell is loudest 3.18 seconds in: about 36 steps at 168.
const SWELL_STEPS = 36;
const swellInto = (bars, keep = 0) => {
  const len = Math.min(SWELL_STEPS, bars * BAR - keep);
  return [...Array(bars * BAR - keep - len).fill('.'), ...held(60, len), ...Array(keep).fill('.')];
};
const beat = (pattern, bars) => repeat(hits(pattern), bars);
const playable = (track, set) => track.map((n) => (
  typeof n === 'number' && SAMPLE_SETS[set].notes.every((r) => Math.abs(r - n) > 5) ? '.' : n));
const half = (steps) => steps.flatMap((s) => [s, typeof s === 'number' ? '-' : s]);
const fold = (track, top) => track.map((n) => (typeof n === 'number' && n > top ? n - 12 : n));
const sparks = (bars, at) => {
  const out = rest(bars);
  for (const [bar, step, note] of at) out[bar * BAR + step] = note;
  return out;
};

// --- Harmony, a bar each ---
const H1_CHORDS = 'Gm Gm Eb Eb Cm Cm D D';
const H2_CHORDS = 'Gm Gm Eb Eb Cm Ab D Gm';
const B_CHORDS = 'Cm Cm Ab Ab Eb Eb D D';
const C_CHORDS = 'Gm Gm Eb Eb Gm Gm Eb Eb';
const D_CHORDS = 'Cm Ab Bb D';

// --- THE HOOK, 16 bars, one token an 8th ---
const HOOK_1 = tune(`
  G5 - - D5 - G5 F5 -  | Eb5 - - D5 - - . .   | G5 - - Bb4 - Eb5 F5 - | G5 - - F5 - Eb5 D5 - |
  C6 - - G5 - C6 Bb5 - | Ab5 - - G5 - - . .   | F#5 - - A5 - C6 Bb5 - | A5 - - - - - . .    |
`);
const HOOK_2 = tune(`
  G5 - - D5 - G5 F5 -  | Eb5 - - D5 - - . .   | G5 - - Bb4 - Eb5 F5 - | G5 - - F5 - Eb5 D5 - |
  C6 - - G5 - C6 Bb5 - | Ab5 - - G5 - - . .   | F#5 - - A5 - C6 Bb5 A5 | G5 - - - - - . .   |
`);
const HOOK = [...HOOK_1, ...HOOK_2];

// --- THE CALL (B) ---
const CALL = tune(`
  C5 - - - - - Eb5 - | D5 - - C5 - - G4 - | C5 - - - - - Eb5 - | F5 - - Eb5 - - C5 - |
  Bb4 - - - - - Eb5 - | G5 - - F5 - - Eb5 - | D5 - - - - - F#5 - | A5 - - - - - . .  |
`);

// --- THE CELL (B1): the ember cell whole, climbing from G, C and E flat ---
const CELL_CHORDS = 'Gm Gm Cm Cm Eb Eb D D';
const CELL = tune(`
  G4 - A4 Bb4 - - D5 - | Eb5 - - D5 - - . .   | C5 - D5 Eb5 - - G5 - | Ab5 - - G5 - - . .  |
  Eb5 - F5 G5 - - Bb5 - | C6 - - Bb5 - - A5 G5 | F#5 - - A5 - - D6 - | - - - C6 - Bb5 A5 - |
`);
// The horns' answer in the drop's second eight: the sigh, after each line.
const SIGHS = tune(`
  . . . . . . . . | . . . . Eb4 - D4 - | . . . . . . . . | . . . . . . . . |
  . . . . . . . . | . . . . Ab4 - G4 - | . . . . . . . . | . . . . Eb4 - D4 - |
`);
// Racing spiccato violins under the drop: 16ths, low, out of the tune's way.
const RACE = [12, 7, 'tenth', 7, 12, 7, 14, 7, 'tenth', 7, 12, 7, 19, 7, 'tenth', 7];
const race = (chords) => arpeggio(chords, BAR, 3, RACE);

// --- THE RIFF: 3+3+3+3+4, semitones above each chord's root ---
const RIFF = [0, '.', 12, 0, '.', 10, 0, '.', 7, 0, '.', 5, 6, '-', 7, '-'];
const riff = (chords, octave = 2) => chordLine(chords, RIFF, octave);
// The drop's low brass: the riff's first note of each group, held.
const RIFF_HITS = [0, '-', '.', 0, '-', '.', 0, '-', '.', 0, '-', '.', 6, '-', 7, '-'];
// The bowed vibes: each chord's third, high and long.
const vibes = (chords) => sustained(chords, BAR, 1, 5);

// --- Drums, a bar each ---
const HATS = 'x.x.x.x.x.x.x.x.';
const HATS_OPEN = '..............x.';
const SNARE = '....x.......x...';
const SNARE_FILL = '....x.......x.xx';
const SNARE_HALF = '........x.......';
const SNARE_BUILD = 'x.x.x.x.x.x.x.x.';
const SNARE_ROLL = 'xxxxxxxxxxxxxxxx';
const KICK = 'x.....x...x.....';
const KICK_FOUR = 'x...x...x...x...';
const KICK_HALF = 'x.........x.....';
const RIDE = 'x...x...x...x...';
const TICK = '..x...x...x...x.';
const HEART = 'x..x............';
const CRASH = 'x...............';

export const ASH_BATTLE_RIFF_THEME = {
  title: 'What the Fire Left',
  bpm: 168,
  stepsPerBeat: 4,
  volume: 1.05,

  instruments: {
    ...ORCHESTRA,
    pound: { ...ORCHESTRA.pound, volume: 0.36 },
    basses: { ...ORCHESTRA.basses, volume: 0.44 },
    cellos: { ...ORCHESTRA.cellos, volume: 0.34 },
    impact: { ...ORCHESTRA.impact, volume: 0.55 },
    gong: { ...ORCHESTRA.gong, volume: 0.45 },
    braam: { ...ORCHESTRA.braam, volume: 0.5 },
    braamLow: { ...ORCHESTRA.braamLow, volume: 0.48 },
    crash: { ...ORCHESTRA.crash, volume: 0.28 },
    swell: { ...ORCHESTRA.swell, volume: 0.34 },
    roll: { ...ORCHESTRA.roll, volume: 0.2 },
    violins: { ...ORCHESTRA.violins, volume: 0.32 },
    race: { ...ORCHESTRA.race, volume: 0.18 },
    violinsHigh: { ...ORCHESTRA.violinsHigh, volume: 0.22 },
    violas: { sample: 'violas', volume: 0.22, attack: 0.03, release: 0.3, reverb: 0.4, pan: 0.2, humanize: { time: 0.006, volume: 0.08 } },
    trumpets: { ...ORCHESTRA.trumpets, volume: 0.32 },
    horns: { ...ORCHESTRA.horns, volume: 0.4 },
    trombones: { ...ORCHESTRA.trombones, volume: 0.4 },
    tuba: { ...ORCHESTRA.tuba, volume: 0.42 },
    // The reeds: an oboe and a clarinet in octaves, close and a little dry.
    oboe: { sample: 'oboe', volume: 0.3, attack: 0.02, release: 0.2, reverb: 0.3, pan: 0.15, humanize: { time: 0.006, volume: 0.08 } },
    clarinet: { sample: 'clarinet', volume: 0.26, attack: 0.02, release: 0.2, reverb: 0.3, pan: -0.15, humanize: { time: 0.006, volume: 0.08 } },
    // Cold on top: bowed vibes; the pivot's low piano; sparks.
    vibes: { sample: 'vibesBowed', volume: 0.1, attack: 0.5, release: 1.2, reverb: 0.6, pan: 0.25 },
    pianoLow: { sample: 'grandPiano', volume: 0.3, ring: true, reverb: 0.5, muffle: 2600, humanize: { time: 0.01, volume: 0.15 } },
    lowTrem: { sample: 'cellosTrem', volume: 0.2, attack: 0.5, release: 0.6, reverb: 0.4, pan: -0.2 },
    sparks: { sample: 'glass', volume: 0.09, ring: true, reverb: 0.45, pan: -0.35, humanize: { time: 0.006, volume: 0.3 } },
    // The kit, all recordings.
    hats: { sample: 'hatClosed', drum: 'sample', volume: 0.14, ring: true, reverb: 0.12, pan: 0.2, humanize: { time: 0.003, volume: 0.3 } },
    hatOpen: { sample: 'hatOpen', drum: 'sample', volume: 0.12, ring: true, reverb: 0.2, pan: 0.25 },
    tick: { sample: 'hatSoft', drum: 'sample', volume: 0.07, ring: true, reverb: 0.25, pan: -0.3, humanize: { time: 0.006, volume: 0.4 } },
    ride: { sample: 'ride', drum: 'sample', volume: 0.16, ring: true, reverb: 0.25, pan: -0.2, humanize: { time: 0.003, volume: 0.2 } },
    snare: { ...ORCHESTRA.snare, volume: 0.32 },
    kick: { sample: 'concertBassDrum', drum: 'sample', volume: 0.52, ring: true, reverb: 0.2 },
  },

  sections: {
    // THE RIFF alone; the hats come in.
    intro: tight('intro', {
      pound: riff('Gm Gm', 3),
      basses: [...rest(1), ...riff('Gm')],
      hats: [...rest(1), ...hits(HATS)],
      swell: swellInto(2),
    }, 2),

    // THE HOOK, first half, on oboe and clarinet in octaves.
    A: tight('A', {
      oboe: HOOK_1,
      clarinet: transpose(HOOK_1, -12),
      pound: riff(H1_CHORDS, 3),
      basses: riff(H1_CHORDS),
      vibes: [...rest(4), ...vibes('Cm Cm D D')],
      hats: beat(HATS, 8),
      hatOpen: [...rest(3), ...hits(HATS_OPEN), ...rest(3), ...hits(HATS_OPEN)],
      snare: [...beat(SNARE, 7), ...hits(SNARE_FILL)],
      kick: beat(KICK, 8),
      crash: once(hits(CRASH), 8),
      sparks: sparks(8, [[1, 11, 86], [5, 6, 82]]),
    }, 8),

    // THE HOOK, second half, on the violins, the oboe an octave up; the
    // trombones join the riff.
    A1: tight('A1', {
      violins: HOOK_2,
      violas: transpose(HOOK_2, -12),
      oboe: fold(transpose(HOOK_2, 12), 89),
      clarinet: transpose(HOOK_2, -12),
      pound: riff(H2_CHORDS, 3),
      basses: riff(H2_CHORDS),
      trombones: playable(riff(H2_CHORDS, 2), 'trombone'),
      hats: beat(HATS, 8),
      hatOpen: [...rest(1), ...hits(HATS_OPEN), ...rest(1), ...hits(HATS_OPEN), ...rest(1), ...hits(HATS_OPEN), ...rest(1), ...hits(HATS_OPEN)],
      snare: [...beat(SNARE, 7), ...hits(SNARE_FILL)],
      kick: beat(KICK, 8),
      crash: [...once(hits(CRASH), 4), ...once(hits(CRASH), 4)],
    }, 8),

    // THE CALL: half time on the ride; the riff on the low brass; horns
    // and cellos lay a long line over it; the bowed vibes ring on top.
    B: tight('B', {
      horns: playable(transpose(CALL, -24), 'horns'),
      trombones: playable(transpose(CALL, -12), 'trombone'),
      cellos: transpose(CALL, -12),
      violas: CALL,
      vibes: vibes(B_CHORDS),
      tuba: playable(riff(B_CHORDS, 1), 'tuba'),
      basses: riff(B_CHORDS),
      pound: chordLine(B_CHORDS, RIFF_HITS, 3),
      ride: beat(RIDE, 8),
      snare: [...beat(SNARE_HALF, 7), ...hits(SNARE_FILL)],
      kick: beat(KICK_HALF, 8),
      crash: once(hits(CRASH), 8),
      sparks: sparks(8, [[2, 3, 86], [6, 9, 82]]),
    }, 8),

    // THE CELL: the kit back; violins and oboe climb the ember cell from G,
    // from C, and from E flat with the trumpets; it lands on D major.
    B1: tight('B1', {
      violins: CELL,
      oboe: CELL,
      clarinet: transpose(CELL, -12),
      violas: transpose(CELL, -12),
      trumpets: [...rest(4), ...CELL.slice(4 * BAR)],
      horns: [...rest(4), ...playable(chordLine('Eb Eb D D', RIFF_HITS, 2), 'horns')],
      pound: riff(CELL_CHORDS, 3),
      basses: riff(CELL_CHORDS),
      trombones: playable(riff(CELL_CHORDS, 2), 'trombone'),
      hats: beat(HATS, 8),
      hatOpen: repeat([...rest(1), ...hits(HATS_OPEN)], 4),
      snare: [...beat(SNARE, 3), ...hits(SNARE_FILL), ...beat(SNARE, 3), ...hits(SNARE_ROLL)],
      kick: beat(KICK, 8),
      crash: [...once(hits(CRASH), 4), ...once(hits(CRASH), 4)],
      sparks: sparks(8, [[1, 13, 86], [3, 13, 82], [5, 14, 86]]),
    }, 8),

    // THE PIVOT: no kit, no riff; the hook at half speed on a low piano,
    // bowed vibes, a hat ticking very quietly, sparks.
    C: tight('C', {
      pianoLow: transpose(half(HOOK_1.slice(0, 4 * BAR)), -12),
      vibes: vibes(C_CHORDS),
      lowTrem: sustained(C_CHORDS, BAR, 0, 2),
      tick: beat(TICK, 8),
      kick: [...beat(HEART, 6), ...beat(KICK, 2)],
      pound: [...rest(6), ...riff('Eb Eb', 3)],
      sparks: sparks(8, [[0, 5, 86], [1, 12, 78], [2, 2, 82], [3, 9, 86], [5, 6, 78], [6, 13, 82], [7, 3, 86]]),
      swell: [...rest(4), ...swellInto(4)],
    }, 8),

    // The build: the riff on everything, a chord a bar; snare 8ths to
    // 16ths; stops dead for the last beat.
    D: tight('D', {
      pound: stopAt(riff(D_CHORDS, 3)),
      basses: stopAt(riff(D_CHORDS)),
      trombones: stopAt(playable(riff(D_CHORDS, 2), 'trombone')),
      tuba: stopAt(playable(riff(D_CHORDS, 1), 'tuba')),
      horns: stopAt(playable(riff(D_CHORDS, 2), 'horns')),
      violins: stopAt(riff(D_CHORDS, 4)),
      hats: stopAt(beat(HATS, 4)),
      roll: stopAt([...beat(SNARE_BUILD, 2), ...beat(SNARE_ROLL, 2)]),
      kick: stopAt(beat(KICK, 4)),
      swell: swellInto(4, BAR - 12),
    }, 4),

    // THE DROP: gong, deep drum, low brass; the whole hook on trumpets,
    // violins and reeds; the riff under everything.
    E: tight('E', {
      gong: once(hits('x'), 16),
      impact: [...once(hits('x'), 8), ...once(hits('x'), 8)],
      braam: [...held('G2', 2 * BAR), ...rest(14)],
      braamLow: [...held('G1', 2 * BAR), ...rest(14)],
      trumpets: HOOK,
      violins: HOOK,
      violinsHigh: fold(transpose(HOOK, 12), 88),
      violas: transpose(HOOK, -12),
      oboe: HOOK,
      clarinet: transpose(HOOK, -12),
      race: race(`${H1_CHORDS} ${H2_CHORDS}`),
      horns: [...playable(chordLine(H1_CHORDS, RIFF_HITS, 2), 'horns'), ...playable(transpose(SIGHS, -12), 'horns')],
      trombones: playable(riff(`${H1_CHORDS} ${H2_CHORDS}`, 2), 'trombone'),
      tuba: playable(chordLine(`${H1_CHORDS} ${H2_CHORDS}`, RIFF_HITS, 1), 'tuba'),
      pound: riff(`${H1_CHORDS} ${H2_CHORDS}`, 3),
      basses: riff(`${H1_CHORDS} ${H2_CHORDS}`),
      hats: beat(HATS, 16),
      hatOpen: repeat([...rest(1), ...hits(HATS_OPEN)], 8),
      snare: [...beat(SNARE, 7), ...hits(SNARE_FILL), ...beat(SNARE, 7), ...hits(SNARE_FILL)],
      kick: [...beat(KICK, 8), ...beat(KICK_FOUR, 8)],
      crash: [...once(hits(CRASH), 4), ...once(hits(CRASH), 4), ...once(hits(CRASH), 4), ...once(hits(CRASH), 4)],
    }, 16),
  },

  order: ['intro', 'A', 'A1', 'B', 'B1', 'C', 'D', 'E'],
  loopFrom: 1,
};
