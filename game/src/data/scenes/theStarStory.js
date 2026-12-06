// THE STAR STORY (2026-11-17, draft): further down the valley road, after the fallen giant (the_valley_road), the
// first stars are out. Bramble asks Ves if she knows the story of the star that fell, a hundred years ago: everybody
// grew up on it. His is his grandad's (very bright, cows giving milk at midnight, a HUNDRED pieces); hers is the one
// they told at the chapel (slow as a feather, low over the old city, nobody knew where it landed). The bits of
// the star are meant to grant wishes, which is all the guardians later on ever wanted. So from here on, both of
// them know what a fallen star is, and a shard when they see one.
// With the Fallen Star at your side, Bramble points out that it's in the story too. Ves is on your back (the
// piggyback across the marsh): she talks, but isn't anywhere else to be seen. The hero never speaks.
export const THE_STAR_STORY = {
  id: 'the_star_story',
  room: 'valley_road',
  once: true,

  actors: [
    { id: 'bramble', look: 'prop:bramble_stand', x: 21, y: 8, portrait: 'bramble', plays: 'bramble' },
    { id: 'ves', look: 'prop:vesper_hurt', x: 0, y: 0, portrait: 'vesper_bare', hidden: true },
  ],

  steps: [
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'wait', seconds: 0.8 },
    { do: 'say', who: 'bramble', text: '{thinking}Ves. Do you know the story about the star that fell?' },
    { do: 'say', who: 'ves', text: '{bored}Everybody knows the star that fell, Bramble.' },
    { do: 'face', who: 'bramble', dir: 'left' },
    { do: 'say', who: 'bramble', text: '{glee}Grandad says it was so bright the cows gave milk in the middle of the night. And it broke into a HUNDRED pieces when it landed. A hundred years ago!' },
    { do: 'say', who: 'ves', text: '{proud}The way they told it at the chapel, it came down slow, like a feather. Low over the old city. And nobody ever found where it landed.' },
    { do: 'say', who: 'ves', text: '{smile}No cows.' },
    { do: 'say', who: 'bramble', text: '{determined}There were cows.' },
    // With the sword: it's in the story too.
    { do: 'say', wields: 'fallen_star', who: 'bramble', text: '{proud}Somebody found where it landed. It was in a rock in the Hushwood, and now it\'s on SWORD\'S belt.' },
    { do: 'say', wields: 'fallen_star', who: 'ves', text: '{surprised}...That\'s what that is? I thought it was just a nice sword.' },
    { do: 'say', who: 'ves', text: '{thoughtful}They say if you find a bit of it, you get a wish.' },
    { do: 'say', who: 'bramble', text: '{glee}What would you wish for?' },
    { do: 'say', who: 'ves', text: '{bored}A cart.' },
  ],
};
