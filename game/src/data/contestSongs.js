import { SONGS } from './music/index.js';

// (draft, 15 Dec 2026) THE CONTEST ROUNDS' SONG (Whitewall's festival night, fn_19 to fn_22): "Scores on the Boards"
// (`contest`, src/data/music/contestTheme.js) a notch faster each round, as its header suggests: 132, 144, 156, 168.
// The song itself is untouched: each later round plays a copy of it with a higher `bpm`. They share its title, so going
// from one to the next carries on from the same place (music.js, start). Rooms and the rounds ask for them by name.
export const ROUND_SONGS = ['contest', 'contest_144', 'contest_156', 'contest_168'];
const BPM = [132, 144, 156, 168];

ROUND_SONGS.forEach((name, i) => {
  if (!SONGS[name] && SONGS.contest) SONGS[name] = { ...SONGS.contest, bpm: BPM[i] };
});

export const roundSong = (round) => ROUND_SONGS[Math.max(0, Math.min(3, round - 1))];
