import { HERO_STATE } from '../characters/heroState.js';
import { giveStartingGear } from '../characters/equipment.js';

// Everything about the world that should be remembered: the room you saved in,
// where you stood, which enemies are gone for good, and which cutscenes have
// played. Saved together with HERO_STATE to the browser's localStorage at save points.
export const WORLD_STATE = {
  // The chapter you're on: 1 in the Ruins, then up one at each chapter's end.
  chapter: 1,
  room: null,
  spawn: null,
  defeated: [],
  spared: [],   // (draft, 12 Dec 2026) room monsters' keys that were spared, not beaten
  seenScenes: [],
  // Gifts already picked up (see Prop.markTaken), and play time in seconds.
  taken: [],
  // Things with a "!" over them that you've read (see Prop's `notice`).
  read: [],
  // NPCs' lines for after a cutscene that you've already heard, as "npc:scene"
  // (see OverworldScene.npcPages).
  talked: [],
  // How many times you've looked at each thing and talked to each person, as
  // "room:thing:section" and "npc:..." (words that take turns: turnSection in textLoader.js).
  turns: {},
  // Puzzle switches that are on, as "room:name".
  levers: [],
  // Green updrafts you've found and can travel between (src/data/travel.js).
  travelDrafts: [],
  // The Hushwood's puzzle rooms you've got through, by room id, with their
  // bridges and felled trees (see Room.passedState), and the hollow trunks
  // you've split open (secret ways), as prop keys.
  passed: {},
  chopped: [],
  // Mine carts: where each has been left, and which barricades are broken,
  // by room id (see src/overworld/carts.js).
  carts: {},
  playSeconds: 0,
  // (draft, 16 Dec 2026) Never hit in any fight so far (the Full Turkey achievement). A new game starts true; the
  // first hit taken clears it; a save from before this counted nothing, so it starts cleared (upgradeSave).
  fullTurkey: true,
};

const SAVE_KEY = 'ruins-rpg-save-v1';

// Both as they are at the start of a new game, so a load can clear out
// anything set since the save (a skill point bought, a vane turned).
const FRESH = JSON.parse(JSON.stringify({ hero: HERO_STATE, world: WORLD_STATE }));

function resetTo(state, fresh, saved) {
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, JSON.parse(JSON.stringify(fresh)), saved);
}

// When the game last saved (performance.now()), or -Infinity: the text box
// shows a little "SAVED" badge on words that open straight after a save.
let savedAt = -Infinity;
export function lastSavedAt() {
  return savedAt;
}

// (draft) BACKUPS: the three saves before the current one, newest first, each
// under its own key, in the very same format as the save. Each new save pushes
// the one it replaces down the line, so one bad save can't be all there is.
// (Their own prefix keeps them out of the SAVE FILE export, which only reads
// the game's own keys.)
const BACKUP_KEYS = ['nobodys-hero-backup-1', 'nobodys-hero-backup-2', 'nobodys-hero-backup-3'];
const isSaveText = (raw) => {
  try {
    const saved = JSON.parse(raw);
    return Boolean(saved?.hero && saved?.world);
  } catch {
    return false;
  }
};

// Pushes the current save onto the line of backups (skipped if it's no good,
// or the same as the newest backup). Never throws: a full storage just means
// fewer backups, and the real save still goes ahead.
function rotateBackups() {
  try {
    const current = localStorage.getItem(SAVE_KEY);
    if (!current || !isSaveText(current) || current === localStorage.getItem(BACKUP_KEYS[0])) return;
    for (let i = BACKUP_KEYS.length - 1; i > 0; i--) {
      const older = localStorage.getItem(BACKUP_KEYS[i - 1]);
      if (older !== null) localStorage.setItem(BACKUP_KEYS[i], older);
    }
    localStorage.setItem(BACKUP_KEYS[0], current);
  } catch {
    // Storage is full or blocked: carry on without.
  }
}

// What each backup holds, newest first: [{ index, hero, world }] (only the good ones).
export function peekBackups() {
  const found = [];
  BACKUP_KEYS.forEach((key, index) => {
    try {
      const raw = localStorage.getItem(key);
      if (raw && isSaveText(raw)) found.push({ index, ...JSON.parse(raw) });
    } catch {
      // Blocked storage: no backups to show.
    }
  });
  return found;
}

// Puts backup `index` in place as the save. The save it replaces goes onto
// the backups first, so nothing is lost by trying one. Returns whether it worked.
export function restoreBackup(index) {
  try {
    const chosen = localStorage.getItem(BACKUP_KEYS[index]);
    if (!chosen || !isSaveText(chosen)) return false;
    rotateBackups();
    localStorage.setItem(SAVE_KEY, chosen);
    return true;
  } catch {
    return false;
  }
}

// Returns whether the save worked (storage can be blocked, e.g. in private windows).
export function saveGame(roomId, spawn) {
  WORLD_STATE.room = roomId;
  WORLD_STATE.spawn = spawn;
  rotateBackups();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ hero: HERO_STATE, world: WORLD_STATE }));
    savedAt = performance.now();
    return true;
  } catch {
    return false;
  }
}

// Brings an older save (`saved`, as it was read) up to date.
const PIP_SKILL_COSTS = { pip_loud: 1, pip_brave: 1, pip_encore: 2, pip_lucky: 2 };
function upgradeSave(saved) {
  if (!('fullTurkey' in saved.world)) WORLD_STATE.fullTurkey = false;
  // From before Ves replaced Pip: she takes Pip's place in the party, with
  // the points spent on Pip's old skills given back to her.
  if (HERO_STATE.party?.includes('pip')) {
    HERO_STATE.party = HERO_STATE.party.map((id) => (id === 'pip' ? 'vesper' : id));
    const refund = (HERO_STATE.skills ?? []).reduce((sum, id) => sum + (PIP_SKILL_COSTS[id] ?? 0), 0);
    HERO_STATE.skills = (HERO_STATE.skills ?? []).filter((id) => !(id in PIP_SKILL_COSTS));
    HERO_STATE.memberPoints ??= {};
    HERO_STATE.memberPoints.vesper = (HERO_STATE.memberPoints.pip ?? 0) + refund;
    delete HERO_STATE.memberPoints.pip;
  }
  // From before members had gear of their own: nobody's wearing anything
  // (not even what this session had on), so everyone in the party gets
  // their starting kit.
  if (!saved.hero.memberGear) HERO_STATE.memberGear = {};
  // From before SPELL NOTCHES: given the Notch Charms of the chapters before
  // this one, once (settleNotches in src/characters/notches.js, on CONTINUE).
  if (!('notchesSettled' in saved.hero)) HERO_STATE.notchesSettled = false;
  // From before the fog bell's tongue had its own id (16 Nov 2026): it shared `bell_clapper` with the
  // Lasthome chapel's clapper. A save that has found the bell on the Watch Rock carries the tongue.
  if (HERO_STATE.gear?.includes('bell_clapper') && (WORLD_STATE.seenScenes ?? []).includes('bell_found')) {
    HERO_STATE.gear = HERO_STATE.gear.map((id) => (id === 'bell_clapper' ? 'fog_bell_tongue' : id));
  }
  // The same for Bramble's paper boat from the swimming lesson, which shared `paper_boat` with the
  // Stillwater reeds' boat (chapter 4).
  if (HERO_STATE.gear?.includes('paper_boat') && (WORLD_STATE.seenScenes ?? []).includes('swimming_lesson') && !HERO_STATE.gear.includes('bramble_paper_boat')) {
    HERO_STATE.gear = HERO_STATE.gear.map((id) => (id === 'paper_boat' ? 'bramble_paper_boat' : id));
  }
  // (28 Nov 2026) The Willow Banks holt's purse moved from 4,17 into the holt (4,16): taken before, it stays taken.
  const oldHolt = 'rv_willow_banks:gold_pouch:4,17';
  if (WORLD_STATE.taken?.includes(oldHolt)) WORLD_STATE.taken = WORLD_STATE.taken.map((k) => (k === oldHolt ? 'rv_willow_banks:gold_pouch:4,16' : k));
  // (draft, 28 Nov 2026) Highflyer's way in is hidden now (the kite's trail: Midge's reel and three clues, then
  // Bramble feels the draught in Pim's hollow). A save from before that already found the way (the cleft dug, the
  // glass hollow reached, the kite met, fought or home) gets the trail's flags, so it is never shut out.
  const seen = WORLD_STATE.seenScenes ?? [];
  const kiteFound = ['into_the_glass', 'the_quiet_bulb', 'the_lip', 'highflyer_meets', 'highflyer_spared', 'highflyer_beaten', 'kite_comes_home'].some((id) => seen.includes(id))
    || (WORLD_STATE.dug?.el_pims_hollow ?? []).includes('el_pims_hollow:hd_soft_mound:11,2');
  const reelGot = HERO_STATE.gear?.includes('kite_reel') || (WORLD_STATE.quests ?? []).includes('q_kite_reel');
  const grant = (id) => { if (!seen.includes(id)) seen.push(id); };
  if (kiteFound) ['kite_clue_notice', 'kite_clue_knot', 'kite_clue_tail', 'kite_clue_glint', 'kite_draught'].forEach(grant);
  // (Midge's scene gives the reel: skipped only if you have it, or the kite has already come down.)
  if (reelGot || ['highflyer_meets', 'highflyer_spared', 'highflyer_beaten', 'kite_comes_home'].some((id) => seen.includes(id))) grant('midges_kite');
  if (HERO_STATE.gear?.includes('kite_bow_sock')) grant('kite_clue_knot');
  WORLD_STATE.seenScenes = seen;
  for (const id of HERO_STATE.party ?? []) giveStartingGear(id);
}

// Loads the last save into HERO_STATE and WORLD_STATE. Returns whether there was one.
export function loadGame() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!saved?.hero || !saved?.world) return false;
    resetTo(HERO_STATE, FRESH.hero, saved.hero);
    resetTo(WORLD_STATE, FRESH.world, saved.world);
    upgradeSave(saved);
    return true;
  } catch {
    return false;
  }
}

// Everything as it is this moment, to go back to later (restoreState): a
// story battle keeps one from its start, so TRY AGAIN on the game over
// begins the fight again exactly as it began (your bag, the scenes seen).
export function snapshotState() {
  return JSON.parse(JSON.stringify({ hero: HERO_STATE, world: WORLD_STATE }));
}
export function restoreState(snapshot) {
  // (Time played keeps counting through the tries.)
  const played = WORLD_STATE.timePlayed;
  const unhit = WORLD_STATE.fullTurkey !== false;
  resetTo(HERO_STATE, FRESH.hero, JSON.parse(JSON.stringify(snapshot.hero)));
  resetTo(WORLD_STATE, FRESH.world, JSON.parse(JSON.stringify(snapshot.world)));
  if (played !== undefined) WORLD_STATE.timePlayed = played;
  // A hit taken in the lost try still counts.
  if (!unhit) WORLD_STATE.fullTurkey = false;
}

// The saved game without loading it, for the title screen's save card: null if there isn't one.
export function peekSave() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    return saved?.hero && saved?.world ? saved : null;
  } catch {
    return null;
  }
}

export function eraseSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Storage is blocked; there was nothing to erase anyway.
  }
}

// "1:05" or "12:40": hours and minutes.
export function formatPlayTime(seconds = 0) {
  const minutes = Math.floor(seconds / 60);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
}

export function hasSave() {
  try {
    return localStorage.getItem(SAVE_KEY) !== null;
  } catch {
    return false;
  }
}
