// ACHIEVEMENTS (draft, 15 Dec 2026). Kept for the whole game, across every save file (like Steam's): see
// src/state/achievements.js for how each is earned and kept, src/ui/achievementsMenu.js for the page in the C menu
// (AWARDS), and src/ui/achievementPopup.js for the card that slides in with a jingle when one is earned.
//
// Each one:
//   id     its key (kept in the browser's storage once earned; never rename one that has shipped)
//   tab    which tab it's listed under (TABS below)
//   name   what it's called
//   what   what it's for, shown under the name (before it's earned too, unless `hidden`)
//   hidden true: "???" until it's earned (secrets, and anything that gives the story away)
//   nameShown  with hidden: the name shows from the start, only what it's for is kept back (Wormwood)
//   how    how the game notices it (src/state/achievements.js reads this):
//            { chapter: n }          the end of chapter n plays
//            { scene: 'id' }         that scene has played (WORLD_STATE.seenScenes)
//            { room: 'id' }          you've stood in that room
//            { beat: ['enemy id'] }  that enemy beaten or spared (any one of them; `all: true`: every one)
//            `weapon: 'id'` on any of these: you must own that weapon too
//            { spareKinds: n }       every kind of monster in chapter n spared (src/data/achievementKinds.js)
//            { secretRooms: true }   every secret room found;  { journal: true }  every monster met
//            { level: n } / { gold: n }  reach LV n / hold n G at once
//            { starName: 'name' }    the Fallen Star reforged into the sword of that name
//            { spared: [...] } / { killed: [...] }  the same, but only spared / only beaten (draft, 15 Dec 2026)
//            { event: 'name' }       the game says so (achievementEvent in src/state/achievements.js), `count`
//                                    times in all (default 1)
//
// The line that shows with each once it's earned is in text/achievements.txt, under [<id>]. Patrick writes those.

export const ACHIEVEMENT_TABS = ['STORY', 'WORLD', 'BATTLE', 'SECRETS'];

export const ACHIEVEMENTS = [
  // --- STORY: the chapters ---------------------------------------------------------------------------------
  { id: 'somebody_came', tab: 'STORY', name: 'Somebody Came', what: 'Finish chapter 1.', how: { chapter: 1 } },
  { id: 'long_live_nobody', tab: 'STORY', name: 'Long Live Nobody', what: 'Finish chapter 2.', how: { chapter: 2 } },
  { id: 'search_party', tab: 'STORY', name: 'Search Party', what: 'Finish chapter 3.', how: { chapter: 3 } },
  { id: 'first_come_first_served', tab: 'STORY', name: 'First Come, First Served', what: 'Finish chapter 4.', how: { chapter: 4 } },
  { id: 'turn_of_the_tide', tab: 'STORY', name: 'Turn of the Tide', what: 'Finish chapter 5.', how: { chapter: 5 } },
  { id: 'out_of_the_ashes', tab: 'STORY', name: 'Out of the Ashes', what: 'Finish chapter 6.', how: { chapter: 6 } },

  // --- WORLD: exploring, people, odd jobs -------------------------------------------------------------------
  // Places (draft, 15 Dec 2026): reach each chapter's big places. { area } = a room of that area, { roomPrefix } = a
  // room whose id starts so (chapter 6's rooms all share one area); `ch` = its chapter, so a save past it has it.
  { id: 'hollow_beginnings', tab: 'WORLD', name: 'Hollow Beginnings', what: 'Reach Candlehollow.', how: { area: 'ruins', ch: 1 } },
  { id: 'peak_season', tab: 'WORLD', name: 'Peak Season', what: 'Reach Mount Vigil.', how: { area: 'vigil', ch: 2 } },
  { id: 'put_your_feet_up', tab: 'WORLD', name: 'Put Your Feet Up', what: 'Reach Heralds\' Rest.', how: { area: 'rest', ch: 2 } },
  { id: 'seeing_red', tab: 'WORLD', name: 'Seeing Red', what: 'Reach the Pinefall.', how: { area: 'pinefall', ch: 3 } },
  { id: 'well_well_well', tab: 'WORLD', name: 'Well, Well, Well', what: 'Reach Hollin.', how: { area: 'hollin', ch: 3 } },
  { id: 'bog_standard', tab: 'WORLD', name: 'Bog Standard', what: 'Reach the Lantern Marsh.', how: { area: 'marsh', ch: 3 } },
  { id: 'home_stretch', tab: 'WORLD', name: 'Home Stretch', what: 'Reach Lasthome.', how: { area: 'lasthome', ch: 3 } },
  { id: 'bright_side', tab: 'WORLD', name: 'Look on the Bright Side', what: 'Reach Sunnyside.', how: { area: 'sunnyside', ch: 4 } },
  { id: 'down_and_out', tab: 'WORLD', name: 'Down and Out', what: 'Reach Belowtown.', how: { area: 'belowtown', ch: 4 } },
  { id: 'all_that_glitters', tab: 'WORLD', name: 'All That Glitters', what: 'Reach the Glimmering.', how: { area: 'glimmer', ch: 4 } },
  { id: 'something_fishy', tab: 'WORLD', name: 'Something Fishy', what: 'Reach Gullrest.', how: { area: 'gullrest', ch: 5 } },
  { id: 'worth_your_salt', tab: 'WORLD', name: 'Worth Your Salt', what: 'Reach Saltcombe.', how: { area: 'saltcombe', ch: 5 } },
  { id: 'in_too_deep', tab: 'WORLD', name: 'In Too Deep', what: 'Reach Merrow.', how: { area: 'merrow', ch: 5 } },
  { id: 'keep_the_light_on', tab: 'WORLD', name: 'Keep the Light On', what: 'Reach Haddock\'s Light.', how: { area: 'haddock_light', ch: 5 } },
  { id: 'playing_with_fire', tab: 'WORLD', name: 'Playing With Fire', what: 'Reach Cinderford.', how: { roomPrefix: 'fd_', ch: 6 } },
  { id: 'hearth_and_home', tab: 'WORLD', name: 'Hearth and Home', what: 'Reach Hearth.', how: { area: 'hearth', ch: 6 } },
  { id: 'no_strings_attached', tab: 'WORLD', name: 'No Strings Attached', what: "Save a little girl's kite.", how: { scene: 'kite_comes_home' } },
  { id: 'gone_with_the_wind', tab: 'WORLD', name: 'Gone with the Wind', what: 'Ride a wind geyser with Ves.', how: { event: 'geyserRide' } },
  { id: 'hung_out_to_dry', tab: 'WORLD', name: 'Hung Out to Dry', what: 'Ride a washing line with Ves.', how: { event: 'lineRide' } },
  { id: 'saved_by_the_bell', tab: 'WORLD', name: 'Saved by the Bell', what: 'Save 50 times at the same save point.', how: { savesAtOne: 50 } },

  // --- BATTLE ---------------------------------------------------------------------------------------------
  { id: 'beginners_luck', tab: 'BATTLE', name: "Beginner's Luck", what: 'Win your first fight.', how: { event: 'win' } },
  { id: 'not_today', tab: 'BATTLE', name: 'Not Today', what: 'Spare a monster.', how: { event: 'spare' } },
  { id: 'all_talk', tab: 'BATTLE', name: 'All Talk', what: 'Spare 100 monsters.', how: { event: 'spare', count: 100 } },
  { id: 'better_together', tab: 'BATTLE', name: 'Better Together', what: 'Pull off a team-up.', how: { event: 'teamUp' } },
  { id: 'not_a_scratch', tab: 'BATTLE', name: 'Not a Scratch', what: 'Win a boss fight without being hit.', how: { event: 'flawlessBoss' } },
  // (draft, 16 Dec 2026) Earned at the end of the last chapter built, on a save that was never hit in any fight
  // (WORLD_STATE.fullTurkey, cleared by the first hit; practice bouts don't count).
  { id: 'full_turkey', tab: 'BATTLE', name: 'Full Turkey', what: 'Finish the game without being hit once, in any fight, boss or not.', how: { fullTurkey: true } },
  { id: 'by_a_thread', tab: 'BATTLE', name: 'By a Thread', what: 'Win a fight with almost no HP left.', how: { event: 'closeWin' } },
  // (draft, 15 Dec 2026) Every boss twice: spared, and beaten (only beaten for the six that can't be spared: the
  // Roost Mother, the Usurper, the Warden, Peptup, Corrie, the Cinderwyrm, which all have `noMercy` at the end). Star guardians' pairs are in SECRETS.
  { id: 'keep_the_flame', tab: 'BATTLE', name: "Keep the Flame", what: "Spare Taper.", how: { spared: ['taper'] } },
  { id: 'snuffed_out', tab: 'BATTLE', name: "Snuffed Out", what: "Beat Taper.", how: { killed: ['taper'] } },
  { id: 'empty_nest', tab: 'BATTLE', name: "Empty Nest", what: "Beat the Roost Mother.", how: { killed: ['great_bat'] } },
  { id: 'heavy_is_the_head', tab: 'BATTLE', name: "Heavy Is the Head", what: "Beat the Usurper.", how: { killed: ['usurper'] } },
  { id: 'off_duty', tab: 'BATTLE', name: "Off Duty", what: "Beat the Warden.", how: { killed: ['warden'] } },
  { id: 'hush_now', tab: 'BATTLE', name: "Hush Now", what: "Spare the Hush.", how: { spared: ['the_hush'] } },
  { id: 'silenced', tab: 'BATTLE', name: "Silenced", what: "Beat the Hush.", how: { killed: ['the_hush'] } },
  { id: 'patched_up', tab: 'BATTLE', name: "Patched Up", what: "Spare the Tatterwight.", how: { spared: ['tatterwight'] } },
  { id: 'torn_to_shreds', tab: 'BATTLE', name: "Torn to Shreds", what: "Beat the Tatterwight.", how: { killed: ['tatterwight'] } },
  { id: 'cut_strings', tab: 'BATTLE', name: "Cut Strings", what: "Beat King Peptup.", how: { killed: ['rumbold'] } },
  { id: 'grand_dame', tab: 'BATTLE', name: "Grand Dame", what: "Spare the Dowager Crab.", how: { spared: ['dowager_crab'] } },
  { id: 'shell_shocked', tab: 'BATTLE', name: "Shell Shocked", what: "Beat the Dowager Crab.", how: { killed: ['dowager_crab'] } },
  { id: 'catch_and_release', tab: 'BATTLE', name: "Catch and Release", what: "Spare Old Gulper.", how: { spared: ['old_gulper'] } },
  { id: 'gone_fishing', tab: 'BATTLE', name: "Gone Fishing", what: "Beat Old Gulper.", how: { killed: ['old_gulper'] } },
  { id: 'lights_out', tab: 'BATTLE', name: "Lights Out", what: "Beat Corrie.", how: { killed: ['corrie'] } },
  { id: 'fair_return', tab: 'BATTLE', name: "Fair Return", what: "Spare Captain Tarry.", how: { spared: ['captain_tarry'] } },
  { id: 'down_with_the_ship', tab: 'BATTLE', name: "Down with the Ship", what: "Beat Captain Tarry.", how: { killed: ['captain_tarry'] } },
  { id: 'dragon_slayer', tab: 'BATTLE', name: "Dragon Slayer", what: "Beat the Cinderwyrm.", how: { killed: ['cinderwyrm'] } },
  { id: 'end_of_the_line', tab: 'BATTLE', name: "End of the Line", what: "Spare Old No. 2.", how: { spared: ['cinderford_engine'] } },
  { id: 'derailed', tab: 'BATTLE', name: "Derailed", what: "Beat Old No. 2.", how: { killed: ['cinderford_engine'] } },
  { id: 'spoke_too_soon', tab: 'BATTLE', name: "Spoke Too Soon", what: "Spare Ferris.", how: { spared: ['ferris'] } },
  { id: 'wheel_of_fortune', tab: 'BATTLE', name: "Wheel of Fortune", what: "Beat Ferris.", how: { killed: ['ferris'] } },
  { id: 'dear_heart', tab: 'BATTLE', name: "Dear Heart", what: "Spare the Heath Hart.", how: { spared: ['heath_hart'] } },
  { id: 'hart_stopped', tab: 'BATTLE', name: "Hart Stopped", what: "Beat the Heath Hart.", how: { killed: ['heath_hart'] } },
  { id: 'steady_on', tab: 'BATTLE', name: "Steady On", what: "Spare the Long Mare.", how: { spared: ['long_mare'] } },
  { id: 'put_out_to_pasture', tab: 'BATTLE', name: "Put Out to Pasture", what: "Beat the Long Mare.", how: { killed: ['long_mare'] } },
  { id: 'come_out_of_your_shell', tab: 'BATTLE', name: "Come Out of Your Shell", what: "Spare Shellback.", how: { spared: ['shellback'] } },
  { id: 'tough_customer', tab: 'BATTLE', name: "Tough Customer", what: "Beat Shellback.", how: { killed: ['shellback'] } },
  { id: 'slow_and_steady', tab: 'BATTLE', name: "Slow and Steady", what: "Spare the Barrow Tortoise.", how: { spared: ['barrow_tortoise'] } },
  { id: 'shell_game', tab: 'BATTLE', name: "Shell Game", what: "Beat the Barrow Tortoise.", how: { killed: ['barrow_tortoise'] } },
  { id: 'nobody_got_hurt', tab: 'BATTLE', name: 'Nobody Got Hurt', what: 'Spare every boss.', how: { spared: ['taper', 'the_hush', 'tatterwight', 'dowager_crab', 'old_gulper', 'captain_tarry', 'cinderford_engine', 'ferris', 'heath_hart', 'long_mare', 'shellback', 'barrow_tortoise', 'tally', 'pudding', 'fairweather', 'highflyer'], all: true } },
  { id: 'no_holding_back', tab: 'BATTLE', name: 'No Holding Back', what: 'Beat every boss.', how: { killed: ['taper', 'great_bat', 'usurper', 'warden', 'the_hush', 'tatterwight', 'rumbold', 'dowager_crab', 'old_gulper', 'corrie', 'captain_tarry', 'cinderwyrm', 'cinderford_engine', 'ferris', 'heath_hart', 'long_mare', 'shellback', 'barrow_tortoise', 'tally', 'pudding', 'fairweather', 'highflyer'], all: true } },

  // (draft, 15 Dec 2026) Patrick's "and etc": the whole lists, levels and gold.
  { id: 'kind_one', tab: 'BATTLE', name: 'Soft Touch', what: 'Spare every kind of monster in chapter 1.', how: { spareKinds: 1 } },
  { id: 'kind_two', tab: 'BATTLE', name: 'Cold Feet, Warm Heart', what: 'Spare every kind of monster in chapter 2.', how: { spareKinds: 2 } },
  { id: 'kind_three', tab: 'BATTLE', name: 'Lost and Found', what: 'Spare every kind of monster in chapter 3.', how: { spareKinds: 3 } },
  { id: 'kind_four', tab: 'BATTLE', name: 'Down to Earth', what: 'Spare every kind of monster in chapter 4.', how: { spareKinds: 4 } },
  { id: 'kind_five', tab: 'BATTLE', name: 'Plenty of Fish', what: 'Spare every kind of monster in chapter 5.', how: { spareKinds: 5 } },
  { id: 'kind_six', tab: 'BATTLE', name: 'Where There\'s Smoke', what: 'Spare every kind of monster in chapter 6.', how: { spareKinds: 6 } },
  { id: 'nature_study', tab: 'WORLD', name: 'Nature Study', what: 'Meet every monster in the journal.', how: { journal: true } },
  { id: 'getting_somewhere', tab: 'WORLD', name: 'Getting Somewhere', what: 'Reach LV 10.', how: { level: 10 } },
  { id: 'seasoned', tab: 'WORLD', name: 'Halfway There', what: 'Reach LV 50.', how: { level: 50 } },
  { id: 'triple_digits', tab: 'WORLD', name: 'Triple Digits', what: 'Reach LV 100.', how: { level: 100 } },
  { id: 'rainy_day_fund', tab: 'WORLD', name: 'Rainy Day Fund', what: 'Hold 10,000 G at once.', how: { gold: 10000 } },

  // --- SECRETS (hidden until earned) ------------------------------------------------------------------------
  { id: 'wish_upon_a_star', tab: 'SECRETS', name: 'Wish Upon a Star', what: 'Get past a star guardian.', hidden: true, how: { beat: ['tally', 'pudding', 'fairweather', 'highflyer'] } },
  { id: 'constellation', tab: 'SECRETS', name: 'Constellation', what: 'Get past every star guardian, with the Fallen Star in hand.', hidden: true, how: { beat: ['tally', 'pudding', 'fairweather', 'highflyer'], all: true, weapon: 'fallen_star' } },
  { id: 'off_the_record', tab: 'SECRETS', name: "Off the Record", what: "Spare Quire.", hidden: true, how: { spared: ['tally'] } },
  { id: 'struck_off', tab: 'SECRETS', name: "Struck Off", what: "Beat Quire.", hidden: true, how: { killed: ['tally'] } },
  { id: 'tea_for_two', tab: 'SECRETS', name: "Tea for Two", what: "Spare the Pale Olm.", hidden: true, how: { spared: ['pudding'] } },
  { id: 'lights_out_below', tab: 'SECRETS', name: "Lights Out Below", what: "Beat the Pale Olm.", hidden: true, how: { killed: ['pudding'] } },
  { id: 'fair_weather_friend', tab: 'SECRETS', name: "Fair Weather Friend", what: "Spare Madam Fairweather.", hidden: true, how: { spared: ['fairweather'] } },
  { id: 'under_the_weather', tab: 'SECRETS', name: "Under the Weather", what: "Beat Madam Fairweather.", hidden: true, how: { killed: ['fairweather'] } },
  { id: 'flying_colours', tab: 'SECRETS', name: "Flying Colours", what: "Spare Highflyer.", hidden: true, how: { spared: ['highflyer'] } },
  { id: 'clipped_wings', tab: 'SECRETS', name: "Clipped Wings", what: "Beat Highflyer.", hidden: true, how: { killed: ['highflyer'] } },
  { id: 'off_the_beaten_path', tab: 'SECRETS', name: 'Off the Beaten Path', what: 'Find every secret room.', hidden: true, how: { secretRooms: true } },
  // (Patrick, 15 Dec 2026) The last forging of the Fallen Star makes it the sword Wormwood. Its name shows; what it's
  // for doesn't. The forging itself comes with its chapter (src/data/fallenStar.js STAR_FORGINGS: name 'Wormwood').
  { id: 'wormwood', tab: 'SECRETS', name: 'Wormwood', what: '???', hidden: true, nameShown: true, how: { starName: 'Wormwood' } },
];

export const ACHIEVEMENT_BY_ID = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));
