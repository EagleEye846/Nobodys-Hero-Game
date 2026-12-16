import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H, TILE_SIZE as T } from '../config.js';
import { hash } from '../engine/noise.js';
import { daylight } from './daylight.js';
import { isBlossomData } from './petalWeather.js';
import { isRiverWet } from './riverTiles.js';
import { moonAt } from './tsukiVista.js';

// NIGHT IN THE BLOSSOM VALLEY (Chapter 7, draft 6 December 2026). Chapter 7's rooms run the game's
// clock like everywhere else (daylight.js: a day every 14 minutes of play), and the valley does its
// hours its own way, because the chapter's rule is that no lantern is lit: "Nights are lit by the moon,
// fireflies, fireworks, the stalls' cooking fires and the blossom itself" (notes/docs/chapter-7-plan.md).
//
// Every blossom-valley room out under the sky (`tileLook: 'blossom'`, not `indoors`) has it without asking:
//
//  - THE LIGHT (drawHour, in place of the usual shade): the whole room is multiplied by one colour, so
//    it keeps its contrast and goes a clear moonlit blue rather than muddy. Gold at dusk, pink at dawn.
//    The blossom keeps more of its light than anything else (the pink pixels of the room's picture, its
//    standing cherries and its tree props), so the pink still reads by night; deep water goes a darker
//    blue, ready for the stars. The open air (`_`, Mount Tsuki: tsukiVista.js) does its own night and is
//    left alone. The save point keeps its glow, and the party a faint pool round them.
//  - THE GLOW (drawGlow, after the light): the blossom glowing faintly, a soft pink haze that breathes;
//    the stars and the moon's path in the paddies, the brook, the channels and the river; fireflies
//    over the water and the grass; and the town's windows warm (Petalford's `w`: firelight inside, not
//    a lantern).
//
// Nothing here lights a lantern: no prop gives off light in a blossom room but the save point.
//
// A room can say `blossomNight: false` to leave all this out (the usual night shade comes instead).
//
// For the river (riverTiles.js, area 4): open river water (`isRiverWet`) is already counted as water
// here, so the river mirrors the stars and the moon with nothing more to do. Anything drawn on the water
// that wants to know the night (the petals riding it, say) can ask
// `valleyNight()` below for { night, dusk, morning } and `moonPathX(camera)` for where the moon's path
// lies on the screen.

const PINK_GLOW = '255, 150, 205';
const WINDOW_GLOW = '255, 178, 96';

// The light's colour at deep night (multiplied over the room), and the water's.
const MOON = [94, 114, 200];
const DEEP_WATER = [58, 64, 112];
const DUSK_LIGHT = [255, 184, 118];
const DAWN_LIGHT = [255, 182, 206];
// How much of its own light the blossom keeps by night (0 none, 1 all of it).
const BLOSSOM_KEEPS = 0.5;

const makeCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, w), height: Math.max(1, h) });
const lerp = (a, b, t) => a + (b - a) * t;

export function valleyNight() {
  const { t, night, dusk } = daylight();
  return { night, dusk, morning: t > 0.75 || t < 0.25, t };
}

// Where the moon's path lies on the water, in screen x, for a camera.
export function moonPathX(camera) {
  const { t } = daylight();
  return moonAt(t, camera?.x ?? 0).x;
}

// Water a room has, by letter: how strongly it mirrors the sky.
function waterOf(data, c) {
  if (data.town === 'paddy') return c === '$' ? 1 : c === '~' ? 0.6 : 0;
  if (isRiverWet(data, c)) return c === '~' ? 1 : 0.7;
  if (data.town === 'petalford' || data.town === 'cherrywick') return c === '~' ? 0.9 : 0;
  return c === '~' ? 0.7 : 0;
}
// Ground where fireflies hang about.
const FIREFLY_GROUND = new Set([',', 'N', 'd', 'u', 't', '"']);
// Standing cherries and tree props, whose blossom glows.
const STANDING_TREES = new Set(['T', 'J', 'I']);
const TREE_PROP = /tree|branch|blossom|cherry|petal_drift/;

export function makeBlossomNight(scene) {
  const data = scene.roomData;
  if (!isBlossomData(data) || data.indoors || scene.spire || data.blossomNight === false) return null;
  if (scene.skyKind !== 'open') return null;
  return new BlossomNight(scene, data);
}

export class BlossomNight {
  constructor(scene, data) {
    this.scene = scene;
    this.data = data;
    this.maps = null;
    this.layer = null;
  }

  // The room's maps, made the first time the light changes (and again if the room's picture is
  // redrawn: a paddy drained, a bridge lowered).
  mapsNow() {
    const room = this.scene.room;
    if (this.maps && this.maps.background === room.background && this.maps.tiles === room.tiles) return this.maps;
    const bg = room.background;
    const w = bg.width;
    const h = bg.height;
    // Everything that shows blossom: the picture, the standing trees, the tree props.
    const all = makeCanvas(w, h);
    const g = all.getContext('2d');
    g.drawImage(bg, 0, 0);
    room.tiles.forEach((row, ty) => [...row].forEach((c, tx) => {
      if (!STANDING_TREES.has(c)) return;
      const piece = room.standing?.find((p) => p.x === tx * T + T / 2 && p.sortY === (ty + 1) * T);
      if (!piece) return;
      const camera = { x: tx * T - W / 2, y: ty * T - H / 2 };
      g.save();
      g.translate(camera.x, camera.y);
      piece.draw(g, camera);
      g.restore();
    }));
    for (const prop of room.props) {
      if (prop.hidden || !TREE_PROP.test(prop.look ?? '')) continue;
      const s = prop.shadow?.();
      if (!s?.image) continue;
      g.drawImage(s.image, Math.round(s.x - s.image.width / 2), Math.round(s.y - s.image.height));
    }
    // The pink in it, as white (where it's kept from the night) and as pink (its glow).
    const img = g.getImageData(0, 0, w, h);
    const d = img.data;
    const keep = g.createImageData(w, h);
    const k = keep.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], gg = d[i + 1], b = d[i + 2];
      if (!d[i + 3]) continue;
      const pink = (r > 170 && r > gg + 30 && b > gg + 8) || (r > 225 && r > gg + 10 && b > gg + 4);
      if (!pink) continue;
      k[i] = 255; k[i + 1] = 255; k[i + 2] = 255; k[i + 3] = 255;
    }
    const bloom = makeCanvas(w, h);
    bloom.getContext('2d').putImageData(keep, 0, 0);
    // The glow: the same, soft, at half size.
    const halo = makeCanvas(Math.ceil(w / 2), Math.ceil(h / 2));
    const hg = halo.getContext('2d');
    hg.filter = 'blur(3px)';
    hg.drawImage(bloom, 0, 0, halo.width, halo.height);
    hg.filter = 'none';
    hg.globalCompositeOperation = 'source-in';
    hg.fillStyle = `rgb(${PINK_GLOW})`;
    hg.fillRect(0, 0, halo.width, halo.height);
    // The open air (wherever the room's picture is see-through): Mount Tsuki's, left alone.
    const sky = makeCanvas(w, h);
    const sg = sky.getContext('2d');
    sg.fillStyle = '#ffffff';
    sg.fillRect(0, 0, w, h);
    sg.globalCompositeOperation = 'destination-out';
    sg.drawImage(bg, 0, 0);
    // The water, its glints and the fireflies' haunts.
    const water = makeCanvas(w, h);
    const wg = water.getContext('2d');
    wg.fillStyle = `rgb(${DEEP_WATER.join(', ')})`;
    const isWet = (tx, ty) => waterOf(this.data, room.tiles[ty]?.[tx] ?? '') > 0;
    const glints = [];
    const flies = [];
    room.tiles.forEach((row, ty) => [...row].forEach((c, tx) => {
      const wet = waterOf(this.data, c);
      if (wet > 0) {
        // (draft, 8 Dec 2026) Shallows (wet under 1) are only a thin tint, and every tile's bank-facing edge is
        // pulled in by a different amount, so the night water fades into the bank instead of ending in squares.
        const shallow = wet < 1 && this.data.town === 'river';
        const j = (n) => (shallow ? 3 + Math.floor(hash(tx * 5.3 + ty * 9.1 + n) * 5) : 3);
        const l = isWet(tx - 1, ty) ? 0 : j(1);
        const r = isWet(tx + 1, ty) ? 0 : j(2);
        const u = isWet(tx, ty - 1) ? 0 : shallow ? j(3) + 2 : 5;
        const dn = isWet(tx, ty + 1) ? 0 : j(4);
        wg.globalAlpha = shallow ? 0.3 : 0.75 + wet * 0.25;
        wg.fillRect(tx * T + l, ty * T + u, T - l - r, T - u - dn);
        // A star or two mirrored in each tile of open water.
        for (let n = 0; n < 2; n++) {
          if (hash(tx * 7.1 + ty * 13.3 + n * 3.7) > 0.2 * wet) continue;
          glints.push({ x: tx * T + l + hash(tx * 3.3 + ty * 1.9 + n) * (T - l - r), y: ty * T + u + hash(tx * 5.1 + ty * 2.7 + n) * (T - u - dn), phase: hash(tx + ty * 31 + n) * 6.28, bright: 0.5 + hash(tx * 2 + ty + n * 9) * 0.5 });
        }
      }
      if ((wet > 0 || FIREFLY_GROUND.has(c)) && hash(tx * 11.3 + ty * 17.9) < (wet > 0 ? 0.09 : 0.035)) {
        flies.push({ x: tx * T + T / 2, y: ty * T + T / 2 - (wet > 0 ? 6 : 8), phase: hash(tx * 3 + ty * 5) * 6.28, speed: 0.4 + hash(tx + ty * 3) * 0.5, reach: 8 + hash(tx * 9 + ty) * 14 });
      }
    }));
    wg.globalAlpha = 1;
    // Softened, so the water's edge follows the bank's curve rather than the tiles' squares.
    const soft = makeCanvas(w, h);
    const so = soft.getContext('2d');
    so.filter = this.data.town === 'river' ? 'blur(4px)' : 'blur(2px)';
    so.drawImage(water, 0, 0);
    so.filter = 'none';
    // Petalford's lit windows (`w` in its house fronts): firelight inside, not lanterns.
    const windows = [];
    if (this.data.town === 'petalford' || this.data.town === 'cherrywick') {
      room.tiles.forEach((row, ty) => [...row].forEach((c, tx) => { if (c === 'w') windows.push({ x: tx * T + T / 2, y: ty * T + T / 2 }); }));
    }
    this.maps = { background: bg, tiles: room.tiles, w, h, bloom, halo, sky, water: soft, glints, flies: flies.slice(0, 80), windows };
    return this.maps;
  }

  // The light over the room (in place of OverworldScene.drawTimeOfDay's shade).
  drawHour(ctx) {
    const { night, dusk, morning } = valleyNight();
    if (night < 0.01 && dusk < 0.02) return;
    const maps = this.mapsNow();
    const cam = this.scene.camera;
    const cx = Math.round(cam.x);
    const cy = Math.round(cam.y);
    // The colour everything's multiplied by: the moon's blue, the dusk's gold or the dawn's pink.
    const warm = morning ? DAWN_LIGHT : DUSK_LIGHT;
    const glow = Math.min(1, Math.sqrt(dusk) * 1.1) * (1 - night * 0.7);
    const light = MOON.map((m, i) => lerp(255, m, night) * lerp(1, warm[i] / 255, glow));
    this.layer ??= makeCanvas(W, H);
    const g = this.layer.getContext('2d');
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, W, H);
    g.fillStyle = `rgb(${light.map(Math.round).join(', ')})`;
    g.fillRect(-cx, -cy, maps.w, maps.h);
    if (night > 0.01) {
      // The water darker, the blossom brighter.
      g.globalAlpha = night * 0.8;
      g.drawImage(maps.water, cx, cy, W, H, 0, 0, W, H);
      g.globalAlpha = night * BLOSSOM_KEEPS;
      g.drawImage(maps.bloom, cx, cy, W, H, 0, 0, W, H);
      // The save point's glow, the windows' firelight, and a little light round the party.
      g.globalAlpha = 1;
      const pools = [];
      for (const prop of this.scene.room.props) if (prop.save && !prop.hidden) pools.push([prop.x + prop.width / 2, prop.y + T / 2, 40, 0.75]);
      for (const win of maps.windows) pools.push([win.x, win.y + 10, 26, 0.45]);
      const me = this.scene.lightPoint;
      if (me) pools.push([me.x, me.y, 34, 0.3]);
      for (const [x, y, r, a] of pools) {
        const sx = x - cx;
        const sy = y - cy;
        if (sx < -r || sy < -r || sx > W + r || sy > H + r) continue;
        const grad = g.createRadialGradient(sx, sy, 0, sx, sy, r);
        grad.addColorStop(0, `rgba(255, 255, 255, ${(a * night).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        g.fillStyle = grad;
        g.fillRect(sx - r, sy - r, r * 2, r * 2);
      }
    }
    // Mount Tsuki's open air keeps its own light (tsukiVista.js does its night).
    g.globalAlpha = 1;
    g.drawImage(maps.sky, cx, cy, W, H, 0, 0, W, H);
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(this.layer, 0, 0);
    ctx.restore();
  }

  // What shines by night: the blossom's glow, stars and the moon in the water, fireflies, windows.
  drawGlow(ctx) {
    const { night } = valleyNight();
    if (night < 0.03) return;
    const maps = this.mapsNow();
    const scene = this.scene;
    const time = scene.time;
    const cam = scene.camera;
    const cx = Math.round(cam.x);
    const cy = Math.round(cam.y);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // The blossom, glowing faintly, breathing slowly.
    ctx.imageSmoothingEnabled = true;
    ctx.globalAlpha = night * (0.16 + 0.04 * Math.sin(time * 0.7));
    ctx.drawImage(maps.halo, cx / 2, cy / 2, W / 2, H / 2, 0, 0, W, H);
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 1;
    // (7 Dec 2026, Patrick: the steps up a terrace face were lost in the wall at night.) Moonlight catches the
    // front edge of each tread, so a way up still reads as one.
    const tiles = scene.room.tiles;
    const stepAlpha = (0.34 * night).toFixed(3);
    for (let ty = Math.max(0, Math.floor(cy / T)); ty <= Math.min(tiles.length - 1, Math.floor((cy + H) / T)); ty++) {
      const row = tiles[ty];
      for (let tx = Math.max(0, Math.floor(cx / T)); tx <= Math.min(row.length - 1, Math.floor((cx + W) / T)); tx++) {
        if (row[tx] === '=') {
          // (7 Dec 2026, Patrick: the party seemed to stand on water.) Jetty planks catch the moon too.
          const jx = tx * T - cx;
          const jy = ty * T - cy;
          ctx.fillStyle = `rgba(110, 122, 176, ${(0.2 * night).toFixed(3)})`;
          ctx.fillRect(jx, jy, T, T);
          ctx.fillStyle = `rgba(190, 204, 255, ${(0.2 * night).toFixed(3)})`;
          const down = tiles[ty - 1]?.[tx] === '=' || tiles[ty + 1]?.[tx] === '=';
          for (let k = 0; k < T; k += 4) { if (down) ctx.fillRect(jx, jy + k, T, 1); else ctx.fillRect(jx + k, jy, 1, T); }
          continue;
        }
        if (row[tx] !== 's') continue;
        const x = tx * T - cx;
        const y = ty * T - cy;
        ctx.fillStyle = `rgba(196, 210, 255, ${stepAlpha})`;
        for (let k = 0; k < T; k += 4) ctx.fillRect(x + 2, y + k, T - 4, 1);
        ctx.fillStyle = `rgba(196, 210, 255, ${(0.12 * night).toFixed(3)})`;
        ctx.fillRect(x + 1, y, 1, T);
        ctx.fillRect(x + T - 2, y, 1, T);
      }
    }
    // Stars in the water, twinkling and shivering with the ripples.
    for (const s of maps.glints) {
      const x = Math.round(s.x - cx + Math.sin(time * 1.3 + s.phase) * 0.8);
      const y = Math.round(s.y - cy);
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const tw = 0.5 + 0.5 * Math.sin(time * 1.9 + s.phase * 3);
      ctx.fillStyle = `rgba(220, 230, 255, ${(night * night * s.bright * tw * 0.8).toFixed(3)})`;
      ctx.fillRect(x, y, 1, 1);
    }
    // The moon's path across the water: broken silver dashes under where it hangs, rippling.
    if (maps.glints.length) {
      // (7 Dec 2026, Patrick: it slid along with the camera and broke the illusion.) Pinned to the room's water: it
      // crosses the room slowly with the moon over the night, but stays put as you walk.
      const { t } = daylight();
      const u = (((t - 0.5) % 1) + 1) % 1 / 0.5;
      const mx = maps.water.width * (0.08 + 0.84 * Math.min(1, u)) - cx;
      const path = this.moonPath ??= makeCanvas(W, H);
      const pg = path.getContext('2d');
      pg.globalCompositeOperation = 'source-over';
      pg.clearRect(0, 0, W, H);
      // (7 Dec 2026, Patrick: a stack of hard dashes.) A glitter path: short, soft, broken sparkles scattered
      // down the column, brightest near the middle of the water's view and fading out, each winking on and off.
      const mid = H * 0.5;
      for (let y = 0; y < H; y += 3) {
        const wy = y + cy;
        const row = Math.floor(wy / 3);
        const fade = Math.max(0, 1 - Math.abs(y - mid) / (H * 0.55));
        for (let k = 0; k < 2; k++) {
          const hsh = hash(row * 1.37 + k * 9.1);
          if (hsh > 0.38 * fade + 0.05) continue;
          const wink = Math.max(0, Math.sin(time * (0.8 + hash(row + k * 3.3) * 1.2) + hash(row * 2.1 + k) * 6.28));
          if (wink < 0.15) continue;
          const spread = 3 + 14 * (1 - fade * 0.6);
          const width = 1 + Math.round(hash(row * 5.3 + k) * 3);
          const x = Math.round(mx + (hash(row * 3.1 + k * 7.7) - 0.5) * 2 * spread + Math.sin(time * 0.7 + wy * 0.2) * 2);
          const a = (0.12 + 0.3 * wink) * night * (0.4 + 0.6 * fade);
          pg.fillStyle = `rgba(222, 230, 255, ${a.toFixed(3)})`;
          pg.fillRect(x, y, width, 1);
        }
      }
      pg.globalCompositeOperation = 'destination-in';
      pg.drawImage(maps.water, cx, cy, W, H, 0, 0, W, H);
      ctx.drawImage(path, 0, 0);
    }
    // Windows: a warm square of firelight behind the lattice.
    for (const win of maps.windows) {
      const x = win.x - cx;
      const y = win.y - cy;
      if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue;
      const grad = ctx.createRadialGradient(x, y, 1, x, y, 14);
      grad.addColorStop(0, `rgba(${WINDOW_GLOW}, ${(0.28 * night).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${WINDOW_GLOW}, 0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(x - 14, y - 14, 28, 28);
    }
    // Fireflies: out once it's properly dark, drifting and winking on and off.
    const flyLight = Math.max(0, (night - 0.3) / 0.7);
    if (flyLight > 0) {
      for (const f of maps.flies) {
        const blink = Math.sin(time * (1.2 + f.speed) + f.phase * 2);
        if (blink < 0.1) continue;
        const a = f.phase + time * f.speed;
        const x = Math.round(f.x + Math.cos(a) * f.reach + Math.sin(a * 2.3) * 3 - cx);
        const y = Math.round(f.y + Math.sin(a * 1.4) * f.reach * 0.5 + Math.sin(time * 2 + f.phase) * 2 - cy);
        if (x < -4 || y < -4 || x > W + 4 || y > H + 4) continue;
        const k = flyLight * Math.min(1, blink * 1.6);
        ctx.fillStyle = `rgba(190, 255, 120, ${(0.18 * k).toFixed(3)})`;
        ctx.fillRect(x - 2, y - 1, 5, 3);
        ctx.fillRect(x - 1, y - 2, 3, 5);
        ctx.fillStyle = `rgba(240, 255, 170, ${(0.9 * k).toFixed(3)})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.restore();
  }
}
