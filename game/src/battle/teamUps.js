// GRAFT team-ups in battle (draft, 6 Dec 2026; chunk A): the TEAM button, its list, the name card and the moves.
// Plan: notes/docs/skills-ch7-wave2.md, "The team-ups: GRAFT". Data in src/data/teamUps.js, the name card and the
// combined animations in src/battle/teamUpFx.js, the words in text/battle_teamups.txt.
//
// Hooks battleScene.js calls (the whole list is in the plan's "Chunk 0 done"): a notify hook is name(scene, info),
// an adjust hook name(scene, value, info) returning the new value. Besides those, battleScene.js calls showTeam,
// teamButton, updatePhase and drawPanel directly (below). Nothing here changes a fight until a team-up is known
// (every member has learnt their half) and picked.
//
// How a team-up runs: picked from the TEAM list (on its lead's turn), it pays its SP, takes its partners' turns
// (out of scene.pendingAllies, as Haddock's bell TALK does), shows its name card ('teamCard'), then works through
// its steps: an animation ('teamAnim', hits landing on its beats), a FIGHT bar ('teamBar'), Ves's count
// ('teamCount') or the saw ('teamSaw'). Then any words, any enemies that fell leave, and the turn goes on.
//
// Damage is in team units (teamUnit): every member's best strike (FIGHT, all PERFECT, as battleScene's teamDamage
// counts it) added up, times the team-up's `team`, times FIGHT_GROWTH, as allies' spells and team attacks are.
// Team-ups aren't anyone's spell or FIGHT: no spellCast, allyAct or fightDone hooks fire for them, so no trick
// or opening bonus counts them twice.

import { UI_SCALE as S } from '../config.js';
import { TEAM_UPS, TEAM_TWISTS, halfId, twistFor } from '../data/teamUps.js';
import { achievementEvent } from '../state/achievements.js';
import { GRAFT_HOME } from '../data/skills7/graft.js';
import { hasSkill, skillBonus } from '../characters/progress.js';
import { isHurt, partyIds, memberGrowth } from '../characters/party.js';
import { StrikeBar, FIGHT_GROWTH } from './strikeBar.js';
import { teamBonus } from '../characters/equipment.js';
import { textFile } from '../engine/textLoader.js';
import { sfx } from '../audio/music.js';
import { drawText, textWidth, wrapLines } from '../ui/text.js';
import { ICONS } from '../data/art/icons.js';
import { CREST_ICON } from '../data/art/graftCrest.js';
import { soulSprite } from './soul.js';
import * as hud from './hud.js';
import * as fx from './teamUpFx.js';

// The crest, one colour, as the TEAM button's icon.
ICONS.graft ??= CREST_ICON;

const FILE = 'battle_teamups.txt';
const FLASH = 0.12;
const SHAKE = 0.25;
const MAX_FLINCH = 0.6; // as battleScene.js: no attack is cut by more than this
// Bramble's and Ves's slash colours on a bar (as battleScene.js's ALLY_SLASH_COLORS).
const SLASH_COLORS = { vesper: '#b48cff', bramble: '#ff8c3a' };
// On Three: the beats of Ves's count, and how near "three" a press must be.
const COUNT_AT = [0.65, 1.3, 1.95];
const PERFECT_WINDOW = 0.09;
const CLOSE_WINDOW = 0.22;
// The saw: a stroke's length, its quickest, and how near the end a press must be.
// (draft, 8 Dec 2026) Blown Away: Ves's gust, as a 0-1 gauge. A small puff first (it never gets past PUFF), then the
// real one, full at GUST_PEAK; gone by GUST_END, when he's let go with whatever's left.
const GUST_FROM = 0.3;
const GUST_CYCLE = 1.1;
const PUFF = 0.72;
export const GUST_PEAK = GUST_FROM + GUST_CYCLE * 1.5;
const GUST_END = GUST_FROM + GUST_CYCLE * 2 + 0.05;
export function gustAt(t) {
  if (t < GUST_FROM) return 0;
  const k = (t - GUST_FROM) / GUST_CYCLE;
  if (k >= 2) return 0;
  return (0.5 - 0.5 * Math.cos(k * Math.PI * 2)) * (k < 1 ? PUFF : 1);
}
const STROKE_SECONDS = 0.62;
const STROKE_FASTEST = 0.4;
const STROKE_WINDOW = 0.13;
const SAW_WALK = 0.55;

// ---------------------------------------------------------------- small things

function words(section, values = {}) {
  const line = textFile(FILE)[section]?.[0] ?? '';
  return line.replace(/\{(\w+)\}/g, (all, key) => (key in values ? String(values[key]) : all));
}

const idOf = (scene, member) => (member === scene.hero ? 'hero' : member?.id);
const memberOf = (scene, id) => (id === 'hero' ? scene.hero : scene.party.find((member) => member.id === id) ?? null);
const standing = (foes) => foes.filter((foe) => foe.state === 'active' && foe.hp > 0);
const nameOf = (scene, id) => memberOf(scene, id)?.name ?? id.toUpperCase();

// Every member has learnt their half, and everyone in it is in the party.
export function knownTeamUp(id) {
  const team = TEAM_UPS[id];
  if (!team) return false;
  // (7 Dec 2026) One shared star (gr_<id>) teaches it to everyone in it.
  return team.members.every((m) => m === 'hero' || partyIds().includes(m)) && hasSkill(halfId('hero', id));
}

// The twist on a team-up, if it's learnt.
function twistOf(id) {
  const key = twistFor(id);
  return key && hasSkill(key) ? TEAM_TWISTS[key] : null;
}

// (8 Dec 2026, Patrick: "make the team thing make sense") What a member can pick from TEAM: the team-ups whose star
// is on their own side of the GRAFT tree (GRAFT_HOME; graft.js), whoever leads the animation. Whoever picks it pays with
// their turn; a partner who has already acted this round sits out their NEXT turn (restTurn), one who hasn't yet loses
// this one. Never the same team-up twice in a round. Back on Your Feet only while the hero is down.
export const teamListFor = (scene, member) => listFor(scene, member);
export const homeOf = (id) => GRAFT_HOME[id] ?? TEAM_UPS[id].lead;
function listFor(scene, member) {
  const me = idOf(scene, member);
  const heroUp = scene.hero.hp > 0;
  const used = scene.graft?.used;
  // (8 Dec 2026) Everything they know stays on the list (and TEAM on their bar); what can't be used this round is
  // greyed with the reason by teamProblem, instead of the button vanishing with no explanation.
  void used;
  return Object.keys(TEAM_UPS).filter((id) => homeOf(id) === me && knownTeamUp(id) && !(id === 'back_on_feet' && heroUp));
}

// A member's best FIGHT, every slash PERFECT (battleScene's bestStrike), plus a friend's flat allyStrike.
function strikeOf(scene, member) {
  if (!member) return 0;
  return scene.bestStrike(member) + (member.ally ? Math.max(0, scene.allyBonus(member, 'allyStrike')) : 0);
}

// (draft, 7 Dec 2026) The TEAM stat on weapons and armor (equipment.js teamBonus): all team-up damage times this.
// tools/teamUpCheck.html can turn it off with ?noteam=1 to see the base numbers.
export const teamGear = () => (globalThis.__noTeamGear ? 1 : 1 + teamBonus());

// Damage in team units: everyone in it, their best strikes added, times `team`, times FIGHT_GROWTH.
export function teamUnit(scene, id, team = TEAM_UPS[id].team ?? 1) {
  const sum = TEAM_UPS[id].members.reduce((total, m) => total + strikeOf(scene, memberOf(scene, m)), 0);
  return Math.max(1, Math.round(sum * team * FIGHT_GROWTH * teamGear()));
}

// A FIGHT bar's multiplier for a member, as battleScene's strikePower, without the situation edges and sneak
// attacks (a team-up isn't a FIGHT for those).
function barPower(scene, member) {
  if (member.ally) return scene.allyWeaponPower(member) * (1 + memberGrowth(member.id, 'fight')) * (1 + scene.allyBonus(member, 'allyFight')) * teamGear();
  return scene.weapon.fightPower * scene.fightPowerBonus * teamGear();
}

// Who is picking from TEAM right now: the hero on his command bar, else whoever's turn it is.
const pickerOf = (scene) => (scene.phase === 'command' ? scene.hero : scene.actor);
// Whether a party member has already had their turn this round.
const hasActed = (scene, member) => (member === scene.hero ? pickerOf(scene) !== scene.hero : !scene.pendingAllies.includes(member));

// Why a team-up can't be used right now, or null.
export function teamProblem(scene, id) {
  const team = TEAM_UPS[id];
  if (scene.sp < team.sp) return words('team_no_sp', { sp: team.sp });
  for (const m of team.members) {
    const member = memberOf(scene, m);
    if (id === 'back_on_feet' && m === 'hero') {
      if (member.hp > 0) return words('team_hero_up');
      continue;
    }
    if (!member || member.hp <= 0) return words('team_down', { name: nameOf(scene, m) });
    if (scene.graft?.used?.ids.has(id)) return words('team_had_turn', { name: 'That one' });
    // (8 Dec 2026) A partner who already took their turn (even in another team-up this round) no longer blocks the
    // pick: Bramble acts last, so every partner he has has acted, and just sits out their NEXT turn (restTurn).
    if (member.ally && isHurt(member.id)) return words('team_hurt', { name: member.name });
  }
  if (team.needsUp) {
    const other = memberOf(scene, team.needsUp);
    if (!other || other.hp <= 0) return words('team_needs_ves');
  }
  return null;
}

// ---------------------------------------------------------------- what battleScene.js calls

// TEAM goes on a member's bar when they could lead a team-up they all know. Bramble leads only one (Back on
// Your Feet, while the hero is down), so his shows only then.
export function showTeam(scene, member) {
  if (!member || (member.ally && isHurt(member.id))) return false;
  return listFor(scene, member).length > 0;
}

// The start of a round (battleScene, 'command'): whoever paid for Bramble's team-up last round sits this one out. Takes
// the friends out of pendingAllies and returns { hero, line } (the hero loses the whole turn), or null.
export function restTurn(scene) {
  const g = scene.graft;
  if (g) g.used = { ids: new Set(), who: new Set() };
  if (!g?.owed?.size) return null;
  const lines = [];
  let hero = false;
  for (const id of g.owed) {
    const member = memberOf(scene, id);
    if (!member || member.hp <= 0) continue;
    if (id === 'hero') hero = true;
    else scene.pendingAllies = scene.pendingAllies.filter((m) => m !== member);
    lines.push(words(id === 'hero' ? 'rest_hero' : 'rest_ally', { name: member.name }));
  }
  g.owed.clear();
  return lines.length ? { hero, line: lines.join(' ') } : null;
}

export function teamButton() {
  return { label: 'TEAM', icon: 'graft' };
}

// ---- notify hooks ----

export function battleStart(scene) {
  scene.graft = {
    cursor: 0,
    seen: new Set(), // team-ups used this battle (the full card the first time)
    cast: null,
    shove: new Map(), // foe -> share off its next attack (Umbrella Vault)
    marks: new Map(), // foe -> { bonus, turns } (Slingshot Star)
    soaked: new Set(), // foes soaked by Puddle Jump
    sneak: new Map(), // member id -> power of their next FIGHT (Hide and Seek, Fling)
    parry: null, // { left, power, hits } for the next enemy turn
    parryArmed: null,
    canopy: null, // members still guarded this enemy turn
    canopyArmed: false,
    parcel: null, // { shorter } next enemy turn
    parcelArmed: null,
    hide: false, // hero and Bramble in the bush, this coming enemy turn
    used: { ids: new Set(), who: new Set() }, // team-ups used this round, and who was in them (Bramble's TEAM skips these)
    owed: new Set(), // members who sit out their next turn (Bramble picked a team-up they are in)
    fling: null, // Bramble behind an enemy, this coming enemy turn
    huddle: 0, // enemy turns left
    sunshower: 0,
    bird: null, // { turns, birds, damage, dives: [] }
    streaks: [], // bounced bullets flying back (UI space)
  };
}

export function enemyTurnStart(scene) {
  const g = scene.graft;
  if (!g) return;
  const keepsTime = (scene.attacks ?? []).some((attack) => attack.pattern?.keepsTime);
  // Umbrella Vault: that enemy's next attack is shorter (if it's attacking now).
  let share = 0;
  for (const foe of scene.attackers ?? []) {
    share = Math.max(share, g.shove.get(foe) ?? 0);
    g.shove.delete(foe);
  }
  if (share && !keepsTime) scene.turnLength *= 1 - share;
  // Pass the Parcel, with Hurry Up.
  g.parcel = g.parcelArmed;
  g.parcelArmed = null;
  if (g.parcel?.shorter && !keepsTime) scene.turnLength *= 1 - g.parcel.shorter;
  g.parry = g.parryArmed;
  g.parryArmed = null;
  g.canopy = g.canopyArmed ? new Set(scene.party.filter((member) => member.hp > 0)) : null;
  g.canopyArmed = false;
  // Aimed at someone who isn't there (hiding, or flung out of reach): it comes for someone who is.
  const away = awayIds(scene);
  if (away.size && scene.victim && away.has(idOf(scene, scene.victim))) {
    const others = scene.party.filter((member) => member.hp > 0 && !away.has(idOf(scene, member)));
    if (others.length) scene.victim = others[Math.floor(Math.random() * others.length)];
  }
}

// Bullets that touch the umbrella circling the shadow (Parasol Parry) bounce back at an attacker.
export function dodgeUpdate(scene, { dt }) {
  const g = scene.graft;
  if (!g?.parry || g.parry.left <= 0) return;
  const at = parryAt(scene);
  for (const bullet of scene.bullets) {
    if (bullet.spent || g.parry.left <= 0 || typeof bullet.edgeDistance !== 'function') continue;
    if (bullet.edgeDistance(at.x, at.y) > 4) continue;
    bullet.spent = true;
    g.parry.left--;
    const foes = standing(scene.attackers ?? []);
    const foe = foes[Math.floor(Math.random() * foes.length)] ?? standing(scene.foes)[0];
    if (foe) {
      land(scene, foe, g.parry.power, 'spell');
      g.streaks.push({ x: at.x * S, y: at.y * S, to: { x: foe.center.x * S, y: foe.center.y * S }, t: 0 });
    }
    scene.addPopup('PARRIED!', at.x, at.y - 14, '#b48cff');
    sfx('umbrella');
  }
  void dt;
}

export function enemyTurnEnd(scene) {
  const g = scene.graft;
  if (!g) return;
  g.parry = null;
  g.canopy = null;
  g.parcel = null;
  if (g.hide) {
    g.hide = false;
    for (const member of [scene.hero, memberOf(scene, 'bramble')]) if (member) member.offstage = false;
  }
  if (g.fling) {
    g.fling = null;
    const bram = memberOf(scene, 'bramble');
    if (bram) bram.offstage = false;
  }
  if (g.huddle > 0) g.huddle--;
  if (g.sunshower > 0) g.sunshower--;
  for (const [foe, mark] of g.marks) if (--mark.turns <= 0) g.marks.delete(foe);
  // The bird pecks (knockouts are seen to by endEnemyTurn).
  if (g.bird) {
    for (let k = 0; k < g.bird.birds; k++) {
      const foes = standing(scene.foes);
      const foe = foes[Math.floor(Math.random() * foes.length)];
      if (!foe) break;
      land(scene, foe, g.bird.damage, 'spell', { quiet: true });
      g.bird.dives.push({ foe, at: scene.time + k * 0.25, k });
    }
    if (--g.bird.turns <= 0) g.bird.leaving = scene.time;
  }
}

export function battleEnd(scene) {
  for (const member of scene.party) member.offstage = false;
}

export function update(scene, { dt }) {
  const g = scene.graft;
  if (!g) return;
  for (const streak of g.streaks) streak.t += dt;
  g.streaks = g.streaks.filter((streak) => streak.t < 0.45);
  if (g.bird?.leaving && scene.time - g.bird.leaving > 1.2) g.bird = null;
}

// ---- adjust hooks ----

// Hiding, or flung out of reach: hits meant for them find someone else.
export function hitTarget(scene, victim) {
  const away = awayIds(scene);
  if (!away.size || !victim || !away.has(idOf(scene, victim))) return undefined;
  const others = scene.party.filter((member) => member.hp > 0 && !away.has(idOf(scene, member)));
  return others[0] ?? undefined;
}

// Canopy of Stars: the first hit on each of the party this enemy turn does nothing.
export function hitGuard(scene, caught, { member }) {
  const g = scene.graft;
  if (caught || !g?.canopy?.has(member)) return undefined;
  g.canopy.delete(member);
  scene.addPopup('STARLIT!', scene.soul.x, scene.soul.y - 18, '#ffe14d');
  scene.addSparks(6, '#ffe14d', 70);
  sfx('ping');
  return true;
}

// Huddle: every hit does half.
export function memberHitScale(scene, damage) {
  return scene.graft?.huddle > 0 ? damage * TEAM_UPS.huddle.cut : undefined;
}

// Pass the Parcel: whatever hits one of the party is shared out among all of them standing (none of the others
// is knocked down by their share).
export function memberHit(scene, damage, { member }) {
  const g = scene.graft;
  if (!g?.parcel) return undefined;
  const up = scene.party.filter((other) => other.hp > 0);
  if (up.length < 2) return undefined;
  const share = Math.max(1, Math.ceil(damage / up.length));
  for (const other of up) {
    if (other === member) continue;
    const lost = Math.min(share, other.hp - 1);
    if (lost <= 0) continue;
    other.hp -= lost;
    const feet = scene.memberFeet(other);
    scene.addPopup(`${lost}`, feet.x, feet.y - 46, hud.COLORS.danger);
  }
  return share;
}

// Marks, soaks and sneak attacks on a hit.
export function foeDamage(scene, damage, { foe, kind, striker }) {
  const g = scene.graft;
  if (!g || damage <= 0) return undefined;
  const who = idOf(scene, striker);
  let out = damage;
  const mark = g.marks.get(foe);
  if (mark && (who === 'hero' || who === 'bramble')) out *= 1 + mark.bonus;
  if (g.soaked.has(foe) && who === 'vesper' && kind === 'spell' && !g.cast) {
    out *= 1 + TEAM_UPS.puddle_jump.soak;
    g.soaked.delete(foe);
    scene.addPopup('SOAKED!', foe.center.x, foe.pos.y - 22, '#5fb8ff');
  }
  const sneak = g.sneak.get(who);
  if (sneak && kind === 'fight' && !g.cast) {
    out *= sneak;
    g.sneak.delete(who);
    scene.addPopup('SNEAK ATTACK!', foe.center.x, foe.pos.y - 22, hud.COLORS.calm);
  }
  return out === damage ? undefined : Math.round(out);
}

// Sunshower: the hero's attack spells.
export function spellDamage(scene, damage) {
  return scene.graft?.sunshower > 0 ? damage * (1 + TEAM_UPS.sunshower.heroBoost) : undefined;
}

// Sunshower: Ves's.
export function allyStrike(scene, damage, { ally }) {
  return scene.graft?.sunshower > 0 && ally?.id === 'vesper' ? damage * (1 + TEAM_UPS.sunshower.vesBoost) : undefined;
}

// ---- drawing hooks ----

export function drawStage(scene, { ctx }) {
  const g = scene.graft;
  if (!g) return;
  const t = scene.time;
  if (g.sunshower > 0 && !(g.cast?.id === 'sunshower' && scene.phase === 'teamAnim')) fx.drawSunshower(ctx, scene, 1, t);
  for (const [foe] of g.marks) if (foe.state === 'active') fx.drawMark(ctx, foe, t);
  for (const foe of g.soaked) if (foe.state === 'active') fx.drawSoaked(ctx, foe, t);
  if (g.huddle > 0) fx.drawTrench(ctx, scene.partyMiddle().x + 6, 160 - 4, 1, 0.9);
  if (g.canopy) fx.drawCanopyGuard(ctx, scene, [...g.canopy], t);
  else if (g.canopyArmed) fx.drawCanopyGuard(ctx, scene, scene.party, t);
  if (g.hide && !(g.cast?.id === 'hide_seek' && scene.phase === 'teamAnim')) fx.drawHidden(ctx, scene, t);
  if (g.fling && !(g.cast?.id === 'fling' && scene.phase === 'teamAnim')) {
    const bram = memberOf(scene, 'bramble');
    const at = fx.flingSpot(scene, g.fling.foe);
    if (bram) fx.body(ctx, scene, bram, at.x, at.y, { flip: true });
  }
  if (g.bird) drawBirds(ctx, scene, g.bird, t);
  // A team-up being played.
  const cast = g.cast;
  if (!cast) return;
  if (scene.phase === 'teamAnim' && cast.anim) fx.drawAnim(ctx, cast.anim, cast.A, cast.animT);
  else if (scene.phase === 'teamSaw') fx.drawSaw(ctx, scene, cast.foe, cast.saw.shift, scene.phaseTime, Math.min(1, scene.phaseTime / SAW_WALK));
  else if (scene.phase === 'teamBar' && cast.bar?.look) cast.bar.look(ctx, scene, cast);
  else if (scene.phase === 'teamGust' && cast.gust) fx.drawGustWind(ctx, scene, cast.gust.pressed === null ? gustAt(scene.phaseTime) : cast.gust.strength, scene.time);
}

// The little umbrella circling the shadow, in the box.
export function drawBox(scene, { ctx }) {
  const g = scene.graft;
  if (!g?.parry || g.parry.left <= 0 || scene.phase !== 'dodge') return;
  const at = parryAt(scene);
  fx.drawParryCanopy(ctx, at.x, at.y, scene.time);
}

export function drawUi(scene, { ctx }) {
  const g = scene.graft;
  if (!g) return;
  // Bounced bullets flying back.
  for (const streak of g.streaks) {
    const k = streak.t / 0.45;
    const x = streak.x + (streak.to.x - streak.x) * k;
    const y = streak.y + (streak.to.y - streak.y) * k - Math.sin(k * Math.PI) * 40;
    ctx.fillStyle = '#b48cff';
    ctx.fillRect(Math.round(x - 3), Math.round(y - 3), 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(x - 1), Math.round(y - 1), 2, 2);
  }
  // A glint on the TEAM button when one is ready to use.
  if (scene.phase === 'command' || scene.phase === 'ally') {
    const member = scene.phase === 'command' ? scene.hero : scene.ally;
    const bar = scene.phase === 'command' ? scene.heroCommands() : scene.allyCommandBar();
    const i = bar.findIndex((command) => command.label === 'TEAM');
    if (i >= 0 && listFor(scene, member).some((id) => !teamProblem(scene, id))) {
      const { x, w } = buttonBox(i, bar.length);
      fx.drawButtonGlint(ctx, x, 340, w, 42, scene.time);
    }
  }
  if (scene.phase === 'teamCard' && g.cast) fx.drawCard(ctx, scene, g.cast.card, g.cast.team);
}

// ---------------------------------------------------------------- the phases

export function updatePhase(scene, phase, dt, input) {
  const g = scene.graft;
  switch (phase) {
    case 'team':
      updateList(scene, input);
      break;
    case 'teamCard': {
      const cast = g.cast;
      fx.updateCard(cast.card, dt);
      if (cast.card.t >= (cast.card.full ? fx.CARD_FULL : fx.CARD_QUICK)) nextStep(scene);
      break;
    }
    case 'teamAnim':
      updateAnim(scene, dt);
      break;
    case 'teamBar':
      updateBar(scene, dt, input);
      break;
    case 'teamCount':
      updateCount(scene, input);
      break;
    case 'teamSaw':
      updateSaw(scene, dt, input);
      break;
    case 'teamGust':
      updateGust(scene, input);
      break;
    default:
      scene.setPhase(scene.menuPhase());
  }
}

// The TEAM list: every team-up this member can lead, greyed with the reason when it can't be used now.
function updateList(scene, input) {
  const g = scene.graft;
  const list = listFor(scene, scene.actor);
  if (!list.length) {
    scene.setPhase(scene.menuPhase());
    return;
  }
  scene.cursor = Math.min(g.cursor, list.length - 1);
  const index = scene.pickFromList(input, list.length);
  g.cursor = scene.cursor;
  if (index === null) return;
  const id = list[index];
  const problem = teamProblem(scene, id);
  if (problem) {
    sfx('error');
    scene.showMessage(problem, 'team');
    return;
  }
  if (TEAM_UPS[id].target === 'one') scene.chooseTarget((foe) => begin(scene, id, foe));
  else begin(scene, id, null);
}

// Picked: pay, take the partners' turns, and start the card.
function begin(scene, id, foe) {
  const g = scene.graft;
  const team = TEAM_UPS[id];
  scene.sp -= team.sp;
  const members = team.members.map((m) => memberOf(scene, m));
  // A partner who has already acted this round sits out their next turn (restTurn); one who hasn't loses this one.
  const picker = pickerOf(scene);
  for (const member of members) if (member && member !== picker && member.hp > 0 && hasActed(scene, member)) g.owed.add(idOf(scene, member));
  scene.pendingAllies = scene.pendingAllies.filter((member) => !members.includes(member));
  const target = foe ?? standing(scene.foes)[0] ?? scene.target;
  if (foe) scene.target = foe;
  g.cast = {
    id, team, foe: target, members, twist: twistOf(id),
    card: { t: 0, full: !g.seen.has(id) },
    steps: planSteps(scene, id, target),
    after: [],
    panel: words(id, { foe: target?.name ?? '' }),
  };
  g.seen.add(id);
  g.used.ids.add(id);
  if (!scene.practice) achievementEvent('teamUp');
  for (const m of team.members) g.used.who.add(m);
  fx.startCard(g.cast.card);
  scene.setPhase('teamCard');
}

// ---------------------------------------------------------------- each team-up's own steps

// A wave of hits: [{ foe, damage, kind, ignoreGuard }] or a function(scene, cast) giving them when it lands.
const wave = (foe, damage, extra = {}) => ({ foe, hits: [{ foe, damage, kind: 'spell', ...extra }] });
const allWave = (scene, damage, extra = {}) => ({ foes: standing(scene.foes), hits: standing(scene.foes).map((foe) => ({ foe, damage, kind: 'spell', ...extra })) });

function planSteps(scene, id, foe) {
  const team = TEAM_UPS[id];
  const twist = twistOf(id);
  const unit = (k = team.team) => teamUnit(scene, id, k);
  const anim = (name, waves = [], extra = {}) => ({ type: 'anim', name, waves, ...extra });
  const others = () => standing(scene.foes).filter((other) => other !== foe);
  switch (id) {
    case 'vault': {
      const waves = [wave(foe, unit(), { ignoreGuard: true })];
      const second = twist ? others()[0] : null;
      if (second) waves.push(wave(second, Math.round(unit() / 2), { ignoreGuard: true }));
      return [anim('vault', waves, { done: (cast) => {
        if (foe.hp > 0) {
          scene.graft.shove.set(foe, team.shove);
          cast.after.push(words('vault_after', { foe: foe.name }));
        }
      } })];
    }
    case 'pinned':
      return [{ type: 'bar', member: scene.hero, foe, then: (result, cast) => {
        const damage = Math.round(result.damage * barPower(scene, scene.hero) * team.barScale);
        cast.steps.unshift(anim('pinned', [{ foe, hits: [{ foe, damage, kind: 'fight' }], after: () => {
          if (foe.hp > 0) {
            foe.pressed = Math.max(foe.pressed ?? 0, team.press);
            cast.after.push(words('pinned_after', { foe: foe.name }));
          }
        } }]));
      } }];
    case 'on_three':
      return [{ type: 'count', foe }];
    case 'carousel':
      return [{ type: 'bar', member: scene.hero, foe, look: lookCarousel, then: (result, cast) => {
        const each = Math.round(result.damage * barPower(scene, scene.hero) * team.barScale + strikeOf(scene, memberOf(scene, 'vesper')) * team.vesShare * FIGHT_GROWTH * teamGear());
        const foes = standing(scene.foes);
        const waves = foes.map((one) => wave(one, each));
        const allPerfect = result.slashes.every((slash) => slash.perfect);
        if (twist && allPerfect) {
          cast.after.push(words('carousel_lap'));
          for (const one of foes) waves.push(wave(one, Math.round(each / 2)));
        }
        cast.steps.unshift(anim('carousel', waves));
      } }];
    case 'parasol_parry':
      return [anim('parasol_parry', [], { done: (cast) => {
        scene.graft.parryArmed = { left: team.bounces, power: unit() };
        cast.after.push(words('parasol_parry_after'));
      } })];
    case 'there_back':
      return [anim('there_back', [
        wave(foe, unit()),
        { lazy: (cast, w) => {
          const two = w.foe?.hp > 0 ? w.foe : standing(scene.foes).sort((a, b) => a.hp - b.hp)[0];
          return two ? { foe: two, hits: [{ foe: two, damage: unit(), kind: 'spell' }] } : null;
        } },
      ], { setupWaves: (waves) => {
        // Who the second throw will go to, for the animation (the weakest as things stand).
        const two = standing(scene.foes).sort((a, b) => a.hp - b.hp)[0] ?? foe;
        waves[1].foe = two;
      } })];
    case 'sunshower':
      return [anim('sunshower', [allWave(scene, unit())], { done: (cast) => {
        scene.graft.sunshower = team.turns;
        cast.after.push(words('sunshower_after', { turns: team.turns }));
      } })];
    case 'star_canopy':
      return [anim('star_canopy', [allWave(scene, unit())], { done: (cast) => {
        scene.graft.canopyArmed = true;
        cast.after.push(words('star_canopy_after'));
      } })];
    case 'saw':
      return [{ type: 'saw', foe, strokes: twist?.strokes ?? team.strokes }];
    case 'piggyback':
      return [{ type: 'bar', member: scene.hero, foe, extra: team.extra, look: lookPiggyback, then: (result, cast) => {
        const bram = memberOf(scene, 'bramble');
        let damage = 0;
        for (const slash of result.slashes) damage += (slash.damage ?? 0) * (slash.bram ? barPower(scene, bram) : barPower(scene, scene.hero));
        cast.steps.unshift(anim('piggyback', [wave(foe, Math.round(damage * (team.barScale ?? 1)), { kind: 'fight' })]));
      } }];
    case 'leg_up':
      return [anim('leg_up', [
        wave(foe, unit()),
        { lazy: (cast, w) => {
          if (foe.hp > 0) return null;
          const next = w.foe?.hp > 0 ? w.foe : standing(scene.foes)[0];
          if (!next) return null;
          const left = Math.max(0, cast.lastRaw - cast.lastBefore);
          cast.after.push(words('leg_up_after', { foe: next.name }));
          return { foe: next, hits: [{ foe: next, damage: left + unit(team.bounce), kind: 'spell' }] };
        } },
      ], { setupWaves: (waves) => {
        // The bounce shows only if this hit will knock it out.
        if (foe.hp > waves[0].hits[0].damage) waves.length = 1;
        else waves[1].foe = others()[0] ?? null;
        if (!waves[1]?.foe) waves.length = 1;
      } })];
    case 'slingshot_star':
      return [anim('slingshot_star', [{ ...wave(foe, unit()), after: (cast) => {
        if (foe.hp > 0) {
          scene.graft.marks.set(foe, { bonus: team.mark, turns: team.markTurns });
          cast.after.push(words('slingshot_star_after', { foe: foe.name, turns: team.markTurns }));
        }
      } }])];
    case 'topple': {
      const main = unit();
      const rest = others();
      const waves = [wave(foe, main)];
      if (rest.length) waves.push({ foes: rest, hits: rest.map((one) => ({ foe: one, damage: Math.round(main * team.spill), kind: 'spell' })) });
      return [anim('topple', waves, { done: (cast) => { if (rest.length) cast.after.push(words('topple_after', { foe: foe.name })); } })];
    }
    case 'hide_seek':
      return [anim('hide_seek', [], { done: (cast) => {
        const g = scene.graft;
        g.hide = true;
        g.sneak.set('hero', team.sneak);
        g.sneak.set('bramble', team.sneak);
        scene.hero.offstage = true;
        const bram = memberOf(scene, 'bramble');
        if (bram) bram.offstage = true;
        cast.keepOffstage = true;
        cast.after.push(words('hide_seek_after'));
      } })];
    case 'barrel_through':
      return [anim('barrel_through', standing(scene.foes).sort((a, b) => a.center.x - b.center.x).map((one) => wave(one, unit())), { done: (cast) => {
        scene.flinch = Math.min(MAX_FLINCH, (scene.flinch ?? 0) + team.flinch);
        cast.after.push(words('barrel_through_after'));
      } })];
    case 'back_on_feet':
      return [
        anim('back_on_feet', [], { at: 0.6, act: () => {
          const hero = scene.hero;
          hero.hp = Math.max(1, Math.round(hero.maxHp * team.revive));
          scene.healFx(hero, hero.hp);
          sfx('heal');
        } }),
        { type: 'bar', member: scene.hero, foe, then: (result, cast) => {
          const boost = 1 + (twist?.boost ?? team.boost);
          const damage = Math.round(result.damage * barPower(scene, scene.hero) * boost);
          cast.steps.unshift(anim('back_swing', [wave(foe, damage, { kind: 'fight' })]));
        } },
      ];
    case 'fling': {
      const waves = [wave(foe, unit())];
      const second = twist ? others()[0] : null;
      if (second) waves.push(wave(second, Math.round(unit() / 2)));
      return [anim('fling', waves, { done: (cast) => {
        const g = scene.graft;
        const bram = memberOf(scene, 'bramble');
        const behind = standing(scene.foes).includes(second) ? second : foe.hp > 0 ? foe : standing(scene.foes)[0];
        g.sneak.set('bramble', team.sneak);
        if (behind && bram) {
          g.fling = { foe: behind };
          bram.offstage = true;
          cast.keepOffstage = true;
        }
        cast.after.push(words('fling_after', { foe: (behind ?? foe).name }));
      } })];
    }
    case 'parcel':
      return [anim('parcel', [], { done: (cast) => {
        scene.graft.parcelArmed = { shorter: twist?.shorter ?? 0 };
        cast.after.push(words('parcel_after'));
      } })];
    case 'surprised_bird':
      return [anim('surprised_bird', [], { done: (cast) => {
        scene.graft.bird = { turns: team.turns, birds: twist ? 2 : 1, damage: unit(), dives: [], since: scene.time };
        cast.after.push(words('surprised_bird_after'));
      } })];
    case 'puddle_jump':
      return [anim('puddle_jump', [allWave(scene, unit())], { done: (cast) => {
        for (const one of standing(scene.foes)) scene.graft.soaked.add(one);
        cast.after.push(words('puddle_jump_after'));
      } })];
    case 'lightning_hatchet': {
      const g = scene.graft;
      const soakedHit = (one, damage) => {
        if (!g.soaked.has(one)) return damage;
        g.soaked.delete(one);
        scene.addPopup('SOAKED!', one.center.x, one.pos.y - 22, '#5fb8ff');
        return Math.round(damage * (1 + team.soaked));
      };
      const main = unit();
      const rest = others();
      const waves = [{ foe, hits: [{ foe, damage: main, kind: 'spell', wet: soakedHit }] }];
      const rounds = rest.length ? (twist ? 2 : 1) : 0;
      for (let k = 0; k < rounds; k++) waves.push({ foes: rest, hits: rest.map((one) => ({ foe: one, damage: Math.round(main * team.jump), kind: 'spell', wet: soakedHit })) });
      return [anim('lightning_hatchet', waves)];
    }
    case 'snowball': {
      const grow = twist?.grow ?? team.grow;
      const order = standing(scene.foes).sort((a, b) => a.hp - b.hp);
      // Three rolls at least: with fewer enemies, the last one takes the rest of the roll.
      const rolls = Math.max(3, order.length);
      const waves = [];
      let size = team.team;
      for (let i = 0; i < order.length; i++) {
        let k = size;
        if (i === order.length - 1) for (let r = order.length; r < rolls; r++) k *= grow;
        waves.push(wave(order[i], unit(k)));
        size *= grow;
      }
      return [anim('snowball', waves, { grow })];
    }
    case 'acorn_hail': {
      const stash = acornStash(scene);
      const hits = team.base + stash;
      const waves = [];
      for (let i = 0; i < hits; i++) waves.push(allWave(scene, unit()));
      return [anim('acorn_hail', waves, { done: () => { if (!twist) emptyStash(scene); } })];
    }
    case 'relay': {
      const steps = [];
      ['hero', 'vesper', 'bramble'].forEach((m, i) => {
        const member = memberOf(scene, m);
        steps.push({ type: 'bar', member, foe, relay: i, extra: m === 'bramble' ? twist?.extra ?? 0 : 0, look: lookRelay, then: (result, cast) => {
          const target = foe.hp > 0 ? foe : standing(scene.foes)[0];
          if (!target) {
            cast.steps.length = 0;
            return;
          }
          const damage = Math.round(result.damage * barPower(scene, member) * (team.barScale ?? 1) * team.step ** i);
          landWave(scene, cast, { foe: target, hits: [{ foe: target, damage, kind: 'fight' }] });
          relayHit(scene, member, target);
        } });
      });
      return steps;
    }
    case 'ring_out':
      return [anim('ring_out', [allWave(scene, unit())], { done: (cast) => {
        const boss = standing(scene.foes).some((one) => one.data.boss);
        scene.flinch = Math.min(MAX_FLINCH, (scene.flinch ?? 0) + (boss ? team.bossFlinch : team.flinch));
        cast.after.push(words('ring_out_after'));
      } })];
    case 'three_as_one':
      return [anim('three_as_one', [allWave(scene, unit())], { done: (cast) => {
        scene.flinch = Math.min(MAX_FLINCH, (scene.flinch ?? 0) + team.flinch);
        cast.after.push(words('three_as_one_after'));
      } })];
    case 'pyramid':
      return [anim('pyramid', [
        wave(foe, unit()),
        { lazy: (cast) => {
          if (!twist || foe.hp > 0) return null;
          const rest = standing(scene.foes);
          const left = Math.max(0, cast.lastRaw - cast.lastBefore);
          if (!rest.length || !left) return null;
          cast.after.push(words('pyramid_after'));
          return { foes: rest, hits: rest.map((one) => ({ foe: one, damage: left, kind: 'spell' })) };
        } },
      ], { setupWaves: (waves) => {
        if (!twist || foe.hp > waves[0].hits[0].damage || !others().length) waves.length = 1;
        else waves[1].foes = others();
      } })];
    // ---- Ves's own (draft, 8 Dec 2026) ----
    case 'blown_away':
      return [{ type: 'gust', foe }];
    case 'dropping_in':
      return [anim('dropping_in', [{ ...wave(foe, unit()), after: (cast) => {
        if (foe.hp > 0) return;
        // Knocked out: the umbrella drifts back down, and some of the SP with it.
        const back = Math.round(team.sp * team.refund);
        scene.gainSp(back);
        const ves = memberOf(scene, 'vesper');
        const at = ves ? scene.memberFeet(ves) : foe.center;
        scene.addPopup(`+${back}% SP`, at.x, at.y - 56, hud.COLORS.sp);
        cast.after.push(words('dropping_in_after', { sp: back }));
      } }])];
    case 'good_airing':
      return [anim('good_airing', [allWave(scene, unit())], { at: 1.55, act: () => {
        // The breeze back: a top-up for everyone standing (nobody down is picked up by it).
        for (const member of scene.party) {
          if (member.hp <= 0) continue;
          const healed = scene.healMember(member, Math.round(member.maxHp * team.heal));
          scene.healFx(member, healed);
        }
        sfx('heal');
      }, done: (cast) => cast.after.push(words('good_airing_after')) })];
    case 'huddle':
      return [anim('huddle', [], { done: (cast) => {
        scene.graft.huddle = team.turns;
        cast.after.push(words('huddle_after', { turns: team.turns }));
      } })];
    default:
      return [];
  }
}

// SQUIRREL AWAY's acorns (chunk C keeps them in scene.c7.stash, src/battle/spells7.js).
function acornStash(scene) {
  return Math.max(0, Math.min(6, Number(scene.c7?.stash ?? 0) || 0));
}
function emptyStash(scene) {
  if (scene.c7 && 'stash' in scene.c7) scene.c7.stash = 0;
}

// ---------------------------------------------------------------- running the steps

function nextStep(scene) {
  const cast = scene.graft.cast;
  const step = cast.steps.shift();
  if (!step) {
    finish(scene);
    return;
  }
  cast.step = step;
  switch (step.type) {
    case 'anim':
      startAnim(scene, step);
      break;
    case 'bar':
      startBar(scene, step);
      break;
    case 'count':
      cast.count = { pressed: null, said: 0 };
      scene.setPhase('teamCount');
      break;
    case 'gust':
      cast.gust = { pressed: null, strength: 0 };
      cast.panel = words('blown_away');
      scene.setPhase('teamGust');
      break;
    case 'saw':
      cast.saw = { stroke: 0, t: 0, side: 1, shift: 0, total: 0, max: step.strokes, done: false, endAt: null };
      // (8 Dec 2026) The real two step aside at once; drawSaw draws them walking out and sawing.
      for (const member of [scene.hero, memberOf(scene, 'bramble')]) if (member) member.offstage = true;
      cast.panel = words('saw');
      scene.setPhase('teamSaw');
      break;
    default:
      nextStep(scene);
  }
}

function startAnim(scene, step) {
  const cast = scene.graft.cast;
  const anim = fx.ANIMS[step.name];
  // Waves that are only known when they land are left as they are; the rest have a foe (or foes) to aim at.
  const waves = step.waves.map((w) => (w.lazy ? { ...w } : w));
  step.setupWaves?.(waves);
  const A = {
    scene, cast: { ...cast, grow: step.grow }, foe: cast.foe, foes: standing(scene.foes), waves,
    home: Object.fromEntries(['hero', 'vesper', 'bramble'].map((id) => [id, memberOf(scene, id) ? scene.memberFeet(memberOf(scene, id)) : { x: 60, y: 130 }])),
    m: { hero: scene.hero, vesper: memberOf(scene, 'vesper'), bramble: memberOf(scene, 'bramble') },
  };
  anim.setup?.(A);
  A.length = typeof anim.length === 'function' ? anim.length(A) : anim.length;
  const beats = typeof anim.beats === 'function' ? anim.beats(A) : anim.beats ?? [];
  cast.anim = anim;
  cast.A = A;
  cast.animT = 0;
  cast.animStep = step;
  cast.beats = beats;
  cast.landed = 0;
  cast.fired = new Set();
  cast.waves = waves;
  for (const id of anim.uses ?? []) {
    const member = memberOf(scene, id);
    if (member) member.offstage = true;
  }
  scene.setPhase('teamAnim');
}

function updateAnim(scene, dt) {
  const cast = scene.graft.cast;
  const { anim, A, animStep: step } = cast;
  cast.animT += dt;
  const t = cast.animT;
  (anim.events ?? []).forEach(([at, fn], i) => {
    if (t >= at && !cast.fired.has(i)) {
      cast.fired.add(i);
      fn(A);
    }
  });
  if (step.act && t >= step.at && !cast.fired.has('act')) {
    cast.fired.add('act');
    step.act();
  }
  // Each wave lands on its beat (any beyond the beats come a moment after the last).
  while (cast.landed < cast.waves.length) {
    const i = cast.landed;
    const at = cast.beats[i] ?? (cast.beats[cast.beats.length - 1] ?? A.length * 0.6) + 0.18 * (i - cast.beats.length + 1);
    if (t < at) break;
    cast.landed++;
    let w = cast.waves[i];
    if (w.lazy) {
      w = w.lazy(cast, w);
      if (!w) continue;
      cast.waves[i] = w;
    }
    landWave(scene, cast, w);
    anim.onBeat?.(A, i);
  }
  if (t >= A.length) {
    for (const id of anim.uses ?? []) {
      const member = memberOf(scene, id);
      if (member) member.offstage = false;
    }
    step.done?.(cast);
    cast.anim = null;
    nextStep(scene);
  }
}

// Lands one wave of hits. Remembers the last hit's raw damage and the HP it found, for overflow (Leg Up, Pyramid).
function landWave(scene, cast, w) {
  for (const hit of w.hits ?? []) {
    if (hit.foe.state !== 'active' || hit.foe.hp <= 0) continue;
    const damage = hit.wet ? hit.wet(hit.foe, hit.damage) : hit.damage;
    cast.lastBefore = hit.foe.hp;
    cast.lastRaw = damage;
    land(scene, hit.foe, damage, hit.kind ?? 'spell', { ignoreGuard: hit.ignoreGuard });
  }
  w.after?.(cast);
}

// One hit on an enemy, as battleScene's resolveStrike and strikeAll land them, without moving the turn on.
export function land(scene, foe, damage, kind = 'spell', { ignoreGuard = false, quiet = false } = {}) {
  if (!foe || foe.state !== 'active' || foe.hp <= 0) return 0;
  // Through its guard (Umbrella Vault): what the guard would take is put back first.
  const guard = foe.data?.guard;
  if (ignoreGuard && guard) {
    const share = guard[kind] ?? guard.spell ?? 1;
    if (share > 0 && share < 1) damage = Math.round(damage / share);
  }
  if (scene.tideSwap) damage = Math.round(damage * scene.tideSwap.attack);
  const dealt = scene.resist(foe, Math.max(1, Math.round(damage)), kind, { team: true });
  const hpBefore = foe.hp;
  foe.hp = Math.max(0, foe.hp - dealt);
  scene.hook('foeHit', { foe, damage: dealt, kind: 'team', striker: scene.actor ?? scene.hero, hpBefore, all: false });
  scene.hopOffIfLow(foe);
  scene.addPopup(dealt ? `${dealt}` : 'MISS', foe.center.x, foe.pos.y - 4, hud.COLORS.danger);
  if (dealt) {
    foe.flash = FLASH;
    foe.hitSince = true;
    const lost = scene.bossPhase(foe)?.hitCalm;
    if (lost && foe.calm > 0) {
      foe.calm = Math.max(0, foe.calm + lost);
      scene.addPopup('MERCY ' + lost, foe.center.x, foe.pos.y + 14, hud.COLORS.calm);
    }
  }
  if (!quiet) {
    sfx('hit');
    scene.shake = Math.max(scene.shake ?? 0, SHAKE);
  }
  return dealt;
}

// All done: the words, then anyone who fell leaves, then the turn goes on.
function finish(scene) {
  const g = scene.graft;
  const cast = g.cast;
  if (!cast.keepOffstage) for (const member of cast.members) if (member) member.offstage = false;
  g.cast = null;
  scene.strike = null;
  const goOn = () => {
    const smoke = scene.smokeLine;
    scene.smokeLine = null;
    if (smoke) scene.showMessage(smoke, 'taunt');
    else scene.setPhase('taunt');
  };
  const leave = () => {
    const fallen = scene.activeFoes().find((foe) => foe.hp <= 0);
    if (fallen) scene.foeLeaves(fallen, 'defeated', goOn);
    else goOn();
  };
  const said = cast.after.filter(Boolean);
  if (said.length) scene.showMessage(said.join('\n'), leave);
  else leave();
}

// ---------------------------------------------------------------- FIGHT bars

function startBar(scene, step) {
  const cast = scene.graft.cast;
  const member = step.member;
  const foe = step.foe.hp > 0 ? step.foe : standing(scene.foes)[0];
  if (!foe) {
    nextStep(scene);
    return;
  }
  const base = member.ally
    ? { extraSlashes: scene.allySlashes(member) + (step.extra ?? 0), color: member.color, slashColor: SLASH_COLORS[member.id] ?? member.color }
    : { extraSlashes: skillBonus('strikeSlashes') + (step.extra ?? 0), toleranceScale: 1 + skillBonus('strikeTolerance'), color: scene.hero.color };
  const options = scene.adjust('strikeBar', base, { striker: member, foe });
  const bar = new StrikeBar(foe.center.x * S, foe.center.y * S, options);
  bar.adjustSlash = (damage, info) => scene.adjust('slash', damage, { ...info, striker: member, foe });
  // Piggyback: three of the slashes are Bramble's (in his orange), spread among the hero's.
  if (cast.id === 'piggyback') {
    const n = bar.slashes.length;
    const picks = [1, 3, 5].map((k) => Math.min(n - 1, Math.round((k / 6) * (n - 1)) + (k === 5 ? 0 : 0)));
    for (const i of new Set(picks)) bar.slashes[i].bram = true;
    bar.drawSlash = (ctx, slash) => {
      const keep = bar.slashColor;
      if (slash.bram) bar.slashColor = SLASH_COLORS.bramble;
      StrikeBar.prototype.drawSlash.call(bar, ctx, slash);
      bar.slashColor = keep;
    };
  }
  cast.bar = { step, bar, member, foe, seen: 0, look: step.look ?? null, relay: step.relay };
  if (step.relay !== undefined) cast.panel = words(step.relay === 0 ? 'relay' : `relay_tag_${member.id}`);
  scene.strike = bar;
  scene.target = foe;
  scene.setPhase('teamBar');
}

function updateBar(scene, dt, input) {
  const cast = scene.graft.cast;
  const run = cast.bar;
  // Done: a beat to see the last slash, then on.
  if (run.done) {
    run.bar.update(dt, { wasPressed: () => false, isDown: () => false });
    if (scene.phaseTime >= run.nextAt) nextStep(scene);
    return;
  }
  const result = run.bar.update(dt, input);
  // Each slash as it's hit or missed: the swing (Bramble's own, for his slashes on Piggyback).
  for (let i = run.seen; i < run.bar.slashes.length; i++) {
    const slash = run.bar.slashes[i];
    if (slash.state === 'sliding') break;
    run.seen = i + 1;
    const who = slash.bram ? memberOf(scene, 'bramble') : run.member;
    if (slash.state === 'hit') scene.moves.start(scene, who, 'swing', { n: i, perfect: slash.closeness > 0.85 });
    else scene.moves.start(scene, who, 'whiff', { n: i });
  }
  if (!result) return;
  run.done = true;
  run.nextAt = scene.phaseTime + 0.4;
  run.step.then(result, cast);
}

// One relay leg landing: the runner's finishing swing, a slash in their colour.
function relayHit(scene, member, foe) {
  scene.striker = member;
  scene.moves.start(scene, member, 'finish', { seed: Math.floor(Math.random() * 1e6) });
  scene.fx.add('slash', { ...foe.center, colors: ['#ffffff', SLASH_COLORS[member.id] ?? '#4fe3d0'] });
  scene.bits.ring(foe.center.x, foe.center.y, { speed: 120, color: SLASH_COLORS[member.id] ?? '#4fe3d0' });
  sfx('slash');
}

// ---- what the stage shows during a bar ----

// Carousel: she's already spinning, the umbrella open, the hero beside her ready.
function lookCarousel(ctx, scene, cast) {
  const ves = memberOf(scene, 'vesper');
  if (!ves) return;
  ves.offstage = true;
  const at = scene.memberFeet(ves);
  fx.body(ctx, scene, ves, at.x, at.y, { flip: Math.sin(scene.time * 20) < 0, pose: fx.P.hold(scene, ves, -0.15, -0.2, { kind: 'umbrellaOpen' }) });
  void cast;
}

// Piggyback: Bramble up on the hero's shoulders while the bar runs.
function lookPiggyback(ctx, scene, cast) {
  const bram = memberOf(scene, 'bramble');
  const hero = scene.hero;
  if (!bram) return;
  hero.offstage = true;
  bram.offstage = true;
  const at = scene.memberFeet(hero);
  fx.body(ctx, scene, hero, at.x, at.y);
  fx.body(ctx, scene, bram, at.x - 2, at.y - hero.sprite.height * 2 + 10);
  void cast;
}

// Relay: whoever's running stands out in front; the others wait their turn.
function lookRelay(ctx, scene, cast) {
  const run = cast.bar;
  const member = run.member;
  member.offstage = true;
  const home = scene.memberFeet(member);
  const k = Math.min(1, scene.phaseTime / 0.3);
  const ease = 1 - (1 - k) ** 3;
  const out = { x: home.x + 34 * ease, y: home.y - (member.ally ? 6 * ease : 0) };
  // The one before goes back to their place.
  const prev = run.relay > 0 ? memberOf(scene, ['hero', 'vesper', 'bramble'][run.relay - 1]) : null;
  if (prev) {
    const ph = scene.memberFeet(prev);
    const p = Math.min(1, scene.phaseTime / 0.3);
    prev.offstage = p < 1;
    if (p < 1) fx.body(ctx, scene, prev, ph.x + 34 * (1 - p), ph.y - (prev.ally ? 6 * (1 - p) : 0));
  }
  fx.body(ctx, scene, member, out.x, out.y);
  // A tag: a ring in their colour as they take over.
  if (run.relay > 0 && scene.phaseTime < 0.3) {
    ctx.strokeStyle = SLASH_COLORS[member.id] ?? '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(out.x, out.y - 20, 6 + scene.phaseTime * 60, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// ---------------------------------------------------------------- On Three

function updateCount(scene, input) {
  const cast = scene.graft.cast;
  const c = cast.count;
  const t = scene.phaseTime;
  while (c.said < COUNT_AT.length && t >= COUNT_AT[c.said]) {
    c.said++;
    sfx(c.said < 3 ? 'click' : 'ping');
    const ves = memberOf(scene, 'vesper');
    if (ves) {
      const at = scene.memberFeet(ves);
      scene.bits.ring(at.x, at.y - 30, { speed: 60, color: '#b48cff', life: 0.35 });
    }
  }
  if (c.pressed === null && input.wasPressed('confirm')) {
    c.pressed = t;
    c.result = judgeCount(t);
    sfx(c.result === 'perfect' ? 'starGet' : c.result === 'close' ? 'select' : 'error');
  }
  if (c.pressed === null && t > COUNT_AT[2] + CLOSE_WINDOW + 0.25) {
    c.pressed = t;
    c.result = 'late';
  }
  // Her word on it, a moment, then the strike.
  if (c.pressed !== null && t >= c.pressed + 0.6 && !c.started) {
    c.started = true;
    const team = cast.team;
    const mult = c.result === 'perfect' ? team.count.perfect : c.result === 'close' ? team.count.close : team.count.off;
    const damage = teamUnit(scene, 'on_three', mult);
    const waves = [wave(cast.foe, damage)];
    if (c.result === 'perfect' && cast.twist) waves.push(wave(cast.foe, Math.round(damage / 2)));
    cast.panel = countLine(c.result);
    if (c.result === 'perfect' && cast.twist) cast.panel += `\n${words('count_four')}`;
    cast.steps.unshift({ type: 'anim', name: 'on_three', waves });
    nextStep(scene);
  }
}

function judgeCount(t) {
  const off = t - COUNT_AT[2];
  if (Math.abs(off) <= PERFECT_WINDOW) return 'perfect';
  if (Math.abs(off) <= CLOSE_WINDOW) return 'close';
  return off < 0 ? 'early' : 'late';
}

function countLine(result) {
  return words({ perfect: 'count_perfect', close: 'count_close', early: 'count_early', late: 'count_late' }[result]);
}

// ---------------------------------------------------------------- Blown Away (draft, 8 Dec 2026)

// The gauge swells and sags; Z lets the hero go on whatever the wind is doing. Her word on it, a moment, then he flies.
function updateGust(scene, input) {
  const cast = scene.graft.cast;
  const g = cast.gust;
  const t = scene.phaseTime;
  const team = cast.team.gust;
  if (g.pressed === null && (input.wasPressed('confirm') || t >= GUST_END)) {
    g.pressed = t;
    g.strength = gustAt(t);
    g.result = g.strength >= team.gale ? 'gale' : g.strength >= 0.55 ? 'good' : 'weak';
    sfx(g.result === 'gale' ? 'starGet' : g.result === 'good' ? 'select' : 'error');
    cast.panel = words(`gust_${g.result}`);
  }
  if (g.pressed !== null && t >= g.pressed + 0.55 && !g.started) {
    g.started = true;
    const s = g.strength;
    const damage = teamUnit(scene, 'blown_away', team.low + (team.full - team.low) * s * s);
    const waves = [wave(cast.foe, damage)];
    const next = standing(scene.foes).find((other) => other !== cast.foe);
    if (g.result === 'gale' && next) waves.push(wave(next, Math.round(damage * team.carry)));
    cast.steps.unshift({ type: 'anim', name: 'blown_away', waves });
    nextStep(scene);
  }
}

// The gauge in the panel: how hard the wind's blowing, the full-gale line, and the word once he's gone.
function drawGust(ctx, scene, cast) {
  const g = cast?.gust;
  if (!g) return;
  const t = scene.phaseTime;
  const level = g.pressed === null ? gustAt(t) : g.strength;
  const x = 40;
  const y = 408;
  const w = 470;
  const h = 22;
  ctx.fillStyle = '#1a1430';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = level >= cast.team.gust.gale ? hud.COLORS.yellow : '#b48cff';
  ctx.fillRect(x + 2, y + 2, Math.round((w - 4) * level), h - 4);
  // Streaks blowing along inside it.
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 6; i++) {
    const sx = x + 2 + (((t * 260 * (0.6 + level)) + i * 83) % Math.max(1, (w - 4) * level));
    ctx.fillRect(Math.round(sx), y + 5 + (i % 3) * 5, 12, 2);
  }
  const gx = x + 2 + Math.round((w - 4) * cast.team.gust.gale);
  ctx.fillStyle = hud.COLORS.yellow;
  ctx.fillRect(gx, y - 4, 2, h + 8);
  ctx.strokeStyle = hud.COLORS.dim;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  if (g.pressed === null) drawText(ctx, 'Z at full gale', 560, 412, { size: 16, color: hud.COLORS.dim, align: 'center' });
  else {
    const label = { gale: 'FULL GALE', good: 'BREEZY', weak: 'A DRAUGHT' }[g.result];
    drawText(ctx, label, 560, 410, { size: 20, color: g.result === 'gale' ? hud.COLORS.yellow : g.result === 'good' ? hud.COLORS.teal : hud.COLORS.dim, align: 'center' });
  }
  drawText(ctx, cast.panel, 24, 452, { size: 18, color: hud.COLORS.description });
}

// ---------------------------------------------------------------- the saw

function updateSaw(scene, dt, input) {
  const cast = scene.graft.cast;
  const s = cast.saw;
  const team = cast.team;
  const t = scene.phaseTime;
  // They walk out to it first.
  if (t < SAW_WALK + 0.25) {
    s.shift = 0;
    return;
  }
  if (s.done) {
    if (t >= s.endAt) {
      const strokes = s.stroke;
      const waves = strokes ? [wave(cast.foe, Math.round(s.total))] : [];
      cast.panel = strokes ? words('saw_after', { strokes }) : words('saw_miss');
      cast.steps.unshift({ type: 'anim', name: 'saw_finish', waves });
      nextStep(scene);
    }
    return;
  }
  const length = Math.max(STROKE_FASTEST, STROKE_SECONDS - s.stroke * 0.025);
  s.t += dt;
  // The saw slides smoothly from one end to the other.
  const p = Math.min(1, s.t / length);
  const eased = (1 - Math.cos(p * Math.PI)) / 2;
  s.shift = s.side > 0 ? 1 - 2 * eased : -1 + 2 * eased;
  const end = () => {
    s.done = true;
    s.endAt = t + 0.35;
  };
  if (input.wasPressed('confirm')) {
    if (Math.abs(s.t - length) <= STROKE_WINDOW) {
      s.stroke++;
      const build = s.stroke > 4 ? 1 + team.build * (s.stroke - 4) : 1;
      s.total += teamUnit(scene, 'saw', team.team * build);
      s.flash = scene.time;
      fx.sawdust(scene, cast.foe, -s.side);
      sfx(s.stroke % 2 ? 'chop' : 'woodHammer');
      cast.foe.flash = 0.06;
      s.side = -s.side;
      s.t = 0;
      if (s.stroke >= s.max) end();
    } else {
      sfx('error');
      end();
    }
    return;
  }
  if (s.t > length + STROKE_WINDOW) {
    sfx('error');
    end();
  }
}

// ---------------------------------------------------------------- the panel

export function drawPanel(ctx, scene, phase) {
  const g = scene.graft;
  const cast = g?.cast;
  switch (phase) {
    case 'team':
      drawList(ctx, scene);
      break;
    case 'teamCard':
      break;
    case 'teamAnim':
      if (cast?.panel) hud.drawTextBox(ctx, cast.panel);
      break;
    case 'teamBar':
      if (cast?.bar) {
        cast.bar.bar.drawBar(ctx);
        // Whose bar it is.
        const member = cast.bar.member;
        drawText(ctx, member.name, 84, 414, { size: 24, color: SLASH_COLORS[member.id] ?? hud.COLORS.teal, align: 'center' });
        if (cast.id === 'piggyback') drawText(ctx, '+ BRAMBLE', 84, 436, { size: 16, color: SLASH_COLORS.bramble, align: 'center' });
      }
      break;
    case 'teamCount':
      drawCount(ctx, scene, cast);
      break;
    case 'teamSaw':
      drawSawTrack(ctx, scene, cast);
      break;
    case 'teamGust':
      drawGust(ctx, scene, cast);
      break;
  }
}

// Where command button i of n is (as hud.js lays them out).
function buttonBox(i, n) {
  const room = 6 * 62 + 5 * 5;
  const gap = n <= 6 ? 5 : 3;
  const w = n <= 6 ? 62 : Math.floor((room - (n - 1) * gap) / n);
  return { x: 226 + i * (w + gap), w };
}

// The list: crest, the name in gold, the partners' heads, the SP; the chosen one's line under it.
function drawList(ctx, scene) {
  const g = scene.graft;
  const list = listFor(scene, scene.actor);
  const cursor = Math.min(g.cursor, list.length - 1);
  const shown = 2;
  const rows = Math.ceil(list.length / 2);
  const firstRow = Math.max(0, Math.min(Math.floor(cursor / 2) - Math.floor((shown - 1) / 2), rows - shown));
  list.slice(firstRow * 2, (firstRow + shown) * 2).forEach((id, n) => {
    const i = firstRow * 2 + n;
    const team = TEAM_UPS[id];
    const ok = !teamProblem(scene, id);
    const x = 24 + 36 + (i % 2) * 300;
    const y = 396 + (Math.floor(i / 2) - firstRow) * 30;
    if (i === cursor) ctx.drawImage(soulSprite(), x - 28, y + 4);
    const crest = fx.crestSprite(team.members, { dim: !ok });
    ctx.drawImage(crest, x, y + 2, 22, 22);
    const note = `${team.sp}%`;
    const noteW = textWidth(ctx, note, 20) + 8;
    const heads = team.members.filter((m) => m !== idOf(scene, scene.actor));
    const headsW = heads.length * 20;
    const room = 258 - 28 - noteW - headsW;
    let size = 26;
    while (size > 16 && textWidth(ctx, team.name, size) > room) size--;
    drawText(ctx, team.name, x + 28, y + (26 - size), { size, color: ok ? fx.GRAFT_GOLD : hud.COLORS.dim });
    let hx = x + 32 + textWidth(ctx, team.name, size);
    for (const m of heads) {
      const member = memberOf(scene, m);
      if (!member) continue;
      ctx.save();
      ctx.globalAlpha = ok ? 1 : 0.45;
      ctx.drawImage(member.sprite, 0, 0, member.sprite.width, 9, hx, y + 6, member.sprite.width * 1.4, 9 * 1.4);
      ctx.restore();
      hx += member.sprite.width * 1.4 + 4;
    }
    drawText(ctx, note, hx + 4, y + 4, { size: 20, color: ok ? hud.COLORS.sp : hud.COLORS.dim });
  });
  if (firstRow > 0) drawText(ctx, '▲', 24 + 596 - 14, 396 - 4, { size: 18, color: hud.COLORS.dim });
  if (firstRow + shown < rows) drawText(ctx, '▼', 24 + 596 - 14, 396 + shown * 30 - 26, { size: 18, color: hud.COLORS.dim });
  const id = list[cursor];
  if (!id) return;
  const problem = teamProblem(scene, id);
  const text = problem ?? describe(scene, id);
  const roomW = 596 - 16;
  let size = 20;
  while (size > 14 && textWidth(ctx, text, size) > roomW) size--;
  const lines = textWidth(ctx, text, size) > roomW ? wrapLines(ctx, text, roomW, 13).slice(0, 2) : [text];
  const lineSize = lines.length > 1 ? 13 : size;
  drawText(ctx, lines.join('\n'), 24 + 8, 396 + shown * 30 + 2, { size: lineSize, lineHeight: lineSize + 1, color: problem ? hud.COLORS.danger : hud.COLORS.description });
}

// A team-up's line under the list, with its numbers as things stand.
export function describe(scene, id) {
  const team = TEAM_UPS[id];
  const twist = twistOf(id);
  const values = { damage: teamUnit(scene, id), strokes: twist?.strokes ?? team.strokes ?? 0 };
  if (id === 'on_three') values.damage = teamUnit(scene, id, team.count.perfect);
  if (id === 'blown_away') values.damage = teamUnit(scene, id, team.gust.full);
  if (id === 'good_airing') values.heal = Math.round(team.heal * 100);
  if (id === 'snowball') values.damage = teamUnit(scene, id, team.team);
  if (id === 'acorn_hail') values.hits = team.base + acornStash(scene);
  return words(`${id}_menu`, values);
}

// Ves's count: the words as she says them, and a ring closing in on "three".
function drawCount(ctx, scene, cast) {
  const c = cast?.count;
  if (!c) return;
  const t = scene.phaseTime;
  const labels = ['count_one', 'count_two', 'count_three'].map((key) => words(key));
  labels.forEach((label, i) => {
    if (c.said <= i) return;
    const age = t - COUNT_AT[i];
    const pop = 1 + Math.max(0, 0.3 - age) * 1.2;
    drawText(ctx, label, 120 + i * 150, 404 - (pop - 1) * 10, { size: Math.round(34 * pop), color: i === 2 ? hud.COLORS.yellow : '#b48cff', align: 'center' });
  });
  // The ring: it shrinks onto the mark at exactly three.
  const cx = 560;
  const cy = 424;
  ctx.strokeStyle = hud.COLORS.yellow;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.stroke();
  if (c.pressed === null) {
    const r = 10 + Math.max(0, COUNT_AT[2] - t) * 40;
    ctx.strokeStyle = '#b48cff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    drawText(ctx, 'Z on three', cx, 448, { size: 16, color: hud.COLORS.dim, align: 'center' });
  } else {
    const result = { perfect: 'PERFECT', close: 'GOOD', early: 'EARLY', late: 'LATE' }[c.result];
    drawText(ctx, result, cx, 446, { size: 20, color: c.result === 'perfect' ? hud.COLORS.yellow : c.result === 'close' ? hud.COLORS.teal : hud.COLORS.dim, align: 'center' });
    if (t > c.pressed + 0.15) drawText(ctx, countLine(c.result), 24, 452, { size: 18, color: hud.COLORS.description });
  }
}

// The saw's track: the two ends (the hero's, Bramble's), the handle sliding between, the count.
function drawSawTrack(ctx, scene, cast) {
  const s = cast?.saw;
  if (!s) return;
  const x0 = 150;
  const x1 = 490;
  const y = 404;
  const h = 44;
  ctx.fillStyle = '#000';
  ctx.fillRect(x0, y, x1 - x0, h);
  // The ends: where to press.
  const zone = 34;
  ctx.globalAlpha = 0.25 + 0.1 * Math.sin(scene.time * 8);
  ctx.fillStyle = scene.hero.color;
  ctx.fillRect(x0, y, zone, h);
  ctx.fillStyle = SLASH_COLORS.bramble;
  ctx.fillRect(x1 - zone, y, zone, h);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = fx.GRAFT_GOLD;
  ctx.lineWidth = 3;
  ctx.strokeRect(x0 + 1.5, y + 1.5, x1 - x0 - 3, h - 3);
  // Teeth along the bottom.
  ctx.fillStyle = '#3b335e';
  for (let x = x0 + 8; x < x1 - 8; x += 12) ctx.fillRect(x, y + h - 10, 6, 4);
  // The handle: at the hero's end when shift is 1.
  const hx = x0 + zone / 2 + (1 - (s.shift + 1) / 2) * (x1 - x0 - zone);
  const lit = scene.time - (s.flash ?? -9) < 0.15;
  ctx.fillStyle = lit ? '#ffffff' : '#a8743e';
  ctx.fillRect(Math.round(hx - 5), y + 6, 10, h - 12);
  ctx.fillStyle = '#6a4422';
  ctx.fillRect(Math.round(hx + 2), y + 6, 3, h - 12);
  drawText(ctx, 'HERO', 84, 408, { size: 20, color: scene.hero.color, align: 'center' });
  drawText(ctx, 'BRAMBLE', 556, 408, { size: 20, color: SLASH_COLORS.bramble, align: 'center' });
  drawText(ctx, `${s.stroke}/${s.max}`, 320, 378, { size: 22, color: fx.GRAFT_GOLD, align: 'center' });
  if (scene.phaseTime < SAW_WALK + 0.6) drawText(ctx, 'Z at each end', 320, 452, { size: 16, color: hud.COLORS.dim, align: 'center' });
}

// ---------------------------------------------------------------- the bird

function drawBirds(ctx, scene, bird, t) {
  const leaving = bird.leaving ? Math.min(1, (scene.time - bird.leaving) / 1.2) : 0;
  for (let k = 0; k < bird.birds; k++) {
    const a = t * 1.3 + k * Math.PI;
    let x = 236 + Math.cos(a) * 54;
    let y = 22 + Math.sin(a * 2) * 6 - leaving * 60;
    const dive = bird.dives.filter((d) => d.k === k).find((d) => scene.time >= d.at && scene.time - d.at < 0.6);
    if (dive) {
      const p = (scene.time - dive.at) / 0.6;
      const peak = p < 0.5 ? p * 2 : (1 - p) * 2;
      x = x + (dive.foe.center.x - x) * peak;
      y = y + (dive.foe.pos.y + 6 - y) * peak;
      if (p > 0.45 && p < 0.55 && !dive.hit) {
        dive.hit = true;
        scene.bits.scatter(dive.foe.center.x, dive.foe.pos.y + 6, 6, ['#7a5a3a', '#e8dcc0'], { speed: 60 });
        sfx('squeak');
      }
    }
    fx.drawBird(ctx, x, y, t + k, Boolean(dive) && (scene.time - dive.at) < 0.3);
  }
  bird.dives = bird.dives.filter((d) => scene.time - d.at < 0.7);
}

// ---------------------------------------------------------------- helpers

// Who isn't where the enemies can reach this coming turn.
function awayIds(scene) {
  const g = scene.graft;
  const away = new Set();
  if (g?.hide) {
    away.add('hero');
    away.add('bramble');
  }
  if (g?.fling) away.add('bramble');
  // Never everyone: if nobody's left to aim at, nobody's away.
  if (away.size && !scene.party.some((member) => member.hp > 0 && !away.has(idOf(scene, member)))) return new Set();
  return away;
}

// Where the little umbrella is, circling the shadow (world space).
function parryAt(scene) {
  const a = scene.time * 4.2;
  return { x: scene.soul.x + Math.cos(a) * 11, y: scene.soul.y + Math.sin(a) * 11 };
}
