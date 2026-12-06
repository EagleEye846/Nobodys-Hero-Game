// THE LAST SHELTER (draft, 24 November 2026; made optional 27 November 2026): Z on the laid fire in the hollow
// under the scales (bh_last_shelter, 14,9). A fire somebody laid and never lit. Bramble lights it with a coal
// out of a crack: the first blow puffs ash all over his face, the second catches. Then the three of you sit
// by it a while. The lit fire here is an actor over the room's laid one; when the scene ends the room's own
// lit fire takes over (bh_laid_fire_lit, `after`). No monsters in the room. Walks: Ves to (12,10), Bramble
// round by row 11 to (15,10) (the fire is at 14,9; the save at 9,8).
export const THE_LAST_SHELTER = {
  id: 'the_last_shelter',
  room: 'bh_last_shelter',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the laid fire goes (`until`) and the lit one comes.
  sees: ['the_last_shelter'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 12, y: 10, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 15, y: 10, portrait: 'bramble', plays: 'bramble' },
    { id: 'fire', look: 'prop:bh_laid_fire_lit', x: 14, y: 9.02, hidden: true, animation: 'bh_laid_fire_lit', speed: 0.14 },
  ],

  steps: [
    { do: 'walk', who: 'ves', to: { x: 12, y: 10 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 11 } },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 11 }, wait: false },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'say', text: "Somebody has laid a fire under the scales, out of the wind: stones in a ring, rails in a cone, peat round the foot, a twist of dry grass underneath. Ready. Never lit." },
    { do: 'walk', who: 'bramble', to: { x: 15, y: 10 }, ease: 'settle' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{thinking}...They'd not want it wasted. My mum lays ours for whoever's in first." },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: "{smile}Then we're in first. Go on." },
    // A coal out of a crack, the way you'd pick a blackberry. He blows. The ash in the fire blows back.
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'sound', name: 'ember' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'sound', name: 'whoosh' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'sound', name: 'cough' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'say', text: "He tucks a coal from a crack under the grass and blows, hard. A year's worth of ash comes straight back out of the fire, into his face." },
    { do: 'say', who: 'ves', text: "{laughing}Gently. It's a fire, not a candle on a cake." },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'sound', name: 'ember' },
    { do: 'appear', who: 'fire', seconds: 1.6 },
    { do: 'animate', who: 'fire', glow: 44 },
    { do: 'wait', seconds: 1.4 },
    { do: 'say', text: "The grass catches. Then the rails, one after another, as if they'd been waiting. The scales overhead shine like the inside of a shell." },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}Second go! I'm telling Mum it was first go." },
    // They sit down round it.
    { do: 'act', who: 'ves', act: 'crouch', wait: false },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'wait', seconds: 1 },
    { do: 'sound', name: 'hillBreath' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{worried}...Ves? Are you scared? Of the hills?" },
    { do: 'say', who: 'ves', text: "{bored}Of some hills? Please." },
    { do: 'wait', seconds: 1 },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{smile}...A bit. Don't tell anyone." },
    { do: 'say', who: 'bramble', text: "{grin}I'm scared LOADS. So you're only a tiny bit, really." },
    { do: 'act', who: 'ves', act: 'shake' },
    { do: 'say', who: 'ves', text: "{laughing}That's very comforting, Bramble. Wipe your face." },
    { do: 'wait', seconds: 0.8 },
    { do: 'act', who: 'ves', act: 'stand', wait: false },
    { do: 'act', who: 'bramble', act: 'stand' },
  ],
};
