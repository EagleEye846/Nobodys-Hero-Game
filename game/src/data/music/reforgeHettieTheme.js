import { midi } from '../../audio/notation.js';
import { starFall } from './parts/starGuardians.js';

// THE REFORGE STING, HETTIE FLINT'S: "Never Went Out" (draft, 23 November
// 2026). Ten seconds, written to the reforge show's clock
// (src/overworld/reforgeShow.js) like Teasel's, Hobnail's and Orla's: it
// starts as the screen dims, the shard lands on the big hit at 6.0 s, and a
// held skip can start at 'ring'. The music itself is about five seconds of
// work and a ring after it.
//
// Hettie is Hearth's old badger, and hers is the one forge fire in the land
// that never went out: a low brick forge in a dug-out cellar, the coals deep
// red and a hundred years old, the ash swept back in neat drifts. She works
// the way Hearth sweeps its steps: five even, patient blows, the same every
// time. So the sting is low and warm, deep ember red and soft ash: a low
// clarinet and a bassoon humming the tune Hearth sweeps to (the start of
// "Sweep the Step", hearthTheme.js: A B C sharp E, then the borrowed F
// sighing onto E), a dull, warm anvil under each blow, a soft timpani roll,
// and a high choir opening out on the shard.
//
// A major (the F borrowed from A minor, as in Hearth's own song). 4/4 at
// 80 (a beat is 0.75 s, a step a 16th). Built on the Falling Star
// (parts/starGuardians.js: the high tonic, the fifth, the slip to the flat
// fifth, down to the tonic; quick, quick, a breath, long), here in A, where
// the slip, D sharp, rubs against the hummed E.
//
//   0.0-1.5   out of the dark, a bowed vibraphone and a glockenspiel ring
//             the Falling Star, far off, over a held low A; its last note
//             lands on her first blow
//   1.5-4.5   five blows a beat apart (1.5, 2.25, 3.0, 3.75, 4.5 s), each a
//             warm, dull anvil; the clarinet and bassoon hum Hearth's tune
//             across them, slow and even, like sweeping a step; the soft
//             timpani roll starts on the fourth blow
//   4.5-6.0   as the shard comes down, soft horns play the Falling Star (A,
//             E, the slip to D sharp against the hummed E), and
//   6.0       THE FLARE: the star lands on A major. The choir opens out
//             high over it, a real gust of wind lifts the ash and holds it
//             in the air, a deep drum, the anvil once more, softly
//   7.0-10    under the name, the clarinet hums the end of Hearth's tune
//             home to A, the vibraphone rings the star once more, small,
//             and it all dies away like coals settling
//
// Two sections, 'sting' (to the flare) and 'ring' (from it). Not a loop.
// Real recordings throughout (the bassoon and the gust were added for
// this: see assets/audio/samples/README.md). (draft)

const BPM = 80;
const STING = 32;  // 6 s
const RING = 22;   // 4.1 s

const line = (len) => Array(len).fill('.');
const n = (note) => (typeof note === 'number' ? note : midi(note));
const hold = (note, len) => [n(note), ...Array(len - 1).fill('-')];
function lay(tracks, len, track, at, steps) {
  const t = (tracks[track] ??= line(len));
  steps.forEach((s, i) => { if (at + i < len && at + i >= 0 && s !== '.') t[at + i] = s; });
}
const fill = (tracks, len) => { for (const k of Object.keys(INSTRUMENTS)) tracks[k] ??= line(len); return tracks; };

// Hearth's tune, the first two bars of "Sweep the Step" (6/8 8ths there,
// two steps each here): A B C# E, F (held, sighing) onto E.
const HUM = ['A3', '-', '-', '-', 'B3', '-', 'C#4', '-', '-', '-', 'E4', '-', 'F4', '-', '-', '-', '-', '-', 'E4', '-', '-', '-', '-', '.']
  .map((s) => (s === '-' || s === '.' ? s : n(s)));
// The end of it, home: B C# D B, A.
const HOME = ['B3', '-', '-', '-', 'C#4', '-', 'D4', '-', '-', '-', 'B3', '-', 'A3', '-', '-', '-', '-', '-', '-', '-']
  .map((s) => (s === '-' || s === '.' ? s : n(s)));

const BLOWS = [8, 12, 16, 20, 24];

const INSTRUMENTS = {
  // the hum: a low clarinet and a bassoon an octave under it
  clarinet: { sample: 'clarinet', volume: 0.3, attack: 0.08, release: 0.6, reverb: 0.45, pan: 0.15, humanize: { time: 0.008, volume: 0.06 } },
  bassoon: { sample: 'bassoon', volume: 0.34, attack: 0.08, release: 0.6, reverb: 0.4, pan: -0.15, humanize: { time: 0.008, volume: 0.06 } },
  cellos: { sample: 'cellos', volume: 0.18, attack: 0.6, release: 1.4, reverb: 0.45, pan: -0.25 },
  // the anvil, struck soft and heard low and dull (an old forge in a cellar)
  anvil: { sample: 'anvil', volume: 0.36, ring: true, detune: -700, muffle: 1500, reverb: 0.35, pan: -0.1, humanize: { time: 0.004, volume: 0.05 } },
  timp: { sample: 'timpani', volume: 0.34, ring: true, reverb: 0.35 },
  roll: { sample: 'timpaniRoll', volume: 0.26, attack: 0.8, release: 0.2, reverb: 0.35 },
  swell: { sample: 'cymbalSwell', volume: 0.14, release: 0.04, reverb: 0.35 },
  // the star
  vibes: { sample: 'vibesBowed', volume: 0.2, ring: true, reverb: 0.6, pan: 0.15 },
  starGlock: { sample: 'glock', volume: 0.12, ring: true, reverb: 0.6, pan: 0.2, echo: { time: 0.375, feedback: 0.25, mix: 0.2 } },
  starHorn: { sample: 'hornsSoft', volume: 0.3, attack: 0.05, release: 0.8, reverb: 0.45 },
  horn1: { sample: 'hornsSoft', volume: 0.18, attack: 0.3, release: 1.4, reverb: 0.45, pan: -0.15 },
  horn2: { sample: 'hornsSoft', volume: 0.16, attack: 0.3, release: 1.4, reverb: 0.45, pan: 0.1 },
  // the flare: the choir opening out high, the ash lifting
  choirLo: { sample: 'choir', volume: 0.2, attack: 0.15, release: 2.2, reverb: 0.65, pan: -0.15 },
  choirMid: { sample: 'choir', volume: 0.19, attack: 0.25, release: 2.2, reverb: 0.65, pan: 0.05 },
  choirHi: { sample: 'choir', volume: 0.18, attack: 0.4, release: 2.2, reverb: 0.7, pan: 0.2 },
  choirTop: { sample: 'choir', volume: 0.16, attack: 0.6, release: 2.4, reverb: 0.75, pan: -0.05 },
  ash: { sample: 'windGust', volume: 0.16, ring: true, muffle: 1100, reverb: 0.5 },
  impact: { sample: 'bassDrumDeep', drum: 'sample', volume: 0.55, ring: true, reverb: 0.45 },
};

// --- 'sting': 0 to 6 s, up to the flare ---
function sting() {
  const L = STING;
  const t = {};
  // The star far off, landing on the first blow (step 8); a low A held.
  lay(t, L, 'vibes', 4, starFall('A4', { unit: 1 }));
  lay(t, L, 'starGlock', 4, starFall('A6', { unit: 1 }));
  lay(t, L, 'cellos', 0, hold('A2', 32));
  lay(t, L, 'bassoon', 0, hold('A2', 8));
  // Five even blows, a beat apart; the hum across them, the bassoon an
  // octave under the clarinet.
  BLOWS.forEach((at) => lay(t, L, 'anvil', at, [60]));
  lay(t, L, 'timp', 8, [n('A2')]);
  lay(t, L, 'clarinet', 8, HUM);
  lay(t, L, 'bassoon', 8, HUM.map((s) => (typeof s === 'number' ? s - 12 : s)));
  chord(t, L, ['horn1', 'horn2'], 16, ['E3', 'A3'], 4);
  chord(t, L, ['horn1', 'horn2'], 20, ['F3', 'A3'], 4);
  // The soft roll from the fourth blow, and a soft swell to the flare (it
  // peaks 3.18 s in: laid 17 steps before it).
  lay(t, L, 'roll', 20, hold('A2', 12));
  lay(t, L, 'swell', 15, hold(60, 17));
  // THE STAR as the shard comes down: A, E, the slip to D sharp (rubbing on
  // the hummed E); its last note is the flare.
  lay(t, L, 'starHorn', 24, starFall('A2').slice(0, 8));
  lay(t, L, 'vibes', 24, starFall('A4').slice(0, 8));
  chord(t, L, ['horn1', 'horn2'], 28, ['B2', 'F#3'], 4);
  return fill(t, L);
}

// --- 'ring': 6 to 10 s, the flare and the name ---
function ring() {
  const L = RING;
  const t = {};
  // THE FLARE: A major; the choir opening out, climbing to the high A.
  lay(t, L, 'starHorn', 0, hold('A3', 10));
  lay(t, L, 'choirLo', 0, hold('A4', 22));
  lay(t, L, 'choirMid', 0, hold('C#5', 22));
  lay(t, L, 'choirHi', 2, hold('E5', 20));
  lay(t, L, 'choirTop', 4, hold('A5', 18));
  chord(t, L, ['horn1', 'horn2'], 0, ['A2', 'E3'], 18);
  lay(t, L, 'cellos', 0, hold('A2', 22));
  lay(t, L, 'bassoon', 0, hold('A1', 10));
  lay(t, L, 'timp', 0, [n('A2')]);
  lay(t, L, 'impact', 0, ['x']);
  lay(t, L, 'anvil', 0, [57]);
  lay(t, L, 'starGlock', 0, [n('A6')]);
  // The ash lifts off the floor and hangs.
  lay(t, L, 'ash', 0, [58]);
  // Under the name: the hum goes home; the star once more, small.
  lay(t, L, 'clarinet', 2, HOME);
  lay(t, L, 'bassoon', 12, hold('A2', 10));
  lay(t, L, 'vibes', 10, starFall('A4', { unit: 1 }));
  return fill(t, L);
}

function chord(tracks, len, names, at, notes, steps) {
  notes.forEach((note, i) => lay(tracks, len, names[i], at, hold(note, steps)));
}

export const REFORGE_HETTIE_THEME = {
  title: 'Never Went Out',
  bpm: BPM,
  stepsPerBeat: 4,
  loop: false,
  volume: 1.15,
  instruments: INSTRUMENTS,
  sections: { sting: sting(), ring: ring() },
  order: ['sting', 'ring'],
};
