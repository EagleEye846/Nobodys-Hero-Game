import { melody, midi, hits, transpose } from '../../audio/notation.js';

// "A Minor Setback" (draft, 27 November 2026): the theme of Ferris, "the Seventh Hero", the young fox in
// six heroes' worth of mismatched armour, for his scenes in chapter 6 (the barrel in Hearth, the roof farm,
// Beacon Hill, the wind bridge, and the cave mouth, where it's cut off). He is loud, grand, flowery, always
// a step behind, and very alone under all of it. So it's a march for a small brass band that is slightly
// too big for him: a trumpet with the tune, an oom-pah of tuba and trombones, a snare that never stops, a
// piccolo showing off on top, and a bassoon for the strut. In the middle the band stops and a solo violin
// says the quiet part he never would. All real recordings (VSCO 2 and VCSL, sampleSets.js).
//
// His motif is "BEHOLD!": a dotted call up the B-flat chord, F F Bb D F, and then it reaches for the top
// note and lands one short, on A: the SEVENTH. Seventh of seven. It hangs there, unresolved, every time;
// in the march it falls back, and in the strut it slides down chromatically (the minor setback). In the
// violin part it is in G minor and the seventh is F#, which hurts more. Only at the very end of the last
// march does the seventh finally go up the last step to B-flat, with the whole band, and then the song
// goes round and he has to start again. Exported as FERRIS_MOTIF so other songs can quote it.
//
// B-flat major (the brass key), the heart in G minor (its relative minor) with a borrowed E-flat minor at
// the ache. 4/4 at 104, one step a 16th, so a bar is 16 steps (2.31 s). The intro plays once; then it
// loops from A, 40 bars, about 1m32s:
//
//   intro   2 bars  a snare roll swelling up, a band hit on B-flat, the trombones' pickup
//   A       8 bars  the march: the trumpet with BEHOLD, oom-pah under it, the snare
//   A2      8 bars  the horns take it, the trumpet a sixth above, the piccolo trilling on top,
//                   cymbals; the last bar stumbles (the bassoon falls downstairs)
//   strut   8 bars  the bassoon, staccato, chest out, over plucked strings; the trumpet butts in with
//                   BEHOLD twice; the end slides down chromatically: a minor setback
//   heart   8 bars  G minor: the band stops. A harp, soft strings, and the solo violin with the motif
//                   reaching for F# and not getting there. The snare creeps back in, very quietly
//   A3      8 bars  everyone, the glockenspiel over the first half, and in the last bar the seventh
//                   goes up at last: B-flat, the band, a crash
//
// (This is the brave little fanfare the plan asked for at the cave, and his theme everywhere else.)

// One step is a 16th: a bar of 4/4 is 16 of them.
const BAR = 16;
const rest = (bars) => Array(bars * BAR).fill('.');
// Each token an 8th, eight to a bar ('A/B' is two 16ths, '-/A' a dotted 8th then a 16th).
const tune = (text) => melody(text, 2);
// Every part of a section padded out with rests to the section's length (a short drum part, say).
const section = (bars, parts) => Object.fromEntries(Object.entries(parts).map(([name, steps]) => {
  if (steps.length > bars * BAR) throw new Error(`A Minor Setback: '${name}' is longer than ${bars} bars`);
  return [name, [...steps, ...Array(bars * BAR - steps.length).fill('.')]];
}));
const loop = (pattern, bars) => Array.from({ length: bars }, () => hits(pattern)).flat();

// --- BEHOLD: F F Bb D F, and short of the top, A (the seventh), held. ---
export const FERRIS_MOTIF = tune('F4 -/F4 Bb4 - D5 - F5 - | A5 - - - - - . .');

// --- Chords, a bar each; 'C,D' is two in a bar, half each. ---
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function chordOf(symbol) {
  const m = symbol.match(/^([A-G])([#b]?)(m?)(7?)$/);
  if (!m) throw new Error(`A Minor Setback: can't read the chord '${symbol}'`);
  const root = (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
  return { root, third: m[3] ? 3 : 4, top: m[4] ? 10 : 7 };
}
const from = (pc, low) => low + ((((pc - low) % 12) + 12) % 12);
const comp = (chords, make) => chords.split(/\s+/).filter(Boolean).flatMap((bar) => {
  const parts = bar.split(',');
  return parts.flatMap((symbol) => make(chordOf(symbol), BAR / parts.length));
});
const one = (note, steps, at = 0) => Array.from({ length: steps }, (_, i) => (i === at ? note : '.'));
const hold = (note, steps) => [note, ...Array(steps - 1).fill('-')];

// The oom: the tuba on beats one and three (the root, then the fifth below).
const oom = (chords) => comp(chords, (c, steps) => {
  const root = from(c.root, 34);
  if (steps < BAR) return one(root, steps);
  const fifth = root - 5 >= 29 ? root - 5 : root + 7;
  return [...one(root, 8), ...one(fifth, 8)];
});
// The pah: a trombone on the off beats (two and four), the chord's third or its fifth/seventh.
const pah = (chords, voice) => comp(chords, (c, steps) => {
  const note = voice === 0 ? from(c.root + c.third, 50) : from(c.root + c.top, 53);
  return Array.from({ length: steps / 8 }, () => one(note, 8, 4)).flat();
});
// Plucked strings for the strut: the chord's root, third, fifth on the 8ths, staccato.
const plucks = (chords) => comp(chords, (c, steps) => {
  const r = from(c.root, 43);
  const shape = [0, c.third + 12, 7, c.third + 12];
  return Array.from({ length: steps }, (_, i) => (i % 4 === 0 ? r + shape[(i / 4) % 4] : '.'));
});
// Long notes: roots low, thirds in the middle.
const roots = (chords, low) => comp(chords, (c, steps) => hold(from(c.root, low), steps));
const thirds = (chords, low) => comp(chords, (c, steps) => hold(from(c.root + c.third, low), steps));
// The harp: a slow rolling arpeggio, root, fifth, tenth, fifth, in 8ths.
const roll = (chords) => comp(chords, (c, steps) => {
  const r = from(c.root, 43);
  const shape = [0, 7, 12 + c.third, 7];
  return Array.from({ length: steps }, (_, i) => (i % 2 === 0 ? r + shape[(i / 2) % 4] : '.'));
});

// --- A: the march. BEHOLD, the seventh hanging; grand dotted steps down; and up to the seventh again. ---
const A_CHORDS = 'Bb F7 Eb Bb Cm F7 Gm,Eb F7';
const A_TUNE = tune(`
  F4 -/F4 Bb4 - D5 - F5 - | A5 - - - - - . . | G5 -/F5 Eb5 -/D5 C5 - G5 - | D5 - Bb4 - . . F4/G4 A4/Bb4 |
  C5 -/C5 Eb5 - G5 -/F5 Eb5 -/C5 | A4 - C5 - F5 - Eb5 - | D5 -/Eb5 F5 - G5 - Bb5 - | A5 - - - G5 - F5 - |
`);
// The last time round: the same, but the seventh goes up at last.
const A3_TUNE = tune(`
  F4 -/F4 Bb4 - D5 - F5 - | A5 - - - - - . . | G5 -/F5 Eb5 -/D5 C5 - G5 - | D5 - Bb4 - . . F4/G4 A4/Bb4 |
  C5 -/C5 Eb5 - G5 -/F5 Eb5 -/C5 | A4 - C5 - F5 - Eb5 - | D5 -/Eb5 F5 - G5 - A5 - | Bb5 - - - - - . . |
`);
const A3_CHORDS = 'Bb F7 Eb Bb Cm F7 Gm,F7 Bb';
// A sixth above the tune, for the trumpet in A2 (the horns have the tune).
const A2_DESCANT = tune(`
  . . D5 - F5 - Bb5 - | C6 - - - - - . . | Eb6 -/D6 C6 -/Bb5 G5 - Eb6 - | Bb5 - F5 - . . . . |
  G5 -/G5 C6 - Eb6 -/D6 C6 -/G5 | F5 - A5 - C6 - A5 - | Bb5 -/C6 D6 - Eb6 - D6 - | C6 - - - . . . . |
`);
// The piccolo trilling on top (a quick wobble between two notes), and a run up.
const PICCOLO = tune(`
  . . . . Bb6/C7 Bb6/C7 Bb6 - | A6/Bb6 A6/Bb6 A6 - . . . . | . . . . G6/Ab6 G6/Ab6 G6 - | F6 - - - . . . . |
  . . . . G6/A6 G6/A6 G6 - | A6/Bb6 A6/Bb6 A6 - . . . . | . . . . . . F6/G6 A6/Bb6 | C7 - - - . . . . |
`);
// A2's last bar: the bassoon falls downstairs (the band stops for it).
const STUMBLE = tune('. . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | F3 - E3 - Eb3 - D3 . ');

// --- The strut: the bassoon, staccato, chest out; BEHOLD butting in; a slide down at the end. ---
const S_CHORDS = 'Bb F Cm Bb Gm F7 Bb F7';
const S_BASSOON = tune(`
  D4 . Bb3 . F3 . Bb3 . | C4 . A3 . F3 . C4 . | Eb4 . C4 . G3 . Eb4 -/D4 | D4 - . . . . . . |
  G4 . D4 . Bb3 . G3 . | A3 . C4 . Eb4 -/E4 F4 . | Bb3 . D4 . F4 . A4 . | A4 -/Ab4 G4 -/Gb4 F4 - - . |
`);
const S_TRUMPET = tune(`
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . F4 -/F4 Bb4 - D5 . |
  . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |
`);
const S_TRUMPET2 = tune(`
  . . . . . . . . | . . . . . . . . | . . . . . . F4 -/F4 | Bb4 - D5 - F5 - A5 . |
`);

// --- The heart: G minor. The solo violin, the motif reaching for F# (G minor's seventh). ---
const H_CHORDS = 'Gm D7 Cm D Eb Bb Ebm F7';
const H_VIOLIN = tune(`
  D5 - - - G5 - Bb5 - | A5 - - - - - G5 F#5 | G5 - D5 - Eb5 - C5 - | D5 - - - - - . . |
  Bb4 - C5 - D5 - Eb5 - | F5 - - - Eb5 - D5 - | C5 - Db5 - Eb5 - Gb5 - | F5 - - - A5 - - - |
`);

export const FERRIS_THEME = {
  title: 'A Minor Setback',
  bpm: 104,
  stepsPerBeat: 4,
  // A character theme for scenes: a touch under the fights.
  volume: 1,

  instruments: {
    // The tune: a trumpet, close and proud.
    trumpet: { sample: 'trumpet', volume: 0.34, attack: 0.01, release: 0.18, reverb: 0.35, pan: 0.1, humanize: { time: 0.006, volume: 0.1 } },
    // The trumpet a sixth up, a little back (A2), and butting in during the strut.
    trumpetHi: { sample: 'trumpet', volume: 0.2, attack: 0.01, release: 0.2, reverb: 0.4, pan: 0.3, humanize: { time: 0.006, volume: 0.1 } },
    // The horns with the tune in A2 and A3, and holding the chords.
    horns: { sample: 'horns', volume: 0.42, attack: 0.03, release: 0.3, reverb: 0.4, pan: -0.2, humanize: { time: 0.008, volume: 0.1 } },
    hornsHold: { sample: 'hornsSoft', volume: 0.3, attack: 0.15, release: 0.5, reverb: 0.45, pan: -0.25 },
    // The oom-pah.
    tuba: { sample: 'tuba', volume: 0.42, attack: 0.01, release: 0.12, reverb: 0.25, pan: -0.05, humanize: { time: 0.005, volume: 0.1 } },
    pah: { sample: 'trombone', volume: 0.2, attack: 0.01, release: 0.1, reverb: 0.3, pan: 0.2, humanize: { time: 0.005, volume: 0.15 } },
    pahHi: { sample: 'trombone', volume: 0.17, attack: 0.01, release: 0.1, reverb: 0.3, pan: 0.3, humanize: { time: 0.005, volume: 0.15 } },
    // The piccolo, showing off.
    piccolo: { sample: 'piccolo', volume: 0.09, attack: 0.01, release: 0.12, reverb: 0.4, pan: 0.35, humanize: { time: 0.005, volume: 0.1 } },
    // The bassoon: the strut, and falling downstairs.
    bassoon: { sample: 'bassoon', volume: 0.62, attack: 0.02, release: 0.12, reverb: 0.3, pan: -0.1, humanize: { time: 0.008, volume: 0.1 } },
    // Plucked strings under the strut.
    pizz: { sample: 'cellosPizz', volume: 0.32, ring: true, reverb: 0.25, pan: 0.15, humanize: { time: 0.005, volume: 0.15 } },
    // The heart: the solo violin, a harp, soft strings.
    violin: { sample: 'soloViolin', volume: 0.5, attack: 0.08, release: 0.5, reverb: 0.5, pan: 0.1, humanize: { time: 0.012, volume: 0.1 } },
    harp: { sample: 'harp', volume: 0.17, ring: true, reverb: 0.5, pan: -0.25, humanize: { time: 0.012, volume: 0.2 } },
    cellos: { sample: 'cellos', volume: 0.12, attack: 0.3, release: 0.8, reverb: 0.45, pan: -0.15 },
    violas: { sample: 'violas', volume: 0.12, attack: 0.5, release: 1, reverb: 0.55, pan: 0.2 },
    // The glockenspiel (A3): his medals, all borrowed.
    glock: { sample: 'glock', volume: 0.06, ring: true, reverb: 0.45, pan: 0.4 },
    // The drums: a parade snare, a bass drum on the beats, cymbals for the big claims, timpani for the hits.
    snare: { sample: 'snare', drum: 'sample', volume: 0.13, ring: true, reverb: 0.25, pan: 0.05, humanize: { time: 0.004, volume: 0.25 } },
    snareSoft: { sample: 'snareSoft', drum: 'sample', volume: 0.08, ring: true, reverb: 0.3, pan: 0.05, humanize: { time: 0.006, volume: 0.3 } },
    bassDrum: { sample: 'concertBassDrum', drum: 'sample', volume: 0.22, ring: true, reverb: 0.3 },
    crash: { sample: 'crash', drum: 'sample', volume: 0.12, ring: true, reverb: 0.6 },
    timpani: { sample: 'timpani', volume: 0.32, ring: true, reverb: 0.4 },
  },

  sections: {
    // A snare roll swelling up, a band hit, the trombones' pickup.
    intro: section(2, {
      snareSoft: loop('xxxxxxxxxxxxxxxx', 1),
      snare: [...loop('........xxxxxxxx', 1), ...loop('x...............', 1)],
      crash: [...rest(1), ...loop('x...............', 1)],
      timpani: [...rest(1), ...one(midi('Bb2'), 4), ...one(midi('F2'), 4), ...rest(0), ...one(midi('F2'), 8)],
      tuba: [...rest(1), ...hold(midi('Bb1'), 4), ...rest(0), ...Array(12).fill('.')],
      horns: [...rest(1), ...hold(midi('D4'), 4), ...Array(12).fill('.')],
      pah: [...rest(1), ...Array(8).fill('.'), ...tune('C3/D3 Eb3/E3 F3 -')],
    }),

    // The march.
    A: section(8, {
      trumpet: A_TUNE,
      tuba: oom(A_CHORDS),
      pah: pah(A_CHORDS, 0),
      pahHi: pah(A_CHORDS, 1),
      snare: loop('x..xx.x.x..xx.x.', 8),
      bassDrum: loop('x.......x.......', 8),
      crash: [...loop('x...............', 1), ...rest(7)],
    }),

    // The horns take it, the trumpet a sixth up, the piccolo on top; the stumble at the end.
    A2: section(8, {
      horns: [...A_TUNE.slice(0, 7 * BAR), ...rest(1)],
      trumpetHi: [...A2_DESCANT.slice(0, 7 * BAR), ...rest(1)],
      piccolo: PICCOLO,
      tuba: [...oom(A_CHORDS).slice(0, 7 * BAR), ...rest(1)],
      pah: [...pah(A_CHORDS, 0).slice(0, 7 * BAR), ...rest(1)],
      pahHi: [...pah(A_CHORDS, 1).slice(0, 7 * BAR), ...rest(1)],
      bassoon: STUMBLE,
      snare: [...loop('x..xx.x.x..xx.x.', 7), ...loop('................', 1)],
      bassDrum: [...loop('x.......x.......', 7), ...loop('........x.......', 1)],
      crash: [...loop('x...............', 1), ...rest(3), ...loop('x...............', 1), ...rest(3)],
    }),

    // The strut: the bassoon, plucked strings, the snare on the backbeat; BEHOLD butting in twice.
    strut: section(8, {
      bassoon: S_BASSOON,
      pizz: plucks(S_CHORDS),
      trumpetHi: [...S_TRUMPET.slice(0, 4 * BAR), ...S_TRUMPET2],
      tuba: [...oom(S_CHORDS).slice(0, 7 * BAR), ...one(midi('F1'), 8), ...one(midi('Bb1'), 8)],
      snareSoft: loop('....x.......x...', 8),
      bassDrum: loop('x...............', 8),
      crash: [...rest(3), ...loop('..........x.....', 1), ...rest(4)],
      timpani: [...rest(7), ...one(midi('F2'), 8, 6), ...one(midi('Bb2'), 8, 6)],
    }),

    // The heart: the band stops; the violin, the harp, the strings; the snare creeps back.
    heart: section(8, {
      violin: H_VIOLIN,
      harp: roll(H_CHORDS),
      cellos: roots(H_CHORDS, 38),
      violas: [...rest(4), ...thirds(H_CHORDS.split(' ').slice(4).join(' '), 55)],
      hornsHold: [...rest(6), ...hold(midi('Eb4'), BAR), ...hold(midi('Eb4'), BAR)],
      snareSoft: [...rest(6), ...loop('............x.x.', 1), ...loop('x.x.x.x.xxxxxxxx', 1)],
      timpani: [...rest(7), ...one(midi('F2'), 8), ...one(midi('F2'), 4), ...one(midi('F2'), 4)],
    }),

    // Everyone; and the seventh goes up at last.
    A3: section(8, {
      trumpet: A3_TUNE,
      horns: A3_TUNE,
      glock: [...transpose(A3_TUNE.slice(0, 4 * BAR), 12), ...rest(4)],
      piccolo: [...rest(4), ...PICCOLO.slice(4 * BAR)],
      tuba: oom(A3_CHORDS),
      pah: pah(A3_CHORDS, 0),
      pahHi: pah(A3_CHORDS, 1),
      hornsHold: roots(A3_CHORDS, 53),
      snare: [...loop('x..xx.x.x..xx.x.', 6), ...loop('xxxxxxxxxxxxxxxx', 1), ...loop('x...............', 1)],
      bassDrum: [...loop('x.......x.......', 7), ...loop('x...............', 1)],
      crash: [...loop('x...............', 1), ...rest(6), ...loop('x...............', 1)],
      timpani: [...rest(6), ...one(midi('F2'), 4), ...one(midi('F2'), 4), ...one(midi('F2'), 4), ...one(midi('F2'), 4), ...one(midi('Bb2'), BAR)],
    }),
  },

  // The intro plays once; then the march goes round from A.
  order: ['intro', 'A', 'A2', 'strut', 'heart', 'A3'],
  loopFrom: 1,
};
