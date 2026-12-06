import {
  melody, transpose, sustained, chordLine, arpeggio, rest, held, heldNotes, tight, scatter, ASH_HOOK,
} from './parts/chapter6.js';

// "Ten to Four" (draft, 24 November 2026): the song for Cinderford, chapter
// 6's seventh area. The land's old market town on the ford, much bigger than
// Hearth, still standing: black stone, roofs gone, glass gone, the signs
// still over the shops. Nobody stayed. The clock on the market cross stopped
// at ten to four. Eerie, echoing, lonely; Hearth's opposite. Very sparse, soft
// and beautiful: no cellos, no brass, no drums. Real recorded instruments.
//
// THE HOOK is a music box somebody left wound up on a windowsill: a soft
// piano up high with a glockenspiel two octaves over it, a little flat and
// wavering. It plays the chapter's EMBER CELL (parts/chapter6.js: 1 2 b3 5,
// then the b6 falling to the 5) with one tooth broken off the comb: the
// tooth for the high G. So every time the tune comes round, the same note is
// missing:
//
//   G4 C5 D5 Eb5 [ G5 ] F5 Eb5    the cell climbs and the top note isn't there
//   G4 C5 D5 Eb5 Ab5 [ G5 ]       the chapter's sigh, Ab to G, never lands
//   Bb5 Ab5 F5 D5, Eb5 C5 D5 Eb5, Ab5 F5 D5 F5 [ G5 ]   and the tune ends on
//                                 the gap: a whole bar of nothing
//
// The box never plays a G5, anywhere. The gaps are where the town's bells
// come in, a long way off, half-heard: a G, late, from somewhere you can't
// see. In the payoff a solo violin sings the tune under the box and puts the
// missing note back each time, softly. The box still leaves it out.
//
// THE CELL IS OLD NO. 2's MOTIF: "G C D Eb, the G" is the seed of the fire
// engine's boss theme ("Answering the Bell", oldNo2Theme.js), where the fire
// bell itself strikes the missing G. Heard here first, slow and gentle.
//
// THE CHAPTER'S MOTIF: the hook already is the ember cell (C D Eb G, Ab G)
// with its fifth knocked out. In B a far flute also says the opening of
// "Footprints Fill In" (ashTheme.js) itself, moved to C minor and re-barred
// from 3/4 into 4/4: the flute can play the G.
//
// THE BOX RUNS DOWN (C): the hook again, slower each time, as the spring
// gives out, until it stops halfway through the cell; the bells peal the
// cell far off, wind goes down the empty streets; then a harp runs up the
// cell (somebody winding it) and the payoff comes.
//
// C minor, with F minor's D natural (the Dorian sixth) as the one tender
// borrowed colour, and Eb major for B. 4/4 at 72 BPM, one step a 16th (a bar
// is 3.33 seconds). The intro plays once (4 bars); then it loops from A, 42
// bars, about 2m20s:
//
//   intro   4 bars  0:00  wind, a far bell on G, the violas, the harp
//   A       8 bars  0:13  THE HOOK on the music box, a harp under it; a far
//                         bell answers only the last gap
//   A1      8 bars  0:40  the hook again, a bowed vibraphone glowing, the
//                         violas; the far bells answer every gap
//   B       8 bars  1:07  MARKET DAY: a clarinet in Eb major remembering;
//                         then a far flute with "Footprints Fill In"
//   C       8 bars  1:33  THE BOX RUNS DOWN: the hook slower and slower and
//                         then stopping; the bells peal the cell, the wind;
//                         a harp winds it back up
//   A2      8 bars  2:00  THE PAYOFF: the box and a solo violin together,
//                         the violin putting the G back; soft violins far up
//   tail    2 bars  2:27  wind, one far bell, round to A

const BAR = 16;
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const slow = (text) => melody(text, 4);   // each token a quarter (half speed)
const fit = (name, section, bars) => tight('Ten to Four', name, section, bars, BAR);
const seq = (...parts) => parts.flat();

// --- Harmony, a bar each ---
const B_CHORDS = 'Eb Ab Cm Bb Cm Fm Eb G';
const C_CHORDS = 'Ab Ab Fm Fm Cm Cm G G';

// --- THE HOOK (the box never plays G5: those are the gaps) ---
// As text for melody(text, 2), one token an 8th, eight to a 4/4 bar; Old
// No. 2's song (oldNo2Theme.js) takes it from here.
export const CINDERFORD_HOOK = `
  . . G4 - C5 - D5 Eb5 | . . . . F5 - Eb5 - |
  . . G4 - C5 - D5 Eb5 | Ab5 - - - . . . . |
  Bb5 - - Ab5 F5 - D5 - | Eb5 - - - C5 - D5 Eb5 |
  Ab5 - - F5 D5 - F5 - | . . . . . . . . |
`;
export const CINDERFORD_HOOK_CHORDS = 'Cm Ab Cm Fm Bb Cm Fm G';
const HOOK_CHORDS = CINDERFORD_HOOK_CHORDS;
const HOOK = tune(CINDERFORD_HOOK);
// The same tune with the missing note put back (the violin, in A2).
const WHOLE = tune(`
  . . G4 - C5 - D5 Eb5 | G5 - - - F5 - Eb5 - |
  . . G4 - C5 - D5 Eb5 | Ab5 - - - G5 - - - |
  Bb5 - - Ab5 F5 - D5 - | Eb5 - - - C5 - D5 Eb5 |
  Ab5 - - F5 D5 - F5 - | G5 - - - - - - . |
`);
const box = (line) => transpose(line, 12);    // the piano, an octave up
const comb = (line) => transpose(line, 24);   // the glockenspiel, two up

// --- The far bells: a G in the gaps (bars 2, 4 and 8 of the hook) ---
const LAST_GAP = scatter(8, BAR, [[7, 2, 'G4']]);
const EVERY_GAP = scatter(8, BAR, [[1, 1, 'G4'], [3, 9, 'G4'], [7, 2, 'G4'], [7, 11, 'G4']]);
// In C the bells peal the cell itself, slowly, out of step with the box.
const PEAL = scatter(8, BAR, [
  [1, 4, 'G4'], [1, 12, 'C5'], [2, 6, 'D5'], [2, 14, 'Eb5'], [3, 8, 'G4'],
  [5, 0, 'G4'], [5, 10, 'C5'], [6, 4, 'D5'], [7, 0, 'G4'],
]);

// --- MARKET DAY (B): a clarinet in Eb, then the flute with the ash hook ---
const MARKET = tune(`
  Bb4 - Eb5 - F5 - G5 - | Ab5 - G5 - F5 - Eb5 - |
  C5 - - D5 Eb5 - F5 - | D5 - - - . . . . |
`);
// "Footprints Fill In"'s first four bars (3/4) moved to C minor: 48 steps,
// three of these bars; then a bar's rest.
const ASH_OPENING = ASH_HOOK.split('|').slice(0, 4).join('|');
const FOOTPRINTS = [...transpose(melody(ASH_OPENING, 2), 6), ...rest(1)];
// The clarinet holds a low line under the flute.
const UNDER = tune(`
  Eb4 - - - - - - - | C4 - - - - - - - | Bb3 - - - - - - - | B3 - - - - - - . |
`);

// --- THE BOX RUNS DOWN (C): full speed, half speed, and it stops ---
const RUN_DOWN = seq(
  tune('. . G4 - C5 - D5 Eb5 | . . . . F5 - Eb5 - |'),
  slow('. . G4 - C5 - D5 Eb5 | . . . . F5 - Eb5 - |'),
  slow('. . G4 - C5 - . . |'),
);
// Somebody winds it: a harp up the cell in the last beat.
const WIND_UP = seq(rest(7), melody('. . . . . . . . . . . . G4 C5 D5 Eb5', 1));

// --- Over the payoff: the violins, high and long, far back ---
const DESCANT = tune(`
  Eb6 - - - - - - - | C6 - - - - - - - | Eb6 - - - - - - - | F6 - - - - - - - |
  D6 - - - - - - - | Eb6 - - - - - - - | F6 - - - - - - - | D6 - - - - - - . |
`);

// --- The harp: very little; a low root, a fifth, a high third ---
const SPARE = [0, '-', '-', '-', '-', '-', '-', '-', 7, '-', '-', '-', 'tenth', '-', '-', '-'];
const harp = (chords) => chordLine(chords, SPARE, 3);
// In the payoff the harp moves in eighths, still soft.
const FLOW = [0, 7, 12, 'tenth', 19, 'tenth', 12, 7];
const flow = (chords) => arpeggio(chords, BAR, 3, FLOW.flatMap((n) => [n, '-']));

// --- Wind down the empty streets: real gusts, a note each, deep and slow ---
const gusts = (bars, at) => scatter(bars, BAR, at.map(([bar, step, note = 'A3']) => [bar, step, note]));

export const CINDERFORD_THEME = {
  title: 'Ten to Four',
  bpm: 72,
  stepsPerBeat: 4,
  // An area song: level with the others (about -26.5 on tools/loudnessCheck.html;
  // it's so sparse that it needs more gain than most to get there).
  volume: 1.9,

  instruments: {
    // The music box: a soft piano up high and a glockenspiel over it, a
    // little flat, wavering like an old spring.
    box: { sample: 'grandPiano', volume: 0.28, ring: true, detune: -12, drift: 5, reverb: 0.55, pan: 0.1, humanize: { time: 0.014, volume: 0.12 } },
    comb: { sample: 'glock', volume: 0.07, ring: true, detune: -22, drift: 8, wow: { cents: 12, rate: 0.5 }, reverb: 0.6, pan: 0.2, echo: { time: 0.62, feedback: 0.25, mix: 0.2 } },
    // The town's bells, a long way off, half-heard.
    bells: { sample: 'chimes', volume: 0.1, ring: true, drift: 6, reverb: 0.85, pan: -0.35, muffle: 1300, echo: { time: 0.9, feedback: 0.35, mix: 0.3 }, humanize: { time: 0.03, volume: 0.15 } },
    // The harp, the strings and the glow, all held back.
    harp: { sample: 'harp', volume: 0.17, ring: true, reverb: 0.55, pan: -0.2, humanize: { time: 0.012, volume: 0.15 } },
    violas: { sample: 'violas', volume: 0.07, attack: 1.4, release: 2, reverb: 0.65, pan: -0.15, muffle: 1400 },
    violasTrem: { sample: 'violasTrem', volume: 0.05, attack: 2, release: 2, reverb: 0.7, pan: 0.3, muffle: 1200 },
    violins: { sample: 'violins', volume: 0.05, attack: 1.6, release: 2.2, reverb: 0.7, pan: 0.3, muffle: 2400 },
    glow: { sample: 'vibesBowed', volume: 0.05, attack: 0.9, release: 1.8, reverb: 0.7, pan: 0.1, muffle: 2400 },
    choir: { sample: 'choir', volume: 0.06, attack: 2, release: 2.5, reverb: 0.8, pan: -0.1, muffle: 1500 },
    // The voices: a clarinet remembering market day, a far flute, a violin.
    clarinet: { sample: 'clarinet', volume: 0.18, attack: 0.08, release: 0.6, reverb: 0.55, pan: -0.15, humanize: { time: 0.014, volume: 0.1 } },
    flute: { sample: 'flute', volume: 0.13, attack: 0.12, release: 0.8, reverb: 0.7, pan: 0.3, muffle: 3500, humanize: { time: 0.014, volume: 0.1 } },
    violin: { sample: 'soloViolin', volume: 0.12, attack: 0.2, release: 0.9, reverb: 0.6, pan: -0.1, muffle: 4200, humanize: { time: 0.014, volume: 0.1 } },
    // Wind down the streets (real gusts).
    wind: { sample: 'windGust', volume: 0.07, ring: true, reverb: 0.6, pan: 0.25, muffle: 1800 },
  },

  sections: {
    // Before the box: wind, a far bell on G, the violas, then the harp.
    intro: fit('intro', {
      wind: gusts(4, [[0, 0, 'G3'], [2, 8]]),
      bells: scatter(4, BAR, [[0, 6, 'G4'], [2, 2, 'G4']]),
      violas: [...rest(1), ...held('G3', 3 * BAR - 2), '.', '.'],
      harp: [...rest(2), ...harp('Cm G')],
    }, 4),

    // THE HOOK on the music box; one far bell in the last gap.
    A: fit('A', {
      box: box(HOOK),
      comb: comb(HOOK),
      harp: harp(HOOK_CHORDS),
      bells: LAST_GAP,
      violas: [...rest(4), ...sustained('Bb Cm Fm G', BAR, 1, 3)],
      wind: gusts(8, [[3, 4]]),
    }, 8),

    // The hook again: the glow and the violas under it; the bells answer
    // every gap.
    A1: fit('A1', {
      box: box(HOOK),
      comb: comb(HOOK),
      harp: harp(HOOK_CHORDS),
      bells: EVERY_GAP,
      glow: sustained(HOOK_CHORDS, BAR, 2, 4),
      violas: sustained(HOOK_CHORDS, BAR, 1, 3),
      wind: gusts(8, [[5, 8, 'G3']]),
    }, 8),

    // MARKET DAY: a clarinet in Eb remembering; then a far flute says the
    // ash hook, and the box answers its end.
    B: fit('B', {
      clarinet: [...MARKET, ...UNDER],
      flute: [...rest(4), ...FOOTPRINTS],
      harp: harp(B_CHORDS),
      violas: sustained(B_CHORDS, BAR, 1, 3),
      glow: [...rest(4), ...sustained('Cm Fm Eb G', BAR, 2, 4)],
      box: [...rest(7), ...box(tune('. . G4 - C5 - D5 Eb5 |'))],
      comb: [...rest(7), ...comb(tune('. . G4 - C5 - D5 Eb5 |'))],
      bells: scatter(8, BAR, [[3, 8, 'Bb4'], [7, 14, 'G4']]),
    }, 8),

    // THE BOX RUNS DOWN: slower, then it stops; the bells peal the cell far
    // off; wind; a harp winds it back up.
    C: fit('C', {
      box: box(RUN_DOWN),
      comb: comb(RUN_DOWN),
      bells: PEAL,
      violasTrem: sustained(C_CHORDS, BAR, 0, 3),
      choir: [...rest(2), ...heldNotes('C4 C4 Eb4 Eb4 D4 D4', BAR)],
      wind: gusts(8, [[0, 0], [2, 8, 'G3'], [4, 4], [6, 0, 'G3']]),
      harp: WIND_UP,
    }, 8),

    // THE PAYOFF: the box and a solo violin together, the violin putting
    // the G back; the violins far up; the harp moving.
    A2: fit('A2', {
      box: box(HOOK),
      comb: comb(HOOK),
      violin: WHOLE,
      violins: DESCANT,
      harp: flow(HOOK_CHORDS),
      violas: sustained(HOOK_CHORDS, BAR, 1, 3),
      glow: sustained(HOOK_CHORDS, BAR, 2, 4),
      choir: [...rest(4), ...sustained('Bb Cm Fm G', BAR, 2, 3)],
    }, 8),

    // A breath: wind, one far bell, the violas on G, round to the hook.
    tail: fit('tail', {
      wind: gusts(2, [[0, 0]]),
      bells: scatter(2, BAR, [[0, 8, 'G4']]),
      violas: [...held('G3', 2 * BAR - 2), '.', '.'],
    }, 2),
  },

  order: ['intro', 'A', 'A1', 'B', 'C', 'A2', 'tail'],
  loopFrom: 1,
};
