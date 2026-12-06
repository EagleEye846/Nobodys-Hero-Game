// THE KITE COMES HOME (draft, 23 November 2026): back in Hearth with Highflyer rolled up in your arms (gear
// highflyer_kite, from highflyer_spared or highflyer_beaten), into the tray run (hearth_tray_run, the trigger
// x 3 rows 17-20, once). Midge, up on her tray looking up as always, sees it and comes down the run on her
// tray. Spared, the kite wakes and asks if she's Linnet; beaten, it's torn and still, and she says she can
// mend it. She takes the kite and Gran-gran's reel back (`take`). Not today, she says: when the green comes.
// After it, the kite rests by her at the top of the run (the room's prop after kite_comes_home), and her
// lines change ([first after kite_comes_home] in text/npcs/hearth_midge.txt).
//
// FOR THE CHAPTER'S LAST SCENE ("Home again", not built yet): Midge flies the kite over the first green.
// Patrick decided (23 Nov 2026): spared, the kite comes home and Midge flies it at the end. Bramble's bell is
// NOT rung for it (kept for later). If it was beaten, she flies it mended. See
// notes/docs/ch6-guardian-build-2026-11-23.md, "For the chapter's ending".
// Walks keep to x 12-16, rows 13-17; Midge comes down the kids' line on the slope (no monsters: a town).
// (27 Nov 2026, draft) More life: Midge tumbles off her tray at the bottom, kneels to the kite, nods; the kite
// is unrolled (a short fade, not a pop); Bramble hops when it's all settled.
export const KITE_COMES_HOME = {
  id: 'kite_comes_home',
  room: 'hearth_tray_run',
  once: true,

  actors: [
    // (28 Nov 2026) Her lap empty: she gave you the reel (midges_kite). It's back in her lap once she takes it.
    { id: 'midge', look: 'prop:hd_midge_empty', x: 19, y: 3, plays: 'hearth_midge' },
    { id: 'kite', look: 'anim:gh_kite_dark', animation: 'gh_kite_dark', speed: 0.3, x: 12, y: 16, hidden: true },
    { id: 'torn', look: 'anim:gh_kite_torn', animation: 'gh_kite_torn', speed: 0.6, x: 12, y: 16, hidden: true },
    { id: 'ves', look: 'prop:vesper_stand', x: 2, y: 18, portrait: 'vesper', plays: 'vesper' },
    { id: 'bramble', look: 'prop:bramble_stand', x: 2, y: 19, portrait: 'bramble', plays: 'bramble' },
  ],

  steps: [
    { do: 'walk', who: 'player', to: { x: 14, y: 15 }, pace: 44, wait: false },
    { do: 'walk', who: 'ves', to: { x: 12, y: 16 }, wait: false },
    { do: 'walk', who: 'bramble', to: { x: 16, y: 16 } },
    { do: 'face', who: 'player', dir: 'up' },
    { do: 'face', who: 'ves', dir: 'up' },
    { do: 'face', who: 'bramble', dir: 'up' },
    { do: 'camera', to: { x: 14, y: 15 } },
    { do: 'act', who: 'bramble', act: 'bounce' },
    { do: 'say', who: 'bramble', text: "{glee}MIDGE! MIDGE! We've GOT it!" },
    { do: 'camera', to: { x: 17, y: 8 } },
    { do: 'say', text: 'Up at the top of the run, Midge is sitting on her tray, looking up, the way she always is. She looks down.' },
    { do: 'emote', who: 'midge', emote: '!' },
    // Down the run on her tray, faster than any of them.
    { do: 'sound', name: 'whoosh' },
    { do: 'walk', who: 'midge', to: { x: 16, y: 8 }, pace: 120 },
    { do: 'walk', who: 'midge', to: { x: 12, y: 11 }, pace: 120 },
    { do: 'walk', who: 'midge', to: { x: 13, y: 13 }, pace: 80 },
    { do: 'act', who: 'midge', act: 'land' },
    { do: 'camera', to: { x: 14, y: 15 } },
    { do: 'appear', who: 'kite', after: 'highflyer_spared', at: { x: 14, y: 14 }, seconds: 0.6 },
    { do: 'appear', who: 'torn', until: 'highflyer_spared', at: { x: 14, y: 14 }, seconds: 0.6 },
    { do: 'act', who: 'midge', act: 'crouch' },
    { do: 'say', text: 'You unroll it on the swept ash between you.' },
    // Spared: it wakes, and asks.
    { do: 'wait', after: 'highflyer_spared', seconds: 0.8 },
    // (draft, 2 Dec 2026) It's Midge's own kite now (lost last summer): a reunion.
    { do: 'say', who: 'kite', after: 'highflyer_spared', text: '...Midge?' },
    { do: 'say', who: 'midge', after: 'highflyer_spared', text: 'Hello, kite.' },
    { do: 'say', who: 'kite', after: 'highflyer_spared', text: 'I stayed up. Like you said. The whole time.' },
    { do: 'act', who: 'midge', after: 'highflyer_spared', act: 'nod' },
    { do: 'say', who: 'midge', after: 'highflyer_spared', text: 'I know. I was looking.' },
    { do: 'say', who: 'kite', after: 'highflyer_spared', text: '...You got bigger.' },
    { do: 'say', who: 'midge', after: 'highflyer_spared', text: 'A bit.' },
    // Beaten: it's torn, and still.
    { do: 'say', until: 'highflyer_spared', text: 'Midge looks at the torn sail and the broken sticks for a long time. She puts one finger on the painted face.' },
    { do: 'say', who: 'midge', until: 'highflyer_spared', text: "...I can mend that. Gran-gran will show me how." },
    // Either way: the reel goes back, and the kite stays.
    { do: 'act', who: 'midge', act: 'stand' },
    { do: 'say', text: "Midge takes Gran-gran's reel back and winds the string in, very neatly." },
    { do: 'take', item: 'kite_reel' },
    { do: 'animate', who: 'midge', animation: 'hd_midge', speed: 0.6 },
    { do: 'take', item: 'highflyer_kite' },
    { do: 'say', who: 'midge', text: "Not today. The wind's wrong." },
    { do: 'say', who: 'midge', text: 'When the green comes. It wants to see green.' },
    { do: 'say', who: 'ves', text: "{smile}...It'll wait. {bored}Everything out here's good at waiting. I'm the only one who isn't." },
    { do: 'act', who: 'bramble', act: 'hop' },
    { do: 'camera' },
  ],
};
