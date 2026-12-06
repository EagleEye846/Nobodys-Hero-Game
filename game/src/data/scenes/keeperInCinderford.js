// THE KEEPER IN CINDERFORD (draft, 3 December 2026): coming back out of the post office into the market place
// after Mr Penny's errand. The town nobody stayed in, and somebody is in it: the old man in the hood, sat by a
// little fire of his own at the foot of the market cross, warming his hands, ahead of you again. He fusses over
// the two of them like a grandad, knows about the six heroes' marks ("one at a time, years apart... and all so
// young"), and warns them off the hills out east: something old asleep there that "doesn't care for light.
// Never did." Bramble asks how he's always ahead of them: "Slowly." He goes off up the street to the terraces
// (the way you're going), and the little fire he left goes out behind him. His theme ("Minding the Fire")
// plays while he's there; the town's song comes back after.
//
// Staging: the trigger is just outside the post office door (the errand leaves you at 10,8). The fire is at
// (15,14), the old man east of it at (16,14). The party stops west of the fire: hero 13,14, Ves 12,13,
// Bramble 13,15. His way out runs straight up column 16 to row 9, along row 9 to 19, then up the street to
// the north door (19,3): it passes nobody, and the ration rats keep to the south-east (x 24-36, rows 14-19),
// well clear. After the scene a cold ring of stones stays where the fire was (the room's `keeper_fire_cold`).
// (draft, 5 Dec 2026) Made sure: it no longer waits on the post office. Skip Mr Penny and head on into town, and
// it plays as you cross the line by the market cross (x 19): he calls you back ("I thought I heard somebody shouting
// hello", Bramble's HELLO in the_empty_town), and the three come round north of his fire (by 18,11-12; Bramble
// by 19,14 first, so nobody brushes past him coming up from the south) to the same places. The steps marked `after`/`until: 'mr_pennys_errand'` are the two ways in; the rest is the same scene.
export const KEEPER_IN_CINDERFORD = {
  id: 'keeper_in_cinderford',
  room: 'fd_market_cross',
  once: true,

  actors: [
    { id: 'fire', look: 'prop:campfire', x: 15, y: 14, animation: 'campfire', speed: 0.14 },
    { id: 'keeper', look: 'prop:keeper', x: 16, y: 14, portrait: 'old_keeper' },
    { id: 'ves', look: 'prop:vesper_stand', x: 10, y: 8, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 9, y: 9, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'face', who: 'keeper', dir: 'left' },
    // A little fire, down by the market cross. Somebody sat at it.
    { do: 'camera', to: { x: 15, y: 13 } },
    { do: 'music', song: 'keeper' },
    { do: 'wait', seconds: 1.4 },
    { do: 'act', who: 'keeper', act: 'look' },
    { do: 'emote', who: 'keeper', emote: '!' },
    { do: 'say', who: 'keeper', face: 'glee', text: "There you are! I thought I heard the post office door. Come and warm your hands, the three of you.", after: 'mr_pennys_errand' },
    // (draft, 5 Dec 2026) Or you never went in, and he calls you back from the middle of the square (the line at
    // x 19). He heard Bramble's HELLO. They come back round north of the fire (rows 10-12) to the same places.
    { do: 'say', who: 'keeper', face: 'glee', text: "There you are! I thought I heard somebody shouting hello. Come and warm your hands, the three of you.", until: 'mr_pennys_errand' },
    { do: 'camera' },
    { do: 'walk', who: 'player', to: { x: 13, y: 11 }, after: 'mr_pennys_errand' },
    { do: 'walk', who: 'ves', to: { x: 12, y: 10 }, wait: false, after: 'mr_pennys_errand' },
    { do: 'walk', who: 'bramble', to: { x: 11, y: 11 }, wait: false, after: 'mr_pennys_errand' },
    { do: 'walk', who: 'ves', via: [{ x: 18, y: 12 }], to: { x: 12, y: 10 }, wait: false, until: 'mr_pennys_errand' },
    { do: 'walk', who: 'bramble', via: [{ x: 19, y: 14 }, { x: 18, y: 12 }], to: { x: 11, y: 12 }, wait: false, until: 'mr_pennys_errand' },
    { do: 'walk', who: 'player', via: [{ x: 18, y: 11 }], to: { x: 13, y: 11 }, until: 'mr_pennys_errand' },
    { do: 'walk', who: 'player', to: { x: 13, y: 14 } },
    { do: 'walk', who: 'ves', to: { x: 12, y: 13 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 11, y: 15 } },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 15 } },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'wait', seconds: 0.6 },

    // Fussing, like a grandad.
    { do: 'face', who: 'keeper', at: 'bramble' },
    { do: 'say', who: 'keeper', face: 'worried', text: "Look at you, lad. All knees and elbows. Does anybody feed you?" },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}My mum does! Loads!" },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'say', who: 'bramble', text: "{thinking}...When I'm home." },
    { do: 'face', who: 'keeper', at: 'ves' },
    { do: 'say', who: 'keeper', text: "And you, little one. Keep that umbrella up out here. The ash gets into everything." },
    { do: 'say', who: 'ves', text: "{bored}It's been up since the beach. My arm's gone to sleep." },
    { do: 'say', who: 'keeper', face: 'glee', text: "Ha! That's the spirit." },
    { do: 'wait', seconds: 0.8 },

    // The six.
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}We're following the heroes! Six of them. They left marks all the way here." },
    { do: 'face', who: 'keeper', dir: 'left' },
    { do: 'say', who: 'keeper', face: 'thoughtful', text: "I know. I've seen them." },
    { do: 'wait', seconds: 1 },
    { do: 'say', who: 'keeper', face: 'sad', text: "One at a time, years apart. Every one of them sure they were the first.\n\nAnd all of them so young." },
    { do: 'face', who: 'ves', at: 'keeper' },
    { do: 'say', who: 'ves', text: "{thinking}You saw them go past?" },
    { do: 'face', who: 'keeper', at: 'ves' },
    { do: 'say', who: 'keeper', face: 'sly', text: "I see most people go past, sooner or later. It's a long road, and I'm a slow walker." },
    { do: 'wait', seconds: 0.8 },

    // The hills.
    { do: 'face', who: 'keeper', dir: 'right' },
    { do: 'wait', seconds: 1.2 },
    { do: 'say', who: 'keeper', face: 'worried', text: "Out past the red country, there's something old asleep in the hills. Let it sleep, if you can.\n\nIt doesn't care for light." },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', who: 'keeper', face: 'thoughtful', text: "Never did." },
    { do: 'face', who: 'keeper', dir: 'left' },
    { do: 'say', who: 'ves', text: "{bored}Noted. Don't wake the big old thing." },

    // How is he always ahead of them?
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'say', who: 'bramble', text: "{surprised}Hang on. How are you even HERE? There's only the one road. We were ON it." },
    { do: 'face', who: 'keeper', at: 'bramble' },
    { do: 'say', who: 'keeper', face: 'sly', text: "Slowly." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{smile}Told you." },
    { do: 'act', who: 'bramble', act: 'sigh' },
    { do: 'say', who: 'bramble', text: "{thinking}...That's not a HOW." },
    { do: 'wait', seconds: 0.6 },

    // Off he goes, up the street the way you're going.
    { do: 'act', who: 'keeper', act: 'stand' },
    { do: 'say', who: 'keeper', face: 'glee', text: "Mind the fire for me. It's been wanting someone to sit at it." },
    { do: 'walk', who: 'keeper', to: { x: 16, y: 9 } },
    { do: 'walk', who: 'keeper', to: { x: 19, y: 9 } },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'walk', who: 'keeper', to: { x: 19, y: 4 } },
    { do: 'leave', who: 'keeper', seconds: 1.2 },
    { do: 'wait', seconds: 1.4 },

    // And the little fire he left goes out behind him.
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'say', who: 'bramble', text: "{smile}He said mind it. I'll mind it." },
    { do: 'leave', who: 'fire', seconds: 2.4 },
    { do: 'wait', seconds: 2.6 },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'say', who: 'ves', text: "{thinking}...It's gone out." },
    { do: 'say', who: 'bramble', text: "{worried}I didn't DO anything." },
    { do: 'wait', seconds: 0.6 },
    // (draft, 4 Dec 2026) His warning sits against what Haw asked. Nobody answers her.
    { do: 'face', who: 'ves', at: 'player' },
    { do: 'say', who: 'ves', text: "{thoughtful}...We're not letting it sleep, are we." },
    { do: 'act', who: 'bramble', act: 'nod' },
    { do: 'wait', seconds: 0.8 },
    { do: 'music', song: 'cinderford' },
  ],
};
