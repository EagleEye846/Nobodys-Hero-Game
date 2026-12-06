import { melody, midi, transpose } from '../../audio/notation.js';
import { ORCHESTRA } from './parts/usurper.js';
import { starFall, starNotes, STAR_LENGTHS, STAR_LENGTHS_WALTZ } from './parts/starGuardians.js';
import { SAMPLE_SETS } from '../../audio/sampleSets.js';

// "Never Morning" (draft; made bigger on 17 November 2026): the fight with
// Madam Fairweather, the figurehead on the bow of the Fair Return. On the
// ship's last good night she wished on the splinter of star set in her
// tiara (draft, 22 November 2026: it was in her chest before) that the
// night would never end, and it didn't. Now it's a party nobody
// can leave, and she can't stop laughing. She's thrilled to have a guest.
// She doesn't know how hard she's playing. Underneath, she's been alone for a hundred years.
//
// So the song is a ballroom waltz played as a dance of the dead: a big,
// driving minor-key waltz for a full orchestra, at a party that has gone on
// far too long. A clock strikes midnight at the start, and again in the
// middle and at the end of every loop, so the night starts over and morning
// never comes. The waltz pumps (low strings churning in 8ths, tuba and basses
// heavy on ONE, the bass drum and the big drums on ONE, snare on three), the
// tune is big and sung, and her laugh keeps breaking through it. It is the
// hardest fight in the chapter: every section lands bigger than the last,
// with the low brass blast, gong and deep drum on each arrival.
//
// THE TUNES:
//   HER HOOK (16 bars, "A GUEST! Oh, a GUEST!"): two quick bursts, a leap up
//     a fifth and a giggle round the top (B flat, A, G sharp, A), then a leap
//     up a sixth and the giggle again higher; then a long sweep down. The
//     second time it climbs higher still, and the punchline is THE FALLING
//     STAR, followed by her laugh tumbling down the scale in 16ths. The
//     giggle's G sharp is the star's own crack (the flat fifth), so the star
//     is inside her tune from its second bar. Chords: a bass falling
//     chromatically D, C#, C, B, B flat (the oldest sad waltz bass there is),
//     with one borrowed colour, the E flat (Neapolitan) under her laugh.
//   THE FALLING STAR (parts/starGuardians.js, D6 A5 G#5 D5 here): every star
//     guardian's motif, and it is never buried. Wherever it falls in the big
//     sections, it is sung out ON TOP of the band on its own loud voices
//     (violins and trumpets in octaves, a flute above, the tubular bells and
//     glockenspiel: starRing), so it cuts through everything. It opens the
//     song on a music box under the midnight clock, it is the punchline of
//     the hook every time, it falls into the gap after the grand waltz, it
//     falls over the bar lines to the big landing in the chaos, and it rings
//     on the music box when the clock strikes again.
//     'spin' is its own section, and the CALM one: 28 bars where the fight
//     takes a breath and the star IS the tune, alone and clear (below).
//     Wherever the star slips (the G sharp), her wood creaks: the crack.
//   THE LONELY LINE (16 bars, slow): what's under the laughing. It plays
//     under her "Nobody leaves!" in 'laughter'; comes back in the calm as a
//     solo violin, in the major, when she wonders if it's morning; becomes a
//     grand ballroom waltz in 'masquerade'; and in the chaos the whole
//     orchestra plays it at full size: what's underneath, out loud.
//   HER LAUGH: "HA ha ha ha haaa", down by semitones (the end of the hook in
//     the choir); in the chaos it turns into HA! HA! HA! on the beats.
//
// THE STAR'S OWN SECTION ('spin', the star shower, phase 2): as Deltarune's
// Freedom motif turns gentle in places, the star here is a breath in the
// middle of the fight, and a real one (17 November: measured against the
// quiet turn in Hammer of Justice, ten decibels under the loud sections,
// three notes a second, no bass at all). The band is gone, the waltz stops,
// and there is silence between the star's notes: the music box lets it fall
// from D, B flat, G and A; then it goes slowly on a solo violin with the
// music box answering; then "Is it morning?", the lonely line in F major on
// the solo violin alone, the music box answering with the star in F; then
// the star over the bar lines (a hemiola), softly, box, violin and bells
// together, landing on D with a soft gong. Only a far hum of choir under it.
//
// MAKING IT BIG (17 November, measured against The World Revolving, Hammer of
// Justice and Cutie Mew Mew Magic): the loud sections run nine to eleven note
// attacks a second (racing 16ths in the strings, hats on every 16th in the
// chaos); the hook's second half lifts into a new key (a tone up in 'guest',
// a minor third in 'masquerade'), the way Jevil's tune keeps jumping; and
// the bass weight climbs through the loop (no tuba in the first hook; an
// extra octave of basses, `contra`, only in the chaos) so the end is the
// heaviest thing in the song.
//
// D minor, with F major for the false dawn. Real recordings throughout:
// violins (legato, spiccato, tremolo), violas, cellos, basses, solo violin,
// flute, piccolo, oboe, clarinet, grand piano, harp, glockenspiel, tubular
// bells, horns, trumpets, trombones, tuba, timpani, choir, bass drum, tenor
// drums, snare, hi-hats, ride, cymbals, gong, and the ship's timbers.
//
// 3/4 at 180 crotchets a minute, one step a 16th: a bar is 12 steps,
// exactly one second, and EVERY bar of the song is a plain 3/4 bar, so her
// waltz (fairweatherDeck.js: you step on her beats, ONE two three, counted
// from the start of whatever section is playing) is always in time with
// what you hear. The intro plays once (12 s); then it loops from 'guest',
// 2m48s:
//
//   section     bars  time          what happens
//   midnight    12    (once, 12s)   the clock strikes twelve; a music box
//                                   lets the star fall; a fiddle tunes to the
//                                   tritone (D and G sharp) and plays her
//                                   giggle; then the band, brass hits across
//                                   the bar lines, and her laugh
//   guest       32    0:00-0:32     THE HOOK (phase 1, the laugh): violins,
//                                   flute and the ballroom piano over the
//                                   waltz; then everyone, trumpets, piccolo,
//                                   trombones, racing strings, choir; the
//                                   star rings out on top at 0:12 and 0:28
//   laughter    16    0:32-0:48     "NOBODY LEAVES!": brass bursts (three
//                                   quick notes, one long), each answered by
//                                   her laugh, over a viola ostinato winding
//                                   round and round; the lonely line above
//                                   it on the violins; then hits across the
//                                   bar lines into
//   spin        28    0:48-1:16     THE STAR'S OWN SECTION (phase 2, the
//                                   shower), CALM: the band gone, the star
//                                   on the music box with silence round it;
//                                   slowly on a solo violin; "Is it
//                                   morning?"; the star over the bar lines,
//                                   a soft gong
//   strike      16    1:16-1:32     the clock strikes twelve again; the
//                                   waltz creeps back in the low strings,
//                                   brass hits across the bar lines, her
//                                   giggle in the trumpets climbing on A,
//                                   timpani and snare rolling, her laugh
//   masquerade  32    1:32-2:04     THE GRAND WALTZ (phase 3, the carousel):
//                                   the lonely line as a ballroom waltz at
//                                   full pump (oboe, violins, horns, harp
//                                   turning), the drop on its first ONE; the
//                                   band stops and the star falls into the
//                                   gap (1:47); then her hook in the same
//                                   dress, the strings spinning, the brass
//                                   joining with a drop halfway, the star
//                                   again (2:00)
//   chaos       44    2:04-2:48     EVERYTHING AT ONCE (phase 4): the hook
//                                   at full size with little stars raining
//                                   and the star on top (2:16); the hook
//                                   cracking into E flat minor and then A
//                                   flat minor, laughing; the lonely line at
//                                   full size, the whole orchestra; the star
//                                   falls over the bar lines once more,
//                                   everyone, and lands (2:36); MIDNIGHT:
//                                   the ship's great bell tolls twelve over
//                                   the strings climbing (2:40), the gong on
//                                   the twelfth; the band at full drive, her
//                                   giggle climbing, and the party starts over
//
// Her fight starts a section for each phase (`musicFrom` in
// src/data/enemies/fairweather.js): 'spin' for the star shower, 'masquerade'
// for the carousel, 'chaos' for the end. Each opens on a full bar's ONE.
//
// THE LAST DANCE (her finale, src/battle/attacks/fairweatherFinale.js) plays
// this song itself, by section name and by the bar, so keep these where they
// are (draft, 22 November 2026): 'chaos' slams in from silence on bar 1 (the
// low brass, gong and deep drum); the waltz you dance starts on bar 17 (the
// gong of the key crack); the tiara flies on bar 30; the twelve strokes of
// midnight are bars 37-40, one a beat, and the finale's twelve rings of light
// strike on them; 'chaos' starts again from bar 1 for "one more song", and
// her arm slams down on bar 12's ONE (everyone hits it); then silence, and
// 'spin' comes back, the star alone on the music box.

const SONG = 'Never Morning';
const BAR = 12;
const s16 = (text) => melody(text, 1);   // one token a 16th
const s8 = (text) => melody(text, 2);    // one token an 8th
const s4 = (text) => melody(text, 4);    // one token a crotchet
const rest = (n) => Array(n).fill('.');
const up = transpose;
const at = (n) => (n - 1) * BAR;          // where bar n (from 1) starts
const hold = (note, steps) => [typeof note === 'number' ? note : midi(note), ...Array(steps - 1).fill('-')];

// --- chords ---
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pcOf = (name) => {
  if (typeof name === 'number') return ((name % 12) + 12) % 12;
  const m = name.match(/^([A-G])([#b]?)/);
  return (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
};
// 'Dm', 'A7', 'A/C#', 'E7/G#', 'Bb', 'Ebm' -> { root, third, fifth, seventh, bass } (pitch classes)
function chordOf(symbol) {
  const m = symbol.match(/^([A-G][#b]?)(m|dim)?(7)?(?:\/([A-G][#b]?))?$/);
  if (!m) throw new Error(`${SONG}: can't read the chord '${symbol}'`);
  const root = pcOf(m[1]);
  const third = (root + (m[2] ? 3 : 4)) % 12;
  const fifth = (root + (m[2] === 'dim' ? 6 : 7)) % 12;
  const seventh = m[3] ? (root + 10) % 12 : null;
  return { root, third, fifth, seventh, bass: m[4] ? pcOf(m[4]) : root };
}
// The lowest note of pitch class `pc` at or above `lo`.
const near = (pc, lo) => lo + (((pc - lo) % 12) + 12) % 12;
const barsOf = (text) => text.split(/\s+/).filter(Boolean).map((c) => chordOf(c));
// The same chords `n` semitones up.
const shiftBars = (bars, n) => bars.map((c) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v == null ? v : (v + n + 12) % 12])));

// --- the score: a section is built by laying parts on silent tracks ---
function score(name, length) {
  const tracks = {};
  const api = {
    length,
    // `clip`: cut whatever runs past the end of the section instead of failing
    put(track, from, steps, clip = false) {
      if (from + steps.length > length) {
        if (!clip) throw new Error(`${SONG} ${name}: '${track}' at step ${from} (${steps.length} steps) runs past ${length}`);
        steps = steps.slice(0, length - from);
      }
      const t = (tracks[track] ??= rest(length));
      steps.forEach((s, i) => { if (s !== '.') t[from + i] = s; });
      return api;
    },
    add(layer, from = 0) {
      for (const [track, steps] of Object.entries(layer)) api.put(track, from, steps);
      return api;
    },
    hit(track, ...ats) {
      for (const a of ats) api.put(track, a, ['x']);
      return api;
    },
    done: () => tracks,
  };
  return api;
}

// A note held `len` steps on a track array.
function note(track, from, n, len) {
  track[from] = n;
  for (let k = 1; k < len && from + k < track.length; k++) track[from + k] = '-';
}

// THE BAND, bar by bar (every bar 3/4, 12 steps; beats at 0, 4, 8).
//   tuba     the bass note on ONE
//   pump     the low strings churning in 8ths (basses on the bass note,
//            cellos root, root, fifth, root, octave, fifth)
//   pah      horns on two and three (third and fifth)
//   violas   violas on two and three, for the ballroom
//   cellos   cellos, bowed, on ONE (the ballroom)
//   harp     the harp's waltz: bass on ONE, the chord on two and three
//   timp     timpani on ONE
//   drums    'light' (kick on ONE, rim on two and three), 'waltz' (the same
//            and hi-hats in 8ths), 'drive' (kick on ONE and on the "and" of
//            two every other bar, rim on two, SNARE on three, hats, an open
//            hat each fourth bar), 'chaos' (drive with the ride, the snare on
//            two and three, and the hats on every 16th between)
//   heavy    an extra octave of basses under the bass note (the chaos only)
function band(bars, o = {}) {
  const length = bars.length * BAR;
  const out = {};
  const T = (name) => (out[name] ??= rest(length));
  bars.forEach((c, i) => {
    const b = i * BAR;
    const lowBass = near(c.bass, 33);
    if (o.tuba) note(T('tuba'), b, lowBass, 4);
    if (o.pump) {
      for (let k = 0; k < 6; k++) note(T('basses'), b + 2 * k, lowBass, 1);
      const r = near(c.bass, 40);
      const f = near(c.fifth, r);
      [r, r, f, r, r + 12, f].forEach((n, k) => note(T('cellosPump'), b + 2 * k, n, 2));
    } else if (o.basses) note(T('basses'), b, lowBass, 3);
    // (The recordings don't go an octave under the tuba, so the weight comes
    // from a second tuba on ONE and the basses held right through the bar.)
    if (o.heavy) { note(T('contra'), b, lowBass, BAR); note(T('tubaBig'), b, lowBass, 6); }
    if (o.pah) for (const p of [4, 8]) { note(T('pahLo'), b + p, near(c.third, 53), 3); note(T('pahHi'), b + p, near(c.seventh ?? c.fifth, 55), 3); }
    if (o.violas) for (const p of [4, 8]) { note(T('violaLo'), b + p, near(c.third, 55), 3); note(T('violaHi'), b + p, near(c.seventh ?? c.fifth, 60), 3); }
    if (o.cellos) note(T('cellos'), b, near(c.bass, 38), 4);
    if (o.harp) {
      note(T('harpLo'), b, near(c.bass, 38), 4);
      for (const p of [4, 8]) { note(T('harp'), b + p, near(c.third, 57), 2); note(T('harpHi'), b + p, near(c.fifth, 62), 2); }
    }
    if (o.timp) note(T('timpani'), b, near(c.root, 41), 1);
    const d = o.drums;
    if (d) {
      T('kick')[b] = 'x';
      if (d === 'light' || d === 'waltz') { T('rim')[b + 4] = 'x'; T('rim')[b + 8] = 'x'; }
      if (d === 'waltz') for (let k = 0; k < 12; k += 2) T('hats')[b + k] = 'x';
      if (d === 'drive' || d === 'chaos') {
        if (i % 2 === 1 || d === 'chaos') T('kick')[b + 6] = 'x';
        if (d === 'drive') T('rim')[b + 4] = 'x';
        else T('snare')[b + 4] = 'x';
        T('snare')[b + 8] = 'x';
        for (let k = 0; k < 12; k += 2) T(d === 'chaos' ? 'ride' : 'hats')[b + k] = 'x';
        if (d === 'chaos') for (let k = 1; k < 12; k += 2) T('hats')[b + k] = 'x';
        if (d === 'chaos') T('kick')[b + 8] = 'x';
        // the drive: the hats fill in the 16ths
        if (d === 'drive') for (let k = 1; k < 12; k += 2) T('hats')[b + k] = 'x';
        if (i % (d === 'chaos' ? 2 : 4) === 3 || (d === 'chaos' && i % 2 === 1)) T('hatOpen')[b + 10] = 'x';
        // the big drums: on ONE, and in the chaos on every beat
        T('taiko')[b] = 'x';
        if (d === 'chaos') { T('taikoHi')[b + 4] = 'x'; T('taikoHi')[b + 8] = 'x'; }
      }
    }
  });
  return out;
}

// Held chords, a bar each, one track per voice (root, third, fifth).
function pads(bars, names, lo) {
  const out = {};
  names.forEach((name, v) => {
    out[name] = bars.flatMap((c) => hold(near([c.root, c.third, c.fifth][v], lo), BAR));
  });
  return out;
}
// Racing 16ths up and down each chord, from `lo`.
function race(bars, lo) {
  const shape = [0, 1, 2, 3, 4, 3, 2, 1, 0, 1, 2, 3];
  return bars.flatMap((c) => {
    const base = near(c.root, lo);
    const tones = [base, near(c.third, base), near(c.fifth, base)];
    const ladder = [...tones, tones[0] + 12, near(c.third, base) + 12];
    return shape.map((k) => ladder[k]);
  });
}
// The viola ostinato in 'laughter', winding round each chord's root in 8ths:
// root, a step up, the third, a step up, root, a semitone under.
const winding = (bars, lo) => bars.flatMap((c) => {
  const r = near(c.root, lo);
  return [r, r + 2, near(c.third, r), r + 2, r, r - 1].flatMap((n) => [n, '-']);
});
// A comet flying up: six 16ths up the chord, the last held.
function comet(c, lo, len = 8) {
  const r = near(c.root, lo);
  const t = near(c.third, r);
  const f = near(c.fifth, r);
  const notes = [r, t, f, r + 12, t + 12, f + 12];
  return [...notes, ...Array(len - notes.length).fill('-')];
}
// Brass and timpani hits across the bar lines (a hemiola: three half notes
// over two bars of 3/4), on `chords` (three symbols), from `from`.
function hemiola(s, from, chords, { tb = true } = {}) {
  chords.forEach((sym, k) => {
    const c = chordOf(sym);
    const p = from + 8 * k;
    s.put('stabHi', p, hold(near(c.root, 69), 6)).put('stabMid', p, hold(near(c.third, 62), 6));
    if (tb) s.put('stabLo', p, hold(near(c.bass, 46), 6));
    s.put('tuba', p, hold(near(c.bass, 33), 6)).put('timpani', p, [near(c.root, 41)]);
    s.hit('kick', p).hit('crash', p);
  });
}

// --- her laugh ---
// "HA ha ha ha haaa": 8ths falling by semitones, the last held.
function laugh(top, len = BAR) {
  const hi = typeof top === 'number' ? top : midi(top);
  const out = rest(len);
  [0, 2, 4, 6, 8].forEach((p, i) => { if (p < len) out[p] = hi - i; });
  for (let k = 9; k < Math.min(len, 12); k++) out[k] = '-';
  return out;
}
// HA! HA! HA!, on the beats, each a semitone lower.
function haha(top) {
  const hi = typeof top === 'number' ? top : midi(top);
  const out = rest(BAR);
  [0, 4, 8].forEach((p, i) => { out[p] = hi - i; out[p + 1] = '-'; });
  return out;
}

// The cymbal swell is loudest 3.18 s in (sampleSets.js): 38 steps here.
const SWELL = [60, ...Array(37).fill('-')];
const swellInto = (s, step) => s.put('swell', step - 38, SWELL);

// THE STAR'S OWN BELLS (shared by every star guardian's song): wherever the
// star falls, the tubular bells ring it and the glockenspiel rings it high,
// both in tune, each only where all four notes sit on its recordings.
const fits = (sample, notes) => notes.every((n) => SAMPLE_SETS[sample].notes.some((r) => Math.abs(r - n) <= 2));
// And, unless `loud` is false (the calm of 'spin'), the star is sung out on
// top of everything: violins and trumpets in octaves and a flute above, on
// their own tracks, loud and bright, so it is never lost under the band.
function starRing(s, from, tonic, { lengths = STAR_LENGTHS_WALTZ, unit = 2, bells = true, glock = true, loud = true } = {}) {
  const pc = pcOf(tonic);
  const fall = (t) => starFall(t, { lengths, unit });
  const low = [near(pc, 58), near(pc, 58) - 12].find((t) => fits('chimes', starNotes(t)));
  const high = [near(pc, 84), near(pc, 72), near(pc, 96)].find((t) => fits('glock', starNotes(t)));
  if (bells && low != null) s.put('starBells', from, fall(low), true);
  if (glock && high != null) s.put('starGlock', from, fall(high), true);
  if (loud) {
    const vn = near(pc, 64);
    s.put('starVn', from, fall(vn), true).put('starFl', from, fall(vn + 12), true).put('starTp', from, fall(near(pc, 62)), true);
  }
  return s;
}
// Her wood creaks on the star's slip (the crack), with the timpani on the
// flat fifth: `from` is where the star starts, `slipAt` how far in the slip is.
function crack(s, from, tonic, slipAt = 4) {
  s.put('creak', from + slipAt, [60 + ((pcOf(tonic) + 6) % 8)]);
  s.put('timpani', from + slipAt, [near(pcOf(tonic) + 6, 41)]);
}

// ------------------------------------------------------------- the tunes
const HOOK = [
  ...s8('D5 - - - A5 -   Bb5 A5 G#5 A5 - -   F5 - - - D6 -   Eb6 D6 C#6 D6 - -'),
  ...s8('F6 - - E6 D6 C6   Bb5 - - A5 G5 F5   C#5 - E5 - G5 -   A5 - - - . .'),
  ...s8('D5 - - - A5 -   Bb5 A5 G#5 A5 - -   A5 - - - F6 -   E6 D6 C#6 D6 - -'),
  ...starFall('D5', { lengths: STAR_LENGTHS_WALTZ }),
  ...s16('F6 E6 Eb6 D6 Db6 C6 B5 Bb5 A5 - - -'),
  ...s8('E5 - A5 - C#6 -   A5 - - G5 F5 E5'),
];
const HOOK_CHORDS = 'Dm A/C# F/C G/B Bb Gm A A7 Dm A/C# F/C G/B Bb Eb A A7';
// (Each tune is checked for whole bars when the song loads.)
const whole = (name, line, bars) => {
  if (line.length !== bars * BAR) throw new Error(`${SONG}: ${name} is ${line.length} steps, not ${bars} bars`);
  return line;
};
whole('the hook', HOOK, 16);
// The hook with its second half lifted `n` semitones, chords and all (so the
// star lands in a new key: Jevil's trick, the tune jumping keys mid-flight).
function liftedHook(n) {
  const hb = barsOf(HOOK_CHORDS);
  return {
    line: [...HOOK.slice(0, 8 * BAR), ...up(HOOK.slice(8 * BAR), n)],
    bars: [...hb.slice(0, 8), ...shiftBars(hb.slice(8), n)],
    key: ['D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B', 'C', 'C#'][n % 12],
  };
}

// THE LONELY LINE, a crotchet a token.
const LONELY = whole('the lonely line', s4(`
  A5 - -   Bb5 - G5   F5 - -   E5 - -   D6 - -   D6 - Bb5   C#6 - -   A5 - -
  A5 - -   Bb5 - D6   F6 - -   E6 - -   Eb6 - -  D6 - Bb5   C#6 - -   E6 - -
`), 16);
// ...and in the major, for the false dawn.
const LONELY_MAJOR = whole('the lonely line in F', s4('A5 - -   Bb5 - G5   F5 - -   E5 - -   D6 - -   C6 - A5   D6 - Bb5   C6 - -'), 8);

// The lonely line's chords.
const LONELY_CHORDS = 'Dm Gm Bb A Bb Gm A A Dm Gm Bb A Eb Eb A A7';

// ----------------------------------------------------------- midnight (intro)
const midnight = (() => {
  const s = score('midnight', 12 * BAR);
  // 1-4: the clock strikes twelve, a stroke a beat; the music box lets the
  // star fall, slowly; the bells answer it under the strokes
  for (let k = 0; k < 12; k++) s.put('clock', 4 * k, [midi('D4')]);
  s.put('lowTrem', 0, hold('D3', 4 * BAR)).put('hum', 0, hold('A3', 4 * BAR)).put('humMid', 0, hold('F4', 4 * BAR));
  s.put('box', 0, starFall('D6', { unit: 3 }));
  starRing(s, at(3), 'D', { lengths: STAR_LENGTHS, unit: 3, glock: false, loud: false });
  s.put('creak', at(3) + 6, [62]);
  // 5-8: a fiddle tuned to the tritone, then her giggle; the harp starts the waltz
  const B = at(5);
  s.add(band(barsOf('Dm Dm Dm A7'), { harp: true }), B);
  s.put('solo', B, hold('D5', 8)).put('solo2', B, hold('G#4', 8));
  s.put('solo', B + BAR, hold('D5', 8)).put('solo2', B + BAR, hold('G#4', 8));
  s.put('solo', at(7), s8('D5 - - - A5 -   Bb5 A5 G#5 A5 - -'));
  s.put('laughFar', at(6) + 2, laugh('A5', 10));
  s.put('lowTrem', B, hold('D3', 4 * BAR));
  // 9-12: the band; brass hits across the bar lines; her laugh
  const C = at(9);
  s.add(band(barsOf('Dm Bb'), { pump: true, drums: 'light' }), C);
  hemiola(s, C, ['Dm', 'Dm', 'Bb']);
  s.add(band(barsOf('Gm A7'), { pump: true, drums: 'light' }), at(11));
  hemiola(s, at(11), ['Gm', 'Eb', 'A7']);
  s.put('race', at(11), race(barsOf('Gm A7'), 62));
  s.put('timpRoll', at(11), hold(near(9, 41), 2 * BAR - 1));
  s.put('roll', at(12), Array(BAR).fill('x'));
  s.put('laughVox', at(12) + 2, laugh('A5', 10)).put('giggle', at(12) + 2, up(laugh('A5', 10), -12));
  swellInto(s, 12 * BAR);
  return s.done();
})();

// --------------------------------------------------- guest (phase 1, the hook)
const guest = (() => {
  const s = score('guest', 32 * BAR);
  const hb = barsOf(HOOK_CHORDS);
  // 1-16: violins, flute and the ballroom piano over the waltz (no tuba yet:
  // the bass weight is saved up for later); the strings racing underneath
  s.add(band(hb, { pump: true, pah: true, timp: true, drums: 'waltz' }));
  s.put('lead', 0, HOOK).put('leadFl', 0, HOOK).put('piano', 0, HOOK).put('pianoLo', 0, up(HOOK, -12));
  s.put('race', 0, race(hb, 62));
  starRing(s, at(13), 'D');
  crack(s, at(13), 'D');
  s.put('laughVox', at(14), laugh('F5'));
  s.hit('crash', 0).hit('impact', 0).hit('crash', at(9));
  s.put('roll', at(16) + 6, Array(6).fill('x'));
  // 17-32: everyone, and the hook's second half lifted a tone, the star in E
  const B = 16 * BAR;
  const lift = liftedHook(2);
  s.add(band(lift.bars, { tuba: true, pump: true, pah: true, timp: true, drums: 'drive' }), B);
  s.put('lead', B, lift.line).put('leadFl', B, lift.line).put('picc', B, up(lift.line, 12));
  s.put('leadTp', B, up(lift.line, -12)).put('leadTb', B, up(lift.line, -24));
  s.put('race', B, race(lift.bars, 62));
  s.add(pads(lift.bars, ['choirLo', 'choirMid', 'choirHi'], 55), B);
  // the horns answer under it: each bar the chord's fifth leaning down onto its root
  s.put('horns', B, lift.bars.flatMap((c) => [...hold(near(c.fifth, 55), 8), ...hold(near(c.root, 55), 4)]));
  starRing(s, B + at(13), lift.key);
  crack(s, B + at(13), lift.key);
  s.put('laughVox', B + at(14), laugh('A5')).put('giggle', B + at(14), up(laugh('A5'), -12));
  for (let k = 0; k < 4; k++) s.hit('crash', B + at(1 + 4 * k));
  s.hit('impact', B).hit('gong', B + at(13));
  s.put('roll', B + at(16), Array(BAR).fill('x'));
  return s.done();
})();

// -------------------------------------------- laughter ("NOBODY LEAVES!")
const laughter = (() => {
  const s = score('laughter', 16 * BAR);
  const lb = barsOf('Dm Gm Bb A Bb Gm A A Dm Gm Bb A Eb Eb A A7');
  s.add(band(lb.slice(0, 14), { tuba: true, pump: true, timp: true, drums: 'drive' }));
  s.put('violaOst', 0, winding(lb, 57));
  s.put('race', 0, race(lb.slice(0, 14), 62));
  s.put('lonely', 0, LONELY).put('lonelyLo', 0, up(LONELY, -12));
  // the bursts: three quick notes and a long one, louder each time
  [['A4', 'D5'], ['D5', 'G5'], ['F5', 'Bb5'], ['Bb4', 'Eb5']].forEach(([p, land], g) => {
    const b = at(1 + 4 * g);
    const burst = [...rest(6), ...s8(`${p} ${p} ${p}`), ...hold(land, 6), ...rest(6)];
    s.put('burst', b, burst).put('burstLo', b, up(burst, burst.some((n) => typeof n === 'number' && n > 78) ? -24 : -12));
    s.hit('crash', b + BAR).hit('snare', b + 6).hit('snare', b + 8).hit('snare', b + 10);
    // ...and she laughs back
    if (g < 3) {
      const top = [77, 81, 82][g];
      s.put('laughVox', b + 2 * BAR, laugh(top)).put('giggle', b + 2 * BAR, up(laugh(top), -12));
      s.put('glitter', b + 2 * BAR, up(laugh(top), 12));
    }
  });
  s.put('creak', at(4) + 3, [61]).put('creak', at(12) + 5, [63]);
  // 14: she laughs over the E flat; 15-16: hits across the bar lines
  s.put('laughVox', at(14), haha('Bb5')).put('giggle', at(14), up(haha('Bb5'), -12));
  s.add(band(lb.slice(14), { pump: true }), at(15));
  hemiola(s, at(15), ['A', 'Dm/A', 'A7']);
  s.put('race', at(15), race(lb.slice(14), 62));
  s.put('roll', at(16), Array(BAR).fill('x'));
  swellInto(s, 16 * BAR);
  return s.done();
})();

// ---------------------------------------------- spin (phase 2, the star's own)
// 28 bars where the Falling Star is the melody, and the fight takes a breath:
// a real one. The band is gone, the bass is gone, the waltz stops. Only the
// music box, the star's bells, one solo violin and a far hum of choir, with
// silence between the star's notes. Its shape never changes (high tonic,
// fifth, the slip, tonic); only its key, octave and pace.
const spin = (() => {
  const s = score('spin', 28 * BAR);
  // 1-8: the music box lets the star fall, slowly, from D, B flat, G and A,
  // a bar of nothing after each; the bells ring the first and the last
  ['D', 'Bb', 'G', 'A'].forEach((t, k) => {
    const b = at(1 + 2 * k);
    s.put('box', b, starFall(near(pcOf(t), 80), { lengths: STAR_LENGTHS_WALTZ, unit: 4 }));
    if (k === 0 || k === 3) starRing(s, b, t, { unit: 4, glock: false, loud: false });
    s.put('creak', b + 8, [60 + k]);
  });
  s.put('humFar', 0, hold('A3', 8 * BAR));
  // 9-16: the star slowly on the solo violin, in half notes, from D and then
  // from G; the music box answers each with a small quick one, an octave up
  const B = at(9);
  s.put('humFar', B, hold('D4', 8 * BAR)).put('humFar2', B, hold('A3', 8 * BAR));
  [['D5', 0], ['G5', 4]].forEach(([t, k]) => {
    s.put('soloSoft', B + at(1 + k), starFall(t, { lengths: STAR_LENGTHS_WALTZ, unit: 8 }));
    s.put('box', B + at(3 + k) + 4, starFall(midi(t) + 12, { lengths: STAR_LENGTHS_WALTZ, unit: 2 }));
  });
  // 17-24: "IS IT MORNING?": the lonely line in the major on the solo violin,
  // alone; the music box answers with the star in F (its slip, B natural)
  const C = at(17);
  s.put('soloSoft', C, LONELY_MAJOR);
  s.put('humFar', C, hold('F4', 8 * BAR)).put('humFar2', C, hold('C4', 8 * BAR));
  for (const b of [4, 8]) s.put('box', C + at(b), starFall('F6', { lengths: STAR_LENGTHS_WALTZ }));
  s.put('laughFar', C + at(6) + 4, laugh('E5', 8));
  // 25-28: the star over the bar lines (a hemiola), softly: music box, solo
  // violin and the bells together, the far choir under; it lands on D with a
  // soft gong, and the night goes on
  const D = at(25);
  const hemi = { lengths: STAR_LENGTHS_WALTZ, unit: 6 };
  s.put('box', D, starFall('D6', hemi)).put('soloSoft', D, starFall('D5', hemi));
  starRing(s, D, 'D', { ...hemi, loud: false });
  s.put('humFar', D, hold('D4', 4 * BAR)).put('humFar2', D, hold('F4', 4 * BAR));
  s.put('creak', D + 12, [62]);
  s.hit('gongSoft', D + 24);
  return s.done();
})();

// ------------------------------------------- strike (the band comes back)
// The clock strikes twelve again (the night starts over), and the waltz
// builds back up, bar by bar, from the low strings to everyone.
const strike = (() => {
  const s = score('strike', 16 * BAR);
  // 1-4: twelve strokes over a held D; a heartbeat on ONE, timpani and the
  // basses (the bass creeping back after the calm, not bursting in)
  for (let k = 0; k < 12; k++) s.put('clock', 4 * k, [midi('D4')]);
  s.put('lowTrem', 0, hold('D3', 8 * BAR)).put('hum', 0, hold('A3', 4 * BAR));
  s.add(band(barsOf('Dm Dm Dm Dm'), { basses: true }));
  for (let b = 0; b < 4; b++) s.put('timpani', at(1 + b), [near(2, 41)]);
  s.put('laughFar', at(3) + 4, laugh('A5', 8));
  // 5-8: the waltz creeps back in the low strings; the lonely line on cellos
  const cb = barsOf('Dm Gm Bb A');
  s.add(band(cb, { pump: true, timp: true, drums: 'light' }), at(5));
  s.put('cellos', at(5), up(LONELY.slice(0, 4 * BAR), -24));
  s.put('trem', at(5), [...hold('D5', 2 * BAR), ...hold('E5', 2 * BAR)]).put('tremLo', at(5), [...hold('A4', 2 * BAR), ...hold('C#5', 2 * BAR)]);
  // 9-12: brass hits across the bar lines, the drums come in
  s.add(band(barsOf('Dm Bb'), { tuba: true, pump: true, drums: 'drive' }), at(9));
  hemiola(s, at(9), ['Dm', 'Dm', 'Bb']);
  s.add(band(barsOf('Gm A7'), { tuba: true, pump: true, drums: 'drive' }), at(11));
  hemiola(s, at(11), ['Gm', 'Eb', 'A7']);
  s.put('race', at(9), race(barsOf('Dm Bb Gm A7'), 62));
  s.add(pads(barsOf('Dm Bb Gm A7'), ['choirLo', 'choirMid', 'choirHi'], 55), at(9));
  // 13-16: on A: her giggle in the trumpets, climbing a step a bar, the
  // timpani rolling, the choir and strings climbing; she laughs; the drop
  const ab = barsOf('A A A A7');
  s.add(band(ab, { tuba: true, pump: true, timp: true, drums: 'chaos' }), at(13));
  ['A4', 'B4', 'C#5', 'D5'].forEach((n, k) => {
    const f = midi(n);
    const giggle = [f + 1, '-', f, '-', f - 1, '-', f, '-', '.', '.', '.', '.'];
    s.put('burst', at(13 + k), giggle).put('burstLo', at(13 + k), up(giggle, -12)).put('lead', at(13 + k), up(giggle, 12));
    s.hit('crash', at(13 + k));
  });
  s.put('trem', at(13), [...hold('E5', BAR), ...hold('F5', BAR), ...hold('G5', BAR), ...hold('A5', BAR)]);
  s.put('choirBig', at(13), [...hold('C#5', BAR), ...hold('D5', BAR), ...hold('E5', BAR), ...hold('G5', BAR)]);
  s.put('timpRoll', at(15), hold(near(9, 41), 2 * BAR - 1));
  s.put('roll', at(15), Array(2 * BAR).fill('x'));
  s.put('laughVox', at(16) + 2, laugh('A5', 10)).put('giggle', at(16) + 2, up(laugh('A5', 10), -12));
  swellInto(s, 16 * BAR);
  return s.done();
})();

// ---------------------------------- masquerade (phase 3, the grand waltz)
const masquerade = (() => {
  const s = score('masquerade', 32 * BAR);
  const wb = barsOf(LONELY_CHORDS);
  // 1-16: THE LONELY LINE turned into a grand ballroom waltz: oboe, violins
  // and horns, the clarinet under them, the harp turning, the band pumping
  const lone = LONELY.slice(0, 15 * BAR);
  s.add(band(wb.slice(0, 15), { tuba: true, pump: true, violas: true, harp: true, timp: true, drums: 'drive' }));
  s.put('oboe', 0, lone).put('lead', 0, lone).put('clar', 0, up(lone, -12)).put('horns', 0, up(lone, -24));
  s.put('leadTp', at(9), up(lone.slice(8 * BAR), -12));
  s.add(pads(wb.slice(0, 15), ['choirLo', 'choirMid', 'choirHi'], 55));
  s.put('harpRun', 0, wb.slice(0, 15).flatMap((c) => {
    const r = near(c.root, 62);
    return [r, near(c.third, r), near(c.fifth, r), r + 12, near(c.third, r) + 12, near(c.fifth, r) + 12].flatMap((n) => [n, '-']);
  }));
  for (let b = 0; b < 15; b++) s.put('glitter', at(b + 1) + 10, [near(wb[b].fifth, 91)]);
  s.put('braam', 0, hold('D3', BAR)).put('braamLow', 0, hold('D2', BAR)).hit('crash', 0).hit('gong', 0).hit('impact', 0);
  s.hit('crash', at(9)).hit('impact', at(9));
  s.put('creak', at(8) + 7, [64]);
  // 16: the band stops on A; the star falls into the gap, loud
  s.put('cellos', at(16), hold('A2', 4)).put('basses', at(16), hold('A1', 3));
  s.put('box', at(16) + 4, starFall('D6', { lengths: STAR_LENGTHS, unit: 1 }));
  starRing(s, at(16) + 4, 'D', { lengths: STAR_LENGTHS, unit: 1 });
  // 17-32: her hook in the same dress: oboe and violins, the piccolo high,
  // the strings spinning; the trumpets join for the second half, which lifts
  // a minor third (the star in F)
  const B = at(17);
  const { line: HOOK_F, bars: hb, key: keyF } = liftedHook(3);
  s.add(band(hb.slice(0, 8), { tuba: true, pump: true, violas: true, harp: true, timp: true, drums: 'drive' }), B);
  s.add(band(hb.slice(8), { tuba: true, pump: true, violas: true, timp: true, drums: 'drive' }), B + at(9));
  s.put('lead', B, HOOK_F).put('oboe', B, HOOK_F).put('picc', B, up(HOOK_F, 12));
  s.put('clar', B, up(HOOK_F, -12));
  s.put('leadTp', B + at(9), up(HOOK_F.slice(8 * BAR), -12)).put('leadTb', B + at(13), up(HOOK_F.slice(12 * BAR), -24));
  // the carousel turning: spiccato strings round each chord's fifth
  s.put('race', B, hb.flatMap((c) => {
    const f = near(c.fifth, 67);
    return Array.from({ length: BAR }, (_, k) => f + [0, -1, 0, 1][k % 4]);
  }));
  s.add(pads(hb.slice(8), ['choirLo', 'choirMid', 'choirHi'], 55), B + at(9));
  starRing(s, B + at(13), keyF);
  crack(s, B + at(13), keyF);
  s.put('laughVox', B + at(14), laugh('A5')).put('giggle', B + at(14), up(laugh('A5'), -12));
  s.hit('crash', B).hit('crash', B + at(9)).hit('impact', B + at(9)).hit('gong', B + at(9)).hit('crash', B + at(13));
  s.put('braam', B + at(9), hold('D3', BAR)).put('braamLow', B + at(9), hold('D2', BAR));
  s.put('roll', B + at(16), Array(BAR).fill('x'));
  swellInto(s, 32 * BAR);
  return s.done();
})();

// -------------------------------------------- chaos (phase 4, all at once)
const chaos = (() => {
  const s = score('chaos', 44 * BAR);
  const hb = barsOf(HOOK_CHORDS);
  // 1-16: the hook at full size, little stars raining over it; from here the
  // band is at its heaviest (`heavy`: the extra octave of basses)
  s.add(band(hb, { tuba: true, pump: true, pah: true, timp: true, heavy: true, drums: 'chaos' }));
  s.put('lead', 0, HOOK).put('leadFl', 0, HOOK).put('picc', 0, up(HOOK, 12)).put('piano', 0, HOOK);
  s.put('leadTp', 0, up(HOOK, -12)).put('leadTb', 0, up(HOOK, -24));
  s.put('race', 0, race(hb, 62));
  s.add(pads(hb, ['choirLo', 'choirMid', 'choirHi'], 55));
  hb.forEach((c, i) => {
    if (i === 12) return;
    const g = near(c.root, 84);
    if (fits('glock', starNotes(g))) s.put('starGlock', at(i + 1) + 4, starFall(g, { lengths: STAR_LENGTHS_WALTZ, unit: 1 }));
  });
  starRing(s, at(13), 'D');
  crack(s, at(13), 'D');
  s.put('braam', 0, hold('D3', BAR)).put('braamLow', 0, hold('D2', BAR)).hit('gong', 0).hit('impact', 0);
  for (let k = 0; k < 8; k++) s.hit('crash', at(1 + 2 * k));
  // 12: the hook's peak, the E flat over the B, hit by everyone at once. (The
  // Last Dance's "one more song" ends with her arm slamming down on this ONE,
  // and the music stops half a second later. Draft, 22 November 2026.)
  s.put('stabHi', at(12), hold('Eb5', 4)).put('stabMid', at(12), hold('B4', 4)).put('stabLo', at(12), hold('B2', 4));
  s.put('braam', at(12), hold('G2', 6)).put('braamLow', at(12), hold('G1', 6));
  s.put('timpani', at(12), [near(7, 41)]).hit('impact', at(12)).hit('taiko', at(12));
  s.put('laughVox', at(8) + 4, haha('A5').slice(0, 8)).put('laughVox', at(14), laugh('A5')).put('giggle', at(14), up(laugh('A5'), -12));
  // 17-24: the hook cracks: up a semitone into E flat minor, then down a
  // tritone into A flat minor; she laughs in every gap
  const B = at(17);
  const key = (k, shift, chords) => {
    const b = B + 4 * k * BAR;
    const bars = barsOf(chords);
    const line = up(HOOK.slice(0, 4 * BAR), shift);
    s.add(band(bars, { tuba: true, pump: true, pah: true, timp: true, heavy: true, drums: 'chaos' }), b);
    s.put('lead', b, line).put('leadFl', b, line).put('picc', b, up(line, 12)).put('leadTp', b, up(line, -12)).put('leadTb', b, up(line, -24));
    s.put('race', b, race(bars, 62));
    s.add(pads(bars, ['choirLo', 'choirMid', 'choirHi'], 55), b);
    s.put('laughVox', b + BAR + 6, haha(line[0] + 7).slice(0, 6));
    s.put('laughVox', b + 3 * BAR + 6, haha(line[0] + 9).slice(0, 6));
    s.hit('crash', b).hit('gong', b).hit('crash', b + 2 * BAR);
    s.put('creak', b + 2 * BAR + 3, [60 + k * 3]);
  };
  key(0, 1, 'Ebm Bb/D Gb/Db Ab/C');
  key(1, -6, 'G#m D#/G B/F# C#/F');
  // 25-32: the lonely line at full size, the whole orchestra, under her
  // laughter: what's underneath, out loud at last
  const C = at(25);
  const lb = barsOf(LONELY_CHORDS).slice(0, 8);
  const big = LONELY.slice(0, 8 * BAR);
  s.add(band(lb, { tuba: true, pump: true, pah: true, timp: true, heavy: true, drums: 'chaos' }), C);
  s.put('lead', C, big).put('oboe', C, big).put('picc', C, up(big, 12)).put('leadTp', C, up(big, -12)).put('choirBig', C, up(big, -12));
  s.put('leadTb', C, up(big, -24)).put('horns', C, up(big, -24));
  s.add(pads(lb, ['choirLo', 'choirMid'], 52), C);
  s.put('race', C, race(lb, 62));
  s.put('glitter', C + at(2), up(laugh('A6'), 0)).put('glitter', C + at(6), up(laugh('C7'), 0));
  s.put('braam', C, hold('D3', BAR)).put('braamLow', C, hold('D2', BAR));
  s.hit('crash', C).hit('impact', C).hit('gong', C).hit('crash', C + at(5));
  s.put('laughVox', C + at(8), laugh('C#6')).put('giggle', C + at(8), up(laugh('C#6'), -12));
  s.put('roll', C + at(8) + 6, Array(6).fill('x'));
  // 33-36: the star over the bar lines once more, everyone, and it lands
  const D = at(33);
  s.add(band(barsOf('Bb E7/G# Dm'), { pump: true, pah: true, heavy: true }), D);
  const hemi = { lengths: STAR_LENGTHS_WALTZ, unit: 6 };
  const H = starFall('D5', hemi);
  s.put('lead', D, H).put('leadFl', D, H).put('picc', D, up(H, 12)).put('leadTp', D, up(H, -12));
  s.put('leadTb', D, up(H, -24)).put('horns', D, up(H, -24)).put('choirBig', D, up(H, -12)).put('oboe', D, H);
  starRing(s, D, 'D', hemi);
  // little stars tumbling in 16ths round the big one
  for (let k = 0; k < 4; k++) s.put('race', D + 6 * k, starFall(k % 2 ? 'A5' : 'D5', { lengths: STAR_LENGTHS_WALTZ, unit: 1 }));
  for (const [p, n] of [[0, 'Bb1'], [6, 'Bb1'], [12, 'G#1'], [24, 'D2']]) {
    s.put('tuba', D + p, hold(n, 6)).put('timpani', D + p, [near(pcOf(n), 41)]).hit('kick', D + p).hit('crash', D + p);
  }
  s.put('creak', D + 12, [61]);
  s.put('braam', D + 24, hold('D3', 2 * BAR)).put('braamLow', D + 24, hold('D2', 2 * BAR));
  s.hit('gong', D + 24).hit('impact', D + 24);
  s.put('timpRoll', D + 12, hold(44, 12));
  s.put('laughVox', at(36) + 2, laugh('D6', 10)).put('giggle', at(36) + 2, up(laugh('D6', 10), -12));
  // 37-40: MIDNIGHT. The clock strikes twelve again, and this time it is
  // the biggest bell on the ship: a stroke a beat (the ship's bell, the same
  // bell an octave down, the piano's lowest D with the pedal down, the big
  // drum), over a D the basses never let go of. Above it the strings climb a
  // step a bar, D minor, E flat (her Neapolitan), G minor over D, A7, the way
  // the gaps climb the clock face in the Last Dance (whose twelve rings of
  // light strike on these twelve beats: fairweatherFinale.js, MIDNIGHT). A
  // layer joins each bar; the twelfth stroke is the gong. The music box star
  // still falls on top of it all. (Draft, 22 November 2026: this was a quiet
  // reprise of the intro, 7 dB under the chaos round it.)
  const E = at(37);
  const mb = barsOf('Dm Eb/D Gm/D A7');
  for (let k = 0; k < 12; k++) {
    const p = E + 4 * k;
    s.put('clock', p, [midi('D4')]).put('clockBig', p, [midi('D4')]).put('clockLow', p, [midi('D2')]);
    // (the drums join a bar in, and double a bar after that: a crescendo)
    if (k >= 3) s.hit('taiko', p);
    if (k >= 6) s.hit('taikoHi', p + 2);
  }
  s.add(band(mb, { timp: true }), E);
  s.put('contra', E, hold('D1', 4 * BAR)).put('lowTrem', E, hold('D3', 4 * BAR));
  for (let b = 0; b < 4; b++) s.hit('kick', E + at(1 + b));
  // the strings climbing: F, G, B flat, C sharp on top
  s.put('trem', E, [...hold('F5', BAR), ...hold('G5', BAR), ...hold('Bb5', BAR), ...hold('C#6', BAR)]);
  s.put('tremLo', E, [...hold('A4', BAR), ...hold('Bb4', BAR), ...hold('D5', BAR), ...hold('E5', BAR)]);
  s.add(pads(mb.slice(1), ['choirLo', 'choirMid', 'choirHi'], 55), E + at(2));
  s.put('horns', E + at(3), [...hold('Bb3', BAR), ...hold('A3', BAR)]);
  s.put('choirBig', E + at(3), [...hold('D5', BAR), ...hold('E5', BAR)]);
  s.put('stabHi', E + at(4), hold('C#5', BAR)).put('stabMid', E + at(4), hold('G4', BAR)).put('stabLo', E + at(4), hold('A2', BAR));
  s.put('timpRoll', E + at(4), hold(near(9, 41), BAR));
  s.put('roll', E + at(4), Array(BAR).fill('x'));
  s.put('box', E, starFall('D6', { unit: 3 }));
  starRing(s, E, 'D', { lengths: STAR_LENGTHS, unit: 3, bells: false, loud: false });
  s.hit('impact', E);
  // the twelfth stroke
  s.hit('gong', E + 44).hit('crash', E + 44);
  s.put('laughFar', E + at(2) + 2, laugh('A5', 10));
  // 41-44: the band again at full drive, hits across the bar lines, the
  // strings racing, into the hook (or, in the Last Dance, into ONE MORE SONG:
  // 'chaos' again from its first bar)
  const F = at(41);
  s.add(band(barsOf('Dm Bb'), { tuba: true, pump: true, heavy: true, drums: 'drive' }), F);
  hemiola(s, F, ['Dm', 'Dm', 'Bb']);
  s.add(band(barsOf('Gm A7'), { tuba: true, pump: true, heavy: true, drums: 'drive' }), F + at(3));
  hemiola(s, F + at(3), ['Gm', 'Eb', 'A7']);
  s.put('race', F, race(barsOf('Dm Bb Gm A7'), 62));
  s.add(pads(barsOf('Dm Bb Gm A7'), ['choirLo', 'choirMid', 'choirHi'], 55), F);
  s.put('trem', F, [...hold('D6', 2 * BAR), ...hold('D6', BAR), ...hold('E6', BAR)]);
  // her giggle in the trumpets and violins, climbing a chord tone a bar
  ['A4', 'Bb4', 'D5', 'E5'].forEach((n, k) => {
    const f = midi(n);
    const giggle = [f + 1, '-', f, '-', f - 1, '-', f, '-', '.', '.', '.', '.'];
    s.put('burst', F + at(1 + k) + 2, giggle.slice(0, 10)).put('burstLo', F + at(1 + k) + 2, up(giggle, -12).slice(0, 10)).put('lead', F + at(1 + k) + 2, up(giggle, 12).slice(0, 10));
    s.hit('crash', F + at(1 + k));
  });
  s.put('timpRoll', F + at(3), hold(near(9, 41), 2 * BAR - 1));
  s.put('roll', F + at(3), Array(2 * BAR).fill('x'));
  s.put('laughVox', F + at(4) + 2, laugh('A5', 10)).put('giggle', F + at(4) + 2, up(laugh('A5', 10), -12));
  swellInto(s, 44 * BAR);
  return s.done();
})();

// ------------------------------------------------------------ the players
// Where a note lands too far from any recording (more than two semitones),
// it moves by octaves to the nearest that fits (or stays put if none does).
function settleNotes(instruments, sections) {
  const reach = (sample, n) => Math.min(...SAMPLE_SETS[sample].notes.map((r) => Math.abs(r - n))) <= 2;
  for (const section of Object.values(sections)) {
    for (const [track, steps] of Object.entries(section)) {
      const sample = instruments[track]?.sample;
      if (!sample || instruments[track].drum || track.startsWith('glitter') || track.startsWith('star') || track === 'box') continue;
      for (let i = 0; i < steps.length; i++) {
        if (typeof steps[i] !== 'number' || reach(sample, steps[i])) continue;
        const moved = [-12, 12, -24, 24].map((k) => steps[i] + k).find((m) => reach(sample, m));
        if (moved != null) steps[i] = moved;
      }
    }
  }
  return sections;
}

const instruments = {
  // the tune
  lead: { ...ORCHESTRA.violins, volume: 0.3 },
  leadFl: { sample: 'flute', volume: 0.24, attack: 0.01, release: 0.12, reverb: 0.35, pan: 0.15, humanize: { time: 0.005, volume: 0.1 } },
  picc: { sample: 'piccolo', volume: 0.13, attack: 0.01, release: 0.1, reverb: 0.35, pan: 0.25, humanize: { time: 0.005, volume: 0.1 } },
  oboe: { sample: 'oboe', volume: 0.28, attack: 0.02, release: 0.15, reverb: 0.4, pan: -0.1, humanize: { time: 0.006, volume: 0.1 } },
  clar: { sample: 'clarinet', volume: 0.2, attack: 0.02, release: 0.15, reverb: 0.4, pan: 0.2, humanize: { time: 0.006, volume: 0.1 } },
  leadTp: { ...ORCHESTRA.trumpets, volume: 0.3 },
  leadTb: { ...ORCHESTRA.trombones, volume: 0.26 },
  horns: { ...ORCHESTRA.horns, volume: 0.28 },
  // the ballroom piano
  piano: { sample: 'grandPiano', volume: 0.22, release: 0.2, reverb: 0.35, pan: -0.15, humanize: { time: 0.006, volume: 0.12 } },
  pianoLo: { sample: 'grandPiano', volume: 0.14, release: 0.2, reverb: 0.35, pan: -0.25, humanize: { time: 0.006, volume: 0.12 } },
  // the lonely line, and the fiddle
  lonely: { ...ORCHESTRA.violinsHigh, volume: 0.24, attack: 0.12, release: 0.5 },
  lonelyLo: { sample: 'violas', volume: 0.16, attack: 0.12, release: 0.5, reverb: 0.4, pan: 0.2 },
  solo: { ...ORCHESTRA.soloViolin, volume: 0.42, attack: 0.05, release: 0.6, reverb: 0.55, humanize: { time: 0.01, volume: 0.08 } },
  solo2: { ...ORCHESTRA.soloViolin, volume: 0.3, attack: 0.05, release: 0.6, detune: -12, reverb: 0.55, pan: -0.1 },
  // brass calls and hits
  burst: { ...ORCHESTRA.trumpets, volume: 0.34, release: 0.12 },
  burstLo: { ...ORCHESTRA.trombones, volume: 0.28, release: 0.12 },
  stabHi: { ...ORCHESTRA.trumpets, volume: 0.28, release: 0.12 },
  stabMid: { ...ORCHESTRA.horns, volume: 0.28, release: 0.15 },
  stabLo: { ...ORCHESTRA.trombones, volume: 0.28, release: 0.15 },
  braam: { ...ORCHESTRA.braam, volume: 0.45 },
  braamLow: { ...ORCHESTRA.braamLow, volume: 0.45 },
  // the band
  tuba: { ...ORCHESTRA.tuba, volume: 0.4, release: 0.15, humanize: { time: 0.004, volume: 0.1 } },
  basses: { ...ORCHESTRA.basses, volume: 0.38 },
  // the chaos's extra weight: the basses held through the bar, a second tuba
  contra: { ...ORCHESTRA.basses, volume: 0.4, pan: 0, attack: 0.02, release: 0.2 },
  tubaBig: { ...ORCHESTRA.tuba, volume: 0.3, release: 0.2, pan: 0.1 },
  cellosPump: { ...ORCHESTRA.pound, volume: 0.27 },
  cellos: { sample: 'cellos', volume: 0.24, attack: 0.03, release: 0.3, reverb: 0.4, pan: -0.25 },
  pahLo: { sample: 'horns', volume: 0.15, release: 0.1, reverb: 0.35, pan: -0.15, humanize: { time: 0.005, volume: 0.15 } },
  pahHi: { sample: 'horns', volume: 0.15, release: 0.1, reverb: 0.35, pan: 0.15, humanize: { time: 0.005, volume: 0.15 } },
  violaLo: { sample: 'violas', volume: 0.15, attack: 0.02, release: 0.12, reverb: 0.35, pan: 0.2, humanize: { time: 0.005, volume: 0.12 } },
  violaHi: { sample: 'violas', volume: 0.13, attack: 0.02, release: 0.12, reverb: 0.35, pan: 0.3, humanize: { time: 0.005, volume: 0.12 } },
  violaOst: { sample: 'violas', volume: 0.2, attack: 0.01, release: 0.08, reverb: 0.3, pan: 0.25, humanize: { time: 0.005, volume: 0.12 } },
  race: { ...ORCHESTRA.race, volume: 0.32 },
  trem: { sample: 'violinsTrem', volume: 0.18, attack: 0.6, release: 0.4, reverb: 0.45, pan: 0.2 },
  tremLo: { sample: 'violasTrem', volume: 0.15, attack: 0.6, release: 0.4, reverb: 0.45, pan: -0.2 },
  lowTrem: { sample: 'cellosTrem', volume: 0.2, attack: 0.6, release: 0.8, reverb: 0.5, pan: -0.2 },
  // harp and glitter
  harp: { sample: 'harp', volume: 0.18, ring: true, reverb: 0.45, pan: -0.25, humanize: { time: 0.006, volume: 0.15 } },
  harpHi: { sample: 'harp', volume: 0.15, ring: true, reverb: 0.45, pan: -0.15, humanize: { time: 0.006, volume: 0.15 } },
  harpLo: { sample: 'harp', volume: 0.22, ring: true, reverb: 0.4, pan: -0.3, humanize: { time: 0.006, volume: 0.1 } },
  harpRun: { sample: 'harp', volume: 0.16, ring: true, reverb: 0.5, pan: 0.3, humanize: { time: 0.006, volume: 0.15 } },
  comet: { sample: 'flute', volume: 0.2, attack: 0.01, release: 0.1, reverb: 0.45, pan: 0.3, humanize: { time: 0.004, volume: 0.15 } },
  glitter: { sample: 'glock', volume: 0.09, ring: true, reverb: 0.6, pan: 0.4, humanize: { time: 0.004, volume: 0.2 } },
  glass: { sample: 'glass', volume: 0.12, ring: true, reverb: 0.7, pan: -0.3 },
  // the music box, a little flat; the clock
  box: { sample: 'glock', volume: 0.2, ring: true, detune: -22, drift: 8, wow: { cents: 12, rate: 0.5 }, reverb: 0.55, pan: 0.2, echo: { time: 0.333, feedback: 0.25, mix: 0.2 } },
  clock: { sample: 'chimes', volume: 0.17, ring: true, detune: -8, reverb: 0.6, pan: -0.2, humanize: { time: 0.004, volume: 0.08 } },
  // midnight in the chaos: the same bell an octave down, and the piano's lowest D, pedal down (draft)
  clockBig: { sample: 'chimes', volume: 0.24, ring: true, detune: -1208, reverb: 0.6, pan: 0.1, humanize: { time: 0.003, volume: 0.06 } },
  clockLow: { sample: 'grandPiano', volume: 0.22, ring: true, release: 1.2, reverb: 0.55, pan: -0.1, humanize: { time: 0.003, volume: 0.06 } },
  // the star's own bells (starRing), in tune
  starBells: { sample: 'chimes', volume: 0.36, ring: true, reverb: 0.5, pan: -0.05, humanize: { time: 0.003, volume: 0.06 } },
  starGlock: { sample: 'glock', volume: 0.24, ring: true, reverb: 0.5, pan: 0.15, echo: { time: 0.333, feedback: 0.2, mix: 0.15 } },
  // ...and the star sung out on top (starRing, `loud`)
  starVn: { ...ORCHESTRA.violins, volume: 0.36, attack: 0.01, release: 0.3, pan: 0 },
  starFl: { sample: 'flute', volume: 0.26, attack: 0.01, release: 0.2, reverb: 0.4, pan: 0.1 },
  starTp: { ...ORCHESTRA.trumpets, volume: 0.34, release: 0.2, pan: -0.05 },
  // the calm: a softer solo violin, and a choir a long way off, for the star's own section
  soloSoft: { ...ORCHESTRA.soloViolin, volume: 0.26, attack: 0.08, release: 0.8, reverb: 0.65, humanize: { time: 0.01, volume: 0.08 } },
  humFar: { sample: 'choir', volume: 0.06, attack: 1.5, release: 2, muffle: 1500, reverb: 0.85, pan: -0.15 },
  humFar2: { sample: 'choir', volume: 0.05, attack: 1.5, release: 2, muffle: 1500, reverb: 0.85, pan: 0.15 },
  // voices: her laugh, staccato and never quite in tune; the choir
  laughVox: { sample: 'choir', volume: 0.32, attack: 0.005, release: 0.07, drift: 25, reverb: 0.5, pan: 0.15, humanize: { time: 0.008, volume: 0.2 } },
  giggle: { sample: 'violinsSpic', volume: 0.16, release: 0.05, drift: 20, reverb: 0.4, pan: -0.2, humanize: { time: 0.005, volume: 0.2 } },
  laughFar: { sample: 'choir', volume: 0.2, attack: 0.005, release: 0.1, detune: -20, drift: 30, muffle: 1800, reverb: 0.8, pan: -0.35, echo: { time: 0.333, feedback: 0.35, mix: 0.35 } },
  choirBig: { sample: 'choir', volume: 0.28, attack: 0.06, release: 0.5, reverb: 0.55, pan: 0.05 },
  choirLo: { sample: 'choir', volume: 0.12, attack: 0.25, release: 0.6, reverb: 0.55, pan: -0.2 },
  choirMid: { sample: 'choir', volume: 0.12, attack: 0.25, release: 0.6, reverb: 0.55 },
  choirHi: { sample: 'choir', volume: 0.12, attack: 0.25, release: 0.6, reverb: 0.55, pan: 0.2 },
  hum: { sample: 'choir', volume: 0.12, attack: 0.8, release: 1.2, reverb: 0.7, pan: -0.15 },
  humMid: { sample: 'choir', volume: 0.1, attack: 0.8, release: 1.2, reverb: 0.7, pan: 0.15 },
  humHigh: { sample: 'choir', volume: 0.08, attack: 0.8, release: 1.2, reverb: 0.7 },
  // percussion
  timpani: { ...ORCHESTRA.timpani, volume: 0.46 },
  taiko: { ...ORCHESTRA.taiko, volume: 0.42 },
  taikoHi: { ...ORCHESTRA.taikoHigh, volume: 0.24 },
  timpRoll: { ...ORCHESTRA.timpRoll, volume: 0.3 },
  kick: { ...ORCHESTRA.bassDrum, volume: 0.6, humanize: { time: 0.003, volume: 0.12 } },
  snare: { ...ORCHESTRA.snare, volume: 0.32 },
  rim: { ...ORCHESTRA.rim, volume: 0.18 },
  roll: { ...ORCHESTRA.roll, volume: 0.18 },
  hats: { sample: 'hatClosed', drum: 'sample', volume: 0.16, ring: true, reverb: 0.15, pan: 0.25, humanize: { time: 0.004, volume: 0.3 } },
  hatOpen: { sample: 'hatOpen', drum: 'sample', volume: 0.12, ring: true, reverb: 0.2, pan: 0.25 },
  ride: { sample: 'ride', drum: 'sample', volume: 0.14, ring: true, reverb: 0.25, pan: -0.25, humanize: { time: 0.004, volume: 0.25 } },
  crash: { ...ORCHESTRA.crash, volume: 0.28 },
  gong: { ...ORCHESTRA.gong, volume: 0.38 },
  gongSoft: { ...ORCHESTRA.gong, volume: 0.16 },
  impact: { ...ORCHESTRA.impact, volume: 0.55 },
  swell: { ...ORCHESTRA.swell, volume: 0.28 },
  // the ship: her wood
  creak: { sample: 'shipTimbers', volume: 0.42, ring: true, detune: -200, reverb: 0.45, pan: -0.35, humanize: { time: 0.02, volume: 0.2 } },
};

const sections = settleNotes(instruments, { midnight, guest, laughter, spin, strike, masquerade, chaos });

export const FIGUREHEAD_BATTLE_THEME = {
  title: SONG,
  bpm: 180,
  stepsPerBeat: 4,
  volume: 1.08,
  instruments,
  sections,
  order: ['midnight', 'guest', 'laughter', 'spin', 'strike', 'masquerade', 'chaos'],
  loopFrom: 1,
};
