// Chapter 7 skills, wave 2 (draft, 6 Dec 2026): the hero's page (SKILL_BRANCHES).
// skills.js merges every row here into its branch (growBranch), so this file can grow without touching
// skills.js. Plan: notes/docs/skills-ch7-wave2.md.
//
// A row is an ordinary skill row plus `branch`, the name of the branch it goes on (VALOR, SPIRIT, RESOLVE, STRIDE, GRACE, ARCANA, TIDE, CINDER, BLOOM):
//   { branch: 'VALOR', id: 'parting_shot', name: 'Parting Shot', cost: 3, requires: 'dojo_lesson', effect: { lastSlash: 1 } }
// `chapter` is 7 when left out. Rows are appended after the branch's own, sorted by their `requires` flag in
// story order (SKILL_FLAG_ORDER in skills.js); sharpenings (`sharpen`) go after everything else in the branch;
// side stars (`side: true, needsSkill`) sit straight after the star they hang off. Order inside a flag is kept.
// Every row needs its description in the text file named on its section.
//
// Each section belongs to one builder, so several can work at once without editing the same lines.
// (7 Dec 2026) BLOOM is written whole in skills7/branches.js now (its rows from here moved there): add BLOOM rows there.

// ----- TRICKS (chunk B): battle tricks and riders on old spells. Text: text/skills/ch7_tricks.txt -----
export const HERO7_TRICKS = [
  // VALOR: FIGHT that pays off in a situation. Every "hits harder when..." here is an edge (tricks.js heroEdge),
  // added to wave 1's and capped at EDGE_CAP (edgeCap.js), so no pile of them can break the bar.
  { branch: 'VALOR', id: 'parting_shot', name: 'Parting Shot', cost: 3, requires: 'dojo_lesson', effect: { lastSlash: 1 } },
  { branch: 'VALOR', id: 'one_on_one', name: 'One on One', cost: 2, requires: 'dojo_lesson', effect: { lastFoe: 0.25 } },
  { branch: 'VALOR', id: 'braced_swing', name: 'Braced Swing', cost: 2, requires: 'dojo_lesson', effect: { bracedSwing: 0.4 } },
  { branch: 'VALOR', id: 'pommel', name: 'Pommel Strike', cost: 1, requires: 'dojo_lesson', effect: { pommel: 0.5 } },
  { branch: 'VALOR', id: 'finish_it', name: 'Finish It', cost: 3, requires: 'bell_rung', effect: { finisher: 0.4 } },
  { branch: 'VALOR', id: 'carry_through', name: 'Carry Through', cost: 3, requires: 'bell_rung', effect: { overflow: 1 } },
  { branch: 'VALOR', id: 'flawless', name: 'Flawless', cost: 3, requires: 'bell_rung', effect: { perfectShove: 0.15 } },
  { branch: 'VALOR', id: 'for_them', name: 'For Them', cost: 3, requires: 'bell_rung', effect: { avenge: 0.35 } },
  { branch: 'VALOR', id: 'through_gap', name: 'Through the Gap', cost: 3, requires: 'festival_rite', effect: { defPierce: 0.5 } },
  { branch: 'VALOR', id: 'steel_spell', name: 'Steel and Spell', cost: 3, requires: 'festival_rite', effect: { alternate: 0.2 } },
  { branch: 'VALOR', id: 'empty_pockets', name: 'Empty Pockets', cost: 2, requires: 'festival_rite', effect: { lowSp: 0.3 } },
  { branch: 'VALOR', id: 'outnumbered', name: 'Outnumbered', cost: 2, requires: 'pilgrims_pass', effect: { outnumbered: 0.15 } },
  // RESOLVE: taking hits. Each only in a situation; none adds to DEF, DEFEND or healing.
  { branch: 'RESOLVE', id: 'take_the_hit', name: 'Take the Hit', cost: 3, requires: 'bell_rung', effect: { cover: 1 } },
  { branch: 'RESOLVE', id: 'ride_blow', name: 'Ride the Blow', cost: 4, requires: 'festival_rite', effect: { firstHitHalf: 0.5 } },
  // SPIRIT: riders on the healing spells (they heal no more than before).
  { branch: 'SPIRIT', id: 'clean_bandage', name: 'Clean Bandage', cost: 2, requires: 'bell_rung', effect: { cleanseHeals: 1 } },
  { branch: 'SPIRIT', id: 'brimful', name: 'Brimful', cost: 3, requires: 'festival_rite', effect: { overheal: 0.15 } },
  // GRACE: reading them, and kindness repaid. MERCY itself is unchanged.
  { branch: 'GRACE', id: 'read_them', name: 'Read Them', cost: 2, requires: 'bell_rung', effect: { foresight: 1 } },
  { branch: 'GRACE', id: 'kind_faces', name: 'Kind Faces', cost: 3, requires: 'festival_rite', effect: { kindFaces: 0.2 } },
  { branch: 'GRACE', id: 'keepsake', name: 'Keepsake', cost: 2, requires: 'festival_rite', effect: { spareLoot: 1 } },
  // ARCANA: attack spells with a twist.
  { branch: 'ARCANA', id: 'good_fortune', name: 'Good Fortune', cost: 3, requires: 'bell_rung', effect: { spellLuck: 0.5 } },
  { branch: 'ARCANA', id: 'spillover', name: 'Spillover', cost: 3, requires: 'festival_rite', effect: { splash: 0.2 } },
  { branch: 'ARCANA', id: 'afterglow', name: 'Afterglow', cost: 2, requires: 'pilgrims_pass', effect: { afterglow: 3 } },
  // TIDE and CINDER: riders on their own spells. (7 Dec 2026: BLOOM's rows, and Prickly, Getting Used to It, Dig In,
  // On a Roll, High Noon, Repertoire and Meltwater, moved to the whole BLOOM branch in skills7/branches.js.)
  { branch: 'TIDE', id: 'off_balance', name: 'Off Balance', cost: 2, requires: 'festival_rite', effect: { shovedBonus: 0.2 } },
  { branch: 'TIDE', id: 'cracked_ice', name: 'Cracked Ice', cost: 2, requires: 'pilgrims_pass', effect: { frozenBonus: 0.25 } },
  { branch: 'CINDER', id: 'catching', name: 'Catching', cost: 2, requires: 'festival_rite', effect: { burnJump: 1 } },
];

// ----- SHARPEN (chunk B): sharpenings of old spells. Text: text/skills/ch7_tricks.txt -----
export const HERO7_SHARPEN = [
  // Each about chapter 6's sharpening x0.86 (the sword cap step), set on tools/mathCheck.html's spell ladder.
  // The two whole-bar ones (Starstorm III, Overwhelm III) grow with the chapter anyway: each sharpening past
  // the first adds 0.15 more power (tricks.js spellDamage), as Starstorm II and Overwhelm II did (sharpPower unused).
  { branch: 'VALOR', id: 'rend_5', name: 'Rend V', cost: 1, requires: 'dojo_lesson', effect: { sharpen: 'rend', sharpPower: 0.55 } },
  { branch: 'VALOR', id: 'ember_5', name: 'Ember V', cost: 1, requires: 'dojo_lesson', effect: { sharpen: 'ember', sharpPower: 0.3 } },
  { branch: 'VALOR', id: 'comet_5', name: 'Comet V', cost: 1, requires: 'dojo_lesson', effect: { sharpen: 'comet', sharpPower: 0.7 } },
  { branch: 'VALOR', id: 'sunder_4', name: 'Sunder IV', cost: 1, requires: 'dojo_lesson', effect: { sharpen: 'sunder', sharpPower: 0.7 } },
  { branch: 'VALOR', id: 'sunburst_4', name: 'Sunburst IV', cost: 1, requires: 'dojo_lesson', effect: { sharpen: 'sunburst', sharpPower: 0.7 } },
  { branch: 'VALOR', id: 'counter_3', name: 'Counter III', cost: 1, requires: 'dojo_lesson', effect: { sharpen: 'counter', sharpPower: 1.0 } },
  { branch: 'ARCANA', id: 'spark_5', name: 'Spark V', cost: 1, requires: 'dojo_lesson', effect: { sharpen: 'spark', sharpPower: 0.35 } },
  { branch: 'ARCANA', id: 'siphon_5', name: 'Siphon V', cost: 1, requires: 'dojo_lesson', effect: { sharpen: 'siphon', sharpPower: 0.45 } },
  { branch: 'ARCANA', id: 'chain_bolt_5', name: 'Chain Bolt V', cost: 1, requires: 'dojo_lesson', effect: { sharpen: 'chain', sharpPower: 0.4 } },
  { branch: 'ARCANA', id: 'lance_4', name: 'Light Lance IV', cost: 1, requires: 'dojo_lesson', effect: { sharpen: 'lance', sharpPower: 0.6 } },
  { branch: 'ARCANA', id: 'tempest_4', name: 'Tempest IV', cost: 1, requires: 'dojo_lesson', effect: { sharpen: 'tempest', sharpPower: 1.1 } },
  { branch: 'ARCANA', id: 'starstorm_3', name: 'Starstorm III', cost: 1, requires: 'dojo_lesson', effect: { sharpen: 'starstorm', sharpPower: 1.3 } },
  { branch: 'TIDE', id: 'tide_brine_3', name: 'Scald III', cost: 1, requires: 'dojo_lesson', effect: { sharpen: 'brine', sharpPower: 0.45 } },
  { branch: 'TIDE', id: 'tide_undertow_3', name: 'Shove III', cost: 1, requires: 'dojo_lesson', effect: { sharpen: 'undertow', sharpPower: 0.7 } },
  { branch: 'TIDE', id: 'tide_undercut_3', name: 'Undercut III', cost: 1, requires: 'dojo_lesson', effect: { sharpen: 'undercut', sharpPower: 0.8 } },
  { branch: 'TIDE', id: 'tide_overwhelm_3', name: 'Overwhelm III', cost: 1, requires: 'dojo_lesson', effect: { sharpen: 'overwhelm', sharpPower: 2.4 } },
];

// ----- SPELLS (chunk C): new spells (`spell` for the hero, `command` for a friend). Text: text/skills/ch7_spells.txt -----
export const HERO7_SPELLS = [
  { branch: 'ARCANA', id: 'kingfisher', name: 'Kingfisher', cost: 4, requires: 'bell_rung', effect: { spell: 'kingfisher' } },
  { branch: 'SPIRIT', id: 'bell_note', name: 'Bell Note', cost: 4, requires: 'bell_rung', effect: { spell: 'bell_note' } },
  { branch: 'VALOR', id: 'hone', name: 'Hone', cost: 3, requires: 'bell_rung', effect: { spell: 'hone' } },
  { branch: 'VALOR', id: 'spotlight', name: 'Spotlight', cost: 4, requires: 'bell_rung', effect: { spell: 'spotlight' } },
  { branch: 'CINDER', id: 'skyrocket', name: 'Skyrocket', cost: 4, requires: 'festival_rite', effect: { spell: 'skyrocket' } },
  { branch: 'GRACE', id: 'fox_mask', name: 'Fox Mask', cost: 4, requires: 'mask_maker', effect: { spell: 'fox_mask' } },
  { branch: 'TIDE', id: 'mirror_pond', name: 'Mirror Pond', cost: 4, requires: 'festival_rite', effect: { spell: 'mirror_pond' } },
  { branch: 'TIDE', id: 'hoarfrost', name: 'Hoarfrost', cost: 5, requires: 'pilgrims_pass', effect: { spell: 'hoarfrost' } },
  { branch: 'TIDE', id: 'icebreak', name: 'Icebreak', cost: 4, requires: 'pilgrims_pass', effect: { spell: 'icebreak' } },
  { branch: 'RESOLVE', id: 'thin_ice', name: 'Thin Ice', cost: 4, requires: 'pilgrims_pass', effect: { spell: 'thin_ice' } },
  { branch: 'RESOLVE', id: 'paper_swallow', name: 'Paper Swallow', cost: 4, requires: 'paper_yard', effect: { spell: 'paper_swallow' } },
];

// ----- FIELD (chunk D): field moves. Text: text/skills/ch7_field.txt -----
// (draft, 6 Dec 2026) Each one's engine reads its key (skillBonus): knockEase paddySteps.js, glintRange
// treasureGlint.js, mapChests mapMenu.js, flutters/diveCarry petalFlight.js, hopReach petalSurf.js, crumbleDelay
// crumble.js (snowy crumbling rooms only, `crumble.snow`). None is needed on the way; none makes a puzzle go away.
export const HERO7_FIELD = [
  { branch: 'STRIDE', id: 'knockers_ear', name: "Knocker's Ear", cost: 1, requires: 'dojo_lesson', effect: { knockEase: 0.25 } },
  { branch: 'STRIDE', id: 'glint_catcher', name: 'Glint Catcher', cost: 2, requires: 'bell_rung', effect: { glintRange: 1 } },
  { branch: 'STRIDE', id: 'map_sense', name: 'Map Sense', cost: 2, requires: 'bell_rung', effect: { mapChests: 1 } },
  { branch: 'STRIDE', id: 'long_flutter', name: 'Long Flutter', cost: 2, requires: 'first_ride', effect: { flutters: 1 } },
  { branch: 'STRIDE', id: 'steep_dive', name: 'Steep Dive', cost: 2, requires: 'first_ride', effect: { diveCarry: 1 } },
  { branch: 'STRIDE', id: 'stream_hop', name: 'Stream Hop', cost: 2, requires: 'first_ride', effect: { hopReach: 2 } },
  { branch: 'STRIDE', id: 'packed_snow', name: 'Packed Snow', cost: 2, requires: 'pilgrims_pass', effect: { crumbleDelay: 0.5 } },
];
// WAITING for their engines (not in the tree yet: put each in the list above when its engine is built, with its
// text in ch7_field.txt). The plan's rows (notes/docs/skills-ch7-wave2.md), with notes:
//   { branch: 'STRIDE', id: 'soft_feet', name: 'Soft Feet', cost: 2, requires: 'keep_floors', effect: { quietFeet: 0.25 } },
//       the Castle Keep's chirping floors. Rename it first: it's too close to Bramble's old QUIET FEET.
//   { branch: 'STRIDE', id: 'quick_hook', name: 'Quick Hook', cost: 2, requires: 'hero_hook', effect: { hookSpeed: 0.3 } },
//   { branch: 'STRIDE', id: 'line_hop', name: 'Line Hop', cost: 3, requires: 'split_ropes', effect: { lineHop: 1 } },
//       the hook engine (Lower Gates on); Line Hop's crossings opt-in.
//   { branch: 'STRIDE', id: 'ice_grip', name: 'Ice Grip', cost: 2, requires: 'frozen_falls', effect: { heroClimbSpeed: 0.3 } },
//       the frozen falls' climb. Its own key: `climbSpeed` is Bramble's (treeClimb.js, Quick Climber).
//   { branch: 'STRIDE', id: 'mist_eyes', name: 'Mist Eyes', cost: 2, requires: 'mist_lesson', effect: { mistSight: 2 } },
//       the Upper Gates' mist.
