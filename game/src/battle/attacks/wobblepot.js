import { defineBulletArt } from '../projectiles.js';
import { withSnipes } from './snipes.js';

// (draft, 24 Nov 2026) The Wobblepot's attacks. It is a glazed pot from the Kilnworks' last firing, crazed
// all over, the fire still glowing inside it, and it gets about by wobbling. It throws pieces of itself
// and of its trade: shards of green glaze that ring you round and close in; hot glaze running down from
// the top of the box in slow drips that speed up as they go; wet clay flung off it in a spiral as it
// spins like a pot on the wheel; and its own lid, sent skimming across the box like a frisbee, curving
// back. It stands to the right of the box.

const WOB = {
  k: '#0c1012', d: '#163a3a', g: '#226058', G: '#3a8a7a', h: '#6ab4a2', H: '#b8e8d8',
  b: '#6a4a2a', B: '#9a7048', o: '#c84a14', O: '#ff8a2a', y: '#ffd070', w: '#fff0c0',
  c: '#7a4430', C: '#9a5a40',
};

// A shard of glazed pot: green on the outside, the crack edge glowing. Points the way it's going.
defineBulletArt('wobShard', {
  frames: [['..Hh', '.hGG', 'GGgO', 'gdO.']],
  palette: WOB,
  radius: 1.8,
  rotate: true,
});

// A drip of hot glaze: a bead, green round an orange heart, with a tail.
defineBulletArt('wobDrip', {
  frames: [['.h.', '.G.', 'hGh', 'GOG', '.g.'], ['.h.', '.h.', 'hGh', 'GyG', '.g.']],
  palette: WOB,
  radius: 1.7,
  frameSeconds: 0.14,
});

// Where the glaze will run from (harmless): a bead swelling on the rim of the box.
defineBulletArt('wobBead', {
  frames: [['.h.', 'hGh'], ['hhh', 'hGh']],
  palette: WOB,
  radius: 1,
  frameSeconds: 0.12,
  rim: false,
});

// A gob of wet clay flung off the wheel.
defineBulletArt('wobClay', {
  frames: [['.CC.', 'CccC', '.cc.'], ['.CC.', 'cCcc', '.cC.']],
  palette: WOB,
  radius: 1.8,
  frameSeconds: 0.1,
});

// Its lid, skimming flat and spinning, the knob on top.
defineBulletArt('wobLid', {
  frames: [['...B...', '.BBBBB.', 'bbbbbbb', '.ooooo.'], ['...B...', '.BBBBB.', 'bbbbbbb', '.oOoOo.']],
  palette: WOB,
  radius: 3,
  hitbox: { w: 7, h: 4 },
  frameSeconds: 0.08,
});

export const WOBBLEPOT_ATTACKS = {
  // Shards: it rocks, rings like a struck pot, and shards of it hang in a ring round you, then close
  // in all together, one gap in the ring to slip out of. Eight rings, the gap turning round.
  wobShards(box, density, { Shot, clamp }) {
    let t = 0;
    let rings = 0;
    const pending = [];
    return {
      duration: 7.4,
      update: (dt, bullets, soul) => {
        t += dt;
        for (const p of pending) {
          if (p.go || p.shot.age < p.shot.warn) continue;
          p.go = true;
          p.shot.vx = -Math.cos(p.a) * 46;
          p.shot.vy = -Math.sin(p.a) * 46;
        }
        if (rings >= 10 || t < 0.2 + rings * 0.661) return;
        const cx = clamp(soul.x, box.x + 14, box.x + box.w - 14);
        const cy = clamp(soul.y, box.y + 14, box.y + box.h - 14);
        const n = 12;
        const r = 38;
        const gap = (rings * 5 + 2) % n;
        for (let i = 0; i < n; i++) {
          if (i === gap || i === (gap + 1) % n) continue;
          const a = (i / n) * Math.PI * 2 + rings * 0.3;
          const shot = new Shot({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, vx: 0, vy: 0, warn: 0.55, art: 'wobShard', life: 1.4, angle: a + Math.PI });
          pending.push({ shot, a });
          bullets.push(shot);
        }
        rings++;
      },
    };
  },

  // Glaze: glaze runs down from the top of the box: beads swell on the rim, then drop, slow at first and
  // faster as they fall. Three at a time, one over you, the others spread out; then a whole row with two
  // gaps, once in the middle and once at the end.
  wobGlaze(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let runs = 0;
    return {
      duration: 7.2,
      update: (dt, bullets, soul) => {
        t += dt;
        if (runs >= 14 || t < 0.2 + runs * 0.462) return;
        const row = runs === 5 || runs === 10;
        const xs = [];
        if (row) {
          const n = 11;
          const gap = Math.floor(rand(1, n - 3));
          for (let i = 0; i < n; i++) if (i !== gap && i !== gap + 1) xs.push(box.x + (box.w * (i + 0.5)) / n);
        } else {
          xs.push(clamp(soul.x + rand(-4, 4), box.x + 4, box.x + box.w - 4));
          xs.push(rand(box.x + 6, box.x + box.w - 6));
          xs.push(rand(box.x + 6, box.x + box.w - 6));
        }
        for (const x of xs) {
          bullets.push(new Shot({ x, y: box.y + 2, harmless: true, life: 0.55, art: 'wobBead' }));
          bullets.push(new Shot({ x, y: box.y + 3, vx: 0, vy: 12, accel: 70, warn: 0.55, art: 'wobDrip', life: 2.6 }));
        }
        runs++;
      },
    };
  },

  // Wheel: it spins like a pot on the wheel, faster and faster, and flings gobs of wet clay off it in
  // a spiral from the right of the box, two arms turning; halfway the spin goes the other way.
  wobWheel(box, density, { Shot }) {
    let t = 0;
    let next = 0.3;
    let angle = Math.PI;
    return {
      duration: 7.0,
      update: (dt, bullets) => {
        t += dt;
        if (t > 6.3) return;
        const turn = t < 3.3 ? 1.5 : -1.7;
        angle += turn * dt;
        if (t < next) return;
        next = t + 0.16;
        const x0 = box.x + box.w + 4;
        const y0 = box.y + box.h / 2;
        for (const arm of [0, Math.PI * 0.62]) {
          const a = angle + arm;
          // Only the ones that would come into the box.
          if (Math.cos(a) > 0.2) continue;
          bullets.push(new Shot({ x: x0, y: y0, vx: Math.cos(a) * 62, vy: Math.sin(a) * 62, art: 'wobClay', life: 3.4 }));
        }
      },
    };
  },

  // Lid: it sends its lid skimming across the box like a frisbee, curving as it goes and coming back
  // the way a thrown lid does; while it's out, the pot rattles shards out of its open top.
  wobLid(box, density, { Shot, rand }) {
    let t = 0;
    let throws = 0;
    const lids = [];
    let nextShard = 0.6;
    return {
      duration: 7.6,
      update: (dt, bullets, soul) => {
        t += dt;
        if (throws < 5 && t >= 0.25 + throws * 1.35) {
          const y = throws % 2 ? box.y + box.h * 0.3 : box.y + box.h * 0.7;
          const lid = new Shot({ x: box.x + box.w + 6, y, vx: -120, vy: 0, warn: 0.4, art: 'wobLid', life: 3.4, angle: 0 });
          lid.curve = (throws % 2 ? 1 : -1) * 55;
          lids.push(lid);
          bullets.push(lid);
          throws++;
        }
        // The lid turns as it goes (a pull across its path), slowing and coming back.
        for (const lid of lids) {
          if (lid.age < lid.warn) continue;
          lid.vy += lid.curve * dt;
          lid.vx += 95 * dt;
          lid.angle = 0;
        }
        if (t >= nextShard && t < 6.6) {
          nextShard = t + 0.45;
          const a = Math.PI + rand(-0.9, 0.9);
          bullets.push(new Shot({ x: box.x + box.w + 2, y: box.y + rand(8, box.h - 8), vx: Math.cos(a) * 58, vy: Math.sin(a) * 40, art: 'wobShard', life: 3, angle: a }));
        }
      },
    };
  },
};

// (draft) Aimed shards on top (see snipes.js), so circling the spiral or sitting under the drips never quite works.
WOBBLEPOT_ATTACKS.wobGlaze = withSnipes(WOBBLEPOT_ATTACKS.wobGlaze, { art: 'wobShard', count: 4, first: 0.9, every: 1.3, lead: ['mean', 0.9, 0.4, 'mean'], until: 6.0 });
WOBBLEPOT_ATTACKS.wobWheel = withSnipes(WOBBLEPOT_ATTACKS.wobWheel, { art: 'wobShard', count: 3, first: 1.2, every: 1.8, lead: ['mean', 0.9, 'mean'], until: 6.0 });
