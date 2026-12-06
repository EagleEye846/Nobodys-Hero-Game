// (draft, 29 Nov 2026) THE BIGGER EDIT: more replay for the Barrow Tortoise's two steps, shared by
// tortoiseSpared.js and tortoiseBeaten.js. Played straight under the anthem (tortoiseTriumph), between the
// instant replay and the record scratch: a slow-motion replay, reaction shots of the crowd (Ves, deadpan;
// Bramble, beside himself), ENHANCE three times on one foot, and a stats card. Uses only the edit steps
// (letterbox, flash, zoom, freeze, caption: src/overworld/editFx.js) and the usual slow, act and sound.

const shot = (zoom) => [
  { do: 'sound', name: 'editShutter' },
  { do: 'flash', seconds: 0.15 },
  { do: 'zoom', seconds: 0, ...zoom },
];

export const TORTOISE_BIG_REPLAY = [
  // The slow-motion replay: a quarter speed, the foot coming down for what feels like a year.
  { do: 'caption', text: 'SLOW-MO REPLAY', style: 'tag' },
  { do: 'sound', name: 'editSlowmo' },
  ...shot({ on: 'tortoise', dx: 14, dy: -4, scale: 2.2 }),
  { do: 'slow', rate: 0.25 },
  { do: 'animate', who: 'tortoise', animation: 'barrow_tortoise_ow_walk_r', speed: 0.55 },
  { do: 'zoom', on: 'tortoise', dx: 16, dy: -4, scale: 3.2, seconds: 2.5 },
  { do: 'wait', seconds: 2.5 },
  { do: 'slow', rate: 1 },
  { do: 'animate', who: 'tortoise', animation: 'barrow_tortoise_ow_stand', speed: 0.5 },
  { do: 'flash', invert: true, seconds: 0.35 },
  { do: 'sound', name: 'editHit' },
  { do: 'quake', amount: 4, seconds: 0.35 },
  { do: 'zoom', on: 'tortoise', dx: 16, dy: -4, scale: 3.6, punch: true, seconds: 0.12 },
  { do: 'wait', seconds: 0.6 },
  // The crowd reacts.
  { do: 'caption', text: 'REACTION', style: 'tag' },
  ...shot({ on: 'ves', dy: -8, scale: 3, tilt: 6 }),
  { do: 'act', who: 'ves', act: 'look' },
  { do: 'wait', seconds: 1.1 },
  ...shot({ on: 'bramble', dy: -8, scale: 3, tilt: -6, punch: true }),
  { do: 'act', who: 'bramble', act: 'bounce' },
  { do: 'wait', seconds: 1.1 },
  // ENHANCE. ENHANCE. ENHANCE.
  { do: 'caption', text: 'ENHANCE', style: 'tag' },
  ...shot({ on: 'tortoise', dx: 16, dy: -4, scale: 2.4 }),
  { do: 'wait', seconds: 0.5 },
  ...shot({ on: 'tortoise', dx: 17, dy: -3, scale: 3.6 }),
  { do: 'wait', seconds: 0.5 },
  ...shot({ on: 'tortoise', dx: 18, dy: -2, scale: 5.2, punch: true }),
  { do: 'sound', name: 'editHit' },
  { do: 'quake', amount: 3, seconds: 0.3 },
  { do: 'wait', seconds: 0.5 },
  // The numbers.
  { do: 'freeze' },
  { do: 'caption', text: 'TOP SPEED', sub: '0.0004 MPH' },
  { do: 'wait', seconds: 1.6 },
  { do: 'sound', name: 'editShutter' },
  { do: 'caption', text: 'DISTANCE', sub: 'ONE AND A HALF TILES' },
  { do: 'wait', seconds: 1.6 },
  { do: 'sound', name: 'editHit' },
  { do: 'flash', seconds: 0.3 },
  { do: 'caption', text: 'HEART', sub: 'IMMEASURABLE' },
  { do: 'wait', seconds: 2 },
  { do: 'caption' },
  { do: 'freeze', off: true },
];
