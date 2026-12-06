import { HERO_STATE } from '../characters/heroState.js';
import { hasGear } from './gear.js';

// THE FALLEN STAR: the sword in the stone in the Starfall Glade (the
// Hushwood's best-hidden secret), and the one weapon that grows with you.
// Each chapter, that chapter's smith can reforge it, once you've done them a
// small favour (usually: bring back a piece of the star that broke off when
// it came down). Every forging hits harder and calls down one more star with
// its soul ability, STARFALL (see src/battle/soulAbilities.js).
//
// HERO_STATE.starForged is how many times it's been reforged (0 when you
// pull it out of the stone). A forging with a `smith` is offered by that shop
// as a TALK topic (see ShopScene: `forge` in src/data/shops.js) once you own
// the sword, and done when you bring `needs` (a piece of GEAR, src/data/gear.js).
// The later ones are waiting for their chapters' smiths.
export const STAR_FORGINGS = [
  // Pulled from the stone (chapter 3): already the hardest hitter in the
  // chapter (the Sculptor's Mallet is 1.75).
  { name: 'Fallen Star', fightPower: 1.8, stars: 1 },
  // Teasel, in Lasthome, with the shard from the Registry: a secret way behind the Old
  // Street, guarded by QUIRE (src/data/enemies/tally.js), who holds it in her binding.
  { name: 'Fallen Star +1', fightPower: 2.05, stars: 2, chapter: 3, smith: 'lasthome_smithy', needs: 'star_shard' },
  // Hobnail, at the heat vent in Belowtown, with the shard from the Diggings.
  // 2.35 beats the best of chapter 4 (the Deepglass Blade is 2.25).
  { name: 'Fallen Star +2', fightPower: 2.35, stars: 3, chapter: 4, smith: 'hobnail_forge', needs: 'star_shard_deep' },
  // Orla Cobb, in the Beacon Isles, with the shard from the figurehead at the end of
  // the optional ghost ship (Madam Fairweather, the superboss). 2.7 beats the best of chapter 5 (the Stormglass Blade is 2.55).
  { name: 'Fallen Star +3', fightPower: 2.7, stars: 4, chapter: 5, smith: 'orla_forge', needs: 'star_shard_wreck' },
  // Chapter 6 (draft, 22 Nov 2026): Hettie Flint, the badger smith in Hearth (hearth_smithy), with
  // the shard from HIGHFLYER, the kite over the glass hollow (src/data/enemies/highflyer.js; built
  // 23 Nov 2026): `star_shard_ash`, the Kite Star Shard.
  { name: 'Fallen Star +4', fightPower: 3.1, stars: 5, chapter: 6, smith: 'hearth_smithy', needs: 'star_shard_ash' },
];

export function starLevel() {
  return Math.max(0, Math.min(HERO_STATE.starForged ?? 0, STAR_FORGINGS.length - 1));
}

export function starForging() {
  return STAR_FORGINGS[starLevel()];
}

// Whether that smith's reforge is the next one and you've brought what it needs:
// the sword, the forging before it done, and the piece (`needs`) in your pockets.
// A room's cutscene trigger with `forge: '<shop id>'` only plays while this holds
// (Orla's: the reforge plays as you walk into her forge).
export function forgeReady(smith) {
  const index = STAR_FORGINGS.findIndex((f) => f.smith === smith);
  if (index <= 0) return false;
  return HERO_STATE.weapons.includes('fallen_star') && starLevel() === index - 1 && hasGear(STAR_FORGINGS[index].needs);
}

// Does that smith's reforge (the same as the shop's TALK topic): the piece goes
// into the sword. False, and nothing changes, if it isn't ready.
export function reforgeAt(smith) {
  if (!forgeReady(smith)) return false;
  const index = STAR_FORGINGS.findIndex((f) => f.smith === smith);
  HERO_STATE.gear = HERO_STATE.gear.filter((id) => id !== STAR_FORGINGS[index].needs);
  HERO_STATE.starForged = index;
  return true;
}

// STARFALL, THE SPELL, GROWS WITH THE SWORD: the hero's own star spell is the
// one old spell that keeps up. Owning the Fallen Star adds to its power, and
// every reforge adds more (+0.25 pulled from the stone, then STARFALL_FORGED
// below), on top of its power (see starfallPower below).
// (draft, 29 Nov 2026) Starfall must stay above every ordinary attack spell at every point, so each
// reforge now adds what that chapter needs (it was 0.25 + 0.2 a forging: 2.75 in chapter 5, under
// Overwhelm's 3.3). STARFALL_FORGED is the bonus at the sword's +0, +1, +2...; past the list, the last.
const STARFALL_FORGED = [0.15, 0.3, 0.5, 1.55, 1.8];
export function starfallBonus() {
  if (!HERO_STATE.weapons?.includes('fallen_star')) return 0;
  return STARFALL_FORGED[Math.min(starLevel(), STARFALL_FORGED.length - 1)];
}

// Starfall's whole power (13 November 2026). It's the hero's signature spell,
// so it is measured against the chapter you're in (spellStrike in
// battleScene.js), never capped at chapter 1 like the other old spells. Its
// power is 1.95 good FIGHTs (1.6 until 29 Nov 2026, under chapter 2's Comet at
// 1.75), plus the sword's bonus above, plus 0.15 for each of Starfall II and
// III. (draft, 29 Nov 2026) That puts it on top of every ordinary attack spell
// in each chapter, reforged on time and sharpened: chapter 1-2 1.95 (Rend 1.2,
// Comet 1.75), chapter 3 2.1-2.25 (Sunder 1.55), chapter 4 2.6 (Tempest 2.2),
// chapter 5 3.8 (Overwhelm 3.3), chapter 6 4.05 (All or Nothing 3.6).
const STARFALL_POWER = 1.95;
const STARFALL_SHARPENED = 0.15;
export function starfallPower() {
  const sharpened = ['starfall_2', 'starfall_3'].filter((id) => HERO_STATE.skills?.includes(id)).length;
  return STARFALL_POWER + STARFALL_SHARPENED * sharpened + starfallBonus();
}
