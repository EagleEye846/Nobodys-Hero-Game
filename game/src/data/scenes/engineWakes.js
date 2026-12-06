// OLD NO. 2 WAKES (draft, 25 November 2026): Cinderford's midboss (fd_fire_square, the trigger at x 9). The town's
// fire engine stands cold in the middle of the square, its hoses still run out across the cobbles (the prop
// `fd_engine`, cast 'engine'). As you come near, its lamp catches and its bell starts to ring: it went out at
// 3.52 with all hands, came back alone, and has been looking for the fire for a hundred years. It sees the
// light you carry and takes you for the fire. Then the fight (src/data/enemies/cinderford_engine.js): spared,
// engine_spared; beaten, engine_beaten. Both mark engine_passed. No monsters in the room; the walk keeps to
// rows 9-12, x 1-16.
export const ENGINE_WAKES = {
  id: 'engine_wakes',
  room: 'fd_fire_square',
  once: true,

  actors: [
    { id: 'engine', look: 'anim:cinderford_engine_ow_still', x: 19, y: 11, plays: 'engine', centered: true, animation: 'cinderford_engine_ow_still', speed: 0.4 },
    { id: 'ves', look: 'prop:vesper_stand', x: 7, y: 9, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 7, y: 11, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'music', song: null },
    { do: 'walk', who: 'ves', to: { x: 12, y: 9 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 12, y: 12 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 13, y: 10 } },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'camera', to: { x: 16, y: 10 } },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: "In the middle of the square stands the town's fire engine: a brass pump on a wagon, ladders, a bell. Its hoses are still run out across the cobbles, every one, to nothing." },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{glee}A FIRE ENGINE! A real one!' },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'say', who: 'ves', text: "{thinking}Where are its horses?" },
    { do: 'wait', seconds: 0.8 },
    { do: 'sound', name: 'bell' },
    { do: 'say', text: 'The bell rings. Once.' },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'animate', who: 'engine', animation: 'cinderford_engine_ow_wake', speed: 0.12, once: true, seconds: 1.8 },
    { do: 'quake', amount: 2, seconds: 0.4 },
    { do: 'sound', name: 'bell' },
    { do: 'say', text: 'The lamp on its front catches. The pump heaves. The ash shakes off its ladders in a long grey sheet, and the nozzle swings round, looking, and stops on the light you carry.' },
    { do: 'say', who: 'engine', text: 'FIRE!' },
    { do: 'quake', amount: 1, seconds: 0.3 },
    { do: 'say', who: 'engine', text: 'FIRE IN THE SQUARE! STAND CLEAR! CALLED OUT THREE FIFTY-TWO! ALL HANDS!' },
    { do: 'act', who: 'ves', act: 'shake' },
    { do: 'say', wields: 'fallen_star', who: 'ves', text: "{determined}It's a sword! It glows! It's not a fire!" },
    { do: 'say', unarmed: 'fallen_star', who: 'ves', text: "{determined}We're not a fire! We're PEOPLE!" },
    { do: 'sound', name: 'bell' },
    { do: 'say', who: 'engine', text: 'WHAT?' },
    { do: 'walk', who: 'bramble', to: { x: 12, y: 10 }, pace: 50 },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', who: 'bramble', text: '{scared}...It thinks WE\'RE the fire.' },
    { do: 'quake', amount: 2, seconds: 0.4 },
    { do: 'say', who: 'engine', text: 'ALL HANDS! ALL HANDS!' },
    { do: 'camera', to: { x: 14, y: 10 } },
    { do: 'battle', enemy: 'cinderford_engine', who: 'engine', spared: 'engine_spared', defeated: 'engine_beaten' },
  ],
};
