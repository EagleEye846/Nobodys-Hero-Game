// Spells cost SP (spell power) in battle. The hero starts knowing
// STARTING_SPELLS; the rest are learned from the skill tree.
//
// An attack spell's damage is measured against a good FIGHT (every slash
// landed, not PERFECT, times FIGHT_GROWTH; see spellStrike in battleScene.js
// and strikeBar.js), but only as strong
// as a FIGHT could be in the spell's `chapter`: the slash and FIGHT skills
// from then, and a sword no better than that chapter's best
// (SPELL_WEAPON_CAP). So an old spell stops growing and the new ones take
// over. `power` is how many of those FIGHTs it's worth; armor MAG and Arcane
// Focus add to it (a quarter of the MAG, half the Focus), rather than
// multiplying everything again. `all` hits every enemy (and, with `shove` or `heals`, drags their next attack short and mends the party too: Nova). `siphon` heals you
// for that share of the damage.
// THE SPELL LADDER (draft, 29 Nov 2026). Three rules, checked by tools/mathCheck.html:
//   1. NOVA and STARFALL are the best spells at every point in the game: none of the hero's other attack spells (Ves, the mage, may beat them)
//      hits one enemy as hard as either (Starfall grows with each reforge, src/data/fallenStar.js;
//      Nova with the hero's level, and from 29 Nov it's measured at the sword of the chapter you're in).
//   2. A spell that takes the whole bar (100% SP) hits each enemy at least as hard as any cheaper
//      attack spell of its chapter: Starstorm (1.8 until 29 Nov) over Cleave, Burst (2) over Hew.
//      And like Starfall it never stops growing (spellStrike in battleScene.js), so an old
//      whole-bar spell isn't outhit by a cheaper new one.
//   3. Each chapter's spells beat the last chapter's at the same job, per SP: Hew (2.5 until 29 Nov)
//      over Cleave; All or Nothing over Overwhelm, but under Starfall and Nova (3.6; 3.7 until 29 Nov);
//      Smother (1.2 until 29 Nov) over Starstorm, per SP.
//   An old spell stops growing past its chapter (see above), so later on its number falls behind
//   newer, cheaper ones; that's what the sharpenings (Cleave II...) are for.
// Calming spells (29 Nov): Serenade 40 (was 35), Truce 45 (was 22); see SPELL_MERCY in battleScene.js.
export const SPELLS = {
  heal: { name: 'Heal Pulse', sp: 32 },
  pacify: { name: 'Pacify', sp: 16 },
  rend: { name: 'Rend', sp: 40, power: 1.2, chapter: 1 },
  lull: { name: 'Lull', sp: 24 },
  starfall: { name: 'Starfall', sp: 70, power: 1.6, chapter: 1 },
  // Chapter 2 (learned on Mount Vigil's branches of the tree).
  mend: { name: 'Mend', sp: 18 },
  ember: { name: 'Ember Flare', sp: 36, power: 0.75, all: true, chapter: 2 },
  ward: { name: 'Bright Ward', sp: 30 },
  hush: { name: 'Hush', sp: 45 },
  // The top of chapter 2's attacks. It stops growing after chapter 2, so
  // the later ones are worth having.
  comet: { name: 'Comet', sp: 80, power: 1.75, chapter: 2 },
  // Chapter 2's ARCANA branch: spells for their own sake.
  spark: { name: 'Spark', sp: 22, power: 1.05, chapter: 2 },
  siphon: { name: 'Siphon', sp: 48, power: 1.15, siphon: 0.5, chapter: 2 },
  chain: { name: 'Chain Bolt', sp: 60, power: 1, all: true, chapter: 2 },
  // Chapter 3 (the Hushwood and the Dead City). Balm heals the whole party.
  sunder: { name: 'Sunder', sp: 75, power: 1.55, chapter: 3 },
  balm: { name: 'Balm', sp: 48, heals: 25, all: true },
  lance: { name: 'Light Lance', sp: 65, power: 1.25, chapter: 3 },
  // Chapter 4, past the Hero's Gate. Renew heals one person a lot; Aegis is
  // Bright Ward for a turn longer; Serenade calms every enemy more than Hush.
  sunburst: { name: 'Sunburst', sp: 85, power: 1.3, all: true, chapter: 4 },
  renew: { name: 'Renew', sp: 55, heals: 60 },
  aegis: { name: 'Aegis', sp: 50, turns: 3 },
  serenade: { name: 'Serenade', sp: 65, calm: 40 },
  tempest: { name: 'Tempest', sp: 95, power: 2.2, chapter: 4 },
  // Chapter 5.
  // The chapter's earned light, and the strongest spell so far (15 Nov 2026): the whole bar for 4 good FIGHTs on EVERY
  // enemy (Overwhelm is 3.3 on one, Starstorm 2.75 on all), their next attack shorter (`shove`, as Overwhelm's) and the party
  // mended a little (`heals`, `all`, as Restore's).
  nova: { name: 'Nova', sp: 100, power: 4, all: true, shove: 0.3, heals: 20, chapter: 5 },
  // The TIDE branch (see src/data/skills.js). Undertow hits and drags the
  // enemy back (`shove`: its next attack is that much shorter). Brine hits a
  // little, then burns for `dot.power` of a good FIGHT after each of the next
  // `dot.turns` enemy turns. Ebb and Flow swaps attack and defence: your hits
  // (and your friends') land `attack` times as hard and theirs `defence`
  // times, until `turns` enemy turns have passed. Low Water shows an enemy's
  // weak spots: every hit on it does `bonus` more for `turns` enemy turns.
  undertow: { name: 'Shove', sp: 60, power: 1, shove: 0.3, chapter: 5 },
  brine: { name: 'Scald', sp: 50, power: 0.6, dot: { power: 0.25, turns: 3 }, chapter: 5 },
  ebb_flow: { name: 'Turnabout', sp: 40, swap: { attack: 1.5, defence: 1.5, turns: 2 } },
  low_water: { name: 'Lay Bare', sp: 45, expose: { bonus: 0.4, turns: 3 } },
  // Chapter 5's second wave (the full-size tree). Cleave is VALOR's big single
  // hit; Restore is Balm for a whole party that's really hurt; Bastion is
  // Aegis for a turn longer; Soothe calms everyone more than Serenade;
  // Starstorm is ARCANA's hit on everyone; Undercut and Overwhelm are TIDE's
  // (Undercut shoves and burns at once, Overwhelm is the branch's last word).
  cleave: { name: 'Cleave', sp: 85, power: 2.25, chapter: 5 },
  restore: { name: 'Restore', sp: 70, heals: 55, all: true },
  bastion: { name: 'Bastion', sp: 70, turns: 4 },
  soothe: { name: 'Soothe', sp: 75, calm: 50 },
  starstorm: { name: 'Starstorm', sp: 100, power: 2.75, all: true, chapter: 5 },
  undercut: { name: 'Undercut', sp: 75, power: 1.2, shove: 0.2, dot: { power: 0.15, turns: 3 }, chapter: 5 },
  overwhelm: { name: 'Overwhelm', sp: 100, power: 3.3, shove: 0.3, chapter: 5 },
  // Chapter 5's third wave: choices rather than more damage. Counter waits:
  // the next hit on you does nothing and goes back at an attacker for `power`
  // good FIGHTs (more than a FIGHT, but only if they hit you). Sidestep: the
  // next hit on you does nothing. Truce calms one enemy and cuts its next
  // attack short (`shove`). Weaken leaves every enemy open (`expose`, like
  // Lay Bare, smaller but on all of them). Stall only cuts the next attack
  // short. Duck Under: nothing can touch you for the first `sail` seconds of it.
  counter: { name: 'Counter', sp: 45, power: 1.5, chapter: 5 },
  sidestep: { name: 'Sidestep', sp: 25 },
  truce: { name: 'Truce', sp: 40, calm: 45, shove: 0.2 },
  weaken: { name: 'Weaken', sp: 55, expose: { bonus: 0.25, turns: 2 } },
  stall: { name: 'Stall', sp: 30, shove: 0.35 },
  duck: { name: 'Duck Under', sp: 35, sail: 2 },
  // Chapter 6 (draft). Each chapter's new spells beat the last chapter's at their own job:
  // Hew is VALOR's one big hit (Cleave was 2.25), Pierce ARCANA's (cheaper, a little less),
  // Burst its hit on everyone (Starstorm is 2.75, the whole bar like it). Rampart is Bastion
  // for a turn longer; Stillness calms everyone more than Soothe. Drag Down is TIDE's shove
  // with a real hit behind it. CINDER's (taught by the smith in Hearth): Sear hits a little and
  // burns for 3 turns (as Scald does), Smother hits everyone and cuts their next attack short,
  // and All or Nothing is the branch's last word, the whole bar on one enemy (Overwhelm was 3.3).
  hew: { name: 'Hew', sp: 90, power: 2.7, chapter: 6 },
  pierce: { name: 'Pierce', sp: 75, power: 2.1, chapter: 6 },
  burst: { name: 'Burst', sp: 100, power: 3, all: true, chapter: 6 },
  rampart: { name: 'Rampart', sp: 85, turns: 5 },
  stillness: { name: 'Stillness', sp: 85, calm: 65 },
  drag: { name: 'Drag Down', sp: 70, power: 1.4, shove: 0.35, chapter: 6 },
  sear: { name: 'Sear', sp: 55, power: 0.7, dot: { power: 0.3, turns: 3 }, chapter: 6 },
  smother: { name: 'Smother', sp: 80, power: 1.4, all: true, shove: 0.3, chapter: 6 },
  all_in: { name: 'All or Nothing', sp: 100, power: 3.6, chapter: 6 },
  // CHAPTER 7 (draft, 6 Dec 2026): each one its own idea, not the same hit with a new name
  // (notes/docs/skills-ch7-2026-12-06.md). BLOOM's (taught by the old caretaker in Petalford):
  //   Late Bloom    a hit now (about a FIGHT), and a bud on the enemy that opens after `bloom.turns` enemy turns
  //                 for `bloom.power` good FIGHTs. Hard, but only if it's still standing to bloom.
  //   Rising Sap    a hit now, then it burns after each enemy turn like Sear, but each burn is `grow`
  //                 times the last (about 1, 1.5 and 2.25 times Sear's burn).
  //   Spring Fever  a big hit, cheap in SP for what it does, paid for with `hpCost` of your max HP (it never knocks
  //                 you out). As hard as Starstorm II on one enemy, for 60% of the bar.
  //   Rise and Shine every friend who's down is back up with `revive` of their max HP.
  // The rest, learned at the sword school in Petalford, in the old branches:
  //   Long Echo     one hit, and it keeps ringing: `echo.power` on EVERY enemy after the next enemy turn,
  //                 then `fade` of that after the one after.
  //   Warm Welcome  the kinder you've been to it, the harder it lands: `power`, plus `mercyPower` at
  //                 100% MERCY (TALK still raises a boss's).
  //   April Shower  soft rain over the party: everyone recovers `heals` HP after each of the next `rain`
  //                 enemy turns (a small heal, on the heal ladder's low end).
  // (draft, 6 Dec 2026, Patrick: "the petal spells are super weak") The hit now was 0.3 (Late Bloom) and 0.5 (Rising Sap),
  // so a cast felt like a dud, and the sap burned at half Sear's 0.3 (its comment always meant Sear's). Now each one's hit
  // is a FIGHT or so by itself, the bloom stays big, and the sap burns 1, 1.5 and 2.25 times Sear's.
  late_bloom: { name: 'Late Bloom', sp: 70, power: 1.0, bloom: { power: 3.4, turns: 2 }, chapter: 7 },
  rising_sap: { name: 'Rising Sap', sp: 55, power: 0.8, dot: { power: 0.3, turns: 3, grow: 1.5 }, chapter: 7 },
  spring_fever: { name: 'Spring Fever', sp: 60, power: 2.9, hpCost: 0.25, chapter: 7 },
  rise_and_shine: { name: 'Rise and Shine', sp: 60, revive: 0.3 },
  long_echo: { name: 'Long Echo', sp: 75, power: 1.7, echo: { power: 0.8, turns: 2, fade: 0.5 }, chapter: 7 },
  warm_welcome: { name: 'Warm Welcome', sp: 50, power: 1.1, mercyPower: 2.6, chapter: 7 },
  april_shower: { name: 'April Shower', sp: 50, heals: 40, rain: 3 },
  // CHAPTER 7, WAVE 2 (draft, 6 Dec 2026; notes/docs/skills-ch7-wave2.md). Each has its own mechanic, worked in
  // src/battle/spells7.js (the in-box ones in boxHelpers.js), and its own look (spellEffects7.js). `power` is in good
  // FIGHTs as ever (spellDamage adds the MAG and Arcane Focus once, however many hits it's split into). `target`: 'one'
  // asks which enemy. A cheap attack is worth about 1.1-1.4 good FIGHTs; the dearer ones more.
  //   Kingfisher   `dart` hits darting about, each one at whichever enemy has least HP just then (`power` is all of them)
  //   Bell Note    every enemy, and the next attack's bullets are slowed for `slow` seconds
  //   Hone         a small hit, and your next FIGHT this battle lands `hone` more (an edge, under EDGE_CAP)
  //   Spotlight    one enemy, harder the fewer are standing: `alone` [three or more, two, one]
  //   Skyrocket    lit now; bursts `rocket.at` seconds into the next enemy attack, on every enemy, and clears the box
  //   Repertoire   `power`, plus `variety` for each kind of move the party has made this battle (up to seven kinds)
  //   Fox Mask     no hit: the next attack has `thin` fewer bullets (they can't find you)
  //   Mirror Pond  no hit: `pond.share` of what the party takes next enemy turn goes back at them (`cap` good FIGHTs)
  //   High Noon    `noon.start` in the first round, `step` more each round after, up to `max`
  //   Meltwater    nothing can burn or afflict anyone next enemy turn. No HP
  //   Hoarfrost    no hit: one enemy sits out its next attack. A boss, fully once a fight. Never the same one twice running
  //   Icebreak     one enemy; a frozen one takes `shatter` times as much, and thaws (2.5 in the plan: past STARFALL, so 1.6)
  //   Thin Ice     `low.high` on an enemy at full HP, rising to `low.low` at 10% HP
  //   Paper Swallow  for the first `swallow` seconds of the next attack a paper bird circles you; bullets it touches go
  kingfisher: { name: 'Kingfisher', sp: 50, power: 1.35, dart: { hits: 3 }, chapter: 7 },
  bell_note: { name: 'Bell Note', sp: 60, power: 0.9, all: true, slow: 2, chapter: 7 },
  hone: { name: 'Hone', sp: 30, power: 0.5, hone: 0.5, target: 'one', chapter: 7 },
  spotlight: { name: 'Spotlight', sp: 60, power: 1.4, alone: [1.4, 1.8, 2.2], target: 'one', chapter: 7 },
  skyrocket: { name: 'Skyrocket', sp: 70, power: 1.2, all: true, rocket: { at: 1 }, chapter: 7 },
  repertoire: { name: 'Repertoire', sp: 60, power: 0.8, variety: 0.25, target: 'one', chapter: 7 },
  fox_mask: { name: 'Fox Mask', sp: 45, thin: 0.4 },
  mirror_pond: { name: 'Mirror Pond', sp: 55, pond: { share: 0.5, cap: 2.5 } },
  high_noon: { name: 'High Noon', sp: 65, power: 0.8, noon: { start: 0.8, step: 0.2, max: 2.4 }, target: 'one', chapter: 7 },
  meltwater: { name: 'Meltwater', sp: 40, cleanse: true },
  hoarfrost: { name: 'Hoarfrost', sp: 60, freeze: true, target: 'one' },
  icebreak: { name: 'Icebreak', sp: 70, power: 1.9, shatter: 1.6, target: 'one', chapter: 7 },
  thin_ice: { name: 'Thin Ice', sp: 60, power: 1.1, low: { high: 1.1, low: 2.4 }, target: 'one', chapter: 7 },
  paper_swallow: { name: 'Paper Swallow', sp: 50, swallow: 4 },
};

// The best FIGHT a hero's weapon gives in each chapter (Worn Sword, Skyiron
// Blade, then the Fallen Star as each chapter's smith reforges it). An attack
// spell counts your sword as no better than its chapter's.
// (draft, 6 Dec 2026) Chapter 7: 3.6, the Fallen Star +5 the plan has for the chapter's smith (not built yet).
// Until then nobody's sword is past 3.1, so only Nova (measured at this table, not your sword) feels it.
export const SPELL_WEAPON_CAP = { 1: 1, 2: 1.2, 3: 2.05, 4: 2.35, 5: 2.7, 6: 3.1, 7: 3.6 };

// NOVA GROWS WITH THE HERO (22 Nov 2026, draft). It is learned without the Fallen Star, so it
// never looks at the sword: it is measured at the chapter 5 weapon, with the hero's FIGHT skills
// up to the chapter you're in, then +1.5% for every level past 49 (about +18% a chapter).
export const NOVA_LEVEL = 49;
export const NOVA_PER_LEVEL = 0.015;
export function novaGrowth(level) {
  return 1 + NOVA_PER_LEVEL * Math.max(0, level - NOVA_LEVEL);
}

export const STARTING_SPELLS = ['heal', 'pacify'];
