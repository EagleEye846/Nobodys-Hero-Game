import { TILE_SIZE as T, UI_SCALE, UI_WIDTH, UI_HEIGHT, SCREEN_WIDTH, SCREEN_HEIGHT } from '../config.js';
import { drawFootShadow } from './shadows.js';
import { soulSprite } from '../battle/soul.js';
import { makeSprite, flipHorizontal } from '../engine/sprite.js';
import { inUiSpace } from '../engine/screen.js';
import { chooseFacing } from '../characters/hero.js';
import { PROP_PALETTE, PROP_SPRITES } from '../data/art/props.js';
import { ENEMIES } from '../data/enemies/index.js';
import { music, sfx } from '../audio/music.js';
import { drawText, textWidth } from '../ui/text.js';
import { animationFrame, DEFAULT_FRAME_SECONDS } from '../engine/animations.js';
import { ITEMS, giveItem } from '../data/items.js';
import { GEAR, giveGear } from '../data/gear.js';
import { addTokens } from '../minigames/festivalState.js';
import { ARMOR } from '../data/armor.js';
import { WEAPONS } from '../data/weapons.js';
import { HERO_STATE } from '../characters/heroState.js';
import { reforgeAt } from '../data/fallenStar.js';
import { notchSkill } from '../characters/notches.js';
import { ReforgeShow } from './reforgeShow.js';
import { wielderOf, HERO } from '../characters/equipment.js';
import { saveGame, WORLD_STATE } from '../state/saveGame.js';
import { DAY_SECONDS, holdTimeOfDay, heldHourOf } from './daylight.js';
import { textSection } from '../engine/textLoader.js';
import { warmVoices } from '../audio/voiceClips.js';
import { MEMBERS, joinParty, leaveParty, setHurt, memberFrames, inParty } from '../characters/party.js';
import { hushFigureSprite, hushShadowSprite } from './hushwood.js';
import { ACTS, actLength, actPose, poseOffset, drawPosed, startAct } from './acts.js';
import { Stage } from './stageShow.js';
import { promptName } from '../engine/input.js';
import { gustFrame } from './gustFlutter.js';
import { maskFrame, wearingMask } from './partyMasks.js';
import { EditFx } from './editFx.js';
import { FishLeap } from './fishLeap.js';

// The acts an `act` step can play (see acts.js), for the Cutscene Maker.
export { ACTS };

// Plays a cutscene (src/data/scenes/) in the overworld: actors walk, face,
// talk and emote, and the camera pans, one step at a time. The overworld
// hands over control while it runs. Made in the Cutscene Maker (tools/).
//
// (draft, 29 Nov 2026) Cut like a movie trailer, for a joke (the Barrow Tortoise moving off the gate):
//   { do: 'letterbox' }                film bars slam in top and bottom; `off: true` takes them away.
//   { do: 'flash', invert: true }      a white flash (`seconds`); `invert` opens it on a negative impact frame.
//   { do: 'zoom', on: 'tortoise', scale: 2.5, dx: 14, punch: true }
//                                      the view pushes in on someone or a tile (`at`) over `seconds` (0 cuts);
//                                      `punch` overshoots, `tilt` degrees, `mirror` flips; no target or scale: back out.
//   { do: 'freeze' }                   freeze-frame: the picture and everyone in it stop; `off: true` lets go.
//   { do: 'caption', text: 'PART ONE', sub: 'THE FOOT' }
//                                      a slammed-in title card (`style: 'tag'`: a small REPLAY-style tag); no text clears it.
// None of them waits, and the scene puts them all back when it ends or is skipped. More in editFx.js.
//
// (draft, 7 Dec 2026) Cut like a TRAINING MONTAGE (the Petalford dojo's): quick shots, wipes between them, the day
// moving on from shot to shot.
//   { do: 'wipe', dir: 'right' }       a sweep of blossom covers the view (`style: 'brush'`: dark ink) and sweeps off
//                                      again. It waits till the view is covered: what comes next happens under it.
//   { do: 'camera', to: {x, y}, cut: true }   (or `who`) the camera jumps there at once instead of panning.
//   { do: 'shot', at: {x, y}, time: 0.02 }    a new shot in one step: a wipe, and under it the camera cuts to `at`
//                                      (or to someone, `who`, and follows them) and the sun jumps to `time` (as the
//                                      `time` step: 0 sunrise, 0.25 noon, 0.5 sunset). `toTime` with `slide` (seconds):
//                                      the light then moves on to that hour through the shot. `dir`, `wipe` ('petals'
//                                      or 'brush') and `seconds` as for a wipe. Put the people in place with `appear`
//                                      steps (`at`, `instant`) straight after it: they're still under the wipe.
//                                      `grade` ('dawn', 'noon', 'dusk', 'night'): a colour over the shot for the hour.
//   { do: 'grade', to: 'dusk', seconds: 3 }   that colour sliding to another through a shot (it goes at the end).

// What each step does, for the Cutscene Maker.
export const STEP_TYPES = {
  say: 'Say something',
  walk: 'Walk to a spot',
  face: 'Turn to face',
  emote: 'Show an emote',
  act: 'Do something (hop, nod, look about...)',
  wait: 'Wait',
  camera: 'Move the camera',
  appear: 'Appear',
  leave: 'Leave',
  animate: 'Play an animation',
  sound: 'Play a sound',
  quake: 'Shake the screen',
  music: 'Change the music',
  give: 'Give an item',
  battle: 'Start a battle',
  end_chapter: 'End the chapter',
  go_on: 'Go on to what comes next (the title screen)',
  join: 'Join the party',
  leave_party: 'Leave the party',
  hurt: 'Hurt (or heal) a party member',
  piggyback: 'Carry a party member on your back (or put them down)',
  save: 'Save the game here',
  vision: 'Show a vision (dreams)',
  bed: 'In bed: sit up, lie down, get up',
  toss: 'Throw something, with bounces',
  weather: "Fade the room's snow and fog",
  time: 'Set the time of day (0 sunrise, 0.25 noon, 0.5 sunset)',
  hold: 'Hold someone (they go where you go)',
  game_over: 'The scene ends and the game is over, with these words (back to the last save)',
  goto: 'Go to another room',
  stage: 'Stage effects (spotlights, curtains, confetti, flicker, flare)',
  textbox: 'Move the text box to the top of the screen (or back)',
  press: 'The player holds a key down to fill a bar (Nova holding the sea back)',
  sink: 'Sink into the water (or come up out of it)',
  take: 'Take a keepsake away (it goes to someone else)',
  reforge: "A smith reforges the Fallen Star (if you've brought the piece)",
  forge_show: 'The big reforge show: the forge, the hammer, the shard, the new name',
  practice: 'A practice bout with the dojo dummies, or the dummy course (the scene ends there)',
  wipe: 'Wipe the view with a sweep of blossom (waits till it covers; the next steps happen under it)',
  shot: 'Cut to a new shot: a wipe, then the camera and the time of day jump under it',
  grade: "Colour the shot for the hour ('dawn', 'noon', 'dusk', 'night'), sliding over `seconds`",
  clock: "Let a room's held hour go for the scene (so `time` and `shot` move the sun), or put it back",
  vista: 'The white on the mountain creeps down (snow 0 to 1, over seconds)',
  narrate: 'Words floating over the world, typed out with no box (narration.js)',
  pay: 'Pay gold (`gold`); short of it, the `short` steps play instead and the scene ends there',
};
// 'sweat' isn't a bubble: drops of cold sweat run down beside their head.
export const EMOTES = ['!', '?', '...', '<3', 'sweat'];
export const FACINGS = ['down', 'up', 'left', 'right'];

const ACTOR_SPEED = 48; // pixels per second
// Actors with walking frames step this often (seconds a frame), walking and running.
const STEP_SECONDS = 0.18;
const RUN_STEP_SECONDS = 0.12;
const PLAYER_SPEED = 70;
const CAMERA_SPEED = 180;
const EMOTE_SECONDS = 0.8;
const BOB_SECONDS = 0.6;
const WADDLE_SECONDS = 0.26; // one step of a `gait: 'waddle'` walk
const FADE_MS = 300; // how long actors take to fade in or out

// Skipping a scene you've seen: hold C this long, and it plays the rest out
// in steps of SKIP_TICK seconds (never more than SKIP_MAX_TICKS of them).
const SKIP_HOLD_SECONDS = 1;
const SKIP_TICK = 1 / 20;
const SKIP_MAX_TICKS = 20000;

// The scenes watched to the end, kept apart from the save so they stay
// watched after a game over or a reload (it's what lets you skip them).
const WATCHED_KEY = 'ruins-rpg-watched-scenes-v1';
function watchedScenes() {
  try {
    return JSON.parse(localStorage.getItem(WATCHED_KEY)) ?? [];
  } catch {
    return [];
  }
}
// Only a scene watched to the end before, and with nothing in it that waits
// for an answer (a choice or a prompt), can be skipped. `noSkip: true` on a
// scene keeps one unskippable whatever else is true.
const ASKING_STEPS = ['choose', 'choice', 'prompt', 'ask', 'menu', 'shop'];
export function canSkip(scene) {
  if (scene.noSkip || scene.steps.some((step) => ASKING_STEPS.includes(step.do) || step.choices || step.options)) return false;
  return watchedScenes().includes(scene.id);
}
function markWatched(id) {
  const watched = watchedScenes();
  if (watched.includes(id)) return;
  watched.push(id);
  try {
    localStorage.setItem(WATCHED_KEY, JSON.stringify(watched));
  } catch { /* not allowed to save: nothing to skip next time */ }
}

// Before a story battle (in seconds from its start): the music cuts out, the
// room closes in to a spotlight on you and the enemy (`who`) while their light
// flares, your shadow stands up out of you and blinks three times, then
// everything goes black and it drops away into the fight.
const ENCOUNTER = {
  darken: 1.2,
  blinks: [1.3, 1.6, 1.9], // each blink lasts BLINK_SECONDS, with a ding
  blackout: 2.25,
  drop: 2.4,
  end: 2.9,
};
const BLINK_SECONDS = 0.2;
// And first, the one in the spotlight lunges at you (unless the step says
// `still`), and the screen jolts as it comes.
const LUNGE_JOLT = 0.24;

// How a walk with `ease` covers its ground (see `glide`): each takes how far through its time
// it is (0 to 1) and gives how far along the way (0 to 1; a little under 0 or over 1 is a
// draw-back or an overshoot). `far` is the length of the journey in pixels, so a draw-back is a
// few pixels whatever the distance.
const clamp01 = (k) => Math.min(1, Math.max(0, k));
const smooth = (k) => k * k * (3 - 2 * k);
const reach = (far) => Math.min(0.14, 5 / Math.max(1, far));
export const GLIDES = {
  // Starts slow and gathers speed (a fall, a charge).
  in: (k) => k * k,
  // Starts fast and comes gently to rest.
  out: (k) => 1 - (1 - k) ** 2,
  // Gently off, gently to rest.
  both: smooth,
  // Already moving, and gathering speed (going over an edge after a tip).
  drop: (k) => k * (0.35 + 0.65 * k),
  // One pace all the way (for a walk that only wants an `arc`).
  steady: (k) => k,
  // Draws back a little first, then goes, gathering speed (a lunge).
  back: (k, far = 80) => clamp01((k - 0.22) / 0.78) ** 2 - reach(far) * Math.sin(clamp01(k / 0.34) * Math.PI),
  // Comes in fast, a little too far, and settles back.
  settle: (k, far = 80) => 1 - (1 - clamp01(k / 0.82)) ** 2 + reach(far) * Math.sin(clamp01((k - 0.62) / 0.38) * Math.PI),
  // Draws back, goes, and settles.
  spring: (k, far = 80) => smooth(clamp01((k - 0.18) / 0.66)) - reach(far) * Math.sin(clamp01(k / 0.3) * Math.PI) + reach(far) * Math.sin(clamp01((k - 0.66) / 0.34) * Math.PI),
};

const spriteCache = new Map();
// The sprite for an actor's `look`: 'prop:keeper' or 'enemy:columneon'.
export function lookSprite(look) {
  if (!spriteCache.has(look)) {
    const [kind, name] = String(look).split(':');
    let sprite = null;
    let back = null;
    if (kind === 'prop' && PROP_SPRITES[name]) {
      sprite = makeSprite(PROP_SPRITES[name], PROP_PALETTE);
      // A NAME_back prop sprite, if there is one, shows when they face away.
      if (PROP_SPRITES[`${name}_back`]) back = makeSprite(PROP_SPRITES[`${name}_back`], PROP_PALETTE);
    }
    if (kind === 'enemy' && ENEMIES[name]) sprite = makeSprite(ENEMIES[name].sprite.rows, ENEMIES[name].sprite.palette);
    // An animation's first frame (src/engine/animations.js): for someone who
    // is only ever seen animated, like the Usurper ('anim:usurper_idle').
    if (kind === 'anim') sprite = animationFrame(name, 0);
    // Something drawn in code rather than in rows: the Hush rising over the
    // rooftops (src/overworld/hushwood.js).
    if (kind === 'proc' && name === 'hush') sprite = hushFigureSprite();
    // And its shadow going over the trees.
    if (kind === 'proc' && name === 'shadow') sprite = hushShadowSprite();
    spriteCache.set(look, sprite && { right: sprite, left: flipHorizontal(sprite), back });
  }
  return spriteCache.get(look);
}

// (draft, 27 Nov 2026) Party members with a crouched drawing of their own, used for a side-on `crouch` act.
const CROUCH_LOOKS = { bramble: { look: 'prop:bramble_crouch', facesLeft: true } };

// Someone in this scene. Like the player, (x, y) is under the feet. An actor
// that `plays` a character already in the room (their NPC or shop id) takes
// that character's place: they start where the character stands, and the
// character hides until the scene ends.
class Actor {
  constructor({ id, look, x, y, portrait = null, hidden = false, plays = null, ahead = false, animation = null, speed = DEFAULT_FRAME_SECONDS, glow = 0, flat = false, centered = false, scale = 1, grow = 0, front = false, gait = null, flies = null }) {
    // (draft, 5 Dec 2026) `flies`: a kite up in the wind. It drifts and dips about where it's put, `amp` pixels
    // each way, on a string from `tether` (tile coords, fractions fine: whoever's holding the reel).
    this.flies = flies;
    this.flyingSince = null;
    // `gait: 'waddle'`: with no walking frames of their own, they rock from side to side as they
    // go, rather than sliding (Taper, a candle on a short wax skirt).
    this.gait = gait;
    // (22 November 2026) `front`: drawn over everyone, whatever row they're on (Madam Fairweather's tiara flying
    // up to her, over her own tall picture).
    this.front = front;
    // Playing a wide prop (Gubb's three-tile punt): stands on the middle of it, not its first tile.
    this.centered = centered;
    // Drawn bigger than life (`scale`, a whole number keeps the pixels crisp): something huge, or
    // somebody the storm has taken. With `grow` (seconds), they swell up to it from their own size,
    // starting the first moment they're seen.
    this.scale = scale;
    this.grow = grow;
    this.grownAt = null;
    // In a dark room, the light they give off themselves (a radius in pixels),
    // so they can be seen in it: the great bat's eyes, say.
    this.glow = glow;
    this.plays = plays;
    // Something lying on the ground (cracks in the turf, a shadow): drawn under everyone, not sorted among them.
    this.flat = flat;
    // Playing a party member who ran on ahead (see `leavesAhead`): they're
    // already here at (x, y), rather than stepping out from behind you.
    this.ahead = ahead;
    // An animation they're playing (see src/engine/animations.js), or null.
    this.animation = animation;
    this.speed = speed;
    this.id = id;
    this.sprites = lookSprite(look);
    if (!this.sprites) throw new Error(`A cutscene actor '${id}' has an unknown look '${look}'`);
    // Standing in for a party member with walking frames (Ves, following
    // you): set by the ScenePlayer, so they walk, run and turn with those.
    this.frames = null;
    this.running = false;
    this.x = (x + 0.5) * T;
    this.y = (y + 1) * T;
    this.portrait = portrait;
    this.hidden = hidden;
    this.facing = 'right';
    this.walking = false;
    // How high off the ground they are, in pixels (a thrown thing in flight).
    this.lift = 0;
    // Who has hold of them (the `hold` step).
    this.heldBy = null;
    // Something they're doing (an `act` step: see acts.js), and how far a
    // bridge has sagged under them (set by the overworld: bridges.js).
    this.act = null;
    this.sag = 0;
  }

  perform(name, toward = null) {
    this.act = startAct(name, performance.now() / 1000, this.facing, toward);
  }

  // Held, they're drawn just in front of whoever holds them. Up on a raised
  // block (the crier's stone), they're drawn after it, like the player
  // (Player.sortY), not hidden behind the top of the block in front.
  get sortY() {
    if (this.flat) return -1e8;
    if (this.front) return 1e8;
    // (`behind`: riding inside it, like Gubb's punt, so its near side hides their feet.)
    if (this.heldBy) return this.heldBy.sortY + (this.holdBehind ? -0.01 : 0.01);
    return this.ground > 0 ? this.y + T - 1 : this.y;
  }

  // How high the floor under their feet is: a raised block's height, or 0.
  get ground() {
    return this.room?.raiseAt(Math.floor(this.x / T), Math.floor((this.y - 1) / T)) ?? 0;
  }

  // Bobbing a pixel as they walk; held, they bob with whoever holds them.
  bob(seconds) {
    if (this.heldBy?.bob) return this.heldBy.bob(seconds);
    if (this.gait === 'waddle' && !this.frames) return this.walking ? Math.round(Math.abs(Math.sin((seconds / WADDLE_SECONDS) * Math.PI)) * 2) : 0;
    return !this.frames && this.walking && Math.floor(seconds / (BOB_SECONDS / 3)) % 2 ? 1 : 0;
  }

  // Fades in when they appear and out when they leave, rather than blinking
  // (over `ms`: an `appear` or `leave` step's `seconds`, a slow fade).
  show(ms = FADE_MS) {
    this.hidden = false;
    this.fade = { from: 0, to: 1, at: performance.now(), ms };
    if (this.flies) this.flyingSince = performance.now() / 1000;
  }

  hide(ms = FADE_MS) {
    this.fade = { from: this.alpha, to: 0, at: performance.now(), ms };
  }

  get alpha() {
    if (!this.fade) return 1;
    const t = Math.min(1, (performance.now() - this.fade.at) / (this.fade.ms ?? FADE_MS));
    return this.fade.from + (this.fade.to - this.fade.from) * t;
  }

  // With walking frames: the way they face, stepping (or running, on a
  // `fast` walk) while they move.
  walkFrame(seconds) {
    const dir = ['up', 'down', 'left', 'right'].includes(this.facing) ? this.facing : 'down';
    if (!this.walking) return this.frames[`${dir}Idle`];
    if (this.running) return this.frames[`${dir}${Math.floor(seconds / RUN_STEP_SECONDS) % 2 ? 'Pass' : 'Stride'}`];
    return this.frames[`${dir}${Math.floor(seconds / STEP_SECONDS) % 2 ? 'Step' : 'Idle'}`];
  }

  // What they look like right now (facing `look` for the moment, if given:
  // glancing about).
  currentSprite(seconds, look = null) {
    // An animation played `once` runs from its start and stays on its last frame.
    const animated = this.animation && (this.once
      ? animationFrame(this.animation, seconds - this.animationStart, this.speed, true)
      : animationFrame(this.animation, seconds, this.speed));
    const facing = look ?? this.facing;
    return animated
      || (this.frames && (look ? this.frames[`${look}Idle`] : this.walkFrame(seconds)))
      || (facing === 'up' && this.sprites.back)
      || (facing === 'left' ? this.sprites.left : this.sprites.right);
  }

  // Their shadow in the sun (see shadows.js).
  shadow() {
    if (this.hidden || this.flat || this.alpha <= 0) return null;
    return { image: this.currentSprite(performance.now() / 1000), x: this.x, y: this.y };
  }

  draw(ctx, camera) {
    if (this.hidden) return;
    const alpha = this.alpha;
    if (alpha <= 0) return;
    const seconds = performance.now() / 1000;
    let pose = actPose(this.act, seconds);
    if (this.act && !pose) this.act = null;
    let sprite = this.currentSprite(seconds, pose?.look ?? null);
    // (draft, 27 Nov 2026) Crouching side on, someone with a real crouched drawing (Bramble) is drawn with it,
    // not squashed flat: the squash read as a broken sprite.
    const low = this.act?.name === 'crouch' && (this.facing === 'left' || this.facing === 'right') ? CROUCH_LOOKS[this.plays] : null;
    if (low) {
      const art = lookSprite(low.look);
      if (art) {
        sprite = (this.facing === 'left') === low.facesLeft ? art.right : art.left;
        pose = { ...pose, sx: 1, sy: 1 };
      }
    }
    // (draft, 28 Nov 2026) Someone in the party, in their own walking frames, blows about in a gust like they do
    // following you (gustFlutter.js: Ves's umbrella, Bramble's hair); any other picture is drawn as it is.
    if (this.frames && !this.animation && !low) sprite = gustFrame(sprite, this.plays === 'bramble' ? 2 : 1);
    // (draft, 15 Dec 2026) In the parade, their festival masks on (partyMasks.js).
    if (this.frames && !this.animation && wearingMask(this.plays)) sprite = maskFrame(sprite, this.plays);
    const off = poseOffset(pose, this.facing);
    const bob = this.bob(seconds);
    if (this.flies) {
      const w = this.windOffset(seconds);
      off.x += w.x;
      off.y += w.y;
    }
    // (The waddle: over onto one foot, up, and over onto the other.)
    if (this.gait === 'waddle' && this.walking && !this.frames) off.x += Math.round(Math.sin((seconds / WADDLE_SECONDS) * Math.PI) * 1.4);
    ctx.globalAlpha = alpha;
    // In the water (a `sink` step): what's under the surface drawn dim and sea-dark, going down.
    if (this.sink && sprite) {
      const feet = Math.round(this.y) - Math.round(this.lift) + off.y - camera.y;
      this.drawSunk(ctx, sprite, Math.round(this.x) + off.x - camera.x, feet, pose, alpha);
      ctx.globalAlpha = 1;
      return;
    }
    // A shadow at their feet, that stays on the ground when they're in the
    // air (or hopping). Only for people: not a statue or a beast.
    if (this.flies && sprite) this.drawString(ctx, camera, Math.round(this.x) + off.x, Math.round(this.y) - Math.round(this.lift) + off.y - Math.round(sprite.height * 0.3), seconds);
    if (sprite && !this.flat && !this.flies && sprite.width <= 24) drawFootShadow(ctx, Math.round(this.x) - camera.x, Math.round(this.y) - this.ground + this.sag - camera.y);
    const feet = Math.round(this.y) - this.ground - bob - Math.round(this.lift) + this.sag + off.y;
    const size = this.size();
    drawPosed(ctx, sprite, Math.round(this.x) + off.x - camera.x, feet - camera.y, (pose?.sx ?? 1) * size, (pose?.sy ?? 1) * size);
    ctx.globalAlpha = 1;
  }

  // Where the wind has the kite now, off where it was put: a slow wander side to side and up and down,
  // with quicker little dips on top. It builds up over its first few seconds in the air, so it doesn't jump.
  windOffset(seconds) {
    if (this.flyingSince === null) this.flyingSince = seconds;
    const amp = (this.flies.amp ?? 10) * Math.min(1, (seconds - this.flyingSince) / 3);
    const x = Math.sin(seconds * 0.55) * amp + Math.sin(seconds * 1.7 + 0.6) * amp * 0.25;
    const y = Math.sin(seconds * 0.8 + 1) * amp * 0.45 + Math.sin(seconds * 2.6) * Math.min(1.5, amp * 0.15);
    return { x: Math.round(x), y: Math.round(y) };
  }

  // The kite's string, from the reel up to the kite, sagging in the wind and swinging with it.
  drawString(ctx, camera, kx, ky, seconds) {
    const t = this.flies.tether;
    if (!t) return;
    const hx = t.x * T, hy = t.y * T;
    const sag = 10 + Math.sin(seconds * 0.9) * 3;
    const cx = (hx + kx) / 2 + sag * 0.6, cy = (hy + ky) / 2 + sag;
    const steps = Math.ceil(Math.hypot(kx - hx, ky - hy) * 1.4);
    ctx.fillStyle = this.flies.string ?? '#e8dcc0';
    for (let i = 0; i <= steps; i++) {
      const k = i / steps, a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, c = k * k;
      ctx.fillRect(Math.round(a * hx + b * cx + c * kx - camera.x), Math.round(a * hy + b * cy + c * ky - camera.y), 1, 1);
    }
  }

  // How many times their own size they're drawn now (see `scale` and `grow`).
  size() {
    if (this.scale === 1) return 1;
    if (!this.grow) return this.scale;
    const now = performance.now();
    if (this.grownAt === null) this.grownAt = now;
    const k = Math.min(1, (now - this.grownAt) / (this.grow * 1000));
    return 1 + (this.scale - 1) * k * k * (3 - 2 * k);
  }

  // How far under they've gone (pixels), eased.
  get sinkDepth() {
    const s = this.sink;
    if (!s.seconds || s.t >= s.seconds) return s.to;
    const k = s.t / s.seconds;
    return s.from + (s.to - s.from) * k * k * (3 - 2 * k);
  }

  // Someone in the sea: the surface `line` pixels above where their feet stood. Above it
  // they're drawn as they are; under it dim and dark with the sea, fading the deeper they
  // go; and a pale line laps round them where they break the water.
  drawSunk(ctx, sprite, x, feet, pose, alpha) {
    const depth = this.sinkDepth;
    const surface = feet - this.sink.line;
    const down = feet + Math.round(depth);
    const sx = pose?.sx ?? 1;
    const sy = pose?.sy ?? 1;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, surface, SCREEN_WIDTH, SCREEN_HEIGHT);
    ctx.clip();
    ctx.globalAlpha = alpha * Math.max(0, 0.55 - depth / (this.sink.fade ?? 44));
    drawPosed(ctx, seaTinted(sprite), x, down, sx, sy);
    ctx.restore();
    const top = down - sprite.height * sy;
    if (top < surface) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, -SCREEN_HEIGHT, SCREEN_WIDTH, surface + SCREEN_HEIGHT);
      ctx.clip();
      ctx.globalAlpha = alpha;
      drawPosed(ctx, sprite, x, down, sx, sy);
      ctx.restore();
      ctx.globalAlpha = alpha * 0.8;
      const half = Math.round(Math.min(sprite.width, 16) * 0.45);
      ctx.fillStyle = '#d6f4ec';
      ctx.fillRect(x - half, surface, half * 2, 1);
    }
    ctx.globalAlpha = 1;
  }
}

// A sprite as it looks under the sea: the same shape, drowned in green-black.
const tintCache = new WeakMap();
function seaTinted(sprite) {
  if (!tintCache.has(sprite)) {
    const c = document.createElement('canvas');
    c.width = sprite.width;
    c.height = sprite.height;
    const g = c.getContext('2d');
    g.drawImage(sprite, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(8, 46, 50, 0.62)';
    g.fillRect(0, 0, c.width, c.height);
    tintCache.set(sprite, c);
  }
  return tintCache.get(sprite);
}

export class ScenePlayer {
  // `overworld` is the OverworldScene it plays in (for the player, camera and textbox).
  constructor(scene, overworld) {
    this.scene = scene;
    this.overworld = overworld;
    // A scene with recorded lines in it loads them ahead (src/audio/voiceClips.js).
    if (scene.steps?.some((step) => step.voice)) warmVoices();
    // One you've watched to the end before (on any save) can be skipped:
    // hold the SKIP key (C), see SKIP_HOLD_SECONDS.
    this.skippable = canSkip(scene);
    this.skipHeld = 0;
    this.actors = new Map((scene.actors ?? []).map((data) => [data.id, new Actor(data)]));
    // So they know when they're standing up on a block (Actor.sortY).
    for (const actor of this.actors.values()) actor.room = overworld.room;
    // Actors playing someone already in the room step into their place.
    this.standIns = [];
    // Or someone in the party (`plays: 'vesper'`): the actor takes over from
    // the one following you, who steps back in where the scene leaves them.
    this.memberStandIns = [];
    for (const actor of this.actors.values()) {
      const prop = actor.plays && overworld.room.props.find((p) => p.character === actor.plays && !p.hidden);
      const follower = !prop && actor.plays && overworld.followers?.find((f) => f.id === actor.plays);
      if (follower) {
        if (!actor.ahead) {
          actor.x = follower.x;
          actor.y = follower.y;
        }
        // (draft, 2026-11-23) Split off on their own body (Bramble at the lever in the Starfall Glade): they
        // speak from where that body stands, and it hands over to the stand-in (they rejoin you at the end).
        const kid = !actor.ahead && overworld.others?.find((b) => b.skin === actor.plays);
        if (kid) {
          actor.x = kid.x;
          actor.y = kid.y;
          overworld.others = overworld.others.filter((b) => b !== kid);
        }
        follower.hidden = true;
        // Already here as part of the room (a prop with `member`): the actor
        // takes over from it, and it's gone once they move.
        for (const stayed of overworld.room.props.filter((p) => p.member === actor.plays)) stayed.hidden = true;
        actor.frames = memberFrames(actor.plays);
        // Face the way you're facing (they've walked up behind you), not the
        // actor's default right (which for Bramble is his big grin), till the
        // scene turns them.
        if (['up', 'down', 'left', 'right'].includes(overworld.player?.facing)) actor.facing = overworld.player.facing;
        this.memberStandIns.push({ actor, follower });
      }
      if (!prop) continue;
      actor.x = prop.x + (actor.centered ? prop.width / 2 : T / 2);
      actor.y = prop.y + T;
      // Carry on with whatever they were doing (watering flowers, say).
      if (!actor.animation && prop.animation) {
        actor.animation = prop.animation;
        actor.speed = prop.speed;
      }
      prop.hidden = true;
      this.standIns.push({ actor, prop });
    }
    this.emotes = [];
    // (draft, 7 Dec 2026) Fish jumping (`leap` steps, fishLeap.js).
    this.leaps = [];
    // Walks and tosses started with `wait: false`, still going.
    this.background = [];
    // Spotlights, curtains and confetti (stageShow.js), switched on by `stage` steps.
    this.stage = new Stage();
    // (draft, 29 Nov 2026) Letterbox, zoom, flashes, freeze-frames and title cards (editFx.js).
    this.edit = new EditFx();
    // (draft) The sea's effects need the room's floor for water running through the halls (hallFlood.js).
    this.stage.fx.roomNow = () => this.overworld.room;
    // Where the camera looks; null follows the player.
    this.focus = null;
    this.index = -1;
    this.done = false;
    this.advance();
  }

  // Light from actors who glow (`glow`), for a dark room (see drawDarkness).
  get lights() {
    return [...this.actors.values()]
      .filter((actor) => actor.glow > 0 && !actor.hidden && actor.alpha > 0)
      .map((actor) => ({ x: actor.x, y: actor.y - (actor.sprites.right.height / 2), radius: actor.glow }));
  }

  // The things to draw sorted with the room's characters.
  get drawables() {
    // (draft) and any stage effect that stands among them (the sea out of the tower door, behind
    // the hero in the doorway but over the door and the rock: stageShow.js).
    return [...this.actors.values(), ...this.stage.drawables];
  }

  // The player and the scene's actors share the same moves.
  body(who) {
    if (who === 'player' || !who) return this.overworld.player;
    const actor = this.actors.get(who);
    if (!actor) throw new Error(`Cutscene '${this.scene.id}' talks about '${who}', who isn't in it`);
    return actor;
  }

  // A bubble over someone's head; a new one replaces the one they already
  // have, so two never sit on top of each other.
  addEmote(body, text) {
    this.emotes = this.emotes.filter((emote) => emote.body !== body);
    this.emotes.push({ body, text, t: 0 });
  }

  // A new walk or toss for someone stops any `wait: false` one they still had
  // going, so two never pull the same body two ways at once (and freeze it).
  claim(step) {
    const body = this.body(step.who);
    this.background = this.background.filter((going) => {
      if (this.body(going.who) !== body) return true;
      this.setWalking(body, false, going);
      return false;
    });
  }

  // Starts the next step. Instant steps run straight away, so several can happen in one frame.
  advance() {
    for (;;) {
      this.index++;
      const step = this.scene.steps[this.index];
      if (!step) {
        this.finish();
        return;
      }
      // A step can wait for a scene to have played (`after`), or stop once
      // one has (`until`), like a trigger or a prop: the rides in the Bother
      // have Haddock's line until he's gone, and Ves's after. (Not a battle:
      // its `after` is the scene that plays once it's won, see storyBattle.)
      const seen = WORLD_STATE.seenScenes ?? [];
      if (step.do !== 'battle' && ((step.after && !seen.includes(step.after)) || (step.until && seen.includes(step.until)))) continue;
      // What you carry can pick the steps too: `has` (every one of these keepsakes is in your pack),
      // `lacks` (none of them is), and `holding: [n, [ids]]` (exactly n of those). For the quest
      // pieces: the Register's leaves at the Old Street's cleft, the whistle's at Seam Nine's crack.
      if (step.has && ![step.has].flat().every((id) => (HERO_STATE.gear ?? []).includes(id))) continue;
      if (step.lacks && [step.lacks].flat().some((id) => (HERO_STATE.gear ?? []).includes(id))) continue;
      if (step.holding && step.holding[1].filter((id) => (HERO_STATE.gear ?? []).includes(id)).length !== step.holding[0]) continue;
      // `wields` (you own this weapon: the Fallen Star humming on the ghost ship) and `unarmed` (you don't).
      if (step.wields && !(HERO_STATE.weapons ?? []).includes(step.wields)) continue;
      if (step.unarmed && (HERO_STATE.weapons ?? []).includes(step.unarmed)) continue;
      // (draft, 12 Dec 2026) `lever` / `noLever`: a room switch by its full key ('mt_11:show_clean', as
      // WORLD_STATE.levers keeps them) is on / off: what an exhibition bout left behind (showBout.js).
      // `test`: a function that has to say yes (the Moat's goldfish, all four spared: the journal's count).
      const levers = WORLD_STATE.levers ?? [];
      if (step.lever && ![step.lever].flat().every((key) => levers.includes(key))) continue;
      if (step.noLever && [step.noLever].flat().some((key) => levers.includes(key))) continue;
      if (step.test && !step.test()) continue;
      this.step = { ...step, t: 0 };
      if (!this.begin(this.step)) return;
    }
  }

  // Returns true when the step is already finished.
  begin(step) {
    switch (step.do) {
      case 'say': {
        const speaker = step.who && step.who !== 'player' ? this.body(step.who) : null;
        const pages = String(step.text ?? '').split(/\n\s*\n/).map((page) => page.trim()).filter(Boolean);
        if (!pages.length) return true;
        // `face` is the speaker's expression (see portraits.js); a page can change it with {sad} and so on.
        // `shake`: the words tremble (a scream, a shout).
        // (The hero has no voice; anyone else sounds like who they are or play: src/audio/voices.js.)
        const voice = speaker && speaker !== this.overworld.player ? speaker.portrait ?? speaker.plays ?? speaker.id : null;
        // `voice`: a recorded line (src/audio/voiceClips.js), by its id.
        this.overworld.textbox.open(pages, speaker?.portrait ?? null, step.face ?? null, { shake: Boolean(step.shake), top: step.top ?? this.textTop, voice, line: step.voice ?? null });
        return false;
      }
      case 'choose': {
        // A question and 2 to 4 options in a CHOICE box (src/ui/choiceBox.js). Whichever is picked
        // (X picks the `cancel` one, else the last), that option's `then` steps play next, then the
        // scene goes on after the choice. { do: 'choose', who: 'haddock', question: 'Where to?',
        // options: [{ text: 'Row on', then: [...steps] }, { text: 'Not yet', cancel: true }] }.
        const asker = step.who && step.who !== 'player' ? this.body(step.who) : null;
        this.overworld.choiceBox.open(step.question ?? 'Where to?', step.options, asker?.portrait ?? null);
        return false;
      }
      case 'pay': {
        // (draft, 12 Dec 2026) Paying for something in a scene (Mother Sprat's rumours, the Moat): { do: 'pay',
        // gold: 15, short: [...steps] }. With enough gold it comes off your purse (a coin sound) and the scene goes
        // on. Short of it, the `short` steps play instead and the rest of the scene is skipped.
        // (draft, 14 Dec 2026) `tokens: -6` gives Blossom Tokens instead (the festival night: Tuppence's mum).
        if (step.tokens != null) {
          addTokens(-step.tokens);
          sfx('buy');
          return true;
        }
        const price = step.gold ?? 0;
        if ((HERO_STATE.gold ?? 0) >= price) {
          HERO_STATE.gold -= price;
          sfx('buy');
        } else {
          this.scene = { ...this.scene, steps: [...this.scene.steps.slice(0, this.index + 1), ...(step.short ?? [])] };
        }
        return true;
      }
      case 'textbox':
        // { top: true }: the words go at the top of the screen from here on
        // (or a say step's own `top`), for when the people are down at the
        // bottom of a room, where the camera can't go any lower. false puts it back.
        this.textTop = Boolean(step.top);
        return true;
      case 'walk':
        // `wait: false`: they set off and the scene goes straight on (two
        // things moving at once: the log and Bramble). `pace` is pixels a second.
        this.claim(step);
        if (step.wait === false) {
          this.background.push(step);
          return true;
        }
        return false;
      case 'leap': {
        // (draft, 7 Dec 2026) A fish jumping out of the water and back in (fishLeap.js). `wait: false` goes on at once.
        const leap = new FishLeap(step);
        this.leaps.push(leap);
        step.leap = leap;
        return step.wait === false;
      }
      case 'toss': {
        // A throw: up in an arc to `to`, then `bounces` smaller hops on from
        // there (each a third as high and half as far), sliding to a stop.
        // `height` is how high the first arc goes (pixels).
        const body = this.body(step.who);
        const start = { x: body.x, y: body.y };
        const end = { x: (step.to.x + 0.5) * T, y: (step.to.y + 1) * T };
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const bounces = step.bounces ?? 2;
        // `airtime`: how many seconds the first arc takes (it's worked out from the height otherwise).
        const hops = [{ from: 0, to: 1, height: step.height ?? 40, seconds: step.airtime }];
        let at = 1;
        let height = step.height ?? 40;
        let reach = 0.35;
        for (let i = 0; i < bounces; i++) {
          height /= 3;
          hops.push({ from: at, to: at + reach, height });
          at += reach;
          reach /= 2;
        }
        step.flight = { start, dx, dy, hops, hop: 0, t: 0, slide: 0 };
        this.claim(step);
        if (step.wait === false) {
          this.background.push(step);
          return true;
        }
        return false;
      }
      case 'face': {
        // `dir`, or `at`: toward someone else in the scene ('player' for you),
        // or a spot ({ x, y }), whichever way is further.
        const body = this.body(step.who);
        const turn = () => {
          if (step.at) {
            const there = typeof step.at === 'string' ? this.body(step.at) : { x: (step.at.x + 0.5) * T, y: (step.at.y + 1) * T };
            const dx = there.x - body.x;
            const dy = there.y - body.y;
            if (dx || dy) body.facing = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
            return;
          }
          body.facing = step.dir ?? 'down';
        };
        turn();
        // (draft, 27 Nov 2026) Still on their way (a walk with `wait: false`, not there yet): they turn when they
        // arrive, not now, or the walk turns them back the way they were going (Bramble left facing sideways).
        const going = this.background.find((g) => g.do === 'walk' && this.body(g.who) === body);
        if (going) going.faceAfter = turn;
        return true;
      }
      case 'emote':
        // `wait: false`: the bubble pops up and the scene goes straight on.
        this.addEmote(this.body(step.who), step.emote ?? '!');
        return step.wait === false;
      case 'act': {
        // Someone does something with their whole body (see ACTS in
        // acts.js): a hop, a start (with a "!"), a look about, a nod, a shake
        // of the head, a shiver, a sigh, a lunge, a crouch (they stay down
        // until a `stand`). The scene waits for it, unless `wait: false`:
        // then the next step starts with it (two people nodding together).
        const body = this.body(step.who);
        body.perform(step.act ?? 'hop');
        if (step.act === 'startle') {
          this.addEmote(body, '!');
          sfx('ambush');
        }
        return step.wait === false;
      }
      case 'wait':
        return false;
      case 'camera':
        // Back to the player, or to a spot, or to someone.
        if (!step.to && (!step.who || step.who === 'player')) step.target = () => this.overworld.player;
        else if (step.to) step.target = () => ({ x: (step.to.x + 0.5) * T, y: (step.to.y + 1) * T });
        else step.target = () => this.body(step.who);
        // (draft, 7 Dec 2026) `cut`: straight there, no pan (a montage's cut, under a wipe).
        if (step.cut) {
          this.cutCamera({ at: step.to ?? null, who: step.to ? null : step.who ?? 'player' });
          return true;
        }
        // Start from wherever the camera is now (a copy, so moving it never moves anyone).
        const from = this.focus ?? this.overworld.player;
        this.focus = { x: from.x, y: from.y };
        return false;
      case 'appear': {
        const body = this.body(step.who);
        if (step.at) {
          body.x = (step.at.x + 0.5) * T;
          body.y = (step.at.y + 1) * T;
        }
        // Someone who swells as they come (`grow`): from now.
        if (body.grow) body.grownAt = performance.now();
        // `instant`: no fade (a swap between two pictures of the same thing).
        if (step.instant) {
          body.hidden = false;
          body.fade = null;
        } else if (body.show) body.show(step.seconds ? step.seconds * 1000 : undefined);
        else body.hidden = false;
        return true;
      }
      case 'leave': {
        const body = this.body(step.who);
        if (step.instant) {
          body.hidden = true;
          body.fade = null;
        } else if (body.hide) body.hide(step.seconds ? step.seconds * 1000 : undefined);
        else body.hidden = true;
        return true;
      }
      case 'animate': {
        // Starts (or with no animation, stops) an animation. With `seconds`,
        // the scene waits that long, then the animation stops. With `once`, it
        // plays through one time and stays on its last frame. With `glow`,
        // the light they give off in the dark changes to that (0 for none:
        // the light going out of the Roost Mother's eyes); with only `glow`
        // and no `animation`, just the light changes and the animation goes on.
        const body = this.body(step.who);
        if (body === this.overworld.player) {
          // The hero plays one too (src/engine/animations.js), drawn in place of
          // their walking frames until another `animate` with no animation.
          body.sceneAnimation = step.animation
            ? { name: step.animation, start: performance.now() / 1000, speed: step.speed ?? DEFAULT_FRAME_SECONDS, once: Boolean(step.once) }
            : null;
          return true;
        }
        // (`dim`: the light takes that many seconds to get there, rather than jumping.)
        if (step.glow !== undefined && step.dim > 0) body.glowing = { from: body.glow, to: step.glow, t: 0, seconds: step.dim };
        else if (step.glow !== undefined) body.glow = step.glow;
        if (step.glow !== undefined && step.animation === undefined) return true;
        body.animation = step.animation || null;
        body.speed = step.speed ?? DEFAULT_FRAME_SECONDS;
        body.once = Boolean(step.once);
        body.animationStart = performance.now() / 1000;
        return !(step.animation && step.seconds > 0);
      }
      case 'vision': {
        // A whole-screen picture in the dark (see visions.js), for dreams:
        // `name` starts one, `mood` changes how it is, and no name ends it.
        // `fade` (seconds) fades it in over what's there, rather than cutting.
        const now = performance.now() / 1000;
        const current = this.overworld.vision;
        if (!step.name) this.overworld.vision = null;
        else if (current?.name === step.name) Object.assign(current, { mood: step.mood ?? 'calm', moodStart: now });
        else this.overworld.vision = { name: step.name, mood: step.mood ?? 'calm', start: now, moodStart: now, fade: step.fade ?? 0 };
        // `hideText: true` keeps the text box out of the way while the vision is up (the compass memories).
        if (step.name && this.overworld.vision && step.hideText !== undefined) this.overworld.vision.hideText = Boolean(step.hideText);
        return true;
      }
      case 'bed':
        // You, in the bed you slept in (see tuckIn in overworldScene.js):
        // `pose` 'sitting', 'lying', or 'up' to get out of it.
        if (step.pose === 'up') this.overworld.getUp?.();
        else this.overworld.sitUp?.(step.pose !== 'lying');
        return true;
      case 'sound':
        if (step.name) sfx(step.name);
        return true;
      case 'game_over':
        // (draft, 7 Dec 2026) The scene ends and the game's over, with these words (`text`), back to the last save
        // (the overworld's wrathfulEnd, as the heralds' wrath does it): the tea-house heron's kitchen.
        this.overworld.gameOverWords = step.text;
        this.overworld.wrathfulEnd = true;
        return true;
      case 'sing':
        // A tune with nobody singing it (the ghost crew's shanty): `notes` (MIDI) one after another, `step`
        // seconds apart, on `voices` (sample sets, default a choir doubled low on cellos). It doesn't wait: put
        // a `wait` after it as long as the tune. (Not a song: a few held notes, like a chime set's.)
        (step.notes ?? []).forEach((midi, i) => {
          for (const [k, sample] of (step.voices ?? ['choir', 'cellos']).entries()) {
            music.chime(sample, k ? midi - 12 : midi, { delay: i * (step.step ?? 0.7), volume: k ? 0.12 : 0.22, seconds: (step.step ?? 0.7) * 1.3, attack: 0.08 });
          }
        });
        return true;
      case 'haunt':
        // The ghost ship (haunt.js, shipList.js): { wake: 'name' } sends a sleeping ghost after you,
        // { lantern: 'on' | 'off' }, { dip: seconds } the lights go low, { whisper: 'words' }, { list: 'port' | 'star' | 'toggle' }.
        this.overworld.haunt?.run(step);
        return true;
      case 'gust':
        // (draft, 28 Nov 2026) A big gust: `strength` (0 to 1) for about `seconds`. In a windy room (gorgeWind.js) it
        // blasts across the screen, whips coats and hair, swells the roar and jolts the view; anywhere else the
        // place's sound just rushes with it. The scene goes straight on.
        if (this.overworld.gorgeWind) this.overworld.gorgeWind.blast(step.strength ?? 1, step.seconds ?? 2.6);
        else music.gustCue(step.strength ?? 1);
        return true;
      case 'vista': {
        // (draft, 11 Dec 2026) { do: 'vista', snow: 1, seconds: 5 }: the white on the mountain behind the valley
        // creeps that far down over `seconds` (tsukiVista.js). The scene goes straight on.
        const ow = this.overworld;
        const vista = ow.roomData?.vista;
        if (vista) ow.vistaSnowSlide = { room: ow.roomData.id, from: ow.vistaSnow?.(vista) ?? 0, to: step.snow ?? 1, start: ow.time, seconds: step.seconds ?? 4 };
        return true;
      }
      case 'skyText':
      case 'narrate': {
        // (draft, 11 Dec 2026) { do: 'narrate', text: '* The sea. All of it.', at: { x, y } }: words over the world,
        // no box (narration.js has the rest). Waits till typed and held, unless `wait: false`.
        const shown = this.overworld.narration?.show(step);
        step.untilDone = shown?.untilDone ?? 0;
        return step.wait === false || !shown;
      }
      case 'quake':
        // The screen shakes, `amount` pixels for `seconds` (the Warden coming down).
        this.overworld.shakeCamera?.(step.amount ?? 3, step.seconds ?? 0.5);
        return true;
      case 'time':
        // The sun goes to `of` (0 sunrise, 0.25 noon, 0.5 sunset, 0.75 midnight) and the clock
        // carries on from there: Chapter 4 opens on a sunny morning whatever time it was.
        // (draft) With `seconds`, the light slides there over that long instead (the scene goes
        // straight on): for a scene whose words say what time it is (daylight.js).
        if (step.seconds && this.overworld.slideClock) this.overworld.slideClock(((((step.of ?? 0.1) - 0.08) % 1 + 1) % 1) * DAY_SECONDS, step.seconds);
        else WORLD_STATE.playSeconds = ((((step.of ?? 0.1) - 0.08) % 1 + 1) % 1) * DAY_SECONDS;
        return true;
      case 'clock':
        // (draft, 7 Dec 2026) { do: 'clock', free: true }: a room that holds its hour still (`dayNight: 0.3`) lets
        // the sun go for the scene, so `time` and `shot` can move it (a training montage: dawn to dusk in one
        // garden). { do: 'clock', free: false } puts the room's hour and the world's clock back as they were;
        // the scene's end does that too, however it ends.
        this.freeClock(step.free !== false);
        return true;
      case 'see': {
        // (draft, 7 Dec 2026) Counts a scene as seen now, mid-scene, and lets the room catch up (props in or out,
        // `tileSwaps`): so a bridge built in the dark is there when the picture comes back.
        WORLD_STATE.seenScenes ??= [];
        for (const id of [step.id ?? this.scene.id].flat()) if (!WORLD_STATE.seenScenes.includes(id)) WORLD_STATE.seenScenes.push(id);
        this.overworld.room?.refreshShowsUp?.();
        // (draft, 6 Dec 2026) A character the scene is playing may have just been swapped for their "after" self
        // (the bridge keeper once the bar's up): the new one stays hidden behind the actor too, not drawn twice.
        const props = this.overworld.room?.props ?? [];
        for (const standIn of this.standIns) {
          const { actor, prop } = standIn;
          const now = props.find((p) => p !== prop && p.character === actor.plays && !p.hidden);
          if (!now) continue;
          now.hidden = true;
          if (!props.includes(prop)) standIn.prop = now;
        }
        return true;
      }
      case 'weather':
        // The room's snow and fog fade to `to` (0 gone, 1 as the room has
        // them) over `seconds`; the scene goes straight on while it fades.
        this.overworld.fadeWeather?.(step.to ?? 0, step.seconds ?? 2);
        return true;
      case 'give': {
        // (The words go where the scene's `textbox` step put them: top or bottom.)
        // A keepsake or a tool (src/data/gear.js), with its own words in
        // interactions/gear.txt, or an item for your bag.
        if (GEAR[step.item]) {
          giveGear(step.item);
          sfx('heal');
          this.overworld.textbox.open(textSection('interactions/gear.txt', `got_${step.item}`), null, null, { top: this.textTop });
          return false;
        }
        // A weapon or armor (Ves's mended coat, from Bryony), as from a chest.
        const slot = ARMOR[step.item] ? 'armor' : WEAPONS[step.item] ? 'weapon' : null;
        if (slot) {
          const list = slot === 'armor' ? HERO_STATE.armors : HERO_STATE.weapons;
          if (!list.includes(step.item)) list.push(step.item);
          sfx('heal');
          const { name } = (slot === 'armor' ? ARMOR : WEAPONS)[step.item];
          const wielder = wielderOf(slot, step.item);
          const forWhom = wielder !== HERO && inParty(wielder) ? ` It's for ${MEMBERS[wielder].name}.` : '';
          this.overworld.textbox.open([`You got the ${name}!${forWhom} Put it on from EQUIP (press C).`], null, null, { top: this.textTop });
          return false;
        }
        const item = ITEMS[step.item];
        if (!item) return true;
        const got = giveItem(step.item);
        if (got) sfx('heal');
        this.overworld.textbox.open([got === 'stored' ? `You got ${item.name}. Your bag is full, so it went to storage.`
          : got ? `You got ${item.name}.` : `You'd take the ${item.name}, but you've nowhere to put it.`], null, null, { top: this.textTop });
        return false;
      }
      case 'battle': {
        // The encounter plays first (see ENCOUNTER), then the scene ends there.
        music.play(null);
        sfx('flare');
        step.dings = 0;
        // The one in the spotlight comes at you, and you start.
        const foe = step.who && !step.still ? this.body(step.who) : null;
        if (foe && foe !== this.overworld.player) {
          const { player } = this.overworld;
          const d = Math.hypot(player.x - foe.x, player.y - foe.y) || 1;
          foe.perform('lunge', { x: (player.x - foe.x) / d, y: (player.y - foe.y) / d });
          player.perform?.('startle');
          step.lunged = true;
        }
        return false;
      }
      case 'end_chapter':
        // A card between chapters; then on into `room` (at `spawn`), or the title screen without one.
        this.endChapter = step;
        this.finish();
        return false;
      case 'practice':
        // (draft, 7 Dec 2026) { do: 'practice', kind: 'course' }: the scene ends here and a practice bout with the
        // dojo's straw dummies starts ('dummy'), or the dummy course ('course'): src/overworld/dojoPractice.js.
        this.practice = step;
        this.finish();
        return false;
      case 'minigame':
        // (draft, 15 Dec 2026) { do: 'minigame', game: 'pound', next: 'scene id' }: the scene ends here and that game
        // (src/minigames/index.js, MOAT_GAMES) takes the screen; when it hands the room back, `next` plays (not `after`, which is the step's own condition) (the contest's rounds).
        this.minigame = step;
        this.finish();
        return false;
      case 'go_on':
        // The end of a stinger that was played on its own (end_chapter's
        // `postCredits`): the scene ends and the game goes on to whatever was
        // waiting behind it, the title screen.
        this.goOn = true;
        this.finish();
        return false;
      case 'sleep':
        // (draft, 12 Dec 2026) { do: 'sleep', bed: { x, y }, dream: 'scene id' }: the scene ends and you go to bed
        // in the bed at that tile, as if you'd used it (no words first): the dark, the dream and its wake scene.
        this.sleep = step;
        this.finish();
        return false;
      case 'goto':
        // Off into another room (`room`, at `spawn`), as through a door: the
        // scene ends here. Jumping down a well, say.
        this.goto = step;
        this.finish();
        return false;
      case 'music':
        // `section`: start the song at one of its sections (any song's named part).
        music.play(step.song || null, null, step.section ?? null);
        return true;
      case 'parade':
        // (draft, 15 Dec 2026) The festival parade (parade.js): { do: 'parade', pass: 9, seconds: 3.4 } rolls what's
        // ahead of you on past; `hush: [tracks], seconds` drops instruments out of the song; `free: true` ends the float job.
        this.overworld.parade?.command(step);
        return true;
      case 'fireworks':
        // (draft, 15 Dec 2026) The festival's fireworks and the moat's freeze (fireworkShow.js): { do: 'fireworks',
        // shell: 'ring', x: 22, y: 3, color: 'pink' }, { freeze: 1.6 }, { turn: 4 }. The scene goes straight on.
        // `start: true` starts the show's clock (start the song in the step before); `at: 18` waits till the show is
        // that many seconds in (by the song's own clock while it plays, so the bangs land on its gaps).
        if (!this.skipping) this.overworld.fireworkShow?.command(step);
        return step.at === undefined || this.skipping || !this.overworld.fireworkShow;
      case 'ambience':
        // The sounds of the place change for a while (`name`, one of AMBIENCES in
        // src/audio/music.js: the town hall full for the meeting), under the same
        // song. Without a name, back to the room's own. (When the scene ends, the
        // room's own comes back anyway.)
        music.setAmbience(step.name ?? this.overworld.ambience ?? null);
        return true;
      case 'stage':
        this.stage.apply(step);
        return true;
      case 'hold': {
        // `who` takes hold of `what` (someone else in the scene): from now on
        // `what` stands right where `who` does, goes wherever they go, and is
        // drawn just in front of them. Give them animations made to line up
        // (the Usurper's 'usurper_grab' and Ves's 'ves_held': each in their
        // own sprite, so she's never part of his). With no `what`, `who` lets go.
        // `offset: { x, y }` (pixels) holds them a little off to one side; the
        // player can be held too (`what: 'player'`, riding Gubb's punt); and
        // `also: true` takes hold of one more without letting go of the rest.
        // `behind: true` draws them just behind instead (riding in a boat).
        const holder = this.body(step.who);
        if (!step.also) {
          for (const actor of this.actors.values()) if (actor.heldBy === holder) actor.heldBy = null;
          if (this.heldPlayer?.holder === holder) this.heldPlayer = null;
        }
        if (step.what === 'player') this.heldPlayer = { holder, offset: step.offset ?? { x: 0, y: 0 } };
        else if (step.what) {
          const held = this.body(step.what);
          held.heldBy = holder;
          held.holdOffset = step.offset ?? null;
          held.holdBehind = Boolean(step.behind);
        }
        this.carry();
        return true;
      }
      case 'join':
        // `who` is a party member id (src/characters/party.js), not a scene actor.
        if (joinParty(step.who)) this.overworld.addFollower?.(step.who);
        return true;
      case 'leave_party':
        leaveParty(step.who);
        this.overworld.removeFollower?.(step.who);
        return true;
      case 'hurt':
        // `who` is a party member id, like 'join'. { on: true } and they're
        // hurt (half their HP, and their own SPELLS for it: see `hurt` on
        // MEMBERS in party.js) until a { on: false } step heals them.
        setHurt(step.who, step.on !== false);
        // Whoever's playing them walks in what they wear now (the crutch, or not).
        for (const actor of this.actors.values()) if (actor.plays === step.who && actor.frames) actor.frames = memberFrames(step.who);
        return true;
      case 'sink': {
        // { do: 'sink', who: 'ves_sea', depth: 18, seconds: 4, line: 10 }: someone in the sea
        // goes down (or, with a smaller depth, comes up) to `depth` pixels under where they
        // were, over `seconds`. `line`: how far above their feet the surface is. `fade`: how
        // deep they are when they're gone from sight. depth null: out of the water again.
        // The scene goes straight on.
        const body = this.body(step.who);
        // (draft, 2026-11-22) The hero in the water: his own frames let down into it and cut off at the
        // surface (the bog's `sinking`, worked from a depth in pixels here), with the water lapping round.
        if (body === this.overworld.player) {
          const from = this.heroSink ? this.heroSinkDepth() : 0;
          this.heroSink = step.depth === null ? null : { from, to: step.depth ?? 0, t: 0, seconds: step.seconds ?? 0 };
          if (!this.heroSink) body.sinking = 0;
          return true;
        }
        if (step.depth === null) {
          body.sink = null;
          return true;
        }
        const from = body.sink ? body.sinkDepth : 0;
        body.sink = { line: step.line ?? body.sink?.line ?? 10, fade: step.fade ?? body.sink?.fade, from, to: step.depth ?? 0, t: 0, seconds: step.seconds ?? 0 };
        return true;
      }
      case 'press':
        // { do: 'press', seconds: 3, text: 'Hold on.', glow: 'player' }: the
        // player holds Z (confirm) and a bar fills; let go and it slips back
        // (a third as fast). The scene waits till it's full. `text` is shown
        // over the bar; `glow` (an actor id, or 'player') sets the stage's
        // light pouring out of them, as bright as the bar is full (stageShow.js).
        // `quiet`: no words and no bar, only a small "Hold Z" coming up after a while;
        // `light` (an actor id, or 'player'): the light in the hero (tideFx.js) as the
        // meter. `from` and `upto` take it part of the way (two steps with something
        // between); `slip`: how many times slower it slips back than it fills.
        step.charge = step.from ?? 0;
        return false;
      case 'take':
        // { do: 'take', item: 'haddocks_bell' }: a keepsake leaves you (knocked
        // off in the wave; somebody else keeps it now). Nothing is said: the
        // scene says it.
        if (HERO_STATE.gear) HERO_STATE.gear = HERO_STATE.gear.filter((id) => id !== step.item);
        // (draft, 12 Dec 2026) `fromBag: [ids]`: the first of these in your bag goes (one bun for the Society's
        // sleeping member, mt_11). Use a `test` on the steps that need you to have one.
        if (step.fromBag) {
          const at = HERO_STATE.items.findIndex((id) => [step.fromBag].flat().includes(id));
          if (at >= 0) HERO_STATE.items.splice(at, 1);
        }
        return true;
      case 'reforge':
        // { do: 'reforge', smith: 'orla_forge', marks: 'isles_star_held' }: that smith's
        // reforge of the Fallen Star (src/data/fallenStar.js), the same as from her shop's
        // TALK: the piece goes into the sword. `marks`: a scene to count as watched with it
        // (the one the shop would play after, so it never plays twice). Nothing happens if
        // the reforge isn't ready (the scene's trigger checks that first: `forge`).
        if (reforgeAt(step.smith)) {
          // (No jingle here: the show that follows (`forge_show`) has the sting.)
          WORLD_STATE.seenScenes ??= [];
          for (const id of [step.marks ?? []].flat()) if (!WORLD_STATE.seenScenes.includes(id)) WORLD_STATE.seenScenes.push(id);
        }
        return true;
      case 'forge_show':
        // { do: 'forge_show', smith: 'orla_forge' }: the big show for that smith's reforge of the
        // Fallen Star (src/overworld/reforgeShow.js): the forge, slow-motion hammer strikes, the shard
        // sinking in, the new name. Purely a show: the reforge itself is `reforge` (or the shop's
        // TALK topic), done before it. It ends by itself, so it can never hold the scene.
        step.show = new ReforgeShow(step.smith, { quiet: Boolean(this.skipping) });
        return false;
      case 'learn':
        // { do: 'learn', skill: 'nova' }: gives the hero a skill for free, no points
        // (Nova wakes this way, at the end of chapter 5).
        if (!HERO_STATE.skills.includes(step.skill)) HERO_STATE.skills.push(step.skill);
        // A spell it teaches goes straight into one of the hero's SPELL NOTCHES.
        notchSkill(step.skill);
        return true;
      case 'save':
        // Saves where you're standing, like a save point (between the two
        // fights at the Hero's Gate, so losing the second doesn't mean the
        // first all over again).
        saveGame(this.overworld.roomData.id, { x: Math.floor(this.overworld.player.x / T), y: Math.floor((this.overworld.player.y - 1) / T) });
        return true;
      case 'piggyback':
        // `who` is a party member id to carry on your back from now on (Ves,
        // hurt, in the Lantern Marsh), or null to put them down: see
        // Player.carrying. You walk slower, and can't run, jump or climb.
        this.overworld.carry?.(step.who ?? null);
        return true;
      case 'slow':
        // { do: 'slow', rate: 0.25 }: slow motion from here (the sea coming through the door at the
        // tower's foot, the hero throwing himself in front of it). Walks, tosses, waits, the stage's
        // effects and animations all run at `rate`; sounds, text and the player's hold on Z don't.
        // { do: 'slow', rate: 1 } (or no rate) is real time again.
        this.timeScale = step.rate ?? 1;
        return true;
      case 'wipe':
        // (draft, 7 Dec 2026) A montage's wipe (editFx.js): waits till the view is covered.
        this.edit.apply(step);
        return false;
      case 'shot':
        // (draft, 7 Dec 2026) A wipe, then under it the camera cut and the new hour (see the top of this file).
        this.edit.apply({ ...step, do: 'wipe', style: step.wipe ?? 'petals' });
        return false;
      case 'grade':
      case 'letterbox':
      case 'flash':
      case 'zoom':
      case 'freeze':
      case 'caption':
        // (draft, 29 Nov 2026) The edit's cuts (see the top of this file, and editFx.js). None of them waits.
        this.edit.apply(step);
        return true;
      default:
        throw new Error(`Cutscene '${this.scene.id}' has a step it doesn't know: '${step.do}'`);
    }
  }

  update(dt, input) {
    if (this.done) return;
    if (this.skippable && !this.skipping) {
      // (Not counted until the key has been let go once since the scene began,
      // so running into it with the key down doesn't skip it by accident.)
      const down = input.isDown('skip');
      if (!down) this.skipArmed = true;
      this.skipHeld = down && this.skipArmed ? this.skipHeld + dt : 0;
      if (this.skipHeld >= SKIP_HOLD_SECONDS) {
        this.skipThrough();
        return;
      }
    }
    // Slow motion (a `slow` step): everything in the scene runs at `timeScale`, except the
    // player's own hold on Z in a `press` step, which keeps real time.
    const realDt = dt;
    // (draft, 29 Nov 2026) A freeze-frame stops everyone in the scene dead, but the steps themselves (text,
    // waits) go on in real time.
    const frozen = this.edit.frozen;
    dt *= frozen ? 0 : this.timeScale ?? 1;
    this.edit.update(realDt);
    const step = this.step;
    step.t += frozen ? realDt : dt;
    for (const emote of this.emotes) emote.t += dt;
    this.stage.update(dt, this.overworld.camera, (id) => this.body(id));
    for (const actor of this.actors.values()) if (actor.sink) actor.sink.t += dt;
    for (const actor of this.actors.values()) {
      const g = actor.glowing;
      if (!g) continue;
      g.t += dt;
      const k = Math.min(1, g.t / g.seconds);
      actor.glow = g.from + (g.to - g.from) * smooth(k);
      if (k >= 1) actor.glowing = null;
    }
    if (this.heroSink) {
      this.heroSink.t += dt;
      // (`sinking` is a share of his frame's height, about 26 px with the gap under it.)
      this.overworld.player.sinking = Math.max(0, this.heroSinkDepth()) / 26;
    }
    this.background = this.background.filter((going) => !(going.do === 'toss' ? this.toss(going, dt) : this.walk(going, dt)));
    this.emotes = this.emotes.filter((emote) => emote.t < EMOTE_SECONDS);
    for (const leap of this.leaps) leap.update(dt);
    this.leaps = this.leaps.filter((leap) => !leap.done);

    let finished = false;
    switch (step.do) {
      case 'say':
      case 'give':
        // (Already closed when a skip shuts it.)
        if (this.overworld.textbox.isOpen) this.overworld.textbox.update(frozen ? realDt : dt, input);
        finished = !this.overworld.textbox.isOpen;
        break;
      case 'choose': {
        const picked = this.overworld.choiceBox.update(dt, input);
        if (picked >= 0) {
          const then = step.options[picked].then ?? [];
          this.scene = { ...this.scene, steps: [...this.scene.steps.slice(0, this.index + 1), ...then, ...this.scene.steps.slice(this.index + 1)] };
          finished = true;
        }
        break;
      }
      case 'walk':
        finished = this.walk(step, dt);
        break;
      case 'toss':
        finished = this.toss(step, dt);
        break;
      case 'leap':
        finished = !step.leap.flying;
        break;
      case 'emote':
        finished = step.t >= EMOTE_SECONDS;
        break;
      case 'act':
        finished = step.t >= actLength(step.act ?? 'hop');
        break;
      case 'wait': {
        // (draft, 12 Dec 2026) `song: true` counts the playing song's own seconds instead (a dream cut to its
        // music); with no sound it counts as usual, and it never waits more than 20 s past its time.
        const songAt = step.song ? music.songTime : null;
        finished = songAt !== null && songAt !== undefined && !music.current?.ended
          ? songAt >= (step.seconds ?? 0.5) || step.t >= (step.seconds ?? 0.5) + 20
          : step.t >= (step.seconds ?? 0.5);
        break;
      }
      case 'fireworks':
        finished = this.skipping || !this.overworld.fireworkShow || this.overworld.fireworkShow.clock() >= step.at;
        break;
      case 'skyText':
      case 'narrate':
        // Z hurries the typing; skipping the scene takes the words away.
        if (input.wasPressed('confirm')) this.overworld.narration?.update(0, true);
        finished = step.t >= step.untilDone || !this.overworld.narration?.busy;
        if (this.skipping) this.overworld.narration?.clear();
        break;
      case 'animate':
        finished = step.t >= step.seconds;
        // One played `once` keeps its last frame; a looping one stops.
        if (finished && !step.once) this.body(step.who).animation = null;
        break;
      case 'camera':
        finished = this.pan(step, dt);
        break;
      case 'press': {
        // (Skipping, nobody's holding anything: it's simply done.)
        const held = input.isDown('confirm');
        const seconds = step.seconds ?? 3;
        const upto = step.upto ?? 1;
        step.held = held ? 0 : (step.held ?? 0) + realDt;
        step.charge = this.skipping ? upto : Math.max(step.from ?? 0, Math.min(upto, step.charge + (held ? realDt / seconds : -realDt / (seconds * (step.slip ?? 3)))));
        if (step.glow) this.stage.glow = { who: step.glow, power: step.charge };
        if (step.light) this.stage.fx.light = { who: step.light, power: step.charge };
        finished = step.charge >= upto;
        break;
      }
      case 'forge_show':
        step.show.update(dt, input, this.skipping);
        finished = step.show.done;
        break;
      case 'wipe':
        finished = this.edit.wipeCovered();
        break;
      case 'shot':
        if (this.edit.wipeCovered()) {
          this.cutCamera({ at: step.at ?? null, who: step.who ?? null });
          if (step.time !== undefined) WORLD_STATE.playSeconds = ((((step.time) - 0.08) % 1 + 1) % 1) * DAY_SECONDS;
          // `grade` ('dawn', 'noon', 'dusk', 'night'): the montage's colour for the hour, set under the wipe.
          if (step.grade) this.edit.apply({ do: 'grade', to: step.grade, seconds: 0 });
          if (step.toTime !== undefined && step.slide && this.overworld.slideClock) this.overworld.slideClock((((step.toTime - 0.08) % 1 + 1) % 1) * DAY_SECONDS, step.slide);
          finished = true;
        }
        break;
      case 'battle':
        if (step.lunged && !step.jolted && step.t >= LUNGE_JOLT) {
          step.jolted = true;
          sfx('pounce');
          this.overworld.shakeCamera?.(2, 0.25);
        }
        while (step.dings < ENCOUNTER.blinks.length && step.t >= ENCOUNTER.blinks[step.dings]) {
          sfx('soul');
          step.dings++;
        }
        if (step.t >= ENCOUNTER.end) {
          // The scene ends here; the overworld runs the battle, then plays the
          // `spared` or `defeated` scene after it (see OverworldScene.storyBattle).
          this.battle = step;
          this.finish();
        }
        return;
      default:
        finished = true;
    }
    this.carry();
    if (finished) this.advance();
  }

  // Whoever is held (the `hold` step) moves with whoever holds them.
  carry() {
    for (const actor of this.actors.values()) {
      const holder = actor.heldBy;
      if (!holder) continue;
      actor.x = holder.x + (actor.holdOffset?.x ?? 0);
      actor.y = holder.y + (actor.holdOffset?.y ?? 0);
      actor.lift = holder.lift ?? 0;
    }
    if (this.heldPlayer) {
      const { holder, offset } = this.heldPlayer;
      this.overworld.player.x = holder.x + offset.x;
      this.overworld.player.y = holder.y + offset.y;
    }
  }

  // Walks in a straight line to the tile, at walking pace. Scripted walks go
  // where they're told, through anything in the way.
  // A thrown thing in flight (the `toss` step). Returns true once it's come to rest.
  toss(step, dt) {
    const body = this.body(step.who);
    const f = step.flight;
    const hop = f.hops[f.hop];
    // The hero is lifted by their own height off the ground (`z`); an actor by `lift`.
    const raise = (pixels) => {
      if (body === this.overworld.player) body.z = pixels;
      else body.lift = pixels;
    };
    if (!hop) {
      // Skidding the last little way in the snow, then still.
      raise(0);
      return true;
    }
    // Higher hops take longer: like falling under gravity.
    const seconds = hop.seconds ?? 0.18 + Math.sqrt(hop.height) * 0.07;
    f.t = Math.min(seconds, f.t + dt);
    const k = f.t / seconds;
    const along = hop.from + (hop.to - hop.from) * k;
    const total = f.hops[f.hops.length - 1].to;
    // `sway` (pixels): drifting from side to side on the way, less and less (floating down).
    const sway = step.sway && f.hop === 0 ? Math.sin(k * Math.PI * 2 * (step.sways ?? 2)) * step.sway * (1 - k * 0.6) : 0;
    body.x = f.start.x + f.dx * (along / total) + sway;
    body.y = f.start.y + f.dy * (along / total);
    raise(Math.sin(k * Math.PI) * hop.height);
    if (k >= 1) {
      raise(0);
      sfx(f.hop === 0 ? 'hit' : 'type');
      f.hop++;
      f.t = 0;
      // Settled: it stops spinning (unless the toss says to `keep` its
      // animation: Ves, flat on the floor where she dived).
      if (f.hop >= f.hops.length && !step.keep) body.animation = null;
    }
    return false;
  }

  walk(step, dt) {
    const body = this.body(step.who);
    const isPlayer = body === this.overworld.player;
    // (draft, 27 Nov 2026) `via`: tiles to pass on the way, in order, so a walk goes round the furniture
    // instead of straight through it (not with `ease`).
    if (step.via && !step.legs && !step.ease) step.legs = step.via.map((tile) => ({ ...tile }));
    const goal = step.legs?.length ? step.legs[0] : step.to;
    const goalX = (goal.x + 0.5) * T;
    const goalY = (goal.y + 1) * T;
    const dx = goalX - body.x;
    const dy = goalY - body.y;
    const distance = Math.hypot(dx, dy);
    // `fast` hurries: twice the pace.
    const stride = (step.pace ?? (isPlayer ? PLAYER_SPEED : ACTOR_SPEED) * (step.fast ? 2 : 1)) * dt;
    // Whatever they were doing, they stop to walk, unless the walk says to
    // `keep` it (the Roost Mother falling, frozen in her last frame).
    if (!isPlayer && !step.keep) body.animation = null;
    if (step.ease) return this.glide(step, dt, body, goalX, goalY, distance, stride / dt);
    if (distance <= stride) {
      body.x = goalX;
      body.y = goalY;
      if (step.legs?.length) {
        step.legs.shift();
        return false;
      }
      this.setWalking(body, false, step);
      step.faceAfter?.();
      return true;
    }
    body.x += (dx / distance) * stride;
    body.y += (dy / distance) * stride;
    if (isPlayer) {
      body.facing = chooseFacing(Math.sign(Math.round(dx)), Math.sign(Math.round(dy)), body.facing);
      body.animationTime += dt;
    } else if (Math.abs(dy) > Math.abs(dx)) {
      // Mostly up or down: away from us (their back) or toward us.
      body.facing = dy < 0 ? 'up' : 'down';
    } else if (Math.abs(dx) > 0.5) {
      body.facing = dx < 0 ? 'left' : 'right';
    }
    this.setWalking(body, true, step);
    return false;
  }

  // A walk with `ease` (see GLIDES): the same journey in the same time as the plain walk, but
  // gathering speed and slowing down rather than sliding at one pace. `arc` (pixels) lifts them
  // in a curve on the way (something thrown or flying).
  glide(step, dt, body, goalX, goalY, distance, pace) {
    const isPlayer = body === this.overworld.player;
    if (!step.gliding) step.gliding = { x: body.x, y: body.y, seconds: distance / pace, far: distance, t: 0 };
    const g = step.gliding;
    g.t += dt;
    const k = g.seconds > 0 ? Math.min(1, g.t / g.seconds) : 1;
    const dx = goalX - g.x;
    const dy = goalY - g.y;
    const raise = (pixels) => {
      if (!step.arc) return;
      if (isPlayer) body.z = pixels;
      else body.lift = pixels;
    };
    if (k >= 1) {
      body.x = goalX;
      body.y = goalY;
      raise(0);
      this.setWalking(body, false, step);
      step.faceAfter?.();
      return true;
    }
    const along = (GLIDES[step.ease] ?? GLIDES.both)(k, g.far);
    body.x = g.x + dx * along;
    body.y = g.y + dy * along;
    raise(Math.sin(k * Math.PI) * step.arc);
    // They face the way the whole journey goes (a draw-back first doesn't turn them round).
    if (isPlayer) {
      body.facing = chooseFacing(Math.sign(Math.round(dx)), Math.sign(Math.round(dy)), body.facing);
      body.animationTime += dt;
    } else if (Math.abs(dy) > Math.abs(dx)) body.facing = dy < 0 ? 'up' : 'down';
    else if (Math.abs(dx) > 0.5) body.facing = dx < 0 ? 'left' : 'right';
    this.setWalking(body, true, step);
    return false;
  }

  setWalking(body, walking, step = this.step) {
    if (body === this.overworld.player) {
      body.moving = walking;
      if (!walking) {
        body.animationTime = 0;
        body.x = Math.round(body.x);
        body.y = Math.round(body.y);
      }
    } else {
      body.walking = walking;
      body.running = walking && Boolean(step?.fast);
    }
  }

  // Slides the camera toward its target; when it gets back to the player, it follows them again.
  pan(step, dt) {
    const target = step.target();
    const dx = target.x - this.focus.x;
    const dy = target.y - this.focus.y;
    const distance = Math.hypot(dx, dy);
    const stride = CAMERA_SPEED * dt;
    // `ease`: the same pan in the same time, but it starts and stops gently. (draft, 6 Dec 2026) With `seconds`,
    // it takes that long instead: a slow drift (a breather on a bench, breather.js).
    if (step.ease) {
      if (!step.panning) step.panning = { x: this.focus.x, y: this.focus.y, seconds: step.seconds ?? distance / CAMERA_SPEED, t: 0 };
      const p = step.panning;
      p.t += dt;
      const k = p.seconds > 0 ? Math.min(1, p.t / p.seconds) : 1;
      if (k < 1) {
        const e = GLIDES.both(k);
        this.focus.x = p.x + (target.x - p.x) * e;
        this.focus.y = p.y + (target.y - p.y) * e;
        return false;
      }
    }
    if (distance <= stride || step.panning) {
      // Back on the player: follow them again. On someone in the scene: keep
      // following them as they move. On a spot: stay there.
      if (target === this.overworld.player) this.focus = null;
      else this.focus = step.who && !step.to ? target : { x: target.x, y: target.y };
      return true;
    }
    this.focus.x += (dx / distance) * stride;
    this.focus.y += (dy / distance) * stride;
    return false;
  }

  // (draft, 7 Dec 2026) The camera straight onto a spot (`at`, a tile) or someone (`who`, followed), no pan.
  cutCamera({ at = null, who = null }) {
    if (at) this.focus = { x: (at.x + 0.5) * T, y: (at.y + 1) * T };
    else if (who && who !== 'player') this.focus = this.body(who);
    else if (who === 'player') this.focus = null;
    this.overworld.followCamera?.(this.cameraPoint);
  }

  // What the camera should centre on.
  get cameraPoint() {
    return this.focus ?? this.overworld.player;
  }

  // Skipping: the rest of the scene plays out at once, silently, every page
  // closed, so whatever it does (joins, gifts, music, flags, a battle at the
  // end) still happens.
  skipThrough() {
    this.skipping = true;
    // (draft, 12 Dec 2026) A tune the scene had already started (`sing`) stops with it.
    music.stopChimes?.();
    music.hushed = true;
    const { textbox } = this.overworld;
    const still = { isDown: () => false, wasPressed: () => false };
    try {
      for (let i = 0; i < SKIP_MAX_TICKS && !this.done; i++) {
        while (textbox.isOpen) textbox.nextPage();
        this.update(SKIP_TICK, still);
      }
    } finally {
      music.hushed = false;
    }
    // Whatever was still fading or shaking is over, as it would be by now.
    this.overworld.tickWeather?.(1e6);
    this.overworld.shake = null;
  }

  // (draft, 7 Dec 2026) The `clock` step: lets go of the room's held hour (keeping the world's clock to put
  // back), or puts both back.
  freeClock(free) {
    if (free && this.heldClock === undefined) {
      this.heldClock = WORLD_STATE.playSeconds ?? 0;
      holdTimeOfDay(null);
    } else if (!free && this.heldClock !== undefined) {
      WORLD_STATE.playSeconds = this.heldClock;
      this.heldClock = undefined;
      this.overworld.clockSlide = null;
      holdTimeOfDay(heldHourOf(this.overworld.roomData));
    }
  }

  finish() {
    this.done = true;
    this.freeClock(false);
    // (draft, 29 Nov 2026) No bars, zoom, freeze or card left behind, however the scene ended.
    this.edit.reset();
    this.timeScale = 1;
    markWatched(this.scene.id);
    // A scene can mark other scenes as seen (`sees`) or not seen any more
    // (`unsees`), so things that appear `after` or `until` them come and go
    // with the story: Gubb's punt moored on the east shore, or the west one.
    WORLD_STATE.seenScenes ??= [];
    for (const id of this.scene.sees ?? []) if (!WORLD_STATE.seenScenes.includes(id)) WORLD_STATE.seenScenes.push(id);
    if (this.scene.unsees) WORLD_STATE.seenScenes = WORLD_STATE.seenScenes.filter((id) => !this.scene.unsees.includes(id));
    this.overworld.vision = null;
    this.overworld.player.moving = false;
    this.overworld.player.sceneAnimation = null;
    // Room characters stay where the scene left them, or stay gone if they left
    // (until you come back into the room).
    const { player } = this.overworld;
    for (const { actor, prop } of this.standIns) {
      if (actor.hidden || actor.fade?.to === 0) continue;
      const [fromX, fromY] = [prop.x / T, prop.y / T];
      prop.hidden = false;
      prop.animation = actor.animation;
      prop.speed = actor.speed;
      prop.moveToTile(Math.floor((actor.x - (actor.centered ? prop.width / 2 - T / 2 : 0)) / T), Math.floor((actor.y - 1) / T));
      // Never leave them standing on the player (they'd be stuck): back to their spot.
      if (prop.overlaps(player.x - 5, player.y - 6, player.x + 5, player.y)) prop.moveToTile(fromX, fromY);
    }
    for (const { actor, follower } of this.memberStandIns) {
      // One who left in the scene has gone on ahead, or stays somewhere in the
      // room as part of it (see `leavesAhead`): out of sight as a follower.
      if (actor.hidden || actor.fade?.to === 0 || this.scene.leavesAhead?.who === follower.id) continue;
      follower.hidden = false;
      follower.warpTo(actor.x, actor.y);
    }
    for (const actor of this.actors.values()) actor.hidden = true;
  }

  // The lead-in to a story battle (see ENCOUNTER), over the whole room.
  drawEncounter(ctx, camera, step) {
    const t = step.t;
    const ease = (x) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
    const { player } = this.overworld;
    const chest = { x: player.x - camera.x, y: player.y - 10 - camera.y };
    const foe = step.who ? this.body(step.who) : null;
    // (22 November 2026) `aim: [dx, dy]` on the step: where their light is, from their feet, for a picture that
    // isn't centred on them (Madam Fairweather's, figureheadMeets.js).
    const flame = foe && (step.aim ? { x: foe.x + step.aim[0] - camera.x, y: foe.y + step.aim[1] - camera.y }
      : { x: foe.x - camera.x, y: foe.y - (foe.sprites?.right.height ?? 24) * 0.6 - camera.y });

    // The dark closing in to a spotlight around you both.
    const close = ease(t / ENCOUNTER.darken);
    const cx = flame ? (chest.x + flame.x) / 2 : chest.x;
    const cy = flame ? (chest.y + flame.y) / 2 : chest.y;
    const tight = (flame ? Math.hypot(flame.x - chest.x, flame.y - chest.y) / 2 : 0) + 30;
    const radius = 420 + (tight - 420) * close;
    const dark = ctx.createRadialGradient(cx, cy, radius * 0.55, cx, cy, radius);
    dark.addColorStop(0, 'rgba(0, 0, 0, 0)');
    dark.addColorStop(1, `rgba(0, 0, 0, ${(0.94 * close).toFixed(3)})`);
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

    // Their light flaring up, with embers rising off it.
    const lit = Math.min(1, t / 0.8) * (1 - ease((t - ENCOUNTER.blackout) / 0.15));
    if (flame && lit > 0) {
      const glowRadius = (16 + 14 * close) * (0.9 + 0.1 * Math.sin(t * 17));
      const glow = ctx.createRadialGradient(flame.x, flame.y, 1, flame.x, flame.y, glowRadius);
      glow.addColorStop(0, `rgba(255, 200, 110, ${(0.55 * lit).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(255, 200, 110, 0)');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = glow;
      ctx.fillRect(flame.x - glowRadius, flame.y - glowRadius, glowRadius * 2, glowRadius * 2);
      ctx.restore();
      for (let i = 0; i < 14; i++) {
        const rise = (t * 0.8 + i / 14) % 1;
        ctx.fillStyle = i % 3 ? `rgba(255, 190, 90, ${((1 - rise) * lit).toFixed(3)})` : `rgba(255, 240, 200, ${((1 - rise) * lit).toFixed(3)})`;
        ctx.fillRect(Math.round(flame.x + Math.sin(i * 12.9) * 9 + Math.sin(t * 3 + i) * 2), Math.round(flame.y + 8 - rise * 36), 1, 1);
      }
    }

    // Then nothing but black.
    const black = ease((t - ENCOUNTER.blackout) / 0.15);
    if (black > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${black.toFixed(3)})`;
      ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
    }

    // Your soul: it blinks out of your chest, then drops away into the fight.
    const blinking = ENCOUNTER.blinks.some((start) => t >= start && t < start + BLINK_SECONDS);
    const held = t >= ENCOUNTER.blinks.at(-1) + BLINK_SECONDS;
    if (!blinking && !held) return;
    const fall = ease((t - ENCOUNTER.drop) / (ENCOUNTER.end - ENCOUNTER.drop));
    const sprite = soulSprite();
    const x = chest.x * UI_SCALE + (UI_WIDTH / 2 - chest.x * UI_SCALE) * fall;
    const y = chest.y * UI_SCALE + (UI_HEIGHT * 0.78 - chest.y * UI_SCALE) * fall;
    // A ring bursting out of it on each ding.
    const since = t - ENCOUNTER.blinks.filter((start) => t >= start).at(-1);
    inUiSpace(ctx, () => {
      ctx.globalAlpha = 1 - fall * 0.7;
      // Your shadow, standing up out of you, glowing at the edges.
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 6;
      ctx.drawImage(sprite, Math.round(x - sprite.width / 2), Math.round(y - sprite.height / 2));
      ctx.shadowBlur = 0;
      if (since < 0.3 && fall === 0) {
        ctx.globalAlpha = 1 - since / 0.3;
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 10 + since * 90, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
  }

  // The `press` step: its words, and a bar that fills while the key is held.
  drawPress(step, ctx) {
    if (step.quiet) {
      // Only a small "Hold Z", low down, coming up slowly once nothing's been pressed for
      // a while, and going again as soon as it is.
      const show = Math.min(1, Math.max(0, ((step.held ?? 0) - (step.hint ?? 2.5)) / 1.5));
      if (show <= 0) return;
      inUiSpace(ctx, () => {
        const pulse = 0.7 + 0.3 * Math.sin(step.t * 2.2);
        drawText(ctx, `Hold ${promptName('confirm')}`, UI_WIDTH / 2, UI_HEIGHT - 40, { size: 16, color: `rgba(255, 246, 224, ${(show * pulse * 0.8).toFixed(2)})`, align: 'center', outline: '#000' });
      });
      return;
    }
    inUiSpace(ctx, () => {
      const w = 280;
      const x = Math.round((UI_WIDTH - w) / 2);
      const y = Math.round(UI_HEIGHT * 0.72);
      const pulse = 0.82 + 0.18 * Math.sin(step.t * 6);
      if (step.text) drawText(ctx, step.text, UI_WIDTH / 2, y - 64, { size: 24, color: '#ffffff', align: 'center', outline: '#000' });
      drawText(ctx, `Hold ${promptName('confirm')}`, UI_WIDTH / 2, y - 32, { size: 20, color: `rgba(255, 246, 214, ${pulse.toFixed(2)})`, align: 'center', outline: '#000' });
      ctx.fillStyle = '#120c1c';
      ctx.fillRect(x - 3, y - 3, w + 6, 18);
      ctx.fillStyle = '#3a3450';
      ctx.fillRect(x, y, w, 12);
      ctx.fillStyle = '#fff6d6';
      ctx.fillRect(x, y, Math.round(w * step.charge), 12);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, y, Math.round(w * step.charge), 3);
    });
  }

  // Drops of cold sweat: two, running down either side of a head, in turn.
  drawSweat(ctx, x, headY, t) {
    for (const [side, delay] of [[-1, 0], [1, 0.35]]) {
      const run = ((t - delay) % 0.9 + 0.9) % 0.9;
      if (t < delay) continue;
      const dx = Math.round(x + side * 7);
      const dy = Math.round(headY + run * 9);
      ctx.fillStyle = '#120c1c';
      ctx.fillRect(dx - 1, dy - 1, 3, 4);
      ctx.fillStyle = '#9fd4ff';
      ctx.fillRect(dx, dy, 1, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(dx, dy, 1, 1);
    }
  }

  // Emote bubbles above heads, drawn over everything else in the room.
  // (draft) How far the hero is down in the water (pixels), eased.
  heroSinkDepth() {
    const s = this.heroSink;
    if (!s.seconds || s.t >= s.seconds) return s.to;
    const k = s.t / s.seconds;
    return s.from + (s.to - s.from) * k * k * (3 - 2 * k);
  }

  drawOverlay(ctx, camera) {
    if (this.step?.do === 'battle' && !this.done) this.drawEncounter(ctx, camera, this.step);
    this.stage.draw(ctx, camera, (id) => this.body(id));
    for (const leap of this.leaps) leap.draw(ctx, camera);
    // (draft) The water lapping round the hero where he stands in it.
    const hero = this.overworld.player;
    if (this.heroSink && hero.sinking > 0.05 && !hero.hidden) {
      const x = Math.round(hero.x - camera.x);
      const y = Math.round(hero.y - (hero.ground ?? 0) - camera.y) - 2;
      const lap = Math.round(Math.sin(performance.now() / 260) * 1);
      ctx.fillStyle = 'rgba(214, 244, 236, 0.8)';
      ctx.fillRect(x - 6 + lap, y, 12, 1);
      ctx.fillStyle = 'rgba(214, 244, 236, 0.45)';
      ctx.fillRect(x - 8 - lap, y + 1, 3, 1);
      ctx.fillRect(x + 5 - lap, y + 1, 3, 1);
    }
    if (this.step?.do === 'press' && !this.done) this.drawPress(this.step, ctx);
    if (this.step?.do === 'forge_show' && !this.done) inUiSpace(ctx, () => this.step.show.draw(ctx));
    for (const { body, text, t } of this.emotes) {
      const pop = Math.min(1, t / 0.12);
      const headY = body.y - (body.sprites?.right.height ?? 24) - 8 - camera.y;
      const x = body.x - camera.x;
      if (text === 'sweat') {
        this.drawSweat(ctx, x, headY + 8, t);
        continue;
      }
      inUiSpace(ctx, () => {
        const size = Math.round(24 * pop);
        if (size < 4) return;
        const w = textWidth(ctx, text, size) + 12;
        const cx = x * UI_SCALE;
        const top = headY * UI_SCALE - size - 4;
        ctx.fillStyle = '#120c1c';
        ctx.fillRect(cx - w / 2 - 2, top - 2, w + 4, size + 8);
        ctx.fillStyle = '#fff';
        ctx.fillRect(cx - w / 2, top, w, size + 4);
        drawText(ctx, text, cx, top + 2, { size, color: '#120c1c', align: 'center' });
      });
    }
    // (draft, 29 Nov 2026) The edit (editFx.js) over all of that: zoom or freeze-frame, bars, flashes, title card.
    if (!this.done) this.edit.draw(ctx, camera, (id) => this.body(id));
    // A scene you've seen before: a small hint, and while the key is held, a
    // bar filling up.
    if (this.skippable && !this.done) {
      inUiSpace(ctx, () => {
        const w = 150;
        const x = UI_WIDTH - w - 16;
        const held = this.skipHeld > 0;
        drawText(ctx, held ? 'SKIPPING...' : `Hold ${promptName('skip')} to skip`, x + w, 12, { size: 18, color: held ? '#fff' : '#8a82b0', align: 'right', outline: '#000' });
        if (held) {
          ctx.fillStyle = '#120c1c';
          ctx.fillRect(x, 36, w, 6);
          ctx.fillStyle = '#fff';
          ctx.fillRect(x, 36, Math.round(w * Math.min(1, this.skipHeld / SKIP_HOLD_SECONDS)), 6);
        }
      });
    }
  }
}
