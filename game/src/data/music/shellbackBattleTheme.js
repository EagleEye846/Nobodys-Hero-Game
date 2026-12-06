import { melody, hits, repeat, transpose, arpeggio, sustained, chordLine, midi, tight as tightBars, held } from './parts/chapter6.js';
import { ORCHESTRA, timp, T_POUND } from './parts/usurper.js';
import { EMBER_TICK } from './emberTheme.js';

// "Whatever It Is, No" (draft, 4 Dec 2026; id shellbackBattle): SHELLBACK's fight, in the hermit's pool on the
// Slag Rivers (chapter 6's optional midboss). A huge, very rude old hermit crab in a shed scale, sitting in a
// pool of slag, who would like you to go away. Until now it borrowed the Dowager Crab's minuet ("The Dowager
// Will See You Now", crabBattleTheme.js); this is its own. Comic and grumpy, but a fight: minor, stamping,
// never cheery. All real recorded instruments, no words.
//
// THE GRUMBLE (the hook, 8 bars) is an old crab muttering: low, on a bassoon and a trombone together. One
// figure said over and over: a stamp, a breath, three quick notes up and a step back ("DUM, . da-da-DUM, .
// da dum"), on G, then up a fourth, then from the top as it loses patience; three stamps on A flat (the one
// dark borrowed chord, the flat second); and then
// THE NO: two low notes, E flat falling to D, by themselves. That half step is the ember lands' own (the end
// of the EMBER CELL, parts/chapter6.js, the ember going out); here it's a claw coming down. It ends the
// hook, breaks into the second tune, climbs in the build, and is the last thing before every loop.
//
// THE TICK is the area's heat ("Where the Ground Ticks", emberTheme.js: EMBER_TICK), the same seven notes on a
// dry piano, high over everything, flicking the same half step the NO stamps. It stops on the A flat bars.
// UNDER IT: hand drums, all real: a clay drum (deep note, slap, finger taps), a frame drum, a high tenor
// drum; the plucked basses and the tuba stamp long-short, short-long (a stomp, not an oom-pah).
// THE SHINE (D) is its second tune: the scale it is secretly vain about. C minor, an oboe preening with a
// little turn at the top of each phrase, a glock catching the light the second time. Every fourth bar the NO
// cuts in under it.
// NOT IN (E, the pivot, just past half way): it pulls into its scale. The drums stop; the tick, too loud; a
// heartbeat; the bassoon alone, muttering the hook at half speed. Then two bars of the NO, quicker and
// quicker (F), a beat of nothing, and
// THE TEMPER (G): gong and a deep hit, the hook on trumpets, violins and flute with the trombones under, an
// anvil on every bar; then again a whole step UP, in A minor. Its finale (shbNoVisitors, in
// src/battle/attacks/shellback.js) cuts the song and slams back in here: keep this section's name 'G'.
// HOME (H): straight back to G minor, as if nothing had happened: the bassoon by itself, the NO, round again.
//
// G minor; A flat (bII) the borrowed colour; D major to pull home; C minor for the shine; A minor for the
// temper's second half. 4/4 at 140, one step a 16th, 16 to the bar (a bar is 1.7 s). The intro plays once
// (2 bars); then it loops from A, 72 bars, about 2m03s:
//   intro   2 bars   0:00  the tick alone, the hand drum; THE NO
//   A       8 bars   0:03  THE GRUMBLE on bassoon and trombone, the stomp, hand drums
//   B       8 bars   0:17  THE GRUMBLE again: clarinet and violins on top, trumpets barking in the gaps
//   C       8 bars   0:31  MINE: brass fists, G minor against A flat; racing violins; THE NO
//   D      16 bars   0:45  THE SHINE: oboe (clarinet and glock the second time), C minor; the NO cutting in
//   E       6 bars   1:12  NOT IN: no drums; the tick, a heartbeat, the bassoon at half speed
//   F       2 bars   1:22  the NO, quicker and quicker; the last beat silent
//   G      16 bars   1:26  THE TEMPER: the hook on everything, then a step up in A minor
//   H       8 bars   1:53  home: the bassoon alone, the stomp, THE NO; back into A

const BAR = 16;
const SONG = 'shellbackBattle';
const tune = (text) => melody(text, 2);   // each token an 8th: 8 to a bar
const rest = (bars) => Array(bars * BAR).fill('.');
const t = (name, section, bars) => tightBars(SONG, name, section, bars, BAR);
const beat = (pattern, bars) => repeat(hits(pattern), bars);
const first = (bars, track) => [...track.slice(0, bars * BAR), ...rest(track.length / BAR - bars)];
const from = (bars, track) => [...rest(bars), ...track.slice(bars * BAR)];
// Stop dead for the last beat.
const stop = (track) => [...track.slice(0, track.length - 4), '.', '.', '.', '.'];
// `pattern` on the bars listed (counted from 0), nothing on the others.
const onBars = (bars, list, pattern) => Array.from({ length: bars }, (_, b) => (list.includes(b) ? pattern : rest(1))).flat();

// --- The tunes ---
// The grumble, a bar a line. The last bar is THE NO.
const GRUMBLE_BARS = [
  'G3 . G3/A3 Bb3 . A3 G3 .',
  'D3 - . D3 F#3 G3 - .',
  'C4 . C4/D4 Eb4 . D4 C4 .',
  'F#3 - . F#3 A3 D4 - .',
  'G4 . G4/F4 D4 . Bb3 G3 .',
  'Eb4 . Eb4/D4 Bb3 . G3 Eb3 .',
  'Ab3 Ab3 . Ab3 Ab3 . C4 Eb4',
  'D4 - . . Eb3 - D3 .',
];
const GRUMBLE = tune(GRUMBLE_BARS.join(' '));
const GRUMBLE_CHORDS = 'Gm Gm Cm D Gm Eb Ab D';
const GRUMBLE_UP = 'Am Am Dm E Am F Bb E';   // the same, a whole step up
// Half speed, for the pivot: its first three bars take six.
const GRUMBLE_SLOW = melody(GRUMBLE_BARS.slice(0, 3).join(' '), 4);

// THE NO, in the second half of a bar.
const NO = tune('. . . . Eb3 - D3 .');
const NO_IN_C = tune('. . . . Ab3 - G3 .');   // the same half step in C minor, under the shine

// MINE: fists, and the NO shouted on top.
const MINE = tune(`
  G4 - . . Bb4 - . .   | D5 D5 . D5 Eb5 - D5 .
  Ab4 - . . C5 - . .   | Eb5 Eb5 . Eb5 F5 - Eb5 .
  G4 - . . Bb4 - . .   | D5 D5 . D5 Eb5 - D5 .
  Ab4 . C5 . Eb5 . Ab5 - | F#5 - - - . . . .
`);
const MINE_CHORDS = 'Gm Gm Ab Ab Gm Gm Ab D';

// The shine: preening, a little turn at the top of each phrase.
const SHINE = tune(`
  G4 - C5 - Eb5 - D5/Eb5 D5   | C5 - - - . . G4 C5
  B4 - D5 - F5 - Eb5/F5 Eb5   | D5 - - - . . . .
  G4 - C5 - Eb5 - D5/Eb5 D5   | G5 - - - . . Eb5 C5
  B4 - D5 - F5 - Ab5 G5       | G5 - - - . . . .
  Ab5 - F5 - C5 - Ab4 C5      | F5 - - Eb5/F5 Eb5 - C5 -
  G5 - Eb5 - C5 - G4 C5       | Eb5 - - D5/Eb5 D5 - C5 -
  C5 - Eb5 - Ab5 - G5/Ab5 G5  | Eb5 - - - C5 - Eb5 -
  F#5 - - - A5 - - -          | D5 - - - - - . .
`);
const SHINE_CHORDS = 'Cm Cm G G Cm Cm G G Fm Fm Cm Cm Ab Ab D D';

// --- The tick: the area's seven notes over a home note, a bar long. It rests on the chords in `skip`,
// where its fifth would grind. ---
const tickOver = (chords, home, skip = []) => chords.split(/\s+/).filter(Boolean).flatMap((c) => (
  skip.includes(c) ? rest(1) : EMBER_TICK.map((s) => (typeof s === 'number' ? midi(home) + s : s))));

// --- Patterns, one bar of 16 steps ---
// The stomp: long-short, short-long, twice a bar.
const STOMP = [0, '-', '.', 7, 7, '.', 0, '.', 0, '-', '.', 7, 7, '.', 'third', '.'];
const STOMP_LOW = [0, '-', '-', '.', '.', '.', '.', '.', 0, '-', '-', '.', '.', '.', 7, '-'];
const HEAVE = [0, '.', '.', 0, 0, '.', 0, '.', 0, '.', '.', 0, 0, '.', 0, '.'];
const EIGHTHS = [0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.'];
const RUN = [0, 'third', 7, 12, 7, 'third', 0, 'third', 7, 12, 7, 'third', 0, 'third', 7, 12];
const PLUCK = [0, '.', 7, '.', 'tenth', '.', 12, '.', 7, '.', 'tenth', '.', 12, '.', 7, '.'];
// The trumpets barking in the grumble's gaps.
const BARK = ['.', '.', 7, '.', '.', '.', '.', '.', 12, '.', '.', '.', '.', '.', '.', '.'];
// Hand drums. The clay drum's notes are different hits: 60 deep, 63 a slap, 64 and 65 finger taps.
const CLAY = [60, '.', 64, 60, 63, 65, 64, '.', 60, '.', 64, 60, 63, 65, 64, 65];
const CLAY_TURN = [60, '.', 63, 60, '.', 63, 60, 63, 60, 63, 60, 63, 63, 63, 63, 63];
const CLAY_SOFT = ['.', '.', 64, '.', 63, '.', 64, 65, '.', '.', 64, '.', 63, 65, 64, '.'];
const clay = (bars) => Array.from({ length: bars }, (_, b) => ((b + 1) % 4 === 0 ? CLAY_TURN : CLAY)).flat();
const DOUM = 'x..x....x..x....';
const TEK = '....x.x.....x.x.';
const KICK = 'x.......x.......';
const SNARE = '....x.......x...';
const SNARE_TURN = '....x.......xxxx';
const TOMS = '......x.......xx';
const FISTS = 'x..x..x.........';
const ONE = 'x...............';
const snare = (bars) => Array.from({ length: bars }, (_, b) => hits((b + 1) % 8 === 0 ? SNARE_TURN : SNARE)).flat();

export const SHELLBACK_BATTLE_THEME = {
  title: 'Whatever It Is, No',
  bpm: 140,
  stepsPerBeat: 4,
  volume: 1.3,

  instruments: {
    // The grumble's two voices, and what sits on top of them later.
    bassoon: { sample: 'bassoon', volume: 0.6, attack: 0.02, release: 0.12, reverb: 0.3, pan: -0.1, humanize: { time: 0.008, volume: 0.1 } },
    bones: { ...ORCHESTRA.trombones, volume: 0.3 },
    trombones: { ...ORCHESTRA.trombones, volume: 0.5 },
    clarinet: { sample: 'clarinet', volume: 0.3, attack: 0.03, release: 0.2, reverb: 0.35, pan: 0.15 },
    oboe: { sample: 'oboe', volume: 0.34, attack: 0.03, release: 0.25, reverb: 0.4, pan: 0.1, humanize: { time: 0.006, volume: 0.1 } },
    flute: { sample: 'flute', volume: 0.2, attack: 0.03, release: 0.25, reverb: 0.4, pan: 0.2 },
    glock: { sample: 'glock', volume: 0.09, release: 0.4, reverb: 0.4, pan: 0.3 },
    violins: { ...ORCHESTRA.violins, volume: 0.3 },
    violinsLoud: { ...ORCHESTRA.violins, volume: 0.48 },
    race: { ...ORCHESTRA.race, volume: 0.2 },
    trumpets: { ...ORCHESTRA.trumpets, volume: 0.36 },
    bark: { ...ORCHESTRA.trumpets, volume: 0.22, release: 0.06 },
    horns: { ...ORCHESTRA.hornsSoft, volume: 0.3 },
    hornsHard: { ...ORCHESTRA.horns, volume: 0.44 },
    trumpetsLoud: { ...ORCHESTRA.trumpets, volume: 0.46 },
    tuba: { ...ORCHESTRA.tuba, volume: 0.42 },
    // The stomp.
    bassPizz: { sample: 'bassPizz', volume: 0.5, release: 0.2, reverb: 0.2, pan: -0.15 },
    pizz: { sample: 'violinsPizz', volume: 0.26, release: 0.2, reverb: 0.25, pan: 0.2 },
    pound: { ...ORCHESTRA.pound, volume: 0.3 },
    basses: { ...ORCHESTRA.basses, volume: 0.38 },
    lowTrem: { sample: 'cellosTrem', volume: 0.2, attack: 0.5, release: 0.6, reverb: 0.4, pan: -0.2 },
    violasTrem: { sample: 'violasTrem', volume: 0.18, attack: 0.5, release: 0.8, reverb: 0.4 },
    // The heat ticking: a dry piano, high.
    tick: { sample: 'grandPiano', volume: 0.13, ring: true, reverb: 0.25, pan: 0.3, humanize: { time: 0.003, volume: 0.15 } },
    tickLoud: { sample: 'grandPiano', volume: 0.22, ring: true, reverb: 0.35, pan: 0.3, humanize: { time: 0.003, volume: 0.15 } },
    // The hand drums, the anvil and the big ones.
    clay: { sample: 'clayDrum', volume: 0.42, ring: true, reverb: 0.25, pan: 0.15, humanize: { time: 0.004, volume: 0.2 } },
    doum: { sample: 'frameDrum', drum: 'sample', volume: 0.4, ring: true, reverb: 0.2, humanize: { time: 0.003, volume: 0.15 } },
    heartbeat: { sample: 'frameDrum', drum: 'sample', volume: 0.3, ring: true, reverb: 0.35, muffle: 900 },
    tek: { sample: 'tenorDrumHigh', drum: 'sample', volume: 0.22, ring: true, reverb: 0.2, pan: 0.2, humanize: { time: 0.003, volume: 0.25 } },
    toms: { sample: 'tom', drum: 'sample', volume: 0.34, ring: true, reverb: 0.25, pan: -0.15, humanize: { time: 0.004, volume: 0.2 } },
    kick: { sample: 'concertBassDrum', drum: 'sample', volume: 0.5, ring: true, reverb: 0.25 },
    snare: { ...ORCHESTRA.snare, volume: 0.28 },
    roll: { ...ORCHESTRA.roll, volume: 0.2 },
    anvil: { sample: 'anvil', drum: 'sample', volume: 0.16, ring: true, reverb: 0.35, pan: 0.15, humanize: { time: 0.003, volume: 0.15 } },
    timpani: { ...ORCHESTRA.timpani, volume: 0.48 },
    timpRoll: { ...ORCHESTRA.timpRoll, volume: 0.4, attack: 0.3 },
    crash: { ...ORCHESTRA.crash, volume: 0.3 },
    gong: { ...ORCHESTRA.gong, volume: 0.4 },
    impact: { ...ORCHESTRA.impact, volume: 0.58 },
  },

  sections: (() => {
    const TEMPER_CHORDS = `${GRUMBLE_CHORDS} ${GRUMBLE_UP}`;
    const both = (track) => [...track, ...transpose(track, 2)];
    const HOME_CHORDS = 'Gm Gm Cm D Gm Eb D D';

    return {
      // The tick alone, the hand drum; THE NO.
      intro: t('intro', {
        tickLoud: tickOver('Gm Gm', 'G5'),
        clay: [...CLAY_SOFT, ...CLAY_TURN],
        bones: [...rest(1), ...NO],
        tuba: [...rest(1), ...transpose(NO, -12)],
        timpani: [...rest(1), ...timp('D', ['.', '.', '.', '.', '.', '.', '.', '.', 0, '.', '.', '.', 0, '.', '.', '.'])],
      }, 2),

      // THE GRUMBLE: bassoon and trombone, the stomp, hand drums.
      A: t('A', {
        bassoon: GRUMBLE,
        bones: GRUMBLE,
        bassPizz: chordLine(GRUMBLE_CHORDS, STOMP, 2),
        tuba: chordLine(GRUMBLE_CHORDS, STOMP_LOW, 2),
        pound: chordLine(GRUMBLE_CHORDS, HEAVE, 2),
        tick: tickOver(GRUMBLE_CHORDS, 'G5', ['Ab']),
        clay: clay(8),
        doum: beat(DOUM, 8),
        tek: beat(TEK, 8),
        kick: beat(KICK, 8),
        crash: onBars(8, [0], hits(ONE)),
      }, 8),

      // Again: clarinet and violins on top, the trumpets barking in the gaps.
      B: t('B', {
        bassoon: GRUMBLE,
        bones: GRUMBLE,
        clarinet: transpose(GRUMBLE, 12),
        violins: transpose(GRUMBLE, 12),
        bark: first(7, chordLine(GRUMBLE_CHORDS, BARK, 4)),
        horns: sustained(GRUMBLE_CHORDS, BAR, 0, 3),
        bassPizz: chordLine(GRUMBLE_CHORDS, STOMP, 2),
        tuba: chordLine(GRUMBLE_CHORDS, STOMP_LOW, 2),
        pound: chordLine(GRUMBLE_CHORDS, HEAVE, 2),
        tick: tickOver(GRUMBLE_CHORDS, 'G5', ['Ab']),
        clay: clay(8),
        doum: beat(DOUM, 8),
        tek: beat(TEK, 8),
        kick: beat(KICK, 8),
        snare: snare(8),
        toms: onBars(8, [3, 7], hits(TOMS)),
        anvil: onBars(8, [0, 2, 4, 6], hits(ONE)),
      }, 8),

      // MINE: fists, G minor against A flat; THE NO.
      C: t('C', {
        trumpets: MINE,
        trombones: [...transpose(MINE, -12).slice(0, 7 * BAR), ...tune('D3 - - . Eb3 - D3 .')],
        horns: sustained(MINE_CHORDS, BAR, 0, 3),
        tuba: [...chordLine('Gm Gm Ab Ab Gm Gm Ab', STOMP_LOW, 2), ...tune('D2 - - . Eb2 - D2 .')],
        race: first(7, arpeggio(MINE_CHORDS, BAR, 4, RUN)),
        pound: first(7, chordLine(MINE_CHORDS, EIGHTHS, 2)),
        basses: first(7, chordLine(MINE_CHORDS, HEAVE, 2)),
        tick: tickOver(MINE_CHORDS, 'G5', ['Ab']),
        timpani: timp(MINE_CHORDS, T_POUND),
        clay: clay(8),
        doum: beat(DOUM, 8),
        tek: beat(TEK, 8),
        kick: beat(KICK, 8),
        snare: snare(8),
        toms: onBars(8, [0, 2, 4], hits(FISTS)),
        impact: onBars(8, [0], hits(ONE)),
        crash: onBars(8, [0, 4], hits(ONE)),
      }, 8),

      // THE SHINE: the oboe preening in C minor; the NO cutting in every fourth bar.
      D: t('D', {
        oboe: SHINE,
        clarinet: from(8, transpose(SHINE, -12)),
        glock: from(8, transpose(SHINE, 12)),
        pizz: chordLine(SHINE_CHORDS, PLUCK, 4),
        bassPizz: chordLine(SHINE_CHORDS, STOMP, 2),
        pound: from(8, chordLine(SHINE_CHORDS, HEAVE, 2)),
        lowTrem: sustained(SHINE_CHORDS, BAR, 0, 2),
        bones: onBars(16, [3, 7], NO_IN_C),
        tuba: onBars(16, [3, 7], transpose(NO_IN_C, -12)),
        timpani: onBars(16, [3, 7], timp('G', ['.', '.', '.', '.', '.', '.', '.', '.', 0, '.', '.', '.', 0, '.', '.', '.'])),
        tick: tickOver(SHINE_CHORDS, 'G5', ['Fm', 'Ab']),
        clay: [...repeat(CLAY_SOFT, 8), ...clay(8)],
        doum: beat(DOUM, 16),
        tek: beat(TEK, 16),
        kick: from(8, beat(KICK, 16)),
      }, 16),

      // NOT IN: the drums stop. The tick, a heartbeat, the bassoon at half speed.
      E: t('E', {
        bassoon: GRUMBLE_SLOW,
        tickLoud: tickOver('Gm Gm Gm Gm Cm Cm', 'G5'),
        heartbeat: beat('x..x............', 6),
        violasTrem: sustained('Gm Gm Gm Gm Cm Cm', BAR, 0, 3),
        lowTrem: sustained('Gm Gm Gm Gm Cm Cm', BAR, 0, 2),
        gong: onBars(6, [0], hits(ONE)),
      }, 6),

      // The NO, quicker and quicker; the last beat is silent.
      F: t('F', Object.fromEntries(Object.entries({
        trombones: tune('Eb3 - D3 - Eb3 - D3 - | Eb3 D3 Eb3 D3 Eb3 D3 Eb3 D3'),
        tuba: tune('Eb2 - D2 - Eb2 - D2 - | Eb2 D2 Eb2 D2 Eb2 D2 Eb2 D2'),
        trumpets: [...rest(1), ...tune('Eb4 D4 Eb4 D4 Eb4 D4 Eb4 D4')],
        horns: sustained('D D', BAR, 0, 3),
        race: arpeggio('D D', BAR, 4, RUN),
        timpRoll: held(50, 2 * BAR),
        roll: [...hits('x.x.x.x.x.x.x.x.'), ...hits('xxxxxxxxxxxxxxxx')],
        clay: [...CLAY, ...CLAY_TURN],
        kick: beat('x...x...x...x...', 2),
      }).map(([name, track]) => [name, stop(track)])), 2),

      // THE TEMPER: the hook on everything; then a whole step up, in A minor. Its finale starts the song
      // here (shbNoVisitors).
      G: t('G', {
        trumpetsLoud: both(transpose(GRUMBLE, 12)),
        violinsLoud: both(transpose(GRUMBLE, 12)),
        flute: both(transpose(GRUMBLE, 24)),
        trombones: both(GRUMBLE),
        hornsHard: sustained(TEMPER_CHORDS, BAR, 0, 3),
        tuba: chordLine(TEMPER_CHORDS, STOMP_LOW, 2),
        basses: chordLine(TEMPER_CHORDS, HEAVE, 2),
        pound: chordLine(TEMPER_CHORDS, EIGHTHS, 3),
        tick: [...tickOver(GRUMBLE_CHORDS, 'G5', ['Ab']), ...tickOver(GRUMBLE_UP, 'A5', ['Bb'])],
        timpani: timp(TEMPER_CHORDS, T_POUND),
        clay: clay(16),
        doum: beat(DOUM, 16),
        tek: beat(TEK, 16),
        kick: beat(KICK, 16),
        snare: snare(16),
        toms: onBars(16, [3, 7, 11, 15], hits(TOMS)),
        anvil: beat(ONE, 16),
        impact: onBars(16, [0, 8], hits(ONE)),
        gong: onBars(16, [0], hits(ONE)),
        crash: onBars(16, [0, 4, 8, 12], hits(ONE)),
      }, 16),

      // Home, as if nothing had happened: the bassoon alone, the stomp, THE NO.
      H: t('H', {
        bassoon: [...GRUMBLE.slice(0, 6 * BAR), ...tune('D3 - . D3 F#3 A3 - .'), ...NO],
        bones: [...rest(7), ...NO],
        tuba: [...rest(7), ...transpose(NO, -12)],
        bassPizz: chordLine(HOME_CHORDS, STOMP, 2),
        lowTrem: from(6, sustained(HOME_CHORDS, BAR, 0, 2)),
        tick: tickOver(HOME_CHORDS, 'G5'),
        clay: [...repeat(CLAY_SOFT, 4), ...repeat(CLAY, 3), ...CLAY_TURN],
        doum: beat(DOUM, 8),
        tek: from(4, beat(TEK, 8)),
        timpani: [...rest(7), ...timp('D', ['.', '.', '.', '.', '.', '.', '.', '.', 0, '.', '.', '.', 0, '.', '.', '.'])],
      }, 8),
    };
  })(),

  order: ['intro', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
  loopFrom: 1,
};
