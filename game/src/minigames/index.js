import { FishingGame } from './boxFishing.js';
import { CrabRaceGame } from './crabRace.js';
import { LockRaceGame } from './lockRace.js';
import { GullCatchGame } from './gullCatch.js';
import { GoldfishGame } from './goldfishScoop.js';
import { RingTossGame } from './ringToss.js';
import { PetalCatchGame } from './petalCatch.js';
import { PrizeTray } from './prizeTray.js';
import { MaskMatchGame } from './maskMatch.js';
import { TopDuelGame } from './topDuel.js';
import { CorkGalleryGame } from './corkGallery.js';
import { DrumAlongGame } from './drumAlong.js';
import { FuseLightGame } from './fuseLight.js';
import { RicePoundGame } from './ricePound.js';
import { UmbrellaTwirlGame } from './umbrellaTwirl.js';
import { QuietRoundGame } from './quietRound.js';
import { ThreeLeggedGame } from './threeLegged.js';
import { DangoStackGame } from './dangoStack.js';
import { KiteFlyingGame } from './kiteFlying.js';
import { PaperBoatsGame } from './paperBoats.js';

// (draft, 12 Dec 2026) The Moat's four optional minigames, started from a prop with `moatGame` (Z on it):
//   moatGame: 'fishing'   the peg in mt_3; with `castle: true`, the sea wall bollard in mt_7 (castle-side casts)
//   moatGame: 'crabs'     Odo in mt_3
//   moatGame: 'boat'      Dibs in mt_4 (after mt4_crossed)
//   moatGame: 'gulls'     the crust seller in mt_7
// The room hands itself over and gets itself back when you leave the game. Test page: tools/moatGames.html.
export const MOAT_GAMES = {
  fishing: (back, prop, overworld) => new FishingGame(back, { castle: Boolean(prop.castle), overworld }),
  crabs: (back) => new CrabRaceGame(back),
  boat: (back) => new LockRaceGame(back),
  gulls: (back) => new GullCatchGame(back),
  // (draft, 14 Dec 2026) The festival night's stalls (fn_6): goldfish scooping, ring toss, petal catch, and the prize
  // tray of joke prizes (Blossom Tokens). Kit and rules: stallKit.js. Test page: tools/stallGames.html.
  goldfish: (back) => new GoldfishGame(back),
  rings: (back) => new RingTossGame(back),
  petals: (back) => new PetalCatchGame(back),
  prizes: (back) => new PrizeTray(back),
  // (draft, 14 Dec 2026, batch C) fn_7 mask match and top duel, fn_8 the cork-gun gallery, fn_9 drum-along.
  masks: (back) => new MaskMatchGame(back),
  tops: (back) => new TopDuelGame(back),
  gallery: (back) => new CorkGalleryGame(back),
  drums: (back) => new DrumAlongGame(back),
  // (draft, 14 Dec 2026, batch D) fn_13, the firework-maker's barge: lighting the fuses.
  fuses: (back) => new FuseLightGame(back),
  // (draft, 15 Dec 2026, batch F) The contest's four rounds on the stage (fn_19 to fn_22; contestKit.js), started by a
  // scene's `minigame` step, which plays its `after` scene when the round hands the room back.
  pound: (back) => new RicePoundGame(back),
  twirl: (back) => new UmbrellaTwirlGame(back),
  quiet: (back) => new QuietRoundGame(back),
  legs: (back) => new ThreeLeggedGame(back),
  // (draft, 16 Dec 2026) Cherrywick's daytime games (dayKit.js): dango stack and paper boats in ww_4, kite flying in ww_8.
  dango: (back) => new DangoStackGame(back),
  kites: (back) => new KiteFlyingGame(back),
  boats: (back) => new PaperBoatsGame(back),
};

// (`then`, batch F: what the room does once it's handed back, the contest rounds' after-scenes.)
export function startMoatGame(overworld, prop, then = null) {
  const make = MOAT_GAMES[prop.moatGame];
  if (!make) return false;
  const game = overworld.game;
  game.changeScene(make(() => { game.changeScene(overworld); then?.(); }, prop, overworld));
  return true;
}
