// Chapter 7 skills, wave 2 (draft, 6 Dec 2026): the GRAFT branch on every page (team-ups, chunk A).
// skills.js puts these rows into the GRAFT branch it makes on each page (hidden until 'dojo_together').
// Plan: notes/docs/skills-ch7-wave2.md, "The team-ups: GRAFT". Text: text/skills/ch7_graft.txt.
//
// A half:  { id: 'gr_vault', name: 'Umbrella Vault', cost: 2, requires: 'dojo_together', effect: { teamUp: 'vault' } }
// A twist: { id: 'gr_vault_over', name: 'Vault Over', cost: 2, side: true, needsSkill: 'gr_vault', requires: 'dojo_together',
//            effect: { teamTwist: 'vault' } }
// `chapter` is 7 when left out. Rows are sorted by their `requires` flag in story order (SKILL_FLAG_ORDER in
// skills.js); a side star sits straight after the star it hangs off. No `branch` key is needed here.
// Ids: `gr_<team id>` (hero), `ves_gr_<team id>`, `bram_gr_<team id>`.
//
// The rows are made from the team-ups themselves (src/data/teamUps.js), so a page always has a half for every
// team-up its member is in. A pair's half costs 2 points, a trio's 3, a twist 2.

import { TEAM_UPS, TEAM_TWISTS, halfId } from '../teamUps.js';

// The order the halves sit in on a branch, within a flag: Sorrel's first nine (the ones she drills), then the
// six that came with the bell (the lesson plays after it, so they come with the lesson too), then the rest.
const ORDER = [
  'vault', 'pinned', 'on_three', 'saw', 'piggyback', 'leg_up', 'fling', 'parcel', 'relay',
  'blown_away', 'dropping_in',
  'carousel', 'parasol_parry', 'slingshot_star', 'topple', 'surprised_bird', 'ring_out',
  'there_back',
  'sunshower', 'star_canopy', 'good_airing', 'hide_seek', 'barrel_through', 'puddle_jump', 'lightning_hatchet', 'three_as_one',
  'back_on_feet', 'snowball', 'acorn_hail', 'pyramid', 'huddle',
];

function rowsFor(member) {
  const rows = [];
  for (const id of ORDER) {
    const team = TEAM_UPS[id];
    if (!team.members.includes(member)) continue;
    const half = halfId(member, id);
    rows.push({ id: half, name: team.name, cost: team.members.length > 2 ? 3 : 2, requires: team.flag, effect: { teamUp: id } });
    for (const [twistId, twist] of Object.entries(TEAM_TWISTS)) {
      if (twist.on !== id || twist.member !== member) continue;
      rows.push({ id: twistId, name: twist.name, cost: 2, side: true, needsSkill: half, requires: team.flag, effect: { teamTwist: id } });
    }
  }
  return rows;
}

// (7 Dec 2026, Patrick: "Graft trees should only have one instance across the board", then: it goes to whoever's
// thing it mostly is: "hero and Ves but it uses the umbrella, it goes to Ves; mainly the sword, powered by the
// umbrella, goes to the hero".) ONE star per team-up, on its HOME member's GRAFT branch, bought once with their
// points, teaching everyone in it; its twist hangs off it on the same branch. (rowsFor, above, made a half per
// member; kept for reference.) A half bought anywhere before counts as the star (progress.js learned()).
export const GRAFT_HOME = {
  // The hero's sword does the hitting (the umbrella or Bramble only gets him there).
  vault: 'hero', pinned: 'hero', on_three: 'hero', carousel: 'hero', there_back: 'hero', piggyback: 'hero', topple: 'hero',
  relay: 'hero', ring_out: 'hero', three_as_one: 'hero', pyramid: 'hero', huddle: 'hero',
  // Ves's umbrella or weather.
  parasol_parry: 'vesper', sunshower: 'vesper', star_canopy: 'vesper', parcel: 'vesper', puddle_jump: 'vesper',
  // (draft, 8 Dec 2026) Ves's own: picked on her turn.
  blown_away: 'vesper', dropping_in: 'vesper', good_airing: 'vesper',
  // Bramble's axe, saw, slingshot, pockets, sneaking or tree.
  saw: 'bramble', leg_up: 'bramble', slingshot_star: 'bramble', hide_seek: 'bramble', barrel_through: 'bramble',
  back_on_feet: 'bramble', fling: 'bramble', surprised_bird: 'bramble', lightning_hatchet: 'bramble', snowball: 'bramble',
  acorn_hail: 'bramble',
};
function sharedRows(member) {
  const rows = [];
  for (const id of ORDER) {
    const team = TEAM_UPS[id];
    if ((GRAFT_HOME[id] ?? team.lead) !== member) continue;
    const star = halfId(member, id);
    rows.push({ id: star, name: team.name, cost: team.members.length > 2 ? 3 : 2, requires: team.flag, effect: { teamUp: id } });
    for (const [twistId, twist] of Object.entries(TEAM_TWISTS)) {
      if (twist.on !== id) continue;
      rows.push({ id: twistId, name: twist.name, cost: 2, side: true, needsSkill: star, requires: team.flag, effect: { teamTwist: id } });
    }
  }
  return rows;
}
void rowsFor;

// Each page's GRAFT branch: the team-ups that are mostly theirs.
export const HERO_GRAFT = sharedRows('hero');
export const VES_GRAFT = sharedRows('vesper');
export const BRAMBLE_GRAFT = sharedRows('bramble');
