// (draft, 27 Nov 2026) Each monster's manner out in a room: how it walks and
// what it gets up to when it stops (worked by src/overworld/monsterMoves.js).
//   style    how it walks (STYLES there): trot, prance, scamper, creep, scuttle,
//            slither, waddle, flutter, glide, drift, bob, lumber, tumble, sway, whirl
//   acts     the things it does when it stops (ACTIONS there), a name twice is twice as likely:
//            sniff look hop tail pounce rollover sit scratch nap peck preen flap spin
//            bask dig stretch bob loop circle curl puff wobble shiver wag
//   fly      'wing' (wheels, glides, flaps in bursts) or 'hover' (floats low): drawn up in the air with its
//            shadow on the floor where it really is, and it swoops down on you instead of lunging.
//            Fliers also have: hover, wheel, perch (down for a peck about, and up again).
//   startle  how it jumps when you first come close (STARTLES): jump, freeze, puff, flinch, duck
//   faces    which way its art looks, 'left' or 'right', if it's drawn side on: then it turns
//            to face the way it goes. Left out for art that looks straight out at you.
//   leaf, dust, crumb, feather   colours for the bits it kicks up (a pounce's leaf, a dig's dirt...)
// The monster's own `gait` (in its enemy file) still sets its stride; this is on top of it.

const ASH = '#8a8480';
const SOOT = '#3a3640';
const SAND = '#d8c08a';
const RED_LEAF = '#c8602c';

export const MOVE_PROFILES = {
  // --- Chapter 1: the Ruins ---
  // A dust bunny: nose going, hops about, washes its ears, startles easily.
  bunny: { style: 'prance', acts: 'sniff sniff hop look scratch sit', startle: 'jump', dust: '#b8b0a8' },
  // The training dummy: rocks on its post, wobbles, looks about as if someone's coming.
  dummy: { style: 'sway', acts: 'look wobble shiver', startle: 'freeze' },
  // A shy little wisp of the dusk: bobs, curls up, ducks when you come.
  duskling: { fly: 'hover', style: 'drift', acts: 'bob look curl circle', startle: 'duck' },
  // A candle that walks: careful steps, a flicker of a shiver, stands very still.
  waxling: { style: 'waddle', acts: 'look shiver wobble sit', startle: 'freeze' },
  // Columneon pretends to be a pillar; out of disguise it lumbers.
  columneon: { style: 'lumber', acts: 'look shiver', startle: 'freeze' },

  // --- Chapter 2: Mount Vigil and the Long Stair ---
  // A mountain goat: springy, butts at nothing, grazes (sniffs), looks out over the drop.
  craghorn: { style: 'prance', acts: 'sniff sniff look hop stretch scratch', startle: 'jump', dust: '#a09484' },
  // A chough: wheels about the crags, drops down to peck between the stones, hovers.
  chough: { fly: 'wing', style: 'flutter', acts: 'wheel perch perch flap hover preen', startle: 'jump', faces: 'left', crumb: '#a09484', feather: '#2a2a30' },
  // An ice moth: never a straight line, loops the loop, circles.
  ice_moth: { fly: 'wing', style: 'flutter', acts: 'loop circle hover flap', startle: 'flinch' },
  // A glintling: a busy little crystal, hops and spins, very pleased with itself.
  glintling: { style: 'scamper', acts: 'hop spin look wag', startle: 'jump' },
  // A frostbite (a snowdrift that walked): creeps, wobbles, sits for a hug that never comes.
  frostbite: { style: 'creep', acts: 'wobble sit look shiver', startle: 'puff' },
  // Stone steps: heavy, plods and settles.
  iceStep: { style: 'lumber', acts: 'look shiver sit', startle: 'freeze' },
  step: { style: 'lumber', acts: 'look shiver sit', startle: 'freeze' },
  // The stone golem: slow and heavy, looks about, sits like the boulder it was.
  stone_golem: { style: 'lumber', acts: 'look sit stretch', startle: 'freeze', dust: '#a09484' },
  // The ringer: swings on its chain; a wobble when you come.
  ringer: { style: 'sway', acts: 'wobble look', startle: 'flinch' },
  // The rimewing: a great lamp moth, circling and looping.
  rimewing: { fly: 'wing', style: 'flutter', acts: 'circle wheel loop hover', startle: 'flinch' },

  // --- Chapter 3: the Pinefall, Hollin, the Hushwood, the Old Drains, the Lantern Marsh, the dead city ---
  // A hedgehog of burrs: snuffles about, curls up, rolls.
  burrhog: { style: 'tumble', acts: 'sniff sniff curl dig look', startle: 'duck', faces: 'left', dust: '#8a5a30' },
  // A fox in the red wood: trots, sniffs, pounces on leaves, sits and scratches.
  russet: { style: 'trot', acts: 'sniff sniff pounce pounce look sit scratch tail', startle: 'jump', faces: 'left', leaf: RED_LEAF },
  // A sapling: sways in a breeze, shivers its leaves.
  sapling: { style: 'sway', acts: 'shiver look', startle: 'freeze' },
  // The hayward (Hollin's scarecrow): rocks on its pole, looks out over empty fields.
  hayward: { style: 'sway', acts: 'look look wobble', startle: 'freeze' },
  // The hob: bustles about tidying, hops, looks for dust.
  hob: { style: 'scamper', acts: 'look dig sniff hop', startle: 'jump', dust: '#c8b898' },
  // Grist the mill rat: scampers, sniffs, sits up and scratches.
  grist: { style: 'scamper', acts: 'sniff sniff sit scratch look', startle: 'flinch' },
  // A puffcap: hops, puffs itself up, naps.
  puffcap: { style: 'creep', acts: 'puff hop nap wobble', startle: 'puff' },
  // A knotling (a cross old stump): heavy, grumbles, stands like a stump.
  knotling: { style: 'lumber', acts: 'look shiver sit', startle: 'freeze' },
  // A gloamworm: glides with an S-bend, curls, lifts its head to look.
  gloamworm: { style: 'slither', acts: 'curl look bob', startle: 'duck' },
  // A siltling: oozes, settles in a heap, wobbles.
  siltling: { style: 'creep', acts: 'wobble sit look', startle: 'duck' },
  // A clinker (a crayfish in a mug): scuttles, bangs about, digs.
  clinker: { style: 'scuttle', acts: 'dig look wobble', startle: 'duck', dust: '#6a5a48' },
  // A slipjack: an eel that rides the currents, looping S-bends, curls.
  slipjack: { style: 'slither', acts: 'curl circle look', startle: 'flinch' },
  // A bog toad: waddles, sits a long while, puffs its throat.
  bog_toad: { style: 'waddle', acts: 'sit sit puff hop', startle: 'puff' },
  // A reed stalker (a heron): stiff slow steps, peers, pecks into the water.
  reed_stalker: { style: 'sway', acts: 'look peck preen', startle: 'freeze', faces: 'right' },
  // A wisp: drifts, loops, circles.
  wisp: { fly: 'hover', style: 'drift', acts: 'circle bob loop', startle: 'flinch' },
  // A cairn hound: a big stone dog. Trots, sniffs about, sits, scratches, rolls over.
  cairn_hound: { style: 'trot', acts: 'sniff sniff sit scratch rollover look stretch', startle: 'jump', dust: '#a09484' },
  // Lamp mites: a whole family flitting about, circling where the light was.
  lamp_mite: { fly: 'wing', style: 'flutter', acts: 'circle loop hover', startle: 'flinch' },
  // The herald's echo: a ghost town crier, drifts, looks about for an audience.
  heralds_echo: { fly: 'hover', style: 'drift', acts: 'look bob', startle: 'freeze' },

  // --- Chapter 4: the Diggings, the Glimmering, Stillwater, the Deep ---
  // A drillbug: a stout miner beetle, scuttles, digs.
  drillbug: { style: 'scuttle', acts: 'dig dig sniff look', startle: 'duck', faces: 'left', dust: '#8a6a48' },
  // A gleamsnail: creeps, rests, draws in.
  gleamsnail: { style: 'creep', acts: 'curl look nap', startle: 'duck', faces: 'left' },
  // A magpie mole: scampers, digs for shiny things, sniffs.
  magpiemole: { style: 'scamper', acts: 'dig sniff look sit', startle: 'flinch', faces: 'left', dust: '#6a5a48' },
  // A slagling: oozes, settles warm, wobbles.
  slagling: { style: 'creep', acts: 'wobble bask shiver', startle: 'puff' },
  // A prismoth: fat and fuzzy, circles and loops, very pleased.
  prismoth: { fly: 'wing', style: 'flutter', acts: 'circle loop hover flap', startle: 'flinch' },
  // A quartzling: a crystal that springs out; out of hiding it scampers.
  quartzling: { style: 'scamper', acts: 'hop look spin', startle: 'jump' },
  // A blindfish: swims in bends, circles, noses about.
  blindfish: { style: 'slither', acts: 'circle sniff bob', startle: 'flinch', faces: 'left' },
  // An olm: slow S-bends, rests, curls.
  olm: { style: 'slither', acts: 'curl bask look', startle: 'duck', faces: 'left' },
  // A fiddler (a cave cricket): scuttles, sits and scratches (plays its wings), hops.
  fiddler: { style: 'scuttle', acts: 'scratch scratch hop look', startle: 'jump', faces: 'left' },
  // A gnawer: blind and listening, sniffs, freezes, scratches.
  gnawer: { style: 'scamper', acts: 'sniff sniff look scratch', startle: 'freeze' },
  // A murk: a patch of dark that drifts, shivers, wobbles.
  murk: { fly: 'hover', style: 'drift', acts: 'wobble shiver circle', startle: 'puff' },

  // --- Chapter 5: Sunnyside, the coast and the ghost ship ---
  // A bunting: a plump little bird, flits about, drops down to peck, spins for joy.
  bunting: { fly: 'wing', style: 'flutter', acts: 'perch perch hover spin flap', startle: 'jump', faces: 'left', feather: '#ffe070' },
  // A flatcap bee: buzzes in loops and circles.
  capbee: { fly: 'wing', style: 'flutter', acts: 'circle loop hover hover', startle: 'flinch', faces: 'left' },
  // A clover snail: creeps, rests in its shell, looks about.
  clover_snail: { style: 'creep', acts: 'curl look nap', startle: 'duck', faces: 'left' },
  // A dandy lion: prances, preens its mane, rolls over, sits like a statue.
  dandylion: { style: 'prance', acts: 'preen preen rollover sit look pounce', startle: 'puff', leaf: '#f0e070' },
  // A haybob: rolls along, bounces, very pleased with itself.
  haybob: { style: 'tumble', acts: 'hop wobble spin', startle: 'jump' },
  // A seed sheep: grazes (sniffs), naps, hops for no reason.
  seed_sheep: { style: 'prance', acts: 'sniff sniff sniff nap hop sit', startle: 'jump', faces: 'left' },
  // A barnacle bat: flits in loops.
  barnacle_bat: { fly: 'wing', style: 'flutter', acts: 'loop wheel circle hover', startle: 'flinch' },
  // Dunlin dancers: run in a ripple, peck, hop together.
  dunlin_dancer: { style: 'scamper', acts: 'peck peck hop spin', startle: 'jump', crumb: SAND },
  // A gullion: wheels over his patch like he owns it, drops down to peck at things, flaps.
  gullion: { fly: 'wing', style: 'glide', acts: 'wheel wheel perch perch flap', startle: 'puff', faces: 'left', crumb: '#d2ac66' },
  // A sandcastle: shuffles, very proud, wobbles.
  sandcastle: { style: 'lumber', acts: 'wobble look shiver', startle: 'freeze', dust: SAND },
  // A whelkling: a crab in a big shell, scuttles, ducks in.
  whelkling: { style: 'scuttle', acts: 'curl dig look', startle: 'duck', dust: SAND },
  // A pinwheel urchin: rolls about, bristles.
  pinwheel: { style: 'tumble', acts: 'puff spin shiver', startle: 'puff' },
  // A shellac (a crab in a teapot): scuttles, house-proud, tidies.
  shellac: { style: 'scuttle', acts: 'look dig wobble', startle: 'duck', dust: SAND },
  // A limpet knight: stiff little marches, looks about on guard.
  limpet_knight: { style: 'lumber', acts: 'look look shiver', startle: 'freeze' },
  // The old diver: heavy boots, plods, looks about.
  old_diver: { style: 'lumber', acts: 'look sit', startle: 'freeze' },
  // A bell buoy: bobs and tips on the swell.
  bellbuoy: { style: 'bob', acts: 'bob wobble', startle: 'flinch' },
  // A net wraith: drifts as if it were under water, curls, sways.
  net_wraith: { fly: 'hover', style: 'drift', acts: 'curl bob shiver', startle: 'flinch' },
  // A kelpie foal: a water-colt, prances, rolls over, shakes its mane.
  kelpie_foal: { style: 'prance', acts: 'sniff hop rollover shiver look', startle: 'jump', faces: 'left' },
  // A moon jelly: bobs and squeezes.
  moonjelly: { style: 'bob', acts: 'wobble bob', startle: 'duck' },
  // A wrackeel: S-bends, circles, curls.
  wrackeel: { style: 'slither', acts: 'curl circle look', startle: 'flinch', faces: 'left' },
  // A tidewight: drifts, stands tall and looks.
  tidewight: { style: 'drift', acts: 'look bob', startle: 'freeze' },
  // Hiders on the coast: a blind crab, a plumb lead, an echo shrimp.
  blind_crab: { style: 'scuttle', acts: 'dig look', startle: 'duck', dust: SAND },
  plumb_lead: { style: 'sway', acts: 'wobble look', startle: 'freeze' },
  echo_shrimp: { style: 'flutter', acts: 'circle look', startle: 'flinch' },
  // A salt shade: a drowned sailor's ghost, drifts, looks out to sea.
  salt_shade: { fly: 'hover', style: 'drift', acts: 'look look bob', startle: 'freeze' },
  // A storm imp: zips about, loops, spins, shows off.
  storm_imp: { fly: 'wing', style: 'flutter', acts: 'loop spin circle hover', startle: 'puff' },
  // The ghost ship's crew keep to their watch (haunt.js); in other places they drift.
  ghost_deckhand: { style: 'drift', acts: 'look bob', startle: 'freeze' },
  powder_monkey: { style: 'scamper', acts: 'look hop scratch', startle: 'jump' },

  // --- Chapter 6: the Ash Road ---
  // An ashling: shuffles, crumbles, pats itself back together, sits.
  ashling: { style: 'waddle', acts: 'shiver sit look wobble', startle: 'duck', dust: ASH },
  // A bell moth: big and slow, circles, flaps.
  bell_moth: { fly: 'wing', style: 'flutter', acts: 'circle wheel hover flap', startle: 'flinch' },
  // A brickbat: flaps hard to stay up (it's a brick), proud.
  brickbat: { fly: 'wing', style: 'flutter', acts: 'flap flap hover look', startle: 'puff' },
  // A charcur: a stray charcoal dog. Trots, sniffs the road, sits looking for someone, chases its tail.
  charcur: { style: 'trot', acts: 'sniff sniff sniff look sit tail scratch', startle: 'flinch', faces: 'right', dust: ASH, leaf: ASH },
  scorched_charcur: { style: 'trot', acts: 'sniff sniff look sit tail scratch', startle: 'flinch', faces: 'left', dust: ASH },
  // A cinder adder: S-bends, basks on the warm ash, lifts its head to look.
  cinder_adder: { style: 'slither', acts: 'bask bask look curl', startle: 'puff', faces: 'left' },
  scorched_cinder_adder: { style: 'slither', acts: 'bask bask look curl', startle: 'puff', faces: 'left' },
  // A clinker toad: sits in the slag like a bath, scratches its itchy back.
  clinker_toad: { style: 'waddle', acts: 'sit sit scratch hop puff', startle: 'puff' },
  // A fug: a cough of smoke, drifts, puffs.
  fug: { fly: 'hover', style: 'drift', acts: 'puff bob wobble', startle: 'puff' },
  // A furzepig: snuffles along, digs, curls up.
  furzepig: { style: 'trot', acts: 'sniff sniff dig curl look', startle: 'duck', faces: 'right', dust: ASH },
  scorched_furzepig: { style: 'trot', acts: 'sniff sniff dig curl look', startle: 'duck', faces: 'left', dust: ASH },
  // A gustling: never still in its life. Spins, loops, giggles round.
  gustling: { style: 'whirl', acts: 'spin spin circle hop', startle: 'jump' },
  // A kindle beetle: pushes its ball along, fusses round it, digs.
  kindle_beetle: { style: 'scuttle', acts: 'dig look wag', startle: 'duck', faces: 'left', dust: ASH },
  scorched_kindle_beetle: { style: 'scuttle', acts: 'dig look wag', startle: 'duck', faces: 'left', dust: ASH },
  // A knapper: a flint beetle chipping flints all day.
  knapper: { style: 'scuttle', acts: 'dig dig look', startle: 'duck', dust: '#e8e4dc' },
  // A milestone: walks on, stops to count, dozes standing.
  milestone: { style: 'lumber', acts: 'look nap', startle: 'freeze' },
  // A peatstack: smoulders, settles.
  peatstack: { style: 'lumber', acts: 'shiver sit look', startle: 'freeze' },
  scorched_peatstack: { style: 'lumber', acts: 'shiver sit look', startle: 'freeze' },
  // A puffscale: a squat lizard that puffs up at anything new, basks.
  puffscale: { style: 'scuttle', acts: 'puff bask bask look', startle: 'puff' },
  // A pugil hare: up on its hind legs, bobbing like a boxer, hops.
  pugil_hare: { style: 'prance', acts: 'hop hop wag look sniff', startle: 'jump' },
  // A ration rat: a guard rat with a fork, marches, sniffs, scratches.
  ration_rat: { style: 'scamper', acts: 'sniff look scratch sit', startle: 'flinch' },
  // A slagheap: grumpy, heavy, settles in a huff.
  slagheap: { style: 'lumber', acts: 'sit shiver look', startle: 'puff' },
  // A slurry pike: under the slurry most of the time; S-bends when it's out.
  slurry_pike: { style: 'slither', acts: 'curl look', startle: 'flinch', faces: 'left' },
  // Sooty otters: play all day. Roll over, chase each other's tails, pounce on pebbles.
  smut_otter: { style: 'slither', acts: 'rollover rollover tail pounce hop', startle: 'jump', leaf: '#5a5460' },
  // A soot gull: wheels and glides, drops down to peck at crusts, flaps.
  soot_gull: { fly: 'wing', style: 'glide', acts: 'wheel wheel perch perch flap', startle: 'puff', faces: 'left', feather: SOOT },
  scorched_soot_gull: { fly: 'wing', style: 'glide', acts: 'wheel wheel perch perch flap', startle: 'puff', faces: 'left', feather: SOOT },
  // A scorched ashling: like the ashling, hotter.
  scorched_ashling: { style: 'waddle', acts: 'shiver sit look wobble', startle: 'duck', dust: ASH },
  // A tinderwolf: a wolf of the burnt heath. Trots on bends, sniffs, play-bows, pounces on cinders.
  tinderwolf: { style: 'trot', acts: 'sniff sniff look stretch pounce sit scratch', startle: 'jump', faces: 'left', leaf: '#ff8a3a', dust: ASH },
  // A wobblepot: no feet, wobbles about like a pot left spinning on the wheel.
  wobblepot: { style: 'waddle', acts: 'wobble wobble spin', startle: 'flinch' },
  // (draft, 29 Nov 2026) The Glass Hollow's own. A tektite: a drop of star-glass, hops and hops, looks up at the sky.
  tektite: { style: 'prance', acts: 'hop hop look hop bob', startle: 'jump', faces: 'left', dust: '#6fae98' },
  // A cullet: a heap of broken glass on slivers, scuttles sideways, stops to shuffle its pieces.
  cullet: { style: 'scuttle', acts: 'shiver look wobble', startle: 'freeze', faces: 'left', dust: '#8ac4b2' },
  // (draft, 29 Nov 2026) A fulgurite: frozen lightning on its own forks. Hardly moves; shivers and rings at nothing.
  fulgurite: { style: 'sway', acts: 'shiver shiver wobble look', startle: 'freeze', dust: '#7ab0a0' },
  // A glasswing: a shy clear-winged moth. Flutters, circles, hovers in the warm air off the glass.
  glasswing: { fly: 'wing', style: 'flutter', acts: 'circle hover hover flap loop', startle: 'flinch' },
};
