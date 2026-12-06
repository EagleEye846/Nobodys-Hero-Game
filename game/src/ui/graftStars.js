// The GRAFT branch on the skills screen (draft, 6 Dec 2026): team-up halves drawn as the graft crest, lit in
// halves, with a "with VES" pill; twists as small side crests. skillsMenu.js calls these for any branch with
// `graft: true` (src/data/skills.js). Plan: notes/docs/skills-ch7-wave2.md, "The crest".
// Empty for now: the ordinary star is drawn until the crest is built (chunk A).

// Draws one GRAFT star's node at (x, y). `star` is { branch, skill, x, y, radius, learned, available, selected,
// time, index }. Return true if it drew the node (the menu then skips its own star), false to let the menu draw
// the ordinary one. The soul, the cost and the name under it are always drawn by the menu.
export function drawGraftStar(ctx, star) {
  return false;
}

// The status line on the description panel for a GRAFT star ("Ves hasn't learnt hers yet."). `info` is
// { branch, skill, learned, blocker, status }, status being what the menu would show. Return a string to show
// instead, or null to keep the menu's.
export function graftStatus(info) {
  return null;
}
