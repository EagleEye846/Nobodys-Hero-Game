// HEARTH WELCOME (draft, 22 November 2026): just inside the gate (hearth_gate_trench), the first
// time in. The trench the folk dug to let you in: fresh, crooked, walls higher than your head,
// somebody sweeping somewhere ahead. Tamp, the old mole who digs the gate, leaning on his shovel
// (7,10, below the way in); Delve still digging by the gate (a prop, 6,7). Nobody walks far: the
// three come a few steps in along row 8-9. The hero never speaks.
// (27 Nov 2026, draft) More life: Tamp stops digging and steps out of his corner to (6,10) to talk, and
// goes back to his shovel at the end; nods, shrugs and hops between the lines.
export const HEARTH_WELCOME = {
  id: 'hearth_welcome',
  room: 'hearth_gate_trench',
  once: true,

  actors: [
    { id: 'tamp', look: 'prop:hd_tamp', x: 7, y: 10, animation: 'hd_tamp', speed: 0.5 },
    { id: 'ves', look: 'prop:vesper_stand', x: 2, y: 8, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 2, y: 9, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'ves', to: { x: 4, y: 8 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 4, y: 9 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 5, y: 8 }, pace: 40 },
    { do: 'face', who: 'player', dir: 'right' },
    { do: 'wait', seconds: 0.6 },
    { do: 'say', text: "Inside the gate the ash has been cut back by spades, shelf by shelf, into a trench a little wider than a barrow. The walls go up higher than your head. Somewhere ahead, somebody is sweeping." },
    { do: 'face', who: 'player', dir: 'down' },
    { do: 'face', who: 'ves', at: 'tamp' },
    { do: 'face', who: 'bramble', at: 'tamp' },
    { do: 'animate', who: 'tamp' },
    { do: 'walk', who: 'tamp', to: { x: 6, y: 10 }, pace: 20 },
    { do: 'face', who: 'tamp', at: 'player' },
    { do: 'say', who: 'tamp', text: '"Mind the edges. They\'re new."' },
    { do: 'act', who: 'tamp', act: 'nod' },
    { do: 'say', who: 'tamp', text: '"Tamp. I do the gate. Every night the ash fills it, and every morning I dig it out again. Seventy years, near enough."' },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'say', who: 'bramble', text: "{awed}Every MORNING?" },
    { do: 'face', who: 'tamp', at: 'bramble' },
    { do: 'act', who: 'tamp', act: 'sigh' },
    { do: 'say', who: 'tamp', text: '"Somebody\'s got to. Else it\'d just be ash, wouldn\'t it. Ash with people under."' },
    { do: 'say', who: 'ves', text: "{smile}People and soup." },
    { do: 'face', who: 'tamp', at: 'ves' },
    { do: 'act', who: 'tamp', act: 'nod' },
    { do: 'say', who: 'tamp', text: '"People and soup. The Banked Fire, up the street. Tell Wether I sent you. He\'ll give you the good bowls."' },
    { do: 'wait', seconds: 0.8 },
    { do: 'face', who: 'tamp', at: 'player' },
    { do: 'say', who: 'tamp', text: '"...The Hart let you by."' },
    { do: 'act', who: 'tamp', act: 'shake' },
    { do: 'walk', who: 'tamp', to: { x: 7, y: 10 }, pace: 20 },
    { do: 'animate', who: 'tamp', animation: 'hd_tamp', speed: 0.5 },
    { do: 'say', text: "He says it again, quieter, to the ash, and shakes his head, and goes back to his shovel." },
    { do: 'say', who: 'tamp', text: '"Well. Well."' },
  ],
};
