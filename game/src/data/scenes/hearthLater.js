// HEARTH, LATER (draft, 26 November 2026): two small scenes for coming back to Hearth.
// The hero never speaks. No monsters in either room (a town).

// NOT A TUESDAY: the swept street (hearth_swept_street), by the rain barrel Ferris stood on (25,7), the first
// time you pass it after the Cinderwyrm (dragon_beaten: on the way home at dawn, or any time after the chapter
// ends). Bramble has Ferris's hat. He tries it on at the barrel, and tries the BEHOLD. Nobody looks up; the
// stoat, from her step down the street, says what she said the first time. He keeps the hat.
// Walks: Bramble to the foot of the barrel (25,8), the hero and Ves beside him on the street (rows 8-9). The
// sweepers (6,7), (16,7), (37,7) are props, off every walk.
export const NOT_A_TUESDAY = {
  id: 'not_a_tuesday',
  room: 'hearth_swept_street',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 28, y: 8, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 27, y: 9, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'bramble', to: { x: 25, y: 8 }, pace: 34 },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'walk', who: 'player', to: { x: 26, y: 9 }, pace: 40, wait: false },
    { do: 'walk', who: 'ves', to: { x: 27, y: 8 } },
    { do: 'face', who: 'player', at: 'bramble' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', text: "Bramble has stopped at the rain barrel halfway up the street. There's nobody standing on it." },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: "He takes the hat out from under his arm, turns it round the right way, and puts it on. It comes down over both ears and most of his eyes." },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'say', who: 'bramble', text: "{determined}...Behold." },
    { do: 'wait', seconds: 0.9 },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'say', text: "Nobody looks up. The sweeping goes on. Swish. Swish." },
    { do: 'say', text: "Then the sweeping stops. From her step, down at the end of the street, the stoat says, \"It isn't Tuesday, love.\"" },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: "\"...Louder than that, though. He'd have said so.\"" },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: "{shout}BEHOLD!" },
    { do: 'wait', seconds: 0.5 },
    { do: 'say', text: "Swish. Swish." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{grin}I can't see ANYTHING in this." },
    { do: 'walk', who: 'bramble', to: { x: 26, y: 8 }, pace: 30 },
    { do: 'say', who: 'ves', text: "{laughing}It suits you. What there is of you under it." },
    { do: 'say', who: 'bramble', text: "{thinking}It'll fit when I'm bigger. I'll have got good at the behold by then." },
    { do: 'say', text: "He takes it off again, carefully, with both hands, and tucks it back under his arm." },
  ],
};

// THE POST GETS THROUGH: the north trench (hearth_north_trench), walking up to Haw at the foot of his tower
// with Mr Penny's bundle (gear `penny_letters`, from Cinderford's post office: mr_pennys_errand). Haw sweeps
// the Ashbys' step, so the Ashbys' letter comes to him. He takes the three (the other two he'll see to), and
// reads Tom Ashby's out: the Cinderford brigade's answer to a boy of eight, a hundred years late, with a
// button in it. The button is yours to keep (gear `brigade_button`); the letter goes under Tom's door.
// The trigger is a band right across the trench just past Haw (row 15, 27 Nov 2026), from either way. Nobody walks far: Ves and Bramble step in
// from where they follow. Haw's lines are in quotes, like his first scene (he has no portrait).
export const THE_POST_GETS_THROUGH = {
  id: 'the_post_gets_through',
  room: 'hearth_north_trench',
  once: true,

  actors: [
    { id: 'haw', look: 'prop:hd_haw', x: 10, y: 12, plays: 'hearth_haw', animation: 'hd_haw', speed: 0.6 },
    { id: 'ves', look: 'prop:vesper_stand', x: 8, y: 15, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 11, y: 15, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 10, y: 14 }, pace: 40 },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'walk', who: 'ves', to: { x: 8, y: 14 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 12, y: 14 } },
    { do: 'face', who: 'ves', at: 'haw' },
    { do: 'face', who: 'bramble', at: 'haw' },
    { do: 'say', text: "Haw looks at the bundle under your arm for some time before he says anything. The red string. The old stamps." },
    { do: 'say', who: 'haw', text: '"That\'s a Cinderford knot. ...Is there still a Cinderford?"' },
    { do: 'say', who: 'bramble', text: "{glee}There's a pigeon! He's VERY old. He said eventually was fine." },
    { do: 'act', who: 'haw', act: 'shake' },
    { do: 'say', who: 'haw', text: '"Penny. Well. He would."' },
    { do: 'take', item: 'penny_letters' },
    { do: 'say', text: "He takes the three letters and reads the fronts, slowly, holding each one out at the full length of his wing." },
    { do: 'say', who: 'haw', text: '"Pell. Nan will have that. ...The smithy. That\'ll keep."' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', who: 'haw', text: '"Master T. Ashby. The last house."' },
    { do: 'face', who: 'haw', dir: 'left' },
    { do: 'wait', seconds: 1.2 },
    { do: 'say', text: "He looks across at the swept step for a while. Then he opens the letter, and reads it out to the three of you, since there's nobody else left for it to belong to." },
    { do: 'face', who: 'haw', dir: 'down' },
    { do: 'say', who: 'haw', text: '"Dear Master Ashby. The Brigade thanks you for your letter. We regret that we cannot take on a fireman aged eight."' },
    { do: 'say', who: 'haw', text: '"Please find enclosed one button, off the Captain\'s own coat. Write again when you are taller."' },
    { do: 'wait', seconds: 0.8 },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{smile}Eight. And they wrote back. That's a good brigade." },
    { do: 'face', who: 'ves', at: 'haw' },
    { do: 'act', who: 'haw', act: 'nod' },
    { do: 'say', who: 'haw', text: '"He\'d have been waiting on that. He never said. He made hinges."' },
    { do: 'say', text: "Something small and bright slides out of the envelope into his wing. He holds it out." },
    { do: 'say', who: 'haw', text: '"You carried it. A thing that\'s been posted ought to end up with somebody."' },
    { do: 'give', item: 'brigade_button' },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'walk', who: 'bramble', to: { x: 11, y: 14 }, fast: true },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}It's got a little helmet on it! And an axe!" },
    { do: 'say', who: 'haw', text: '"The letter I\'ll put under his door. That part\'s his."' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', who: 'haw', text: '"...A hundred years. Tell Penny it got here. If you\'re ever going that way."' },
    { do: 'say', who: 'ves', text: "{smile}Eventually." },
  ],
};
