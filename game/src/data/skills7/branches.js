// Chapter 7's three new branches, whole (draft, 7 Dec 2026): the hero's BLOOM, Ves's FLUTTER and Bramble's BARK.
// Patrick: "bloom, flutter, and bark are way too small" (9, 16 and 15 stars against 30-81 in the old branches).
// Each is now one chain here, in the order it's learnt, and skills.js uses these lists as the branches' own rows:
//   - the first wave's rows (the dojo montages), as they were;
//   - wave 2's rows for these branches, moved out of skills7/hero.js, ves.js and bramble.js;
//   - chapter 7 rows that belong to the branch's idea, moved out of the old branches (ids unchanged, so a skill
//     already learnt stays learnt; each keeps its `requires`);
//   - new rows (marked "new" below), every one on an effect key the battle or field code already reads.
// Order: the montage's own stars first as they were, then by story flag (SKILL_FLAG_ORDER in skills.js) and cost,
// a rider straight after the star it adds to. Log: notes/docs/skills-branches-grow-2026-12-07.md.
// Descriptions: text/skills/skills.txt (first wave and moved wave-1 rows), ch7_tricks.txt / ch7_spells.txt /
// ch7_field.txt (wave 2 and the new rows).

// BLOOM: things that take their time, spring, and the sword in flower. Hidden until 'dojo_bloom' (skills.js).
export const BLOOM_SKILLS = [
  { id: 'bloom_late', name: 'Late Bloom', cost: 2, chapter: 7, effect: { spell: 'late_bloom' } },
  { id: 'bloom_early_riser', name: 'Early Riser', cost: 4, chapter: 7, effect: { openingBlow: 0.5 } },
  { id: 'april_shower', name: 'April Shower', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { spell: 'april_shower' } }, // from SPIRIT
  { id: 'bloom_wait', name: 'Wait for It', cost: 1, chapter: 7, effect: { strikeTolerance: 0.08 } }, // new
  { id: 'bloom_rising_sap', name: 'Rising Sap', cost: 4, chapter: 7, effect: { spell: 'rising_sap' } },
  { id: 'long_practice', name: 'Long Practice', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { fightPower: 0.25 } }, // from VALOR
  { id: 'bloom_slow_steady', name: 'Slow and Steady', cost: 6, chapter: 7, effect: { groove: 0.08 } },
  { id: 'bloom_settle_in', name: 'Settle In', cost: 2, chapter: 7, effect: { groove: 0.04 } }, // new
  { id: 'bloom_spring_step', name: 'Spring in Your Step', cost: 1, chapter: 7, effect: { runSpeed: 0.1 } }, // new
  { id: 'warm_welcome', name: 'Warm Welcome', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { spell: 'warm_welcome' } }, // from GRACE
  { id: 'bloom_rise_shine', name: 'Rise and Shine', cost: 4, chapter: 7, effect: { spell: 'rise_and_shine' } },
  { id: 'bloom_hang_in', name: 'Hang In There', cost: 2, chapter: 7, effect: { cornered: 0.15 } }, // new
  { id: 'fresh_legs', name: 'Fresh Legs', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { walkHeal: 2 } }, // from STRIDE
  { id: 'bloom_out_about', name: 'Out and About', cost: 1, chapter: 7, effect: { walkHeal: 1 } }, // new
  { id: 'bloom_green_fingers', name: 'Green Fingers', cost: 2, chapter: 7, effect: { spellPower: 0.1 } }, // new
  { id: 'bloom_bumper', name: 'Bumper Crop', cost: 2, chapter: 7, effect: { spellLuck: 0.25 } }, // new (not more first-FIGHT edge: it filled the shared cap and cost On a Roll its room)
  { id: 'bloom_higher', name: 'Higher and Higher', cost: 1, chapter: 7, effect: { swingPower: 0.25 } }, // new
  { id: 'bloom_spring_fever', name: 'Spring Fever', cost: 6, chapter: 7, effect: { spell: 'spring_fever' } },
  { id: 'bloom_second', name: 'Second Bloom', cost: 3, chapter: 7, requires: 'bell_rung', effect: { rebloom: 0.5 } },
  { id: 'bloom_bide', name: 'Bide Your Time', cost: 2, chapter: 7, requires: 'bell_rung', effect: { rebloom: 0.25 } }, // new
  { id: 'prickly', name: 'Prickly', cost: 3, chapter: 7, requires: 'bell_rung', effect: { thorns: 0.1 } }, // from RESOLVE
  { id: 'bloom_bristly', name: 'Bristly', cost: 1, chapter: 7, requires: 'bell_rung', effect: { thorns: 0.05 } }, // new
  { id: 'bloom_lengthening', name: 'Lengthening Days', cost: 3, chapter: 7, requires: 'festival_rite', effect: { season: 0.03 } },
  { id: 'bloom_long_afternoon', name: 'Long Afternoon', cost: 1, chapter: 7, requires: 'festival_rite', effect: { season: 0.02 } }, // new
  { id: 'bloom_deep_roots', name: 'Deep Roots', cost: 2, chapter: 7, requires: 'festival_rite', effect: { sapTurns: 1 } },
  { id: 'high_noon', name: 'High Noon', cost: 4, chapter: 7, requires: 'festival_rite', effect: { spell: 'high_noon' } }, // from ARCANA
  { id: 'repertoire', name: 'Repertoire', cost: 4, chapter: 7, requires: 'festival_rite', effect: { spell: 'repertoire' } }, // from GRACE
  { id: 'bloom_back_forth', name: 'Back and Forth', cost: 2, chapter: 7, requires: 'festival_rite', effect: { alternate: 0.1 } }, // new
  { id: 'bloom_spread_out', name: 'Spread Out', cost: 2, chapter: 7, requires: 'festival_rite', effect: { splash: 0.1 } }, // new
  { id: 'meltwater', name: 'Meltwater', cost: 3, chapter: 7, requires: 'pilgrims_pass', effect: { spell: 'meltwater' } }, // from SPIRIT
  { id: 'on_a_roll', name: 'On a Roll', cost: 3, chapter: 7, requires: 'pilgrims_pass', effect: { perfectRun: 0.05 } }, // from VALOR
  { id: 'bloom_full_swing', name: 'In Full Swing', cost: 2, chapter: 7, requires: 'pilgrims_pass', effect: { perfectRun: 0.03 } }, // new
  { id: 'used_to_it', name: 'Getting Used to It', cost: 3, chapter: 7, requires: 'pilgrims_pass', effect: { toughen: 1 } }, // from RESOLVE
  { id: 'bloom_grin_bear', name: 'Grin and Bear It', cost: 1, chapter: 7, requires: 'pilgrims_pass', effect: { toughen: 1 } }, // new
  { id: 'dig_in', name: 'Dig In', cost: 2, chapter: 7, requires: 'pilgrims_pass', effect: { dugIn: 2 } }, // from RESOLVE
  { id: 'bloom_rooted', name: 'Rooted', cost: 1, chapter: 7, requires: 'pilgrims_pass', effect: { dugIn: 2 } }, // new
];

// FLUTTER: Ves's petals, gliding, and the umbrella in the wind. Hidden until 'dojo_flutter' (skills.js).
export const FLUTTER_SKILLS = [
  { id: 'ves_flutter_pressed', name: 'Pressed Petal', cost: 4, chapter: 7, effect: { command: 'pressed_petal' } },
  { id: 'ves_flutter_featherweight', name: 'Featherweight', cost: 4, chapter: 7, effect: { allyStrike: 16 } },
  { id: 'ves_flutter_scrapbook', name: 'Scrapbook', cost: 4, chapter: 7, effect: { pressBonus: 0.25 } },
  { id: 'ves_flutter_thick_book', name: 'Thick Book', cost: 2, chapter: 7, effect: { pressBonus: 0.25 } }, // new
  { id: 'ves_flutter_gust', name: 'One More Gust', cost: 8, chapter: 7, effect: { command: 'one_more_gust' } },
  { id: 'ves_flutter_poise', name: 'Poise', cost: 4, chapter: 7, effect: { allyMagic: 0.05 } },
  { id: 'ves_flutter_and_another', name: 'And Another', cost: 4, chapter: 7, effect: { againBonus: 0.05 } },
  { id: 'ves_flutter_keep_it_up', name: 'Keep It Up', cost: 2, chapter: 7, effect: { againBonus: 0.05 } }, // new
  { id: 'ves_two_petals', name: 'Two Petals', cost: 2, chapter: 7, requires: 'dojo_lesson', effect: { pressTwice: 0.5 } },
  { id: 'ves_flutter_twice_pressed', name: 'Twice Pressed', cost: 2, chapter: 7, effect: { pressTwice: 0.25 } }, // new
  { id: 'ves_herbarium', name: 'Herbarium', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { command: 'herbarium' } },
  { id: 'ves_wind_reader', name: 'Wind Reader', cost: 1, chapter: 7, requires: 'dojo_lesson', effect: { gustWarning: 1 } },
  { id: 'ves_flutter_eyes_up', name: 'Eyes Up', cost: 1, chapter: 7, effect: { gustWarning: 0.5 } }, // new
  { id: 'ves_flutter_thin_slice', name: 'Thin Slice', cost: 3, chapter: 7, effect: { allyStrike: 16 } }, // new
  { id: 'ves_flutter_untouched', name: 'Untouched', cost: 2, chapter: 7, effect: { allyFresh: 0.1 } }, // new
  { id: 'ves_flutter_first_thing', name: 'First Thing', cost: 2, chapter: 7, effect: { allyOpening: 0.2 } }, // new
  { id: 'ves_flutter_soothing', name: 'Soothing', cost: 2, chapter: 7, effect: { allyHeal: 8 } }, // new
  { id: 'ves_flutter_fold_flick', name: 'Fold and Flick', cost: 2, chapter: 7, effect: { guardThenStrike: 0.15 } }, // new
  { id: 'ves_flutter_brace_up', name: 'Brace Up', cost: 2, chapter: 7, effect: { shelterDef: 1 } }, // new
  { id: 'ves_flutter_delicate', name: 'Delicate', cost: 3, chapter: 7, effect: { allyMagic: 0.05 } }, // new
  { id: 'ves_petal_trail', name: 'Petal Trail', cost: 2, chapter: 7, requires: 'bell_rung', effect: { pressSpread: 0.5 } },
  { id: 'ves_flutter_carried_off', name: 'Carried Off', cost: 2, chapter: 7, requires: 'bell_rung', effect: { pressSpread: 0.25 } }, // new
  { id: 'ves_no_fold', name: 'No Need to Fold', cost: 2, chapter: 7, requires: 'bell_rung', effect: { glideChain: 1 } },
  { id: 'ves_glide_steer', name: 'Glide Steer', cost: 2, chapter: 7, requires: 'bell_rung', effect: { glideSteer: 1 } },
  { id: 'ves_flutter_not_a_breath', name: 'Not a Breath', cost: 2, chapter: 7, requires: 'bell_rung', effect: { quietTurn: 0.1 } }, // new
  { id: 'ves_flutter_in_his_wake', name: 'In His Wake', cost: 2, chapter: 7, requires: 'bell_rung', effect: { followHero: 0.1 } }, // new
  { id: 'ves_flutter_last_one_up', name: 'Last One Up', cost: 2, chapter: 7, requires: 'bell_rung', effect: { allyAlone: 0.25 } }, // new
  { id: 'ves_safety_net', name: 'Safety Net', cost: 2, chapter: 7, requires: 'first_ride', effect: { flightSave: 1 } },
  { id: 'ves_veil', name: 'Blossom Veil', cost: 4, chapter: 7, requires: 'festival_rite', effect: { command: 'blossom_veil' } },
  { id: 'ves_far_glide', name: 'Far Glide', cost: 2, chapter: 7, requires: 'festival_rite', effect: { farGlide: 1 } },
  { id: 'ves_flutter_mix_it_up', name: 'Mix It Up', cost: 2, chapter: 7, requires: 'festival_rite', effect: { allyVariety: 0.1 } }, // new
  { id: 'ves_flutter_wet_weather', name: 'Wet Weather', cost: 2, chapter: 7, requires: 'festival_rite', effect: { rainEdge: 0.1 } }, // new
  { id: 'ves_flutter_edgeways', name: 'Edgeways', cost: 3, chapter: 7, requires: 'festival_rite', effect: { allyStrike: 14 } }, // new
  { id: 'ves_fuller_veil', name: 'Fuller Veil', cost: 2, chapter: 7, requires: 'pilgrims_pass', effect: { veilPatches: 1 } },
  { id: 'ves_feather_landing', name: 'Feather Landing', cost: 2, chapter: 7, requires: 'pilgrims_pass', effect: { glideSoft: 1 } },
  { id: 'ves_flutter_light_steps', name: 'Light Steps', cost: 1, chapter: 7, requires: 'pilgrims_pass', effect: { crumbleDelay: 0.5 } }, // new
  { id: 'ves_geyser_steer', name: 'Geyser Steer', cost: 2, chapter: 7, requires: 'gorge_wind', effect: { geyserSteer: 1 } }, // from GALE
];

// BARK: Bramble's tree climbing, shaking, wood, and being tough as an old tree. Hidden until 'dojo_bark' (skills.js).
export const BARK_SKILLS = [
  { id: 'bram_bark_spit', name: 'Spit on Hands', cost: 4, chapter: 7, effect: { command: 'spit_on_hands' } },
  { id: 'bram_bark_fingers', name: 'Strong Fingers', cost: 4, chapter: 7, effect: { allyFight: 0.1 } },
  { id: 'bram_bark_shake', name: 'Shake the Tree', cost: 6, chapter: 7, effect: { command: 'shake_tree' } },
  { id: 'bram_bark_limb', name: 'Out on a Limb', cost: 4, chapter: 7, effect: { allyFight: 0.25, allyReckless: 0.2 } },
  { id: 'bram_bark_top', name: 'Top Branch', cost: 4, chapter: 7, effect: { allyStrike: 16 } },
  { id: 'bram_bark_gnarled', name: 'Gnarled', cost: 3, chapter: 7, effect: { allyStrike: 16 } }, // new
  { id: 'bram_never_dud', name: 'Never a Dud', cost: 2, chapter: 7, requires: 'dojo_lesson', effect: { shakesMin: 1 } },
  { id: 'bram_copycat', name: 'Copycat', cost: 2, chapter: 7, requires: 'dojo_lesson', effect: { copyHero: 0.15 } },
  { id: 'bram_bark_monkey_see', name: 'Monkey See', cost: 2, chapter: 7, effect: { copyHero: 0.1 } }, // new
  { id: 'bram_quick_climber', name: 'Quick Climber', cost: 2, chapter: 7, requires: 'dojo_lesson', effect: { climbSpeed: 0.5 } },
  { id: 'bram_bark_scramble', name: 'Scramble', cost: 1, chapter: 7, effect: { climbSpeed: 0.25 } }, // new
  { id: 'bram_bark_up_a_tree', name: 'Up a Tree', cost: 2, chapter: 7, effect: { sneak: 0.1 } }, // new
  { id: 'bram_bark_woodchips', name: 'Woodchips', cost: 1, chapter: 7, effect: { chopSliver: 0.05 } }, // new
  { id: 'bram_bark_hit_back', name: 'Hit Back', cost: 2, chapter: 7, effect: { guardThenStrike: 0.15 } }, // new
  { id: 'bram_bark_leave_them', name: 'Leave Them Be', cost: 2, chapter: 7, effect: { protective: 0.15 } }, // new
  { id: 'bram_bark_dead_weight', name: 'Dead Weight', cost: 2, chapter: 7, effect: { allyMagic: 0.05 } }, // new
  { id: 'bram_crown_walk', name: 'Crown Walk', cost: 3, chapter: 7, requires: 'tw_crowns', effect: { crownWalk: 1 } },
  { id: 'bram_both_hands', name: 'Both Hands', cost: 3, chapter: 7, requires: 'bell_rung', effect: { windUpTwice: 1 } },
  { id: 'bram_did_you_see', name: 'Did You See That?', cost: 2, chapter: 7, requires: 'bell_rung', effect: { perfectNext: 0.3 } },
  { id: 'bram_bark_watch_this', name: 'Watch This', cost: 2, chapter: 7, requires: 'bell_rung', effect: { perfectNext: 0.15 } }, // new
  { id: 'bram_drop_in', name: 'Drop In', cost: 4, chapter: 7, requires: 'bell_rung', effect: { command: 'drop_in' } },
  { id: 'bram_good_stick', name: 'Good Stick', cost: 4, chapter: 7, requires: 'bell_rung', effect: { command: 'good_stick' } }, // from HATCHET
  { id: 'bram_bark_mighty_oak', name: 'Mighty Oak', cost: 2, chapter: 7, requires: 'bell_rung', effect: { timberBig: 0.2 } }, // new
  { id: 'bram_whole_grove', name: 'Whole Grove', cost: 2, chapter: 7, requires: 'bell_rung', effect: { shakeSpread: 3 } },
  { id: 'bram_bark_root_branch', name: 'Root and Branch', cost: 1, chapter: 7, requires: 'bell_rung', effect: { shakeSpread: 2 } }, // new
  { id: 'bram_treetop_watch', name: 'Treetop Watch', cost: 2, chapter: 7, requires: 'bell_rung', effect: { treeSpot: 10 } },
  { id: 'bram_bark_long_look', name: 'Long Look', cost: 1, chapter: 7, requires: 'bell_rung', effect: { treeSpot: 5 } }, // new
  { id: 'bram_shin_poles', name: 'Shin Up Poles', cost: 2, chapter: 7, requires: 'moat_lesson', effect: { climbPoles: 1 } },
  { id: 'bram_from_height', name: 'From a Height', cost: 2, chapter: 7, requires: 'festival_rite', effect: { dropSplash: 0.3 } },
  { id: 'bram_bark_big_drop', name: 'Big Drop', cost: 2, chapter: 7, requires: 'festival_rite', effect: { dropSplash: 0.15 } }, // new
  { id: 'bram_log_wall', name: 'Log Wall', cost: 4, chapter: 7, requires: 'festival_rite', effect: { command: 'log_wall' } }, // from HATCHET
  { id: 'bram_bark_tight_fit', name: 'Tight Fit', cost: 1, chapter: 7, requires: 'festival_rite', effect: { wedgeStart: 0.1 } }, // new
  { id: 'bram_bark_full_cheeks', name: 'Full Cheeks', cost: 1, chapter: 7, requires: 'festival_rite', effect: { stashMax: 1 } }, // new
  { id: 'bram_bark_seasoned', name: 'Seasoned', cost: 3, chapter: 7, requires: 'festival_rite', effect: { allyStrike: 16 } }, // new
  { id: 'bram_stacked', name: 'Stacked High', cost: 2, chapter: 7, requires: 'pilgrims_pass', effect: { logWalls: 1 } }, // from HATCHET
  { id: 'bram_thick_head', name: 'Thick Head', cost: 2, chapter: 7, requires: 'pilgrims_pass', effect: { afflictShort: 1 } }, // from CHILL
  { id: 'bram_bark_tough_nut', name: 'Tough Nut', cost: 1, chapter: 7, requires: 'pilgrims_pass', effect: { afflictShort: 0.5 } }, // new
  { id: 'bram_bark_tree_hugger', name: 'Tree Hugger', cost: 2, chapter: 7, requires: 'pilgrims_pass', effect: { hugSqueeze: 0.25 } }, // new
  { id: 'bram_snow_heap', name: 'Snow Heap', cost: 2, chapter: 7, requires: 'pilgrims_pass', effect: { snowStep: 1 } },
];
