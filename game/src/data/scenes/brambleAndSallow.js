// BRAMBLE AND SALLOW (draft, 22 November 2026): the pot garden (hearth_pot_garden), the first time
// up the cut. Bramble sees the tub tree and runs to it; Mr Sallow, the old toad gardener, and he get
// on at once (chapter-6-plan.md, "Bramble grows"). Sallow gives him an empty pot of his own, for
// later (the prop hd_pot_empty at 16,14 shows from this scene on). Sallow's errand (a seed from
// under the fields) is in his talk, not here.
// Walks: the three a step up from the cut (rows 14-15); Bramble runs up to the tree (13,11), Sallow
// (his stroll prop, standing in) comes over to him along row 12. The hero never speaks.
// (27 Nov 2026, draft) More life: Sallow really goes off to the glasshouse door (8,9) for the pot and comes
// back with it to (15,13), by where it goes (16,14); Bramble bounces, Ves comes up a step (12,14). The
// trigger is a band right across the top of the cut (row 15), where you come up into the yard.
export const BRAMBLE_AND_SALLOW = {
  id: 'bramble_and_sallow',
  room: 'hearth_pot_garden',
  once: true,

  actors: [
    { id: 'sallow', look: 'prop:hd_sallow', x: 9, y: 12, plays: 'hearth_gardener' },
    { id: 'ves', look: 'prop:vesper_stand', x: 12, y: 15, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 14, y: 15, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'say', text: "Up the cut, a yard dug down to the old ground and open to the sky. And in it, green." },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 11 }, pace: 70 },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', who: 'bramble', text: "{awed}LEAVES. Real ones. On a TREE." },
    { do: 'walk', who: 'sallow', to: { x: 11, y: 12 }, pace: 14 },
    { do: 'face', who: 'bramble', at: 'sallow' },
    { do: 'say', who: 'sallow', text: '"Mind the... ah. You\'ve found her. Twenty-two apples last year. A good year."' },
    { do: 'say', who: 'bramble', text: "{glee}How do you grow things in ASH?" },
    { do: 'say', who: 'sallow', text: '"Slowly. And I talk to them."' },
    { do: 'say', who: 'bramble', text: "{proud}I talk to EVERYTHING." },
    { do: 'say', who: 'sallow', text: '"I thought you might. You\'ve got the look."' },
    // (draft, 27 Nov 2026) His name, said out loud, so the stick below has something to go on.
    { do: 'say', who: 'sallow', text: '"And what do they call you, young man?"' },
    { do: 'say', who: 'bramble', text: "{proud}Bramble!" },
    { do: 'say', who: 'sallow', text: '"Bramble. A growing name, that. It\'ll do nicely."' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: "The old toad puts his can down and goes off to the glasshouse." },
    { do: 'walk', who: 'sallow', to: { x: 8, y: 9 }, pace: 14 },
    { do: 'face', who: 'sallow', dir: 'up' },
    { do: 'sound', name: 'clink' },
    { do: 'wait', seconds: 1.4 },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'walk', who: 'sallow', to: { x: 15, y: 13 }, via: [{ x: 10, y: 13 }, { x: 15, y: 13 }], pace: 14 },
    { do: 'face', who: 'sallow', dir: 'down' },
    { do: 'face', who: 'bramble', at: 'sallow' },
    { do: 'sound', name: 'thud' },
    { do: 'say', text: "He comes back a long while later with an empty pot. He writes on a stick, BRAMBLE'S, FOR LATER, and pushes it into the soil." },
    { do: 'face', who: 'sallow', at: 'bramble' },
    { do: 'say', who: 'sallow', text: '"There. For when you find something worth growing."' },
    { do: 'say', who: 'bramble', text: "{awed}...Mine?" },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'walk', who: 'ves', to: { x: 12, y: 14 }, pace: 30 },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{smile}He's going to talk to that pot all the way to wherever we're going." },
    { do: 'act', who: 'sallow', act: 'nod' },
    { do: 'say', who: 'sallow', text: '"Good. Pots like that."' },
  ],
};

// GREEN UP THE CUT (draft, 5 Dec 2026): so nobody goes through Hearth without meeting Mr Sallow (the dawn scene names
// him, and the green at the end is his). In the swept street, the band right across at x 20 (rows 6-13), just short
// of the cut to the pot garden, after Ferris on the barrel. Bramble sees a leaf moving at the top of the cut and is
// off up it before anyone can stop him; you follow, and come up into the yard on the band at its top (row 15), so
// bramble_and_sallow plays straight away (his run to the tree is its first step). Not once you've met Sallow, nor
// once you're out of Hearth (the woods on, or the dragon beaten), so an old save doesn't get it late. No monsters in
// the street. Walks: from the band to the foot of the cut (22,6), then up it (22,1).
export const GREEN_UP_THE_CUT = {
  id: 'green_up_the_cut',
  room: 'hearth_swept_street',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 19, y: 9, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 18, y: 9, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'camera', to: { x: 22, y: 3 }, ease: 'both' },
    { do: 'say', text: "Between two of the houses a narrow cut goes up through the drift. At the very top of it, something small moves in the wind.\n\nSomething green." },
    { do: 'say', who: 'bramble', text: "{awed}...Ves. VES. That's a LEAF." },
    { do: 'camera', ease: 'both' },
    { do: 'walk', who: 'bramble', to: { x: 22, y: 6 }, fast: true },
    { do: 'walk', who: 'bramble', to: { x: 22, y: 1 }, fast: true },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'say', who: 'ves', text: "{bored}...And he's gone." },
    { do: 'say', who: 'ves', text: "{sly}Come on. Before he eats it." },
    { do: 'walk', who: 'ves', to: { x: 22, y: 6 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 23, y: 6 } },
    { do: 'walk', who: 'player', to: { x: 23, y: 2 }, pace: 50 },
    { do: 'goto', room: 'hearth_pot_garden', spawn: { x: 13, y: 15 } },
  ],
};
