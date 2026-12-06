import { BRICKBAT_ATTACKS } from './brickbat.js';
import { WOBBLEPOT_ATTACKS } from './wobblepot.js';

// (draft, 24 Nov 2026) Chapter 6's Kilnworks: every monster's attacks there, in one place, so the list in
// index.js only needs the one line.
export const KILNWORKS_ATTACKS = {
  ...BRICKBAT_ATTACKS,
  ...WOBBLEPOT_ATTACKS,
};
