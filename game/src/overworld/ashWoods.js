import { TILE_SIZE as T, SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';

// THE BURIED WOODS (Chapter 6, area 3): small live touches drawn over the rooms. (draft)
//
// A mill race (`race: { dir: 'right' }` on a room): the ash never settled on running water, so the
// race's water tiles (`~`) run: long pale streaks and glints sliding along with the current, the odd
// petal riding it, and a soft lip of foam where it meets the bank. Nothing about it is solid or
// different from a pool; it only moves.

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export class AshWoods {
  constructor(scene) {
    this.scene = scene;
    this.room = scene.room;
    this.race = scene.roomData.race ?? null;
    this.time = 0;
    this.water = [];
    if (this.race) this.room.tiles.forEach((row, ty) => [...row].forEach((c, tx) => { if (c === '~') this.water.push([tx, ty]); }));
    this.rows = [...new Set(this.water.map(([, ty]) => ty))];
  }

  update(dt) {
    this.time += dt;
  }

  drawFloor(ctx) {
    if (!this.race || !this.water.length) return;
    const cam = this.scene.camera;
    const t = this.time;
    const dir = this.race.dir === 'left' ? -1 : 1;
    const width = this.room.tiles[0].length * T;
    for (const ty of this.rows) {
      const top = ty * T - cam.y;
      if (top < -T || top > H) continue;
      // Streaks of light on the water, sliding with the current.
      for (let i = 0; i < 26; i++) {
        const speed = 16 + hash(i + ty * 7) * 14;
        const x = (((hash(i * 3 + ty) * width + dir * t * speed) % width) + width) % width - cam.x;
        if (x < -12 || x > W + 12) continue;
        const y = top + 2 + Math.floor(hash(i + ty * 13) * (T - 4));
        const len = 4 + Math.floor(hash(i + 40) * 7);
        ctx.fillStyle = i % 4 === 0 ? 'rgba(200, 220, 225, 0.45)' : 'rgba(120, 150, 160, 0.4)';
        ctx.fillRect(Math.round(x), y, len, 1);
      }
      // A glint now and then.
      for (let i = 0; i < 6; i++) {
        const life = (t * 0.7 + hash(i + ty)) % 1;
        if (life > 0.25) continue;
        const x = hash(i * 9 + ty + Math.floor(t * 0.7 + hash(i + ty))) * width - cam.x;
        ctx.fillStyle = 'rgba(235, 245, 245, 0.8)';
        ctx.fillRect(Math.round(x), top + 3 + Math.floor(hash(i + 5) * 9), 2, 1);
      }
      // A petal or two riding the current, pink and white (the cherry is gone; the meadow isn't).
      for (let i = 0; i < 2; i++) {
        const x = (((hash(i + 70 + ty) * width + dir * t * 11) % width) + width) % width - cam.x;
        const y = top + 5 + Math.round(Math.sin(t * 1.3 + i * 2) * 2) + i * 4;
        ctx.fillStyle = i ? '#e8e4d8' : '#e8a8b8';
        ctx.fillRect(Math.round(x), y, 2, 1);
      }
    }
    // Foam where it meets the bank.
    for (const [tx, ty] of this.water) {
      if (this.room.tileAt(tx, ty + 1) === '~' || this.room.tileAt(tx, ty + 1) == null) continue;
      const x = tx * T - cam.x;
      if (x < -T || x > W) continue;
      for (let k = 0; k < 4; k++) {
        const fx = x + ((k * 4 + Math.floor(t * 6 * dir)) % T + T) % T;
        ctx.fillStyle = 'rgba(210, 220, 220, 0.5)';
        ctx.fillRect(fx, ty * T + T - 2 - cam.y, 2, 1);
      }
    }
  }
}

// A buried-woods room with something live to draw gets this (anywhere else, nothing).
export function makeAshWoods(scene) {
  return scene.roomData.race ? new AshWoods(scene) : null;
}
