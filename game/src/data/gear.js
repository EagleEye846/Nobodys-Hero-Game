import { HERO_STATE } from '../characters/heroState.js';
import { textFile } from '../engine/textLoader.js';
import { COLLECTION_GEAR } from './collections.js';

// Gear: things for getting around the world that you keep for good, like the
// Climbing Rope. They don't take bag space and can't be eaten or dropped.
// Something in a room hands one over with `gives`, like an item; the words
// you see when you get it are the [got_<id>] section of text/interactions/gear.txt.
// The KEEPSAKES page (SPACE in the ITEMS menu) lists everything you have here,
// with keepsakeText() under it.
export const GEAR = {
  // Climb cliffs that have an iron ring at the top (`grapple` props).
  climbing_rope: { name: 'Climbing Rope' },
  // (draft, 27 Nov 2026) Hidden things, chapters 1 to 6 (notes/docs/secrets-2026-11-27.md). Keepsakes: they do nothing.
  // The Ruins: a mason's slate, in the gap behind the loose stone in the first room's wall.
  stonecutters_tally: { name: "Stonecutter's Tally" },
  // The Breathing Hills: an ox's bell, buried at the head of its bones by the Listening Rock.
  ox_bell: { name: 'Ox Bell' },
  // Chapter 3: what Ves left on the way down, found as you search for her.
  // Keepsakes: they don't do anything, but you keep them.
  ves_mitten: { name: "Ves's Mitten" },
  ves_ribbon: { name: "Ves's Ribbon" },
  ves_scarf: { name: "Ves's Scarf" },
  // Bramble gives you this when he goes home from Lasthome.
  bramble_whistle: { name: "Bramble's Whistle" },
  // A piece of the Fallen Star that broke off as it came down on the Old Street's
  // steps, and woke Quire, the Welcome Register, in the Registry behind them (a secret:
  // src/data/enemies/tally.js). Teasel can reforge the sword with it (fallenStar.js).
  // THE QUEST for the Registry (chapter 3's secret superboss, Quire): three leaves torn out of the Welcome
  // Register the night the star fell, blown to three places in the chapter. All three, and the sword, and the sealed
  // cleft off the Old Street lets go (src/data/rooms/hollinBackroom.js, marshClerksIslet.js, bathsStokehold.js).
  register_leaf_names: { name: 'Leaf of Names' },
  register_leaf_hours: { name: 'Leaf of Hours' },
  register_leaf_seal: { name: 'Leaf of the Seal' },
  star_shard: { name: 'Star Shard' },
  // Chapter 4: the second piece, at the bottom of Seam Nine's crack in the Diggings: the
  // secret superboss the Pale Olm keeps it (src/data/rooms/diggingsStarPool.js). Hobnail can
  // reforge the sword with it (fallenStar.js).
  star_shard_deep: { name: 'Deep Star Shard' },
  // Chapter 4, the life pass: three tiny errands in the caves. Each is a thing you find and carry to
  // whoever lost it (the frog kids on the King's Road and the Far Shore, the Hero's camp), and a
  // keepsake back. Nothing in them is needed for anything else.
  dab_tin: { name: "Dab's Sweet Tin" },
  lucky_pebble: { name: 'Lucky Pebble' },
  paper_boat: { name: 'Paper Boat' },
  skipping_stone: { name: 'Skipping Stone' },
  hero_mitten: { name: 'Patched Mitten' },
  hero_wrapper: { name: 'Folded Wrapper' },
  // Chapter 2, the life pass (round 2): tiny errands in Heralds' Rest, on the Goat Track and in the ice caves.
  r2r_toy_trumpet: { name: 'Dot\'s Toy Trumpet' },
  r2r_dot_drawing: { name: 'Dot\'s Drawing' },
  r2r_edelweiss: { name: 'Tuft of Edelweiss' },
  r2r_marmot_whistle: { name: 'Marmot\'s Whistle' },
  r2r_red_mitten: { name: 'Little Red Mitten' },
  r2r_hare_print: { name: 'Hare\'s Pawprint' },
  // Chapter 4, the secret under Seam Nine: the seventh shift's end-of-shift whistle, taken
  // apart in three so nobody could blow it by habit. Each piece is hidden in a different
  // place in the chapter (Glimmering, Belowtown, Stillwater); all three, put together at
  // the sealed crack in Seam Nine, open the way down (diggingsLostSeam.js, whistle_blown).
  whistle_pea: { name: 'Whistle Pea' },
  whistle_mouth: { name: 'Whistle Mouthpiece' },
  whistle_barrel: { name: 'Whistle Barrel' },
  // The three pieces put together at the crack (whistle_blown). It is the TALK's own
  // "Blow the shift whistle" with the Pale Olm (src/data/enemies/pudding.js).
  shift_whistle: { name: 'Shift Whistle' },
  // Chapter 4: King Peptup's paper crown, left on the stage after the duel (a
  // keepsake; the scene after the duel gives it).
  paper_crown: { name: 'Spare Paper Crown' },
  // Chapter 4: a splinter of the King's Road crystals, a secret for anyone who
  // rings them in order. Carry it and your footsteps in the Glimmering ring
  // out the chapter's tune, one note a step (chimes.js). Nothing else.
  singing_shard: { name: 'Singing Shard' },
  // Chapter 4: the rare catch from Gubb's rod on the Stillwater (fishingScene.js). A keepsake.
  pearl_button: { name: 'Pearl Button' },

  // SIDE QUESTS (src/data/quests.js). Things carried between people (they leave
  // your pockets when handed over) and the keepsakes the errands pay in; the
  // keepsakes do nothing, but you keep them.
  // Heralds' Rest: Bram's trumpet, and Marta's mittens for Dunstan.
  bram_trumpet: { name: "Bram's Trumpet" },
  fanfare_pin: { name: 'Fanfare Pin' },
  marta_mittens: { name: "Marta's Mittens" },
  dunstan_note: { name: "Dunstan's Note" },
  marta_scarf: { name: "Marta's Seventh Scarf" },
  // Lasthome: the bell's clapper, Wren's cat, Thistle's hat.
  bell_clapper: { name: 'Bell Clapper' },
  bell_spoon: { name: 'Bell-Metal Spoon' },
  // The Sunken Lanes and the Soundings (life pass): a tin of bait for the fishing gnome, and a sounder's pail for his hook.
  lane_worm: { name: 'Bait Tin' },
  gnome_catch: { name: "Gnome's Catch" },
  // Chapter 3's Pinefall and Hollin (life pass): a fallen robin's nest, the feather for putting it back; a doll, a rattle, a den's marbles.
  fallen_nest: { name: "Robin's Nest" },
  robins_feather: { name: "Robin's Feather" },
  hollin_doll: { name: 'Rag Doll' },
  hollin_rattle: { name: 'Wooden Rattle' },
  hollin_marbles: { name: 'Handful of Marbles' },
  // Chapter 3's Old Drains and Lantern Marsh (life pass): a lost boot for Ladle's shelf, a tag for it, a moorhen's egg and a feather.
  lost_boot: { name: 'Left Boot' },
  ladles_tag: { name: "Ladle's Tag" },
  moorhen_egg: { name: 'Speckled Egg' },
  moorhen_feather: { name: "Moorhen's Feather" },
  marrow_pail: { name: "Marrow's Pail" },
  // Chapter 4's hidden corners (life pass): small keepsakes.
  bl_curator_iou: { name: "Curator's IOU" },
  bl_den_shoe: { name: 'Den Shoe' },
  glow_pebble: { name: 'Glow Pebble' },
  fish_skull_weight: { name: 'Fish-Skull Weight' },
  marrow_pail: { name: "Marrow's Pail" },
  marrow_whistle: { name: "Marrow's Whistle" },
  biscuit: { name: 'Biscuit' },
  bean_medal: { name: 'Bean Medal' },
  thistle_hat: { name: "Thistle's Hat" },
  herald_button: { name: "Herald's Button" },
  // Belowtown: a letter for Mattock, and a very slow toffee.
  mattock_letter: { name: 'Letter for Mattock' },
  mattock_reply: { name: "Mattock's Reply" },
  // The life pass: Mattock's lost left boot (found in the Flooded Drift's nook), and his thanks.
  mattock_boot: { name: "Mattock's Boot" },
  mattock_pin: { name: "Mattock's Hat Pin" },
  sunstone_stamp: { name: 'Sunstone Stamp' },
  slow_toffee: { name: 'Slow Toffee' },
  warm_teacup: { name: 'Spare Teacup' },
  // Belowtown life pass: the sweeper's dustpan and her thanks, the odd sock for the newt guard and his badge.
  dented_dustpan: { name: 'Dented Dustpan' },
  sweepers_pin: { name: "Sweeper's Pin" },
  odd_sock: { name: 'Odd Sock' },
  newt_badge: { name: "Honorary Guard's Badge" },
  // Chapter 5: a jar of sea for Tolliver (Gullrest's lobster pots to the Last
  // Farm), and the harbour clerk's stamp (a gull's stash on the quay's crates).
  jar_of_sea: { name: 'Jar of Sea' },
  // The Wrack Shore's hermit crab and the Wreck Yard's empty chair (the life pass, 2026-11-14).
  big_whelk: { name: 'Big Whelk Shell' },
  little_old_shell: { name: 'Little Old Shell' },
  duncans_pipe: { name: "Duncan's Pipe" },
  duncans_chalk: { name: "Duncan's Chalk" },
  // Chapter 3's tiny errands (the life pass, round 2): a chewed float for the eel-fisher, a chair for the laid table,
  // a loose page for the pigeonholes, a wooden duck for the baths; and what each earns.
  lp3_red_float: { name: 'Chewed Red Float' },
  fishers_knot: { name: "Fisher's Knot" },
  lp3_street_chair: { name: 'Plain Chair' },
  heros_place_card: { name: "The Hero's Place Card" },
  lp3_page: { name: 'Loose Page (W)' },
  clerks_blotter: { name: "Clerk's Blotter" },
  lp3_duck: { name: 'Wooden Duck' },
  slowlys_boat: { name: "Slowly's Boat" },
  turnip_rosette: { name: 'Turnip Rosette' },
  approved_stamp: { name: 'APPROVED Stamp' },
  harbour_pass: { name: 'Harbour Pass' },
  // The life pass: Skerry's lost cat (found asleep behind the lagoon's crates), his medal, and Tibby's bucket and spade (the cove's sea floor), her flag.
  pilchard_cat: { name: 'Pilchard (asleep)' },
  bottle_top_medal: { name: 'Bottle-Top Medal' },
  pips_bucket: { name: "Tibby's Bucket and Spade" },
  sandcastle_flag: { name: 'Sandcastle Flag' },
  // Sunnyside's life pass: Burdock the mole's spectacles (the hedge alcove by the Mill Pond) and his button.
  mole_specs: { name: "Burdock's Spectacles" },
  burdocks_button: { name: "Burdock's Button" },
  // "A Shelf for the Tankard" (the Drowned Rat's innkeeper; the reef after the storm).
  storm_glass: { name: 'Stormglass Bead' },
  polished_tankard: { name: 'Polished Tankard' },
  // The life pass (2026-11-14): three tiny errands out on the isles, the tower and the Reach. The carried
  // thing, then the keepsake it earns.
  // Chapter 1's life pass (15 November 2026): Fennel's lost button and the thumb scarf she pays in; Taper's packet marked LATER.
  r1_button: { name: 'Brass Button' },
  mouse_scarf: { name: 'Thumb Scarf' },
  r1_later_seeds: { name: 'Packet Marked LATER' },
  lp5_logbook_page: { name: 'Torn Logbook Page' },
  keepers_pencil: { name: "Keeper's Pencil" },
  lp5_kettle: { name: 'Old Iron Kettle' },
  trimmed_wick: { name: 'Spare Wick' },
  lp5_souwester: { name: "Yellow Sou'wester" },
  gull_feather: { name: "Gull's Feather" },
  // The life pass, round 2: Billy's whale from the gun deck goes to his hammock, and a curl of whittling comes back.
  r5g_whale: { name: 'Half-Carved Whale' },
  r5g_shaving: { name: 'Curl of Whittling' },
  // The life pass on Mount Vigil (2026-11-15): a torn prayer flag (carried to the bare pole on the Lamplighter's Ledge)
  // and what the pole gives back; the stoat's thimble from the hoard at the west end of the Cloud Walk.
  r2v_flag_rag: { name: 'Torn Prayer Flag' },
  r2v_pilgrim_ribbon: { name: "Pilgrim's Ribbon" },
  stoat_shinies: { name: "Stoat's Thimble" },
  // The life pass, round 2: the Hushwood (a tea tin for Nan Cinder's shelf, and three keepsakes).
  lp3h_tea_tin: { name: 'Dented Tea Tin' },
  lp3h_charcoal: { name: "Nan's Charcoal Stick" },
  lp3h_acorn: { name: 'Gold Acorn' },
  lp3h_quiet_feather: { name: 'Quiet Feather' },
  // CHAPTER 5, the drowned coast.
  // The star shard from the figurehead of the ghost ship (the superboss, optional: ship_figurehead_perch). Orla Cobb can reforge the
  // sword with it (fallenStar.js).
  star_shard_wreck: { name: 'Wreck Star Shard' },
  // CHAPTER 6 (draft, 23 Nov 2026): the star guardian HIGHFLYER, the kite over the glass hollow
  // (src/data/enemies/highflyer.js). Its shard; Hettie Flint reforges the sword with it (fallenStar.js).
  star_shard_ash: { name: 'Kite Star Shard' },
  // Midge's Gran-gran's kite reel, strung new (Midge, top of the tray run, hearth_tray_run). With the three
  // tail bows (GEAR_SETS.kite_bows), it's how the kite is brought down at the spire's lip (scene highflyer_meets).
  kite_reel: { name: "Gran-gran's Reel" },
  // The three bows off the kite's tail, dropped by the wind over a hundred years (the set `kite_bows`).
  kite_bow_ribbon: { name: 'Faded Hair Ribbon' },
  kite_bow_sock: { name: 'Bow of a Knitted Sock' },
  kite_bow_pinafore: { name: 'Bow of Pinafore' },
  // The kite itself, carried home to Midge after the fight (spared, or torn and beaten). Handed over
  // in kite_comes_home (hearth_tray_run).
  highflyer_kite: { name: 'Highflyer' },
  // Haddock's brass handbell, on its cord. He hands it to the hero before the
  // boss and it is never given back; ringing it is an ACT in Corrie's fight.
  haddocks_bell: { name: "Haddock's Bell" },
  // The Dowager Crab's drop: a key in the Wrack Shore.
  bathtub_bell: { name: 'Bathtub Bell' },
  // CHAPTER 6, the Ash Road. The Lum's, given by the scene after its fight, beaten
  // or spared: a brick out of its hearth that stays warm. A keepsake (draft).
  hearth_brick: { name: 'Hearth Brick' },
  // (draft) The Heath Hart's, given by the scene after his fight, beaten or spared (he replaced the
  // Lum, 22 November 2026): a tine off his antler, ember still warm. The town will know it.
  hart_tine: { name: "Hart's Tine" },
  // (draft, 24 Nov 2026) The Long Mare's, given by the scene after her fight, beaten or spared: a lump of the
  // chalk she is cut in, white, that leaves a mark on everything it touches.
  mare_chalk: { name: "The Mare's Chalk" },
  // (draft, 25 Nov 2026) Cinderford: Old No. 2's brass nozzle (the scene after its fight, beaten or spared), and
  // Mr Penny's three letters for Hearth folk (an errand: carry them back to Hearth).
  brass_nozzle: { name: 'Brass Nozzle' },
  penny_letters: { name: 'Letters for Hearth' },
  // (draft, 26 Nov 2026) What the errand pays: the button out of Tom Ashby's letter, given by Haw when the
  // letters reach Hearth (the_post_gets_through). The letters themselves stay with Haw.
  brigade_button: { name: 'Brigade Button' },
  // (draft, 24 Nov 2026) Shellback's, given by the scene after its fight, beaten or spared: the tip of a claw
  // it moulted, red and crusted with clinker, still warm from the pool.
  shellback_claw: { name: "Shellback's Claw Tip" },
  // (draft, 6 Dec 2026) The Gate Twins', given after their fight, beaten or spared (tg_twins_beaten, tg_twins_spared):
  // the loud one's pierced stone ball, the little one still rattling inside. For the Temple Woods (to design with area 6).
  twins_stone_ball: { name: "The Twins' Stone Ball" },
  // (draft, 11 Dec 2026) The Screen Tiger's, given after its fight, beaten or spared (sh_tiger_beaten, sh_tiger_spared):
  // the painter's small red stamp off the corner of the gold screen. A keepsake.
  painters_seal: { name: "Painter's Seal" },
  // (draft, 24 Nov 2026) Nettle's errand at the Watch: the Watch's can, filled at the dew pond for the cloches.
  dew_pond_water: { name: 'Can of Dew-Pond Water' },
  // (draft, 23 Nov 2026) The cave mouth (dragon_wakes): Ferris's shield, round and much too big, with somebody
  // else's blue tower on it. It rolled to your feet. In the Cinderwyrm's ultimate it stops the fire.
  tatters_shield: { name: "Ferris's Shield" },
  // (draft, 23 Nov 2026) The Cinderwyrm's (dragon_beaten): the small scale from over its eye.
  wyrm_scale: { name: "Cinderwyrm's Eye-scale" },
  // (draft, 22 Nov 2026) Hearth: the letters in the tin box under the linden in the old square
  // (hundred_years), written a hundred years ago to whoever dug them up. A keepsake.
  hundred_year_letters: { name: 'Letters from the Linden' },
  // (draft, 22 Nov 2026) For Mr Sallow's errand in Hearth's pot garden: a live seed from under the
  // fields. Meant to come from the buried tortoise in area 3 (spared, it gives one); nothing gives it yet.
  tortoise_seed: { name: 'Seed from the Shell' },
  // Chapter 6, the Ash Road (life pass): the red rags Bramble takes off the spare cairns (five of them, loose
  // pages of the set `bramble_rags`, never listed on their own), and what he makes of them at the waystation.
  ash_rag_1: { name: 'Red Rag', hidden: true },
  ash_rag_2: { name: 'Red Rag', hidden: true },
  ash_rag_3: { name: 'Red Rag', hidden: true },
  ash_rag_4: { name: 'Red Rag', hidden: true },
  ash_rag_5: { name: 'Red Rag', hidden: true },
  bell_pennant: { name: 'Bell Pennant' },
  // Old Gulper's drop in Merrow: it opens the sea gate on to the Soundings.
  gulper_tooth: { name: 'Gulper Tooth' },
  // The Soundings' boss key.
  brass_sounding_weight: { name: 'Brass Sounding-Weight' },
  // Bramble's, from Haddock after the swimming lesson. A keepsake. (Its own id since 16 Nov: it shared
  // `paper_boat` with the Stillwater reeds' boat in chapter 4, and showed that one's words.)
  bramble_paper_boat: { name: 'Paper Boat' },
  // Left in the tower. Its last line is the date and one word. A keepsake.
  // The room it's in also reads the last page out: [haddocks_ledger_read] in
  // text/interactions/gear.txt.)
  haddocks_ledger: { name: "Haddock's Ledger" },
  // The ghost ship (the brig Fair Return, area `ghostship`). The lantern: L puts it out and lights it (src/overworld/haunt.js).
  ship_lantern: { name: "Ship's Lantern" },
  // From the bilge: it opens the captain's cabin door on the deck.
  captains_key: { name: "Captain's Key" },
  // Keepsakes for the captain: a mother's letter (the crew's quarters), the log (the crow's nest), the unsent post (the purser's locker).
  crew_letter: { name: "A Mother's Letter" },
  ship_log: { name: "Ship's Log" },
  unsent_letters: { name: 'Unsent Letters' },
  // THE QUEST for the ghost ship's deep part (superboss, optional): the binnacle compass of the Fair Return, in three pieces lost
  // in three secret places along the coast (src/data/rooms/ship_cabin: the binnacle). All three, and the hatch's way opens.
  compass_glass: { name: 'Compass Glass' },
  compass_needle: { name: 'Compass Needle' },
  compass_card: { name: 'Compass Card' },
  // The captain's own book (2026-11-14), left on his chart table once he's been dealt with: what's at the bow, how the
  // hatch opens, and where each of the compass's pieces went. A keepsake you read (`reads`), and it comes whole
  // (`whole`: every page is in it; the pages are never given or listed on their own).
  captains_book: { name: "Captain's Book", reads: 'captains_book', whole: true },
  captains_book_bow: { name: 'The Bow', hidden: true },
  captains_book_hatch: { name: 'The Hatch', hidden: true },
  captains_book_glass: { name: 'The Glass', hidden: true },
  captains_book_needle: { name: 'The Needle', hidden: true },
  captains_book_card: { name: 'The Card', hidden: true },
  // THE WAY TO THE SHIP (optional, secret): five pages torn out of the Fair Return's log. The first four came ashore in
  // bottles, the night she struck; the fifth washes up on the Saltcombe quay once you hold the other four, and says
  // where her fog bell went. Each page is gear (for the triggers and the "N of five" line) but is never listed on
  // its own (`hidden`): picking one up also gives the book, the TORN LOG PAGES keepsake (`book`), which reads the
  // pages you have (`reads`: Z on it in the KEEPSAKES page, see itemsMenu.js).
  log_page_1: { name: 'Log Page (Day 1)', hidden: true, book: 'torn_log' },
  log_page_2: { name: 'Log Page (Day 19)', hidden: true, book: 'torn_log' },
  log_page_3: { name: 'Log Page (Day 38)', hidden: true, book: 'torn_log' },
  log_page_4: { name: 'Log Page (Day 41)', hidden: true, book: 'torn_log' },
  log_page_5: { name: 'Log Page (Day 41, again)', hidden: true, book: 'torn_log' },
  torn_log: { name: 'Torn Log Pages', reads: 'log_pages' },
  // The fog bell's clapper (its tongue), taken out so nobody could ring the Fair Return in: the Drowned Rat's doorstop.
  // Hung back in the bell on the Watch Rock (scene clapper_fitted), it is gone from your pack.
  // (Its own id since 16 Nov: it shared `bell_clapper` with the Lasthome chapel's clapper in chapter 3.)
  fog_bell_tongue: { name: "Fog Bell's Tongue" },
  // Bramble's (draft, 2026-11-14): the Fair Return's ship's boy made it for his first voyage, and gave it to
  // Bramble on her deck (scene bramble_and_the_boy). A keepsake.
  monkeys_fist: { name: "Monkey's Fist" },

  // NOTCH CHARMS (src/characters/notches.js): a charm on a cord with one notch
  // cut in it. Each is one more SPELL NOTCH for everyone in the party: one more
  // spell each can carry into a fight. Sold by each chapter's smith (the Ruins
  // Shop in chapter 1), and a few hidden in chests that take some reaching.
  notch_ruins: { name: 'Chipped Notch Charm' },
  notch_tilda: { name: 'Iron Notch Charm' },
  notch_high_shelf: { name: "Climber's Notch Charm" },
  notch_teasel: { name: 'Bell-Bronze Notch Charm' },
  notch_hobnail: { name: 'Slag-Glass Notch Charm' },
  notch_orla: { name: 'Lamp-Brass Notch Charm' },
  // (draft, 28 Nov 2026) Chapter 6's smith's, at Hettie's Forge in Hearth.
  notch_hettie: { name: 'Hearth-Iron Notch Charm' },
  notch_hulk: { name: 'Driftwood Notch Charm' },
  // (draft, 23 Nov 2026) The star guardians' (one each, beaten or spared).
  notch_quire: { name: 'Book-Clasp Notch Charm' },
  notch_olm: { name: 'Olm-Glass Notch Charm' },
  notch_fairweather: { name: 'Dance-Card Notch Charm' },
  notch_highflyer: { name: 'Kite-Stick Notch Charm' },

  // (draft, 12 Dec 2026) The Moat: the washer twins' festival wash, blown off their lines in the night (Starch and
  // Mangle's quest, "The Big Wash"). One piece in mt_2 (the tablecloth, on the flat roof between the hook lines);
  // the other two in mt_6 and mt_9, for the builders of those rooms.
  twins_tablecloth: { name: 'Festival Tablecloth' },
  // (draft, 12 Dec 2026) mt_6: the second flyaway, wrapped round the chimney island's stack.
  twins_festival_sheet: { name: 'Festival Sheet' },
  // (draft, 12 Dec 2026) The Moat, mt_7 to mt_9: the twins' third flyaway (on the pontoon off mt_9's hook run), Tolly's
  // spectacles (on the bed of the second lock, on a crab), the key he gives for them (opens the mt_11 grate: the
  // moat cellars), and the rare bait from the sea wall's ledge chest (for the fishing peg, the minigames job).
  twins_long_underwear: { name: "The Steward's Long Underwear" },
  tollys_glasses: { name: "Tolly's Spectacles" },
  grate_key: { name: 'Grate Key' },
  // (draft, 12 Dec 2026) The moat cellars (mc_4): in the tally-man's niche. An odd find, nothing more, when you find it.
  ink_stone: { name: 'Ink Stone' },
  silver_sprat: { name: 'Silver Sprat' },
  // (draft, 12 Dec 2026) The Moat's crab racing (Odo, mt_3): the keepsake from your first bet, and the pass for three
  // winners in a row (a little more gold from every fight: battleScene.js, the gold at the end).
  betting_slip: { name: 'Betting Slip' },
  paddock_pass: { name: 'Paddock Pass' },
  // (draft, 13 Dec 2026) Cherrywick's mask-makers' lane: the mask-maker's own face (caught on the balcony over the
  // canal in ww_4, only the hook line reaches it) and the crock of plums under the doll-painter's yard (ww_5, Bramble digs).
  ww_worried_mask: { name: 'Worried Mask' },
  ww_plum_crock: { name: 'Crock of Plums' },
  // (draft, 13 Dec 2026) Cherrywick's castle approach (ww_6): the kite girl's kite, off the old flag spike on the watchtower stump.
  ww_fish_kite: { name: 'Paper Fish Kite' },
  // (draft, 13 Dec 2026) Cherrywick's harbour steps (ww_9): the net-mender's lucky charm, off the moored boat (hook lines).
  ww_anchor_charm: { name: 'Anchor Charm' },
  // (draft, 14 Dec 2026) The festival night (src/minigames/, notes/docs/chapter-7-area12-festival.md). The token purse
  // (its KEEPSAKES words are worked out each time: tokens and Ves's tally, festivalState.js); the stall figures (each
  // stall's first "good"); the prize tray's four joke prizes (bought with Blossom Tokens).
  // (draft, 14 Dec 2026) The Grand Prize's next brass plate, with your three names on it (a keepsake; given at the
  // end of its fight, src/battle/grandPrize.js).
  fn_hundred_first_plate: { name: 'Hundred-and-First Plate' },
  fn_token_purse: { name: 'Blossom Tokens' }, // its `about` is set by src/minigames/festivalState.js
  fn_fig_scooper: { name: 'Scooper Figure' },
  fn_fig_ringer: { name: "Ringer's Umbrella Figure" },
  fn_fig_catcher: { name: 'Catcher Figure' },
  fn_radish: { name: 'The Very Large Radish' },
  fn_second_ribbon: { name: 'Second-Place Ribbon' },
  fn_confetti: { name: 'Bag of Confetti' },
  fn_empty_bowl: { name: 'Goldfish Bowl' },
  // (draft, 14 Dec 2026, batch C) The figures of fn_7, fn_8 and fn_9's stalls (each stall's first "good").
  fn_fig_one_eyed: { name: 'One-Eyed Figure' },
  fn_fig_widow: { name: 'Widow Figure' },
  fn_fig_hat: { name: "Sharpshooter's Hat Figure" },
  fn_fig_drummer: { name: 'Little Drummer Figure' },
  // (draft, 14 Dec 2026, batch D) Lighting the fuses' figure (fn_13).
  fn_fig_brown_shell: { name: 'Brown Shell Figure' },
  // (draft, 15 Dec 2026, batch G) The prize-giving (fn_24, scene 2.49): the contest's own figure and the first-place ribbon.
  fn_fig_contest: { name: 'Contest Figure' },
  fn_first_ribbon: { name: 'First-Place Ribbon' },

  // The collectible sets (src/data/collections.js): each piece (hidden) and each set's keepsake.
  ...COLLECTION_GEAR,
};

// The secret quests' pieces, gathered one at a time. Picking one up adds a line saying how many
// of the set you have now ([<set>_1], [<set>_2], [<set>_3] in text/interactions/gear.txt; see
// takeGift in overworldScene.js). Chapter 3: the Register's leaves; chapter 4: the shift whistle.
export const GEAR_SETS = {
  register_leaves: ['register_leaf_names', 'register_leaf_hours', 'register_leaf_seal'],
  whistle_pieces: ['whistle_pea', 'whistle_mouth', 'whistle_barrel'],
  // Chapter 6: the red rags off the Ash Road's spare cairns (Bramble's errand; all five make the bell pennant).
  bramble_rags: ['ash_rag_1', 'ash_rag_2', 'ash_rag_3', 'ash_rag_4', 'ash_rag_5'],
  // Chapter 6 (draft): the three bows off Highflyer's tail (aw_grey_meadow, camps_scholar, el_bellows).
  kite_bows: ['kite_bow_ribbon', 'kite_bow_sock', 'kite_bow_pinafore'],
  // Chapter 5: the Fair Return's binnacle compass (the ghost ship's deep part). The binnacle in the captain's cabin
  // (`pieces: 'compass_pieces'`) also says which you have and hints at the rest (lookWithPieces in overworldScene.js).
  compass_pieces: ['compass_glass', 'compass_needle', 'compass_card'],
  // Chapter 5: the Fair Return's torn log (the way to the ship). Read in order on the TORN LOG PAGES keepsake.
  log_pages: ['log_page_1', 'log_page_2', 'log_page_3', 'log_page_4', 'log_page_5'],
  // Chapter 5: the captain's book (all of it at once: `whole`).
  captains_book: ['captains_book_bow', 'captains_book_hatch', 'captains_book_glass', 'captains_book_needle', 'captains_book_card'],
};

const GEAR_TEXT = 'interactions/gear.txt';

// (A list of ids: every one of them, for a trigger that wants a whole set.)
export function hasGear(id) {
  return [id].flat().every((one) => (HERO_STATE.gear ?? []).includes(one));
}

export function giveGear(id) {
  if (!GEAR[id]) throw new Error(`Unknown gear '${id}'`);
  HERO_STATE.gear ??= [];
  if (!HERO_STATE.gear.includes(id)) HERO_STATE.gear.push(id);
}

// What the KEEPSAKES page says about a thing you carry: its [about_<id>] in
// text/interactions/gear.txt if it has one, or else the words you got it with,
// less the first line ("You got the ...").
export function keepsakeText(id) {
  // (draft, 14 Dec 2026) A keepsake whose words change (`about`: a function), the festival's token purse.
  if (typeof GEAR[id]?.about === 'function') return GEAR[id].about();
  const file = textFile(GEAR_TEXT);
  const about = file[`about_${id}`];
  if (about?.length) return about.join(' ');
  return (file[`got_${id}`] ?? []).slice(1).join(' ');
}
