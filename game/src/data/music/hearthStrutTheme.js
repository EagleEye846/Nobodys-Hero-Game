import {
  melody, repeat, hits, midi, sustained, chordLine, transpose, rest as restBars, tight, scatter,
} from './parts/chapter6.js';

// "Not Budging": a candidate for Hearth's town song (draft), one of three
// written 23 November 2026 to sit beside "Sweep the Step" (hearthTheme.js) so
// one can be picked. This is the STUBBORN, FUNNY one: the town with its arms
// folded. A little strut on plucked strings with a grumpy bassoon for the
// tune, the sort of thing you'd whistle with a broom in one hand while
// telling a traveller, again, that no, you are not leaving. Warm under it,
// and a bit sad in the middle.
//
// THE HOOK: three of the same note, planted (G G G, feet down), then the
// chapter's ember cell in G minor straight after it (G A Bb, D, and the
// sigh Eb to D). The band answers every phrase with two stamps in the gap,
// thump thump, "not budging". Then the whole thing again from C, a step
// sideways like somebody shifting their weight, and a longer line that
// walks down and lands on D (the first time) or home on G (the second).
//
// THE BAND: bassoon (the tune, low and grumpy) and clarinet; a flute later;
// a plucked bass walking in quarters; pizzicato violins on the off-beats; a
// soft piano on two and four; a frame drum and a soft snare like brushes;
// a low tom and a pizzicato chord for the stamps. No cellos, no brass.
//
// B (the pots on the sill): B flat major, the clarinet with the flute a
// third under it, long and warm, one bar on A flat (borrowed flat seventh)
// for a lift.
// C (the ash at the door): the band thins to plucks and the wind; the
// bassoon plays the ember cell low and slow; the clarinet answers with the
// hook's first two bars, softly. Then the stamps come back, on every beat,
// then twice as fast, and everybody comes in.
// A3 (the payoff): the hook in three octaves (flute, clarinet, bassoon),
// the stamps louder, a glock on them, home on G.
//
// G minor, with B flat major and A flat borrowed in B. 4/4 at 100 (one step
// a 16th, 16 to a bar; a bar is 2.4 seconds). The intro plays once (2 bars);
// then it loops from A, 42 bars, about 1m41s:
//
//   intro   2 bars  the bass walking alone, the brushes
//   A       8 bars  THE HOOK on the bassoon, the stamps in the gaps
//   A2      8 bars  the clarinet takes it, the bassoon holding under; home
//                   on G
//   B       8 bars  THE POTS ON THE SILL: B flat, clarinet and flute
//   C       8 bars  THE ASH AT THE DOOR: thin, the cell low, the stamps
//                   building back
//   A3      8 bars  THE PAYOFF: the hook in three octaves, everyone
//   tail    2 bars  the bass and the stamps, round to A

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Not Budging', name, section, bars, BAR);
const up = (steps, semitones) => transpose(steps, semitones);

// --- Harmony, a bar each ---
const A_CHORDS = 'Gm Gm Cm D Eb Bb Cm D';
const A2_CHORDS = 'Gm Gm Cm D Eb Bb Cm Gm';
const B_CHORDS = 'Eb F Dm Gm Eb F Ab Bb';
const C_CHORDS = 'Gm Gm Eb Eb Cm Cm D D';

// --- THE HOOK (sing it): feet down, the ember cell, a step sideways ---
const HOOK_BARS = `
  G4 . G4 . G4 - A4 Bb4 | D5 - Eb5 D5 - - . . |
  C5 . C5 . C5 - D5 Eb5 | F#5 - G5 F#5 - - . . |
  G5 - F5 Eb5 - D5 C5 - | D5 - Bb4 - F5 - D5 - |
  Eb5 - D5 C5 - Bb4 A4 - |`;
const HOOK = tune(`${HOOK_BARS} D5 - - - . . . . |`);      // lands on D
const HOOK_HOME = tune(`${HOOK_BARS} G4 - - - . . . . |`); // home on G

// --- THE POTS ON THE SILL (B): clarinet, the flute a third under ---
const POTS = tune(`
  G5 - - - F5 - Eb5 - | F5 - - - C5 - - - | D5 - F5 - A5 - - - | G5 - - - - - . . |
  Bb5 - - - G5 - Eb5 - | A5 - - - F5 - C5 - | C6 - - - Ab5 - Eb5 - | D6 - - - - - . . |
`);
const POTS_UNDER = tune(`
  Eb5 - - - D5 - C5 - | C5 - - - A4 - - - | A4 - D5 - F5 - - - | D5 - - - - - . . |
  G5 - - - Eb5 - C5 - | F5 - - - C5 - A4 - | Ab5 - - - Eb5 - C5 - | Bb5 - - - - - . . |
`);

// --- THE ASH AT THE DOOR (C): the cell low on the bassoon; the clarinet
// answers with the hook's start; then the stamps build. ---
const ASH_CELL = tune(`
  G2 - A2 Bb2 - D3 - - | Eb3 - - - D3 - - - | . . . . . . . . | . . . . . . . . |
  C3 - D3 Eb3 - G3 - - | Ab3 - - - G3 - - - | D3 . . . D3 . . . | D3 . D3 . D3 . D3 . |
`);
const ASH_ANSWER = [...rest(2), ...HOOK.slice(0, 2 * BAR), ...rest(4)];

// --- The band ---
const chordsOf = (chords) => chords.split(/\s+/).filter(Boolean).map((symbol) => {
  const [, name, minor] = symbol.match(/^([A-G][#b]?)(m?)$/);
  return { root: midi(`${name}2`), third: minor ? 3 : 4 };
});
const fitBass = (n) => { let low = n; while (low < 33) low += 12; while (low > 44) low -= 12; return low; };
// A step into the next root, from under when it climbs, from over when it falls.
const leanInto = (from, to) => {
  if (to === from) return from + 7;
  if (to > from) return to - (to - from > 2 ? 2 : 1);
  return to + 2;
};
// The plucked bass walking: root, third, fifth, a step into the next bar.
function walk(chords) {
  const cs = chordsOf(chords);
  const lows = cs.map((c) => fitBass(c.root));
  return cs.flatMap((c, i) => {
    const low = lows[i];
    return [low, '-', '-', '.', low + c.third, '-', '-', '.', low + 7, '-', '-', '.', leanInto(low, lows[(i + 1) % lows.length]), '-', '-', '.'];
  });
}
// Just the root, held (the ash bars).
const plainBass = (chords) => chordsOf(chords).flatMap((c) => [fitBass(c.root), ...Array(13).fill('-'), '.', '.']);
// Pizzicato on the off-beats: the third, then the fifth.
const OFF = ['.', '.', 'third', '.', '.', '.', 7, '.', '.', '.', 'third', '.', '.', '.', 7, '.'];
const offbeats = (chords) => chordLine(chords, OFF, 4);
// The piano on two and four, two notes of the chord.
const BACK = (voice) => ['.', '.', '.', '.', voice, '-', '.', '.', '.', '.', '.', '.', voice, '-', '.', '.'];
const back = (chords, voice) => chordLine(chords, BACK(voice), 4);
// The stamps: in the gap after each of the hook's first two phrases (bars
// 2 and 4, beats three and four), thump thump.
const STAMP_BAR = hits('........x...x...');
const NO_BAR = hits('................');
const stamps = (bars, every = [1, 3]) => Array.from({ length: bars }, (_, b) => (every.includes(b) ? STAMP_BAR : NO_BAR)).flat();
// The pizzicato chord on the stamps (the chord's root, low).
const stampChord = (chords, every = [1, 3]) => chordsOf(chords).flatMap((c, b) => (every.includes(b)
  ? ['.', '.', '.', '.', '.', '.', '.', '.', c.root + 12, '.', '.', '.', c.root + 12, '.', '.', '.']
  : Array(BAR).fill('.')));
// The drums: the frame drum on one and three, the snare like brushes on two and four.
const FRAME = hits('x.......x.......');
const BRUSH = hits('....x.......x...');
const gusts = (bars, at) => {
  const out = rest(bars);
  for (const b of at) out[b * BAR] = 60;
  return out;
};

export const HEARTH_STRUT_THEME = {
  title: 'Not Budging',
  bpm: 100,
  stepsPerBeat: 4,
  // An area song: level with "Sweep the Step" (tools/loudnessCheck.html).
  volume: 1.04,

  instruments: {
    // The tune: a grumpy bassoon, a clarinet, a flute.
    bassoon: { sample: 'bassoon', volume: 0.3, attack: 0.04, release: 0.3, reverb: 0.3, pan: -0.15, humanize: { time: 0.012, volume: 0.12 } },
    clarinet: { sample: 'clarinet', volume: 0.22, attack: 0.04, release: 0.35, reverb: 0.35, pan: 0.15, humanize: { time: 0.012, volume: 0.12 } },
    flute: { sample: 'flute', volume: 0.14, attack: 0.05, release: 0.4, reverb: 0.4, pan: 0.3, humanize: { time: 0.012, volume: 0.1 } },
    // The bassoon's long notes under the clarinet (A2).
    bassoonHold: { sample: 'bassoon', volume: 0.14, attack: 0.3, release: 0.5, reverb: 0.35, pan: -0.2 },
    // The plucked bass, the pizzicato, the piano.
    bass: { sample: 'bassPizz', volume: 0.34, release: 0.15, reverb: 0.2, pan: -0.05, humanize: { time: 0.006, volume: 0.12 } },
    pizz: { sample: 'violinsPizz', volume: 0.07, ring: true, reverb: 0.3, pan: 0.3, humanize: { time: 0.008, volume: 0.15 } },
    piano3: { sample: 'grandPiano', volume: 0.12, ring: true, muffle: 2600, reverb: 0.35, pan: -0.25, humanize: { time: 0.01, volume: 0.15 } },
    piano5: { sample: 'grandPiano', volume: 0.1, ring: true, muffle: 2600, reverb: 0.35, pan: -0.25, humanize: { time: 0.01, volume: 0.15 } },
    // The stamps: a low tom and a pizzicato chord.
    stomp: { sample: 'tom', drum: 'sample', volume: 0.16, ring: true, reverb: 0.3, muffle: 900, humanize: { time: 0.006, volume: 0.15 } },
    stompPizz: { sample: 'cellosPizz', volume: 0.1, ring: true, reverb: 0.3, pan: 0.05 },
    // The drums, soft.
    frame: { sample: 'frameDrum', drum: 'sample', volume: 0.08, ring: true, reverb: 0.3, muffle: 1800, humanize: { time: 0.006, volume: 0.2 } },
    brush: { sample: 'snareSoft', drum: 'sample', volume: 0.035, ring: true, reverb: 0.3, muffle: 3500, pan: 0.2, humanize: { time: 0.008, volume: 0.25 } },
    // Soft strings far back, the glock on the payoff's stamps.
    violas: { sample: 'violas', volume: 0.05, attack: 0.9, release: 1.3, reverb: 0.5, pan: -0.2, muffle: 1600 },
    glock: { sample: 'glock', volume: 0.05, ring: true, reverb: 0.5, pan: 0.25 },
    // The ash outside.
    wind: { sample: 'cymbalSwell', volume: 0.06, release: 0.6, reverb: 0.6, pan: 0.3, muffle: 1200 },
    embers: { sample: 'glass', volume: 0.04, ring: true, reverb: 0.6, pan: -0.35, humanize: { time: 0.01, volume: 0.25 } },
  },

  sections: {
    // The bass walking alone, the brushes.
    intro: fit('intro', {
      bass: walk('Gm D'),
      brush: repeat(BRUSH, 2),
    }, 2),

    // THE HOOK on the bassoon (an octave down), the stamps in the gaps.
    A: fit('A', {
      bassoon: up(HOOK, -12),
      bass: walk(A_CHORDS),
      pizz: offbeats(A_CHORDS),
      piano3: back(A_CHORDS, 'third'),
      piano5: back(A_CHORDS, 7),
      stomp: stamps(8),
      stompPizz: stampChord(A_CHORDS),
      frame: repeat(FRAME, 8),
      brush: repeat(BRUSH, 8),
    }, 8),

    // The clarinet takes it, the bassoon holding under; home on G.
    A2: fit('A2', {
      clarinet: HOOK_HOME,
      bassoonHold: sustained(A2_CHORDS, BAR, 1, 3),
      bass: walk(A2_CHORDS),
      pizz: offbeats(A2_CHORDS),
      piano3: back(A2_CHORDS, 'third'),
      piano5: back(A2_CHORDS, 7),
      stomp: stamps(8),
      stompPizz: stampChord(A2_CHORDS),
      frame: repeat(FRAME, 8),
      brush: repeat(BRUSH, 8),
      violas: sustained(A2_CHORDS, BAR, 2, 3),
    }, 8),

    // THE POTS ON THE SILL: B flat, the clarinet and the flute.
    B: fit('B', {
      clarinet: POTS,
      flute: POTS_UNDER,
      bass: walk(B_CHORDS),
      pizz: offbeats(B_CHORDS),
      piano3: back(B_CHORDS, 'third'),
      piano5: back(B_CHORDS, 7),
      violas: sustained(B_CHORDS, BAR, 1, 3),
      frame: repeat(FRAME, 8),
      brush: repeat(BRUSH, 8),
      glock: scatter(8, BAR, [[3, 8, 'D6'], [3, 10, 'G6'], [7, 8, 'F6'], [7, 10, 'Bb6']]),
    }, 8),

    // THE ASH AT THE DOOR: thin; the cell low; the stamps build back.
    C: fit('C', {
      bassoon: ASH_CELL,
      clarinet: ASH_ANSWER,
      bass: [...plainBass('Gm Gm Eb Eb Cm Cm'), ...rest(2)],
      pizz: [...chordLine('Gm Gm Eb Eb Cm Cm', ['.', '.', '.', '.', '.', '.', '.', '.', 'tenth', '.', '.', '.', '.', '.', '.', '.'], 3), ...rest(2)],
      violas: sustained(C_CHORDS, BAR, 0, 3),
      stomp: [...rest(6), ...hits('x...x...x...x...'), ...hits('x.x.x.x.x.x.x.x.')],
      stompPizz: [...rest(6), ...chordLine('D', [12, '.', '.', '.', 12, '.', '.', '.', 12, '.', '.', '.', 12, '.', '.', '.'], 2), ...chordLine('D', [12, '.', 12, '.', 12, '.', 12, '.', 12, '.', 12, '.', 12, '.', 12, '.'], 2)],
      wind: gusts(8, [0, 3]),
      embers: scatter(8, BAR, [[1, 8, 'G5'], [1, 9, 'Bb5'], [1, 10, 'D6'], [4, 12, 'C6'], [4, 13, 'Eb6'], [4, 14, 'G6']]),
    }, 8),

    // THE PAYOFF: the hook in three octaves, the stamps louder, home on G.
    A3: fit('A3', {
      flute: up(HOOK_HOME, 12),
      clarinet: HOOK_HOME,
      bassoon: up(HOOK_HOME, -12),
      bass: walk(A2_CHORDS),
      pizz: offbeats(A2_CHORDS),
      piano3: back(A2_CHORDS, 'third'),
      piano5: back(A2_CHORDS, 7),
      stomp: stamps(8, [1, 3, 5, 7]),
      stompPizz: stampChord(A2_CHORDS, [1, 3, 5, 7]),
      glock: scatter(8, BAR, [[1, 8, 'G6'], [1, 12, 'G6'], [3, 8, 'D6'], [3, 12, 'D6']]),
      frame: repeat(FRAME, 8),
      brush: repeat(BRUSH, 8),
      violas: sustained(A2_CHORDS, BAR, 1, 3),
    }, 8),

    // The bass and the stamps, round to the hook.
    tail: fit('tail', {
      bass: walk('Gm D'),
      stomp: hits('................ ........x...x...'),
      stompPizz: [...rest(1), ...chordLine('D', ['.', '.', '.', '.', '.', '.', '.', '.', 12, '.', '.', '.', 12, '.', '.', '.'], 2)],
      brush: repeat(BRUSH, 2),
    }, 2),
  },

  order: ['intro', 'A', 'A2', 'B', 'C', 'A3', 'tail'],
  loopFrom: 1,
};
