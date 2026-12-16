// Ves's weathers (draft, 6 Dec 2026; chunk C): rain, snow, storm and the Sunshower, one at a time over the battle.
// Plan: notes/docs/skills-ch7-wave2.md, "Weathers".
// Hooks battleScene.js calls (draft, 6 Dec 2026). The whole list, with each one's arguments, is in
// notes/docs/skills-ch7-wave2.md, "Chunk 0 done". Export a function with a hook's name to use it:
//   a notify hook is called as  name(scene, info)
//   an adjust hook is called as name(scene, value, info) and returns the new value (or undefined to keep it).
// Keep state on the scene (scene.<something>), set up in battleStart. Nothing here may change how a fight plays
// until a learned skill (or a cast) asks for it.
//
// scene.weather is { kind, turns } or null: one at a time, a new one in place of the old, for WEATHER_TURNS enemy
// turns (Weather Hand, `weatherTurns`, adds to it). What each does:
//   rain       her lightning (LIGHTNING below) lands RAIN_EDGE harder, and no burn catches on the party
//   snow       every enemy bullet SNOW_SPEED as fast
//   storm      after each enemy turn, lightning hits a random enemy (Called Shot, `stormAim`: the one with most HP)
//              for STORM_SHARE of her best
//   sunshower  (the team-up's, chunk A: setWeather(scene, 'sunshower')) rain, and the hero's spells SUN_EDGE harder
// BREAK IN THE WEATHER ends it early: every enemy takes BREAK_SHARE of her best for each turn it had left.
// A soaked enemy (CLOUDBURST, `foe.soaked`: enemy turns left) takes her lightning as if it were raining on it.
// Weather Permitting (`openingWeather`): outdoors, a fight starts with one already up (rain, snow, storm in turn).

import { sfx } from '../audio/music.js';
import * as hud from './hud.js';
import { rand, bolt } from './spellEffects7.js';

export const WEATHER_TURNS = 3;
export const RAIN_EDGE = 0.3;
export const SNOW_SPEED = 0.9;
export const STORM_SHARE = 0.5;
export const SUN_EDGE = 0.2;
export const BREAK_SHARE = 0.5;
// Her lightning, by the label on the button (and the thunder egg's).
export const LIGHTNING = new Set(['THUNDERCLAP', 'SHEET LIGHTNING', 'FORKED LIGHTNING', 'DRY LIGHTNING', 'SUPERCELL', 'THUNDER EGG', 'CLOUDBURST']);
const NAMES = { rain: 'Rain', snow: 'Snow', storm: 'A storm', sunshower: 'A sunshower' };
const SAYS = {
  rain: 'It\'s raining. Her lightning hits harder, and nothing burns on the party.',
  snow: 'It\'s snowing. Every bullet comes a little slower.',
  storm: 'A storm. After each enemy turn, lightning strikes one of them.',
  sunshower: 'A sunshower: rain, and sun on your spells.',
};
// Fights indoors get no opening weather (a guess by area name; draft).
const INDOOR = /cave|drain|keep|hall|crypt|mine|cellar|inside|indoor|tower|dojo|temple|house|inn|shop|forge|hold|vault|tunnel|burrow|grotto|deep/i;
let opening = 0;

const ves = (scene) => scene.party?.find((member) => member.id === 'vesper') ?? null;

// Puts up a weather (or `null` to clear it); `turns` enemy turns, Weather Hand's extra added when Ves has it.
export function setWeather(scene, kind, turns = WEATHER_TURNS) {
  if (!kind) {
    scene.weather = null;
    return null;
  }
  const v = ves(scene);
  const extra = v ? Math.max(0, scene.allyBonus(v, 'weatherTurns')) : 0;
  scene.weather = { kind, turns: turns + extra, at: scene.time ?? 0 };
  return scene.weather;
}

export function weatherLine(scene) {
  const w = scene.weather;
  return w ? `${SAYS[w.kind]} (${w.turns} enemy turn${w.turns === 1 ? '' : 's'})` : '';
}

export function battleStart(scene) {
  scene.weather = null;
  scene.c7cmd = null;
  scene.weatherBreakDamage = 0;
  const v = ves(scene);
  if (!v || scene.practice) return;
  const turns = scene.allyBonus(v, 'openingWeather');
  if (turns > 0 && !INDOOR.test(String(scene.area ?? ''))) {
    const kind = ['rain', 'snow', 'storm'][opening++ % 3];
    scene.weather = { kind, turns: turns + Math.max(0, scene.allyBonus(v, 'weatherTurns')), at: 0 };
  }
}

export function roundStart(scene) {
  scene.c7cmd = null;
}

// Her weather spells, and which spell she's casting (for the lightning's edge, worked out after this).
export function allyAct(scene, { ally, command, lines }) {
  scene.c7cmd = command;
  if (ally.id !== 'vesper') return;
  if (command.weather) {
    const was = scene.weather?.kind;
    setWeather(scene, command.weather);
    scene.fx.add('weatherCall', { kind: command.weather });
    if (command.weather === 'storm') sfx('thunderclap');
    else if (command.weather === 'rain') sfx('rainBurst');
    else sfx('flurry');
    if (was && was !== command.weather) lines.push(`${NAMES[command.weather]} takes over from the ${was}.`);
    lines.push(weatherLine(scene));
  }
  if (command.weatherBreak) {
    const w = scene.weather;
    if (!w) {
      scene.sp = Math.min(100, scene.sp + (command.cost ?? 0));
      lines.splice(0, lines.length, 'Ves looks up. There\'s no weather to break. She puts the umbrella down again. (SP back.)');
      scene.weatherBreakDamage = 0;
      return;
    }
    const left = Math.max(1, w.turns);
    const best = scene.allyStrikeDamage(ally, 1);
    scene.weatherBreakDamage = Math.round(best * command.weatherBreak * left * scene.allyEdge(ally, true));
    scene.weather = null;
    scene.fx.add('weatherBreak', { points: scene.activeFoes().map((foe) => foe.center) });
    sfx('aurora');
    lines.push(`The ${w.kind === 'sunshower' ? 'sunshower' : w.kind} had ${left} turn${left === 1 ? '' : 's'} left in it, and it all comes down at once.`);
  }
}

// BREAK IN THE WEATHER lands after its words.
export function allyFinish(scene, value, { ally, command }) {
  if (value || ally.id !== 'vesper' || !command.weatherBreak || !scene.weatherBreakDamage) return value;
  const damage = scene.weatherBreakDamage;
  scene.weatherBreakDamage = 0;
  scene.allyCasts[ally.id] = (scene.allyCasts[ally.id] ?? 0) + 1;
  return () => scene.strikeAll(damage);
}

// Her lightning in the rain (or on a soaked enemy) lands harder.
export function allyStrike(scene, value, { ally, power }) {
  const cmd = scene.c7cmd;
  if (!power || ally?.id !== 'vesper' || !cmd || !LIGHTNING.has(cmd.label)) return value;
  const wet = scene.weather && (scene.weather.kind === 'rain' || scene.weather.kind === 'sunshower');
  if (wet || scene.target?.soaked > 0) return Math.round(value * (1 + RAIN_EDGE));
  return value;
}

// The spell list's numbers for her lightning, the same way.
export function spellValues(scene, values, { ally, command }) {
  if (!ally || ally.id !== 'vesper' || !command || !LIGHTNING.has(command.label) || !values.damage) return values;
  const wet = scene.weather && (scene.weather.kind === 'rain' || scene.weather.kind === 'sunshower');
  if (!wet || scene.c7cmd === command) return values;
  return { ...values, damage: Math.round(values.damage * (1 + RAIN_EDGE)) };
}

// The sunshower: the hero's spells land harder too.
export function spellDamage(scene, value) {
  return scene.weather?.kind === 'sunshower' ? Math.round(value * (1 + SUN_EDGE)) : value;
}

export function bulletSpeed(scene, value) {
  return scene.weather?.kind === 'snow' ? value * SNOW_SPEED : value;
}

// No burn catches in the rain.
export function afflictWard(scene, value, { kind }) {
  if (value) return value;
  return kind === 'burn' && (scene.weather?.kind === 'rain' || scene.weather?.kind === 'sunshower') ? true : value;
}

export function enemyTurnStart(scene) {
  scene.c7cmd = null;
  if (scene.weather?.kind === 'rain' || scene.weather?.kind === 'sunshower') scene.burn = null;
}

// After each enemy turn: the storm strikes, the weather and soaking wear off.
export function enemyTurnEnd(scene) {
  const w = scene.weather;
  if (w?.kind === 'storm') {
    const v = ves(scene);
    const foes = scene.activeFoes().filter((foe) => foe.hp > 0);
    if (v && foes.length) {
      const aim = scene.allyBonus(v, 'stormAim') > 0;
      const foe = aim ? foes.reduce((a, b) => (b.hp > a.hp ? b : a)) : foes[Math.floor(Math.random() * foes.length)];
      const best = scene.allyStrikeDamage(v, 1);
      const dealt = scene.resist(foe, Math.round(best * STORM_SHARE), 'spell');
      const hpBefore = foe.hp;
      foe.hp = Math.max(0, foe.hp - dealt);
      scene.hook('foeHit', { foe, damage: dealt, kind: 'spell', striker: v, hpBefore, all: false });
      scene.hopOffIfLow(foe);
      foe.flash = 0.12;
      scene.addPopup(`${dealt}`, foe.center.x, foe.pos.y - 12, hud.COLORS.danger);
      scene.fx.add('stormStrike', { ...foe.center });
      sfx('thunderclap');
    }
  }
  if (w && --w.turns <= 0) scene.weather = null;
  for (const foe of scene.foes ?? []) if (foe.soaked > 0) foe.soaked--;
}

// Over the stage: the weather itself. Rain slants down, snow drifts, a storm's cloud hangs at the top and flickers.
export function drawStage(scene, { ctx }) {
  const w = scene.weather;
  const soaked = (scene.foes ?? []).filter((foe) => foe.state === 'active' && foe.soaked > 0);
  for (const foe of soaked) {
    ctx.fillStyle = '#5fb8ff';
    for (let i = 0; i < 5; i++) {
      const y = ((scene.time * 40 + i * 9) % 30);
      ctx.globalAlpha = 0.7 * (1 - y / 30);
      ctx.fillRect(Math.round(foe.center.x - 10 + i * 5), Math.round(foe.center.y + y - 10), 1, 2);
    }
    ctx.globalAlpha = 1;
  }
  if (!w) return;
  const t = scene.time;
  const fadeIn = Math.min(1, (t - (w.at ?? 0)) / 0.8);
  const W = 320;
  const H = 164;
  if (w.kind === 'rain' || w.kind === 'storm' || w.kind === 'sunshower') {
    ctx.globalAlpha = 0.45 * fadeIn;
    ctx.fillStyle = w.kind === 'storm' ? '#9ab0d0' : '#8fd0ff';
    const n = w.kind === 'storm' ? 90 : 60;
    for (let i = 0; i < n; i++) {
      const x = ((rand(7, i) * (W + 40) - t * 30) % (W + 40) + W + 40) % (W + 40) - 20;
      const y = (rand(7, i, 1) * H + t * (170 + rand(7, i, 2) * 60)) % H;
      ctx.fillRect(Math.round(x), Math.round(y), 1, 5);
      ctx.fillRect(Math.round(x) - 1, Math.round(y) + 4, 1, 2);
    }
    if (w.kind === 'sunshower') {
      ctx.globalAlpha = 0.12 * fadeIn;
      ctx.fillStyle = '#fff2a0';
      ctx.fillRect(0, 0, W, H);
    }
  }
  if (w.kind === 'snow') {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 70; i++) {
      const y = (rand(11, i) * H + t * (14 + rand(11, i, 1) * 14)) % H;
      const x = (rand(11, i, 2) * W + Math.sin(t * 0.9 + i) * 8 + W) % W;
      ctx.globalAlpha = (0.5 + rand(11, i, 3) * 0.5) * fadeIn;
      ctx.fillRect(Math.round(x), Math.round(y), i % 5 ? 1 : 2, i % 5 ? 1 : 2);
    }
  }
  if (w.kind === 'storm') {
    // The cloud along the top, and now and then a flicker inside it.
    for (let i = 0; i < 22; i++) {
      ctx.globalAlpha = 0.85 * fadeIn;
      ctx.fillStyle = i % 2 ? '#2a2440' : '#3a3450';
      const r = 8 + rand(3, i) * 7;
      ctx.fillRect(Math.round(i * 15 - 6 + Math.sin(t * 0.4 + i) * 2), Math.round(-r / 2), Math.round(r * 1.6), Math.round(r));
    }
    const flick = Math.floor(t * 3);
    if (rand(5, flick) < 0.12) {
      ctx.globalAlpha = 0.6;
      bolt(ctx, { x: 40 + rand(5, flick, 1) * 240, y: 2 }, { x: 40 + rand(5, flick, 2) * 240, y: 14 }, ['#ffffff', '#bfe8ff'], flick, flick);
    }
  }
  ctx.globalAlpha = 1;
}
