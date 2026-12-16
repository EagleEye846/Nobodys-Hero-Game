// (draft, 6 Dec 2026) The Discord status, in the desktop app only: Discord
// shows "Playing Nobody's Hero" and the chapter ("Chapter 3: The Search"),
// with that chapter's own picture (ch1..ch7 on the Discord app). In the
// browser there's no app to tell, and this does nothing.
//
// It looks at what's on screen every few seconds rather than being told by
// each scene, so nothing in the game has to call it. The app sends Discord
// only what has changed, at most every 15 seconds (desktop/src-tauri/src/
// discord.rs). DISCORD STATUS in SETTINGS turns it off.

import { SETTINGS } from '../state/settings.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { CHAPTERS } from '../state/chapters.js';
import { AREA_NAMES } from '../data/areas.js';

const EVERY_MS = 3000;
const TITLE_SCENES = new Set(['PressStartScene', 'TitleScene', 'ChapterSelectScene']);
const SCENE_SCENES = new Set(['CutsceneScene', 'ChapterEndScene', 'CreditsScene', 'ChapterOpeningScene']);

// 'MOUNT VIGIL' -> 'Mount Vigil', "HERALDS' REST" -> "Heralds' Rest".
const titleCase = (name) => name.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (all, gap, letter) => gap + letter.toUpperCase());

export function startPresence(game) {
  const tell = window.NobodysHero?.presence;
  if (!tell) return;
  let area = '';
  let playing = false;
  let last = '';
  const send = (status) => {
    const text = JSON.stringify(status);
    if (text === last) return;
    last = text;
    tell(status);
  };
  setInterval(() => {
    if (!SETTINGS.discord) return send({ enabled: false });
    const scene = game.scene;
    const kind = scene?.constructor?.name ?? '';
    let doing = null;
    if (scene?.roomData) {
      playing = true;
      const id = scene.roomData.titleArea ?? scene.roomData.area;
      area = AREA_NAMES[id] ? titleCase(AREA_NAMES[id]) : area;
      doing = scene.cutscene ? 'Cutscene' : 'Exploring';
    } else if (kind === 'BattleScene') doing = 'In a fight';
    else if (TITLE_SCENES.has(kind) || (kind === 'CutsceneScene' && !playing)) {
      playing = false;
      return send({ enabled: true, details: 'On the title screen', state: '', chapter: 0 });
    } else if (SCENE_SCENES.has(kind)) doing = 'Cutscene';
    // Menus and the like: whatever was showing stays.
    if (!doing) return;
    const number = WORLD_STATE.chapter ?? 1;
    const chapter = CHAPTERS.find((c) => c.number === number);
    send({
      enabled: true,
      details: chapter ? `Chapter ${number}: ${chapter.name}` : `Chapter ${number}`,
      // (draft, 6 Dec 2026) Just the chapter: Patrick wants no second line (no area, no "In a fight").
      state: '',
      chapter: number,
    });
  }, EVERY_MS);
}
