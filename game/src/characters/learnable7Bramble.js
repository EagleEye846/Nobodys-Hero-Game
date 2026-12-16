// Bramble's chapter 7 SPELLS, wave 2 (draft, 6 Dec 2026): spread into his `learnable` in party.js, so this
// file can grow without touching party.js. Each key is a command a skill's `command` effect teaches
// (src/data/skills7/bramble.js). Same shape as his other learnable commands (see party.js for the keys).
// Plan: notes/docs/skills-ch7-wave2.md, "Bramble, wave 2".
//
// His attacks are measured on his own FIGHT, as ever, so they stay under Ves's magic and the hero's sword. "His best"
// below means one of his attack spells at power 1 (allyStrikeDamage). The new keys (worked in src/battle/spells7.js,
// the ones in the box in boxHelpers.js):
//   stash        SQUIRREL AWAY: one more acorn in his stash (up to 3; Big Stash makes it 5). No hit
//   throwStash   RAINY DAY: { base, per }: every enemy `base` plus `per` for each acorn stashed, and the stash is empty
//   peas         PEA SHOOTER: { hits, power }: `power` in all, in `hits` little hits (each one counts as a hit)
//   goodStick    GOOD STICK: his FIGHT has this many more slashes for the rest of the battle (once a battle)
//   wedge        DRIVE IT IN (the plan's WEDGE; renamed: chapter 6 has a Splitting Wedge): { per, max }: every hit on it, anyone's, drives it in `per` further, up to `max`, all battle
//   perch        DROP IN: up a tree, out of reach next enemy turn; after it, he drops on the one he picked for this
//   mud          MUD PIE: { power, delay }: a little hit, and its next attack starts `delay` seconds late
//   laces        BOOTLACES: { share, turns }: two enemies tied: a hit on one hits the other for `share`
//   dare         I DARE YOU: the next attack aims at him alone; if nothing lands, his next hit is this many times as hard
//   sawdust      SAWDUST: { power, fizzle }: every enemy, and each bullet of the next attack may not fire (`fizzle`)
//   logs         LOG WALL: this many short log walls stand in the box next attack; bullets stop on them
//   toe          STUBBED TOE: { power, hpCost }: every enemy, and it costs him that share of his max HP (never his last)
//   hug          BEAR HUG: neither it nor Bramble acts next round (a boss: fully once a fight)
//   limp         STONE IN THE SHOE: { share, turns }: its next `turns` attacks are each `share` shorter
//   ignoreDef    TO THE CORE: through any hard hide (an enemy's `guard`)
// `target`: 'one' asks which enemy.
export const LEARNABLE7_BRAMBLE = {
  squirrel_away: { label: 'SQUIRREL AWAY', cost: 10, stash: 1, text: 'Bramble stuffs another acorn in his pocket and pats it. He\'s saving them for something.' },
  rainy_day: { label: 'RAINY DAY', cost: 30, throwStash: { base: 0.4, per: 0.5 }, text: 'Bramble turns out every pocket he\'s got. Acorns come down on everyone like hail.' },
  pea_shooter: { label: 'PEA SHOOTER', cost: 20, peas: { hits: 8, power: 1.2 }, target: 'one', text: 'Bramble puts a straw to his lips and fires dried peas. Very, very fast.' },
  good_stick: { label: 'GOOD STICK', cost: 25, goodStick: 1, text: 'Bramble picks a stick up off the floor and goes very quiet. It\'s a really good stick.' },
  drive_it_in: { label: 'DRIVE IT IN', cost: 35, wedge: { per: 0.1, max: 0.5 }, target: 'one', text: 'Bramble taps a little wedge into it with the back of the hatchet. "Now it\'ll split."' },
  drop_in: { label: 'DROP IN', cost: 45, perch: 2.2, target: 'one', text: 'Bramble shins up a tree at the back and is gone. A few leaves come down.' },
  mud_pie: { label: 'MUD PIE', cost: 15, mud: { power: 0.5, delay: 1.5 }, target: 'one', text: 'Bramble pats a mud pie into shape, takes aim and lobs it. SPLAT.' },
  bootlaces: { label: 'BOOTLACES', cost: 30, laces: { share: 0.5, turns: 3 }, target: 'one', text: 'Bramble crawls in under them with his tongue out and ties their laces together.' },
  i_dare_you: { label: 'I DARE YOU', cost: 20, dare: 2.5, text: 'Bramble sticks his tongue out at them. "Bet you can\'t even hit me!"' },
  sawdust: { label: 'SAWDUST', cost: 40, sawdust: { power: 0.9, fizzle: 0.25 }, text: 'Bramble shakes out a whole bag of sawdust over them. Achoo. Achoo. ACHOO.' },
  log_wall: { label: 'LOG WALL', cost: 40, logs: 3, text: 'Bramble drags logs in from somewhere and stands them on end. "Get behind those!"' },
  stubbed_toe: { label: 'STUBBED TOE', cost: 25, toe: { power: 1.3, hpCost: 0.1 }, text: 'Bramble boots a stump at them as hard as he can. It was a lot heavier than it looked.' },
  bear_hug: { label: 'BEAR HUG', cost: 30, hug: true, target: 'one', text: 'Bramble runs at it with his arms out and hangs on tight. It isn\'t going anywhere. Neither is he.' },
  stone_in_shoe: { label: 'STONE IN THE SHOE', cost: 25, limp: { share: 0.1, turns: 3 }, target: 'one', text: 'Bramble flicks a little stone into its shoe. Now it can\'t stop thinking about it.' },
  to_the_core: { label: 'TO THE CORE', cost: 100, strikeOne: 3.8, ignoreDef: true, text: 'Bramble reads the grain like his dad showed him, and splits it right through the heart.' },
  // (95, as CAVE IN: at the whole bar it would have to out-hit THE BIG ONE on one enemy, mathCheck's ladder rule.)
  avalanche: { label: 'AVALANCHE', cost: 95, strikeAll: 2, shorten: 0.25, text: 'Bramble HOLLERS at the mountain, and the mountain hollers back.' },
};
