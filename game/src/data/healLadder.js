// THE HEAL LADDER (draft, 27 November 2026). From chapter 4 on, the friends' healing moves had grown
// with every heal skill, every level and their outfits' MAG until nearly all of them (ZEPHYR, which is
// free, among them) filled your HP from anywhere, and a fight's damage stopped mattering. Now each one
// has a rung: the share of the patient's max HP it heals before it tails off.
//
//   small   about an eighth to a sixth (ZEPHYR, BISCUIT)
//   medium  about a quarter to a third (AURORA, COOL CHANGE, HAND UP, SPARE COAT)
//   large   two fifths, for everyone (FIRESIDE, the dearest heal there is)
//   full    no spell: only a few rare finds (Sounders' Flask, Figgy Duff and the like) heal you fully.
//
// Below the rung a heal is what it always was (its own number, the skills, the levels, MAG). Past it,
// what's over counts a quarter (so the heal skills still add a little), and never more than half as
// much again as the rung. Regen moves (RAIN DANCE and the like) are per enemy turn.
// Chapters 1 to 3 are left as they were balanced.

export const HEAL_LADDER_FROM = 4;

export const HEAL_LADDER = {
  // Ves.
  ZEPHYR: 0.12,
  AURORA: 0.3,
  'COOL CHANGE': 0.3,
  'SPARE COAT': 0.35,
  'RAIN DANCE': 0.07,
  MONSOON: 0.08,
  'HOT SOUP': 0.06,
  'WARM THROUGH': 0.08,
  'OPEN WIDE': 0.15,
  'ROUND OF TEA': 0.22,
  DAYBREAK: 0.25,
  'LET IT SETTLE': 0.25,
  'CLEAR SKIES': 0.3,
  FIRESIDE: 0.4,
  // Bramble.
  BISCUIT: 0.15,
  'SHAKE IT OFF': 0.18,
  'DIG UP': 0.25,
  'HAND UP': 0.3,
  'BACK TO BACK': 0.12,
  RALLY: 0.12,
  'THREE CHEERS': 0.15,
  'SNACK BREAK': 0.18,
  'SING-ALONG': 0.2,
  ENCORE: 0.2,
  "I'VE GOT YOU": 0.2,
};

// What a heal of `raw` HP from move `label` gives someone with `maxHp`, in chapter `chapter`.
export function ladderHeal(label, raw, maxHp, chapter) {
  const rung = HEAL_LADDER[label];
  if (!rung || chapter < HEAL_LADDER_FROM || !maxHp) return raw;
  const soft = rung * maxHp;
  if (raw <= soft) return raw;
  return Math.round(Math.min(soft + (raw - soft) / 4, soft * 1.5));
}
