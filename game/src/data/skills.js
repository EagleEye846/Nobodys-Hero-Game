import { HERO_STATE } from '../characters/heroState.js';
import { HERO7_TRICKS, HERO7_SHARPEN, HERO7_SPELLS, HERO7_FIELD } from './skills7/hero.js';
import { VES7_TRICKS, VES7_SHARPEN, VES7_SPELLS, VES7_FIELD } from './skills7/ves.js';
import { BRAMBLE7_TRICKS, BRAMBLE7_SHARPEN, BRAMBLE7_SPELLS, BRAMBLE7_FIELD } from './skills7/bramble.js';
import { HERO_GRAFT, VES_GRAFT, BRAMBLE_GRAFT } from './skills7/graft.js';
// The skill tree: branches, each a chain where every skill needs the one above
// it. Skill points (and max HP) only come from levelling up with EXP.
// Descriptions live in text/skills/skills.txt, one section per skill id (chapter 7's wave 2 in the files
// SKILL_TEXT_FILES names).
//
// The tree grows with the story: a skill's `chapter` (1 if left out) is the
// chapter it becomes learnable in, and the SKILLS screen only shows the ones
// up to the chapter you're on (WORLD_STATE.chapter). Each new chapter should
// add about as many skills again as there were before (roughly doubling the
// tree): more spells, and new branches as the game opens up.
//
// Effects (added together across learned skills):
//   fightPower       extra FIGHT damage (0.15 = +15%)
//   strikeTolerance  how much wider the FIGHT bar's hit window is (0.3 = +30%)
//   strikeSlashes    extra FIGHT slashes
//   spell            a spell id from src/data/spells.js to learn
//   grazeSp          extra SP from grazing (0.25 = +25%)
//   grazeRadius      extra graze reach, in world pixels
//   damageReduction  less damage from every hit (never below 1)
//   iframes          extra seconds of invincibility after a hit
//   defendHeal       HP healed when you DEFEND
//   lastStand        once per battle, survive a knockout hit with 1 HP
//   runSpeed         faster running in the overworld (0.25 = +25%)
//   jumpHeight       extra jump height, in world pixels (12 is one block step)
//   softLanding      landings crack the floor only every other time
// Chapter 2 effects:
//   spStart          SP you start every battle with (25 = 25%)
//   spellDiscount    spells cost this much less SP (0.2 = 20% off)
//   pacifyDiscount   Pacify alone costs this much less (0.5 = half price)
//   healBoost        Heal Pulse and Mend heal this much more (0.5 = +50%)
//   itemBoost        food heals this much more (0.3 = +30%). (29 Nov 2026, Patrick: no skill uses it any more: it
//                    turned food into an instant full heal.)
//   mercyBoost       TALK, Lull and Hush raise MERCY this much more (0.25 = +25%)
//   goldBonus        more gold from every fight (0.25 = +25%)
//   swingPower       pump a rope swing up this much faster (0.5 = +50%)
//   bargain          shops charge this much less (0.15 = 15% off)
//   spellPower       attack spells hit this much harder (0.2 = +20%)
// Chapter 5 effects (the third wave):
//   defendSp         extra SP when you DEFEND
//   defendDef        taken off each hit on you while you DEFEND (or SHELTER)
//   grazeHeal        HP back for whoever the attack's aimed at, each new graze
//   walkHeal         HP back for everyone every few steps in the overworld
//                    (WALK_HEAL_STEP in src/overworld/player.js)
// Chapter 5 (the fourth wave):
//   lastStand        counts up: learned twice (Last Stand, Not Yet), it saves
//                    you from two knockouts a battle
// Chapter 6 (draft) adds no new effects: a wave in every branch, more sharpenings, and
// one new branch a page (CINDER, HAZE, ASH), each shown only after its teaching scene.
// Doubled 23 Nov 2026 (draft): 300 chapter 6 skills in all. The second lot are 1-3 point
// steps between chapter 6's bigger stars (see notes/docs/skills-ch6-2026-11-22.md).
// Raised (draft, 29 Nov 2026): those steps gave too little to notice (FIGHT +3%, MERCY +4%,
// DEFEND +3 SP, Ves's spells +2 damage). Every chapter 6 skill now gives at least this for each
// point it costs (a skill with two effects, 0.6 of it for each): FIGHT +10%, hit window +8%,
// MERCY +10%, DEFEND +4 SP or +8 HP, grazing +15% SP, +0.08 s clear after a hit, graze reach +2,
// graze HP +2, walking HP +1, attack spells +10%; for Ves and Bramble, attack spells +8 damage,
// healing +8 HP, SP +5, calming +4%, Ves's magic +4%, Bramble's FIGHT +5%, sneak attack +10%,
// HOLLER's flinch +4%, HIDE's heal +10%, SHELTER +1, Tuck In +5%. Bigger skills are as they were.
// Old file: notes/backup-2026-11-29/balance/skills.js.
// Chapter 7 (draft, 6 Dec 2026). Patrick: no stat piled up past breaking, and no near-identical filler. So
// this chapter is fewer skills, each its own thing, and most of them new kinds (battleScene.js):
//   openingBlow  the hero's first FIGHT of a battle hits this much harder (Early Riser)
//   cornered     the hero's FIGHT hits this much harder while they're under half HP (Back to the Wall)
//   groove       each FIGHT in a row without being hit adds this much, up to GROOVE_MAX times (Slow and Steady)
//   recklessHurt hits on the hero land this much harder (All Out's price for its FIGHT power)
//   allyOpening  a friend's first attack spell of a battle hits this much harder (Ves's Morning Air)
//   pressBonus   Ves's PRESSED PETAL doubles the next hit, and this much more (Scrapbook)
//   againBonus   ONE MORE GUST grows this much more each time (And Another)
//   protective   after a friend's been hit, Bramble's next FIGHT or spell lands this much harder (Hands Off Them)
//   allyReckless hits on that friend land this much harder (Bramble's Out on a Limb)
// A skill with `requires` waits for that scene (grownBy): the chapter 7 skills in the old branches all wait for
// 'dojo_lesson' (the sword school in Petalford); the new branches (BLOOM, FLUTTER, BARK) open in the dojo's three training montages.
// Sharpening (chapters 4, 5 and 6): an old attack spell stops growing past its
// own chapter (src/data/spells.js). A skill with
//   sharpen          a spell id: that spell is worked out as one of the
//                    skill's chapter from now on ("Rend II"), at
//   sharpPower       its power once sharpened (lower than the spell's own:
//                    the newer chapter's FIGHT is far stronger). The latest
//                    learned sharpening counts (progress.js, spellSharpening).
// sits in the spell's own branch, after the chapter's other skills.
// Chapter 3 adds a couple of stars to every branch (the Hushwood, the Dead
// City), and chapter 4 a couple more, past the Hero's Gate: those are written
// now, hidden until the story gets there, so the tree's ready to grow.
export const SKILL_BRANCHES = [
  {
    name: 'VALOR',
    icon: 'fight',
    color: '#ff8c1a',
    skills: [
      { id: 'sharpened', name: 'Sharpened', cost: 1, effect: { fightPower: 0.15 } },
      { id: 'keen_eye', name: 'Keen Eye', cost: 1, effect: { strikeTolerance: 0.3 } },
      { id: 'rend', name: 'Rend', cost: 2, effect: { spell: 'rend' } },
      { id: 'flurry', name: 'Flurry', cost: 2, effect: { strikeSlashes: 1 } },
      { id: 'ember', name: 'Ember Flare', cost: 2, chapter: 2, effect: { spell: 'ember' } },
      { id: 'heavy_hand', name: 'Heavy Hand', cost: 2, chapter: 2, effect: { fightPower: 0.25 } },
      { id: 'comet', name: 'Comet', cost: 3, chapter: 2, effect: { spell: 'comet' } },
      // Chapter 3: a fifth slash, and a blow that splits things.
      { id: 'follow_through', name: 'Follow Through', cost: 2, chapter: 3, effect: { strikeSlashes: 1 } },
      { id: 'sunder', name: 'Sunder', cost: 3, chapter: 3, effect: { spell: 'sunder' } },
      // Chapter 4: the hero's own hand, at last, and fire for everyone.
      { id: 'heros_hand', name: "Hero's Hand", cost: 3, chapter: 4, effect: { fightPower: 0.3 } },
      { id: 'sunburst', name: 'Sunburst', cost: 3, chapter: 4, effect: { spell: 'sunburst' } },
      // Chapter 5: a salt-cured edge, and slashes with the whole sea behind them.
      { id: 'salt_edge', name: 'Honed Edge', cost: 1, chapter: 5, effect: { fightPower: 0.3 } },
      { id: 'wave_break', name: 'Crosscut', cost: 1, chapter: 5, effect: { strikeSlashes: 1 } },
      // Chapter 5, the second half: a steadier eye, a blow that splits a mast,
      // a firmer grip, and the stroke the whole branch has been for.
      { id: 'steady_aim', name: 'Steady Aim', cost: 1, chapter: 5, effect: { strikeTolerance: 0.3 } },
      { id: 'cleave', name: 'Cleave', cost: 1, chapter: 5, effect: { spell: 'cleave' } },
      { id: 'strong_grip', name: 'Strong Grip', cost: 1, chapter: 5, effect: { fightPower: 0.2 } },
      { id: 'masterstroke', name: 'Masterstroke', cost: 1, chapter: 5, effect: { fightPower: 0.35, strikeTolerance: 0.2 } },
      // Chapter 5, the third wave: a steadier hand on the bar, and a stance
      // that turns their next hit back on them.
      { id: 'steady_hand', name: 'Steady Hand', cost: 1, chapter: 5, effect: { strikeTolerance: 0.2 } },
      { id: 'counter', name: 'Counter', cost: 1, chapter: 5, effect: { spell: 'counter' } },
      // Chapter 5: a chapter 3 spell, sharpened (it's hidden in chapter 4, so
      // there the chapter 4 sharpenings follow straight on from the spells).
      { id: 'sunder_2', name: 'Sunder II', cost: 1, chapter: 5, effect: { sharpen: 'sunder', sharpPower: 0.9 } },
      // Chapter 5: a chapter 4 spell, sharpened (it's new in chapter 4, so it
      // has only this one).
      { id: 'sunburst_2', name: 'Sunburst II', cost: 1, chapter: 5, effect: { sharpen: 'sunburst', sharpPower: 0.9 } },
      // Chapter 4: the old spells, sharpened to keep up. They sit at the end
      // of the branch, so chapter 5's skills don't wait for them.
      { id: 'rend_2', name: 'Rend II', cost: 2, chapter: 4, effect: { sharpen: 'rend', sharpPower: 1.05 } },
      { id: 'ember_2', name: 'Ember II', cost: 2, chapter: 4, effect: { sharpen: 'ember', sharpPower: 0.75 } },
      { id: 'comet_2', name: 'Comet II', cost: 2, chapter: 4, effect: { sharpen: 'comet', sharpPower: 1.15 } },
      // Chapter 5: the old spells, sharpened again.
      { id: 'rend_3', name: 'Rend III', cost: 1, chapter: 5, effect: { sharpen: 'rend', sharpPower: 0.75 } },
      { id: 'ember_3', name: 'Ember III', cost: 1, chapter: 5, effect: { sharpen: 'ember', sharpPower: 0.45 } },
      { id: 'comet_3', name: 'Comet III', cost: 1, chapter: 5, effect: { sharpen: 'comet', sharpPower: 0.9 } },
      // Chapter 6 (draft): a cleaner cut, a surer hand, a stroke for one enemy that beats
      // Cleave, more weight behind it, a sixth slash, and the hands of someone who's been at it a while.
      { id: 'clean_cut', name: 'Clean Cut', cost: 2, chapter: 6, effect: { fightPower: 0.3 } },
      { id: 'good_stance', name: 'Good Stance', cost: 1, chapter: 6, effect: { strikeTolerance: 0.08 } },
      { id: 'follow_up', name: 'Follow Up', cost: 1, chapter: 6, effect: { fightPower: 0.1 } },
      { id: 'sure_hand', name: 'Sure Hand', cost: 2, chapter: 6, effect: { strikeTolerance: 0.16 } },
      { id: 'quick_wrists', name: 'Quick Wrists', cost: 1, chapter: 6, effect: { strikeTolerance: 0.08 } },
      { id: 'edge_work', name: 'Edge Work', cost: 1, chapter: 6, effect: { fightPower: 0.1 } },
      { id: 'hew', name: 'Hew', cost: 2, chapter: 6, effect: { spell: 'hew' } },
      { id: 'full_swing', name: 'Full Swing', cost: 1, chapter: 6, effect: { fightPower: 0.1 } },
      { id: 'eye_on_blade', name: 'Watch the Edge', cost: 1, chapter: 6, effect: { strikeTolerance: 0.08 } },
      { id: 'weight_behind', name: 'Weight Behind It', cost: 2, chapter: 6, effect: { fightPower: 0.25 } },
      { id: 'shoulder_in', name: 'Shoulder In', cost: 1, chapter: 6, effect: { fightPower: 0.1 } },
      { id: 'second_nature', name: 'Second Nature', cost: 1, chapter: 6, effect: { strikeTolerance: 0.08 } },
      { id: 'press_on', name: 'Press On', cost: 2, chapter: 6, effect: { strikeSlashes: 1 } },
      { id: 'no_wasted_swing', name: 'Tidy Swing', cost: 1, chapter: 6, effect: { fightPower: 0.1 } },
      { id: 'old_habits', name: 'Old Habits', cost: 1, chapter: 6, effect: { strikeTolerance: 0.08 } },
      { id: 'battle_worn', name: 'Battle-Worn', cost: 3, chapter: 6, effect: { fightPower: 0.3, strikeTolerance: 0.14 } },
      { id: 'practised', name: 'Practised', cost: 1, chapter: 6, effect: { fightPower: 0.1 } },
      { id: 'blade_sense', name: 'Blade Sense', cost: 2, chapter: 6, effect: { fightPower: 0.12, strikeTolerance: 0.1 } },
      // Chapter 6 (draft): chapter 5's spells sharpened for the first time, and the old ones
      // again. They sit at the end of the branch, so chapter 6's skills don't wait for them.
      { id: 'cleave_2', name: 'Cleave II', cost: 2, chapter: 6, effect: { sharpen: 'cleave', sharpPower: 1.6 } },
      { id: 'counter_2', name: 'Counter II', cost: 2, chapter: 6, effect: { sharpen: 'counter', sharpPower: 1.15 } },
      { id: 'sunder_3', name: 'Sunder III', cost: 2, chapter: 6, effect: { sharpen: 'sunder', sharpPower: 0.8 } },
      { id: 'sunburst_3', name: 'Sunburst III', cost: 2, chapter: 6, effect: { sharpen: 'sunburst', sharpPower: 0.8 } },
      { id: 'rend_4', name: 'Rend IV', cost: 2, chapter: 6, effect: { sharpen: 'rend', sharpPower: 0.65 } },
      { id: 'ember_4', name: 'Ember IV', cost: 2, chapter: 6, effect: { sharpen: 'ember', sharpPower: 0.35 } },
      { id: 'comet_4', name: 'Comet IV', cost: 2, chapter: 6, effect: { sharpen: 'comet', sharpPower: 0.8 } },
      // Chapter 7 (draft, 6 Dec 2026): learned at the sword school in Petalford (`requires`: 'dojo_lesson'). A steadier, heavier FIGHT, an eighth
      // slash, two that pay off only sometimes (Back to the Wall, under half HP; All Out, which leaves you open), and
      // chapter 6's two big strokes sharpened.
      { id: 'long_practice', name: 'Long Practice', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { fightPower: 0.25 } },
      { id: 'good_timing', name: 'Good Timing', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { strikeTolerance: 0.16 } },
      { id: 'firm_wrist', name: 'Firm Wrist', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { fightPower: 0.25 } },
      { id: 'back_to_wall', name: 'Back to the Wall', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { cornered: 0.3 } },
      { id: 'extra_cut', name: 'Extra Cut', cost: 6, chapter: 7, requires: 'dojo_lesson', effect: { strikeSlashes: 1 } },
      { id: 'all_out', name: 'All Out', cost: 6, chapter: 7, requires: 'dojo_lesson', effect: { fightPower: 0.4, recklessHurt: 0.15 } },
      { id: 'hew_2', name: 'Hew II', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { sharpen: 'hew', sharpPower: 1.75 } },
      { id: 'cleave_3', name: 'Cleave III', cost: 2, chapter: 7, requires: 'dojo_lesson', effect: { sharpen: 'cleave', sharpPower: 1.6 } },
    ],
  },
  {
    name: 'SPIRIT',
    icon: 'spells',
    color: '#b07cff',
    skills: [
      { id: 'focus', name: 'Focus', cost: 1, effect: { grazeSp: 0.25 } },
      { id: 'lull', name: 'Lull', cost: 1, effect: { spell: 'lull' } },
      { id: 'wide_graze', name: 'Wide Graze', cost: 2, effect: { grazeRadius: 4 } },
      // (draft, 29 Nov 2026, Patrick) Starfall is the Fallen Star's: only with the sword. A side star (`side`): the
      // branch goes on past it without it (skillBlocker, progress.js).
      { id: 'starfall', name: 'Starfall', cost: 2, side: true, needsWeapon: 'fallen_star', effect: { spell: 'starfall' } },
      { id: 'kindling', name: 'Kindling', cost: 1, chapter: 2, effect: { spStart: 20 } }, // (29 Nov 2026, Patrick: starting at 80% too much) at most 50% from all four: was 25
      { id: 'thrift', name: 'Thrift', cost: 2, chapter: 2, effect: { spellDiscount: 0.2 } },
      { id: 'mending_light', name: 'Mending Light', cost: 2, chapter: 2, effect: { spell: 'mend', healBoost: 0.5 } },
      // Chapter 3: breath for the long dark, and a balm for the whole party.
      { id: 'deep_breath', name: 'Deep Breath', cost: 2, chapter: 3, effect: { spStart: 10, grazeSp: 0.25 } }, // (29 Nov 2026, Patrick: starting at 80% too much) at most 50% from all four: was 15
      { id: 'balm', name: 'Balm', cost: 3, chapter: 3, effect: { spell: 'balm' } },
      // Chapter 4: SP that spills over, and a healing that puts someone right.
      { id: 'overflow', name: 'Overflow', cost: 2, chapter: 4, effect: { grazeSp: 0.5 } },
      { id: 'renew', name: 'Renew', cost: 3, chapter: 4, effect: { spell: 'renew' } },
      // Chapter 5: breath from open water, and a lighter touch with spells.
      { id: 'open_water', name: 'Clear Head', cost: 1, chapter: 5, effect: { spStart: 10, grazeSp: 0.5 } }, // (29 Nov 2026, Patrick: starting at 80% too much) at most 50% from all four: was 20
      { id: 'slack_tide', name: 'Frugal', cost: 1, chapter: 5, effect: { spellDiscount: 0.15 } },
      // Chapter 5, the second half: healing that goes further, a big healing for
      // everyone, and a well that doesn't run dry.
      { id: 'second_wind', name: 'Second Wind', cost: 1, chapter: 5, effect: { healBoost: 0.3 } },
      { id: 'restore', name: 'Restore', cost: 1, chapter: 5, effect: { spell: 'restore' } },
      { id: 'wellspring', name: 'Wellspring', cost: 1, chapter: 5, effect: { spStart: 10, grazeSp: 0.5 } }, // (29 Nov 2026, Patrick: starting at 80% too much) at most 50% from all four: was 20
      // Chapter 5, the third wave: SP from bracing, and HP from close calls.
      { id: 'calm_mind', name: 'Calm Mind', cost: 1, chapter: 5, effect: { defendSp: 10 } },
      { id: 'close_shave', name: 'Close Shave', cost: 1, chapter: 5, effect: { grazeRadius: 2 } }, // (29 Nov 2026, Patrick: no healing from grazing) was grazeHeal 2
      // Chapter 4: Starfall, sharpened to keep up (at the end of the branch, so
      // chapter 5's skills don't wait for it).
      { id: 'starfall_2', name: 'Starfall II', cost: 2, chapter: 4, side: true, needsWeapon: 'fallen_star', needsSkill: 'starfall', effect: { sharpen: 'starfall', sharpPower: 1.1 } },
      // Chapter 5: Starfall, sharpened again.
      { id: 'starfall_3', name: 'Starfall III', cost: 1, chapter: 5, side: true, needsWeapon: 'fallen_star', needsSkill: 'starfall_2', effect: { sharpen: 'starfall', sharpPower: 0.75 } },
      // Chapter 6 (draft): a longer breath, kinder hands, a little more reach, a quiet mind,
      // and near misses that mend you. (No more SP at the start: it's near full already.)
      { id: 'long_breath', name: 'Long Breath', cost: 2, chapter: 6, effect: { grazeSp: 0.2 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.4
      { id: 'slow_exhale', name: 'Slow Exhale', cost: 1, chapter: 6, effect: { grazeSp: 0.08 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.15
      { id: 'easy_breathing', name: 'Easy Breathing', cost: 1, chapter: 6, effect: { defendSp: 4 } },
      { id: 'good_hands', name: 'Good Hands', cost: 2, chapter: 6, effect: { healBoost: 0.2 } },
      { id: 'close_call', name: 'Close Call', cost: 1, chapter: 6, effect: { damageReduction: 2 } }, // (29 Nov 2026, Patrick: no healing from grazing) was grazeHeal 2
      { id: 'settled', name: 'Settled', cost: 1, chapter: 6, effect: { grazeSp: 0.08 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.15
      { id: 'light_touch', name: 'Light Touch', cost: 2, chapter: 6, effect: { grazeRadius: 4 } },
      { id: 'fine_margins', name: 'Fine Margins', cost: 1, chapter: 6, effect: { grazeRadius: 2 } },
      { id: 'clear_thoughts', name: 'Clear Thoughts', cost: 1, chapter: 6, effect: { defendSp: 4 } },
      { id: 'quiet_mind', name: 'Quiet Mind', cost: 2, chapter: 6, effect: { defendSp: 8 } },
      { id: 'inner_calm', name: 'Inner Calm', cost: 1, chapter: 6, effect: { grazeSp: 0.08 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.15
      { id: 'brush_past', name: 'Brush Past', cost: 1, chapter: 6, effect: { grazeSp: 0.08 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.15
      { id: 'near_miss', name: 'Near Miss', cost: 2, chapter: 6, effect: { iframes: 0.15 } }, // (29 Nov 2026, Patrick: no healing from grazing) was grazeHeal 4
      { id: 'steady_pulse', name: 'Steady Pulse', cost: 1, chapter: 6, effect: { defendSp: 4 } },
      { id: 'second_breath', name: 'Second Breath', cost: 1, chapter: 6, effect: { grazeSp: 0.08 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.15
      { id: 'mindful', name: 'Mindful', cost: 2, chapter: 6, effect: { defendSp: 5, grazeSp: 0.09 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.18
      { id: 'full_spirit', name: 'Full Spirit', cost: 2, chapter: 6, effect: { grazeSp: 0.1, defendSp: 5 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.2
      // Chapter 7 (draft, 6 Dec 2026): learned at the sword school in Petalford (`requires`: 'dojo_lesson'). Soft rain for everyone.
      { id: 'april_shower', name: 'April Shower', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { spell: 'april_shower' } },
    ],
  },
  {
    name: 'RESOLVE',
    icon: 'defend',
    color: '#4fe3d0',
    skills: [
      { id: 'tough', name: 'Thick Skin', cost: 1, effect: { damageReduction: 1 } },
      { id: 'steady_soul', name: 'Steady Shadow', cost: 1, effect: { iframes: 0.4 } },
      { id: 'guard_up', name: 'Guard Up', cost: 1, effect: { defendHeal: 8 } },
      { id: 'last_stand', name: 'Last Stand', cost: 2, effect: { lastStand: true } },
      { id: 'bright_ward', name: 'Bright Ward', cost: 2, chapter: 2, effect: { spell: 'ward' } },
      { id: 'warm_heart', name: 'Warm Heart', cost: 1, chapter: 2, effect: { mercyBoost: 0.2 } }, // (29 Nov 2026, Patrick: no food-heals-more skills) was itemBoost 0.3; then spStart 15, but with the rest that started every battle on a full bar
      { id: 'iron_will', name: 'Iron Will', cost: 2, chapter: 2, effect: { damageReduction: 1 } },
      // Chapter 3: digging in.
      { id: 'set_jaw', name: 'Set Jaw', cost: 2, chapter: 3, effect: { defendHeal: 10, damageReduction: 1 } },
      { id: 'stubborn', name: 'Stubborn', cost: 2, chapter: 3, effect: { iframes: 0.3 } },
      // Chapter 4: a shell that lasts, and skin that's seen everything.
      { id: 'aegis', name: 'Aegis', cost: 3, chapter: 4, effect: { spell: 'aegis' } },
      { id: 'unbroken', name: 'Unbroken', cost: 3, chapter: 4, effect: { damageReduction: 2 } },
      // Chapter 5: oilskin, and sea legs.
      { id: 'oilskin_skin', name: 'Hard Hide', cost: 1, chapter: 5, effect: { damageReduction: 1 } },
      { id: 'sea_legs', name: 'Steady Feet', cost: 1, chapter: 5, effect: { iframes: 0.3 } },
      // Chapter 5, the second half: getting your breath back, a shell that holds
      // a long time, and standing like a wall.
      { id: 'catch_breath', name: 'Catch Breath', cost: 1, chapter: 5, effect: { defendHeal: 15 } },
      { id: 'bastion', name: 'Bastion', cost: 1, chapter: 5, effect: { spell: 'bastion' } },
      { id: 'immovable', name: 'Immovable', cost: 1, chapter: 5, effect: { damageReduction: 2, iframes: 0.2 } },
      // Chapter 5, the third wave: a real guard when you DEFEND, and getting
      // out of the way of the first hit.
      { id: 'hold_ground', name: 'Hold Ground', cost: 1, chapter: 5, effect: { defendDef: 3 } },
      { id: 'sidestep', name: 'Sidestep', cost: 1, chapter: 5, effect: { spell: 'sidestep' } },
      // Chapter 5, the fourth wave: a Last Stand that holds twice.
      { id: 'not_yet', name: 'Not Yet', cost: 1, chapter: 5, effect: { lastStand: true } },
      // Chapter 6 (draft): tougher skin, gritted teeth, standing fast, a shell for five turns,
      // and skin that's weathered everything.
      { id: 'leather_skin', name: 'Leather Skin', cost: 2, chapter: 6, effect: { damageReduction: 1 } },
      { id: 'not_broken', name: 'Not Broken', cost: 1, chapter: 6, effect: { iframes: 0.08 } },
      { id: 'shrug_it_off', name: 'Shrug It Off', cost: 1, chapter: 6, effect: { defendHeal: 8 } },
      { id: 'grit_teeth', name: 'Grit Teeth', cost: 2, chapter: 6, effect: { defendHeal: 16 } },
      { id: 'brace_yourself', name: 'Brace Yourself', cost: 1, chapter: 6, effect: { defendDef: 1 } },
      { id: 'thick_coat', name: 'Thick Coat', cost: 1, chapter: 6, effect: { damageReduction: 1 } },
      { id: 'stand_fast', name: 'Stand Fast', cost: 2, chapter: 6, effect: { defendDef: 3 } },
      { id: 'heels_in', name: 'Heels In', cost: 1, chapter: 6, effect: { defendHeal: 8 } },
      { id: 'hard_knocks', name: 'Hard Knocks', cost: 1, chapter: 6, effect: { iframes: 0.08 } },
      { id: 'rampart', name: 'Rampart', cost: 2, chapter: 6, effect: { spell: 'rampart' } },
      { id: 'tough_going', name: 'Tough Going', cost: 1, chapter: 6, effect: { defendDef: 1 } },
      { id: 'keep_standing', name: 'Keep Standing', cost: 1, chapter: 6, effect: { defendHeal: 8 } },
      { id: 'weathered', name: 'Weathered', cost: 3, chapter: 6, effect: { damageReduction: 2 } },
      { id: 'scar_tissue', name: 'Scar Tissue', cost: 2, chapter: 6, effect: { damageReduction: 1 } },
      { id: 'stout_heart', name: 'Stout Heart', cost: 1, chapter: 6, effect: { iframes: 0.08 } },
      { id: 'hold_the_line', name: 'Hold the Line', cost: 2, chapter: 6, effect: { defendDef: 1, defendHeal: 10 } },
      { id: 'unshaken', name: 'Unshaken', cost: 2, chapter: 6, effect: { iframes: 0.1, defendHeal: 10 } },
      // Chapter 7 (draft, 6 Dec 2026): learned at the sword school in Petalford (`requires`: 'dojo_lesson'). A little tougher, and a little more from DEFEND.
      { id: 'hardy', name: 'Hardy', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { damageReduction: 1 } },
      { id: 'patch_up', name: 'Patch Up', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { defendHeal: 16 } },
      { id: 'hunker_down', name: 'Hunker Down', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { defendDef: 2 } },
      { id: 'rawhide', name: 'Rawhide', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { damageReduction: 1 } },
    ],
  },
  {
    // Getting around: running, jumping higher, landing lightly.
    name: 'STRIDE',
    icon: 'run',
    color: '#5fc27a',
    skills: [
      { id: 'sprinter', name: 'Sprinter', cost: 1, effect: { runSpeed: 0.25 } },
      { id: 'acrobat', name: 'Acrobat', cost: 2, effect: { jumpHeight: 12 } },
      { id: 'sure_foot', name: 'Sure Foot', cost: 2, effect: { softLanding: true } },
      { id: 'strong_arms', name: 'Strong Arms', cost: 1, chapter: 2, effect: { swingPower: 0.5 } },
      { id: 'mountain_legs', name: 'Mountain Legs', cost: 1, chapter: 2, effect: { runSpeed: 0.25 } },
      { id: 'lucky_pockets', name: 'Lucky Pockets', cost: 2, chapter: 2, effect: { goldBonus: 0.25 } },
      // Chapter 3: the long walk to Lasthome.
      { id: 'light_step', name: 'Light Step', cost: 1, chapter: 3, effect: { runSpeed: 0.2 } },
      { id: 'pathfinder', name: 'Pathfinder', cost: 2, chapter: 3, effect: { goldBonus: 0.15, bargain: 0.05 } },
      // Chapter 4: a traveller now, with a packed lunch.
      { id: 'wayfarer', name: 'Wayfarer', cost: 2, chapter: 4, effect: { runSpeed: 0.25, swingPower: 0.5 } },
      { id: 'packed_lunch', name: 'Packed Lunch', cost: 2, chapter: 4, effect: { walkHeal: 1 } }, // (29 Nov 2026) was itemBoost 0.3
      // Chapter 5: quick over wet planks, and a biscuit in the pocket.
      { id: 'swift_tide', name: 'Quickstep', cost: 1, chapter: 5, effect: { runSpeed: 0.2 } },
      { id: 'ships_biscuit', name: 'Second Helping', cost: 1, chapter: 5, effect: { defendHeal: 6 } }, // (29 Nov 2026) was itemBoost 0.3, then grazeHeal 1 (Patrick: no healing from grazing)
      // Chapter 5, the second half: hands for the ropes, and an old traveller's ways.
      { id: 'rope_hands', name: 'Rope Hands', cost: 1, chapter: 5, effect: { swingPower: 0.5 } },
      { id: 'old_hand', name: 'Old Hand', cost: 1, chapter: 5, effect: { runSpeed: 0.15, bargain: 0.05 } }, // (29 Nov 2026) was itemBoost 0.4; then spStart 10 (a full bar at the start, with the rest)
      // Chapter 5, the third wave: getting your breath back on the road (no
      // more running speed: there's plenty), and a proper meal.
      { id: 'walk_it_off', name: 'Walk It Off', cost: 1, chapter: 5, effect: { walkHeal: 1 } },
      { id: 'square_meal', name: 'Square Meal', cost: 1, chapter: 5, effect: { walkHeal: 1 } }, // (29 Nov 2026) was itemBoost 0.2
      // Chapter 6 (draft): a full pack, the miles getting easier, and a good appetite.
      { id: 'full_pack', name: 'Full Pack', cost: 2, chapter: 6, effect: { bargain: 0.05, goldBonus: 0.1 } }, // (29 Nov 2026) was itemBoost 0.2
      { id: 'sturdy_boots', name: 'Sturdy Boots', cost: 1, chapter: 6, effect: { swingPower: 0.25 } },
      { id: 'mile_after_mile', name: 'Mile After Mile', cost: 2, chapter: 6, effect: { walkHeal: 2 } },
      { id: 'long_road', name: 'Long Road', cost: 1, chapter: 6, effect: { walkHeal: 1 } },
      { id: 'firm_grip', name: 'Firm Grip', cost: 1, chapter: 6, effect: { swingPower: 0.25 } },
      { id: 'hearty_eater', name: 'Hearty Eater', cost: 2, chapter: 6, effect: { walkHeal: 2 } }, // (29 Nov 2026) was itemBoost 0.2
      { id: 'good_legs', name: 'Good Legs', cost: 1, chapter: 6, effect: { swingPower: 0.25 } },
      { id: 'seasoned_traveller', name: 'Well Travelled', cost: 2, chapter: 6, effect: { walkHeal: 1, swingPower: 0.25 } },
      // Chapter 7 (draft, 6 Dec 2026): learned at the sword school in Petalford (`requires`: 'dojo_lesson').
      { id: 'fresh_legs', name: 'Fresh Legs', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { walkHeal: 2 } },
      { id: 'swing_high', name: 'Swing High', cost: 2, chapter: 7, requires: 'dojo_lesson', effect: { swingPower: 0.25 } },
    ],
  },
  {
    // Chapter 2: the gentle way. Talking enemies down, and getting on with people.
    name: 'GRACE',
    icon: 'talk',
    color: '#ffd25e',
    chapter: 2,
    skills: [
      { id: 'kind_word', name: 'Kind Word', cost: 1, chapter: 2, effect: { mercyBoost: 0.25 } },
      { id: 'hush', name: 'Hush', cost: 2, chapter: 2, effect: { spell: 'hush' } },
      { id: 'gentle_hands', name: 'Gentle Hands', cost: 2, chapter: 2, effect: { pacifyDiscount: 0.5 } },
      { id: 'haggler', name: 'Haggler', cost: 2, chapter: 2, effect: { bargain: 0.15 } },
      // Chapter 3: patience, learned the hard way.
      { id: 'soft_voice', name: 'Soft Voice', cost: 2, chapter: 3, effect: { mercyBoost: 0.25 } },
      { id: 'patience', name: 'Patience', cost: 2, chapter: 3, effect: { pacifyDiscount: 0.25, mercyBoost: 0.1 } },
      // Chapter 4: a song for a whole room, and an open hand.
      { id: 'serenade', name: 'Serenade', cost: 3, chapter: 4, effect: { spell: 'serenade' } },
      { id: 'open_hand', name: 'Open Hand', cost: 2, chapter: 4, effect: { bargain: 0.15, mercyBoost: 0.15 } },
      // Chapter 5: still waters, and fair dealing.
      { id: 'calm_waters', name: 'Even Temper', cost: 1, chapter: 5, effect: { mercyBoost: 0.3 } },
      { id: 'fair_trade', name: 'Fair Trade', cost: 1, chapter: 5, effect: { bargain: 0.1, mercyBoost: 0.1 } },
      // Chapter 5, the second half: a calm over the whole room, and making peace.
      { id: 'soothe', name: 'Soothe', cost: 1, chapter: 5, effect: { spell: 'soothe' } },
      { id: 'peacemaker', name: 'Peacemaker', cost: 1, chapter: 5, effect: { mercyBoost: 0.4 } },
      // Chapter 5, the third wave: listening, and a truce with one enemy.
      { id: 'good_listener', name: 'Good Listener', cost: 1, chapter: 5, effect: { mercyBoost: 0.2 } },
      { id: 'truce', name: 'Truce', cost: 1, chapter: 5, effect: { spell: 'truce' } },
      // Chapter 6 (draft): gentler words, kindness, a stillness over the whole room, a
      // patient ear, and an open heart.
      { id: 'gentle_word', name: 'Gentle Word', cost: 2, chapter: 6, effect: { mercyBoost: 0.25 } },
      { id: 'fair_hearing', name: 'Fair Hearing', cost: 1, chapter: 6, effect: { mercyBoost: 0.1 } },
      { id: 'easy_manner', name: 'Easy Manner', cost: 1, chapter: 6, effect: { mercyBoost: 0.1 } },
      { id: 'kindly', name: 'Kindly', cost: 1, chapter: 6, effect: { mercyBoost: 0.2 } },
      { id: 'warm_smile', name: 'Warm Smile', cost: 1, chapter: 6, effect: { mercyBoost: 0.1 } },
      { id: 'no_hard_feelings', name: 'No Grudges', cost: 1, chapter: 6, effect: { mercyBoost: 0.06, defendSp: 2 } },
      { id: 'stillness', name: 'Stillness', cost: 1, chapter: 6, effect: { spell: 'stillness' } },
      { id: 'soft_step', name: 'Soft Step', cost: 1, chapter: 6, effect: { mercyBoost: 0.1 } },
      { id: 'benefit_doubt', name: 'Fair Chance', cost: 1, chapter: 6, effect: { mercyBoost: 0.1 } },
      { id: 'patient_ear', name: 'Patient Ear', cost: 1, chapter: 6, effect: { mercyBoost: 0.15 } },
      { id: 'common_ground', name: 'Common Ground', cost: 1, chapter: 6, effect: { mercyBoost: 0.1 } },
      { id: 'good_company', name: 'Good Company', cost: 1, chapter: 6, effect: { mercyBoost: 0.06, defendSp: 2 } },
      { id: 'open_heart', name: 'Open Heart', cost: 3, chapter: 6, effect: { mercyBoost: 0.4 } },
      { id: 'second_chances', name: 'Second Chances', cost: 1, chapter: 6, effect: { mercyBoost: 0.1 } },
      { id: 'mild', name: 'Mild', cost: 1, chapter: 6, effect: { mercyBoost: 0.1 } },
      { id: 'peaceable', name: 'Peaceable', cost: 1, chapter: 6, effect: { mercyBoost: 0.1 } },
      { id: 'gentle_soul', name: 'Gentle Soul', cost: 1, chapter: 6, effect: { mercyBoost: 0.08, defendSp: 2 } },
      // Chapter 7 (draft, 6 Dec 2026): learned at the sword school in Petalford (`requires`: 'dojo_lesson'). (No more MERCY: TALK and the calming spells are at their caps.)
      { id: 'warm_welcome', name: 'Warm Welcome', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { spell: 'warm_welcome' } },
    ],
  },
  {
    // Chapter 2: spells for their own sake. Every attack spell hits harder
    // than your best FIGHT (see `power` in src/data/spells.js).
    name: 'ARCANA',
    icon: 'spells',
    color: '#5fb8ff',
    chapter: 2,
    skills: [
      { id: 'spark', name: 'Spark', cost: 1, chapter: 2, effect: { spell: 'spark' } },
      { id: 'arcane_focus', name: 'Arcane Focus', cost: 2, chapter: 2, effect: { spellPower: 0.2 } },
      { id: 'siphon', name: 'Siphon', cost: 2, chapter: 2, effect: { spell: 'siphon' } },
      { id: 'chain_bolt', name: 'Chain Bolt', cost: 2, chapter: 2, effect: { spell: 'chain' } },
      // Chapter 3: a lance of light, and a steadier hand on it.
      { id: 'lance', name: 'Light Lance', cost: 2, chapter: 3, effect: { spell: 'lance' } },
      { id: 'second_focus', name: 'Second Focus', cost: 3, chapter: 3, effect: { spellPower: 0.2 } },
      // Chapter 4: spells that cost less, and the storm itself.
      { id: 'spellthrift', name: 'Spellthrift', cost: 2, chapter: 4, effect: { spellDiscount: 0.15 } },
      { id: 'tempest', name: 'Tempest', cost: 4, chapter: 4, effect: { spell: 'tempest' } },
      // Chapter 5: the spring tide, and the neap.
      { id: 'spring_tide', name: 'Deep Focus', cost: 1, chapter: 5, effect: { spellPower: 0.25 } },
      { id: 'neap_tide', name: 'Quiet Focus', cost: 1, chapter: 5, effect: { spellPower: 0.15 } },
      // Chapter 5, the second half: stars on everyone, and mastery. (They sit
      // before Nova, so they don't wait for the end of the chapter.)
      { id: 'starstorm', name: 'Starstorm', cost: 1, chapter: 5, effect: { spell: 'starstorm' } },
      { id: 'mastery', name: 'Mastery', cost: 1, chapter: 5, effect: { spellPower: 0.3 } },
      // Chapter 5, the third wave: a spell that leaves every enemy open.
      { id: 'weaken', name: 'Weaken', cost: 1, chapter: 5, effect: { spell: 'weaken' } },
      // Chapter 5: a chapter 3 spell, sharpened (it's hidden in chapter 4, so
      // there the chapter 4 sharpenings follow straight on from the spells).
      { id: 'lance_2', name: 'Light Lance II', cost: 1, chapter: 5, effect: { sharpen: 'lance', sharpPower: 0.8 } },
      // Chapter 5: a chapter 4 spell, sharpened.
      { id: 'tempest_2', name: 'Tempest II', cost: 1, chapter: 5, effect: { sharpen: 'tempest', sharpPower: 1.4 } },
      // Chapter 4: the old spells, sharpened to keep up. They sit at the end
      // of the branch, so chapter 5's skills don't wait for them.
      { id: 'spark_2', name: 'Spark II', cost: 2, chapter: 4, effect: { sharpen: 'spark', sharpPower: 0.85 } },
      { id: 'siphon_2', name: 'Siphon II', cost: 2, chapter: 4, effect: { sharpen: 'siphon', sharpPower: 0.95 } },
      { id: 'chain_bolt_2', name: 'Chain Bolt II', cost: 2, chapter: 4, effect: { sharpen: 'chain', sharpPower: 0.8 } },
      // Chapter 5: the old spells, sharpened again (before Nova, which waits
      // for the end of the chapter).
      { id: 'spark_3', name: 'Spark III', cost: 1, chapter: 5, effect: { sharpen: 'spark', sharpPower: 0.5 } },
      { id: 'siphon_3', name: 'Siphon III', cost: 1, chapter: 5, effect: { sharpen: 'siphon', sharpPower: 0.65 } },
      { id: 'chain_bolt_3', name: 'Chain Bolt III', cost: 1, chapter: 5, effect: { sharpen: 'chain', sharpPower: 0.55 } },
      // Nova can't be bought: it wakes by itself at the end of chapter 5, when
      // the water comes up the stair (`scripted`: a cutscene's { do: 'learn',
      // skill: 'nova' } step gives it, see scenePlayer.js). Everything going
      // white is a late-game power.
      { id: 'nova', name: 'Nova', cost: 2, chapter: 5, scripted: true, requires: 'my_turn', effect: { spell: 'nova' } },
      // Chapter 6 (draft): a sense for spells, a bolt that goes straight through one enemy,
      // a burst on everyone, and one last focus. (Only one spellPower skill this chapter, so
      // the sharpenings below stay about a FIGHT and a bit.)
      { id: 'spell_sense', name: 'Spell Sense', cost: 1, chapter: 6, effect: { grazeSp: 0.15 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.3
      { id: 'attuned', name: 'Attuned', cost: 1, chapter: 6, effect: { grazeSp: 0.08 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.15
      { id: 'spell_memory', name: 'Spell Memory', cost: 1, chapter: 6, effect: { defendSp: 4 } },
      { id: 'pierce', name: 'Pierce', cost: 1, chapter: 6, effect: { spell: 'pierce' } },
      { id: 'sharp_mind', name: 'Sharp Mind', cost: 1, chapter: 6, effect: { grazeSp: 0.08 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.15
      { id: 'studied', name: 'Studied', cost: 1, chapter: 6, effect: { defendSp: 4 } },
      { id: 'burst', name: 'Burst', cost: 2, chapter: 6, effect: { spell: 'burst' } },
      { id: 'deep_well', name: 'Deep Well', cost: 1, chapter: 6, effect: { defendSp: 4 } },
      { id: 'calm_casting', name: 'Calm Casting', cost: 1, chapter: 6, effect: { grazeSp: 0.08 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.15
      { id: 'grand_focus', name: 'Grand Focus', cost: 3, chapter: 6, effect: { spellPower: 0.3 } },
      { id: 'quick_study', name: 'Quick Study', cost: 1, chapter: 6, effect: { grazeSp: 0.08 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.15
      { id: 'steady_focus', name: 'Steady Focus', cost: 1, chapter: 6, effect: { defendSp: 4 } },
      { id: 'true_aim', name: 'True Aim', cost: 1, chapter: 6, effect: { defendSp: 3, grazeSp: 0.05 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.1
      { id: 'patient_mind', name: 'Patient Mind', cost: 1, chapter: 6, effect: { grazeSp: 0.05, defendSp: 2 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.1
      { id: 'well_read', name: 'Well Read', cost: 1, chapter: 6, effect: { grazeSp: 0.08 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.15
      { id: 'learned', name: 'Learned', cost: 1, chapter: 6, effect: { defendSp: 3, grazeSp: 0.05 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.1
      // Chapter 6 (draft): Starstorm sharpened, and the old spells again (before Nova).
      { id: 'starstorm_2', name: 'Starstorm II', cost: 1, chapter: 6, effect: { sharpen: 'starstorm', sharpPower: 1.3 } },
      { id: 'lance_3', name: 'Light Lance III', cost: 1, chapter: 6, effect: { sharpen: 'lance', sharpPower: 0.7 } },
      { id: 'tempest_3', name: 'Tempest III', cost: 1, chapter: 6, effect: { sharpen: 'tempest', sharpPower: 1.3 } },
      { id: 'spark_4', name: 'Spark IV', cost: 1, chapter: 6, effect: { sharpen: 'spark', sharpPower: 0.4 } },
      { id: 'siphon_4', name: 'Siphon IV', cost: 1, chapter: 6, effect: { sharpen: 'siphon', sharpPower: 0.55 } },
      { id: 'chain_bolt_4', name: 'Chain Bolt IV', cost: 1, chapter: 6, effect: { sharpen: 'chain', sharpPower: 0.45 } },
      // Chapter 7 (draft, 6 Dec 2026): learned at the sword school in Petalford (`requires`: 'dojo_lesson'). A note that rings on, a little more focus, and chapter 6's spells sharpened.
      { id: 'insight', name: 'Insight', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { spellPower: 0.2 } },
      { id: 'long_echo', name: 'Long Echo', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { spell: 'long_echo' } },
      { id: 'pierce_2', name: 'Pierce II', cost: 2, chapter: 7, requires: 'dojo_lesson', effect: { sharpen: 'pierce', sharpPower: 1.4 } },
      { id: 'burst_2', name: 'Burst II', cost: 2, chapter: 7, requires: 'dojo_lesson', effect: { sharpen: 'burst', sharpPower: 3 } },
    ],
  },
  {
    // Chapter 5: the sea as a weapon and a shield. Each spell needs the one above.
    name: 'TIDE',
    icon: 'spells',
    color: '#3fb8c8',
    chapter: 5,
    requires: 'ways_of_the_sea',
    skills: [
      { id: 'tide_brine', name: 'Scald', cost: 1, chapter: 5, effect: { spell: 'brine' } },
      { id: 'tide_undertow', name: 'Shove', cost: 1, chapter: 5, effect: { spell: 'undertow' } },
      { id: 'tide_low_water', name: 'Lay Bare', cost: 1, chapter: 5, effect: { spell: 'low_water' } },
      { id: 'tide_ebb_flow', name: 'Turnabout', cost: 1, chapter: 5, effect: { spell: 'ebb_flow' } },
      // The second half: a shove and a burn in one, and the last word.
      { id: 'tide_undercut', name: 'Undercut', cost: 1, chapter: 5, effect: { spell: 'undercut' } },
      { id: 'tide_overwhelm', name: 'Overwhelm', cost: 1, chapter: 5, effect: { spell: 'overwhelm' } },
      // The third wave: holding them back, and ducking under the worst of it.
      { id: 'tide_stall', name: 'Stall', cost: 1, chapter: 5, effect: { spell: 'stall' } },
      { id: 'tide_duck', name: 'Duck Under', cost: 1, chapter: 5, effect: { spell: 'duck' } },
      // Chapter 6 (draft): dragging one enemy down, and the branch's spells sharpened.
      { id: 'tide_drag', name: 'Drag Down', cost: 1, chapter: 6, effect: { spell: 'drag' } },
      { id: 'tide_pull_back', name: 'Pull Back', cost: 1, chapter: 6, effect: { defendSp: 4 } },
      { id: 'tide_roll_with_it', name: 'Roll With It', cost: 1, chapter: 6, effect: { iframes: 0.08 } },
      { id: 'tide_go_with_it', name: 'Go With It', cost: 1, chapter: 6, effect: { grazeSp: 0.08 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.15
      { id: 'tide_ride_it_out', name: 'Ride It Out', cost: 1, chapter: 6, effect: { defendDef: 1 } },
      { id: 'tide_give_way', name: 'Give Way', cost: 1, chapter: 6, effect: { defendHeal: 8 } },
      { id: 'tide_turn_aside', name: 'Turn Aside', cost: 1, chapter: 6, effect: { grazeRadius: 2 } },
      { id: 'tide_wait_it_out', name: 'Wait It Out', cost: 1, chapter: 6, effect: { defendSp: 4 } },
      { id: 'tide_steady_footing', name: 'Steady Footing', cost: 1, chapter: 6, effect: { iframes: 0.05, defendDef: 1 } },
      { id: 'tide_brine_2', name: 'Scald II', cost: 1, chapter: 6, effect: { sharpen: 'brine', sharpPower: 0.5 } },
      { id: 'tide_undertow_2', name: 'Shove II', cost: 1, chapter: 6, effect: { sharpen: 'undertow', sharpPower: 0.8 } },
      { id: 'tide_undercut_2', name: 'Undercut II', cost: 1, chapter: 6, effect: { sharpen: 'undercut', sharpPower: 0.9 } },
      { id: 'tide_overwhelm_2', name: 'Overwhelm II', cost: 1, chapter: 6, effect: { sharpen: 'overwhelm', sharpPower: 2.4 } },
      // Chapter 7 (draft, 6 Dec 2026): learned at the sword school in Petalford (`requires`: 'dojo_lesson').
      { id: 'tide_drag_2', name: 'Drag Down II', cost: 2, chapter: 7, requires: 'dojo_lesson', effect: { sharpen: 'drag', sharpPower: 0.95 } },
    ],
  },
  {
    // Chapter 6 (draft): what the land that burned teaches. Each spell needs the one above.
    // Hidden until the smith in Hearth shows the hero (`requires`: the scene 'smiths_lesson',
    // not written yet; see notes/docs/skills-ch6-2026-11-22.md).
    name: 'CINDER',
    icon: 'spells',
    color: '#ff6a3a',
    chapter: 6,
    requires: 'smiths_lesson',
    skills: [
      { id: 'cinder_sear', name: 'Sear', cost: 1, chapter: 6, effect: { spell: 'sear' } },
      { id: 'cinder_pace_yourself', name: 'Pace Yourself', cost: 1, chapter: 6, effect: { grazeSp: 0.08 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.15
      { id: 'cinder_warm_up', name: 'Warm Up', cost: 1, chapter: 6, effect: { grazeSp: 0.15 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.3
      { id: 'cinder_elbow_grease', name: 'Elbow Grease', cost: 1, chapter: 6, effect: { fightPower: 0.1 } },
      { id: 'cinder_smother', name: 'Smother', cost: 1, chapter: 6, effect: { spell: 'smother' } },
      { id: 'cinder_sweat_it_out', name: 'Sweat It Out', cost: 1, chapter: 6, effect: { defendHeal: 8 } },
      { id: 'cinder_toughen_up', name: 'Toughen Up', cost: 1, chapter: 6, effect: { defendDef: 1 } },
      { id: 'cinder_keep_at_it', name: 'Keep at It', cost: 1, chapter: 6, effect: { defendSp: 6, grazeSp: 0.1 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.2
      { id: 'cinder_hammer_away', name: 'Hammer Away', cost: 1, chapter: 6, effect: { fightPower: 0.1 } },
      { id: 'cinder_long_day', name: 'Long Day', cost: 1, chapter: 6, effect: { defendSp: 4 } },
      { id: 'cinder_hardened', name: 'Hardened', cost: 1, chapter: 6, effect: { damageReduction: 1, defendDef: 2 } },
      { id: 'cinder_thick_gloves', name: 'Thick Gloves', cost: 1, chapter: 6, effect: { iframes: 0.08 } },
      { id: 'cinder_work_hard', name: 'Work Hard', cost: 1, chapter: 6, effect: { grazeSp: 0.08 } }, // (29 Nov 2026, Patrick: graze skills too strong) grazeSp was 0.15
      { id: 'cinder_wind_up', name: 'Wind Up', cost: 1, chapter: 6, effect: { fightPower: 0.15 } },
      { id: 'cinder_strike_true', name: 'Strike True', cost: 1, chapter: 6, effect: { strikeTolerance: 0.08 } },
      { id: 'cinder_full_strength', name: 'Full Strength', cost: 1, chapter: 6, effect: { fightPower: 0.1 } },
      { id: 'cinder_all_in', name: 'All or Nothing', cost: 3, chapter: 6, effect: { spell: 'all_in' } },
      { id: 'cinder_never_out', name: 'Never Out', cost: 1, chapter: 6, effect: { defendSp: 3, defendHeal: 5 } },
      // Chapter 7 (draft, 6 Dec 2026): learned at the sword school in Petalford (`requires`: 'dojo_lesson'). Chapter 6's spells sharpened.
      { id: 'cinder_sear_2', name: 'Sear II', cost: 2, chapter: 7, requires: 'dojo_lesson', effect: { sharpen: 'sear', sharpPower: 0.5 } },
      { id: 'cinder_smother_2', name: 'Smother II', cost: 2, chapter: 7, requires: 'dojo_lesson', effect: { sharpen: 'smother', sharpPower: 0.95 } },
      { id: 'cinder_all_in_2', name: 'All or Nothing II', cost: 2, chapter: 7, requires: 'dojo_lesson', effect: { sharpen: 'all_in', sharpPower: 3.6 } },
    ],
  },
  {
    // Chapter 7 (draft, 6 Dec 2026): the hero's training montage at the Petalford dojo: things that take
    // their time. A hit that opens later, sap that rises, a FIGHT that gets better the longer it goes, the first
    // swing of the day, getting everyone back up, and one reckless spring. Hidden until 'dojo_bloom'
    // (a mandatory dojo montage, not written yet; see notes/docs/chapter-7-dojo.md).
    name: 'BLOOM',
    icon: 'spells',
    color: '#ff8fb8',
    chapter: 7,
    requires: 'dojo_bloom',
    skills: [
      { id: 'bloom_late', name: 'Late Bloom', cost: 2, chapter: 7, effect: { spell: 'late_bloom' } },
      { id: 'bloom_early_riser', name: 'Early Riser', cost: 4, chapter: 7, effect: { openingBlow: 0.5 } },
      { id: 'bloom_rising_sap', name: 'Rising Sap', cost: 4, chapter: 7, effect: { spell: 'rising_sap' } },
      { id: 'bloom_slow_steady', name: 'Slow and Steady', cost: 6, chapter: 7, effect: { groove: 0.08 } },
      { id: 'bloom_rise_shine', name: 'Rise and Shine', cost: 4, chapter: 7, effect: { spell: 'rise_and_shine' } },
      { id: 'bloom_spring_fever', name: 'Spring Fever', cost: 6, chapter: 7, effect: { spell: 'spring_fever' } },
    ],
  },
];

// Party members' own branches (src/characters/party.js), keyed by member id:
// a page of the tree of their own, like the hero's (switch with SPACE).
// Each branch names its `member`, whose points pay for it, and can have a
// `chapter` like the hero's. Their effects work like the hero's, plus:
//   allyCalm     extra MERCY from an ally's calming move (Ves's FLURRY)
//   allySp       extra SP from an ally's move (Ves's ZEPHYR)
//   allyHeal     extra HP from an ally's healing move (Ves's ZEPHYR, AURORA)
//   allyStrike   extra damage from an ally's attack spells (SLEET and the rest)
//   shelterDef   extra taken off each hit while their SHELTER is up
//   gust         seconds their SHELTER also slows the next attack's bullets
//   command      a new SPELL for them: a key of their `learnable` commands
//   allyFight    their FIGHT hits this much harder (0.2 = +20%)
//   allySlashes  extra slashes in their FIGHT (not strikeSlashes: that one
//                counts for the hero, wherever it's learned)
//   sneak        their sneak attack, after HIDE, hits this much harder
//   shorten      their HOLLER cuts the next attack short by this much more
//                (and Ves's UPDRAFT and THUNDERCLAP)
//   allyMagic    their attack spells hit this much harder (0.06 = +6%), on
//                top of Ves's growth (spellPower can't be used here: the
//                hero's spellPower counts every learned skill's)
//   shelterHeal  SHELTER (and HOLD FAST, WINDBREAK) also heals everyone
//                standing by this share of their allyHeal
//   hideHeal     HIDE also heals them by this share of their allyHeal
// A member's ally effects only count for that member: Bramble's CHOP skills
// don't sharpen Ves's sleet. Effects the hero has too (goldBonus, say) count
// for everyone, wherever they're learned.
//
// Ves gets her mother's umbrella back at the Hero's Gate (chapter 3), and
// her whole strength with it: that's when her third-chapter stars open, and
// a fourth branch, TEMPEST, for the weather itself.
export const MEMBER_SKILL_BRANCHES = {
  vesper: [
    {
      name: 'UMBRELLA',
      icon: 'talk',
      color: '#9a7ad8',
      member: 'vesper',
      skills: [
        { id: 'ves_drift', name: 'Snowdrift', cost: 1, effect: { allyCalm: 5 } },
        { id: 'ves_hail', name: 'Hailstones', cost: 1, effect: { allyStrike: 4 } },
        { id: 'ves_warm', name: 'Warm Front', cost: 2, effect: { allyHeal: 6, allySp: 5 } },
        { id: 'ves_brim', name: 'Wide Brim', cost: 2, effect: { damageReduction: 1 } },
        // Chapter 3: her mother's umbrella, back in her hands.
        { id: 'ves_mothers', name: "Mother's Umbrella", cost: 2, chapter: 3, effect: { allyStrike: 6, allyHeal: 6, allyCalm: 4 } },
        { id: 'ves_ribs', name: 'Steel Ribs', cost: 2, chapter: 3, effect: { allyFight: 0.2 } },
        { id: 'ves_oilcloth', name: 'Oilcloth', cost: 2, chapter: 3, effect: { allyCalm: 6, allyHeal: 4 } },
        { id: 'ves_ferrule', name: 'Brass Ferrule', cost: 3, chapter: 3, effect: { allyStrike: 5, allyFight: 0.15 } },
        { id: 'ves_tidy_fold', name: 'Tidy Fold', cost: 2, chapter: 3, effect: { allySp: 6, allyCalm: 3 } },
        // Chapter 4: the whole canopy, and a lining of silver.
        { id: 'ves_silver', name: 'Silver Lining', cost: 2, chapter: 4, effect: { allyHeal: 10, allySp: 8 } },
        { id: 'ves_folded_away', name: 'Folded Away', cost: 2, chapter: 4, effect: { allyHeal: 8 } },
        { id: 'ves_dry_humour', name: 'Dry Humour', cost: 3, chapter: 4, effect: { allyFight: 0.2 } },
        { id: 'ves_full_canopy', name: 'Full Canopy', cost: 3, chapter: 4, effect: { damageReduction: 1, shelterDef: 1 } },
        // Chapter 5: sailcloth, tarred seams.
        { id: 'ves_tarred_seams', name: 'Patched Seams', cost: 1, chapter: 5, effect: { allyStrike: 8, allyCalm: 4 } },
        { id: 'ves_sailcloth', name: 'Fresh Linen', cost: 1, chapter: 5, effect: { allyHeal: 10, allySp: 8 } },
        // Chapter 5, the second half: a sturdier handle, a brass tip, holding fast,
        // and the umbrella as an old friend.
        { id: 'ves_sturdy_handle', name: 'Sturdy Handle', cost: 1, chapter: 5, effect: { shelterDef: 1, allyCalm: 4 } },
        { id: 'ves_brass_tip', name: 'Brass Tip', cost: 1, chapter: 5, effect: { allyStrike: 8 } },
        { id: 'ves_hold_fast', name: 'Hold Fast', cost: 1, chapter: 5, effect: { command: 'hold_fast' } },
        // A second jab, this late so her FIGHT stays under Bramble's.
        { id: 'ves_quick_jab', name: 'Quick Jab', cost: 1, chapter: 5, effect: { allySlashes: 1 } },
        { id: 'ves_old_friend', name: 'Old Friend', cost: 1, chapter: 5, effect: { allyStrike: 12, allyHeal: 12, allyCalm: 6 } },
        // Chapter 5, the third wave: a better grip, and a twirl that calms
        // everyone and slows what's coming.
        { id: 'ves_good_grip', name: 'Good Grip', cost: 1, chapter: 5, effect: { allyHeal: 8, allyCalm: 4 } },
        { id: 'ves_twirl', name: 'Twirl', cost: 1, chapter: 5, effect: { command: 'twirl' } },
        // The fourth wave (once levels came quicker, so the tree stays bigger than
        // a chapter's points): finer silk, and her mother's umbrella as an heirloom.
        { id: 'ves_fine_silk', name: 'Fine Silk', cost: 1, chapter: 5, effect: { allyMagic: 0.06, allyCalm: 4 } },
        { id: 'ves_heirloom', name: 'Heirloom', cost: 1, chapter: 5, effect: { allyMagic: 0.06, allyHeal: 10, allyCalm: 6 } },
        // Chapter 6 (draft): new spokes, waxed silk, a good handle, the umbrella opened as
        // wide as it goes, a steady arm, and the family's crest on the handle.
        { id: 'ves_new_spokes', name: 'New Spokes', cost: 2, chapter: 6, effect: { allyHeal: 10, shelterDef: 1 } },
        { id: 'ves_clean_cloth', name: 'Clean Cloth', cost: 1, chapter: 6, effect: { allyHeal: 8 } },
        { id: 'ves_tight_stitches', name: 'Tight Stitches', cost: 2, chapter: 6, effect: { allyCalm: 8 } },
        { id: 'ves_waxed_silk', name: 'Waxed Silk', cost: 2, chapter: 6, effect: { allyCalm: 6, allySp: 6 } },
        { id: 'ves_ribbon_tie', name: 'Ribbon Tie', cost: 1, chapter: 6, effect: { allySp: 5 } },
        { id: 'ves_crook', name: 'Crook', cost: 2, chapter: 6, effect: { command: 'crook' } },
        { id: 'ves_good_handle', name: 'Good Handle', cost: 2, chapter: 6, effect: { allyStrike: 10, allyCalm: 5 } },
        { id: 'ves_worn_grip', name: 'Worn Grip', cost: 2, chapter: 6, effect: { allyStrike: 16 } },
        { id: 'ves_open_wide', name: 'Open Wide', cost: 4, chapter: 6, effect: { command: 'open_wide' } },
        { id: 'ves_rain_or_shine', name: 'Rain or Shine', cost: 2, chapter: 6, effect: { allyHeal: 10, allyCalm: 5 } },
        { id: 'ves_steady_arm', name: 'Steady Arm', cost: 3, chapter: 6, effect: { shelterDef: 2, allyHeal: 14 } },
        { id: 'ves_own_way', name: 'Her Own Way', cost: 2, chapter: 6, effect: { allyStrike: 10, allySp: 6 } },
        { id: 'ves_well_kept', name: 'Well Kept', cost: 2, chapter: 6, effect: { shelterDef: 2 } },
        { id: 'ves_family_crest', name: 'Family Crest', cost: 4, chapter: 6, effect: { allyMagic: 0.1, allyHeal: 19 } },
        { id: 'ves_never_without', name: 'Never Without It', cost: 2, chapter: 6, effect: { allyMagic: 0.05, allyHeal: 10 } },
        // Chapter 7 (draft, 6 Dec 2026): learned at the sword school in Petalford (`requires`: 'dojo_lesson').
        { id: 'ves_silk_lining', name: 'Silk Lining', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { allyMagic: 0.06 } },
        { id: 'ves_snap_shut', name: 'Snap Shut', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { allyStrike: 16 } },
        { id: 'ves_wide_open', name: 'Wide Open', cost: 2, chapter: 7, requires: 'dojo_lesson', effect: { shelterDef: 1 } },
      ],
    },
    {
      // Her umbrella as a weapon: the wind and the weather, turned on enemies.
      name: 'GALE',
      icon: 'fight',
      color: '#7fd8f0',
      member: 'vesper',
      chapter: 2,
      skills: [
        { id: 'ves_squall', name: 'Squall', cost: 1, chapter: 2, effect: { allyStrike: 5 } },
        { id: 'ves_downdraft', name: 'Downdraft', cost: 2, chapter: 2, effect: { command: 'downdraft' } },
        { id: 'ves_tailwind', name: 'Tailwind', cost: 2, chapter: 2, effect: { gust: 2 } },
        { id: 'ves_whiteout', name: 'Whiteout', cost: 3, chapter: 2, effect: { command: 'whiteout' } },
        // Chapter 3: winds that knock attacks back, slow them, and one crack like thunder.
        { id: 'ves_updraft', name: 'Updraft', cost: 2, chapter: 3, effect: { command: 'updraft' } },
        { id: 'ves_headwind', name: 'Headwind', cost: 2, chapter: 3, effect: { command: 'headwind' } },
        { id: 'ves_thunderclap', name: 'Thunderclap', cost: 3, chapter: 3, effect: { command: 'thunderclap' } },
        { id: 'ves_gale_warning', name: 'Gale Warning', cost: 2, chapter: 3, effect: { gust: 1 } },
        { id: 'ves_sidewind', name: 'Sidewind', cost: 2, chapter: 3, effect: { allyStrike: 6 } },
        { id: 'ves_rolling_thunder', name: 'Rolling Thunder', cost: 3, chapter: 3, effect: { allyStrike: 5, gust: 1 } },
        // Chapter 4: a crosswind behind every spell, and the cyclone.
        { id: 'ves_crosswind', name: 'Crosswind', cost: 2, chapter: 4, effect: { allyStrike: 10 } },
        { id: 'ves_trade_winds', name: 'Trade Winds', cost: 2, chapter: 4, effect: { allyStrike: 8 } },
        { id: 'ves_gale_force', name: 'Gale Force', cost: 3, chapter: 4, effect: { allyStrike: 8, gust: 1 } },
        { id: 'ves_cyclone', name: 'Cyclone', cost: 4, chapter: 4, effect: { command: 'cyclone' } },
        // Chapter 5: sea gales, and a line of squalls.
        { id: 'ves_sea_gale', name: 'Cutting Wind', cost: 1, chapter: 5, effect: { allyStrike: 10 } },
        { id: 'ves_squall_line', name: 'Gust Front', cost: 1, chapter: 5, effect: { allyStrike: 12 } },
        // Chapter 5, the second half: sharper gusts, a wind that cuts one enemy
        // down, and the hurricane. (Her wind, not her FIGHT: the hero hits hardest.)
        { id: 'ves_sharp_gusts', name: 'Sharp Gusts', cost: 1, chapter: 5, effect: { allyStrike: 10 } },
        { id: 'ves_windshear', name: 'Windshear', cost: 1, chapter: 5, effect: { command: 'windshear' } },
        { id: 'ves_hurricane', name: 'Hurricane', cost: 2, chapter: 5, effect: { command: 'hurricane' } },
        // The third wave: a steady wind, and one that lifts the next attack
        // right off you. (No more gust: her SHELTER slows plenty already.)
        { id: 'ves_steady_wind', name: 'Steady Wind', cost: 1, chapter: 5, effect: { allySp: 6, allyCalm: 4 } },
        { id: 'ves_lift', name: 'Lift', cost: 1, chapter: 5, effect: { command: 'lift' } },
        // The fourth wave: a keener wind, and a bluster behind every spell.
        { id: 'ves_keen_wind', name: 'Keen Wind', cost: 1, chapter: 5, effect: { allyStrike: 10 } },
        { id: 'ves_bluster', name: 'Bluster', cost: 1, chapter: 5, effect: { allyMagic: 0.06, allyStrike: 8 } },
        // Chapter 6 (draft): a razor wind, a stronger one, a wind like a knife for one enemy,
        // a bite in the air, and a wind that scours the whole room.
        { id: 'ves_razor_wind', name: 'Razor Wind', cost: 2, chapter: 6, effect: { allyStrike: 16 } },
        { id: 'ves_crisp_air', name: 'Crisp Air', cost: 1, chapter: 6, effect: { allyStrike: 8 } },
        { id: 'ves_whip_crack', name: 'Whip Crack', cost: 2, chapter: 6, effect: { allyStrike: 16 } },
        { id: 'ves_strong_wind', name: 'Strong Wind', cost: 2, chapter: 6, effect: { allyStrike: 10, allyCalm: 5 } },
        { id: 'ves_cross_gust', name: 'Cross Gust', cost: 2, chapter: 6, effect: { command: 'cross_gust' } },
        { id: 'ves_hard_blow', name: 'Hard Blow', cost: 2, chapter: 6, effect: { allyStrike: 16 } },
        { id: 'ves_knife_wind', name: 'Knife Wind', cost: 3, chapter: 6, effect: { command: 'knife_wind' } },
        { id: 'ves_wind_chill', name: 'Wind Chill', cost: 2, chapter: 6, effect: { allyStrike: 10, allyCalm: 5 } },
        { id: 'ves_bite', name: 'Bite in the Air', cost: 2, chapter: 6, effect: { allyStrike: 16 } },
        { id: 'ves_fast_air', name: 'Fast Air', cost: 2, chapter: 6, effect: { allySp: 10 } },
        { id: 'ves_cold_snap', name: 'Cold Snap', cost: 2, chapter: 6, effect: { allyStrike: 16 } },
        { id: 'ves_scour', name: 'Scour', cost: 5, chapter: 6, effect: { command: 'scour' } },
        { id: 'ves_blow_hard', name: 'Blow Hard', cost: 2, chapter: 6, effect: { allyStrike: 16 } },
        { id: 'ves_wind_sense', name: 'Wind Sense', cost: 2, chapter: 6, effect: { allyMagic: 0.05, allyStrike: 10 } },
        // Chapter 7 (draft, 6 Dec 2026): learned at the sword school in Petalford (`requires`: 'dojo_lesson').
        { id: 'ves_stiff_breeze', name: 'Stiff Breeze', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { allyStrike: 16 } },
        { id: 'ves_read_wind', name: 'Read the Wind', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { allyMagic: 0.05 } },
      ],
    },
    {
      // Looking after you: warmth, cover, and the northern lights.
      name: 'HEARTH',
      icon: 'defend',
      color: '#ff9a6a',
      member: 'vesper',
      chapter: 2,
      skills: [
        { id: 'ves_cocoa', name: 'Cocoa Break', cost: 1, chapter: 2, effect: { allyHeal: 6 } },
        { id: 'ves_canopy', name: 'Double Canopy', cost: 2, chapter: 2, effect: { shelterDef: 1 } },
        { id: 'ves_aurora', name: 'Aurora', cost: 2, chapter: 2, effect: { command: 'aurora' } },
        { id: 'ves_steadfast', name: 'Steadfast', cost: 2, chapter: 2, effect: { allySp: 10 } },
        // Chapter 3: warm rain that keeps falling, and bracing for a hit.
        { id: 'ves_rain_dance', name: 'Rain Dance', cost: 2, chapter: 3, effect: { command: 'raindance' } },
        { id: 'ves_brace', name: 'Brace', cost: 2, chapter: 3, effect: { command: 'brace' } },
        { id: 'ves_hot_water', name: 'Hot-Water Bottle', cost: 1, chapter: 3, effect: { allyHeal: 8 } },
        { id: 'ves_wool_socks', name: 'Wool Socks', cost: 2, chapter: 3, effect: { allyHeal: 6 } },
        { id: 'ves_tea_cosy', name: 'Tea Cosy', cost: 2, chapter: 3, effect: { shelterDef: 1 } },
        { id: 'ves_spare_scarf', name: 'Spare Scarf', cost: 3, chapter: 3, effect: { allySp: 8, allyHeal: 4 } },
        // Chapter 4: the kettle's always on, and daybreak for everyone.
        { id: 'ves_kettle', name: 'Kettle On', cost: 2, chapter: 4, effect: { allyHeal: 12 } },
        { id: 'ves_banked_embers', name: 'Banked Embers', cost: 2, chapter: 4, effect: { allySp: 10 } },
        { id: 'ves_hearthstone', name: 'Hearthstone', cost: 3, chapter: 4, effect: { allyHeal: 10, shelterDef: 1 } },
        { id: 'ves_daybreak', name: 'Daybreak', cost: 3, chapter: 4, effect: { command: 'daybreak' } },
        // Chapter 5: a flask of chowder, and the oil lamp in the window.
        { id: 'ves_chowder_flask', name: 'Hot Flask', cost: 1, chapter: 5, effect: { allyHeal: 14 } },
        { id: 'ves_oil_lamp', name: 'Night Light', cost: 1, chapter: 5, effect: { allySp: 10, shelterDef: 1 } },
        // Chapter 5, the second half: warm hands, a spare blanket, everyone round
        // the fire, and home.
        { id: 'ves_warm_hands', name: 'Warm Hands', cost: 1, chapter: 5, effect: { allyHeal: 12 } },
        { id: 'ves_spare_blanket', name: 'Spare Blanket', cost: 1, chapter: 5, effect: { shelterDef: 1, allyHeal: 6 } },
        { id: 'ves_fireside', name: 'Fireside', cost: 1, chapter: 5, effect: { command: 'fireside' } },
        { id: 'ves_home_fires', name: 'Home Fires', cost: 1, chapter: 5, effect: { allyHeal: 16, allyCalm: 6, shelterDef: 1 } },
        // The third wave: a kind heart, and soup that keeps you going.
        { id: 'ves_kind_heart', name: 'Kind Heart', cost: 1, chapter: 5, effect: { allyHeal: 10 } },
        { id: 'ves_hot_soup', name: 'Hot Soup', cost: 1, chapter: 5, effect: { command: 'hot_soup' } },
        // The fourth wave: a second pot, and tucking everyone in under the umbrella.
        { id: 'ves_second_pot', name: 'Second Pot', cost: 1, chapter: 5, effect: { allyHeal: 12, allySp: 4 } },
        { id: 'ves_tuck_in', name: 'Tuck In', cost: 1, chapter: 5, effect: { shelterHeal: 0.15 } },
        // Chapter 6 (draft): a big mug, a spare coat, a rug by the fire, the kettle singing,
        // warming everyone through, and the second kettle.
        { id: 'ves_big_mug', name: 'Big Mug', cost: 2, chapter: 6, effect: { allyHeal: 16 } },
        // (draft, 29 Nov 2026) One more jab: her FIGHT to 5 slashes, under Bramble's 6.
        { id: 'ves_quick_flick', name: 'Quick Flick', cost: 2, chapter: 6, effect: { allySlashes: 1 } },
        { id: 'ves_biscuit_tin', name: 'Biscuit Tin', cost: 1, chapter: 6, effect: { allyHeal: 8 } },
        { id: 'ves_extra_sugar', name: 'Extra Sugar', cost: 2, chapter: 6, effect: { allySp: 10 } },
        { id: 'ves_spare_coat', name: 'Spare Coat', cost: 2, chapter: 6, effect: { command: 'spare_coat' } },
        { id: 'ves_darned_socks', name: 'Darned Socks', cost: 2, chapter: 6, effect: { allyHeal: 16 } },
        { id: 'ves_hearth_rug', name: 'Hearth Rug', cost: 2, chapter: 6, effect: { allySp: 10, shelterDef: 1 } },
        { id: 'ves_round_of_tea', name: 'Round of Tea', cost: 2, chapter: 6, effect: { command: 'round_of_tea' } },
        { id: 'ves_toast', name: 'Toast', cost: 1, chapter: 6, effect: { allyHeal: 5, allySp: 3 } },
        { id: 'ves_kettle_song', name: 'Kettle Song', cost: 2, chapter: 6, effect: { allyHeal: 10, allyCalm: 5 } },
        { id: 'ves_mind_how_you_go', name: 'Mind How You Go', cost: 1, chapter: 6, effect: { allyCalm: 3, allyHeal: 5 } },
        { id: 'ves_warm_through', name: 'Warm Through', cost: 4, chapter: 6, effect: { command: 'warm_through' } },
        // (draft, 2 Dec 2026) Pick Up: a downed friend back up at full HP, or half HP for one still up.
        { id: 'ves_pick_up', name: 'Pick Up', cost: 4, chapter: 6, effect: { command: 'pick_up' } },
        { id: 'ves_warm_bed', name: 'Warm Bed', cost: 1, chapter: 6, effect: { shelterDef: 1 } },
        { id: 'ves_leftovers', name: 'Leftovers', cost: 1, chapter: 6, effect: { allyHeal: 8 } },
        { id: 'ves_second_kettle', name: 'Second Kettle', cost: 4, chapter: 6, effect: { allyHeal: 19, allySp: 12 } },
        { id: 'ves_look_after_you', name: 'Look After You', cost: 1, chapter: 6, effect: { allyHeal: 5, allyCalm: 2 } },
        { id: 'ves_always_a_spare', name: 'Always a Spare', cost: 2, chapter: 6, effect: { shelterHeal: 0.06, allyHeal: 10 } },
        // Chapter 7 (draft, 6 Dec 2026): learned at the sword school in Petalford (`requires`: 'dojo_lesson'). (Only one heal: her healing is already far up the heal ladder.)
        { id: 'ves_peppermints', name: 'Peppermints', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { allyHeal: 12 } },
      ],
    },
    {
      // Chapter 3: the weather itself. With her mother's umbrella back she
      // doesn't just catch the wind any more; she calls it.
      name: 'TEMPEST',
      icon: 'spells',
      color: '#5fa8ff',
      member: 'vesper',
      chapter: 3,
      skills: [
        { id: 'ves_after_rain', name: 'After the Rain', cost: 1, chapter: 3, effect: { allySp: 6, allyCalm: 4 } },
        { id: 'ves_parasol_spin', name: 'Parasol Spin', cost: 2, chapter: 3, effect: { command: 'spin' } },
        { id: 'ves_hailstorm', name: 'Hailstorm', cost: 3, chapter: 3, effect: { command: 'hailstorm' } },
        { id: 'ves_eye', name: 'Eye of the Storm', cost: 2, chapter: 3, effect: { gust: 1, shelterDef: 1 } },
        { id: 'ves_petrichor', name: 'Petrichor', cost: 2, chapter: 3, effect: { allySp: 6, allyCalm: 4 } },
        { id: 'ves_dew_point', name: 'Dew Point', cost: 1, chapter: 3, effect: { allyStrike: 4 } },
        { id: 'ves_black_cloud', name: 'Black Cloud', cost: 3, chapter: 3, effect: { allyStrike: 7, gust: 1 } },
        // Chapter 4: the umbrella as a lightning rod, and the monsoon.
        { id: 'ves_lightning_rod', name: 'Lightning Rod', cost: 2, chapter: 4, effect: { allyStrike: 6, gust: 1 } },
        { id: 'ves_static', name: 'Static', cost: 2, chapter: 4, effect: { allyStrike: 8 } },
        { id: 'ves_rainbow', name: 'Rainbow', cost: 3, chapter: 4, effect: { allyHeal: 8, allySp: 8, allyCalm: 5 } },
        { id: 'ves_monsoon', name: 'Monsoon', cost: 4, chapter: 4, effect: { command: 'monsoon' } },
        // Chapter 5: ball lightning, and a fog off the sea.
        { id: 'ves_ball_lightning', name: 'Ball Lightning', cost: 1, chapter: 5, effect: { allyStrike: 10, gust: 1 } },
        { id: 'ves_sea_fog', name: 'Low Cloud', cost: 1, chapter: 5, effect: { allyCalm: 6, allySp: 8 } },
        // Chapter 5, the second half: charged air, lightning across the sky, and
        // the biggest storm cloud there is.
        { id: 'ves_charged_air', name: 'Charged Air', cost: 1, chapter: 5, effect: { allyStrike: 10 } },
        { id: 'ves_sheet_lightning', name: 'Sheet Lightning', cost: 1, chapter: 5, effect: { command: 'sheet_lightning' } },
        { id: 'ves_supercell', name: 'Supercell', cost: 1, chapter: 5, effect: { command: 'supercell' } },
        // The third wave: the quiet before, and a charge that leaves one
        // enemy open to everyone's hits.
        { id: 'ves_calm_before', name: 'Calm Before', cost: 1, chapter: 5, effect: { allyCalm: 6, allySp: 6 } },
        { id: 'ves_charge', name: 'Static Charge', cost: 1, chapter: 5, effect: { command: 'charge' } },
        // The fourth wave: heavy air, and the thunderhead.
        { id: 'ves_heavy_air', name: 'Heavy Air', cost: 1, chapter: 5, effect: { allyStrike: 8, allyCalm: 4 } },
        { id: 'ves_thunderhead', name: 'Thunderhead', cost: 1, chapter: 5, effect: { allyMagic: 0.06, allyStrike: 10 } },
        // Chapter 6 (draft): the pressure dropping, thunder that goes on and on, a low that
        // leaves one enemy open, static in her hair, and dry lightning.
        { id: 'ves_pressure_drop', name: 'Pressure Drop', cost: 2, chapter: 6, effect: { allyStrike: 10, allyCalm: 5 } },
        { id: 'ves_far_thunder', name: 'Far Thunder', cost: 1, chapter: 6, effect: { allyStrike: 8 } },
        { id: 'ves_close_air', name: 'Close Air', cost: 1, chapter: 6, effect: { allyCalm: 3, allySp: 3 } },
        { id: 'ves_long_thunder', name: 'Long Thunder', cost: 2, chapter: 6, effect: { allyStrike: 16 } },
        { id: 'ves_forked', name: 'Forked Lightning', cost: 2, chapter: 6, effect: { command: 'forked' } },
        { id: 'ves_heavy_sky', name: 'Heavy Sky', cost: 1, chapter: 6, effect: { allyStrike: 8 } },
        { id: 'ves_low_pressure', name: 'Low Pressure', cost: 3, chapter: 6, effect: { command: 'low_pressure' } },
        { id: 'ves_storm_warning', name: 'Storm Warning', cost: 1, chapter: 6, effect: { allyStrike: 5, allyCalm: 2 } },
        { id: 'ves_static_hair', name: 'Static Hair', cost: 2, chapter: 6, effect: { allyStrike: 10, allySp: 6 } },
        { id: 'ves_crackle', name: 'Crackle', cost: 1, chapter: 6, effect: { allyStrike: 8 } },
        { id: 'ves_bolt_blue', name: 'Out of the Blue', cost: 1, chapter: 6, effect: { allyStrike: 5, allySp: 3 } },
        { id: 'ves_dry_lightning', name: 'Dry Lightning', cost: 5, chapter: 6, effect: { command: 'dry_lightning' } },
        { id: 'ves_storm_front', name: 'Storm Front', cost: 1, chapter: 6, effect: { allyStrike: 8 } },
        { id: 'ves_weather_eye', name: 'Weather Eye', cost: 2, chapter: 6, effect: { allyMagic: 0.05, allyStrike: 10 } },
        // Chapter 7 (draft, 6 Dec 2026): learned at the sword school in Petalford (`requires`: 'dojo_lesson').
        { id: 'ves_distant_rumble', name: 'Distant Rumble', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { allyStrike: 16 } },
        { id: 'ves_perfect_storm', name: 'Perfect Storm', cost: 6, chapter: 7, requires: 'dojo_lesson', effect: { allyMagic: 0.06, allyStrike: 10 } },
      ],
    },
    {
      // Chapter 5: the sea wind, and the rain that comes with it.
      name: 'BREEZE',
      icon: 'run',
      color: '#8fe0d0',
      member: 'vesper',
      chapter: 5,
      requires: 'ways_of_the_sea',
      skills: [
        { id: 'ves_sea_breeze', name: 'Cool Change', cost: 1, chapter: 5, effect: { command: 'sea_breeze' } },
        { id: 'ves_sail', name: 'Billow', cost: 1, chapter: 5, effect: { command: 'sail' } },
        { id: 'ves_salt_spray', name: 'Needle Rain', cost: 1, chapter: 5, effect: { allyStrike: 6, allyCalm: 6 } },
        { id: 'ves_downpour', name: 'Downpour', cost: 1, chapter: 5, effect: { command: 'downpour' } },
        { id: 'ves_rip_current', name: 'Whirl', cost: 1, chapter: 5, effect: { command: 'rip_current' } },
        { id: 'ves_storm_umbrella', name: 'Storm Umbrella', cost: 1, chapter: 5, effect: { shelterDef: 2, gust: 1 } },
        // The second half: a fair wind, light rain, still air, and clear skies.
        { id: 'ves_fair_wind', name: 'Fair Wind', cost: 1, chapter: 5, effect: { allyStrike: 8, allyHeal: 8 } },
        { id: 'ves_light_rain', name: 'Light Rain', cost: 1, chapter: 5, effect: { allyCalm: 6, allyHeal: 8 } },
        { id: 'ves_still_air', name: 'Still Air', cost: 1, chapter: 5, effect: { command: 'still_air' } },
        { id: 'ves_clear_skies', name: 'Clear Skies', cost: 2, chapter: 5, effect: { command: 'clear_skies' } },
        // The third wave: taking it easy, and a windbreak for everyone.
        { id: 'ves_easy_going', name: 'Easy Going', cost: 1, chapter: 5, effect: { allySp: 8, allyHeal: 6 } },
        { id: 'ves_windbreak', name: 'Windbreak', cost: 1, chapter: 5, effect: { command: 'windbreak' } },
        // The fourth wave: fresh air, and high spirits.
        { id: 'ves_fresh_air', name: 'Fresh Air', cost: 1, chapter: 5, effect: { allySp: 8, allyCalm: 6 } },
        { id: 'ves_high_spirits', name: 'High Spirits', cost: 1, chapter: 5, effect: { allyHeal: 10, allySp: 8, allyCalm: 6 } },
        // Chapter 6 (draft): clearing the air, a light wind, a fresh start, a slipstream,
        // kite weather, and good weather all round.
        { id: 'ves_clear_the_air', name: 'Clear the Air', cost: 2, chapter: 6, effect: { command: 'clear_air' } },
        { id: 'ves_open_window', name: 'Open Window', cost: 1, chapter: 6, effect: { allySp: 5 } },
        { id: 'ves_washing_line', name: 'Washing Line', cost: 1, chapter: 6, effect: { allyHeal: 5, allyCalm: 2 } },
        { id: 'ves_light_wind', name: 'Light Wind', cost: 2, chapter: 6, effect: { allySp: 8, allyHeal: 10 } },
        { id: 'ves_wind_behind', name: 'Wind Behind You', cost: 2, chapter: 6, effect: { command: 'wind_behind' } },
        { id: 'ves_fresh_start', name: 'Fresh Start', cost: 2, chapter: 6, effect: { allySp: 8, allyCalm: 5 } },
        { id: 'ves_spring_clean', name: 'Spring Clean', cost: 1, chapter: 6, effect: { allySp: 4, allyCalm: 2 } },
        { id: 'ves_slipstream', name: 'Slipstream', cost: 4, chapter: 6, effect: { command: 'slipstream' } },
        { id: 'ves_easy_breeze', name: 'Easy Does It', cost: 1, chapter: 6, effect: { allyHeal: 8 } },
        { id: 'ves_lift_the_mood', name: 'Lift the Mood', cost: 1, chapter: 6, effect: { allyCalm: 4 } },
        { id: 'ves_kite_weather', name: 'Kite Weather', cost: 4, chapter: 6, effect: { allyHeal: 19, allySp: 12 } },
        { id: 'ves_blue_sky', name: 'Blue Sky', cost: 1, chapter: 6, effect: { allyHeal: 5, allySp: 3 } },
        { id: 'ves_good_weather', name: 'Good Weather', cost: 4, chapter: 6, effect: { allyHeal: 19, allyCalm: 10, allySp: 12 } },
        { id: 'ves_bright_spells', name: 'Bright Spells', cost: 1, chapter: 6, effect: { allySp: 4, allyHeal: 5 } },
        { id: 'ves_fine_day', name: 'Fine Day', cost: 2, chapter: 6, effect: { allyHeal: 10, allyCalm: 5 } },
        // Chapter 7 (draft, 6 Dec 2026): learned at the sword school in Petalford (`requires`: 'dojo_lesson'). Her first attack spell of a battle lands harder (`allyOpening`).
        { id: 'ves_morning_air', name: 'Morning Air', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { allyOpening: 0.4 } },
      ],
    },
    {
      // Chapter 6 (draft): what she learns blowing the ash off the Ash Road with her umbrella.
      // Shown from the scene where she first does it ('ves_and_the_ash', ash_buried_road).
      name: 'HAZE',
      icon: 'run',
      color: '#b8b0a8',
      member: 'vesper',
      chapter: 6,
      requires: 'ves_and_the_ash',
      skills: [
        { id: 'ves_haze_blow', name: 'Blow Away', cost: 1, chapter: 6, effect: { command: 'blow_away' } },
        { id: 'ves_haze_puff', name: 'Puff', cost: 1, chapter: 6, effect: { allyStrike: 8 } },
        { id: 'ves_haze_grit', name: 'Grit', cost: 1, chapter: 6, effect: { allyStrike: 8, allyCalm: 4 } },
        { id: 'ves_haze_dust_off', name: 'Dust Off', cost: 1, chapter: 6, effect: { allyHeal: 8 } },
        { id: 'ves_haze_blind', name: 'Blind', cost: 2, chapter: 6, effect: { command: 'blind' } },
        { id: 'ves_haze_sting', name: 'Sting', cost: 1, chapter: 6, effect: { allyStrike: 5, allyCalm: 2 } },
        { id: 'ves_haze_settle', name: 'Let It Settle', cost: 2, chapter: 6, effect: { command: 'settle' } },
        { id: 'ves_haze_dust_devil', name: 'Dust Devil', cost: 2, chapter: 6, effect: { command: 'dust_devil' } },
        { id: 'ves_haze_still_day', name: 'Still Day', cost: 1, chapter: 6, effect: { allyCalm: 3, allySp: 3 } },
        { id: 'ves_haze_thick_air', name: 'Thick Air', cost: 2, chapter: 6, effect: { allyMagic: 0.05, allyStrike: 10 } },
        { id: 'ves_haze_murk', name: 'Murk', cost: 1, chapter: 6, effect: { allyStrike: 8 } },
        { id: 'ves_haze_dry_spell', name: 'Dry Spell', cost: 1, chapter: 6, effect: { allySp: 5 } },
        { id: 'ves_haze_whirlwind', name: 'Whirlwind', cost: 3, chapter: 6, effect: { command: 'whirlwind' } },
        { id: 'ves_haze_spin_out', name: 'Spin Out', cost: 1, chapter: 6, effect: { allyStrike: 8 } },
        { id: 'ves_haze_clean_sweep', name: 'Clean Sweep', cost: 3, chapter: 6, effect: { allyHeal: 14, allySp: 9 } },
        { id: 'ves_haze_swept_up', name: 'Swept Up', cost: 1, chapter: 6, effect: { allyHeal: 8 } },
        { id: 'ves_haze_low_sun', name: 'Low Sun', cost: 1, chapter: 6, effect: { allyStrike: 5, allyHeal: 5 } },
        { id: 'ves_haze_grey_sky', name: 'Grey Sky', cost: 5, chapter: 6, effect: { allyMagic: 0.12, allyStrike: 24, allyCalm: 12 } },
        { id: 'ves_haze_clear_eyes', name: 'Clear Eyes', cost: 2, chapter: 6, effect: { allyMagic: 0.05, allyCalm: 5 } },
        // Chapter 7 (draft, 6 Dec 2026): learned at the sword school in Petalford (`requires`: 'dojo_lesson').
        { id: 'ves_fine_dust', name: 'Fine Dust', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { allyStrike: 16 } },
      ],
    },
    {
      // Chapter 7 (draft, 6 Dec 2026): Ves's training montage at the Petalford dojo: the
      // umbrella as something light. A petal pressed flat on an enemy (the next hit on it lands twice as hard),
      // and a gust of blossom that gets bigger every time she does it. Hidden until 'dojo_flutter'.
      name: 'FLUTTER',
      icon: 'run',
      color: '#ffb0d0',
      member: 'vesper',
      chapter: 7,
      requires: 'dojo_flutter',
      skills: [
        { id: 'ves_flutter_pressed', name: 'Pressed Petal', cost: 4, chapter: 7, effect: { command: 'pressed_petal' } },
        { id: 'ves_flutter_featherweight', name: 'Featherweight', cost: 4, chapter: 7, effect: { allyStrike: 16 } },
        { id: 'ves_flutter_scrapbook', name: 'Scrapbook', cost: 4, chapter: 7, effect: { pressBonus: 0.25 } },
        { id: 'ves_flutter_gust', name: 'One More Gust', cost: 8, chapter: 7, effect: { command: 'one_more_gust' } },
        { id: 'ves_flutter_poise', name: 'Poise', cost: 4, chapter: 7, effect: { allyMagic: 0.05 } },
        { id: 'ves_flutter_and_another', name: 'And Another', cost: 4, chapter: 7, effect: { againBonus: 0.05 } },
      ],
    },
  ],
  // Bramble joins in chapter 3, so all his branches are chapter 3's. He goes
  // home from Lasthome and isn't back till later, so his chapter 4 stars are
  // waiting for him when he is (a page only shows while they're in the party).
  bramble: [
    {
      // His hatchet: chopping things, and things falling over.
      name: 'HATCHET',
      icon: 'fight',
      color: '#e0662c',
      member: 'bramble',
      chapter: 3,
      skills: [
        { id: 'bram_edge', name: 'Sharp Edge', cost: 1, chapter: 3, effect: { allyStrike: 5 } },
        { id: 'bram_swing', name: 'Big Swing', cost: 2, chapter: 3, effect: { allyFight: 0.2 } },
        { id: 'bram_timber', name: 'Timber!', cost: 2, chapter: 3, effect: { command: 'timber' } },
        { id: 'bram_woodsman', name: 'Woodsman', cost: 3, chapter: 3, effect: { allyStrike: 8, allyFight: 0.15 } },
        // Chapter 4: he's grown into the hatchet.
        { id: 'bram_two_hands', name: 'Two Hands', cost: 2, chapter: 4, effect: { allyFight: 0.25 } },
        { id: 'bram_fell', name: 'Fell', cost: 3, chapter: 4, effect: { command: 'fell' } },
        // Chapter 5: a boathook, and a really big swing.
        { id: 'bram_boathook', name: 'Long Reach', cost: 1, chapter: 5, effect: { allyStrike: 10 } },
        { id: 'bram_wide_swing', name: 'Wide Swing', cost: 1, chapter: 5, effect: { allyFight: 0.25 } },
        // Chapter 5, the second half: a keen edge, a notched handle, chips flying,
        // a woodpile, and the big one.
        { id: 'bram_keen_edge', name: 'Keen Edge', cost: 1, chapter: 5, effect: { allyStrike: 10 } },
        { id: 'bram_notched_handle', name: 'Notched Handle', cost: 1, chapter: 5, effect: { allyStrike: 10 } },
        { id: 'bram_splinters', name: 'Splinters', cost: 1, chapter: 5, effect: { command: 'splinters' } },
        { id: 'bram_woodpile', name: 'Woodpile', cost: 1, chapter: 5, effect: { allyStrike: 12 } },
        // One more chop, this late so the hero (with Crosscut by now) still hits hardest.
        { id: 'bram_backswing', name: 'Backswing', cost: 1, chapter: 5, effect: { allySlashes: 1 } },
        { id: 'bram_big_one', name: 'The Big One', cost: 2, chapter: 5, effect: { command: 'big_one' } },
        // The third wave: a whetstone, and a notch that shows where to hit.
        { id: 'bram_whetstone', name: 'Whetstone', cost: 1, chapter: 5, effect: { allyStrike: 6 } },
        { id: 'bram_notch', name: 'Mark It', cost: 1, chapter: 5, effect: { command: 'notch' } },
        // The fourth wave: a heavier head on the hatchet, and a proper lumberjack.
        { id: 'bram_heavy_head', name: 'Heavy Head', cost: 1, chapter: 5, effect: { allyStrike: 10 } },
        { id: 'bram_lumberjack', name: 'Lumberjack', cost: 2, chapter: 5, effect: { allyStrike: 14, allyCalm: 4 } },
        // Chapter 6 (draft): a fresh edge, a hardwood handle, hacking at everything, his full
        // weight behind it, and one clean split.
        { id: 'bram_fresh_edge', name: 'Fresh Edge', cost: 3, chapter: 6, effect: { allyStrike: 24 } },
        { id: 'bram_oiled_head', name: 'Oiled Head', cost: 1, chapter: 6, effect: { allyStrike: 8 } },
        { id: 'bram_good_swing', name: 'Good Swing', cost: 2, chapter: 6, effect: { allyFight: 0.1 } },
        { id: 'bram_hardwood', name: 'Hardwood Handle', cost: 3, chapter: 6, effect: { allyStrike: 24 } },
        { id: 'bram_chip_away', name: 'Chip Away', cost: 3, chapter: 6, effect: { command: 'chip_away' } },
        { id: 'bram_wedge', name: 'Splitting Wedge', cost: 2, chapter: 6, effect: { allyStrike: 16 } },
        { id: 'bram_hack_away', name: 'Hack Away', cost: 3, chapter: 6, effect: { command: 'hack_away' } },
        { id: 'bram_two_goes', name: 'Two Goes', cost: 2, chapter: 6, effect: { allyStrike: 16 } },
        { id: 'bram_full_weight', name: 'Full Weight', cost: 3, chapter: 6, effect: { allyFight: 0.2 } },
        { id: 'bram_grown_into_it', name: 'Grown Into It', cost: 2, chapter: 6, effect: { allyFight: 0.1 } },
        { id: 'bram_thwack', name: 'Thwack', cost: 2, chapter: 6, effect: { allyStrike: 16 } },
        { id: 'bram_clean_split', name: 'Clean Split', cost: 6, chapter: 6, effect: { command: 'clean_split' } },
        { id: 'bram_proper_axeman', name: 'Proper Axeman', cost: 3, chapter: 6, effect: { allyStrike: 14, allyFight: 0.09 } },
        // (draft, 29 Nov 2026, Patrick: more slashes for the friends, like the hero's) Two more chops: his FIGHT
        // to 6 slashes by the end of chapter 6, still one under the hero's, one over Ves's.
        { id: 'bram_double_chop', name: 'Double Chop', cost: 2, chapter: 6, effect: { allySlashes: 1 } },
        { id: 'bram_chop_chop', name: 'Chop Chop', cost: 2, chapter: 6, effect: { allySlashes: 1 } },
        { id: 'bram_log_pile', name: 'Log Pile', cost: 2, chapter: 6, effect: { allyStrike: 16 } },
        // Chapter 7 (draft, 6 Dec 2026): learned at the sword school in Petalford (`requires`: 'dojo_lesson'). More arm, and a sharper edge. (No seventh chop: with his late growth it put him past the hero.)
        { id: 'bram_big_arms', name: 'Big Arms', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { allyFight: 0.1 } },
        { id: 'bram_split_kindling', name: 'Split Kindling', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { allyStrike: 16 } },
      ],
    },
    {
      // His voice, which is the loudest thing in the forest.
      name: 'LUNGS',
      icon: 'talk',
      color: '#ffd25e',
      member: 'bramble',
      chapter: 3,
      skills: [
        { id: 'bram_loud', name: 'Big Lungs', cost: 1, chapter: 3, effect: { allyCalm: 4 } },
        { id: 'bram_flinch', name: 'Make Them Jump', cost: 2, chapter: 3, effect: { shorten: 0.15 } },
        { id: 'bram_war_cry', name: 'War Cry', cost: 2, chapter: 3, effect: { command: 'war_cry' } },
        { id: 'bram_echo', name: 'Echo', cost: 2, chapter: 3, effect: { allySp: 8, allyCalm: 3 } },
        // Chapter 4: louder still, and a whistle you can hear across a valley.
        { id: 'bram_bellow', name: 'Bellow', cost: 2, chapter: 4, effect: { shorten: 0.1, allyCalm: 5 } },
        { id: 'bram_whistle', name: 'Two-Finger Whistle', cost: 2, chapter: 4, effect: { command: 'whistle' } },
        // Chapter 5: a foghorn voice, and a sea shanty (badly).
        { id: 'bram_foghorn', name: 'Big Voice', cost: 1, chapter: 5, effect: { shorten: 0.1, allyCalm: 6 } },
        { id: 'bram_shanty', name: 'Marching Song', cost: 1, chapter: 5, effect: { allySp: 10, allyCalm: 4 } },
        // Chapter 5, the second half: loud and proud, good lungs, three cheers, a
        // voice that never runs out, and everybody singing.
        { id: 'bram_loud_proud', name: 'Loud and Proud', cost: 1, chapter: 5, effect: { allyCalm: 6, allySp: 6 } },
        { id: 'bram_good_lungs', name: 'Good Lungs', cost: 1, chapter: 5, effect: { allySp: 8, allyCalm: 4 } },
        { id: 'bram_cheer', name: 'Three Cheers', cost: 1, chapter: 5, effect: { command: 'cheer' } },
        { id: 'bram_bottomless', name: 'Bottomless', cost: 1, chapter: 5, effect: { allySp: 6, allyCalm: 6 } },
        { id: 'bram_sing_along', name: 'Sing-Along', cost: 2, chapter: 5, effect: { command: 'sing_along' } },
        // The third wave: more lungs, a clearer voice, and rallying everyone.
        { id: 'bram_deep_lungs', name: 'Deep Lungs', cost: 1, chapter: 5, effect: { allySp: 8 } },
        { id: 'bram_clear_voice', name: 'Clear Voice', cost: 1, chapter: 5, effect: { allyCalm: 6, allySp: 4 } },
        { id: 'bram_rally', name: 'Rally', cost: 1, chapter: 5, effect: { command: 'rally' } },
        // The fourth wave: piping up, and a voice like a town crier's.
        { id: 'bram_pipe_up', name: 'Pipe Up', cost: 1, chapter: 5, effect: { shorten: 0.05, allyCalm: 6 } },
        { id: 'bram_town_crier', name: 'Town Crier', cost: 1, chapter: 5, effect: { allySp: 10, allyCalm: 8 } },
        // Chapter 6 (draft): a big breath, never going hoarse, the top of his voice, loud
        // enough, and an encore.
        { id: 'bram_big_breath', name: 'Big Breath', cost: 3, chapter: 6, effect: { allySp: 9, allyCalm: 7 } },
        { id: 'bram_hum_along', name: 'Hum Along', cost: 1, chapter: 6, effect: { allyCalm: 4 } },
        { id: 'bram_lullaby', name: 'Lullaby', cost: 3, chapter: 6, effect: { command: 'lullaby' } },
        { id: 'bram_never_hoarse', name: 'Never Hoarse', cost: 3, chapter: 6, effect: { allyCalm: 7, allySp: 9 } },
        { id: 'bram_shout_out', name: 'Shout Out', cost: 2, chapter: 6, effect: { allySp: 10 } },
        { id: 'bram_top_voice', name: 'Top of His Voice', cost: 3, chapter: 6, effect: { allyCalm: 8, allySp: 9 } },
        { id: 'bram_whoop', name: 'Whoop', cost: 2, chapter: 6, effect: { allyCalm: 5, allySp: 6 } },
        { id: 'bram_loud_enough', name: 'Loud Enough', cost: 4, chapter: 6, effect: { shorten: 0.1, allyCalm: 10 } },
        { id: 'bram_big_mouth', name: 'Big Mouth', cost: 2, chapter: 6, effect: { allyCalm: 8 } },
        { id: 'bram_encore', name: 'Encore', cost: 4, chapter: 6, effect: { command: 'encore' } },
        { id: 'bram_second_verse', name: 'Second Verse', cost: 2, chapter: 6, effect: { allySp: 6, allyCalm: 5 } },
        { id: 'bram_chorus', name: 'Chorus', cost: 2, chapter: 6, effect: { allyHeal: 10, allyCalm: 5 } },
        { id: 'bram_last_word', name: 'Last Word', cost: 3, chapter: 6, effect: { allySp: 9, allyCalm: 7 } },
      ],
    },
    {
      // Being ten: small, sneaky, and with something in every pocket.
      name: 'SCAMP',
      icon: 'run',
      color: '#5fc27a',
      member: 'bramble',
      chapter: 3,
      skills: [
        { id: 'bram_pockets', name: 'Deep Pockets', cost: 1, chapter: 3, effect: { command: 'biscuit' } },
        { id: 'bram_sneak', name: 'Sneaky', cost: 1, chapter: 3, effect: { sneak: 0.5 } },
        { id: 'bram_slingshot', name: 'Slingshot', cost: 2, chapter: 3, effect: { command: 'slingshot' } },
        { id: 'bram_crumbs', name: 'Crumbs', cost: 2, chapter: 3, effect: { allyHeal: 12 } },
        { id: 'bram_scavenger', name: 'Scavenger', cost: 2, chapter: 3, effect: { goldBonus: 0.15 } },
        // Chapter 4: more pockets, more trouble.
        { id: 'bram_marbles', name: 'Marbles', cost: 2, chapter: 4, effect: { command: 'marbles' } },
        { id: 'bram_lucky_stone', name: 'Lucky Stone', cost: 1, chapter: 4, effect: { sneak: 0.5, goldBonus: 0.1 } },
        // Chapter 5: a crab in the pocket, and a lot of shells.
        { id: 'bram_pocket_crab', name: 'Pocket Snack', cost: 1, chapter: 5, effect: { allyHeal: 14 } },
        { id: 'bram_shell_collector', name: 'Magpie', cost: 1, chapter: 5, effect: { sneak: 0.5, goldBonus: 0.1 } },
        // Chapter 5, the second half: quiet feet, a stash of snacks, hand-me-downs,
        // conkers, and not being there at all.
        { id: 'bram_quiet_feet', name: 'Quiet Feet', cost: 1, chapter: 5, effect: { sneak: 0.25 } },
        { id: 'bram_snack_stash', name: 'Snack Stash', cost: 1, chapter: 5, effect: { allyHeal: 12 } },
        { id: 'bram_hand_me_downs', name: 'Hand-Me-Downs', cost: 1, chapter: 5, effect: { allyHeal: 10, allyStrike: 4 } },
        { id: 'bram_conkers', name: 'Conkers', cost: 1, chapter: 5, effect: { command: 'conkers' } },
        { id: 'bram_not_there', name: 'Not There', cost: 2, chapter: 5, effect: { sneak: 0.5, allyStrike: 8 } },
        // The third wave: sand in their eyes, ducking for cover, and shouting
        // a warning.
        { id: 'bram_pocket_sand', name: 'Pocket Sand', cost: 1, chapter: 5, effect: { command: 'pocket_sand' } },
        { id: 'bram_duck_cover', name: 'Duck and Cover', cost: 1, chapter: 5, effect: { allyHeal: 8, sneak: 0.25 } },
        { id: 'bram_look_out', name: 'Look Out', cost: 1, chapter: 5, effect: { command: 'look_out' } },
        // The fourth wave: sly, and a hiding spot with snacks in it.
        { id: 'bram_sly', name: 'Sly', cost: 1, chapter: 5, effect: { sneak: 0.25, allyStrike: 4 } },
        { id: 'bram_hiding_spot', name: 'Hiding Spot', cost: 1, chapter: 5, effect: { hideHeal: 0.4 } },
        // Chapter 6 (draft): stones for everyone, full pockets, squeezing through, being
        // sneakier still, and a snack break.
        { id: 'bram_stones', name: 'Stones', cost: 3, chapter: 6, effect: { command: 'stones' } },
        { id: 'bram_good_arm', name: 'Good Arm', cost: 1, chapter: 6, effect: { allyStrike: 8 } },
        { id: 'bram_full_pockets', name: 'Full Pockets', cost: 3, chapter: 6, effect: { allyHeal: 24 } },
        { id: 'bram_trip_wire', name: 'Trip Wire', cost: 3, chapter: 6, effect: { command: 'trip_wire' } },
        { id: 'bram_spare_biscuit', name: 'Spare Biscuit', cost: 2, chapter: 6, effect: { allyHeal: 16 } },
        { id: 'bram_squeeze', name: 'Squeeze Through', cost: 3, chapter: 6, effect: { sneak: 0.25, allyHeal: 14 } },
        { id: 'bram_small_enough', name: 'Small Enough', cost: 2, chapter: 6, effect: { sneak: 0.2 } },
        { id: 'bram_sneakier', name: 'Sneakier', cost: 3, chapter: 6, effect: { sneak: 0.25, allyStrike: 14 } },
        { id: 'bram_creep_up', name: 'Creep Up', cost: 2, chapter: 6, effect: { sneak: 0.12, allyStrike: 10 } },
        { id: 'bram_nobody_saw', name: 'Nobody Saw', cost: 2, chapter: 6, effect: { hideHeal: 0.2 } },
        { id: 'bram_snack_break', name: 'Snack Break', cost: 3, chapter: 6, effect: { command: 'snack_break' } },
        { id: 'bram_crumbs_everywhere', name: 'Sticky Fingers', cost: 2, chapter: 6, effect: { allyHeal: 16 } },
        { id: 'bram_up_to_something', name: 'Up to Something', cost: 3, chapter: 6, effect: { sneak: 0.18, allyStrike: 14 } },
        // Chapter 7 (draft, 6 Dec 2026): learned at the sword school in Petalford (`requires`: 'dojo_lesson').
        { id: 'bram_catapult', name: 'Catapult', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { allyStrike: 16 } },
      ],
    },
    {
      // Chapter 5: what the sea taught him. It isn't shown until the end of the
      // chapter (`requires`: a scene that must have played, see skillPages).
      name: 'CHILL',
      icon: 'defend',
      color: '#6fc8f0',
      member: 'bramble',
      chapter: 5,
      requires: 'my_turn',
      skills: [
        { id: 'bram_deep_breath', name: 'Count to Ten', cost: 1, chapter: 5, effect: { command: 'deep_breath' } },
        { id: 'bram_cannonball', name: 'Cannonball', cost: 1, chapter: 5, effect: { command: 'cannonball' } },
        { id: 'bram_lifeline', name: 'Hand Up', cost: 1, chapter: 5, effect: { command: 'lifeline' } },
        { id: 'bram_chillin', name: "Chillin'", cost: 1, chapter: 5, effect: { fearless: true, allyCalm: 4 } },
        { id: 'bram_wade_in', name: 'Stand Firm', cost: 1, chapter: 5, effect: { command: 'wade_in' } },
        // The second half: a brave face, feet on the bottom, keeping calm, and
        // "I've got you."
        { id: 'bram_brave_face', name: 'Brave Face', cost: 1, chapter: 5, effect: { allyCalm: 6, allyHeal: 6 } },
        { id: 'bram_feet_down', name: 'Feet Down', cost: 1, chapter: 5, effect: { allyHeal: 10 } },
        { id: 'bram_keep_calm', name: 'Keep Calm', cost: 1, chapter: 5, effect: { allyCalm: 8, allyHeal: 8 } },
        { id: 'bram_got_you', name: "I've Got You", cost: 2, chapter: 5, effect: { command: 'got_you' } },
        // The third wave: steady breathing, and shaking it off.
        { id: 'bram_steady_breath', name: 'Steady Breath', cost: 1, chapter: 5, effect: { allyCalm: 6, allySp: 6 } },
        { id: 'bram_shake_off', name: 'Shake It Off', cost: 2, chapter: 5, effect: { command: 'shake_off' } },
        // The fourth wave: a cool head, and nerves of steel.
        { id: 'bram_cool_head', name: 'Cool Head', cost: 1, chapter: 5, effect: { allyCalm: 6, allyHeal: 8 } },
        { id: 'bram_nerves', name: 'Nerves of Steel', cost: 1, chapter: 5, effect: { allyHeal: 12, allySp: 8 } },
        // Chapter 6 (draft): steadying everyone, slow breaths, brave enough, and hardly scared at all.
        { id: 'bram_steady_now', name: 'Steady Now', cost: 3, chapter: 6, effect: { command: 'steady_now' } },
        { id: 'bram_breathe_out', name: 'Breathe Out', cost: 1, chapter: 6, effect: { allyCalm: 4 } },
        { id: 'bram_back_to_back', name: 'Back to Back', cost: 3, chapter: 6, effect: { command: 'back_to_back' } },
        { id: 'bram_slow_breaths', name: 'Slow Breaths', cost: 3, chapter: 6, effect: { allyCalm: 7, allyHeal: 14 } },
        { id: 'bram_chin_up', name: 'Chin Up', cost: 2, chapter: 6, effect: { allyHeal: 16 } },
        { id: 'bram_brave_enough', name: 'Brave Enough', cost: 3, chapter: 6, effect: { allyCalm: 7, allyHeal: 14 } },
        { id: 'bram_not_scared', name: 'Not Scared', cost: 2, chapter: 6, effect: { allyCalm: 5, allyHeal: 10 } },
        { id: 'bram_stand_tall', name: 'Stand Tall', cost: 2, chapter: 6, effect: { allyHeal: 16 } },
        { id: 'bram_hardly_scared', name: 'Hardly Scared', cost: 4, chapter: 6, effect: { allyHeal: 19, allySp: 12 } },
        { id: 'bram_keep_going', name: 'Keep Going', cost: 2, chapter: 6, effect: { allySp: 10 } },
        { id: 'bram_steady_hands', name: 'Steady Hands', cost: 3, chapter: 6, effect: { allyHeal: 14, allyCalm: 7 } },
        // Chapter 7 (draft, 6 Dec 2026): learned at the sword school in Petalford (`requires`: 'dojo_lesson'). After a friend's been hit, his next FIGHT or spell lands harder (`protective`).
        { id: 'bram_hands_off', name: 'Hands Off Them', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { protective: 0.35 } },
      ],
    },
    {
      // Chapter 6 (draft): digging, which nobody in Hearth is better at than a ten-year-old.
      // Hidden until he's taught to dig in Hearth (`requires`: the scene 'dig_lesson', not
      // written yet; see notes/docs/skills-ch6-2026-11-22.md).
      name: 'ASH',
      icon: 'run',
      color: '#a89a8c',
      member: 'bramble',
      chapter: 6,
      requires: 'dig_lesson',
      skills: [
        { id: 'bram_burrow', name: 'Burrow', cost: 2, chapter: 6, effect: { command: 'burrow' } },
        { id: 'bram_loose_soil', name: 'Loose Soil', cost: 1, chapter: 6, effect: { allyStrike: 8 } },
        { id: 'bram_dig_up', name: 'Dig Up', cost: 2, chapter: 6, effect: { command: 'dig_up' } },
        { id: 'bram_dirty_hands', name: 'Dirty Hands', cost: 2, chapter: 6, effect: { allyHeal: 16 } },
        { id: 'bram_spade_hands', name: 'Spade Hands', cost: 3, chapter: 6, effect: { allyStrike: 14, sneak: 0.25 } },
        { id: 'bram_head_first', name: 'Head First', cost: 2, chapter: 6, effect: { sneak: 0.2 } },
        { id: 'bram_shovelful', name: 'Shovelful', cost: 3, chapter: 6, effect: { command: 'shovelful' } },
        { id: 'bram_sinkhole', name: 'Sinkhole', cost: 2, chapter: 6, effect: { command: 'sinkhole' } },
        { id: 'bram_strong_back', name: 'Strong Back', cost: 2, chapter: 6, effect: { allyStrike: 16 } },
        { id: 'bram_deep_down', name: 'Deep Down', cost: 2, chapter: 6, effect: { hideHeal: 0.2, allyHeal: 10 } },
        { id: 'bram_snug', name: 'Snug', cost: 2, chapter: 6, effect: { hideHeal: 0.2 } },
        { id: 'bram_trench', name: 'Dig a Trench', cost: 3, chapter: 6, effect: { command: 'trench' } },
        { id: 'bram_bury_it', name: 'Bury It', cost: 2, chapter: 6, effect: { allyStrike: 16 } },
        { id: 'bram_mole', name: 'Mole', cost: 2, chapter: 6, effect: { sneak: 0.12, allyHeal: 10 } },
        { id: 'bram_tunneller', name: 'Tunneller', cost: 3, chapter: 6, effect: { allyStrike: 14, sneak: 0.25 } },
        { id: 'bram_dig_deep', name: 'Dig Deep', cost: 2, chapter: 6, effect: { allyStrike: 16 } },
        { id: 'bram_cave_in', name: 'Cave In', cost: 6, chapter: 6, effect: { command: 'cave_in' } },
        { id: 'bram_know_the_ground', name: 'Know the Ground', cost: 2, chapter: 6, effect: { allyStrike: 10, allyCalm: 5 } },
        { id: 'bram_never_lost', name: 'Never Lost', cost: 2, chapter: 6, effect: { allySp: 10 } },
        // Chapter 7 (draft, 6 Dec 2026): learned at the sword school in Petalford (`requires`: 'dojo_lesson').
        { id: 'bram_spadework', name: 'Spadework', cost: 4, chapter: 7, requires: 'dojo_lesson', effect: { allyStrike: 12 } },
      ],
    },
    {
      // Chapter 7 (draft, 6 Dec 2026): Bramble's training montage at the Petalford dojo. Spitting on his
      // hands (his next hit lands twice as hard), shaking a whole tree over them (one to three things fall on
      // everyone), and going out on a limb (harder hits, but he gets hurt more). Hidden until 'dojo_bark'.
      name: 'BARK',
      icon: 'fight',
      color: '#b07a4a',
      member: 'bramble',
      chapter: 7,
      requires: 'dojo_bark',
      skills: [
        { id: 'bram_bark_spit', name: 'Spit on Hands', cost: 4, chapter: 7, effect: { command: 'spit_on_hands' } },
        { id: 'bram_bark_fingers', name: 'Strong Fingers', cost: 4, chapter: 7, effect: { allyFight: 0.1 } },
        { id: 'bram_bark_shake', name: 'Shake the Tree', cost: 6, chapter: 7, effect: { command: 'shake_tree' } },
        { id: 'bram_bark_limb', name: 'Out on a Limb', cost: 4, chapter: 7, effect: { allyFight: 0.25, allyReckless: 0.2 } },
        { id: 'bram_bark_top', name: 'Top Branch', cost: 4, chapter: 7, effect: { allyStrike: 16 } },
      ],
    },
  ],
};

// Chapter 7, wave 2 (draft, 6 Dec 2026; plan in notes/docs/skills-ch7-wave2.md). The new rows live in
// src/data/skills7/ (hero.js, ves.js, bramble.js: one section each for tricks, sharpenings, spells and field moves;
// graft.js: the team-up halves and twists), so several builders can add rows without editing this file.
//
// The story order of the scene flags a chapter 7 skill can wait for (`requires`): rows added to a branch are
// sorted by it, so a branch's chain follows the story. 'dojo_together' (Sorrel's team-up lesson) plays when you
// pass back through Petalford after the bell. A flag not listed here sorts last.
export const SKILL_FLAG_ORDER = [
  'dojo_lesson', 'dojo_bloom', 'dojo_flutter', 'dojo_bark', 'tw_crowns', 'bell_rung', 'dojo_together', 'first_ride',
  'moat_lesson', 'mask_maker', 'festival_rite', 'keep_floors', 'pilgrims_pass', 'small_gates', 'hero_hook',
  'split_ropes', 'frozen_falls', 'gorge_wind', 'mist_lesson', 'paper_yard',
];
// Where a skill's description is (text/), first file first: the old ones in skills.txt, chapter 7's wave 2 in a
// file per kind, so the builders of each kind never edit the same text file.
export const SKILL_TEXT_FILES = ['skills/skills.txt', 'skills/ch7_tricks.txt', 'skills/ch7_spells.txt', 'skills/ch7_field.txt', 'skills/ch7_graft.txt'];
const flagRank = (row) => {
  if (!row.requires) return -1;
  const at = SKILL_FLAG_ORDER.indexOf(row.requires);
  return at < 0 ? SKILL_FLAG_ORDER.length : at;
};

// Appends `rows` to the branch called `name` on a page (an array of branches), keeping the branch's own rows
// first. The new rows go in flag order (above; rows with the same flag keep the order they were written in),
// sharpenings (`sharpen`) after all the rest (as every chapter's do), and a side star (`side`) straight after the
// star it hangs off (`needsSkill`) when that star is among the new rows. `chapter` is 7 when left out, and a
// row's `branch` key (which branch it's for) is dropped. Throws if the page has no such branch.
export function growBranch(page, name, rows) {
  if (!rows.length) return;
  const branch = page.find((b) => b.name === name);
  if (!branch) throw new Error(`skills.js: no ${name} branch for ${rows.map((r) => r.id).join(', ')}`);
  const clean = rows.map(({ branch: _branch, ...row }) => ({ chapter: 7, ...row }));
  const main = clean.filter((row) => !row.side);
  const sides = clean.filter((row) => row.side);
  const sorted = [
    ...main.filter((row) => !row.effect?.sharpen).sort((a, b) => flagRank(a) - flagRank(b)),
    ...main.filter((row) => row.effect?.sharpen).sort((a, b) => flagRank(a) - flagRank(b)),
  ];
  for (const side of sides) {
    // After its own star, and after any side stars already hanging off it.
    let at = sorted.findIndex((row) => row.id === side.needsSkill);
    if (at < 0) at = sorted.length - 1;
    while (sorted[at + 1]?.side && sorted[at + 1].needsSkill === side.needsSkill) at++;
    sorted.splice(at + 1, 0, side);
  }
  branch.skills.push(...sorted);
}

// Adds a page's wave 2 rows, each to the branch its `branch` key names.
function growPage(page, ...lists) {
  const byBranch = new Map();
  for (const row of lists.flat()) {
    if (!byBranch.has(row.branch)) byBranch.set(row.branch, []);
    byBranch.get(row.branch).push(row);
  }
  for (const [name, rows] of byBranch) growBranch(page, name, rows);
}

// GRAFT (draft, 6 Dec 2026): team-ups, moves for two or all three of the party at once, one branch on every page,
// hidden until Sorrel's team-up lesson ('dojo_together'). A half is `teamUp: '<id>'` (src/data/teamUps.js); the
// team-up works once every member has learnt theirs. A twist is a side star, `teamTwist: '<id>'`. `graft: true`
// tells the skills screen to draw this branch's stars as the graft crest (skillsMenu.js, drawGraftStar).
const graftBranch = (member) => ({
  name: 'GRAFT',
  icon: 'talk',
  color: '#e8c35a',
  ...(member ? { member } : {}),
  chapter: 7,
  requires: 'dojo_together',
  graft: true,
  skills: [],
});
SKILL_BRANCHES.push(graftBranch(null));
MEMBER_SKILL_BRANCHES.vesper.push(graftBranch('vesper'));
MEMBER_SKILL_BRANCHES.bramble.push(graftBranch('bramble'));

growPage(SKILL_BRANCHES, HERO7_TRICKS, HERO7_SPELLS, HERO7_FIELD, HERO7_SHARPEN);
growPage(MEMBER_SKILL_BRANCHES.vesper, VES7_TRICKS, VES7_SPELLS, VES7_FIELD, VES7_SHARPEN);
growPage(MEMBER_SKILL_BRANCHES.bramble, BRAMBLE7_TRICKS, BRAMBLE7_SPELLS, BRAMBLE7_FIELD, BRAMBLE7_SHARPEN);
growBranch(SKILL_BRANCHES, 'GRAFT', HERO_GRAFT);
growBranch(MEMBER_SKILL_BRANCHES.vesper, 'GRAFT', VES_GRAFT);
growBranch(MEMBER_SKILL_BRANCHES.bramble, 'GRAFT', BRAMBLE_GRAFT);

// Every skill there is, the hero's and the members'.
export const ALL_SKILL_BRANCHES = [...SKILL_BRANCHES, ...Object.values(MEMBER_SKILL_BRANCHES).flat()];

// Branches as they stand in `chapter`: each with only the skills you can
// learn by then, and branches with none left out.
function grownBy(branches, chapter, seen = []) {
  return branches
    .filter((branch) => !branch.requires || seen.includes(branch.requires))
    // A skill can wait for a scene too (`requires`): Nova stays hidden till the
    // end of chapter 5, so the tree doesn't give it away.
    // (draft, 29 Nov 2026) A skill for a secret weapon (`needsWeapon`: Starfall and the Fallen Star) isn't on the
    // tree at all till you own it (or learned it before), so the tree doesn't give the secret away.
    .map((branch) => ({ ...branch, skills: branch.skills.filter((skill) => (skill.chapter ?? 1) <= chapter && (!skill.requires || seen.includes(skill.requires))
      && (!skill.needsWeapon || (HERO_STATE.weapons ?? []).includes(skill.needsWeapon) || (HERO_STATE.skills ?? []).includes(skill.id))) }))
    .filter((branch) => branch.skills.length);
}

// A branch with `requires` (a scene id) only shows once that scene is in
// `seen` (WORLD_STATE.seenScenes): the hero's TIDE and Ves's BREEZE wait for
// Haddock's lesson 'ways_of_the_sea' (Gullrest); Bramble's CHILL for 'my_turn'.
// Chapter 6 (draft): Ves's HAZE waits for 'ves_and_the_ash'; the hero's CINDER for
// 'smiths_lesson' and Bramble's ASH for 'dig_lesson' (both scenes still to be written).
// The tree as it stands in `chapter`, as pages: the hero's, then one for each
// of whoever's in the party (`members`, ids) who has branches. Each page is
// { member (null for the hero), branches }.
export function skillPages(chapter = 1, members = [], seen = []) {
  const pages = [{ member: null, branches: grownBy(SKILL_BRANCHES, chapter, seen) }];
  for (const id of members) {
    const branches = grownBy(MEMBER_SKILL_BRANCHES[id] ?? [], chapter, seen);
    if (branches.length) pages.push({ member: id, branches });
  }
  return pages;
}
