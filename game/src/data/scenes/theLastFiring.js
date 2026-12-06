// THE LAST FIRING (draft, 24 November 2026; made optional 27 November 2026): the secret inside kiln 5
// (kw_last_firing). Z on the slate on its post (13,8): LAST FIRING. LEAVE TILL MORNING. MIND THE CUPS. Shelf on
// shelf of glazed cups, every one perfect, never taken out. Bramble promises to mind them hardest, steps back
// proudly, and the whole shelf chinks. No monsters. Walks keep to x 10-12, rows 5-8.
export const THE_LAST_FIRING = {
  id: 'the_last_firing',
  room: 'kw_last_firing',
  once: true,
  // Played from a prop (playScene), so it marks itself seen: the slate's Z goes back to its own words.
  sees: ['the_last_firing'],

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 7, y: 13, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 9, y: 13, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 11, y: 8 }, pace: 36 },
    { do: 'walk', who: 'ves', to: { x: 10, y: 7 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 12, y: 7 }, ease: 'settle' },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'camera', to: { x: 8, y: 6 } },
    { do: 'say', text: "Inside kiln 5 it's warm and dark and smells of a long time ago. Round the walls, shelf on shelf: cups. Hundreds of them, glazed sea-green and honey, and every one of them perfect." },
    { do: 'camera' },
    { do: 'act', who: 'bramble', act: 'look' },
    { do: 'say', who: 'bramble', text: "{awed}They're all still WHOLE." },
    { do: 'say', text: "On a post by the wall, a slate, in a big careful hand: KILN 5. LAST FIRING. LEAVE TILL MORNING. MIND THE CUPS." },
    { do: 'wait', seconds: 0.8 },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'say', who: 'ves', text: "{smile}...We'll mind them. {bored}Bramble, that means don't touch them." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'say', who: 'bramble', text: "{proud}I'll mind them hardest." },
    // He steps back, proudly, into the shelf behind him.
    { do: 'walk', who: 'bramble', to: { x: 12, y: 5 }, ease: 'out', pace: 40 },
    { do: 'sound', name: 'clink' },
    { do: 'quake', amount: 0.3, seconds: 0.5 },
    { do: 'emote', who: 'bramble', emote: '!', wait: false },
    { do: 'emote', who: 'ves', emote: 'sweat' },
    { do: 'say', text: "Behind him, all along the shelf, the cups chink against each other. And chink. And settle." },
    { do: 'wait', seconds: 0.8 },
    { do: 'walk', who: 'bramble', to: { x: 12, y: 7 }, pace: 12 },
    { do: 'say', who: 'ves', text: "{bored}...Hardest." },
  ],
};
