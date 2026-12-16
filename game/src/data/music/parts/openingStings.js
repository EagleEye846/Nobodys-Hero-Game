import { midi } from '../../../audio/notation.js';

// The chapter openings' stings (draft, 6 Dec 2026): what each opening*Theme.js file is built with.
// Every sting is two parts at 60 beats a minute, a step being a 16th (a quarter of a second), so a step
// number times 0.25 is the second in the opening it lands on:
//   intro  18 steps (0 to 4.5 s): the picture, from black
//   land   16 steps (4.5 to 8.5 s): CHAPTER N (about step 1) and the name landing (about step 5)
// Loading a save plays the short opening, which starts the sting at `land` (src/title/chapterOpenings.js).
// Not loops.

export const STING_BPM = 60;
export const INTRO_STEPS = 18;
export const LAND_STEPS = 16;

const toMidi = (note) => (typeof note === 'number' ? note : midi(note));

// `write(api)` lays the notes: api.note(part, track, step, note, length), api.chord(part, tracks,
// step, notes, length), api.hit(part, track, step) for a drum, api.run(part, track, step, notes, every).
export function buildSting({ title, instruments, write, volume = 1.4 }) {
  const lengths = { intro: INTRO_STEPS, land: LAND_STEPS };
  const sections = { intro: {}, land: {} };
  const put = (part, track, at, steps) => {
    const row = (sections[part][track] ??= Array(lengths[part]).fill('.'));
    steps.forEach((s, i) => { if (at + i >= 0 && at + i < lengths[part]) row[at + i] = s; });
  };
  const api = {
    note(part, track, at, note, length = 1) {
      put(part, track, at, [toMidi(note), ...Array(Math.max(0, length - 1)).fill('-')]);
    },
    chord(part, tracks, at, notes, length = 1) {
      notes.forEach((note, i) => api.note(part, tracks[i], at, note, length));
    },
    hit(part, track, at) {
      put(part, track, at, ['x']);
    },
    run(part, track, at, notes, every = 1) {
      notes.forEach((note, i) => api.note(part, track, at + i * every, note, 1));
    },
  };
  write(api);
  for (const part of Object.keys(sections)) {
    for (const track of Object.keys(instruments)) sections[part][track] ??= Array(lengths[part]).fill('.');
  }
  return { title, bpm: STING_BPM, stepsPerBeat: 4, loop: false, volume, instruments, sections, order: ['intro', 'land'] };
}
