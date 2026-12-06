// WOODS UNDER ASH (draft, 23 November 2026): the top of the last lane (aw_last_lane, the trigger along
// row 9), the first sight of the buried wood: the crowns of the trees standing up out of the ash, as far
// as you can see. The three come up two tiles. (27 Nov 2026) Animated: Bramble looks about for the rest of
// the trees and stamps to check; Ves tiptoes a step ("Walk softly"), and Bramble tiptoes after her.
// No monsters in the room. The hero never speaks.
export const WOODS_UNDER_ASH = {
  id: 'woods_under_ash',
  room: 'aw_last_lane',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 10, y: 11, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 12, y: 11, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'ves', to: { x: 10, y: 9 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 9 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 12, y: 8 }, pace: 40 },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 14, y: 4 } },
    { do: 'wait', seconds: 1.2 },
    { do: 'say', text: "The lane comes up out of its cutting, and there's the wood.\n\nOr the top of it. Black branches stand up out of the ash in their thousands, like the posts of a pier when the tide is in." },
    { do: 'wait', seconds: 0.6 },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'say', who: 'bramble', text: "{thinking}...Where's the rest of the trees?" },
    { do: 'face', who: 'ves', dir: 'down' },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: "{bored}Down there. Under us." },
    // He looks at his feet. He stamps, once, to check.
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'sound', name: 'thud' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'say', who: 'bramble', text: "{scared}We're standing on a WOOD?" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{sly}Walk softly. Don't wake it." },
    // She tiptoes off up the lane. He tiptoes after her, very carefully, arms out.
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'walk', who: 'ves', to: { x: 10, y: 7 }, pace: 14, wait: false },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'walk', who: 'bramble', to: { x: 13, y: 8 }, pace: 10 },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'say', who: 'bramble', text: "{worried}...Can a wood wake up?" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'ves', act: 'shake' },
    { do: 'say', who: 'ves', text: "{smile}Not this one. Come on." },
    { do: 'camera' },
  ],
};
