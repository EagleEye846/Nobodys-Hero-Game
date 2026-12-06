// (draft, 24 Nov 2026) Chapter 6's High Downs: every monster's attacks there, in one place, so the list in
// index.js only needs the one line. The Gustling and the Pugil Hare, and the Long Mare (the downs' midboss).
import { GUSTLING_ATTACKS } from './gustling.js';
import { PUGIL_HARE_ATTACKS } from './pugil_hare.js';
import { LONG_MARE_ATTACKS } from './long_mare.js';

export const DOWNS_ATTACKS = {
  ...GUSTLING_ATTACKS,
  ...PUGIL_HARE_ATTACKS,
  ...LONG_MARE_ATTACKS,
};
