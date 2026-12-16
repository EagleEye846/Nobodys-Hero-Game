import { DUMMY_ATTACKS } from './dummy.js';
import { BUNNY_ATTACKS } from './bunny.js';
import { MOTH_ATTACKS } from './moth.js';
import { WAXLING_ATTACKS } from './waxling.js';
import { DUSKLING_ATTACKS } from './duskling.js';
import { COLUMNEON_ATTACKS } from './columneon.js';
import { TAPER_ATTACKS } from './taper.js';
import { STEP_ATTACKS } from './step.js';
import { CRAGHORN_ATTACKS } from './craghorn.js';
import { CHOUGH_ATTACKS } from './chough.js';
import { FROSTBITE_ATTACKS } from './frostbite.js';
import { RINGER_ATTACKS } from './ringer.js';
import { RIMEWING_ATTACKS } from './rimewing.js';
import { ICE_STEP_ATTACKS } from './iceStep.js';
import { STONE_GOLEM_ATTACKS } from './stone_golem.js';
import { ICE_MOTH_ATTACKS } from './ice_moth.js';
import { GLINTLING_ATTACKS } from './glintling.js';
import { GREAT_BAT_ATTACKS } from './great_bat.js';
import { USURPER_ATTACKS } from './usurper.js';
import { BURRHOG_ATTACKS } from './burrhog.js';
import { SAPLING_ATTACKS } from './sapling.js';
import { RUSSET_ATTACKS } from './russet.js';
import { KNOTLING_ATTACKS } from './knotling.js';
import { PUFFCAP_ATTACKS } from './puffcap.js';
import { HAYWARD_ATTACKS } from './hayward.js';
import { GLOAMWORM_ATTACKS } from './gloamworm.js';
import { SLIPJACK_ATTACKS } from './slipjack.js';
import { CLINKER_ATTACKS } from './clinker.js';
import { HOB_ATTACKS } from './hob.js';
import { GRIST_ATTACKS } from './grist.js';
import { SILTLING_ATTACKS } from './siltling.js';
import { WISP_ATTACKS } from './wisp.js';
import { BOG_TOAD_ATTACKS } from './bog_toad.js';
import { REED_STALKER_ATTACKS } from './reed_stalker.js';
import { LAMP_MITE_ATTACKS } from './lamp_mite.js';
import { CAIRN_HOUND_ATTACKS } from './cairn_hound.js';
import { HERALDS_ECHO_ATTACKS } from './heralds_echo.js';
import { HUSH_ATTACKS } from './the_hush.js';
import { WARDEN_ATTACKS } from './warden.js';
import { TATTERWIGHT_ATTACKS } from './tatterwight.js';
import { SLAGLING_ATTACKS } from './slagling.js';
import { BLINDFISH_ATTACKS } from './blindfish.js';
import { OLM_ATTACKS } from './olm.js';
import { MURK_ATTACKS } from './murk.js';
import { GNAWER_ATTACKS } from './gnawer.js';
import { DANDY_LION_ATTACKS } from './dandy_lion.js';
import { HAYBOB_ATTACKS } from './haybob.js';
import { GLEAMSNAIL_ATTACKS } from './gleamsnail.js';
import { QUARTZLING_ATTACKS } from './quartzling.js';
import { DRILLBUG_ATTACKS } from './drillbug.js';
import { BUNTING_ATTACKS } from './bunting.js';
import { PRISMOTH_ATTACKS } from './prismoth.js';
import { MAGPIE_MOLE_ATTACKS } from './magpiemole.js';
import { FIDDLER_ATTACKS } from './fiddler.js';
import { KELPIE_FOAL_ATTACKS } from './kelpie_foal.js';
import { GULLION_ATTACKS } from './gullion.js';
import { NET_WRAITH_ATTACKS } from './net_wraith.js';
import { ECHO_SHRIMP_ATTACKS } from './echo_shrimp.js';
import { PLUMB_LEAD_ATTACKS } from './plumb_lead.js';
import { STORM_IMP_ATTACKS } from './storm_imp.js';
import { OLD_DIVER_ATTACKS } from './old_diver.js';
import { PINWHEEL_ATTACKS } from './pinwheel.js';
import { WRACKEEL_ATTACKS } from './wrackeel.js';
import { BLIND_CRAB_ATTACKS } from './blind_crab.js';
import { TIDEWIGHT_ATTACKS } from './tidewight.js';
import { SHELLAC_ATTACKS } from './shellac.js';
import { MOONJELLY_ATTACKS } from './moonjelly.js';
import { LIMPET_KNIGHT_ATTACKS } from './limpet_knight.js';
import { DUNLIN_DANCER_ATTACKS } from './dunlin_dancer.js';
import { BELLBUOY_ATTACKS } from './bellbuoy.js';
import { SALT_SHADE_ATTACKS } from './salt_shade.js';
import { SANDCASTLE_ATTACKS } from './sandcastle.js';
import { DOWAGER_CRAB_ATTACKS } from './dowager_crab.js';
import { OLD_GULPER_ATTACKS } from './old_gulper.js';
import { SEED_SHEEP_ATTACKS } from './seed_sheep.js';
import { CAPBEE_ATTACKS } from './capbee.js';
import { CLOVER_SNAIL_ATTACKS } from './clover_snail.js';
import { RUMBOLD_ATTACKS } from './rumbold.js';
import { RUMBOLD_BROKEN_ATTACKS } from './rumboldBroken.js';
import { RUMBOLD_ALIVE_ATTACKS } from './rumboldAlive.js';
import { CORRIE_ATTACKS } from './corrie.js';
import { BARNACLE_BAT_ATTACKS } from './barnacle_bat.js';
import { WHELKLING_ATTACKS } from './whelkling.js';
import { GHOST_DECKHAND_ATTACKS } from './ghost_deckhand.js';
import { POWDER_MONKEY_ATTACKS } from './powder_monkey.js';
import { CAPTAIN_TARRY_ATTACKS } from './captain_tarry.js';
import { TALLY_ATTACKS } from './tally.js';
import { FAIRWEATHER_ATTACKS } from './fairweather.js';
// (draft, 23 Nov 2026) Highflyer, chapter 6's star guardian.
import { HIGHFLYER_ATTACKS } from './highflyer.js';
import { PUDDING_ATTACKS } from './pudding.js';
import { ASHROAD_ATTACKS } from './ashroad.js';
// (draft, 24 Nov 2026) Chapter 6's Ashwater (ashwater.js gathers them).
import { ASHWATER_ATTACKS } from './ashwater.js';
// (draft) The Barrow Tortoise, chapter 6's midboss in the buried woods and fields (22 November 2026).
import { BARROW_TORTOISE_ATTACKS } from './barrow_tortoise.js';
// (draft) The Cinderwyrm, chapter 6's main boss (23 November 2026).
import { CINDERWYRM_ATTACKS } from './cinderwyrm.js';
// (draft, 4 Dec 2026) Its last phase, in its grip.
import { CINDERWYRM_MEGA_ATTACKS } from './cinderwyrmMega.js';
// (draft, 24 Nov 2026) Chapter 6's High Downs: the Gustling, the Pugil Hare and the Long Mare (downs.js gathers them).
import { DOWNS_ATTACKS } from './downs.js';
// (draft) Chapter 6's Cinderford: the Ration Rat, the Bell Moth and the Cinderford Engine (cinderford.js gathers them).
import { CINDERFORD_ATTACKS } from './cinderford.js';
// (draft, 24 Nov 2026) Chapter 6's Kilnworks: the Brickbat and the Wobblepot (kilnworks.js gathers them).
import { KILNWORKS_ATTACKS } from './kilnworks.js';
// (draft, 24 Nov 2026) Chapter 6's Flint Pits: the Knapper and the Fug (flintpits.js gathers them).
import { FLINTPITS_ATTACKS } from './flintpits.js';
// (draft, 24 Nov 2026) Chapter 6's Breathing Hills: the Puffscale and the Tinderwolf (hills.js gathers them).
import { HILLS_ATTACKS } from './hills.js';
// (draft, 24 Nov 2026) Chapter 6's Slag Rivers: the Clinker Toad, the Slagheap and Shellback (slag_rivers.js gathers them).
import { SLAG_RIVERS_ATTACKS } from './slag_rivers.js';
// (draft, 4 Dec 2026) Ferris, at the cave mouth.
import { FERRIS_ATTACKS } from './ferris.js';
// (draft, 5 Dec 2026) Chapter 7's Petal Road: the Clatterclogs, the Knocker, Puddle Stomp and Old Brolly (petalRoad.js gathers them).

// (draft, 7 Dec 2026) Chapter 7's dojo practice dummies (Petalford).
import { STRAW_DUMMY_ATTACKS } from './strawDummy.js';
// (draft, 7 Dec 2026) Chapter 7's Paddy Steps: the Kettle Badger, Brew Up, Old Brolly's second bout.

// (draft, 6 Dec 2026) Chapter 7's River and Ferry: the River Koi and Kettle of Fish (riverFights.js gathers them).

// (draft, 6 Dec 2026) Chapter 7's Temple Gate: the Gate Twins.

// (draft, 8 Dec 2026) Chapter 7's Temple Woods: Up the Falls (the Knocker and the River Koi).

// (draft, 11 Dec 2026) Chapter 7's River Road: the Streamer Carp, the Lucky Cat and the Ridge Tile.
import { RIVER_ROAD_MONSTER_ATTACKS } from './riverRoadMonsters.js';
// (draft, 13 Dec 2026) The River Road redone: the Streamer Carp's and the Lucky Cat's new attacks, and the Well Bucket
// (in the Ridge Tile's place).




// (draft, 13 Dec 2026) The Moat's Sluice Heron (in the Tangled Net Ghost's place).

// (draft, 13 Dec 2026) The Moat's Bollard Bulldog (in the Barnacle Crab's place).

// (draft, 13 Dec 2026) The Moat's Drawbridge Toad (in the Bowl Goldfish's place).

// (draft, 13 Dec 2026) The Portcullis Spider's (in the Lantern Squid's place).

// (draft, 14 Dec 2026) The Temple Woods redone: the Chimeling's, the Moss Monk's and the Lantern Fox's new attacks.



// (draft, 14 Dec 2026) The Temple Woods redone, part two: the Clatterclogs', the River Koi's, the Kettle Badger's and
// the Knocker's new attacks.




// (draft, 11 Dec 2026) Chapter 7's Screen Hall: the Screen Tiger and its ultimate, A HUNDRED TIGERS.
import { SCREEN_TIGER_ATTACKS } from './screen_tiger.js';

// (draft, 14 Dec 2026) Chapter 7's festival: the Grand Prize and its ultimate, SUDDEN DEATH.
import { GRAND_PRIZE_ATTACKS } from './grand_prize.js';
import { GRAND_PRIZE_FINALE } from './grandPrizeFinale.js';
// (draft, 15 Dec 2026) Old Brolly's festival rematch (fn_9).

// (draft, 15 Dec 2026) The shake's three monsters (fn_29 and the castle walls): the Grin Mask, the Dud Shell, the
// Spinning Top.
import { FESTIVAL_SHAKE_ATTACKS } from './festivalShake.js';
// (draft, 15 Dec 2026) The castle walls' monsters (chapter 7, area 13): the Rimed Ridge Tile so far.
import { CASTLE_WALLS_MONSTER_ATTACKS } from './castleWallsMonsters.js';

// Every enemy's own attacks, by name. Each enemy has a file here with several
// distinct attacks and bullet art that looks like things from that enemy (pins
// and buttons for the dummy, wax and candles for the waxling...). An enemy's
// data file lists which of these it uses, and every enemy needs at least three.
//
// To give a new enemy its attacks: make <enemy>.js here exporting an object of
// pattern factories (see dummy.js for the shape), then add it below.
// (draft, 7 Dec 2026) An attack that keeps its own time (valleyKit.js) also wants its kind in attackKinds.js, so
// two monsters never bring two you'd have to thread at once.
export const ENEMY_ATTACKS = {
  ...DUMMY_ATTACKS,
  ...BUNNY_ATTACKS,
  ...MOTH_ATTACKS,
  ...WAXLING_ATTACKS,
  ...DUSKLING_ATTACKS,
  ...COLUMNEON_ATTACKS,
  ...TAPER_ATTACKS,
  ...STEP_ATTACKS,
  ...CRAGHORN_ATTACKS,
  ...CHOUGH_ATTACKS,
  ...FROSTBITE_ATTACKS,
  ...RINGER_ATTACKS,
  ...RIMEWING_ATTACKS,
  ...ICE_STEP_ATTACKS,
  ...STONE_GOLEM_ATTACKS,
  ...ICE_MOTH_ATTACKS,
  ...GLINTLING_ATTACKS,
  ...GREAT_BAT_ATTACKS,
  ...USURPER_ATTACKS,
  ...BURRHOG_ATTACKS,
  ...SAPLING_ATTACKS,
  ...RUSSET_ATTACKS,
  ...KNOTLING_ATTACKS,
  ...PUFFCAP_ATTACKS,
  ...HAYWARD_ATTACKS,
  ...GLOAMWORM_ATTACKS,
  ...SLIPJACK_ATTACKS,
  ...CLINKER_ATTACKS,
  ...SILTLING_ATTACKS,
  ...HOB_ATTACKS,
  ...GRIST_ATTACKS,
  ...WISP_ATTACKS,
  ...BOG_TOAD_ATTACKS,
  ...REED_STALKER_ATTACKS,
  ...LAMP_MITE_ATTACKS,
  ...CAIRN_HOUND_ATTACKS,
  ...HERALDS_ECHO_ATTACKS,
  ...HUSH_ATTACKS,
  ...WARDEN_ATTACKS,
  ...TATTERWIGHT_ATTACKS,
  ...SLAGLING_ATTACKS,
  ...BLINDFISH_ATTACKS,
  ...OLM_ATTACKS,
  ...MURK_ATTACKS,
  ...GNAWER_ATTACKS,
  ...DANDY_LION_ATTACKS,
  ...HAYBOB_ATTACKS,
  ...GLEAMSNAIL_ATTACKS,
  ...QUARTZLING_ATTACKS,
  ...DRILLBUG_ATTACKS,
  ...BUNTING_ATTACKS,
  ...PRISMOTH_ATTACKS,
  ...MAGPIE_MOLE_ATTACKS,
  ...FIDDLER_ATTACKS,
  ...KELPIE_FOAL_ATTACKS,
  ...GULLION_ATTACKS,
  ...NET_WRAITH_ATTACKS,
  ...ECHO_SHRIMP_ATTACKS,
  ...PLUMB_LEAD_ATTACKS,
  ...STORM_IMP_ATTACKS,
  ...OLD_DIVER_ATTACKS,
  ...PINWHEEL_ATTACKS,
  ...WRACKEEL_ATTACKS,
  ...BLIND_CRAB_ATTACKS,
  ...TIDEWIGHT_ATTACKS,
  ...SHELLAC_ATTACKS,
  ...MOONJELLY_ATTACKS,
  ...LIMPET_KNIGHT_ATTACKS,
  ...DUNLIN_DANCER_ATTACKS,
  ...BELLBUOY_ATTACKS,
  ...SALT_SHADE_ATTACKS,
  ...SANDCASTLE_ATTACKS,
  ...DOWAGER_CRAB_ATTACKS,
  ...OLD_GULPER_ATTACKS,
  ...SEED_SHEEP_ATTACKS,
  ...CAPBEE_ATTACKS,
  ...CLOVER_SNAIL_ATTACKS,
  ...RUMBOLD_ATTACKS,
  ...RUMBOLD_BROKEN_ATTACKS,
  ...RUMBOLD_ALIVE_ATTACKS,
  ...CORRIE_ATTACKS,
  ...BARNACLE_BAT_ATTACKS,
  ...WHELKLING_ATTACKS,
  ...GHOST_DECKHAND_ATTACKS,
  ...POWDER_MONKEY_ATTACKS,
  ...CAPTAIN_TARRY_ATTACKS,
  ...TALLY_ATTACKS,
  ...FAIRWEATHER_ATTACKS,
  ...HIGHFLYER_ATTACKS,
  ...PUDDING_ATTACKS,
  // Chapter 6's Ash Road (ashroad.js gathers them).
  ...ASHROAD_ATTACKS,
  // (draft, 24 Nov 2026) Chapter 6's Ashwater.
  ...ASHWATER_ATTACKS,
  // (draft) Chapter 6's buried woods: the Barrow Tortoise.
  ...BARROW_TORTOISE_ATTACKS,
  // (draft) Chapter 6's main boss: the Cinderwyrm.
  ...CINDERWYRM_ATTACKS,
  ...CINDERWYRM_MEGA_ATTACKS,
  // (draft, 24 Nov 2026) Chapter 6's High Downs.
  ...DOWNS_ATTACKS,
  // (draft) Chapter 6's Cinderford.
  ...CINDERFORD_ATTACKS,
  ...KILNWORKS_ATTACKS,
  // (draft, 24 Nov 2026) Chapter 6's Flint Pits.
  ...FLINTPITS_ATTACKS,
  ...HILLS_ATTACKS,
  // (draft, 24 Nov 2026) Chapter 6's Slag Rivers.
  ...SLAG_RIVERS_ATTACKS,
  // (draft, 4 Dec 2026) Ferris, at the cave mouth.
  ...FERRIS_ATTACKS,
  // (draft, 5 Dec 2026) Chapter 7's Petal Road.
  // (draft, 7 Dec 2026) The Petalford dojo's straw dummies.
  ...STRAW_DUMMY_ATTACKS,
  // (draft, 7 Dec 2026) Chapter 7's Paddy Steps.
  // (draft, 6 Dec 2026) Chapter 7's River and Ferry.
  // (draft, 6 Dec 2026) Chapter 7's Temple Gate: the Gate Twins.
  // (draft, 8 Dec 2026) Chapter 7's Temple Woods.
  // (draft, 11 Dec 2026) Chapter 7's River Road.
  ...RIVER_ROAD_MONSTER_ATTACKS,
  // (draft, 11 Dec 2026) Chapter 7's Screen Hall: the Screen Tiger.
  ...SCREEN_TIGER_ATTACKS,
  // (draft, 14 Dec 2026) Chapter 7's festival: the Grand Prize.
  ...GRAND_PRIZE_ATTACKS,
  ...GRAND_PRIZE_FINALE,
  // (draft, 15 Dec 2026) Old Brolly's festival rematch.
  // (draft, 15 Dec 2026) The shake's three monsters.
  ...FESTIVAL_SHAKE_ATTACKS,
  ...CASTLE_WALLS_MONSTER_ATTACKS,
};
