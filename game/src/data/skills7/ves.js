// Chapter 7 skills, wave 2 (draft, 6 Dec 2026): Ves's page (MEMBER_SKILL_BRANCHES.vesper).
// skills.js merges every row here into its branch (growBranch), so this file can grow without touching
// skills.js. Plan: notes/docs/skills-ch7-wave2.md.
//
// A row is an ordinary skill row plus `branch`, the name of the branch it goes on (UMBRELLA, GALE, HEARTH, TEMPEST, BREEZE, HAZE, FLUTTER):
//   { branch: 'UMBRELLA', id: 'ves_room_two', name: 'Room for Two', cost: 3, requires: 'dojo_lesson', effect: { shelterBoth: 1 } }
// `chapter` is 7 when left out. Rows are appended after the branch's own, sorted by their `requires` flag in
// story order (SKILL_FLAG_ORDER in skills.js); sharpenings (`sharpen`) go after everything else in the branch;
// side stars (`side: true, needsSkill`) sit straight after the star they hang off. Order inside a flag is kept.
// Every row needs its description in the text file named on its section.
//
// Each section belongs to one builder, so several can work at once without editing the same lines.

// ----- TRICKS (chunk B): battle tricks and riders on old spells. Text: text/skills/ch7_tricks.txt -----
export const VES7_TRICKS = [
];

// ----- SHARPEN (chunk B): sharpenings of old spells. Text: text/skills/ch7_tricks.txt -----
export const VES7_SHARPEN = [
];

// ----- SPELLS (chunk C): new spells (`spell` for the hero, `command` for a friend). Text: text/skills/ch7_spells.txt -----
export const VES7_SPELLS = [
];

// ----- FIELD (chunk D): field moves. Text: text/skills/ch7_field.txt -----
export const VES7_FIELD = [
];
