// The small living things of the six old camps (Chapter 6, area 4), as kinds of
// src/overworld/ashTouches.js. Kept very few on purpose: the camps are the quietest place in
// the chapter. Every room still gets the Ash Road's own (prints in the ash, a few embers, ash
// sliding off the branches). Toward the east the ground starts to warm and glow, the first of
// the ember lands. Positions are in tiles. (draft, 22 November 2026)

export const LC_ROOM_TOUCHES = {
  // The knight's rise: a crow on the knight's tree; and small boots that never fill in, across
  // the rise and away east (Ferris, ahead of you again: nobody says so).
  camps_cairn: [
    { kind: 'crow', x: 25, y: 4, dy: 2, sort: 30 },
    { kind: 'foxprints', path: [[1, 11], [13, 10], [16, 10], [21, 9], [34, 9]] },
  ],
  // The scholar's shelf: a moth at the foot of the shelf. Nothing else.
  camps_scholar: [
    { kind: 'moth', x: 20, y: 9 },
  ],
  // The two trees: beetles in the ash under them, and nothing more.
  camps_two_trees: [
    { kind: 'beetles', x: 11, y: 13, w: 4, h: 2, n: 3 },
  ],
  // The goat's crag: on the far skyline, beyond the top of the crag, the red glow ahead, and
  // smoke going up out of it a long way off; a crow on the top tier.
  camps_goat_crag: [
    { kind: 'smoke', x: 21, y: 1, dy: 4, n: 6, rise: 40, lean: 8, glow: true },
    { kind: 'smoke', x: 9, y: 1, dy: 4, n: 5, rise: 34, lean: 8, glow: true },
    { kind: 'crow', x: 11, y: 6, dy: 2, sort: 30 },
  ],
  // The singing bowl: still. The air in the middle of it doesn't move.
  camps_singing_bowl: [],
  // The last fire: the hollow is still; east of it the ground warms, cracks breathe and smoke.
  camps_last_fire: [
    { kind: 'warm', spots: [[23, 6, 10], [27, 13, 12], [29, 10, 10]] },
    { kind: 'smoke', x: 26, y: 6, thin: true, glow: true, onCrack: true, n: 5, rise: 32 },
    { kind: 'smoke', x: 24, y: 10, thin: true, glow: true, onCrack: true, n: 5, rise: 32 },
    { kind: 'smoke', x: 28, y: 11, thin: true, glow: true, onCrack: true, n: 4, rise: 30 },
    { kind: 'lizard', x: 27, y: 12 },
  ],
};
