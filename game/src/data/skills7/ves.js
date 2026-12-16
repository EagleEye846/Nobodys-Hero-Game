// Chapter 7 skills, wave 2 (draft, 6 Dec 2026): Ves's page (MEMBER_SKILL_BRANCHES.vesper).
// skills.js merges every row here into its branch (growBranch), so this file can grow without touching
// skills.js. Plan: notes/docs/skills-ch7-wave2.md.
//
// A row is an ordinary skill row plus `branch`, the name of the branch it goes on (UMBRELLA, GALE, HEARTH, TEMPEST, BREEZE, HAZE, FLUTTER):
//   { branch: 'UMBRELLA', id: 'ves_room_two', name: 'Room for Two', cost: 3, requires: 'dojo_lesson', effect: { shelterBoth: 1 } }
// `chapter` is 7 when left out. Rows are appended after the branch's own, sorted by their `requires` flag in
// story order (SKILL_FLAG_ORDER in skills.js); sharpenings (`sharpen`) go after everything else in the branch;
// side stars (`side: true, needsSkill`) sit straight after the star they hang off. Order inside a flag is kept.
// Every row needs its description in the text file named on its section.
//
// Each section belongs to one builder, so several can work at once without editing the same lines.
// (7 Dec 2026) FLUTTER is written whole in skills7/branches.js now (its rows from here moved there): add FLUTTER rows there.

// ----- TRICKS (chunk B): battle tricks and riders on old spells. Text: text/skills/ch7_tricks.txt -----
export const VES7_TRICKS = [
  // Riders on her spells (old and new) and tricks that only work in a situation. Her "hits harder when..." edges
  // go through allyEdge (tricks.js) and stop at ALLY_EDGE_CAP with every other edge of hers (edgeCap.js).
  // Riders on chapter 7's new spells (THUNDER EGG, the weathers, FROST FLOWER...) are read by those spells' own
  // code (weather.js, spells7.js, boxHelpers.js) with memberSkillBonus('vesper', <key>).
  { branch: 'UMBRELLA', id: 'ves_room_two', name: 'Room for Two', cost: 3, requires: 'dojo_lesson', effect: { shelterEdge: 0.2 } },
  { branch: 'UMBRELLA', id: 'ves_not_scratch', name: 'Not a Scratch', cost: 2, requires: 'dojo_lesson', effect: { allyFresh: 0.2 } },
  { branch: 'UMBRELLA', id: 'ves_open_shut', name: 'Open and Shut', cost: 2, requires: 'dojo_lesson', effect: { guardThenStrike: 0.25 } },
  { branch: 'UMBRELLA', id: 'ves_ferrule_jab', name: 'Ferrule Jab', cost: 2, requires: 'dojo_lesson', effect: { allyFightShove: 0.1 } },
  { branch: 'UMBRELLA', id: 'ves_spin_again', name: 'Spin Again', cost: 2, requires: 'bell_rung', effect: { riposteTwice: 1 } },
  { branch: 'TEMPEST', id: 'ves_arc_over', name: 'Arc Over', cost: 2, requires: 'bell_rung', effect: { chargeJump: 0.5 } },
  { branch: 'UMBRELLA', id: 'ves_cold_stare', name: 'Cold Stare', cost: 2, requires: 'bell_rung', effect: { shoulderExpose: 0.2 } },
  { branch: 'HEARTH', id: 'ves_on_my_own', name: 'On My Own', cost: 2, requires: 'bell_rung', effect: { allyAlone: 0.5 } },
  { branch: 'TEMPEST', id: 'ves_all_quiet', name: 'All Quiet', cost: 2, requires: 'bell_rung', effect: { quietTurn: 0.2 } },
  { branch: 'GALE', id: 'ves_right_behind', name: 'Right Behind You', cost: 2, requires: 'bell_rung', effect: { followHero: 0.15 } },
  { branch: 'GALE', id: 'ves_cuts_deep', name: 'Cuts Deep', cost: 2, requires: 'festival_rite', effect: { knifeDefPierce: 0.5 } },
  { branch: 'TEMPEST', id: 'ves_afterstrike', name: 'Afterstrike', cost: 2, requires: 'festival_rite', effect: { lightningFork: 0.3 } },
  { branch: 'TEMPEST', id: 'ves_long_fuse', name: 'Long Fuse', cost: 2, requires: 'festival_rite', effect: { fuse: 1 } },
  { branch: 'TEMPEST', id: 'ves_weather_hand', name: 'Weather Hand', cost: 3, requires: 'festival_rite', effect: { weatherTurns: 1 } },
  { branch: 'TEMPEST', id: 'ves_called_shot', name: 'Called Shot', cost: 2, requires: 'festival_rite', effect: { stormAim: 1 } },
  { branch: 'GALE', id: 'ves_never_twice', name: 'Never the Same Twice', cost: 3, requires: 'festival_rite', effect: { allyVariety: 0.15 } },
  { branch: 'HAZE', id: 'ves_forecast', name: 'Forecast', cost: 3, requires: 'festival_rite', effect: { firstTea: 1 } },
  { branch: 'BREEZE', id: 'ves_puddles', name: 'Mind the Puddles', cost: 2, requires: 'festival_rite', effect: { soakAll: 0.15 } },
  { branch: 'TEMPEST', id: 'ves_in_element', name: 'In Her Element', cost: 2, requires: 'festival_rite', effect: { rainEdge: 0.15 } },
  { branch: 'GALE', id: 'ves_hard_frost', name: 'Hard Frost', cost: 2, requires: 'pilgrims_pass', effect: { frostTurns: 2 } },
  { branch: 'GALE', id: 'ves_deep_freeze', name: 'Deep Freeze', cost: 2, requires: 'pilgrims_pass', effect: { snapSeconds: 0.5 } },
  { branch: 'UMBRELLA', id: 'ves_backup_brolly', name: 'Backup Brolly', cost: 2, requires: 'pilgrims_pass', effect: { spareBrolly: 1 } },
  { branch: 'BREEZE', id: 'ves_put_off', name: 'Put It Off', cost: 2, requires: 'pilgrims_pass', effect: { rainCheckEase: 0.15 } },
  { branch: 'BREEZE', id: 'ves_colour_chaser', name: 'Colour Chaser', cost: 2, requires: 'pilgrims_pass', effect: { rainbowAim: 1 } },
  { branch: 'TEMPEST', id: 'ves_grounded', name: 'Grounded', cost: 2, requires: 'pilgrims_pass', effect: { rodCap: 6 } },
  { branch: 'HEARTH', id: 'ves_unbothered', name: 'Unbothered', cost: 3, requires: 'pilgrims_pass', effect: { allyNoAfflict: 1 } },
  { branch: 'HEARTH', id: 'ves_left_behind', name: 'Left Behind', cost: 2, requires: 'pilgrims_pass', effect: { downGuard: 1 } },
  { branch: 'TEMPEST', id: 'ves_weather_permitting', name: 'Weather Permitting', cost: 3, requires: 'pilgrims_pass', effect: { openingWeather: 2 } },
];

// ----- SHARPEN (chunk B): sharpenings of old spells. Text: text/skills/ch7_tricks.txt -----
export const VES7_SHARPEN = [
];

// ----- SPELLS (chunk C): new spells (`spell` for the hero, `command` for a friend). Text: text/skills/ch7_spells.txt -----
export const VES7_SPELLS = [
  { branch: 'UMBRELLA', id: 'ves_toss', name: 'Umbrella Toss', cost: 4, requires: 'dojo_lesson', effect: { command: 'umbrella_toss' } },
  { branch: 'UMBRELLA', id: 'ves_cold_shoulder', name: 'Cold Shoulder', cost: 4, requires: 'dojo_lesson', effect: { command: 'cold_shoulder' } },
  { branch: 'TEMPEST', id: 'ves_soft_rain', name: 'Soft Rain', cost: 4, requires: 'bell_rung', effect: { command: 'soft_rain' } },
  { branch: 'TEMPEST', id: 'ves_snowfall', name: 'Snowfall', cost: 4, requires: 'bell_rung', effect: { command: 'snowfall' } },
  { branch: 'TEMPEST', id: 'ves_thundery', name: 'Thundery', cost: 4, requires: 'bell_rung', effect: { command: 'thundery' } },
  { branch: 'BREEZE', id: 'ves_weather_break', name: 'Break in the Weather', cost: 4, requires: 'bell_rung', effect: { command: 'weather_break' } },
  { branch: 'HAZE', id: 'ves_tea_leaves', name: 'Tea Leaves', cost: 4, requires: 'bell_rung', effect: { command: 'tea_leaves' } },
  { branch: 'TEMPEST', id: 'ves_thunder_egg', name: 'Thunder Egg', cost: 4, requires: 'bell_rung', effect: { command: 'thunder_egg' } },
  { branch: 'BREEZE', id: 'ves_rain_check', name: 'Rain Check', cost: 5, requires: 'festival_rite', effect: { command: 'rain_check' } },
  { branch: 'BREEZE', id: 'ves_seven_colours', name: 'Seven Colours', cost: 4, requires: 'festival_rite', effect: { command: 'seven_colours' } },
  { branch: 'HAZE', id: 'ves_curtain', name: 'Curtain of Rain', cost: 4, requires: 'festival_rite', effect: { command: 'curtain_of_rain' } },
  { branch: 'TEMPEST', id: 'ves_draw_fire', name: 'Draw Fire', cost: 4, requires: 'festival_rite', effect: { command: 'draw_fire' } },
  { branch: 'HEARTH', id: 'ves_warming_pan', name: 'Warming Pan', cost: 4, requires: 'festival_rite', effect: { command: 'warming_pan' } },
  { branch: 'GALE', id: 'ves_sudden_frost', name: 'Sudden Frost', cost: 4, requires: 'pilgrims_pass', effect: { command: 'sudden_frost' } },
  { branch: 'GALE', id: 'ves_frost_flower', name: 'Frost Flower', cost: 4, requires: 'pilgrims_pass', effect: { command: 'frost_flower' } },
  { branch: 'GALE', id: 'ves_snow_globe', name: 'Snow Globe', cost: 4, requires: 'pilgrims_pass', effect: { command: 'snow_globe' } },
  { branch: 'UMBRELLA', id: 'ves_umbrella_stand', name: 'Umbrella Stand', cost: 4, requires: 'pilgrims_pass', effect: { command: 'umbrella_stand' } },
  { branch: 'TEMPEST', id: 'ves_cloudburst', name: 'Cloudburst', cost: 5, requires: 'pilgrims_pass', effect: { command: 'cloudburst' } },
];

// ----- FIELD (chunk D): field moves. Text: text/skills/ch7_field.txt -----
// (draft, 6 Dec 2026) Each one's engine reads its key (skillBonus): gustWarning petalWeather.js, glideChain /
// glideSteer / farGlide petalGlide.js (steer and far only where a glide has `side` / `farAny`), flightSave
// petalFlight.js, glideSoft crumble.js (snowy crumbling rooms), geyserSteer windGeyser.js (a geyser's `steerTo`).
export const VES7_FIELD = [
  // (7 Dec 2026) Her field moves all moved to the whole FLUTTER branch in skills7/branches.js.
];
// WAITING for their engines (not in the tree yet: put each in the list above when its engine is built, with its
// text in ch7_field.txt). The plan's rows (notes/docs/skills-ch7-wave2.md), with notes:
//   { branch: 'UMBRELLA', id: 'ves_fast_lines', name: 'Fast Lines', cost: 2, requires: 'moat_lesson', effect: { crookSpeed: 0.3 } },
//   { branch: 'UMBRELLA', id: 'ves_brake', name: 'Brake', cost: 2, requires: 'moat_lesson', effect: { lineStop: 1 } },
//   { branch: 'UMBRELLA', id: 'ves_eye_lines', name: 'Eye for Lines', cost: 1, requires: 'moat_lesson', effect: { lineGlow: 1 } },
//   { branch: 'UMBRELLA', id: 'ves_hook_down', name: 'Hook Down', cost: 2, requires: 'moat_lesson', effect: { crookReach: 1 } },
//       all four: the hook engine (the Moat, area 10). Brake's drop spots and Hook Down's `hooked` props opt-in.
//   { branch: 'UMBRELLA', id: 'ves_brolly_bridge', name: 'Brolly Bridge', cost: 2, requires: 'festival_rite', effect: { brollyBridge: 1 } },
//       opt-in one-tile gaps (Whitewall's canals): a small engine of its own, built with those rooms.
//   { branch: 'UMBRELLA', id: 'ves_sled', name: 'Umbrella Sled', cost: 2, requires: 'pilgrims_pass', effect: { sled: 1 } },
//       marked snow slopes on the mountain: built with the Gates.
