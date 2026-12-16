import { melody, hits, repeat, arpeggio, chordLine, sustained, transpose, midi } from '../../audio/notation.js';
import { ORCHESTRA, timp } from './parts/usurper.js';
import { starFall } from './parts/starGuardians.js';
import { PETAL_STEPS, PETAL_RISE_STEPS } from './parts/chapter7.js';
import { SAMPLE_SETS } from '../../audio/sampleSets.js';

// "Eight Times Up" (draft, 28 November 2026): the fight with STAYS-UP,
// chapter 7's star guardian. A round red wishing doll with one painted eye,
// on a ledge on the mountain's sea side. A fisher's daughter painted the one
// eye, wishing her father home, and meant to paint the other when his boat
// came in. The night the star fell the doll wished to see her wish come
// true, and the star granted it to the letter: it cannot close its eye and
// it cannot fall over (the shard is the weight in its base), and it has
// watched the bay for a hundred years. "Any day now!" Not wired into
// anything yet: chapter 7 is plan first.
//
// So the song is a BOAT SONG that will not lie down: a fast 6/8, the rocking
// long-short of a barcarolle driven like a jig, with the real sea under it
// (seaWaves). The doll is a plucked string (the koto stand-in: the harp
// played dry with a plucked violin on every note), bright and stubborn; the
// band keeps getting knocked flat and getting up. Hopeful on top, a hundred
// years of waiting underneath. Never cheery: the hope has no off switch.
//
// THE TUNES:
//   THE HOOK ("Any day now"): eight bars in E minor that rock up a fifth and
//     back (E, up to B, B A G), then the same a step lower, and climb out of
//     the top on an A major bar (the one borrowed chord: the major fourth,
//     hope) to hang on the dominant. It never ends on home.
//   THE WOBBLE (the doll's own motif): pushed up a sixth, then swinging
//     either side of the home note, each swing smaller and quicker than the
//     last, and upright: C, B below, G, D, F sharp, D sharp, E. The lengths
//     shrink 6 5 4 3 2 1 (16ths), a coin settling. The drums hit every note
//     of it.
//   DOWN SEVEN, UP EIGHT: seven notes down the scale, a thud, eight notes
//     up. The eighth is the first note of the next fall, so every fall
//     starts one step higher than the last: eight falls climb an octave.
//   THE PETAL CELL (parts/chapter7.js; in G here: E D B A, a gap, G late):
//     the bay. It is the second theme, on flute and bells over a rolling
//     harp and the waves, and it comes back over the hook when the boats come
//     in. The gap is kept everywhere.
//   THE FALLING STAR (parts/starGuardians.js; E6 B5 B flat 5 E5 here): every
//     star guardian's motif.
//
// THE STAR'S OWN SECTION ('star', about a third of the way round): the band
// stops. The sea, a rocking harp, a far hum. The plucked string plays the
// Falling Star, and what only this song does with it: every time the star
// falls, something climbs eight notes back up the scale and the star falls
// again from one step higher. E, F sharp, G, A, B: five falls, calm (no
// drums, no bass). Then the drums creep back and the brass takes it, in
// canon, from C and from D: seven falls. The eighth time it is E again, in
// the major, on everything, the four notes broadened across the bar lines.
// Down seven, up eight.
//
// E minor (the relative of the valley's G, so the petal cell lands on G, the
// hopeful note); F sharp minor, G minor and A minor in phase 3; A, B and C
// sharp minor in the ultimate's ride home. Real recordings throughout.
//
// 6/8 at 196 crotchets a minute (131 dotted crotchets), one step a 16th: a
// bar is 12 steps, 0.92 s. The intro plays once (14.7 s); then it loops from
// 'anyday', 192 bars, 2m56s:
//
//   section  bars  time          what happens
//   count    16    (once)        the sea. One plucked E a bar: it is
//                                counting boats. The Falling Star on a music
//                                box; THE WOBBLE, slowly, once; it swings
//                                round (the drums, a roll, eight notes up)
//   anyday   32    0:00-0:29     PHASE 1. THE HOOK on the plucked string
//                                and a clarinet; then violins, flute and the
//                                whole band; "Is that a sail?" (a flute
//                                asks, a bassoon says no: "That's a gull.");
//                                the hook again with the trumpets
//   eightup  32    0:29-0:59     DOWN SEVEN, UP EIGHT, eight times, a step
//                                higher each time. Then it is knocked flat
//                                four times (THE WOBBLE on the low brass, the
//                                drums on every note) and comes up each time
//                                in a new key with the hook: E, G, B flat, C
//                                sharp minor. The last time the band stops
//   star     32    0:59-1:28     PHASE 2. THE STAR'S OWN SECTION: calm to
//                                1:17, then the brass in canon, and the
//                                eighth fall in E major on everything (1:25)
//   bay      24    1:28-1:50     THE BAY: G major. The petal cell on flute
//                                and bells over a rolling harp, waves
//                                breaking; then violins and trumpets; then
//                                the water draws back, a tone up, and stops
//   late     24    1:50-2:12     PHASE 3, F sharp minor: the hook on the
//                                brass with THE WOBBLE rocking under it at
//                                the same time. Then the sad thing (1:57):
//                                everything gone but a clarinet, the hook at
//                                half speed, and it does not finish. Then
//                                loud again at once (2:05), G minor, A minor
//   boat     48    2:12-2:56     THE ULTIMATE, THE BOAT COMES IN: the hook at
//                                full swing in E minor with the Falling Star
//                                on the brass over it (the swell); the ride,
//                                A minor, B minor, C sharp minor, falls of
//                                seven sweeping over it (the eye, 2:27);
//                                home in E minor with the petal cell over the
//                                hook, every boat that ever came in (2:41);
//                                THE WOBBLE on everyone, the star once more,
//                                the wobble again, smaller; it stops
//                                upright. One plucked E. It is counting
//                                again; eight notes up, and round
//
// Its fight can start a section for each phase: 'anyday' (the song's own
// start after the intro), 'star' for phase 2, 'late' for phase 3, and 'boat'
// for THE BOAT COMES IN (cut the music for half a second, then
// music.play('staysUpBattle', null, 'boat'): it slams in on its first bar).
// Every section opens on a bar's ONE.

const NAME = 'Eight Times Up';
const BAR = 12;
const e8 = (text) => melody(text, 2);     // one token an 8th (six a bar)
const half = (text) => melody(text, 4);   // one token a crotchet (the hook at half speed)
const rest = (bars) => Array(bars * BAR).fill('.');
const gap = (steps) => Array(steps).fill('.');
const m = (note) => (typeof note === 'number' ? note : midi(note));
const held = (note, steps) => [m(note), ...Array(steps - 1).fill('-')];
const up = transpose;
const beat = (pattern, bars) => repeat(pattern, bars);
const bars = (track, from, to) => track.slice(from * BAR, to * BAR);
const each = (chords, n) => chords.split(/\s+/).filter(Boolean).flatMap((c) => Array(n).fill(c)).join(' ');

// A whole line moved by octaves into the range an instrument really has.
const inRange = (track, set) => {
  const notes = track.filter((n) => typeof n === 'number');
  if (!notes.length) return track;
  const all = SAMPLE_SETS[set].notes;
  const [lo, hi] = [all[0] - 4, all[all.length - 1] + 4];
  let shift = 0;
  while (Math.max(...notes) + shift > hi) shift -= 12;
  while (Math.min(...notes) + shift < lo) shift += 12;
  return up(track, shift);
};

// A section is parts laid end to end; a track a part leaves out is silent there.
const part = (name, length, tracks) => {
  for (const [track, steps] of Object.entries(tracks)) {
    if (steps.length !== length * BAR) throw new Error(`${NAME} ${name}: '${track}' is ${steps.length} steps, not ${length} bars (${length * BAR})`);
  }
  return { length, tracks };
};
const section = (...parts) => {
  const names = [...new Set(parts.flatMap((p) => Object.keys(p.tracks)))];
  return Object.fromEntries(names.map((name) => [name, parts.flatMap((p) => p.tracks[name] ?? rest(p.length))]));
};

// Chords a number of semitones up ('Em G' up 3 is 'Gm Bb').
const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];
const PITCH = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const shiftChords = (chords, n) => chords.split(/\s+/).filter(Boolean).map((c) => {
  const [, letter, mark, minor] = c.match(/^([A-G])([#b]?)(m?)$/);
  const pc = PITCH[letter] + (mark === '#' ? 1 : mark === 'b' ? -1 : 0);
  return NAMES[(((pc + n) % 12) + 12) % 12] + minor;
}).join(' ');

// --- The scale, for the runs (natural minor from `root`) ---
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const E = midi('E4');
const degree = (note, root) => {
  const rel = note - root;
  return 7 * Math.floor(rel / 12) + MINOR.indexOf(((rel % 12) + 12) % 12);
};
const fromDegree = (d, root) => root + 12 * Math.floor(d / 7) + MINOR[((d % 7) + 7) % 7];
const walk = (start, count, direction, root = E) => Array.from({ length: count }, (_, i) => fromDegree(degree(m(start), root) + direction * i, root));
// UP EIGHT: the seven notes that climb to `target`; `target` itself is the
// eighth, and belongs to whatever comes next.
const climbTo = (target, root = E) => walk(fromDegree(degree(m(target), root) - 7, root), 7, 1, root);
// The climb as 16ths at the end of a bar...
const RUN_BAR = (target, root = E) => [...gap(5), ...climbTo(target, root)];
// ...and as 8ths across the end of two bars (one note, then a bar of six).
const RUN_SLOW = (target, root = E) => [...gap(10), ...climbTo(target, root).flatMap((n) => [n, '-'])];

// --- THE HOOK ("Any day now"), 8 bars, E minor ---
const HOOK_CHORDS = 'Em G D B Em G A B';
const HOOK = e8(`
  E5 - B5 B5 - A5 | G5 - A5 B5 - - | D5 - A5 A5 - G5 | F#5 - G5 A5 - B5 |
  E5 - B5 B5 - A5 | G5 - B5 D6 - E6 | E6 - C#6 A5 - C#6 | B5 - D#6 F#6 - . |
`);
// The second strain: "Is that a sail?" (asked, rising) / "That's a gull." (flat).
const SAIL_CHORDS = 'G D Em B C G A B';
const SAIL = e8(`
  G5 A5 B5 D6 - - | . . . . . . | E5 F#5 G5 B5 - - | . . . . . . |
  C6 D6 E6 G6 - - | . . . . . . | E6 - C#6 A5 - C#6 | B5 - D#6 F#6 - . |
`);
const GULL = e8(`
  . . . . . . | D5 - A4 F#4 - - | . . . . . . | B4 - F#4 D#4 - - |
  . . . . . . | D5 - B4 G4 - - | . . . . . . | . . . . . . |
`);
// The sad thing: the hook's first four bars at half speed, low, and it stops.
const SAD = half(`
  F#4 - C#5 | C#5 - B4 | A4 - B4 | C#5 - - | E4 - B4 | B4 - A4 | G#4 - - | . . . |
`);

// --- THE WOBBLE (2 bars): pushed over, swinging, smaller and quicker, upright ---
const WOBBLE_STEPS = [8, -5, 3, -2, 2, -1, 0];
const WOBBLE_LENGTHS = [6, 5, 4, 3, 2, 1, 3];
const wobble = (tonic, unit = 1) => WOBBLE_STEPS.flatMap((s, i) => held(m(tonic) + s, WOBBLE_LENGTHS[i] * unit));
// A drum on every note of it.
const WOBBLE_HITS = (unit = 1) => WOBBLE_LENGTHS.flatMap((l) => ['x', ...gap(l * unit - 1)]);

// --- DOWN SEVEN, UP EIGHT (2 bars a fall; 8 falls, 16 bars) ---
const fall = (start, root = E) => walk(start, 7, -1, root);
const sevenEight = (start) => {
  const down = fall(start);
  return [...down, '-', '-', '-', ...gap(7), ...walk(down[6], 7, 1)];
};
const STARTS = walk('E5', 8, 1);                       // E F# G A B C D E
const SEVEN_EIGHT = STARTS.flatMap(sevenEight);
// What the bass stands on, two bars a note, climbing with it.
const CLIMB_CHORDS = each('Em D G Am Bm C D Em', 2);
const CLIMB_BASS = ['E2', 'F#2', 'G2', 'A2', 'B2', 'C3', 'D3', 'E3'];
// The top and the bottom of each fall, for the brass.
const SEVEN_STABS = STARTS.flatMap((s) => {
  const down = fall(s);
  return [...held(down[0], 2), ...gap(4), ...held(down[6], 4), ...gap(14)];
});

// --- THE PETAL CELL in 6/8 (2 bars): four even 8ths, an 8th of nothing, the
// last note an 8th late and left to hang ---
const petal = (steps, base) => {
  const [a, b, c, d, last] = steps.map((s) => m(base) + s);
  return [a, '-', b, '-', c, '-', d, '-', '.', '.', ...held(last, 8), ...gap(6)];
};
const cell = (tonic) => petal(PETAL_STEPS, tonic);          // falling: 6 5 3 2, 1
const cellUp = (from) => petal(PETAL_RISE_STEPS, from);     // the same steps upside down
// The bay's tune (8 bars, G major): the cell, the cell lower, the cell, and the cell turned over.
const BAY_CHORDS = 'G G C C Em Em D D';
const BAY = [...cell('G5'), ...cell('C5'), ...cell('G5'), ...cellUp('D5')];

// --- THE FALLING STAR, the long way (2 bars): quick, quick, a breath, long ---
const STAR_LONG = { lengths: [1, 1, 2, 8], unit: 2 };
const star = (tonic) => starFall(tonic, STAR_LONG);
// Broadened across the bar lines (4 bars), for the eighth fall.
const STAR_BROAD = starFall('E5', { lengths: [1, 1, 2, 8], unit: 4 });

// --- Patterns, a bar (12 steps) each ---
const ROOT = [0, ...Array(11).fill('-')];
const POUND = [0, 0, 12, 0, 0, 12, 0, 0, 12, 0, 0, 12];
const DIG = [0, '.', '.', '.', 0, '.', 0, '.', '.', '.', 0, 0];
const OOM = [0, '-', '-', '-', 7, '-', 0, '-', '-', '-', 7, '-'];
const RACE = [0, 'third', 7, 12, 7, 'third'];
const CHOP_LOW = ['.', '.', '.', '.', 'third', '.', '.', '.', '.', '.', 'third', '.'];
const CHOP_HIGH = ['.', '.', '.', '.', 7, '.', '.', '.', '.', '.', 12, '.'];
// The harp rolling like water, up and over.
const ROLL = [0, 7, 12, 'tenth', 19, 24, 19, 'tenth', 12, 7, 'third', 7];
// The harp rocking (the calm): long, short.
const ROCK = [0, '-', '-', '-', '-', '-', 7, '-', '-', '-', 'tenth', '-'];
const T_LILT = [0, '.', '.', '.', 0, '.', -5, '.', '.', '.', 0, 0];
const T_ROLL = [0, '.', 0, '.', 0, '.', 0, 0, 0, 0, 0, 0];
const KICK = hits('x.........x.');
const KICK_HEAVY = hits('x...x.....x.');
const SNARE = hits('......x.....');
const HATS = hits('x.x.x.x.x.x.');
const TAIKO = hits('x...x.x...x.');
const TAIKO_HI = hits('..x..x..x.xx');
const FILL = hits('x.x.x.xxxxxx');
const EIGHTHS = hits('x.x.x.x.x.x.');
const SIXTEENTHS = hits('xxxxxxxxxxxx');
const ONE = ['x', ...gap(11)];
const once = (length) => ['x', ...gap(length * BAR - 1)];
const crashes = (length, every) => Array.from({ length: length / every }, () => once(every)).flat();
const snares = (length) => [...beat(SNARE, length - 1), ...FILL];
// The cymbal swell is loudest 3.18 s in: 42 steps at this speed.
const SWELL_STEPS = 42;
const swellInto = (length) => [...gap(length * BAR - SWELL_STEPS), ...held(60, SWELL_STEPS)];
// The sea: seaWaves 60-67 are eight real waves, small to big. [bar, step, size 0-7].
const waves = (length, events) => {
  const out = rest(length);
  for (const [b, step, size] of events) out[b * BAR + step] = 60 + size;
  return out;
};

// --- The band ---
// Light: a plucked bass, plucked chords off the beat, the kit.
const lite = (chords, length) => ({
  pluck: chordLine(chords, OOM, 2),
  chopLow: chordLine(chords, CHOP_LOW, 4),
  chopHigh: chordLine(chords, CHOP_HIGH, 4),
  kick: beat(KICK, length),
  snare: beat(SNARE, length),
  hats: beat(HATS, length),
  taiko: beat(TAIKO, length),
});
// Everyone.
const full = (chords, length) => ({
  cellos: chordLine(chords, ROOT, 2),
  race: arpeggio(chords, BAR, 4, RACE),
  basses: chordLine(chords, DIG, 1),
  pound: chordLine(chords, POUND, 2),
  tuba: chordLine(chords, OOM, 1),
  horns: sustained(chords, BAR, 2, 3),
  choir: sustained(chords, BAR, 1, 3),
  timpani: timp(chords, T_LILT),
  taiko: beat(TAIKO, length),
  taikoHi: beat(TAIKO_HI, length),
  kick: beat(KICK, length),
  snare: length >= 4 ? snares(length) : beat(SNARE, length),
  hats: beat(HATS, length),
  crash: length >= 4 ? crashes(length, 4) : once(length),
});
// Everyone, and the floor: the tuba a bar to a note, the basses pounding an octave under.
const heavy = (chords, length) => ({
  ...full(chords, length),
  horns: undefined,
  floor: chordLine(chords, ROOT, 1),
  deep: chordLine(chords, POUND, 1),
  kick: beat(KICK_HEAVY, length),
  crash: crashes(length, 2),
});
const clean = (tracks) => Object.fromEntries(Object.entries(tracks).filter(([, steps]) => steps));

// ------------------------------------------------------------------ count
// The sea. It is counting. The star; the wobble; it swings round.
const count = section(
  part('count 1', 4, {
    waves: waves(4, [[0, 0, 2], [2, 6, 1]]),
    koto: [...held('E5', BAR), ...held('E5', BAR), ...held('E5', 6), ...held('E5', 6), ...held('E5', 6), ...held('E5', 6)],
    pick: [...held('E5', BAR), ...held('E5', BAR), ...held('E5', 6), ...held('E5', 6), ...held('E5', 6), ...held('E5', 6)],
  }),
  part('count 2', 4, {
    waves: waves(4, [[0, 0, 3]]),
    box: starFall('E5', { lengths: [1, 1, 2, 8], unit: 4 }),
    hum: held('E3', 4 * BAR),
    humHigh: held('B3', 4 * BAR),
  }),
  part('count 3', 4, {
    waves: waves(4, [[0, 0, 2], [2, 0, 3]]),
    koto: wobble('E5', 2),
    pick: wobble('E5', 2),
    clarinet: wobble('E4', 2),
    rim: WOBBLE_HITS(2),
    hum: held('E3', 4 * BAR),
    humHigh: held('B3', 4 * BAR),
  }),
  part('count 4', 4, {
    waves: waves(4, [[0, 0, 5]]),
    taiko: [...beat(TAIKO, 3), ...ONE],
    kick: beat(KICK, 4),
    roll: [...rest(2), ...EIGHTHS, ...SIXTEENTHS],
    timpani: [...rest(2), ...timp('B B', T_ROLL)],
    hornsSoft: [...held('B3', 2 * BAR), ...held('B3', 2 * BAR)],
    trombones: [...rest(2), ...held('B2', 2 * BAR)],
    violinsTrem: held('B4', 4 * BAR),
    koto: [...held('E5', 6), ...held('E5', 6), ...held('E5', 6), ...held('E5', 6), ...rest(1), ...RUN_BAR('E5')],
    pick: [...held('E5', 6), ...held('E5', 6), ...held('E5', 6), ...held('E5', 6), ...rest(1), ...RUN_BAR('E5')],
    violins: [...rest(3), ...RUN_BAR('E5')],
    flute: [...rest(3), ...RUN_BAR('E6')],
    swell: swellInto(4),
  }),
);

// ----------------------------------------------------------------- anyday
// PHASE 1: the hook; with everyone; "Is that a sail?"; the hook with the trumpets.
const anyday = section(
  part('anyday 1', 8, {
    ...lite(HOOK_CHORDS, 8),
    crash: once(8),
    impact: once(8),
    waves: waves(8, [[0, 0, 5], [4, 0, 3]]),
    koto: HOOK,
    pick: HOOK,
    clarinet: HOOK,
    pound: chordLine(HOOK_CHORDS, POUND, 2),
    snare: snares(8),
  }),
  part('anyday 2', 8, {
    ...full(HOOK_CHORDS, 8),
    waves: waves(8, [[0, 0, 4], [4, 0, 4]]),
    koto: HOOK,
    pick: HOOK,
    violins: HOOK,
    flute: up(HOOK, 12),
    clarinet: HOOK,
    violas: up(HOOK, -12),
  }),
  part('anyday 3', 8, {
    ...lite(SAIL_CHORDS, 8),
    waves: waves(8, [[0, 0, 3], [4, 0, 3]]),
    flute: SAIL,
    koto: SAIL,
    pick: SAIL,
    bells: SAIL,
    clarinet: GULL,
    bassoon: up(GULL, -12),
    pound: chordLine(SAIL_CHORDS, POUND, 2),
    violins: [...rest(6), ...bars(SAIL, 6, 8)],
    hornsSoft: sustained(SAIL_CHORDS, BAR, 1, 3),
    roll: [...rest(7), ...SIXTEENTHS],
    snare: snares(8),
    swell: swellInto(8),
  }),
  part('anyday 4', 8, {
    ...full(HOOK_CHORDS, 8),
    gong: once(8),
    impact: once(8),
    waves: waves(8, [[0, 0, 6], [4, 0, 4]]),
    trumpets: inRange(HOOK, 'trumpet'),
    violins: HOOK,
    koto: HOOK,
    pick: HOOK,
    flute: up(HOOK, 12),
    bells: HOOK,
    violas: up(HOOK, -12),
    trombones: chordLine(HOOK_CHORDS, ROOT, 2),
  }),
);

// ---------------------------------------------------------------- eightup
// DOWN SEVEN, UP EIGHT, eight times. Then knocked flat four times, and up
// each time in a new key.
const CLIMB_LOW = (pattern, octave = 0) => CLIMB_BASS.flatMap((name) => [...pattern.map((p) => (typeof p === 'number' ? midi(name) + p + 12 * octave : p)), ...POUND.map((p) => midi(name) + p + 12 * octave)]);
const THUD_POUND = [0, 0, 12, 0, 0, 12, 0, '.', '.', '.', '.', '.'];
// Two bars of drums for one fall: the thud on the seventh note, a roll under the climb.
const THUD_KICK = hits('x.....x.....x.....x.....');
const THUD_SNARE = hits('......x..........xxxxxxx');
const THUD_HATS = hits('x.x.x.......x.x.x.......');
const THUD_ONE = hits('......x.................');

// One knock: the wobble (2 bars), then the hook's first two bars, up again (2 bars).
const knock = (name, key, { last = false } = {}) => {
  const low = m('E3') + key;
  const chords = shiftChords('Em G', key);
  const hook = up(bars(HOOK, 0, 2), key > 6 ? key - 12 : key);
  const down = part(`${name} down`, 2, {
    gong: once(2),
    impact: once(2),
    waves: waves(2, [[0, 0, 6]]),
    trombones: inRange(wobble(low), 'trombone'),
    tuba: inRange(wobble(low - 12), 'tuba'),
    cellos: wobble(low),
    horns: wobble(low),
    koto: wobble(low + 24),
    pick: wobble(low + 24),
    violins: wobble(low + 24),
    snare: WOBBLE_HITS(),
    taiko: WOBBLE_HITS(),
    kick: WOBBLE_HITS(),
  });
  if (last) {
    // The last time nobody gets up: one chord, the sea, nothing.
    return [down, part(`${name} stop`, 2, {
      waves: waves(2, [[0, 0, 7]]),
      crash: once(2),
      impact: once(2),
      trombones: [...held('B2', 8), ...gap(16)],
      horns: [...held('F#3', 8), ...gap(16)],
      trumpets: [...held('D#5', 4), ...gap(20)],
      violins: [...held('B5', 4), ...gap(20)],
      tuba: [...held('B1', 8), ...gap(16)],
      timpani: [...timp('B', ONE.map((x) => (x === 'x' ? 0 : x))), ...rest(1)],
    })];
  }
  return [down, part(`${name} up`, 2, {
    ...full(chords, 2),
    violins: hook,
    trumpets: inRange(hook, 'trumpet'),
    koto: hook,
    pick: hook,
    flute: inRange(up(hook, 12), 'flute'),
    snare: [...SNARE, ...FILL],
  })];
};

const eightup = section(
  part('eightup 1', 16, {
    koto: SEVEN_EIGHT,
    pick: SEVEN_EIGHT,
    flute: SEVEN_EIGHT,
    violins: [...rest(8), ...bars(SEVEN_EIGHT, 8, 16)],
    piccolo: [...rest(8), ...inRange(bars(SEVEN_EIGHT, 8, 16), 'piccolo')],
    bells: [...rest(8), ...bars(SEVEN_EIGHT, 8, 16)],
    trumpets: [...rest(8), ...inRange(bars(SEVEN_STABS, 8, 16), 'trumpet')],
    trombones: up(SEVEN_STABS, -24),
    horns: sustained(CLIMB_CHORDS, BAR, 0, 3),
    choir: [...rest(8), ...sustained(CLIMB_CHORDS.split(' ').slice(8).join(' '), BAR, 1, 3)],
    pound: CLIMB_LOW(THUD_POUND),
    basses: CLIMB_LOW(THUD_POUND, -1),
    pluck: CLIMB_LOW([0, '-', '-', '-', 7, '-', 0, '-', '-', '-', '.', '.']),
    race: [...rest(8), ...arpeggio(CLIMB_CHORDS.split(' ').slice(8).join(' '), BAR, 4, RACE)],
    kick: beat(THUD_KICK, 8),
    snare: beat(THUD_SNARE, 8),
    hats: beat(THUD_HATS, 8),
    taiko: beat(THUD_ONE, 8),
    impact: [...rest(8), ...beat(THUD_ONE, 4)],
    crash: crashes(16, 8),
    waves: waves(16, [[0, 6, 3], [4, 6, 3], [8, 6, 4], [12, 6, 5]]),
  }),
  ...knock('knock E', 0),
  ...knock('knock G', 3),
  ...knock('knock Bb', 6),
  ...knock('knock C#', 9, { last: true }),
);

// ------------------------------------------------------------------- star
// PHASE 2. THE STAR'S OWN SECTION: the star falls; eight notes climb; it
// falls again from a step higher. Five calm, two with the brass, and the
// eighth in E major on everything.
const calmFall = (name, tonic, next, chord, wave) => part(name, 4, {
  kotoSoft: [...star(tonic), ...rest(2)],
  pickSoft: [...star(tonic), ...rest(2)],
  starSoft: [...inRange(star(tonic), 'chimes'), ...rest(2)],
  boxSoft: [...inRange(star(tonic), 'glock'), ...rest(2)],
  softClarinet: [...rest(2), ...RUN_SLOW(m(next) + 12)],
  harpSoft: chordLine(each(chord, 4), ROCK, 3),
  hum: sustained(each(chord, 4), BAR, 0, 3),
  humHigh: sustained(each(chord, 4), BAR, 2, 3),
  bowed: sustained(each(chord, 2), 2 * BAR, 1, 4),
  sea: waves(4, wave),
});
const brassFall = (name, tonic, next, chord, { loud = false } = {}) => {
  const chords = each(chord, 4);
  return part(name, 4, clean({
    horns: [...star(m(tonic) - 12), ...rest(2)],
    violins: [...star(tonic), ...RUN_SLOW(m(next) + 12)],
    koto: [...star(tonic), ...RUN_SLOW(m(next) + 12)],
    pick: [...star(tonic), ...RUN_SLOW(m(next) + 12)],
    flute: [...rest(2), ...RUN_SLOW(m(next) + 12)],
    starBells: [...inRange(star(tonic), 'chimes'), ...rest(2)],
    // In canon, a bar behind and an octave under.
    trombones: [...rest(1), ...inRange(star(m(tonic) - 24), 'trombone'), ...rest(1)],
    trumpets: loud ? [...rest(1), ...star(m(tonic) - 12), ...rest(1)] : undefined,
    harp: chordLine(chords, ROLL, 3),
    pluck: chordLine(chords, OOM, 2),
    cellos: chordLine(chords, ROOT, 2),
    choir: sustained(chords, BAR, 1, 3),
    taiko: beat(TAIKO, 4),
    kick: beat(KICK, 4),
    hats: loud ? beat(HATS, 4) : undefined,
    pound: loud ? chordLine(chords, POUND, 2) : undefined,
    timpani: loud ? [...timp(each(chord, 2), T_LILT), ...timp(each(chord, 2), T_ROLL)] : undefined,
    roll: loud ? [...rest(2), ...EIGHTHS, ...SIXTEENTHS] : undefined,
    swell: loud ? swellInto(4) : undefined,
    waves: waves(4, [[0, 0, loud ? 5 : 4]]),
  }));
};
const E_MAJOR = 'E E E E';
const starSection = section(
  calmFall('star 1', 'E5', 'F#5', 'Em', [[0, 0, 4]]),
  calmFall('star 2', 'F#5', 'G5', 'F#m', [[2, 0, 1]]),
  calmFall('star 3', 'G5', 'A5', 'G', [[0, 0, 2]]),
  calmFall('star 4', 'A5', 'B4', 'Am', [[2, 0, 1]]),
  calmFall('star 5', 'B4', 'C5', 'Bm', [[0, 0, 3]]),
  brassFall('star 6', 'C5', 'D5', 'C'),
  brassFall('star 7', 'D5', 'E5', 'D', { loud: true }),
  part('star 8', 4, {
    ...full(E_MAJOR, 4),
    gong: once(4),
    impact: once(4),
    braam: held('E2', 2 * BAR).concat(rest(2)),
    braamLow: held('E1', 2 * BAR).concat(rest(2)),
    waves: waves(4, [[0, 0, 7]]),
    violins: STAR_BROAD,
    trumpets: up(STAR_BROAD, -12),
    horns: up(STAR_BROAD, -12),
    trombones: up(STAR_BROAD, -24),
    flute: STAR_BROAD,
    koto: STAR_BROAD,
    pick: STAR_BROAD,
    starBells: inRange(STAR_BROAD, 'chimes'),
    bells: STAR_BROAD,
    harp: chordLine(E_MAJOR, ROLL, 3),
    snare: [...beat(SNARE, 3), ...FILL],
  }),
);

// -------------------------------------------------------------------- bay
// THE BAY: the petal cell over a rolling harp and breaking waves; with
// everyone; then the water draws back, a tone up, and stops.
const BAY_UP_CHORDS = 'A A D D F#m F#m C# C#';
const DRAW_BACK = e8('G#5 - C#6 - F6 - | G#6 - - . . .');
const BAY_UP = [...up(bars(BAY, 0, 6), 2), ...DRAW_BACK];
const stopShort = (track, keep = 6) => [...track.slice(0, track.length - BAR + keep), ...gap(BAR - keep)];
// Everybody stops half a bar early.
const stopped = (tracks) => Object.fromEntries(Object.entries(tracks).map(([name, steps]) => [name, stopShort(steps)]));
const bay = section(
  part('bay 1', 8, clean({
    ...lite(BAY_CHORDS, 8),
    snare: undefined,
    rim: beat(SNARE, 8),
    flute: BAY,
    bells: BAY,
    koto: BAY,
    pick: BAY,
    harp: chordLine(BAY_CHORDS, ROLL, 3),
    violas: sustained(BAY_CHORDS, BAR, 1, 4),
    hornsSoft: sustained(BAY_CHORDS, BAR, 0, 3),
    waves: waves(8, [[0, 0, 5], [2, 0, 3], [4, 0, 5], [6, 0, 3]]),
  })),
  part('bay 2', 8, {
    ...full(BAY_CHORDS, 8),
    violins: BAY,
    trumpets: inRange(BAY, 'trumpet'),
    flute: up(BAY, 12),
    bells: BAY,
    koto: BAY,
    pick: BAY,
    harp: chordLine(BAY_CHORDS, ROLL, 3),
    violas: up(BAY, -12),
    trombones: chordLine(BAY_CHORDS, ROOT, 2),
    waves: waves(8, [[0, 0, 6], [2, 0, 4], [4, 0, 6], [6, 0, 4]]),
  }),
  part('bay 3', 8, {
    ...stopped({
      ...full(BAY_UP_CHORDS, 8),
    violins: BAY_UP,
    trumpets: inRange(BAY_UP, 'trumpet'),
    flute: inRange(up(BAY_UP, 12), 'flute'),
    bells: BAY_UP,
    koto: BAY_UP,
    pick: BAY_UP,
    harp: chordLine(BAY_UP_CHORDS, ROLL, 3),
    violas: up(BAY_UP, -12),
    trombones: chordLine(BAY_UP_CHORDS, ROOT, 2),
    roll: [...rest(6), ...EIGHTHS, ...SIXTEENTHS],
    timpani: [...timp('A A D D F#m F#m', T_LILT), ...timp('C# C#', T_ROLL)],
      swell: swellInto(8),
    }),
    waves: waves(8, [[0, 0, 6], [2, 0, 4], [4, 0, 6], [7, 6, 7]]),
  }),
);

// ------------------------------------------------------------------- late
// PHASE 3, F sharp minor: the hook and the wobble at once; the sad thing;
// loud again at once, G minor, A minor.
const HOOK_FS = up(HOOK, 2);
const FS_CHORDS = shiftChords(HOOK_CHORDS, 2);
const ROCKING = beat(wobble('F#4'), 4);
const END = bars(HOOK, 4, 8);
const END_CHORDS = 'Em G A B';
const lateUp = (name, key, { stop = false } = {}) => {
  const chords = shiftChords(END_CHORDS, key);
  const tune = up(END, key - 12);
  const tracks = clean({
    ...heavy(chords, 4),
    gong: once(4),
    impact: once(4),
    trumpets: inRange(tune, 'trumpet'),
    violins: inRange(up(tune, 12), 'violins'),
    koto: up(tune, 12),
    pick: up(tune, 12),
    flute: inRange(up(tune, 24), 'flute'),
    hornsLoud: tune,
    trombones: inRange(up(tune, -12), 'trombone'),
    violas: tune,
    roll: stop ? [...rest(2), ...EIGHTHS, ...SIXTEENTHS] : undefined,
    waves: waves(4, [[0, 0, 6], [2, 0, 5]]),
  });
  return part(name, 4, stop ? { ...stopped(tracks), waves: tracks.waves } : tracks);
};
const late = section(
  part('late 1', 8, clean({
    ...heavy(FS_CHORDS, 8),
    gong: once(8),
    impact: [...once(4), ...once(4)],
    braam: [...held('F#2', BAR + 6), ...gap(6), ...rest(6)],
    braamLow: [...held('F#1', BAR + 6), ...gap(6), ...rest(6)],
    trumpets: inRange(HOOK_FS, 'trumpet'),
    violins: HOOK_FS,
    flute: inRange(up(HOOK_FS, 12), 'flute'),
    bells: HOOK_FS,
    trombones: inRange(up(HOOK_FS, -12), 'trombone'),
    // The wobble at the same time, in the middle of the band.
    hornsLoud: ROCKING,
    violas: ROCKING,
    koto: up(ROCKING, 12),
    pick: up(ROCKING, 12),
    rim: beat(WOBBLE_HITS(), 4),
    waves: waves(8, [[0, 0, 7], [2, 0, 5], [4, 0, 6], [6, 0, 5]]),
  })),
  part('late 2', 8, {
    sea: waves(8, [[0, 0, 4], [3, 0, 1], [6, 0, 2]]),
    sadClarinet: SAD,
    bowed: sustained('F#m F#m A A E E E E', BAR, 1, 4),
    hum: [...rest(2), ...sustained('A A E E E', BAR, 0, 3), ...rest(1)],
    harpSoft: [...chordLine('F#m F#m A A E E', ROCK, 3), ...chordLine('E', [0, ...Array(11).fill('-')], 3), ...rest(1)],
  }),
  lateUp('late 3', 3),
  lateUp('late 4', 5, { stop: true }),
);

// ------------------------------------------------------------------- boat
// THE ULTIMATE, THE BOAT COMES IN.
const BRASS_STAR = (length) => {
  // The Falling Star over bars 1-2 and 5-6 of each eight.
  const out = rest(length);
  for (let b = 0; b < length; b += 4) star('E4').forEach((n, i) => { out[b * BAR + i] = n; });
  return out;
};
const HOOK_2 = [...HOOK, ...HOOK];
const HOOK_2_CHORDS = `${HOOK_CHORDS} ${HOOK_CHORDS}`;
// The ride: the hook in A minor (8 bars), its first half in B minor, then C
// sharp minor (the last bar turned to B major, the way home).
const RIDE_CHORDS = `${shiftChords(HOOK_CHORDS, 5)} ${shiftChords('Em G D B', 7)} C#m E B B`;
const RIDE = [...up(HOOK, -7), ...up(bars(HOOK, 0, 4), -5), ...up(bars(HOOK, 0, 4), -3)];
// The eye sweeping the water: a fall of seven every other bar, in the key of the moment.
const sweep = (root, tops) => tops.flatMap((top) => [...fall(top, root), ...gap(5), ...rest(1)]);
const SWEEPS = [
  ...sweep(midi('A4'), ['A6', 'C7', 'A6', 'E7']),
  ...sweep(midi('B4'), ['B6', 'D7']),
  ...sweep(midi('C#4'), ['C#7', 'E7']),
];
// Home: the petal cell over bars 1-2 and 5-6 of the hook; then the hook's own bars.
const HOME_TOP = [...cell('G5'), ...bars(HOOK, 2, 4), ...cell('G5'), ...bars(HOOK, 6, 8)];
const LAST_CHORDS = 'Em Em';
const boat = section(
  // The swell: the hook at full swing, the Falling Star on the brass over it.
  part('boat 1', 16, clean({
    ...heavy(HOOK_2_CHORDS, 16),
    gong: [...once(8), ...once(8)],
    impact: crashes(16, 4),
    braam: [...held('E2', BAR + 6), ...gap(6), ...rest(14)],
    braamLow: [...held('E1', BAR + 6), ...gap(6), ...rest(14)],
    trumpets: [...inRange(HOOK, 'trumpet'), ...BRASS_STAR(8)],
    violins: HOOK_2,
    koto: HOOK_2,
    pick: HOOK_2,
    flute: up(HOOK_2, 12),
    bells: HOOK_2,
    violas: up(HOOK_2, -12),
    hornsLoud: BRASS_STAR(16),
    trombones: inRange(BRASS_STAR(16), 'trombone'),
    starBells: inRange(BRASS_STAR(16), 'chimes'),
    waves: waves(16, [[0, 0, 7], [2, 0, 5], [4, 0, 6], [6, 0, 5], [8, 0, 7], [10, 0, 5], [12, 0, 6], [14, 0, 5]]),
  })),
  // The eye over the water: the ride, A minor, B minor, C sharp minor.
  part('boat 2', 16, clean({
    ...heavy(RIDE_CHORDS, 16),
    gong: [...once(8), ...once(4), ...once(4)],
    impact: [...once(8), ...once(4), ...once(4)],
    trumpets: inRange(RIDE, 'trumpet'),
    violins: inRange(up(RIDE, 12), 'violins'),
    koto: up(RIDE, 12),
    pick: up(RIDE, 12),
    hornsLoud: RIDE,
    trombones: inRange(up(RIDE, -12), 'trombone'),
    violas: RIDE,
    flute: inRange(SWEEPS, 'flute'),
    piccolo: inRange(SWEEPS, 'piccolo'),
    bells: up(SWEEPS, -12),
    swell: [...rest(8), ...swellInto(8)],
    waves: waves(16, [[0, 0, 6], [2, 0, 5], [4, 0, 6], [6, 0, 5], [8, 0, 7], [10, 0, 6], [12, 0, 7], [14, 0, 6]]),
  })),
  // Home: every boat that ever came in. The petal cell over the hook.
  part('boat 3', 8, clean({
    ...heavy(HOOK_CHORDS, 8),
    gong: once(8),
    impact: crashes(8, 2),
    braam: [...held('E2', BAR + 6), ...gap(6), ...rest(6)],
    braamLow: [...held('E1', BAR + 6), ...gap(6), ...rest(6)],
    trumpets: inRange(HOME_TOP, 'trumpet'),
    flute: HOME_TOP,
    bells: HOME_TOP,
    koto: HOME_TOP,
    pick: HOME_TOP,
    violins: HOOK,
    hornsLoud: up(HOOK, -12),
    trombones: inRange(up(HOOK, -24), 'trombone'),
    violas: up(HOOK, -12),
    choirBig: sustained(HOOK_CHORDS, BAR, 2, 4),
    waves: waves(8, [[0, 0, 7], [1, 0, 6], [2, 0, 7], [3, 0, 6], [4, 0, 7], [5, 0, 6], [6, 0, 7], [7, 0, 7]]),
  })),
  // It rocks: the wobble on everyone.
  part('boat 4', 2, {
    gong: once(2),
    impact: once(2),
    trumpets: wobble('E4'),
    violins: wobble('E5'),
    flute: wobble('E6'),
    koto: wobble('E5'),
    pick: wobble('E5'),
    hornsLoud: wobble('E4'),
    trombones: wobble('E3'),
    cellos: wobble('E3'),
    tuba: inRange(wobble('E2'), 'tuba'),
    deep: wobble('E2'),
    snare: WOBBLE_HITS(),
    taiko: WOBBLE_HITS(),
    kick: WOBBLE_HITS(),
    crash: once(2),
    waves: waves(2, [[0, 0, 7]]),
  }),
  // The star, once more.
  part('boat 5', 2, clean({
    ...heavy(LAST_CHORDS, 2),
    gong: once(2),
    impact: once(2),
    trumpets: star('E4'),
    violins: star('E5'),
    flute: star('E5'),
    hornsLoud: star('E4'),
    trombones: inRange(star('E3'), 'trombone'),
    starBells: inRange(star('E4'), 'chimes'),
    bells: star('E5'),
    koto: star('E5'),
    pick: star('E5'),
    waves: waves(2, [[0, 0, 6]]),
  })),
  // It rocks, smaller.
  part('boat 6', 2, {
    koto: wobble('E5'),
    pick: wobble('E5'),
    clarinet: wobble('E4'),
    chopLow: wobble('E4'),
    rim: WOBBLE_HITS(),
    waves: waves(2, [[0, 0, 4]]),
  }),
  // And stops, upright. It is counting again. Eight notes up, and round.
  part('boat 7', 2, {
    impact: once(2),
    tuba: [...held('E1', 6), ...gap(18)],
    trombones: [...held('E2', 6), ...gap(18)],
    pluck: [...held('E2', 6), ...gap(18)],
    koto: [...held('E5', 6), ...held('E5', 6), ...held('E5', 5), ...climbTo('E5')],
    pick: [...held('E5', 6), ...held('E5', 6), ...held('E5', 5), ...climbTo('E5')],
    violins: [...rest(1), ...RUN_BAR('E5')],
    flute: [...rest(1), ...RUN_BAR('E6')],
    roll: [...rest(1), ...gap(5), ...gap(7).map(() => 'x')],
    waves: waves(2, [[0, 0, 3]]),
  }),
);

export const STAYS_UP_BATTLE_THEME = {
  title: NAME,
  bpm: 196,
  stepsPerBeat: 4,
  volume: 0.88,

  instruments: {
    // The doll: a plucked string (the harp played dry, a plucked violin on every note for the pick).
    koto: { sample: 'harp', volume: 0.5, ring: true, reverb: 0.25, pan: -0.1, humanize: { time: 0.004, volume: 0.12 } },
    pick: { sample: 'violinsPizz', volume: 0.3, ring: true, reverb: 0.25, pan: -0.1, humanize: { time: 0.004, volume: 0.12 } },
    clarinet: { sample: 'clarinet', volume: 0.3, attack: 0.02, release: 0.12, reverb: 0.35, pan: 0.15, humanize: { time: 0.005, volume: 0.08 } },
    // The calm (the star's own section, and the sad thing): the same seats, far softer.
    kotoSoft: { sample: 'harp', volume: 0.24, ring: true, reverb: 0.5, pan: -0.1, humanize: { time: 0.008, volume: 0.12 } },
    pickSoft: { sample: 'violinsPizz', volume: 0.1, ring: true, reverb: 0.45, pan: -0.1, humanize: { time: 0.008, volume: 0.12 } },
    starSoft: { sample: 'chimes', volume: 0.15, ring: true, reverb: 0.6, pan: -0.05, humanize: { time: 0.003, volume: 0.06 } },
    boxSoft: { sample: 'glock', volume: 0.1, ring: true, detune: -14, reverb: 0.6, pan: 0.15, echo: { time: 0.306, feedback: 0.3, mix: 0.25 } },
    softClarinet: { sample: 'clarinet', volume: 0.15, attack: 0.06, release: 0.3, reverb: 0.55, pan: 0.15, muffle: 3200, humanize: { time: 0.01, volume: 0.08 } },
    harpSoft: { sample: 'harp', volume: 0.13, ring: true, reverb: 0.55, pan: 0.2, humanize: { time: 0.01, volume: 0.1 } },
    sea: { sample: 'seaWaves', volume: 0.07, ring: true, muffle: 2400, reverb: 0.3 },
    sadClarinet: { sample: 'clarinet', volume: 0.17, attack: 0.08, release: 0.5, reverb: 0.6, pan: 0.05, muffle: 3000, humanize: { time: 0.012, volume: 0.08 } },
    bassoon: { sample: 'bassoon', volume: 0.34, release: 0.1, reverb: 0.3, pan: -0.1 },
    flute: { sample: 'flute', volume: 0.24, attack: 0.02, release: 0.25, reverb: 0.45, pan: 0.25, humanize: { time: 0.006, volume: 0.08 } },
    piccolo: { sample: 'piccolo', volume: 0.09, attack: 0.02, release: 0.2, reverb: 0.45, pan: 0.3, humanize: { time: 0.006, volume: 0.08 } },
    bells: { sample: 'glock', volume: 0.14, ring: true, reverb: 0.5, pan: 0.3 },
    // The star: a music box, and its own bells.
    box: { sample: 'glock', volume: 0.22, ring: true, detune: -14, reverb: 0.6, pan: 0.15, echo: { time: 0.306, feedback: 0.3, mix: 0.25 } },
    starBells: { sample: 'chimes', volume: 0.34, ring: true, reverb: 0.5, pan: -0.05, humanize: { time: 0.003, volume: 0.06 } },
    // strings
    violins: { ...ORCHESTRA.violins, volume: 0.32 },
    violas: { sample: 'violas', volume: 0.22, attack: 0.03, release: 0.3, reverb: 0.4, pan: 0.2, humanize: { time: 0.006, volume: 0.08 } },
    violinsTrem: { sample: 'violinsTrem', volume: 0.13, attack: 0.5, release: 0.8, reverb: 0.5, pan: 0.25 },
    cellos: { ...ORCHESTRA.cellos, volume: 0.34 },
    race: { ...ORCHESTRA.race, volume: 0.17 },
    pound: { ...ORCHESTRA.pound, volume: 0.28 },
    basses: { ...ORCHESTRA.basses, volume: 0.46 },
    deep: { sample: 'bassSpic', volume: 0.74, release: 0.06, reverb: 0.15, humanize: { time: 0.005, volume: 0.12 } },
    pluck: { sample: 'bassPizz', volume: 0.42, ring: true, reverb: 0.2, humanize: { time: 0.005, volume: 0.1 } },
    chopLow: { sample: 'violinsPizz', volume: 0.2, ring: true, reverb: 0.3, pan: 0.3, humanize: { time: 0.005, volume: 0.15 } },
    chopHigh: { sample: 'violinsPizz', volume: 0.18, ring: true, reverb: 0.3, pan: 0.35, humanize: { time: 0.005, volume: 0.15 } },
    harp: { sample: 'harp', volume: 0.26, ring: true, reverb: 0.5, pan: 0.2, humanize: { time: 0.006, volume: 0.1 } },
    // brass
    trumpets: { ...ORCHESTRA.trumpets, volume: 0.36 },
    horns: { ...ORCHESTRA.horns, volume: 0.3 },
    hornsLoud: { ...ORCHESTRA.horns, volume: 0.46 },
    hornsSoft: { sample: 'hornsSoft', volume: 0.18, attack: 0.3, release: 0.8, reverb: 0.5 },
    trombones: { ...ORCHESTRA.trombones, volume: 0.4 },
    tuba: { ...ORCHESTRA.tuba, volume: 0.42 },
    floor: { sample: 'tuba', volume: 0.8, attack: 0.02, release: 0.3, reverb: 0.3 },
    braam: { ...ORCHESTRA.braam, volume: 0.6 },
    braamLow: { ...ORCHESTRA.braamLow, volume: 0.56 },
    // voices and the calm
    choir: { sample: 'choir', volume: 0.22, attack: 0.3, release: 0.9, reverb: 0.6 },
    choirBig: { sample: 'choir', volume: 0.3, attack: 0.08, release: 0.6, reverb: 0.55, pan: 0.05 },
    hum: { sample: 'choir', volume: 0.06, attack: 1.2, release: 1.8, muffle: 1500, reverb: 0.85, pan: -0.15 },
    humHigh: { sample: 'choir', volume: 0.06, attack: 1.2, release: 1.8, muffle: 1500, reverb: 0.85, pan: 0.15 },
    bowed: { sample: 'vibesBowed', volume: 0.1, attack: 0.6, release: 1.4, reverb: 0.7, pan: -0.2 },
    // The real sea (seaWaves: a CC0 beach recording), left to ring.
    waves: { sample: 'seaWaves', volume: 0.2, ring: true, reverb: 0.25 },
    // percussion
    timpani: { ...ORCHESTRA.timpani, volume: 0.5 },
    taiko: { ...ORCHESTRA.taiko, volume: 0.46 },
    taikoHi: { ...ORCHESTRA.taikoHigh, volume: 0.26 },
    kick: { ...ORCHESTRA.bassDrum, volume: 0.6, humanize: { time: 0.003, volume: 0.12 } },
    snare: { ...ORCHESTRA.snare, volume: 0.34 },
    rim: { ...ORCHESTRA.rim, volume: 0.22 },
    roll: { ...ORCHESTRA.roll, volume: 0.18 },
    hats: { sample: 'hatClosed', drum: 'sample', volume: 0.14, ring: true, reverb: 0.15, pan: 0.25, humanize: { time: 0.004, volume: 0.3 } },
    crash: { ...ORCHESTRA.crash, volume: 0.28 },
    gong: { ...ORCHESTRA.gong, volume: 0.42 },
    impact: { ...ORCHESTRA.impact, volume: 0.58 },
    swell: { ...ORCHESTRA.swell, volume: 0.3 },
  },

  sections: { count, anyday, eightup, star: starSection, bay, late, boat },
  order: ['count', 'anyday', 'eightup', 'star', 'bay', 'late', 'boat'],
  loopFrom: 1,
};
