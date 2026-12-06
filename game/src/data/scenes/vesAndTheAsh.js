// VES AND THE ASH: the ash heaps are taught here (ash_buried_road, the trigger at x 9, a band right
// across the room just before the gap in the rock spur where the heap is). Ves offers her umbrella;
// a line in brackets says how it works (src/overworld/ashRoad.js). One monster, far off past the crack.
// (27 Nov 2026, draft) Animated: the two come up either side of you; Bramble tries to climb the heap,
// goes in to the knees and has to be pulled back out by his collar. Walks stay this side of the heap
// (x 10-11, rows 6-9), open ash and road; the furzepig keeps to x 16-22.
export const VES_AND_THE_ASH = {
  id: 'ves_and_the_ash',
  room: 'ash_buried_road',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 8, y: 7, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 7, y: 8, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'walk', who: 'ves', to: { x: 10, y: 6 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 10, y: 9 }, ease: 'settle' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'face', who: 'bramble', dir: 'right' },
    { do: 'say', text: 'The road runs into a gap in the rock, and the gap is full: the wind has heaped the ash up in it, soft and grey, as high as your chest.' },
    { do: 'act', who: 'bramble', act: 'brace' },
    { do: 'say', who: 'bramble', text: '{determined}I can climb that.' },
    // Up he goes. And in.
    { do: 'walk', who: 'bramble', to: { x: 11.4, y: 8 }, ease: 'out', arc: 8, pace: 60 },
    { do: 'sound', name: 'stepAsh' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'emote', who: 'bramble', emote: 'sweat', wait: false },
    { do: 'say', who: 'bramble', text: '{scared}...It\'s eating my legs.', shake: true },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'walk', who: 'ves', to: { x: 11, y: 7 } },
    { do: 'act', who: 'ves', act: 'lunge' },
    { do: 'sound', name: 'clack' },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'walk', who: 'bramble', to: { x: 10, y: 9 }, ease: 'back', arc: 5, pace: 50 },
    { do: 'act', who: 'bramble', act: 'land' },
    { do: 'act', who: 'bramble', act: 'shiver' },
    { do: 'say', who: 'ves', text: '{bored}Another foot and we\'d have had to plant you.' },
    { do: 'face', who: 'ves', dir: 'right' },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: '{smile}Stand behind it and point. I\'ll do the rest.' },
    { do: 'say', text: '(Face a heap of ash and press Z, and Ves gives it a gust from her umbrella. The wind carries the ash on ahead of it and drops it where the wind stops. Ash blown into a burning crack puts it out.)' },
  ],
};
