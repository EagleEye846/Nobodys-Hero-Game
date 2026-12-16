// Battle tricks (draft, 6 Dec 2026; chunk B): the party's chapter 7 passives and the riders on old spells
// (lastSlash, lastFoe, thorns, shelterEdge, chopSliver...). Plan: notes/docs/skills-ch7-wave2.md, the trick tables
// and "New effect types needed in code". Edges go through heroEdge/allyEdge so they stay under EDGE_CAP (edgeCap.js).
// Hooks battleScene.js calls (draft, 6 Dec 2026). The whole list, with each one's arguments, is in
// notes/docs/skills-ch7-wave2.md, "Chunk 0 done". Export a function with a hook's name to use it:
//   a notify hook is called as  name(scene, info)
//   an adjust hook is called as name(scene, value, info) and returns the new value (or undefined to keep it).
// Keep state on the scene (scene.<something>), set up in battleStart. Nothing here may change how a fight plays
// until a learned skill (or a cast) asks for it.
//
// What other wave-2 code shares with this file (draft):
//   foe.frozen   truthy while an enemy is frozen (Hoarfrost): Cracked Ice adds `frozenBonus` to every hit on it.
//   foe.soaked   truthy while an enemy is soaked (Puddle Jump, CLOUDBURST): CANNONBALL sets it with Belly Flop,
//                and Mind the Puddles adds `soakAll` to the hero's and Bramble's FIGHTs on it.
//   scene.weather  { kind: 'rain' | 'snow' | 'storm' | 'sunshower', turns } (weather.js): In Her Element reads it.
//   command.snub   COLD SHOULDER: Cold Stare marks that enemy.
// The riders on chapter 7's own new spells (fuse, weatherTurns, stormAim, firstTea, frostTurns, snapSeconds,
// spareBrolly, rainCheckEase, rainbowAim, veilPatches, rodCap, openingWeather for Ves; stashMax, dropSplash,
// wedgeStart, toeHalf, mudAll, hugSqueeze, dareBonus, laceTurns, logWalls for Bramble) are read by those spells'
// own code with memberSkillBonus(<member>, <key>): this file doesn't know their insides.

import { SKILL_BRANCHES } from '../data/skills.js';
import { SPELLS } from '../data/spells.js';
import { hasSkill, memberSkillBonus } from '../characters/progress.js';
import { SLASH_DAMAGE, PERFECT_SLASH_DAMAGE, FIGHT_GROWTH } from './strikeBar.js';
import { EDGE_CAP, ALLY_EDGE_CAP } from './edgeCap.js';
import * as hud from './hud.js';

// The most the enemies' next attack can be cut short (battleScene.js MAX_FLINCH).
const FLINCH_CAP = 0.6;
// A flash on an enemy hit by a trick's own extra hit (battleScene.js ENEMY_FLASH_SECONDS).
const FLASH_SECONDS = 0.12;
// Each whole-bar sharpening past the first (Starstorm III, Overwhelm III) adds this much power, as the first did.
const WHOLE_BAR_STEP = 0.15;

const HERO_KEYS = ['lastSlash', 'lastFoe', 'bracedSwing', 'pommel', 'finisher', 'overflow', 'perfectShove', 'avenge', 'defPierce',
  'alternate', 'lowSp', 'outnumbered', 'perfectRun', 'thorns', 'cover', 'firstHitHalf', 'toughen', 'dugIn', 'cleanseHeals',
  'overheal', 'foresight', 'kindFaces', 'spareLoot', 'spellLuck', 'splash', 'afterglow', 'shovedBonus', 'frozenBonus',
  'burnJump', 'rebloom', 'season', 'sapTurns'];
const VES_KEYS = ['shelterEdge', 'pressTwice', 'allyFresh', 'guardThenStrike', 'allyFightShove', 'riposteTwice', 'chargeJump',
  'pressSpread', 'shoulderExpose', 'allyAlone', 'quietTurn', 'followHero', 'knifeDefPierce', 'lightningFork', 'allyVariety',
  'soakAll', 'rainEdge', 'crookPull', 'allyNoAfflict', 'downGuard'];
const BRAMBLE_KEYS = ['chopSliver', 'sneakShove', 'guardThenStrike', 'shakesMin', 'slingBounce', 'copyHero', 'timberBig', 'notchTwo',
  'windUpTwice', 'bigFoe', 'perfectNext', 'cannonSoak', 'splitFinisher', 'afflictShort'];

// The hero's own page only (skillBonus counts every page, and a friend's key could share a name).
function heroBonus(key) {
  let sum = 0;
  for (const branch of SKILL_BRANCHES) for (const skill of branch.skills) if (key in skill.effect && hasSkill(skill.id)) sum += Number(skill.effect[key]);
  return sum;
}

// How many sharpenings of a spell are learned.
function sharpenings(id) {
  let n = 0;
  for (const branch of SKILL_BRANCHES) for (const skill of branch.skills) if (skill.effect.sharpen === id && hasSkill(skill.id)) n++;
  return n;
}

const T = (scene) => scene.tricks ?? (scene.tricks = fresh());

function fresh() {
  const k = Object.fromEntries(HERO_KEYS.map((key) => [key, heroBonus(key)]));
  const v = Object.fromEntries(VES_KEYS.map((key) => [key, memberSkillBonus('vesper', key)]));
  const b = Object.fromEntries(BRAMBLE_KEYS.map((key) => [key, memberSkillBonus('bramble', key)]));
  return { k, v, b, any: [k, v, b].some((set) => Object.values(set).some(Boolean)) };
}

const isVes = (member) => member?.id === 'vesper';
const isBramble = (member) => member?.id === 'bramble';
const standing = (scene) => scene.activeFoes().filter((foe) => foe.hp > 0);
const anyOther = (scene, foe) => {
  const others = standing(scene).filter((other) => other !== foe);
  return others[Math.floor(Math.random() * others.length)] ?? null;
};
const mostHp = (scene) => standing(scene).reduce((a, b) => (!a || b.hp > a.hp ? b : a), null);
const raining = (scene) => ['rain', 'sunshower'].includes(scene.weather?.kind ?? scene.weather);
const shorten = (scene, share) => { scene.flinch = Math.min(FLINCH_CAP, (scene.flinch ?? 0) + share); };
// A good FIGHT: every slash landed (not PERFECT) with the hero's sword and skills, as spells measure it.
const goodFight = (scene) => scene.bestStrike(scene.hero) * FIGHT_GROWTH * SLASH_DAMAGE / PERFECT_SLASH_DAMAGE;
// A pattern id said as a name ("clog_stomp" -> "Clog Stomp").
const attackName = (id) => String(id ?? '').replace(/[_-]+/g, ' ').replace(/\d+$/, '').trim().replace(/\b\w/g, (c) => c.toUpperCase());

// One of a trick's own extra hits on an enemy (a splash, a fork, a bounce, what a knockout carries on).
// While the hit it rides on leaves its own target standing, an extra hit never knocks another one out
// (the battle only looks for the fallen after a hit that took its own target down).
function sideHit(scene, foe, amount, kind = 'spell', { spare = true } = {}) {
  if (!foe || foe.hp <= 0 || amount <= 0) return 0;
  const t = T(scene);
  t.side = true;
  let damage = scene.resist(foe, Math.round(amount), kind);
  t.side = false;
  if (spare && foe !== scene.target && scene.target?.hp > 0) damage = Math.min(damage, foe.hp - 1);
  damage = Math.max(0, damage);
  if (!damage) return 0;
  foe.hp = Math.max(0, foe.hp - damage);
  scene.hopOffIfLow(foe);
  foe.flash = FLASH_SECONDS;
  foe.hitSince = true;
  scene.addPopup(`${damage}`, foe.center.x + 8, foe.pos.y - 14, hud.COLORS.danger);
  return damage;
}

// ---------------------------------------------------------------- notify hooks

export function battleStart(scene) {
  scene.tricks = fresh();
}

export function roundStart(scene) {
  const t = T(scene);
  t.cmd = null;
  t.readShown = 0;
  t.casting = false;
  t.spellHit = null;
}

export function defend(scene, { member }) {
  const t = T(scene);
  if (member === scene.hero) {
    t.braced = t.k.bracedSwing > 0;
    t.lastHeroMove = 'other';
  }
}

export function talk(scene, { member, foe }) {
  const t = T(scene);
  if (member !== scene.hero) return;
  t.lastHeroMove = 'other';
  if (t.k.foresight) t.readFoe = foe;
}

export function spellCast(scene, { caster, spell, foe, member }) {
  const t = T(scene);
  if (caster !== scene.hero) return;
  const data = SPELLS[spell?.id];
  if (data?.power) {
    t.altSpell = t.lastHeroMove === 'fight' && t.k.alternate > 0;
    t.lastHeroMove = 'spell';
    t.casting = true;
    t.spellHit = { id: spell.id, all: Boolean(data.all), lucky: t.k.spellLuck > 0 && Math.random() < 1 / 6, shown: false, splashed: false, sapped: false };
    t.afterglowTurn = t.k.afterglow ? scene.turn : null;
    t.afterglowUsed = false;
  } else {
    t.lastHeroMove = 'other';
    t.casting = false;
    // Clean Bandage: whoever Heal Pulse or Mend was for burns gentler next enemy turn.
    if (t.k.cleanseHeals && (spell?.id === 'heal' || spell?.id === 'mend')) t.bandaged = member ?? scene.hero;
  }
}

export function allyAct(scene, { ally, command, lines, foe }) {
  const t = T(scene);
  const label = command.label;
  t.cmd = { ally, command, label };
  if (isVes(ally)) {
    const v = t.v;
    if ((command.guard || command.absorb || command.cover || command.riposte) && v.guardThenStrike) t.vesGuarded = true;
    if (command.guard && v.shelterEdge) t.shelterEdge = true;
    // Two Petals and Petal Trail: the petal just pressed (the old block set foe.pressed before this hook).
    if (command.press && foe?.pressed && (v.pressTwice || v.pressSpread)) foe.petal = { value: foe.pressed, armed: true, ready: false };
    if (command.riposte && scene.riposte && v.riposteTwice) t.spinSecond = { damage: scene.riposte.damage };
    if (label === 'CHARGE' && command.expose && foe && v.chargeJump) {
      const other = anyOther(scene, foe);
      if (other) {
        scene.exposeFoe(other, { bonus: command.expose.bonus * v.chargeJump, turns: command.expose.turns });
        lines.push(`The crackle jumps to ${other.name}, too.`);
      }
    }
    if ((command.snub || label === 'COLD SHOULDER') && foe && v.shoulderExpose) {
      t.glare = { foe, bonus: v.shoulderExpose };
      lines.push(`${foe.name} glares at her, wide open: everyone's hits on it land harder.`);
    }
    if (label === 'CROOK' && foe && v.crookPull && !scene.activeFoes().some((other) => other.data.boss)) {
      t.pulled = foe;
      lines.push(`She drags ${foe.name} to the front. Next turn it's on its own.`);
    }
    if (['SUPERCELL', 'DRY LIGHTNING', 'CLOUDBURST'].includes(label) && v.lightningFork) t.fork = { ally, power: v.lightningFork };
  }
  if (isBramble(ally)) {
    const b = t.b;
    if (command.wade && b.guardThenStrike) t.bramGuarded = true;
    if (label === 'CHOP' && foe && b.chopSliver) foe.sliver = { damage: scene.allyStrikeDamage(ally, b.chopSliver), turns: 2 };
    // Peekaboo: a sneak attack out of HIDE (not SPIT ON HANDS, whose label is set) with one of his attack spells.
    if (b.sneakShove && scene.sneaking === ally.id && !scene.sneakLabel && (command.strikeOne || command.strikeAll)) {
      shorten(scene, b.sneakShove);
      lines.push('They never saw him coming. Their next attack will be shorter.');
    }
    if (label === 'SLINGSHOT' && b.slingBounce) t.bounce = { ally };
    if (label === 'MARK IT' && command.expose && foe && b.notchTwo) {
      const other = anyOther(scene, foe);
      if (other) {
        scene.exposeFoe(other, command.expose);
        lines.push(`He notches ${other.name} too.`);
      }
    }
    if (command.windUp && b.windUpTwice) t.windUps = 2;
    // (draft, 6 Dec 2026) A count of enemy turns, as CLOUDBURST's: weather.js counts it down (it was `true`).
    if (label === 'CANNONBALL' && foe && b.cannonSoak) foe.soaked = Math.max(Number(foe.soaked) || 0, 3);
  }
}

export function fightDone(scene, { striker, result }) {
  const t = T(scene);
  const slashes = result?.slashes ?? [];
  const allPerfect = slashes.length > 0 && slashes.every((slash) => slash.perfect);
  if (striker === scene.hero || !striker?.ally) {
    t.lastHeroMove = 'fight';
    t.casting = false;
    t.braced = false;
    t.shelterEdge = false;
    t.heroFoughtTurn = scene.turn;
    if (allPerfect) {
      t.followTurn = scene.turn;
      if (t.k.perfectShove) shorten(scene, t.k.perfectShove);
    }
    return;
  }
  if (isVes(striker) && t.v.allyFightShove && slashes[slashes.length - 1]?.state === 'hit') shorten(scene, t.v.allyFightShove);
  if (isBramble(striker)) {
    if (t.sneakFight) shorten(scene, t.b.sneakShove);
    t.sneakFight = false;
    if (allPerfect && t.b.perfectNext) t.perfectNext = true;
    rearmWindUp(scene, striker);
  }
}

// Both Hands: SPIT ON HANDS comes back once, after the hit it was spent on.
function rearmWindUp(scene, ally) {
  const t = T(scene);
  if (t.windUps === 2 && scene.sneaking !== ally.id) {
    scene.sneaking = ally.id;
    scene.sneakLabel = 'WIND-UP!';
    t.windUps = 1;
  }
}

export function foeHit(scene, { foe, damage, kind, striker, hpBefore, all }) {
  const t = T(scene);
  if (t.side || !t.any) return;
  const hero = striker === scene.hero || !striker?.ally;
  // Carry Through: a FIGHT that knocks one out carries the rest of the hit on.
  if (hero && kind === 'fight' && !all && t.k.overflow && damage > hpBefore) {
    const next = standing(scene).find((other) => other !== foe);
    if (next) {
      const carried = sideHit(scene, next, (damage - hpBefore) * t.k.overflow, 'fight', { spare: false });
      if (carried) scene.addPopup('CARRIED!', next.center.x, next.pos.y - 26, hud.COLORS.calm);
    }
  }
  if (hero && kind === 'spell' && t.spellHit) {
    const cast = t.spellHit;
    if (!cast.all && !all && !cast.splashed && t.k.splash) {
      cast.splashed = true;
      for (const other of standing(scene).filter((one) => one !== foe)) sideHit(scene, other, damage * t.k.splash);
    }
    if (cast.id === 'rising_sap' && !cast.sapped && foe.brine?.grow && t.k.sapTurns) {
      cast.sapped = true;
      foe.brine.turns += t.k.sapTurns;
    }
  }
  if (t.fork && striker === t.fork.ally) {
    const { ally, power } = t.fork;
    t.fork = null;
    const top = mostHp(scene);
    if (top) {
      const forked = sideHit(scene, top, scene.allyStrikeDamage(ally, power));
      if (forked) scene.addPopup('FORK!', top.center.x, top.pos.y - 26, hud.COLORS.yellow);
    }
  }
  if (t.bounce && striker === t.bounce.ally && kind === 'spell') {
    t.bounce = null;
    const other = anyOther(scene, foe);
    if (other) sideHit(scene, other, damage * 0.5);
  }
  if (isBramble(striker) && kind === 'spell') rearmWindUp(scene, striker);
}

export function knockout(scene, { foe }) {
  const t = T(scene);
  // Catching: a burning or salted enemy's burn goes on to the next one.
  if (t.k.burnJump && foe.brine) {
    const other = standing(scene).find((one) => one !== foe && !one.brine);
    if (other) {
      other.brine = { ...foe.brine };
      scene.addPopup('CAUGHT!', other.center.x, other.pos.y - 22, hud.COLORS.orange);
    }
  }
  if (t.pulled === foe) t.pulled = null;
  if (t.glare?.foe === foe) t.glare = null;
}

export function spare(scene, { foe, dropped }) {
  const t = T(scene);
  if (!t.k.spareLoot || dropped) return;
  const drops = foe.data.drops ?? [];
  if (drops.length) scene.earned.items.push(drops[0].item);
}

export function enemyTurnStart(scene) {
  const t = T(scene);
  t.hitsOnHero = 0;
  t.firstHitDone = false;
  t.coverUsed = false;
  t.casting = false;
  t.spellHit = null;
  t.readFoe = null;
}

export function dodgeUpdate(scene, { dt }) {
  const t = T(scene);
  if (!t.any) return;
  // Thick Head: burns and afflictions on Bramble's shadow wear off twice as fast.
  if (t.b.afflictShort && isBramble(scene.victim)) {
    for (const state of Object.values(scene.afflicted ?? {})) if (state) state.left -= dt * t.b.afflictShort;
    if (scene.burn && isBramble(scene.burn.member)) scene.burn.left -= dt * t.b.afflictShort;
  }
  // Clean Bandage: the burn on whoever was healed stings half as much.
  if (t.bandaged && scene.burn && scene.burn.member === t.bandaged && !scene.burn.bandaged) {
    scene.burn.damage = Math.max(1, Math.ceil(scene.burn.damage / 2));
    scene.burn.bandaged = true;
  }
}

export function memberHurt(scene, { member }) {
  const t = T(scene);
  if (member !== scene.hero) return;
  t.hitsOnHero = (t.hitsOnHero ?? 0) + 1;
  t.firstHitDone = true;
  // Prickly: it stings whoever threw it.
  if (t.k.thorns && scene.attacks?.length) scene.damageEnemy(Math.max(1, Math.round(goodFight(scene) * t.k.thorns)));
}

export function memberDown(scene, { member }) {
  const t = T(scene);
  if (isVes(member) && t.v.downGuard && !t.downGuardSpent) {
    t.downGuard = true;
    t.downGuardSpent = true;
  }
}

export function heal(scene, { member, over }) {
  const t = T(scene);
  // Brimful: what went past the hero's max HP stays on as a shield.
  if (member !== scene.hero || !t.k.overheal || !(over > 0)) return;
  t.shield = Math.min(Math.round(member.maxHp * t.k.overheal), (t.shield ?? 0) + over);
  t.shieldTurn = scene.turn;
}

export function enemyTurnEnd(scene) {
  const t = T(scene);
  t.glare = null;
  t.spinSecond = null;
  t.bandaged = null;
  if (!t.any) return;
  t.blooming = [];
  for (const foe of scene.activeFoes()) {
    // Sliver: CHOP's splinter, after each of the next enemy turns.
    if (foe.sliver && foe.hp > 0) {
      const cut = Math.min(foe.sliver.damage, foe.hp);
      foe.hp -= cut;
      scene.hopOffIfLow(foe);
      foe.flash = FLASH_SECONDS;
      scene.addPopup(`${cut}`, foe.center.x - 8, foe.pos.y - 10, hud.COLORS.danger);
      if (--foe.sliver.turns <= 0) foe.sliver = null;
    }
    // Second Bloom: a bud about to open (battleScene.js opens it after this hook).
    if (t.k.rebloom && foe.bloom && foe.bloom.turns <= 1 && !foe.rebloomed) t.blooming.push({ foe, damage: foe.bloom.damage });
  }
}

export function roundEnd(scene, { turn }) {
  const t = T(scene);
  for (const { foe, damage } of t.blooming ?? []) {
    if (foe.bloom || foe.hp <= 0 || foe.state !== 'active') continue;
    foe.rebloomed = true;
    foe.bloom = { damage: Math.max(1, Math.round(damage * t.k.rebloom)), turns: 2 };
    scene.addPopup('A NEW BUD', foe.center.x, foe.pos.y - 22, hud.COLORS.calm);
  }
  t.blooming = [];
  if (t.shield && t.shieldTurn < turn) t.shield = 0;
}

export function update(scene) {
  const t = scene.tricks;
  // Read Them: the attack it's about to make, over its head, while it taunts.
  if (!t?.readFoe || scene.phase !== 'taunt') return;
  const foe = t.readFoe;
  if (!scene.attackers?.includes(foe) || !foe.nextPattern) return;
  if (scene.time - (t.readShown ?? 0) < 0.8 && t.readShown) return;
  t.readShown = scene.time || 0.001;
  scene.addPopup(attackName(foe.nextPattern).toUpperCase(), foe.center.x, foe.pos.y - 30, hud.COLORS.teal);
}

// ---------------------------------------------------------------- adjust hooks

export function heroEdge(scene, edge, { foe }) {
  const t = T(scene);
  if (!t.any) return edge;
  const k = t.k;
  foe = foe ?? scene.target;
  const up = standing(scene).length;
  let add = 0;
  if (k.lastFoe && up === 1) add += k.lastFoe;
  if (k.bracedSwing && t.braced) add += k.bracedSwing;
  if (k.finisher && foe && foe.hp < foe.maxHp / 4) add += k.finisher;
  if (k.avenge && scene.party.some((member) => member.ally && member.hp <= 0)) add += k.avenge;
  if (k.alternate && t.lastHeroMove === 'spell') add += k.alternate;
  if (k.lowSp && scene.sp < 20) add += k.lowSp;
  if (k.outnumbered) add += k.outnumbered * Math.min(2, Math.max(0, up - 1));
  if (k.shovedBonus && (scene.flinch ?? 0) > 0) add += k.shovedBonus;
  if (t.v.shelterEdge && t.shelterEdge) add += t.v.shelterEdge;
  return edge + add;
}

export function allyEdge(scene, edge, { ally, spell, foe }) {
  const t = T(scene);
  if (!t.any) return edge;
  foe = foe ?? scene.target;
  const cmd = spell && t.cmd?.ally === ally ? t.cmd.label : null;
  let add = 0;
  if (isVes(ally) && spell) {
    const v = t.v;
    if (v.allyFresh && ally.hp >= ally.maxHp) add += v.allyFresh;
    if (v.guardThenStrike && t.vesGuarded) {
      add += v.guardThenStrike;
      t.vesGuarded = false;
    }
    if (v.allyAlone && scene.hero.hp <= 0 && scene.party.every((member) => !isBramble(member) || member.hp <= 0)) add += v.allyAlone;
    if (v.quietTurn && scene.turn > 0 && !Object.values(scene.hitLog ?? {}).includes(scene.turn - 1)) add += v.quietTurn;
    if (v.followHero && t.followTurn === scene.turn) add += v.followHero;
    if (v.allyVariety && cmd) {
      if (t.vesLastAttack && t.vesLastAttack !== cmd) add += v.allyVariety;
      t.vesLastAttack = cmd;
    }
    if (v.rainEdge && raining(scene)) add += v.rainEdge;
  }
  if (isBramble(ally)) {
    const b = t.b;
    if (!spell && b.copyHero && t.heroFoughtTurn === scene.turn) add += b.copyHero;
    if (b.bigFoe && foe && foe === mostHp(scene) && standing(scene).length > 1) add += b.bigFoe;
    if (!spell && b.perfectNext && t.perfectNext) {
      add += b.perfectNext;
      t.perfectNext = false;
    }
    if (cmd === 'CHOP' && b.guardThenStrike && t.bramGuarded) {
      add += b.guardThenStrike;
      t.bramGuarded = false;
    }
    if (cmd === 'CLEAN SPLIT' && b.splitFinisher && foe && foe.hp < foe.maxHp / 2) add += b.splitFinisher;
  }
  return edge + add;
}

export function strikeBar(scene, options, { striker }) {
  const t = T(scene);
  // Peekaboo with a FIGHT: his sneak attack out of HIDE (spent as the bar's damage is worked out).
  if (isBramble(striker)) t.sneakFight = Boolean(t.b.sneakShove && scene.sneaking === striker.id && !scene.sneakLabel);
  if (!striker?.ally) t.run = { last: -1, count: 0 };
  return undefined;
}

export function slash(scene, damage, { index, count, perfect, striker }) {
  const t = T(scene);
  if (striker?.ally || !t.any) return damage;
  const k = t.k;
  // On a Roll: each PERFECT in a row before this slash adds to it (inside what's left under EDGE_CAP).
  if (k.perfectRun) {
    const run = t.run ?? (t.run = { last: -1, count: 0 });
    const streak = run.last === index - 1 ? run.count : 0;
    if (streak) damage *= 1 + Math.max(0, Math.min(k.perfectRun * streak, 1 + EDGE_CAP - scene.heroEdge()));
    run.count = perfect ? streak + 1 : 0;
    run.last = index;
  }
  // Parting Shot: the last slash lands (1 + n) times as hard.
  if (k.lastSlash && index === count - 1) damage *= 1 + k.lastSlash;
  return damage;
}

export function fightDamage(scene, damage, { striker, result }) {
  const t = T(scene);
  // Pommel Strike: a FIGHT that missed every slash still lands a share of one.
  if (t.k.pommel && !striker?.ally && damage <= 0 && result?.slashes?.length && result.slashes.every((s) => s.state === 'missed')) {
    return Math.max(1, Math.round(SLASH_DAMAGE * t.k.pommel * scene.strikePower()));
  }
  return damage;
}

export function spellDamage(scene, value, { id }) {
  const t = T(scene);
  const data = SPELLS[id];
  if (!data) return value;
  // Starstorm III, Overwhelm III: a whole-bar spell's sharpenings past the first each add WHOLE_BAR_STEP.
  if (data.sp === 100 && data.power && id !== 'nova' && id !== 'starfall') {
    const extra = sharpenings(id) - 1;
    if (extra > 0) value += scene.spellStrike(id) * WHOLE_BAR_STEP * extra;
  }
  if (!t.any || !data.power) return value;
  let edge = 0;
  if (t.k.season) edge += Math.min(0.3, t.k.season * (scene.turn ?? 0));
  if (t.casting && t.altSpell) edge += t.k.alternate;
  return value * (1 + Math.min(EDGE_CAP, edge));
}

export function foeDamage(scene, damage, { foe, kind, striker }) {
  const t = T(scene);
  if (t.side || !t.any || damage <= 0) return damage;
  const hero = striker === scene.hero || !striker?.ally;
  let scale = 1;
  // Pressed petals: the hit that used one up is the one where foe.pressed has just been cleared.
  const petal = foe.petal;
  if (petal) {
    if (petal.ready) {
      foe.petal = null;
      scale *= 1 + petal.value * t.v.pressTwice;
      scene.addPopup('PRESSED AGAIN!', foe.center.x, foe.pos.y - 30, hud.COLORS.calm);
    } else if (petal.armed && !foe.pressed) {
      petal.armed = false;
      petal.ready = t.v.pressTwice > 0;
      if (!petal.ready) foe.petal = null;
      const other = t.v.pressSpread ? standing(scene).find((one) => one !== foe && !one.pressed) : null;
      if (other) {
        other.pressed = petal.value * t.v.pressSpread;
        scene.addPopup('A PETAL DRIFTS', other.center.x, other.pos.y - 22, hud.COLORS.calm);
      }
    }
  }
  if (t.k.frozenBonus && foe.frozen) scale *= 1 + t.k.frozenBonus;
  if (t.glare?.foe === foe) scale *= 1 + t.glare.bonus;
  if (t.v.soakAll && foe.soaked && kind === 'fight' && (hero || isBramble(striker))) scale *= 1 + t.v.soakAll;
  if (hero && kind === 'spell' && t.spellHit?.lucky) {
    scale *= 1 + t.k.spellLuck;
    if (!t.spellHit.shown) {
      t.spellHit.shown = true;
      scene.addPopup('LUCKY!', foe.center.x, foe.pos.y - 30, hud.COLORS.yellow);
    }
  }
  if (isBramble(striker) && kind === 'spell' && t.cmd?.label === 'TIMBER!' && t.b.timberBig) {
    const big = standing(scene).reduce((a, b) => (!a || b.maxHp > a.maxHp ? b : a), null);
    if (big === foe) scale *= 1 + t.b.timberBig;
  }
  // Through the Gap, Cuts Deep: halfway through a hard hide (`guard`) or smoke that blunts this kind of hit.
  const pierce = hero && kind === 'fight' ? t.k.defPierce : isVes(striker) && kind === 'spell' && t.cmd?.label === 'KNIFE WIND' ? t.v.knifeDefPierce : 0;
  if (pierce) {
    for (const share of [foe.data?.guard, scene.bossPhase(foe)?.smoke].map((rule) => rule?.[kind] ?? (kind === 'spell' ? rule?.spell : undefined))) {
      if (share > 0 && share < 1) scale *= (share + (1 - share) * pierce) / share;
    }
  }
  return scale === 1 ? damage : Math.max(1, Math.round(damage * scale));
}

export function attackers(scene, chosen) {
  const t = T(scene);
  // Hook and Pull: the one CROOK dragged to the front attacks on its own.
  const pulled = t.pulled;
  t.pulled = null;
  if (pulled && pulled.state === 'active' && pulled.hp > 0) return [pulled];
  return chosen;
}

export function hitTarget(scene, victim) {
  const t = T(scene);
  // Take the Hit: once a turn, a hit on a friend in trouble lands on the hero.
  if (t.k.cover && victim?.ally && victim.hp > 0 && victim.hp < victim.maxHp / 4 && scene.hero.hp > 0 && !t.coverUsed) {
    t.coverUsed = true;
    scene.addPopup('TAKEN!', scene.soul.x, scene.soul.y - 18, hud.COLORS.orange);
    return scene.hero;
  }
  return victim;
}

export function hitGuard(scene, caught) {
  if (caught) return caught;
  const t = T(scene);
  // Spin Again: PARASOL SPIN's second throw (the first was the old riposte).
  if (t.spinSecond && !scene.riposte) {
    const { damage } = t.spinSecond;
    t.spinSecond = null;
    scene.damageEnemy(damage);
    scene.addPopup('RETURNED!', scene.soul.x, scene.soul.y - 18, hud.COLORS.teal);
    return true;
  }
  // Left Behind: Ves's umbrella, still up while she's down.
  const ves = scene.party.find(isVes);
  if (t.downGuard && ves && ves.hp <= 0) {
    t.downGuard = false;
    scene.addPopup('UMBRELLA!', scene.soul.x, scene.soul.y - 18, hud.COLORS.sp);
    return true;
  }
  return caught;
}

export function memberHitScale(scene, damage, { member }) {
  const t = T(scene);
  if (member !== scene.hero || !t.any) return damage;
  const k = t.k;
  if (k.firstHitHalf && !t.firstHitDone) damage *= 1 - k.firstHitHalf;
  if (k.kindFaces) {
    const attackers = (scene.attackers ?? []).filter((foe) => foe.state === 'active');
    const kind = attackers.filter((foe) => (foe.calm ?? 0) >= 50).length;
    if (kind) damage *= 1 - k.kindFaces * (kind / attackers.length);
  }
  return damage;
}

export function memberHit(scene, damage, { member }) {
  const t = T(scene);
  if (member !== scene.hero || !t.any) return damage;
  const k = t.k;
  if (k.toughen) damage -= Math.min(5, (t.hitsOnHero ?? 0) * k.toughen);
  if (k.dugIn && member.hp < member.maxHp / 4) damage -= k.dugIn;
  if (k.afterglow && t.afterglowTurn === scene.turn && !t.afterglowUsed) {
    damage -= k.afterglow;
    t.afterglowUsed = true;
  }
  damage = Math.max(1, damage);
  // Brimful's shield takes what it can (a hit always hurts a little).
  if (t.shield > 0 && damage > 1) {
    const soaked = Math.min(t.shield, damage - 1);
    t.shield -= soaked;
    damage -= soaked;
    scene.addPopup('SHIELD', scene.soul.x, scene.soul.y - 30, hud.COLORS.teal);
  }
  return damage;
}

export function afflictWard(scene, warded, { member }) {
  const t = T(scene);
  if (isVes(member) && t.v.allyNoAfflict) return true;
  return warded;
}

export function allyFinish(scene, own, { ally, command, lines }) {
  if (typeof own === 'function') return own;
  const t = T(scene);
  // Never a Dud: SHAKE THE TREE brings down two or three things (the old roll was one to three).
  if (!isBramble(ally) || !command.shakes || !command.strikeAll || !t.b.shakesMin) return own;
  const [low, high] = command.shakes;
  const floor = Math.min(high, low + t.b.shakesMin);
  const shakes = floor + Math.floor(Math.random() * (high - floor + 1));
  lines.push(['A single conker drops out.', 'A conker and a lot of twigs come down on everyone.', 'Conkers, twigs, and a very surprised bird come down on everyone.'][Math.min(2, shakes - 1)]);
  const damage = Math.round(scene.allyStrikeDamage(ally, command.strikeAll) * scene.sneakPower(ally, true) * shakes * scene.allyEdge(ally, true));
  scene.allyCasts[ally.id] = (scene.allyCasts[ally.id] ?? 0) + 1;
  scene.spendSneak(ally);
  return () => scene.strikeAll(damage);
}
