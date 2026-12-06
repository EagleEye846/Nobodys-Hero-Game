import {
  melody, repeat, hits, midi, sustained, chordLine, transpose, rest as restBars, held, tight, scatter,
} from './parts/chapter6.js';

// "Doorstep Waltz": a candidate for Hearth's town song (draft), one of three
// written 23 November 2026 to sit beside "Sweep the Step" (hearthTheme.js) so
// one can be picked. This is the SMALL, HOMELY one: a music box on a
// windowsill and an old upright piano in somebody's front room, a slow
// waltz the town has danced to in its kitchens for a hundred years. Warm,
// a little sad, and it always comes home.
//
// THE HOOK: the chapter's ember cell turned upside down. In the ash song it
// climbs (up, up, up and a sigh); here it comes DOWN, like ash being swept
// off a step: C Bb A, F, and the half-step sigh turned into a lean (E to F).
// Sung twice; the second time it dips into B flat minor (the borrowed iv,
// a D flat in the tune, the "we remember the green" ache) and walks home.
//
// THE BAND: a music box (the glock, an octave up) in the intro and the
// quiet bit; a soft upright piano for the tune; a flute later; a harp doing
// the "pah pah" on beats two and three and a plucked bass on the one; soft
// violas far back. No cellos, no brass, no drums but a frame drum, softly,
// in the payoff.
//
// B (the old photographs): D minor on the oboe, a little sadder, ending on
// A major so the next part has to answer it.
// C (the sill): the band stops; the music box plays the ember cell the right
// way up, in D minor (D E F A, Bb A), a gust goes past; then the piano plays
// the hook again, softly, on its own, as if somebody had sat down to it.
// A3 (the payoff): violin and flute in octaves, the piano answering under
// them, everyone in, and home on F.
//
// F major, B flat minor and D flat borrowed from F minor. 3/4 at 92 (one
// step an 8th, 6 to a bar; a bar is about 2 seconds). The intro plays once
// (4 bars); then it loops from A, 42 bars, about 1m22s:
//
//   intro   4 bars  the music box alone with the hook, then the harp and
//                   the bass
//   A       8 bars  THE HOOK on the piano, the waltz under it
//   A2      8 bars  the flute takes it, the piano's countermelody under it;
//                   pizzicato joins the "pah pah"
//   B       8 bars  THE OLD PHOTOGRAPHS: D minor on the oboe
//   C       8 bars  THE SILL: the music box, the ember cell, a gust; then
//                   the piano alone with the hook
//   A3      8 bars  THE PAYOFF: violin and flute in octaves, everyone
//   tail    2 bars  the harp alone, round to A

const BAR = 6;
const tune = (text) => melody(text, 1);   // each token an 8th: 6 to a bar
const rest = (bars) => restBars(bars, BAR);
const fit = (name, section, bars) => tight('Doorstep Waltz', name, section, bars, BAR);
const up = (steps, semitones) => transpose(steps, semitones);

// --- Harmony, a bar each ---
const A_CHORDS = 'F Dm Bb C F Bbm C F';
const B_CHORDS = 'Dm A Bb F Gm Dm C A';

// --- THE HOOK (sing it): the ember cell coming down, twice ---
const HOOK = tune(`
  C6 - Bb5 - A5 - | F5 - - - E5 F5 | D6 - - - C6 Bb5 | A5 - - - G5 - |
  C6 - Bb5 - A5 - | F5 - - - Db6 - | C6 - - Bb5 G5 - | F5 - - - - . |
`);
// The piano under the flute: it moves where the hook holds.
const COUNTER = tune(`
  A4 - - - - - | A4 - C5 - D5 - | F5 - - - - - | E5 - - - C5 - |
  A4 - - - - - | Db5 - C5 - Bb4 - | E5 - - - - - | A4 - - - - . |
`);

// --- THE OLD PHOTOGRAPHS (B): D minor, home to A major ---
const PHOTOS = tune(`
  A5 - - - D6 - | C#6 - - - E5 - | F5 - G5 - A5 - | C6 - - - - . |
  Bb5 - - - G5 - | A5 - - - F5 - | E5 - F5 - G5 - | A5 - - - - . |
`);
// The flute holding over it, the second half only.
const PHOTOS_HOLD = tune(`
  . . . . . . | . . . . . . | . . . . . . | . . . . . . |
  D6 - - - - - | D6 - - - - - | C6 - - - - - | C#6 - - - - . |
`);

// --- THE SILL (C): the ember cell right way up, in D minor, on the box ---
const BOX_CELL = tune(`
  D6 - E6 - F6 - | A6 - - - Bb6 A6 | . . . . . . | . . . . . . |
  . . . . . . | . . . . . . | . . . . . . | . . . . . . |
`);
const SILL_PIANO = [...rest(4), ...HOOK.slice(0, 4 * BAR)];

// --- The waltz ---
const chordsOf = (chords) => chords.split(/\s+/).filter(Boolean).map((symbol) => {
  const [, name, minor] = symbol.match(/^([A-G][#b]?)(m?)$/);
  return { root: midi(`${name}2`), third: minor ? 3 : 4 };
});
const fitBass = (n) => { let low = n; while (low < 36) low += 12; while (low > 47) low -= 12; return low; };
// The plucked bass on the one: the root, and every other bar the fifth
// under it, the old oom of a waltz.
const oom = (chords) => chordsOf(chords).flatMap((c, i) => {
  const root = fitBass(c.root);
  return [i % 2 === 0 ? root : fitBass(root + 7), '-', '-', '.', '.', '.'];
});
// The harp's "pah pah" on two and three: the third and the fifth, an
// octave up from the bass.
const PAH = (voice) => ['.', '.', voice, '-', voice, '-'];
const pah = (chords, voice) => chordLine(chords, PAH(voice), 3);
// Pizzicato on the "pah" too, the octave.
const pizzPah = (chords) => chordLine(chords, ['.', '.', 12, '.', 12, '.'], 3);
// Just the one (the quiet bits).
const ONE = [0, '-', '-', '-', '-', '.'];
const spare = (chords) => chordLine(chords, ONE, 3);
const gusts = (bars, at) => {
  const out = rest(bars);
  for (const b of at) out[b * BAR] = 60;
  return out;
};

export const HEARTH_WALTZ_THEME = {
  title: 'Doorstep Waltz',
  bpm: 92,
  stepsPerBeat: 2,
  // An area song: level with "Sweep the Step" (tools/loudnessCheck.html).
  volume: 1.52,

  instruments: {
    // The tune.
    piano: { sample: 'grandPiano', volume: 0.3, ring: true, muffle: 3000, reverb: 0.45, pan: -0.05, humanize: { time: 0.016, volume: 0.14 } },
    flute: { sample: 'flute', volume: 0.15, attack: 0.06, release: 0.5, reverb: 0.45, pan: 0.2, humanize: { time: 0.012, volume: 0.1 } },
    oboe: { sample: 'oboe', volume: 0.16, attack: 0.07, release: 0.5, reverb: 0.45, pan: 0.15, humanize: { time: 0.012, volume: 0.1 } },
    fiddle: { sample: 'soloViolin', volume: 0.2, attack: 0.08, release: 0.6, reverb: 0.5, pan: -0.15, humanize: { time: 0.012, volume: 0.1 } },
    // The music box on the sill.
    box: { sample: 'glock', volume: 0.07, ring: true, reverb: 0.5, pan: 0.3, muffle: 5000, echo: { time: 0.33, feedback: 0.15, mix: 0.12 }, humanize: { time: 0.008, volume: 0.15 } },
    // The waltz: harp "pah pah", plucked bass, pizzicato.
    harp3: { sample: 'harp', volume: 0.12, ring: true, reverb: 0.4, pan: 0.25, humanize: { time: 0.01, volume: 0.15 } },
    harp5: { sample: 'harp', volume: 0.1, ring: true, reverb: 0.4, pan: 0.3, humanize: { time: 0.01, volume: 0.15 } },
    bass: { sample: 'bassPizz', volume: 0.28, release: 0.25, reverb: 0.25, pan: -0.1, humanize: { time: 0.006, volume: 0.12 } },
    pizz: { sample: 'violinsPizz', volume: 0.05, ring: true, reverb: 0.4, pan: -0.3, humanize: { time: 0.01, volume: 0.15 } },
    // Soft strings, far back.
    violas: { sample: 'violas', volume: 0.06, attack: 0.9, release: 1.4, reverb: 0.55, pan: -0.2, muffle: 1600 },
    violins: { sample: 'violins', volume: 0.05, attack: 1.1, release: 1.6, reverb: 0.6, pan: 0.3, muffle: 2600 },
    // The ash outside.
    wind: { sample: 'cymbalSwell', volume: 0.06, release: 0.6, reverb: 0.6, pan: 0.3, muffle: 1200 },
    embers: { sample: 'glass', volume: 0.04, ring: true, reverb: 0.6, pan: -0.35, humanize: { time: 0.01, volume: 0.25 } },
    drum: { sample: 'frameDrum', drum: 'sample', volume: 0.08, ring: true, reverb: 0.35, muffle: 1600, humanize: { time: 0.008, volume: 0.2 } },
  },

  sections: {
    // The music box alone with the hook's first half, then the harp and bass.
    intro: fit('intro', {
      box: [...up(HOOK.slice(0, 2 * BAR), 12), ...rest(2)],
      harp3: [...rest(2), ...pah('Bb C', 'third')],
      harp5: [...rest(2), ...pah('Bb C', 7)],
      bass: [...rest(2), ...oom('Bb C')],
    }, 4),

    // THE HOOK on the piano, the waltz under it.
    A: fit('A', {
      piano: HOOK,
      harp3: pah(A_CHORDS, 'third'),
      harp5: pah(A_CHORDS, 7),
      bass: oom(A_CHORDS),
      violas: [...rest(4), ...sustained('F Bbm C F', BAR, 1, 3)],
    }, 8),

    // The flute takes it, the piano's countermelody under it.
    A2: fit('A2', {
      flute: HOOK,
      piano: COUNTER,
      harp3: pah(A_CHORDS, 'third'),
      harp5: pah(A_CHORDS, 7),
      pizz: pizzPah(A_CHORDS),
      bass: oom(A_CHORDS),
      violas: sustained(A_CHORDS, BAR, 1, 3),
      box: scatter(8, BAR, [[3, 4, 'G6'], [7, 0, 'F6'], [7, 2, 'A6'], [7, 4, 'C7']]),
    }, 8),

    // THE OLD PHOTOGRAPHS: D minor on the oboe.
    B: fit('B', {
      oboe: PHOTOS,
      flute: PHOTOS_HOLD,
      harp3: pah(B_CHORDS, 'third'),
      harp5: pah(B_CHORDS, 7),
      pizz: pizzPah(B_CHORDS),
      bass: oom(B_CHORDS),
      violas: sustained(B_CHORDS, BAR, 1, 3),
      embers: scatter(8, BAR, [[3, 2, 'A5'], [3, 3, 'D6'], [3, 4, 'F6']]),
    }, 8),

    // THE SILL: the box with the cell, a gust; then the piano alone.
    C: fit('C', {
      box: BOX_CELL,
      piano: SILL_PIANO,
      harp3: [...spare('Dm Dm Gm A'), ...rest(4)],
      violas: [...sustained('Dm Dm Gm A', BAR, 0, 3), ...rest(4)],
      violins: [...rest(4), ...sustained('F Dm Bb C', BAR, 2, 4)],
      wind: gusts(8, [1, 3]),
      embers: scatter(8, BAR, [[2, 1, 'D6'], [2, 2, 'F6'], [2, 3, 'A6'], [3, 3, 'C#6']]),
      bass: [...rest(4), ...held('F2', 4 * BAR - 1), '.'],
    }, 8),

    // THE PAYOFF: violin and flute in octaves, the piano answering, home on F.
    A3: fit('A3', {
      fiddle: up(HOOK, -12),
      flute: HOOK,
      piano: COUNTER,
      harp3: pah(A_CHORDS, 'third'),
      harp5: pah(A_CHORDS, 7),
      pizz: pizzPah(A_CHORDS),
      bass: oom(A_CHORDS),
      violas: sustained(A_CHORDS, BAR, 1, 3),
      violins: sustained(A_CHORDS, BAR, 2, 4),
      drum: [...repeat(hits('x.....'), 7), ...rest(1)],
      box: scatter(8, BAR, [[7, 0, 'F6'], [7, 1, 'A6'], [7, 2, 'C7'], [7, 3, 'F7']]),
    }, 8),

    // The harp alone, round to the hook.
    tail: fit('tail', {
      harp3: pah('F C', 'third'),
      harp5: pah('F C', 7),
      bass: oom('F C'),
    }, 2),
  },

  order: ['intro', 'A', 'A2', 'B', 'C', 'A3', 'tail'],
  loopFrom: 1,
};
