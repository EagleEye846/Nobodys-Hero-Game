// The new spells' own mechanics (draft, 6 Dec 2026; chunk C): the hero's (dart, hone, alone, rocket, noon,
// freeze...: heroSpell, attackSpell) and his friends' new commands (toss, snub, egg, peas, wedge...: allyAct,
// allyFinish). Plan: notes/docs/skills-ch7-wave2.md, the spell tables.
// Hooks battleScene.js calls (draft, 6 Dec 2026). The whole list, with each one's arguments, is in
// notes/docs/skills-ch7-wave2.md, "Chunk 0 done". Export a function with a hook's name to use it:
//   a notify hook is called as  name(scene, info)
//   an adjust hook is called as name(scene, value, info) and returns the new value (or undefined to keep it).
// Keep state on the scene (scene.<something>), set up in battleStart. Nothing here may change how a fight plays
// until a learned skill (or a cast) asks for it.
//
// The numbers are on the spells themselves (src/data/spells.js for the hero's; learnable7Ves.js and
// learnable7Bramble.js for his friends'). The things that sit in the bullet box are in boxHelpers.js; Ves's weather is
// weather.js; the looks are spellEffects7.js. State kept here: scene.c7 (the fight's), and on an enemy:
//   frozen     enemy turns of Hoarfrost's ice left (it sits out the first; Icebreak shatters it; tricks.js reads it)
//   c7lock     'frozen' or 'hugged': it sits out its next attack (attackers; if every one is, skipEnemyTurn)
//   c7lockRound  the round a lock-down was last put on it (never two rounds running)
//   c7wedge    { bonus, per, max }: every hit on it lands `bonus` harder, and drives it in further
//   c7flower   { add, turns }: FROST FLOWER: every hit on it adds `add`
//   c7mud      seconds its next attack starts late (MUD PIE)
//   c7limp     { share, turns }: its next attacks are each `share` shorter (STONE IN THE SHOE)
//   soaked     enemy turns it stays soaked (CLOUDBURST; weather.js counts it down)
// Riders that only change one of these spells' numbers are read here, from the friend's own skills (allyBonus):
// fuse, spareBrolly, rainCheckEase, rainbowAim, veilPatches, rodCap, snapSeconds, frostTurns, firstTea (Ves);
// stashMax, dropSplash, wedgeStart, toeHalf, mudAll, hugSqueeze, dareBonus, laceTurns, logWalls
// (Bramble). See the plan's "Chunk C note for chunk B". Owned by tricks.js, not here: lightningFork (Afterstrike),
// shoulderExpose (Cold Stare), cannonSoak (Belly Flop sets foe.soaked); weather.js counts foe.soaked down.

import { SPELLS } from '../data/spells.js';
import { sfx } from '../audio/music.js';
import * as hud from './hud.js';
import { queueBox, clearBullets } from './boxHelpers.js';
import { drawIceFlower, drawWedgePeg, drawLace, umbrellaSprites, drawAcorn, rand } from './spellEffects7.js';

const FLASH = 0.12;
// Forecast's free TEA LEAVES: as long a wait as the spell's own (learnable7Ves.js, tea_leaves.trace).
const TEA_SECONDS = 0.35;
const SHAKE = 0.25;
// Mirror Pond: how many good FIGHTs one whole friend's-worth of HP taken is worth, before its `share` (draft). The
// party's HP and the enemies' are on different scales (a hit takes 150 of 900; a FIGHT does 3000 of 50000), so the
// pond counts what you took as shares of whoever took it.
const POND_FIGHTS_PER_HP_BAR = 6;
// Kinds of move for Repertoire, in the order its ribbon shows them.
const KINDS = ['fight', 'talk', 'spell', 'item', 'defend', 'friend', 'team'];
// Old commands that guard with the umbrella (no umbrella, no guard: UMBRELLA TOSS).
const GUARDS = (c) => c.guard || c.absorb || c.riposte || c.sail || c.cover;
const OTHER_EFFECTS = (c) => c.heal || c.healAll || c.regen || c.revive || c.strikeOne || c.strikeAll || c.calmAll || c.sp || c.shorten || c.headwind;

const member = (scene, id) => scene.party?.find((m) => m.id === id) ?? null;
const bonus = (scene, who, key) => (who ? Math.max(0, scene.allyBonus(who, key)) : 0);
const refund = (scene, cost) => { scene.sp = Math.min(100, scene.sp + (cost ?? 0)); };
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// ---------------------------------------------------------------- landing hits

// Several hits at once, each on its own enemy (or the same one again): the same as strikeAll, but each its own size.
// Each goes through resist (pressed petals, wedges, a boss's floor), and each is a hit (foeHit) for everything that
// counts hits. Then anyone beaten leaves, and the turn goes on.
export function landHits(scene, hits, kind = 'spell') {
  scene.moves.landed(scene, kind);
  const seen = new Map();
  for (const { foe, damage, color } of hits) {
    if (foe.state !== 'active' || foe.hp <= 0) continue;
    let raw = Math.max(0, Math.round(damage));
    if (scene.tideSwap) raw = Math.round(raw * scene.tideSwap.attack);
    const dealt = scene.resist(foe, raw, kind);
    const hpBefore = foe.hp;
    foe.hp = Math.max(0, foe.hp - dealt);
    scene.hook('foeHit', { foe, damage: dealt, kind, striker: scene.actor ?? scene.hero, hpBefore, all: hits.length > 1 });
    scene.hopOffIfLow(foe);
    const n = seen.get(foe) ?? 0;
    seen.set(foe, n + 1);
    scene.addPopup(`${dealt}`, foe.center.x + ((n % 3) - 1) * 10, foe.pos.y - 4 - n * 7, color ?? hud.COLORS.danger);
    foe.flash = FLASH;
    if (dealt) foe.hitSince = true;
  }
  sfx('hit');
  scene.shake = SHAKE;
  const goOn = () => {
    const smoke = scene.smokeLine;
    scene.smokeLine = null;
    if (smoke) scene.showMessage(smoke, 'taunt');
    else scene.setPhase('taunt');
  };
  const fallen = scene.activeFoes().find((foe) => foe.hp <= 0);
  if (fallen) scene.foeLeaves(fallen, 'defeated', goOn);
  else goOn();
}

// A hit outside anyone's turn (a rocket going off, an egg, a drop from a tree, a pond throwing back): straight off
// its HP, with its number. Anyone it beats is seen off by the end of the enemy turn, as a weapon ability's are.
function zap(scene, foe, damage, striker, color = hud.COLORS.danger) {
  if (!foe || foe.state !== 'active' || foe.hp <= 0) return 0;
  const dealt = scene.resist(foe, Math.max(0, Math.round(damage)), 'spell');
  const hpBefore = foe.hp;
  foe.hp = Math.max(0, foe.hp - dealt);
  scene.hook('foeHit', { foe, damage: dealt, kind: 'spell', striker, hpBefore, all: false });
  scene.hopOffIfLow(foe);
  foe.flash = FLASH;
  if (dealt) foe.hitSince = true;
  scene.addPopup(`${dealt}`, foe.center.x, foe.pos.y - 10, color);
  return dealt;
}

// A little extra on an enemy that's just been hit (a frost flower, a laced partner): no hooks, so they can't chain.
function extra(scene, foe, damage, color) {
  if (!foe || foe.state !== 'active' || foe.hp <= 0 || damage <= 0) return;
  scene.c7.inExtra = true;
  const dealt = scene.resist(foe, Math.round(damage), 'spell');
  scene.c7.inExtra = false;
  foe.hp = Math.max(0, foe.hp - dealt);
  scene.hopOffIfLow(foe);
  foe.flash = FLASH;
  scene.addPopup(`+${dealt}`, foe.center.x + 12, foe.pos.y + 6, color);
}

// ---------------------------------------------------------------- the fight's state

export function battleStart(scene) {
  scene.c7 = {
    round: 0, kinds: new Set(), items: scene.items?.length ?? 0, hone: 0, rocket: null, pond: null, melt: false, meltOn: false,
    bossLocked: new Set(), slow: 0, egg: null, postpone: null, rainCheckRound: -9, stash: 0, goodStick: false,
    dare: null, dareReady: 0, perch: null, hug: null, hugSkip: false, brollyAway: -9, vesWeak: -9, decoy: null,
    snub: null, laces: null, ignoreDef: false, inExtra: false,
  };
}

export function roundStart(scene) {
  const c = scene.c7;
  c.round++;
  // Forecast (`firstTea`): the first enemy attack of the battle comes with TEA LEAVES' lines, free. (Queued here, not
  // in battleStart: boxHelpers.battleStart, which runs after this file's, empties the queue.)
  const ves = member(scene, 'vesper');
  if (c.round === 1 && ves?.hp > 0 && bonus(scene, ves, 'firstTea') && !scene.practice) queueBox(scene, 'trace', { seconds: TEA_SECONDS });
  // BEAR HUG: Bramble's still hanging on, so he sits this round out.
  if (c.hugSkip) {
    c.hugSkip = false;
    scene.pendingAllies = scene.pendingAllies.filter((m) => m.id !== 'bramble');
  }
}

// Repertoire's count of kinds of move.
export function fightDone(scene, { striker }) {
  scene.c7.kinds.add('fight');
  if (striker === scene.hero && scene.c7.hone) scene.c7.hone = 0;
  if (striker?.id === 'bramble' && scene.c7.dareReady) scene.c7.dareReady = 0;
}
export function talk(scene) { scene.c7.kinds.add('talk'); }
export function defend(scene) { scene.c7.kinds.add('defend'); }
export function spellCast(scene) { scene.c7.kinds.add('spell'); }
export function update(scene) {
  const c = scene.c7;
  if (!c) return;
  const items = scene.items?.length ?? 0;
  if (items < c.items) c.kinds.add('item');
  c.items = items;
  if (scene.phase?.startsWith?.('team') && scene.phase !== 'team') c.kinds.add('team');
}

// ---------------------------------------------------------------- the hero's spells

const heroWords = (scene, spell, line) => `${scene.hero.name} cast ${spell.name}! ${line}`.trim();

// Each new spell of the hero's, cast. True once it's done everything (its words, its hit).
export function heroSpell(scene, value, { spell, foe }) {
  if (value) return value;
  const data = SPELLS[spell.id];
  if (!data || !CAST[spell.id]) return value;
  if (foe) scene.target = foe;
  CAST[spell.id](scene, spell, data, scene.target);
  return true;
}

// An attack on the one picked, with the hook other tricks hang off (attackSpell: spillover, luck...).
function heroHit(scene, spell, data, foe, damage, line, more = []) {
  scene.target = foe;
  const after = [...more];
  scene.hook('attackSpell', { spell, data, after, target: foe, damage });
  scene.showMessage([heroWords(scene, spell, line), ...after].join('\n'), () => scene.resolveStrike(damage, 'spell'));
}

const heroAt = (scene) => scene.memberAt(scene.hero);

const CAST = {
  // Three darting hits, each on whichever enemy has least HP at that moment.
  kingfisher(scene, spell, data) {
    const total = scene.spellDamage('kingfisher');
    const n = data.dart?.hits ?? 3;
    const per = Math.max(1, Math.round(total / n));
    const hp = new Map(scene.activeFoes().map((f) => [f, f.hp]));
    const hits = [];
    for (let i = 0; i < n; i++) {
      const alive = [...hp].filter(([, h]) => h > 0);
      if (!alive.length) break;
      const [foe] = alive.reduce((a, b) => (b[1] < a[1] ? b : a));
      hits.push({ foe, damage: per });
      hp.set(foe, hp.get(foe) - per);
    }
    const at = heroAt(scene);
    scene.fx.add('kingfisher', { points: [at, ...hits.map((h) => h.foe.center)] });
    sfx('whoosh');
    scene.hook('attackSpell', { spell, data, after: [], target: hits[0]?.foe ?? null, damage: total });
    scene.showMessage(heroWords(scene, spell, 'A blue streak, darting at whichever of them is weakest.'), () => landHits(scene, hits));
  },
  // Every enemy, and the next attack's bullets start out slowed.
  bell_note(scene, spell, data) {
    const damage = scene.spellDamage('bell_note');
    queueBox(scene, 'slow', { seconds: data.slow ?? 2, scale: 0.5 });
    const at = heroAt(scene);
    scene.fx.add('bellNote', { x: at.x, y: at.y });
    sfx('bell');
    const after = [`The next attack's bullets will be slowed for ${data.slow ?? 2} seconds.`];
    scene.hook('attackSpell', { spell, data, after, target: null, damage });
    scene.showMessage([heroWords(scene, spell, 'One clear note, and every petal in the place shakes loose.'), ...after].join('\n'), () => scene.strikeAll(damage));
  },
  // A small hit, and the next FIGHT lands harder (heroEdge below).
  hone(scene, spell, data, foe) {
    const damage = scene.spellDamage('hone');
    scene.c7.hone = Math.max(scene.c7.hone, data.hone ?? 0.5);
    const at = heroAt(scene);
    scene.fx.add('hone', { x: at.x, y: at.y });
    sfx('blade');
    heroHit(scene, spell, data, foe, damage, 'Steel along stone. Sparks.', [`Your next FIGHT will land ${Math.round((data.hone ?? 0.5) * 100)}% harder.`]);
  },
  // Harder the fewer are standing.
  spotlight(scene, spell, data, foe) {
    const damage = scene.spellDamage('spotlight', spotlightPower(scene, data));
    scene.fx.add('spotlight', { ...foe.center });
    sfx('shimmer');
    const n = scene.activeFoes().length;
    heroHit(scene, spell, data, foe, damage, n === 1 ? 'Everything else goes dark. It has nowhere to hide.' : 'Everything else goes dark. One beam, on one of them.');
  },
  // Lit now; it goes off a second into the next enemy attack.
  skyrocket(scene, spell, data) {
    scene.c7.rocket = { damage: scene.spellDamage('skyrocket'), at: data.rocket?.at ?? 1, lit: scene.time };
    const at = heroAt(scene);
    scene.fx.add('rocket', { x: at.x, y: at.y });
    sfx('whoosh');
    scene.showMessage(heroWords(scene, spell, 'A rocket goes up, fizzing.\nIt\'ll burst in the middle of their next attack, on all of them, and clear the box.'), 'taunt');
  },
  // The more kinds of move the party's made, the harder it lands.
  repertoire(scene, spell, data, foe) {
    const kinds = KINDS.filter((k) => scene.c7.kinds.has(k));
    const damage = scene.spellDamage('repertoire', repertoirePower(scene, data));
    scene.fx.add('repertoire', { ...foe.center, from: heroAt(scene), kinds });
    sfx('shimmer');
    heroHit(scene, spell, data, foe, damage, `Everything you've all tried this fight, at once: ${kinds.length} kind${kinds.length === 1 ? '' : 's'} of move.`);
  },
  // Fewer bullets next attack.
  fox_mask(scene, spell, data) {
    queueBox(scene, 'thin', { share: data.thin ?? 0.4 });
    const at = heroAt(scene);
    scene.fx.add('foxMask', { x: at.x, y: at.y - at.h / 2 + 8, points: scene.activeFoes().map((f) => f.center) });
    sfx('pacify');
    scene.showMessage(`${scene.hero.name} puts on a red fox mask. The enemies look all around for you.\nThe next attack will have ${Math.round((data.thin ?? 0.4) * 100)}% fewer bullets.`, 'taunt');
  },
  // What the party takes next enemy turn, half of it thrown back.
  mirror_pond(scene, spell, data) {
    scene.c7.pond = { share: data.pond?.share ?? 0.5, cap: data.pond?.cap ?? 2.5, taken: 0, armed: false };
    scene.fx.add('pond', scene.partyMiddle());
    sfx('lowWater');
    scene.showMessage(heroWords(scene, spell, 'Still water spreads under the party.\nHalf of whatever hits you next enemy turn will ripple back at them.'), 'taunt');
  },
  // Harder the longer the fight's gone on.
  high_noon(scene, spell, data, foe) {
    const power = noonPower(scene, data);
    const damage = scene.spellDamage('high_noon', power);
    const n = data.noon ?? { start: 0.8, max: 2.4 };
    scene.fx.add('noon', { ...foe.center, level: (power - n.start) / Math.max(0.01, n.max - n.start) });
    sfx('sunburst');
    heroHit(scene, spell, data, foe, damage, power >= n.max ? 'The sun is right overhead. No shade anywhere.' : 'The sun climbs a little higher.');
  },
  // Nothing burns or afflicts anyone next enemy turn.
  meltwater(scene, spell) {
    scene.c7.melt = true;
    scene.burn = null;
    scene.afflicted = null;
    scene.fx.add('meltwater', { points: scene.party.filter((m) => m.hp > 0).map((m) => scene.memberAt(m)) });
    sfx('lowWater');
    scene.showMessage(heroWords(scene, spell, 'A cold, clear trickle runs over all of you.\nNext enemy turn, nothing can burn you, soak you, chill you or stick to you.'), 'taunt');
  },
  // It sits out its next attack.
  hoarfrost(scene, spell, data, foe) {
    const why = lockProblem(scene, foe);
    if (why) {
      refund(scene, spell.sp);
      sfx('error');
      scene.showMessage(why, 'spells');
      return;
    }
    lockFoe(scene, foe, 'frozen');
    foe.frozen = 2;
    scene.fx.add('hoarfrost', { ...foe.center, h: foe.sprite.height * 2 });
    sfx('flurry');
    scene.showMessage(heroWords(scene, spell, `Frost creeps up ${foe.name} until it can't move.\nIt sits out its next attack, and stays brittle a while after.`), 'taunt');
  },
  // A big cut; a frozen one shatters.
  icebreak(scene, spell, data, foe) {
    const frozen = foe.frozen > 0;
    const damage = Math.round(scene.spellDamage('icebreak') * (frozen ? data.shatter ?? 1.6 : 1));
    if (frozen) {
      foe.frozen = 0;
      if (foe.c7lock === 'frozen') foe.c7lock = null;
    }
    scene.fx.add('icebreak', { ...foe.center });
    sfx(frozen ? 'shatter' : 'blade');
    heroHit(scene, spell, data, foe, damage, frozen ? 'The ice shatters, and everything inside it with it.' : 'A cut straight down.');
  },
  // Harder the lower its HP.
  thin_ice(scene, spell, data, foe) {
    const damage = scene.spellDamage('thin_ice', thinPower(foe, data));
    const at = heroAt(scene);
    scene.fx.add('thinIce', { ...foe.center, from: { x: at.x, y: at.y + at.h / 2 } });
    sfx('crumble');
    heroHit(scene, spell, data, foe, damage, foe.hp < foe.maxHp / 2 ? 'The floor under it was thin all along.' : 'Cracks run out from under your feet.');
  },
  // A paper bird round the shadow for the start of the next attack.
  paper_swallow(scene, spell, data) {
    queueBox(scene, 'swallow', { seconds: data.swallow ?? 4 });
    const at = heroAt(scene);
    scene.fx.add('swallow', { x: at.x, y: at.y });
    sfx('flutter');
    scene.showMessage(heroWords(scene, spell, `A folded paper swallow takes off from your hand.\nFor the first ${data.swallow ?? 4} seconds of the next attack, it catches anything it touches.`), 'taunt');
  },
};

function spotlightPower(scene, data) {
  const n = scene.activeFoes().length;
  const [three, two, one] = data.alone ?? [1.4, 1.8, 2.2];
  return n >= 3 ? three : n === 2 ? two : one;
}
function repertoirePower(scene, data) {
  // (Casting it is a spell, so `spell` always counts, even in the menu before it's cast.)
  const kinds = new Set([...scene.c7.kinds, 'spell']);
  return (data.power ?? 0.8) + (data.variety ?? 0.25) * KINDS.filter((k) => kinds.has(k)).length;
}
function noonPower(scene, data) {
  const n = data.noon ?? { start: 0.8, step: 0.2, max: 2.4 };
  return Math.min(n.max, n.start + n.step * Math.max(0, scene.c7.round - 1));
}
function thinPower(foe, data) {
  const { high = 1.1, low = 2.4 } = data.low ?? {};
  const t = Math.max(0, Math.min(1, (1 - foe.hp / Math.max(1, foe.maxHp)) / 0.9));
  return high + (low - high) * t;
}

// Hone's edge on the next FIGHT (it counts toward EDGE_CAP, as the plan says).
export function heroEdge(scene, value, { kind }) {
  return kind === 'fight' && scene.c7?.hone ? value + scene.c7.hone : value;
}

// ---------------------------------------------------------------- lock-downs (Hoarfrost, BEAR HUG)

// Why it can't be locked down now (words), or null.
function lockProblem(scene, foe) {
  if (foe.c7lockRound === scene.c7.round - 1 || foe.c7lock) return `${foe.name} saw that coming this time. It won't be held two rounds running.`;
  if (foe.data.boss && scene.c7.bossLocked.has(foe)) return `${foe.name} has seen that once already. It won't be caught by it again this fight.`;
  return null;
}
function lockFoe(scene, foe, how) {
  foe.c7lock = how;
  foe.c7lockRound = scene.c7.round;
  if (foe.data.boss) scene.c7.bossLocked.add(foe);
}

export function attackers(scene, list) {
  return list.filter((foe) => !foe.c7lock);
}

export function skipEnemyTurn(scene, value) {
  if (value) return value;
  const c = scene.c7;
  // RAIN CHECK.
  if (c.postpone && !c.postpone.used) {
    c.postpone.used = true;
    scene.fx.add('rainCheck', scene.partyMiddle());
    return 'They hang back, waiting. Ves\'s rain check holds... for now.\nThe party gets another go first.';
  }
  // Every enemy locked down: nobody attacks.
  const active = scene.activeFoes();
  if (active.length && active.every((foe) => foe.c7lock)) {
    const frozen = active.filter((foe) => foe.c7lock === 'frozen');
    const hugged = active.filter((foe) => foe.c7lock === 'hugged');
    return [
      frozen.length ? `${frozen.map((f) => f.name).join(' and ')} ${frozen.length > 1 ? 'are' : 'is'} frozen solid.` : '',
      hugged.length ? `${hugged.map((f) => f.name).join(' and ')} can't get Bramble off.` : '',
      'Nobody attacks this turn.',
    ].filter(Boolean).join('\n');
  }
  return value;
}

// ---------------------------------------------------------------- friends' spells

export function allyAct(scene, { ally, command, lines, foe }) {
  const c = scene.c7;
  c.kinds.add('friend');
  // No umbrella for a guard while it's still on its way back (UMBRELLA TOSS).
  if (ally.id === 'vesper' && c.brollyAway === c.round && GUARDS(command)) {
    scene.defending = false;
    scene.shelter = null;
    scene.absorb = false;
    scene.riposte = null;
    scene.sailSeconds = 0;
    if (!OTHER_EFFECTS(command)) {
      refund(scene, command.cost);
      lines.splice(0, lines.length, 'Ves reaches for the umbrella. It\'s still on its way back from the toss.\nNothing to shelter under this turn. (SP back.)');
      return;
    }
    lines.push('The umbrella\'s still on its way back: no shelter this turn.');
  }
  const own = ALLY[command.label];
  if (own) own(scene, ally, command, lines, foe ?? scene.target);
}

// Those that land their own way hand back what runs after their words.
export function allyFinish(scene, value, { ally, command }) {
  if (value) return value;
  const finish = scene.c7.finish;
  scene.c7.finish = null;
  if (!finish || finish.label !== command.label) return value;
  scene.allyCasts[ally.id] = (scene.allyCasts[ally.id] ?? 0) + 1;
  return finish.run;
}

const allyAt = (scene, ally) => scene.memberAt(ally);
// A friend's attack spell, as allyAct works one out: their best times `power`, their edge, and Bramble's sneak.
function allyHit(scene, ally, power) {
  const damage = scene.allyStrikeDamage(ally, power) * scene.sneakPower(ally, true) * scene.allyEdge(ally, true);
  scene.spendSneak(ally);
  return Math.round(damage);
}
const later = (scene, command, run) => { scene.c7.finish = { label: command.label, run }; };

const ALLY = {
  // ----- Ves -----
  'UMBRELLA TOSS'(scene, ally, command, lines, foe) {
    const each = allyHit(scene, ally, command.toss);
    const others = scene.activeFoes().filter((f) => f !== foe);
    const back = others.length ? pick(others) : foe;
    scene.fx.add('toss', { from: allyAt(scene, ally), a: foe.center, b: back.center });
    sfx('whoosh');
    if (!bonus(scene, ally, 'spareBrolly')) {
      scene.c7.brollyAway = scene.c7.round + 1;
      lines.push('It won\'t be back in time to shelter anyone next turn.');
    }
    later(scene, command, () => landHits(scene, [{ foe, damage: each }, { foe: back, damage: each }]));
  },
  'COLD SHOULDER'(scene, ally, command, lines, foe) {
    scene.c7.snub = { foe, hits: command.snub ?? 2, armed: false, turns: 2 };
    scene.fx.add('snub', { ...foe.center, from: allyAt(scene, ally) });
    sfx('flurry');
    lines.push(`${foe.name}'s next attack is all for Ves. Her umbrella takes the first ${command.snub ?? 2} hits.`);
  },
  HERBARIUM(scene, ally, command, lines) {
    for (const f of scene.activeFoes()) f.pressed = Math.max(f.pressed ?? 0, command.pressAll ?? 0.5);
    scene.fx.add('herbarium', { points: scene.activeFoes().map((f) => f.center) });
    sfx('twirl');
    lines.push(`The next hit on each of them lands ${1 + (command.pressAll ?? 0.5)} times as hard.`);
  },
  'TEA LEAVES'(scene, ally, command, lines) {
    queueBox(scene, 'trace', { seconds: command.trace ?? 0.35 });
    scene.fx.add('teaLeaves', { from: allyAt(scene, ally) });
    lines.push('Every bullet of the next attack will wait a moment first, and show where it\'s going.');
  },
  'THUNDER EGG'(scene, ally, command, lines) {
    const damage = allyHit(scene, ally, command.egg ?? 1.8);
    scene.c7.egg = { damage, turns: bonus(scene, ally, 'fuse') ? 2 : 1, ally, foe: null, struck: false, born: scene.time };
    sfx('zap');
    lines.push(`Whichever of them attacks first next turn takes ${damage}.`);
  },
  'RAIN CHECK'(scene, ally, command, lines) {
    if (scene.c7.rainCheckRound === scene.c7.round - 1) {
      refund(scene, command.cost);
      lines.splice(0, lines.length, 'Ves holds up a hand. They\'ve heard that one already. They won\'t wait twice running. (SP back.)');
      return;
    }
    scene.c7.rainCheckRound = scene.c7.round;
    const longer = Math.max(0.05, (command.postpone ?? 0.3) - (bonus(scene, ally, 'rainCheckEase') ? 0.15 : 0));
    scene.c7.postpone = { longer, used: false };
    sfx('umbrella');
    lines.push(`Their next attack waits until after the party's next turn. It'll be ${Math.round(longer * 100)}% longer when it comes.`);
  },
  'SEVEN COLOURS'(scene, ally, command) {
    const bands = command.bands ?? 7;
    const per = scene.allyStrikeDamage(ally, (command.band ?? 0.33) * bands) * scene.allyEdge(ally, true) / bands;
    const foes = scene.activeFoes();
    const share = new Map(foes.map((f) => [f, Math.floor(bands / foes.length)]));
    let spare = bands % foes.length;
    const order = bonus(scene, ally, 'rainbowAim') ? [...foes].sort((a, b) => a.hp - b.hp) : [...foes].sort(() => Math.random() - 0.5);
    while (spare > 0) {
      for (const f of bonus(scene, ally, 'rainbowAim') ? [order[0]] : order) {
        if (spare <= 0) break;
        share.set(f, share.get(f) + 1);
        spare--;
      }
    }
    const from = allyAt(scene, ally);
    scene.fx.add('rainbow', { from, points: foes.map((f) => ({ ...f.center, bands: share.get(f) })) });
    sfx('aurora');
    later(scene, command, () => landHits(scene, foes.map((f, i) => ({ foe: f, damage: per * share.get(f), color: ['#ff5470', '#ffe14d', '#4fe3d0', '#b07cff'][i % 4] }))));
  },
  'CURTAIN OF RAIN'(scene, ally, command, lines) {
    queueBox(scene, 'straighten', {});
    scene.fx.add('curtain', {});
    sfx('rainBurst');
    lines.push('Next attack, nothing can aim at you or follow you.');
  },
  'BLOSSOM VEIL'(scene, ally, command, lines) {
    const patches = (command.veil ?? 3) + (bonus(scene, ally, 'veilPatches') ? 1 : 0);
    queueBox(scene, 'veil', { patches });
    const at = allyAt(scene, ally);
    scene.fx.add('veil', { x: at.x, y: at.y });
    sfx('twirl');
    lines.push(`Next attack, ${patches} strings of petals hang in the box. Bullets in them go at half speed.`);
  },
  'DRAW FIRE'(scene, ally, command, lines) {
    const cap = (command.drawFire ?? 12) + bonus(scene, ally, 'rodCap');
    queueBox(scene, 'rod', { cap });
    const at = allyAt(scene, ally);
    scene.fx.add('drawFire', { x: at.x, y: at.y });
    sfx('zap');
    lines.push(`Next attack, the umbrella stands in the box and pulls in up to ${cap} bullets.`);
  },
  'WARMING PAN'(scene, ally, command, lines) {
    const who = scene.healTarget ?? scene.hero;
    scene.healTarget = null;
    const amount = scene.laddered(command, scene.allyPotent(ally, (command.warm ?? 40) + scene.allyBonus(ally, 'allyHeal')), who);
    const healed = scene.healMember(who, amount);
    who.c7pan = true;
    scene.fx.add('warmingPan', scene.memberAt(who));
    scene.healFx(who, healed);
    sfx('heal');
    lines.push(`${who.name} recovered ${healed} HP. The next hit that would knock ${who === scene.hero ? 'you' : 'them'} out leaves 1 HP instead.`);
  },
  'SUDDEN FROST'(scene, ally, command, lines) {
    const seconds = (command.freezeStart ?? 1) + (bonus(scene, ally, 'snapSeconds') ? 0.5 : 0);
    queueBox(scene, 'freeze', { seconds });
    scene.fx.add('suddenFrost', { points: scene.activeFoes().map((f) => f.center) });
    sfx('flurry');
    lines.push(`The first ${seconds} second${seconds === 1 ? '' : 's'} of their next attack, nothing in the box can move.`);
  },
  'FROST FLOWER'(scene, ally, command, lines, foe) {
    const f = command.frostFlower ?? { power: 0.8, share: 0.15, turns: 3 };
    const damage = allyHit(scene, ally, f.power);
    const turns = f.turns + (bonus(scene, ally, 'frostTurns') ? 2 : 0);
    const add = Math.max(1, Math.round(scene.allyStrikeDamage(ally, 1) * f.share));
    scene.fx.add('frostFlower', { ...foe.center });
    sfx('flurry');
    lines.push(`For ${turns} enemy turns, every hit on ${foe.name}, anyone's, adds ${add} more.`);
    later(scene, command, () => {
      scene.resolveStrike(damage, 'spell');
      foe.c7flower = { add, turns, born: scene.time };
    });
  },
  'SNOW GLOBE'(scene, ally, command, lines) {
    const g = command.globe ?? { shrink: 0.82, slow: 0.7 };
    queueBox(scene, 'globe', g);
    scene.fx.add('snowGlobe', { x: 160, y: 120 });
    sfx('flurry');
    lines.push(`Their next attack plays in a smaller box, but every bullet goes ${Math.round((1 - g.slow) * 100)}% slower.`);
  },
  'UMBRELLA STAND'(scene, ally, command, lines) {
    scene.c7.decoy = { hits: command.decoy ?? 2, armed: false, at: scene.time };
    if (!bonus(scene, ally, 'spareBrolly')) {
      scene.c7.vesWeak = scene.c7.round + 1;
      lines.push(`The first ${command.decoy ?? 2} hits on anyone next attack go into it. Without it, her FIGHT is weak next turn.`);
    } else lines.push(`The first ${command.decoy ?? 2} hits on anyone next attack go into it.`);
    scene.fx.add('umbrellaStand', standAt(scene));
    sfx('umbrella');
  },
  CLOUDBURST(scene, ally, command, lines, foe) {
    foe.soaked = Math.max(foe.soaked ?? 0, command.soak ?? 3);
    scene.fx.add('cloudburst', { ...foe.center });
    sfx('rainBurst');
    lines.push(`${foe.name} is soaked through: her lightning lands harder on it for ${command.soak ?? 3} turns.`);
  },

  // ----- Bramble -----
  'SQUIRREL AWAY'(scene, ally, command, lines) {
    const most = 3 + bonus(scene, ally, 'stashMax');
    if (scene.c7.stash >= most) {
      refund(scene, command.cost);
      lines.splice(0, lines.length, `Bramble pats his pockets. They're full: ${most} acorns. (SP back.)`);
      return;
    }
    scene.c7.stash = Math.min(most, scene.c7.stash + (command.stash ?? 1));
    const at = allyAt(scene, ally);
    scene.fx.add('acorns', { x: at.x, y: at.y, count: scene.c7.stash });
    sfx('pickup');
    lines.push(`Acorns stashed: ${scene.c7.stash} of ${most}.`);
  },
  'RAINY DAY'(scene, ally, command, lines) {
    const n = scene.c7.stash;
    const t = command.throwStash ?? { base: 0.4, per: 0.5 };
    const damage = allyHit(scene, ally, t.base + t.per * n);
    scene.c7.stash = 0;
    scene.fx.add('rainyDay', { from: allyAt(scene, ally), points: scene.activeFoes().map((f) => f.center), count: n });
    sfx('conkers');
    lines.push(n ? `Every acorn he's saved (${n}), all at once.` : 'He hasn\'t saved any. He throws the pocket fluff anyway.');
    later(scene, command, () => scene.strikeAll(damage));
  },
  'PEA SHOOTER'(scene, ally, command, lines, foe) {
    const p = command.peas ?? { hits: 8, power: 1.2 };
    const per = allyHit(scene, ally, p.power) / p.hits;
    scene.fx.add('peas', { ...foe.center, from: allyAt(scene, ally) });
    sfx('slingshot');
    later(scene, command, () => landHits(scene, Array.from({ length: p.hits }, () => ({ foe, damage: per, color: '#7ac850' }))));
  },
  'GOOD STICK'(scene, ally, command, lines) {
    if (scene.c7.goodStick) {
      refund(scene, command.cost);
      lines.splice(0, lines.length, 'Bramble looks around. None of them are as good as the one he\'s got. (SP back.)');
      return;
    }
    scene.c7.goodStick = true;
    const at = allyAt(scene, ally);
    scene.fx.add('goodStick', { x: at.x, y: at.y });
    sfx('rustle');
    lines.push('His FIGHT has one more slash for the rest of the fight.');
  },
  'DRIVE IT IN'(scene, ally, command, lines, foe) {
    const w = command.wedge ?? { per: 0.1, max: 0.5 };
    foe.c7wedge = { bonus: Math.min(w.max, bonus(scene, ally, 'wedgeStart')), per: w.per, max: w.max };
    scene.fx.add('wedge', { ...foe.center, from: allyAt(scene, ally) });
    sfx('chopHit');
    lines.push(`Every hit on ${foe.name}, anyone's, drives it in further: ${Math.round(w.per * 100)}% harder each time, up to ${Math.round(w.max * 100)}%.`);
  },
  'DROP IN'(scene, ally, command, lines, foe) {
    const damage = allyHit(scene, ally, command.perch ?? 2.2);
    scene.c7.perch = { foe, damage, splash: bonus(scene, ally, 'dropSplash'), ally };
    scene.hiding = ally.id;
    ally.offstage = true;
    sfx('rustle');
    lines.push(`Nothing can reach him up there. After their attack, he drops on ${foe.name}.`);
  },
  'MUD PIE'(scene, ally, command, lines, foe) {
    const m = command.mud ?? { power: 0.5, delay: 1.5 };
    const all = bonus(scene, ally, 'mudAll') > 0;
    const foes = all ? scene.activeFoes() : [foe];
    for (const f of foes) f.c7mud = m.delay;
    const damage = allyHit(scene, ally, m.power);
    scene.fx.add('mudPie', { ...foe.center, from: allyAt(scene, ally), points: foes.map((f) => f.center) });
    sfx('squish');
    lines.push(`${all ? 'Their' : 'Its'} next attack starts ${m.delay} seconds late, wiping ${all ? 'their eyes' : 'its eyes'}.`);
    later(scene, command, () => (all ? scene.strikeAll(damage) : scene.resolveStrike(damage, 'spell')));
  },
  BOOTLACES(scene, ally, command, lines, foe) {
    const others = scene.activeFoes().filter((f) => f !== foe);
    if (!others.length) {
      refund(scene, command.cost);
      lines.splice(0, lines.length, 'Bramble looks for another set of laces to tie these to. There isn\'t one. (SP back.)');
      return;
    }
    const l = command.laces ?? { share: 0.5, turns: 3 };
    const other = pick(others);
    scene.c7.laces = { a: foe, b: other, share: l.share, turns: l.turns + (bonus(scene, ally, 'laceTurns') ? 2 : 0), born: scene.time };
    scene.fx.add('laces', { a: foe.center, b: other.center });
    sfx('rope');
    lines.push(`${foe.name} and ${other.name} are tied together. A hit on one hits the other for half, for ${scene.c7.laces.turns} turns.`);
  },
  'I DARE YOU'(scene, ally, command, lines) {
    const mult = (command.dare ?? 2.5) + (bonus(scene, ally, 'dareBonus') ? 0.5 : 0);
    scene.c7.dare = { mult, armed: false, hit: false };
    scene.fx.add('dare', allyAt(scene, ally));
    sfx('holler');
    lines.push(`Their next attack is all at Bramble. If none of it lands, his next hit is ${mult} times as hard.`);
  },
  SAWDUST(scene, ally, command, lines) {
    const s = command.sawdust ?? { power: 0.9, fizzle: 0.25 };
    const damage = allyHit(scene, ally, s.power);
    queueBox(scene, 'thin', { share: s.fizzle, sneeze: true });
    scene.fx.add('sawdust', { points: scene.activeFoes().map((f) => f.center) });
    sfx('sandThrow');
    lines.push(`Next attack, they're sneezing: about one bullet in ${Math.round(1 / s.fizzle)} never fires.`);
    later(scene, command, () => scene.strikeAll(damage));
  },
  'LOG WALL'(scene, ally, command, lines) {
    const count = (command.logs ?? 3) + (bonus(scene, ally, 'logWalls') ? 1 : 0);
    queueBox(scene, 'logs', { count });
    scene.fx.add('logWall', { count });
    sfx('timber');
    lines.push(`Next attack, ${count} logs stand in the box. Bullets stop on them.`);
  },
  'STUBBED TOE'(scene, ally, command, lines) {
    const toe = command.toe ?? { power: 1.3, hpCost: 0.1 };
    const damage = allyHit(scene, ally, toe.power);
    const cost = Math.max(0, Math.min(ally.hp - 1, Math.round(ally.maxHp * toe.hpCost * (bonus(scene, ally, 'toeHalf') ? 0.5 : 1))));
    ally.hp -= cost;
    const feet = scene.memberFeet(ally);
    if (cost) scene.addPopup(`-${cost}`, feet.x, feet.y - 46, hud.COLORS.danger);
    scene.fx.add('stubbedToe', { from: { x: feet.x, y: feet.y - 8 }, points: scene.activeFoes().map((f) => f.center) });
    sfx('thud');
    lines.push(`OW. It cost him ${cost} HP.`);
    later(scene, command, () => scene.strikeAll(damage));
  },
  'BEAR HUG'(scene, ally, command, lines, foe) {
    const squeeze = bonus(scene, ally, 'hugSqueeze');
    const why = lockProblem(scene, foe);
    if (why && !squeeze) {
      refund(scene, command.cost);
      lines.splice(0, lines.length, `${why} (SP back.)`);
      return;
    }
    if (!why) {
      lockFoe(scene, foe, 'hugged');
      scene.c7.hug = { foe, ally };
      scene.c7.hugSkip = true;
      scene.hiding = ally.id;
      ally.offstage = true;
      lines.push(`${foe.name} sits out its next attack, and Bramble sits out his next turn.`);
    } else lines.push(why);
    scene.fx.add('bearHug', { ...foe.center });
    sfx('standFirm');
    if (squeeze) {
      const damage = Math.round(scene.allyStrikeDamage(ally, 1) * squeeze * scene.allyEdge(ally, true));
      later(scene, command, () => scene.resolveStrike(damage, 'spell'));
    }
  },
  'STONE IN THE SHOE'(scene, ally, command, lines, foe) {
    const l = command.limp ?? { share: 0.1, turns: 3 };
    foe.c7limp = { share: l.share, turns: l.turns };
    scene.fx.add('stoneShoe', { ...foe.center });
    sfx('pebble');
    lines.push(`${foe.name}'s next ${l.turns} attacks are each ${Math.round(l.share * 100)}% shorter.`);
  },
  'TO THE CORE'(scene, ally, command, lines, foe) {
    scene.c7.ignoreDef = true;
    scene.fx.add('core', { ...foe.center });
    sfx('bigOne');
  },
  AVALANCHE(scene, ally, command, lines) {
    scene.fx.add('avalanche', {});
    sfx('timber');
  },
};

// Where UMBRELLA STAND's umbrella stands: just in front of the party.
function standAt(scene) {
  const feet = scene.memberFeet(scene.hero);
  return { x: feet.x + 34, y: feet.y - 6 };
}

// ---------------------------------------------------------------- the enemies' turn

export function enemyTurnStart(scene, { attackers: who, attacks }) {
  const c = scene.c7;
  c.meltOn = c.melt;
  c.melt = false;
  if (c.pond) c.pond.armed = true;
  if (c.decoy) c.decoy.armed = true;
  // Back from a hug: he lets go as their next attack starts.
  if (c.hug && !c.hugSkip) {
    c.hug.ally.offstage = false;
    c.hug = null;
  }
  const keepsTime = attacks.some((a) => a.pattern?.keepsTime || a.pattern?.mode !== 'normal');
  // COLD SHOULDER and I DARE YOU: it's all aimed at them.
  const ves = member(scene, 'vesper');
  if (c.snub && c.snub.foe.state === 'active' && ves?.hp > 0 && who.includes(c.snub.foe)) {
    c.snub.armed = true;
    scene.victim = ves;
  }
  const bram = member(scene, 'bramble');
  if (c.dare && bram?.hp > 0 && !bram.offstage) {
    c.dare.armed = true;
    scene.victim = bram;
  }
  // RAIN CHECK: the attack put off comes longer (another go of its own attack at the end).
  if (c.postpone?.used) {
    const longer = c.postpone.longer;
    c.postpone = null;
    if (!keepsTime && attacks.length) {
      const first = attacks[0];
      const add = scene.turnLength * longer;
      try {
        const more = scene.attackers && first.name ? makePattern(first) : null;
        if (more) {
          more.duration = Math.min(more.duration, add + 0.5);
          attacks.push({ foe: first.foe, pattern: more, delay: Math.max(0, scene.turnLength - 0.5), beat: true, name: first.name, tuning: first.tuning });
        }
      } catch { /* an attack that can't be made twice just runs its own length */ }
      scene.turnLength += add;
    }
  }
  // MUD PIE: its attack starts late (the turn's no longer, so there's less of it).
  for (const a of attacks) {
    if (a.foe?.c7mud && !keepsTime) a.delay += a.foe.c7mud;
  }
  for (const f of who) f.c7mud = 0;
  // STONE IN THE SHOE: a limping attacker's turn is shorter.
  const limping = who.filter((f) => f.c7limp?.turns > 0);
  if (limping.length && !keepsTime) {
    scene.turnLength *= 1 - Math.max(...limping.map((f) => f.c7limp.share));
    for (const f of limping) if (--f.c7limp.turns <= 0) f.c7limp = null;
  }
  // The egg finds its mark: the first to attack.
  if (c.egg && who.length) c.egg.foe = who[0];
}

// The same attack again, for RAIN CHECK's longer turn.
let createPatternFn = null;
import('./bullets.js').then((m) => { createPatternFn = m.createPattern; }).catch(() => {});
function makePattern(attack) {
  if (!createPatternFn) return null;
  return createPatternFn(attack.name, hud.BOX, { ...(attack.tuning ?? {}), density: (attack.tuning?.density ?? 1) * 0.8 });
}

export function dodgeUpdate(scene) {
  const c = scene.c7;
  // Skyrocket bursts.
  if (c.rocket && scene.dodgeTime >= c.rocket.at) {
    const { damage } = c.rocket;
    c.rocket = null;
    const cleared = clearBullets(scene);
    const box = hud.BOX;
    scene.fx.add('rocketBurst', { x: box.x + box.w / 2, y: box.y + box.h / 2 });
    sfx('boom');
    for (const foe of scene.activeFoes()) zap(scene, foe, damage, scene.hero, hud.COLORS.yellow);
    scene.addPopup(cleared ? 'BOOM!' : 'BOOM', box.x + box.w / 2, box.y + 8, hud.COLORS.calm);
  }
  // The thunder egg strikes whoever attacked first.
  if (c.egg?.foe && !c.egg.struck && scene.dodgeTime >= 0.4) {
    c.egg.struck = true;
    const foe = c.egg.foe;
    if (foe.state === 'active' && foe.hp > 0) {
      zap(scene, foe, c.egg.damage, c.egg.ally, '#fff2a0');
      scene.fx.add('eggStrike', { ...foe.center, from: eggAt(scene) });
      sfx('thunderclap');
    }
    c.egg = null;
  }
}

// COLD SHOULDER's umbrella and UMBRELLA STAND catch hits outright.
export function hitGuard(scene, value, { member: m }) {
  if (value) return value;
  const c = scene.c7;
  const soul = scene.soul;
  if (c.decoy?.armed && c.decoy.hits > 0) {
    c.decoy.hits--;
    scene.addPopup('DECOY!', soul.x, soul.y - 18, hud.COLORS.teal);
    scene.addSparks(5, '#d8f0fa', 60);
    sfx('umbrella');
    if (c.decoy.hits <= 0) c.decoy = null;
    return true;
  }
  if (c.snub?.armed && c.snub.hits > 0 && m?.id === 'vesper') {
    c.snub.hits--;
    scene.addPopup('BRUSHED OFF', soul.x, soul.y - 18, hud.COLORS.teal);
    scene.addSparks(5, '#bfe8ff', 60);
    return true;
  }
  return value;
}

// Mirror Pond and I DARE YOU keep count of hits.
export function memberHurt(scene, { member: m, damage }) {
  const c = scene.c7;
  if (c.pond?.armed) c.pond.taken += damage / Math.max(1, m.maxHp);
  if (c.dare?.armed && m.id === 'bramble') c.dare.hit = true;
}

// WARMING PAN: the hit that would have knocked them out leaves them at 1.
export function memberFalling(scene, { member: m }) {
  if (!m.c7pan || m.hp > 0) return;
  m.c7pan = false;
  m.hp = 1;
  const feet = scene.memberFeet(m);
  scene.addPopup('WARM!', feet.x, feet.y - 62, hud.COLORS.calm);
}

// Meltwater: nothing catches.
export function afflictWard(scene, value) {
  return value || scene.c7?.meltOn ? true : value;
}

export function enemyTurnEnd(scene) {
  const c = scene.c7;
  c.meltOn = false;
  if (c.decoy?.armed) c.decoy = null;
  if (c.snub?.armed || (c.snub && --c.snub.turns <= 0)) c.snub = null;
  // Mirror Pond throws it back.
  if (c.pond?.armed) {
    const pond = c.pond;
    c.pond = null;
    const fights = Math.min(pond.cap, pond.taken * POND_FIGHTS_PER_HP_BAR * pond.share);
    const back = (scene.attackers ?? []).filter((f) => f.state === 'active' && f.hp > 0);
    const at = back.length ? back : scene.activeFoes();
    if (fights > 0 && at.length) {
      const total = scene.spellDamage('mirror_pond', fights);
      scene.fx.add('pondReturn', { from: { x: scene.partyMiddle().x, y: scene.partyMiddle().y + 14 }, points: at.map((f) => f.center) });
      sfx('lowWater');
      for (const f of at) zap(scene, f, total / at.length, scene.hero, '#7fd0ff');
    }
  }
  // I DARE YOU: nothing landed? Then he's earned it.
  if (c.dare?.armed) {
    const bram = member(scene, 'bramble');
    if (!c.dare.hit && bram?.hp > 0) {
      c.dareReady = c.dare.mult;
      const feet = scene.memberFeet(bram);
      scene.addPopup('MISSED ME!', feet.x, feet.y - 62, hud.COLORS.calm);
    }
    c.dare = null;
  }
  // DROP IN: down out of the tree.
  dropFromTree(scene);
  // The thunder egg waits (Long Fuse) or fizzles.
  if (c.egg && !c.egg.foe && --c.egg.turns <= 0) {
    const at = eggAt(scene);
    scene.addPopup('fizzle', at.x, at.y - 8, hud.COLORS.dim);
    c.egg = null;
  } else if (c.egg) c.egg.foe = null;
  // Ice, frost flowers and laces wear off; locks are spent.
  for (const foe of scene.foes) {
    if (foe.c7lock) foe.c7lock = null;
    if (foe.frozen > 0) foe.frozen--;
    if (foe.c7flower && --foe.c7flower.turns <= 0) foe.c7flower = null;
  }
  if (c.laces && --c.laces.turns <= 0) c.laces = null;
}

// A turn put off (RAIN CHECK) or with nobody to attack: the locks are spent all the same, and he drops.
export function enemyTurnSkipped(scene) {
  for (const foe of scene.foes) if (foe.c7lock) foe.c7lock = null;
  dropFromTree(scene);
  if (scene.c7.hug && !scene.c7.hugSkip) {
    scene.c7.hug.ally.offstage = false;
    scene.c7.hug = null;
  }
  scene.hiding = scene.c7.hug ? scene.hiding : null;
}

function dropFromTree(scene) {
  const p = scene.c7.perch;
  if (!p) return;
  scene.c7.perch = null;
  p.ally.offstage = false;
  if (scene.hiding === p.ally.id) scene.hiding = null;
  const foes = scene.activeFoes().filter((f) => f.hp > 0);
  if (!foes.length || p.ally.hp <= 0) return;
  const foe = foes.includes(p.foe) ? p.foe : pick(foes);
  scene.fx.add('dropIn', { ...foe.center, sprite: p.ally.sprite });
  sfx('thud');
  zap(scene, foe, p.damage, p.ally);
  if (p.splash) for (const other of foes.filter((f) => f !== foe)) zap(scene, other, p.damage * p.splash, p.ally);
  scene.shake = SHAKE;
}

// ---------------------------------------------------------------- hits on enemies

// WEDGE drives in; FROST FLOWER grows; BOOTLACES pull the other one over; I DARE YOU's reward is spent; TO THE CORE
// is done with.
export function foeHit(scene, { foe, damage, striker }) {
  const c = scene.c7;
  if (!c || c.inExtra || damage <= 0) return;
  if (foe.c7wedge) foe.c7wedge.bonus = Math.min(foe.c7wedge.max, foe.c7wedge.bonus + foe.c7wedge.per);
  if (foe.c7flower) extra(scene, foe, foe.c7flower.add, '#bfe8ff');
  if (c.laces && (foe === c.laces.a || foe === c.laces.b)) {
    const other = foe === c.laces.a ? c.laces.b : c.laces.a;
    extra(scene, other, damage * c.laces.share, '#f4ecdc');
  }
  if (striker?.id === 'bramble' && c.dareReady) c.dareReady = 0;
  c.ignoreDef = false;
}

// A wedged enemy takes more; TO THE CORE goes through a hard hide. (Cold Stare, `shoulderExpose`, is tricks.js's.)
export function foeDamage(scene, value, { foe, kind }) {
  const c = scene.c7;
  if (!c) return value;
  let damage = value;
  if (c.ignoreDef && foe.data?.guard) damage = Math.round(damage / Math.max(0.05, foe.data.guard[kind] ?? foe.data.guard.spell ?? 1));
  if (foe.c7wedge?.bonus) damage = Math.round(damage * (1 + foe.c7wedge.bonus));
  return damage;
}

// I DARE YOU's reward, on his next FIGHT or attack spell.
export function fightDamage(scene, value, { striker }) {
  return striker?.id === 'bramble' && scene.c7?.dareReady ? Math.round(value * scene.c7.dareReady) : value;
}
export function allyStrike(scene, value, { ally, power }) {
  return power && ally?.id === 'bramble' && scene.c7?.dareReady ? Math.round(value * scene.c7.dareReady) : value;
}

// UMBRELLA STAND: without her umbrella, Ves's FIGHT is weak the turn after.
export function allyEdge(scene, value, { ally, spell }) {
  return ally?.id === 'vesper' && !spell && scene.c7?.vesWeak === scene.c7.round ? value - 0.5 : value;
}

// GOOD STICK: one more slash for Bramble, all fight.
export function strikeBar(scene, value, { striker }) {
  if (striker?.id !== 'bramble' || !scene.c7?.goodStick) return value;
  return { ...value, extraSlashes: (value.extraSlashes ?? 0) + 1 };
}

// ---------------------------------------------------------------- the spell list's numbers

export function spellValues(scene, values, { spell, ally, command }) {
  if (spell && SPELLS[spell.id]) {
    const data = SPELLS[spell.id];
    switch (spell.id) {
      case 'spotlight': return { ...values, amount: scene.spellDamage('spotlight', spotlightPower(scene, data)) };
      case 'repertoire': return { ...values, amount: scene.spellDamage('repertoire', repertoirePower(scene, data)) };
      case 'high_noon': return { ...values, amount: scene.spellDamage('high_noon', noonPower(scene, data)) };
      case 'thin_ice': return { ...values, amount: scene.spellDamage('thin_ice', data.low?.high ?? 1.1), most: scene.spellDamage('thin_ice', data.low?.low ?? 2.4) };
      case 'icebreak': return { ...values, frozen: Math.round(scene.spellDamage('icebreak') * (data.shatter ?? 1.6)) };
      // (draft, 6 Dec 2026) Wave 1's BLOOM spells show their whole payoff: the bud's opening, the sap's burns added up.
      case 'late_bloom': return { ...values, bloom: scene.spellDamage('late_bloom', data.bloom.power) };
      case 'rising_sap': {
        const burn = scene.spellDamage('rising_sap', data.dot.power);
        let sap = 0;
        for (let k = 0; k < data.dot.turns; k++) sap += Math.round(burn * (data.dot.grow ?? 1) ** k);
        return { ...values, sap };
      }
      default: return values;
    }
  }
  if (!command || !ally) return values;
  const best = (power) => Math.round(scene.allyStrikeDamage(ally, power) * scene.sneakPower(ally, true));
  switch (command.label) {
    case 'UMBRELLA TOSS': return { ...values, damage: best(command.toss) };
    case 'THUNDER EGG': return { ...values, damage: best(command.egg) };
    case 'SEVEN COLOURS': return { ...values, damage: best(command.band * command.bands) };
    case 'FROST FLOWER': return { ...values, damage: best(command.frostFlower.power) };
    case 'WARMING PAN': return { ...values, heal: scene.laddered(command, scene.allyPotent(ally, command.warm + scene.allyBonus(ally, 'allyHeal')), scene.hero) };
    case 'RAINY DAY': return { ...values, damage: best(command.throwStash.base + command.throwStash.per * (scene.c7?.stash ?? 0)), stash: scene.c7?.stash ?? 0 };
    case 'PEA SHOOTER': return { ...values, damage: best(command.peas.power) };
    case 'DROP IN': return { ...values, damage: best(command.perch) };
    case 'MUD PIE': return { ...values, damage: best(command.mud.power) };
    case 'SAWDUST': return { ...values, damage: best(command.sawdust.power) };
    case 'STUBBED TOE': return { ...values, damage: best(command.toe.power) };
    case 'BREAK IN THE WEATHER': return { ...values, damage: Math.round(scene.allyStrikeDamage(ally, 1) * command.weatherBreak * Math.max(0, scene.weather?.turns ?? 0)) };
    case 'SQUIRREL AWAY': return { ...values, stash: scene.c7?.stash ?? 0 };
    default: return values;
  }
}

// ---------------------------------------------------------------- what stays up on the stage

function eggAt(scene) {
  const m = scene.partyMiddle();
  return { x: m.x + 30, y: m.top - 10 };
}

export function drawStage(scene, { ctx }) {
  const c = scene.c7;
  if (!c) return;
  const t = scene.time;
  for (const foe of scene.foes) {
    if (foe.state !== 'active') continue;
    const { x, y } = foe.center;
    const h = foe.sprite.height * 2;
    const w = foe.sprite.width * 2;
    // Hoarfrost's crust: ice along its bottom, rime glinting on it.
    if (foe.frozen > 0) {
      ctx.globalAlpha = foe.c7lock === 'frozen' ? 0.9 : 0.55;
      for (let i = 0; i < w; i += 3) {
        const tall = 6 + rand(9, i) * (foe.c7lock === 'frozen' ? h * 0.5 : 10);
        ctx.fillStyle = i % 2 ? '#bfe8ff' : '#e6f6ff';
        ctx.fillRect(Math.round(foe.pos.x + i), Math.round(foe.pos.y + h - tall), 2, Math.round(tall));
      }
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(x - w / 4), Math.round(y), 1, 1);
      ctx.fillRect(Math.round(x + w / 5), Math.round(y + h / 5), 1, 1);
      ctx.globalAlpha = 1;
    }
    // A wedge sticking out of it (further in the more it's been hit).
    if (foe.c7wedge) drawWedgePeg(ctx, x - w / 2 + 4 + foe.c7wedge.bonus * 10, y - h / 6, 1);
    // A frost flower, bigger the longer it's been there.
    if (foe.c7flower) drawIceFlower(ctx, x + w / 4, y - h / 4, 0.7, 0.9, t);
    // Mud on its face; a limp.
    if (foe.c7mud) {
      ctx.fillStyle = '#5a3a1e';
      ctx.fillRect(Math.round(x - 5), Math.round(y - h / 4), 10, 3);
    }
  }
  if (c.laces?.a.state === 'active' && c.laces.b.state === 'active') drawLace(ctx, c.laces.a.center, c.laces.b.center, 1, t);
  // The thunder egg, humming over the party.
  if (c.egg) {
    const at = eggAt(scene);
    const bob = Math.sin(t * 4) * 2;
    ctx.fillStyle = '#3a3450';
    ctx.fillRect(Math.round(at.x - 4), Math.round(at.y - 5 + bob), 8, 10);
    ctx.fillStyle = '#fff2a0';
    ctx.fillRect(Math.round(at.x - 3), Math.round(at.y - 4 + bob), 6, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(at.x - 2), Math.round(at.y - 3 + bob), 2, 3);
    for (let i = 0; i < 4; i++) {
      const a = t * 9 + i * 1.6;
      ctx.fillStyle = i % 2 ? '#ffe14d' : '#bfe8ff';
      ctx.fillRect(Math.round(at.x + Math.cos(a) * 7), Math.round(at.y + bob + Math.sin(a) * 6), 1, 2);
    }
  }
  // Skyrocket, stuck in the ground by the party with its fuse fizzing.
  if (c.rocket && scene.phase !== 'dodge' && t - c.rocket.lit > 1.0) {
    const feet = scene.memberFeet(scene.hero);
    const rx = feet.x + 26;
    const ry = feet.y - 14;
    ctx.fillStyle = '#7a4f2a';
    ctx.fillRect(rx, ry + 4, 1, 10);
    ctx.fillStyle = '#ff5470';
    ctx.fillRect(rx - 1, ry - 4, 3, 8);
    ctx.fillStyle = '#ffe14d';
    ctx.fillRect(rx - 1, ry - 6, 3, 2);
    if (Math.floor(t * 12) % 2) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(rx + 1, ry + 3, 1, 1);
    }
  }
  // UMBRELLA STAND: her umbrella stood up on its own in front of the party.
  if (c.decoy) {
    const { open } = umbrellaSprites();
    const at = standAt(scene);
    ctx.drawImage(open, Math.round(at.x - open.width), Math.round(at.y - open.height * 2 + 8), open.width * 2, open.height * 2);
  }
  // Mirror Pond, still under the party until it's used.
  if (c.pond) {
    const m = scene.partyMiddle();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#2a6fb0';
    ctx.fillRect(Math.round(m.x - 40), Math.round(m.y + 18), 80, 4);
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 3);
    ctx.fillStyle = '#bfe8ff';
    ctx.fillRect(Math.round(m.x - 20 + Math.sin(t) * 10), Math.round(m.y + 18), 12, 1);
    ctx.globalAlpha = 1;
  }
  // DROP IN: two eyes in the leaves of the tree at the back of the stage.
  if (c.perch) {
    const tx = 104;
    const ty = 18;
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = ['#1f4a30', '#2f6b45', '#4a9a5a'][i % 3];
      ctx.fillRect(Math.round(tx - 14 + (i % 3) * 9 + Math.sin(t * 2 + i) * 1), Math.round(ty - 6 + Math.floor(i / 3) * 5), 10, 6);
    }
    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(tx - 1, ty + 9, 3, 40);
    if (Math.floor(t * 0.7) % 4 !== 3) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(tx - 3, ty, 2, 2);
      ctx.fillRect(tx + 2, ty, 2, 2);
      ctx.fillStyle = '#1a1020';
      ctx.fillRect(tx - 2, ty + 1, 1, 1);
      ctx.fillRect(tx + 3, ty + 1, 1, 1);
    }
  }
  // BEAR HUG: Bramble (his own sprite) hanging on to it.
  if (c.hug?.foe.state === 'active') {
    const foe = c.hug.foe;
    const s = c.hug.ally.sprite;
    const squeeze = Math.abs(Math.sin(t * 5)) > 0.8 ? 1 : 0;
    ctx.drawImage(s, Math.round(foe.center.x - s.width * 2 + 6 + squeeze), Math.round(foe.pos.y + foe.sprite.height * 2 - s.height * 2), s.width * 2, s.height * 2);
  } else if (c.hug) {
    c.hug.ally.offstage = false;
    c.hug = null;
  }
  // The acorn stash, by Bramble's feet.
  if (c.stash > 0) {
    const bram = member(scene, 'bramble');
    if (bram && !bram.offstage && bram.hp > 0) {
      const feet = scene.memberFeet(bram);
      for (let i = 0; i < c.stash; i++) drawAcorn(ctx, feet.x + 14 + (i % 3) * 5, feet.y - 2 - Math.floor(i / 3) * 4);
    }
  }
}
