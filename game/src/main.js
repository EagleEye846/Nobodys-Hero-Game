import { UI_WIDTH, UI_HEIGHT } from './config.js';
import { createScreen } from './engine/screen.js';
import { Input } from './engine/input.js';
import { Game } from './engine/game.js';
import { loadTextFiles } from './engine/textLoader.js';
import { loadUiFont } from './ui/text.js';
import { TEXT_FILES } from './data/textManifest.js';
import { continueGame, OverworldScene } from './overworld/overworldScene.js';
import { START_ROOM } from './data/rooms/index.js';
import { CutsceneScene } from './cutscene/cutsceneScene.js';
import { PressStartScene, TitleScene } from './title/titleScene.js';
import { hasSave } from './state/saveGame.js';
import { newGameOpening, continueOpening } from './title/chapterOpenings.js';
import { startPresence } from './engine/presence.js';

const ctx = createScreen(document.getElementById('game'), UI_WIDTH, UI_HEIGHT);
const game = new Game(ctx, new Input());

// Canvas text can't use a web font until it has loaded, and all dialogue lives in /text.
await Promise.all([loadUiFont(), loadTextFiles(TEXT_FILES)]);

// The intro, then the title screen, then the game: picking up from the last
// save point, or (NEW GAME, or no save) starting at the Ruins entrance.
// (What you were doing is on the pause card, not shown on load: goalLine.js.)
// (draft, 6 Dec 2026) Each chapter has its own opening (src/title/chapterOpenings.js): New Game plays
// chapter 1's in full first; carrying on from a save plays a short one for the chapter it's in.
const startGame = () => continueOpening(() => continueGame(START_ROOM));
const newGame = () => newGameOpening(() => new OverworldScene(START_ROOM));
// Chapter select: start a chapter you've reached again, from its first room.
const playChapter = (room, spawn) => new OverworldScene(room, spawn);
const titleScreen = () => new TitleScene(startGame, newGame, playChapter);
// Where the end of a chapter sends you back to.
game.home = titleScreen;
const intro = () => new CutsceneScene('cutscenes/intro.txt', titleScreen, { song: 'prophecy' });
game.changeScene(new PressStartScene(intro));
game.start();
// The Discord status, in the desktop app (nothing in the browser).
startPresence(game);

// (12 Dec 2026) F9 opens the save editor (tools/saveEditor.html) where it exists: the browser version on the dev
// server, and the desktop app in DEV mode (dev-folder.txt), which has no address bar. A released game has no
// tools folder, so there F9 does nothing.
addEventListener('keydown', (event) => {
  if (event.key !== 'F9') return;
  event.preventDefault();
  fetch('tools/saveEditor.html', { cache: 'no-store' })
    .then((r) => { if (r.ok) location.href = 'tools/saveEditor.html'; })
    .catch(() => {});
});
