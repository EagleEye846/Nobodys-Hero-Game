// (draft, 9 Dec 2026) Which look the Temple Woods' ground and trees use. Three of each are kept side by side so one
// can be picked after seeing them all (tools/_woodsOptions.html shows them together).
//
//   GRASS: 1 soft meadow (calm drifts, sparse tufts in clusters)
//          2 dense blades (thick grass, blade strokes everywhere, moss as low cushions)
//          3 clean tones (flat broad greens, clover and small flowers as accents)
//   TREES: 1 calm woods (9 Dec 2026, the chosen look): cedars of stacked drooping boughs, flat quiet tones; the
//            canopy painted for the whole room at once (templeWoodsTiles.js calmWoods), its edge a row of crowns
//            that ignores the tile grid, trunks along its foot, a few whole cherries in flower
//            (the old "1", broad old cedars + big separate crowns, is no longer offered)
//          2 slender cedars (tall bare trunks, drooping pads of needles) + canopy of drooping layered boughs
//          3 bold cedars (a few big lobes, strong light on the top left)  + canopy as one soft painted mass
//
// The defaults are below: grass 1 and trees 1 are the chosen looks (9 Dec 2026); 2 and 3 stay only for comparing. A page can try another with ?grass=2&trees=3 (and ?canopy=N to set the woods' canopy
// apart from the standing trees).
export const DEFAULT_GRASS = 1;
export const DEFAULT_TREES = 1;

function fromQuery(name, fallback) {
  try {
    const v = Number(new URLSearchParams(globalThis.location?.search ?? '').get(name));
    return v === 1 || v === 2 || v === 3 ? v : fallback;
  } catch {
    return fallback;
  }
}

export const GRASS_STYLE = fromQuery('grass', DEFAULT_GRASS);
export const TREE_STYLE = fromQuery('trees', DEFAULT_TREES);
export const CANOPY_STYLE = fromQuery('canopy', TREE_STYLE);
