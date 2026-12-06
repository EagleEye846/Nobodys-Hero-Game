// THE MARKS ON THE OAK (draft, 23 November 2026): the first mark of the six heroes (aw_marked_oak, the
// trigger down x 7). The great oak at the bottom of the hollow, too big for the ash to bury. A blaze cut
// in its bark: an arrow pointing north, very old, and under it six marks by six hands, years apart (the
// six of the heralds' Book of Arrivals, area 4: the knight's square, the scholar's writing, the sisters'
// two strokes, the singer's stave, the child's smiling face, and the goat, who chewed the bark). Nobody
// says who they were. And a seventh, fresh: Ferris's. Walks: the three come up to row 8 under the
// blaze. (27 Nov 2026) Animated: Bramble goes along the marks counting, Ves crouches to look at the old
// ones, Bramble bounces at Ferris's, steps up to cut one of their own and Ves shakes her head.
// No monsters in the room. The hero never speaks.
export const THE_MARKS_ON_THE_OAK = {
  id: 'the_marks_on_the_oak',
  room: 'aw_marked_oak',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 5, y: 11, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 5, y: 13, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'ves', to: { x: 11, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 15, y: 8 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 13, y: 8 }, pace: 38 },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 13, y: 5 } },
    { do: 'wait', seconds: 1 },
    { do: 'say', text: "At the bottom of the hollow stands an oak, dead, and too big for the ash to bury. At its foot somebody has cut the bark away to the pale wood, and cut an arrow into it, pointing north." },
    { do: 'say', text: "It's very old. The bark has grown back in over its edges, the way skin grows over a scar." },
    { do: 'say', text: "Under the arrow there are more marks. A square, cut deep and neat. A line of tiny writing. Two strokes side by side. Five lines with a dot on them. A little smiling face." },
    // Bramble goes along the marks, counting, from one end to the other.
    { do: 'walk', who: 'bramble', to: { x: 14, y: 7 }, pace: 24 },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'say', who: 'bramble', text: "{thinking}One, two, three, four, five... and down here something's BITTEN it." },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}That's six! Six different people!" },
    { do: 'walk', who: 'ves', to: { x: 12, y: 7 }, pace: 30 },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'act', who: 'ves', act: 'crouch' },
    { do: 'say', who: 'ves', text: "{thoughtful}Six different knives. Years apart, by the look. That one's grown over. That one hasn't." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'act', who: 'ves', act: 'stand' },
    // (draft, 27 Nov 2026) They don't know who the six were: only that six people came by.
    { do: 'say', who: 'bramble', text: "{thinking}...Six people walked this way." },
    { do: 'say', who: 'ves', text: "{thoughtful}Six people stood just here, years apart. And every one of them went the way the arrow said." },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'say', who: 'bramble', text: "{thinking}Who did the arrow?" },
    { do: 'wait', seconds: 0.8 },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'say', who: 'ves', text: "{thoughtful}Whoever was first." },
    { do: 'wait', seconds: 1 },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'say', text: "Under the six there's one more. It's fresh: the wood is still pale. It's very badly cut, as if with a sword much too big for the job, by somebody standing on tiptoe. It's a seven." },
    { do: 'say', who: 'ves', text: "{bored}...Seventh of seven." },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: "{glee}FERRIS was here!" },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: "{bored}Ferris was here, and wants everybody to know." },
    { do: 'wait', seconds: 0.6 },
    // He steps up to the bark, all ready to cut one of their own.
    { do: 'walk', who: 'bramble', to: { x: 13, y: 7 }, pace: 30 },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{thinking}...Should we do one?" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'wait', seconds: 0.8 },
    { do: 'act', who: 'ves', act: 'shake' },
    { do: 'say', who: 'ves', text: "{thoughtful}No. Not yet." },
    { do: 'act', who: 'bramble', act: 'sigh' },
    { do: 'say', who: 'ves', text: "{smile}Not till we've done something worth cutting." },
    { do: 'camera' },
  ],
};
