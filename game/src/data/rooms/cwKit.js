// (draft, 15 Dec 2026) Shared bits for THE CASTLE WALLS rooms (cw_*, chapter 7 area 13): the night after the shake,
// the moat frozen white, rime on every north face, the town's cooking fires far below. One look for the whole area:
// the Moat's salt-and-stone tiles (`tileLook: 'moat'`, moatTiles.js) with lying snow (`n`) and the frozen moat (`z`).
// Props are `cwp_` (src/data/art/castleWallsProps.js), folk `cwf_` (castleWallsFolk.js). Words in
// text/interactions/castle_walls.txt. Every line is (draft).

export const DECOR = { walkable: true, decor: true };
export const FLAT = { walkable: true, decor: true, flat: true };

// Full night (plan: cw_1 to cw_4 at 0.80). Moon on the ice; warm pools only where there's a real fire.
export const CW_NIGHT = { lamplight: { night: 0.8 }, dayNight: 0.8 };

export const CW_BASE = {
  area: 'castlewalls',
  tileLook: 'moat',
  moatLook: { water: 'moat', rime: 0.95 },
  ambience: 'mountain',
  textFile: 'interactions/castle_walls.txt',
  // The area song, "Rime on the Slates" (castleWallsTheme.js). Gardens and indoors (cw_4, cw_10, cw_12) set
  // `music: 'castleWallsGarden'`, its quiet mix: the tune carries on from the same place across the door.
  music: 'castleWalls',
  ...CW_NIGHT,
  looks: [],
};

// A purse of coins.
export const PURSE = (x, y, text, gold, more = {}) => ({ sprite: 'gold_pouch', x, y, text, gold, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' }, ...more });

// A watch fire (the festival's cookfire art), with its warm light.
export const FIRE = (x, y, speed = 0.19, more = {}) => ({
  sprite: 'fnp_cookfire', x, y, animation: 'fnp_cookfire', speed, text: 'cw_fire',
  glow: [{ dy: -12, bloom: 10, strength: 0.6, flicker: 0.8, color: '255, 150, 70' }, { dy: 4, pool: 64, strength: 0.45, flicker: 0.7, color: '255, 140, 60' }],
  ...more,
});

// Breath in the cold, over somebody's head (the festival's art).
export const BREATH = (x, y, speed = 0.28) => ({ sprite: 'fnd_breath', x, y, animation: 'fnd_breath', speed, ...DECOR, raise: 18 });

// The town's tile words (cw_3 looks down on it).
export const CW_TILE_TEXTS = {
  '5': 'cw_town_below', '6': 'cw_town_below', '8': 'cw_town_below', '7': 'cw_town_below', e: 'cw_town_below',
  H: 'cw_outer_wall', W: 'cw_outer_wall', '#': 'cw_wall_cap', f: 'cw_parapet', z: 'cw_ice', _: 'cw_view',
};
