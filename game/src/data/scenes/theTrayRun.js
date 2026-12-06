// THE TRAY RUN (draft, 22 November 2026): coming into the tray run (hearth_tray_run) from the
// square the first time. Hearth's kids sliding down the big drift on tea trays (hearthLife.js), and
// Bramble sees them. Ves gives in. The ride itself is the spare tray at the top (`trayRide`).
// The three stop a step in from the door (rows 18-19). The hero never speaks.
// (27 Nov 2026, draft) More life: Bramble bounces, Ves sighs before giving in, and at "ONCE IS LOADS!" he's
// off at a run toward the slope (9,16) before anyone can change their mind. Open floor at the foot of the run.
export const THE_TRAY_RUN = {
  id: 'the_tray_run',
  room: 'hearth_tray_run',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 1, y: 18, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 1, y: 19, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'ves', to: { x: 3, y: 18 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 4, y: 19 }, wait: false },
    { do: 'walk', who: 'player', to: { x: 5, y: 18 }, pace: 40 },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 15, y: 10 } },
    { do: 'wait', seconds: 1.2 },
    { do: 'say', who: 'bramble', text: "{awed}...They're SLEDGING." },
    { do: 'say', who: 'ves', text: "{surprised}On tea trays." },
    { do: 'face', who: 'bramble', at: 'ves' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}Can we..." },
    { do: 'act', who: 'ves', act: 'sigh' },
    { do: 'say', who: 'ves', text: "{bored}...Once." },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'walk', who: 'bramble', to: { x: 9, y: 16 }, fast: true, wait: false },
    { do: 'say', who: 'bramble', text: "{shout}ONCE IS LOADS!" },
    { do: 'camera' },
  ],
};
