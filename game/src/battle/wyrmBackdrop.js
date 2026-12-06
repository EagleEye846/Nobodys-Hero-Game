import { SCREEN_WIDTH as W } from '../config.js';
import { wyrmArt } from './wyrmArt.js';

// The Cinderwyrm's fight (`backdrop: 'wyrm_dusk'`, src/data/enemies/cinderwyrm.js):
// outside its cave mouth. The sky is a different one in each of its phases,
// and one fades into the next while the phase's change plays (the stage,
// wyrmStage.js, says which and how far: battle.stageState.sky):
//   0  ash dusk: dark overhead, a pale band of haze low down (so the black of
//      it stands out), far hills with standing rocks, a floor of ash; a
//      little ash coming down
//   1  the sky burning red, an ash storm blowing across
//   2  darker, blood-orange, the ground split and glowing, cinders falling
//   3  black, lit only by its fire
// The pictures are the dragon's own (src/data/art/cinderwyrmBattle.js,
// `skies`), drawn once; the weather is a fixed few specks placed by the clock.

const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ASH = Array.from({ length: 18 }, (_, i) => ({ x: hash(i) * W, off: hash(i + 40), speed: 7 + hash(i + 80) * 9, sway: hash(i + 120) * 6 }));

// The weather of sky `n`, `a` strong.
function weather(ctx, n, a, time, height) {
  if (a <= 0.02) return;
  if (n === 0) {
    // Ash coming down, far off (whole art pixels: two of the stage's).
    ctx.globalAlpha = a;
    ctx.fillStyle = '#6a5f58';
    for (const f of ASH) {
      const y = (((time * f.speed) / height + f.off) % 1) * height;
      ctx.fillRect(Math.round((f.x + Math.sin(time * 0.6 + f.sway) * 6) / 2) * 2, Math.round(y / 2) * 2, 2, 2);
    }
  } else if (n === 1) {
    // The ash storm: long streaks driven across, right to left, a little downhill.
    for (let i = 0; i < 26; i++) {
      const speed = 150 + hash(i + 7) * 170;
      const x = W + 40 - ((time * speed + hash(i) * (W + 80)) % (W + 80));
      const y = (hash(i + 20) * (height + 20) + time * 22 * (0.5 + hash(i + 3))) % height;
      ctx.globalAlpha = a * (0.25 + 0.45 * hash(i + 50));
      ctx.fillStyle = i % 4 ? '#8a5a48' : '#d8a070';
      ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, 8 + (i % 3) * 8, 2);
    }
  } else if (n === 2) {
    // Cinders falling, slow, some still alight.
    for (let i = 0; i < 22; i++) {
      const y = ((time * (14 + hash(i + 9) * 22) + hash(i + 31) * height) % (height + 8)) - 4;
      const x = (hash(i) * (W + 30) - time * 8 * hash(i + 4) + Math.sin(time * 0.9 + i) * 5 + W * 4) % W;
      ctx.globalAlpha = a * (i % 3 ? 0.8 : 1);
      ctx.fillStyle = i % 3 === 0 ? '#ffae3c' : i % 3 === 1 ? '#de5a16' : '#4a3a36';
      ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, 2, 2);
    }
  }
  ctx.globalAlpha = 1;
}

function drawWyrmDusk(ctx, time, height, battle) {
  const art = wyrmArt();
  const sky = battle?.stageState?.sky ?? { from: 0, to: 0, k: 1 };
  ctx.imageSmoothingEnabled = false;
  const from = art.skies[sky.from] ?? art.back;
  ctx.drawImage(from.c, 0, 0, from.w * 2, from.h * 2);
  if (sky.k > 0.01 && sky.to !== sky.from) {
    ctx.globalAlpha = Math.min(1, sky.k);
    const to = art.skies[sky.to];
    ctx.drawImage(to.c, 0, 0, to.w * 2, to.h * 2);
    ctx.globalAlpha = 1;
  }
  if (height > from.h * 2) {
    ctx.fillStyle = '#0b0608';
    ctx.fillRect(0, from.h * 2, W, height - from.h * 2);
  }
  weather(ctx, sky.from, sky.to === sky.from ? 1 : 1 - sky.k, time, height);
  if (sky.to !== sky.from) weather(ctx, sky.to, sky.k, time, height);
}

export const WYRM_BACKDROPS = {
  wyrm_dusk: drawWyrmDusk,
};
