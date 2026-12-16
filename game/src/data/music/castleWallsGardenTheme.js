import { CASTLE_WALLS_THEME } from './castleWallsTheme.js';

// "Rime on the Slates (In the Gardens)" (draft, 15 December 2026): the Castle Walls' quiet mix, for the plum
// garden (cw_4), the moon garden (cw_10) and indoors (cw_12). The same song as "Rime on the Slates"
// (castleWallsTheme.js), bar for bar, so a room can swap one for the other and the tune carries on from the
// same place (`tuneOf`): only a low flute and harps. The flute hums the tune the first time round (in the
// full song the plucked strings have it); the second time a soft harp has it and the flute keeps its
// counter-line. The watchman's two knocks are over the wall, far off. The low C is still down there.
//
// B minor and D major, 4/4 at 92; the intro plays once, then it loops, 56 bars, about 2m26s (see the full
// song's file for the section map).

const KEEP = ['flute', 'harp', 'run', 'koto', 'block', 'low'];
const quiet = ([name, section]) => {
  const kept = Object.fromEntries(Object.entries(section).filter(([track]) => KEEP.includes(track)));
  // The first time round the flute hums the tune instead of the plucked strings.
  if (name === 'A') { kept.flute = kept.koto; delete kept.koto; }
  return [name, kept];
};
const main = CASTLE_WALLS_THEME.instruments;

export const CASTLE_WALLS_GARDEN_THEME = {
  ...CASTLE_WALLS_THEME,
  title: 'Rime on the Slates (In the Gardens)',
  tuneOf: CASTLE_WALLS_THEME.title,
  instruments: {
    flute: { ...main.flute, volume: 0.14, muffle: 4200 },
    harp: { ...main.harp, volume: 0.09 },
    run: { ...main.run, volume: 0.05 },
    // The tune's harp: left to ring, not dry, and no plucked violin on it.
    koto: { ...main.koto, volume: 0.1, reverb: 0.6 },
    block: { ...main.block, volume: 0.03, reverb: 0.8, muffle: 1400 },
    low: { ...main.low, volume: 0.12 },
  },
  sections: Object.fromEntries(Object.entries(CASTLE_WALLS_THEME.sections).map(quiet)),
};
