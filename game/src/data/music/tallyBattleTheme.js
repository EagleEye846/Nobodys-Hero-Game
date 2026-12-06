import { melody, midi, transpose } from '../../audio/notation.js';
import { ORCHESTRA } from './parts/usurper.js';
import { starFall, starNotes, STAR_LENGTHS } from './parts/starGuardians.js';
import { SAMPLE_SETS } from '../../audio/sampleSets.js';

// "Present and Correct" (draft; made bigger on 21 November 2026): the fight
// with QUIRE, the Welcome Register, chapter
// 3's secret star guardian. The old city kept one great ledger of everyone
// who promised to be present the day the Hero came, and counted it every
// night. A splinter of the Fallen Star went into its binding, the book wished
// on it that the count would come out right, and now it counts by itself,
// and the sum never comes out. Fussy, fast, over-polite,
// losing its place and starting again from the top. Eerie and funny at once.
//
// So the song is a count: a harpsichord (a bright grand piano, two of them
// a little apart, with short releases and a pizzicato edge on every note),
// pizzicato strings, and the clerk's desk as the drum kit: real typewriter
// keys on the beat, a real pencil scratching between, a rubber stamp (tenor
// drum and claps) on every fifth stroke, and the typewriter's bell (the ride
// cymbal's bell) at the end of every line. A pen scratching in a quiet room,
// and then a whole room of pens. B minor, 5/8, fast.
//
// THREE TUNES:
//   THE COUNT (the hook): the dead city's own tune ("What They Built for
//     Him", valleyTheme.js) opens F# E D C#, falling a step at a time. Quire
//     counts it in fives, like a tally mark: four strokes (F# E D C#, the
//     valley's cell) and the fifth cutting across them, a leap up to B (the
//     stroke through the gate). One tally a 5/8 bar. Then the stroke falls
//     short (A), the count slips up a step, it loses its place (C# B A# B, C#
//     B A# B) and starts again twice as fast, two tallies a bar; and the
//     answer to all that counting is THE FALLING STAR, two whole bars of it
//     in its own rhythm (quick, quick, a breath, long), landing on the
//     stamp.
//   THE FALLING STAR (parts/starGuardians.js: tonic, fifth, flat fifth,
//     tonic): every star guardian's. Its own bells ring it every time it
//     falls (tubular bells and glockenspiel, in tune: starRing, the same as
//     "Star Aboard"): at the very start, alone; as the answer to every hook
//     (in F#, the dominant, so it falls home, or in whatever key the hook
//     has jumped to); after the roll call, where the Hero's name is called
//     and nobody answers; as the whole tune of the calm in the middle (the
//     Recount, below), then tumbling in 16ths into the Margins; cascading
//     on every bar there; then a whole loud section of its own (the Shard,
//     below); and at the end of the loop the whole room plays it in B, the
//     diminished chord under the slip, landing home.
//     And in the big sections it is never buried: wherever it answers the
//     hook it is sung out ON TOP of the band on its own loud voices
//     (violins and trumpets together and a flute an octave over, with the
//     bells), the punchline of the count.
//     Cut to one 5/8 bar (STAR5) it keeps its breath and lands on the last
//     8th, the fifth stroke, with the stamp.
//   THE ROLL CALL: a trumpet calling names on one note (D D D-E-F# G), the
//     choir answering "pre-sent" on a falling third. The last name is the
//     Hero's, and nobody answers it.
//
// THE SHARD: the star's own passage, the way every star guardian gets one
// (as Deltarune's secret bosses each take the same tune somewhere of their
// own). After the count breaks at the end of the Margins, the star is the
// tune: four notes, never bent out of shape, only moved, sped up, slowed
// down and counted. In Quire's hands that means a harpsichord, the desk,
// and fives: the star cut to a 5/8 bar and answered by itself in 16ths;
// five stars on the brass across eight bars, against the harpsichord
// counting one a bar like a tally mark; then the star climbing a step at a
// time to a C major chord on its slip, a tritone from home. (The Rising
// Star stays where it is, kept for the true ending.)
//
// And the valley's tune itself, whole, in 7/8, over the city's rain (its D A
// E patter, here on the harpsichord) with the bass moving under it: what the
// ledger was kept for.
//
// MAKING IT BIG (21 November 2026, measured against the same three tracks
// as Fairweather's song: The World Revolving, Hammer of Justice and Cutie
// Mew Mew Magic). The harpsichord and the typewriter stay as the flavour,
// but the orchestra drives: racing spiccato violins in 16ths under every
// loud section, so every part is moving; the hook jumps key halfway
// through most times it comes round (C minor, D minor, then a semitone
// higher every eight bars in the Margins, B, C, C sharp) and the end of
// the loop rides through C sharp minor and D minor before it lands home;
// and the weight climbs through the loop: the first hook has only the
// pizzicato bass, then the basses come in, then the tuba (the late fees'
// second half and the Margins), and only the Shard's climb and the ride
// home have the basses held under every bar and a second tuba. The quiet
// middle is now a real calm, and the star's: no bass at all, no drums,
// about three notes a second, ten decibels and more under the loud parts.
//
// 5/8 at 150 crotchets a minute, one step a 16th: a bar of 5/8 is 10 steps,
// exactly one second (a 7/8 bar is 1.4 s). The intro plays once (12 s); then
// it loops from 'rollCall', about 3m13s:
//
//   section    time          what happens
//   quill      (once, 12s)   one pencil in a quiet room; the star on the
//                             glass; the harpsichord counts four and stops;
//                             counts four and STAMPS the fifth; the desk
//                             starts up and speeds into the hook
//   rollCall   0:00-0:32     PHASE 1. THE COUNT on the harpsichord over the
//                             pizzicato and the typewriter, the star on top
//                             at 0:06; then the flute and violins with the
//                             drums, the hook jumping up into C minor
//                             halfway and the star landing on G (0:14); the
//                             roll call (a name, "pre-sent", a name,
//                             "pre-sent", the Hero's name, nothing: only the
//                             star, softly); the count again with everyone,
//                             the valley's tune under it, jumping into D
//                             minor, the star on A (0:30)
//   ledger     0:32-0:59     THE VALLEY'S TUNE in 7/8: the city's rain patter
//                             on the harpsichord (D A E, never changing), the
//                             bass moving under it (G F# B C...), the tune on
//                             flute and violins, then a tone higher on the
//                             solo violin and choir with the basses and the
//                             racing strings; two bars of the count
//                             accelerating
//   lateFees   0:59-1:27     PHASE 2. THE SUMS GO WRONG: no two bars the same
//                             length (10, 10, 11, 9, 12, 8, 13, 7...), the count
//                             squeezed and stretched to fit, a stroke missing
//                             here, stuttered there, over a bass sliding down
//                             a semitone a bar (and the tuba once the chords
//                             slip); the brass come in on it; the bell rings
//                             in the wrong places; stamp, stamp, and the star
//   recount    1:27-1:55     THE CALM, AND THE STAR'S (45% in): everything
//                             stops. One pencil. The star slowly on the glass
//                             and the bells; then the star as the whole tune
//                             on a low clarinet, from B, G, E and F#, the
//                             harp three times a bar, a choir behind a door, the
//                             music box answering; then a solo violin far off
//                             with the clarinet a bar behind, and the music
//                             box tries to tally it and only gets to four. No
//                             bass, no drums. Then the desk creeps back: the
//                             left hand, a key, the bass as a pluck, the
//                             pens, the count at full speed
//   margins    1:55-2:29     PHASE 3. CONTROLLED CHAOS, a semitone higher
//                             every eight bars: the count against the brass
//                             counting in dotted 8ths (B minor, the star on
//                             top at 2:01); the hook in canon a half bar
//                             apart with stars cascading (C minor, the star
//                             on G at 2:09); the hook in long notes on the
//                             brass while the harpsichord races (C sharp
//                             minor, the star on G sharp at 2:17); then home
//                             to B and the bars shrink (10, 9, 8... 2) until
//                             it can't keep up: a gong
//   shard      2:29-2:57     THE STAR'S OWN LOUD SECTION. The count broke:
//                             only the star's bells are left, in B, and the
//                             keys. Then the star as a tune on the
//                             harpsichord, sung on top: stated (cut to the
//                             bar, landing on the stamp), answered by itself
//                             in 16ths, then again on G, A and F#, each slip
//                             with its own chord, plucked. Then five stars in
//                             eight bars: the brass at the star's own pace,
//                             drifting across the 5/8 barlines and level
//                             again only at the end, while the harpsichord
//                             tallies it once a bar. Then the climb, the
//                             heaviest band yet: B, D, E, F#, the low brass
//                             answering each; on F# the slip gets a C major
//                             from the whole room, and the long note holds.
//                             The star ticked off faster and faster, a roll
//   home       2:57-3:13     THE RIDE HOME, the heaviest of all: the count's
//                             opening in C sharp minor, then D minor, then
//                             home in B minor with everyone; then the desk
//                             stops and the whole room plays the star in B
//                             (3:07); it lands on the fifth stroke with the
//                             stamp and a gong. Three typewriter keys, and
//                             round again to rollCall
//
//   present    (a coda: reached only by name, never in the loop) MERCY. The
//              count, slowly, on the harp, over a held F sharp; and this time
//              the fifth stroke isn't a leap across: it lands, on B, a held
//              B major chord, the strings, choir and glass. It comes out right.
//
// The fight starts a section for each phase (`musicFrom` in
// src/data/enemies/tally.js): 'lateFees' and 'margins'; the spare scene
// (tallySpared.js) plays 'present'. Each opens on a full bar.

const SONG = 'Present and Correct';
const BAR = 10;
const s16 = (text) => melody(text, 1);
const rest = (n) => Array(n).fill('.');
const up = transpose;
const sum = (list) => list.reduce((a, b) => a + b, 0);
const hold = (n, len) => [typeof n === 'number' ? n : midi(n), ...Array(len - 1).fill('-')];

// --- chords ---
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pcOf = (name) => (PC[name[0]] + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0) + 12) % 12;
// [root, third, fifth] as pitch classes, and the bass: 'Bm', 'F#', 'G#dim', 'D/F#'.
function chordOf(symbol) {
  const [main, over] = symbol.split('/');
  const m = main.match(/^([A-G][#b]?)(m|dim)?$/);
  if (!m) throw new Error(`${SONG}: can't read the chord '${symbol}'`);
  const root = pcOf(m[1]);
  const tones = [root, (root + (m[2] ? 3 : 4)) % 12, (root + (m[2] === 'dim' ? 6 : 7)) % 12];
  return { tones, bass: over ? pcOf(over) : root };
}
// A chord symbol moved `n` semitones ('Bm/A' up 2 is 'C#m/B'), and a run of
// bars with it: for the key changes.
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const shiftName = (name, n) => NAMES[(pcOf(name) + n + 120) % 12];
const shiftChord = (symbol, n) => symbol.split('/').map((part) => part.replace(/^[A-G][#b]?/, (r) => shiftName(r, n))).join('/');
const shiftBars = (bars, n) => bars.map((b) => ({ ...b, chord: shiftChord(b.chord, n) }));

// The lowest note of pitch class `pc` at or above `lo`.
const near = (pc, lo) => lo + (((pc - lo) % 12) + 12) % 12;
const timpRoot = (pc) => near(pc, 41);

// B minor, and over F sharp its leading note.
const MINOR = [11, 1, 2, 4, 6, 7, 9];
const scaleFor = (symbol) => (chordOf(symbol).tones[0] === 6 ? MINOR.map((p) => (p === 9 ? 10 : p)) : MINOR);
// `n` notes stepping down the scale from `top`.
function stepsDown(top, n, scale) {
  const out = [top];
  let x = top;
  while (out.length < n) {
    x--;
    if (scale.includes(((x % 12) + 12) % 12)) out.push(x);
  }
  return out;
}
// A tally over a chord: four strokes down the scale from the chord's fifth
// (over B minor: F# E D C#, the valley's cell), and the fifth stroke, the
// root above them, cutting across.
function tallyNotes(symbol, lo = 74) {
  const { tones } = chordOf(symbol);
  const top = near(tones[2], lo);
  const strokes = stepsDown(top, 4, scaleFor(symbol));
  return [...strokes, near(tones[0], top + 1)];
}

// --- the score ---
function score(name, length) {
  const tracks = {};
  const api = {
    length,
    put(track, at, steps) {
      if (at < 0 || at + steps.length > length) throw new Error(`${SONG} ${name}: '${track}' at ${at} (${steps.length} steps) runs past ${length}`);
      const t = (tracks[track] ??= rest(length));
      steps.forEach((s, i) => { if (s !== '.') t[at + i] = s; });
      return api;
    },
    add(layer, at = 0) {
      for (const [track, steps] of Object.entries(layer)) api.put(track, at, steps);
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

const barsOf = (chords, len = BAR) => chords.split(/\s+/).filter(Boolean).map((chord) => ({ len, chord }));
const lengthOf = (bars) => sum(bars.map((b) => b.len));
const startsOf = (bars) => bars.map((_, i) => sum(bars.slice(0, i).map((b) => b.len)));

// A note held `len` steps on a track (only over silence).
function note(track, at, n, len) {
  if (at >= track.length) return;
  track[at] = n;
  for (let k = 1; k < len && at + k < track.length; k++) if (track[at + k] === '.') track[at + k] = '-';
}

// The desk and the band, bar by bar. In every bar the last 8th is the
// stroke: the stamp lands on it (`stamp`), the typewriter's key comes back
// up, the pizzicato hits the chord. The beats before it are the count:
// kick on the first and third, the typewriter on each, a pencil between.
//   lh      the harpsichord's left hand, racing up and down the chord
//   bass    pizzicato bass on the one, walking into the next bar
//   pizz    the chord, plucked, on the one and the stroke
//   kick, snare ('stroke' or 'back'), stamp, hats, type, pen, ding (the
//   typewriter's bell, every fourth bar)
function desk(bars, o = {}) {
  const length = lengthOf(bars);
  const out = {};
  const T = (name) => (out[name] ??= rest(length));
  let at = 0;
  bars.forEach((bar, i) => {
    const { tones, bass } = chordOf(bar.chord);
    const [r, t, f] = tones;
    const len = bar.len;
    const stroke = Math.max(0, len - 2);
    if (o.lh) {
      const base = near(r, o.lh === true ? 54 : o.lh);
      const ladder = [base, near(t, base), near(f, base), base + 12, near(t, base) + 12, near(f, base) + 12];
      const shape = [0, 2, 3, 2, 4, 2, 3, 2, 5, 3, 1, 2, 4, 3];
      for (let k = 0; k < len; k++) T('lh')[at + k] = ladder[shape[k % shape.length]];
    }
    if (o.bass !== false) {
      const low = near(bass, 33);
      // the weight, climbing through the loop: 0 is the cellos plucking alone
      // (the very first hook), 1 the pizzicato bass, 2 adds the basses bowed short
      // in 8ths, 3 the tuba on the one and the stroke, 4 the basses held
      // under the whole bar and a second tuba (the end of the loop only)
      const w = o.weight ?? 1;
      const B = w >= 1 ? T('bass') : rest(length);
      note(B, at, low, 3);
      if (w >= 2) for (let k = 0; k < len; k += 2) note(T('basses'), at + k, low, 1);
      if (w >= 3) { note(T('tuba'), at, low, 4); if (len >= 6) note(T('tuba'), at + stroke, low, 2); }
      if (w >= 4) { note(T('contra'), at, low, len); note(T('tubaBig'), at, low, Math.min(6, len)); }
      if (o.cello !== false) note(T('celloPizz'), at, low + 12, 2);
      const next = bars[i + 1] ? near(chordOf(bars[i + 1].chord).bass, 33) : null;
      if (o.walk !== false && next != null && len >= 6) {
        const mid = near(f, low);
        note(B, at + Math.floor(len / 2) - (len % 2 ? 0 : 1), mid > low + 9 ? mid - 12 : mid, 2);
        if (next !== low) note(B, at + stroke, next + (next > low ? -1 : 1), 2);
      }
    }
    if (o.pizz) {
      for (const p of [at, at + stroke]) {
        note(T('pizzLo'), p, near(t, 62), 1);
        note(T('pizzHi'), p, near(f, 62), 1);
        note(T('pizzTop'), p, near(r, 69), 1);
      }
    }
    if (o.kick) {
      T('kick')[at] = 'x';
      if (len >= 8) T('kick')[at + 4] = 'x';
      if (o.kick === 'all') for (let k = 2; k < stroke; k += 2) T('kick')[at + k] = 'x';
    }
    if (o.snare === 'stroke' && len >= 4) T('snare')[at + stroke] = 'x';
    if (o.stamp && len >= 4) { T('stamp')[at + stroke] = 'x'; T('stampClap')[at + stroke] = 'x'; }
    if (o.hats) for (let k = 0; k < len; k += 2) T('hats')[at + k] = 'x';
    // (once the basses are in, a softer hat ticks the 16ths between: the
    // desk racing along with the strings)
    if (o.hats && (o.weight ?? 1) >= 2) for (let k = 1; k < len; k += 2) T('hatTick')[at + k] = 'x';
    if (o.open && i % 2 === 1 && len >= 4) T('hatOpen')[at + stroke] = 'x';
    if (o.type) {
      for (let k = 0; k < len; k += 2) {
        if (k === stroke && len >= 4) note(T('typeBack'), at + k, 67, 1);
        else note(T('type'), at + k, 60 + ((i * 3 + k * 5) % 7), 1);
      }
    }
    if (o.pen) for (let k = 1; k < len; k += 2) note(T('pen'), at + k, 60 + ((i + k * 2) % 6), 1);
    if (o.ding && i % 4 === 3 && len >= 4) T('ding')[at + stroke] = 'x';
    at += len;
  });
  return out;
}

// Held chords, a bar each, one track per voice ([root, third, fifth]).
function pads(bars, names, lo) {
  const out = {};
  names.forEach((name, v) => {
    out[name] = bars.flatMap((bar) => hold(near(chordOf(bar.chord).tones[v], lo), bar.len));
  });
  return out;
}
const roots = (bars, lo) => bars.flatMap((bar) => hold(near(chordOf(bar.chord).bass, lo), bar.len));
// Star glitter: high chord tones on the off 16ths.
function sparkle(bars, lo = 84, places = [1, 5, 7]) {
  return bars.flatMap((bar, i) => {
    const [r, t, f] = chordOf(bar.chord).tones;
    const tones = [near(r, lo), near(t, lo), near(f, lo), near(r, lo) + 12];
    const out = rest(bar.len);
    places.filter((p) => p < bar.len).forEach((p, k) => { out[p] = tones[(k + i) % 4]; });
    return out;
  });
}
// A tally squeezed or stretched into a bar of any length: the four strokes
// as evenly as they'll go, the fifth on the last 8th. Too short a bar and
// the count gets lost: it never gets to the fifth. Too long, and it
// stutters the stroke (starts again).
function countIn(symbol, len, lo = 74) {
  const [a, b, c, d, stroke] = tallyNotes(symbol, lo);
  const out = rest(len);
  if (len < 8) {
    const gap = Math.max(1, Math.floor(len / 4));
    [a, b, c, d].forEach((n, k) => { if (k * gap < len) out[k * gap] = n; });
    return out;
  }
  [a, b, c, d].forEach((n, k) => { out[k * 2] = n; });
  if (len === 8) return out;                          // lost count: no fifth
  if (len === 9) { out[8] = stroke; return out; }     // a hiccup of a fifth
  out[8] = stroke;
  out[9] = '-';
  for (let k = 10; k < len; k++) out[k] = k % 2 === 0 ? stroke : '-';  // again, again
  return out;
}
// The cymbal swell is loudest 3.18 s in (sampleSets.js): 32 steps.
const SWELL = [60, ...Array(31).fill('-')];
const late = (steps, by) => [...rest(by), ...steps.slice(0, steps.length - by)];
// Each step lasts k steps.
const stretch = (steps, k) => steps.flatMap((s) => [s, ...Array(k - 1).fill(s === '.' ? '.' : '-')]);

// ------------------------------------------------------------- the tunes
// THE COUNT, one 5/8 bar a line.
const HOOK = s16(`
  F#5 .  E5 .  D5 .   C#5 .  B5 -
  F#5 .  E5 .  D5 .   C#5 .  A5 -
  G5  .  F#5 . E5 .   D5  .  C#6 -
  C#6 B5 A#5 B5 C#6 B5 A#5 B5 F#5 -
  F#5 E5 D5 C#5 B5 F#5 E5 D5 C#5 A5
  G5 F#5 E5 D5 D6 G5 F#5 E5 D5 B5
  F#5 - C#5 - C5 - - - F#4 -
  - - - - - - A#4 - C#5 -
`);
const HOOK_CHORDS = 'Bm G A F# Bm G F# F#';
const hookBar = (b) => HOOK.slice(b * BAR, (b + 1) * BAR);
// The hook with its second half (the fast tallies and the star) lifted `n`
// semitones, chords and all, so the star lands in a new key: the tune
// jumping keys mid-flight. `key` is where the star then falls from.
function liftedHook(n) {
  const hb = barsOf(HOOK_CHORDS);
  return {
    line: [...HOOK.slice(0, 4 * BAR), ...up(HOOK.slice(4 * BAR), n)],
    bars: [...hb.slice(0, 4), ...shiftBars(hb.slice(4), n)],
    key: shiftName('F#', n),
  };
}
// The count running down a step, for the intro (where the hook's star
// answer would come too soon).
const COUNT_DOWN = s16('E5 D5 C#5 B4 G5 . F#5 . E5 .');
// The star cut to one 5/8 bar: quick, quick, a breath, and it lands on the
// last 8th, the fifth stroke, with the stamp.
const STAR5 = [1, 1, 2, 1];
const star5 = (tonic) => starFall(tonic, { lengths: STAR5 });
// The star at its own pace (quick, quick, a breath, long), each 8th `unit` steps.
const starSlow = (tonic, unit) => starFall(tonic, { unit });

// THE STAR'S OWN BELLS. Wherever the star falls, the tubular bells ring it
// and the glockenspiel rings it two octaves over, both in tune: the sound
// every star guardian's song shares ("Star Aboard" rings it the same way).
// Each only plays where all four notes sit on its recordings, so an octave
// jump never breaks the shape (the glass can't: its recordings span less
// than the star's octave).
const fits = (sample, notes) => notes.every((n) => SAMPLE_SETS[sample].notes.some((r) => Math.abs(r - n) <= 2));
const pcAny = (tonic) => (typeof tonic === 'number' ? ((tonic % 12) + 12) % 12 : pcOf(tonic));
// And unless `loud` is false (the quiet places: the intro, the Hero's
// unanswered name, the calm), the star is sung out ON TOP of the band on its
// own loud voices: violins and trumpets together, the flute an octave over,
// bright, so it is the punchline and never buried (21 November 2026).
function starRing(s, at, tonic, { lengths = STAR5, unit = 2, bells = true, glock = true, loud = true } = {}) {
  const pc = pcAny(tonic);
  const fall = (t) => starFall(t, { lengths, unit });
  const low = [near(pc, 58), near(pc, 58) - 12].find((t) => fits('chimes', starNotes(t)));
  const high = [near(pc, 79), near(pc, 67), near(pc, 91)].find((t) => fits('glock', starNotes(t)));
  if (bells && low != null) s.put('starBells', at, fall(low));
  if (glock && high != null) s.put('glock', at, fall(high));
  if (loud) {
    const vn = near(pc, 64);
    s.put('starVn', at, fall(vn)).put('starFl', at, fall(vn + 12)).put('starTp', at, fall(near(pc, 60)));
  }
  return s;
}
// A line moved by whole octaves (the first of `shifts` that works) so every
// note sits on the instrument's recordings.
const inReach = (sample, line, shifts = [0, -12, 12, -24, 24]) => {
  const notes = line.filter((n) => typeof n === 'number');
  const k = shifts.find((d) => fits(sample, notes.map((n) => n + d)));
  return up(line, k ?? shifts[0]);
};

// The valley's tune under the count, in long notes (8 bars of 5/8).
const UNDER = [...hold('F#3', 20), ...hold('E3', 10), ...hold('C#3', 10), ...hold('D3', 10), ...hold('D3', 10), ...hold('E3', 10), ...hold('C#3', 10)];

// THE ROLL CALL: a name on one note, then "pre-sent".
const CALLS = [
  s16('D5 . D5 . D5 E5 F#5 . G5 -'),
  s16('C#5 . C#5 . C#5 D5 E5 . F#5 -'),
  s16('G5 . G5 . G5 F#5 E5 . D5 -'),
  s16('F#5 . F#5 . F#5 G5 A#5 . B5 -'),
];
const ANSWERS = [s16('E5 - - - C#5 - - - . .'), s16('D5 - - - B4 - - - . .'), s16('E5 - - - A5 - - - . .')];
const CALL_CHORDS = 'G A F#m Bm G A F# F#';

// THE VALLEY'S TUNE (valleyTheme.js), a bar of its 12/8 to a bar of 7/8: the
// four dotted quarters become 4, 4, 3 and 3 16ths.
const VALLEY = [
  'F#5 - - -', 'E5 - D5 -', 'C#5 - - D5', 'E5 - - -', 'F#5 - G5 -', 'F#5 - E5 -', 'D5 - C#5 B4', 'C#5 - - -',
];
const VALLEY_HIGH = [
  'B5 - - -', 'A5 - G5 -', 'F#5 - - E5', 'F#5 - - -', 'G5 - - A5', 'B5 - A5 -', 'G5 - F#5 E5', 'F#5 - - -',
];
const SEVEN = [4, 4, 3, 3];
const inSeven = (lines) => lines.flatMap((line) => line.split(' ').flatMap((tok, k) => (tok === '-' ? Array(SEVEN[k]).fill('-') : hold(tok, SEVEN[k]))));
const VALLEY_CHORDS = 'G D/F# Bm C G D/F# Em F#m';
// The city's rain: D A E, low, top, middle, top, for ever.
const RAIN = [midi('D5'), midi('E6'), midi('A5'), midi('E6')];
const rain = (len) => Array.from({ length: len }, (_, k) => RAIN[k % 4]);


// The slip's own chord: a diminished chord built on the slip, which already
// holds the note the star is about to land on. (`lo`: as low as it goes.)
const slipChord = (tonic, lo) => {
  const n = near((pcAny(tonic) + 6) % 12, lo);
  return [n, n + 3, n + 6];
};
// The star counted like a tally: its four notes as four even strokes, and
// the fifth stroke back up at the top. It won't stay counted.
const starTally = (tonic) => {
  const [a, b, c, d] = starNotes(tonic);
  return [a, '.', b, '.', c, '.', d, '.', a, '-'];
};
// The star ticked off in 16ths, quick as a pen.
const starTick = (tonic) => starFall(tonic, { lengths: [1, 1, 1, 1], unit: 1 });

// ------------------------------------------------------------ quill (intro)
const quill = (() => {
  const s = score('quill', 12 * BAR);
  // 1-2: one pencil; a key; the star on the glass, over a low B
  s.put('penLine', 0, [66]).put('type', 7, [63]).put('penLine', 12, [66]).put('pen', 17, [67]);
  starRing(s, 0, 'B', { lengths: STAR_LENGTHS, loud: false });
  s.put('harp', 6, starSlow('B3', 2));
  s.put('lowTrem', 0, hold('B2', 4 * BAR));
  s.put('violas', 0, hold('F#3', 4 * BAR));
  // 3: the harpsichord counts four, and stops; 4: counts four and STAMPS
  s.put('harpsi', 2 * BAR, s16('F#5 . E5 . D5 . C#5 . . .'));
  s.put('type', 2 * BAR, [60, '.', 62, '.', 64, '.', 61]);
  s.put('harpsi', 3 * BAR, hookBar(0)).put('type', 3 * BAR, [60, '.', 62, '.', 64, '.', 61]).put('typeBack', 3 * BAR + 8, [67]);
  s.hit('stamp', 3 * BAR + 8).hit('stampClap', 3 * BAR + 8);
  s.put('pizzTop', 3 * BAR + 8, [midi('B4')]).put('bass', 3 * BAR + 8, [midi('B1'), '-']);
  // 5-8: the desk starts up: the left hand, the bass, the keys
  const run = barsOf('Bm G A F#');
  s.add(desk(run, { lh: true, type: true, stamp: true, ding: true }), 4 * BAR);
  s.put('harpsi', 4 * BAR, HOOK.slice(0, 4 * BAR));
  starRing(s, 7 * BAR, 'F#', { loud: false });
  // 9-12: faster: two tallies a bar, the drums, a roll and a swell
  const fast = barsOf('Bm G Em F#');
  s.add(desk(fast, { lh: true, type: true, pen: true, stamp: true, kick: true, hats: true, pizz: true, ding: true }), 8 * BAR);
  s.put('harpsi', 8 * BAR, [...hookBar(4), ...hookBar(5), ...COUNT_DOWN]).put('harpsi', 11 * BAR, s16('F#5 E5 D5 C#5 F#5 E5 D5 C#5 F#5 C#5'));
  s.put('roll', 10 * BAR, Array(2 * BAR).fill('x'));
  s.put('swell', 12 * BAR - SWELL.length, SWELL);
  return s.done();
})();

// ------------------------------------------------------- rollCall (phase 1)
const rollCall = (() => {
  const s = score('rollCall', 32 * BAR);
  const hook = barsOf(HOOK_CHORDS);
  const loud = { lh: true, pizz: true, type: true, pen: true, kick: true, snare: 'stroke', stamp: true, hats: true, open: true, ding: true };
  // 1-8: the count on the harpsichord, the pizzicato and the keys. The
  // lightest the band gets: the cellos plucking, no bass and no bass drum yet
  s.add(desk(hook, { lh: true, pizz: true, type: true, pen: true, stamp: true, hats: true, ding: true, weight: 0 }));
  s.put('harpsi', 0, HOOK).put('harpsiPluck', 0, HOOK);
  s.put('race', 4 * BAR, desk(hook.slice(4), { lh: 66, bass: false }).lh);
  starRing(s, 6 * BAR, 'F#', { lengths: STAR_LENGTHS });
  s.hit('crash', 0);
  // 9-16: the flute and violins, the drums; and halfway the count slips up
  // a semitone into C minor, so the star lands on G (Jevil's trick: the
  // tune jumps keys mid-flight), straight into the roll call's G
  const B2 = 8 * BAR;
  const lift = liftedHook(1);
  s.add(desk(lift.bars, { ...loud, weight: 2 }), B2);
  s.put('harpsi', B2, lift.line).put('flute', B2, up(lift.line, 12)).put('violins', B2, lift.line);
  s.put('race', B2, desk(lift.bars, { lh: 66, bass: false }).lh);
  s.add(pads(lift.bars, ['violas', 'hornLo', 'hornHi'], 54), B2);
  starRing(s, B2 + 6 * BAR, lift.key, { lengths: STAR_LENGTHS });
  s.put('trumpets', B2 + 4 * BAR, up(lift.line.slice(4 * BAR, 6 * BAR), -12));
  s.hit('crash', B2).hit('crash', B2 + 4 * BAR).hit('impact', B2 + 4 * BAR);
  // 17-24: the roll call: a name, "pre-sent"; the Hero's name: nothing
  const B3 = 16 * BAR;
  const call = barsOf(CALL_CHORDS);
  s.add(desk(call.slice(0, 7), { lh: true, pizz: true, type: true, pen: true, kick: true, snare: 'stroke', hats: true, weight: 2 }), B3);
  s.put('race', B3, desk(call.slice(0, 6), { lh: 66, bass: false }).lh);
  [0, 2, 4].forEach((b, k) => {
    s.put('trumpets', B3 + b * BAR, CALLS[k]).put('violins', B3 + b * BAR, up(CALLS[k], 12));
    s.put('callVox', B3 + (b + 1) * BAR, ANSWERS[k]).put('callLow', B3 + (b + 1) * BAR, up(ANSWERS[k], -12));
    s.hit('stamp', B3 + (b + 1) * BAR, B3 + (b + 1) * BAR + 4).hit('stampClap', B3 + (b + 1) * BAR + 4);
    s.put('pizzTop', B3 + (b + 1) * BAR + 4, [ANSWERS[k][4]]);
  });
  s.put('trumpets', B3 + 6 * BAR, CALLS[3]).put('violins', B3 + 6 * BAR, up(CALLS[3], 12)).put('flute', B3 + 6 * BAR, up(CALLS[3], 12));
  s.add(pads(call.slice(0, 7), ['choirLo', 'choirMid', 'choirHi'], 55), B3);
  s.hit('crash', B3);
  // bar 24: no answer. Only the star, the low F#, and a page rubbed out
  const b24 = B3 + 7 * BAR;
  starRing(s, b24, 'F#', { loud: false }).put('harp', b24, star5('F#4'));
  s.put('lowTrem', b24, hold('F#2', BAR)).put('pen', b24 + 6, [67]);
  s.put('lh', b24 + 6, s16('F#4 A#4 C#5 E5'));
  // 25-32: the count with everyone, the valley's tune under it; halfway it
  // jumps up a minor third into D minor, and the star answers on A
  const B4 = 24 * BAR;
  const lift3 = liftedHook(3);
  s.add(desk(lift3.bars, { ...loud, weight: 2 }), B4);
  s.put('harpsi', B4, lift3.line).put('flute', B4, up(lift3.line, 12)).put('violins', B4, lift3.line);
  s.put('trumpets', B4, up(lift3.line.slice(0, 6 * BAR), -12));
  s.put('cellos', B4, UNDER.slice(0, 4 * BAR)).put('hornLo', B4, UNDER.slice(0, 4 * BAR)).put('trombone', B4, UNDER.slice(0, 4 * BAR));
  s.put('cellos', B4 + 4 * BAR, up(UNDER.slice(4 * BAR, 6 * BAR), 3)).put('hornLo', B4 + 4 * BAR, up(UNDER.slice(4 * BAR, 6 * BAR), 3));
  // the star answer: the low brass under it, the slip bitten off
  s.put('trombone', B4 + 6 * BAR, starFall('A3')).put('hornHi', B4 + 6 * BAR + 4, hold('F#3', 4));
  s.put('race', B4, desk(lift3.bars, { lh: 66, bass: false }).lh);
  starRing(s, B4 + 6 * BAR, lift3.key, { lengths: STAR_LENGTHS });
  s.hit('crash', B4).hit('impact', B4).hit('crash', B4 + 4 * BAR).hit('impact', B4 + 4 * BAR).hit('crash', B4 + 6 * BAR);
  s.put('timpani', B4, lift3.bars.flatMap((bar) => [timpRoot(chordOf(bar.chord).tones[0]), ...rest(BAR - 1)]));
  s.put('swell', 32 * BAR - SWELL.length, SWELL);
  return s.done();
})();

// -------------------------------------------------- ledger (the valley's tune)
const ledger = (() => {
  // (21 November 2026) the second time round it goes up a tone, into A
  const bars = [...barsOf('Bm Bm', 14), ...barsOf(VALLEY_CHORDS, 14), ...shiftBars(barsOf(VALLEY_CHORDS, 14), 2), ...barsOf('F# F#', 10)];
  const starts = startsOf(bars);
  const s = score('ledger', lengthOf(bars));
  const L = 14;
  const groove = (from, to, extra = {}) => {
    const part = bars.slice(from, to);
    const o = desk(part, { type: true, pen: true, pizz: true, ding: true, ...extra });
    s.add(o, starts[from]);
    part.forEach((bar, i) => {
      const at = starts[from + i];
      s.hit('kick', at, at + 8).hit('stamp', at + 11).hit('stampClap', at + 11);
      if (extra.drums) s.hit('snare', at + 4, at + 11);
      for (let k = 0; k < L; k += 2) if (extra.drums) s.hit('hats', at + k);
    });
  };
  // 1-2: the rain on the harpsichord, the keys
  groove(0, 2);
  // 3-10: the tune on the flute and violins
  groove(2, 10, { drums: true });
  // 11-18: high on the solo violin and the choir, everyone, a tone up (the
  // rain moves with it), the basses coming in under
  groove(10, 18, { drums: true, weight: 2 });
  const patter = [...rain(starts[10]), ...up(rain(starts[18] - starts[10]), 2)];
  s.put('rain', 0, patter);
  s.put('harpsiPluck', 0, patter.map((n, k) => (k % 2 ? '.' : n)));
  const tune = inSeven(VALLEY);
  const high = up(inSeven(VALLEY_HIGH), 2);
  s.put('race', starts[10], desk(bars.slice(10, 18), { lh: 66, bass: false }).lh);
  s.put('flute', starts[2], tune).put('violins', starts[2], tune).put('violas', starts[2], up(tune, -12));
  s.put('solo', starts[10], high).put('violins', starts[10], high).put('choirTune', starts[10], up(high, -12)).put('flute', starts[10], up(high, 12));
  s.put('cellos', starts[2], roots(bars.slice(2, 18), 40));
  s.add(pads(bars.slice(10, 18), ['hornLo', 'hornHi', 'choirMid'], 54), starts[10]);
  s.put('trumpets', starts[10], up(tune, 2).map((n, k) => (k % 28 < 14 ? n : '.')));
  s.put('glass', starts[2], sparkle(bars.slice(2, 18), 75, [3, 9]));
  s.hit('crash', starts[2]).hit('crash', starts[10]).hit('impact', starts[10]);
  // 19-20: the count accelerating into the late fees
  const T = starts[18];
  s.add(desk(bars.slice(18), { lh: true, type: true, pen: true, kick: 'all', hats: true }), T);
  s.put('harpsi', T, s16('F#5 E5 D5 C#5 F#5 E5 D5 C#5 F#5 E5 D5 C#5 F#5 E5 D5 C#5 F#5 E5 D5 C#5'));
  s.put('violins', T, s16('F#5 E5 D5 C#5 F#5 E5 D5 C#5 F#5 E5 D5 C#5 F#5 E5 D5 C#5 F#5 E5 D5 C#5'));
  s.put('trombone', T, hold('F#3', 20)).put('hornLo', T, hold('A#3', 20)).put('hornHi', T, hold('C#4', 20));
  s.put('roll', T, Array(20).fill('x')).put('timpRoll', T, hold(timpRoot(6), 20));
  s.put('swell', lengthOf(bars) - SWELL.length, SWELL);
  return s.done();
})();

// ------------------------------------------------------ lateFees (phase 2)
const lateFees = (() => {
  // The bars drift as the sums go wrong; the bass slides down a semitone a
  // bar; the second time round the chords slip with it.
  const lens = [10, 10, 11, 9, 10, 12, 8, 13, 7, 10, 11, 9, 12, 8, 14, 10, 10, 9, 11, 8, 12, 10, 13, 10];
  const chords = [
    'Bm', 'F#/A#', 'Bm/A', 'G#dim', 'G', 'F#', 'F', 'Em',
    'D', 'C#', 'C', 'Bm', 'Bb', 'A', 'G#dim', 'F#',
    'Bm', 'G', 'A', 'F#', 'Bm', 'G', 'C', 'F#',
  ];
  const bars = lens.map((len, i) => ({ len, chord: chords[i] }));
  bars.push({ len: 10, chord: 'F#' }, { len: 10, chord: 'F#' });
  const starts = startsOf(bars);
  const s = score('lateFees', lengthOf(bars));
  const main = bars.slice(0, 24);
  // (the weight: the basses from the start, the tuba once the chords slip)
  const band = { lh: true, pizz: true, type: true, pen: true, kick: true, snare: 'stroke', stamp: true, hats: true, open: true };
  s.add(desk(main.slice(0, 16), { ...band, weight: 2 }));
  s.add(desk(main.slice(16), { ...band, weight: 3 }), starts[16]);
  // the count, squeezed and stretched to fit each bar
  const count = main.flatMap((bar) => countIn(bar.chord, bar.len));
  s.put('harpsi', 0, count).put('violins', 0, count).put('harpsiPluck', 0, count);
  s.put('flute', starts[8], up(count.slice(starts[8]), 12));
  // the brass: a line going down a semitone a bar, and stabs on the strokes
  const slide = main.flatMap((bar) => hold(near(chordOf(bar.chord).bass, 45), bar.len));
  s.put('trombone', 0, slide).put('hornLo', starts[4], slide.slice(starts[4]));
  main.forEach((bar, i) => {
    if (bar.len < 9) return;
    const [r, t, f] = chordOf(bar.chord).tones;
    const at = starts[i] + bar.len - 2;
    s.put('trumpets', at, [near(t, 66), '-']).put('hornHi', at, [near(f, 60), '-']);
  });
  // the bell rings in the wrong places
  [2, 5, 9, 10, 15, 19, 22].forEach((b) => s.hit('ding', starts[b] + Math.min(4, bars[b].len - 1)));
  s.add(pads(main.slice(16), ['choirLo', 'choirMid', 'choirHi'], 55), starts[16]);
  s.put('glock', starts[16], sparkle(main.slice(16), 84, [1, 5]));
  s.put('race', 0, desk(main, { lh: 66, bass: false }).lh);
  s.put('timpani', 0, main.flatMap((bar) => [timpRoot(chordOf(bar.chord).bass), ...rest(bar.len - 1)]));
  s.hit('crash', 0).hit('impact', 0).hit('crash', starts[8]).hit('crash', starts[16]).hit('gong', starts[16]);
  // stamp. stamp. (the last two bars: the fee, in full)
  const E = starts[24];
  for (const k of [0, 4, 8, 10, 14, 18]) s.hit('stamp', E + k).hit('stampClap', E + k).hit('kick', E + k);
  s.put('trumpets', E, s16('C#5 - . . C#5 - . . C#5 . C#5 - . . C#5 - . . A#4 -'));
  s.put('hornHi', E, s16('A#4 - . . A#4 - . . A#4 . A#4 - . . A#4 - . . F#4 -'));
  s.put('trombone', E, s16('F#3 - . . F#3 - . . F#3 . F#3 - . . F#3 - . . F#2 -'));
  s.put('bass', E, s16('F#2 - . . F#2 - . . F#2 . F#2 - . . F#2 - . . F#1 -'));
  starRing(s, E + 10, 'F#');
  s.put('roll', E + 10, Array(10).fill('x'));
  return s.done();
})();

// ------------------------------------------- recount (the pivot: the calm)
// (21 November 2026) The calm, and the star's: a real breath in the middle
// of the fight, measured against the quiet turn in Hammer of Justice (ten
// decibels under the loud parts, about three notes a second, no bass at
// all). The desk stops. No bass, no cellos, no drums: a pencil, a low
// clarinet, a solo violin a long way off, a music box, the harp,
// a choir humming behind a door. The Falling Star is the whole tune, slow
// and plain, and the count is gone: when the music box tries to tally the
// star it only gets to four. Then the desk comes back a piece at a time,
// the bass last, creeping in on a pluck.
const recount = (() => {
  const s = score('recount', 28 * BAR);
  // 1-4: one pencil; the star slowly on the glockenspiel, then the bells a
  // bar behind; a far hum, no root under it
  s.put('penLine', 0, [66]).put('penLine', 2 * BAR + 3, [66]).put('pen', BAR + 6, [61]).put('pen', 3 * BAR + 5, [67]);
  starRing(s, 0, 'B', { lengths: STAR_LENGTHS, unit: 3, bells: false, loud: false });
  starRing(s, BAR, 'B', { lengths: STAR_LENGTHS, unit: 3, glock: false, loud: false });
  s.put('humFar', 0, hold('F#3', 4 * BAR)).put('humFar2', 0, hold('D4', 4 * BAR));

  // Two bars of star: the tune on `voice` from `tonic`, the harp three times
  // a bar, the far choir on the chord, the bowed vibes holding the
  // slip, and (if `box`) the music box answering at the end of the pair
  const pair = (at, voice, tonic, chord, { box = 'tick', canon = null } = {}) => {
    s.put(voice, at, starFall(tonic, { lengths: STAR_LENGTHS }));
    if (canon) s.put(canon.voice, at + BAR, starFall(midi(tonic) + canon.by, { lengths: STAR5 }));
    const { tones } = chordOf(chord);
    for (const b of [0, BAR]) s.put('harp', at + b, [near(tones[0], 55)]).put('harpHi', at + b + 4, [near(tones[2], 62)]).put('harpHi', at + b + 8, [near(tones[1], 62)]);
    s.put('humFar', at, hold(near(tones[1], 55), 2 * BAR)).put('humFar2', at, hold(near(tones[2], 60), 2 * BAR));
    const slip = near((pcAny(tonic) + 6) % 12, 60);
    s.put('vibes', at + 4, hold(slip, 8));
    const high = near(pcAny(tonic), 79);
    if (box === 'tick') s.put('box', at + 16, starTick(high));
    if (box === 'four') s.put('box', at + BAR + 2, starTally(high).slice(0, 8));
    s.put('pen', at + 13, [62 + (high % 5)]);
  };
  // 5-12: the star as the tune on the low clarinet, from B, G, E and F#
  // (the count's own chords), the music box answering each one quickly
  const A = 4 * BAR;
  [['B3', 'Bm'], ['G3', 'G'], ['E3', 'Em'], ['F#3', 'F#']].forEach(([t, c], k) => pair(A + 2 * k * BAR, 'clarLow', t, c));
  // 13-20: a solo violin takes it, an octave up, the clarinet following a
  // bar behind; the music box tries to tally it and gets to four
  const B = 12 * BAR;
  [['D5', 'D'], ['B4', 'Bm'], ['G4', 'G'], ['F#4', 'F#']].forEach(([t, c], k) =>
    pair(B + 2 * k * BAR, 'soloSoft', t, c, { box: k % 2 ? 'four' : 'tick', canon: { voice: 'clarLow', by: -12 } }));

  // 21-24: the desk creeping back: the harpsichord's left hand tallying the
  // star softly, a typewriter key on the one, and the bass first as a pluck
  const C = 20 * BAR;
  const back = barsOf('Bm G A F#');
  s.put('lh', C, back.flatMap((bar) => starTally({ Bm: 'B4', G: 'G4', A: 'A4', 'F#': 'F#4' }[bar.chord])));
  back.forEach((bar, i) => {
    const r = chordOf(bar.chord).tones[0];
    s.put('type', C + i * BAR, [62]).put('celloPizz', C + i * BAR, [near(r, 45)]);
    if (i >= 2) s.put('bass', C + i * BAR, [near(r, 33)]).put('pen', C + i * BAR + 5, [63]);
  });
  s.add(desk(back.slice(2), { pizz: true, type: true, pen: true, bass: false }), C + 2 * BAR);
  s.put('harp', C, back.flatMap((bar) => { const [r, , f] = chordOf(bar.chord).tones; return [near(r, 55), '.', '.', '.', near(f, 60), '.', '.', '.', near(r, 67), '.']; }));
  s.add(pads(back, ['humFar', 'humFar2', 'humHigh'], 55), C);
  starRing(s, C + 2 * BAR, 'A', { lengths: STAR5, bells: false, loud: false });
  // 25-28: the pens come back, the count at full speed, the drums, a room
  // full of them
  const D = 24 * BAR;
  const build = barsOf('Bm G A F#');
  s.add(desk(build.slice(0, 2), { type: true, pen: true, lh: true, pizz: true, kick: true }), D);
  s.add(desk(build.slice(2), { type: true, pen: true, lh: true, pizz: true, kick: true, stamp: true, hats: true }), D + 2 * BAR);
  s.put('harpsi', D, s16('E5 D5 C#5 B4 A5 E5 D5 C#5 B4 A5 E5 D5 C#5 B4 A5 E5 D5 C#5 B4 A5'));
  s.put('harpsi', D + 2 * BAR, s16('C#6 B5 A#5 G5 F#5 C#6 B5 A#5 G5 F#5 C#6 B5 A#5 G5 F#5 C#6 B5 A#5 G5 F#5'));
  s.put('violins', D + 2 * BAR, s16('C#6 B5 A#5 G5 F#5 C#6 B5 A#5 G5 F#5 C#6 B5 A#5 G5 F#5 C#6 B5 A#5 G5 F#5'));
  s.add(pads(build, ['hornLo', 'hornHi', 'violas'], 54), D);
  s.put('timpRoll', D, hold(timpRoot(6), 4 * BAR));
  s.put('roll', D + 2 * BAR, Array(2 * BAR).fill('x'));
  // and the star, four times in canon, a beat apart, the brass taking the last
  for (const k of [0, 4, 8, 12]) starRing(s, D + 2 * BAR + k, 'F#', { lengths: STAR_LENGTHS, unit: 1, bells: k % 8 === 0, glock: k % 8 === 4, loud: false });
  s.put('hornLo', D + 2 * BAR + 12, starFall('F#2', { unit: 1 })).put('trombone', D + 2 * BAR + 12, starFall('F#2', { unit: 1 }));
  s.put('swell', 28 * BAR - SWELL.length, SWELL);
  return s.done();
})();

// ------------------------------------------------------- margins (phase 3)
// (21 November 2026) Each eight bars a semitone higher, B, C, C sharp, as
// the sums get away from it, with the tuba in now; then the bars shrink back
// in B until it can't keep up.
const margins = (() => {
  const hook = barsOf(HOOK_CHORDS);
  const slow = barsOf('Bm Bm G G A A F# F#');
  const shrink = [10, 9, 8, 7, 6, 6, 5, 5, 4, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2].map((len, i) => ({ len, chord: ['Bm', 'G', 'A', 'F#'][Math.floor(i / 5) % 4] }));
  const P1 = 0;
  const P2 = 8 * BAR;
  const P3 = 16 * BAR;
  const P4 = 24 * BAR;
  const P5 = P4 + lengthOf(shrink);
  const length = P5 + BAR;
  const s = score('margins', length);
  const full = { lh: true, pizz: true, type: true, pen: true, kick: 'all', snare: 'stroke', stamp: true, hats: true, open: true, ding: true, weight: 3 };

  // 1-8: the count, and the brass counting against it in dotted 8ths
  s.add(desk(hook, full), P1);
  s.put('harpsi', P1, HOOK).put('violins', P1, HOOK).put('flute', P1, up(HOOK, 12));
  s.put('race', P1, desk(hook, { lh: 66, bass: false }).lh);
  const dotted = stretch(s16('F#4 E4 D4 C#4 B4'), 3);
  const brass = Array.from({ length: Math.ceil(8 * BAR / dotted.length) }, () => dotted).flat().slice(0, 8 * BAR);
  s.put('hornLo', P1, up(brass, -12)).put('trombone', P1, up(brass, -24)).put('trumpets', P1, brass.map((n) => (n === midi('B4') ? n : '.')));
  for (let k = 12; k < 8 * BAR; k += 15) s.hit('taiko', P1 + k);
  s.hit('crash', P1).hit('impact', P1).hit('gong', P1);
  s.put('braam', P1, hold('B2', 2 * BAR)).put('braamLow', P1, hold('B1', 2 * BAR));
  starRing(s, P1 + 6 * BAR, 'F#', { lengths: STAR_LENGTHS });

  // 9-16: up a semitone, C minor: the count in canon, half a bar apart;
  // stars cascading on every bar, and the big one on top at the end
  const hk2 = shiftBars(hook, 1);
  const H2 = up(HOOK, 1);
  s.add(desk(hk2, full), P2);
  s.put('violins', P2, H2).put('trumpets', P2, up(H2, -12)).put('harpsi', P2, late(H2, 5)).put('flute', P2, late(up(H2, 12), 5));
  s.put('hornLo', P2, up(late(H2, 5), -24));
  s.put('race', P2, desk(hk2, { lh: 66, bass: false }).lh);
  // a star on every bar's root, the bells on the beat and the glockenspiel
  // half a bar behind, like the hook's canon
  hk2.slice(0, 6).forEach((bar, i) => {
    const r = chordOf(bar.chord).tones[0];
    starRing(s, P2 + i * BAR, r, { glock: false, loud: false });
    starRing(s, P2 + i * BAR + 5, r, { bells: false, loud: false });
  });
  starRing(s, P2 + 6 * BAR, 'G', { lengths: STAR_LENGTHS });
  s.add(pads(hk2, ['choirLo', 'choirMid', 'choirHi'], 55), P2);
  s.hit('crash', P2).hit('impact', P2).hit('crash', P2 + 4 * BAR);

  // 17-24: up again, C sharp minor: the hook in long notes on the brass,
  // the count racing over it, and the star on top on G sharp
  const sl3 = shiftBars(slow, 2);
  s.add(desk(sl3, full), P3);
  const big = up(stretch(HOOK.slice(0, 4 * BAR), 2), 2);
  s.put('trumpets', P3, big.slice(0, 6 * BAR)).put('hornLo', P3, up(big, -24)).put('trombone', P3, up(big, -24)).put('choirTune', P3, up(big, -12));
  const fast = up(slow.flatMap((bar) => {
    const [a, b, c, d, e] = tallyNotes(bar.chord);
    return [a, b, c, d, e, a, b, c, d, e];
  }), 2);
  s.put('harpsi', P3, fast).put('violins', P3, up(fast, 12)).put('flute', P3, up(fast, 12)).put('harpsiPluck', P3, fast);
  s.put('race', P3, desk(sl3, { lh: 66, bass: false }).lh);
  starRing(s, P3 + 6 * BAR, 'G#', { lengths: STAR_LENGTHS });
  s.hit('crash', P3).hit('gong', P3).hit('impact', P3).hit('crash', P3 + 4 * BAR).hit('impact', P3 + 4 * BAR);
  s.put('timpani', P3, sl3.flatMap((bar) => [timpRoot(chordOf(bar.chord).tones[0]), ...rest(BAR - 1)]));

  // 25-: home to B, and the bars shrink until it can't keep up; a gong
  s.add(desk(shrink, { lh: true, type: true, pen: true, kick: true, stamp: true, hats: true, pizz: true, weight: 3 }), P4);
  const squeeze = shrink.flatMap((bar) => countIn(bar.chord, bar.len));
  s.put('harpsi', P4, squeeze).put('violins', P4, squeeze).put('flute', P4, up(squeeze, 12));
  s.put('glock', P4, up(squeeze, 24));
  s.put('roll', P4 + 30, Array(P5 - P4 - 30).fill('x'));
  s.put('choirHi', P4, hold('F#4', P5 - P4)).put('choirMid', P4, hold('C#4', P5 - P4)).put('choirLo', P4, hold('A#3', P5 - P4));
  s.put('timpRoll', P4 + 30, hold(timpRoot(6), P5 - P4 - 30));
  s.put('swell', P5 - SWELL.length, SWELL);
  // the gong, and a beat of nothing; one page rubbed out
  s.hit('gong', P5).hit('impact', P5).hit('crash', P5);
  s.put('braamLow', P5, hold('F#1', 6)).put('trombone', P5, hold('F#2', 4)).put('bass', P5, hold('F#1', 3));
  s.put('pen', P5 + 6, [67]);
  return s.done();
})();

// ------------------------------------------- shard (the star, entered in full)
const shard = (() => {
  const s = score('shard', 28 * BAR);

  // 1-2: the count broke at the gong. What's left is the star: its bells
  // alone in B, the keys still going, a low B; the left hand comes back
  const open = barsOf('Bm Bm');
  s.add(desk(open, { type: true, pen: true, stamp: true, walk: false }));
  s.add(desk(open.slice(1), { lh: true, bass: false }), BAR);
  starRing(s, 0, 'B', { lengths: STAR_LENGTHS, loud: false });
  s.put('lowTrem', 0, hold('B2', 2 * BAR)).put('violas', 0, hold('F#3', 2 * BAR));

  // 3-10: THE STAR AS A TUNE, on the harpsichord. Stated in its own rhythm
  // (cut to the bar, so it lands on the stamp), then answered by itself in
  // 16ths; and again a third down, a seventh up, and on the dominant (the
  // hook's own chords, Bm G A F#), the last one running up into the brass.
  // Every slip gets its own chord, plucked: a diminished chord on the slip.
  const A = 2 * BAR;
  const tune = barsOf('Bm Bm G G A A F# F#');
  s.add(desk(tune, { lh: true, pizz: true, type: true, pen: true, kick: true, stamp: true, ding: true, hats: true, weight: 3 }), A);
  s.put('race', A + 4 * BAR, desk(tune.slice(4), { lh: 66, bass: false }).lh);
  const TUNE = s16(`
    B5  .  F#5 .  F5  - - - B4  -
    B4  -  -   -  -   - B5 F#5 F5 B4
    G5  .  D5  .  C#5 - - - G4  -
    G4  -  -   -  -   - G5 D5 C#5 G4
    A5  .  E5  .  D#5 - - - A4  -
    A4  -  -   -  -   - A5 E5 D#5 A4
    F#5 .  C#5 .  C5  - - - F#4 -
    F#4 -  -   -  A#4 - C#5 - E5 -
  `);
  s.put('harpsi', A, TUNE).put('harpsiPluck', A, TUNE);
  s.put('violins', A + 4 * BAR, TUNE.slice(4 * BAR)).put('flute', A + 4 * BAR, up(TUNE.slice(4 * BAR), 12));
  ['B4', 'G4', 'A4', 'F#4'].forEach((t, k) => {
    const at = A + 2 * k * BAR;
    starRing(s, at, t);
    const [lo, mid, hi] = slipChord(t, 60);
    s.put('pizzLo', at + 4, [lo]).put('pizzHi', at + 4, [mid]).put('pizzTop', at + 4, [hi]);
    // the answer, on the glass and glockenspiel too
    if (fits('glock', starNotes(midi(t) + 12))) s.put('glock', at + BAR + 6, starTick(midi(t) + 12));
  });
  s.put('cellos', A + 4 * BAR, roots(tune.slice(4), 40));
  s.hit('crash', A + 4 * BAR);

  // 11-18: FIVE STARS IN EIGHT BARS. The brass play the star at its own
  // pace (quick, quick, a breath, long: eight 8ths) against the bar's five,
  // so they drift across the barlines and come back level only at the end:
  // five of them in eight bars, counted in fives. Over them the harpsichord
  // counts the star in the bar like a tally (four strokes, and the fifth
  // back at the top), eight times, one a bar: eight against five.
  const B = 10 * BAR;
  const five = barsOf('Bm G G Em Em C# F# F#');
  s.add(desk(five, { lh: true, pizz: true, type: true, pen: true, kick: true, snare: 'stroke', stamp: true, hats: true, open: true, ding: true, weight: 3 }), B);
  s.put('race', B, desk(five, { lh: 66, bass: false }).lh);
  const TALLY_ON = { Bm: 'B4', G: 'G4', Em: 'E5', 'C#': 'C#5', 'F#': 'F#4' };
  const eight = five.flatMap((bar) => starTally(TALLY_ON[bar.chord]));
  s.put('harpsi', B, eight).put('harpsiPluck', B, eight).put('violins', B, eight);
  ['B2', 'G2', 'E2', 'C#2', 'F#2'].forEach((t, k) => {
    const at = B + 16 * k;
    s.put('trombone', at, starFall(t)).put('hornLo', at, starFall(t));
    s.put('trumpets', at, inReach('trumpet', starFall(midi(t) + 12), [0, 12, -12]));
    starRing(s, at, t, { lengths: STAR_LENGTHS, glock: k % 2 === 0, bells: k % 2 === 1 });
  });
  s.add(pads(five, ['choirLo', 'choirMid', 'choirHi'], 55), B);
  s.put('cellos', B, roots(five, 40));
  s.hit('crash', B).hit('impact', B).hit('crash', B + 4 * BAR);

  // 19-26: THE CLIMB. The star in its own rhythm on the violins, trumpets
  // and flute, a step higher each time (B, D, E, F#), its long note running
  // up into the next; the low brass answer it with itself under the long
  // note; the glockenspiel follows it in canon an 8th behind; the
  // harpsichord tallies it underneath at full speed. The last one, on F#,
  // is the climax: the slip's own chord is a C major, a tritone from home,
  // the whole room on it, and the long note held.
  const C = 18 * BAR;
  const climb = barsOf('Bm Bm D D Em Em F# F#');
  const full = { lh: true, pizz: true, type: true, pen: true, kick: 'all', snare: 'stroke', stamp: true, hats: true, open: true, ding: true, weight: 4 };
  s.add(desk(climb, full), C);
  s.put('race', C, desk(climb, { lh: 66, bass: false }).lh);
  const harpTally = climb.flatMap((bar) => starTally({ Bm: 'B4', D: 'D5', Em: 'E5', 'F#': 'F#4' }[bar.chord]));
  s.put('harpsi', C, harpTally).put('harpsiPluck', C, harpTally);
  const RUNS = ['D5 F#5 A5 C#6', 'E5 G5 B5 D#6', 'F#5 A#5 C#6 E6'];
  [['B4', 'B2'], ['D5', 'D3'], ['E5', 'E3']].forEach(([t, low], k) => {
    const at = C + 2 * k * BAR;
    const line = [...starFall(t), ...s16(RUNS[k])];
    s.put('violins', at, line).put('flute', at, line).put('trumpets', at, up(line, -12));
    s.put('trombone', at + BAR, starFall(low, { lengths: STAR5 })).put('hornLo', at + BAR, starFall(midi(low) - 12, { lengths: STAR5 }));
    const [a, b, c] = slipChord(t, 45);
    s.put('hornLo', at + 4, hold(a, 4)).put('hornHi', at + 4, hold(b, 4)).put('trombone', at + 4, hold(c - 12, 4));
    starRing(s, at + 2, t, { lengths: STAR_LENGTHS, bells: false, loud: false });
    s.hit('crash', at);
  });
  s.add(pads(climb.slice(0, 6), ['choirLo', 'choirMid', 'choirHi'], 55), C);
  s.put('cellos', C, roots(climb, 40));
  s.put('timpani', C, climb.flatMap((bar) => [timpRoot(chordOf(bar.chord).tones[0]), ...rest(BAR - 1)]));
  // the climax: F#, the long note held through both bars
  const X = C + 6 * BAR;
  const peak = (t) => starFall(t, { lengths: [1, 1, 2, 6] });
  s.put('solo', X, peak('F#5')).put('flute', X, peak('F#5')).put('violins', X, peak('F#4'));
  s.put('trumpets', X, peak('F#4')).put('choirTune', X, peak('F#3'));
  s.put('trombone', X, peak('F#2')).put('hornLo', X, peak('F#2'));
  starRing(s, X, 'F#', { lengths: [1, 1, 2, 6] });
  // the slip: C major, everyone
  s.put('choirLo', X + 4, hold('C4', 4)).put('choirMid', X + 4, hold('E4', 4)).put('choirHi', X + 4, hold('G4', 4));
  s.put('hornHi', X + 4, hold('E3', 4)).put('violas', X + 4, hold('G3', 4)).put('cellos', X + 4, hold('C3', 4));
  s.put('bass', X + 4, hold('C2', 4)).put('braamLow', X + 4, hold('C2', 4));
  s.put('timpani', X + 4, [timpRoot(0)]);
  s.hit('crash', X + 4).hit('impact', X + 4).hit('stamp', X + 4).hit('stampClap', X + 4);
  // (12 November 2026) the chord's weight: the pads above take a while to
  // speak, so a stab on top of them speaks at once: brass and voices on C
  // major, a braam on C and the bass drum, so this is the loudest moment of
  // the section, not the climb before it
  s.put('stabTpt', X + 4, hold('E4', 4)).put('stabHorn', X + 4, hold('G3', 4)).put('stabBone', X + 4, hold('C3', 4));
  s.put('stabVoxLo', X + 4, hold('E4', 4)).put('stabVoxHi', X + 4, hold('G4', 4));
  s.put('braam', X + 4, hold('C3', 4)).hit('kick', X + 4).hit('taiko', X + 4);
  // and it lands on F#: the dominant, held
  s.put('choirLo', X + 8, hold('A#3', 12)).put('choirMid', X + 8, hold('C#4', 12)).put('choirHi', X + 8, hold('F#4', 12));
  s.put('hornHi', X + 8, hold('C#3', 12)).put('violas', X + 8, hold('A#3', 12)).put('cellos', X + 8, hold('F#2', 12));
  s.put('bass', X + 8, hold('F#1', 3)).put('braam', X + 8, hold('F#2', 12));
  s.hit('crash', X + 8);

  // 27-28: the star ticked off faster and faster, a roll, and the count
  // comes back home
  const D = 26 * BAR;
  const last = barsOf('F# F#');
  s.add(desk(last, { lh: true, pizz: true, type: true, pen: true, kick: 'all', hats: true, weight: 4 }), D);
  const run = [...starTick('F#4'), ...starTick('F#4'), ...s16('F#5 -'), ...starTick('F#4'), ...s16('A#4 C#5 E5 F#5 A#5 C#6')];
  s.put('harpsi', D, run).put('violins', D, run).put('harpsiPluck', D, run);
  s.put('trombone', D + BAR, starFall('F#2', { lengths: STAR5 })).put('hornLo', D + BAR, starFall('F#2', { lengths: STAR5 }));
  s.put('choirLo', D, hold('A#3', 2 * BAR)).put('choirMid', D, hold('C#4', 2 * BAR)).put('choirHi', D, hold('E4', 2 * BAR));
  s.put('roll', D, Array(2 * BAR).fill('x')).put('timpRoll', D, hold(timpRoot(6), 2 * BAR));
  s.put('swell', 28 * BAR - SWELL.length, SWELL);
  return s.done();
})();

// ------------------------------------------------------------- home
// (21 November 2026) The ride home: the count's opening in C sharp minor,
// then D minor, and only then home in B, at the heaviest the band gets (the
// basses held under every bar and a second tuba), the star in B to land.
const home = (() => {
  const s = score('home', 16 * BAR);
  const four = barsOf('Bm G A F#');
  const full = { lh: true, pizz: true, type: true, pen: true, kick: 'all', snare: 'stroke', stamp: true, hats: true, open: true, ding: true, weight: 4 };
  const opening = HOOK.slice(0, 4 * BAR);
  // 1-8: the ride: four bars in C sharp minor, four in D minor
  [2, 3].forEach((n, k) => {
    const at = 4 * k * BAR;
    const bars = shiftBars(four, n);
    const line = up(opening, n);
    s.add(desk(bars, full), at);
    s.put('harpsi', at, line).put('flute', at, up(line, 12)).put('violins', at, line);
    s.put('trumpets', at, up(line, -12)).put('hornLo', at, up(line, -24)).put('trombone', at, up(UNDER.slice(0, 4 * BAR), n));
    s.put('race', at, desk(bars, { lh: 66, bass: false }).lh);
    s.add(pads(bars, ['choirLo', 'choirMid', 'choirHi'], 55), at);
    s.put('timpani', at, bars.flatMap((bar) => [timpRoot(chordOf(bar.chord).tones[0]), ...rest(BAR - 1)]));
    s.hit('crash', at).hit('impact', at).hit('crash', at + 2 * BAR);
  });
  // 9-14: home: the count in B minor with everyone, the valley's tune under
  // it; then the star in B, the whole room playing it, the diminished chord
  // on B under the slip, landing home on the fifth stroke with the stamp
  const B = 8 * BAR;
  const last = barsOf('Bm G A F# Bm G Bm Bm');
  s.add(desk(last.slice(0, 6), full), B);
  const tail = HOOK.slice(0, 6 * BAR);
  s.put('harpsi', B, tail).put('flute', B, up(tail, 12)).put('violins', B, tail).put('trumpets', B, up(tail, -12));
  s.put('trombone', B, UNDER.slice(0, 6 * BAR)).put('hornLo', B, UNDER.slice(0, 6 * BAR)).put('cellos', B, UNDER.slice(0, 6 * BAR));
  s.put('race', B, desk(last.slice(0, 6), { lh: 66, bass: false }).lh);
  s.add(pads(last.slice(0, 6), ['choirLo', 'choirMid', 'choirHi'], 55), B);
  s.put('timpani', B, last.slice(0, 6).flatMap((bar) => [timpRoot(chordOf(bar.chord).tones[0]), ...rest(BAR - 1)]));
  s.hit('crash', B).hit('impact', B).hit('gong', B).hit('crash', B + 4 * BAR);
  const S = B + 6 * BAR;
  const fall = (t) => starFall(t, { lengths: STAR_LENGTHS });
  s.put('harpsi', S, fall('B4')).put('flute', S, fall('B5')).put('violins', S, fall('B4')).put('harpsiPluck', S, fall('B4'));
  s.put('trumpets', S, fall('B4')).put('hornLo', S, fall('B2')).put('trombone', S, fall('B2')).put('cellos', S, fall('B2'));
  s.put('choirTune', S, fall('B3'));
  starRing(s, S, 'B', { lengths: STAR_LENGTHS });
  s.put('choirLo', S, hold('B3', 16)).put('choirMid', S, hold('D4', 16)).put('choirHi', S, [...hold('F#4', 4), ...hold('G#4', 4), ...hold('F#4', 8)]);
  s.put('hornHi', S + 4, hold('D3', 4)).put('violas', S + 4, hold('G#3', 4));
  s.put('bass', S, hold('B1', 16)).put('braamLow', S, hold('B1', 16)).put('braam', S + 8, hold('B2', 10));
  s.put('contra', S, hold('B1', 16)).put('tuba', S, hold('B1', 8));
  s.put('timpani', S, [timpRoot(11)]).put('timpani', S + 4, [timpRoot(5)]);
  s.hit('kick', S).hit('kick', S + 2).hit('kick', S + 4).hit('snare', S + 4).hit('crash', S);
  // it lands on the stroke: the stamp, the gong, B
  const land = S + 8;
  s.put('timpani', land, [timpRoot(11)]).put('celloPizz', land, [midi('B2')]);
  s.hit('crash', land).hit('impact', land).hit('gong', land).hit('stamp', land).hit('stampClap', land).hit('kick', land);
  // three keys: and round again
  s.put('type', land + 8, [60, 64, 62]);
  return s.done();
})();

// -------------------------------------------------- present (the coda: MERCY)
const present = (() => {
  const s = score('present', 18 * BAR);
  // the count, slowly, on the harp, over a held F sharp
  const slowCount = stretch(s16('F#5 E5 D5 C#5'), 6);
  s.put('harp', 0, slowCount).put('glass', 0, up(slowCount, 12).map((n, k) => (k % 6 === 0 ? n : '.')));
  s.put('violas', 0, hold('A#3', 24)).put('cellos', 0, hold('F#2', 24)).put('hum', 0, hold('C#4', 24)).put('humMid', 0, hold('F#3', 24));
  s.put('penLine', 2, [66]);
  // and the fifth lands: B major, held, everything settling
  const B = 24;
  const held = 18 * BAR - B;
  s.put('harp', B, s16('B2 F#3 B3 D#4 F#4 B4 D#5 F#5 B5 - - -'));
  s.put('glass', B, s16('B5 - - - D#6 - - - F#6 - - - B6'));
  s.put('glock', B + 4, [midi('B6')]);
  s.put('solo', B, hold('B5', held - 10)).put('violins', B, hold('F#5', held - 10)).put('violas', B, hold('D#4', held - 10));
  s.put('cellos', B, hold('B2', held - 10)).put('bass', B, [midi('B1')]);
  s.put('choirHi', B, hold('D#5', held - 10)).put('choirMid', B, hold('F#4', held - 10)).put('choirLo', B, hold('B3', held - 10));
  s.put('hornHi', B, hold('F#4', held - 20)).put('hornLo', B, hold('B3', held - 20));
  s.put('chimes', B, [midi('B4')]).put('timpani', B, [timpRoot(11)]);
  s.put('glass', B + 6 * BAR, [midi('F#6')]).put('glass', B + 9 * BAR, [midi('B5')]);
  return s.done();
})();

// ------------------------------------------------------------ the players
// Where a note lands too far from any recording (more than two semitones),
// it moves an octave; where none works, a glockenspiel note goes to the glass.
const TWINS = { glock: 'glass' };
function settleNotes(instruments, sections) {
  const reach = (sample, n) => Math.min(...SAMPLE_SETS[sample].notes.map((r) => Math.abs(r - n))) <= 2;
  const settle = (inst, n) => [0, -12, 12, -24, 24].map((k) => n + k).find((m) => reach(inst.sample, m + 12 * (inst.octave ?? 0)));
  for (const section of Object.values(sections)) {
    const length = Object.values(section)[0].length;
    for (const [track, steps] of Object.entries(section)) {
      const inst = instruments[track];
      if (!inst?.sample || inst.drum) continue;
      for (let i = 0; i < steps.length; i++) {
        if (typeof steps[i] !== 'number') continue;
        const moved = settle(inst, steps[i]);
        if (moved != null) { steps[i] = moved; continue; }
        const twin = TWINS[track];
        if (!twin) continue;
        const twinSteps = (section[twin] ??= rest(length));
        twinSteps[i] = settle(instruments[twin], steps[i]) ?? steps[i];
        steps[i] = '.';
        for (let k = i + 1; k < steps.length && steps[k] === '-'; k++) { twinSteps[k] = '-'; steps[k] = '.'; }
      }
    }
  }
  return sections;
}

const instruments = {
  // the harpsichord: two bright pianos a little apart, short and dry, with a
  // pizzicato edge on every note for the pluck
  harpsi: { sample: 'grandPiano', volume: 0.27, release: 0.05, detune: 7, reverb: 0.22, pan: -0.15, humanize: { time: 0.004, volume: 0.12 } },
  harpsiHi: { sample: 'grandPiano', volume: 0.12, release: 0.04, detune: -9, octave: 1, reverb: 0.22, pan: 0.15 },
  harpsiPluck: { sample: 'violinsPizz', volume: 0.13, ring: true, reverb: 0.2, pan: 0.2, humanize: { time: 0.004, volume: 0.15 } },
  lh: { sample: 'grandPiano', volume: 0.15, release: 0.04, detune: -6, reverb: 0.2, pan: 0.1, humanize: { time: 0.004, volume: 0.2 } },
  rain: { sample: 'grandPiano', volume: 0.1, ring: true, reverb: 0.5, pan: 0.25, humanize: { time: 0.008, volume: 0.25 } },
  harp: { sample: 'harp', volume: 0.24, ring: true, reverb: 0.5, pan: -0.25, humanize: { time: 0.008, volume: 0.15 } },
  // the star
  glock: { sample: 'glock', volume: 0.2, ring: true, reverb: 0.55, pan: 0.2, echo: { time: 0.3, feedback: 0.25, mix: 0.2 } },
  glass: { sample: 'glass', volume: 0.2, ring: true, reverb: 0.6, pan: -0.2 },
  chimes: { sample: 'chimes', volume: 0.2, ring: true, reverb: 0.6, pan: 0.3 },
  // the star's own bells (starRing): tubular bells, in tune
  starBells: { sample: 'chimes', volume: 0.26, ring: true, reverb: 0.5, pan: -0.05, humanize: { time: 0.003, volume: 0.06 } },
  // ...and the star sung out on top (starRing, `loud`)
  starVn: { ...ORCHESTRA.violins, volume: 0.34, attack: 0.01, release: 0.3, pan: 0 },
  starFl: { sample: 'flute', volume: 0.24, attack: 0.01, release: 0.2, reverb: 0.4, pan: 0.1 },
  starTp: { ...ORCHESTRA.trumpets, volume: 0.32, release: 0.2, pan: -0.05 },
  // the calm (recount): a low clarinet, a solo violin far off, a music box a
  // little flat, the bowed vibraphone on the slip, a choir behind a door
  clarLow: { sample: 'clarinet', volume: 0.24, attack: 0.06, release: 0.6, reverb: 0.6, pan: -0.1, humanize: { time: 0.01, volume: 0.08 } },
  soloSoft: { ...ORCHESTRA.soloViolin, volume: 0.24, attack: 0.08, release: 0.8, reverb: 0.65, humanize: { time: 0.01, volume: 0.08 } },
  box: { sample: 'glock', volume: 0.14, ring: true, detune: -22, drift: 8, wow: { cents: 12, rate: 0.5 }, reverb: 0.55, pan: 0.2, echo: { time: 0.4, feedback: 0.25, mix: 0.2 } },
  vibes: { sample: 'vibesBowed', volume: 0.1, attack: 0.3, release: 1, reverb: 0.7, pan: 0.25 },
  harpHi: { sample: 'harp', volume: 0.16, ring: true, reverb: 0.55, pan: 0.2, humanize: { time: 0.008, volume: 0.15 } },
  humFar: { sample: 'choir', volume: 0.06, attack: 1.5, release: 2, muffle: 1500, reverb: 0.85, pan: -0.15 },
  humFar2: { sample: 'choir', volume: 0.05, attack: 1.5, release: 2, muffle: 1500, reverb: 0.85, pan: 0.15 },
  // strings
  solo: { ...ORCHESTRA.soloViolin, volume: 0.4, attack: 0.06, release: 0.6, reverb: 0.55, humanize: { time: 0.01, volume: 0.08 } },
  violins: { ...ORCHESTRA.violins, volume: 0.24, attack: 0.01, release: 0.12 },
  race: { ...ORCHESTRA.race, volume: 0.22 },
  violas: { sample: 'violas', volume: 0.16, attack: 0.15, release: 0.5, reverb: 0.45, pan: -0.2 },
  cellos: { sample: 'cellos', volume: 0.24, attack: 0.05, release: 0.4, reverb: 0.4, pan: -0.25 },
  lowTrem: { sample: 'cellosTrem', volume: 0.2, attack: 0.6, release: 1, reverb: 0.5, pan: -0.2 },
  pizzLo: { sample: 'violinsPizz', volume: 0.17, ring: true, reverb: 0.3, pan: -0.3, humanize: { time: 0.005, volume: 0.15 } },
  pizzHi: { sample: 'violinsPizz', volume: 0.17, ring: true, reverb: 0.3, pan: 0.3, humanize: { time: 0.005, volume: 0.15 } },
  pizzTop: { sample: 'violinsPizz', volume: 0.15, ring: true, reverb: 0.3, pan: 0.05, humanize: { time: 0.005, volume: 0.15 } },
  celloPizz: { sample: 'cellosPizz', volume: 0.22, ring: true, reverb: 0.25, pan: -0.15 },
  bass: { sample: 'bassPizz', volume: 0.42, ring: true, reverb: 0.2, humanize: { time: 0.004, volume: 0.1 } },
  // the weight that climbs through the loop (desk's `weight`): the basses
  // bowed short, the tuba, and at the end the basses held and a second tuba
  basses: { ...ORCHESTRA.basses, volume: 0.34 },
  tuba: { ...ORCHESTRA.tuba, volume: 0.36, release: 0.15, humanize: { time: 0.004, volume: 0.1 } },
  contra: { ...ORCHESTRA.basses, volume: 0.44, attack: 0.02, release: 0.2 },
  tubaBig: { ...ORCHESTRA.tuba, volume: 0.34, release: 0.2, pan: 0.1 },
  // winds and brass
  flute: { sample: 'flute', volume: 0.2, attack: 0.01, release: 0.08, reverb: 0.35, pan: 0.15, humanize: { time: 0.004, volume: 0.1 } },
  trumpets: { ...ORCHESTRA.trumpets, volume: 0.26 },
  hornLo: { ...ORCHESTRA.horns, volume: 0.24 },
  hornHi: { ...ORCHESTRA.horns, volume: 0.2, pan: 0.15 },
  trombone: { ...ORCHESTRA.trombones, volume: 0.26 },
  braam: { ...ORCHESTRA.braam, volume: 0.45 },
  // the stab on the shard's climax chord (fast to speak, where the pads aren't)
  stabTpt: { ...ORCHESTRA.trumpets, volume: 0.26, attack: 0.01 },
  stabHorn: { ...ORCHESTRA.horns, volume: 0.26, attack: 0.01, pan: -0.15 },
  stabBone: { ...ORCHESTRA.trombones, volume: 0.28, attack: 0.01 },
  stabVoxLo: { sample: 'choir', volume: 0.24, attack: 0.02, release: 0.5, reverb: 0.55, pan: -0.15 },
  stabVoxHi: { sample: 'choir', volume: 0.24, attack: 0.02, release: 0.5, reverb: 0.55, pan: 0.15 },
  braamLow: { ...ORCHESTRA.braamLow, volume: 0.45 },
  // voices: the roll call's "pre-sent", and the pads
  callVox: { sample: 'choir', volume: 0.32, attack: 0.01, release: 0.12, reverb: 0.5, pan: 0.1, humanize: { time: 0.006, volume: 0.1 } },
  callLow: { sample: 'choir', volume: 0.22, attack: 0.01, release: 0.12, reverb: 0.5, pan: -0.1 },
  choirTune: { sample: 'choir', volume: 0.22, attack: 0.1, release: 0.5, reverb: 0.6 },
  choirLo: { sample: 'choir', volume: 0.12, attack: 0.3, release: 0.6, reverb: 0.55, pan: -0.2 },
  choirMid: { sample: 'choir', volume: 0.12, attack: 0.3, release: 0.6, reverb: 0.55 },
  choirHi: { sample: 'choir', volume: 0.12, attack: 0.3, release: 0.6, reverb: 0.55, pan: 0.2 },
  hum: { sample: 'choir', volume: 0.11, attack: 0.8, release: 1.2, reverb: 0.7, pan: -0.15 },
  humMid: { sample: 'choir', volume: 0.09, attack: 0.8, release: 1.2, reverb: 0.7, pan: 0.15 },
  humHigh: { sample: 'choir', volume: 0.07, attack: 0.8, release: 1.2, reverb: 0.7 },
  // the desk: typewriter keys, a pencil, the stamp, the bell
  // (turned down about 5 dB on 12 November 2026 so it won't grate over a long fight)
  type: { sample: 'typewriter', volume: 0.11, ring: true, reverb: 0.12, pan: 0.3, humanize: { time: 0.006, volume: 0.3 } },
  typeBack: { sample: 'typewriter', volume: 0.13, ring: true, reverb: 0.15, pan: 0.3 },
  pen: { sample: 'penScratch', volume: 0.16, ring: true, reverb: 0.15, pan: -0.35, humanize: { time: 0.008, volume: 0.35 } },
  penLine: { sample: 'penScratch', volume: 0.24, ring: true, reverb: 0.3, pan: -0.25 },
  stamp: { ...ORCHESTRA.taiko, volume: 0.4 },
  stampClap: { sample: 'claps', drum: 'sample', volume: 0.2, ring: true, reverb: 0.2, pan: -0.05, humanize: { time: 0.004, volume: 0.15 } },
  ding: { sample: 'rideBell', drum: 'sample', volume: 0.2, ring: true, reverb: 0.35, pan: 0.35 },
  // drums
  kick: { ...ORCHESTRA.bassDrum, volume: 0.45, humanize: { time: 0.003, volume: 0.12 } },
  snare: { ...ORCHESTRA.snare, volume: 0.22 },
  taiko: { ...ORCHESTRA.taikoHigh, volume: 0.3 },
  roll: { ...ORCHESTRA.roll, volume: 0.18 },
  hatTick: { sample: 'hatClosed', drum: 'sample', volume: 0.08, ring: true, reverb: 0.15, pan: -0.2, humanize: { time: 0.004, volume: 0.35 } },
  hats: { sample: 'hatClosed', drum: 'sample', volume: 0.13, ring: true, reverb: 0.15, pan: 0.25, humanize: { time: 0.004, volume: 0.3 } },
  hatOpen: { sample: 'hatOpen', drum: 'sample', volume: 0.12, ring: true, reverb: 0.2, pan: 0.25 },
  timpani: { ...ORCHESTRA.timpani, volume: 0.4 },
  timpRoll: { ...ORCHESTRA.timpRoll, volume: 0.3 },
  crash: { ...ORCHESTRA.crash, volume: 0.28 },
  gong: { ...ORCHESTRA.gong, volume: 0.38 },
  impact: { ...ORCHESTRA.impact, volume: 0.55 },
  swell: { ...ORCHESTRA.swell, volume: 0.28 },
};

// The harpsichord's top octave doubles it everywhere.
const sections = { quill, rollCall, ledger, lateFees, recount, margins, shard, home, present };
for (const section of Object.values(sections)) if (section.harpsi) section.harpsiHi = [...section.harpsi];

// Every track in every section, so sections line up.
for (const section of Object.values(sections)) {
  const length = Object.values(section)[0].length;
  for (const track of Object.keys(instruments)) section[track] ??= rest(length);
}

export const TALLY_BATTLE_THEME = {
  title: SONG,
  bpm: 150,
  stepsPerBeat: 4,
  volume: 1.1,
  instruments,
  sections: settleNotes(instruments, sections),
  order: ['quill', 'rollCall', 'ledger', 'lateFees', 'recount', 'margins', 'shard', 'home'],
  loopFrom: 1,
  // MERCY: only the spare scene goes here (by name); it plays once and rings out.
  coda: ['present'],
};
