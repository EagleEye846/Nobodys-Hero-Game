// THE HEATH HART (draft, 22 November 2026): the mini-boss at the end of the Ash Road
// (ash_town_gate), in place of the Lum. A drift of ash lies across the road in front of the
// town gate with burnt branches sticking up out of it, like the black trees all along the way:
// it's there from the moment you come into the room (the prop `ar_heath_hart`, cast 'hart').
// The trigger is at x 13, once you've had a good look at it. The drift breathes, the ash slides
// off, and it's the old stag of the heath, ember-tipped antlers and all. He sees the light you
// carry. Then the fight (src/data/enemies/heath_hart.js): spared, hart_spared; beaten,
// hart_beaten. Both mark heath_hart_passed (the gate scene comes after it).
// The party walks the road (rows 9-11); no monsters in this room.
export const THE_HEATH_HART = {
  id: 'the_heath_hart',
  room: 'ash_town_gate',
  once: true,

  actors: [
    // He takes over from the drift in the road (its first frame is his lying picture).
    { id: 'hart', look: 'anim:heath_hart_ow_rise', x: 24, y: 11, plays: 'hart', centered: true, animation: 'heath_hart_ow_lying', speed: 0.45 },
    { id: 'ves', look: 'prop:vesper_stand', x: 12, y: 10, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 12, y: 11, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'music', song: null },
    // (draft) 2026-11-23 spacing: three tiles nearer the hart (they stood eight tiles off).
    { do: 'walk', who: 'ves', to: { x: 18, y: 9 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 17, y: 10 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 19, y: 10 } },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'camera', to: { x: 20, y: 9 } },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: 'A drift of ash lies across the road in front of the gate. Burnt branches stick up out of it, black, like the trees all along the way.' },
    { do: 'say', who: 'bramble', text: '{thinking}There\'s a tree in that heap.' },
    { do: 'say', who: 'ves', text: '{smile}Then we go round the tree.' }, // (draft)
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: 'The drift breathes in.\n\nAnd out.' },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'sound', name: 'thud' },
    { do: 'quake', amount: 2, seconds: 0.4 },
    { do: 'animate', who: 'hart', animation: 'heath_hart_ow_rise', speed: 0.17, once: true, seconds: 3.0 },
    { do: 'act', who: 'bramble', act: 'startle', wait: false },
    { do: 'animate', who: 'hart', animation: 'heath_hart_ow_stand', speed: 0.3 },
    { do: 'say', text: 'The ash slides off it in a long grey sheet. It isn\'t a tree. It\'s a stag, bigger than any stag ought to be, and his antlers are burnt black, and in the tip of every tine an ember glows.' },
    { do: 'wait', seconds: 0.5 },
    { do: 'say', who: 'hart', text: '"You carry a light."' },
    { do: 'say', who: 'hart', text: '"The last one up this road carried a light. Then the heath burned."' },
    { do: 'say', who: 'bramble', text: '{scared}His HEAD is on FIRE. A bit. At the ends.' },
    // (draft, 29 Nov 2026) Bramble backs off behind Ves; she takes a step up to the stag instead.
    { do: 'walk', who: 'bramble', to: { x: 16, y: 10 }, pace: 12, wait: false },
    { do: 'walk', who: 'ves', to: { x: 19, y: 9 }, pace: 18 },
    { do: 'act', who: 'ves', act: 'brace' },
    { do: 'say', wields: 'fallen_star', who: 'ves', text: '{determined}It\'s a sword. It glows. We\'re not here to burn anything.' }, // (draft)
    { do: 'say', unarmed: 'fallen_star', who: 'ves', text: '{determined}We\'re not here to burn anything.' }, // (draft, 27 Nov 2026) no Fallen Star
    { do: 'say', who: 'hart', text: '"Go back down to the sea. None go up the road. Not while I stand."' },
    { do: 'animate', who: 'hart', animation: 'heath_hart_ow_lower', speed: 0.2 },
    { do: 'sound', name: 'thud' },
    { do: 'wait', seconds: 0.6 },
    { do: 'camera', to: { x: 19, y: 10 } },
    { do: 'battle', enemy: 'heath_hart', who: 'hart', spared: 'hart_spared', defeated: 'hart_beaten' },
  ],
};
