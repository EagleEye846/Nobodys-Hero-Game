// Shops, opened by talking to a prop with `shop: '<id>'`. The shopkeeper's
// lines live in their text file; `music` plays while the shop is open; `stock`
// is what's for sale and the price in gold: an `item` (src/data/items.js,
// bought as many times as you like), a `weapon` (src/data/weapons.js, once),
// `armor` (src/data/armor.js, once), or a `skillPoint` (a point for the skill
// tree, `limit` times per shop; see HERO_STATE.boughtSkillPoints), or `gear`
// (src/data/gear.js, once): each chapter's smith sells a Notch Charm, one more
// SPELL NOTCH for everyone (src/characters/notches.js).
//
// Every shop also buys (SELL): items for three quarters of their price, and
// weapons and armor nobody's wearing for three quarters of what a shop would charge (see
// sellValue in src/shop/shopScene.js). A weapon or armor with a `wielder`
// (Ves's umbrella parts and coats) is sold the same way, for them.
// It can only be bought once they're in the party: until then the shopkeeper
// says their [wont_fit] line instead.
//
// `keeper` is the shopkeeper's prop sprite, with the pixels of their `eyes`
// (to blink); `look` is the colours of the shop's room (see shopScene.js).
export const SHOPS = {
  ruins_shop: {
    title: "MOSS'S SHOP",
    textFile: 'shops/ruins_shop.txt',
    music: 'shop',
    stock: [
      // A Notch Charm: one more spell for everyone in a fight (see notches.js).
      { gear: 'notch_ruins', price: 250 },
      { skillPoint: true, price: 500, limit: 1 },
      { item: 'trail_mix', price: 12 },
      { item: 'pilgrim_wafer', price: 18 },
      { item: 'lantern_tea', price: 25 },
      { item: 'ember_toffee', price: 45 },
      // Candles: light the dark (and do their own thing in battle; see candles.js).
      { item: 'plain_candle', price: 30 },
      { item: 'hearth_candle', price: 55 },
      { weapon: 'duelist_blade', price: 40 },
      { weapon: 'ash_spear', price: 45 },
      { weapon: 'hunting_bow', price: 50 },
      { weapon: 'oak_staff', price: 50 },
      { weapon: 'stone_hammer', price: 60 },
      { weapon: 'spare_lantern', price: 55 },
      { weapon: 'chapel_bell', price: 80 },
      { weapon: 'old_tome', price: 90 },
      { armor: 'padded_vest', price: 35 },
      { armor: 'moth_silk_shawl', price: 55 },
      { armor: 'waxed_coat', price: 70 },
      { armor: 'candlewick_robe', price: 80 },
      { armor: 'chain_shirt', price: 95 },
    ],
  },
  // Fennick's shop in Heralds' Rest: snacks for the cold, and the mountain's gear.
  rest_stores: {
    title: 'REST STORES',
    textFile: 'shops/rest_stores.txt',
    music: 'rest',
    keeper: { sprite: 'herald_shop', eyes: [{ x: 4, y: 6 }, { x: 11, y: 6 }], eyeColor: '#b8c0d0' },
    look: {
      wall: '#6b4a30', wallLine: '#5a3a1e', shelf: '#8a5a32', shelfTop: '#b8804a',
      counter: '#7a4e2a', counterTop: '#a06a3a', counterGrain: '#5a3a1e', lantern: '#ffcc66',
    },
    stock: [
      { skillPoint: true, price: 500, limit: 2 },
      { item: 'pine_candy', price: 10 },
      { item: 'frostberry_jam', price: 22 },
      { item: 'snowmelt_tea', price: 30 },
      { item: 'hot_cocoa', price: 35 },
      { item: 'herald_honeycake', price: 48 },
      { item: 'fanfare_fudge', price: 70 },
      { item: 'rest_soup', price: 120 },
      // Candles: light the dark (and do their own thing in battle; see candles.js).
      { item: 'plain_candle', price: 35 },
      { item: 'bell_charm', price: 85 },
      { item: 'moonbell_candle', price: 70 },
      { item: 'glow_candle', price: 85 },
      { weapon: 'herald_trumpet', price: 95 },
      { armor: 'fur_lined_hood', price: 90 },
      { armor: 'ringers_mittens', price: 110 },
      { armor: 'snow_mantle', price: 160 },
      // For Ves: umbrella parts, and things to wrap up in.
      { weapon: 'bellwire_ribs', price: 85 },
      { weapon: 'hearthwood_crook', price: 100 },
      { armor: 'goosedown_mittens', price: 75 },
      { armor: 'ember_knit_scarf', price: 80 },
      { armor: 'oilskin_greatcoat', price: 135 },
    ],
  },
  // Tilda's forge in Heralds' Rest: food off the forge's fire, the daggers
  // and gauntlets a travelling merchant traded her, and armor she riveted herself.
  rest_forge: {
    title: "TILDA'S FORGE",
    textFile: 'shops/rest_forge.txt',
    music: 'rest',
    keeper: { sprite: 'herald_smith', eyes: [{ x: 6, y: 5 }, { x: 9, y: 5 }], eyeColor: '#b08858' },
    look: {
      wall: '#3e3236', wallLine: '#30262a', shelf: '#5a3a1e', shelfTop: '#8a5a32',
      counter: '#3a3440', counterTop: '#6a6478', counterGrain: '#2a2630', lantern: '#ff9a3a',
    },
    stock: [
      { item: 'forge_loaf', price: 24 },
      { item: 'mulled_cider', price: 30 },
      { item: 'smiths_pasty', price: 52 },
      { item: 'iron_pot_stew', price: 78 },
      // Candles: light the dark (and do their own thing in battle; see candles.js).
      { item: 'hearth_candle', price: 60 },
      { item: 'ash_candle', price: 75 },
      // A Notch Charm: one more spell for everyone in a fight (see notches.js).
      { gear: 'notch_tilda', price: 400 },
      { weapon: 'glass_dagger', price: 70 },
      { weapon: 'iron_gauntlets', price: 75 },
      { armor: 'smiths_apron', price: 105 },
      { armor: 'riveted_gambeson', price: 150 },
      // For Ves: a tip for her umbrella, and a cape for the sparks.
      { weapon: 'tempered_ferrule', price: 120 },
      { armor: 'spark_proof_cape', price: 100 },
    ],
  },
  // Rimble's stall in the ice caves past the Weathervane Shelf: cave cooking,
  // and whatever climbers and the caves have left lying about, cleaned up.
  cave_goblin: {
    title: "RIMBLE'S STALL",
    textFile: 'shops/cave_goblin.txt',
    music: 'caves',
    keeper: { sprite: 'goblin_shop', eyes: [{ x: 5, y: 7 }, { x: 10, y: 7 }], eyeColor: '#5fc27a' },
    look: {
      wall: '#2e4a66', wallLine: '#243a52', shelf: '#4a6a88', shelfTop: '#9fd0e8',
      counter: '#3a4a5e', counterTop: '#7aa0bc', counterGrain: '#2a3646', lantern: '#9ff0e0',
    },
    stock: [
      { item: 'lichen_crisps', price: 32 },
      { item: 'mystery_jerky', price: 42 },
      { item: 'glowcap_skewer', price: 62 },
      { item: 'goblin_hotpot', price: 96 },
      // Candles: light the dark (and do their own thing in battle; see candles.js).
      { item: 'rimble_pebble', price: 100 },
      { item: 'moonbell_candle', price: 80 },
      { item: 'glow_candle', price: 95 },
      { weapon: 'glintstone_sling', price: 140 },
      { weapon: 'golem_knuckle', price: 165 },
      { armor: 'rimemoth_shawl', price: 175 },
      { armor: 'patchwork_parka', price: 210 },
      // For Ves: a canopy of thin ice-glass panes, a caver's hood, and a cloak.
      { weapon: 'frostglass_canopy', price: 155 },
      { armor: 'cavers_hood', price: 160 },
      { armor: 'rimeweave_cloak', price: 190 },
    ],
  },
  // Hollin Stores, the abandoned village shop: nobody minds it, so you pay
  // in the honesty tin. What Mags left that keeps, two old candles, and the
  // woodcutters' bow and bark armour nobody came back for.
  hollin_stores: {
    title: 'HOLLIN STORES',
    textFile: 'shops/hollin_stores.txt',
    music: 'hollin',
    keeper: { sprite: 'honesty_tin', eyes: [], still: true },
    look: {
      wall: '#3a3430', wallLine: '#2c2824', shelf: '#4a3a2c', shelfTop: '#6e5a44',
      counter: '#4a3a2c', counterTop: '#7a6650', counterGrain: '#2e241a', lantern: '#9a8a6a',
    },
    stock: [
      { item: 'hardtack', price: 30 },
      { item: 'pickled_onions', price: 55 },
      { item: 'crock_of_honey', price: 85 },
      { item: 'mags_jam', price: 130 },
      // Candles: light the dark (and do their own thing in battle; see candles.js).
      { item: 'hearth_candle', price: 60 },
      { weapon: 'pinewood_bow', price: 280 },
      { armor: 'barkplate', price: 300 },
    ],
  },
  // Nan Cinder's stall at her kiln in the Hushwood: things baked in the
  // ashes, candles for the Underroot, and a jerkin for Bramble.
  cinder_stall: {
    title: "CINDER'S KILN",
    textFile: 'shops/cinder_stall.txt',
    music: 'hushwood',
    keeper: { sprite: 'cinder', eyes: [] },
    look: {
      wall: '#2e2228', wallLine: '#22181e', shelf: '#4a3022', shelfTop: '#7a5038',
      counter: '#3a2a24', counterTop: '#5e4434', counterGrain: '#241812', lantern: '#ff8a3a',
    },
    stock: [
      { item: 'soot_bun', price: 28 },
      { item: 'ember_potato', price: 44 },
      { item: 'charcoal_toffee', price: 66 },
      { item: 'kiln_stew', price: 92 },
      // Candles: the Underroot is dark.
      { item: 'plain_candle', price: 35 },
      { item: 'warm_kiln_brick', price: 110 },
      { item: 'ash_candle', price: 75 },
      { weapon: 'woodcutters_hatchet', price: 260 },
      { armor: 'woodcutters_flannel', price: 240 },
      // For Bramble.
      { armor: 'kiln_jerkin', price: 150 },
    ],
  },
  // Rummage's Hollow, behind a hollow trunk in the Gorge (a secret): a
  // raccoon who catches everything that falls off the mountain and sells it
  // on. The best things in the Hushwood, if you can find him.
  rummage: {
    title: "RUMMAGE'S HOLLOW",
    textFile: 'shops/rummage.txt',
    music: 'rummage',
    keeper: { sprite: 'rummage', eyes: [{ x: 3, y: 6 }, { x: 4, y: 6 }, { x: 11, y: 6 }, { x: 12, y: 6 }], eyeColor: '#2a2630' },
    look: {
      wall: '#3a2a20', wallLine: '#2c2018', shelf: '#6a4a2e', shelfTop: '#a07048',
      counter: '#4a3424', counterTop: '#7a5838', counterGrain: '#2e2016', lantern: '#ffd27a',
    },
    stock: [
      { skillPoint: true, price: 700, limit: 1 },
      { item: 'lost_lunch', price: 110 },
      { item: 'bottled_updraft', price: 120 },
      { item: 'music_box', price: 105 },
      { item: 'herald_helmet', price: 70 },
      { item: 'glow_candle', price: 95 },
      { weapon: 'sled_runner_sabre', price: 420 },
      { weapon: 'clock_hand_pike', price: 360 },
      { weapon: 'kettle_shield', price: 320 },
      { armor: 'herald_greatcoat', price: 380 },
      // For Bramble.
      { weapon: 'splitting_maul', price: 340 },
      { armor: 'oilcloth_poncho', price: 260 },
    ],
  },
  // Slowly's, in the Old Baths of the Dead City: a tortoise well over a hundred
  // years old, selling what the city left behind and what he grows.
  slowly_shop: {
    title: "SLOWLY'S",
    textFile: 'shops/slowly_shop.txt',
    music: 'lasthome',
    keeper: { sprite: 'slowly', eyes: [] },
    look: {
      wall: '#2e2a44', wallLine: '#24203a', shelf: '#4a3e5a', shelfTop: '#6a5e7e',
      counter: '#3e3450', counterTop: '#5e5470', counterGrain: '#2a2238', lantern: '#9fd0e8',
    },
    stock: [
      { item: 'dandelion_salad', price: 100 },
      { item: 'city_hardtack', price: 130 },
      { item: 'spring_water', price: 160 },
      { item: 'marrow_mash', price: 120 },
      { weapon: 'cistern_maul', price: 520 },
      { weapon: 'hollow_blade', price: 560 },
    ],
  },
  // Pell's stall in Lasthome's square: a young marmot selling what the town
  // grows and catches and bakes, and Bryony's tonic.
  lasthome_market: {
    title: "PELL'S STALL",
    textFile: 'shops/lasthome_market.txt',
    music: 'lasthome',
    keeper: { sprite: 'lh_pell', eyes: [] },
    look: {
      wall: '#3a2a3e', wallLine: '#2c2030', shelf: '#5a3e2c', shelfTop: '#7e5e44',
      counter: '#4e3428', counterTop: '#7a5038', counterGrain: '#3a261c', lantern: '#ffcc66',
    },
    stock: [
      { item: 'valley_apple', price: 30 },
      { item: 'honey_oatcake', price: 80 },
      { item: 'eel_pie', price: 120 },
      { item: 'willow_tonic', price: 140 },
      { item: 'whistle_reed', price: 130 },
      { weapon: 'statue_buckler', price: 380 },
      { armor: 'mosaic_mail', price: 460 },
      { armor: 'woodsmoke_shawl', price: 340 },
    ],
  },
  // Teasel's forge in Lasthome's square: the smith whose gran melted the
  // chapel bell down into pots, and who has mended every pot since. She
  // never made a weapon till the far door was going to open: now it's the
  // old city's iron and the bell's last bronze, and candles for the dark out
  // there. Talk to her at the anvil to shop.
  lasthome_smithy: {
    title: "TEASEL'S FORGE",
    textFile: 'shops/lasthome_smithy.txt',
    music: 'lasthome',
    // The reforge's big show, once [forge_now] has been read (src/data/scenes/reforgeShows.js).
    forgeScene: 'reforge_teasel',
    keeper: { sprite: 'lh_teasel', eyes: [{ x: 6, y: 6 }, { x: 9, y: 6 }], eyeColor: '#b08858' },
    look: {
      wall: '#3e3236', wallLine: '#30262a', shelf: '#5a3a1e', shelfTop: '#8a5a32',
      counter: '#3a3440', counterTop: '#6a6478', counterGrain: '#2a2630', lantern: '#ff9a3a',
    },
    stock: [
      // Candles: the dead city's lamps all died a hundred years ago.
      { item: 'hearth_candle', price: 60 },
      { item: 'ash_candle', price: 75 },
      // A Notch Charm: one more spell for everyone in a fight (see notches.js).
      { gear: 'notch_teasel', price: 600 },
      { weapon: 'hinge_cleaver', price: 480 },
      { weapon: 'bell_bronze_gauntlets', price: 420 },
      { weapon: 'forge_lantern', price: 400 },
      { weapon: 'stokers_staff', price: 390 },
      { weapon: 'bell_shard', price: 360 },
      { armor: 'bell_bronze_breastplate', price: 520 },
      { armor: 'smiths_leathers', price: 440 },
      // For Ves: a tip for the umbrella, when she has it back, and a cape for the sparks.
      { weapon: 'iron_shod_ferrule', price: 380 },
      { armor: 'tin_lined_cape', price: 360 },
    ],
  },
  // Old Ladle's nook in the Old Drains: the cistern's hob, who has kept
  // Hollin's water sweet for fifty years for a village that isn't there.
  // What he keeps by him, candles for the dark sumps further on, and a pair
  // of waders that came down the drains (the fen's, really: a little early).
  ladle_stall: {
    title: "LADLE'S NOOK",
    textFile: 'shops/ladle_stall.txt',
    music: 'hollin',
    keeper: { sprite: 'ladle_shop', eyes: [{ x: 4, y: 9 }, { x: 5, y: 9 }, { x: 8, y: 9 }, { x: 9, y: 9 }], eyeColor: '#d0906a' },
    look: {
      wall: '#3a2a26', wallLine: '#2c201c', shelf: '#4a3a2c', shelfTop: '#6e5a44',
      counter: '#3e3438', counterTop: '#5e5460', counterGrain: '#26202a', lantern: '#9fd0e8',
    },
    stock: [
      { item: 'sweet_water', price: 32 },
      { item: 'penny_bun', price: 58 },
      { item: 'hob_porridge', price: 88 },
      { item: 'cistern_cress', price: 55 },
      // Candles: the sumps further down are dark.
      { item: 'ash_candle', price: 75 },
      { item: 'glow_candle', price: 95 },
      { armor: 'eelskin_waders', price: 330 },
    ],
  },
  // Hollis's stall on the Last Shelf, just below the summit: an old snowy
  // owl who keeps the last stall on the mountain. Hearty food for what's
  // above, a last skill point, and the best gear for the hero and Ves.
  owl_stall: {
    title: "HOLLIS'S STALL",
    textFile: 'shops/owl_stall.txt',
    music: 'vigil',
    keeper: {
      sprite: 'owl_shop',
      eyes: [{ x: 3, y: 5 }, { x: 4, y: 5 }, { x: 5, y: 5 }, { x: 3, y: 6 }, { x: 4, y: 6 }, { x: 5, y: 6 },
        { x: 10, y: 5 }, { x: 11, y: 5 }, { x: 12, y: 5 }, { x: 10, y: 6 }, { x: 11, y: 6 }, { x: 12, y: 6 }],
      eyeColor: '#f4f1ea',
    },
    look: {
      wall: '#5a6a80', wallLine: '#46566c', shelf: '#7a5a3a', shelfTop: '#b08858',
      counter: '#6a4a2e', counterTop: '#9a7048', counterGrain: '#4a3020', lantern: '#eef3fa',
    },
    stock: [
      { skillPoint: true, price: 600, limit: 1 },
      { item: 'barley_broth', price: 40 },
      { item: 'oat_bar', price: 75 },
      { item: 'last_shelf_chowder', price: 100 },
      { item: 'seed_cake', price: 130 },
      { item: 'summit_broth', price: 140 },
      { item: 'glow_candle', price: 95 },
      { weapon: 'skyiron_blade', price: 240 },
      { armor: 'owl_down_coat', price: 260 },
      // For Ves: a canopy of owl feathers, and a shawl of them.
      { weapon: 'owlfeather_canopy', price: 230 },
      { armor: 'snowfeather_shawl', price: 250 },
    ],
  },
  // Chapter 4: under the fields.
  // Marigold's lemonade stand at the edge of Sunnyside: a cheerful hare who
  // is quite sure the fields are perfectly safe. Picnic food, a hayfork and a
  // sun hat.
  marigold_stand: {
    title: "MARIGOLD'S STAND",
    textFile: 'shops/marigold_stand.txt',
    music: 'sunnyside',
    keeper: { sprite: 'bf_marigold', eyes: [] },
    look: {
      wall: '#c8a060', wallLine: '#b08848', shelf: '#e0c890', shelfTop: '#f6e6b0',
      counter: '#d8a858', counterTop: '#f4d890', counterGrain: '#b08040', lantern: '#fff2a0',
    },
    stock: [
      { item: 'lemonade', price: 70 },
      { item: 'cucumber_sandwich', price: 105 },
      { item: 'jam_tart', price: 160 },
      { item: 'daisy_chain', price: 130 },
      { weapon: 'hayfork', price: 615 },
      { armor: 'sun_hat', price: 570 },
    ],
  },
  // Pebble's stall in Belowtown's market: a shrew who sells what grows and
  // gets baked underground, a skill point, and a cloak the shrews weave.
  belowtown_market: {
    title: "PEBBLE'S STALL",
    textFile: 'shops/belowtown_market.txt',
    music: 'belowtown',
    keeper: { sprite: 'bf_shrew_stallkeeper', eyes: [] },
    look: {
      wall: '#2a3a3a', wallLine: '#1f2e2e', shelf: '#3e5048', shelfTop: '#6a8a70',
      counter: '#35403a', counterTop: '#5a7260', counterGrain: '#24302a', lantern: '#b8ff80',
    },
    stock: [
      { skillPoint: true, price: 800, limit: 1 },
      { item: 'mushroom_pasty', price: 95 },
      { item: 'glowworm_honey', price: 140 },
      { item: 'frog_toffee', price: 150 },
      { item: 'rootcrisp', price: 125 },
      // Candles: the Deep is dark.
      { item: 'glow_candle', price: 95 },
      { armor: 'mossweave_cloak', price: 705 },
    ],
  },
  // Hobnail's forge at the heat vent in Belowtown: a grumpy old mole who
  // grunts. His pick, his spare goggles, and he reforges the Fallen Star
  // (src/data/fallenStar.js) once you bring him the shard from the Diggings.
  hobnail_forge: {
    title: "HOBNAIL'S FORGE",
    textFile: 'shops/hobnail_forge.txt',
    music: 'forge',   // "Hn.": the hammer is the rhythm (src/data/music/forgeTheme.js)
    // The reforge's big show, once [forge_now] has been read (src/data/scenes/reforgeShows.js).
    forgeScene: 'reforge_hobnail',
    keeper: { sprite: 'bf_hobnail', eyes: [] },
    look: {
      wall: '#3a2a26', wallLine: '#2c201c', shelf: '#4a3022', shelfTop: '#7a5038',
      counter: '#3a3440', counterTop: '#6a6478', counterGrain: '#2a2630', lantern: '#ff7a2a',
    },
    stock: [
      // A Notch Charm: one more spell for everyone in a fight (see notches.js).
      { gear: 'notch_hobnail', price: 880 },
      { item: 'slag_bread', price: 120 },
      { item: 'ash_candle', price: 75 },
      { weapon: 'miners_pick', price: 790 },
      { armor: 'forge_goggles', price: 660 },
    ],
  },
  // Grig's pack, in the Hero's camp in the Deep: a cave cricket who walks the
  // tunnels with her whole shop on her back and sets it down wherever the
  // heroes stopped. The last stall before the root: a cake, a candle, a tonic,
  // and a hood. (Chapter 4's gold: keep it near 1.3 to 1.6 times the shops' total.)
  deep_grig: {
    title: "GRIG'S PACK",
    textFile: 'shops/deep_grig.txt',
    music: 'shop',
    keeper: { sprite: 'bf_grig', eyes: [] },
    look: {
      wall: '#1c2630', wallLine: '#141c24', shelf: '#2c3c48', shelfTop: '#4a6a78',
      counter: '#34303a', counterTop: '#5c566a', counterGrain: '#26222c', lantern: '#ffd884',
    },
    stock: [
      { item: 'cricket_cake', price: 150 },
      { item: 'cave_dew', price: 175 },
      { item: 'cricket_candle', price: 80 },
      { armor: 'feeler_hood', price: 320 },
    ],
  },

  // Chapter 5: the drowned coast.
  // The Cockle Stall in Saltcombe's market: a crab who sells what the tide
  // leaves, cooked. Bramble's snacks. (Chapter 5's gold: keep it from 1.3 to 1.6 times
  // the shops' total. Counted 22 Nov 2026: the shops come to 18,045 G (the Brine Harpoon up to 1,000),
  // the chapter's gold to about 24,360 G, so 1.35 times. See notes/docs/economy-ch5-2026-11-21.md.)
  cockle_stall: {
    title: 'THE COCKLE STALL',
    textFile: 'shops/cockle_stall.txt',
    music: 'saltcombe',
    keeper: { sprite: 'cf_crab_cockle', eyes: [] },
    look: {
      wall: '#2a4046', wallLine: '#1f323a', shelf: '#4a5a58', shelfTop: '#8aa8a0',
      counter: '#4a3a30', counterTop: '#8a6a4a', counterGrain: '#32261e', lantern: '#ffc864',
    },
    stock: [
      { item: 'sea_biscuit', price: 150 },
      { item: 'kelp_crisps', price: 160 },
      { item: 'winkle_skewer', price: 170 },
      { item: 'cockle_chowder', price: 185 },
      { item: 'brine_tonic', price: 1000 },
    ],
  },
  // The ghost cook's galley in the Wreck Yard (wreck_galley): forty years dead and still cooking.
  ghost_galley: {
    title: 'THE GALLEY',
    textFile: 'shops/ghost_galley.txt',
    music: 'wreckHulls',
    keeper: { sprite: 'wy_ghost_cook', eyes: [] },
    look: {
      wall: '#24363a', wallLine: '#1a2a2e', shelf: '#3e4c48', shelfTop: '#7a9a90',
      counter: '#3e3228', counterTop: '#6e5a42', counterGrain: '#2a2018', lantern: '#aaffdc',
    },
    stock: [
      { item: 'ships_hardtack', price: 155 },
      { item: 'galley_cocoa', price: 180 },
      { item: 'cooks_soup', price: 200 },
    ],
  },
  // Mrs Wrasse's Chandlery in Saltcombe: rope, oilskin and everything else a
  // boat or a person might need. The chapter's shop gear for the hero, Ves
  // and Bramble, ship's stores, an Ash Candle, and a skill point.
  wrasse_chandlery: {
    title: "WRASSE'S CHANDLERY",
    textFile: 'shops/wrasse_chandlery.txt',
    music: 'saltcombe',
    keeper: { sprite: 'cf_wrasse', eyes: [] },
    look: {
      wall: '#3a3830', wallLine: '#2c2a24', shelf: '#5a4630', shelfTop: '#9a7a4e',
      counter: '#4a3828', counterTop: '#7e6244', counterGrain: '#2e2218', lantern: '#ffc864',
    },
    stock: [
      // Prices back to their first numbers (9,570 in all now, the harpoon raised 22 Nov, with the ship's
      // stores in place of the Hearth and Glow Candles) since the balance
      // pass cut the coast fights' gold: you reach the town with about 4.9k and
      // leave the Soundings with about 9.2k, so this shop and the Cockle Stall
      // can't both be bought out before the Isles. The maths is in
      // chapter-5-builders-guide.md, "Chapter 5 balance pass".
      { skillPoint: true, price: 900, limit: 1 },
      { item: 'lamp_oil', price: 170 },
      { item: 'pine_tar', price: 125 },
      { item: 'ash_candle', price: 75 },
      { weapon: 'driftwood_cutlass', price: 900 },
      { weapon: 'brine_harpoon', price: 1000 },
      { armor: 'oilskin_coat', price: 840 },
      { armor: 'sailcloth_vest', price: 880 },
      // For Ves: a sailcloth canopy, a hat and a belt.
      { weapon: 'sailcloth_umbrella', price: 760 },
      { armor: 'gull_feather_hat', price: 640 },
      { armor: 'rope_belt', price: 620 },
      // For Bramble: his first full set.
      { weapon: 'boat_axe', price: 700 },
      { armor: 'small_oilskin', price: 600 },
      { armor: 'sea_boots', price: 560 },
      // A step up for each of them, cheap (the shops' total has to stay under the chapter's gold).
      { weapon: 'spindrift_canopy', price: 280 },
      { armor: 'net_menders_mitts', price: 220 },
      { weapon: 'capstan_maul', price: 300 },
    ],
  },
  // Orla Cobb's Forge in the Beacon Isles: a grey seal smith who works with
  // the lamp oil of the biggest light. A small stock, and she reforges the
  // Fallen Star (src/data/fallenStar.js) once you bring her the shard from the
  // Wreck Yard.
  orla_forge: {
    title: "ORLA'S FORGE",
    textFile: 'shops/orla_forge.txt',
    music: 'forge',
    keeper: { sprite: 'cf_orla', eyes: [] },
    // The reforge ends out in the forge: the hero holds the sword up in the big light's shaft
    // (src/data/scenes/islesStarHeld.js), the first time only.
    forgeScene: 'isles_star_held',
    look: {
      wall: '#2a3038', wallLine: '#20262e', shelf: '#403a38', shelfTop: '#6a5e58',
      counter: '#34383e', counterTop: '#5e6874', counterGrain: '#242a30', lantern: '#ffb84a',
    },
    stock: [
      // A Notch Charm: one more spell for everyone in a fight (see notches.js).
      { gear: 'notch_orla', price: 1200 },
      // The chapter's late gold sink (4,135 in all): most of the chapter's
      // spare gold comes after the Soundings, so her prices are the highest.
      { skillPoint: true, price: 1250, limit: 1 },
      { item: 'tinder_bun', price: 160 },
      { item: 'ash_candle', price: 75 },
      // For Ves, and for Bramble.
      { weapon: 'storm_umbrella', price: 1500 },
      { weapon: 'ships_cleaver', price: 1150 },
      // The best of the shop pieces for each of them, late and cheap (see the Chandlery).
      { armor: 'beacon_wick_shawl', price: 340 },
      { armor: 'cabin_boys_waistcoat', price: 280 },
      { armor: 'deckhands_greatcoat', price: 320 },
    ],
  },

  // Chapter 6: the ash plains (draft). The Ash Road stall: a peddler's wagon on the road. No town or room places it
  // yet: the town helper gives a prop `shop: 'ash_road_stall'` and adds a keeper sprite here (`keeper`, optional).
  // Gold check in notes/docs/economy-ch6-2026-11-22.md (shop total about 17,000 G).
  ash_road_stall: {
    title: 'THE ASH ROAD STALL',
    textFile: 'shops/ash_road_stall.txt',
    // (draft, 27 Nov 2026) "Not Budging" (hearthStrut), the stubborn Hearth strut, in place of the ruins' shop song.
    music: 'hearthStrut',
    // (draft, 22 Nov 2026) Placed in Hearth's swept street (the wagon in the bay): the old donkey peddler.
    keeper: { sprite: 'hd_peddler', eyes: [] },
    look: {
      wall: '#34302c', wallLine: '#26221f', shelf: '#4a423a', shelfTop: '#8a7a68',
      counter: '#40362c', counterTop: '#78644a', counterGrain: '#2a2218', lantern: '#ffb060',
    },
    stock: [
      { skillPoint: true, price: 1000, limit: 1 },
      // The chapter's own food: 325 to 360 beside the Kept Bun and the Rag-Dented Biscuit.
      { item: 'ember_flatbread', price: 200 },
      { item: 'waystop_pie', price: 225 },
      { item: 'smoked_road_ham', price: 250 },
      { item: 'smoke_sugar_twist', price: 160 },
      { item: 'lamp_oil', price: 190 },
      { item: 'ash_candle', price: 75 },
      // The hero: one weapon for each ability.
      { weapon: 'cinder_lance', price: 430 },
      { weapon: 'ashwood_longbow', price: 450 },
      { weapon: 'milepost_maul', price: 460 },
      { weapon: 'emberwick_staff', price: 365 },
      { weapon: 'cindersteel_blade', price: 530 },
      { armor: 'roadwardens_greatcoat', price: 430 },
      { armor: 'cinderglass_mantle', price: 395 },
      { armor: 'soot_dyed_jerkin', price: 365 },
      // Ves.
      { weapon: 'lampblack_ferrule', price: 330 },
      { weapon: 'hearthstone_crook', price: 365 },
      { weapon: 'ashfall_canopy', price: 265 },
      { armor: 'ash_veil_shawl', price: 265 },
      { armor: 'windbreak_cape', price: 275 },
      { armor: 'gullwing_mitts', price: 210 },
      // Bramble.
      { weapon: 'roadwardens_axe', price: 365 },
      { weapon: 'charcoal_maul', price: 295 },
      { armor: 'singed_coat', price: 255 },
      { armor: 'road_boots', price: 210 },
    ],
  },

  // (draft, 22 Nov 2026) Hettie Flint's forge in Hearth (hearth_smithy): the badger smith whose fire
  // never went out. She sells little; her TALK "The star sword" is where the Fallen Star's chapter 6
  // forging (+4) is done once its shard exists (STAR_FORGINGS in fallenStar.js). The star guardian
  // isn't built, so the shard isn't either: until then the topic gives her hint.
  hearth_smithy: {
    title: "HETTIE'S FORGE",
    textFile: 'shops/hearth_smithy.txt',
    music: 'forge',
    // (draft, 23 Nov 2026) The reforge's big show, once [forge_now] has been read (src/data/scenes/reforgeHettie.js).
    forgeScene: 'reforge_hettie',
    keeper: { sprite: 'hd_hettie', eyes: [] },
    look: {
      wall: '#3a2a24', wallLine: '#2a1e1a', shelf: '#4a3022', shelfTop: '#7a5038',
      counter: '#3a3436', counterTop: '#6a6266', counterGrain: '#2a2426', lantern: '#ff7a2a',
    },
    stock: [
      { item: 'ash_candle', price: 75 },
      { item: 'smoke_sugar_twist', price: 160 },
      // (draft, 27 Nov 2026) Her own work (2,140 in all): a half notch over the peddler's, under the Watch Stores'.
      { weapon: 'forge_sledge', price: 505 },
      { weapon: 'banked_fire_blade', price: 615 },
      { armor: 'forge_mail', price: 475 },
      { weapon: 'iron_ribbed_umbrella', price: 350 },
      { weapon: 'forge_hatchet', price: 405 },
      // (draft, 28 Nov 2026) A Notch Charm, as every chapter's smith sells: one more spell for everyone in a fight (notches.js).
      { gear: 'notch_hettie', price: 880 },
    ],
  },

  // (draft, 23 Nov 2026) Pim's stall in the ember lands (el_pims_hollow): a sand skink who lives out
  // there because it's warm, and trades with whoever comes by. Her own tomatoes, the only
  // fresh thing for miles, and (28 Nov 2026) gear left or traded with her over the years.
  pims_stall: {
    title: "PIM'S",
    textFile: 'shops/pims_stall.txt',
    // (draft, 28 Nov 2026) "Green Under the Grey" (ashWarm): the warm, hopeful ash song, green poking through, for the only fresh tomatoes for miles.
    music: 'ashWarm',
    keeper: { sprite: 'el_pim', eyes: [] },
    look: {
      wall: '#2a2422', wallLine: '#1c1816', shelf: '#3a2e28', shelfTop: '#6a5240',
      counter: '#33302e', counterTop: '#5a5250', counterGrain: '#221e1c', lantern: '#ff8a3a',
    },
    stock: [
      { item: 'pims_tomato', price: 120 },
      // (draft, 28 Nov 2026) Her own food in place of the Ash Road stall's, and gear: what's been traded or left with
      // her over the years, a notch over the Watch Stores' (2,370 G in all with the tomatoes).
      { item: 'sun_dried_tomatoes', price: 240 },
      { weapon: 'ember_bent_bow', price: 550 },
      { weapon: 'glass_sand_staff', price: 485 },
      { weapon: 'sunshade_canopy', price: 375 },
      { armor: 'heat_haze_shawl', price: 340 },
      { weapon: 'sun_scoured_axe', price: 460 },
    ],
  },

  // (draft, 24 Nov 2026) The Watch Stores, in the Watch's yard on the High Downs (wt_yard): kept by Tor, Warden
  // Mabb's son, a barn owl, off a trestle under the cottage eaves. Gear and food, a notch over the Ash Road
  // stall (and over Mother Lugg's at the Ferry Steps), and the Watch's own greens grown under glass.
  watch_stores: {
    title: 'THE WATCH STORES',
    textFile: 'shops/watch_stores.txt',
    // (draft, 28 Nov 2026) "What We Kept" (hearthHymn): the reed-organ hymn, the same plain churchy feel as the Watch's own song.
    music: 'hearthHymn',
    keeper: { sprite: 'wt_tor', eyes: [] },
    look: {
      wall: '#3a3a40', wallLine: '#2a2a30', shelf: '#4a4038', shelfTop: '#7a6a54',
      counter: '#3e3a36', counterTop: '#6a645c', counterGrain: '#2a2622', lantern: '#e0b070',
    },
    stock: [
      { item: 'cloche_greens', price: 170 },
      { item: 'wardens_oatcake', price: 240 },
      { item: 'night_watch_tea', price: 190 },
      { weapon: 'beacon_pike', price: 570 },
      { weapon: 'downland_bow', price: 595 },
      { weapon: 'sarsen_maul', price: 585 },
      { weapon: 'wardens_staff', price: 495 },
      { weapon: 'flint_edge', price: 660 },
      { armor: 'wardens_watchcoat', price: 530 },
      { weapon: 'lookout_gamp', price: 420 },
      { armor: 'downland_shawl', price: 330 },
      { weapon: 'hurdle_axe', price: 440 },
      { armor: 'shepherds_smock', price: 330 },
    ],
  },

  // (draft, 24 Nov 2026) Mother Ochre's stall in Slagside's vent lane (ss_vent_lane): the oldest of the salamander
  // potters, glazes and gear: the top tier for chapter 6 (28 Nov 2026).
  ochre_stall: {
    title: "MOTHER OCHRE'S",
    textFile: 'shops/ochre_stall.txt',
    // (draft, 28 Nov 2026) "Doorstep Waltz" (hearthWaltz): the homely front-room waltz, for the oldest of the potters.
    music: 'hearthWaltz',
    keeper: { sprite: 'ss_ochre', eyes: [] },
    look: {
      wall: '#3a2420', wallLine: '#2a1814', shelf: '#6a3a22', shelfTop: '#c8942a',
      counter: '#6a3020', counterTop: '#9a5440', counterGrain: '#4a2418', lantern: '#ffb060',
    },
    stock: [
      { item: 'kiln_baked_pie', price: 280 },
      // (draft, 28 Nov 2026) Her stew, and the chapter's best weapons, fired and glazed (2,260 G in all with the stew).
      { item: 'clay_pot_stew', price: 320 },
      { weapon: 'salt_glaze_sabre', price: 640 },
      { weapon: 'kiln_pestle', price: 570 },
      { weapon: 'glazed_rib_umbrella', price: 440 },
      { weapon: 'wedging_mallet', price: 485 },
    ],
  },

  // (draft, 24 Nov 2026) The cool cellar under Slagside (ss_cool_cellar): Madder, a potter, keeps the village's food
  // down where it's cold, and hears everybody's complaints about it.
  cool_cellar: {
    title: 'THE COOL CELLAR',
    textFile: 'shops/cool_cellar.txt',
    music: 'hearthInn',   // (28 Nov) the cellar's own song, as in the Glaze House above
    keeper: { sprite: 'ss_potter', eyes: [] },
    look: {
      wall: '#2a2a2e', wallLine: '#1c1c20', shelf: '#3a3430', shelfTop: '#6a6058',
      counter: '#34302c', counterTop: '#5a524c', counterGrain: '#221f1c', lantern: '#e0b070',
    },
    stock: [
      { item: 'cellar_cheese', price: 250 },
      { item: 'cold_jar_tea', price: 205 },
      { item: 'kiln_baked_pie', price: 280 },
      // (draft, 28 Nov 2026) Clothes kept down in the cold, the chapter's last and best armour (1,160 G).
      { armor: 'cellar_cool_coat', price: 570 },
      { armor: 'cold_store_shawl', price: 375 },
      { armor: 'potters_apron', price: 330 },
    ],
  },

  // (draft, 24 Nov 2026) Mother Lugg's at the Ferry Steps on the Ashwater (rv_ferry_steps): an old water vole
  // who still keeps her mother's ferry and her mother's prices. River food, and (28 Nov 2026) her mother's river gear.
  lugg_ferry: {
    title: "LUGG'S FERRY",
    textFile: 'shops/lugg_ferry.txt',
    music: 'ashwater',   // (28 Nov) the river's own song
    keeper: { sprite: 'rv_lugg', eyes: [] },
    look: {
      wall: '#2a2724', wallLine: '#1a1816', shelf: '#3a3430', shelfTop: '#5e564e',
      counter: '#34302c', counterTop: '#56504a', counterGrain: '#221f1c', lantern: '#e0a050',
    },
    stock: [
      { item: 'ferry_biscuit', price: 150 },
      { item: 'smoked_eel', price: 235 },
      { item: 'river_mint_tea', price: 175 },
      // (draft, 28 Nov 2026) Her mother's river gear, a step over Hearth's and under the Watch Stores' (1,540 G).
      { weapon: 'mooring_hook', price: 420 },
      { weapon: 'ferry_brolly', price: 310 },
      { weapon: 'steering_oar', price: 350 },
      { armor: 'tarred_boat_coat', price: 395 },
      { armor: 'bargees_boots', price: 220 },
    ],
  },
  // (draft, 7 Dec 2026) CHAPTER 7, ACT ONE: PETALFORD's three shops (notes/docs/ch7-petalford-build-2026-12-07.md).
  // Everything is a step over chapter 6's best in its role. Shop total 7,960 G with one of each food and oddment.
  // The umbrella-makers (pf_umbrellas): three generations, paper and bamboo. Ves's umbrellas and her cape.
  // The general store (pf_store): the storekeeper, a brisk weasel with an abacus. The hero's gear, Bramble's axes
  // and cape, and oddments.
  // The sweet shop (pf_sweets): the sweet-shop keeper, a round golden mouse with a steaming basket. Food, graded.
  // (draft, 6 Dec 2026) The stall at the foot of the temple steps (tg_1): the stall-keeper, an old moon bear. Food for
  // the climb and two charms, before the Gate Twins (1,520 G with one of each).
  // (draft, 6 Dec 2026) Mrs Osier's tea house on stilts (rf_3), on the river between the two ferry crossings: an old
  // grey heron. A cracker, a grilled fish, a cup of tea (700 G with one of each).
  // (draft, 7 Dec 2026) The lone tea house on the Petal Road (pr_4): the owner, an old calico cat. Opens on Z once
  // the cup (pr_the_cup) has been poured. Mochi, soba and a cup that goes cold (650 G with one of each).
  // (draft, 11 Dec 2026) The roadside tea stall on the River Road (rr_5): a notch over the temple stall's prices,
  // food and tea for the road and one charm. Nothing full.
  roadside_tea: {
    title: 'THE ROADSIDE TEA STALL',
    textFile: 'shops/roadside_tea.txt',
    music: 'riverRoad',
    keeper: { sprite: 'c7f_mother', eyes: [] },
    look: {
      wall: '#4e5a3e', wallLine: '#3a462e', shelf: '#76603e', shelfTop: '#b49a6c',
      counter: '#644c34', counterTop: '#a48a62', counterGrain: '#463222', lantern: '#ffd88a',
    },
    stock: [
      { item: 'steamed_road_bun', price: 200 },
      { item: 'carters_noodles', price: 335 },
      { item: 'festival_bento', price: 435 },
      { item: 'smoky_road_tea', price: 240 },
      { item: 'patient_ox_charm', price: 230 },
    ],
  },
  // (draft, 12 Dec 2026) Hake's tackle stall on the Moat's quay (mt_3): a notch over the roadside tea stall. Food for the
  // quay, a tea, a charm and a cape for Bramble. Nothing heals full. (The fishing job adds Bread Paste, the bait, 10 G.)
  // (draft, 12 Dec 2026) Pudge's stall, the shop nobody found (tw_s3), up a mossy bank off the last steps (tw_12): a
  // frog who opened in under the cedars a long time ago and has been waiting for his first customer ever since. Priced
  // like the temple stall at the steps (tg_1). Only odd things you can't get anywhere else; nothing heals full.
  // (draft, 14 Dec 2026) THE FESTIVAL NIGHT, batch D (chapter 7, area 12; notes/docs/chapter-7-area12-festival.md, "Shops,
  // prizes and the gold and token economy"). The prize booth (fn_10): prices in Blossom Tokens (`currency: 'tokens'`,
  // see shopScene.js), it buys nothing back. The good ones at the top, the radish at the front. Everything once: 204
  // tokens (a relaxed night earns about 135, so you choose). After a joke prize, leaving plays its scene (2.34).
  // The sweet-makers' corner (fn_11): Petalford's sweet shop, down for the night, the caretaker's wife helping. A calm and
  // a guard, a notch over Cherrywick's general store (530 G with one of each). The Sugar Blossom isn't sold: one's free.
  // (draft, 12 Dec 2026) CHAPTER 7, ACT TWO: CHERRYWICK's three shops (notes/docs/chapter-7-area11-whitewall.md, "Shops
  // (built)"). Grandfather Billet's forge (ww_2_forge): the act's hero weapons, Bramble's axes, and Ves's umbrellas with
  // his new steel ferrules (3,580 G in all). He reforges the Fallen Star in act three: add him to STAR_FORGINGS then.
  // The armourer beside him (ww_2_armour): a sleepy owner who wakes up to haggle. Act two armour for all three (1,555 G).
  // (Keeper art is a stand-in: Cherrywick's folk have no armourer yet.)
  ww_armourer: {
    title: 'THE ARMOURER',
    textFile: 'shops/ww_armourer.txt',
    music: 'cherrywick',
    keeper: { sprite: 'c7f_townsman', eyes: [] },
    look: {
      wall: '#5e4230', wallLine: '#46301f', shelf: '#7e5434', shelfTop: '#b8865a',
      counter: '#7a2620', counterTop: '#a8382a', counterGrain: '#4e1814', lantern: '#ffd88a',
    },
    stock: [
      { armor: 'lamellar_coat', price: 700 },
      { armor: 'noren_cloth_cape', price: 455 },
      { armor: 'firecloth_cape', price: 400 },
    ],
  },
  // The general store on the market street (ww_3): food on the graded ladder (nothing full), a tea, a charm (1,590 G
  // with one of each). (Keeper art is a stand-in.)
  // (draft, 16 Dec 2026) The festival ground's two open stalls by day (ww_8): dumplings and candy apples.
  // (draft, 14 Dec 2026) THE FESTIVAL'S FOOD ROW (fn_5, the bathhouse yard on the night): one stall, one thing, so buying
  // is walking the row. Plan: notes/docs/chapter-7-area12-festival.md "Food row".
};
