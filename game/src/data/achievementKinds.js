// What some achievements count, worked out from the game itself so the lists never go stale (draft, 15 Dec 2026).
// src/state/achievements.js loads this lazily (it pulls in every room and scene).
//
//   MEETABLE        every monster you can actually run into: placed in a room (`npcs`), started by a scene's
//                   `battle` step, or a boss. Monsters drawn but never placed (replaced in a redesign) don't count.
//   SPARE_KINDS[n]  the kinds of monster in chapter n you can spare: meetable, placed in a room, not a boss, and
//                   not one that can't be spared (`noMercy`).
//   SECRET_ROOMS    every secret room: an id ending _s1, _s2... (Cat's Hollow tw_s1) or with "secret" in it
//                   (secret_gull_hoard...), that some door leads to.
import { ENEMIES } from './enemies/index.js';
import { JOURNAL_PAGES } from './journal.js';
import { ROOMS } from './rooms/index.js';
import { SCENES } from './scenes/index.js';

// Which chapter each journal area belongs to.
const AREA_CHAPTER = {
  ruins: 1,
  stair: 2, vigil: 2,
  pinefall: 3, hushwood: 3, hollin: 3, drains: 3, marsh: 3, valley: 3,
  sunnyside: 4, glimmer: 4, diggings: 4, stillwater: 4, deep: 4, belowtown: 4,
  gullrest: 5, wrack: 5, lanes: 5, wreck: 5, ghostship: 5, soundings: 5, merrow: 5, isles: 5, reach: 5, lastlight: 5,
  ashroad: 6, ashwoods: 6, kilnworks: 6, cinderford: 6, ashwater: 6, downs: 6, flintpits: 6, slag: 6, hills: 6, embers: 6,
  petalroad: 7, paddysteps: 7, ferryriver: 7, templegate: 7, templewoods: 7, screenhall: 7, riverroad: 7, moat: 7,
  moatcellars: 7, whitewall: 7, festival: 7, castlewalls: 7, seameadows: 7,
};
// Chapter 5's Sunnyside monsters share chapter 4's area: these three are chapter 5's.
const CHAPTER_BY_ID = { seed_sheep: 5, capbee: 5, clover_snail: 5 };

const placed = new Set();
for (const room of Object.values(ROOMS)) {
  for (const npc of room?.npcs ?? []) {
    if (npc.enemy) placed.add(npc.enemy);
    for (const e of npc.enemies ?? npc.party ?? []) placed.add(typeof e === 'string' ? e : e?.enemy ?? e?.id);
  }
}
const fought = new Set();
const walk = (steps) => {
  for (const step of steps ?? []) {
    if (step?.do === 'battle') { if (step.enemy) fought.add(step.enemy); for (const e of step.enemies ?? []) fought.add(typeof e === 'string' ? e : e?.enemy ?? e?.id); }
    walk(step?.then);
    for (const option of step?.options ?? []) walk(option?.then);
  }
};
for (const scene of Object.values(SCENES)) walk(scene?.steps);

const asJournal = (id) => ENEMIES[id]?.journalAs ?? id;
const placedPages = new Set([...placed].map(asJournal));
const foughtPages = new Set([...fought].map(asJournal));

export const MEETABLE = JOURNAL_PAGES.map((page) => page.id)
  .filter((id) => placedPages.has(id) || foughtPages.has(id) || ENEMIES[id]?.boss);

export const SPARE_KINDS = {};
for (const page of JOURNAL_PAGES) {
  const data = ENEMIES[page.id];
  const chapter = CHAPTER_BY_ID[page.id] ?? AREA_CHAPTER[page.area];
  if (!chapter || !data || data.boss || data.noMercy || !placedPages.has(page.id)) continue;
  (SPARE_KINDS[chapter] ??= []).push(page.id);
}

// A secret room: _s1, _s2... on the end, or "secret" in its id; and some other room must have a door to it (so a
// room that was cut or is only a test never counts).
const doorTargets = new Set(Object.values(ROOMS).flatMap((room) => (room?.doors ?? []).map((door) => door.to)));
export const SECRET_ROOMS = Object.keys(ROOMS).filter((id) => (/_s\d+$/.test(id) || /secret/.test(id)) && doorTargets.has(id));
