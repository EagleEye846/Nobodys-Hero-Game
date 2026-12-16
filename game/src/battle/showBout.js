import { WORLD_STATE } from '../state/saveGame.js';
import { textFile } from '../engine/textLoader.js';
import { sfx } from '../audio/music.js';

// (draft, 12 Dec 2026) AN EXHIBITION BOUT: a fight that is a show (Old Brolly against Ves at the Old Brolly
// Society, mt_11: `old_brolly_show`). An enemy with
//   show: { rounds: 3, lever: 'mt_11:show' }
// makes the battle a practice bout (BattleScene's `practice`: nobody can be knocked down, no EXP, no gold, HP and
// the bag put back afterwards), and:
//   - it can't be beaten or spared: brought to 0 HP, or spared, it bounces up again on 1 HP ([show_up], [show_bow])
//     and the fight goes on;
//   - after each of the first rounds the club holds up score cards (a popup, one of [show_cards]);
//   - after `rounds` enemy turns a bell ends it ([show_bell]); the battle ends 'won'.
// What the room's scene can read afterwards (levers, so `if`s can test them):
//   '<lever>_done'   the bout was finished (the bell went);
//   '<lever>_clean'  no one was hit in any of its turns;
//   '<lever>_style'  Ves's own TALKs (the ones that need her) used at least twice;
// and WORLD_STATE.turns['<lever>_style'] is how many of them were used, WORLD_STATE.turns['<lever>_clean'] how many
// of its turns went by without a hit. The prizes and the vote are the scene's (notes/docs/chapter-7-area10-moat.md).

const lines = (foe, section) => textFile(foe.data.textFile)[section] ?? [];
const pickLine = (foe, section, fallback) => {
  const list = lines(foe, section);
  return list.length ? list[Math.floor(Math.random() * list.length)] : fallback;
};

function showFoe(battle) {
  return battle.foes?.find((foe) => foe.data.show) ?? null;
}

// Called by the BattleScene constructor: a show is a practice bout.
export function practiceFor(list, practice) {
  return practice ?? (list.some((data) => data?.show) ? { show: true } : null);
}

// WAVE2 hooks (battleScene.js `hook`).
export function battleStart(battle) {
  const foe = showFoe(battle);
  if (!foe) return;
  battle.show = { foe, hitTurn: false, clean: 0, style: 0, rounds: foe.data.show.rounds ?? 3 };
}

export function enemyTurnStart(battle) {
  if (battle.show) battle.show.hitTurn = false;
}

export function memberHurt(battle) {
  if (battle.show) battle.show.hitTurn = true;
}

export function talk(battle, { option }) {
  if (battle.show && option?.needs?.includes('vesper')) battle.show.style += 1;
}

export function roundEnd(battle, { turn }) {
  const show = battle.show;
  if (!show) return;
  if (!show.hitTurn) show.clean += 1;
  // The club's cards, after every turn but the last (the bell has its own say).
  if (turn < show.rounds) {
    const foe = show.foe;
    battle.addPopup(pickLine(foe, 'show_cards', '10  10  10'), foe.center.x, foe.center.y - 34, '#f2c94c');
    sfx('click');
  }
}

// At the start of a round: the bell, once its turns are done. Returns true if it rang (the battle is ending).
export function bell(battle) {
  const show = battle.show;
  if (!show || show.rang || battle.turn < show.rounds) return false;
  show.rang = true;
  const lever = show.foe.data.show.lever ?? 'show';
  const set = (name) => { if (!WORLD_STATE.levers.includes(name)) WORLD_STATE.levers.push(name); };
  set(`${lever}_done`);
  if (show.clean >= show.rounds) set(`${lever}_clean`);
  if (show.style >= 2) set(`${lever}_style`);
  WORLD_STATE.turns[`${lever}_style`] = Math.max(WORLD_STATE.turns[`${lever}_style`] ?? 0, show.style);
  WORLD_STATE.turns[`${lever}_clean`] = Math.max(WORLD_STATE.turns[`${lever}_clean`] ?? 0, show.clean);
  battle.result = 'won';
  battle.bullets = [];
  sfx('bell');
  battle.showMessage(pickLine(show.foe, 'show_bell', 'A bell rings. The bout is over.'), 'exit');
  return true;
}

// Instead of leaving the fight (beaten or spared), a show's star bounces back up on 1 HP. Returns true if it did
// (foeLeaves stops there and the fight goes on to `next`).
export function keepUp(battle, foe, how, next) {
  if (!foe.data.show) return false;
  foe.hp = Math.max(1, foe.hp);
  foe.state = 'active';
  sfx('spare');
  const go = () => (typeof next === 'function' ? next() : battle.setPhase(next));
  battle.showMessage(pickLine(foe, how === 'defeated' ? 'show_up' : 'show_bow', `${foe.name} bows. The show goes on.`), go);
  return true;
}
