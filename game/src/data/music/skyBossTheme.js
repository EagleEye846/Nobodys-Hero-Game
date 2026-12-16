import { melody, chordLine, sustained, transpose } from '../../audio/notation.js';
import { PETAL_TUNE } from './petalRoadTheme.js';

// "The Valley's Own" (draft, 29 Nov 2026): the SKY BOSS's song, chapter 7's
// last fight. Pyrebloom: the valley's Old Champion on his blossom-fire
// phoenix, sealed in the ice a hundred years ago because his strength had
// outgrown him, awake again at sunrise above the cloud. He is fighting to
// prove he can still hold it, still help, still be the best. Noble, heroic
// and sad; never evil. Not wired into anything yet: chapter 7 is plan first.
//
// THE THIRTEENTH VERSION, and our own song: nothing in it is matched to any
// other track (the twelve before are kept in notes/music-backup-2026-11-28/
// and notes/music-backup-2026-11-29/). B minor for the strain, D major (the
// valley's own key) for the hold; 160 a minute; no words.
//
// THE TUNE, written first. It is the chapter's PETAL CELL (parts/chapter7.js):
// B A F# E, a gap, and D late. The gap is never filled in. In this song the
// gap is his self-control: the band runs right up to it, stops dead, and the
// last note lands.
//   - THE RIFF (intro): two chugs, then the cell's four notes punched as
//     power chords on beats three and four; NOTHING on the next downbeat but
//     a kick and the smiths' anvil; the chord lands an 8th late and rings.
//     Over it a bright arp runs the cell's five notes and a rest, six steps
//     long, so it never lines up with the bar the same way twice running.
//   - THE MINI CHORUS (B minor): the cell quick, its four notes and the gap,
//     and the last note never comes; an answer climbs instead. At the end it
//     stutters, faster and faster, and cuts off.
//   - THE BUILD: the cell HAMMERED (each of two notes struck twice, as
//     Whitewall's smiths have it) as a palm-muted riff with the anvil, a low
//     steady tune over it; then the cell UPSIDE DOWN (the mountain's rising
//     form), starting one note higher every bar, the beat rushing, the last
//     note held back twice; ONE hit, and silence.
//   - THE BIG CHORUS (D major): the cell made noble. It starts off the beat,
//     in long notes, and its last note lands square on the next downbeat: he
//     has it. The rising cell answers and lands late. One note out of the
//     key at the top of the second half (C natural, over a C chord): the
//     strain. It ends with the whole band silent on a downbeat and the high D
//     an 8th late.
//   - THE CALM: the valley's own tune ("Everything's in Flower") on the
//     valley flute, at half speed, plain. Then the Last Frost's held B hangs
//     over its second half (its little "tut" once, quietly).
//   - THE EPIC CALM (section B3, the ultimate's cue): his chorus tune at half
//     speed over half-time drums, then the rising cell climbing bar by bar,
//     rushing; the frost's B freezes over one ringing chord; A WHOLE BAR OF
//     NOTHING (the only one in the song); a crack.
//   - THE EPIC CHORUS: the chorus with the choir in it for the first time
//     (C2), running straight on into the last chorus (C3), where everything
//     earlier plays together under his tune: the hammered cell and the anvil
//     (Whitewall), the valley's tune on bells, the mountain's rising cell low
//     on cellos, the intro's arp. All three cells reach their gap on the same
//     downbeat: the band stops; the three last notes land one after another
//     (tick, tock, BOOM: D, A, F sharp, a D major chord built in the air);
//     B flat, C, and home on D with the tune on its highest note.
// No hero motif anywhere: he was never one of the Heroes.
//
// THE SOUNDS (settled; no stand-ins). The tune is sung by a real violin
// section with a warm synth lead inside it (filtered, never alone) and
// cellos an octave under; a real choir joins at the big drop and a solo
// violin at the very top. The band: two distorted guitars (power chords held
// or stabbed, and palm-muted chugs; never a lead line), the round synth bass
// with a sub under it, the punchy kit, a concert bass drum on the slams, a
// soft wide pad and held violins for the middle, a bright pluck for the arp.
// Chapter 7's own colours, each only where its quote is: the valley flute
// (calm), bells (the valley's tune in the last chorus), the smiths' anvil
// (the gap, the hammered cell), the wooden footstep drums (the climbs).
// Every part is humanized; no bare oscillator anywhere.
//
//   intro   8 bars  0:00  THE RIFF: one guitar, the arp, kick on the stabs;
//                         from bar 5 both guitars, bass, kit, a riser
//   A      16 bars  0:12  MINI CHORUS: 6 + 6 + 4 bars; ends in the stutter
//   V      18 bars  0:36  BUILD: the hammered riff (10), the climb (8); one
//                         hit, half a bar of nothing
//   C1     20 bars  1:03  BIG CHORUS (the first drop, D major): 16 bars, and
//                         4 that let it down into the calm without a stop
//   B1      8 bars  1:33  CALM: the valley's tune on the flute; no drums
//   B2      8 bars  1:45  CALM, A BIT MORE EPIC: the frost's held B, cellos,
//                         footsteps, a soft bass
//   B3     16 bars  1:57  EPIC CALM (the ultimate's cue); the whole-bar hole
//   C2     12 bars  2:21  EPIC CHORUS, part one (the big drop): the choir
//   C3     16 bars  2:39  EPIC CHORUS, part two: everything at once; the
//                         catch; the highest note
//   R       6 bars  3:03  the cell once more, whole; the riff comes back
// Round again from A: 3:00 a loop (3:12 with the intro). From B3 the
// ultimate's three parts are 24 s (B3), 18 s (C2) and 24 s (C3), as before.

const NAME = "The Valley's Own";
const BAR = 16;
const HALF = 8;
const bars8 = (bars) => bars.flatMap((bar, i) => {
  if (bar.trim().split(/\s+/).length !== 8) throw new Error(`${NAME}: bar ${i + 1} of a tune is not 8 tokens: '${bar}'`);
  return melody(bar, 2);
});
const bars16 = (bars) => bars.flatMap((bar, i) => {
  if (bar.trim().split(/\s+/).length !== 16) throw new Error(`${NAME}: bar ${i + 1} of a riff is not 16 tokens: '${bar}'`);
  return melody(bar, 1);
});
const rest = (bars) => Array(bars * BAR).fill('.');
const up = (track, semitones) => transpose(track, semitones);
const tight = (name, section, bars) => {
  for (const [track, steps] of Object.entries(section)) {
    if (steps.length !== bars * BAR) throw new Error(`${NAME} ${name}: '${track}' is ${steps.length} steps, not ${bars} bars`);
  }
  return section;
};
// Only bars `from` to `to` of a track; the rest silent.
const only = (track, from, to) => track.map((n, i) => (i >= from * BAR && i < to * BAR ? n : '.'));
// Single notes: [bar, step, note].
const put = (bars, list) => {
  const out = rest(bars);
  for (const [bar, step, note] of list) out[bar * BAR + step] = note;
  return out;
};
// A tune with any note above `top` dropped an octave.
const cap = (track, top) => track.map((n) => (typeof n === 'number' && n > top ? n - 12 : n));
// Sections one after the other: [tracks, bars], ... (a track one of them lacks rests through it).
const seq = (...parts) => {
  const names = [...new Set(parts.flatMap(([tracks]) => Object.keys(tracks)))];
  return Object.fromEntries(names.map((t) => [t, parts.flatMap(([tracks, bars]) => tracks[t] ?? rest(bars))]));
};
// SILENCE from step `from` to step `to` on every track but `keep`: the gap. A note held across
// the gap stops there.
const mute = (section, from, to, keep = []) => Object.fromEntries(Object.entries(section).map(([track, steps]) => {
  if (keep.includes(track)) return [track, steps];
  const out = [...steps];
  for (let i = from; i < to; i++) out[i] = '.';
  for (let i = to; i < out.length && out[i] === '-'; i++) out[i] = '.';
  return [track, out];
}));
// THE GAP on a bar's downbeat: its first 8th silent on every track but `keep`; whatever was
// going to ring through the bar (pad, strings, sub) comes in an 8th late instead.
const SUSTAINERS = ['padOA', 'padOB', 'padOC', 'strA', 'strB', 'sub'];
const late = (section, bar, keep = []) => Object.fromEntries(Object.entries(section).map(([track, steps]) => {
  if (keep.includes(track)) return [track, steps];
  const at = bar * BAR;
  const out = [...steps];
  const first = out[at];
  out[at] = '.';
  out[at + 1] = '.';
  if (SUSTAINERS.includes(track) && typeof first === 'number') out[at + 2] = first;
  else for (let i = at + 2; i < out.length && out[i] === '-'; i++) out[i] = '.';
  return [track, out];
}));
// A tune at half speed.
const broad = (track) => track.flatMap((n) => [n, n === '.' ? '.' : '-']);

// --- Chords. A bar each; 'Bb+C' is a bar split in two. ---
const split = (chords) => chords.split(/\s+/).filter(Boolean).flatMap((bar) => (bar.includes('+') ? bar.split('+').map((c, i) => [c, HALF, i * HALF]) : [[bar, BAR, 0]]));
// `strikes`: one rhythm for every bar, or a list of them taking turns ('x' strike, '-' ring on, '.' stop).
const line = (chords, strikes, interval, octave) => {
  let bar = -1;
  return split(chords).flatMap(([chord, length, from]) => {
    if (!from) bar++;
    const text = Array.isArray(strikes) ? strikes[bar % strikes.length] : strikes;
    const part = [...text].slice(from, from + length).map((c) => (c === 'x' ? interval : c));
    if (from && part[0] === '-') part[0] = interval;
    return chordLine(chord, part, octave);
  });
};
// One held note a chord: voice 0 the root, 1 the third, 2 the fifth.
const hold = (chords, voice, octave) => split(chords).flatMap(([chord, length]) => sustained(chord, length, voice, octave));
const HELD = 'x---------------';
const NONE = '................';

// THE VOICE that carries the tune, a different one for each part: the violins (`str`) and the
// synth lead (`syn`) on the same notes; cellos an octave under (`low`); the synth lead again an
// octave under (`oct`: the choruses); the choir an octave under (`ah`: from the big drop on); a
// solo violin (`solo`); violas on the notes themselves (`dark`: the verse).
const sing = (notes, { syn = true, str = true, low = false, oct = false, ah = false, solo = false, dark = false } = {}) => ({
  ...(str ? { leadStr: cap(notes, 88) } : {}),
  ...(syn ? { lead: notes } : {}),
  ...(low ? { leadLow: up(notes, -12) } : {}),
  ...(oct ? { leadOct: up(notes, -12) } : {}),
  ...(ah ? { leadAh: up(notes, -12) } : {}),
  ...(solo ? { leadSolo: notes } : {}),
  ...(dark ? { leadDark: notes } : {}),
});

// THE WALL: the two guitars on power chords (write the root; the fifth and octave are in the
// recording), struck on `strikes` and ringing between; violins holding the fifth and the third
// on top (`strings`); `pad: 'open'` puts the bright, three-note pad under them (the choruses).
const power = (chords, strikes) => line(chords, strikes, 0, 2);
const wall = (chords, strikes, { strings = true, pad = false } = {}) => ({
  gtrL: power(chords, strikes),
  gtrR: power(chords, strikes),
  ...(pad === 'open' ? { padOA: hold(chords, 0, 3), padOB: hold(chords, 1, 3), padOC: hold(chords, 2, 3) } : {}),
  ...(strings ? { strA: hold(chords, 2, 4), strB: line(chords, HELD, 'tenth', 3) } : {}),
});
// The strike rhythms.
const PULSE = 'x--x--x-x--x--x-';       // 3+3+2, 3+3+2: the petal streams' pulse
const DRIVE = 'x-x--x--x-x--x-x';
const CELL_STABS = 'x.x.x.x.....x-x-';  // with the quick cell's four notes; dead in the gap
const HAMMER = 'x-x---x-........';      // the last chorus: the chugs hammer the second half
const HAMMER_CHUG = '........xxx.xxx.';  // struck twice, once, struck twice, once

// --- THE BASS: the root ('x') and its fifth ('F'). D sits at D2 so it is heard; the lowest
// root is E1. The sub holds the root under it. ---
const rootOf = (chord) => {
  const n = chordLine(chord, [0], 1)[0];
  return n < 28 ? n + 12 : n;
};
const bassBy = (chords, patterns) => {
  let bar = -1;
  return split(chords).flatMap(([chord, length, from]) => {
    if (!from) bar++;
    const root = rootOf(chord);
    const part = [...patterns[bar % patterns.length]].slice(from, from + length);
    if (from && part[0] === '-') part[0] = 'x';
    return part.map((c) => (c === 'x' ? root : c === 'F' ? (root < 33 ? root + 7 : root - 5) : c));
  });
};
const subBy = (chords) => split(chords).flatMap(([chord, length]) => [rootOf(chord), ...Array(length - 1).fill('-')]);
const PULSE_BASS = 'x--x--x-x--x--F-';
const EIGHTHS = 'x-x-x-x-x-x-x-x-';
const CHORUS_BASS = 'x-x-x-F-x-x-F-x-';
const CHORUS_BASS_2 = 'x-x-F-x-x-F-x-F-';
const CELL_BASS = 'x.x.x.x.....x-F-';
const LONG_BASS = 'x-------x-----F-';

// --- THE ARP: the cell's five notes and a rest, six 16ths long, so it turns over against the
// bar. Over the three chords the five notes fight (F sharp major, C, B flat) it takes the
// chord's own notes, same shape. ---
const LOOP = [83, 81, 78, 76, '.', 74];                         // B5 A5 F#5 E5 . D5
const ODD = { 'F#': [85, 82, 78, 76, '.', 73], C: [84, 79, 76, 74, '.', 72], Bb: [82, 77, 74, 72, '.', 70] };
const arp = (chords, shift = 0) => {
  let i = 0;
  return split(chords).flatMap(([chord, length]) => Array.from({ length }, () => {
    const n = (ODD[chord] ?? LOOP)[i++ % LOOP.length];
    return typeof n === 'number' ? n + shift : n;
  }));
};

// ============================================================================================
// THE TUNES. Written first; everything else is built round them.
// ============================================================================================

// --- THE RIFF, two bars. Bar one: three chugs on B (3+3+2), then the cell's four notes as
// stabbed power chords. Bar two: the gap (nothing pitched on the downbeat), and the chord that
// lands an 8th late and rings: G, A, G, and F sharp to turn it round. ---
const RIFF_CHUG = bars16(['B2 . . B2 . . B2 . . . . . . . . .', '. . . . . . . . . . . . . . B2 B2']);
const riffPower = (late) => bars16(['. . . . . . . . B2 . A2 . F#2 . E2 .', `. . ${late}2 - - - - - - - - - . . . .`]);
const riffBass = (late) => bars16(['B1 . . B1 . . B1 . B1 . A1 . F#1 . E1 .', `. . ${late}1 - - - - - - - - - . . B1 B1`]);
// What the voice says over the riff's second time through: an answer, a held B, and the
// climb up F sharp major into the mini chorus (or back into it, at the end of the loop).
const RIFF_VOICE = bars8([
  '. . . . . . . .', '. . D6 - - C#6 B5 A5',
  'B5 - - - . . . .', '. . F#5 - A#5 - C#6 -',
]);

// --- THE MINI CHORUS (16 bars: 6 + 6 + 4), B minor. The cell quick: four notes, the gap, and
// no last note; an answer climbs instead. The last four bars: the cell again, then twice in a
// bar, then three times in a bar, and it is cut off. ---
const MINI_CHORDS = 'Bm G D A Em F# Bm G D A G A Bm Bm G A';
const MINI = [
  ...bars8([
    'B5 A5 F#5 E5 . . . .', '. . B4 D5 E5 - F#5 -',
    'A5 - - - - F#5 E5 -', 'E5 - - C#5 - - E5 A5',
    'B5 A5 F#5 E5 . . . .', '. . C#5 - F#5 - A#5 -',
    'B5 A5 F#5 E5 . . . .', '. . D5 E5 F#5 - A5 -',
    'D6 - - - - A5 F#5 -', 'E5 - - A5 - - B5 C#6',
    'D6 - B5 A5 - F#5 A5 -', 'B5 - - - A5 - E5 -',
    'B5 A5 F#5 E5 . . . .',
  ]),
  ...bars16([
    'B5 A5 F#5 E5 . . . . B5 A5 F#5 E5 . . . .',
    'B5 A5 F#5 E5 . . B5 A5 F#5 E5 . . B5 A5 F#5 E5',
    '. . . . . . . . . . . . . . . .',
  ]),
];

// --- THE BUILD. The verse (10 bars: 4 + 6): the hammered riff and a low, steady tune over it
// on the strings alone. Then the climb (8 bars): the cell upside down, from the next of the
// five notes each bar; the last note held back twice; one hit. ---
const VERSE_CHORDS = 'Bm G Bm A Bm G Bm A Em F#';
const VERSE = bars8([
  '. . . . . . . .', 'B4 - - - - - D5 E5',
  'F#5 - - - - - - .', 'E5 - - - - C#5 - A4',
  'B4 - - - - - - .', 'D5 - - - - - E5 G5',
  'F#5 - - - - - B5 -', 'A5 - - - - E5 - C#5',
  'E5 - - - - G5 - B5', 'A#5 - - - F#5 - - .',
]);
// The hammered cell: B B A, F# F# E, the gap, D late.
const HAMMER_RIFF = bars16(['B2 B2 A2 . F#2 F#2 E2 . . . . . . . B2 B2']);
const HAMMER_LAND = bars16(['. . . . . . . . . . D2 - - - . .']);
const HAMMER_BASS = bars16(['B1 B1 A1 . F#1 F#1 E1 . . . D2 - - - . .']);
const CLIMB_CHORDS = 'G A Bm G A A A A';
const CLIMB = bars8([
  'A4 B4 D5 E5 . F#5 - -', 'B4 D5 E5 F#5 . A5 - -',
  'D5 E5 F#5 A5 . B5 - -', 'E5 F#5 A5 B5 . D6 - -',
  'F#5 A5 B5 D6 . E6 - -', 'A5/B5 D6/E6 . . A5/B5 D6/E6 . .',
  'A5/B5 D6/E6 . A5/B5 D6/E6 . A5/B5 D6/E6', '. A5 . . . . . .',
]);

// --- THE BIG CHORUS (16 bars), D major: the cell made noble. It starts on the "and" of one;
// its last note lands on the next downbeat. The rising cell answers, landing late and held.
// Bar 12 is the one borrowed chord (C) with the tune on E falling through C natural. Bar 16:
// nothing on the downbeat, and the high D an 8th late. ---
const CHORUS_CHORDS = 'D D G A Bm G D A D D G C Bm G A D';
const CHORUS_BARS = [
  '. B5 - A5 - F#5 E5 .', 'D5 - - . A4 B4 D5 E5',
  '. F#5 - - - - E5 D5', 'E5 - - - - . A5 -',
  '. D6 - B5 - A5 F#5 .', 'E5 - - . B4 D5 E5 F#5',
  '. A5 - - - - F#5 A5', 'B5 - - A5 - - E5 -',
  '. B5 - A5 - F#5 E5 .', 'D5 - - . A4 B4 D5 E5',
  '. F#5 - - - A5 B5 D6', 'E6 - - - - D6 C6 -',
  'B5 - - A5 - F#5 - E5', 'D5 - - . E5 F#5 A5 -',
  'B5 - A5 - B5 A5 F#5 E5', '. D6 - - - - - -',
];
const CHORUS = bars8(CHORUS_BARS);
// Four bars that let the chorus down into the calm: the held D comes down by step.
const TAIL_CHORDS = 'D G Em A';
const TAIL = bars8(['- - - - - - B5 A5', 'F#5 - - - - - E5 D5', 'E5 - - - - - - -', '- - - - . . . .']);

// --- THE CALM: the valley's own tune ("Everything's in Flower"), at half speed: 16 bars, its
// first half for B1 and its second for B2. ---
const VALLEY = broad(melody(PETAL_TUNE, 2));
const VALLEY_1 = VALLEY.slice(0, 8 * BAR);
const VALLEY_2 = VALLEY.slice(8 * BAR);
const CALM_CHORDS = 'D D G G D D A A';
const CALM_2_CHORDS = 'Bm Bm G G A A D D';

// --- THE EPIC CALM (B3, 16 bars): the chorus's first four bars at half speed; then the rising
// cell climbing, a bar each, the last note held back twice; the frost's B over one G chord; a
// whole bar of nothing. ---
const EPIC_CHORDS = 'D A Bm G D G A A G A Bm G A A G G';
const EPIC = bars8([
  '. . B5 - - - A5 -', '- - F#5 - E5 - . .',
  'D5 - - - - - . .', 'A4 - B4 - D5 - E5 -',
  '. . F#5 - - - - -', '- - - - E5 - D5 -',
  'E5 - - - - - - -', '- - . . A5 - - -',
  'A4 B4 D5 E5 . F#5 - -', 'B4 D5 E5 F#5 . A5 - -',
  'D5 E5 F#5 A5 . B5 - -', 'E5 F#5 A5 B5 . D6 - -',
  'F#5 A5 B5 D6 . E6 - -', 'F#5/A5 B5/D6 . . F#5/A5 B5/D6 . .',
  '. . . . . . . .', '. . . . . . . .',
]);

// --- THE EPIC CHORUS, part one (C2, 12 bars): the chorus's first eight bars, and four that
// climb straight on into part two. ---
const DROP_CHORDS = 'D D G A Bm G D A G A Bm A';
const DROP = bars8([
  ...CHORUS_BARS.slice(0, 8),
  'D6 - - B5 - - D6 -', 'E6 - - C#6 - - E6 -',
  'D6 - - - - B5 A5 F#5', 'E5 - - A5 - - . .',
]);

// --- THE EPIC CHORUS, part two (C3, 16 bars), over the valley tune's own chords at half speed.
// His tune on top, climbing every phrase; a long E held over the three cells as they run at the
// gap; the catch (bar 14); B flat, C, and F sharp at the very top over D. ---
const LAST_CHORDS = 'D D G G D D A A Bm Bm G G A D Bb+C D';
const LAST = bars8([
  '. B5 - A5 - F#5 E5 .', 'D5 - - . A4 B4 D5 E5',
  '. F#5 - - - - E5 D5', 'E5 - - B5 - - A5 -',
  '. D6 - B5 - A5 F#5 .', 'E5 - - . B4 D5 E5 F#5',
  '. A5 - - - - F#5 A5', 'B5 - - A5 - - C#6 -',
  '. E6 - D6 - B5 A5 .', 'F#5 - - . B5 D6 E6 -',
  'D6 - - - - B5 A5 B5', 'D6 - - - - - E6 -',
  'E6 - - - - - - .', '. . . . . . A5 -',
  'D6 - - - E6 - - -', 'F#6 - - - - - - -',
]);
// WHITEWALL's hammered cell under it (bars 5 to 14), on the second half of every bar, so its
// gap is the next downbeat and its D lands with his tune, an 8th late.
const HAMMERED = bars8([
  '. . . . . . . .', '. . . . . . . .', '. . . . . . . .', '. . . . . . . .',
  '. . . . B4/B4 A4 F#4/F#4 E4',
  ...Array(8).fill('. D4 - . B4/B4 A4 F#4/F#4 E4'),
  '. D4 . . . . . .',                                     // the tick
  '. . . . . . . .', '. . . . . . . .',
]);
// THE VALLEY's tune on bells: its second half, from bar 9; its own cell (F# E D B, the gap, A)
// reaches the gap on bar 14's downbeat and lands a beat late (the tock).
// (The bells have no recording near E6, so the glass plays the tune's two E's.)
const pick = (track, wanted) => {
  let on = false;
  return track.map((n) => {
    if (typeof n === 'number') on = wanted(n);
    else if (n !== '-') on = false;
    return on ? n : '.';
  });
};
const VALLEY_HIGH = [...rest(8), ...up(VALLEY_2, 12)];
const VALLEY_BELLS = pick(VALLEY_HIGH, (n) => n !== 88);
const VALLEY_GLASS = pick(VALLEY_HIGH, (n) => n === 88);
// THE MOUNTAIN's rising cell, low, in half notes: once from D, once from A; the second reaches
// the gap on bar 14's downbeat and lands half a bar late (the BOOM).
const MOUNTAIN = [...rest(8), ...bars8([
  'D3 - - - E3 - - -', 'F#3 - - - A3 - - -', '. . . . B3 - - -',
  'A3 - - - B3 - - -', 'D4 - - - E4 - - -', '. . . . F#4 - - -',
  '. . . . . . . .', '. . . . . . . .',
])];

// --- THE TURN (R): the cell once more, whole, the band stopping in its gap; then the riff. ---
const HOME = bars8(['. B5 - A5 - F#5 E5 .', 'D5 - - - - - . .']);

// ============================================================================================
// THE DRUMS, a bar at a time. `k` kick, `s` snare (hits off the 8ths are played soft, so a roll
// has a shape), `g` ghost snare, `h` closed hat, `o` open hat. A clap sits on two and four of
// the chorus beats. No two neighbouring four-bar phrases use the same beats in the same order.
// ============================================================================================
const BEATS = {
  // The riff: the kick is the band's stabs; the second bar's first kick is IN the gap.
  stab: { k: 'x..x..x.x.x.x.x.' },
  late: { k: 'x.x.............' },
  stabF: { k: 'x..x..x.x.x.x.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
  lateF: { k: 'x.x......x.x....', s: '....x.......x...', h: 'x.xxx.xxx.xxx.xx', o: '..x.............' },
  lateRoll: { k: 'x.x.....x...x...', s: '....x...x.x.xxxx', h: 'x.x.x.x.........' },
  // The mini chorus.
  cell: { k: 'x.x...x.....x..x', s: '....x.......x...', g: '..........xx....', h: 'x.x.x.x.....x.x.' },
  mini: { k: 'x..x..x...x..x..', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '..............x.' },
  miniB: { k: 'x..x..x..xx...x.', s: '....x.......x...', g: '.......x.......x', h: 'x.xxx.x.x.xxx.x.' },
  cell2: { k: 'xxxx....xxxx....', s: '....x.......x...' },
  cell3: { k: 'xxxx..xxxx..xxxx', s: '....x.....x.....' },
  stop: { k: '........x...x...', s: '....x.x.x.xxxxxx' },
  // The verse: four on the floor, an open hat on every off-beat.
  verse: { k: 'x...x...x...x..x', s: '....x.......x...', g: '.......x.x......', h: 'x.x.x.x.x.x.x.x.', o: '..x...x...x...x.' },
  verseB: { k: 'x...x...x..xx...', s: '....x.......x...', g: '..x....x......xx', h: 'x.x.x.x.x.x.x.x.', o: '..x...x...x...x.' },
  verseUp: { k: 'x.x.x.x.x.x.x.x.', s: '....x.......xxxx', h: 'x.x.x.x.x.x.....' },
  // The climbs.
  step: { k: 'x...............' },
  stepK: { k: 'x.....x...x.....', s: '........x.......', h: 'x...x...x...x...' },
  four: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '..x...x...x...x.' },
  rollQ: { k: 'x.......x.......', s: 'x...x...x...x...' },
  rollQ8: { k: 'x.......x.......', s: 'x...x...x.x.x.x.' },
  roll8: { k: 'x...x...x...x...', s: 'x.x.x.x.x.x.x.x.' },
  roll16: { k: 'x...x...x...x...', s: 'xxxxxxxxxxxxxxxx' },
  hit: { k: '..x.............', s: '..x.............' },
  // The big chorus: the kick in pairs, hats on every 16th.
  chorus: { k: 'x.xx..x.x.xx..x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', o: '..x...x...x...x.' },
  chorusB: { k: 'x.xx..x.xx.x..xx', s: '....x.......x...', g: '.......x.......x', h: 'xxxxxxxxxxxxxxxx', o: '..x.......x.....' },
  chorusC: { k: 'x.xx..x.x..x.xx.', s: '....x.......x.x.', h: 'xxxxxxxxxxxxxxxx', o: '......x.......x.' },
  open: { k: 'x..x..x...x..x..', s: '............x...', h: 'x...x...x...x...', o: 'x.......x.......' },
  fillA: { k: 'x.xx..x.x.......', s: '....x.....x.xxxx', h: 'xxxxxxxx........' },
  fillB: { k: 'x..x..x.....x...', s: '....x...xx.xx.xx', h: 'x.x.x.x.........' },
  unison: { k: 'x.....x.x.x.x.x.', s: '....x...x.x.x.x.', h: 'x.x.x.x.........' },
  land: { k: '..x..x..x.x..x..', s: '....x.......x...', h: '..xxxxxxxxxxxxxx', o: '......x.......x.' },
  // Half time.
  half: { k: 'x.........x.....', s: '........x.......', h: 'x...x...x...x...' },
  halfBig: { k: 'x..x......x.x...', s: '........x.......', h: 'x.x.x.x.x.x.x.x.', o: '....x.......x...' },
  halfFill: { k: 'x..x......x.x...', s: '........x...x.xx', h: 'x.x.x.x.x.x.....' },
  ticks: { h: 'x...x...x...x...' },
  pick: { k: '........x...x.x.' },
  none: {},
  // The epic chorus: part one still two and four; part two a snare on every beat.
  big: { k: 'x.xx..xxx.xx..xx', s: '....x.......x...', g: '.......x.x......', h: 'xxxxxxxxxxxxxxxx', o: '..x...x...x...x.' },
  bigB: { k: 'x.xx.xx.x.xx.xxx', s: '....x.......x...', g: '.x.....x.......x', h: 'xxxxxxxxxxxxxxxx', o: '..x...x...x...x.' },
  bigC: { k: 'x.xx..xxx.x.x.x.', s: '....x.......x.xx', h: 'xxxxxxxxxxxxxxxx', o: '......x.......x.' },
  all: { k: 'x.xx..xxx.xx..xx', s: 'x...x...x...x...', h: 'xxxxxxxxxxxxxxxx', o: '..x...x...x...x.' },
  allB: { k: 'x.xx.xx.x.xx.xxx', s: 'x...x...x...x.x.', h: 'xxxxxxxxxxxxxxxx', o: '..x...x...x...x.' },
  allC: { k: 'x.xx..xxx.x.x.x.', s: 'x...x...x.x.xxxx', h: 'xxxxxxxxxxxxxxxx', o: '..x...x.........' },
  max: { k: 'x.xxx.xxx.xxx.xx', s: 'x...x...x...x...', h: 'xxxxxxxxxxxxxxxx', o: '..x...x...x...x.' },
  catch: { k: '..x.....x.......', s: '............x.xx' },
};
const CLAPPED = /^(chorus|big|all|max|four|land)/;
const kitHits = (note, text = NONE, keep = () => true) => [...text.padEnd(BAR, '.')].map((c, i) => (c === 'x' && keep(i) ? note : '.'));
const drums = (...bars) => {
  const out = { kick: [], snare: [], ghost: [], clap: [], hat: [], open: [] };
  for (const name of bars.flat()) {
    const b = BEATS[name];
    if (!b) throw new Error(`${NAME}: no beat called '${name}'`);
    out.kick.push(...kitHits(60, b.k));
    out.snare.push(...kitHits(61, b.s, (i) => i % 2 === 0));
    const soft = kitHits(61, b.s, (i) => i % 2 === 1);
    out.ghost.push(...kitHits(61, b.g).map((n, i) => (n === '.' ? soft[i] : n)));
    out.clap.push(...kitHits(62, CLAPPED.test(name) ? '....x.......x...' : NONE));
    out.hat.push(...kitHits(63, b.h));
    out.open.push(...kitHits(64, b.o));
  }
  return out;
};
const times = (name, n) => Array(n).fill(name);
// A SLAM on the downbeat: a crash, the concert bass drum, and (the two drops) the impact and
// the long boom kick.
const slam = (bars, { drop = false, every = 4 } = {}) => ({
  crash: put(bars, Array.from({ length: Math.ceil(bars / every) }, (_, i) => [i * every, 0, 65])),
  bd: put(bars, [[0, 0, 60]]),
  ...(drop ? { fx: put(bars, [[0, 0, 63]]), boom: put(bars, [[0, 0, 66]]) } : {}),
});
// The footsteps (the mountain's log drums): low, high, a step a beat.
const walk = (bars) => Array.from({ length: bars }, () => [66, '.', '.', '.', 67, '.', '.', '.', 66, '.', '.', '.', 67, '.', '.', '.']).flat();

// --- THE RIFF with the whole band (the intro's second half, and the end of the loop): both
// guitars, the bass, the kit, the arp, the anvil in the gaps, and the voice's answer. ---
const RIFF_CHORDS = 'Bm G Bm F#';
const riffBand = () => late(late({
  ...sing(RIFF_VOICE),
  gtrL: [...riffPower('G'), ...riffPower('F#')],
  gtrR: [...riffPower('G'), ...riffPower('F#')],
  chugL: [...RIFF_CHUG, ...RIFF_CHUG],
  chugR: [...RIFF_CHUG, ...RIFF_CHUG],
  bass: [...riffBass('G'), ...riffBass('F#')],
  arp: arp(RIFF_CHORDS),
  anvil: put(4, [[1, 0, 60], [3, 0, 60]]),
  ...drums('stabF', 'lateF', 'stabF', 'lateRoll'),
}, 1, ['kick', 'anvil']), 3, ['kick', 'anvil']);

// The calm's soft piano: the chord broken in 8ths, far back and dampened.
const BROKEN = [0, '-', 7, '-', 'tenth', '-', 7, '-', 12, '-', 7, '-', 'tenth', '-', 7, '-'];
const broken = (chords) => split(chords).flatMap(([chord, length, from]) => chordLine(chord, BROKEN.slice(from, from + length), 3));

// ============================================================================================
// THE SOUNDS. Real players carry the tune and the chapter's colours; the synths (lead, pad,
// pluck, bass, sub) are rendered from a real synthesizer and each is filtered and in the hall.
// `humanize` on every part: each note a touch late and a touch softer, at random.
// ============================================================================================
const loose = (time, volume) => ({ humanize: { time, volume } });
const GTR = { sample: 'gtrPower', volume: 0.4, attack: 0.003, release: 0.22, gate: 1.02, filter: { type: 'highpass', frequency: 110, q: 0.7 }, reverb: 0.12, ...loose(0.009, 0.1) };
const CHUG = { sample: 'gtrChug', volume: 0.36, ring: true, reverb: 0.08, ...loose(0.007, 0.14) };
const PAD = { sample: 'edmPad', volume: 0.15, attack: 0.05, release: 0.5, gate: 1.05, filter: { type: 'lowpass', frequency: 5200, q: 0.5 }, reverb: 0.35, ...loose(0.012, 0.08) };
const OPEN_PAD = { ...PAD, volume: 0.19, filter: { type: 'lowpass', frequency: 11000, q: 0.5 }, reverb: 0.4 };
const STR = { sample: 'violins', volume: 0.15, attack: 0.08, release: 0.5, gate: 1.08, reverb: 0.4, ...loose(0.014, 0.1) };
const KIT = (volume, extra = {}) => ({ sample: 'edmKit', volume, ring: true, ...loose(0.004, 0.12), ...extra });

export const SKY_BOSS_THEME = {
  title: NAME,
  bpm: 160,
  stepsPerBeat: 4,
  volume: 0.25,
  // Through the same limiter as the trailers, so no hit ever clips; the volume brings it to the
  // other boss songs (about -18.5 dB on tools/loudnessCheck.html).
  limit: 1.3,

  instruments: {
    // THE VOICE: violins, the synth lead inside them, cellos and the choir an octave under, a
    // solo violin on top for the last chorus.
    leadStr: { sample: 'violins', volume: 0.34, attack: 0.03, release: 0.35, gate: 1.06, reverb: 0.4, pan: 0.1, ...loose(0.012, 0.1) },
    lead: { sample: 'edmLead', volume: 0.3, attack: 0.006, release: 0.16, gate: 1.02, filter: { type: 'lowpass', frequency: 6500, q: 0.5 }, reverb: 0.3, echo: { time: 0.28125, feedback: 0.2, mix: 0.1 }, pan: -0.05, ...loose(0.007, 0.08) },
    leadLow: { sample: 'cellos', volume: 0.3, attack: 0.03, release: 0.35, gate: 1.06, reverb: 0.35, pan: -0.15, ...loose(0.012, 0.1) },
    leadAh: { sample: 'choir', volume: 0.22, attack: 0.05, release: 0.5, gate: 1.08, reverb: 0.45, ...loose(0.014, 0.1) },
    leadOct: { sample: 'edmLead', volume: 0.2, attack: 0.006, release: 0.16, gate: 1.02, filter: { type: 'lowpass', frequency: 5000, q: 0.5 }, reverb: 0.3, pan: 0.25, ...loose(0.009, 0.08) },
    leadDark: { sample: 'violas', volume: 0.32, attack: 0.03, release: 0.35, gate: 1.06, reverb: 0.35, pan: 0.15, ...loose(0.012, 0.1) },
    leadSolo: { sample: 'soloViolin', volume: 0.2, attack: 0.02, release: 0.3, gate: 1.06, reverb: 0.3, pan: 0.2, ...loose(0.01, 0.12) },
    // THE WALL: the two guitars (and their palm-muted chugs), the pad, the held violins.
    gtrL: { ...GTR, pan: -0.65 },
    gtrR: { ...GTR, pan: 0.65, ...loose(0.012, 0.12) },
    chugL: { ...CHUG, pan: -0.5 },
    chugR: { ...CHUG, pan: 0.5, ...loose(0.01, 0.16) },
    // The open pad: only the choruses have it.
    padOA: OPEN_PAD, padOB: OPEN_PAD, padOC: OPEN_PAD,
    strA: { ...STR, pan: -0.4 },
    strB: { ...STR, pan: 0.4 },
    // THE ARP, and Whitewall's hammered cell in the last chorus.
    arp: { sample: 'edmPluck', volume: 0.15, ring: true, filter: { type: 'lowpass', frequency: 7000, q: 0.5 }, reverb: 0.25, echo: { time: 0.28125, feedback: 0.25, mix: 0.14 }, pan: 0.3, ...loose(0.005, 0.2) },
    arpLow: { sample: 'edmPluck', volume: 0.13, ring: true, filter: { type: 'lowpass', frequency: 6000, q: 0.5 }, reverb: 0.25, pan: -0.3, ...loose(0.005, 0.2) },
    hammered: { sample: 'edmPluck', volume: 0.2, ring: true, filter: { type: 'lowpass', frequency: 6000, q: 0.5 }, reverb: 0.2, pan: -0.2, ...loose(0.006, 0.12) },
    // THE BASS, and the sub under it.
    bass: { sample: 'edmBass', volume: 0.36, attack: 0.003, release: 0.08, ...loose(0.005, 0.1) },
    bassHi: { sample: 'edmBass', volume: 0.2, attack: 0.003, release: 0.08, ...loose(0.006, 0.1) },
    sub: { sample: 'edmSub', volume: 0.18, attack: 0.01, release: 0.1, gate: 0.96 },
    // THE KIT.
    kick: KIT(0.6),
    snare: KIT(0.48, { reverb: 0.12 }),
    ghost: KIT(0.2, { reverb: 0.1, ...loose(0.007, 0.3) }),
    clap: KIT(0.26, { reverb: 0.15, ...loose(0.006, 0.15) }),
    hat: KIT(0.3, { pan: 0.2 }),
    open: KIT(0.24, { pan: 0.2 }),
    crash: KIT(0.34, { pan: -0.2, reverb: 0.15 }),
    boom: KIT(0.5),
    cymbal: { sample: 'crash', volume: 0.3, ring: true, reverb: 0.25, pan: 0.2 },
    bd: { sample: 'concertBassDrum', volume: 0.45, ring: true, reverb: 0.25 },
    swell: { sample: 'cymbalSwell', volume: 0.35, ring: true, reverb: 0.25 },
    // Risers, the downlifter, the impact, the reverse swell: one sound a note (see sampleSets.js).
    fx: { sample: 'edmFx', volume: 0.45, ring: true, reverb: 0.1 },
    // CHAPTER 7's own colours.
    anvil: { sample: 'anvil', volume: 0.24, ring: true, reverb: 0.4, pan: -0.25, muffle: 2600, ...loose(0.006, 0.15) },
    anvilSmall: { sample: 'anvil', volume: 0.11, ring: true, reverb: 0.35, pan: 0.3, ...loose(0.008, 0.3) },
    steps: { sample: 'clayDrum', volume: 0.5, ring: true, reverb: 0.4, pan: -0.1, muffle: 2600, ...loose(0.01, 0.2) },
    flute: { sample: 'flute', volume: 0.5, attack: 0.05, release: 0.5, gate: 1.04, reverb: 0.55, pan: 0.1, muffle: 6000, ...loose(0.014, 0.1) },
    bells: { sample: 'glock', volume: 0.22, ring: true, reverb: 0.5, pan: 0.3, echo: { time: 0.375, feedback: 0.2, mix: 0.15 }, ...loose(0.008, 0.12) },
    glass: { sample: 'glass', volume: 0.24, ring: true, reverb: 0.7, pan: 0.35, echo: { time: 0.5625, feedback: 0.3, mix: 0.25 }, ...loose(0.01, 0.15) },
    // The Last Frost's held B, and the mountain's cell low down.
    frost: { sample: 'violinsTrem', volume: 0.2, attack: 0.4, release: 0.6, gate: 1.0, reverb: 0.6, pan: -0.2, ...loose(0.02, 0.05) },
    low: { sample: 'cellos', volume: 0.36, attack: 0.04, release: 0.4, gate: 1.04, reverb: 0.3, pan: -0.2, ...loose(0.014, 0.1) },
    low2: { sample: 'violas', volume: 0.26, attack: 0.04, release: 0.4, gate: 1.04, reverb: 0.3, pan: 0.2, ...loose(0.014, 0.1) },
    // THE CALM: a warm pad, a soft piano, a soft bass up off the floor.
    calmPadA: { ...PAD, volume: 0.15, attack: 0.3, release: 0.9, filter: { type: 'lowpass', frequency: 1800, q: 0.5 }, reverb: 0.5 },
    calmPadB: { ...PAD, volume: 0.15, attack: 0.3, release: 0.9, filter: { type: 'lowpass', frequency: 1800, q: 0.5 }, reverb: 0.5 },
    calmKeys: { sample: 'grandPiano', volume: 0.13, ring: true, muffle: 5500, reverb: 0.5, pan: 0.15, ...loose(0.012, 0.2) },
    calmBass: { sample: 'edmBass', volume: 0.16, attack: 0.02, release: 0.3, muffle: 900, ...loose(0.008, 0.1) },
  },

  sections: {},   // filled in below

  order: ['intro', 'A', 'V', 'C1', 'B1', 'B2', 'B3', 'C2', 'C3', 'R'],
  loopFrom: 1,
};

// ============================================================================================
// THE SECTIONS. Each has its own beat, its own voice on the tune, its own texture and its own
// chord rhythm (the table at the top), so the choruses are a step up from everything round them.
// ============================================================================================
const DRUM_TRACKS = ['kick', 'snare', 'ghost', 'clap', 'hat', 'open', 'crash', 'cymbal', 'bd', 'boom', 'fx'];
const sections = {};
// A section's named tracks moved onto their louder twins (`<track>Big`, made under the song).
const BIG_BY = { sub: 1.5, snare: 1.25, crash: 1.2, leadStr: 1.18, lead: 1.18, leadSolo: 1.18, gtrL: 1.18, gtrR: 1.18, bells: 1.18 };
const big = (section, tracks) => Object.fromEntries(Object.entries(section).map(([track, steps]) => [tracks.includes(track) ? `${track}Big` : track, steps]));
// THE HIT of a chorus: the impact, the long boom kick, the concert bass drum and both crashes on
// one downbeat.
const hit = (bars, crashes) => ({
  crash: put(bars, crashes.map(([bar, step]) => [bar, step, 65])),
  cymbal: put(bars, [[0, 0, 60]]),
  bd: put(bars, [[0, 0, 60]]),
  boom: put(bars, [[0, 0, 66]]),
  fx: put(bars, [[0, 0, 63]]),
});
const CHUG_8 = 'x.x.x.x.x.x.x.x.';
const GALLOP = 'x.xxx.xxx.xxx.xx';

// THE RIFF: sparse. Four bars of one guitar, the arp and the kick on the stabs (the anvil in the
// gaps). Then both guitars, the bass, the kit and the voice's answer; a riser; no stop.
sections.intro = seq([late(late({
  gtrL: [...riffPower('G'), ...riffPower('A')],
  chugL: [...RIFF_CHUG, ...RIFF_CHUG],
  arp: arp('Bm G Bm A'),
  anvil: put(4, [[1, 0, 60], [3, 0, 60]]),
  crash: put(4, [[0, 0, 65]]),
  ...drums('stab', 'late', 'stab', 'late'),
}, 1, ['kick', 'anvil']), 3, ['kick', 'anvil']), 4], [{ ...riffBand(), fx: put(4, [[0, 0, 60]]) }, 4]);

// THE MINI CHORUS, B minor: stabs and the arp, no pad. The synth lead and the violins on the
// quick cell and its gap (everything pitched stops in it), an answer climbing; 6 + 6 bars. Then
// the stutter: twice in a bar, three times in a bar, one beat of nothing, and the guitars
// chugging up into the verse.
sections.A = (() => {
  const strikes = [CELL_STABS, PULSE, DRIVE, PULSE, CELL_STABS, PULSE, CELL_STABS, PULSE, DRIVE, PULSE, DRIVE, PULSE, CELL_STABS, 'x-x-....x-x-....', 'x-x-..x-x-..x-x-', NONE];
  const bassLine = [CELL_BASS, PULSE_BASS, EIGHTHS, PULSE_BASS, CELL_BASS, EIGHTHS, CELL_BASS, PULSE_BASS, EIGHTHS, PULSE_BASS, EIGHTHS, PULSE_BASS, CELL_BASS, 'x-x-....x-x-....', 'x-x-..x-x-..x-x-', NONE];
  const pickup = put(16, [8, 10, 12, 13, 14, 15].map((s) => [15, s, 47]));
  let section = {
    crash: put(16, [[0, 0, 65], [6, 0, 65], [12, 0, 65]]),
    ...sing(MINI),
    ...wall(MINI_CHORDS, strikes, { strings: false, pad: false }),
    bass: bassBy(MINI_CHORDS, bassLine),
    arp: only(arp(MINI_CHORDS), 0, 13),
    chugL: pickup,
    chugR: pickup,
    anvilSmall: put(16, [[0, 8, 60], [6, 8, 60], [12, 8, 60]]),
    glass: put(16, [[2, 12, 86], [8, 2, 83], [10, 14, 81]]),
    ...drums('cell', 'mini', 'miniB', 'mini', 'cell', 'fillB', 'cell', 'miniB', 'mini', 'miniB', 'mini', 'fillA', 'cell', 'cell2', 'cell3', 'stop'),
  };
  // The gap: beat three of every cell bar.
  for (const bar of [0, 4, 6, 12]) section = mute(section, bar * BAR + 8, bar * BAR + 10, [...DRUM_TRACKS, 'anvilSmall', 'glass']);
  return section;
})();

// THE BUILD. The verse DRIVES: four on the floor, the hammered riff on the palm-muted guitars
// with the anvil, answered by straight chugs, the low arp; the tune down low on cellos and
// violas alone; no pad, no sub. Then the climb is STRIPPED: no guitars, no kick pattern; the
// violins and a solo violin on the rising cell, held strings climbing under them, the footsteps,
// and one snare roll growing for six bars; ONE hit on the "and" of one, and nothing after it
// but a swell.
sections.V = (() => {
  const ANSWER = 'x.xx.xx.x.xx.x.x';
  const answer = (chord) => line(chord, ANSWER, 0, 2);
  const eighths = (chord) => bassBy(chord, [EIGHTHS]);
  const chugs = [HAMMER_RIFF, answer('G'), HAMMER_RIFF, answer('A'), HAMMER_RIFF, answer('G'), HAMMER_RIFF, answer('A'), answer('Em'), line('F#', 'x.x.x.x.xxxxxxxx', 0, 2)].flat();
  const lands = [HAMMER_LAND, rest(1), HAMMER_LAND, rest(1), HAMMER_LAND, rest(1), HAMMER_LAND, rest(1), rest(1), line('F#', HELD, 0, 2)].flat();
  const riffBars = [0, 2, 4, 6];
  const verse = {
    crash: put(10, [[0, 0, 65], [4, 0, 65]]),
    ...sing(VERSE, { syn: false, str: false, low: true, dark: true }),
    chugL: chugs,
    chugR: chugs,
    gtrL: lands,
    gtrR: lands,
    bass: [HAMMER_BASS, eighths('G'), HAMMER_BASS, eighths('A'), HAMMER_BASS, eighths('G'), HAMMER_BASS, eighths('A'), eighths('Em'), eighths('F#')].flat(),
    anvil: put(10, riffBars.flatMap((b) => [[b, 0, 60], [b, 4, 60]])),
    anvilSmall: put(10, riffBars.flatMap((b) => [[b, 1, 60], [b, 5, 60]])),
    arpLow: arp(VERSE_CHORDS, -12),
    glass: put(10, [[3, 8, 81], [7, 12, 86]]),
    ...drums('verse', 'verseB', 'verse', 'fillB', 'verse', 'verseB', 'verse', 'verseB', 'verse', 'verseUp'),
  };
  const hitOnly = [...times(NONE, 7), '..x.............'];
  const climb = {
    ...sing(CLIMB, { syn: false, solo: true }),
    gtrL: power(CLIMB_CHORDS, hitOnly),
    gtrR: power(CLIMB_CHORDS, hitOnly),
    strA: only(hold(CLIMB_CHORDS, 2, 4), 0, 7),
    strB: only(line(CLIMB_CHORDS, HELD, 'tenth', 3), 0, 7),
    low: only(up(subBy(CLIMB_CHORDS), 12), 0, 7),
    bass: bassBy(CLIMB_CHORDS, [...times(HELD, 7), '..x.............']),
    steps: only(walk(8), 0, 6),
    crash: put(8, [[7, 2, 65]]),
    fx: put(8, [[7, 0, 64]]),
    ...drums('step', 'step', 'rollQ', 'rollQ8', 'roll8', 'roll8', 'roll16', 'hit'),
  };
  return seq([verse, 10], [climb, 8]);
})();

// THE BIG CHORUS, the first drop: D major, and THE WALL. On the downbeat the impact, the boom,
// the bass drum and both crashes with the whole band at once. Both guitars on ringing power
// chords with the chugs driving 8ths under them; the pad open and three notes wide; held
// violins; the bass doubled an octave up and the sub raised; the tune on violins, the synth
// lead, and both again an octave under. The kick in pairs, a harder snare with a clap, hats on
// every 16th. Bar 12 (the C chord) opens out. Bar 15 the whole band plays the cell together;
// bar 16 nothing on the downbeat, and everything lands an 8th late. Then four bars let it down:
// half time, then only the pad and a downlifter, the tune's last note left hanging for the flute.
sections.C1 = (() => {
  const chords = `${CHORUS_CHORDS} ${TAIL_CHORDS}`;
  const strikes = [PULSE, DRIVE, PULSE, DRIVE, PULSE, DRIVE, PULSE, PULSE, PULSE, DRIVE, PULSE, HELD, DRIVE, PULSE, 'x-----x-x.x.x.x.', '..x-------------', HELD, HELD, NONE, NONE];
  const chugStrikes = [...times(CHUG_8, 11), NONE, CHUG_8, CHUG_8, 'x.....x.x.x.x.x.', '..x.x.x.x.x.x.x.', ...times(NONE, 4)];
  const bassLine = [CHORUS_BASS, CHORUS_BASS_2, CHORUS_BASS, EIGHTHS, CHORUS_BASS, CHORUS_BASS_2, CHORUS_BASS, EIGHTHS, CHORUS_BASS, CHORUS_BASS_2, CHORUS_BASS, HELD, CHORUS_BASS_2, CHORUS_BASS, 'x-----x-x.x.x.x.', '..x-x-x-x-F-x-x-', LONG_BASS, LONG_BASS, HELD, HELD];
  const band = wall(chords, strikes, { pad: 'open' });
  const bass = bassBy(chords, bassLine);
  const section = {
    ...hit(20, [[0, 0], [4, 0], [8, 0], [11, 0], [15, 2]]),
    ...sing([...CHORUS, ...TAIL], { low: true, oct: true }),
    ...band,
    strA: only(band.strA, 0, 18),
    strB: only(band.strB, 0, 18),
    chugL: line(chords, chugStrikes, 0, 2),
    chugR: line(chords, chugStrikes, 0, 2),
    bass,
    bassHi: only(up(bass, 12), 0, 16),
    sub: only(subBy(chords), 0, 18),
    arpLow: only(arp(chords, -12), 0, 16),
    glass: put(20, [[3, 10, 86], [7, 12, 83], [11, 2, 88], [17, 8, 86], [19, 0, 81]]),
    ...drums('chorus', 'chorusB', 'chorus', 'chorusC', 'chorus', 'chorusB', 'chorus', 'fillA', 'chorusB', 'chorus', 'chorusC', 'open', 'chorus', 'chorusB', 'unison', 'land', 'half', 'half', 'ticks', 'none'),
  };
  section.fx[18 * BAR] = 62;
  section.bd[15 * BAR + 2] = 60;
  return big(late(section, 15, DRUM_TRACKS), ['snare', 'sub', 'crash']);
})();

// THE CALM: the flute and the pad, and nothing else. The valley's tune on the valley flute, at
// half speed.
sections.B1 = {
  flute: VALLEY_1,
  calmPadA: hold(CALM_CHORDS, 0, 3),
  calmPadB: hold(CALM_CHORDS, 1, 3),
};

// THE CALM, A BIT MORE EPIC: the tune's second half, cellos under the flute; the soft piano and
// the soft bass come in. The Last Frost's B held over it on trembling violins (a glass B, and
// its tut once in bar 2); the footsteps start walking; a riser and a real cymbal swell.
sections.B2 = {
  flute: VALLEY_2,
  leadLow: up(VALLEY_2, -12),
  frost: [83, ...Array(6 * BAR - 1).fill('-'), ...rest(2)],
  glass: put(8, [[0, 0, 83], [1, 8, 85], [1, 9, 83], [1, 10, 82], [1, 11, 83], [4, 0, 83]]),
  calmPadA: hold(CALM_2_CHORDS, 0, 3),
  calmPadB: hold(CALM_2_CHORDS, 1, 3),
  strA: only(hold(CALM_2_CHORDS, 2, 4), 4, 8),
  calmKeys: broken(CALM_2_CHORDS),
  calmBass: up(bassBy(CALM_2_CHORDS, [LONG_BASS]), 12),
  steps: walk(8),
  bd: put(8, [[4, 0, 60]]),
  fx: put(8, [[7, 0, 61]]),
  swell: put(8, [[5, 14, 60]]),
  ...drums(times('none', 7), 'pick'),
};

// THE EPIC CALM (the ultimate's cue), from quiet to huge. Bars 1 to 4: his chorus tune at half
// speed on ONE solo violin over the pad and the soft piano; a bass drum, once. Bars 5 to 8: the
// violins and cellos join it, the guitars ring a chord a bar, the bass and half-time drums come
// in. From bar 9 the rising cell on the whole voice, a gate a bar: the wall on the pulse, the
// arp, the footsteps, the beat doubling and rolling, a four-bar riser. Bar 15: nothing on the
// downbeat, then ONE chord (G) with the frost's B frozen over it. Bar 16: nothing at all but
// that B; half way through, a crack (the anvil, a glass note); silence.
sections.B3 = (() => {
  const strikes = [...times(NONE, 4), ...times(HELD, 4), PULSE, PULSE, DRIVE, PULSE, DRIVE, DRIVE, '..x-------------', NONE];
  const bassLine = [...times(NONE, 4), 'x-----x-x-------', LONG_BASS, 'x-----x-x-------', 'x-----x-x-x-F-x-', ...times(EIGHTHS, 6), '..x-------------', NONE];
  const band = wall(EPIC_CHORDS, strikes, { pad: false });
  const full = sing(EPIC, { low: true, oct: true });
  let section = {
    crash: put(16, [[4, 0, 65], [8, 0, 65], [14, 2, 65]]),
    bd: put(16, [[0, 0, 60], [4, 0, 60], [8, 0, 60], [14, 2, 60]]),
    fx: put(16, [[10, 0, 60]]),
    leadSolo: only(EPIC, 0, 8),
    leadStr: only(full.leadStr, 4, 16),
    leadLow: only(full.leadLow, 4, 16),
    lead: only(full.lead, 8, 16),
    leadOct: only(full.leadOct, 8, 16),
    ...band,
    calmPadA: only(hold(EPIC_CHORDS, 0, 3), 0, 8),
    calmPadB: only(hold(EPIC_CHORDS, 1, 3), 0, 8),
    padOA: only(hold(EPIC_CHORDS, 0, 3), 8, 14),
    padOB: only(hold(EPIC_CHORDS, 1, 3), 8, 14),
    strA: only(band.strA, 4, 14),
    strB: only(band.strB, 8, 14),
    calmKeys: only(broken(EPIC_CHORDS), 0, 8),
    calmBass: only(up(bassBy(EPIC_CHORDS, [HELD]), 12), 0, 4),
    bass: bassBy(EPIC_CHORDS, bassLine),
    sub: only(subBy(EPIC_CHORDS), 8, 14),
    arp: only(arp(EPIC_CHORDS), 8, 14),
    steps: only(walk(16), 8, 12),
    frost: [...rest(14), '.', '.', 83, ...Array(BAR - 3 + 8).fill('-'), ...Array(8).fill('.')],
    glass: put(16, [[14, 2, 83], [14, 8, 85], [14, 9, 83], [14, 10, 82], [14, 11, 83], [15, 8, 88]]),
    anvil: put(16, [[15, 8, 60]]),
    anvilSmall: put(16, [[15, 10, 60]]),
    ...drums(times('none', 4), 'half', 'halfBig', 'halfBig', 'fillB', 'four', 'four', 'chorus', 'chorusC', 'roll8', 'roll16', 'hit', 'none'),
  };
  section = late(section, 14, DRUM_TRACKS);
  return mute(section, 15 * BAR, 16 * BAR, ['frost', 'glass', 'anvil', 'anvilSmall']);
})();

// THE EPIC CHORUS, part one: the big drop, out of a whole bar of nothing. The hit; the wall with
// the chugs GALLOPING in 16ths under it; the choir in the voice for the first time; a snare on
// every beat; the intro's arp high over the chorus's low one; a crash every two bars. Its last
// four bars climb; a riser and a roll; the last 8th is nothing, so part two hits as well.
sections.C2 = (() => {
  const bass = bassBy(DROP_CHORDS, [CHORUS_BASS, CHORUS_BASS_2, CHORUS_BASS, EIGHTHS]);
  const section = {
    ...hit(12, [[0, 0], [2, 0], [4, 0], [6, 0], [8, 0], [10, 0]]),
    ...sing(DROP, { low: true, oct: true, ah: true }),
    ...wall(DROP_CHORDS, [PULSE, DRIVE, PULSE, PULSE], { pad: 'open' }),
    chugL: line(DROP_CHORDS, GALLOP, 0, 2),
    chugR: line(DROP_CHORDS, GALLOP, 0, 2),
    bass,
    bassHi: up(bass, 12),
    sub: subBy(DROP_CHORDS),
    arp: arp(DROP_CHORDS),
    arpLow: arp(DROP_CHORDS, -12),
    glass: put(12, [[3, 10, 86], [7, 12, 88], [9, 6, 86]]),
    ...drums('all', 'allB', 'all', 'allC', 'all', 'allB', 'all', 'fillA', 'allB', 'all', 'allB', 'roll16'),
  };
  section.fx[11 * BAR] = 61;
  return big(mute(section, 11 * BAR + 14, 12 * BAR, ['fx']), ['snare', 'sub', 'crash', 'gtrL', 'gtrR']);
})();

// THE EPIC CHORUS, part two: everything at once, his tune on top, a solo violin over it. A new
// layer every four bars: the wall and the gallop (1), the hammered cell on the chugs, the pluck
// and the anvil (5), the valley's tune on bells and the mountain's cell low on cellos and
// violas (9). The kick doubled, a snare on every beat. Bar 14, THE CATCH: all three cells reach
// their gap on the downbeat and the band stops; Whitewall's D an 8th late (a chug and the
// anvil), the valley's A a beat late (a bell and a clap), the mountain's F sharp half a bar
// late with the whole band's D under it (BOOM). B flat, C; D, and the tune's top F sharp.
sections.C3 = (() => {
  const strikes = [PULSE, DRIVE, PULSE, DRIVE, ...times(HAMMER, 9), '........x-------', EIGHTHS, PULSE];
  const chugStrikes = [...times(GALLOP, 4), ...times(HAMMER_CHUG, 9), '..x.............', GALLOP, GALLOP];
  const bassLine = [CHORUS_BASS, CHORUS_BASS_2, CHORUS_BASS, EIGHTHS, CHORUS_BASS, CHORUS_BASS_2, CHORUS_BASS, EIGHTHS, CHORUS_BASS, CHORUS_BASS_2, CHORUS_BASS, EIGHTHS, CHORUS_BASS_2, '........x-------', EIGHTHS, CHORUS_BASS];
  const hammerBars = [4, 5, 6, 7, 8, 9, 10, 11, 12];
  const bass = bassBy(LAST_CHORDS, bassLine);
  let section = {
    ...hit(16, [[0, 0], [2, 0], [4, 0], [6, 0], [8, 0], [10, 0], [12, 0], [13, 8], [15, 0]]),
    ...sing(LAST, { low: true, oct: true, ah: true, solo: true }),
    ...wall(LAST_CHORDS, strikes, { pad: 'open' }),
    chugL: line(LAST_CHORDS, chugStrikes, 0, 2),
    chugR: line(LAST_CHORDS, chugStrikes, 0, 2),
    bass,
    bassHi: up(bass, 12),
    sub: subBy(LAST_CHORDS),
    arp: arp(LAST_CHORDS),
    arpLow: arp(LAST_CHORDS, -12),
    hammered: HAMMERED,
    bells: VALLEY_BELLS,
    glass: VALLEY_GLASS,
    low: MOUNTAIN,
    low2: MOUNTAIN,
    anvil: put(16, [...hammerBars.flatMap((b) => [[b, 8, 60], [b, 12, 60]]), [13, 2, 60]]),
    anvilSmall: put(16, hammerBars.flatMap((b) => [[b, 9, 60], [b, 13, 60]])),
    ...drums('max', 'allB', 'max', 'allC', 'max', 'allB', 'max', 'allC', 'allB', 'max', 'allB', 'max', 'roll8', 'catch', 'roll16', 'max'),
  };
  for (const [bar, step] of [[8, 0], [13, 8], [15, 0]]) section.bd[bar * BAR + step] = 60;
  for (const [bar, step] of [[13, 8], [15, 0]]) section.boom[bar * BAR + step] = 66;
  section.fx[15 * BAR] = 63;
  section.cymbal[15 * BAR] = 60;
  section = mute(section, 13 * BAR, 14 * BAR, ['leadStr', 'lead', 'leadLow', 'leadOct', 'leadAh', 'leadSolo', 'hammered', 'bells', 'low', 'low2', 'anvil', 'anvilSmall', 'gtrL', 'gtrR', 'chugL', 'chugR', 'bass', 'bassHi', 'kick', 'snare', 'ghost', 'crash', 'bd', 'boom']);
  // The sub comes in with the BOOM; the clap is the tock.
  section.sub[13 * BAR + 8] = rootOf('D');
  for (let i = 13 * BAR + 9; i < 14 * BAR; i++) section.sub[i] = '-';
  section.clap[13 * BAR + 4] = 62;
  // The last chorus hits hardest: its voice, guitars, snare and sub play on louder twins.
  return big(section, ['leadStr', 'lead', 'leadSolo', 'gtrL', 'gtrR', 'snare', 'sub', 'crash', 'bells']);
})();

// THE TURN: the cell once more, whole, the band stopping in its gap and landing with it on the
// downbeat; then the riff comes back with the whole band, the voice climbs F sharp major, a
// reverse swell, and round again from the mini chorus.
sections.R = seq([mute({
  crash: put(2, [[0, 0, 65], [1, 0, 65]]),
  bd: put(2, [[1, 0, 60]]),
  ...sing(HOME, { low: true, oct: true, ah: true }),
  ...wall('D D', [PULSE, HELD], { pad: 'open' }),
  bass: bassBy('D D', [CHORUS_BASS, LONG_BASS]),
  sub: subBy('D D'),
  arp: arp('D D'),
  ...drums('all', 'half'),
}, 14, 16), 2], [{ ...riffBand(), fx: put(4, [[3, 0, 64]]) }, 4]);

for (const [track, by] of Object.entries(BIG_BY)) {
  const voiceOf = SKY_BOSS_THEME.instruments[track];
  SKY_BOSS_THEME.instruments[`${track}Big`] = { ...voiceOf, volume: voiceOf.volume * by };
}

const LENGTHS = { intro: 8, A: 16, V: 18, C1: 20, B1: 8, B2: 8, B3: 16, C2: 12, C3: 16, R: 6 };

// THE FEEL: the bass, the chugs, the kick and the hats are each split in two, the notes on the
// strong beats on the track itself and the rest on a softer twin (`<track>Soft`). So the beat
// leans like a player's, not flat like a machine's.
const STRONG = {
  bass: (i) => i % 8 === 0, chugL: (i) => i % 4 === 0, chugR: (i) => i % 4 === 0,
  kick: (i) => i % 4 === 0, hat: (i) => i % 4 === 0,
};
const SOFTER = { bass: 0.82, chugL: 0.8, chugR: 0.8, kick: 0.76, hat: 0.55 };
const accent = (steps, strong) => {
  const loud = [];
  const soft = [];
  let on = null;
  steps.forEach((n, i) => {
    if (typeof n === 'number') on = strong(i % BAR) ? loud : soft;
    else if (n !== '-') on = null;
    loud.push(n === '.' || on === loud ? n : '.');
    soft.push(n === '.' || on === soft ? n : '.');
  });
  return [loud, soft];
};
const feel = (section) => Object.fromEntries(Object.entries(section).flatMap(([track, steps]) => {
  if (!STRONG[track]) return [[track, steps]];
  const [loud, soft] = accent(steps, STRONG[track]);
  return [[track, loud], [`${track}Soft`, soft]];
}));
for (const [track, by] of Object.entries(SOFTER)) {
  const voiceOf = SKY_BOSS_THEME.instruments[track];
  SKY_BOSS_THEME.instruments[`${track}Soft`] = { ...voiceOf, volume: voiceOf.volume * by };
}
for (const [name, bars] of Object.entries(LENGTHS)) SKY_BOSS_THEME.sections[name] = feel(tight(name, sections[name], bars));
