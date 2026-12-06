import { TILE_SIZE as T } from '../config.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import { textSection } from '../engine/textLoader.js';

// SPRING LEVERS (draft, 30 Nov 2026, A2): a lever that won't stay on. Only on a prop that asks for it:
//   { sprite: 'fd_winch', x, y, lever: 'portcullis', springs: { seconds: 2.6, latch: [x0, y0, x1, y1], said: 'section' } }
// Pulled on, it runs back off `seconds` later (the clock stands still while you read or watch), and whatever it
// opened shuts again. It never shuts on anyone (you, or a friend trailing you) standing in the gate: it waits for
// them to be clear. Once whoever you're steering is standing inside `latch` while it's on, it stays on for good
// (the Water Gate: you're through, and the pawl on the town side drops in). Coming into the room with it on but not
// latched (left the room while it was up), it's let off again, unless you come in on the latch side.
// `said`: words said the first time ever it runs back down. Every other lever is as it always was.

const latchKey = (room, name) => `${room}:${name}`;

export class SpringLevers {
  constructor(scene, list) {
    this.scene = scene;
    this.room = scene.room;
    this.levers = list;
    this.drops = 0;
    const p = scene.player;
    for (const l of this.levers) {
      l.left = 0;
      l.wasOn = this.room.isLeverOn(l.name);
      if (!l.wasOn || this.latched(l)) continue;
      if (p && this.inLatch(l, p)) this.latch(l);
      else { this.room.flipLever(l.name); l.wasOn = false; }
    }
  }

  latched(l) {
    return (WORLD_STATE.springLatched ?? []).includes(latchKey(this.room.id, l.name));
  }

  latch(l) {
    WORLD_STATE.springLatched ??= [];
    if (!this.latched(l)) WORLD_STATE.springLatched.push(latchKey(this.room.id, l.name));
  }

  inLatch(l, body) {
    if (!l.latch) return false;
    const [x0, y0, x1, y1] = l.latch;
    const tx = Math.floor(body.x / T);
    const ty = Math.floor((body.y - 1) / T);
    return tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1;
  }

  bodies() {
    const scene = this.scene;
    return [scene.player, ...(scene.followers ?? []).filter((f) => !f.hidden)].filter(Boolean);
  }

  // Someone standing in a gate this lever opens.
  inGate(l) {
    const gates = this.room.props.filter((g) => g.opensWith?.includes(l.name));
    return this.bodies().some((b) => gates.some((g) => b.x + 5 > g.x && b.x - 5 < g.x + g.width && b.y > g.y && b.y - 6 < g.y + T));
  }

  update(dt) {
    const scene = this.scene;
    const busy = scene.cutscene || scene.textbox?.isOpen || scene.battleFlash;
    for (const l of this.levers) {
      const on = this.room.isLeverOn(l.name);
      if (on && !l.wasOn) l.left = l.seconds ?? 3;
      l.wasOn = on;
      if (!on || this.latched(l)) continue;
      if (this.inLatch(l, scene.player)) { this.latch(l); continue; }
      if (busy) continue;
      l.left -= dt;
      if (l.left > 0 || this.inGate(l)) continue;
      // It runs back down.
      this.room.flipLever(l.name);
      this.room.refreshPuzzles(this.bodies());
      l.wasOn = false;
      this.drops++;
      sfx('doorGate');
      scene.shakeCamera?.(2, 0.25);
      WORLD_STATE.springSaid ??= [];
      if (l.said && !WORLD_STATE.springSaid.includes(l.said)) {
        WORLD_STATE.springSaid.push(l.said);
        scene.textbox.open(textSection(scene.roomData.textFile, l.said));
      }
    }
  }

  // For the play harness (tools/preview.html).
  describe() {
    return `spring ${this.levers.map((l) => `${l.name}:${this.room.isLeverOn(l.name) ? (this.latched(l) ? 'latched' : `up ${l.left.toFixed(1)}s`) : 'down'}`).join(' ')} drops ${this.drops}`;
  }
}

export function makeSpringLevers(scene) {
  const list = [];
  (scene.roomData.props ?? []).forEach((info) => { if (info.lever && info.springs) list.push({ name: info.lever, ...info.springs }); });
  return list.length ? new SpringLevers(scene, list) : null;
}
