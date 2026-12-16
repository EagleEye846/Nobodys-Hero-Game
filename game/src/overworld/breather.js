// A breather on a bench (draft, 6 December 2026; Patrick: "at these red benches can we have a cutscene where we
// all sit and catch a breather and have a quiet moment overlooking the scenery and talking, and also refill our
// health"). Any prop can be one: `breather: '<chat scene id>'` in its room's props. Z on it, and:
//
//   1. the three of you walk round to the front of it, turn your backs to us and hop up onto the seat (the hero
//      at the left end, Bramble in the middle, Ves at the right, so her umbrella hangs off the end);
//   2. the view drifts up past you to what's in front of the bench, and holds;
//   3. the first time on this bench, its own chat (the scene `breather: '<id>'` names, src/data/scenes/
//      breathers.js: Ves and Bramble talk, the hero listens). Every time after, one of the short ones
//      (BREATHER_AGAIN), or just the sitting;
//   4. everyone's HP goes back to full, every time: a soft glimmer off each of you, and a line saying so;
//   5. the view comes back down and you all hop off, in front of it.
//
// The chats are written like any scene, with Ves and Bramble as actors. Their `face` steps turn them on the seat
// (left or right, to talk; up, back to the view), and so do the hero's (`who: 'player'`). The sitting frames are
// their own walking frames cut at the hips (src/data/art/benchSit.js).
//
// Works for any bench two or three tiles wide that you sit on facing up the screen. The front of it (the row in
// front, or behind it if that row's blocked) has to be somewhere you can stand. `breatherSeat`: how far down the
// bench's tile the seat is, in pixels (8 for the red tea bench: its cloth top is at 5).

import { TILE_SIZE as T, SCREEN_HEIGHT as VIEW_H } from '../config.js';
import { SCENES } from '../data/scenes/index.js';
import { BREATHER_AGAIN, BREATHER_RESTED } from '../data/scenes/breathers.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { healHeroFully } from '../characters/progress.js';
import { satOnBench } from '../state/achievements.js';

const PACE = 48;
const HOP_PACE = 56;
// Seconds a breath takes, each (a little different, so they never breathe together).
const BREATH = { player: 1.25, vesper: 1.55, bramble: 0.95 };
const ANIM = { player: 'hero', vesper: 'ves', bramble: 'bramble' };
const ACTOR = { vesper: 'ves', bramble: 'bramble' };
let lastAgain = null;

// The scene actor's id for a party member (or the hero, 'player').
const actorOf = (who) => ACTOR[who] ?? who;

// Z on a bench with `breather`: plays the sit. Returns false if it can't (not here, or the scene's missing).
export function takeBreather(overworld, prop) {
  const chat = SCENES[prop.breather] ?? null;
  const room = overworld.room;
  const here = (id) => overworld.followers?.some((f) => f.id === id && !f.hidden);
  // Left to right along the seat.
  const sitters = ['player', ...(here('bramble') ? ['bramble'] : []), ...(here('vesper') ? ['vesper'] : [])];
  const spots = sitters.length === 3 ? [0.22, 0.52, 0.8] : sitters.length === 2 ? [0.3, 0.74] : [0.5];
  const seatLine = prop.y + (prop.breatherSeat ?? 8);
  const seatX = spots.map((k) => prop.x + prop.width * k);
  // Where to stand before hopping on: the row in front, or the row behind if you can't stand in front.
  const clear = (row) => seatX.every((x) => !overworld.player.collidesAt(room, x, (row + 1) * T - 2));
  const row = prop.y / T;
  const front = clear(row + 1) || !clear(row - 1) ? row + 1 : row - 1;
  const standY = (front + 1) * T - 1;
  // Pixels to the scene's tile spots (an actor stands with its feet at ((x + 0.5) T, (y + 1) T)).
  const at = (x, y) => ({ x: x / T - 0.5, y: y / T - 1 });
  const bodyOf = (who) => (who === 'player' ? overworld.player : overworld.followers.find((f) => f.id === who));

  const steps = [];
  // 1. Round to the front of it. Whoever has furthest to go walks last, so nobody's cut short; anyone on the wrong
  // side of the bench goes round its nearer end.
  const walks = sitters.map((who, i) => {
    const body = bodyOf(who);
    const to = at(seatX[i], standY);
    const via = [];
    const wrongSide = front === row + 1 ? body.y <= prop.y + T : body.y > prop.y;
    if (wrongSide && body.x > prop.x - T && body.x < prop.x + prop.width + T) {
      const endX = body.x < prop.x + prop.width / 2 ? prop.x - T / 2 : prop.x + prop.width + T / 2;
      via.push(at(endX, body.y), at(endX, standY));
    }
    const legs = [{ x: body.x, y: body.y }, ...via.map((v) => ({ x: (v.x + 0.5) * T, y: (v.y + 1) * T })), { x: seatX[i], y: standY }];
    let far = 0;
    for (let k = 1; k < legs.length; k++) far += Math.hypot(legs[k].x - legs[k - 1].x, legs[k].y - legs[k - 1].y);
    return { who, step: { do: 'walk', who: actorOf(who), to, pace: PACE, ...(via.length ? { via: [...via, to] } : {}) }, far };
  }).sort((a, b) => a.far - b.far);
  walks.forEach(({ step }, i) => steps.push(i < walks.length - 1 ? { ...step, wait: false } : step));
  steps.push({ do: 'wait', seconds: 0.15 });
  for (const who of sitters) steps.push({ do: 'face', who: actorOf(who), dir: 'up' });
  steps.push({ do: 'wait', seconds: 0.25 });
  // Up onto the seat, one after another, and sat.
  sitters.forEach((who, i) => {
    steps.push({ do: 'act', who: actorOf(who), act: 'hop', wait: false });
    steps.push({ do: 'walk', who: actorOf(who), to: at(seatX[i], seatLine), pace: HOP_PACE });
    steps.push({ do: 'animate', who: actorOf(who), animation: `bench_${ANIM[who]}_up`, speed: BREATH[who] });
    steps.push({ do: 'sound', name: 'settle' });
  });
  // 2. The view.
  const middle = at(prop.x + prop.width / 2, seatLine);
  steps.push({ do: 'wait', seconds: 0.4 });
  steps.push({ do: 'camera', to: { x: middle.x, y: middle.y - 2.2 }, ease: true, seconds: 3.2 });
  steps.push({ do: 'wait', seconds: 0.9 });
  // Where the bench ends up on the screen once the view has drifted (the camera stops at the room's edges): low
  // down, the words go at the top, so the box never sits over the three of you.
  const camY = Math.max(VIEW_H / 2, Math.min(room.pixelHeight - VIEW_H / 2, seatLine - 2.2 * T));
  if (seatLine - (camY - VIEW_H / 2) > 150) steps.push({ do: 'textbox', top: true });
  // 3. The chat (its first time, with both of them here), or a short one.
  const both = here('vesper') && here('bramble');
  const firstTime = chat && both && !(WORLD_STATE.seenScenes ?? []).includes(chat.id);
  let talk = [];
  if (firstTime) talk = chat.steps;
  else if (both) {
    const pool = BREATHER_AGAIN.filter((id) => SCENES[id] && id !== lastAgain);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? null;
    lastAgain = pick;
    talk = pick ? SCENES[pick].steps : [];
  }
  for (const step of talk) {
    // Somebody who isn't here (a chat on a bench with only one of them) says nothing.
    if (step.who && step.who !== 'player' && !sitters.some((who) => actorOf(who) === step.who)) continue;
    if (step.do === 'face' && ['up', 'left', 'right'].includes(step.dir)) {
      const who = step.who === 'player' ? 'player' : Object.keys(ACTOR).find((id) => ACTOR[id] === step.who);
      steps.push({ do: 'animate', who: step.who, animation: `bench_${ANIM[who]}_${step.dir}`, speed: BREATH[who] });
    } else if (step.do !== 'face') steps.push(step);
  }
  if (talk.length) steps.push({ do: 'wait', seconds: 0.5 });
  // 4. Rested.
  steps.push({ do: 'sound', name: 'heal' });
  sitters.forEach((who, i) => {
    steps.push({ do: 'appear', who: `rest${i}`, at: at(seatX[i], seatLine - 6), instant: true });
    steps.push({ do: 'animate', who: `rest${i}`, animation: 'bench_rest', speed: 0.16, once: true });
  });
  steps.push({ do: 'wait', seconds: 1.1 });
  steps.push(...(SCENES[BREATHER_RESTED]?.steps ?? []));
  sitters.forEach((_, i) => steps.push({ do: 'leave', who: `rest${i}`, instant: true }));
  // 5. Back down, and off the bench.
  steps.push({ do: 'camera', ease: true });
  [...sitters].reverse().forEach((who) => {
    steps.push({ do: 'animate', who: actorOf(who) });
    steps.push({ do: 'act', who: actorOf(who), act: 'hop', wait: false });
    steps.push({ do: 'walk', who: actorOf(who), to: at(seatX[sitters.indexOf(who)], standY), pace: HOP_PACE });
  });
  for (const who of sitters) steps.push({ do: 'face', who: actorOf(who), dir: front === row + 1 ? 'down' : 'up' });

  const actors = [
    ...(here('vesper') ? [{ id: 'ves', look: 'prop:vesper_stand', x: 0, y: 0, portrait: 'vesper', plays: 'vesper' }] : []),
    ...(here('bramble') ? [{ id: 'bramble', look: 'prop:bramble_stand', x: 0, y: 0, portrait: 'bramble', plays: 'bramble' }] : []),
    ...sitters.map((_, i) => ({ id: `rest${i}`, look: 'anim:bench_rest', x: 0, y: 0, hidden: true, front: true })),
  ];
  // Healed now, so a skipped sit still heals.
  healHeroFully();
  // (draft, 15 Dec 2026) For the bench achievements: this bench, by its room and tile.
  satOnBench(`${overworld.roomData.id}:${Math.round(prop.x / T)},${Math.round(prop.y / T)}`);
  overworld.playCutscene({ id: 'breather_sit', room: overworld.roomData.id, once: false, sees: firstTime ? [chat.id] : [], actors, steps });
  return true;
}
