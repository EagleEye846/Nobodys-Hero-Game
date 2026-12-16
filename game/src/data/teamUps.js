// GRAFT team-ups (draft, 6 Dec 2026; chunk A of notes/docs/skills-ch7-wave2.md, "The team-ups: GRAFT").
//
// Two (or all three) of the party do one thing together: one name card, one combined animation. A team-up costs
// SP from the shared bar and uses EVERY member's turn that round. It's usable once every member has learnt their
// half on their own GRAFT branch (src/data/skills7/graft.js): the hero's `gr_<id>`, Ves's `ves_gr_<id>`,
// Bramble's `bram_gr_<id>`.
//
// Each entry:
//   name     on the card and in the TEAM list
//   members  who takes part (their order is the crest's tips: a, b, c)
//   lead     whose turn it's picked on (the hero for his pairs and the trios; Ves for hers with Bramble;
//            Bramble for Back on Your Feet, picked while the hero is down)
//   sp       SP from the shared bar
//   target   'one' (asks for an enemy), 'all', or 'none'
//   team     damage in team units: the members' best strikes added up, times `team`, times FIGHT_GROWTH
//            (src/battle/teamUps.js, teamUnit). Every number is a starting guess for tools/teamUpCheck.html.
//   flag     the scene that puts its halves on the tree (`requires`); everything up to the bell comes with
//            Sorrel's lesson ('dojo_together', which plays after the bell)
//   anim     its combined animation (src/battle/teamUpFx.js)
//   ...      its own mechanic's numbers, read by src/battle/teamUps.js
// Words (the panel line while it plays, the one-line description in the list) are in text/battle_teamups.txt.

export const TEAM_UPS = {
  // ---- the hero and Ves ----
  vault: { name: 'Umbrella Vault', members: ['hero', 'vesper'], lead: 'hero', sp: 45, target: 'one', team: 2.6, ignoreGuard: true, shove: 0.2, flag: 'dojo_together' },
  pinned: { name: 'Pinned', members: ['hero', 'vesper'], lead: 'hero', sp: 50, target: 'one', bar: true, barScale: 4.6, press: 0.5, flag: 'dojo_together' },
  on_three: { name: 'On Three', members: ['hero', 'vesper'], lead: 'hero', sp: 50, target: 'one', count: { perfect: 2.4, close: 1.75, off: 0.95 }, flag: 'dojo_together' },
  carousel: { name: 'Carousel', members: ['hero', 'vesper'], lead: 'hero', sp: 60, target: 'all', bar: true, barScale: 3.0, vesShare: 1.75, flag: 'dojo_together' },
  parasol_parry: { name: 'Parasol Parry', members: ['hero', 'vesper'], lead: 'hero', sp: 45, target: 'none', bounces: 3, team: 0.9, flag: 'dojo_together' },
  there_back: { name: 'There and Back', members: ['hero', 'vesper'], lead: 'hero', sp: 48, target: 'one', team: 1.17, flag: 'moat_lesson' },
  sunshower: { name: 'Sunshower', members: ['hero', 'vesper'], lead: 'hero', sp: 55, target: 'all', team: 1.0, turns: 3, vesBoost: 0.3, heroBoost: 0.2, flag: 'festival_rite' },
  star_canopy: { name: 'Canopy of Stars', members: ['hero', 'vesper'], lead: 'hero', sp: 70, target: 'all', team: 1.8, flag: 'festival_rite' },

  // ---- the hero and Bramble ----
  saw: { name: 'Two-Man Saw', members: ['hero', 'bramble'], lead: 'hero', sp: 55, target: 'one', team: 0.14, strokes: 8, build: 0.1, flag: 'dojo_together' },
  piggyback: { name: 'Piggyback', members: ['hero', 'bramble'], lead: 'hero', sp: 45, target: 'one', bar: true, extra: 3, barScale: 2.75, flag: 'dojo_together' },
  leg_up: { name: 'Leg Up', members: ['hero', 'bramble'], lead: 'hero', sp: 55, target: 'one', team: 1.95, bounce: 0.3, flag: 'dojo_together' },
  slingshot_star: { name: 'Slingshot Star', members: ['hero', 'bramble'], lead: 'hero', sp: 20, target: 'one', team: 0.9, mark: 0.3, markTurns: 2, flag: 'dojo_together' },
  topple: { name: 'Topple', members: ['hero', 'bramble'], lead: 'hero', sp: 60, target: 'one', team: 2.1, spill: 0.4, flag: 'dojo_together' },
  hide_seek: { name: 'Hide and Seek', members: ['hero', 'bramble'], lead: 'hero', sp: 30, target: 'none', sneak: 2, needsUp: 'vesper', flag: 'festival_rite' },
  barrel_through: { name: 'Barrel Through', members: ['hero', 'bramble'], lead: 'hero', sp: 50, target: 'all', team: 0.74, flinch: 0.15, flag: 'festival_rite' },
  back_on_feet: { name: 'Back on Your Feet', members: ['bramble', 'hero'], lead: 'bramble', sp: 50, target: 'one', bar: true, revive: 0.4, boost: 0.25, flag: 'pilgrims_pass' },

  // ---- Ves and Bramble (picked on Ves's turn: she acts before him) ----
  fling: { name: 'Fling', members: ['vesper', 'bramble'], lead: 'vesper', sp: 35, target: 'one', team: 1.55, sneak: 2, flag: 'dojo_together' },
  parcel: { name: 'Pass the Parcel', members: ['vesper', 'bramble'], lead: 'vesper', sp: 30, target: 'none', flag: 'dojo_together' },
  surprised_bird: { name: 'Very Surprised Bird', members: ['vesper', 'bramble'], lead: 'vesper', sp: 35, target: 'none', team: 0.35, turns: 3, flag: 'dojo_together' },
  puddle_jump: { name: 'Puddle Jump', members: ['vesper', 'bramble'], lead: 'vesper', sp: 40, target: 'all', team: 0.7, soak: 0.4, flag: 'festival_rite' },
  lightning_hatchet: { name: 'Lightning Hatchet', members: ['vesper', 'bramble'], lead: 'vesper', sp: 55, target: 'one', team: 3.2, jump: 0.6, soaked: 0.3, flag: 'festival_rite' },
  snowball: { name: 'Snowball', members: ['vesper', 'bramble'], lead: 'vesper', sp: 60, target: 'all', team: 1.7, grow: 1.4, flag: 'pilgrims_pass' },
  acorn_hail: { name: 'Acorn Hail', members: ['vesper', 'bramble'], lead: 'vesper', sp: 50, target: 'all', team: 1.4, base: 2, flag: 'pilgrims_pass' },

  // ---- Ves's own (draft, 8 Dec 2026): her umbrella and her weather, picked on her turn, stars on her page ----
  // Blown Away: Ves fans up a gust behind the hero; press Z to let him go at its strongest. Damage runs from `low`
  // (no wind to speak of) to `full` (a full gale); at a full gale (`gale` or more) it carries on into a second enemy at `carry`.
  // Its numbers sit above On Three's: picked on Ves's turn, its hits land as hers, so the hero's own damage skills don't add.
  blown_away: { name: 'Blown Away', members: ['hero', 'vesper'], lead: 'vesper', sp: 50, target: 'one', gust: { low: 1.35, full: 3.55, gale: 0.92, carry: 0.4 }, flag: 'dojo_together' },
  // Dropping In: Bramble rides her open umbrella up a wind geyser and drops on one enemy. Knock it out and `refund` of
  // the SP drifts back down with the umbrella.
  dropping_in: { name: 'Dropping In', members: ['vesper', 'bramble'], lead: 'vesper', sp: 40, target: 'one', team: 1.75, refund: 0.5, flag: 'dojo_together' },
  // A Good Airing: a gust through every enemy, then a cool breeze back over the party: everyone standing gets `heal`
  // of their max HP back (a top-up, not a full heal; nobody is picked back up).
  good_airing: { name: 'A Good Airing', members: ['hero', 'vesper', 'bramble'], lead: 'vesper', sp: 70, target: 'all', team: 0.6, heal: 0.2, flag: 'festival_rite' },

  // ---- all three ----
  relay: { name: 'Relay', members: ['hero', 'vesper', 'bramble'], lead: 'hero', sp: 90, target: 'one', bar: true, step: 1.15, barScale: 3.0, flag: 'dojo_together' },
  ring_out: { name: 'Ring Out', members: ['hero', 'vesper', 'bramble'], lead: 'hero', sp: 70, target: 'all', team: 2.1, flinch: 0.5, bossFlinch: 0.3, flag: 'dojo_together' },
  three_as_one: { name: 'Three as One', members: ['hero', 'vesper', 'bramble'], lead: 'hero', sp: 100, target: 'all', team: 2.2, flinch: 0.3, flag: 'festival_rite' },
  pyramid: { name: 'Pyramid', members: ['hero', 'vesper', 'bramble'], lead: 'hero', sp: 100, target: 'one', team: 4.0, flag: 'pilgrims_pass' },
  huddle: { name: 'Huddle', members: ['hero', 'vesper', 'bramble'], lead: 'hero', sp: 60, target: 'none', cut: 0.5, turns: 2, flag: 'pilgrims_pass' },
};

// Twists: side stars off one member's half, 2 points each. `on` is the team-up, `member` whose page it's on.
export const TEAM_TWISTS = {
  gr_second_lap: { name: 'Second Lap', member: 'hero', on: 'carousel' },
  gr_and_four: { name: 'And Four', member: 'hero', on: 'on_three' },
  gr_long_saw: { name: 'Long Saw', member: 'hero', on: 'saw', strokes: 12 },
  gr_top_pile: { name: 'Top of the Pile', member: 'hero', on: 'pyramid' },
  gr_vault_over: { name: 'Vault Over', member: 'hero', on: 'vault' },
  ves_gr_earth_it: { name: 'Earth It', member: 'vesper', on: 'lightning_hatchet' },
  ves_gr_downhill: { name: 'Downhill', member: 'vesper', on: 'snowball', grow: 1.6 },
  ves_gr_hurry: { name: 'Hurry Up', member: 'vesper', on: 'parcel', shorter: 0.1 },
  ves_gr_friends: { name: 'And Its Friends', member: 'vesper', on: 'surprised_bird' },
  bram_gr_over_top: { name: 'Over the Top', member: 'bramble', on: 'fling' },
  bram_gr_pockets: { name: 'Bottomless Pockets', member: 'bramble', on: 'acorn_hail' },
  bram_gr_up_at_em: { name: "Up and At 'Em", member: 'bramble', on: 'back_on_feet', boost: 0.5 },
  bram_gr_anchor: { name: 'Anchor Leg', member: 'bramble', on: 'relay', extra: 2 },
};

// The id of a member's half of a team-up, on their own page.
const PREFIX = { hero: 'gr_', vesper: 'ves_gr_', bramble: 'bram_gr_' };
export function halfId(member, id) {
  return `${PREFIX[member]}${id}`;
}

// A twist's id for a team-up, or null if it has none.
export function twistFor(id) {
  return Object.keys(TEAM_TWISTS).find((key) => TEAM_TWISTS[key].on === id) ?? null;
}
