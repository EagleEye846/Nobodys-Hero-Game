import { PUPPET_STAGE } from './puppetStage.js';
import { CORRIE_STAGE } from './corrieStage.js';
import { FAIRWEATHER_STAGE } from './fairweatherStage.js';
import { OLM_STAGE } from './olmStage.js';
import { TALLY_STAGE } from './tallyStage.js';
import { WARDEN_STAGE } from './wardenStage.js';
import { TARRY_STAGE } from './tarryStage.js';
import { GULPER_STAGE } from './gulperStage.js';
import { USURPER_STAGE } from './usurperStage.js';
import { CRAB_STAGE } from './crabStage.js';
// (draft) The Heath Hart's finale stage (22 November 2026).
import { HART_STAGE } from './hartStage.js';
// (draft) The Barrow Tortoise's finale stage (22 November 2026).
import { TORTOISE_STAGE } from './tortoiseStage.js';
// The Cinderwyrm, every phase: too big for the stage, drawn from ready-made pictures (5 Dec 2026).
import { WYRM_STAGE } from './wyrmStage.js';
// (draft, 23 Nov 2026) Highflyer, chapter 6's star guardian: kiteStage.js.
import { KITE_STAGE } from './kiteStage.js';
// (draft, 24 Nov 2026) Old No. 2, the Cinderford Engine: its finale, ALL HANDS (engineStage.js).
import { ENGINE_STAGE } from './engineStage.js';
// (draft, 24 Nov 2026) Shellback, the Slag Rivers' midboss: its finale, NO VISITORS (shellStage.js).
import { SHELL_STAGE } from './shellStage.js';
// (draft, 27 Nov 2026) The Long Mare, the High Downs' midboss: her finale, THE WHOLE HILL (mareStage.js).
import { MARE_STAGE } from './mareStage.js';
// (draft, 4 Dec 2026) Ferris at the cave mouth: the dragon takes him (ferrisStage.js).
import { FERRIS_STAGE } from './ferrisStage.js';
// (draft, 6 Dec 2026) The Gate Twins' ultimate, THE GATE SHUTS (twinsStage.js).
import { TWINS_STAGE } from './twinsStage.js';
// (draft, 11 Dec 2026) The Screen Tiger: in and out of the paint, the box as the screen, A HUNDRED TIGERS (tigerStage.js).
import { TIGER_STAGE } from './tigerStage.js';
// (draft, 14 Dec 2026) The Grand Prize: the judges, the crowd along the front, SUDDEN DEATH (prizeStage.js).
import { PRIZE_STAGE } from './prizeStage.js';

// Stage effects a boss's phase can bring with it (`stage: '<name>'` on the
// phase, see the phases notes in battleScene.js): things that happen to the
// whole battle while that phase lasts, beyond what its attacks do. Each is an
// object of hooks, all optional:
//
//   start(battle, foe)              as the phase starts; returns what it
//                                   keeps (battle.stageState)
//   cue(battle, foe, name)          a `{ cue: name }` step of a beat
//   update(battle, dt)              every frame
//   drawBack(ctx, battle)           over the backdrop, before anyone's drawn
//   drawFoe(ctx, battle, foe, x, y, w, h)
//                                   draws the boss itself; returns true if it
//                                   did (or false to let the battle draw it)
//   drawOver(ctx, battle)           over the stage, under the box
//   boxSway(battle)                 { x, y } the box hangs off true by (it
//                                   only looks moved: see drawBox)
//   drawRigging(ctx, battle, sway)  what the box hangs from
//   drawBoxBack(ctx, battle, open)  in UI space: the box's back, instead
//                                   of the usual black (true if it drew)
//   drawBoxBorder(ctx, battle, open)
//                                   in UI space: its border, likewise
//   buttons(battle, commands)       per command button { dx, dy, turn, label }
//   drawStrings(ctx, battle, commands, sway)
//                                   in UI space, under the buttons
//   drawUi(ctx, battle)             in UI space, over the panel
//   sea(battle, soothed)            once a turn as its attack starts: the
//                                   water it puts in the box (tools.sea)
//   boxTurn(battle)                 radians the box is turned by (only how
//                                   it looks, like boxSway)
//   turnStart(battle)               as each enemy turn starts, after its
//                                   attacks are chosen: rules for the turn
//                                   (Madam Fairweather's deck sets
//                                   soul.mover and hud.BOX.deck)
//   beforeAttacks(battle, dt)       every frame of a turn, before the
//                                   attacks move
//   leave(battle, foe, how)         it's beaten or spared
//   skip(battle, foe)               straight to how things are once the
//                                   phase's beat is over (for previews)
//
// World-space hooks draw in the stage's pixels; UI-space ones at UI_SCALE.
export const STAGE_EFFECTS = {
  // King Peptup's last act: the puppet with a light in it (rumbold.js).
  puppet: PUPPET_STAGE,
  // Corrie, the Tidecaller's four phases: the tide, the whirlpool, the lamp (corrie.js).
  corrie: CORRIE_STAGE,
  // Madam Fairweather, the Figurehead: the box turns, star-light rings her (fairweather.js).
  fairweather: FAIRWEATHER_STAGE,
  // Quire, the Welcome Register: says each clerk's game's rule the first time (tally.js).
  tally: TALLY_STAGE,
  // The Pale Olm: says each of its games' rule the first time (pudding.js). (draft)
  olm: OLM_STAGE,
  // The Warden of the Gate's finale, FINAL JUDGEMENT: the dark, the statue looming and alight (warden.js). (draft)
  warden: WARDEN_STAGE,
  // Captain Tarry's last phase: nothing until his finale, then the storm and the torn wall (captain_tarry.js). (draft)
  tarry: TARRY_STAGE,
  // Old Gulper's finale, THE LAST GULP: he looms, the tower goes dark, the box tears out over the stage (old_gulper.js). (draft)
  gulper: GULPER_STAGE,
  // The Usurper's LIT phase: nothing until his finale, then the dark, him looming, the torn box (usurperFinale.js). (draft)
  usurper: USURPER_STAGE,
  // The Dowager Crab: only her finale, THE LAST BATH (dowager_crab.js). (draft)
  crab: CRAB_STAGE,
  // The Heath Hart's kindled phase: nothing until his finale, THE HEATH BURNS (heath_hart.js). (draft)
  hart: HART_STAGE,
  // The Barrow Tortoise's flower phase: nothing until its finale, STILL GROWING (barrow_tortoise.js). (draft)
  tortoise: TORTOISE_STAGE,
  // The Cinderwyrm, all four phases: beside the box with its head over the corner, then far back with its wings round it (cinderwyrm.js).
  wyrm: WYRM_STAGE,
  kite: KITE_STAGE,
  // Old No. 2, the Cinderford Engine's ALL HOSES phase: nothing until its finale, ALL HANDS (cinderford_engine.js). (draft)
  engine: ENGINE_STAGE,
  // Shellback's ALL CLAWS phase: nothing until its finale, NO VISITORS (shellback.js). (draft)
  shell: SHELL_STAGE,
  // The Long Mare's WHOLE HILL phase: nothing until her finale, THE WHOLE HILL (long_mare.js). (draft)
  mare: MARE_STAGE,
  // Ferris's last phase: nothing until his finishing move, then the fire, the jaws, the shield (ferris.js). (draft)
  ferris: FERRIS_STAGE,
  // The Gate Twins' AS ONE phase: nothing until their ultimate, THE GATE SHUTS (gate_twin_loud.js). (draft)
  twins: TWINS_STAGE,
  // The Screen Tiger's whole fight (screen_tiger.js). (draft)
  tiger: TIGER_STAGE,
  // The Grand Prize's whole fight (grand_prize.js). (draft)
  prize: PRIZE_STAGE,
};
