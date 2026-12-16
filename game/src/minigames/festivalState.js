import { WORLD_STATE } from '../state/saveGame.js';
import { HERO_STATE } from '../characters/heroState.js';
import { GEAR } from '../data/gear.js';

// (draft, 14 Dec 2026) THE FESTIVAL NIGHT's bookkeeping (chapter 7, area 12): Blossom Tokens, each stall's best and
// first prizes, and Ves's tally of Bramble's turns. Saved with the world:
//   WORLD_STATE.festival = { tokens, best: { game: score }, goes: { game: n }, firsts: { game: ['good', 'great', ...] },
//                            tally: { bramble, hero }, figures: [ids], bought: [prize ids] }
// Tokens are never coins and can't be turned into them. The keepsake `fn_token_purse` (src/data/gear.js) shows them
// on the KEEPSAKES page with the tally.
export function festival() {
  WORLD_STATE.festival ??= {};
  const f = WORLD_STATE.festival;
  f.tokens ??= 0;
  f.best ??= {};
  f.goes ??= {};
  f.firsts ??= {};
  f.tally ??= { bramble: 0, hero: 0 };
  f.figures ??= [];
  f.bought ??= [];
  return f;
}

export function addTokens(n) {
  const f = festival();
  f.tokens = Math.max(0, f.tokens + n);
  HERO_STATE.gear ??= [];
  if (!HERO_STATE.gear.includes('fn_token_purse')) HERO_STATE.gear.push('fn_token_purse');
  return f.tokens;
}

export function spendTokens(n) {
  const f = festival();
  if (f.tokens < n) return false;
  f.tokens -= n;
  return true;
}

export const tokens = () => festival().tokens;

// Ves's tally, as she'd write it on the back of Bramble's arm.
export function tallyLine() {
  const { bramble, hero } = festival().tally;
  return `Bramble ${bramble}. Him ${hero}.`;
}

// What the KEEPSAKES page says about the token purse.
export function purseText() {
  const f = festival();
  return `A paper twist of Blossom Tokens from the stalls: ${f.tokens} in it. Good at the prize booth, nowhere else. On the back, in Ves's writing: ${tallyLine()}`;
}

// The purse's words are worked out each time it's looked at (keepsakeText in gear.js asks for `about`).
if (GEAR.fn_token_purse) GEAR.fn_token_purse.about = purseText;
