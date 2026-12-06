import { defineBulletArt } from '../projectiles.js';
import { withSnipes } from './snipes.js';

// (draft) The Furzepig's attacks. It is a hedgehog of burnt gorse, and all it
// throws is itself and its heath: fans of gorse thorns shaken off its back,
// itself curled into a spiny ball and bouncing across the box (shaking thorns
// where it lands), gorse pods cracking open in the heat and shooting their
// seeds out of both ends, and the beetles it was snuffling after, running for
// their lives in zigzag lines with gorse flowers falling on them. It stands
// to the right of the box.

const FURZ = {
  k: '#141012', c: '#3e3434', C: '#5e5450', g: '#8d8781', G: '#b4aea6', w: '#fff4e0',
  y: '#ffc83a', Y: '#ffeb94', o: '#d8701a', e: '#ff8c1a', f: '#9a7458', n: '#241c1c',
};

// A gorse thorn, grey and woody with an ember tip, drawn pointing right.
defineBulletArt('furzThorn', {
  frames: [['..g....', 'gGGGGwe', '....g..']],
  palette: FURZ,
  radius: 1.6,
  rotate: true,
});

// The Furzepig curled up: a ball of thorns with two flowers in it, rolling.
defineBulletArt('furzBall', {
  frames: [[
    '..g.G.g..',
    '.gCGCGCg.',
    'gGCcCcCGg',
    '.CcCyCcC.',
    'GCcYoCcCG',
    '.CcCcCyC.',
    'gGCcCcCGg',
    '.gCfnfCg.',
    '..g.G.g..',
  ]],
  palette: FURZ,
  radius: 4.2,
  spin: -7,
});

// A gorse pod: black and furry, a little bent, lying one way or the other.
defineBulletArt('furzPodH', { frames: [['.gGGGg.', 'GcCnCcG', '.gGGGg.'], ['.GGGGG.', 'GcCnCcG', '.GGGGG.']], palette: FURZ, radius: 1, rim: true, frameSeconds: 0.08 });
defineBulletArt('furzPodV', { frames: [['.G.', 'gcg', 'GCG', 'Gng', 'GCG', 'gcg', '.G.'], ['.G.', 'GcG', 'GCG', 'GnG', 'GCG', 'GcG', '.G.']], palette: FURZ, radius: 1, rim: true, frameSeconds: 0.08 });

// A seed shot out of a cracked pod: a little brown-gold bean.
defineBulletArt('furzSeed', { frames: [['.o.', 'oyo', '.f.'], ['.f.', 'oyo', '.o.']], palette: FURZ, radius: 1.5, frameSeconds: 0.1 });

// A gorse flower shaken loose, nodding as it falls.
defineBulletArt('furzBlossom', {
  frames: [['.Y.Y.', 'YyyyY', '.yoy.', '..g..'], ['Y...Y', '.yyy.', 'Yyoy.', '..g..']],
  palette: FURZ,
  radius: 1.9,
  frameSeconds: 0.22,
});

// A heath beetle running for it, drawn heading right.
defineBulletArt('furzBeetle', {
  frames: [['g.g..', '.GCCw', 'cCCCG', '.GCCw', 'g.g..'], ['.g.g.', '.GCCw', 'cCCCG', '.GCCw', '.g.g.']],
  palette: FURZ,
  radius: 1.8,
  rotate: true,
  frameSeconds: 0.07,
});

// Where something is coming (harmless): a scuffle of ash.
defineBulletArt('furzMark', {
  frames: [['g.g.g', '.....', 'g...g', '.....', 'g.g.g'], ['.g.g.', 'g...g', '.....', 'g...g', '.g.g.']],
  palette: FURZ,
  radius: 1,
  frameSeconds: 0.1,
  rim: false,
});

export const FURZEPIG_ATTACKS = {
  // Quills: it shakes itself and a fan of thorns flies off its back at you,
  // from high on the right and low on the right by turns. Every third shake
  // throws its thorns up instead, and they come down over the box from the top.
  furzQuills(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let shakes = 0;
    return {
      duration: 6.6,
      update: (dt, bullets, soul) => {
        t += dt;
        if (shakes >= 9 || t < 0.2 + shakes * 0.95) return;
        if (shakes % 3 === 2) {
          // Up and over: a row of thorns falling, with one gap near you that is not where you are.
          const n = 9;
          const gapAt = clamp(Math.floor(((soul.x - box.x) / box.w) * n) + (Math.random() < 0.5 ? -2 : 2), 0, n - 1);
          for (let i = 0; i < n; i++) {
            if (i === gapAt) continue;
            const x = box.x + (box.w * (i + 0.5)) / n;
            bullets.push(new Shot({ x, y: box.y - 3, vx: 0, vy: 52, warn: 0.5, art: 'furzThorn', life: 2.2, angle: Math.PI / 2 }));
          }
        } else {
          const high = shakes % 2 === 0;
          const x0 = box.x + box.w + 6;
          const y0 = high ? box.y + rand(6, 22) : box.y + box.h - rand(6, 22);
          const aim = Math.atan2(soul.y - y0, soul.x - x0);
          for (let i = -3; i <= 3; i++) {
            const a = aim + i * 0.17;
            bullets.push(new Shot({ x: x0, y: y0, vx: Math.cos(a) * 80, vy: Math.sin(a) * 80, warn: 0.38, art: 'furzThorn', life: 2.4, angle: a }));
          }
        }
        shakes++;
      },
    };
  },

  // Roll: it curls up and comes bouncing across the box, now from the right,
  // now from the left, hopping higher or lower each time. Where the ball lands
  // it shakes off three thorns that fly up and out. Its way in is marked first.
  furzRoll(box, density, { Shot, rand }) {
    let t = 0;
    let rolled = 0;
    const balls = [];
    const pending = [];
    return {
      duration: 7.0,
      update: (dt, bullets, soul) => {
        t += dt;
        for (const p of pending.splice(0)) { p.shot.vx = p.vx; p.shot.vy = p.vy; }
        if (rolled < 5 && t >= 0.3 + rolled * 1.9) {
          const fromRight = rolled % 2 === 0;
          const y = box.y + box.h - rand(10, 30);
          const x = fromRight ? box.x + box.w - 5 : box.x + 5;
          bullets.push(new Shot({ x, y, harmless: true, life: 0.6, art: 'furzMark' }));
          const ball = new Shot({ x, y, warn: 0.6, art: 'furzBall', life: 3.4, gravity: 150, bounce: true });
          pending.push({ shot: ball, vx: (fromRight ? -1 : 1) * rand(52, 64), vy: -rand(50, 90) });
          ball.lastVy = 0;
          balls.push(ball);
          bullets.push(ball);
          rolled++;
        }
        for (const ball of balls) {
          if (!ball.active) continue;
          // A bounce off the floor: a thorn left standing where it hit.
          if (ball.lastVy > 0 && ball.vy < 0 && ball.y > box.y + box.h - 8) {
            for (const a of [-2.1, -Math.PI / 2, -1.05]) {
              bullets.push(new Shot({ x: ball.x, y: box.y + box.h - 3, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, art: 'furzThorn', life: 1.2, angle: a }));
            }
          }
          ball.lastVy = ball.vy;
        }
      },
    };
  },

  // Pods: gorse pods appear lying about the box, lengthways or upright, and
  // twitch; then they crack, as gorse does on a hot day, and shoot their seeds
  // out of both ends along the way they lie. One always lies in line with you.
  furzPods(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let waves = 0;
    const pods = [];
    return {
      duration: 6.8,
      update: (dt, bullets, soul) => {
        t += dt;
        if (waves < 6 && t >= 0.2 + waves * 1.3) {
          for (let k = 0; k < 2; k++) {
            const flat = (waves + k) % 2 === 0;
            let x;
            let y;
            if (k === 0) {
              // In line with you, but not on top of you.
              x = flat ? clamp(soul.x + (soul.x > box.x + box.w / 2 ? -30 : 30), box.x + 8, box.x + box.w - 8) : clamp(soul.x, box.x + 6, box.x + box.w - 6);
              y = flat ? clamp(soul.y, box.y + 6, box.y + box.h - 6) : clamp(soul.y + (soul.y > box.y + box.h / 2 ? -30 : 30), box.y + 8, box.y + box.h - 8);
            } else {
              x = rand(box.x + 10, box.x + box.w - 10);
              y = rand(box.y + 10, box.y + box.h - 10);
            }
            const pod = new Shot({ x, y, harmless: true, life: 0.9, art: flat ? 'furzPodH' : 'furzPodV' });
            pod.flat = flat;
            pods.push(pod);
            bullets.push(pod);
          }
          waves++;
        }
        for (const pod of pods) {
          if (pod.cracked || pod.age < pod.life) continue;
          pod.cracked = true;
          for (const s of [-1, 1]) {
            for (let j = 0; j < 3; j++) {
              const v = 44 + j * 12;
              const wob = (j - 1) * 5;
              bullets.push(new Shot({ x: pod.x, y: pod.y, vx: pod.flat ? s * v : wob, vy: pod.flat ? wob : s * v, art: 'furzSeed', life: 1.8 }));
            }
          }
        }
      },
    };
  },

  // Beetles: the beetles it was snuffling for run for it, out of the right of
  // the box and away across it in little zigzag lines of five, one line along
  // where you are; gorse flowers it shook loose come down slowly on top.
  furzBeetles(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let lines = 0;
    let nextFlower = 0.4;
    return {
      duration: 6.6,
      update: (dt, bullets, soul) => {
        t += dt;
        if (lines < 10 && t >= 0.2 + lines * 0.72) {
          const y = lines % 2 === 0 ? clamp(soul.y, box.y + 8, box.y + box.h - 8) : rand(box.y + 8, box.y + box.h - 8);
          const speed = rand(54, 64);
          for (let j = 0; j < 5; j++) {
            bullets.push(new Shot({ x: box.x + box.w + 6 + j * 8, y, vx: -speed, vy: 0, warn: 0.35, art: 'furzBeetle', life: 3.2, wobble: { frequency: 7, amplitude: 5 } }));
          }
          lines++;
        }
        if (t >= nextFlower && t < 8.5) {
          nextFlower = t + 0.42;
          bullets.push(new Shot({ x: rand(box.x + 4, box.x + box.w - 4), y: box.y - 3, vx: rand(-8, 8), vy: rand(24, 32), art: 'furzBlossom', life: 3.6, wobble: null }));
        }
      },
    };
  },
};

// (draft) Aimed thorns on top (see snipes.js), so dodging the fans by habit, or
// riding the beetle lines, never quite works.
FURZEPIG_ATTACKS.furzQuills = withSnipes(FURZEPIG_ATTACKS.furzQuills, { art: 'furzThorn', count: 4, first: 0.8, every: 1.1, lead: ['mean', 0.9, 0.4, 'mean'], until: 5.6 });
FURZEPIG_ATTACKS.furzBeetles = withSnipes(FURZEPIG_ATTACKS.furzBeetles, { art: 'furzThorn', count: 4, first: 0.9, every: 1.2, lead: [0.9, 'mean', 0.4, 'mean'], until: 5.6 });
FURZEPIG_ATTACKS.furzRoll = withSnipes(FURZEPIG_ATTACKS.furzRoll, { art: 'furzThorn', count: 4, first: 1.0, every: 1.2, lead: ['mean', 0.9, 'mean', 0.4], until: 5.8 });
