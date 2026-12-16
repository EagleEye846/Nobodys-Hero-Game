// Chapter 7 skills, wave 2 (draft, 6 Dec 2026): Bramble's page (MEMBER_SKILL_BRANCHES.bramble).
// skills.js merges every row here into its branch (growBranch), so this file can grow without touching
// skills.js. Plan: notes/docs/skills-ch7-wave2.md.
//
// A row is an ordinary skill row plus `branch`, the name of the branch it goes on (HATCHET, LUNGS, SCAMP, CHILL, ASH, BARK):
//   { branch: 'HATCHET', id: 'bram_sliver', name: 'Sliver', cost: 2, requires: 'dojo_lesson', effect: { chopSliver: 0.1 } }
// `chapter` is 7 when left out. Rows are appended after the branch's own, sorted by their `requires` flag in
// story order (SKILL_FLAG_ORDER in skills.js); sharpenings (`sharpen`) go after everything else in the branch;
// side stars (`side: true, needsSkill`) sit straight after the star they hang off. Order inside a flag is kept.
// Every row needs its description in the text file named on its section.
//
// Each section belongs to one builder, so several can work at once without editing the same lines.
// (7 Dec 2026) BARK is written whole in skills7/branches.js now (its rows from here moved there): add BARK rows there.

// ----- TRICKS (chunk B): battle tricks and riders on old spells. Text: text/skills/ch7_tricks.txt -----
export const BRAMBLE7_TRICKS = [
  // Riders on his spells (old and new) and a few situations. His "hits harder when..." edges go through allyEdge
  // (tricks.js) and stop at ALLY_EDGE_CAP with his others (edgeCap.js), so he never passes the hero.
  // Riders on chapter 7's new spells (WEDGE, DROP IN, MUD PIE, BEAR HUG...) are read by those spells' own code
  // (spells7.js, boxHelpers.js) with memberSkillBonus('bramble', <key>).
  { branch: 'HATCHET', id: 'bram_sliver', name: 'Sliver', cost: 2, requires: 'dojo_lesson', effect: { chopSliver: 0.1 } },
  { branch: 'SCAMP', id: 'bram_peekaboo', name: 'Peekaboo', cost: 2, requires: 'dojo_lesson', effect: { sneakShove: 0.1 } },
  { branch: 'CHILL', id: 'bram_payback', name: 'Payback', cost: 2, requires: 'dojo_lesson', effect: { guardThenStrike: 0.3 } },
  { branch: 'SCAMP', id: 'bram_bounce_shot', name: 'Bounce Shot', cost: 1, requires: 'dojo_lesson', effect: { slingBounce: 1 } },
  { branch: 'HATCHET', id: 'bram_biggest_tree', name: 'Biggest Tree', cost: 2, requires: 'bell_rung', effect: { timberBig: 0.4 } },
  { branch: 'HATCHET', id: 'bram_notch_two', name: 'Notch Two', cost: 2, requires: 'bell_rung', effect: { notchTwo: 1 } },
  { branch: 'HATCHET', id: 'bram_bigger', name: 'Bigger They Are', cost: 3, requires: 'bell_rung', effect: { bigFoe: 0.25 } },
  { branch: 'CHILL', id: 'bram_belly_flop', name: 'Belly Flop', cost: 2, requires: 'festival_rite', effect: { cannonSoak: 1 } },
  { branch: 'HATCHET', id: 'bram_grain', name: 'With the Grain', cost: 2, requires: 'festival_rite', effect: { splitFinisher: 0.35 } },
  { branch: 'SCAMP', id: 'bram_big_stash', name: 'Big Stash', cost: 2, requires: 'festival_rite', effect: { stashMax: 2 } },
  { branch: 'HATCHET', id: 'bram_thin_end', name: 'Thin End', cost: 2, requires: 'festival_rite', effect: { wedgeStart: 0.2 } },
  { branch: 'SCAMP', id: 'bram_hard_toes', name: 'Hard Toes', cost: 1, requires: 'festival_rite', effect: { toeHalf: 1 } },
  { branch: 'SCAMP', id: 'bram_mud_eye', name: 'Mud in Your Eye', cost: 2, requires: 'festival_rite', effect: { mudAll: 1 } },
  { branch: 'CHILL', id: 'bram_hug_squeeze', name: 'Bear Squeeze', cost: 2, requires: 'pilgrims_pass', effect: { hugSqueeze: 0.5 } },
  { branch: 'CHILL', id: 'bram_double_dare', name: 'Double Dare', cost: 2, requires: 'pilgrims_pass', effect: { dareBonus: 0.5 } },
  { branch: 'SCAMP', id: 'bram_double_knot', name: 'Double Knot', cost: 2, requires: 'pilgrims_pass', effect: { laceTurns: 2 } },
];

// ----- SHARPEN (chunk B): sharpenings of old spells. Text: text/skills/ch7_tricks.txt -----
export const BRAMBLE7_SHARPEN = [
];

// ----- SPELLS (chunk C): new spells (`spell` for the hero, `command` for a friend). Text: text/skills/ch7_spells.txt -----
export const BRAMBLE7_SPELLS = [
  { branch: 'SCAMP', id: 'bram_squirrel', name: 'Squirrel Away', cost: 3, requires: 'dojo_lesson', effect: { command: 'squirrel_away' } },
  { branch: 'SCAMP', id: 'bram_rainy_day', name: 'Rainy Day', cost: 4, requires: 'dojo_lesson', effect: { command: 'rainy_day' } },
  { branch: 'SCAMP', id: 'bram_pea_shooter', name: 'Pea Shooter', cost: 3, requires: 'dojo_lesson', effect: { command: 'pea_shooter' } },
  { branch: 'HATCHET', id: 'bram_drive_in', name: 'Drive It In', cost: 4, requires: 'bell_rung', effect: { command: 'drive_it_in' } },
  { branch: 'SCAMP', id: 'bram_mud_pie', name: 'Mud Pie', cost: 3, requires: 'bell_rung', effect: { command: 'mud_pie' } },
  { branch: 'SCAMP', id: 'bram_bootlaces', name: 'Bootlaces', cost: 4, requires: 'festival_rite', effect: { command: 'bootlaces' } },
  { branch: 'CHILL', id: 'bram_dare', name: 'I Dare You', cost: 4, requires: 'festival_rite', effect: { command: 'i_dare_you' } },
  { branch: 'HATCHET', id: 'bram_sawdust', name: 'Sawdust', cost: 4, requires: 'festival_rite', effect: { command: 'sawdust' } },
  { branch: 'SCAMP', id: 'bram_stubbed_toe', name: 'Stubbed Toe', cost: 3, requires: 'festival_rite', effect: { command: 'stubbed_toe' } },
  { branch: 'CHILL', id: 'bram_bear_hug', name: 'Bear Hug', cost: 4, requires: 'pilgrims_pass', effect: { command: 'bear_hug' } },
  { branch: 'ASH', id: 'bram_stone_shoe', name: 'Stone in the Shoe', cost: 3, requires: 'pilgrims_pass', effect: { command: 'stone_in_shoe' } },
  { branch: 'HATCHET', id: 'bram_to_core', name: 'To the Core', cost: 5, requires: 'pilgrims_pass', effect: { command: 'to_the_core' } },
  { branch: 'ASH', id: 'bram_avalanche', name: 'Avalanche', cost: 5, requires: 'pilgrims_pass', effect: { command: 'avalanche' } },
];

// ----- FIELD (chunk D): field moves. Text: text/skills/ch7_field.txt -----
// (draft, 6 Dec 2026) Each one's engine reads its key (skillBonus): climbSpeed / crownWalk / shakeSpread /
// treeSpot / climbPoles / snowStep treeClimb.js (crowns, poles and snow trees opt-in in a room's data),
// brambleKnocks paddySteps.js (a knocker's `duet`), steerSpeed player.js, frostDig digging.js (`hard` ash/snow).
export const BRAMBLE7_FIELD = [
  { branch: 'SCAMP', id: 'bram_knock_together', name: 'Knock Together', cost: 2, requires: 'dojo_lesson', effect: { brambleKnocks: 1 } },
  { branch: 'SCAMP', id: 'bram_gate_runner', name: 'Gate Runner', cost: 2, requires: 'small_gates', effect: { steerSpeed: 0.3 } },
  { branch: 'ASH', id: 'bram_frozen_ground', name: 'Frozen Ground', cost: 2, requires: 'pilgrims_pass', effect: { frostDig: 1 } },
];
// WAITING for their engines (not in the tree yet: put each in the list above when its engine is built, with its
// text in ch7_field.txt). The plan's rows (notes/docs/skills-ch7-wave2.md), with notes:
//   { branch: 'SCAMP', id: 'bram_pebble_toss', name: 'Pebble Toss', cost: 3, requires: 'festival_rite', effect: { pebble: 1 } },
//       `target` props across a gap (festival stalls, Castle Keep): built with those rooms.
//   { branch: 'SCAMP', id: 'bram_slope_roll', name: 'Slope Roll', cost: 1, requires: 'pilgrims_pass', effect: { slopeRoll: 1 } },
//       marked grass and snow slopes on the mountain.
//   { branch: 'LUNGS', id: 'bram_rattle_ice', name: 'Rattle the Ice', cost: 2, requires: 'pilgrims_pass', effect: { hollerIcicles: 1 } },
//       a field HOLLER and `icicle` props: the frozen falls / Upper Gates.
