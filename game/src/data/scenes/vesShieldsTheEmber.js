// VES SHIELDS THE EMBER (draft, 23 November 2026): the wind bridge (el_wind_bridge). Not on a trigger tile:
// emberLands.js plays it the first time a gust comes up the chasm at the ember while Bramble carries it out
// on the bridge (the room's `windBridge.firstScene`), wherever on the bridge you are. So no walks: only
// faces, the umbrella, and the words. Ves finds out the umbrella works as a windbreak there and then, and
// says so. After it, standing still with her near him in a gust is how the ember gets across.
export const VES_SHIELDS_THE_EMBER = {
  id: 'ves_shields_the_ember',
  room: 'el_wind_bridge',
  once: true,

  actors: [
    { id: 'ves', look: 'prop:vesper_stand', x: 14, y: 11, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 13, y: 11, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'sound', name: 'headwind' },
    { do: 'quake', amount: 1, seconds: 0.4 },
    { do: 'say', text: "A roar comes up out of the chasm, and the wind with it, hard, straight up and over the bridge." },
    { do: 'emote', who: 'bramble', emote: '!' },
    { do: 'act', who: 'bramble', act: 'crouch' },
    { do: 'say', who: 'bramble', text: "{scared}The ember! It's going OUT!" },
    { do: 'face', who: 'ves', at: 'bramble' },
    { do: 'sound', name: 'umbrella' },
    { do: 'animate', who: 'ves', animation: 'ves_open_umbrella', speed: 0.07, once: true },
    { do: 'say', text: "Ves gets between him and the drop and throws her umbrella open, and leans on it into the wind." },
    { do: 'act', who: 'ves', act: 'brace' },
    { do: 'say', who: 'ves', text: "{determined}Hold STILL." },
    { do: 'quake', amount: 0.6, seconds: 1.2 },
    { do: 'wait', seconds: 1.4 },
    { do: 'say', text: "The wind goes over the top of the umbrella and on past. In Bramble's cupped hands the coal goes from black, to dull red, to red." },
    { do: 'act', who: 'bramble', act: 'stand' },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{surprised}...It's still going." },
    { do: 'sound', name: 'umbrellaShut' },
    { do: 'animate', who: 'ves', animation: 'ves_close_umbrella', speed: 0.07, once: true },
    { do: 'wait', seconds: 0.4 },
    { do: 'act', who: 'ves', act: 'nod' },
    { do: 'say', who: 'ves', text: "{smile}Good umbrella." },
    { do: 'say', who: 'ves', text: "{determined}When you hear it coming, stop. I'll keep it off." },
  ],
};
