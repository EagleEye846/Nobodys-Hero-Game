// (draft, 24 Nov 2026) Chapter 6's Flint Pits: every monster's attacks there, in one place, so the list in
// index.js only needs the one line. The Knapper and the Fug.
import { KNAPPER_ATTACKS } from './knapper.js';
import { FUG_ATTACKS } from './fug.js';

export const FLINTPITS_ATTACKS = {
  ...KNAPPER_ATTACKS,
  ...FUG_ATTACKS,
};
