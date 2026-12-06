// THE DRAGON WAKES (draft, 23 November 2026; Ferris's fight and the snatch, 4 Dec 2026): the cave
// mouth at the end of the ember lands (el_cave_mouth; its trigger is the strip across the upper ledge
// at x 24). Ferris's last appearance and the Cinderwyrm's first (decided 15 November: Ferris dies at
// the cave, taken mid-attack, and the dragon comes out of the dark; Bramble keeps his hat).
// Two scenes, with his fight between them:
//   dragon_wakes   Ferris stands on the ledge between you and the mouth, his back to the dark, shaking.
//                  He challenges you "for the right to go in"... and this time he means it: his fight
//                  (src/data/enemies/ferris.js), dressed as the last fight of the story. Half way
//                  through, in the middle of his finishing move, the song cracks, the dark behind him
//                  lights up and the jaws take him, on the battle screen (src/battle/ferrisStage.js).
//                  The fight just stops, and whatever is left of his song is left ringing (`keepMusic`).
//   ferris_taken   Back on the ledge, in the dark and the glow of its fire. The ledge is empty. His shield comes
//                  spinning out of the cave, bangs down, rolls along the ledge to your boot, and rings
//                  down flat. His hat comes down last, turning over and over; Bramble catches it. Then
//                  the head comes out of the mouth: "...Small one. With a light. ...Again." Ves: "Stay
//                  behind me." Bramble steps in front: "...My turn." The Cinderwyrm's fight
//                  (src/data/enemies/cinderwyrm.js, unchanged); beaten, dragon_beaten.
// (How it was before, with no fight and the white flash in the room: notes/scene-backup-2026-12-04/.
// Some of the older stand-in's words are kept: "Seventh of seven. Well. Seventh.", "A hero doesn't come
// AWAY from things!", the shield "against your boot".)
// The cave mouth (el_cave_mouth prop at 15,6) is about six tiles wide; the dragon lies in the opening,
// at x 18. The party comes along the upper ledge from the east (rows 6-10); walks keep to x 21-25.
// The hero never speaks.
export const DRAGON_WAKES = {
  id: 'dragon_wakes',
  room: 'el_cave_mouth',
  once: true,

  actors: [
    // (draft, 27 Nov 2026) Plays the room's Ferris prop (elCaveMouth.js), who has been standing there all along.
    { id: 'tatter', look: 'anim:hd_tatter', x: 21, y: 8, portrait: 'tatter', plays: 'tatter', animation: 'hd_tatter', speed: 0.3 },
    // It comes out of the dark of the mouth (hidden till then), facing east along the ledge.
    { id: 'wyrm', look: 'anim:cinderwyrm_ow_sleep', x: 18, y: 6.05, plays: 'wyrm', centered: true, hidden: true, animation: 'cinderwyrm_ow_sleep', speed: 0.4 },
    { id: 'ves', look: 'prop:vesper_stand', x: 27, y: 7, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 28, y: 9, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'music', song: null },
    { do: 'walk', who: 'player', to: { x: 24, y: 8 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 25, y: 7 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 25, y: 9 } },
    { do: 'face', who: 'player', dir: 'left' },
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'camera', to: { x: 20, y: 7 } },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: 'On the ledge in front of the cave, between you and the dark, somebody small in a great deal of mismatched armour is standing very straight, with his back to it.' },
    { do: 'say', text: 'His helmet is crooked. His ears are flat under it. His sword is shaking, a little, all the way up to the tip.' },
    // (draft, 27 Nov 2026) His theme, one last time: the brave little fanfare, cut off when the dark opens.
    { do: 'music', song: 'ferris' },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_flourish', speed: 0.13, once: true, seconds: 1.1 },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_proud', speed: 0.3 },
    { do: 'say', who: 'tatter', text: '{shout}HALT! ...You took your time.' },
    { do: 'say', who: 'tatter', text: "{proud}I've been here since... a while. Strategically. Waiting for a witness." },
    { do: 'say', who: 'bramble', text: "{worried}Ferris? You've gone all white. Come away from there." },
    { do: 'say', who: 'tatter', text: "{flustered}A hero doesn't come AWAY from things! A hero goes IN! That's the whole..." },
    { do: 'say', who: 'tatter', text: '{proud}Seventh of seven. Well. Seventh. I challenge you. For the right to go in. Sword and sword, so the song gets the right name in it.' },
    { do: 'say', who: 'ves', text: "{determined}Nobody's going in there to be sung about. Put it down, Ferris." },
    { do: 'say', who: 'tatter', text: "{flustered}MAKE me! ...Properly. All three of you. So it counts." },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_flourish', speed: 0.1, once: true, seconds: 0.9 },
    { do: 'animate', who: 'tatter', animation: 'hd_tatter_proud', speed: 0.3 },
    { do: 'say', who: 'tatter', text: '{shout}HAVE AT YOU!' },
    // His fight. It can't be finished: the dragon takes him half way (see the notes at the top).
    // Whatever way it goes, ferris_taken plays after, with his song's last bars still ringing.
    { do: 'battle', enemy: 'ferris', who: 'tatter', noRun: true, noRunText: 'ferris_no_run', after: 'ferris_taken', keepMusic: true },
  ],
};

// (draft, 4 Dec 2026) After the jaws: the empty ledge, the shield, the hat, and what took him.
export const FERRIS_TAKEN = {
  id: 'ferris_taken',
  room: 'el_cave_mouth',
  once: true,

  actors: [
    // It comes out of the dark of the mouth (hidden till then), facing east along the ledge.
    { id: 'wyrm', look: 'anim:cinderwyrm_ow_sleep', x: 18, y: 6.05, plays: 'wyrm', centered: true, hidden: true, animation: 'cinderwyrm_ow_sleep', speed: 0.4 },
    { id: 'ves', look: 'prop:vesper_stand', x: 25, y: 7, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 25, y: 9, portrait: 'bramble', plays: 'bramble' },
    // His shield and his helm (src/data/art/ferrisBattle.js), each out of sight until it comes.
    { id: 'shield', look: 'anim:ferris_shield_spin', x: 18, y: 7, hidden: true },
    { id: 'hat', look: 'anim:ferris_helm_tumble', x: 23, y: 3, hidden: true, front: true },
  ],

  steps: [
    // Straight out of the fight: dark, and that glow. (No music step: his song is still dying away.)
    { do: 'stage', dim: 0.92 },
    { do: 'stage', sky: 0.5 },
    { do: 'walk', who: 'player', to: { x: 24, y: 8 }, pace: 200 },
    { do: 'walk', who: 'ves', to: { x: 25, y: 7 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 25, y: 9 } },
    { do: 'face', who: 'player', dir: 'left' },
    { do: 'face', who: 'ves', dir: 'left' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'camera', to: { x: 21, y: 7 } },
    { do: 'wait', seconds: 0.5 },
    { do: 'stage', dim: 0.12, seconds: 2.2 },
    { do: 'wait', seconds: 2.4 },
    { do: 'say', text: 'When you can see again, the ledge in front of the cave is empty.' },
    { do: 'wait', seconds: 0.9 },
    // The shield: out of the dark spinning, down with a bang, two bounces.
    { do: 'appear', who: 'shield', instant: true },
    { do: 'animate', who: 'shield', animation: 'ferris_shield_spin', speed: 0.035 },
    { do: 'sound', name: 'whoosh' },
    { do: 'toss', who: 'shield', to: { x: 21, y: 8 }, height: 30, bounces: 2, keep: true },
    { do: 'sound', name: 'clink' },
    { do: 'quake', amount: 1, seconds: 0.2 },
    // ...on its rim along the ledge, slower and slower, to your boot...
    { do: 'animate', who: 'shield', animation: 'ferris_shield_roll', speed: 0.07 },
    { do: 'walk', who: 'shield', to: { x: 22, y: 8 }, pace: 34, keep: true },
    { do: 'animate', who: 'shield', animation: 'ferris_shield_roll', speed: 0.11 },
    { do: 'walk', who: 'shield', to: { x: 23, y: 8 }, pace: 18, keep: true },
    // ...where it goes over, and rings down flat like a dropped plate.
    { do: 'sound', name: 'clink' },
    { do: 'animate', who: 'shield', animation: 'ferris_shield_settle', speed: 0.085, once: true, seconds: 1.3 },
    { do: 'sound', name: 'clink' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', text: 'Something round comes spinning out of the dark, rolls the length of the ledge, and rings down flat against your boot. His shield.' },
    { do: 'leave', who: 'shield', seconds: 0.3 },
    { do: 'give', item: 'tatters_shield' },
    // His hat, last: down out of the smoke, turning over and over. Bramble steps under it.
    { do: 'appear', who: 'hat', instant: true },
    { do: 'animate', who: 'hat', animation: 'ferris_helm_tumble', speed: 0.14 },
    { do: 'walk', who: 'bramble', to: { x: 24, y: 9 }, pace: 22, wait: false },
    { do: 'toss', who: 'hat', to: { x: 24, y: 8.4 }, height: 4, airtime: 3.6, bounces: 0, sway: 12, sways: 3, keep: true },
    { do: 'animate', who: 'hat' },
    { do: 'hold', who: 'bramble', what: 'hat', offset: { x: 0, y: -5 } },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', text: 'His hat comes down last, slowly, turning over and over like a leaf. Bramble catches it in both hands.' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'wait', seconds: 1.2 },
    { do: 'stage', dim: 0, seconds: 1.5 },
    // Then it comes out of the dark.
    { do: 'appear', who: 'wyrm', seconds: 2.5 },
    { do: 'animate', who: 'wyrm', animation: 'cinderwyrm_ow_wake', speed: 0.22, once: true, seconds: 2.6 },
    { do: 'animate', who: 'wyrm', animation: 'cinderwyrm_ow_watch', speed: 0.35 },
    { do: 'say', text: 'Out of the dark of the cave, very slowly, comes a head as big as a cart. Black, and old, the hide burnt off its snout down to the bone. Its eye is a slit of fire, and it is looking at the light you carry.' },
    { do: 'say', who: 'wyrm', text: '"...Small one."' },
    { do: 'say', who: 'wyrm', text: '"With a light."' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', who: 'wyrm', text: '"...Again."' },
    { do: 'sound', name: 'boom' },
    { do: 'quake', amount: 2, seconds: 1.4 },
    { do: 'animate', who: 'wyrm', animation: 'cinderwyrm_ow_rise', speed: 0.2, once: true, seconds: 2.4 },
    { do: 'animate', who: 'wyrm', animation: 'cinderwyrm_ow_risen', speed: 0.3 },
    { do: 'say', who: 'ves', text: '{determined}Stay behind me.' },
    // (Its head is out over the ledge as far as x 22: they stand clear of it.)
    { do: 'walk', who: 'ves', to: { x: 24, y: 7 }, pace: 34 },
    { do: 'walk', who: 'bramble', to: { x: 23, y: 9 }, pace: 30 },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'say', text: "Bramble steps out in front of both of you, holding the hat in both hands. He's shaking all over." },
    { do: 'say', who: 'bramble', text: '{scared}...My turn.' },
    { do: 'wait', seconds: 0.5 },
    { do: 'battle', enemy: 'cinderwyrm', who: 'wyrm', noRun: true, noRunText: 'wyrm_no_run', defeated: 'dragon_beaten' },
  ],
};
