// BRAMBLE TAKES AN EMBER (draft, 23 November 2026): the embers are taught here (aw_charcoal_ring, the
// trigger across the way in from the lane, row 16 (moved there 27 Nov 2026), as you come up into the clearing). The charcoal burners' clamp in the middle of the
// clearing is still smouldering after a hundred years. Bramble goes round to the vent in its side, puts
// his arm in, and comes out with an ember in his bare hands. It doesn't hurt him: his mum always made
// him get the bread out of the oven. That's the whole of it, a joke, never a mystery (23 Nov 2026). He's holding it when the scene ends (the room's embers.handAfter). A line in
// brackets says how it works (src/overworld/embers.js). Walks: Bramble to the clamp's east side (17,10),
// Ves to (15,12), you to (17,11); the kindle beetle keeps to row 11 east of x 19. The hero never speaks.
export const BRAMBLE_TAKES_EMBER = {
  id: 'bramble_takes_ember',
  room: 'aw_charcoal_ring',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 13, y: 15, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 15, y: 15, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'ves', to: { x: 15, y: 12 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 18, y: 12 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 17, y: 11 }, pace: 44 },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 14, y: 8 } },
    { do: 'say', text: "In the middle of the clearing stands a dome of turf as big as a cottage. A thread of smoke goes up from the top of it, straight and thin, as if it has been going up like that for a very long time." },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'say', who: 'ves', text: "{bored}Somebody's been cooking something for a hundred years." },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'walk', who: 'bramble', to: { x: 17, y: 10 }, pace: 34 },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'say', who: 'bramble', text: "{glee}There's a hole in the side! It's all red in there. It's WARM." },
    { do: 'wait', seconds: 0.5 },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'ember' },
    { do: 'say', text: "Before anybody can say anything, Bramble has put his arm in up to the elbow." },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'ves', act: 'startle' },
    { do: 'walk', who: 'ves', to: { x: 16, y: 11 }, fast: true },
    { do: 'say', who: 'ves', text: "{scared}BRAMBLE." },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'sound', name: 'flare' },
    { do: 'say', text: "He turns round with his hands cupped together, and in them, glowing, is an ember." },
    // She backs off a step from it.
    { do: 'walk', who: 'ves', to: { x: 15, y: 11 }, ease: 'back', pace: 40 },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{scared}Put it DOWN. That's fire. You're holding FIRE." },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'say', who: 'bramble', text: "{thinking}...It doesn't hurt." },
    { do: 'wait', seconds: 0.7 },
    { do: 'act', who: 'bramble', act: 'nod' },
    { do: 'say', who: 'bramble', text: "{thinking}It never has. Mum always made me get the bread out of the oven." },
    { do: 'act', who: 'ves', act: 'shake' },
    { do: 'say', who: 'ves', text: "{surprised}...That's not a normal thing, Bramble." },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{proud}It is for me." },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: "The ember in his hands is already a little less bright than it was." },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: "{bored}Well, don't stand there admiring it. It's going out." },
    { do: 'say', text: "(Bramble can carry an ember. It cools as he walks, and warms right up next to anything still burning, like a crack in the ground. Press Z on something dry to set it alight, or on a fire to take a new ember.)" },
    { do: 'camera' },
  ],
};
