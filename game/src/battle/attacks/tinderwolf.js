import { defineBulletArt } from '../projectiles.js';
import { withSnipes } from './snipes.js';

// (draft, 24 Nov 2026) The Tinderwolf's attacks. A lean wolf of packed ash with ember eyes, and it never
// hunts alone: everything it does is the pack. Wolves lunge in from the sides of the box and rake it
// with three claw marks that glow and fade; a howl rings out of the top of the box in red rings of sound,
// with the pack answering from the corners; the pack runs through the box, low and fast, leaving
// trails of embers behind that hang a moment and go out; and the pack circles you, round and round,
// drawing in, and one at a time they dart. It stands to the right of the box.

const TWF = {
  k: '#131012', d: '#34302e', a: '#55504b', A: '#7a756f', l: '#a6a19a',
  c: '#a8380e', C: '#f07a2a', y: '#ffd070', w: '#fff0c0',
};

// A running wolf, small, in silhouette: ash grey, an ember eye. (Faces left; flipped going right.)
defineBulletArt('twfRunner', {
  frames: [
    ['.......AA.', 'Ay...aAAa.', 'aaAAAAAaa.', '.aaaaaaa..', '.a.a..a.a.'],
    ['.......AA.', 'Ay...aAAa.', 'aaAAAAAaa.', '.aaaaaaa..', 'a..a.a..a.'],
  ],
  palette: TWF,
  radius: 3,
  hitbox: { w: 9, h: 4 },
  frameSeconds: 0.09,
  rotate: true,
});

// A claw mark: one of three glowing gouges raked across the box.
defineBulletArt('twfClaw', {
  frames: [['..cC', '.cCy', 'cCy.', 'Cc..'], ['..Cy', '.Cyw', 'Cyw.', 'yC..']],
  palette: TWF,
  radius: 1.8,
  frameSeconds: 0.07,
});

// Where the claws will rake (harmless): faint scratches in the air.
defineBulletArt('twfScratch', {
  frames: [['...c', '..c.', '.c..', 'c...']],
  palette: TWF,
  radius: 1,
  rim: false,
});

// A ring of the howl: a red arc of sound.
defineBulletArt('twfWave', {
  frames: [['.cC.', 'cCCc', '.cc.'], ['.Cc.', 'cCCc', '.cc.']],
  palette: TWF,
  radius: 1.7,
  frameSeconds: 0.1,
});

// An ember dropped off a running wolf: it hangs, then goes out.
defineBulletArt('twfEmber', {
  frames: [['.y.', 'yCy', '.c.'], ['.C.', 'CyC', '.c.'], ['...', '.c.', '...']],
  palette: TWF,
  radius: 1.4,
  frameSeconds: 0.22,
});

export const TINDERWOLF_ATTACKS = {
  // Lunge: wolves spring in from the left or right edge, scratches showing first where they'll rake, and
  // three claw marks tear across the box and glow a moment. Eight lunges, faster towards the end,
  // aimed through where you are, the angle never the same twice.
  twfLunge(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let lunges = 0;
    return {
      duration: 7.8,
      update: (dt, bullets, soul) => {
        t += dt;
        if (lunges >= 8 || t < 0.3 + lunges * (0.95 - lunges * 0.04)) return;
        const fromLeft = lunges % 2 === 1;
        const tilt = rand(-0.5, 0.5);
        const cy = clamp(soul.y + rand(-8, 8), box.y + 10, box.y + box.h - 10);
        const cx = clamp(soul.x + rand(-10, 10), box.x + 14, box.x + box.w - 14);
        const len = 34;
        const dx = Math.cos(tilt) * (fromLeft ? 1 : -1);
        const dy = Math.sin(tilt);
        // Three gouges, side by side.
        for (let g = -1; g <= 1; g++) {
          const ox = -dy * g * 7;
          const oy = dx * g * 7 * (fromLeft ? 1 : -1);
          for (let i = 0; i <= 5; i++) {
            const k = i / 5 - 0.5;
            const x = cx + ox + dx * k * len;
            const y = cy + oy + dy * k * len;
            bullets.push(new Shot({ x, y, harmless: true, art: 'twfScratch', life: 0.5 }));
            const mark = new Shot({ x, y, warn: 0.5 + i * 0.03, art: 'twfClaw', life: 1.05 + i * 0.03 });
            bullets.push(mark);
          }
        }
        // The wolf itself, going through.
        const wx = fromLeft ? box.x - 10 : box.x + box.w + 10;
        bullets.push(new Shot({ x: wx, y: cy, vx: (fromLeft ? 1 : -1) * 170, vy: dy * 60, warn: 0.45, art: 'twfRunner', life: 2 }));
        lunges++;
      },
    };
  },

  // Howl: one wolf howls from over the box and the sound comes down in red rings, each with a gap; the
  // pack answers from the two bottom corners, smaller rings rising. Five howls.
  twfHowl(box, density, { Shot, rand }) {
    let t = 0;
    let howls = 0;
    let answers = 0;
    const ring = (cx, cy, from, to, n, speed, gapAt, warn) => (bullets) => {
      for (let i = 0; i < n; i++) {
        const a = from + ((to - from) * i) / (n - 1);
        if (Math.abs(a - gapAt) < 0.2) continue;
        bullets.push(new Shot({ x: cx, y: cy, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, warn, art: 'twfWave', life: 4 }));
      }
    };
    return {
      duration: 8.0,
      update: (dt, bullets) => {
        t += dt;
        if (howls < 6 && t >= 0.3 + howls * 1.12) {
          const cx = box.x + box.w * (0.3 + 0.4 * ((howls * 37) % 10) / 10);
          ring(cx, box.y - 6, 0.15, Math.PI - 0.15, 18, 44, rand(0.6, Math.PI - 0.6), 0.4)(bullets);
          howls++;
        }
        if (answers < 5 && t >= 1.0 + answers * 1.275) {
          const left = answers % 2 === 0;
          const cx = left ? box.x - 4 : box.x + box.w + 4;
          const from = left ? -Math.PI / 2 : Math.PI;
          ring(cx, box.y + box.h + 4, from, from + Math.PI / 2, 9, 40, from + Math.PI / 4 + rand(-0.3, 0.3), 0.35)(bullets);
          answers++;
        }
      },
    };
  },

  // Embers: the pack runs through the box in a line, low and fast, now left to right, now right to
  // left, and every wolf drops embers behind it that hang in the air a moment and then go out. Six runs,
  // three wolves each, at different heights; never all three rows filled the same way twice.
  twfEmbers(box, density, { Shot, rand }) {
    let t = 0;
    let runs = 0;
    const runners = [];
    return {
      duration: 8.2,
      update: (dt, bullets) => {
        t += dt;
        if (runs < 8 && t >= 0.25 + runs * 0.821) {
          const fromLeft = runs % 2 === 0;
          const rows = 5;
          const skip = (runs * 2 + 1) % rows;
          let placed = 0;
          for (let r = 0; r < rows && placed < 3; r++) {
            if (r === skip || (r + runs) % 2 === 1) continue;
            const y = box.y + (box.h * (r + 0.5)) / rows;
            const x = fromLeft ? box.x - 10 - placed * 12 : box.x + box.w + 10 + placed * 12;
            const w = new Shot({ x, y, vx: (fromLeft ? 1 : -1) * rand(92, 104), warn: 0.35, art: 'twfRunner', life: 3 });
            w.dropAt = 0;
            runners.push(w);
            bullets.push(w);
            placed++;
          }
          runs++;
        }
        for (const w of runners) {
          if (w.age >= w.life || w.age < w.warn) continue;
          if (w.x < box.x + 2 || w.x > box.x + box.w - 2) continue;
          if (w.age < w.dropAt) continue;
          w.dropAt = w.age + 0.13;
          bullets.push(new Shot({ x: w.x, y: w.y + rand(-2, 2), vx: 0, vy: 6, art: 'twfEmber', life: 0.95 }));
        }
      },
    };
  },

  // Circle: the pack circles you, four wolves round you on a ring that slowly closes in. Then one at a
  // time a wolf breaks off and darts straight across through where you are. The ring follows you, but
  // slowly. Twice round.
  twfCircle(box, density, { Shot, rand, clamp }) {
    let t = 0;
    const pack = [];
    let darts = 0;
    let centre = null;
    return {
      duration: 8.6,
      update: (dt, bullets, soul) => {
        t += dt;
        if (!centre) centre = { x: soul.x, y: soul.y };
        // The ring's middle follows you, lagging.
        centre.x += (soul.x - centre.x) * Math.min(1, dt * 0.9);
        centre.y += (soul.y - centre.y) * Math.min(1, dt * 0.9);
        if (pack.length === 0 && t > 0.2) {
          for (let i = 0; i < 4; i++) {
            const w = new Shot({ x: centre.x, y: centre.y, warn: 0.6, art: 'twfRunner', life: 7.8 });
            w.slot = (i / 4) * Math.PI * 2;
            w.free = false;
            pack.push(w);
            bullets.push(w);
          }
        }
        const radius = Math.max(22, 46 - t * 3.2);
        const spin = t * 1.5;
        for (const w of pack) {
          if (w.free || w.age >= w.life) continue;
          const a = w.slot + spin;
          w.x = clamp(centre.x + Math.cos(a) * radius, box.x - 6, box.x + box.w + 6);
          w.y = clamp(centre.y + Math.sin(a) * radius * 0.8, box.y - 6, box.y + box.h + 6);
          w.angle = a + Math.PI / 2;
        }
        // A dart: one wolf leaves the ring and goes straight through where you are; a new one takes its place.
        if (t > 1.6 + darts * 0.9 && darts < 7) {
          const w = pack.find((p) => !p.free && p.age < p.life);
          if (w) {
            w.free = true;
            const dx = soul.x - w.x;
            const dy = soul.y - w.y;
            const d = Math.hypot(dx, dy) || 1;
            const dart = new Shot({ x: w.x, y: w.y, vx: (dx / d) * 120, vy: (dy / d) * 120, warn: 0.3, art: 'twfRunner', life: 2.2 });
            w.age = w.life;
            bullets.push(dart);
            const back = new Shot({ x: centre.x, y: centre.y, warn: 0.5, art: 'twfRunner', life: 7.8 - t });
            back.slot = w.slot;
            back.free = false;
            pack.push(back);
            bullets.push(back);
          }
          darts++;
        }
      },
    };
  },
};

// (draft) A few aimed embers on top (see snipes.js), so a still spot or a corner doesn't save you.
TINDERWOLF_ATTACKS.twfHowl = withSnipes(TINDERWOLF_ATTACKS.twfHowl, { art: 'twfEmber', count: 3, first: 1.5, every: 1.8, lead: ['mean', 0.9, 'mean'], until: 6.6 });
TINDERWOLF_ATTACKS.twfEmbers = withSnipes(TINDERWOLF_ATTACKS.twfEmbers, { art: 'twfClaw', count: 3, first: 1.3, every: 1.9, lead: [0.9, 'mean', 0.5], until: 6.8 });
