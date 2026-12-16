// Ves's chapter 7 SPELLS, wave 2 (draft, 6 Dec 2026): spread into her `learnable` in party.js, so this file
// can grow without touching party.js. Each key is a command a skill's `command` effect teaches
// (src/data/skills7/ves.js). Same shape as her other learnable commands (see party.js for the keys);
// the new keys (weather, toss, snub, egg ...) are read by src/battle/weather.js, boxHelpers.js and tricks.js.
// Plan: notes/docs/skills-ch7-wave2.md, "Ves, wave 2".
//
// Her attacks are measured on her `spellBase` (halfway to the hero's best), as ever; "her best" below means one
// of her attack spells at power 1 (allyStrikeDamage). The new keys (all worked in src/battle/spells7.js unless
// it says):
//   toss         UMBRELLA TOSS: this much on the one she picks going, and as much on another (or the same) coming
//                back. Her umbrella's away for her next turn: no SHELTER or any guard (2 x 1.0 in the plan, so a
//                lone enemy took 2.0 for 40 SP, past WINDSHEAR: 0.85 each)
//   snub         COLD SHOULDER: that one's next attack is aimed at Ves alone, and her umbrella takes its first
//                `snub` hits
//   pressAll     HERBARIUM: every enemy pressed (PRESSED PETAL's `pressed`): the next hit on each lands 1 + this
//   weather      SOFT RAIN, SNOWFALL, THUNDERY: one weather over the fight for 3 enemy turns (weather.js)
//   weatherBreak BREAK IN THE WEATHER: ends it, every enemy takes this much of her best for each turn it had left
//   trace        TEA LEAVES: each bullet of the next attack waits a moment, its path drawn (boxHelpers.js)
//   egg          THUNDER EGG: whichever enemy attacks first next turn takes this much of her best
//   postpone     RAIN CHECK: the next enemy turn waits till after the party's next, and comes this much longer
//   bands/band   SEVEN COLOURS: `bands` hits of `band`, shared out round the enemies (0.37 in the plan put one
//                enemy at 2.6 for 65 SP, level with DRY LIGHTNING at the whole bar: 0.33, 2.3)
//   straighten   CURTAIN OF RAIN: next attack, homing and aimed bullets lose track (boxHelpers.js)
//   veil         BLOSSOM VEIL: this many patches of hanging petals in the box; bullets in one go at half speed
//   drawFire     DRAW FIRE: the umbrella stands in the box and takes this many bullets (boxHelpers.js)
//   warm         WARMING PAN: this many HP on one friend (on the heal ladder), and their next knockout leaves 1 HP
//   freezeStart  SUDDEN FROST: the first this-many seconds of the next attack, no bullet moves
//   frostFlower  FROST FLOWER: { power, share, turns }: a hit, then every hit on it adds `share` of her best
//   globe        SNOW GLOBE: { shrink, slow }: the next attack's box that much the size, its bullets that much the speed
//   decoy        UMBRELLA STAND: the first this-many hits on anyone next attack go into it; her FIGHT is weak next turn
//   soak         CLOUDBURST: the one it hits is soaked for this many enemy turns (her lightning lands harder on it)
// `target`: 'one' asks which enemy, 'member' which friend.
export const LEARNABLE7_VES = {
  umbrella_toss: { label: 'UMBRELLA TOSS', cost: 40, toss: 0.85, target: 'one', text: 'Ves throws the umbrella like it owes her money. It comes back. Mostly on purpose.' },
  cold_shoulder: { label: 'COLD SHOULDER', cost: 30, snub: 2, target: 'one', text: 'Ves turns her back on it and opens the umbrella. It takes that very personally.' },
  herbarium: { label: 'HERBARIUM', cost: 60, pressAll: 0.5, text: 'Ves snaps the umbrella open and shut. A petal sticks flat to each of them, like pages of pressed flowers.' },
  soft_rain: { label: 'SOFT RAIN', cost: 30, weather: 'rain', text: 'Ves tilts the umbrella up and asks the sky nicely. It starts to rain.' },
  snowfall: { label: 'SNOWFALL', cost: 30, weather: 'snow', text: 'Ves gives the umbrella a shake, and snow comes out of it. Far more than should fit.' },
  thundery: { label: 'THUNDERY', cost: 45, weather: 'storm', text: 'Ves holds the umbrella up and waits. The air goes heavy, and something grumbles overhead.' },
  weather_break: { label: 'BREAK IN THE WEATHER', cost: 40, weatherBreak: 0.5, text: 'Ves shuts the umbrella with a snap. The clouds tear open, all at once, right on top of them.' },
  tea_leaves: { label: 'TEA LEAVES', cost: 25, trace: 0.35, text: 'Ves swirls the dregs of her flask and squints into it. "Oh. That\'s where they\'re going."' },
  thunder_egg: { label: 'THUNDER EGG', cost: 45, egg: 1.8, text: 'Ves rolls a ball of lightning off the umbrella\'s tip. It hangs there, humming to itself.' },
  rain_check: { label: 'RAIN CHECK', cost: 50, postpone: 0.3, text: 'Ves holds up a hand. "Not now. Come back later." Somehow, they do as they\'re told.' },
  seven_colours: { label: 'SEVEN COLOURS', cost: 65, bands: 7, band: 0.33, text: 'Ves lets the light through the wet umbrella, and it comes out the other side in seven colours.' },
  curtain_of_rain: { label: 'CURTAIN OF RAIN', cost: 35, straighten: true, text: 'Ves draws the rain across like a curtain. Nothing on the far side can see what it\'s aiming at.' },
  blossom_veil: { label: 'BLOSSOM VEIL', cost: 40, veil: 3, text: 'Ves shakes the blossom off the umbrella, and it hangs in the air in long pink strings.' },
  draw_fire: { label: 'DRAW FIRE', cost: 45, drawFire: 12, text: 'Ves plants the umbrella point down in the middle of it all. "Go on, then. Hit that."' },
  warming_pan: { label: 'WARMING PAN', cost: 30, warm: 40, target: 'member', text: 'Ves runs a warming pan over a friend like somebody\'s nan. "There. Don\'t you catch a chill."' },
  sudden_frost: { label: 'SUDDEN FROST', cost: 50, strikeAll: 1.15, freezeStart: 1, text: 'Ves breathes on the umbrella\'s tip and points. Everything frosts over at once.' },
  frost_flower: { label: 'FROST FLOWER', cost: 40, frostFlower: { power: 0.8, share: 0.15, turns: 3 }, target: 'one', text: 'Ves touches the tip to it, and a flower of ice opens there. Every knock makes it grow.' },
  snow_globe: { label: 'SNOW GLOBE', cost: 35, globe: { shrink: 0.82, slow: 0.7 }, text: 'Ves holds the umbrella upside down over the fight and gives it a shake, like a snow globe.' },
  umbrella_stand: { label: 'UMBRELLA STAND', cost: 30, decoy: 2, text: 'Ves stands the umbrella up on its own and steps away from it. It looks a lot like her.' },
  cloudburst: { label: 'CLOUDBURST', cost: 100, strikeOne: 2.9, soak: 3, text: 'Ves points the umbrella at one of them, and the whole sky empties on it.' },
};
