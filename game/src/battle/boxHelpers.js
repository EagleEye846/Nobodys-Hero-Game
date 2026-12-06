// Things that sit in the bullet box during an enemy turn (draft, 6 Dec 2026; chunk C): Paper Swallow, DRAW FIRE,
// BLOSSOM VEIL, LOG WALL, SNOW GLOBE, and Parasol Parry's canopy (a team-up, chunk A, built on these). They are set
// in enemyTurnStart, move and catch bullets in dodgeUpdate (mark a bullet `spent` to remove it) and draw in drawBox.
// Hooks battleScene.js calls (draft, 6 Dec 2026). The whole list, with each one's arguments, is in
// notes/docs/skills-ch7-wave2.md, "Chunk 0 done". Export a function with a hook's name to use it:
//   a notify hook is called as  name(scene, info)
//   an adjust hook is called as name(scene, value, info) and returns the new value (or undefined to keep it).
// Keep state on the scene (scene.<something>), set up in battleStart. Nothing here may change how a fight plays
// until a learned skill (or a cast) asks for it.

export {};
