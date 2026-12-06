// Battle tricks (draft, 6 Dec 2026; chunk B): the party's chapter 7 passives and the riders on old spells
// (lastSlash, lastFoe, thorns, shelterBoth, chopSliver...). Plan: notes/docs/skills-ch7-wave2.md, the trick tables
// and "New effect types needed in code". Edges go through heroEdge/allyEdge so they stay under EDGE_CAP (edgeCap.js).
// Hooks battleScene.js calls (draft, 6 Dec 2026). The whole list, with each one's arguments, is in
// notes/docs/skills-ch7-wave2.md, "Chunk 0 done". Export a function with a hook's name to use it:
//   a notify hook is called as  name(scene, info)
//   an adjust hook is called as name(scene, value, info) and returns the new value (or undefined to keep it).
// Keep state on the scene (scene.<something>), set up in battleStart. Nothing here may change how a fight plays
// until a learned skill (or a cast) asks for it.

export {};
