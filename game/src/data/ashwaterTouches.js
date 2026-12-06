// The small living things of the Ashwater (chapter 6, area 6), as kinds of src/overworld/ashTouches.js.
// Every room still gets the Ash Road's own (prints in the ash, a few embers, ash sliding off the branches).
// Crows on the dead trees, a moth or two, beetles in the shingle, and Ferris's small boots that never fill in
// going on ahead (down the falling road, over the viaduct): nobody says so. Positions are in tiles.
// (draft, 24 November 2026)

export const RV_ROOM_TOUCHES = {
  // Small boots going down the switchbacks ahead of you; a crow on the snag at the top.
  rv_falling_road: [
    { kind: 'foxprints', path: [[1, 4], [28, 4], [28, 9], [6, 11], [6, 16], [34, 17]] },
    { kind: 'crow', x: 20, y: 1, dy: 3, sort: 30 },
  ],
  // Beetles in the shingle by the boat.
  rv_grey_shallows: [
    { kind: 'beetles', x: 14, y: 13, w: 4, h: 2, n: 3 },
  ],
  // A crow on the pollard at the east end.
  rv_wading_poles: [
    { kind: 'crow', x: 35, y: 13, dy: 2, sort: 30 },
  ],
  // A moth round the window of Lugg's house.
  rv_ferry_steps: [
    { kind: 'moth', x: 6, y: 7 },
  ],
  // A crow on the snag above the east landing.
  rv_long_reach: [
    { kind: 'crow', x: 42, y: 0, dy: 2, sort: 30 },
  ],
  // Nothing at the chapel but a moth.
  rv_drowned_chapel: [
    { kind: 'moth', x: 18, y: 11 },
  ],
  // Beetles round the stump; a crow on the far snag.
  rv_willow_banks: [
    { kind: 'beetles', x: 12, y: 8, w: 3, h: 2, n: 3 },
    { kind: 'crow', x: 30, y: 1, dy: 2, sort: 30 },
  ],
  rv_lock_cut: [
    { kind: 'crow', x: 3, y: 1, dy: 2, sort: 30 },
  ],
  // Small boots across the bridge, on the north side, where the deck still is.
  rv_viaduct: [
    // (draft, 30 Nov 2026) Along the one-tile lane that's left of the deck, not out over the fallen spans.
    { kind: 'foxprints', path: [[0, 8], [7, 8], [7, 7], [10, 7], [10, 8], [13, 8], [13, 7], [18, 7], [18, 6], [21, 6], [21, 7], [29, 7], [29, 8], [32, 8], [32, 7], [37, 7], [37, 6], [40, 6], [40, 7], [45, 7], [45, 8]] },
  ],
  rv_ford_meadows: [
    // (draft, 30 Nov 2026) His small boots go on beside the road, off the viaduct and east (the scene `legs_on_the_bridge`
    // points them out). In the ash along the road's north edge: prints don't show on the road stones.
    { kind: 'foxprints', path: [[0, 8], [12, 8], [13, 9], [38, 9]] },
    { kind: 'beetles', x: 20, y: 12, w: 4, h: 2, n: 3 },
    { kind: 'moth', x: 31, y: 9 },
  ],
  rv_the_ford: [
    { kind: 'crow', x: 34, y: 1, dy: 2, sort: 30 },
  ],
};
