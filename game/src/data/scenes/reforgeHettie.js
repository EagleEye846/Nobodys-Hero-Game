// THE REFORGE SHOW for Hettie Flint (chapter 6, Hearth's smithy; draft, 23 November 2026): the Fallen Star's
// fifth forging (+4), with the Kite Star Shard from Highflyer. Her shop's TALK topic "The star sword" does the
// reforge itself (src/shop/shopScene.js, `forge`), says [forge_now], then closes the shop and the room plays
// this (`forgeScene` on hearth_smithy, src/data/shops.js): the big show (`forge_show`, her style in
// src/overworld/reforgeShow.js: five even blows, the sting "Never Went Out"), then her words.
// Played once (`once`). New lines are (draft).
export const REFORGE_HETTIE = {
  id: 'reforge_hettie',
  room: 'hearth_smithy',
  once: true,

  actors: [
    { id: 'hettie', look: 'prop:hd_hettie_forge', x: 11, y: 4, portrait: 'hettie_smith', hidden: true },
  ],

  steps: [
    { do: 'wait', seconds: 0.4 },
    { do: 'forge_show', smith: 'hearth_smithy' },
    { do: 'wait', seconds: 0.5 },
    // (draft) Every smith remarks that it seems a sword of legend, in their own words.
    { do: 'say', who: 'hettie', text: "{thinking}Hm. Smells of string and hot linen, that bit. Wherever it's been, it's been up high." },
    { do: 'say', who: 'hettie', text: "{gruff}Five stars it'll call. Don't ask me how I know. The fire told me. ...Shut the door on your way. It doesn't like a draught." },
  ],
};
