import { RATION_RAT_ATTACKS } from './ration_rat.js';
import { BELL_MOTH_ATTACKS } from './bell_moth.js';
import { CINDERFORD_ENGINE_ATTACKS } from './cinderford_engine.js';

// (draft) Chapter 6's Cinderford: every monster's attacks there, in one place,
// so the list in index.js only needs the one line.
export const CINDERFORD_ATTACKS = {
  ...RATION_RAT_ATTACKS,
  ...BELL_MOTH_ATTACKS,
  // Old No. 2, the Cinderford Engine (the midboss in the fire square).
  ...CINDERFORD_ENGINE_ATTACKS,
};
