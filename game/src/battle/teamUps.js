// GRAFT team-ups in battle (draft, 6 Dec 2026; chunk A): the TEAM button, its list, the name card and the moves.
// Plan: notes/docs/skills-ch7-wave2.md, "The team-ups: GRAFT". Data in src/data/teamUps.js (to be made), the
// combined animations in src/battle/teamUpFx.js (to be made).
// Hooks battleScene.js calls (draft, 6 Dec 2026). The whole list, with each one's arguments, is in
// notes/docs/skills-ch7-wave2.md, "Chunk 0 done". Export a function with a hook's name to use it:
//   a notify hook is called as  name(scene, info)
//   an adjust hook is called as name(scene, value, info) and returns the new value (or undefined to keep it).
// Keep state on the scene (scene.<something>), set up in battleStart. Nothing here may change how a fight plays
// until a learned skill (or a cast) asks for it.
//
// Besides the hooks, battleScene.js calls these four directly:
//   showTeam(scene, member)  true to put TEAM on that member's command bar (the hero's, or a friend's on their turn)
//   teamButton()             the button: { label: 'TEAM', icon } (icon a key of src/data/art/icons.js)
//   updatePhase(scene, phase, dt, input)  runs every frame while scene.phase starts with 'team' (TEAM picked sets
//                           'team'; use 'teamCard' and the like for the name card). Back out with
//                           scene.setPhase(scene.menuPhase()); when it's done, scene.setPhase('taunt') or
//                           scene.showMessage(text, 'taunt'), or land a hit with scene.resolveStrike / scene.strikeAll.
//   drawPanel(ctx, scene, phase)  draws the bottom panel during those phases (UI space)

// No team-ups yet: the bar stays as it always was.
export function showTeam(scene, member) {
  return false;
}

export function teamButton() {
  return { label: 'TEAM', icon: 'spells' };
}

export function updatePhase(scene, phase, dt, input) {
  scene.setPhase(scene.menuPhase());
}

export function drawPanel(ctx, scene, phase) {
}
