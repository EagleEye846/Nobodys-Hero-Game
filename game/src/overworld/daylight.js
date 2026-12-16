import { WORLD_STATE } from '../state/saveGame.js';
import { OUTDOOR_AREAS } from '../data/areas.js';
import { hasFixedSky } from './lamplight.js';

// Day and night. The sun goes round once every DAY_SECONDS of play,
// starting in the morning, so a long walk sees the light change: the sky
// deepens, the far peaks go blue, lamps and windows come on, stars come out,
// and it all comes back with the dawn.
//
// Every room out under the sky sees it, in every chapter (skyOf below);
// caves, mines, drains and houses are lit the way they're lit, except that
// their windows, skylights, cracks in the roof and cave mouths carry the hour
// in (skyOpenings.js). Places with a sky of their own (the green storm, the
// ash fall) keep their look and the night comes down over it.

export const DAY_SECONDS = 14 * 60;
// Where in the day the game begins (0 is sunrise, 0.25 noon, 0.5 sunset).
const START_OF_DAY = 0.08;

// (draft) A room can hold the hour still (`dayNight: 0.25` in its data, or
// HELD_HOURS below): the overworld sets it on the way in, and every light in
// the room reads it instead of the clock.
let heldHour = null;
export function holdTimeOfDay(hour) {
  heldHour = typeof hour === 'number' ? ((hour % 1) + 1) % 1 : null;
}

// The time of day, 0 to 1 (0 sunrise, 0.25 noon, 0.5 sunset, 0.75 midnight).
export function timeOfDay(seconds = WORLD_STATE.playSeconds ?? 0) {
  if (heldHour !== null) return heldHour;
  return ((seconds / DAY_SECONDS) + START_OF_DAY) % 1;
}

// How dark it is (0 full day, 1 deep night), how golden the light is (0 to
// 1, peaking at sunrise and sunset), and how high the sun stands (-1 to 1).
export function daylight(seconds) {
  const t = timeOfDay(seconds);
  const elevation = Math.sin(t * Math.PI * 2);
  const night = Math.max(0, Math.min(1, (0.12 - elevation) / 0.55));
  const dusk = Math.max(0, 1 - Math.abs(elevation) / 0.22) * (1 - night * 0.5);
  return { t, elevation, night, dusk };
}

// --- Which rooms see the sky (draft, 24 Nov 2026) ---
//
// skyOf(room) is one of:
//   'open'    out under the sky: dusk goes gold, night comes down blue, the
//             lamps and windows come on, the sun casts shadows by day.
//   'veiled'  outdoors under a sky of its own that hides the sun (the green
//             storm, the ash fall): its look is kept, and by night it sinks
//             deeper and bluer and its lamps carry it. No sun shadows.
//   'none'    a cave, mine, drain, house or hall: lit as it's lit. Only its
//             openings to the sky carry the hour (skyOpenings.js).
//
// Outdoors is the default, so a new area is covered without anyone listing
// it. A room is 'none' if it says `indoors: true`, `dark`, `cave: true` or
// `underground: true`, or its area is in UNDERGROUND_AREAS. A room can choose
// for itself with `dayNight`: false (left out: lit as it always was), 'open',
// 'veiled', or an hour to hold (0 sunrise, 0.25 noon, 0.5 sunset, 0.75
// midnight). An area lit by lamplight.js with an outdoor ambient that never
// changes with the hour (`nightShade: 0`) counts as 'veiled'.

// Regions under the ground (or under the sea) with no sky at all. A room's
// `titleArea` counts too (chapter 6's areas are all `area: 'ashroad'` with
// their own title card, so an underground one goes in here by that name).
export const UNDERGROUND_AREAS = new Set([
  'ruins', 'drains', 'glimmer', 'belowtown', 'diggings', 'stillwater', 'deep', 'soundings',
]);

// (draft, 26 Nov 2026) Regions with a clear sky of their own though the land round them is veiled, by title card
// (`titleArea`): the High Downs and the Watch stand up above the ash fall, under the biggest sky in the game.
// Stars and sun shadows, as anywhere out of doors. (A room in them can still say `dayNight: 'veiled'`: the Whiteout.)
export const OPEN_SKY_TITLE_AREAS = new Set(['downs', 'watch']);

// Regions left out on purpose, and why.
export const NO_DAY_NIGHT_AREAS = {
  // The Fair Return lives in her own fog: the lantern shows what's only there
  // in its light (haunt.js), and a night shade over that would muddle it.
  ghostship: 'the lantern puzzle (haunt.js) is all about light and dark; she sits in her own fog',
};

// Rooms left out on purpose, and why.
export const NO_DAY_NIGHT_ROOMS = {
  // The sweeping lighthouse lamps (lamps.js): being seen by a beam sends you
  // back, so the dark between beams has to stay as it was made.
  isles_east_light: 'sweeping lighthouse lamp puzzle (lamps.js)',
  isles_west_light: 'sweeping lighthouse lamp puzzle (lamps.js)',
};

// Rooms out in an outdoor area that are really under something: lit as they're
// lit, with their openings carrying the hour (skyOpenings.js).
export const COVERED_ROOMS = {
  // The dry pocket of air under the drowned lane: the light comes down through the water.
  lanes_bubble: 'a pocket of air under the flood; its light shafts carry the hour instead',
};

// Rooms that hold one hour. The Glimmering's big views look out over the
// buried kingdom, which is always the same light underground (kingdomVista.js):
// they were drawn by day, and they stay that way.
export const HELD_HOURS = {
  glimmer_crystal_bridge: 0.25,
  glimmer_geode: 0.25,
  glimmer_kings_road: 0.25,
  glimmer_landing: 0.25,
  glimmer_shelf: 0.25,
};

// A puzzle made of light (beams, prisms, crystal eyes, light bridges, sweeping lamps).
const lightPuzzle = (data) => Boolean(data.lamps || data.lightBridges || (data.props ?? []).some((p) => p.beam || p.mirror || p.eye !== undefined));

export function skyOf(data) {
  const own = data.dayNight;
  if (own === false) return 'none';
  if (data.indoors || data.dark || data.cave || data.underground) return 'none';
  if (own === 'veiled') return 'veiled';
  if (own === 'open' || own === true || typeof own === 'number') return 'open';
  if (OPEN_SKY_TITLE_AREAS.has(data.titleArea)) return 'open';
  // Rooms that always saw the day keep seeing it just as before.
  if (data.vista || OUTDOOR_AREAS.has(data.area)) return 'open';
  if (COVERED_ROOMS[data.id] || UNDERGROUND_AREAS.has(data.area) || UNDERGROUND_AREAS.has(data.titleArea) || NO_DAY_NIGHT_AREAS[data.area] || NO_DAY_NIGHT_AREAS[data.titleArea] || NO_DAY_NIGHT_ROOMS[data.id] || lightPuzzle(data)) return 'none';
  return hasFixedSky(data) ? 'veiled' : 'open';
}

// (draft, 11 Dec 2026) Hours held only for a stretch of the story: from one scene (`after`) until another (`until`),
// in a whole area or one room (`room`). Petalford keeps the night of the party, from the bell (sh_3's 1.43) until
// you call it a night in the square (pf_party_end). A room can say the same for itself: `dayNightWhile: [...]`.
// (draft, 12 Dec 2026) Not just Petalford: the whole valley stays night from the bell until you sleep (the old
// caretaker, pf_party_end), wherever you wander, so the morning after reads as a real time skip.
export const HELD_WHILE = [
  ...['petalford', 'petalroad', 'paddysteps', 'templegate', 'templewoods', 'screenhall', 'riverroad'].map((area) => (
    { area, after: 'sh_bell_rung', until: 'pf_party_over', hour: 0.7 })),
];

// The hour a room holds still, or null for the clock.
export function heldHourOf(data) {
  const seen = WORLD_STATE.seenScenes ?? [];
  for (const w of [...(data.dayNightWhile ?? []), ...HELD_WHILE]) {
    if (w.area && w.area !== data.area) continue;
    if (w.room && w.room !== data.id) continue;
    if (w.after && !seen.includes(w.after)) continue;
    if (w.until && seen.includes(w.until)) continue;
    return w.hour;
  }
  if (typeof data.dayNight === 'number') return data.dayNight;
  return HELD_HOURS[data.id] ?? null;
}
