// (draft, 16 Dec 2026) Shared bits for CHERRYWICK's rebuilt rooms (the day streets ww_* and the festival night fn_*),
// after the chosen concepts: the town by day is concept 1 (dusk on the main street: gold evening, lanterns just lit,
// the first fireworks over the roofs) and the festival night is concept 3 (every stall and lantern glowing, fireworks
// all over the sky). The kit guide (which props for what, the rules, the colour characters) is at the top of
// src/data/art/cherrywickConcept.js. Not a room: nothing here has tiles.

export const DECOR = { walkable: true, decor: true };
export const FLAT = { walkable: true, decor: true, flat: true };

// A building standing on the wall row (`y`: the last row of solid `a`), drawn over the `a` tiles and walked behind.
export const HOUSE = (sprite, x, y, more = {}) => ({ sprite, x, y, ...DECOR, ...more });

// THE TOWN BY DAY, which you first see at dusk (the party comes in off the sea glide at sunset): the hour held at
// sunset, the town's warm plum evening shade with every lantern just lit (lamplight.js), the dusk sky over the roofs
// with a firework now and then (cherrySky.js). Spread it into the room: `...CHERRYWICK_DUSK`.
export const CHERRYWICK_DUSK = {
  blossomNight: false,
  lamplight: { night: 0.7, nightTint: '64, 22, 52' },
  dayNight: 0.5,
  cherrySky: 'dusk',
  fireworks: 1,
};

// THE FESTIVAL NIGHT: dusk until you've signed up (hour 1), then the full night (the stalls, hour 2), the plum dark
// with strong warm lantern light, and the sky over the roofs going from dusk to night by itself (`cherrySky: true`
// reads the hour), the fireworks thick once it's dark. Spread it into an fn room in place of fnKit's NIGHT_LIGHT.
export const CHERRYWICK_NIGHT = {
  blossomNight: false,
  lamplight: { night: 0.76, nightTint: '64, 22, 52' },
  dayNight: 0.53,
  dayNightWhile: [{ after: 'fn_signed', hour: 0.58 }],
  cherrySky: true,
};
