import { starForging } from './fallenStar.js';

// Weapons the hero can equip from the EQUIP menu (C in the overworld).
// Descriptions live in text/items/weapons.txt, one section per id.
//
// fightPower scales FIGHT damage. ability is the soul ability used with SHIFT
// while dodging (see src/battle/soulAbilities.js), or null for none. Stronger
// abilities come with weaker FIGHT damage.
//
// A weapon with a `wielder` (a party member id, src/characters/party.js) is
// theirs alone, and has their stats instead (see MEMBER_GEAR_STATS in
// src/characters/equipment.js). The rest are the hero's.
export const WEAPONS = {
  worn_sword: { name: 'Worn Sword', fightPower: 1, ability: null },
  old_shield: { name: 'Old Shield', fightPower: 0.7, ability: 'block' },
  duelist_blade: { name: "Duellist's Blade", fightPower: 0.9, ability: 'parry' },
  ash_spear: { name: 'Ash Spear', fightPower: 0.85, ability: 'lunge' },
  hunting_bow: { name: 'Hunting Bow', fightPower: 0.6, ability: 'shoot' },
  oak_staff: { name: 'Oak Staff', fightPower: 0.5, ability: 'channel' },
  stone_hammer: { name: 'Stone Hammer', fightPower: 1, ability: 'quake' },
  spare_lantern: { name: 'Spare Lantern', fightPower: 0.5, ability: 'light' },
  glass_dagger: { name: 'Glass Dagger', fightPower: 0.8, ability: 'phase' },
  iron_gauntlets: { name: 'Iron Gauntlets', fightPower: 0.8, ability: 'reflect' },
  chapel_bell: { name: 'Chapel Bell', fightPower: 0.4, ability: 'toll' },
  old_tome: { name: 'Old Tome', fightPower: 0.5, ability: 'recall' },
  // Boss rewards (draft, 22 Nov 2026), sized to their chapter (notes/docs/boss-rewards-2026-11-22.md).
  // The Roost Mother's roost, for Ves, chapter 2 (bat_defeated): over the Frost-Glass Canopy (0.8), under the Owl-Feather Canopy's FIGHT (0.95).
  roost_tent_canopy: { name: 'Roost Tent Canopy', wielder: 'vesper', fightPower: 0.9, allyCalm: 6, allyHeal: 4 },
  // The Warden's, chapter 3 (warden_breaks): level with the Fallen Star as pulled from the stone (1.8), under chapter 4's Miner's Pick (1.95).
  gatestone_blade: { name: 'Gatestone Blade', fightPower: 1.8, ability: 'quake' },
  // (draft, 27 Nov 2026) A secret, chapter 2: roped to the rock shelf under the second cairn (vigil_second_cairn). The only
  // BLOCK weapon between the Old Shield (0.7) and chapter 3's Statue's Buckler (1.2).
  cairn_targe: { name: 'Cairn Targe', fightPower: 0.95, ability: 'block' },
  // Mount Vigil and Heralds' Rest.
  ice_pick: { name: 'Ice Pick', fightPower: 1.05, ability: 'lunge' },
  herald_trumpet: { name: "Herald's Trumpet", fightPower: 0.55, ability: 'toll' },
  // Sold by Rimble, the goblin in the ice caves.
  glintstone_sling: { name: 'Glintstone Sling', fightPower: 0.75, ability: 'shoot' },
  // Hidden behind a false wall in the Glittering Throat.
  coldlight_lantern: { name: 'Cold-Light Lantern', fightPower: 0.7, ability: 'light' },
  golem_knuckle: { name: 'Golem Knuckle', fightPower: 1.15, ability: 'quake' },
  // Ves's umbrella parts: handles, ribs and canopies, fitted to her mother's
  // umbrella. fightPower scales her FIGHT (kept below Bramble's axes of the same
  // chapter: she's the wind and the support, he's the chopper); the rest strengthen her spells.
  lamplighters_handle: { name: "Lamplighter's Hook", wielder: 'vesper', fightPower: 0.7, allyStrike: 2, allyHeal: 2 },
  bellwire_ribs: { name: 'Bell-Wire Ribs', wielder: 'vesper', fightPower: 0.85, allyStrike: 6, allyCalm: -3 },
  hearthwood_crook: { name: 'Hearthwood Crook', wielder: 'vesper', fightPower: 0.6, allyHeal: 5, allySp: 5 },
  weathervane_hilt: { name: 'Weathervane Hilt', wielder: 'vesper', fightPower: 0.65, allyCalm: 4, gust: 2 },
  // Forged at Tilda's: the hardest-hitting umbrella on the mountain.
  tempered_ferrule: { name: 'Tempered Ferrule', wielder: 'vesper', fightPower: 1, allyStrike: 3 },
  // Traded from Rimble in the ice caves.
  frostglass_canopy: { name: 'Frost-Glass Canopy', wielder: 'vesper', fightPower: 0.8, allyCalm: 5, allyHeal: 3 },
  // Hollis's, on the Last Shelf below the summit: the best on the mountain.
  skyiron_blade: { name: 'Skyiron Blade', fightPower: 1.2, ability: 'parry' },
  owlfeather_canopy: { name: 'Owl-Feather Canopy', wielder: 'vesper', fightPower: 0.95, allyStrike: 5, allyCalm: 4, allyHeal: 4 },
  // Chapter 3, below the clouds: each beats the best of Mount Vigil in its
  // role, and they climb region by region.
  // The Pinefall: the woodcutters' tools, and what the forest gives.
  woodcutters_hatchet: { name: "Woodcutter's Hatchet", fightPower: 1.45, ability: null },
  pinewood_bow: { name: 'Pinewood Bow', fightPower: 1, ability: 'shoot' },
  // The Lantern Marsh.
  punt_pole: { name: 'Punt Pole', fightPower: 1.35, ability: 'lunge' },
  reed_knife: { name: 'Reed Knife', fightPower: 1.15, ability: 'phase' },
  // The Hollow Valley: out of the ruined city.
  cistern_maul: { name: 'Cistern Maul', fightPower: 1.6, ability: 'quake' },
  statue_buckler: { name: "Statue's Buckler", fightPower: 1.2, ability: 'block' },
  hollow_blade: { name: 'Hollow Blade', fightPower: 1.65, ability: 'parry' },
  // Teasel's forge in Lasthome: the old city's iron and the bell's last
  // bronze, made into weapons for the first time in anyone's memory. Each
  // beats the mountain's best in its role.
  hinge_cleaver: { name: 'Hinge Cleaver', fightPower: 1.7, ability: null },
  bell_bronze_gauntlets: { name: 'Bell-Bronze Gauntlets', fightPower: 1.2, ability: 'reflect' },
  forge_lantern: { name: 'Forge Lantern', fightPower: 1, ability: 'light' },
  stokers_staff: { name: "Stoker's Staff", fightPower: 0.9, ability: 'channel' },
  bell_shard: { name: 'Bell Shard', fightPower: 0.9, ability: 'toll' },
  // Ves's, for when her umbrella's back in her hands: kept for chapter 4.
  scarlet_silk_canopy: { name: 'Scarlet-Silk Canopy', wielder: 'vesper', fightPower: 1.05, allyStrike: 8, allyCalm: 6, allyHeal: 5 },
  bog_oak_handle: { name: 'Bog-Oak Handle', wielder: 'vesper', fightPower: 1.05, allyStrike: 3, allyHeal: 9, allySp: 7 },
  // Ves's, in the Dead City's chests (for when she has her umbrella back):
  // the hardest hitter, the calmest, and the kindest she's had.
  forum_bronze_ferrule: { name: 'Forum-Bronze Ferrule', wielder: 'vesper', fightPower: 1.2, allyStrike: 5 },
  vellum_canopy: { name: 'Vellum Canopy', wielder: 'vesper', fightPower: 1.1, allyCalm: 9, allyHeal: 7 },
  fountain_brass_handle: { name: 'Fountain-Brass Handle', wielder: 'vesper', fightPower: 1.0, allyStrike: 4, allyHeal: 12, allySp: 9 },
  // From Teasel's forge in Lasthome, made without ever seeing the umbrella.
  iron_shod_ferrule: { name: 'Iron-Shod Ferrule', wielder: 'vesper', fightPower: 1.15, allyStrike: 6 },
  // The Hushwood. The hero's: secrets, and Rummage's junk shop.
  // The Fallen Star grows: each chapter's smith can reforge it (see
  // src/data/fallenStar.js), so its name and FIGHT come from how far it's got.
  fallen_star: {
    get name() { return starForging().name; },
    get fightPower() { return starForging().fightPower; },
    ability: 'starfall',
  },
  sled_runner_sabre: { name: 'Sled-Runner Sabre', fightPower: 1.5, ability: 'lunge' },
  clock_hand_pike: { name: 'Clock-Hand Pike', fightPower: 1.35, ability: 'phase' },
  kettle_shield: { name: 'Kettle Shield', fightPower: 1.25, ability: 'block' },
  // The Old Drains: the secret in the old city's drowned vault.
  tidemark: { name: 'Tidemark', fightPower: 1.55, ability: 'parry' },
  // The Lantern Marsh: the secret in the old city's tollhouse, off the dark spur.
  reedcutter: { name: 'Reedcutter', fightPower: 1.6, ability: 'lunge' },
  // The Dead City's two secrets: the Reading Room, and the Sculptor's Yard.
  bookmark: { name: 'Bookmark', fightPower: 1.7, ability: 'phase' },
  sculptors_mallet: { name: "Sculptor's Mallet", fightPower: 1.75, ability: 'quake' },
  // Bramble's hatchets (fightPower scales his FIGHT; the rest his spells).
  grandads_hatchet: { name: "Grandad's Hatchet", wielder: 'bramble', fightPower: 1, allyStrike: 3 },
  mas_felling_axe: { name: "Ma's Felling Axe", wielder: 'bramble', fightPower: 1.25, allyStrike: 6, sneak: 0.25 },
  twin_hatchets: { name: 'Twin Hatchets', wielder: 'bramble', fightPower: 1.15, allyStrike: 8, sneak: 0.5 },
  splitting_maul: { name: 'Splitting Maul', wielder: 'bramble', fightPower: 1.35, allyStrike: 4, shorten: 0.1, allyCalm: -2 },
  heartwood_axe: { name: 'Heartwood Axe', wielder: 'bramble', fightPower: 1.4, allyStrike: 7, allyCalm: 3 },
  // Chapter 4, under the fields: each beats the best of chapter 3 in its
  // role, and they climb through the chapter (Sunnyside the smallest step,
  // the Deep the biggest).
  hayfork: { name: 'Hayfork', fightPower: 1.8, ability: 'lunge' },
  quartz_edge: { name: 'Quartz Edge', fightPower: 1.9, ability: 'phase' },
  miners_pick: { name: "Miner's Pick", fightPower: 1.95, ability: 'quake' },
  ferry_pole: { name: 'Ferry Pole', fightPower: 1.55, ability: 'block' },
  deepglass_blade: { name: 'Deepglass Blade', fightPower: 2.25, ability: 'parry' },
  // (draft, 27 Nov 2026) A secret, chapter 4: on the shelf up the Way Up (deep_way_up). Chapter 4's only SHOOT weapon:
  // over chapter 3's Pinewood Bow (1.0), under every other chapter 4 weapon and chapter 5's Brine Harpoon (2.25).
  dripstone_sling: { name: 'Dripstone Sling', fightPower: 1.6, ability: 'shoot' },
  // Ves's, chapter 4: a ferrule from the fields, a canopy of prisms, a
  // handle riveted in the Diggings, and a canopy of glowing caps from the Deep.
  // In the order you find them, each FIGHTs at least as well as the one
  // before (the ferrule only just beats chapter 3's Forum-Bronze); the
  // canopies trade STRIKE for CALM and HEAL, the handle is the best striker.
  daisy_ferrule: { name: 'Daisy Ferrule', wielder: 'vesper', fightPower: 1.2, allyStrike: 5 },
  prism_canopy: { name: 'Prism Canopy', wielder: 'vesper', fightPower: 1.05, allyCalm: 11, allyHeal: 8, grazeSp: 0.2 },
  rivet_handle: { name: 'Rivet Handle', wielder: 'vesper', fightPower: 1.25, allyStrike: 8, allySp: 4 },
  glowcap_canopy: { name: 'Glowcap Canopy', wielder: 'vesper', fightPower: 1.05, allyHeal: 15, allySp: 12, regen: 3 },
  // Chapter 5, the drowned coast: each beats the best of chapter 4 in its
  // role (lunge 1.8, shoot 1.0, quake 1.95, channel 0.9, parry 2.25). The
  // Stormglass Blade is the best weapon that isn't the Fallen Star (2.7 once
  // Orla has reforged it).
  // Mrs Wrasse's Chandlery, Saltcombe.
  driftwood_cutlass: { name: 'Driftwood Cutlass', fightPower: 2.1, ability: 'lunge' },
  // The cliff cave's fishers' chest (sunny_cliff_cave), on the way down: the first find of the
  // chapter on the coast. Over chapter 4's best lunge (1.8), under the chandlery's cutlass.
  gaff_hook: { name: 'Gaff Hook', fightPower: 1.95, ability: 'lunge' },
  // Over the cutlass it's sold beside, and a notch over the free Whaler's Harpoon under the market's
  // boards (2.2), so it's still worth the money once you've found that (raised 22 Nov 2026, it was
  // 1.95 at 960 G). Under the Wreck Yard's Anchor Maul (2.3) and the Fallen Star at +2 (2.35).
  brine_harpoon: { name: 'Brine Harpoon', fightPower: 2.25, ability: 'shoot' },
  // The smugglers' hole under the Saltcombe market's boards (secret_saltcombe_under): free, over the
  // chandlery's cutlass (2.1) and just under its harpoon (2.25), under the Wreck Yard's Anchor Maul
  // (2.3) and the Fallen Star at +2 (2.35). A shooter's harpoon for nothing, if you look.
  whalers_harpoon: { name: "Whaler's Harpoon", fightPower: 2.2, ability: 'shoot' },
  // The Wreck Yard's chest.
  anchor_maul: { name: 'Anchor Maul', fightPower: 2.3, ability: 'quake' },
  // A chest in the Soundings.
  // Raised 15 Nov 2026 (it was 1.1, far behind the chapter's other ability weapons): level with
  // the Gaff Hook (the Brine Harpoon was 1.95 then), so CHANNEL costs a little FIGHT, not most of it.
  glass_float_staff: { name: 'Glass-Float Staff', fightPower: 1.9, ability: 'channel' },
  // The Fair Return's captain, talked down or beaten (the cabin scenes `captain_spared` and `captain_beaten`
  // give it, with his greatcoat): the best lunge of the chapter. Over the chandlery's cutlass (2.1) and the
  // Anchor Maul (2.3), under the Stormglass Blade (2.55) and the Fallen Star once Orla has reforged it (2.7).
  captains_cutlass: { name: "Captain's Cutlass", fightPower: 2.45, ability: 'lunge' },
  // Dropped by Corrie, the Tidecaller.
  stormglass_blade: { name: 'Stormglass Blade', fightPower: 2.55, ability: 'parry' },
  // Ves's, chapter 5: a sailcloth canopy that heals, and the storm umbrella
  // that hits hardest and holds the wind (`gust`: SHELTER slows bullets longer).
  sailcloth_umbrella: { name: 'Sailcloth Brolly', wielder: 'vesper', fightPower: 1.15, allyHeal: 18, allySp: 14, regen: 4 },
  storm_umbrella: { name: 'Storm Umbrella', wielder: 'vesper', fightPower: 1.35, allyStrike: 14, gust: 3 },
  // Madam Fairweather's, for Ves (figurehead_beaten and figurehead_spared): over the Storm Umbrella, under Bramble's Keeper's Hatchet (draft).
  fairweather_parasol: { name: 'Fair-Weather Parasol', wielder: 'vesper', fightPower: 1.4, allyCalm: 16, allyHeal: 14, grazeSp: 0.35 },
  // Bramble's first full set (the boat axe from the chandlery, the cleaver from Orla).
  // Kept at 1.45 and 1.55 (just over his chapter 4 best, 1.4, with more STRIKE):
  // the hero's sword doesn't grow until Orla reforges it, so a bigger axe would
  // out-hit it at Saltcombe when the hero has no chapter 5 FIGHT skills (his
  // FIGHT stops growing with levels past LV 37 in chapter 5: memberGrowth in
  // party.js; see "Chapter 5 balance pass" in the builders guide).
  boat_axe: { name: 'Boat Axe', wielder: 'bramble', fightPower: 1.45, allyStrike: 10, allyCalm: 3 },
  ships_cleaver: { name: "Ship's Cleaver", wielder: 'bramble', fightPower: 1.55, allyStrike: 12, sneak: 0.6, shorten: 0.15 },
  // Chapter 5, more for the two of them (each beats chapter 4's best in its role; Ves's stay
  // under Bramble's axes, 1.45 and up).
  // Ves: whalebone ribs from the Wrack Shore's hulk (a harder hitter than the Rivet Handle, less
  // calming), a canopy from the chandlery that calms and grazes, and the best of her healers,
  // from the Last Light's den.
  whalebone_ribs: { name: 'Whalebone Ribs', wielder: 'vesper', fightPower: 1.25, allyStrike: 10, allyCalm: -4 },
  spindrift_canopy: { name: 'Spindrift Canopy', wielder: 'vesper', fightPower: 1.1, allyCalm: 14, allyHeal: 10, grazeSp: 0.25 },
  lampwick_handle: { name: 'Lamp-Wick Handle', wielder: 'vesper', fightPower: 1.3, allyHeal: 22, allySp: 17, regen: 5 },
  // Bramble: a sneaky hatchet from the bosun's pocket in the Wreck Yard, a maul that cuts attacks
  // short, and the best axe he finds, on top of the Needle (just over the Ship's Cleaver).
  marlinspike_hatchet: { name: 'Marlinspike Hatchet', wielder: 'bramble', fightPower: 1.4, allyStrike: 9, sneak: 0.8 },
  capstan_maul: { name: 'Capstan Maul', wielder: 'bramble', fightPower: 1.4, allyStrike: 6, shorten: 0.3, allyCalm: -3 },
  keepers_hatchet: { name: "Keeper's Hatchet", wielder: 'bramble', fightPower: 1.6, allyStrike: 13, allyCalm: 4, sneak: 0.4 },
  // Chapter 6, the ash plains (draft): each beats chapter 5's best in its role (lunge 2.45, shoot 2.25,
  // quake 2.3, channel 1.9, parry 2.55), all under the Fallen Star at +4 (3.1). Sold at the Ash Road stall
  // (ash_road_stall in shops.js).
  cinder_lance: { name: 'Cinder Lance', fightPower: 2.65, ability: 'lunge' },
  ashwood_longbow: { name: 'Ashwood Longbow', fightPower: 2.5, ability: 'shoot' },
  milepost_maul: { name: 'Milepost Maul', fightPower: 2.6, ability: 'quake' },
  emberwick_staff: { name: 'Ember-Wick Staff', fightPower: 2.2, ability: 'channel' },
  cindersteel_blade: { name: 'Cindersteel Blade', fightPower: 2.8, ability: 'parry' },
  // Ves, chapter 6 (draft): over chapter 5's best (1.35), under Bramble's axes below (1.7 and up).
  lampblack_ferrule: { name: 'Lampblack Ferrule', wielder: 'vesper', fightPower: 1.5, allyStrike: 17, gust: 4 },
  hearthstone_crook: { name: 'Hearthstone Crook', wielder: 'vesper', fightPower: 1.35, allyHeal: 27, allySp: 21, regen: 6 },
  ashfall_canopy: { name: 'Ashfall Canopy', wielder: 'vesper', fightPower: 1.3, allyCalm: 17, allyHeal: 12, grazeSp: 0.3 },
  // Bramble, chapter 6 (draft): over his chapter 5 best (1.6).
  roadwardens_axe: { name: "Roadwarden's Axe", wielder: 'bramble', fightPower: 1.75, allyStrike: 16, allyCalm: 4, sneak: 0.4 },
  charcoal_maul: { name: "Charcoal-Burner's Maul", wielder: 'bramble', fightPower: 1.7, allyStrike: 9, shorten: 0.35, allyCalm: -3 },
  // Chapter 6's hidden places (draft, 23 Nov 2026; notes/docs/secrets-ch6-2026-11-23.md). Each was left for whoever
  // came next, and none is sold. The knight's, in the goat's larder up the crag: a notch over the Cinder Lance (2.65),
  // under the Cindersteel Blade (2.8) and the Fallen Star +4 (3.1).
  knights_lance: { name: "Knight's Lance", fightPower: 2.75, ability: 'lunge' },
  // Old Brush's, in the sweep's house off the Swept Street: over the Lampblack Ferrule (1.5), under Bramble's axes (1.7 and up).
  sweeps_brolly: { name: "Sweep's Brolly", wielder: 'vesper', fightPower: 1.6, allyStrike: 17, gust: 5 },
  // The press house's, in the cider cellar under the Black Orchard: over the Roadwarden's Axe (1.75).
  orchard_billhook: { name: 'Orchard Billhook', wielder: 'bramble', fightPower: 1.85, allyStrike: 17, allyCalm: 3, sneak: 0.5 },
  // (draft, 27 Nov 2026) Hettie's Forge in Hearth (hearth_smithy in shops.js): her own work, a half notch over the
  // Ash Road stall in the same town and under the Watch Stores further on.
  forge_sledge: { name: 'Forge Sledge', fightPower: 2.64, ability: 'quake' },
  banked_fire_blade: { name: 'Banked-Fire Blade', fightPower: 2.84, ability: 'parry' },
  iron_ribbed_umbrella: { name: 'Iron-Ribbed Umbrella', wielder: 'vesper', fightPower: 1.54, allyStrike: 17, gust: 5 },
  forge_hatchet: { name: 'Forge Hatchet', wielder: 'bramble', fightPower: 1.82, allyStrike: 16, allyCalm: 4, sneak: 0.45 },
  // (draft, 24 Nov 2026) The Watch Stores on the High Downs (watch_stores in shops.js): a notch over the Ash Road
  // stall in every role, all under the Fallen Star +4 (3.1); Ves under Bramble, Bramble under the hero.
  beacon_pike: { name: 'Beacon Pike', fightPower: 2.72, ability: 'lunge' },
  downland_bow: { name: 'Downland Bow', fightPower: 2.58, ability: 'shoot' },
  sarsen_maul: { name: 'Sarsen Maul', fightPower: 2.68, ability: 'quake' },
  wardens_staff: { name: "Warden's Staff", fightPower: 2.28, ability: 'channel' },
  flint_edge: { name: 'Flint-Edge Blade', fightPower: 2.88, ability: 'parry' },
  lookout_gamp: { name: "Lookout's Gamp", wielder: 'vesper', fightPower: 1.58, allyStrike: 18, gust: 5 },
  hurdle_axe: { name: "Hurdle-Maker's Axe", wielder: 'bramble', fightPower: 1.95, allyStrike: 17, allyCalm: 4, sneak: 0.45 },
  // The shepherd's, in his winter store under the long barrow (secret_long_barrow): a notch over the Beacon Pike.
  shepherds_spear: { name: "Shepherd's Spear", fightPower: 2.84, ability: 'lunge' },
  // (draft, 24 Nov 2026) The lock-keeper's, in the eel house under the Ashwater's lock cottage: a notch over the
  // Sweep's Brolly (1.6), still under Bramble's axes (1.75 and up).
  lockkeepers_brolly: { name: "Lockkeeper's Brolly", wielder: 'vesper', fightPower: 1.65, allyStrike: 17, allyHeal: 12, gust: 5 },
  // (draft, 24 Nov 2026) The Kilnworks' last firing (secret kw_last_firing): a notch over the Orchard Billhook (1.85).
  saggar_maul: { name: 'Saggar Maul', wielder: 'bramble', fightPower: 2.05, allyStrike: 15, shorten: 0.3, allyCalm: -2 },
  // (draft, 24 Nov 2026) The potters' first kiln (secret sr_first_kiln, off the Slag Rivers' toad flats): a notch over the
  // Saggar Maul (1.95). Mother Ochre's stall (job 21) should keep Bramble's best at or under about 2.0.
  ochre_cleaver: { name: 'Ochre Cleaver', wielder: 'bramble', fightPower: 2.1, allyStrike: 18, allyCalm: 3 },
  // (draft, 28 Nov 2026) The later shops, each a step over the ones before it on the way (notes/docs/ch6-shops-enemies-2026-11-28.md).
  // Mother Lugg's at the Ferry Steps (lugg_ferry): over Hettie's and the Ash Road stall, under the Watch Stores.
  mooring_hook: { name: 'Mooring Hook', fightPower: 2.69, ability: 'lunge' },
  ferry_brolly: { name: 'Ferry Brolly', wielder: 'vesper', fightPower: 1.38, allyHeal: 28, allySp: 22, regen: 6 },
  steering_oar: { name: 'Steering Oar', wielder: 'bramble', fightPower: 1.86, allyStrike: 12, shorten: 0.38, allyCalm: -2 },
  // Pim's in the ember lands (pims_stall): over the Watch Stores.
  ember_bent_bow: { name: 'Ember-Bent Bow', fightPower: 2.66, ability: 'shoot' },
  glass_sand_staff: { name: 'Glass-Sand Staff', fightPower: 2.36, ability: 'channel' },
  sunshade_canopy: { name: 'Sunshade Canopy', wielder: 'vesper', fightPower: 1.42, allyCalm: 19, allyHeal: 13, grazeSp: 0.35 },
  sun_scoured_axe: { name: 'Sun-Scoured Axe', wielder: 'bramble', fightPower: 1.99, allyStrike: 18, allyCalm: 4, sneak: 0.45 },
  // Mother Ochre's in Slagside (ochre_stall): the chapter's last shop, its best; still under the Fallen Star +4 (3.1),
  // and Bramble's under the two secrets near it (the Saggar Maul 2.05, the Ochre Cleaver 2.1).
  salt_glaze_sabre: { name: 'Salt-Glaze Sabre', fightPower: 2.94, ability: 'parry' },
  kiln_pestle: { name: 'Kiln Pestle', fightPower: 2.76, ability: 'quake' },
  glazed_rib_umbrella: { name: 'Glazed-Rib Umbrella', wielder: 'vesper', fightPower: 1.68, allyStrike: 18, gust: 6 },
  wedging_mallet: { name: 'Wedging Mallet', wielder: 'bramble', fightPower: 2.04, allyStrike: 16, shorten: 0.38, allyCalm: -2 },
  // (draft, 7 Dec 2026) `team` (TEAM, equipment.js teamBonus): every team-up hits that much harder. The Mochi Mallet (pounded
  // by two) trades a little FIGHT for it, still over chapter 6's quake 2.76.
  // Chapter 7, act one: Petalford's shops (petalford_store and petalford_umbrellas in shops.js). Each beats
  // chapter 6's best in its role (parry 2.94, lunge 2.84, quake 2.76, shoot 2.66, channel 2.36), all under the Fallen
  // Star +4 (3.1). Ves's umbrellas (best 1.68, the healer 1.38, the calmer 1.42) stay under Bramble's axes (best 2.1).
  valley_steel_blade: { name: 'Valley-Steel Blade', fightPower: 3.0, ability: 'parry' },
  bamboo_pike: { name: 'Bamboo Pike', fightPower: 2.9, ability: 'lunge' },
  mochi_mallet: { name: 'Mochi Mallet', fightPower: 2.78, ability: 'quake', team: 0.15 },
  cherrywood_bow: { name: 'Cherrywood Bow', fightPower: 2.74, ability: 'shoot' },
  river_willow_staff: { name: 'River-Willow Staff', fightPower: 2.44, ability: 'channel' },
  lacquer_rib_umbrella: { name: 'Lacquer-Rib Umbrella', wielder: 'vesper', fightPower: 1.72, allyStrike: 19, gust: 6, team: 0.08 },
  blossom_print_parasol: { name: 'Blossom-Print Parasol', wielder: 'vesper', fightPower: 1.5, allyCalm: 20, allyHeal: 14, grazeSp: 0.35 },
  bamboo_rib_brolly: { name: 'Bamboo-Rib Brolly', wielder: 'vesper', fightPower: 1.42, allyHeal: 29, allySp: 23, regen: 6, team: 0.06 },
  bamboo_cutters_hatchet: { name: "Bamboo-Cutter's Hatchet", wielder: 'bramble', fightPower: 2.1, allyStrike: 18, allyCalm: 4, sneak: 0.45, team: 0.08 },
  bridge_menders_maul: { name: "Bridge-Mender's Maul", wielder: 'bramble', fightPower: 2.06, team: 0.12, allyStrike: 13, shorten: 0.4, allyCalm: -2 },
  // (draft, 8 Dec 2026) Gear for the Petal Road's three small shops (shops.js: petal_road_tea, tea_house_stilts,
  // temple_stall). Power climbs with the road: the lone tea house a notch under Petalford's, Osier's between, the
  // temple stall (before the Gate Twins) a notch over. Each trades a stat for another; all under the Fallen Star +4 (3.1).
  matcha_whisk_staff: { name: 'Matcha-Whisk Staff', fightPower: 2.4, ability: 'channel' },
  tea_stained_umbrella: { name: 'Tea-Stained Umbrella', wielder: 'vesper', fightPower: 1.55, allyHeal: 21, allySp: 15, regen: 4 },
  heron_quill_bow: { name: 'Heron-Quill Bow', fightPower: 2.7, ability: 'shoot' },
  pilgrims_staff: { name: "Pilgrim's Staff", fightPower: 2.52, ability: 'channel', team: 0.06 },
  shrine_gate_parasol: { name: 'Shrine-Gate Parasol', wielder: 'vesper', fightPower: 1.55, allyCalm: 23, allyHeal: 15, allySp: 8 },
  temple_wood_hatchet: { name: 'Temple-Wood Hatchet', wielder: 'bramble', fightPower: 2.14, allyStrike: 19, allyCalm: 5, sneak: 0.4 },
  // (draft, 11 Dec 2026) The Screen Tiger's, given after its fight, beaten or spared (sh_tiger_beaten, sh_tiger_spared):
  // an umbrella of the screen's spare gold paper. A notch over the umbrella-makers' best (Lacquer-Rib, 1.72), under
  // Bramble's act-one axe (Temple-Wood Hatchet, 2.14). It calms, and builds a little SP on a graze (never heals on one).
  gold_leaf_canopy: { name: 'Gold-Leaf Canopy', wielder: 'vesper', fightPower: 1.75, allyCalm: 21, grazeSp: 0.2 },
  // (draft, 12 Dec 2026) Dibs's, for beating him in heat 3 of the lock race (the Moat, mt_4): a side-grade for Bramble,
  // a notch under the act's axe (Temple-Wood Hatchet, 2.14), over chapter 6's best axe; its perk is a harder sneak hit.
  dibs_lucky_oar: { name: "Dibs's Lucky Oar", wielder: 'bramble', fightPower: 2.11, allyStrike: 19, allyCalm: 3, sneak: 0.6, team: 0.08 },
  // (draft, 12 Dec 2026) Chapter 7, act two: Grandfather Billet's forge in Whitewall (ww_billet in shops.js). Each beats act
  // one's best in its role (parry 3.0, lunge 2.9; axes 2.14; umbrellas 1.75) and stays under the Fallen Star +4 (3.1) until
  // his own reforge in act three. Order holds: hero over Bramble over Ves. Ves's two are her old frames with his new steel
  // ferrules: a striker over the Gold-Leaf Canopy (1.75), and a healer over the Tea-Stained Umbrella (1.55).
  folded_steel_blade: { name: 'Folded-Steel Blade', fightPower: 3.08, ability: 'parry' },
  canal_glaive: { name: 'Canal Glaive', fightPower: 2.98, ability: 'lunge' },
  bearded_axe: { name: 'Bearded Axe', wielder: 'bramble', fightPower: 2.2, allyStrike: 20, allyCalm: 4, sneak: 0.45, team: 0.08 },
  square_head_maul: { name: 'Square-Head Maul', wielder: 'bramble', fightPower: 2.17, team: 0.12, allyStrike: 14, shorten: 0.42, allyCalm: -2 },
  steel_ferrule_umbrella: { name: 'Steel-Ferrule Umbrella', wielder: 'vesper', fightPower: 1.8, allyStrike: 20, gust: 6, team: 0.08 },
  plum_shade_parasol: { name: 'Plum-Shade Parasol', wielder: 'vesper', fightPower: 1.62, allyHeal: 31, allySp: 24, regen: 7 },
  // (draft, 14 Dec 2026) The festival's prize booth (fn_prizes, fn_10), for Blossom Tokens: a notch over Billet's best
  // for Bramble (2.2) and Ves (1.8). The hero's best stays Billet's blade; nothing beats the Fallen Star.
  fireworks_parasol: { name: 'Fireworks Parasol', wielder: 'vesper', fightPower: 1.84, allyStrike: 21, gust: 7, team: 0.08 },
  prize_hatchet: { name: 'Prize Hatchet', wielder: 'bramble', fightPower: 2.24, allyStrike: 21, allyCalm: 4, sneak: 0.45, team: 0.08 },
};
