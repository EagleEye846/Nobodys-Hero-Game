// MR PENNY'S ERRAND (draft, 25 November 2026): the first time you come up to the counter in Cinderford's post
// office (fd_post_office, the trigger along row 8). Mr Penny, a very old pigeon, still sorting the post, asks
// you to carry three letters back to Hearth: one to the Ashbys' house (Haw sweeps that step). He gives you the
// bundle (LETTERS FOR HEARTH, gear `penny_letters`). An errand for later: the walk back to Hearth.
// (27 Nov 2026) The trigger is a band just inside the door (row 10); Penny's actor takes his place at the table
// (plays his npc id), looks up, and goes to the pigeonholes for the letters himself.
export const MR_PENNYS_ERRAND = {
  id: 'mr_pennys_errand',
  room: 'fd_post_office',
  once: true,

  actors: [
    { id: 'penny', look: 'anim:fd_penny', x: 13, y: 5, plays: 'cinderford_penny', animation: 'fd_penny', speed: 0.35 },
    { id: 'ves', look: 'prop:vesper_stand', x: 9, y: 10, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 11, y: 10, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 13, y: 7 }, pace: 40 },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'walk', who: 'ves', to: { x: 11, y: 7 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 15, y: 7 } },
    { do: 'say', text: "An old grey pigeon in a postmaster's cap is sorting letters at a table, peering at each one through half-moon spectacles. He doesn't look up." },
    { do: 'face', who: 'penny', dir: 'left' },
    { do: 'say', who: 'penny', text: "Counter's open. Post isn't in. Never is. You sort what you've got." },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{surprised}SOMEBODY'S HERE!" },
    { do: 'act', who: 'penny', act: 'startle' },
    { do: 'face', who: 'penny', dir: 'down' },
    { do: 'say', who: 'penny', text: "...No need to shout. I'm old, not gone." },
    { do: 'say', who: 'penny', text: 'Penny. Postmaster. Everybody else went. Somebody has to mind the post.' },
    { do: 'say', who: 'ves', text: '{thoughtful}...Went where?' },
    { do: 'act', who: 'penny', act: 'sigh' },
    { do: 'say', who: 'penny', text: 'West. Down the road, the day it came. And they never wrote. Not one of them.' },
    { do: 'wait', seconds: 0.8 },
    { do: 'face', who: 'penny', at: 'bramble' },
    { do: 'say', who: 'penny', text: 'Come from the west, have you? Through Hearth?' },
    { do: 'act', who: 'bramble', act: 'nod' },
    { do: 'say', who: 'bramble', text: '{proud}They gave us SOUP.' },
    { do: 'say', who: 'penny', text: "Then there's still a Hearth. Hm." },
    // He goes along to the pigeonholes himself, slowly, and comes back with three letters.
    { do: 'walk', who: 'penny', to: { x: 13, y: 4 }, pace: 30 },
    { do: 'walk', who: 'penny', to: { x: 4, y: 4 }, pace: 46 },
    { do: 'face', who: 'penny', dir: 'up' },
    { do: 'act', who: 'penny', act: 'lunge' },
    { do: 'sound', name: 'page' },
    { do: 'wait', seconds: 0.5 },
    { do: 'walk', who: 'penny', to: { x: 13, y: 4 }, pace: 46 },
    { do: 'walk', who: 'penny', to: { x: 13, y: 5 }, pace: 30 },
    { do: 'face', who: 'penny', dir: 'down' },
    { do: 'say', text: 'He squares off three letters, and ties them up with red string.' },
    { do: 'say', who: 'penny', text: "For Hearth folk. Been waiting a hundred years for somebody going that way. One's for the Ashbys' house. The one with the step." },
    { do: 'give', item: 'penny_letters' },
    { do: 'say', who: 'ves', text: "{smile}We're going the other way. But we'll take them. Eventually." },
    { do: 'act', who: 'penny', act: 'nod' },
    { do: 'say', who: 'penny', text: "Eventually's fine. That's the post." },
    { do: 'face', who: 'penny', dir: 'left' },
  ],
};
