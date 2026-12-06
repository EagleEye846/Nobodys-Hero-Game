// HOME AT DAWN (draft, 24 November 2026): chapter 6's ending, "Home again". After the way home
// (the_way_home), the three of you come down off the drift at the back of Hearth (home_east_drifts) as it
// gets light, the last of the way in a heap at the bottom. Nothing behind you is glowing. Bramble finds
// the first green at the foot of a house wall ("Don't touch it." "I wasn't going to touch it.": Pim's
// tomato, the other way round). Dibble comes up out of the ash: Mr Sallow has dug through to the common
// and it's gone green, all over; come and look. That points you to the pot garden and the first green
// (home_first_green), where the chapter ends.
// You land at (24,9). Walks keep to x 6-24, rows 5-10 (the props are clear of them); Dibble comes up at
// (12,8). No monsters (a town). The hero never speaks.
// (27 Nov 2026, draft) More life: the two of them land in a heap (crouched) and pick themselves up after the
// first lines; Dibble hops at "YOU", and ducks back down into her tunnel (crouch, then gone) rather than fading.
export const HOME_AT_DAWN = {
  id: 'home_at_dawn',
  room: 'home_east_drifts',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 25, y: 8, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 23, y: 10, portrait: 'bramble', plays: 'bramble' },
    { id: 'dibble', look: 'anim:hd_dibble_rise', x: 12, y: 8, hidden: true, plays: 'hearth_dibble' },
  ],

  steps: [
    // Up out of the dark of the long walk, into the morning.
    { do: 'stage', dim: 1 },
    { do: 'act', who: 'ves', act: 'crouch', wait: false },
    { do: 'act', who: 'bramble', act: 'crouch', wait: false },
    { do: 'camera', to: { x: 18, y: 7 } },
    { do: 'stage', dim: 0, seconds: 2.6 },
    { do: 'sound', name: 'stepAsh' },
    { do: 'say', text: 'You come down off the drifts at the back of Hearth just as it gets light, the last of the way on your backsides, all three in a heap at the bottom.' },
    { do: 'say', text: 'Behind you, all the way back to the mountain, nothing is glowing.' },
    { do: 'act', who: 'ves', act: 'stand', wait: false },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'ves', act: 'shiver' },
    { do: 'wait', seconds: 0.3 },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}It's HEARTH! Ves! We're BACK!" },
    { do: 'say', who: 'ves', text: '{smile}So we are. I can see the chimneys. I can also smell them.' },
    // The first green.
    { do: 'walk', who: 'bramble', to: { x: 14, y: 7 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 16, y: 7 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 17, y: 6 } },
    { do: 'camera', to: { x: 11, y: 6 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 8, y: 5 } },
    { do: 'face', who: 'bramble', dir: 'up' },
    // (5 Dec 2026, Patrick: the hero was facing the wrong way here) The two of them look over at Bramble.
    { do: 'face', who: 'player', at: 'bramble' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'say', who: 'bramble', text: '{awed}...Ves. Ves, come here. Look.' },
    { do: 'walk', who: 'ves', to: { x: 10, y: 6 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 9, y: 7 }, pace: 44 },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'camera', to: { x: 8, y: 5 } },
    { do: 'say', text: 'At the foot of the wall, where the sun comes first, a few blades of grass have come up through the ash. They are very small. They are very green.' },
    { do: 'say', who: 'ves', text: '{surprised}...Huh.' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'say', who: 'bramble', text: "{worried}Don't touch it." },
    { do: 'say', who: 'ves', text: "{smile}I wasn't going to touch it." },
    { do: 'act', who: 'bramble', act: 'stand' },
    // Dibble, up out of her tunnel.
    { do: 'sound', name: 'stepAsh' },
    { do: 'quake', amount: 0.5, seconds: 0.3 },
    { do: 'wait', seconds: 0.4 },
    { do: 'sound', name: 'stepAsh' },
    { do: 'camera', to: { x: 10, y: 7 } },
    { do: 'appear', who: 'dibble', at: { x: 12, y: 8 } },
    { do: 'animate', who: 'dibble', animation: 'hd_dibble_rise', speed: 0.2, once: true, seconds: 1.1 },
    { do: 'face', who: 'bramble', at: 'dibble' },
    { do: 'face', who: 'ves', at: 'dibble' },
    { do: 'face', who: 'player', at: 'dibble' },
    { do: 'animate', who: 'dibble', animation: 'hd_dibble', speed: 0.4 },
    { do: 'say', who: 'dibble', text: '"Oi. You\'re standing on my... oh."' },
    { do: 'act', who: 'dibble', act: 'hop' },
    { do: 'say', who: 'dibble', text: '"It\'s YOU. You came BACK. Nobody comes back from out there."' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: '{proud}We did! All three of us!' },
    { do: 'say', who: 'dibble', text: '"Mr Sallow\'s dug right through the back of the pot garden, out onto the old common. He\'s been out there since it got light. He says it\'s gone GREEN. All of it. He says come and look."' },
    { do: 'say', who: 'dibble', text: '"I\'m telling everybody. Underneath. It\'s quicker."' },
    { do: 'act', who: 'dibble', act: 'crouch' },
    { do: 'sound', name: 'stepAsh' },
    { do: 'leave', who: 'dibble', seconds: 0.4 },
    { do: 'say', who: 'bramble', text: '{glee}GREEN! All of it! Come ON!' },
    { do: 'say', who: 'ves', text: "{smile}It's grass, Bramble. It'll wait." },
    { do: 'say', who: 'bramble', text: '{surprised}It might NOT!' },
    { do: 'camera' },
  ],
};
