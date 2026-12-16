import { HERO_STATE } from '../characters/heroState.js';
import { WORLD_STATE } from '../state/saveGame.js';

// Things you can carry and use in battle (ITEMS). Descriptions live in
// text/items/items.txt, one section per id. `heal` is HP restored (a big
// number heals you fully); `price` is what shops charge, if they sell it.
//
// Candles (made from materials, see src/data/candles.js) can do other things
// in battle (`use`: 'calm' raises every enemy's MERCY by `amount`, 'sp' fills
// SP by `amount` percent, 'guard' halves the next attack's damage), and give
// `light` in dark places: how far it reaches (`radius`, pixels) and how many
// seconds it burns (`burn`).
export const ITEMS = {
  trail_mix: { name: 'Trail Mix', heal: 40, price: 12 },
  lantern_tea: { name: 'Lantern Tea', heal: 60, price: 25 },
  ember_toffee: { name: 'Ember Toffee', heal: 90, price: 45 },
  // Enemy drops.
  cotton_candy: { name: 'Cotton Candy', heal: 25 },
  wild_carrot: { name: 'Wild Carrot', heal: 30 },
  glow_jam: { name: 'Glow Jam', heal: 35 },
  wax_drop: { name: 'Wax Drop', heal: 20 },
  dark_chocolate: { name: 'Dark Chocolate', heal: 45 },
  pillar_mint: { name: 'Pillar Mint', heal: 30 },
  step_shortbread: { name: 'Step Shortbread', heal: 35 },
  crag_cheese: { name: 'Craghorn Cheese', heal: 40 },
  shiny_button: { name: 'Shiny Button', heal: 25 },
  snow_cone: { name: 'Snow Cone', heal: 35 },
  filings_toffee: { name: 'Iron Filings Toffee', heal: 40 },
  rime_jam: { name: 'Rime Jam', heal: 50 },
  ice_shortbread: { name: 'Ice Shortbread', heal: 40 },
  geode_candy: { name: 'Geode Rock Candy', heal: 55 },
  frost_nectar: { name: 'Frost Nectar', heal: 40 },
  glint_drop: { name: 'Glint Drop', heal: 35 },
  // The Roost Mother's: from her winter store, beaten or spared.
  roost_plum: { name: 'Roost Plum', heal: 120 },
  // The Pinefall's (Chapter 3).
  roast_chestnut: { name: 'Roast Chestnut', heal: 60 },
  scarlet_syrup: { name: 'Scarlet Syrup', heal: 70 },
  stolen_pie: { name: 'Stolen Pie', heal: 65 },
  // The Hushwood's.
  stump_honey: { name: 'Stump Honey', heal: 75 },
  hollin_apple: { name: 'Hollin Apple', heal: 75 },
  gloam_honeydew: { name: 'Gloam Honeydew', heal: 80 },
  hob_scone: { name: 'Hob Scone', heal: 85 },
  millers_bannock: { name: "Miller's Bannock", heal: 90 },
  // The Old Drains'.
  culvert_cress: { name: 'Culvert Cress', heal: 85 },
  // The Old Drains'.
  mug_barley_sugar: { name: 'Barley Sugar', heal: 85 },
  // The Old Drains'.
  fifty_year_humbug: { name: 'Fifty-Year Humbug', heal: 85 },
  // The Lantern Marsh's.
  wisp_cordial: { name: 'Wisp Cordial', heal: 90 },
  bog_pudding: { name: 'Bog Pudding', heal: 95 },
  bulrush_bread: { name: 'Bulrush Bread', heal: 100 },
  toadstool_toast: { name: 'Toadstool Toast', heal: 70 },
  // The Dead City's (the old city in the Hollow Valley, past Lasthome).
  dust_meringue: { name: 'Dust Meringue', heal: 105 },
  cairn_biscuit: { name: 'Cairn Biscuit', heal: 115 },
  welcome_cake: { name: 'Welcome Cake', heal: 125 },
  // The Tatterwight's, in the Torn Clearing: a leaf that never stops turning.
  turning_leaf: { name: 'Turning Leaf', use: 'sp', amount: 70 },
  // The Warden of the Gate's: the offering left in its open hand.
  heros_offering: { name: "Hero's Offering", heal: 240 },
  // Slowly's, in the Old Baths of the Dead City.
  city_hardtack: { name: 'Old City Hardtack', heal: 190, price: 130 },
  spring_water: { name: 'Spring Water', use: 'sp', amount: 100, price: 160 },
  dandelion_salad: { name: 'Dandelion Salad', heal: 150, price: 100 },
  // Lasthome's: Pell's market stall, and Mabb's kettle at the inn.
  valley_apple: { name: 'Valley Apple', heal: 60, price: 30 },
  eel_pie: { name: 'Eel Pie', heal: 170, price: 120 },
  honey_oatcake: { name: 'Honey Oatcake', heal: 120, price: 80 },
  willow_tonic: { name: 'Willow Tonic', use: 'sp', amount: 80, price: 140 },
  lasthome_stew: { name: "Mabb's Stew", heal: 220, price: 150 },
  // Baked in Nan Cinder's kiln, and sold at her stall.
  soot_bun: { name: 'Soot Bun', heal: 55, price: 28 },
  ember_potato: { name: 'Ember Potato', heal: 80, price: 44 },
  charcoal_toffee: { name: 'Charcoal Toffee', heal: 105, price: 66 },
  kiln_stew: { name: 'Kiln Stew', heal: 140, price: 92 },
  // Hollin Stores: what Mags left on her shelves fifty years ago (only the
  // things that keep).
  hardtack: { name: 'Hollin Hardtack', heal: 60, price: 30 },
  pickled_onions: { name: 'Pickled Onions', heal: 90, price: 55 },
  crock_of_honey: { name: 'Crock of Honey', heal: 130, price: 85 },
  mags_jam: { name: "Mags's Blackberry Jam", heal: 175, price: 130 },
  // Old Ladle's, in his nook in the Old Drains: what a cistern hob keeps.
  sweet_water: { name: 'Ladle of Sweet Water', heal: 65, price: 32 },
  penny_bun: { name: 'Penny Bun', heal: 95, price: 58 },
  hob_porridge: { name: 'Hob Porridge', heal: 135, price: 88 },
  // Rummage's: things that fell off the mountain, and were caught.
  lost_lunch: { name: "A Herald's Lost Lunch", heal: 160, price: 110 },
  bottled_updraft: { name: 'Bottled Updraft', use: 'sp', amount: 60, price: 120 },
  music_box: { name: 'Fallen Music Box', use: 'calm', amount: 30, price: 105 },
  herald_helmet: { name: "Herald's Helmet", use: 'guard', price: 70 },
  // Marigold's lemonade stand, in Sunnyside (Chapter 4).
  lemonade: { name: 'Lemonade', heal: 120, price: 70 },
  cucumber_sandwich: { name: 'Cuke Sarnie', heal: 165, price: 105 },
  jam_tart: { name: 'Jam Tart', heal: 240, price: 160 },
  // Belowtown's market: Pebble's stall (Chapter 4).
  mushroom_pasty: { name: 'Mushroom Pasty', heal: 150, price: 95 },
  glowworm_honey: { name: 'Glow-Worm Honey', heal: 210, price: 140 },
  frog_toffee: { name: 'Cave-Frog Toffee', use: 'sp', amount: 80, price: 150 },
  // Hobnail's forge: something to eat while he doesn't talk (Chapter 4).
  slag_bread: { name: 'Slag Bread', heal: 190, price: 120 },
  // Grig's pack, the last stall before the root (Chapter 4, the Deep).
  cricket_cake: { name: 'Cricket Cake', heal: 230, price: 150 },
  cave_dew: { name: 'Cave Dew', use: 'sp', amount: 100, price: 175 },
  cricket_candle: { name: 'Cricket Candle', use: 'sp', amount: 40, light: { radius: 100, burn: 600 }, price: 80 },
  // Chapter 4's first monsters' (Sunnyside, the Glimmering, the Diggings).
  dandelion_tea: { name: 'Dandelion Tea', heal: 130 },
  hay_biscuit: { name: 'Hay Biscuit', heal: 135 },
  glint_sugar: { name: 'Glint Sugar', use: 'sp', amount: 80 },
  rock_candy: { name: 'Rock Candy', heal: 160 },
  pit_pasty: { name: 'Pit Pasty', heal: 180 },
  // The second wave of Chapter 4's monsters' (Sunnyside, the Glimmering, the Diggings, the Stillwater).
  party_ring: { name: 'Party Ring', heal: 125 },
  spectrum_wafer: { name: 'Spectrum Wafer', heal: 165 },
  molehill_muffin: { name: 'Molehill Muffin', heal: 185 },
  rosin_toffee: { name: 'Rosin Toffee', heal: 205 },
  // Chapter 5's monsters, batch 2 (the Lanes, the Wrack Shore, the Wreck Yard, the Reach, Sunnyside).
  eel_skin: { name: 'Eel Skin', heal: 245 },
  urchin_spine: { name: 'Urchin Spine', use: 'sp', amount: 100 },
  brass_helmet: { name: 'Brass Helmet', use: 'guard' },
  static_puff: { name: 'Static Puff', use: 'sp', amount: 120 },
  net_float: { name: 'Net Float', use: 'calm', amount: 35 },
  stolen_chip: { name: 'Stolen Chip', heal: 250 },
  kelp_mane: { name: 'Kelp Mane', heal: 275 },
  // Chapter 5's Sunnyside monsters (the Seed Sheep, the Flatcap Bee, the Clover Snail).
  clock_wool: { name: 'Clock Wool', use: 'sp', amount: 80 },
  flatcap_honey: { name: 'Flatcap Honey', heal: 260 },
  lucky_clover: { name: 'Lucky Clover', use: 'calm', amount: 30 },
  // Chapter 5's cliff cave monsters (the Barnacle Bat, the Whelkling).
  echo_shell: { name: 'Echo Shell', use: 'sp', amount: 90 },
  // The Soundings' monsters (the Blind Grotto Crab, the Tidewight).
  ghost_pearl: { name: 'Ghost Pearl', use: 'calm', amount: 30 },
  black_brine: { name: 'Black Brine', heal: 290 },
  sea_glass_sweet: { name: 'Sea-Glass Sweet', heal: 265 },
  // The Soundings' monsters: the Echo Bat-Shrimp and the Plumb Lead.
  echo_shrimp_shell: { name: 'Echo Shrimp Shell', use: 'calm', amount: 30 },
  fathom_knot: { name: 'Fathom Knot', heal: 275 },
  // Sunnyside's chapter 4 monsters met again in chapter 5 (the Bunting, the Dandy Lion,
  // the Haybob): late-summer loot at the coast's numbers (their `later` drops).
  fete_sponge: { name: 'Fete Sponge', heal: 245 },
  dandelion_burdock: { name: 'Dandelion and Burdock', heal: 250 },
  harvest_loaf: { name: 'Harvest Loaf', heal: 255 },
  // Found and given.
  candle_cake: { name: 'Candle Cake', heal: 70 },
  // The Soundings bell's secret chest (chapter 5): a full mend, not sold anywhere.
  sounders_flask: { name: "Sounders' Flask", heal: 999 },
  // The Last Light's secret den (chapter 5): a full mend, not sold anywhere.
  humbug_lump: { name: 'Humbug Lump', heal: 999 },
  // Merrow's secret, the ringers' loft (chapter 5): a big SP drink, not sold anywhere.
  ringers_cordial: { name: "Ringers' Cordial", use: 'sp', amount: 130 },
  // The Sunken Lanes' secret parlour, behind the doorway in the Sluices (chapter 5): a full mend, not sold anywhere.
  still_warm_scone: { name: 'Still-Warm Scone', heal: 999 },
  // The ring climbs (chapter 5): the breakers' locker at the top of the Chain Cliff (a full mend), and
  // the lamp keepers' cupboard on the Gannet Stack (a big SP drink). Neither is sold anywhere.
  figgy_duff: { name: 'Figgy Duff', heal: 999 },
  keepers_tea: { name: "Keepers' Tea", use: 'sp', amount: 130 },
  climbers_ration: { name: "Climber's Ration", heal: 50 },
  // Mount Vigil and Heralds' Rest: sold at Rest Stores, or found in chests.
  pine_candy: { name: 'Pine Candy', heal: 30, price: 10 },
  // The life pass (Pinefall, Hollin): small finds in hidden corners.
  pine_nut_brittle: { name: 'Pine Nut Brittle', heal: 70 },
  hollin_humbugs: { name: 'Hollin Humbugs', heal: 90 },
  // Chapter 4's hidden corners (life pass): small snacks.
  dgs_nap_biscuit: { name: 'Nap Biscuit', heal: 50 },
  dgc_crumb_cake: { name: 'Little Shift Crumb Cake', heal: 50 },
  bl_lookers_biscuit: { name: "Looker's Biscuit", heal: 50 },
  deep_root_chew: { name: 'Root Chew', heal: 55 },
  glow_sugar: { name: 'Glowbug Sugar', heal: 50 },
  snowmelt_tea: { name: 'Snowmelt Tea', heal: 55, price: 30 },
  frostberry_jam: { name: 'Frostberry Jam', heal: 45, price: 22 },
  // (draft, 23 Nov 2026) Shop specialities for chapters 1 to 4: each town's own food and trinkets.
  pilgrim_wafer: { name: 'Pilgrim Wafer', heal: 50, price: 18 },
  bell_charm: { name: "Herald's Bell Charm", use: 'calm', amount: 25, price: 85 },
  rimble_pebble: { name: "Rimble's Lucky Pebble", use: 'calm', amount: 30, price: 100 },
  barley_broth: { name: 'Barley Broth', heal: 70, price: 40 },
  oat_bar: { name: "Hollis's Oat Bar", heal: 105, price: 75 },
  last_shelf_chowder: { name: 'Last-Shelf Chowder', heal: 140, price: 100 },
  // (27 Nov 2026, draft) The two cheap full mends in the early shops heal 260 from chapter 4 on (the heal
  // ladder: full heals only from rare finds, not by the armful for 140 G): see src/data/healLadder.js.
  summit_broth: { name: 'Summit Broth', get heal() { return (WORLD_STATE.chapter ?? 1) >= 4 ? 260 : 999; }, price: 140 },
  warm_kiln_brick: { name: 'Warm Kiln Brick', use: 'guard', price: 110 },
  cistern_cress: { name: 'Cistern Cress Roll', heal: 90, price: 55 },
  whistle_reed: { name: "Pell's Whistle-Reed", use: 'calm', amount: 30, price: 130 },
  marrow_mash: { name: 'Slow-Stewed Marrow', heal: 170, price: 120 },
  rootcrisp: { name: 'Shrew Rootcrisp', heal: 180, price: 125 },
  daisy_chain: { name: 'Daisy Chain', use: 'calm', amount: 30, price: 130 },
  hot_cocoa: { name: 'Hot Cocoa', heal: 65, price: 35 },
  herald_honeycake: { name: 'Herald Honeycake', heal: 80, price: 48 },
  fanfare_fudge: { name: 'Fanfare Fudge', heal: 100, price: 70 },
  rest_soup: { name: "Heralds' Soup", get heal() { return (WORLD_STATE.chapter ?? 1) >= 4 ? 260 : 999; }, price: 120 },
  // Chapter 2's chests and stashes (22 Nov 2026, draft): one of each in place of the foods that came
  // up three to five times (Hot Cocoa, Fanfare Fudge, Climber's Ration, Snowmelt Tea). In no shop and
  // dropped by nothing; they climb with the mountain.
  summit_mints: { name: 'Summit Mints', use: 'sp', amount: 40 },
  climbers_broth: { name: "Climbers' Broth", heal: 70 },
  century_jerky: { name: 'Hundred-Year Jerky', heal: 80 },
  wrapped_pie: { name: 'Well-Wrapped Pie', heal: 95 },
  cloud_honey: { name: 'Cloud Honey', heal: 105 },
  frost_brittle: { name: 'Frost Brittle', heal: 110 },
  flag_day_cake: { name: 'Flag-Day Cake', heal: 120 },
  // Hollis's, on the Last Shelf below the summit.
  seed_cake: { name: 'Seed Cake', heal: 150, price: 130 },
  // Cooked on the forge at Tilda's: the hearth that heats the iron bakes the bread.
  forge_loaf: { name: 'Forge Loaf', heal: 50, price: 24 },
  mulled_cider: { name: 'Mulled Cider', heal: 60, price: 30 },
  smiths_pasty: { name: "Smith's Pasty", heal: 85, price: 52 },
  iron_pot_stew: { name: 'Iron-Pot Stew', heal: 110, price: 78 },
  // Rimble's cave cooking, sold in the ice caves.
  lichen_crisps: { name: 'Lichen Crisps', heal: 60, price: 32 },
  mystery_jerky: { name: 'Mystery Jerky', heal: 75, price: 42 },
  glowcap_skewer: { name: 'Glowcap Skewer', heal: 95, price: 62 },
  goblin_hotpot: { name: 'Goblin Hotpot', heal: 130, price: 96 },
  // Taper's candle "won't go out on you": it lights the dark forever.
  taper_stub: { name: "Taper's Candle", heal: 999, light: { radius: 72, burn: Infinity } },
  // Candles you make.
  plain_candle: { name: 'Plain Candle', heal: 25, light: { radius: 44, burn: 180 } },
  hearth_candle: { name: 'Hearth Candle', heal: 60, light: { radius: 54, burn: 240 } },
  moonbell_candle: { name: 'Moonbell Candle', use: 'calm', amount: 20, light: { radius: 52, burn: 200 } },
  glow_candle: { name: 'Glow Candle', use: 'sp', amount: 35, light: { radius: 84, burn: 360 } },
  ash_candle: { name: 'Ash Candle', use: 'guard', light: { radius: 36, burn: 420 } },
  // The Usurper's: a candle lit from Ves's mother's lantern, once it blazed again.
  lamplight_candle: { name: 'Lamplight Candle', use: 'sp', amount: 50, light: { radius: 88, burn: 900 } },
  // The Hush's: a tuft of its fur, left on your sleeve at the Hero's Gate.
  hush_fur: { name: 'Hush Bristles', use: 'guard' },
  // Quire's, the Dead City's secret guardian: a vial of the ink it ran on (draft).
  star_ink: { name: 'Star-Ink', heal: 200 },
  // Chapter 4's deeper monsters' (the Diggings, the Stillwater, the Deep).
  cinder_toffee: { name: 'Cinder Toffee', heal: 170 },
  smoked_blindfish: { name: 'Smoked Blindfish', heal: 185 },
  olm_tea: { name: 'Olm Tea', use: 'sp', amount: 90 },
  lightless_jelly: { name: 'Lightless Jelly', heal: 200 },
  gnawbone_broth: { name: 'Gnawbone Broth', heal: 220 },
  // Chapter 5's first coast monsters (batch 1): each beats chapter 4's best heal by a little.
  teapot_shell: { name: 'Teapot Shell', heal: 245 },
  jelly_bell: { name: 'Jelly Bell', use: 'sp', amount: 90 },
  limpet_plate: { name: 'Limpet Plate', heal: 265 },
  sandpiper_feather: { name: 'Sandpiper Feather', use: 'sp', amount: 80 },
  buoy_bell: { name: 'Buoy Bell', heal: 270 },
  ghost_rope: { name: 'Ghost Rope', heal: 280 },
  pail_and_spade: { name: 'Pail and Spade', heal: 255 },
  // Fished off the Shore's jetty with Gubb's rod (src/ui/fishingScene.js). They
  // sell for next to nothing (`price`), so the lake never pays in gold, and none
  // heals more than the best food of the chapter.
  moonblind_minnow: { name: 'Moonblind Minnow', heal: 120, price: 8 },
  grumbling_olm: { name: 'Grumbling Olm', heal: 150, price: 10 },
  lantern_gudgeon: { name: 'Lantern Gudgeon', heal: 190, price: 12 },
  boiled_boot: { name: 'Boiled Boot', heal: 45, price: 2 },
  ancient_sweet: { name: 'Ancient Sweet', heal: 85, price: 6 },
  slowfin_carp: { name: 'Slowfin Carp', heal: 215, price: 14 },
  // Saltcombe's Cockle Stall and Orla's Forge (Chapter 5). The best food of
  // chapter 4 heals 240, and the coast's monsters drop food that heals
  // 245-280 for free, so the shop food starts at 250 and climbs to the
  // Chowder's 285. About 0.6 G an HP, the cheaper ones a touch better value.
  sea_biscuit: { name: 'Sea Biscuit', heal: 250, price: 150 },
  kelp_crisps: { name: 'Kelp Crisps', heal: 265, price: 160 },
  winkle_skewer: { name: 'Winkle Skewer', heal: 275, price: 170 },
  cockle_chowder: { name: 'Cockle Chowder', heal: 285, price: 185 },
  // Full SP, and the next spell after it is free: a whole bar's worth twice over. The dearest food
  // on the coast (was 5,000 G, which put the Cockle Stall alone near a third of the chapter's gold).
  brine_tonic: { name: 'Brine Tonic', use: 'sp', amount: 100, freeSpell: true, price: 1000 },
  // The ghost cook's galley in the Wreck Yard (14 November 2026): his own cooking, a touch better than the
  // Cockle Stall's for a touch more, and a hot cocoa that fills SP.
  ships_hardtack: { name: "Ship's Hardtack", heal: 260, price: 155 },
  galley_cocoa: { name: 'Galley Cocoa', use: 'sp', amount: 100, price: 180 },
  cooks_soup: { name: "Cook's Soup", heal: 300, price: 200 },
  tinder_bun: { name: 'Tinder Bun', heal: 250, price: 160 },
  // Mrs Wrasse's Chandlery (Chapter 5): ship's stores in place of the
  // candles (the coast has no dark rooms). Lamp oil for SP, pine tar to calm.
  lamp_oil: { name: 'Lamp Oil', use: 'sp', amount: 100, price: 170 },
  pine_tar: { name: 'Pine Tar', use: 'calm', amount: 30, price: 125 },
  // Corrie's, beaten at the top of the Last Light: from a storm boy's pocket.
  salt_taffy: { name: 'Salt-Water Taffy', heal: 300 },
  // Chests in chapter 5's main rooms (22 Nov 2026, draft): one of each, in no shop and dropped by
  // nothing. At the coast's numbers (heal 255 to 300, SP 90 to 120, CALM 35), climbing along the way:
  // the Wrack Shore, Saltcombe, Merrow, the Last Light.
  tackle_flapjack: { name: 'Tackle-Box Flapjack', heal: 255 },
  tideclock_mints: { name: 'Tide-Clock Mints', use: 'sp', amount: 90 },
  gullproof_pasty: { name: 'Gull-Proof Pasty', heal: 270 },
  harbour_board_tea: { name: 'Harbour Board Tea', use: 'sp', amount: 110 },
  sealed_plums: { name: 'Jar of Sealed Plums', heal: 290 },
  merrow_rock: { name: 'Stick of Merrow Rock', use: 'calm', amount: 35 },
  storm_rations: { name: 'Tin of Storm Rations', heal: 300 },
  lamp_room_cocoa: { name: 'Lamp-Room Cocoa', use: 'sp', amount: 120 },
  // The Fair Return's two crew (the ghost ship, area `ghostship`): a hundred-year-old ship's
  // biscuit with a name scratched in it (heals like the coast's other drops), and a slow-match's
  // last length wound in paper (SP, as the Dunlin Dancer's feather and the Moonjelly's bell).
  scratched_hardtack: { name: 'Scratched Hardtack', heal: 285 },
  powder_toffee: { name: 'Powder Toffee', use: 'sp', amount: 85 },
  // The Figurehead's, Madam Fairweather's (the ghost ship's secret superboss): a stopper of star-glass with the light still in it.
  starfall_cordial: { name: 'Starfall Cordial', heal: 700 },
  // Chapter 6's Ash Road monsters (the Ashling, the Soot Gull, the Charcur, the
  // Milestone): each beats the coast's best drop by a little (heal 285, SP 120).
  ash_button: { name: 'Ash Button', heal: 305 },
  sooty_quill: { name: 'Sooty Quill', use: 'sp', amount: 125 },
  charred_collar: { name: 'Charred Collar', use: 'guard' },
  mile_chip: { name: 'Mile Chip', heal: 320 },
  // (draft) The storm pack's bun on the Storm Flats: chapter 6's own food, above the coast's best (300) and the Ash Road drops (305, 320).
  // (draft) Bramble's reward for the five rags: chapter 6's food too (was the Cairn Biscuit, 115).
  rag_biscuit: { name: 'Rag-Dented Biscuit', heal: 330 },
  kept_bun: { name: 'Kept Bun', heal: 335 },
  // (draft) The scholar's tea, under the stone with the cross in the six heroes' last camp (camps_scholar): left for whoever came next.
  scholars_tea: { name: "Scholar's Tea", use: 'sp', amount: 140 },
  // (draft) Chapter 6's heath monsters (the Furzepig, the Cinder Adder, the Peatstack, the Kindle
  // Beetle): each its own, at the Ash Road drops' level (heal 305 to 320, SP 125, the coast's CALM 35).
  gorse_coconut_ice: { name: 'Gorse Coconut Ice', heal: 310 },
  zigzag_liquorice: { name: 'Zigzag Liquorice', use: 'sp', amount: 130 },
  turf_bannock: { name: 'Turf-Baked Bannock', heal: 325 },
  rolled_gobstopper: { name: 'Rolled Gobstopper', use: 'calm', amount: 40 },
  // (draft) Chapter 6's shop food, the Ash Road stall: around 320-360 beside the Kept Bun (335) and the Rag-Dented Biscuit (330).
  ember_flatbread: { name: 'Ember Flatbread', heal: 325, price: 200 },
  waystop_pie: { name: 'Waystop Pie', heal: 345, price: 225 },
  smoked_road_ham: { name: 'Smoked Road Ham', heal: 360, price: 250 },
  smoke_sugar_twist: { name: 'Smoke-Sugar Twist', use: 'sp', amount: 135, price: 160 },
  // (draft, 23 Nov 2026) Sold by Pim in the ember lands: cheaper than bread, heals less.
  pims_tomato: { name: "Pim's Tomato", heal: 240, price: 120 },
  // (draft, 25 Nov 2026) Cinderford's two (the Ration Rat, the Bell Moth): a notch over the heath's drops.
  tin_of_ancient_beans: { name: 'Tin of Ancient Beans', heal: 340 },
  belfry_dust: { name: 'Belfry Dust', use: 'calm', amount: 42 },
  // (draft, 24 Nov 2026) The High Downs: the Gustling's and the Pugil Hare's drops, and the Watch Stores' food
  // (over the Ash Road stall's 325-360, a notch, as the downs' monsters are over the heath's).
  bottled_breeze: { name: 'Bottled Breeze', use: 'sp', amount: 140 },
  corner_orange: { name: 'Corner Orange', heal: 340 },
  cloche_greens: { name: 'Cloche Greens', heal: 330, price: 170 },
  wardens_oatcake: { name: "Warden's Oatcake", heal: 370, price: 240 },
  night_watch_tea: { name: 'Night-Watch Tea', use: 'sp', amount: 150, price: 190 },
  // (draft, 24 Nov 2026) The Ashwater's monsters' own (the Slurry Pike's, the Sooty Otters'): a notch over the
  // heath's drops (310-325; CALM 40). And Mother Lugg's river food at the Ferry Steps, beside Pim's and the stall's.
  grey_roe_cake: { name: 'Grey Roe Cake', heal: 340 },
  otters_skimming_stone: { name: "Otter's Skimming Stone", use: 'calm', amount: 42 },
  smoked_eel: { name: 'Smoked Eel', heal: 355, price: 235 },
  ferry_biscuit: { name: 'Ferry Biscuit', heal: 290, price: 150 },
  river_mint_tea: { name: 'River-Mint Tea', use: 'sp', amount: 140, price: 175 },
  // (draft, 24 Nov 2026) The Kilnworks' monsters' own: a notch over the heath's drops (310-325; CALM 40).
  kiln_brick_toffee: { name: 'Kiln Brick Toffee', heal: 340 },
  lucky_shard: { name: 'Lucky Shard', use: 'calm', amount: 42 },
  // (draft, 24 Nov 2026) The Slag Rivers' monsters' own (the Clinker Toad's, the Slagheap's): a notch over the
  // Kilnworks' and the Flint Pits' drops (340; CALM 42-43).
  clinker_rock_candy: { name: 'Clinker Rock Candy', heal: 350 },
  slag_glass_marble: { name: 'Slag Glass Marble', use: 'calm', amount: 44 },
  // (draft, 24 Nov 2026) Slagside's: the cool cellar's food and Mother Ochre's pie, a notch over the Watch's (330-370).
  cellar_cheese: { name: 'Cellar Cheese', heal: 390, price: 250 },
  cold_jar_tea: { name: 'Cold Jar Tea', use: 'sp', amount: 165, price: 205 },
  kiln_baked_pie: { name: 'Kiln-Baked Pie', heal: 410, price: 280 },
  // (draft, 28 Nov 2026) The later shops' own: Pim's sun-dried tomatoes and Mother Ochre's stew, a rung over the
  // food before them (the Watch's 370, the cellar's 390, Ochre's pie 410); large heals, dear, never full.
  sun_dried_tomatoes: { name: 'Sun-Dried Tomatoes', heal: 395, price: 240 },
  clay_pot_stew: { name: 'Clay-Pot Stew', heal: 440, price: 320 },
  // (draft, 25 Nov 2026) The ember lands' scorched monsters' own drops (the heath's 310-325; the Slag Rivers' 350, CALM 44).
  cinder_button: { name: 'Cinder Button', heal: 365 },
  glowing_liquorice: { name: 'Glowing Liquorice', use: 'sp', amount: 155 },
  ember_baked_bannock: { name: 'Ember-Baked Bannock', heal: 375 },
  singed_toffee_apple: { name: 'Singed Toffee Apple', heal: 370 },
  smouldering_quill: { name: 'Smouldering Quill', use: 'sp', amount: 155 },
  cinder_tag_collar: { name: 'Cinder-Tag Collar', use: 'guard' },
  forge_gobstopper: { name: 'Forge Gobstopper', use: 'calm', amount: 46 },
  // (draft, 24 Nov 2026) The Flint Pits' monsters' own (the Knapper's, the Fug's): a notch over the downs' drops.
  knapped_flint: { name: 'Knapped Flint', use: 'calm', amount: 43 },
  miners_mint: { name: "Miner's Mint", use: 'sp', amount: 145 },
  // (draft, 24 Nov 2026) The Breathing Hills' monsters' own (the Puffscale's, the Tinderwolf's): the last area
  // before the bridge, so a notch over the grey stretch's drops (340; CALM 42).
  puffscale_pepper: { name: 'Puffscale Pepper', heal: 360 },
  tinder_fang: { name: 'Tinder Fang', use: 'calm', amount: 45 },
  // (draft, 29 Nov 2026) The Glass Hollow's own monsters' (the Tektite's, the Cullet's): an optional detour off the
  // ember lands, so level with the scorched ones' drops (365-375; SP 155), a notch over.
  star_glass_drop: { name: 'Star-Glass Drop', use: 'sp', amount: 160 },
  glass_toffee: { name: 'Glass Toffee', heal: 375 },
  // (draft, 29 Nov 2026) The Fulgurite's and the Glasswing's (the Glass Hollow too): a CALM a notch over the
  // scorched ones' Forge Gobstopper (46), and a guard like their Cinder-Tag Collar.
  singing_tube: { name: 'Singing Tube', use: 'calm', amount: 47 },
  windowpane_scale: { name: 'Windowpane Scale', use: 'guard' },
  // (draft, 5 Dec 2026) Chapter 7's Petal Road monsters' own (the Clatterclogs', the Knocker's): a guard, and SP a notch
  // over the Glass Hollow's (160). Neither is a heal yet, so the battle tools' made-up bags don't take them early.
  clog_tooth: { name: 'Clog Tooth', use: 'guard' },
  knocker_joint: { name: 'Knocker Joint', use: 'sp', amount: 165 },
  // (draft, 7 Dec 2026) The Paddy Steps' Kettle Badger's: a heal, graded, a notch over chapter 6's drops (365-375) and
  // under Petalford's dearer food (the Bean-Jam Bun, 450). Never a full one.
  bitter_leaf_tea: { name: 'Bitter Leaf Tea', heal: 380 },
  // (draft, 6 Dec 2026) The River's River Koi's: a CALM a notch over Petalford's Little Wind Bell (48) and chapter 6's
  // drops (47). The valley's three regulars drop a guard, SP and a heal; this is the CALM.
  koi_scale: { name: 'Koi Scale', use: 'calm', amount: 49 },
  // (draft, 8 Dec 2026) The Temple Woods' three new monsters' own (the Chimeling's, the Moss Monk's, the Lantern Fox's): a
  // CALM a notch over the Koi Scale (49) and the Lion-Dog Charm (50), a heal a notch over the Bitter Leaf Tea (380) and
  // under the Miller's Rice Candy (400), and SP a notch over Roasted Barley Tea (175). Never a full heal.
  chime_shard: { name: 'Chime Shard', use: 'calm', amount: 52 },
  mossy_rice_cake: { name: 'Mossy Rice Cake', heal: 410 },
  foxfire_wick: { name: 'Foxfire Wick', use: 'sp', amount: 180 },
  // (draft, 11 Dec 2026) The River Road's three (act two): the Streamer Carp's a heal a notch over the Mossy Rice Cake
  // (410), the Lucky Cat's a CALM a notch over the Chime Shard (52), the Ridge Tile's a guard (half the next attack).
  bright_cloth: { name: 'Bright Cloth', heal: 420 },
  lucky_coin: { name: 'Lucky Coin', use: 'calm', amount: 54 },
  chipped_tile: { name: 'Chipped Tile', use: 'guard' },
  // (draft, 13 Dec 2026) The Well Bucket's, in the Chipped Tile's place (the bucket took the Ridge Tile's): a guard.
  bucket_hoop: { name: 'Bucket Hoop', use: 'guard' },
  // (draft, 12 Dec 2026) The Moat's five (act two): heals a notch over the Bright Cloth (420), a CALM a notch over the
  // Lucky Coin (54), SP a notch over the Foxfire Wick (180), a guard. The Shiny Spoon has a price so shops pay 60 G for
  // it (85%); nobody sells it. ("Net Cork", not "Cork Float": that name is Bramble's armour from Haddock's shed.)
  paper_scoop: { name: 'Paper Scoop', heal: 430 },
  // (draft, 13 Dec 2026) The Drawbridge Toad's, in the Paper Scoop's place (the toad took the Bowl Goldfish's): the
  // same heal.
  moat_lily: { name: 'Moat Lily', heal: 430 },
  shiny_spoon: { name: 'Shiny Spoon', use: 'calm', amount: 56, price: 71 },
  net_cork: { name: 'Net Cork', heal: 440 },
  // (draft, 13 Dec 2026) The Sluice Heron's, in the Net Cork's place (the heron took the Net Ghost's): the same heal.
  heron_plume: { name: 'Grey Plume', heal: 440 },
  ink_tassel: { name: 'Ink Tassel', use: 'sp', amount: 185 },
  // (draft, 13 Dec 2026) The Portcullis Spider's, in the Ink Tassel's place (the spider took the squid's): the same SP.
  rusty_silk: { name: 'Rusty Silk', use: 'sp', amount: 185 },
  barnacle_chip: { name: 'Barnacle Chip', use: 'guard' },
  // (draft, 13 Dec 2026) The Bollard Bulldog's, in the Barnacle Chip's place (the bulldog took the crab's): a guard.
  chewed_rope_end: { name: 'Chewed Rope End', use: 'guard' },
  // (draft, 15 Dec 2026) The shake's three (Festival Night's last room, then the castle walls): a CALM a notch over
  // the Shiny Spoon (56), a guard, and SP a notch over the Rusty Silk (185).
  painted_cord: { name: 'Painted Cord', use: 'calm', amount: 58 },
  damp_powder: { name: 'Damp Powder', use: 'guard' },
  top_string: { name: 'Top String', use: 'sp', amount: 190 },
  // (draft, 15 Dec 2026) The castle walls' Rimed Ridge Tile (chapter 7, area 13): a CALM a notch over the Painted Cord.
  rime_shard: { name: 'Rime Shard', use: 'calm', amount: 60 },
  // (draft, 7 Dec 2026) Out of Mr Kip's coat pocket in the middle mill (ps_mill, once): graded, between the tea and
  // the Bean-Jam Bun.
  millers_rice_candy: { name: "Miller's Rice Candy", heal: 400 },
  // (draft, 7 Dec 2026) Petalford's sweet shop and general store (chapter 7, act one). Graded, none of them full: a
  // small cheap one, a middling one, and a large dear one a rung over chapter 6's best (the Clay-Pot Stew, 440).
  petal_dango: { name: 'Petal Dango', heal: 330, price: 170 },
  bean_jam_bun: { name: 'Bean-Jam Bun', heal: 450, price: 300 },
  honey_castella: { name: 'Honey Castella', heal: 500, price: 380 },
  blossom_tea: { name: 'Blossom Tea', use: 'sp', amount: 170, price: 215 },
  // The store's oddments: a calm a notch over chapter 6's drops (47), and a guard.
  little_wind_bell: { name: 'Little Wind Bell', use: 'calm', amount: 48, price: 200 },
  folding_fan: { name: 'Folding Fan', use: 'guard', price: 180 },
  // The Petalford inn's secret, behind the stove (pf_inn): one of the few full heals, found once.
  stove_warm_mochi: { name: 'Stove-Warm Mochi', heal: 999 },
  // (draft, 6 Dec 2026) The stall at the foot of the temple steps (tg_1), before the Gate Twins. Graded, none of them full:
  // a small one a notch over Petalford's dango (330), a middling one, a large dear one a rung over the Honey Castella
  // (500). Tea a notch over Blossom Tea (170 SP). Two charms: a calm a notch over the Little Wind Bell (48), a guard.
  bamboo_rice_ball: { name: 'Bamboo-Leaf Rice Ball', heal: 350, price: 185 },
  warm_sweet_rice: { name: 'Warm Sweet Rice', heal: 460, price: 310 },
  hill_lunch_box: { name: 'Hill Lunch Box', heal: 520, price: 400 },
  roasted_barley_tea: { name: 'Roasted Barley Tea', use: 'sp', amount: 175, price: 225 },
  lion_dog_charm: { name: 'Lion-Dog Charm', use: 'calm', amount: 50, price: 210 },
  safe_steps_charm: { name: 'Safe-Steps Charm', use: 'guard', price: 190 },
  // (draft, 6 Dec 2026) Mrs Osier's tea house on stilts (rf_3), on the river before the temple. Graded, none of them
  // full: a small one between Petalford's dango (330) and the temple stall's rice ball (350), a middling one between
  // the Bean-Jam Bun (450) and the stall's sweet rice (460); tea between Blossom Tea (170) and Roasted Barley (175).
  // The sweet on her tray (once, a secret) is a touch over the Miller's Rice Candy (400), another sweet found once.
  river_rice_cracker: { name: 'River Rice Cracker', heal: 340, price: 175 },
  grilled_sweetfish: { name: 'Grilled Sweetfish', heal: 455, price: 305 },
  stilt_green_tea: { name: 'Stilt-House Green Tea', use: 'sp', amount: 172, price: 220 },
  sweet_bean_jelly: { name: 'Sweet Bean Jelly', heal: 420 },
  // (draft, 7 Dec 2026) The lone tea house on the Petal Road (pr_4), the chapter's first shop: a notch under Petalford's.
  // Graded, none of them full: a small one under the Petal Dango (330), a middling one under the Bean-Jam Bun (450);
  // tea a notch over the Knocker Joint (165), under Blossom Tea (170).
  grilled_mochi: { name: 'Grilled Mochi', heal: 320, price: 160 },
  cold_soba: { name: 'Cold Soba', heal: 430, price: 285 },
  cold_cup_tea: { name: 'Cold-Cup Tea', use: 'sp', amount: 167, price: 205 },
  // (draft, 11 Dec 2026) The roadside tea stall on the River Road (rr_5), act two: a notch over the temple stall's
  // (tg_1). Graded, none of them full: a small one over the Rice Ball (350), a middling one over the Sweet Rice (460),
  // a large dear one over the Hill Lunch Box (520). Tea a notch over Roasted Barley (175). One charm: a calm a notch over
  // the Lucky Coin the road's cats drop (54).
  steamed_road_bun: { name: 'Steamed Road Bun', heal: 370, price: 200 },
  carters_noodles: { name: "Carters' Noodles", heal: 480, price: 335 },
  festival_bento: { name: 'Festival Bento', heal: 545, price: 435 },
  smoky_road_tea: { name: 'Smoky Road Tea', use: 'sp', amount: 180, price: 240 },
  patient_ox_charm: { name: 'Patient Ox Charm', use: 'calm', amount: 56, price: 230 },
  // (draft, 12 Dec 2026) The Moat: the pie off the top window's sill in mt_6 (taken, not bought).
  sill_pie: { name: 'Sill Pie', heal: 400, price: 240 },
  // (draft, 12 Dec 2026) Hake's tackle stall on the Moat's quay (mt_3), act two: a notch over the roadside tea stall's
  // (rr_5). Graded, none of them full: over the Steamed Road Bun (370), Carters' Noodles (480) and Festival Bento (545);
  // tea over Smoky Road Tea (180). One charm: a guard a notch dearer than the Safe-Steps Charm (190).
  fried_sprats: { name: 'Fried Sprats in Paper', heal: 385, price: 215 },
  quayside_chowder: { name: 'Quayside Chowder', heal: 500, price: 350 },
  fishermans_supper: { name: "Fisherman's Supper", heal: 565, price: 450 },
  seaweed_tea: { name: 'Seaweed Tea', use: 'sp', amount: 186, price: 255 },
  net_weight_charm: { name: 'Net-Weight Charm', use: 'guard', price: 245 },
  // Mother Sprat's, for buying all five of her rumours (mt_3). The plan's charm (the first TALK in a fight calms a little
  // more) waits for a battle hook; till then a calm a notch over the Patient Ox Charm (56).
  twist_of_gossip: { name: 'Twist of Gossip', use: 'calm', amount: 62 },
  // (draft, 12 Dec 2026) The "mermaid" under the second lock (mt_9, low water): an old bottle that whistles. The plan's
  // "calms one enemy turn" waits for a battle hook; till then a calm a notch over the Twist of Gossip (62).
  bottled_tune: { name: 'Bottled Tune', use: 'calm', amount: 64 },
  // (draft, 12 Dec 2026) The Moat's minigames (src/minigames/): Hake's book (any three fish), Dibs's first heat, the gull
  // catch's small prize, and Odo's bun for your first bet. The rosette and the quill are worth a little at a shop.
  peg_bell_charm: { name: 'Peg-Bell Charm', use: 'guard' },
  tub_rosette: { name: 'Tub Rosette', use: 'calm', amount: 40, price: 30 },
  gull_quill: { name: 'Gull Quill', use: 'sp', amount: 90, price: 30 },
  // (draft, 12 Dec 2026) The Moat's last rooms (mt_10, mt_11). The plan's charms (a little more MERCY from TALK on water
  // creatures; Ves's team-ups a little cheaper) wait for battle hooks; till then calms and an SP lift on the ladder.
  // Fenwick's, for the roll-call (all four goldfish home): a calm over the Bottled Tune (64).
  breeders_scoop: { name: "Breeder's Scoop", use: 'calm', amount: 66 },
  // Fenwick's, if all four were spared: Lord Tangerine's old rosette. Sells for 220 (259 x 0.85), or keep it.
  tangerine_rosette: { name: 'Tangerine Rosette', use: 'calm', amount: 58, price: 259 },
  // The Old Brolly Society's, for finishing the exhibition bout: a small calm (Bramble wears it).
  society_rosette: { name: 'Society Rosette', use: 'calm', amount: 60 },
  // The Society's best painting, for a perfect show with the sleeper awake: an SP lift over the Seaweed Tea (186).
  fans_painting: { name: "Fan's Painting", use: 'sp', amount: 230 },
  // (draft, 12 Dec 2026) The Temple Woods' hidden hollows (tw_s2, tw_s3), act one, between the temple stall (tg_1) and the
  // roadside tea stall (rr_5). Old Dimble's, for finding him (once): between the Bean-Jam Bun (450) and the Sweet Rice (460).
  forty_year_biscuit: { name: 'Forty-Year Biscuit', heal: 455 },
  // Pudge's stall, the shop nobody found (tw_s3): graded, none full, priced like the temple stall's. A small one under
  // the Rice Ball (350) and cheap for it (it's old); a middling one a notch over the Sweet Rice (460); tea a notch over
  // Roasted Barley (175); a calm a notch over the Lion-Dog Charm (50); a guard a notch over the Safe-Steps Charm.
  very_old_rice_cracker: { name: 'Very Old Rice Cracker', heal: 340, price: 150 },
  moss_cake: { name: 'Moss Cake', heal: 470, price: 320 },
  hollow_root_tea: { name: 'Hollow-Root Tea', use: 'sp', amount: 177, price: 230 },
  shop_bell_charm: { name: 'Little Shop Bell', use: 'calm', amount: 52, price: 215 },
  // (draft, 14 Dec 2026) The festival stalls' charms (each stall's first "great"; src/minigames/). The plan's charms (a little
  // more MERCY from TALKs on water creatures; the first FIGHT lands harder; a few more coins from fights) wait for battle
  // hooks; till then a calm over the Breeder's Scoop (66), a guard, and an SP lift a notch under the Fan's Painting (230).
  fn_torn_scoop: { name: 'Torn Scoop', use: 'calm', amount: 68 },
  fn_crook_ring: { name: 'Crook Ring', use: 'guard' },
  fn_leaf_basket: { name: 'Leaf Basket', use: 'sp', amount: 205 },
  // (draft, 14 Dec 2026, batch C) The charms of mask match, top duel, the cork-gun gallery and drum-along (each stall's
  // first "great"). Their plan effects (a backfired TALK that doesn't, once a fight; a touch more DEF after a hit; graze
  // range up a touch, no heal; a little SP at a fight's start) wait for battle hooks; till then stand-ins on the ladder:
  // a calm a notch over the Torn Scoop, two guards, and an SP lift a notch over the Leaf Basket.
  fn_two_faced: { name: 'Two-Faced Charm', use: 'calm', amount: 70 },
  fn_widows_peg: { name: "Widow's Peg", use: 'guard' },
  fn_dented_cork: { name: 'Dented Cork', use: 'guard' },
  fn_drummers_callus: { name: "Drummer's Callus", use: 'sp', amount: 212 },
  // (draft, 14 Dec 2026, batch D) Lighting the fuses' charm (fn_13). The plan's effect (Ves's team-ups cost a little less SP)
  // waits for a battle hook; till then an SP lift a notch over the Drummer's Callus (212).
  fn_singed_taper: { name: 'Singed Taper', use: 'sp', amount: 218 },
  // (draft, 15 Dec 2026, batch F) The contest's charm (four "greats" in the four rounds; contestKit.js). The plan's effect
  // (a little more from party TALKs) waits for a battle hook; till then a calm a notch over the Champion's Ribbon (72).
  fn_crowd_pleaser: { name: 'Crowd-Pleaser', use: 'calm', amount: 75 },
  // The sweet-makers' corner (fn_sweets, fn_11), a notch over Cherrywick's general store: a calm over the Paper Daruma
  // (60), a guard dearer than the Net-Weight Charm (245). The Sugar Blossom heals 470 (between the Roast Sweet Potato,
  // 400, and the Hot Udon, 515) and is never sold for coins: one free at the sweet corner, five at the prize booth for
  // tokens (fn_prizes), and a few lying about the town.
  honey_twist: { name: 'Honey Twist', use: 'calm', amount: 63, price: 270 },
  whistle_pop: { name: 'Whistle Pop', use: 'guard', price: 260 },
  sugar_blossom: { name: 'Sugar Blossom', heal: 470 },
  // (draft, 14 Dec 2026) The Grand Prize's own first-place ribbon (it drops it, beaten or spared): a calm a notch over
  // the Torn Scoop (68). Not sold.
  champions_ribbon: { name: "Champion's Ribbon", use: 'calm', amount: 72 },
  come_back_frog: { name: 'Come-Back Frog', use: 'guard', price: 200 },
  // (draft, 12 Dec 2026) Cherrywick's general store on the market street (ww_general, ww_3), act two: a notch over Hake's
  // tackle stall (mt_3). Graded, none of them full: over the Fried Sprats (385), the Quayside Chowder (500) and the
  // Fisherman's Supper (565); tea over the Seaweed Tea (186); a calm a notch over the Patient Ox Charm (56).
  roast_sweet_potato: { name: 'Roast Sweet Potato', heal: 400, price: 230 },
  hot_udon: { name: 'Hot Udon', heal: 515, price: 370 },
  smiths_breakfast: { name: "Smith's Breakfast", heal: 585, price: 470 },
  twig_tea: { name: 'Twig Tea', use: 'sp', amount: 192, price: 265 },
  paper_daruma: { name: 'Paper Daruma', use: 'calm', amount: 60, price: 255 },
  // (draft, 13 Dec 2026) The doll-painter's, for the crock Bramble digs out of her yard (ww_5, ww_5_dolls): three of
  // them, between the Roast Sweet Potato (400) and the Hot Udon (515). Not sold anywhere.
  buried_plums: { name: 'Buried Plums', heal: 450 },
  // (draft, 14 Dec 2026) The festival's food row (fn_5; shops fn_food_corn / _noodles / _buns / _ice): the act's heals, a
  // notch over the market store's (400 / 515 / 585, tea 192). None heals full.
  grilled_corn: { name: 'Grilled Corn', heal: 420, price: 245 },
  fire_noodles: { name: 'Fire Noodles', heal: 530, price: 385 },
  moon_bun: { name: 'Moon Bun', heal: 600, price: 485 },
  syrup_ice: { name: 'Syrup Ice', use: 'sp', amount: 198, price: 275 },
  // (draft, 16 Dec 2026) The festival ground's stalls by day (ww_8; shops ww_dango, ww_ringo): between the market store's
  // heals (400 / 515) and the night's (420 / 530). None heals full.
  tri_dango: { name: 'Tri-Colour Dango', heal: 430, price: 240 },
  honey_dango: { name: 'Honey Dango', heal: 540, price: 350 },
  candy_apple: { name: 'Candy Apple', heal: 470, price: 260 },
  cherry_mochi: { name: 'Cherry Mochi', use: 'sp', amount: 195, price: 270 },
};

// Heal boosts from skills stack up (Warm Heart, Packed Lunch, Second Helping, Old Hand, Square Meal
// came to +150%: a 284 heal healed 600). They now stop here (22 Nov 2026, draft): food is
// at most 1.4x its listed amount, spells (Second Wind, Mending Light) at most 1.5x.
export const ITEM_BOOST_CAP = 0.4;
export const HEAL_BOOST_CAP = 0.5;

// How many items you can carry.
export const MAX_ITEMS = 12;
// The storage chests by every save point (see storageMenu.js) all hold the
// same things: whatever won't fit in your bag goes there, up to this many.
// There's more room each chapter: 60 in chapter 1, 80 in 2, 100 in 3...
export function maxStorage() {
  return 40 + 20 * (WORLD_STATE.chapter ?? 1);
}

// Puts an item in your bag, or if that's full, in storage. Returns true (in
// your bag), 'stored' (sent to storage), or false (no room anywhere).
export function giveItem(id) {
  if (!ITEMS[id]) throw new Error(`Unknown item '${id}'`);
  if (HERO_STATE.items.length < MAX_ITEMS) {
    HERO_STATE.items.push(id);
    return true;
  }
  HERO_STATE.storage ??= [];
  if (HERO_STATE.storage.length >= maxStorage()) return false;
  HERO_STATE.storage.push(id);
  return 'stored';
}

// Whether there's room for one more item, in your bag or in storage.
export function roomForItem() {
  return HERO_STATE.items.length < MAX_ITEMS || (HERO_STATE.storage ?? []).length < maxStorage();
}

// What it does in battle: "+40 HP", "Full HP", "MERCY +20%", "SP +35%" or "Guard".
export function healLabel(id) {
  const item = ITEMS[id];
  if (item.use === 'calm') return `MERCY +${item.amount}%`;
  if (item.use === 'sp') return `SP +${item.amount}%`;
  if (item.use === 'guard') return 'Guard';
  return item.heal >= 999 ? 'Full HP' : `+${item.heal} HP`;
}

// How a candle lights the dark: "Light: wide, burns 6 min" (null if it doesn't).
export function lightLabel(id) {
  const light = ITEMS[id].light;
  if (!light) return null;
  const reach = light.radius >= 70 ? 'wide' : light.radius >= 50 ? 'fair' : 'small';
  const burn = light.burn === Infinity ? 'never goes out' : `burns ${Math.round(light.burn / 60)} min`;
  return `Light: ${reach}, ${burn}`;
}
