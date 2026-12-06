import { melody, midi, transpose } from '../../audio/notation.js';
import { starFall } from './parts/starGuardians.js';
import { SAMPLE_SETS } from '../../audio/sampleSets.js';

// "I'm Winning" (draft, 2 Dec 2026): the fight with HIGHFLYER, chapter 6's
// star guardian. A whole new song; the one before it ("Don't Let Go") is in
// notes/music-backup-2026-12-02/.
//
// Midge, a little mouse girl in Hearth, had a kite her gran-gran made her,
// with a face Midge painted on it herself. Last summer she flew it too near
// the glass spire and the hot wind took it out of her paws. "Stay up there!
// I'll come and get you!" It came down in the Glass Hollow, where a shard of
// the fallen star lay, and wished on it: let me stay up till she comes. So it
// won't come down. Down means the game's over, and it's WINNING.
//
// So the song is a small child on a sugar rush with a rock band behind it: a
// fast skipping shuffle (four beats of three), loud guitars, a real kit, a
// bass that never stops, and brass shouting the tune. The kite is the
// OCARINA (a child's toy pipe) and the lead guitar: cheeky, showing off,
// "Look! Watch me! Higher!". Not cheery: it is in the minor, it can't stop,
// and every section is a step higher than the last because it daren't look
// down. When the panic comes the same tune is turned upside down.
//
// THE TUNES (all the kite's own):
//   THE HOOK ("Look at me!"): three notes skipping up (C, E flat, G), twice;
//     then "higher, higher, higher": three pairs of notes, each pair a step
//     above the last, three pairs across the bar's four beats so the bar
//     seems to trip over itself; then the top, on the one bright chord in
//     the song (F major, with its A natural: the lift). Eight bars, and the
//     BASS CLIMBS under all of it, a step a bar (C, E flat, F, G, A flat,
//     B flat, C). It is winning.
//   WATCH ME (the tricks): a loop-the-loop on the clarinet and lead guitar
//     with the band nearly gone, then the whole band answers "ta-da!" in
//     three big pairs. F minor, then the same a step higher.
//   THE HIGH WIND: a heavy riff down low (guitar, trombones, cellos, bass in
//     one line) that gallops, with one long call on the trumpets and violins
//     held over it. A minor, sliding flat to F minor and G minor.
//   THE HOOK, FALLING (the panic): the hook upside down. The three notes
//     skip DOWN, the pairs step down, and the bass goes down a step a bar
//     to the ground (C, B flat, A flat, G, F, E flat, D flat). The bright
//     F major is gone; D flat, the dark chord a half step over home, is
//     there instead.
//
// THE STAR'S OWN SECTION ('starfall'): the one place in the song the Falling
// Star is heard (parts/starGuardians.js: the high note, down a fifth, a half
// step's slip, down to land). Everything stops: no drums, no bass, no
// guitars. A harp plays the star once, alone, slowly. Then the ocarina takes
// it as a tune, three times, each a step higher (on A flat, on B flat, on C),
// each one answered by three small notes going up, with the harp under it
// two notes a bar; the third time the chord under it is C MAJOR, the only
// time the song's home note is ever in the sun. Then the harp and a clarinet
// take the star's tune and the ocarina sings a slow line over the top. It is
// the kite remembering whose kite it is. Twenty bars, 28 seconds; the last
// two a held breath before the panic. The star is nowhere else in the song,
// and the song's keys are the kite's, not the star's.
//
// C minor at home; F minor, G minor, A minor, B minor, C sharp minor on the
// way up; A flat and C major in the star's section; D minor and D major for
// the finale. Real recordings throughout: an electric lead guitar, distorted
// rhythm guitars (ringing and palm-muted), an electric bass, a rock drum
// kit, trumpets, horns, trombones, tuba, violins (bowed, short and
// tremolo), violas, cellos, ocarina, clarinet, piccolo, harp, bowed
// vibraphone, a deep bass drum, a cymbal swell and the wind.
//
// Four dotted beats a bar at 172 beats a minute (12/8), one step a 16th: a
// bar is 24 steps, 1.4 s. The intro plays once (5.6 s); then it loops from
// 'lookatme', 108 bars, 2m31s. 'higher' is the finale's own music, kept out
// of the loop (a coda) so it is never heard before the finale.
//
//   section     bars  time          what happens
//   launch      4     (once, 5.6s)  a gust; one guitar galloping on C; the
//                                   ocarina tries the three notes; bass and
//                                   drums pile in; a roll
//   lookatme    16    0:00-0:22     PHASE 1. THE HOOK, twice: guitar and
//                                   trumpets, the ocarina on top; the second
//                                   time everyone, violins racing
//   watchme     16    0:22-0:45     WATCH ME: loop-the-loop (clarinet, lead
//                                   guitar, the band nearly gone), the band
//                                   answers "ta-da!"; F minor, then G minor
//   highwind    16    0:45-1:07     PHASE 2. THE HIGH WIND: the low riff
//                                   galloping, the long call over it; A
//                                   minor, F minor, G minor
//   climbing    16    1:07-1:29     "HIGHER!": the hook's first half in B
//                                   minor, then C sharp minor, then only its
//                                   first two bars (E flat minor, F minor),
//                                   then the pairs alone climbing over a held
//                                   G; the band is blown away and one ocarina
//                                   note is left hanging
//   starfall    20    1:29-1:57     THE STAR'S OWN SECTION, CALM (above)
//   dontletgo   24    1:57-2:31     PHASE 3. THE HOOK, FALLING, the kick
//                                   drum running; then it loses height (the
//                                   falling hook in B flat minor, A flat
//                                   minor, F sharp minor: lower each time),
//                                   claws back up a scale (2:17), and the
//                                   real hook comes home in C minor (2:19)
//                                   and thins out to the one guitar it
//                                   started with
//   higher      16    (22.3s)       THE FINALE (HIGHER THAN EVER), a coda:
//                                   the whole hook a step higher than it
//                                   has ever been (D minor), everything
//                                   playing, both kick drums; the pairs
//                                   climbing over a bass that climbs in half
//                                   steps; D MAJOR at the top; stops dead
//
// Its fight starts a section for each phase (`musicFrom` in
// src/data/enemies/highflyer.js): the song's own start for phase 1,
// 'highwind' for phase 2, 'dontletgo' for phase 3. The finale
// (src/battle/attacks/highflyerFinale.js) plays 'higher' twice over (it is
// 22.3 s and stops dead, which the finale's timing is built on: keep it 16
// bars at this speed), then 'starfall' once the string has parted. Each
// section opens on a bar's ONE.

const SONG = "I'm Winning";
const BAR = 24;                           // steps in a bar: 12 eighths
const rest = (n) => Array(n).fill('.');
const hold = (note, steps) => [typeof note === 'number' ? note : midi(note), ...Array(Math.max(0, steps - 1)).fill('-')];
// A tune written an 8th a token (12 a bar) or a dotted crotchet a token (4 a
// bar); `bars` is how long it must come out.
const line = (name, bars, text, per = 2) => {
  const out = melody(text, per);
  if (out.length !== bars * BAR) throw new Error(`${SONG}: ${name} is ${out.length} steps, not ${bars * BAR}`);
  return out;
};
const slow = (name, bars, text) => line(name, bars, text, 6);
const at = (n) => (n - 1) * BAR;          // where bar n (from 1) starts

// --- chords ---
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pcOf = (name) => {
  const m = name.match(/^([A-G])([#b]?)/);
  return (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
};
// 'Cm', 'G7', 'E/G#', 'F#m' -> { root, third, fifth, bass } (pitch classes)
function chordOf(symbol) {
  const m = symbol.match(/^([A-G][#b]?)(m|dim)?(7)?(?:\/([A-G][#b]?))?$/);
  if (!m) throw new Error(`${SONG}: can't read the chord '${symbol}'`);
  const root = pcOf(m[1]);
  return { root, third: (root + (m[2] ? 3 : 4)) % 12, fifth: (root + (m[2] === 'dim' ? 6 : 7)) % 12, bass: m[4] ? pcOf(m[4]) : root };
}
// The lowest note of pitch class `pc` at or above `lo`.
const near = (pc, lo) => lo + (((pc - lo) % 12) + 12) % 12;

// --- the score: a section is built by laying parts on silent tracks ---
function score(name, bars) {
  const length = bars * BAR;
  const tracks = {};
  const api = {
    length,
    put(track, from, steps) {
      if (from < 0 || from + steps.length > length) throw new Error(`${SONG} ${name}: '${track}' at step ${from} (${steps.length} steps) doesn't fit in ${length}`);
      const t = (tracks[track] ??= rest(length));
      steps.forEach((x, i) => { if (x !== '.') t[from + i] = x; });
      return api;
    },
    // One tune on several players: { track: semitones up or down }.
    voices(from, steps, players) {
      for (const [track, shift] of Object.entries(players)) api.put(track, from, transpose(steps, shift));
      return api;
    },
    done: () => tracks,
  };
  return api;
}

// ------------------------------------------------------------ the drums
// A real rock kit, one piece a note (sampleSets.js: rockKit).
const KIT = { kick: 60, snare: 61, rim: 62, ghost: 63, tomHi: 64, tomMid: 65, tomLo: 66, tomFloor: 67, hat: 68, hatOpen: 71, crash: 72, china: 73, ride: 74, bell: 75, crash2: 76 };
const hit = (s, piece, ...steps) => { for (const p of steps) if (p >= 0 && p < s.length) s.put(piece, p, [KIT[piece]]); };
// One bar each, an 8th a letter (a list: the bars take turns):
//   shuffle  the skipping beat: bass drum on one and three and the 8th
//            before each, snare on two and four, the hi-hat long-short
//   drive    the same with the hi-hat on every 8th and ghost notes
//   gallop   the bass drum galloping (long-short), the ride's bell on the beats
//   double   both bass drums, every 8th; the china cymbal on the beats
//   light    nearly gone: bass drum on one and three, a rimshot, the hi-hat
//   tada     the band's answer: three pairs across the bar, then toms
const GROOVES = {
  shuffle: [{ kick: 'x....xx....x', snare: '...x.....x..', hat: 'x.xx.xx.xx.x' }, { kick: 'x....xx..x.x', snare: '...x.....x..', hat: 'x.xx.xx.xx.x', ghost: '.....x......' }],
  drive: [{ kick: 'x....xx....x', snare: '...x.....x..', hat: 'xxxxxxxxxxx.', hatOpen: '...........x', ghost: '....x.......' }, { kick: 'x....xx..x.x', snare: '...x.....x..', hat: 'xxxxxxxxxxxx', ghost: '....x.....x.' }],
  gallop: [{ kick: 'x.xx.xx.xx.x', snare: '...x.....x..', bell: 'x..x..x..x..', hat: '.xx.xx.xx.xx' }, { kick: 'x.xx.xx.xx.x', snare: '...x.....x.x', bell: 'x..x..x..x..', hat: '.xx.xx.xx.xx' }],
  double: [{ kick: 'xxxxxxxxxxxx', snare: '...x.....x..', china: 'x..x..x..x..', hat: '.xx.xx.xx.xx' }],
  light: [{ kick: 'x.....x.....', rim: '...x.....x..', hat: 'x.xx.xx.xx.x' }],
  tada: [{ kick: 'x...x...x...', snare: '..x...x.....', china: 'x.......x...', tomMid: '..........x.', tomFloor: '...........x' }],
};
// `cut`: steps left empty at the end (for a fill).
function groove(s, from, bars, mode, cut = 0) {
  const end = from + bars * BAR - cut;
  for (let b = 0; b < bars; b++) {
    const bar = GROOVES[mode][b % GROOVES[mode].length];
    for (const [piece, letters] of Object.entries(bar)) {
      [...letters].forEach((ch, k) => { const p = from + b * BAR + 2 * k; if (ch === 'x' && p < end) hit(s, piece, p); });
    }
  }
}
// A fill over the last half bar before `to`: the snare in 16ths, then down the toms.
function fill(s, to) {
  const p = to - 12;
  hit(s, 'snare', p, p + 1, p + 2, p + 3, p + 4, p + 5);
  hit(s, 'tomHi', p + 6, p + 7);
  hit(s, 'tomMid', p + 8, p + 9);
  hit(s, 'tomLo', p + 10);
  hit(s, 'tomFloor', p + 11);
  hit(s, 'kick', p, p + 6);
}
// A roll of `steps` 16ths up to `to`: soft strokes, then the full snare.
function roll(s, to, steps) {
  for (let k = 0; k < steps; k++) hit(s, k < steps / 2 ? 'ghost' : 'snare', to - steps + k);
  for (let k = 0; k < steps; k += 6) hit(s, 'kick', to - steps + k);
}
// The big hit on a section's ONE.
const slam = (s, p = 0) => { hit(s, 'crash', p); hit(s, 'crash2', p); s.put('impact', p, ['x']); };
// The cymbal swell is loudest 3.18 s in (sampleSets.js): 55 steps here.
const swellInto = (s, step) => s.put('swell', step - 55, hold(60, 55));
// The wind: windGust 60-67 are eight real gusts, small to big.
const gust = (s, step, n, track = 'wind') => s.put(track, step, [n]);

// ------------------------------------------------------------- the band
// Chord by chord, a bar each ('Bb,C' is two chords sharing a bar):
//   bass    the electric bass. 'drive': every 8th, popping up the octave at
//           the end of each half bar and stepping onto the next chord's
//           note; 'gallop': long-short; 'beats': one short note a beat;
//           'hold': one long note
//   gtr     the rhythm guitars. 'push': a ringing chord on ONE and another
//           pushed in an 8th early before three, the muted guitar chugging
//           every 8th under them; 'gallop': one ringing chord, the muted
//           guitar galloping; 'chug': the muted guitar galloping alone;
//           'tada': five short chords, three pairs across the bar; 'hold':
//           one ringing chord
//   brass   tuba and trombones on the bass note: 'hits' (with the guitar's
//           push) or 'hold'
//   horns   horns holding the root and fifth
//   race    short-bowed violins racing up and down the chord in 8ths
//   pad     violas and violins holding the third and fifth ('soft': far off)
function band(s, from, text, o = {}) {
  const segs = [];
  text.trim().split(/\s+/).forEach((token) => {
    const parts = token.split(',');
    parts.forEach((part) => segs.push({ c: chordOf(part), len: BAR / parts.length }));
  });
  let p = from;
  segs.forEach(({ c, len }, i) => {
    const next = segs[i + 1]?.c ?? (o.then ? chordOf(o.then) : c);
    const n8 = len / 2;
    // a note `l8` eighths long, `k8` eighths into this chord
    const lay = (track, k8, n, l8) => s.put(track, p + 2 * k8, hold(n, Math.max(1, Math.round(2 * Math.min(l8, n8 - k8)))));
    const r = near(c.bass, 28);
    if (o.bass === 'drive') {
      const nr = near(next.bass, 28);
      for (let k = 0; k < n8; k++) {
        let n = k % 6 === 5 ? r + 12 : r;
        if (k === n8 - 1 && nr !== r) n = nr > r ? nr - 1 : nr + 1;
        lay('bass', k, n, 1);
      }
    }
    if (o.bass === 'gallop') for (let k = 0; k < n8; k++) if (k % 3 !== 1) lay('bass', k, r, k % 3 === 0 ? 1.5 : 1);
    if (o.bass === 'beats') for (let k = 0; k < n8; k += 3) lay('bass', k, r, 1);
    if (o.bass === 'hold') lay('bass', 0, r, n8);
    const g = near(c.bass, 36);
    if (o.gtr === 'push') {
      if (n8 === 12) { lay('power', 0, g, 5); lay('power', 5, g, 7); } else lay('power', 0, g, n8);
      for (let k = 0; k < n8; k++) lay('chug', k, g, 1);
    }
    if (o.gtr === 'gallop') { lay('power', 0, g, n8); for (let k = 0; k < n8; k++) if (k % 3 !== 1) lay('chug', k, g, 1); }
    if (o.gtr === 'chug') for (let k = 0; k < n8; k++) if (k % 3 !== 1) lay('chug', k, g, 1);
    if (o.gtr === 'tada') { for (const k of [0, 2, 4, 6]) lay('power', k, g, 1.5); lay('power', 8, g, 4); for (const k of [0, 2, 4, 6, 8]) lay('chug', k, g, 1); }
    if (o.gtr === 'hold') lay('power', 0, g, n8);
    if (o.brass === 'hits') {
      for (const [k, l] of n8 === 12 ? [[0, 4], [5, 5]] : [[0, 4]]) { lay('tuba', k, near(c.bass, 29), l); lay('tbn', k, near(c.bass, 41), l); }
    }
    if (o.brass === 'hold') { lay('tuba', 0, near(c.bass, 29), n8); lay('tbn', 0, near(c.bass, 41), n8); }
    if (o.horns) { lay('hornLo', 0, near(c.root, 41), n8); lay('hornHi', 0, near(c.fifth, 48), n8); }
    if (o.race) {
      const b = near(c.root, 62);
      const ladder = [b, near(c.third, b), near(c.fifth, b), b + 12];
      for (let k = 0; k < n8; k++) lay('race', k, ladder[[0, 1, 2, 3, 2, 1][k % 6]], 0.5);
    }
    if (o.pad) {
      const soft = o.pad === 'soft';
      lay(soft ? 'softLo' : 'padLo', 0, near(c.third, 55), n8);
      lay(soft ? 'softHi' : 'padHi', 0, near(c.fifth, 62), n8);
    }
    p += len;
  });
  return s;
}

// --------------------------------------------------------------- the tunes
// THE HOOK ("Look at me!"), in C minor. Its chords: Cm Eb F Gm Ab Bb Cm Bb.
const HOOK = line('the hook', 8, `
  C5 - Eb5 G5 - Eb5   C5 - Eb5 G5 - -
  Eb5 - G5 - F5 -     Ab5 - G5 - Bb5 -
  C6 - - A5 - F5      A5 - C6 A5 - F5
  G5 - - - - -        - - - . . .
  Eb5 - Ab5 C6 - Ab5  Eb5 - Ab5 C6 - -
  F5 - Bb5 - G5 -     C6 - Bb5 - D6 -
  C6 - - - - -        Bb5 G5 Eb5 C5 Eb5 G5
  Bb5 - - F5 - D5     F5 - - . . .
`);
const HOOK_CHORDS = 'Cm Eb F Gm Ab Bb Cm Bb';
// The low answer in the gap in its fourth bar (three notes going up).
const ANSWER = line('the answer', 1, '. . . . . . G3 - Bb3 D4 - -');
// THE HOOK, FALLING (the panic). Its chords: Cm Bb Ab G Fm Eb Db G.
const FALLING = line('the hook, falling', 8, `
  C6 - G5 Eb5 - G5    C6 - G5 Eb5 - -
  D6 - Bb5 - C6 -     Ab5 - Bb5 - G5 -
  C6 - - Ab5 - Eb5    Ab5 - C6 Ab5 - Eb5
  G5 - - - - -        - - - . . .
  C6 - Ab5 F5 - Ab5   C6 - Ab5 F5 - -
  Bb5 - G5 - Ab5 -    F5 - G5 - Eb5 -
  F5 - - - Ab5 -      Db6 - - Ab5 - F5
  G5 - - D5 - B4      D5 - - . . .
`);
const FALLING_CHORDS = 'Cm Bb Ab G Fm Eb Db G';
const ANSWER_DOWN = line('the answer, falling', 1, '. . . . . . D4 - B3 G3 - -');
// Three pairs going up over G (the run-in to the hook).
const RUN_IN = line('the run-in', 1, 'G4 - B4 - B4 - D5 - D5 - G5 -');

// Who plays a tune: the lead guitar and trumpets an octave under the
// written line, violins and the ocarina on it, the piccolo an octave over.
const SMALL = { lead: -12, tpt: -12, oca: 0 };
const BIG = { lead: -12, tpt: -12, vln: 0, oca: 0 };
const HUGE = { lead: -12, tpt: -12, vln: 0, oca: 0, picc: 12, hornTune: -24 };
// The finale only: no ocarina (it is past the top of it), and a second row
// of trumpets on the written line.
const TOP = { lead: -12, tpt: -12, tptHi: 0, vln: 0, picc: 12, hornTune: -24 };

// ------------------------------------------------------- launch (intro)
const launch = (() => {
  const s = score('launch', 4);
  gust(s, 0, 64);
  // 1-2: one guitar galloping on C; the ocarina tries the three notes
  band(s, 0, 'Cm Cm', { gtr: 'chug' });
  s.put('oca', at(2), line('the try', 1, 'C5 - Eb5 G5 - - . . . . . .'));
  groove(s, at(2), 1, 'light');
  // 3: bass and drums pile in; the lead guitar tries it too, and overshoots
  band(s, at(3), 'Cm', { gtr: 'gallop', bass: 'gallop' });
  s.put('oca', at(3), line('the try', 1, 'C5 - Eb5 G5 - - . . . . . .'));
  s.put('lead', at(3), line('the overshoot', 1, '. . . . . . C4 - Eb4 G4 - Bb4'));
  groove(s, at(3), 1, 'gallop');
  hit(s, 'crash', at(3));
  // 4: over G, three pairs going up, and a roll
  band(s, at(4), 'G', { gtr: 'tada', bass: 'gallop', brass: 'hold' });
  s.voices(at(4), RUN_IN, { lead: 0, tpt: 0, hornTune: -12 });
  roll(s, 4 * BAR, 24);
  hit(s, 'china', at(4));
  swellInto(s, 4 * BAR);
  return s.done();
})();

// -------------------------------------------- lookatme (phase 1, the hook)
const lookatme = (() => {
  const s = score('lookatme', 16);
  // 1-8: THE HOOK: lead guitar and trumpets, the ocarina on top; the bass
  // climbing a step a bar; the skipping beat
  s.voices(0, HOOK, SMALL);
  s.voices(at(4), ANSWER, { tbn: 0, hornTune: -12 });
  band(s, 0, HOOK_CHORDS, { bass: 'drive', gtr: 'push', then: 'Cm' });
  groove(s, 0, 8, 'shuffle', 12);
  fill(s, at(9));
  slam(s);
  hit(s, 'crash', at(5));
  gust(s, 0, 63);
  // 9-16: everyone: violins on the tune, more violins racing under it, the
  // horns and low brass in; it ends on C with the seventh in it, to tip
  // into F minor
  const again = [...HOOK.slice(0, 6 * BAR), ...line('the hook, tipping over', 2, `
    C6 - - - - -   - - - Bb5 - G5
    E5 - G5 Bb5 - G5   C6 - - - - -
  `)];
  s.voices(at(9), again, BIG);
  s.voices(at(12), ANSWER, { tbn: 0, hornTune: -12 });
  band(s, at(9), 'Cm Eb F Gm Ab Bb Cm C7', { bass: 'drive', gtr: 'push', brass: 'hits', horns: true, race: true, then: 'Fm' });
  groove(s, at(9), 8, 'drive', 12);
  fill(s, at(17));
  slam(s, at(9));
  hit(s, 'crash', at(11), at(13), at(15));
  return s.done();
})();

// ------------------------------------------------- watchme (the tricks)
// Eight bars in F minor: a loop-the-loop (two bars, the band nearly gone),
// the band's answer (two bars, three pairs: "ta-da!"); and again, the loop
// going over the top. Then all eight a step higher, in G minor.
const TRICK = line('the loop-the-loop', 8, `
  C5 F5 Ab5 C6 Ab5 F5   C5 F5 Ab5 C6 Bb5 Ab5
  G5 - F5 - Eb5 -       F5 - - . . .
  . . . . . .           . . . . . .
  . . . . . .           . . . . . .
  C5 F5 Ab5 C6 Ab5 F5   Ab5 C6 Db6 C6 Ab5 F5
  G5 - F5 - Eb5 -       C5 - - . . .
  . . . . . .           . . . . . .
  . . . . . .           . . . . . .
`);
const TADA = line('the answer', 8, `
  . . . . . .           . . . . . .
  . . . . . .           . . . . . .
  Db5 - F5 - Db5 -      F5 - Ab5 - - -
  Eb5 - G5 - Eb5 -      G5 - Bb5 - - -
  . . . . . .           . . . . . .
  . . . . . .           . . . . . .
  Db5 - F5 - Db5 -      F5 - Ab5 - - -
  D5 - F#5 - D5 -       F#5 - A5 - - -
`);
const watchme = (() => {
  const s = score('watchme', 16);
  [[0, 0, 'Fm Fm', 'Db Eb', 'Fm Fm', 'Db D'], [8, 2, 'Gm Gm', 'Eb F', 'Gm Gm', 'Eb E']].forEach(([bar, shift, c1, a1, c2, a2]) => {
    const p = bar * BAR;
    s.voices(p, transpose(TRICK, shift), { lead: -12, clar: 0, picc: 12 });
    s.voices(p, transpose(TADA, shift), { tpt: -12, vln: 0, oca: 0, hornTune: -24 });
    [[0, c1, a1], [4, c2, a2]].forEach(([b, call, answer], half) => {
      const q = p + b * BAR;
      band(s, q, call, { bass: 'beats', gtr: 'chug' });
      groove(s, q, 2, 'light');
      band(s, q + 2 * BAR, answer, { bass: 'gallop', gtr: 'tada', brass: 'hold', race: bar > 0 });
      groove(s, q + 2 * BAR, 2, 'tada');
      hit(s, 'crash', q + 2 * BAR, q + 3 * BAR);
      if (half) hit(s, 'crash2', q);
    });
  });
  slam(s);
  slam(s, at(9));
  gust(s, at(9), 65);
  roll(s, 16 * BAR, 8);
  return s.done();
})();

// ------------------------------------------------- highwind (phase 2)
// The riff, two bars, written in A minor (guitar, trombones and cellos at
// this pitch, the bass an octave under).
const RIFF_A = line('the riff', 1, 'A2 A2 . A2 C3 .   D3 D3 . E3 G3 .');
const RIFF_B = line('the riff', 1, 'A3 . G3 E3 . D3   C3 . D3 E3 . .');
const highwind = (() => {
  const s = score('highwind', 16);
  const riff2 = (shift) => transpose([...RIFF_A, ...RIFF_B], shift);
  const riff = [
    ...riff2(0), ...riff2(0), ...riff2(-4), ...riff2(-2),
    ...riff2(0), ...riff2(0), ...riff2(-4), ...transpose(RIFF_A, -2),
    ...line('the riff, on E', 1, 'E3 . E3 E3 . E3   E3 E3 E3 E3 E3 E3'),
  ];
  s.voices(0, riff, { riff: 0, riffTb: 0, riffVc: 0, bass: -12 });
  // the long call over it
  const call = slow('the long call', 16, `
    E5 - - -    - - A5 B5    C6 - - -    B5 - G5 E5
    Ab5 - - -   - - C6 Ab5   Bb5 - - -   G5 - D5 -
    E5 - - -    - - A5 B5    C6 - - -    D6 - C6 B5
    C6 - - -    Ab5 - F5 Ab5 Bb5 - - D6  B5 - - -
  `);
  s.voices(0, call, { tpt: -12, vln: 0 });
  s.voices(at(9), call.slice(8 * BAR), { oca: 0, picc: 12 });
  const chords = 'Am Am Am Am Fm Fm Gm Gm Am Am Am Am Fm Fm Gm E';
  band(s, 0, chords, { gtr: 'hold', horns: true });
  band(s, at(9), 'Am Am Am Am Fm Fm Gm E', { race: true });
  groove(s, 0, 16, 'gallop', 12);
  fill(s, 16 * BAR);
  slam(s);
  slam(s, at(9));
  hit(s, 'china', at(5), at(7), at(13), at(15));
  gust(s, 0, 67, 'windBig');
  gust(s, at(5), 65, 'windBig');
  gust(s, at(9), 66, 'windBig');
  gust(s, at(13), 67, 'windBig');
  return s.done();
})();

// ------------------------------------------------ climbing ("Higher!")
const climbing = (() => {
  const s = score('climbing', 16);
  const half = HOOK.slice(0, 4 * BAR);
  const two = HOOK.slice(0, 2 * BAR);
  // 1-4: the hook's first half in B minor; 5-8: in C sharp minor
  s.voices(0, transpose(half, -1), BIG);
  s.voices(at(4), transpose(ANSWER, -1), { tbn: 0, hornTune: -12 });
  band(s, 0, 'Bm D E F#m', { bass: 'drive', gtr: 'push', brass: 'hits', then: 'C#m' });
  s.voices(at(5), transpose(half, 1), BIG);
  s.voices(at(8), transpose(ANSWER, 1), { tbn: 0, hornTune: -12 });
  band(s, at(5), 'C#m E F# G#m', { bass: 'drive', gtr: 'push', brass: 'hits', horns: true, race: true, then: 'Ebm' });
  // 9-12: only its first two bars now: E flat minor, F minor
  s.voices(at(9), transpose(two, 3), { ...BIG, picc: 12 });
  s.voices(at(11), transpose(two, 5), { ...BIG, picc: 12 });
  band(s, at(9), 'Ebm Gb Fm Ab', { bass: 'drive', gtr: 'push', brass: 'hits', horns: true, race: true, then: 'G' });
  groove(s, 0, 8, 'drive');
  groove(s, at(9), 4, 'double');
  slam(s);
  slam(s, at(5));
  slam(s, at(9));
  hit(s, 'crash', at(11));
  // 13-15: the pairs alone, climbing over a held G; the top note held
  s.voices(at(13), line('the pairs, climbing', 3, `
    D5 - F5 - Eb5 -   G5 - F5 - Ab5 -
    G5 - B5 - Ab5 -   C6 - B5 - D6 -
    D6 - - - - -      - - - - - -
  `), { ...BIG, picc: 12 });
  band(s, at(13), 'G G G', { bass: 'drive', gtr: 'tada', brass: 'hold', horns: true });
  groove(s, at(13), 2, 'tada');
  roll(s, at(16), 24);
  hit(s, 'crash', at(13), at(14));
  hit(s, 'china', at(15));
  swellInto(s, at(16));
  // 16: the band is blown away; one ocarina note left hanging
  hit(s, 'kick', at(16));
  s.put('impact', at(16), ['x']);
  gust(s, at(16), 67, 'windBig');
  s.put('ocaSoft', at(16), hold('G5', BAR));
  return s.done();
})();

// ------------------------------------- starfall (the star's own section)
// No drums, no bass, no guitars. The one place the Falling Star is heard.
const starfall = (() => {
  const s = score('starfall', 20);
  const star = (tonic) => starFall(tonic, { unit: 4 });           // 16 eighths: a bar and a third
  gust(s, 0, 61, 'windSoft');
  gust(s, at(6), 60, 'windSoft');
  gust(s, at(13), 62, 'windSoft');
  // 1-2: the harp alone plays the star, slowly, in A flat; then rolls the chord
  s.put('harp', 0, star('Ab4'));
  s.put('harp', at(2) + 8, line('the roll', 1, '. . . . Eb4 - Ab4 - C5 - Eb5 -').slice(8));
  // 3-10: the ocarina takes it as a tune: on A flat, on B flat, on C (in the
  // sun: C major), each answered by three small notes going up; the harp
  // under it, two notes a bar; then it comes down through F minor to wait on G
  const verse = [
    ['Ab4', 'C5 - Eb5 - F5 - - -', 'Ab'],
    ['Bb4', 'D5 - F5 - G5 - - -', 'Bb'],
    ['C5', 'E5 - G5 - A5 - - -', 'C'],
  ];
  verse.forEach(([tonic, tail, chord], k) => {
    const p = at(3 + 2 * k);
    s.put('ocaSoft', p, [...star(tonic), ...melody(tail, 2)]);
    const c = chordOf(chord);
    const lo = near(c.root, 53);
    s.put('harpLo', p, [...hold(lo, 12), ...hold(lo + 7, 12), ...hold(lo, 12), ...hold(near(c.third, lo + 7), 12)]);
    s.put('vibes', p, hold(near(c.fifth, 67), 2 * BAR));
  });
  s.put('ocaSoft', at(9), line('coming down', 2, `
    Ab5 - - - G5 -   F5 - - - Eb5 -
    D5 - - - - -     - - - - - -
  `));
  s.put('harpLo', at(9), [...hold('F3', 12), ...hold('C4', 12), ...hold('G3', 12), ...hold('D4', 12)]);
  s.put('vibes', at(9), [...hold('C5', BAR), ...hold('B4', BAR)]);
  // 11-18: the harp and a clarinet take the star's tune, an octave down; the
  // ocarina sings a slow line over the top; violas and violins far off
  verse.forEach(([tonic, tail], k) => {
    const p = at(11 + 2 * k);
    const tune = transpose([...star(tonic), ...melody(tail, 2)], -12);
    s.put('harp', p, tune).put('clarSoft', p, tune);
  });
  const down = transpose(line('coming down', 2, `
    Ab5 - - - G5 -   F5 - - - Eb5 -
    D5 - - - - -     - - - - - -
  `), -12);
  s.put('harp', at(17), down).put('clarSoft', at(17), down);
  s.put('ocaSoft', at(11), slow('the slow line', 8, `
    C6 - - -   Bb5 - Ab5 -   D6 - - -   C6 - Bb5 -
    E5 - G5 -  C6 - - -      C6 - Ab5 - G5 - - -
  `));
  band(s, at(11), 'Ab Ab Bb Bb C C Fm G', { pad: 'soft' });
  s.put('vibes', at(11), [...hold('Eb5', 2 * BAR), ...hold('F5', 2 * BAR), ...hold('G5', 2 * BAR), ...hold('Ab5', BAR), ...hold('G5', BAR)]);
  // 19-20: a held breath on G: the ocarina's last note, a low tremble coming
  // up under it, a heartbeat, a roll
  s.put('ocaSoft', at(19), hold('D5', 30));
  s.put('vibes', at(19), hold('B4', 2 * BAR));
  s.put('lowTrem', at(19), hold('G2', 2 * BAR));
  s.put('softLo', at(19), hold('B3', 2 * BAR)).put('softHi', at(19), hold('G4', 2 * BAR));
  hit(s, 'kick', at(19), at(19) + 6, at(19) + 12, at(19) + 18, at(20), at(20) + 6);
  roll(s, 20 * BAR, 12);
  gust(s, at(19), 65, 'wind');
  swellInto(s, 20 * BAR);
  return s.done();
})();

// ------------------------------------------- dontletgo (phase 3, the panic)
const dontletgo = (() => {
  const s = score('dontletgo', 24);
  // 1-8: THE HOOK, FALLING: everyone, the bass going down a step a bar, both
  // bass drums running
  s.voices(0, FALLING, HUGE);
  s.voices(at(4), ANSWER_DOWN, { tbn: 0, riff: 0 });
  band(s, 0, FALLING_CHORDS, { bass: 'drive', gtr: 'push', brass: 'hits', horns: true, race: true, then: 'Bbm' });
  groove(s, 0, 8, 'double', 12);
  fill(s, at(9));
  slam(s);
  hit(s, 'crash', at(3), at(5), at(7));
  gust(s, 0, 67, 'windBig');
  // 9-14: LOSING HEIGHT: its first two bars in B flat minor, A flat minor,
  // F sharp minor, lower each time
  const two = FALLING.slice(0, 2 * BAR);
  [-2, -4, -6].forEach((shift, k) => {
    s.voices(at(9 + 2 * k), transpose(two, shift), BIG);
    hit(s, 'crash', at(9 + 2 * k));
    hit(s, 'china', at(10 + 2 * k));
  });
  band(s, at(9), 'Bbm Ab Abm Gb F#m E', { bass: 'drive', gtr: 'push', brass: 'hits', horns: true, then: 'G' });
  groove(s, at(9), 6, 'gallop');
  s.put('impact', at(9), ['x']).put('impact', at(11), ['x']).put('impact', at(13), ['x']);
  // 15-16: it claws back up a scale over G, and holds on at the top
  s.voices(at(15), line('the claw back up', 2, `
    G4 A4 B4 C5 D5 Eb5   F5 G5 Ab5 B5 C6 D6
    D6 - - - - -         - - - - - -
  `), BIG);
  band(s, at(15), 'G G', { bass: 'drive', gtr: 'tada', brass: 'hold', horns: true, then: 'Cm' });
  groove(s, at(15), 1, 'double');
  roll(s, at(17), 24);
  hit(s, 'china', at(16));
  swellInto(s, at(17));
  gust(s, at(15), 66, 'windBig');
  // 17-22: HOME: the real hook in C minor, the bass climbing again
  s.voices(at(17), HOOK.slice(0, 6 * BAR), HUGE);
  s.voices(at(20), ANSWER, { tbn: 0, hornTune: -12 });
  band(s, at(17), 'Cm Eb F Gm Ab Bb', { bass: 'drive', gtr: 'push', brass: 'hits', horns: true, race: true, then: 'Cm' });
  groove(s, at(17), 6, 'drive');
  slam(s, at(17));
  hit(s, 'crash', at(19), at(21));
  // 23-24: it thins out to the one guitar it started with, the ocarina on
  // its top note; three pairs going up over G, a roll, and round
  band(s, at(23), 'Cm', { gtr: 'chug', bass: 'beats' });
  s.voices(at(23), line('the top note', 1, 'C6 - - - - - - - - . . .'), { oca: 0, lead: -12 });
  groove(s, at(23), 1, 'light');
  hit(s, 'crash', at(23));
  band(s, at(24), 'G', { gtr: 'tada', bass: 'gallop', brass: 'hold' });
  s.voices(at(24), RUN_IN, { lead: 0, tpt: 0, hornTune: -12 });
  roll(s, 24 * BAR, 24);
  hit(s, 'china', at(24));
  swellInto(s, 24 * BAR);
  return s.done();
})();

// ---------------------------------------- higher (the finale's own music)
// Sixteen bars, 22.3 s, and it stops dead: the finale plays it twice.
const higher = (() => {
  const s = score('higher', 16);
  // 1-8: THE HOOK A STEP HIGHER than it has ever been, in D minor: everyone,
  // both bass drums, the bass climbing
  s.voices(0, transpose(HOOK, 2), TOP);
  s.voices(at(4), transpose(ANSWER, 2), { tbn: 0, riff: 0 });
  band(s, 0, 'Dm F G Am Bb C Dm C', { bass: 'drive', gtr: 'push', brass: 'hits', horns: true, race: true, pad: true, then: 'Gm' });
  groove(s, 0, 8, 'double', 12);
  fill(s, at(9));
  slam(s);
  for (let b = 2; b <= 8; b++) { hit(s, 'crash', at(b)); s.put('impact', at(b), ['x']); }
  gust(s, 0, 67, 'windBig');
  // 9-12: the pairs, climbing, over a bass that climbs in half steps (G, G
  // sharp, A)
  s.voices(at(9), line('the pairs, higher than ever', 4, `
    D5 - G5 - E5 -    A5 - G5 - Bb5 -
    E5 - B5 - G#5 -   D6 - B5 - E6 -
    E5 - A5 - C#6 -   E6 - C#6 - E6 -
    G5 - G5 - G5 -    A5 - C#6 - E6 -
  `), TOP);
  band(s, at(9), 'Gm E/G# A A7', { bass: 'drive', gtr: 'push', brass: 'hits', horns: true, race: true, pad: true, then: 'D' });
  groove(s, at(9), 3, 'double');
  groove(s, at(12), 1, 'tada');
  for (let b = 9; b <= 12; b++) { hit(s, 'crash', at(b)); s.put('impact', at(b), ['x']); }
  swellInto(s, at(13));
  // 13-14: THE TOP: D MAJOR, the three notes skipping up in the sun, and the
  // top D held
  s.voices(at(13), line('the top', 2, `
    D5 - F#5 A5 - F#5   D5 - F#5 A5 - D6
    D6 - - - - -        - - - A5 - D6
  `), TOP);
  band(s, at(13), 'D D', { bass: 'drive', gtr: 'push', brass: 'hits', horns: true, race: true, pad: true, then: 'Bb' });
  groove(s, at(13), 2, 'double');
  slam(s, at(13));
  hit(s, 'crash', at(14));
  s.put('impact', at(14), ['x']).put('impact', at(15), ['x']);
  gust(s, at(13), 67, 'windBig');
  // 15: one last climb (B flat, C), three pairs, a roll
  s.voices(at(15), line('the last climb', 1, 'F5 - Bb5 - D6 -   G5 - C6 - E6 -'), TOP);
  band(s, at(15), 'Bb,C', { bass: 'drive', gtr: 'hold', brass: 'hold', horns: true, pad: true, then: 'D' });
  roll(s, at(16), 24);
  hit(s, 'china', at(15), at(15) + 12);
  // 16: D, and it stops dead
  const E = at(16);
  for (const [track, n] of [['lead', 'D5'], ['tpt', 'D5'], ['tptHi', 'D6'], ['vln', 'D6'], ['picc', 'D7'], ['hornTune', 'D4'], ['hornLo', 'D3'], ['hornHi', 'A3'], ['padLo', 'F#4'], ['padHi', 'A4'], ['tuba', 'D2'], ['tbn', 'D3'], ['bass', 'D2'], ['power', 'D2']]) {
    s.put(track, E, hold(n, 8));
  }
  slam(s, E);
  hit(s, 'kick', E);
  hit(s, 'china', E);
  // a second ringing guitar on the other side, all the way through
  const tracks = s.done();
  tracks.power2 = [...tracks.power];
  return tracks;
})();

// ------------------------------------------------------------ the players
// Where a note lands too far from any recording (more than three semitones),
// it moves by octaves to the nearest that fits (or stays put if none does).
const AS_RECORDED = new Set([...Object.keys(KIT), 'wind', 'windBig', 'windSoft', 'swell', 'impact']);
function settleNotes(instruments, sections) {
  const reach = (sample, n) => Math.min(...SAMPLE_SETS[sample].notes.map((r) => Math.abs(r - n))) <= 3;
  for (const section of Object.values(sections)) {
    for (const [track, steps] of Object.entries(section)) {
      const sample = instruments[track]?.sample;
      if (!sample || AS_RECORDED.has(track)) continue;
      for (let i = 0; i < steps.length; i++) {
        if (typeof steps[i] !== 'number' || reach(sample, steps[i])) continue;
        const moved = [-12, 12, -24, 24].map((k) => steps[i] + k).find((m) => reach(sample, m));
        if (moved != null) steps[i] = moved;
      }
    }
  }
  return sections;
}

const loose = (time, volume) => ({ humanize: { time, volume } });
const kit = (volume, extra = {}) => ({ sample: 'rockKit', volume, ring: true, reverb: 0.12, ...loose(0.003, 0.12), ...extra });

const instruments = {
  // the kite: the ocarina (and the same, soft and far, in the star's
  // section) and the lead guitar
  oca: { sample: 'ocarina', volume: 0.36, attack: 0.008, release: 0.1, reverb: 0.3, pan: 0.15, ...loose(0.004, 0.08) },
  ocaSoft: { sample: 'ocarina', volume: 0.17, attack: 0.04, release: 0.5, reverb: 0.6, pan: 0.1, echo: { time: 0.349, feedback: 0.2, mix: 0.12 }, ...loose(0.008, 0.08) },
  lead: { sample: 'rockLead', volume: 0.35, attack: 0.004, release: 0.1, reverb: 0.22, pan: -0.1, ...loose(0.004, 0.08) },
  // the tune's other players
  tpt: { sample: 'trumpet', volume: 0.36, release: 0.12, reverb: 0.35, pan: 0.2, ...loose(0.005, 0.08) },
  tptHi: { sample: 'trumpet', volume: 0.3, release: 0.12, reverb: 0.35, pan: -0.2, ...loose(0.005, 0.08) },
  vln: { sample: 'violins', volume: 0.31, attack: 0.01, release: 0.15, reverb: 0.38, pan: -0.25 },
  picc: { sample: 'piccolo', volume: 0.1, attack: 0.008, release: 0.1, reverb: 0.35, pan: 0.3, ...loose(0.004, 0.1) },
  clar: { sample: 'clarinet', volume: 0.4, attack: 0.008, release: 0.08, reverb: 0.3, pan: 0.2, ...loose(0.004, 0.08) },
  hornTune: { sample: 'horns', volume: 0.26, release: 0.15, reverb: 0.4, pan: -0.15, ...loose(0.006, 0.08) },
  // the high wind's riff: guitar, trombones and cellos in one line
  riff: { sample: 'rockLead', volume: 0.32, attack: 0.003, release: 0.06, reverb: 0.15, pan: -0.2, ...loose(0.004, 0.08) },
  riffTb: { sample: 'trombone', volume: 0.3, release: 0.08, reverb: 0.3, pan: 0.2, ...loose(0.005, 0.08) },
  riffVc: { sample: 'cellosSpic', volume: 0.3, release: 0.06, reverb: 0.25, pan: 0.1, ...loose(0.005, 0.12) },
  // the rhythm guitars (one ringing, one muted) and the bass
  power: { sample: 'gtrPower', volume: 0.3, attack: 0.003, release: 0.18, filter: { type: 'highpass', frequency: 110, q: 0.7 }, reverb: 0.12, pan: -0.35, ...loose(0.006, 0.1) },
  power2: { sample: 'gtrPower', volume: 0.26, attack: 0.003, release: 0.18, detune: 9, filter: { type: 'highpass', frequency: 110, q: 0.7 }, reverb: 0.12, pan: 0.4, ...loose(0.008, 0.1) },
  chug: { sample: 'gtrChug', volume: 0.26, ring: true, reverb: 0.08, pan: 0.35, ...loose(0.005, 0.14) },
  bass: { sample: 'rockBass', volume: 0.33, attack: 0.003, release: 0.07, reverb: 0.05, ...loose(0.004, 0.1) },
  // brass and strings behind
  tuba: { sample: 'tuba', volume: 0.22, release: 0.15, reverb: 0.25 },
  tbn: { sample: 'trombone', volume: 0.3, release: 0.15, reverb: 0.3, pan: -0.15 },
  hornLo: { sample: 'horns', volume: 0.15, attack: 0.03, release: 0.2, reverb: 0.4, pan: -0.2 },
  hornHi: { sample: 'horns', volume: 0.15, attack: 0.03, release: 0.2, reverb: 0.4, pan: 0.1 },
  race: { sample: 'violinsSpic', volume: 0.2, release: 0.05, reverb: 0.25, pan: 0.3, ...loose(0.005, 0.15) },
  padLo: { sample: 'violasTrem', volume: 0.12, attack: 0.1, release: 0.3, reverb: 0.4, pan: -0.2 },
  padHi: { sample: 'violinsTrem', volume: 0.12, attack: 0.1, release: 0.3, reverb: 0.4, pan: 0.2 },
  // the star's section: the harp, the bowed vibraphone, a clarinet, strings
  // far off, and the low tremble at its end
  harp: { sample: 'harp', volume: 0.22, ring: true, reverb: 0.5, pan: -0.15, ...loose(0.008, 0.08) },
  harpLo: { sample: 'harp', volume: 0.15, ring: true, reverb: 0.5, pan: 0.15, ...loose(0.01, 0.1) },
  vibes: { sample: 'vibesBowed', volume: 0.07, attack: 0.4, release: 1.2, reverb: 0.6, pan: 0.2 },
  clarSoft: { sample: 'clarinet', volume: 0.055, attack: 0.06, release: 0.5, reverb: 0.55, pan: -0.2, ...loose(0.01, 0.08) },
  softLo: { sample: 'violas', volume: 0.03, attack: 0.6, release: 1, reverb: 0.6, pan: -0.25 },
  softHi: { sample: 'violins', volume: 0.025, attack: 0.6, release: 1, reverb: 0.6, pan: 0.25 },
  lowTrem: { sample: 'cellosTrem', volume: 0.14, attack: 1.2, release: 0.4, reverb: 0.45, pan: -0.1 },
  // the drums: a real rock kit, a piece a track
  kick: kit(0.46, { reverb: 0.06 }),
  snare: kit(0.46, { reverb: 0.18 }),
  rim: kit(0.3),
  ghost: kit(0.2, { ...loose(0.004, 0.3) }),
  tomHi: kit(0.4, { pan: -0.3 }),
  tomMid: kit(0.4, { pan: -0.1 }),
  tomLo: kit(0.4, { pan: 0.15 }),
  tomFloor: kit(0.42, { pan: 0.3 }),
  hat: kit(0.15, { pan: 0.25, ...loose(0.003, 0.3) }),
  hatOpen: kit(0.15, { pan: 0.25 }),
  crash: kit(0.26, { pan: -0.3, reverb: 0.2 }),
  crash2: kit(0.24, { pan: 0.3, reverb: 0.2 }),
  china: kit(0.22, { pan: 0.2, reverb: 0.2 }),
  ride: kit(0.2, { pan: -0.25 }),
  bell: kit(0.16, { pan: -0.25 }),
  // the deep drum on the big hits, the swell, the wind (real gusts)
  impact: { sample: 'bassDrumDeep', drum: 'sample', volume: 0.5, ring: true, reverb: 0.4 },
  swell: { sample: 'cymbalSwell', volume: 0.22, release: 0.04, reverb: 0.3 },
  windSoft: { sample: 'windGust', volume: 0.09, ring: true, reverb: 0.3 },
  wind: { sample: 'windGust', volume: 0.22, ring: true, reverb: 0.25, pan: -0.2 },
  windBig: { sample: 'windGust', volume: 0.28, ring: true, reverb: 0.25, pan: 0.2 },
};

const sections = settleNotes(instruments, { launch, lookatme, watchme, highwind, climbing, starfall, dontletgo, higher });

export const KITE_BATTLE_THEME = {
  title: SONG,
  bpm: 172,
  stepsPerBeat: 6,
  beatsPerBar: 4,
  volume: 1.3,
  instruments,
  sections,
  order: ['launch', 'lookatme', 'watchme', 'highwind', 'climbing', 'starfall', 'dontletgo'],
  loopFrom: 1,
  // The finale's own music: never in the loop, only played by name.
  coda: ['higher'],
};
