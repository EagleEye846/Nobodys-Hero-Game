// PARSNIP'S DISH (draft, 23 November 2026): Z on the water dish by the farmhouse's buried back step
// (aw_roof_farm, the bt_dish prop's `playScene`). A chipped enamel dish with a name painted round the rim.
// Marks read_parsnip_dish (the Barrow Tortoise's "Say its name"). After it, the dish just has words.
// Nobody walks. The hero never speaks.
export const PARSNIP_DISH = {
  id: 'parsnip_dish',
  room: 'aw_roof_farm',
  once: true,
  sees: ['read_parsnip_dish'],

  actors: [],

  steps: [
    { do: 'say', text: "A water dish, chipped, the white enamel worn through to the black. Round the rim, in a child's careful paint, one letter at a time: PARSNIP." },
    { do: 'say', text: "There's a little ash in the bottom of it, and nothing else." },
  ],
};
