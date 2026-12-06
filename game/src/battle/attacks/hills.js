import { PUFFSCALE_ATTACKS } from './puffscale.js';
import { TINDERWOLF_ATTACKS } from './tinderwolf.js';

// (draft, 24 Nov 2026) Chapter 6's Breathing Hills: every monster's attacks there, in one place, so the list
// in index.js only needs the one line.
export const HILLS_ATTACKS = {
  ...PUFFSCALE_ATTACKS,
  ...TINDERWOLF_ATTACKS,
};
