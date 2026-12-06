import { TILE_SIZE as T, SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { daylight, NO_DAY_NIGHT_AREAS, NO_DAY_NIGHT_ROOMS } from './daylight.js';
import { setSkyPainter } from './prop.js';

// (draft, 24 Nov 2026) Openings to the sky in a cave or a house: windows,
// skylights, cracks in the roof, light falling down a shaft. The room round
// them is lit the way it's lit, but what's seen through them, and the light
// that falls through them, goes with the hour: as painted by day, gold at
// dusk, a dim blue at night.
//
// Three ways a room gets them:
// - props whose picture is listed in SKY_PROPS below (a window: its glass
//   takes the hour; a beam: the light fades and goes moon-blue);
// - the room's `skyOpenings`: [{ x, y, w, h }] in tiles, for openings drawn
//   into the tiles or by code (a crack in a cave roof); each is laid over with
//   the hour's colour, softly;
// - light shafts (touches.js `shaft`) and a rope's daylight (ropeClimb.js)
//   take the hour by themselves (skyLight below), unless they say `sky: false`.
// A prop that gives light in a dark room (`light`) gives less of it at night.
//
// Only rooms that don't see the sky themselves (daylight.js skyOf 'none'),
// and not the ones left out (`dayNight: false`).

// Picture name: 'beam', or the glass of a window as a box in the picture's
// pixels ({ x, y, w, h }; true for the whole picture).
export const SKY_PROPS = {
  // Light falling down a shaft (the drains, the cliff caves, the Sunken Lanes, the Beacon Isles).
  light_shaft: 'beam',
  sy_dim_shaft: 'beam',
  ln_light_shafts: 'beam',
  il_light_shaft: 'beam',
  // Windows.
  chapel_rose: { x: 8, y: 1, w: 32, h: 30 },
  chapel_lancet: { x: 3, y: 2, w: 10, h: 23 },
  th_glass_panes: { x: 2, y: 2, w: 28, h: 25 },
  in_window_storm: { x: 2, y: 2, w: 12, h: 18 },
  in_window_calm: { x: 2, y: 2, w: 12, h: 18 },
  hd_ash_window: { x: 2, y: 2, w: 20, h: 12 },
  gh_bulb_window: { x: 3, y: 2, w: 42, h: 25 },
  sy_sea_window: { x: 3, y: 2, w: 26, h: 22 },
  il_lantern_glass: { x: 0, y: 0, w: 32, h: 25 },
  il_lantern_glass_salt: { x: 0, y: 0, w: 32, h: 25 },
  il_lantern_glass_cracked: { x: 0, y: 0, w: 32, h: 25 },
  il_lantern_glass_corner: { x: 0, y: 0, w: 32, h: 40 },
  il_lantern_glass_corner_r: { x: 0, y: 0, w: 32, h: 40 },
  // A crack in the ice-cave roof with the day in it.
  vp_roof_crack: true,
};

// The hour's colours.
const DUSK = [255, 160, 84];
const MOON = [120, 150, 230];
const NIGHT_GLASS = [16, 24, 60];
const GLASS_AT_NIGHT = [42, 56, 102];

const mix = (a, b, k) => a.map((c, i) => Math.round(c + (b[i] - c) * k));

// A light from the sky, given as painted by day ('r, g, b'): its colour and
// how strong it is now. Gold at dusk, a faint moon-blue at night.
export function skyLight(color) {
  const { night, dusk } = daylight();
  // In steps, so only a handful of colours are ever made.
  const n = Math.round(night * 8) / 8;
  const d = Math.round(dusk * 8) / 8;
  let c = color.split(',').map(Number);
  c = mix(c, DUSK, d * 0.6);
  c = mix(c, MOON, n);
  return { color: c.join(', '), strength: 1 - 0.62 * n };
}

// A picture tinted all over one colour, kept by picture and colour.
const tinted = new WeakMap();
function tintOf(frame, color) {
  let byColor = tinted.get(frame);
  if (!byColor) tinted.set(frame, (byColor = new Map()));
  let canvas = byColor.get(color);
  if (canvas) return canvas;
  canvas = Object.assign(document.createElement('canvas'), { width: frame.width, height: frame.height });
  const g = canvas.getContext('2d');
  g.drawImage(frame, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = `rgb(${color})`;
  g.fillRect(0, 0, frame.width, frame.height);
  if (byColor.size > 12) byColor.clear();
  byColor.set(color, canvas);
  return canvas;
}

// Drawn straight after a sky prop's picture (prop.js): its glass (or the
// whole beam) laid over with the hour's colour.
function paint(ctx, frame, x, y, prop) {
  const look = prop.skyLook;
  if (!look || look.alpha < 0.02) return;
  const whole = look.box === true || look.box === 'beam';
  const box = whole ? { x: 0, y: 0, w: frame.width, h: frame.height } : look.box;
  const w = Math.min(box.w, frame.width - box.x);
  const h = Math.min(box.h, frame.height - box.y);
  if (w <= 0 || h <= 0) return;
  ctx.save();
  ctx.globalAlpha *= look.alpha;
  ctx.drawImage(tintOf(frame, look.color), box.x, box.y, w, h, x + box.x, y + box.y, w, h);
  ctx.restore();
}

// A soft-edged box, for laying the hour over an opening drawn into the tiles.
let softCanvas = null;
function softBox() {
  if (softCanvas) return softCanvas;
  softCanvas = Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
  const g = softCanvas.getContext('2d');
  const img = g.createImageData(64, 64);
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const e = Math.min(x + 0.5, 63.5 - x, y + 0.5, 63.5 - y) / 14;
      img.data[(y * 64 + x) * 4 + 3] = Math.round(255 * Math.min(1, e));
    }
  }
  g.putImageData(img, 0, 0);
  return softCanvas;
}

class SkyOpenings {
  constructor(scene, props) {
    this.scene = scene;
    this.props = props;
    this.boxes = scene.roomData.skyOpenings ?? [];
    this.night = 0;
    this.dusk = 0;
    // Props giving light in a dark room: how much they gave by day.
    for (const p of this.props) if (p.light) p.dayLight ??= p.light;
  }

  // Each frame, before the room is drawn: how each opening looks just now.
  update() {
    const { night, dusk } = daylight();
    const n = Math.round(night * 16) / 16;
    const d = Math.round(dusk * 16) / 16;
    this.night = n;
    this.dusk = d;
    for (const p of this.props) {
      const kind = SKY_PROPS[p.look];
      if (p.dayLight) p.light = Math.round(p.dayLight * (1 - 0.45 * n));
      if (kind === 'beam') {
        // The beam fades by night and what's left goes moon-blue; gold at dusk.
        p.skyFade = 1 - 0.6 * n;
        p.skyLook = n > 0.02 ? { box: 'beam', color: MOON.join(', '), alpha: 0.7 * n } : d > 0.02 ? { box: 'beam', color: DUSK.join(', '), alpha: 0.45 * d } : null;
      } else {
        // The glass: a deep night blue, or the gold of the evening.
        p.skyLook = n > 0.02 ? { box: kind, color: GLASS_AT_NIGHT.join(', '), alpha: 0.62 * n } : d > 0.02 ? { box: kind, color: DUSK.join(', '), alpha: 0.32 * d } : null;
      }
    }
  }

  // Openings drawn into the tiles: laid over with the hour, after the room is drawn.
  draw(ctx) {
    if (!this.boxes.length || (this.night < 0.02 && this.dusk < 0.02)) return;
    const cam = this.scene.camera;
    const night = this.night > 0.02;
    const sprite = tintOf(softBox(), (night ? NIGHT_GLASS : DUSK).join(', '));
    ctx.save();
    ctx.globalCompositeOperation = night ? 'multiply' : 'soft-light';
    ctx.globalAlpha = Math.min(1, night ? 0.6 * this.night : 0.35 * this.dusk);
    ctx.imageSmoothingEnabled = true;
    for (const b of this.boxes) {
      const x = b.x * T - cam.x;
      const y = b.y * T - cam.y;
      const w = b.w * T;
      const h = b.h * T;
      if (x > W || y > H || x + w < 0 || y + h < 0) continue;
      ctx.drawImage(sprite, x, y, w, h);
    }
    ctx.restore();
  }
}

setSkyPainter(paint);

// Only where the sky can't be seen any other way, and the room isn't left out.
export function makeSkyOpenings(scene) {
  const data = scene.roomData;
  if (data.dayNight === false || NO_DAY_NIGHT_AREAS[data.area] || NO_DAY_NIGHT_ROOMS[data.id] || scene.skyKind !== 'none') return null;
  const props = (scene.room.allProps ?? scene.room.props).filter((p) => SKY_PROPS[p.look]);
  if (!props.length && !(data.skyOpenings ?? []).length) return null;
  return new SkyOpenings(scene, props);
}
