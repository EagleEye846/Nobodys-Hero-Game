// THE DIG LESSON (draft, 22 November 2026): the cellar row (hearth_cellar_row), coming in from the
// street. Dibble, a rabbit kid about Bramble's size, comes up out of the ash in front of you (9,8):
// you were standing on her tunnel. Kid to kid, she shows Bramble how Hearth's kids dig (ash wants
// swimming, not chopping; and he learned to swim last chapter, just about). Then she tells them about
// Thimble's door: barred from inside, the chute buried by the slide, and a spider. This is when
// Bramble's ASH branch grows (`requires: 'dig_lesson'` in src/data/skills.js), and when he can dig
// (src/overworld/digging.js). After it Dibble stays by the slide (a prop, 9,8).
// Walks: the three come in to 5..6, rows 8-10. The hero never speaks.
// (27 Nov 2026, draft) More life in the long talk: Dibble shakes her head at chopping, nods at his digging,
// trots over toward Thimble's door (12,8) to show you while she talks about it, hops at the spider, and
// trots back to her spot (9,8). Row 8 is open floor from 9 to 12.
export const DIG_LESSON = {
  id: 'dig_lesson',
  room: 'hearth_cellar_row',
  once: true,

  actors: [
    { id: 'dibble', look: 'anim:hd_dibble_rise', x: 9, y: 8, hidden: true },
    { id: 'ves', look: 'prop:vesper_stand', x: 2, y: 8, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 2, y: 10, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'ves', to: { x: 5, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 6, y: 10 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 6, y: 9 }, pace: 40 },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'camera', to: { x: 12, y: 7 } },
    { do: 'say', text: "The row of cellars runs on to where last night's slide has come down across it, soft and grey, right up to the lintels." },
    { do: 'wait', seconds: 0.5 },
    // Something under the ash.
    { do: 'sound', name: 'stepAsh' },
    { do: 'quake', amount: 0.5, seconds: 0.3 },
    { do: 'wait', seconds: 0.4 },
    { do: 'sound', name: 'stepAsh' },
    { do: 'appear', who: 'dibble', at: { x: 9, y: 8 } },
    { do: 'animate', who: 'dibble', animation: 'hd_dibble_rise', speed: 0.2, once: true, seconds: 1.1 },
    { do: 'emote', who: 'bramble', emote: '!', wait: false },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'animate', who: 'dibble', animation: 'hd_dibble', speed: 0.4 },
    { do: 'say', text: "Two long ears come up out of the ash. Then a head, coughing. Then a rabbit about Bramble's size, ash to the elbows, a red scarf, a coal shovel." },
    { do: 'say', who: 'dibble', text: '"Oi. You\'re standing on my tunnel."' },
    { do: 'say', who: 'bramble', text: "{surprised}You were IN the ground?" },
    { do: 'say', who: 'dibble', text: '"Everybody\'s in the ground. You\'re in the ground. This whole street\'s in the ground. I\'m Dibble."' },
    { do: 'face', who: 'dibble', at: 'bramble' },
    { do: 'say', who: 'dibble', text: '"You\'re my size. Can you dig?"' },
    { do: 'say', who: 'bramble', text: "{proud}I can CHOP." },
    { do: 'act', who: 'dibble', act: 'shake' },
    { do: 'say', who: 'dibble', text: '"Chopping\'s no good. Ash doesn\'t want chopping. Ash wants swimming."' },
    { do: 'say', who: 'bramble', text: "{worried}...I can swim. A bit. Since last week." },
    { do: 'say', who: 'dibble', text: '"Then you can dig. Hands like a cup. Pull it under you and push it back. Don\'t fight it. And keep your mouth shut, that\'s the main thing."' },
    // He tries.
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'sound', name: 'stepAsh' },
    { do: 'wait', seconds: 0.25 },
    { do: 'sound', name: 'stepAsh' },
    { do: 'quake', amount: 0.4, seconds: 0.4 },
    { do: 'sound', name: 'stepAsh' },
    { do: 'say', text: "Bramble crouches, cups his hands and digs. Ash goes everywhere: behind him, over him, into him." },
    { do: 'say', who: 'bramble', text: "{glee}Pff. PFF. I'm DIGGING!" },
    { do: 'say', who: 'ves', text: "{laughing}You're eating it." },
    { do: 'act', who: 'dibble', act: 'nod' },
    { do: 'say', who: 'dibble', text: '"Mouth SHUT. ...Good enough. You\'re a digger."' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'bounce', wait: false },
    // Thimble's door.
    { do: 'walk', who: 'dibble', to: { x: 12, y: 8 }, pace: 40, keep: true },
    { do: 'face', who: 'dibble', dir: 'right' },
    { do: 'face', who: 'ves', at: 'dibble' },
    { do: 'say', who: 'dibble', text: '"Right. Thimble\'s cellar. That\'s the way through to the square, under the slide. I barred the door from inside and came out the coal chute, like you do. And then the whole bank came down on the chute."' },
    { do: 'face', who: 'dibble', at: 'bramble' },
    { do: 'act', who: 'dibble', act: 'shiver' },
    { do: 'say', who: 'dibble', text: '"And I\'m not going back in there. There\'s a spider."' },
    { do: 'say', who: 'ves', text: "{surprised}A spider." },
    { do: 'face', who: 'dibble', at: 'bramble' },
    { do: 'act', who: 'dibble', act: 'hop' },
    { do: 'say', who: 'dibble', text: '"A BIG one."' },
    { do: 'say', who: 'bramble', text: "{scared}...How big?" },
    { do: 'wait', seconds: 0.5 },
    { do: 'say', who: 'dibble', text: '"Your size."' },
    { do: 'emote', who: 'bramble', emote: 'sweat' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'walk', who: 'dibble', to: { x: 9, y: 8 }, pace: 40, keep: true },
    { do: 'face', who: 'dibble', at: 'bramble' },
    { do: 'say', who: 'dibble', text: '"Have a go on that mound first. There\'s always something in a mound."' },
    { do: 'camera' },
    { do: 'sound', name: 'shimmer' },
    { do: 'say', text: "Bramble has learned to dig.\n\nA new branch has grown on the skill tree: ASH, for Bramble.\n\n(With Bramble along, press Z at soft ash and he'll dig it. A hole he digs is his size: press E to steer him through it.)" },
  ],
};
