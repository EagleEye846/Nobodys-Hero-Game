import { melody, midi, transpose } from '../../audio/notation.js';
import { ORCHESTRA } from './parts/usurper.js';
import { starFall, starIn, starNotes, STAR_LENGTHS, STAR_LENGTHS_WALTZ } from './parts/starGuardians.js';
import { SAMPLE_SETS } from '../../audio/sampleSets.js';

// "Seven Mugs" (draft; made a proper superboss song on 21 November 2026):
// the fight with the PALE OLM, chapter 4's secret star guardian
// (src/data/enemies/pudding.js). The miners kept a blind cave
// olm in a tin dish by the kettle, their tea-break mascot. It touched the
// star's shard in the pool at the bottom of Seam Nine and grew huge and
// see-through, with the star burning in its belly, and it swims through rock.
// It wished on the star that the miners would come back after lunch, and the
// star gave it their voices and their things instead. It isn't cruel and it
// isn't mad. It is still waiting for everybody to come back after lunch.
//
// So the song starts as a lazy, lopsided waltz on a glass harmonica (the
// real glass recording, doubled by a bowed vibraphone), with pizzicato bass
// walking under it, a tin mug clinking very quietly on beats two and three,
// and the olm's own hum underneath everything (a choir, muffled and a little
// flat, over one soft sine tone: the only synth in the song). When the star
// wakes it stops being a tea break: it tightens into a driving 6/8, the
// cellos churning in 16ths, the basses on every 8th, the violins racing, the
// timpani and the big drums on the beats, the mug turned into the hi-hat.
// In the chaos it stops choosing: the bars change length, the key slips up
// a semitone at a time, and four tunes play at once over the whole band.
// When the glass shatters, two huge bright chords and then the star on
// everyone. No brass: the weight comes from the low strings (the basses an
// octave under in the chaos and the shatter), the bottom of the piano, the
// timpani and the big drums, the glass and the choir.
//
// TWO TUNES:
//   THE WHISTLE: the miners' end-of-shift whistle, the one the hero whistles
//     in the TALK: three long notes down, one short note up (B G E, F#). It
//     is the chapter's own four notes (the "first cell", parts/chapter4.js,
//     B E G F# in E minor) put in a different order, so it walks down
//     instead of asking. It never gets home: the short note up is always
//     the second of the scale, a question left hanging. Whole, it is two
//     calls (B G E F#, then A F# D#, E): the second one is the one that
//     comes home, and in the fight it is never finished.
//   THE FALLING STAR (parts/starGuardians.js: E6 B5 B-flat5 E5 here): every
//     star guardian's, and it is the spine of the song. Wherever it falls,
//     its own bells ring it (tubular bells in tune, and a glockenspiel two
//     octaves over, or the top of the piano in the keys the glockenspiel
//     can't reach: starRing, the same sound as "Star Aboard" and "Present
//     and Correct"). In the big sections it is also sung out ON TOP of the
//     band, loud, on violins in octaves and the top of the piano (starRing's
//     `loud`), so it is never buried: it is the punchline of the hook. It is
//     the first thing you hear (the glass and the bells), the answer of the
//     hook, the whole tune of the calm (starSong), squeezed into every bar
//     of the climb, the signal at the end of each key in the chaos, and the
//     last chord of the finale is the whole band playing it, a diminished
//     chord cracking under the slip, landing on E with the gong.
//
//   THE HOOK (16 waltz bars, two of them a beat too long, where it gulps):
//     the whistle, the whistle again over the borrowed F major, then the
//     star falling and a waltz line climbing back up after it. In the wake
//     its second half jumps up a tone into F sharp minor, so the star lands
//     in a new key.
//   LUNCH (8 bars, G major): the chapter's cell (D G B A) as a warm tune on
//     the cellos and the violins: the tea break as it used to be. Seven
//     clinks at the end of it. In the chaos it races in 16ths on a toy piano.
//
// MAKING IT BIG (21 November 2026, measured against The World Revolving,
// Hammer of Justice and Cutie Mew Mew Magic, the same bar as "Never
// Morning"): from the wake on the loud parts run nine or ten note attacks a
// second (every part moving: 16ths in the cellos and violins, 8ths in the
// basses and the mug); there is one REAL calm, starSong, ten decibels and
// more under the loud parts, about three notes a second, with no bass at
// all, and the star as its whole tune; the return from it is a step at a
// time, the pizzicato bass creeping back first; the key moves every eight
// bars or so in the loud parts (E, F sharp, B flat, a semitone climb, then
// E, F, F sharp, G in the chaos before the shatter lands home on E); and
// the bass weight climbs through the loop (no low octave until the chaos's
// second key) so the shatter is the heaviest thing in the song.
//
// E minor, with B flat minor (the tritone, the star's crack made into a
// key) for the turn after the calm. The waltz is 3/4 at 96 crotchets a
// minute. From the wake the bar is a 6/8 bar of 1.25 s: the same 96 dotted
// beats, an 8th of 0.21 s and a 16th of 0.10 s. The chaos counts that 8th as
// a quaver at 144 crotchets a minute. One step is a twelfth of a 96 beat (a
// waltz bar is 36 steps, a 6/8 bar 24, a chaos crotchet 8). The intro plays
// once (11 s); then it loops from 'olm', 3m00s:
//
//   section    bars        time          what happens
//   teaBreak   6 (3/4)     (once, 11s)   the star alone on the glass and
//                                        its bells, in its rhythm; the hum;
//                                        two mugs set down; the olm hums the
//                                        whistle, flat; the pizzicato starts
//                                        walking
//   olm        16 (3/4)    0:00-0:31     PHASE 1. THE HOOK on the glass
//                                        harmonica over the walking pizz,
//                                        the clinks and the hum; then the
//                                        harp, a choir, the whistle slowed
//                                        right down on the cellos under it;
//                                        the star's bells ring each answer
//   lunch      8 (3/4)     0:31-0:46     LUNCH in G major on the cellos and
//                                        violins; the glass answers with the
//                                        whistle; the star falls over the
//                                        dominant; seven clinks; a timpani roll
//   wake       24 (6/8)    0:46-1:16     PHASE 2. THE STAR WAKES: the cellos
//                                        start churning under the whistle,
//                                        passed in pieces from the glass to
//                                        the celesta to the pizz to the choir,
//                                        one note wrong each time; the basses,
//                                        racing violins and drums come in;
//                                        then THE HOOK at full drive in E,
//                                        its second half a tone up in F sharp
//                                        minor with the star loud on top
//                                        (1:06, 1:11), the crack under the
//                                        second; it stops dead
//   starSong   13 (3/4)    1:16-1:42     THE CALM, FOR THE STAR: the lazy
//                                        waltz again, in the dark, with no
//                                        bass: the star falls on the glass
//                                        and the solo violin, E, D, C, B, the
//                                        whistle answering; it sings in canon
//                                        with the olm's far hum, in E and G;
//                                        then softly in B flat, onto F
//   starlight  12 (6/8)    1:42-1:57     THE RETURN (57% in): B flat minor,
//                                        the star half of the hook on the
//                                        violins, the pizzicato bass creeping
//                                        back alone; then the cellos, the
//                                        timpani, the star loud (1:47); then
//                                        a climb a semitone a bar at full
//                                        drive, the star squeezed into each
//   chaos      24 (mixed)  1:57-2:35     PHASE 3. IT HAS STOPPED CHOOSING:
//                                        bars of 3/4, 5/4, 4/4 and 7/8 at 144
//                                        in a fixed shuffle, the key slipping
//                                        up a semitone every six bars (E, F,
//                                        F#, G), four tunes at once over the
//                                        whole band (the hook on a music box,
//                                        LUNCH racing on a toy piano, the
//                                        whistle long on glass bowls, a jig
//                                        on a tin whistle), heavier with
//                                        every key; a glorious beat and a
//                                        crash at each key change. In each
//                                        key's last bar they stop and the
//                                        star falls loud on top (2:05, 2:15,
//                                        2:24, 2:34, the last on everyone,
//                                        with the crack). It hiccups, off the
//                                        beat, every third bar
//   shatter    (4/4)       2:35-2:52     THE FINALE, the heaviest part: a
//                                        crack and a beat of nothing, then a
//                                        wall of glass over the basses an
//                                        octave down (a rising shimmer, every
//                                        drum, a choir cluster); then two huge
//                                        bright chords, C and D major, and the
//                                        third is the star itself on the
//                                        whole band, broad (2:47), E major
//                                        under it, the crack under the slip,
//                                        and it lands on E with the gong
//   home       4 (3/4)     2:52-3:00     the whistle, whole, on a solo
//                                        violin over the quiet hum; its
//                                        last note up never comes. One clink,
//                                        and round to 'olm', which starts
//                                        with the whistle again
//
//   afterLunch (a coda, reached only by name, never in the loop) MERCY: the
//              same violin, and this time the last note up comes, onto E
//              major, and the hum stops. Back after lunch.
//
// The fight starts a section for each phase (`musicFrom` in the enemy file):
// 'wake' and 'chaos', and its last gauntlet plays 'shatter'. Each opens on a
// full bar.


const SONG = 'Seven Mugs';
const Q = 12;                              // a crotchet, in steps
const W8 = (text) => melody(text, 6);      // waltz 8ths
const W16 = (text) => melody(text, 3);     // waltz 16ths
const J8 = (text) => melody(text, 4);      // 6/8 8ths
const rest = (n) => Array(n).fill('.');
const hold = (n, len) => [typeof n === 'number' ? n : midi(n), ...Array(len - 1).fill('-')];
const up = transpose;
const sum = (list) => list.reduce((a, b) => a + b, 0);
const cut = (steps, len) => (steps.length >= len ? steps.slice(0, len) : [...steps, ...rest(len - steps.length)]);
const cycle = (steps, len) => Array.from({ length: len }, (_, i) => steps[i % steps.length]);
const hits = (len, every) => Array.from({ length: len }, (_, i) => (i % every ? '.' : 'x'));

// --- chords ---
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const pcOf = (name) => (PC[name[0]] + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0) + 12) % 12;
// [root, third, fifth] as pitch classes: 'Em', 'C', 'Bbm', 'C#', 'B7' (a 7 is
// read as the plain chord; the walking bass and the tunes supply the seventh).
function chordOf(symbol) {
  const m = symbol.match(/^([A-G][#b]?)(m|dim)?7?$/);
  if (!m) throw new Error(`${SONG}: can't read the chord '${symbol}'`);
  const root = pcOf(m[1]);
  return [root, (root + (m[2] ? 3 : 4)) % 12, (root + (m[2] === 'dim' ? 6 : 7)) % 12];
}
// The same chord `k` semitones higher.
function shiftChord(symbol, k) {
  const m = symbol.match(/^([A-G][#b]?)(.*)$/);
  return NAMES[(pcOf(m[1]) + k + 12) % 12] + m[2];
}
// The lowest note of pitch class `pc` at or above `lo`.
const near = (pc, lo) => lo + (((pc - lo) % 12) + 12) % 12;

// --- bars: { len, chord, groups (the beats, in steps) } ---
const GROUPS = { 24: [12, 12], 36: [12, 12, 12], 42: [12, 12, 18], 48: [12, 12, 12, 12], 60: [12, 12, 12, 12, 12] };
const barsOf = (chords, len) => chords.split(/\s+/).filter(Boolean).map((chord) => ({ len, chord, groups: GROUPS[len] }));
const waltz = (chords) => barsOf(chords, 36);
const jig = (chords) => barsOf(chords, 24);
const lengthOf = (bars) => sum(bars.map((b) => b.len));
const startsOf = (bars) => bars.map((_, i) => sum(bars.slice(0, i).map((b) => b.len)));

// --- the score: a section is built by laying parts on silent tracks ---
function score(name, length) {
  const tracks = {};
  const api = {
    length,
    put(track, at, steps) {
      if (at + steps.length > length) throw new Error(`${SONG} ${name}: '${track}' at step ${at} (${steps.length} steps) runs past ${length}`);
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
    // Silence everything from `from` to the end (a breath before the next part).
    hush(from) {
      for (const t of Object.values(tracks)) for (let i = from; i < length; i++) t[i] = '.';
      return api;
    },
    // Silence the named tracks from `from` for `len` steps (they step aside).
    clear(names, from, len) {
      for (const name of names) {
        const t = tracks[name];
        if (!t) continue;
        const end = Math.min(length, from + len);
        for (let i = from; i < end; i++) t[i] = '.';
        // a note held over the gap is struck again after it
        if (end < length && t[end] === '-') {
          let k = from - 1;
          while (k >= 0 && t[k] === '-') k--;
          t[end] = typeof t[k] === 'number' ? t[k] : '.';
        }
      }
      return api;
    },
    // THE CRACK under the star's slip: every note held on the named tracks
    // bends to the nearest note of the chord `pcs` (a diminished chord on the
    // home note) for `len` steps, then comes back as it was.
    crack(at, len, pcs, names) {
      for (const name of names) {
        const t = tracks[name];
        if (!t) continue;
        let k = at;
        while (k > 0 && t[k] === '-') k--;
        const note = t[k];
        if (typeof note !== 'number' || pcs.includes(((note % 12) + 12) % 12)) continue;
        const bent = [-1, 1, -2, 2].map((d) => note + d).find((n) => pcs.includes(((n % 12) + 12) % 12));
        let end = at + 1;
        while (end < length && t[end] === '-') end++;
        t[at] = bent;
        for (let i = at + 1; i < Math.min(at + len, end); i++) t[i] = '-';
        if (at + len < end) t[at + len] = note;
      }
      return api;
    },
    done: () => tracks,
  };
  return api;
}

// --- the band ---
// The pizzicato bass walks: the root on the first beat, the fifth (or the
// third) in the middle, and on the last beat a semitone under the next bar's
// root, so every bar leans into the next one.
function walk(bars, lo = 35) {
  return bars.flatMap((bar, i) => {
    const [r, t, f] = chordOf(bar.chord);
    const next = bars[i + 1] ? chordOf(bars[i + 1].chord)[0] : r;
    const out = rest(bar.len);
    const root = near(r, lo);
    let at = 0;
    bar.groups.forEach((n, gi) => {
      if (gi === 0) out[at] = root;
      else if (gi === bar.groups.length - 1 && bar.groups.length > 2 && next !== r) out[at] = near((next + 11) % 12, lo);
      else out[at] = gi % 2 ? near(f, root) : near(t, root);
      at += n;
    });
    return out;
  });
}
// The waltz's "pah, pah": the chord's third and fifth, plucked, on beats two and three.
function pah(bars, lo = 60) {
  const out = { pahLo: [], pahHi: [] };
  for (const bar of bars) {
    const [, t, f] = chordOf(bar.chord);
    const lo3 = rest(bar.len);
    const hi5 = rest(bar.len);
    let at = 0;
    bar.groups.forEach((n, gi) => { if (gi) { lo3[at] = near(t, lo); hi5[at] = near(f, lo); } at += n; });
    out.pahLo.push(...lo3);
    out.pahHi.push(...hi5);
  }
  return out;
}
// A tin mug set down, very quietly, on every beat but the first.
function clinks(bars) {
  return bars.flatMap((bar) => {
    const out = rest(bar.len);
    let at = 0;
    bar.groups.forEach((n, gi) => { if (gi) out[at] = 'x'; at += n; });
    return out;
  });
}
// Broken chords: a note every `every` steps, walking `shape` (indexes into
// the chord's tones from `lo` up three octaves), starting again each bar.
function arp(bars, lo, every, shape) {
  return bars.flatMap((bar) => {
    const [r, t, f] = chordOf(bar.chord);
    const base = near(r, lo);
    const tones = [base, near(t, base), near(f, base)];
    const ladder = [...tones, ...tones.map((n) => n + 12), ...tones.map((n) => n + 24)];
    return Array.from({ length: bar.len }, (_, i) => (i % every ? '.' : ladder[shape[(i / every) % shape.length]]));
  });
}
// One voice of the chords, held a bar each: voice 0 the root, 1 the third, 2 the fifth.
const voice = (bars, v, lo) => bars.flatMap((bar) => hold(near(chordOf(bar.chord)[v], lo), bar.len));
function pads(bars, names, lo) {
  return Object.fromEntries(names.map((name, v) => [name, voice(bars, v, lo)]));
}
const roots = (bars, lo) => voice(bars, 0, lo);
// The cymbal swell is loudest 3.18 s in (sampleSets.js): 61 steps here, so
// it's laid 61 steps before the downbeat it swells into.
const SW = 61;
const SWELL = hold(60, SW);

// THE STAR'S OWN BELLS. Wherever the star falls, the tubular bells ring it
// in its rhythm and the glockenspiel rings it two octaves over, both in tune:
// the one sound every star guardian's song shares ("Star Aboard" and
// "Present and Correct" ring it the same way). Each only plays where all four
// notes sit on its recordings, so an octave jump never breaks the shape. The
// glockenspiel can't ring it in E or B flat (its recordings have holes in
// both octaves), so there the top of the piano takes its place, in tune.
// `loud` (the big sections, 21 November 2026, draft): the star is also sung
// out ON TOP of the band, on violins in octaves and the top of the piano, on
// their own loud tracks, so it is never buried. No brass: bright strings and
// bells are the olm's trumpets. `soft` (the calm): the bells only, quietly.
const fits = (sample, notes) => notes.every((n) => SAMPLE_SETS[sample].notes.some((r) => Math.abs(r - n) <= 2));
const pcAny = (tonic) => (typeof tonic === 'number' ? ((tonic % 12) + 12) % 12 : pcOf(tonic));
function starRing(s, at, tonic, { lengths = STAR_LENGTHS_WALTZ, unit = 6, bells = true, glock = true, shape, loud = false, soft = false } = {}) {
  const pc = pcAny(tonic);
  const fall = shape ?? ((t) => starFall(t, { lengths, unit }));
  const low = [near(pc, 58), near(pc, 58) - 12].find((t) => fits('chimes', starNotes(t)));
  const high = [near(pc, 84), near(pc, 72), near(pc, 96)].find((t) => fits('glock', starNotes(t)));
  if (soft) {
    if (low != null) s.put('bellsSoft', at, fall(low));
    return s;
  }
  if (bells && low != null) s.put('starBells', at, fall(low));
  if (glock && high != null) s.put('starGlock', at, fall(high));
  else if (glock && low != null) s.put('starCel', at, fall(low + 24));
  if (loud) {
    const vn = [near(pc, 64), near(pc, 64) - 12].find((t) => fits('violins', starNotes(t)));
    if (vn != null) {
      s.put('starVn', at, fall(vn)).put('starPno', at, fall(vn + 12));
      const other = [vn + 12, vn - 12].find((t) => fits('violins', starNotes(t)));
      if (other != null) s.put('starVn2', at, fall(other));
    }
  }
  return s;
}
// The diminished chord on the home note (E G B-flat D-flat; the same four
// notes serve G), the crack under the star's slip at the big moments.
const CRACK = [4, 7, 10, 1];
const HELD = ['choirLo', 'choirMid', 'choirHi', 'choirBig', 'vTrem', 'vaTrem', 'cTrem', 'cellos', 'padV1', 'padV2', 'padV3', 'hum', 'humSynth', 'bowls'];

// ------------------------------------------------------------- the tunes
// THE HOOK, one bar a line (8ths). Bars 8 and 16 are a beat too long.
const HOOK = [
  'B5 - - - G5 -', '- - E5 - - F#5', 'G5 - A5 - C6 -', 'B5 - - - D#5 F#5',
  'B5 - - - G5 -', '- - E5 - - F#5', 'G5 - A5 - C6 -', 'B5 - - - A5 G5 F#5 -',
  'E6 B5 Bb5 - E5 -', 'G5 - B5 - E6 -', 'D6 - C6 - A5 -', 'B5 - - - A5 F#5',
  'E6 B5 Bb5 - E5 -', 'G5 - B5 - E6 -', 'D6 - C6 - A5 -', 'B5 - - - D#5 - F#5 -',
];
const HOOK_CHORDS = 'Em C Am B Em C F B Em C Am D Em C F B'.split(' ');
const hookBars = () => HOOK.map((text, i) => {
  const len = text.split(/\s+/).length * 6;
  return { len, chord: HOOK_CHORDS[i], groups: GROUPS[len] };
});
const HOOK_W = HOOK.flatMap(W8);
// The same tune in 6/8: the long bars lose their extra beat.
const HOOK_J = HOOK.map((text, i) => (i === 7 ? 'B5 - A5 G5 F#5 -' : i === 15 ? 'B5 - - D#5 - F#5' : text)).flatMap(J8);

// LUNCH, one bar a line (8ths): the chapter's cell, D G B A, in G major.
const LUNCH = [
  'D4 - G4 - B4 -', 'A4 - - - F#4 G4', 'E4 - B4 - D5 -', 'C5 - - - B4 A4',
  'C5 - B4 - A4 -', 'F#4 - - - A4 -', 'G4 - D4 - G4 B4', 'A4 - - - - -',
  'D4 - G4 - B4 -', 'A4 - - - F#4 G4', 'E4 - B4 - D5 -', 'C5 - - - E5 -',
  'D5 - C5 - B4 A4', 'A4 - - - C5 -', 'B4 - - - - -', 'B4 - - - - -',
];
const LUNCH_CHORDS = 'G D Em C Am D G D G D Em C Am F B B';

// THE WHISTLE slowed right down under the hook: B, G, E long, F# short, over four bars.
const WHISTLE_LONG = ['B3', 'G3', 'E3', 'F#3'].map(midi);
function whistleLong(bars, [a, b, c, d]) {
  const L = bars.map((x) => x.len);
  return [...hold(a, L[0]), ...hold(b, L[1]), ...hold(c, L[2] + L[3] - Q), ...hold(d, Q)];
}
// THE WHISTLE whole, on the violin: the first call, then the second, which
// would come home on E if it ever finished.
const WHISTLE_WHOLE = 'B5 - - - G5 - - - E5 - - F#5 A5 - - - F#5 - - - D#5 - - -';

// The tin whistle's jig (6/8 8ths): the whistle, skipping.
const JIG = J8(`
  B5 G5 E5 F#5 - -   G5 A5 B5 A5 G5 F#5   E5 F#5 G5 B5 - A5   G5 E5 D5 E5 - -
`);

// ------------------------------------------------------- teaBreak (intro)
const teaBreak = (() => {
  const bars = waltz('Em Em Em Em Em B');
  const st = startsOf(bars);
  const length = lengthOf(bars);
  const s = score('teaBreak', length);
  // the star, alone, on the glass and its own bells, in its own rhythm
  s.put('glass', 0, starFall('E5', { unit: 6 }));
  starRing(s, 0, 'E', { lengths: STAR_LENGTHS, glock: false });
  // the hum comes up under it
  s.put('hum', 0, hold('E3', length)).put('humSynth', 0, hold('E2', length));
  // two mugs set down, then one more
  s.hit('mug', st[1] + 12, st[1] + 24, st[2] + 24);
  // the olm hums the whistle, flat
  s.put('humTune', st[2], W8('B4 - - - G4 - - - E4 - - F#4'));
  // the waltz starts walking
  const last = bars.slice(4);
  s.put('bass', st[4], walk(last)).add(pah(last), st[4]).put('mug', st[4], clinks(last));
  s.put('harp', st[4], arp(last, 40, 6, [0, 2, 3, 4, 5, 6]));
  s.put('timpani', st[5], [near(11, 40)]);
  s.put('swell', length - SW, SWELL);
  return s.done();
})();

// ------------------------------------------------------------ olm (phase 1)
const olm = (() => {
  const bars = hookBars();
  const st = startsOf(bars);
  const length = lengthOf(bars);
  const s = score('olm', length);
  // THE HOOK on the glass harmonica, over the walking pizz, the mugs and the hum
  s.put('glass', 0, HOOK_W).put('vibes', 0, HOOK_W);
  s.put('bass', 0, walk(bars)).add(pah(bars)).put('mug', 0, clinks(bars));
  s.put('hum', 0, roots(bars, 52)).put('humSynth', 0, roots(bars, 40));
  // 9-16: the harp, a choir, the whistle slowed right down on the cellos
  const B = st[8];
  const back = bars.slice(8);
  s.put('harp', B, arp(back, 40, 6, [0, 2, 3, 4, 5, 4, 3, 2]));
  // (the choir sits over the cellos and the hum, not on top of them)
  s.add(pads(back, ['choirLo', 'choirMid', 'choirHi'], 60), B);
  s.put('cellos', B, whistleLong(back.slice(0, 4), WHISTLE_LONG)).put('cellos', st[12], whistleLong(back.slice(4), WHISTLE_LONG));
  // the hook's answer: each time the star falls, its bells ring it
  starRing(s, st[8], 'E');
  starRing(s, st[12], 'E');
  s.put('timpani', st[8], [near(4, 40)]).put('timpani', st[12], [near(4, 40)]);
  s.put('timpani', st[15], [near(11, 40)]).put('timpani', st[15] + 36, [near(11, 40)]);
  return s.done();
})();

// ------------------------------------------------------ lunch (the tea break)
// (Cut to its second half on 21 November 2026, draft, so the star wakes
// sooner: the cell, D G B A, on the cellos and the violins together.)
const lunch = (() => {
  const bars = waltz('G D Em C Am F B B');
  const st = startsOf(bars);
  const length = lengthOf(bars);
  const s = score('lunch', length);
  const tune = LUNCH.slice(8).flatMap(W8);
  // the cellos, and the violins an octave over them
  s.put('cellos', 0, tune).put('violins', 0, up(tune, 12));
  s.put('bass', 0, walk(bars)).add(pah(bars)).put('mug', 0, clinks(bars.slice(0, 7)));
  s.put('harp', 0, arp(bars, 43, 6, [0, 2, 3, 4, 3, 2]));
  s.put('hum', 0, roots(bars, 52)).put('humSynth', 0, roots(bars, 40));
  s.add(pads(bars, ['choirLo', 'choirMid', 'choirHi'], 60));
  s.put('timpani', 0, [near(7, 40)]);
  // the glass answers with the whistle; the star falls over the dominant
  s.put('glass', st[3] + 24, W16('E6 D6 B5 - '));
  s.put('glass', st[6], W8(HOOK[8]));
  starRing(s, st[6], 'E');
  // seven mugs, and a roll into the wake
  s.put('mug', st[7], [0, 5, 10, 15, 20, 25, 30].reduce((out, p) => { out[p] = 'x'; return out; }, rest(36)));
  s.put('timpRoll', st[7], hold(near(11, 40), 36));
  s.put('swell', length - SW, SWELL);
  return s.done();
})();

// ------------------------------------------------------------- the drive
// From the wake on, the bar is a 6/8 bar of 24 steps (1.25 s): an 8th is 4
// steps, a 16th 2 (nine and a half notes a second). The chaos counts the same
// 8th as a quaver at 144 crotchets a minute. No brass in this song, so the
// weight is all strings, piano and drums. THE DRIVE, bar by bar (each bar's
// `groups` are its beats):
//   pound   the cellos churning in 16ths: root, root, fifth, root, octave, fifth
//   basses  the basses on every 8th, on the root
//   race    the violins racing up and down the chord in 16ths, from `race`
//   timp    the timpani on every beat, root and fifth
//   drums   'light': the bass drum on ONE and the mug on every 8th; 'drive':
//           the bass drum on every beat (and a push before the next bar every
//           other bar), the snare on the last beat, a big drum on ONE;
//           'chaos': the same with the snare on every other beat and the
//           high drums between
//   heavy   the bottom doubled: the basses held an octave under, and the
//           bottom of the piano in octaves on every beat
function drive(bars, o = {}) {
  const length = lengthOf(bars);
  const out = {};
  const T = (name) => (out[name] ??= rest(length));
  let b = 0;
  bars.forEach((bar, i) => {
    const [r, , f] = chordOf(bar.chord);
    const root = near(r, 40);
    const fifth = near(f, root);
    for (let k = 0; k < bar.len; k += 2) {
      if (o.pound) T('pound')[b + k] = [root, root, fifth, root, root + 12, fifth][(k / 2) % 6];
      if (o.basses && k % 4 === 0) T('basses')[b + k] = near(r, 33);
      if (o.drums && (k % 4 === 0 || o.drums === 'chaos')) T('mugHat')[b + k] = 'x';
    }
    let g = b;
    const last = bar.groups.length - 1;
    bar.groups.forEach((n, gi) => {
      if (o.timp) T('timpani')[g] = near(gi % 2 ? f : r, 40);
      if (o.heavy) { T('pianoLo')[g] = near(r, 28); T('pianoLo2')[g] = near(r, 28) + 12; }
      if (o.drums) {
        if (gi === 0 || o.drums !== 'light') T('kick')[g] = 'x';
        if (o.drums !== 'light' && gi > 0 && (gi === last || (o.drums === 'chaos' && gi % 2 === 1))) T('snare')[g] = 'x';
        if (o.drums === 'chaos' && gi > 0) T('taikoHi')[g] = 'x';
      }
      g += n;
    });
    if (o.drums && o.drums !== 'light') {
      T('taiko')[b] = 'x';
      if (i % 2 === 1 && bar.len >= 24) T('kick')[b + bar.len - 4] = 'x';
    }
    if (o.heavy) {
      const d = T('deep');
      d[b] = near(r, 28) + 12;
      for (let k = 1; k < bar.len; k++) d[b + k] = '-';
      const c = T('contra');
      c[b] = near(r, 26);
      for (let k = 1; k < bar.len; k++) c[b + k] = '-';
    }
    b += bar.len;
  });
  if (o.race) out.race = arp(bars, o.race, 2, [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]);
  return out;
}

// ----------------------------------------------------------- wake (phase 2)
// The star wakes and the song becomes a fight. Eight bars where the drive
// builds under the whistle, passed along in pieces; then THE HOOK at full
// drive in E minor, and its second half lifted a tone into F sharp minor
// (the tune jumping keys mid-flight), the star ringing out on top.
const HOOK_UP = 2;
const wake = (() => {
  const hb = jig(HOOK_CHORDS.join(' '));
  const lifted = hb.slice(8).map((bar) => ({ ...bar, chord: shiftChord(bar.chord, HOOK_UP) }));
  const intro = jig('Em Em C C Am Am B B');
  const bars = [...intro, ...hb.slice(0, 8), ...lifted];
  const st = startsOf(bars);
  const length = lengthOf(bars);
  const s = score('wake', length);
  // 1-4: the cellos start churning, the timpani on the star's pulses
  s.add(drive(intro.slice(0, 4), { pound: true, timp: true, drums: 'light' }));
  s.put('harp', 0, arp(intro, 40, 4, [0, 2, 3, 4, 5, 4]));
  s.put('vTrem', 0, voice(intro, 2, 67)).put('vaTrem', 0, voice(intro, 1, 57));
  // 5-8: the basses and the racing violins come in, then the drums
  s.add(drive(intro.slice(4), { pound: true, basses: true, race: 67, timp: true, drums: 'drive' }), st[4]);
  // the whistle in pieces, passed along, one note wrong each time
  s.put('glass', st[0], J8('B5 - - G5 - - Eb5 - - - - F#5'));
  s.put('celesta', st[2], J8('C6 - - G5 - - E5 - - - - F#5'));
  s.put('pizzHi', st[4], J8('B5 - - G5 - - E5 - - - - F5'));
  s.put('choirTune', st[6], J8('B4 - - G#4 - - E4 - - - - F#4'));
  s.put('timpRoll', st[7], hold(near(11, 40), 24)).put('roll', st[7] + 12, hits(12, 2));
  s.put('swell', st[8] - SW, SWELL);
  // 9-24: THE HOOK at full drive, on the violins and the glass
  const H = st[8];
  const line = [...HOOK_J.slice(0, 8 * 24), ...up(HOOK_J.slice(8 * 24), HOOK_UP)];
  s.put('violins', H, line).put('glass', H, line).put('vibes', H, line).put('celesta', H, up(line, 12));
  s.add(drive(bars.slice(8), { pound: true, basses: true, race: 67, timp: true, drums: 'drive' }), H);
  s.add(pads(bars.slice(8, 16), ['choirLo', 'choirMid', 'choirHi'], 60), H).add(pads(bars.slice(16), ['choirLo', 'choirMid', 'choirHi'], 64), st[16]);
  s.put('cellos', st[8], whistleLong(bars.slice(8, 12), WHISTLE_LONG)).put('cellos', st[12], whistleLong(bars.slice(12, 16), WHISTLE_LONG));
  const wUp = WHISTLE_LONG.map((n) => n + HOOK_UP);
  s.put('cellos', st[16], whistleLong(bars.slice(16, 20), wUp)).put('cellos', st[20], whistleLong(bars.slice(20), wUp));
  s.hit('crash', H).hit('impact', H).hit('crash', st[16]).hit('impact', st[16]);
  // the hook's punchline, both times in the new key: the star, loud, on top
  // (the celesta steps aside), and the second time the crack under its slip
  for (const b of [16, 20]) starRing(s, st[b], 'F#', { unit: 4, loud: true }).clear(['celesta'], st[b], 24);
  const CRACK_UP = CRACK.map((p) => (p + HOOK_UP) % 12);
  s.crack(st[20] + 8, 8, CRACK_UP, HELD).put('timpani', st[20] + 8, [near(0, 40)]).hit('crash', st[20] + 16);
  // ...and it stops dead, onto the calm
  s.put('timpRoll', st[23], hold(near(1, 40), 18));
  s.hush(length - 6);
  return s.done();
})();

// ------------------------------------------- starSong (the calm, for the star)
// The star's own passage, and the fight's one real breath (21 November 2026,
// draft: measured against the quiet turn in Hammer of Justice, it has to sit
// ten decibels under the loud parts, about three notes a second, and NO bass
// at all). The drive stops, the lazy waltz comes back, but only in the dark:
// the glass, one solo violin, a far muffled hum (nothing under E3), the bells
// softly. The star is the tune the whole way, whole each time and in its own
// rhythm; only the key, the octave and who sings it change.
//   1-8   THE STAR FALLS THROUGH THE EMPTY HOUSE: on the glass, the whistle
//         answering; a step lower; then on the solo violin, lower again (E,
//         D, C, B, the old Spanish stair); then the whistle's second call,
//         a beat too long, not coming home.
//   9-12  IT SINGS WITH ITSELF: the star on the glass, and a bar behind it
//         the olm's own hum singing it back; then in G on the violin, the
//         hum following.
//   13    The mirror, softly: the star in B flat (the crack's own key), a
//         beat too long, onto F, and a breath. The turn starts in B flat minor.
const starSong = (() => {
  const bars = waltz('Em Em D D C C B B  Em Em G G Bbm');
  for (const b of [7, 12]) bars[b] = { ...bars[b], len: 48, groups: GROUPS[48] };
  const st = startsOf(bars);
  const length = lengthOf(bars);
  const s = score('starSong', length);
  const fall = (t) => starFall(t, { lengths: STAR_LENGTHS_WALTZ, unit: 6 });
  const n = midi;
  // the far hum, all the way (held chords, the lowest note E3)
  s.put('humFar', 0, roots(bars, 52)).put('humFar2', 0, voice(bars, 2, 55));
  s.hit('gongSoft', 0);
  // 1-8: the star falls and the whistle answers, down E, D, C, B
  const call = [
    ['glassSoft', 'E5', 'B5 - G5 - E5 F#5'],
    ['glassSoft', 'D5', 'A5 - F#5 - D5 E5'],
    ['soloSoft', 'C5', 'G5 - E5 - C5 D5'],
    ['soloSoft', 'B4', 'F#5 - D#5 - B4 C#5'],
  ];
  call.forEach(([track, tonic, whistle], i) => {
    const at = st[2 * i];
    s.put(track, at, fall(n(tonic))).put(track, at + 36, W8(whistle));
    if (i === 0 || i === 3) starRing(s, at, tonic.slice(0, -1), { soft: true });
  });
  // the harp turning softly in 8ths under it, the whole way (nothing under E3)
  s.put('harpSoft', 0, arp(bars.slice(0, 12), 52, 6, [0, 1, 2, 3, 2, 1]));
  // the whistle's second call, a beat too long, and it doesn't come home
  s.put('glassSoft', st[7], W8('A5 - F#5 - D#5 - - -'));
  // 9-12: the canon, the hum a bar behind
  s.put('glassSoft', st[8], fall(n('E5'))).put('humTune', st[9], fall(n('E3')));
  s.put('soloSoft', st[10], fall(n('G4'))).put('humTune', st[11], fall(n('G3')));
  starRing(s, st[8], 'E', { soft: true });
  s.put('bowls', st[9], hold('B5', 72));
  // 13: the mirror, softly, onto F
  const last = st[12];
  s.put('soloSoft', last, fall(n('Bb4')));
  starRing(s, last, 'Bb', { soft: true });
  s.put('humFar', last + 36, hold('F3', 12)).put('humFar2', last + 36, hold('C4', 12));
  // two mugs, very quietly, as if nothing had happened
  s.hit('mug', last + Q, last + 2 * Q);
  // a breath of nothing
  s.hush(length - 6);
  return s.done();
})();

// ------------------------------------------------- starlight (the turn)
// THE RETURN, a step at a time (61% in): B flat minor, the tritone away.
// The bass creeps back first (the pizzicato, alone, under the star half of
// the hook); then the cellos and the timpani; then the climb, a semitone a
// bar at full drive, the star squeezed into each bar on top, into the chaos.
const starlight = (() => {
  const bars = jig('Bbm Gb Ebm F Bbm Gb B F  C C# D D#');
  const st = startsOf(bars);
  const length = lengthOf(bars);
  const s = score('starlight', length);
  const theme = bars.slice(0, 8);
  const climb = bars.slice(8);
  s.hit('gongSoft', 0);
  // 1-8: the star half of the hook, in B flat minor
  const line = up(HOOK_J.slice(8 * 24), -6);
  s.put('violins', st[0], line).put('choirTune', st[0], up(line, -12));
  s.put('vibes', st[4], line.slice(st[4]));
  s.put('harp', st[0], arp(theme, 46, 4, [0, 2, 3, 4, 5, 4]));
  s.put('vTrem', st[0], voice(theme, 2, 67)).put('vaTrem', st[0], voice(theme, 1, 57)).put('cTrem', st[0], voice(theme, 0, 43));
  // 1-4: the bass creeping back, the pizzicato on the dotted beats, alone
  s.put('creep', st[0], theme.slice(0, 4).flatMap((bar) => { const r = near(chordOf(bar.chord)[0], 35); return [r, ...rest(11), r, ...rest(11)]; }));
  // 5-8: the cellos churning, the timpani, the bass drum on ONE
  s.add(drive(theme.slice(4), { pound: true, basses: true, timp: true, drums: 'light' }), st[4]);
  s.put('celesta', st[4], arp(theme.slice(4), 70, 2, [6, 5, 4, 3, 4, 5]));
  const wBb = ['F3', 'Db3', 'Bb2', 'C3'].map(midi);
  s.put('cellos', st[4], whistleLong(theme.slice(4), wBb));
  // its two star bars rung on the bells, the second time out loud
  starRing(s, st[0], 'Bb', { unit: 4, glock: false });
  starRing(s, st[4], 'Bb', { unit: 4, loud: true }).clear(['celesta'], st[4], 24);
  s.put('swell', st[8] - SW, SWELL);
  // 9-12: the climb, a semitone a bar, at full drive, the star squeezed into
  // each one on top (all four notes whole in every key)
  s.add(drive(climb, { pound: true, basses: true, race: 62, timp: true, drums: 'drive' }), st[8]);
  s.add(pads(climb, ['choirLo', 'choirMid', 'choirHi'], 55), st[8]);
  s.put('vTrem', st[8], voice(climb, 2, 67)).put('cTrem', st[8], voice(climb, 0, 43));
  climb.forEach((bar, i) => {
    const root = chordOf(bar.chord)[0];
    starRing(s, st[8 + i], root, { shape: (t) => starIn(t, 24), loud: true });
  });
  s.hit('crash', st[8]).hit('impact', st[8]);
  s.put('roll', st[10], hits(48, 2));
  s.put('swell', length - SW, SWELL);
  return s.done();
})();

// ------------------------------------------------------- chaos (phase 3)
// The crotchet is 8 steps here (144 a minute), and the bars are shuffled
// once and kept: 3/4, 5/4, 4/4, 7/8... six to a key, and the key slips up a
// semitone every six bars (E, F, F sharp, G: the ride before the shatter
// lands home on E). The last bar of each key is always a 3/4 bar, for the star.
const CHAOS_BLOCKS = [[3, 5, 4, 3.5, 4, 3], [5, 3.5, 3, 4, 5, 3], [4, 3, 3.5, 5, 3.5, 3], [3.5, 4, 5, 3, 4, 3]];
const CHAOS_KEYS = [0, 1, 2, 3];
const CHAOS_DEGREES = ['Em', 'C', 'Am', 'D', 'C', 'B'];
const beatsOf = (crotchets) => (crotchets === 3.5 ? [8, 8, 12] : Array(crotchets).fill(8));
const HOOK_C = HOOK.flatMap(J8);
const LUNCH_RACE = LUNCH.flatMap((text) => melody(text, 2));
const chaos = (() => {
  const bars = CHAOS_BLOCKS.flatMap((block, b) => block.map((c, i) => ({
    len: c * 8, groups: beatsOf(c), chord: shiftChord(CHAOS_DEGREES[i], CHAOS_KEYS[b]),
  })));
  const st = startsOf(bars);
  const length = lengthOf(bars);
  const s = score('chaos', length);
  // four tunes at once, each starting again at every key change: the hook
  // on top (the music box), LUNCH racing in 16ths under it (the toy piano,
  // in the relative major, so it fits), the jig on the tin whistle, the
  // whistle held on the bowls. In each key's last bar they all stop and the
  // star falls on top, loud; then the key slips up a semitone.
  for (let b = 0; b < 4; b++) {
    const block = bars.slice(6 * b, 6 * b + 6);
    const at = st[6 * b];
    const L = lengthOf(block);
    const run = L - block[5].len;
    const k = CHAOS_KEYS[b];
    s.put('box', at, up(cut(HOOK_C, run), 12 + k));
    s.put('toy', at, up(cut(LUNCH_RACE, run), 12 + k));
    s.put('bowls', at, up([...hold('B5', 48), ...hold('G5', 48), ...hold('E5', run - 96)], k));
    s.put('tin', at, up(cycle(JIG, run), k));
    // the band, heavier with every key
    s.add(drive(block, { pound: true, basses: true, race: 64 + k, timp: true, drums: 'chaos', heavy: b > 0 }), at);
    // the glorious beat
    s.hit('crash', at).hit('impact', at).put('choirBig', at, hold(midi('B4') + k, 16)).put('glass', at, [midi('B5') + k]);
    // the star, on its own, on top
    const S = st[6 * b + 5];
    const tonic = 4 + k;
    starRing(s, S, tonic, { unit: 4, loud: true });
    if (fits('glass', starNotes(near(tonic, 73)))) s.put('glass', S, starFall(near(tonic, 73), { lengths: STAR_LENGTHS_WALTZ, unit: 4 }));
    s.hit('crash', S);
  }
  // the last one, in G, on everyone, with the crack under the slip
  const S4 = st[23];
  const fallG = (t) => starFall(t, { lengths: STAR_LENGTHS_WALTZ, unit: 4 });
  s.put('cellos', S4, fallG(midi('G3'))).put('choirTune', S4, fallG(midi('G4'))).put('celesta', S4, fallG(midi('G5')));
  bars.forEach((bar, i) => {
    const [r, t] = chordOf(bar.chord);
    // a cluster under the bars of seven
    if (bar.len === 28) s.put('vaTrem', st[i], hold(near(r, 60) + 1, bar.len));
    // the hiccup: off the beat, every third bar (never in a star's bar)
    if (i % 3 === 1 && i % 6 !== 5) {
      const h = st[i] + 8 + 6;
      s.put('hup', h, [near(t, 72)]).put('hupPizz', h, [near(r, 72) + 1]);
      s.hit('tenorHigh', h).hit('claps', h);
    }
  });
  s.add(pads(bars, ['choirLo', 'choirMid', 'choirHi'], 55));
  s.put('vTrem', 0, voice(bars, 2, 67)).put('cTrem', 0, voice(bars, 0, 43));
  s.crack(S4 + 8, 8, CRACK, HELD).put('timpani', S4 + 8, [near(10, 40)]);
  s.put('timpRoll', S4 + 16, hold(near(7, 40), 8)).put('roll', S4 + 16, hits(8, 2));
  return s.done();
})();

// ---------------------------------------------------- shatter (the finale)
// The heaviest thing in the song (21 November 2026, draft): the basses an
// octave under, the bottom of the piano and the cellos churning under the
// wall and the chords, so the end weighs most.
const shatter = (() => {
  const length = 336;
  const s = score('shatter', length);
  // a crack, and a beat of nothing
  s.put('glass', 0, [midi('D6')]).put('bowls', 0, [midi('E6')]);
  const W0 = 12;
  const C1 = 132;
  const C2 = 180;
  const C3 = 228;
  // the wall of glass: a shimmer rising up the scale, a run at a time
  const SCALE = [0, 2, 3, 5, 7, 9, 11];
  const deg = (d, base) => base + 12 * Math.floor(d / 7) + SCALE[d % 7];
  const shimmer = rest(C1 - W0);
  for (let i = 0; i < shimmer.length / 3; i++) shimmer[i * 3] = deg(Math.floor(i / 8) * 2 + (i % 8), 76);
  s.put('celesta', W0, shimmer);
  const gliss = rest(C1 - W0);
  for (let i = 0; i < gliss.length / 2; i++) gliss[i * 2] = deg(i % 15, 52);
  s.put('harp', W0, gliss);
  s.put('glass', W0, cycle([midi('B5'), '.', '.', midi('D6'), '.', '.', midi('E6'), '.', '.'], C1 - W0));
  s.put('vibes', W0, hold('E6', C1 - W0));
  // the choir cluster, every drum, and the bottom of the band on E
  s.put('choirLo', W0, hold('E4', C1 - W0)).put('choirMid', W0, hold('F#4', C1 - W0)).put('choirHi', W0, hold('G4', C1 - W0));
  s.put('choirTune', W0, hold('A4', C1 - W0)).put('choirBig', W0, hold('B4', C1 - W0));
  s.put('vTrem', W0, hold('B5', C1 - W0)).put('vaTrem', W0, hold('C5', C1 - W0)).put('cTrem', W0, hold('E3', C1 - W0));
  s.put('contra', W0, cycle([28, '.', '.', '.', '.', '.'], C1 - W0)).put('lowTrem', W0, hold('E2', C1 - W0));
  s.put('floor', W0, hold('E2', C1 - W0)).put('basses', 48, cycle([40, '.', '.', '.', '.', '.'], C1 - 48));
  s.put('pound', 48, cycle([40, '.', 40, '.', 47, '.', 40, '.', 52, '.', 47, '.'], C1 - 48));
  s.put('timpRoll', W0, hold(near(4, 40), C1 - W0));
  s.put('roll', 72, hits(C1 - 72, 3));
  s.hit('kick', 12, 48, 72, 90, 102, 111, 117, 121, 124, 127, 130);
  for (const p of [12, 48, 72, 96, 108, 120]) s.put('pianoLo', p, [28]).put('pianoLo2', p, [40]);
  s.hit('taiko', 96, 108, 114, 120, 123, 126, 129);
  s.put('swell', C1 - SW, SWELL);
  // two huge bright chords, C and D major...
  const chord = (name, at, len) => {
    const [r, t, f] = chordOf(name);
    s.put('choirLo', at, hold(near(r, 48), len)).put('choirMid', at, hold(near(t, 55), len)).put('choirHi', at, hold(near(f, 60), len));
    s.put('choirBig', at, hold(near(r, 60), len));
    s.put('padV1', at, hold(near(r, 72), len)).put('padV2', at, hold(near(t, 72), len)).put('padV3', at, hold(near(f, 72), len));
    s.put('cellos', at, hold(near(r, 36), len)).put('bass', at, [near(r, 35)]);
    s.put('contra', at, cycle([near(r, 26), '.', '.', '.', '.', '.'], Math.min(len, length - at))).put('lowTrem', at, hold(near(r, 40), len));
    s.put('floor', at, hold(near(r, 28) + 12, len));
    s.put('basses', at, cycle([near(r, 33), '.', '.', '.', '.', '.'], Math.min(len, length - at)));
    s.put('pianoLo', at, [near(r, 28)]).put('pianoLo2', at, [near(r, 28) + 12]);
    s.put('pound', at, cycle([near(r, 40), '.', near(r, 40) + 12, '.', near(f, near(r, 40)), '.'], Math.min(len, length - at)));
    s.put('timpani', at, [near(r, 40)]);
    s.put('bowls', at, hold(near(f, 76), len));
    s.hit('crash', at).hit('impact', at).hit('kick', at).hit('taiko', at);
  };
  [['C', C1], ['D', C2]].forEach(([name, at]) => {
    const [r, t, f] = chordOf(name);
    chord(name, at, 48);
    s.put('choirTune', at, hold(near(t, 64), 48)).put('gong', at, ['x']);
    s.put('harp', at, arp([{ len: 16, chord: name }], 40, 2, [0, 1, 2, 3, 4, 5, 6, 7]));
    s.put('race', at, arp([{ len: 48, chord: name }], 67, 2, [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]));
    s.put('glass', at, hold(near(t, 76), 48)).put('vibes', at, hold(near(r, 76), 48));
    s.put('celesta', at, [near(r, 84), '.', near(t, 84), '.', near(f, 84), '.', near(r, 96)]);
    s.hit('kick', at + 12, at + 24, at + 36).hit('timpani', at + 24);
    s.put('timpani', at + 24, [near(f, 40)]);
  });
  // ...and the third is the star itself, on the whole band, broad (a
  // crotchet to its 8th), loud on top: E major under the fall, the crack
  // under the slip, and it lands on E with the gong
  const len = length - C3;
  const big = (t) => cut(starFall(t, { unit: 12 }), len).map((n, i) => (n === '.' && i > 0 ? '-' : n));
  chord('E', C3, len);
  s.put('violins', C3, big(midi('E5'))).put('glass', C3, big(midi('E5'))).put('vibes', C3, big(midi('E5')));
  s.put('choirTune', C3, big(midi('E4'))).put('cellos', C3, big(midi('E3'))).put('harp', C3, big(midi('E3')));
  s.put('bass', C3, big(midi('E2'))).put('cTrem', C3, hold('E2', len));
  starRing(s, C3, 'E', { lengths: STAR_LENGTHS, unit: 12, loud: true });
  const slip = C3 + 24;
  const land = C3 + 48;
  s.crack(slip, 24, CRACK, HELD).put('vaTrem', slip, hold('C#5', 24));
  s.put('timpani', C3 + 12, [near(11, 40)]).put('timpani', slip, [near(10, 40)]).put('timpani', land, [near(4, 40)]);
  s.hit('kick', C3 + 12, slip).hit('taiko', C3 + 12, slip, slip + 12).put('roll', slip, hits(24, 2));
  s.put('pianoLo', slip, [near(10, 28)]).put('pianoLo2', slip, [near(10, 28) + 12]);
  s.put('swell', land - SW, SWELL);
  s.hit('crash', land).hit('gong', land).hit('impact', land).hit('kick', land);
  s.put('pianoLo', land, [28]).put('pianoLo2', land, [40]);
  s.put('celesta', land, [76, '.', 80, '.', 83, '.', 88, '.', 92, '.', 95, '.', 100]);
  return s.done();
})();


// ------------------------------------------------------------ home (the loop)
const home = (() => {
  const bars = waltz('Em C B B');
  const length = lengthOf(bars);
  const s = score('home', length);
  s.put('solo', 0, W8(WHISTLE_WHOLE));
  s.put('hum', 0, roots(bars, 52)).put('humSynth', 0, roots(bars, 40));
  s.put('bass', 0, bars.flatMap((bar) => [near(chordOf(bar.chord)[0], 35), ...rest(bar.len - 1)]));
  s.put('harp', 0, arp(bars, 40, 12, [0, 2, 4]));
  s.hit('mug', length - Q);
  return s.done();
})();

// ------------------------------------------------- afterLunch (mercy, a coda)
const afterLunch = (() => {
  const bars = waltz('Em C B B E E');
  const st = startsOf(bars);
  const length = lengthOf(bars);
  const s = score('afterLunch', length);
  const upNote = st[3] + 30;
  s.put('solo', 0, W8(`${WHISTLE_WHOLE.replace(/ -$/, ' E5')} - - - - - - - - - - - -`));
  // the hum, until the last note comes
  s.put('hum', 0, cut(roots(bars.slice(0, 4), 52), upNote)).put('humSynth', 0, cut(roots(bars.slice(0, 4), 40), upNote));
  s.put('bass', 0, bars.slice(0, 4).flatMap((bar) => [near(chordOf(bar.chord)[0], 35), ...rest(bar.len - 1)]));
  s.put('harp', 0, arp(bars.slice(0, 4), 40, 12, [0, 2, 4]));
  // E major: the harp, the glass, the choir
  s.put('bass', upNote, [near(4, 35)]).put('cellos', upNote, hold('E2', length - upNote));
  s.put('harp', upNote, [52, '.', 56, '.', 59, '.', 64, '.', 68, '.', 71, '.', 76]);
  s.put('glass', upNote, hold('E6', length - upNote)).put('bowls', upNote, hold('B5', length - upNote)).put('vibes', upNote, hold('G#5', length - upNote));
  s.put('choirLo', upNote, hold('E3', length - upNote)).put('choirMid', upNote, hold('G#3', length - upNote)).put('choirHi', upNote, hold('B3', length - upNote));
  s.hit('mug', st[5] + 24);
  return s.done();
})();

// ------------------------------------------------------------ the players
// The recordings: a note too far from any recording (more than two
// semitones) moves an octave; on the doubling tracks it's simply left out
// (the line it doubles still plays it).
const DOUBLES = new Set(['vibes']);
function settleNotes(instruments, sections) {
  const reach = (sample, n) => Math.min(...SAMPLE_SETS[sample].notes.map((r) => Math.abs(r - n))) <= 2;
  const settle = (sample, n) => [0, -12, 12, -24, 24].map((k) => n + k).find((m) => reach(sample, m));
  for (const section of Object.values(sections)) {
    const length = Object.values(section)[0].length;
    for (const [track, steps] of Object.entries(section)) {
      const sample = instruments[track]?.sample;
      if (!sample || instruments[track].drum) continue;
      for (let i = 0; i < steps.length; i++) {
        if (typeof steps[i] !== 'number') continue;
        if (reach(sample, steps[i])) continue;
        const clear = () => { for (let k = i + 1; k < steps.length && steps[k] === '-'; k++) steps[k] = '.'; };
        if (DOUBLES.has(track)) { steps[i] = '.'; clear(); continue; }
        steps[i] = settle(sample, steps[i]) ?? steps[i];
      }
    }
  }
  return sections;
}

const humanize = (time, volume) => ({ humanize: { time, volume } });
const instruments = {
  // the glass harmonica: the real glass, wavering a little, and a bowed vibraphone under it
  glass: { sample: 'glass', volume: 0.3, attack: 0.04, release: 0.7, drift: 4, wow: { cents: 7, rate: 4.2 }, reverb: 0.6, pan: 0.05, ...humanize(0.006, 0.1) },
  // the same glass, further off, for the calm
  glassSoft: { sample: 'glass', volume: 0.24, attack: 0.05, release: 0.9, drift: 4, wow: { cents: 7, rate: 4.2 }, reverb: 0.7, pan: 0.05, ...humanize(0.006, 0.1) },
  vibes: { sample: 'vibesBowed', volume: 0.16, attack: 0.08, release: 0.8, reverb: 0.6, pan: -0.1 },
  // glass bowls, rung and left to sing, a little out of true
  bowls: { sample: 'glass', volume: 0.2, ring: true, detune: 12, wow: { cents: 14, rate: 0.6 }, reverb: 0.75, pan: -0.35 },
  // the celesta's job, on the top of a piano
  celesta: { sample: 'grandPiano', volume: 0.13, ring: true, reverb: 0.55, pan: 0.3, ...humanize(0.006, 0.15) },
  // the star's own bells (starRing): tubular bells and a glockenspiel, in
  // tune, and the top of the piano where the glockenspiel can't reach
  starBells: { sample: 'chimes', volume: 0.27, ring: true, reverb: 0.55, pan: -0.05, ...humanize(0.003, 0.06) },
  starGlock: { sample: 'glock', volume: 0.2, ring: true, reverb: 0.5, pan: 0.15, echo: { time: 0.3125, feedback: 0.2, mix: 0.15 } },
  starCel: { sample: 'grandPiano', volume: 0.17, ring: true, reverb: 0.5, pan: 0.15, echo: { time: 0.3125, feedback: 0.2, mix: 0.15 }, ...humanize(0.003, 0.06) },
  // ...and sung out on top of the band in the big sections (starRing's
  // `loud`): violins in octaves and the top of the piano. No brass.
  starVn: { ...ORCHESTRA.violins, volume: 0.34, attack: 0.01, release: 0.3, pan: 0.05 },
  starVn2: { ...ORCHESTRA.violins, volume: 0.28, attack: 0.01, release: 0.3, pan: -0.15 },
  starPno: { sample: 'grandPiano', volume: 0.24, ring: true, reverb: 0.45, pan: 0.1, ...humanize(0.003, 0.05) },
  // ...and quietly, in the calm
  bellsSoft: { sample: 'chimes', volume: 0.13, ring: true, reverb: 0.7, pan: -0.05 },
  // the calm's voices: a solo violin, far off, a harp, the olm's far hum
  soloSoft: { ...ORCHESTRA.soloViolin, volume: 0.21, attack: 0.1, release: 0.9, reverb: 0.7, ...humanize(0.01, 0.08) },
  harpSoft: { sample: 'harp', volume: 0.15, ring: true, reverb: 0.65, pan: -0.3, ...humanize(0.008, 0.15) },
  humFar: { sample: 'choir', volume: 0.07, attack: 1.5, release: 2, detune: -12, muffle: 1300, reverb: 0.85, pan: -0.15 },
  humFar2: { sample: 'choir', volume: 0.05, attack: 1.5, release: 2, detune: -12, muffle: 1300, reverb: 0.85, pan: 0.15 },
  // THE DRIVE (from the wake on): the low strings churning, the basses, the
  // violins racing, and the bottom doubled in the chaos and the shatter
  pound: { ...ORCHESTRA.pound, volume: 0.3 },
  basses: { ...ORCHESTRA.basses, volume: 0.38 },
  race: { ...ORCHESTRA.race, volume: 0.24 },
  contra: { ...ORCHESTRA.basses, volume: 0.36, attack: 0.02, release: 0.2 },
  pianoLo: { sample: 'grandPiano', volume: 0.34, ring: true, reverb: 0.3, pan: -0.1, ...humanize(0.004, 0.1) },
  pianoLo2: { sample: 'grandPiano', volume: 0.26, ring: true, reverb: 0.3, pan: -0.05, ...humanize(0.004, 0.1) },
  // the olm's hum dropped to the floor (the same soft sine), under the heavy parts
  deep: { wave: 'sine', volume: 0.1, attack: 0.3, decay: 0.3, sustain: 1, release: 0.8, gate: 1 },
  // ...and in the shatter, louder still: the floor of the song
  floor: { wave: 'sine', volume: 0.19, attack: 0.2, decay: 0.3, sustain: 1, release: 1, gate: 1 },
  creep: { sample: 'bassPizz', volume: 0.3, ring: true, reverb: 0.3, ...humanize(0.005, 0.12) },
  // the tin mug, turned into the hi-hat
  mugHat: { sample: 'rideBell', drum: 'sample', volume: 0.08, ring: true, detune: 600, muffle: 7000, reverb: 0.2, pan: 0.3, ...humanize(0.006, 0.3) },
  snare: { ...ORCHESTRA.snare, volume: 0.28 },
  taikoHi: { ...ORCHESTRA.taikoHigh, volume: 0.2 },
  gongSoft: { ...ORCHESTRA.gong, volume: 0.14 },
  harp: { sample: 'harp', volume: 0.24, ring: true, reverb: 0.5, pan: -0.25, ...humanize(0.008, 0.15) },
  // the walking pizzicato
  bass: { sample: 'bassPizz', volume: 0.42, ring: true, reverb: 0.25, ...humanize(0.005, 0.12) },
  cpizz: { sample: 'cellosPizz', volume: 0.2, ring: true, reverb: 0.3, pan: -0.2, ...humanize(0.005, 0.15) },
  pahLo: { sample: 'violinsPizz', volume: 0.12, ring: true, reverb: 0.3, pan: -0.3, ...humanize(0.005, 0.2) },
  pahHi: { sample: 'violinsPizz', volume: 0.12, ring: true, reverb: 0.3, pan: 0.3, ...humanize(0.005, 0.2) },
  pizzHi: { sample: 'violinsPizz', volume: 0.2, ring: true, reverb: 0.35, pan: 0.2, ...humanize(0.005, 0.15) },
  // a tin mug, set down by the kettle: a small bell, higher and dulled
  mug: { sample: 'rideBell', drum: 'sample', volume: 0.06, ring: true, detune: 600, muffle: 6000, reverb: 0.3, pan: 0.35, ...humanize(0.008, 0.35) },
  // the olm's hum: a choir, muffled and a bit flat, over one soft sine
  hum: { sample: 'choir', volume: 0.12, attack: 1, release: 1.4, detune: -12, muffle: 1100, reverb: 0.7, pan: -0.1 },
  humSynth: { wave: 'sine', volume: 0.05, attack: 1.2, decay: 0.3, sustain: 1, release: 1.5, gate: 1, vibrato: { rate: 0.3, depth: 6 } },
  humTune: { sample: 'choir', volume: 0.2, attack: 0.25, release: 0.8, detune: -25, muffle: 1400, reverb: 0.75, pan: 0.1 },
  // voices
  choirLo: { sample: 'choir', volume: 0.12, attack: 0.3, release: 0.6, reverb: 0.55, pan: -0.2 },
  choirMid: { sample: 'choir', volume: 0.12, attack: 0.3, release: 0.6, reverb: 0.55 },
  choirHi: { sample: 'choir', volume: 0.12, attack: 0.3, release: 0.6, reverb: 0.55, pan: 0.2 },
  choirBig: { sample: 'choir', volume: 0.24, attack: 0.08, release: 0.8, reverb: 0.6, pan: 0.05 },
  choirTune: { sample: 'choir', volume: 0.24, attack: 0.15, release: 0.6, reverb: 0.6, pan: -0.05 },
  hup: { sample: 'choir', volume: 0.22, attack: 0.005, release: 0.06, drift: 25, reverb: 0.45, pan: 0.15 },
  // strings
  solo: { ...ORCHESTRA.soloViolin, volume: 0.44, attack: 0.06, release: 0.7, reverb: 0.6, ...humanize(0.01, 0.08) },
  violins: { ...ORCHESTRA.violins, volume: 0.26 },
  cellos: { sample: 'cellos', volume: 0.26, attack: 0.06, release: 0.5, reverb: 0.45, pan: -0.25 },
  padV1: { sample: 'violins', volume: 0.16, attack: 0.05, release: 0.9, reverb: 0.5, pan: 0.25 },
  padV2: { sample: 'violins', volume: 0.16, attack: 0.05, release: 0.9, reverb: 0.5 },
  padV3: { sample: 'violins', volume: 0.16, attack: 0.05, release: 0.9, reverb: 0.5, pan: -0.25 },
  vTrem: { sample: 'violinsTrem', volume: 0.11, attack: 0.4, release: 0.6, reverb: 0.5, pan: 0.25 },
  vaTrem: { sample: 'violasTrem', volume: 0.11, attack: 0.4, release: 0.6, reverb: 0.5, pan: -0.1 },
  cTrem: { sample: 'cellosTrem', volume: 0.13, attack: 0.4, release: 0.6, reverb: 0.45, pan: -0.25 },
  lowTrem: { sample: 'cellosTrem', volume: 0.16, attack: 0.8, release: 1, reverb: 0.5, pan: -0.2 },
  hupPizz: { sample: 'violinsPizz', volume: 0.2, ring: true, reverb: 0.3, pan: -0.2 },
  // the chaos's other three: a music box gone flat, a toy piano, a tin whistle
  // (the box is the top of a piano, so the hook stays whole in every key; the
  // two pianos are only a little out of true, so the tunes stay tunes)
  box: { sample: 'grandPiano', volume: 0.15, ring: true, detune: -10, drift: 6, wow: { cents: 9, rate: 0.45 }, reverb: 0.55, pan: 0.2, echo: { time: 0.3125, feedback: 0.25, mix: 0.2 }, ...humanize(0.004, 0.12) },
  toy: { sample: 'grandPiano', volume: 0.11, release: 0.08, detune: 16, drift: 8, reverb: 0.3, pan: 0.3, ...humanize(0.006, 0.2) },
  tin: { sample: 'recorder', volume: 0.17, attack: 0.01, release: 0.05, detune: 10, drift: 14, reverb: 0.35, pan: -0.3, ...humanize(0.006, 0.15) },
  // percussion
  timpani: { ...ORCHESTRA.timpani, volume: 0.4, ...humanize(0.004, 0.14) },
  timpRoll: { ...ORCHESTRA.timpRoll, volume: 0.3 },
  kick: { ...ORCHESTRA.bassDrum, volume: 0.36, ...humanize(0.004, 0.16) },
  frame: { sample: 'frameDrum', drum: 'sample', volume: 0.18, ring: true, reverb: 0.3, pan: 0.15, ...humanize(0.004, 0.25) },
  taiko: { ...ORCHESTRA.taiko, volume: 0.22 },
  tenorHigh: { ...ORCHESTRA.taikoHigh, volume: 0.26 },
  rim: { ...ORCHESTRA.rim, volume: 0.16 },
  claps: { sample: 'claps', drum: 'sample', volume: 0.16, ring: true, reverb: 0.3, pan: -0.1 },
  roll: { ...ORCHESTRA.roll, volume: 0.18 },
  crash: { ...ORCHESTRA.crash, volume: 0.26 },
  gong: { ...ORCHESTRA.gong, volume: 0.36 },
  impact: { ...ORCHESTRA.impact, volume: 0.45 },
  swell: { ...ORCHESTRA.swell, volume: 0.28 },
};

const sections = { teaBreak, olm, lunch, wake, starSong, starlight, chaos, shatter, home, afterLunch };
// Every track in every section, so sections line up.
for (const section of Object.values(sections)) {
  const length = Object.values(section)[0].length;
  for (const track of Object.keys(instruments)) section[track] ??= rest(length);
}

export const PUDDING_BATTLE_THEME = {
  title: SONG,
  bpm: 96,
  stepsPerBeat: 12,
  volume: 1.48,
  instruments,
  sections: settleNotes(instruments, sections),
  order: ['teaBreak', 'olm', 'lunch', 'wake', 'starSong', 'starlight', 'chaos', 'shatter', 'home'],
  loopFrom: 1,
  // MERCY: only the spare scene goes here (by name); it plays once and rings out.
  coda: ['afterLunch'],
};
