import { CLINKER_TOAD_ATTACKS } from './clinker_toad.js';
import { SLAGHEAP_ATTACKS } from './slagheap.js';
import { SHELLBACK_ATTACKS } from './shellback.js';

// (draft, 24 Nov 2026) Chapter 6's Slag Rivers: every monster's attacks there, in one place, so the list in
// index.js only needs the one line.
export const SLAG_RIVERS_ATTACKS = {
  ...CLINKER_TOAD_ATTACKS,
  ...SLAGHEAP_ATTACKS,
  ...SHELLBACK_ATTACKS,
};
