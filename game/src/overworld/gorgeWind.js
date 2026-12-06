import { TILE_SIZE as T, SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { music } from '../audio/music.js';
import { hash } from '../engine/noise.js';
import { glowSprite } from './lamplight.js';

// THE GORGE'S GALE (chapter 6, the Ashwater's gorge). (draft, 28 November 2026)
//
// Where the river is squeezed into the gorge it goes white and roars, and the wind comes howling up it out of the
// east, so hard nobody can hear a word anyone says. A room asks for it with `gorgeWind`:
//
//   gorgeWind: { every: 8, base: 0.42 }
//          every   seconds from one big gust to the next, about (each a little early or late)
//          base    how hard it blows between gusts (0 to 1: 0.42 keeps coats and umbrellas flapping)
//
// What it does:
//   - the wind on the party (windNow, for gustFlutter.js): always blowing, and in a big gust a gale (hair whipped
//     flat, Ves's umbrella wrenched about, coat tails streaming);
//   - every big gust: a roar of sound (music.gustCue: the ambience's `roar` swells, a real gust of wind goes past,
//     the song sinks under it), the ash flung along, and the view jolted a pixel or so (SCREEN SHAKE off: not);
//   - white water on the river (drawFloor): foam heaped against the upstream side of every rock, a white wake
//     behind it, flecks racing down the rapids, and a churning white line where the head pool spills into them;
//   - over everything (drawOver): mist lifting off the water and blown back up the gorge, spray torn off the rocks,
//     and streaks of wind racing across the view, thicker in a gust.
// A cutscene can set off a gust when it wants one: { do: 'gust', strength, seconds } (scenePlayer.js); while a
// scene plays the gorge keeps to its scene's gusts. It's all smooth (no flashing), and the text boxes draw over it.
//
// The wind blows from the right of the screen to the left, like everywhere else (gustFlutter.js, ashWeather.js).

const RISE = 0.45;
const HOLD = 0.5;
const FOAM = '#ebe7df';
const FOAM_DIM = '#c9c5bd';
const SPRAY = '#f1eee8';
const MIST = '232, 229, 222';
const FLOW = { '>': 1, '<': -1 };

const wrap = (v, span) => ((v % span) + span) % span;
// Up fast, hold, and die away (0 to 1, over `last` seconds).
function envelope(d, last) {
  if (d < 0 || d > last) return 0;
  if (d < RISE) return Math.sin((d / RISE) * Math.PI / 2);
  if (d < RISE + HOLD) return 1;
  const k = (d - RISE - HOLD) / Math.max(0.1, last - RISE - HOLD);
  return Math.cos(k * Math.PI / 2) ** 2;
}

export class GorgeWind {
  constructor(scene, cfg) {
    this.scene = scene;
    this.every = cfg.every ?? 8;
    this.base = cfg.base ?? 0.42;
    this.t = 0;
    this.heardN = -1;
    this.blasts = [];
    this.mist = [];
    this.spray = [];
    this.gust = 0;
    // How far the wind's streaks have run (so a gust speeds them up without making them jump).
    this.run = 0;
    const room = scene.room;
    const flows = scene.roomData.raft?.flows ?? [];
    const wet = (tx, ty) => room.tileAt(tx, ty) === '~';
    // The river (its own tiles, which way each runs), the rocks standing in it, and where the head pool spills over.
    this.water = [];
    this.rocks = [];
    this.lips = [];
    for (let ty = 0; ty < room.height; ty++) {
      for (let tx = 0; tx < room.width; tx++) {
        const c = room.tileAt(tx, ty);
        if (c === '~') {
          const dir = FLOW[flows[ty]?.[tx]] ?? 0;
          this.water.push({ tx, ty, dir });
          if (dir && !FLOW[flows[ty]?.[tx - 1]] && wet(tx - 1, ty)) this.lips.push({ tx, ty });
        } else if (c === 'O' && (wet(tx - 1, ty) || wet(tx + 1, ty))) {
          this.rocks.push({ tx, ty, front: wet(tx - 1, ty), back: wet(tx + 1, ty) });
        }
      }
    }
    this.lipTop = this.lips.length ? Math.min(...this.lips.map((l) => l.ty * T)) : 0;
    this.lipBottom = this.lips.length ? Math.max(...this.lips.map((l) => (l.ty + 1) * T)) : T;
    // How white each bit of water runs: rapids white, more so just behind a rock or under the lip.
    const near = (tx, ty, list, before, after) => list.some((r) => r.ty === ty && tx - r.tx >= before && tx - r.tx <= after);
    for (const w of this.water) {
      w.white = !w.dir ? 0.12 : 0.5 + (near(w.tx, w.ty, this.rocks, 1, 2) ? 0.5 : 0) + (near(w.tx, w.ty, this.lips, 0, 1) ? 0.6 : 0);
    }
  }

  // The big gust now: { k (0 to 1), n (which), strength }. One about every `every` seconds, on this room's clock.
  gustAt(t) {
    const period = this.every;
    const last = 2.8;
    const n = Math.floor(t / period);
    const d = t - n * period - (1 + hash(n * 3.7 + 11) * Math.max(0.5, period - last - 1.5));
    const strength = 0.75 + 0.25 * hash(n * 1.9 + 2.3);
    return { k: envelope(d, last) * strength, n, d, strength };
  }

  // A gust on cue (a cutscene's `gust` step).
  blast(strength = 1, seconds = 2.6) {
    this.blasts.push({ d: 0, seconds: Math.max(1.2, seconds), strength });
    this.onGust(strength, true);
  }

  // A gust arriving: its roar, the song sinking under it, the view jolted.
  onGust(strength, cued = false) {
    music.gustCue(strength);
    if (strength > 0.7) this.scene.shakeCamera?.(cued ? 1.6 : 1.1, cued ? 0.8 : 0.55);
  }

  // The wind on the party, 0 to 1 (gustFlutter.js): never still, a gale in a gust.
  windNow() {
    const wobble = 0.05 * Math.sin(this.t * 1.7) + 0.03 * Math.sin(this.t * 4.1);
    return Math.min(1, this.base + wobble + (1 - this.base) * this.gust);
  }

  update(dt) {
    dt = Math.min(dt, 0.1);
    this.t += dt;
    const scene = this.scene;
    // The clock's gusts, but not in a scene (it has its own).
    let k = 0;
    if (!scene.cutscene) {
      const g = this.gustAt(this.t);
      k = g.k;
      if (g.k > 0 && g.n !== this.heardN && g.d < 0.5) {
        this.heardN = g.n;
        this.onGust(g.strength);
      }
    } else {
      // (So a gust already under way when a scene starts isn't heard again when it ends.)
      this.heardN = this.gustAt(this.t).n;
    }
    for (const b of this.blasts) {
      b.d += dt;
      k = Math.max(k, envelope(b.d, b.seconds) * b.strength);
    }
    this.blasts = this.blasts.filter((b) => b.d < b.seconds);
    this.gust = k;
    this.run += dt * (0.8 + 0.6 * k);
    const wind = this.windNow();
    // The ash flung along (ashWeather.js draws it where the wind has pushed it).
    if (scene.ashWeather) {
      scene.ashWeather.pushX += (55 + 260 * k) * dt;
      scene.ashWeather.pushY -= 6 * k * dt;
    }
    this.updateMist(dt, wind);
    this.updateSpray(dt, wind);
  }

  // What's in view (tiles, a margin round it).
  inView(tx, ty, margin = 1) {
    const cam = this.scene.camera;
    return tx >= Math.floor(cam.x / T) - margin && tx <= Math.ceil((cam.x + W) / T) + margin
      && ty >= Math.floor(cam.y / T) - margin && ty <= Math.ceil((cam.y + H) / T) + margin;
  }

  // Mist off the water, lifting and blown back up the gorge.
  updateMist(dt, wind) {
    for (const m of this.mist) {
      m.age += dt;
      m.x += m.vx * (0.5 + wind) * dt;
      m.y += m.vy * dt;
    }
    this.mist = this.mist.filter((m) => m.age < m.life);
    const visible = this.water.filter((w) => w.dir && this.inView(w.tx, w.ty, 3));
    if (!visible.length) return;
    let want = dt * (9 + 10 * this.gust);
    while (want > 0 && this.mist.length < 60) {
      if (want < 1 && Math.random() > want) break;
      want -= 1;
      const w = visible[Math.floor(Math.random() * visible.length)];
      this.mist.push({
        x: (w.tx + Math.random()) * T, y: (w.ty + Math.random()) * T,
        vx: -(18 + Math.random() * 30), vy: -(5 + Math.random() * 9),
        age: 0, life: 3 + Math.random() * 2.5, size: 10 + Math.random() * 10,
      });
    }
  }

  // Spray torn off the rocks and the lip, flung back upwind.
  updateSpray(dt, wind) {
    for (const s of this.spray) {
      s.age += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 70 * dt;
    }
    this.spray = this.spray.filter((s) => s.age < s.life);
    const sources = [...this.rocks.filter((r) => r.front), ...this.lips].filter((r) => this.inView(r.tx, r.ty, 2));
    if (!sources.length) return;
    let want = dt * sources.length * (2 + 5 * this.gust);
    while (want > 0 && this.spray.length < 160) {
      if (want < 1 && Math.random() > want) break;
      want -= 1;
      const r = sources[Math.floor(Math.random() * sources.length)];
      this.spray.push({
        x: r.tx * T - 1 - Math.random() * 3, y: (r.ty + 0.15 + Math.random() * 0.7) * T,
        vx: -(30 + Math.random() * 70) * (0.5 + wind), vy: -(18 + Math.random() * 40),
        age: 0, life: 0.5 + Math.random() * 0.6,
      });
    }
  }

  // --- Drawing ---

  // White water, on the river under everyone (before the river's own skins and the raft: ashwater.js).
  drawFloor(ctx) {
    const cam = this.scene.camera;
    const t = this.t;
    // Flecks racing down the rapids (and drifting in the slack water), whiter where it breaks.
    for (const w of this.water) {
      const x = w.tx * T - cam.x;
      const y = w.ty * T - cam.y;
      if (x < -T || y < -T || x > W || y > H) continue;
      const n = Math.round(w.white * 4);
      for (let i = 0; i < n; i++) {
        const seed = w.tx * 13.1 + w.ty * 7.7 + i * 3.3;
        const speed = w.dir ? 74 + hash(seed) * 30 : 6;
        const along = wrap(hash(seed + 1) * 16 + t * speed * (w.dir || 1), 16);
        const across = 1 + Math.floor(hash(seed + 2) * 14);
        const len = w.dir ? 2 + Math.floor(hash(seed + 3) * 3) : 2;
        ctx.globalAlpha = Math.min(1, 0.35 + w.white * 0.4) * (0.6 + 0.4 * Math.sin(t * 2.3 + seed));
        ctx.fillStyle = hash(seed + 4) < 0.5 ? FOAM : FOAM_DIM;
        ctx.fillRect(Math.round(x + along), y + across, len, 1);
      }
    }
    // The churn where the head pool spills into the rapids: a broken white line, boiling.
    for (const l of this.lips) {
      const x = l.tx * T - cam.x;
      const y = l.ty * T - cam.y;
      if (x < -T || y < -T || x > W + T || y > H) continue;
      for (let py = 0; py < T; py++) {
        const row = l.ty * T + py;
        const boil = Math.sin(t * 5.3 + row * 0.9) + Math.sin(t * 3.1 - row * 0.53) + Math.sin(row * 2.7);
        // (Bowed: the middle of the river runs fastest and spills furthest.)
        const across = (row - this.lipTop) / Math.max(1, this.lipBottom - this.lipTop);
        const edge = x + Math.round(boil * 1.3 + Math.sin(across * Math.PI) * 5 - 2);
        // The smooth dark tongue of water just before it breaks.
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = '#4a4640';
        ctx.fillRect(edge - 3, y + py, 2, 1);
        // The crest, broken here and there.
        if (Math.sin(row * 1.31 + t * 2.2) > -0.75) {
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = FOAM;
          ctx.fillRect(edge - 1, y + py, 2 + Math.round(1 + Math.sin(t * 4 + row)), 1);
        }
        // The white tumbling away below it, thinning out.
        for (let i = 0; i < 4; i++) {
          if (hash(row * 5.3 + i) < 0.25) continue;
          const run = wrap(hash(row * 1.7 + i * 9.1) * 26 + t * (38 + i * 9), 26);
          ctx.globalAlpha = 0.7 * (1 - run / 26) ** 1.5;
          ctx.fillStyle = i % 2 ? FOAM_DIM : FOAM;
          ctx.fillRect(Math.round(edge + 2 + run), y + py, run < 8 ? 3 : 2, 1);
        }
      }
    }
    // Every rock: foam heaped on its upstream side, and its wake behind it.
    for (const r of this.rocks) {
      const x = r.tx * T - cam.x;
      const y = r.ty * T - cam.y;
      if (x < -3 * T || y < -T || x > W + T || y > H) continue;
      if (r.front) {
        for (let py = 1; py < T - 1; py++) {
          const row = r.ty * T + py;
          const bulge = 2 + Math.round(1.2 * Math.sin(t * 6.2 + row * 0.7 + r.tx) + Math.sin((py / T) * Math.PI) * 2.5);
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = FOAM;
          ctx.fillRect(x - bulge, y + py, bulge, 1);
          ctx.globalAlpha = 0.5;
          ctx.fillStyle = FOAM_DIM;
          ctx.fillRect(x - bulge - 2, y + py, 2, 1);
          // A few flecks bobbing off the heap.
          const fleck = wrap(hash(row * 3.1) * 10 + t * 14, 10);
          ctx.globalAlpha = 0.6 * (1 - fleck / 10);
          ctx.fillRect(Math.round(x - bulge - 3 - fleck), y + py, 1, 1);
        }
      }
      if (r.back) {
        // Two trails spreading out downstream, their dashes running away from the rock.
        const mid = y + T / 2;
        for (const side of [-1, 1]) {
          for (let i = 0; i < 9; i++) {
            const along = wrap(i * 4 + t * 64, 36);
            const fade = 1 - along / 36;
            const py = Math.round(mid + side * (3 + along * 0.22) + Math.sin(t * 7 + i) * 0.8);
            ctx.globalAlpha = 0.75 * fade;
            ctx.fillStyle = FOAM;
            ctx.fillRect(Math.round(x + T + along), py, 3, 1);
          }
        }
        // The boil right behind it.
        ctx.globalAlpha = 0.5 + 0.15 * Math.sin(t * 4 + r.ty);
        ctx.fillStyle = FOAM_DIM;
        ctx.fillRect(x + T, y + 4 + Math.round(Math.sin(t * 5 + r.tx)), 3, T - 8);
      }
    }
    ctx.globalAlpha = 1;
  }

  // Over everything in the room (after the ash): the mist, the spray, the wind.
  drawOver(ctx) {
    const cam = this.scene.camera;
    const t = this.t;
    const amount = this.scene.weatherAmount ?? 1;
    if (amount <= 0) return;
    // Mist: soft and pale, swelling as it lifts, gone before it gets far.
    const mist = glowSprite(MIST);
    for (const m of this.mist) {
      const u = m.age / m.life;
      const a = Math.min(1, u * 4) * (1 - u) * 0.16 * amount;
      const r = m.size * (0.6 + u);
      ctx.globalAlpha = a;
      ctx.drawImage(mist, m.x - cam.x - r, m.y - cam.y - r * 0.7, r * 2, r * 1.4);
    }
    // Spray: fine drops.
    ctx.fillStyle = SPRAY;
    for (const s of this.spray) {
      ctx.globalAlpha = (1 - s.age / s.life) * 0.9 * amount;
      ctx.fillRect(Math.round(s.x - cam.x), Math.round(s.y - cam.y), s.age < 0.15 ? 2 : 1, 1);
    }
    // The wind: thin streaks racing right to left, a few all the time, a rush of them in a gust.
    const g = this.gust;
    const count = Math.round((32 + 64 * g) * amount);
    ctx.fillStyle = FOAM;
    for (let i = 0; i < count; i++) {
      const speed = 300 + hash(i * 1.3 + 50) * 220;
      const len = 8 + Math.round(hash(i * 2.1 + 60) * 22 + 12 * g);
      const x = wrap(hash(i * 3.7 + 70) * (W + 120) - this.run * speed, W + 120) - 60;
      const y = Math.round(wrap(hash(i * 5.3 + 80) * H - cam.y * 0.3, H) + Math.sin(t * 2.4 + i) * 3);
      ctx.globalAlpha = Math.min(0.65, (0.2 + 0.24 * hash(i * 7.1 + 90)) * (0.75 + 0.6 * g));
      ctx.fillRect(Math.round(x), y, len, 1);
      // (Every fifth a heavier one, with a fainter line under it.)
      if (i % 5 === 0) {
        ctx.globalAlpha *= 0.5;
        ctx.fillRect(Math.round(x) + 3, y + 1, Math.max(4, len - 6), 1);
      }
    }
    ctx.globalAlpha = 1;
  }
}

// A room with `gorgeWind` gets this (anywhere else, nothing). Not indoors.
export function makeGorgeWind(scene) {
  const cfg = scene.roomData.gorgeWind;
  if (!cfg || scene.roomData.indoors) return null;
  return new GorgeWind(scene, cfg === true ? {} : cfg);
}
