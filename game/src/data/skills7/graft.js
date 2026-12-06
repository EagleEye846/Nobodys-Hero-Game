// Chapter 7 skills, wave 2 (draft, 6 Dec 2026): the GRAFT branch on every page (team-ups, chunk A).
// skills.js puts these rows into the GRAFT branch it makes on each page (hidden until 'dojo_together').
// Plan: notes/docs/skills-ch7-wave2.md, "The team-ups: GRAFT". Text: text/skills/ch7_graft.txt.
//
// A half:  { id: 'gr_vault', name: 'Umbrella Vault', cost: 2, requires: 'dojo_together', effect: { teamUp: 'vault' } }
// A twist: { id: 'gr_vault_over', name: 'Vault Over', cost: 2, side: true, needsSkill: 'gr_vault', requires: 'dojo_together',
//            effect: { teamTwist: 'vault' } }
// `chapter` is 7 when left out. Rows are sorted by their `requires` flag in story order (SKILL_FLAG_ORDER in
// skills.js); a side star sits straight after the star it hangs off. No `branch` key is needed here.
// Ids: `gr_<team id>` (hero), `ves_gr_<team id>`, `bram_gr_<team id>`.

// The hero's GRAFT halves and twists.
export const HERO_GRAFT = [
];

// Ves's GRAFT halves and twists.
export const VES_GRAFT = [
];

// Bramble's GRAFT halves and twists.
export const BRAMBLE_GRAFT = [
];
