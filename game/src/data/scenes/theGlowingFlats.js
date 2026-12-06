// THE GLOWING FLATS (draft, 23 November 2026; made optional 27 November 2026, with the old "floor far away" banter
// folded in): Z on the lip of black glass at the edge of the west shelf (el_glowing_flats, 6,4). The look over the
// bowl of hot ground; Ves holds her umbrella out over it to see, and the tip starts to smoke; Bramble backs off to
// look at it from far away. Nobody says how to get across. No monsters on the shelf (the gull and the ashling are
// at x 22-38).
export const THE_GLOWING_FLATS = {
  id: 'the_glowing_flats',
  room: 'el_glowing_flats',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the lip's Z goes back to its own words.
  sees: ['the_glowing_flats'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 3, y: 5, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 3, y: 7, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 5, y: 4 }, pace: 44 },
    { do: 'walk', who: 'ves', to: { x: 6, y: 5 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 4, y: 5 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'camera', to: { x: 14, y: 8 } },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: "The ground goes down into a wide bowl, and the whole floor of it glows, wall to wall. Here and there a flat grey stone sits in the fire like a stepping stone in a river. In the middle, a stack of black rock stands up on its own, smoking." },
    { do: 'camera' },
    { do: 'say', who: 'ves', text: "{bored}Well. It's a very pretty floor." },
    { do: 'say', who: 'bramble', text: "{scared}It's a floor made of FIRE." },
    // She holds her umbrella out over it, to see. The tip starts to smoke.
    { do: 'act', who: 'ves', act: 'lunge' },
    { do: 'wait', seconds: 0.5 },
    { do: 'sound', name: 'flare' },
    { do: 'emote', who: 'ves', emote: '!', wait: false },
    { do: 'act', who: 'ves', act: 'shake' },
    { do: 'sound', name: 'whoosh' },
    { do: 'say', text: "Ves holds her umbrella out over the edge. After a moment the tip of it starts to smoke, and she has to wave it about." },
    { do: 'say', who: 'ves', text: "{surprised}...A very HOT pretty floor." },
    { do: 'act', who: 'bramble', act: 'shake' },
    { do: 'walk', who: 'bramble', to: { x: 2, y: 5 }, pace: 30 },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', who: 'bramble', text: "{scared}I'm not looking down." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{bored}The floor's down there. That's rather the point of it." },
    { do: 'say', who: 'bramble', text: "{worried}Then I'll look at it from over here. Far away." },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: "{sly}Good plan. Very efficient." },
  ],
};
