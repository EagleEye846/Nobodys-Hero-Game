import { WORLD_STATE } from '../state/saveGame.js';

// THE FESTIVAL NIGHT (chapter 7, area 12), draft 14 Dec 2026: the night switch.
// "Wait for dusk?" (the festival notice board in ww_1, or the inn's futons in ww_3_inn_up, once Billet and the steward
// have been met) plays `fn_wait_dusk` / `fn_wait_dusk_bed`, which marks `fn_night` seen and takes you to fn_1. While
// the night is on (`fn_night` seen, `fn_morning` not yet), every door into one of Cherrywick's outdoor rooms (and the inn's
// common room) leads to its festival twin instead, and the Cherrywick travel point sets you down in fn_1. The twins
// share their day room's tile map, so a door's spawn works for both. Indoor rooms (forge, armourer, inn upstairs...) stay
// as they are; their doors come back out to the twin. `fn_morning` (the morning after the keep) is set by a later batch.
// The hours (notes/docs/chapter-7-area12-festival.md): 1 dusk (`fn_night`), 2 the stalls (`fn_signed`); 3 to 5 later.
export const FESTIVAL_TWINS = {
  ww_1: 'fn_1',
  ww_3_inn: 'fn_2',
  ww_3: 'fn_3',
  ww_2: 'fn_6',
  // (batch D) The harbour steps: the firework-maker's barge, moored off the quay. (The shed stays as it is.)
  ww_9: 'fn_13',
  // (draft, 14 Dec 2026, batch B) the canal bridge, the bathhouse yard (food row), the mask lane.
  ww_4: 'fn_4',
  ww_7: 'fn_5',
  ww_5: 'fn_12',
  // (draft, 14 Dec 2026, batch C) the festival ground: games row west.
  ww_8: 'fn_7',
  // (draft, 15 Dec 2026, batch E) the castle approach, where the parade ends.
  ww_6: 'fn_17',
};

export function festivalNightOn() {
  const seen = WORLD_STATE.seenScenes ?? [];
  return seen.includes('fn_night') && !seen.includes('fn_morning');
}

// The room a door (or the travel point) really leads to tonight.
export function nightTwin(roomId) {
  return festivalNightOn() && FESTIVAL_TWINS[roomId] ? FESTIVAL_TWINS[roomId] : roomId;
}
