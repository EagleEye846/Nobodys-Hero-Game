import { ENEMIES } from './enemies/index.js';
import { HERO_STATE } from '../characters/heroState.js';
import { WORLD_STATE } from '../state/saveGame.js';

// The MONSTER JOURNAL's contents and bookkeeping. The pages are in the order
// you meet the monsters (chapter by chapter), each with the area it's mostly
// found in (an id in src/data/areas.js). The words on each page are in
// text/journal.txt; everything else on it comes from the enemy's own data.
export const JOURNAL_ORDER = [
  ['ruins', ['bunny', 'dummy', 'waxling', 'moth', 'columneon', 'duskling', 'taper']],
  ['stair', ['step', 'chough', 'craghorn']],
  ['vigil', ['frostbite', 'glintling', 'iceStep', 'ice_moth', 'rimewing', 'ringer', 'stone_golem', 'great_bat', 'usurper']],
  ['pinefall', ['sapling', 'russet', 'burrhog', 'tatterwight']],
  ['hushwood', ['knotling', 'puffcap', 'gloamworm']],
  ['hollin', ['grist', 'hob', 'hayward']],
  ['drains', ['siltling', 'slipjack', 'clinker']],
  ['marsh', ['bog_toad', 'reed_stalker', 'wisp']],
  ['valley', ['cairn_hound', 'lamp_mite', 'heralds_echo', 'warden', 'the_hush', 'tally']],
  ['sunnyside', ['bunting', 'dandylion', 'haybob']],
  ['glimmer', ['gleamsnail', 'prismoth', 'quartzling']],
  // The Pale Olm (id `pudding`) waits at the foot of Seam Nine, in the Diggings.
  ['diggings', ['drillbug', 'magpiemole', 'slagling', 'pudding']],
  ['stillwater', ['blindfish', 'fiddler', 'olm']],
  ['deep', ['gnawer', 'murk']],
  ['belowtown', ['rumbold']],
  // Chapter 5 starts back in Sunnyside: its own row (Sunnyside's key is
  // chapter 4's), shown under the same area name (ROW_AREA below).
  ['sunnyside_again', ['seed_sheep', 'capbee', 'clover_snail']],
  // The cliff cave's two (met on the way down from the Sea View), then Gullrest's.
  ['gullrest', ['barnacle_bat', 'whelkling', 'gullion', 'dunlin_dancer', 'sandcastle']],
  ['wrack', ['shellac', 'moonjelly', 'limpet_knight', 'pinwheel', 'dowager_crab']],
  ['lanes', ['wrackeel', 'net_wraith', 'bellbuoy']],
  ['wreck', ['old_diver', 'salt_shade']],
  // The brig Fair Return, lying on the Wreck Yard's bar (area `ghostship`).
  ['ghostship', ['ghost_deckhand', 'powder_monkey', 'captain_tarry', 'fairweather']],
  // The Soundings' own monsters (a sea cave of tides and echoes; moonjelly, wrackeel, net_wraith and kelpie_foal turn up there too).
  ['soundings', ['echo_shrimp', 'plumb_lead', 'blind_crab', 'tidewight']],
  ['merrow', ['old_gulper']],
  ['isles', ['kelpie_foal']],
  ['reach', ['storm_imp']],
  ['lastlight', ['corrie']],
  // Chapter 6.
  // (draft) The Heath Hart replaced the Lum (22 November 2026); the Lum is retired.
  // (draft) The heath's own four (furzepig to kindle_beetle) after the Ash Road's.
  ['ashroad', ['ashling', 'soot_gull', 'charcur', 'milestone', 'furzepig', 'cinder_adder', 'peatstack', 'kindle_beetle', 'heath_hart']],
  // (draft) The buried woods and fields: its midboss (the woods' own monsters go in front of it).
  ['ashwoods', ['barrow_tortoise']],
  // (draft, 24 Nov 2026) The Kilnworks' own two.
  ['kilnworks', ['brickbat', 'wobblepot']],
  // (draft, 25 Nov 2026) Cinderford: its own two, and Old No. 2.
  ['cinderford', ['ration_rat', 'bell_moth', 'cinderford_engine']],
  // (draft) The ember lands and the cave: chapter 6's main boss (the area's own monsters go in front of it).
  // (draft, 29 Nov 2026) The Glass Hollow's four (tektite, cullet, fulgurite, glasswing) among them (the hollow is off the ember lands).
  ['embers', ['scorched_ashling', 'scorched_cinder_adder', 'scorched_peatstack', 'scorched_furzepig', 'scorched_soot_gull', 'scorched_charcur', 'scorched_kindle_beetle', 'tektite', 'cullet', 'fulgurite', 'glasswing', 'cinderwyrm']],
  // (draft, 24 Nov 2026) The Ashwater, the grey river under the camps.
  ['ashwater', ['slurry_pike', 'smut_otter']],
  // (draft, 24 Nov 2026) The High Downs: its own two, and the Long Mare.
  ['downs', ['gustling', 'pugil_hare', 'long_mare']],
  // (draft, 24 Nov 2026) The Flint Pits.
  ['flintpits', ['knapper', 'fug']],
  // (draft, 24 Nov 2026) The Slag Rivers: its own two, and Shellback (the optional midboss in the hermit's pool).
  ['slag', ['clinker_toad', 'slagheap', 'shellback']],
  // (draft, 25 Nov 2026) The Breathing Hills' own two.
  ['hills', ['puffscale', 'tinderwolf']],
  // Chapter 7. (draft, 5 Dec 2026) The Petal Road: Ves's rival first, then the road's own two.
  // (draft, 7 Dec 2026) The Paddy Steps: its own new one (Old Brolly's second bout counts under the Petal Road's page).
  // (draft, 6 Dec 2026) The River and the Ferry (the area id the rooms use: see notes/docs/ch7-river-ferry-build-2026-12-06.md).
  // (draft, 6 Dec 2026) The Temple Gate: its two stone guardians, a page each.
  // (draft, 8 Dec 2026) The Temple Woods: its three own monsters (the Knocker and the Clatterclogs show under their first pages).
  // (draft, 11 Dec 2026) The Screen Hall: the painted tiger.
  // (draft, 11 Dec 2026) The River Road (act two): its three own monsters. (13 Dec 2026: the Well Bucket in the
  // Ridge Tile's place.)
  // (draft, 12 Dec 2026) The Moat (act two): its five own monsters.
  // (draft, 15 Dec 2026) Festival Night: the shake's three (fn_29; they carry on into the castle walls).
  ['festival', ['grin_mask', 'dud_shell', 'spinning_top']],
];

// Bosses that leave nothing in battle but give something after it (in the
// scene that follows): their page shows it as the prize, once you have it.
// `gear` is an id in src/data/gear.js, `weapon` one in weapons.js, `armor` one in armor.js (draft).
export const JOURNAL_PRIZES = {
  rumbold: { gear: 'paper_crown' },
  dowager_crab: { gear: 'bathtub_bell' },
  old_gulper: { gear: 'gulper_tooth' },
  heath_hart: { gear: 'hart_tine' },
  // (draft, 25 Nov 2026) Old No. 2's nozzle, given by the scene after its fight.
  cinderford_engine: { gear: 'brass_nozzle' },
  // (draft, 24 Nov 2026) A lump of her chalk, given by the scene after her fight.
  long_mare: { gear: 'mare_chalk' },
  // (draft, 24 Nov 2026) A claw tip it moulted, given by the scene after its fight.
  shellback: { gear: 'shellback_claw' },
  // (draft, 6 Dec 2026) The Gate Twins' stone ball, given by the scene after their fight.
  gate_twin_loud: { gear: 'twins_stone_ball' },
  gate_twin_quiet: { armor: 'moss_mantle' },
  // (draft, 11 Dec 2026) The painter's red stamp, given by the scene after the Screen Tiger's fight.
  screen_tiger: { gear: 'painters_seal' },
  // (draft) The small scale from over its eye, given by dragon_beaten.
  cinderwyrm: { gear: 'wyrm_scale' },
  // (draft) Given by the scene after its fight, if it was spared (Hearth's pot garden wants it).
  barrow_tortoise: { gear: 'tortoise_seed' },
  corrie: { weapon: 'stormglass_blade' },
  captain_tarry: { weapon: 'captains_cutlass' },
};

// A row whose key isn't an area id: the area name its pages show.
const ROW_AREA = { sunnyside_again: 'sunnyside', embers: 'ashroad' };

// Which chapter each row of pages belongs to. Once you're past a chapter,
// all of its monsters count as met, so a save that skipped ahead (chapter
// select, or a save from before the journal) still has the earlier pages.
const AREA_CHAPTER = {
  ruins: 1, stair: 2, vigil: 2,
  pinefall: 3, hushwood: 3, hollin: 3, drains: 3, marsh: 3, valley: 3,
  sunnyside: 4, glimmer: 4, diggings: 4, stillwater: 4, deep: 4, belowtown: 4,
  sunnyside_again: 5, gullrest: 5, wrack: 5, lanes: 5, wreck: 5, ghostship: 5, merrow: 5, soundings: 5, isles: 5, reach: 5, lastlight: 5,
  ashroad: 6,
  ashwoods: 6,
  embers: 6,
  // (draft, 24 Nov 2026) The High Downs.
  downs: 6,
  // (draft, 24 Nov 2026) The Slag Rivers.
  slag_rivers: 6,
  // (draft, 25 Nov 2026) The Breathing Hills.
  hills: 6,
  // (draft, 5 Dec 2026) The Petal Road.
};
// The star guardians (Quire, the Pale Olm, Madam Fairweather) are secret: their
// pages only open once you've really met them, never just for being past
// their chapter.
const GUARDIANS = new Set(['tally', 'pudding', 'fairweather']);
export const PAST_CHAPTER = Object.fromEntries(JOURNAL_ORDER.flatMap(([area, ids]) => ids.map((id) => [id, AREA_CHAPTER[area]])).filter(([id, chapter]) => chapter && !GUARDIANS.has(id)));

// [{ id, area }] for every page, in order. Any enemy not listed above goes on
// the end, so a new one never goes missing.
export const JOURNAL_PAGES = (() => {
  const pages = JOURNAL_ORDER.flatMap(([area, ids]) => ids.filter((id) => ENEMIES[id]).map((id) => ({ id, area: ROW_AREA[area] ?? area })));
  const listed = new Set(pages.map((page) => page.id));
  for (const [id, data] of Object.entries(ENEMIES)) {
    // (draft, 7 Dec 2026) A rematch kept as its own fight (`journalAs`: Old Brolly's second bout) has no page of its own.
    if (data && !listed.has(id) && !data.journalAs) pages.push({ id, area: data.area ?? null });
  }
  return pages;
})();

// An enemy's id, from its data (what a battle is given).
export function enemyId(data) {
  if (data?.journalAs) return data.journalAs;
  return Object.keys(ENEMIES).find((id) => ENEMIES[id] === data) ?? Object.keys(ENEMIES).find((id) => ENEMIES[id]?.name === data?.name) ?? null;
}

// What the save remembers: HERO_STATE.journal[id] = { beaten, spared, loot }.
// Saves from before the journal have none, which starts it empty. A page
// opens once you've met the monster (a boss, once the fight is over).
function entry(id) {
  HERO_STATE.journal ??= {};
  return (HERO_STATE.journal[id] ??= { beaten: 0, spared: 0, loot: false });
}

export function journalEntry(id) {
  return HERO_STATE.journal?.[id] ?? null;
}

export function isMet(id) {
  return Boolean(HERO_STATE.journal?.[id]) || (PAST_CHAPTER[id] ?? Infinity) < (WORLD_STATE.chapter ?? 1);
}

// A battle starts: everyone but a boss is met.
export function noteMet(data) {
  const id = enemyId(data);
  if (id && !data.boss) entry(id);
}

// An enemy is beaten or spared, and `dropped` if it left something behind.
export function noteLeft(data, how, dropped) {
  const id = enemyId(data);
  if (!id) return;
  const page = entry(id);
  if (how === 'defeated') page.beaten++;
  else page.spared++;
  if (dropped) page.loot = true;
}
