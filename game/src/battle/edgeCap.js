// The shared cap on chapter 7's "hits harder in a situation" edges (draft, 6 Dec 2026; notes/docs/skills-ch7-wave2.md,
// "One shared cap"). Wave 1's openingBlow, cornered and groove, and every wave 2 edge (tricks.js `heroEdge` and
// `allyEdge`: lastFoe, finisher, avenge, bracedSwing, alternate, lowSp, outnumbered, perfectRun, shovedBonus, hone...)
// are added up, then stopped here (battleScene.js heroEdge and allyEdge), so they can't stack past breaking, and a
// friend can't pass the hero. tools/mathCheck.html reads these too.
export const EDGE_CAP = 1.0; // the hero: at most +100%
export const ALLY_EDGE_CAP = 0.6; // Ves and Bramble: at most +60%
