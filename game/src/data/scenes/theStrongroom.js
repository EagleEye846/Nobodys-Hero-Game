// THE STRONGROOM (draft, 25 November 2026; made optional 27 November 2026): the bank's strongroom, the secret off
// Cinderford's market place (fd_strongroom), dropped into through the skylight. Z on the pay packets on their
// shelves (12,3): Bramble takes one down, is told to put it back, and tidies the whole shelf. The envelope FOR THE
// NEXT MAYOR is the strongbox's own words. No monsters.
export const THE_STRONGROOM = {
  id: 'the_strongroom',
  room: 'fd_strongroom',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the shelf's Z goes back to its own words.
  sees: ['the_strongroom'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 8, y: 7, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 10, y: 7, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 11, y: 5 }, pace: 40 },
    { do: 'walk', who: 'ves', to: { x: 9, y: 5 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 12, y: 4 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'say', text: "A strongroom. Shelves of brown envelopes, one for every worker in the town, each with a name on it, and the week's pay inside." },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'coins' },
    { do: 'face', who: 'bramble', dir: 'down' },
    { do: 'say', text: 'Bramble takes one down and holds it up. It chinks.' },
    { do: 'say', who: 'bramble', text: '{awed}...We robbed a BANK.' },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: '{bored}We fell into one. Put it back.' },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'say', who: 'bramble', text: "{sheepish}I was only holding it." },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'act', who: 'bramble', act: 'lunge' },
    { do: 'sound', name: 'page' },
    { do: 'wait', seconds: 0.4 },
    { do: 'act', who: 'bramble', act: 'fidget' },
    { do: 'sound', name: 'page' },
    { do: 'say', text: 'He puts it back. Then he straightens it. Then he straightens the ones either side of it, and dusts the shelf with his sleeve.' },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'ves', text: "{smile}The tidiest bank robbery there's ever been." },
  ],
};
