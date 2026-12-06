import { makeSprite, flipHorizontal } from '../engine/sprite.js';
import { PROP_PALETTE, PROP_SPRITES } from '../data/art/props.js';
import { HERO_STATE } from './heroState.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { giveStartingGear } from './equipment.js';
import { VES_FRAMES, VES_CRUTCH_FRAMES } from '../data/art/vesper.js';
import { BRAMBLE_FRAMES } from '../data/art/bramble.js';
import { LEARNABLE7_VES } from './learnable7Ves.js';
import { LEARNABLE7_BRAMBLE } from './learnable7Bramble.js';

// Friends who travel with the hero. A member who's joined (HERO_STATE.party)
// follows you round the world (src/overworld/follower.js: they vanish while
// you're on the rope and catch up when you're off it), takes a turn of their
// own in every battle after yours (battleScene.js, the 'ally' phase), and
// has a branch of their own in the skill tree (MEMBER_SKILL_BRANCHES in
// src/data/skills.js), paid for with their own points.
//
// Someone joins through a cutscene step ({ do: 'join', who: 'vesper' }) or by
// talking to a room character with `join: 'vesper'` (see OverworldScene.interact).
// Nobody joins yet by default: Ves is the first one built.
export const MEMBERS = {
  // VES (Vesper): a girl from Heralds' Rest, found praying in the chapel. She
  // fights with her umbrella: it shelters you, and it catches the snow and
  // the wind for her spells.
  vesper: {
    id: 'vesper',
    name: 'VES',
    color: '#9a7ad8',
    // Their prop sprite (src/data/art/props.js), used where there's no frame for it.
    look: 'vesper_stand',
    // Walking and running frames, like the hero's (see memberFrames).
    frames: VES_FRAMES,
    // A portrait id from src/data/art/portraits.js, when they have one.
    portrait: 'vesper',
    // HP at level 1, and how much more with every level the hero gains (they
    // level up together).
    baseHp: 44,
    hpPerLevel: 9,
    // How much stronger they get with every level after the first: FIGHT power
    // (as a share: 0.1 is 10% more a level), and what their spells add (the
    // same effects their gear adds to: see equipment.js).
    // She's the party's mage (13 November 2026): her attack spells grow 1.2%
    // a level on top (`spellPower`, see allyStrikeDamage in battleScene.js:
    // about +13% at LV 12, +30% at 26, +45% at 38, +60% at 51), and her MAG
    // half a percent a level (her heals and calming). Her FIGHT is untouched,
    // so it stays under Bramble's.
    growth: { fight: 0.05, allyStrike: 2, allyHeal: 3, allyCalm: 1, spellPower: 0.012, magic: 0.005 },
    // The party's MAGE (14 November 2026: "we want her the powerful mage"): her attack spells don't come
    // out of her arm alone. They're measured halfway between her FIGHT (which stays the weakest) and the
    // hero's best, so they hit well above Bramble's hatchet spells (see allyStrikeDamage in battleScene.js).
    spellBase: 'hero',
    // Before chapter 5 her FIGHT grows slower (the hero's doesn't grow with
    // levels at all): at 0.05 she was hitting 75-80% as hard as him at each
    // chapter's start. 0.03 keeps her near 60%, under Bramble.
    earlyGrowth: { fight: 0.03 },
    // Skill points they get with every level the hero gains.
    skillPointsPerLevel: 1,
    // On their turn they get a menu like yours (FIGHT, TALK, SPELLS, ITEMS,
    // DEFEND; see battleScene.js). FIGHT's power comes from their own weapon
    // (src/characters/equipment.js). These are their SPELLS: each has a label,
    // a `cost` in the SP you share (0 for none), what it does, and what the
    // panel says. Effects: calmAll (MERCY for every enemy), sp (spell power
    // for the hero), heal (hero HP), guard (halves the next attack, and takes
    // a little more off each hit), strikeAll and strikeOne (damage to every
    // enemy, or to one: a multiple of the most their own FIGHT could do, plus
    // their allyStrike; see bestStrike in battleScene.js).
    commands: [
      { label: 'SHELTER', cost: 6, guard: true, text: 'Ves opens her umbrella over you and holds it steady.\nThe next attack will do half the damage.' },
      { label: 'FLURRY', cost: 12, calmAll: 10, text: 'Ves twirls her umbrella. Snow swirls round everyone, soft and slow.' },
      { label: 'SLEET', cost: 20, strikeAll: 0.6, text: 'Ves points her umbrella. A sting of sleet sweeps across the room!' },
      { label: 'ZEPHYR', cost: 0, heal: 8, sp: 10, text: 'Ves calls a warm wind. It smells of hearths and spring.' },
    ],
    // SPELLS learned from their branches of the skill tree (a skill's
    // `command` effect, src/data/skills.js), added after the ones above.
    // Besides the effects above, these use (see allyAct in battleScene.js):
    //   shorten   the next enemy attack is cut short by this share (like HOLLER)
    //   headwind  the next attack's bullets are slowed for this many seconds,
    //             with no SHELTER needed (SHELTER's gust adds to it)
    //   absorb    the next hit on the hero this enemy turn does nothing at all
    //   riposte   the next hit on anyone this enemy turn is thrown back at
    //             an attacker: this multiple of her best FIGHT
    //   regen     HP back at the end of each of the next `turns` enemy turns
    //             (for everyone, with `regenAll`)
    //   expose    { bonus, turns }: the enemy they pick takes `bonus` more from
    //             every hit for `turns` enemy turns (the hero's Lay Bare)
    //   healAll   HP for everyone in the party at once
    //   revive    one friend: a downed one is back up at full HP; one still up
    //             gets this share of their max HP (draft, 2 Dec 2026)
    // THE LADDER (draft, 29 Nov 2026), as the hero's (src/data/spells.js): among her attacks on one
    // enemy, and among those on everyone, more SP always hits harder; a whole-bar (100%) attack hits
    // each enemy at least as hard as anything cheaper; chapter 6's beat chapter 5's per SP. Changed:
    // DOWNDRAFT 80 SP to 40, HAILSTORM 0.95 to 1.15, SHEET LIGHTNING 1.1 to 1.2, BLOW AWAY 1.2 to
    // 1.25, WHITEOUT 1.1 to 1.3, CYCLONE 1.3 to 1.35, KNIFE WIND 2.1 to 2.2, HURRICANE 1.8 to 2.25
    // (it was under the 64% KNIFE WIND on one enemy), SCOUR 2 to 2.4.
    learnable: {
      downdraft: { label: 'DOWNDRAFT', cost: 40, strikeOne: 1.4, text: 'Ves snaps her umbrella shut and brings the wind straight down!' },
      whiteout: { label: 'WHITEOUT', cost: 60, strikeAll: 1.3, text: 'Ves spins her umbrella over her head. The whole room goes white!' },
      aurora: { label: 'AURORA', cost: 40, heal: 40, text: 'Ves lifts her umbrella, and the light of the northern sky pours down it.' },
      // Chapter 3: her mother's umbrella, and the weather that comes with it.
      updraft: { label: 'UPDRAFT', cost: 24, shorten: 0.25, sp: 6, text: 'Ves flings her umbrella open into the wind. Everyone gets knocked back a step.' },
      headwind: { label: 'HEADWIND', cost: 14, headwind: 3, text: 'Ves turns her umbrella into the wind and leans on it. The air goes thick and slow.' },
      thunderclap: { label: 'THUNDERCLAP', cost: 44, strikeOne: 1.6, shorten: 0.15, text: 'Ves snaps the umbrella open with a CRACK like thunder!' },
      raindance: { label: 'RAIN DANCE', cost: 28, regen: 10, turns: 3, text: 'Ves twirls under her umbrella, and a warm rain starts to fall. It keeps falling.' },
      brace: { label: 'BRACE', cost: 20, absorb: true, text: 'Ves plants her feet and braces the umbrella in front of you both.\nThe next hit on you will do nothing.' },
      spin: { label: 'PARASOL SPIN', cost: 32, riposte: 1.2, text: 'Ves sets her umbrella spinning. Whatever hits it next is going straight back.' },
      hailstorm: { label: 'HAILSTORM', cost: 50, strikeAll: 1.15, text: 'Ves points her umbrella at the sky, and the sky throws hail at everyone!' },
      // Chapter 4.
      cyclone: { label: 'CYCLONE', cost: 70, strikeAll: 1.35, shorten: 0.2, text: 'Ves spins and spins until the wind picks the whole room up!' },
      daybreak: { label: 'DAYBREAK', cost: 60, healAll: 45, text: 'Ves opens her umbrella wide, and the first light of morning comes through it.' },
      monsoon: { label: 'MONSOON', cost: 48, regen: 14, turns: 4, sp: 10, text: 'Ves calls the rain down in sheets. It will rain for a while.' },
      // Chapter 5, the BREEZE branch. Sail is what the party can't be hit for at
      // the start of the next attack (seconds; her gust skills add to it), and
      // Rip Current hits every enemy harder the more of them there are (`pull`).
      sea_breeze: { label: 'COOL CHANGE', cost: 30, heal: 75, text: 'Ves tips her umbrella into a cool wind off the sea. It smells of salt and clean washing.' },
      sail: { label: 'BILLOW', cost: 36, sail: 3, text: 'Ves opens her umbrella like a sail, and the wind takes all three of you past the worst of it.' },
      downpour: { label: 'DOWNPOUR', cost: 85, strikeAll: 1.5, shorten: 0.15, text: 'Ves points her umbrella at the green sky, and the sea comes down on everyone!' },
      rip_current: { label: 'WHIRL', cost: 45, strikeAll: 0.7, pull: 0.5, shorten: 0.1, text: 'Ves sweeps her umbrella round, and the water drags every enemy into a heap.' },
      // Chapter 5, the second half of the tree. Her attacks are measured
      // against her own FIGHT, so the hero still hits hardest; her strength is
      // the wind, looking after everyone, and magic.
      hold_fast: { label: 'HOLD FAST', cost: 34, guard: true, absorb: true, text: 'Ves digs her heels in and holds the umbrella out in front of you both.\nThe next attack will do half the damage, and the first hit nothing.' },
      windshear: { label: 'WINDSHEAR', cost: 58, strikeOne: 1.9, shorten: 0.2, text: 'Ves slices the umbrella sideways, and the wind cuts like a blade!' },
      hurricane: { label: 'HURRICANE', cost: 100, strikeAll: 2.25, shorten: 0.25, text: 'Ves holds her umbrella up and lets the whole storm in. Everything goes round and round!' },
      fireside: { label: 'FIRESIDE', cost: 75, healAll: 70, text: 'Ves shakes out her umbrella like it\'s been a long day, and somehow everyone feels warm and dry.' },
      sheet_lightning: { label: 'SHEET LIGHTNING', cost: 55, strikeAll: 1.2, pull: 0.3, text: 'Ves taps the umbrella\'s tip on the floor. The whole sky flashes, and it jumps from one enemy to the next!' },
      supercell: { label: 'SUPERCELL', cost: 100, strikeOne: 2.4, shorten: 0.2, text: 'Ves points her umbrella at one enemy, and the biggest cloud you\'ve ever seen opens over it.' },
      still_air: { label: 'STILL AIR', cost: 28, calmAll: 24, shorten: 0.15, text: 'Ves closes her umbrella and the wind just stops. Nobody quite knows what to do with themselves.' },
      clear_skies: { label: 'CLEAR SKIES', cost: 90, healAll: 55, shorten: 0.2, absorb: true, text: 'Ves opens her umbrella and the clouds pull apart. The sun comes out on all of you.' },
      // Chapter 5's third wave. CHARGE leaves one enemy open (`expose`, as the
      // hero's Lay Bare does): every hit on it lands harder for a while.
      twirl: { label: 'TWIRL', cost: 24, calmAll: 14, headwind: 2, text: 'Ves twirls her umbrella on her shoulder like she\'s out for a stroll. It\'s very calming. The air goes slow.' },
      lift: { label: 'LIFT', cost: 30, shorten: 0.3, sp: 10, text: 'Ves catches the wind under her umbrella and lets it lift the whole fight back a step.' },
      // HOT SOUP is RAIN DANCE for everyone (`regenAll`).
      hot_soup: { label: 'HOT SOUP', cost: 70, regen: 10, regenAll: true, turns: 2, text: 'Ves produces a flask of soup from somewhere and passes it round. It stays hot for ages.' },
      charge: { label: 'CHARGE', cost: 40, expose: { bonus: 0.3, turns: 2 }, text: 'Ves rubs the umbrella\'s silk the wrong way and points. Something crackles all over the enemy.' },
      windbreak: { label: 'WINDBREAK', cost: 60, guard: true, sail: 2, text: 'Ves plants the umbrella like a windbreak on a beach, and pulls you both in behind it.' },
      // Chapter 6 (draft). Each beats chapter 5's at its own job: SCOUR over HURRICANE (1.8),
      // DRY LIGHTNING over SUPERCELL (2.4), KNIFE WIND over WINDSHEAR (1.9). Her FIGHT doesn't
      // grow: her strength stays the wind, looking after everyone, and magic. HAZE is what she
      // learns blowing the ash off the Ash Road.
      open_wide: { label: 'OPEN WIDE', cost: 45, guard: true, healAll: 30, text: 'Ves opens the umbrella as wide as it will go, and gets all three of you under it.' },
      knife_wind: { label: 'KNIFE WIND', cost: 64, strikeOne: 2.2, shorten: 0.2, text: 'Ves flicks the umbrella like she\'s shaking it dry. The wind off it cuts.' },
      scour: { label: 'SCOUR', cost: 100, strikeAll: 2.4, shorten: 0.25, text: 'Ves turns into the wind, and the wind takes everything that isn\'t holding on.' },
      spare_coat: { label: 'SPARE COAT', cost: 34, heal: 90, text: 'Ves finds a coat from somewhere and puts it round a friend\'s shoulders. "Don\'t argue."' },
      warm_through: { label: 'WARM THROUGH', cost: 85, regen: 14, regenAll: true, turns: 3, text: 'Ves gets everyone in close under the umbrella until they\'re warm right through.' },
      low_pressure: { label: 'LOW PRESSURE', cost: 44, expose: { bonus: 0.35, turns: 2 }, calmAll: 8, text: 'Ves points the umbrella. The air round one enemy goes heavy, and it sags.' },
      dry_lightning: { label: 'DRY LIGHTNING', cost: 100, strikeOne: 2.6, shorten: 0.2, text: 'Not a drop of rain. Ves lifts the umbrella, and the lightning comes anyway.' },
      clear_air: { label: 'CLEAR THE AIR', cost: 30, calmAll: 26, sp: 14, text: 'Ves gives the umbrella a shake, and a clean breeze goes through the room. Everyone breathes out.' },
      slipstream: { label: 'SLIPSTREAM', cost: 40, sail: 3, headwind: 2, text: 'Ves holds the umbrella out like a sail and you both tuck in behind it.' },
      blow_away: { label: 'BLOW AWAY', cost: 55, strikeAll: 1.25, pull: 0.4, shorten: 0.15, text: 'Ves points the umbrella and gives it everything. The whole lot of them go tumbling.' },
      blind: { label: 'BLIND', cost: 40, headwind: 4, absorb: true, text: 'Ves whips the umbrella round and fills the air with grit. Nobody can see a thing.' },
      settle: { label: 'LET IT SETTLE', cost: 60, healAll: 50, calmAll: 10, text: 'Ves closes the umbrella and waits. Everything settles, and so does everyone.' },
      whirlwind: { label: 'WHIRLWIND', cost: 95, strikeAll: 1.7, shorten: 0.25, text: 'Ves spins on one heel. The air spins with her, faster and faster, and picks them all up.' },
      // Chapter 6, the doubled tree (draft). Smaller jobs between the big ones: CROOK hits one and
      // leaves it open (as MARK IT); CROSS GUST and FORKED LIGHTNING drag everyone together (`pull`), under
      // BLOW AWAY and WHIRLWIND; ROUND OF TEA is a cheaper DAYBREAK with SP; WIND BEHIND and DUST DEVIL slow the next attack.
      crook: { label: 'CROOK', cost: 30, strikeOne: 1.2, expose: { bonus: 0.2, turns: 2 }, text: 'Ves hooks the umbrella\'s handle round one of them and yanks. It comes in off balance.' },
      cross_gust: { label: 'CROSS GUST', cost: 48, strikeAll: 1.1, pull: 0.3, shorten: 0.1, text: 'Ves swings the umbrella one way, then the other. The wind comes from both sides at once.' },
      round_of_tea: { label: 'ROUND OF TEA', cost: 50, healAll: 45, sp: 8, text: 'Ves pours three cups from a flask that shouldn\'t hold three cups. "Drink it while it\'s hot."' },
      forked: { label: 'FORKED LIGHTNING', cost: 70, strikeAll: 1.4, pull: 0.3, text: 'Ves holds the umbrella up high. The lightning hits it, splits, and goes everywhere.' },
      wind_behind: { label: 'WIND BEHIND', cost: 26, sp: 16, headwind: 2, text: 'Ves turns the umbrella so the wind is at your back. Everything else has to walk into it.' },
      dust_devil: { label: 'DUST DEVIL', cost: 46, strikeAll: 1, headwind: 2, text: 'Ves twirls the umbrella on its tip. A little spinning wind gets up and goes looking for trouble.' },
      // (draft, 2 Dec 2026) PICK UP (`revive`): one friend. Down, they're back up at full HP at once;
      // up, they get this share of their max HP back. Off the heal ladder: its own fixed numbers.
      pick_up: { label: 'PICK UP', cost: 75, revive: 0.5, text: 'Ves hooks the umbrella\'s handle under a friend\'s arm and hauls. "Up you get."' },
      // Chapter 7 (draft, 6 Dec 2026), FLUTTER, from the umbrella-makers' grandmother. PRESSED PETAL (`press`)
      // does no damage itself: the next hit on that enemy, anyone's, lands (1 + press) times as hard, once.
      // ONE MORE GUST is her one wind spell this chapter: every enemy, and each time she does it again in the
      // same battle it hits `again` harder (up to three times over: 1.45, 1.74, 2.03, 2.32 with nothing else).
      pressed_petal: { label: 'PRESSED PETAL', cost: 40, press: 1, text: 'Ves snaps the umbrella shut on a petal and flicks it. It sticks, flat as a stamp.' },
      one_more_gust: { label: 'ONE MORE GUST', cost: 70, strikeAll: 1.45, again: 0.2, text: 'Ves opens the umbrella into the wind, and the blossom comes with it.' },
      // Chapter 7, wave 2 (draft, 6 Dec 2026): her new SPELLS live in learnable7Ves.js.
      ...LEARNABLE7_VES,
    },
    // What their gear's and skills' stats are called in the menus, after
    // their own SPELLS (see MEMBER_GEAR_STATS in equipment.js).
    statNames: { allyStrike: 'SLEET', allyCalm: 'FLURRY', allyHeal: 'ZEPHYR HP', allySp: 'ZEPHYR SP' },
    // While she's hurt (chapter 3, after the Lantern Marsh: her leg's bad and
    // her umbrella's lost, so she rides on your back; see isHurt). Her max HP
    // is halved, and these SPELLS take the place of all her others (they all
    // need the umbrella). Her weapon does nothing, and her FIGHT is a weak
    // swat at `fightPower`. In battle she sits on the ground (`look`).
    //   cover    SHELTER's guard (the next attack is halved, and every hit
    //            does a little less), but cheaper, and with no gust
    //   callOut  she shouts what's coming: her warning shows in the panel as
    //            the next attack starts ([vesper_call_out] in text/battle.txt),
    //            and its bullets start out slowed (CALL_OUT_SPEED in battleScene.js)
    // Walking about while she's hurt (after the healer in Lasthome patches her
    // up), she limps on a crutch: `frames` take the place of her usual ones
    // (see memberFrames).
    hurt: {
      look: 'vesper_hurt',
      // Her face without the umbrella over it (in the menus).
      portrait: 'vesper_bare',
      frames: VES_CRUTCH_FRAMES,
      fightPower: 0.3,
      note: "Ves's umbrella is lost. She can't fight without it.",
      commands: [
        { label: 'COVER', cost: 4, cover: true, text: 'Ves pulls her coat off her shoulders and holds it up over you both.\nThe next attack will do half the damage.' },
        { label: 'CALL OUT', cost: 4, callOut: true, text: 'Ves watches them closely, ready to shout.' },
      ],
    },
  },

  // BRAMBLE: the woodcutters' kid, about ten, met in the Hushwood with a
  // hatchet too big for him, hunting the beast that went after Ves. Loud,
  // brave, wrong about things. In the world he fits through gaps you can't
  // (switch to him with Q), and he chops down thin trees. In battle he
  // hollers, hides in the leaves, and chops.
  bramble: {
    id: 'bramble',
    name: 'BRAMBLE',
    color: '#e0662c',
    look: 'bramble_stand',
    frames: BRAMBLE_FRAMES,
    portrait: 'bramble',
    // He joins a chapter after Ves did, so he starts out a little sturdier,
    // with a few skill points to spend on his tree straight away.
    baseHp: 70,
    startingPoints: 4,
    hpPerLevel: 9,
    growth: { fight: 0.05, allyStrike: 2, allyHeal: 2, allyCalm: 1 },
    lateGrowth: { fight: 0.01 },
    skillPointsPerLevel: 1,
    // Effects of his own, besides the ones Ves's spells use:
    //   shorten  the next enemy attack is cut short by this share (they flinch)
    //   hide     nothing's aimed at him this enemy turn, and his next FIGHT or
    //            CHOP is a sneak attack (see SNEAK_POWER in battleScene.js)
    commands: [
      { label: 'HOLLER', cost: 8, calmAll: 8, shorten: 0.3, text: 'Bramble cups his hands and HOLLERS. Everybody flinches, including you.' },
      { label: 'HIDE', cost: 0, hide: true, text: 'Bramble dives into the leaves. You can just see the top of his head.' },
      { label: 'CHOP', cost: 14, strikeOne: 1.3, text: 'Bramble swings his hatchet with both hands and his whole weight behind it!' },
    ],
    // THE LADDER (draft, 29 Nov 2026), as Ves's above. Changed: FELL 60 SP to 45 (it was under
    // the cheaper CANNONBALL), TIMBER! 1.15 to 1.25, MARBLES 0.8 to 1.05, STONES 0.9 to 1, TRIP WIRE
    // 0.8 to 1.1, HACK AWAY 1.5 to 1.6, SINKHOLE 2.4 to 2.8, CLEAN SPLIT 3.3 to 3.5.
    learnable: {
      biscuit: { label: 'BISCUIT', cost: 12, heal: 30, text: 'Bramble digs in his pocket and finds a biscuit. It\'s only a bit fluffy.' },
      slingshot: { label: 'SLINGSHOT', cost: 4, strikeOne: 0.7, sp: 8, text: 'Bramble fires an acorn from his slingshot. Plink!' },
      war_cry: { label: 'WAR CRY', cost: 20, calmAll: 6, sp: 18, text: 'Bramble bangs his hatchet on a stump and yells a woodcutters\' song, badly.' },
      timber: { label: 'TIMBER!', cost: 55, strikeAll: 1.25, text: 'Bramble hacks at the nearest tree and yells TIMBER! It comes down on everyone!' },
      // Chapter 4 (for when he's back with you).
      fell: { label: 'FELL', cost: 45, strikeOne: 2, text: 'Bramble winds up like he\'s felling an oak, and brings the hatchet round!' },
      whistle: { label: 'WHISTLE', cost: 16, sp: 24, shorten: 0.1, text: 'Bramble puts two fingers in his mouth and whistles. Everybody\'s ears ring.' },
      marbles: { label: 'MARBLES', cost: 30, strikeAll: 1.05, text: 'Bramble empties a pocket of marbles across the floor. Everybody goes over!' },
      // Chapter 5, the CHILL branch (after the Last Light). Wade In: his friends'
      // hits land on him instead, halved, for the enemy turn.
      deep_breath: { label: 'COUNT TO TEN', cost: 10, calmAll: 14, sp: 14, text: 'Bramble takes the biggest breath of his life, and lets it out slowly. Everybody feels calmer, including him.' },
      cannonball: { label: 'CANNONBALL', cost: 50, strikeOne: 2.3, shorten: 0.2, text: 'Bramble takes a run up and jumps with his knees tucked! SPLASH. Everything nearby is soaked.' },
      lifeline: { label: 'HAND UP', cost: 22, heal: 75, text: 'Bramble throws a rope, and hauls a friend back up by it, hand over hand.' },
      wade_in: { label: 'STAND FIRM', cost: 18, wade: true, text: 'Bramble splashes in front of his friends, shaking, with his chin up.' },
      // Chapter 5, the second half of the tree: chopping, cheering, and sneaking.
      splinters: { label: 'SPLINTERS', cost: 62, strikeAll: 1.35, shorten: 0.1, text: 'Bramble hacks at everything in reach. Chips fly everywhere!' },
      big_one: { label: 'THE BIG ONE', cost: 90, strikeOne: 3, shorten: 0.25, text: 'Bramble spits on his hands, takes the longest wind-up in history, and SWINGS.' },
      cheer: { label: 'THREE CHEERS', cost: 28, healAll: 30, calmAll: 6, text: 'Bramble climbs on something and leads three cheers for everybody. Hip hip!' },
      sing_along: { label: 'SING-ALONG', cost: 45, healAll: 35, calmAll: 16, sp: 10, text: 'Bramble starts a song everybody knows. By the second verse even the enemies are humming.' },
      conkers: { label: 'CONKERS', cost: 18, strikeAll: 0.7, shorten: 0.05, text: 'Bramble whirls a conker on a string round his head and lets go of the string. Several times.' },
      // CHILL's last star: he stands in front of everyone and patches them up.
      got_you: { label: "I'VE GOT YOU", cost: 50, wade: true, healAll: 40, text: 'Bramble plants himself in front of everyone and doesn\'t move. "I\'ve got you."' },
      // Chapter 5's third wave. MARK IT leaves the enemy open (`expose`), like
      // Ves's CHARGE; LOOK OUT shouts a warning (CALL OUT) and gets you out of
      // the way of the first hit (BRACE's `absorb`).
      notch: { label: 'MARK IT', cost: 36, strikeOne: 0.8, expose: { bonus: 0.3, turns: 2 }, text: 'Bramble cuts a neat notch in it, like his dad showed him. "That\'s where you hit it."' },
      rally: { label: 'RALLY', cost: 34, healAll: 20, sp: 16, text: 'Bramble waves his hatchet over his head. "Come on! We\'re not done!"' },
      pocket_sand: { label: 'POCKET SAND', cost: 16, headwind: 3, text: 'Bramble flings a handful of sand from his pocket. Nobody can see a thing.' },
      look_out: { label: 'LOOK OUT!', cost: 24, callOut: true, absorb: true, text: 'Bramble climbs up on something to keep watch.' },
      shake_off: { label: 'SHAKE IT OFF', cost: 32, heal: 40, shorten: 0.1, text: 'Bramble shakes himself like a wet dog, all over a friend. Somehow it helps.' },
      // Chapter 6 (draft). CLEAN SPLIT beats THE BIG ONE (3) and HACK AWAY beats SPLINTERS (1.35),
      // but measured on his own FIGHT, so they stay under Ves's magic and the hero's sword. ASH is
      // his digging, taught in Hearth: BURROW is HIDE with SP, TRENCH is a guard with a SAIL.
      hack_away: { label: 'HACK AWAY', cost: 70, strikeAll: 1.6, shorten: 0.1, text: 'Bramble shuts his eyes and hacks at everything. Mostly he hits them.' },
      clean_split: { label: 'CLEAN SPLIT', cost: 100, strikeOne: 3.5, shorten: 0.25, text: 'Bramble lines it up like a log on the block, holds his breath, and splits it.' },
      encore: { label: 'ENCORE', cost: 50, healAll: 40, calmAll: 18, sp: 12, text: 'Bramble does the song again. Nobody asked. Everybody joins in anyway.' },
      stones: { label: 'STONES', cost: 24, strikeAll: 1, shorten: 0.1, text: 'Bramble empties a pocket of stones he\'s been saving, one at everyone.' },
      snack_break: { label: 'SNACK BREAK', cost: 30, healAll: 30, text: 'Bramble calls a snack break. He has enough for everyone, somehow.' },
      steady_now: { label: 'STEADY NOW', cost: 26, calmAll: 20, absorb: true, text: 'Bramble holds his hands out, shaking. "Steady now. Steady." It works on everyone.' },
      burrow: { label: 'BURROW', cost: 6, hide: true, sp: 10, text: 'Bramble digs down like a dog after a bone, and is gone.' },
      dig_up: { label: 'DIG UP', cost: 20, heal: 60, sp: 12, text: 'Bramble digs about and comes up with something useful. He won\'t say where it\'s from.' },
      shovelful: { label: 'SHOVELFUL', cost: 50, strikeAll: 1.2, headwind: 2, text: 'Bramble digs in and flings it over his shoulder, all over everyone.' },
      trench: { label: 'DIG A TRENCH', cost: 40, guard: true, sail: 2, text: 'Bramble digs a trench at your feet, very fast. "Get in!"' },
      cave_in: { label: 'CAVE IN', cost: 95, strikeAll: 1.8, shorten: 0.25, text: 'Bramble digs out from under them, and the whole floor gives way.' },
      // Chapter 6, the doubled tree (draft). CHIP AWAY is a cheap one-enemy chop; SINKHOLE sits just over
      // CANNONBALL (2.3) and under CLEAN SPLIT; LULLABY calms and slows; TRIP WIRE is a cheaper STONES that
      // cuts the next attack shorter; BACK TO BACK is a guard with a little healing.
      chip_away: { label: 'CHIP AWAY', cost: 34, strikeOne: 1.7, text: 'Bramble goes at it like a stubborn stump. Chop, chop, chop, chop.' },
      lullaby: { label: 'LULLABY', cost: 30, calmAll: 24, headwind: 2, text: 'Bramble sings the lullaby his mum sings. Badly, and far too loud, but everything slows down to listen.' },
      trip_wire: { label: 'TRIP WIRE', cost: 34, strikeAll: 1.1, shorten: 0.15, text: 'Bramble strings something across the floor when nobody\'s looking. Down they all go.' },
      back_to_back: { label: 'BACK TO BACK', cost: 30, guard: true, healAll: 20, text: 'Bramble puts his back to yours. "Nothing gets past us. Probably."' },
      sinkhole: { label: 'SINKHOLE', cost: 60, strikeOne: 2.8, shorten: 0.2, text: 'Bramble digs very fast in one spot, and one enemy drops straight into it.' },
      // Chapter 7 (draft, 6 Dec 2026), BARK, from the petal-race kids. SPIT ON HANDS (`windUp`) does nothing
      // now: his next FIGHT or attack spell lands twice as hard (his sneak attack, without hiding). SHAKE THE
      // TREE hits everyone `strikeAll` times one to three (`shakes`), whatever falls out.
      spit_on_hands: { label: 'SPIT ON HANDS', cost: 12, windUp: true, text: 'Bramble spits on his hands and rubs them together. Ves looks away.' },
      shake_tree: { label: 'SHAKE THE TREE', cost: 50, strikeAll: 0.7, shakes: [1, 3], text: 'Bramble shins up the nearest tree and shakes it with everything he\'s got.' },
      // Chapter 7, wave 2 (draft, 6 Dec 2026): his new SPELLS live in learnable7Bramble.js.
      ...LEARNABLE7_BRAMBLE,
    },
    statNames: { allyStrike: 'CHOP', allyCalm: 'HOLLER', allyHeal: 'BISCUIT', allySp: 'WAR CRY' },
  },
};

export function partyIds() {
  return HERO_STATE.party ?? [];
}

export function inParty(id) {
  return partyIds().includes(id);
}

export function joinParty(id) {
  if (!MEMBERS[id]) throw new Error(`Unknown party member '${id}'`);
  HERO_STATE.party ??= [];
  HERO_STATE.memberPoints ??= {};
  if (HERO_STATE.party.includes(id)) return false;
  HERO_STATE.party.push(id);
  HERO_STATE.memberPoints[id] ??= MEMBERS[id].startingPoints ?? 1;
  // They come with their own weapon and armor, already on.
  giveStartingGear(id);
  return true;
}

export function leaveParty(id) {
  HERO_STATE.party = partyIds().filter((member) => member !== id);
}

// Whether a member is hurt (HERO_STATE.hurt): set by a cutscene step,
// { do: 'hurt', who: 'vesper', on: true }, and healed by one with on: false.
// While they're hurt they use their `hurt` block above, if they have one.
// A friend's pronouns for menu lines ("Her HP was maxed out!", "He'll follow
// you"), capitalised; anyone not listed gets they/their.
const PRONOUNS = { vesper: { they: 'She', their: 'Her' }, bramble: { they: 'He', their: 'His' } };
export function pronoun(id, which = 'they') {
  return PRONOUNS[id]?.[which] ?? { they: 'They', their: 'Their' }[which];
}
export function possessive(id) {
  return pronoun(id, 'their');
}

// Ves's hurt leg is chapter 3's: from chapter 4 on she's well, whatever an
// older save (or a chapter start built from one) still says. Hurt, she fights
// with no umbrella at a third of her strength.
const WELL_FROM_CHAPTER = { vesper: 4 };
export function isHurt(id) {
  if ((WORLD_STATE.chapter ?? 1) >= (WELL_FROM_CHAPTER[id] ?? Infinity)) return false;
  return (HERO_STATE.hurt ?? []).includes(id);
}

export function setHurt(id, on) {
  if (!MEMBERS[id]) throw new Error(`Unknown party member '${id}'`);
  const others = (HERO_STATE.hurt ?? []).filter((member) => member !== id);
  HERO_STATE.hurt = on ? [...others, id] : others;
  // Hurt or well again, they start from full.
  if (HERO_STATE.memberHp) delete HERO_STATE.memberHp[id];
}

// Their `hurt` block while they're hurt, or null.
export function hurtState(id) {
  return isHurt(id) ? MEMBERS[id]?.hurt ?? null : null;
}

// From chapter 5 on, a friend's FIGHT stops growing with levels past LV 37
// (where a full chapter 4 ends): like the hero's, it climbs with their weapon
// and their own skills from then on, so FIGHT stays hero > Bramble > Ves.
// Their spells, heals and calming keep growing with every level.
const FIGHT_GROWTH_CAP_CHAPTER = 5;
const FIGHT_GROWTH_CAP_LEVEL = 37;
const LATE_GROWTH_CHAPTER = 6;
const LATE_GROWTH_FROM = 48;

// What `effect` (a key of a member's `growth`) adds at the hero's level now.
export function memberGrowth(id, effect) {
  let levels = HERO_STATE.level - 1;
  if (effect === 'fight' && (WORLD_STATE.chapter ?? 1) >= FIGHT_GROWTH_CAP_CHAPTER) levels = Math.min(levels, FIGHT_GROWTH_CAP_LEVEL - 1);
  const early = (WORLD_STATE.chapter ?? 1) < FIGHT_GROWTH_CAP_CHAPTER ? MEMBERS[id]?.earlyGrowth?.[effect] : undefined;
  // (draft, 26 Nov 2026) `lateGrowth`: from chapter 6 on, a little FIGHT growth again past LV 48 (where
  // chapter 5 ends), so Bramble's swing keeps up with the hero's through the chapter (Ves has none).
  const late = (WORLD_STATE.chapter ?? 1) >= LATE_GROWTH_CHAPTER ? (MEMBERS[id]?.lateGrowth?.[effect] ?? 0) * Math.max(0, HERO_STATE.level - LATE_GROWTH_FROM) : 0;
  return (early ?? MEMBERS[id]?.growth?.[effect] ?? 0) * levels + late;
}

// Their max HP at the hero's level now: half of it while they're hurt.
export function memberMaxHp(id) {
  const member = MEMBERS[id];
  const full = member.baseHp + (HERO_STATE.level - 1) * member.hpPerLevel;
  return isHurt(id) ? Math.ceil(full / 2) : full;
}

// Their HP now. Like the hero's, it carries between battles (see heroHp in
// progress.js): food from the ITEMS menu, levelling up, a save point and a
// night at an inn bring it back. A missing value means full.
export function memberHp(id) {
  const max = memberMaxHp(id);
  return Math.max(0, Math.min(max, HERO_STATE.memberHp?.[id] ?? max));
}

export function setMemberHp(id, hp) {
  HERO_STATE.memberHp ??= {};
  HERO_STATE.memberHp[id] = Math.max(0, Math.min(memberMaxHp(id), Math.round(hp)));
}

// A member's skill points: the ones they've earned, less the ones they've spent.
export function memberPoints(id) {
  return HERO_STATE.memberPoints?.[id] ?? 0;
}

export function spendMemberPoints(id, cost) {
  HERO_STATE.memberPoints ??= {};
  HERO_STATE.memberPoints[id] = memberPoints(id) - cost;
}

// The frames are made once and kept, separately for hurt and well (a member
// can have different frames while they're hurt), so the key says which.
const cacheKey = (id) => `${id}${hurtState(id)?.frames ? ':hurt' : ''}`;

const sprites = new Map();
// A member's sprite, facing right and left (in battle they face right).
export function memberSprites(id) {
  const key = cacheKey(id);
  if (!sprites.has(key)) {
    const frames = memberFrames(id);
    const right = frames?.rightIdle ?? makeSprite(PROP_SPRITES[MEMBERS[id].look], PROP_PALETTE);
    sprites.set(key, { right, left: frames?.leftIdle ?? flipHorizontal(right) });
  }
  return sprites.get(key);
}

const frameSets = new Map();
// A member's walking and running frames, if they have them (`frames`: rows
// in the prop palette, named like the hero's: downIdle, leftStep, upStride...),
// with the right-facing ones made by mirroring the left. Null if they don't.
// While they're hurt, their `hurt` block's frames if it has some (Ves on her crutch).
export function memberFrames(id) {
  const key = cacheKey(id);
  if (!frameSets.has(key)) {
    const rows = hurtState(id)?.frames ?? MEMBERS[id].frames;
    let set = null;
    if (rows) {
      set = Object.fromEntries(Object.entries(rows).map(([name, frame]) => [name, makeSprite(frame, PROP_PALETTE)]));
      for (const [name, sprite] of Object.entries(set)) {
        if (name.startsWith('left')) set[`right${name.slice(4)}`] = flipHorizontal(sprite);
      }
    }
    frameSets.set(key, set);
  }
  return frameSets.get(key);
}
