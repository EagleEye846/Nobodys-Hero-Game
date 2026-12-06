import { SLURRY_PIKE_ATTACKS } from './slurry_pike.js';
import { SMUT_OTTER_ATTACKS } from './smut_otter.js';

// (draft, 24 Nov 2026) Chapter 6's Ashwater: its monsters' attacks in one place, so the list in index.js
// only needs the one line.
export const ASHWATER_ATTACKS = {
  ...SLURRY_PIKE_ATTACKS,
  ...SMUT_OTTER_ATTACKS,
};
