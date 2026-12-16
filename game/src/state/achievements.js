// Achievements earned (draft, 15 Dec 2026): kept in the browser's storage on their own, apart from the save file,
// so they stay earned whichever save you play and after a new game (like Steam's). The list is in
// src/data/achievements.js.
//
// How the game tells this file things:
//   achievementEvent('spare')           something happened (counted; an achievement with { event, count } is
//                                       earned when the count reaches it)
//   achievementEvent('beat', 'taper')   an enemy beaten or spared (for { beat: [...] }); also 'spared:taper' /
//                                       'killed:taper' (for { spared } / { killed })
//   achievementChapter(5)               the end of chapter 5 played
//   tickAchievements(scene)             once a second from the game loop: rooms stood in, places reached, scenes seen
// Earning one plays the jingle and queues its card (src/ui/achievementPopup.js).

import { ACHIEVEMENTS, ACHIEVEMENT_BY_ID } from '../data/achievements.js';
import { WORLD_STATE } from './saveGame.js';
import { HERO_STATE } from '../characters/heroState.js';

const KEY = 'nobodys-hero-achievements-v1';
const store = load();
const listeners = [];

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (raw && typeof raw === 'object') return { earned: raw.earned ?? {}, counts: raw.counts ?? {}, beat: raw.beat ?? [], rooms: raw.rooms ?? [], benches: raw.benches ?? [] };
  } catch { /* a broken record starts again */ }
  return { earned: {}, counts: {}, beat: [], rooms: [], benches: [] };
}

function keep() {
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* storage full or off: still earned this session */ }
}

export function isEarned(id) {
  return Boolean(store.earned[id]);
}

export function earnedAt(id) {
  return store.earned[id] ?? null;
}

export function earnedCount() {
  return ACHIEVEMENTS.filter((a) => isEarned(a.id)).length;
}

// How far along a counted one is: { have, need }, or null for one that isn't counted.
export function achievementProgress(id) {
  const a = ACHIEVEMENT_BY_ID[id];
  if (a?.how?.event && (a.how.count ?? 1) > 1) return { have: Math.min(store.counts[a.how.event] ?? 0, a.how.count), need: a.how.count };
  if (a && beatList(a) && a.how.all) { const list = beatList(a); return { have: list.filter((e) => store.beat.includes(e)).length, need: list.length }; }
  if (a && wholeList(a)) { const p = wholeList(a); return { have: Math.min(p.have, p.need), need: p.need }; }
  if (a?.how?.savesAtOne) return { have: Math.min(mostSavesAtOne(), a.how.savesAtOne), need: a.how.savesAtOne };
  if (a?.id === 'bench_warmer' && benchTotal) return { have: Math.min(store.benches.length, benchTotal), need: benchTotal };
  return null;
}

// The popup listens here.
export function onAchievement(listener) {
  listeners.push(listener);
}

export function unlockAchievement(id, { quiet = false } = {}) {
  const a = ACHIEVEMENT_BY_ID[id];
  if (!a || isEarned(id)) return false;
  store.earned[id] = Date.now();
  keep();
  if (quiet) return true;
  for (const listener of listeners) listener(a);
  return true;
}

function checkCounts(event) {
  for (const a of ACHIEVEMENTS) {
    if (a.how?.event === event && (store.counts[event] ?? 0) >= (a.how.count ?? 1)) unlockAchievement(a.id);
  }
}

// The enemy list an achievement watches, as kept in store.beat: { beat } any way, { spared } only spared
// ('spared:id'), { killed } only beaten ('killed:id'). (draft, 15 Dec 2026)
function beatList(a) {
  if (a.how?.beat) return a.how.beat;
  if (a.how?.spared) return a.how.spared.map((e) => `spared:${e}`);
  if (a.how?.killed) return a.how.killed.map((e) => `killed:${e}`);
  return null;
}

function checkBeat() {
  for (const a of ACHIEVEMENTS) {
    const list = beatList(a);
    if (!list) continue;
    // (draft, 15 Dec 2026) `weapon`: only once you own it too (Constellation wants the Fallen Star).
    if (a.how.weapon && !(HERO_STATE.weapons ?? []).includes(a.how.weapon)) continue;
    if (a.how.all ? list.every((e) => store.beat.includes(e)) : list.some((e) => store.beat.includes(e))) unlockAchievement(a.id);
  }
}

export function achievementEvent(event, detail = null) {
  if (event === 'beat') {
    if (detail && !store.beat.includes(detail)) store.beat.push(detail);
    keep();
    checkBeat();
    return;
  }
  store.counts[event] = (store.counts[event] ?? 0) + 1;
  keep();
  checkCounts(event);
}

export function achievementChapter(chapter) {
  for (const a of ACHIEVEMENTS) if (a.how?.chapter === chapter) unlockAchievement(a.id);
  // (draft, 16 Dec 2026) The last chapter built, and not hit once all the way here.
  if (chapter >= LAST_CHAPTER && WORLD_STATE.fullTurkey === true) unlockAchievement('full_turkey');
}
const LAST_CHAPTER = 7;

// --- Saves at one save point (draft, 15 Dec 2026): { savesAtOne: 50 } wants 50 saves at the SAME save point. Each
// room has one save point at most, so they're counted by room: store.counts['saveAt:<room>'].
function mostSavesAtOne() {
  return Math.max(0, ...Object.entries(store.counts).filter(([k]) => k.startsWith('saveAt:')).map(([, n]) => n));
}

export function savedAt(room) {
  achievementEvent('save');
  const key = `saveAt:${room}`;
  store.counts[key] = (store.counts[key] ?? 0) + 1;
  keep();
  for (const a of ACHIEVEMENTS) if (a.how?.savesAtOne && store.counts[key] >= a.how.savesAtOne) unlockAchievement(a.id);
}

// --- Benches: every bench you can sit on (a prop with `breather`), counted from the rooms once. ---------------
let benchTotal = 0;
let benchKeys = null;
export function setBenchList(keys) {
  benchKeys = new Set(keys);
  benchTotal = benchKeys.size;
}

export function satOnBench(key) {
  if (!store.benches.includes(key)) store.benches.push(key);
  achievementEvent('bench');
  if (benchKeys && [...benchKeys].every((k) => store.benches.includes(k))) unlockAchievement('bench_warmer');
}

// --- Whole lists (draft, 15 Dec 2026): every kind of monster in a chapter spared ({ spareKinds: n }), every secret
// room found ({ secretRooms: true }), every monster you can meet in the journal ({ journal: true }). The lists come
// from src/data/achievementKinds.js, loaded once, late (it pulls in every room and scene).
let KINDS = null;
let isMetFn = null;
let pastChapter = null;
let starForgingFn = null;
Promise.all([import('../data/achievementKinds.js'), import('../data/journal.js'), import('../data/fallenStar.js')])
  .then(([kinds, journal, star]) => { KINDS = kinds; isMetFn = journal.isMet; pastChapter = journal.PAST_CHAPTER; starForgingFn = star.starForging; })
  .catch(() => { /* no lists: those few just never unlock this session */ });

function wholeList(a) {
  if (!KINDS) return null;
  const count = (list, has) => ({ have: list.filter(has).length, need: list.length });
  if (a.how?.spareKinds) return count(KINDS.SPARE_KINDS[a.how.spareKinds] ?? [], (id) => store.beat.includes(`spared:${id}`));
  if (a.how?.secretRooms) return count(KINDS.SECRET_ROOMS, (id) => store.rooms.includes(id));
  if (a.how?.journal && isMetFn) return count(KINDS.MEETABLE, (id) => isMetFn(id));
  return null;
}

// --- Catch-up (draft, 15 Dec 2026): achievements came in after most saves were made, so once a session, as soon
// as a save is being played, give everything the save already shows: chapters finished, every monster in the
// journal beaten or spared (and the win/spare counts from it), and the no-mercy bosses of chapters already
// behind you (they can only be beaten). Earned this way they go in quietly: no row of popups.
let caughtUp = false;
function catchUpFromSave() {
  if (caughtUp || !pastChapter) return;
  caughtUp = true;
  const chapter = WORLD_STATE.chapter ?? 1;
  for (const a of ACHIEVEMENTS) if (a.how?.chapter && a.how.chapter < chapter) unlockAchievement(a.id, { quiet: true });
  // A place of a chapter already behind you: you went through it.
  for (const a of ACHIEVEMENTS) if ((a.how?.area || a.how?.roomPrefix) && a.how.ch < chapter) unlockAchievement(a.id, { quiet: true });
  let wins = 0;
  let spares = 0;
  const add = (key) => { if (!store.beat.includes(key)) store.beat.push(key); };
  for (const [id, page] of Object.entries(HERO_STATE.journal ?? {})) {
    if (page?.beaten > 0) { add(id); add(`killed:${id}`); wins += page.beaten; }
    if (page?.spared > 0) { add(id); add(`spared:${id}`); wins += page.spared; spares += page.spared; }
  }
  for (const id of ['great_bat', 'usurper', 'warden', 'rumbold', 'corrie', 'cinderwyrm']) {
    if ((pastChapter[id] ?? Infinity) < chapter) { add(id); add(`killed:${id}`); }
  }
  store.counts.win = Math.max(store.counts.win ?? 0, wins);
  store.counts.spare = Math.max(store.counts.spare ?? 0, spares);
  keep();
  const quietly = () => {
    for (const a of ACHIEVEMENTS) {
      if (isEarned(a.id)) continue;
      const list = beatList(a);
      if (list && !(a.how.weapon && !(HERO_STATE.weapons ?? []).includes(a.how.weapon))
        && (a.how.all ? list.every((e) => store.beat.includes(e)) : list.some((e) => store.beat.includes(e)))) unlockAchievement(a.id, { quiet: true });
      else if (a.how?.event && (store.counts[a.how.event] ?? 0) >= (a.how.count ?? 1)) unlockAchievement(a.id, { quiet: true });
      else if (a.how?.level && (HERO_STATE.level ?? 1) >= a.how.level) unlockAchievement(a.id, { quiet: true });
      else if (a.how?.gold && (HERO_STATE.gold ?? 0) >= a.how.gold) unlockAchievement(a.id, { quiet: true });
      else if (a.how?.scene && (WORLD_STATE.seenScenes ?? []).includes(a.how.scene)) unlockAchievement(a.id, { quiet: true });
      else if (wholeList(a) && wholeList(a).have >= wholeList(a).need) unlockAchievement(a.id, { quiet: true });
    }
  };
  quietly();
}

// --- Once a second: rooms, scenes, rides. ------------------------------------------------------------------
let lastTick = 0;
export function tickAchievements(scene, now = performance.now()) {
  if (now - lastTick < 1000) return;
  lastTick = now;
  if (scene?.roomData?.id) catchUpFromSave();
  // An enemy-list one that also wants a weapon may be waiting on the weapon: look again.
  checkBeat();
  const room = scene?.roomData?.id;
  if (room && !store.rooms.includes(room)) {
    store.rooms.push(room);
    keep();
  }
  const seen = WORLD_STATE.seenScenes ?? [];
  for (const a of ACHIEVEMENTS) {
    if (isEarned(a.id)) continue;
    if (a.how?.room && store.rooms.includes(a.how.room)) unlockAchievement(a.id);
    // Places: standing in a room of that area, or whose id starts with roomPrefix.
    else if (a.how?.area && scene?.roomData?.area === a.how.area) unlockAchievement(a.id);
    else if (a.how?.roomPrefix && room?.startsWith(a.how.roomPrefix)) unlockAchievement(a.id);
    else if (a.how?.scene && seen.includes(a.how.scene)) unlockAchievement(a.id);
    else if (a.how?.level && (HERO_STATE.level ?? 1) >= a.how.level) unlockAchievement(a.id);
    else if (a.how?.gold && (HERO_STATE.gold ?? 0) >= a.how.gold) unlockAchievement(a.id);
    // `starName`: the Fallen Star reforged into the sword of that name (and you own it).
    else if (a.how?.starName && starForgingFn && (HERO_STATE.weapons ?? []).includes('fallen_star') && starForgingFn()?.name === a.how.starName) unlockAchievement(a.id);
    else if (KINDS && wholeList(a) && wholeList(a).have >= wholeList(a).need) unlockAchievement(a.id);
  }
  if (scene?.ride && !isEarned('gone_with_the_wind')) achievementEvent('geyserRide');
  if (scene?.hookLines?.riding && !isEarned('hung_out_to_dry')) achievementEvent('lineRide');
}

// For tools/: wipe the lot.
export function resetAchievements() {
  store.earned = {};
  store.counts = {};
  store.beat = [];
  store.rooms = [];
  store.benches = [];
  keep();
}
