import { ASHLING_ATTACKS } from './ashling.js';
import { SOOT_GULL_ATTACKS } from './soot_gull.js';
import { CHARCUR_ATTACKS } from './charcur.js';
import { MILESTONE_ATTACKS } from './milestone.js';
import { THE_LUM_ATTACKS } from './the_lum.js';
// (draft) The Heath Hart, the Ash Road's mini-boss in place of the Lum (22 November 2026).
import { HEATH_HART_ATTACKS } from './heath_hart.js';
// (draft) The heath's own monsters, added alongside the Ash Road's four.
import { FURZEPIG_ATTACKS } from './furzepig.js';
import { CINDER_ADDER_ATTACKS } from './cinder_adder.js';
import { PEATSTACK_ATTACKS } from './peatstack.js';
import { KINDLE_BEETLE_ATTACKS } from './kindle_beetle.js';
// (draft, 29 Nov 2026) The ember lands' scorched ones' own attacks.
import { SCORCHED_ATTACKS } from './scorched.js';
// (draft, 29 Nov 2026) The Glass Hollow's own: the tektite and the cullet.
import { TEKTITE_ATTACKS } from './tektite.js';
import { CULLET_ATTACKS } from './cullet.js';
// (draft, 29 Nov 2026) The Glass Hollow's Fulgurite and Glasswing.
import { GLASS_FOES_ATTACKS } from './glassfoes.js';

// Chapter 6's Ash Road: every monster's attacks there, in one place, so the
// list in index.js only needs the one line.
export const ASHROAD_ATTACKS = {
  ...ASHLING_ATTACKS,
  ...SOOT_GULL_ATTACKS,
  ...CHARCUR_ATTACKS,
  ...MILESTONE_ATTACKS,
  ...THE_LUM_ATTACKS,
  ...HEATH_HART_ATTACKS,
  ...FURZEPIG_ATTACKS,
  ...CINDER_ADDER_ATTACKS,
  ...PEATSTACK_ATTACKS,
  ...KINDLE_BEETLE_ATTACKS,
  ...SCORCHED_ATTACKS,
  ...TEKTITE_ATTACKS,
  ...CULLET_ATTACKS,
  ...GLASS_FOES_ATTACKS,
};
