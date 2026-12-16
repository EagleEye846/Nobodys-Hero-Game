// (draft, 7 Dec 2026) WHAT KIND OF ATTACK each one is, for when two monsters attack in the same turn.
// Patrick, of a River Koi pair: two enemy team-up attacks should be doable. The koi's whirlpool (rings you swim out
// through the gaps of, pulling you in) on top of another pattern of rings left no way through, as the gaps never
// lined up. So two TIGHT attacks never play at once, and the whirlpool's pull only goes with things crossing on a
// path (clash; battleScene.js untangle and fillTurn): if two monsters pick a clashing pair, one picks again (or, if
// neither can, the second sits the turn out).
//
// TIGHT kinds: you have to be in one place, or go one way, at the time it says:
//   'gaps'   rings, rows or walls with a gap you must go through (or a sweep you must cross in its pause)
//   'pull'   it moves your shadow (the whirlpool)
//   'zone'   it takes a big share of the box at once and tells you which half is safe (hopscotch)
//   'solo'   goes with nothing: easy alone, but whatever comes with it is in the way (the Knocker's bamboo shoots,
//            walls rising from the floor that send you up over the short ones: with gold scales lobbed at you,
//            footprints, a tightrope, 2.5 to 3 hits a turn to the dodging bot)
// LOOSE kinds: things to keep out of the way of, with most of the box free:
//   'aimed'  thrown or stamped at you, one or a few at a time
//   'cross'  things crossing the box on a path you can see (the tightrope, the kicked clog, the twins' balls)
//
// An enemy's pattern entry can say its own (`{ name, weight, kind }`); otherwise it's looked up here. Attacks not
// listed are loose. Chapters 1 to 6 are left out on purpose: their attacks thin out as two attack at once (the
// battle's COMBINED_DENSITY), and their pairs measured about one hit a turn or less, like their monsters alone.
// Chapter 7's keep their own time (valleyKit.js), so density hardly thins them: two at once is two whole attacks.
// Measured in notes/docs/enemy-pairs-fair-2026-12-07.md.
export const ATTACK_KINDS = {
  // The Clatterclogs (Petal Road).
  clogWalk: 'aimed',
  clogTeeth: 'gaps',
  clogKick: 'cross',
  clogHopscotch: 'zone',
  // The Knocker.
  knockClack: 'gaps',
  knockPour: 'gaps',
  knockShoots: 'solo',
  knockTip: 'zone',
  // The Kettle Badger (Paddy Steps).
  kettleBoil: 'gaps',
  kettleSteam: 'gaps',
  kettleRope: 'cross',
  kettleWhirl: 'gaps',
  // The River Koi (the River and the Ferry).
  // (Leaping is a moving wall too: under a high arc, over a low one. Paired with rails or hopscotch it was 2 hits.)
  koiLeap: 'gaps',
  koiRings: 'gaps',
  koiCoins: 'aimed',
  koiWhirl: 'pull',
  // The Gate Twins (a boss with two bodies, gateTwins.js, built to their own rules): only so that one's paws never
  // stamp the half of the box the other's paws have left you, nor come down while the roar's gaps are to be found.
  twinRoar: 'gaps',
  twinPaws: 'zone',
  twinBalls: 'cross',
  twinCrush: 'aimed',
  twinRoll: 'cross',
  // (draft, 8 Dec 2026) The Temple Woods' three: the Chimeling, the Moss Monk and the Lantern Fox (templeMonsters.js).
  chimeToll: 'gaps',
  chimeClappers: 'cross',
  chimeFrost: 'gaps',
  mossToss: 'aimed',
  monkStaff: 'cross',
  monkBeads: 'gaps',
  foxFoxfire: 'aimed',
  foxPaws: 'aimed',
  foxSwing: 'cross',
  // (draft, 14 Dec 2026) The Temple Woods' three redone (woodsChime.js, woodsMonk.js, woodsFox.js).
  chimeTubes: 'gaps',
  chimeHours: 'gaps',
  chimeCover: 'aimed',
  monkRake: 'gaps',
  monkIncense: 'gaps',
  monkBeadSpill: 'cross',
  foxProcession: 'cross',
  foxTails: 'gaps',
  foxGuide: 'zone',
  // (draft, 8 Dec 2026) the second set: the bell rings are gaps to go through, the lintel a sweep with a gap.
  twinBell: 'gaps',
  twinCreep: 'gaps',
  // (draft, 11 Dec 2026) The Screen Tiger (it fights alone; listed for the record).
  tigerStrokes: 'gaps',
  tigerPounce: 'aimed',
  tigerBamboo: 'gaps',
  tigerLeaf: 'cross',
  tigerRoar: 'gaps',
  tigerBite: 'zone',
  tigerMany: 'aimed',
  tigerPrints: 'aimed',
  tigerFold: 'zone',
  // (draft, 14 Dec 2026) The Grand Prize (it fights alone and layers its own second attack by its own rules,
  // grandPrize.js; listed for the record).
  prizeConfetti: 'gaps',
  prizeRosettes: 'cross',
  prizeApplause: 'gaps',
  prizeBow: 'aimed',
  prizeSpotlight: 'zone',
  prizePodium: 'solo',
  prizeCards: 'zone',
  prizeLap: 'solo',
  // (draft, 11 Dec 2026) The River Road's three: the Streamer Carp, the Lucky Cat, the Ridge Tile (riverRoadMonsters.js).
  carpRipples: 'gaps',
  carpStreamers: 'cross',
  carpGulp: 'pull',
  carpFamily: 'cross',
  catBeckon: 'pull',
  catCoins: 'aimed',
  catTags: 'cross',
  catBell: 'gaps',
  tileSlide: 'gaps',
  tileWall: 'gaps',
  tileRain: 'aimed',
  // (draft, 12 Dec 2026) The Moat's five (moatMonsters.js), and Old Brolly's ENCORE for its Society bout.
  fishBubbles: 'gaps',
  fishVeil: 'cross',
  fishSlosh: 'pull',
  fishThree: 'aimed',
  banditDive: 'aimed',
  gullFeathers: 'gaps',
  gullLoot: 'aimed',
  gullSnatch: 'aimed',
  ghostNetCast: 'gaps',
  netFloats: 'cross',
  netDrag: 'pull',
  netSnag: 'zone',
  squidInk: 'zone',
  squidTassels: 'cross',
  squidGlow: 'solo',
  squidJet: 'aimed',
  crabScuttle: 'gaps',
  crabBarnacles: 'aimed',
  crabPinch: 'zone',
  crabTide: 'zone',
  brollyEncore: 'gaps',
  // (draft, 15 Dec 2026) Old Brolly's festival rematch (old_brolly_3.js).
  brollyZip: 'gaps',
  brollyZipTry: 'gaps',
  brollyFans: 'gaps',
  brollyTwirl: 'aimed',
  // (draft, 15 Dec 2026) The shake's three monsters (festivalShake.js).
  maskFaces: 'zone',
  maskRibbons: 'aimed',
  maskLaugh: 'zone',
  dudFuse: 'cross',
  dudFlower: 'gaps',
  dudFizzle: 'aimed',
  topBounce: 'cross',
  topString: 'pull',
  topDance: 'gaps',
};

const TIGHT = new Set(['gaps', 'pull', 'zone', 'solo']);

// An attack's kind: its pattern entry's own `kind`, else the list above, else loose ('aimed').
export function attackKind(name, entry = null) {
  return entry?.kind ?? ATTACK_KINDS[name] ?? 'aimed';
}

// True for an attack you have to thread (a gap, a pull, a safe half).
export function isTight(name, entry = null) {
  return TIGHT.has(attackKind(name, entry));
}

// True when two attacks must not play at once: both tight; either one 'solo'; or a pull with anything but things
// crossing on a path you can see (dragged by the whirlpool you can't step aside from what's stamped or thrown at you).
export function clash(a, b, entryA = null, entryB = null) {
  const ka = attackKind(a, entryA);
  const kb = attackKind(b, entryB);
  if (TIGHT.has(ka) && TIGHT.has(kb)) return true;
  if (ka === 'solo' || kb === 'solo') return true;
  return (ka === 'pull' && kb !== 'cross') || (kb === 'pull' && ka !== 'cross');
}
