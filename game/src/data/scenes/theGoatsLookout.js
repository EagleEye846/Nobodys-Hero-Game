// THE GOAT'S LOOKOUT: up onto the top of the crag from the last ledge (camps_goat_crag, the
// trigger at x 3-9, rows 3-7), the fourth old camp, the goat's alone. Bramble finds the goat's bell; Ves
// remembers the heralds' book ("We're not sure the goat counts"); Bramble is sure. (Bramble's "They all
// went that way" means one at a time: the six never met.) Then the view east: the grey
// goes on, and at the edge of everything it turns red. Nobody answers Bramble's question. Ves gets
// them moving again with something dry. No monsters; the walks keep to the top tier. (draft)
// (draft, 28 Nov 2026) FERRIS'S FOURTH APPEARANCE (chapter-6-plan.md, "The antagonist", appearance 4) is
// in the middle of it now. He's already up on the rocks over the lookout (21,2: a prop in the room until
// the scene, so he's there to be spotted as you come up; the scene's actor plays him, cast 'tatter'),
// sitting very still, looking at the red. Nobody notices him until he says what it is. He's gone pale;
// the cave is "very close and I've decided not to go in yet. Strategically." No fanfare: only the quiet
// "heart" part of his theme, under the first question he's ever asked anybody: "What does it sound like?
// When you're not scared?" Ves answers him, dry, and not unkindly. He goes off east over the rocks without
// a flourish. The first crack in the mask.
// If he took the scholar's tea (ferris_at_the_helm, the_oldest_camp), he drops the tin down unopened
// (20,6): it's a prop there afterward (camps_goat_crag, `afterAll`), so the tea is never lost. A save that
// saw the old the_oldest_camp gets him here without the tea lines.
// The bell and the goat come first, as they were; Bramble's question and the bell's tunk still end it.
export const THE_GOATS_LOOKOUT = {
  id: 'the_goats_lookout',
  room: 'camps_goat_crag',
  once: true,

  actors: [
    { id: 'tatter', look: 'anim:hd_tatter', x: 21, y: 2, portrait: 'tatter', plays: 'tatter', animation: 'hd_tatter', speed: 0.3 },
    { id: 'tin', look: 'prop:lc_tea_tin', x: 21, y: 2, hidden: true },
    { id: 'ves', look: 'prop:vesper_stand', x: 4, y: 6, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 5, y: 7, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    // (draft, 28 Nov 2026) Ferris sits through all of it, knees up, up on the rocks.
    { do: 'act', who: 'tatter', act: 'crouch', wait: false },
    { do: 'say', text: 'At the top of the crag the wind is cleaner. For the first time in days it smells of something besides ash. Hot stone, maybe.' },
    // (27 Nov 2026) All three walk along the top together; Bramble runs on ahead and knocks the bell.
    { do: 'walk', who: 'player', to: { x: 14, y: 5 }, pace: 40, wait: false },
    { do: 'walk', who: 'ves', to: { x: 12, y: 5 }, pace: 38, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 18, y: 5 }, fast: true },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'clink' },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'say', who: 'bramble', text: '{surprised}There\'s a BELL up here!' },
    { do: 'say', text: 'A little brass bell on a frayed cord, hung over a snag of root. A goat\'s bell. Under the lip of the rock, a round hollow where something slept curled up, with a few white hairs caught in it.' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'act', who: 'ves', act: 'look' },
    { do: 'say', who: 'ves', text: '{surprised}..."Four. A goat."' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: '{thinking}What?' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{smile}The heralds\' book. Number four was a goat. "We\'re not sure the goat counts."' },
    { do: 'wait', seconds: 0.8 },
    { do: 'act', who: 'bramble', act: 'nod' },
    { do: 'say', who: 'bramble', text: '{determined}The goat counts.' },
    { do: 'wait', seconds: 1 },
    { do: 'say', who: 'ves', text: '{smile}...The goat counts.' },
    { do: 'act', who: 'ves', act: 'shake' },
    { do: 'say', who: 'ves', text: '{laughing}And it got the best spot. Of course it did.' },
    { do: 'wait', seconds: 0.8 },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'camera', to: { x: 21, y: 3 } },
    { do: 'wait', seconds: 1.2 },
    { do: 'say', text: 'From up here you can see a long way. The grey goes on and on.\n\nThen, at the very edge of everything, it turns red. The sky over it glows, low and steady, like a coal somebody keeps on blowing.' },
    { do: 'wait', seconds: 1.6 },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'say', who: 'bramble', text: '{scared}Is that the sun coming up?' },
    { do: 'say', who: 'ves', text: '{thoughtful}Wrong side for the sun.' },
    // (draft, 4 Dec 2026) The aim, in sight for the first time.
    { do: 'say', who: 'bramble', text: '{scared}Then what IS it?' },
    { do: 'say', who: 'ves', text: "{thoughtful}Whatever's burning." },
    { do: 'wait', seconds: 0.8 },
    // (draft, 28 Nov 2026) A small voice from up on the rocks. He's been there all along.
    { do: 'say', who: 'tatter', text: '{sad}...It\'s the cave.' },
    { do: 'emote', who: 'ves', emote: '!', wait: false },
    { do: 'act', who: 'bramble', act: 'startle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: 'Up on the rocks over the lookout, with his knees pulled up and six coats round him, sits Ferris. He\'s been there the whole time.\n\nHe\'s gone pale, right to the tips of his ears.' },
    { do: 'say', who: 'bramble', text: '{surprised}FERRIS! Were you up there the WHOLE time?' },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_talk', speed: 0.4 },
    { do: 'say', who: 'tatter', text: '{flustered}That\'s the cave. Under the red.' },
    { do: 'say', who: 'tatter', text: '{flustered}It\'s very close, and I\'ve decided not to go in yet. Strategically.' },
    { do: 'say', who: 'ves', text: '{bored}Strategically.' },
    { do: 'say', who: 'tatter', text: '{flustered}A hero picks his moment! ...It isn\'t this one.' },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter', speed: 0.3 },
    // Only if he took the scholar's tea at the knight's camp: it comes back, unopened.
    { do: 'act', who: 'bramble', act: 'hop', after: 'ferris_at_the_helm' },
    { do: 'say', after: 'ferris_at_the_helm', who: 'bramble', text: '{angry}And you took the TEA! It said for whoever comes NEXT!' },
    { do: 'say', after: 'ferris_at_the_helm', who: 'tatter', text: '{flustered}I DID come next.' },
    { do: 'wait', seconds: 0.8, after: 'ferris_at_the_helm' },
    { do: 'appear', who: 'tin', instant: true, after: 'ferris_at_the_helm' },
    { do: 'sound', name: 'whoosh', after: 'ferris_at_the_helm' },
    { do: 'toss', who: 'tin', to: { x: 20, y: 6 }, height: 26, bounces: 1, airtime: 0.7, after: 'ferris_at_the_helm' },
    { do: 'sound', name: 'clink', after: 'ferris_at_the_helm' },
    { do: 'say', after: 'ferris_at_the_helm', text: 'A tin comes down off the rocks and lands in the ash below him. The wax round the lid hasn\'t been touched.' },
    { do: 'say', after: 'ferris_at_the_helm', who: 'tatter', text: '{sad}I didn\'t open it. I sat and looked at it. ...It\'s not a drink for one.' },
    { do: 'wait', seconds: 1 },
    // The question. No fanfare: only the quiet part of his theme.
    { do: 'music', song: 'ferris', section: 'heart' },
    { do: 'say', text: 'He looks out at the red for a long while. When he speaks again it isn\'t his barrel voice. It\'s a good deal smaller.' },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_talk', speed: 0.4 },
    { do: 'say', who: 'tatter', text: '{sad}...What does it sound like? When you\'re not scared?' },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter', speed: 0.3 },
    { do: 'wait', seconds: 1.4 },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'ves', text: '{thoughtful}...It doesn\'t sound like anything.' },
    { do: 'say', who: 'ves', text: '{bored}That\'s how you tell. Nobody\'s shouting.' },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_talk', speed: 0.22 },
    { do: 'say', who: 'tatter', text: '{flustered}I don\'t SHOUT. I ANNOUNCE.' },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter', speed: 0.3 },
    { do: 'say', who: 'ves', text: '{smile}Then announce a bit quieter. You might hear it.' },
    { do: 'wait', seconds: 1.4 },
    { do: 'act', who: 'tatter', act: 'stand' },
    { do: 'say', who: 'tatter', text: '{sad}...Quieter.' },
    { do: 'wait', seconds: 0.6 },
    // He goes: over the rocks to the east, and no flourish.
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_walk', speed: 0.14 },
    { do: 'toss', who: 'tatter', to: { x: 23, y: 1 }, height: 8, bounces: 0, airtime: 0.5 },
    { do: 'leave', who: 'tatter', seconds: 0.4 },
    { do: 'say', text: 'He gets up, and goes away east over the rocks. No flourish. For once he doesn\'t tell anybody where he\'s going.' },
    { do: 'music', song: 'lastCamp' },
    { do: 'wait', seconds: 1 },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'wait', seconds: 0.6 },
    // He edges back along the top, nearer the others.
    { do: 'walk', who: 'bramble', to: { x: 16, y: 5 }, pace: 22 },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', who: 'bramble', text: '{worried}...Whoever left those old camps went that way. Didn\'t they.' },
    { do: 'wait', seconds: 1.8 },
    { do: 'sound', name: 'clink' },
    { do: 'say', text: 'Nobody answers him. In the wind, the goat\'s bell says tunk, very quietly.' },
    { do: 'wait', seconds: 1 },
    { do: 'camera' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{bored}Come on. Before you notice how high up you are.' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'say', who: 'bramble', text: '{scared}...I\'ve noticed.' },
  ],
};
