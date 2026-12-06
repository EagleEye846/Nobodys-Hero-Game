import { defineBulletArt } from '../projectiles.js';

// (draft) The Cinder Adder's attacks. It is a heath adder of ash and embers
// that only wants to bask, and everything it sends is a bit of itself: whole
// snakes of ember scales slithering across the box in zigzags, its head
// striking along a line its tongue has tasted first (the neck following
// behind and fading from the tail), rings of its own shed skin closing round
// you with the split in them as the only way out, and embers rising off the
// warm ground in zigzag lanes, the shimmer showing where. It lies coiled to
// the right of the box.

const ADDR = {
  k: '#0c0a0b', c: '#2e2828', C: '#4a4240', s: '#6a605a', S: '#9a8e84', b: '#c8b8a0', B: '#ece0c8',
  e: '#ff8c1a', E: '#ffd25e', r: '#a8401a', y: '#fff4c8', t: '#e0485a',
};

// One scale of its back: grey, with its bit of the ember zigzag.
defineBulletArt('addrScale', {
  frames: [['.sSs.', 'sCeCs', 'SeEeS', 'sCeCs', '.sSs.'], ['.sSs.', 'sCECs', 'SEyES', 'sCECs', '.sSs.']],
  palette: ADDR,
  radius: 2.2,
  frameSeconds: 0.14,
});

// Its head, drawn facing right: flat and wide, the red eye, the V.
defineBulletArt('addrHead', {
  frames: [['.SsS...', 'SsCeCs.', 'sCEsCSs', 'sCCCCEy', '.SsSSs.']],
  palette: ADDR,
  radius: 2.8,
  rotate: true,
});

// Its tongue, flickering where it will strike from (harmless), drawn facing right.
defineBulletArt('addrTongue', {
  frames: [['....t', 'ttt..', '....t'], ['...t.', 'tttt.', '...t.']],
  palette: ADDR,
  radius: 1,
  rotate: true,
  frameSeconds: 0.06,
  rim: false,
});

// A flake of its shed skin: pale and papery, with the ghost of the zigzag on it.
defineBulletArt('addrSkin', {
  frames: [['.bBb.', 'bBsBb', '.bBb.'], ['.BbB.', 'BbsbB', '.BbB.']],
  palette: ADDR,
  radius: 1.9,
  frameSeconds: 0.2,
});

// An ember coming up off the warm ash.
defineBulletArt('addrEmber', {
  frames: [['.e.', 'eEe', '.r.'], ['.E.', 'eye', '.e.']],
  palette: ADDR,
  radius: 1.6,
  frameSeconds: 0.08,
});

// The shimmer over hot ground (harmless): where the embers will come up.
defineBulletArt('addrShimmer', {
  frames: [['r.r', '.r.', 'r.r'], ['.r.', 'r.r', '.r.']],
  palette: ADDR,
  radius: 1,
  frameSeconds: 0.1,
  rim: false,
});

export const CINDER_ADDER_ATTACKS = {
  // Slither: snakes of ember scales cross the box in zigzags, by turns from
  // the right and the left, one of them along where you are. Each is a head
  // and its body following the head's own path.
  addrSlither(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let made = 0;
    const snakes = [];
    return {
      duration: 6.8,
      update: (dt, bullets, soul) => {
        t += dt;
        const real = dt / density;
        if (made < 10 && t >= 0.2 + made * 1.011) {
          const fromRight = made % 2 === 0;
          const y = made % 3 === 0 ? clamp(soul.y, box.y + 10, box.y + box.h - 10) : rand(box.y + 10, box.y + box.h - 10);
          const x = fromRight ? box.x + box.w + 4 : box.x - 4;
          const head = new Shot({ x, y, warn: 0.4, art: 'addrHead', life: 4.2, angle: fromRight ? Math.PI : 0 });
          const body = [];
          for (let j = 0; j < 7; j++) body.push(new Shot({ x, y, warn: 0.4, art: 'addrScale', life: 4.2 }));
          bullets.push(head, ...body);
          snakes.push({ head, body, dir: fromRight ? -1 : 1, path: [], zig: Math.random() < 0.5 ? 1 : -1, flip: 0, clock: 0 });
          made++;
        }
        for (const s of snakes) {
          if (s.head.age < s.head.warn) continue;
          s.clock += real;
          s.flip += real;
          if (s.flip > 0.36) { s.flip = 0; s.zig = -s.zig; }
          // It keeps inside the box as it zigzags.
          if (s.head.y < box.y + 5) s.zig = 1;
          if (s.head.y > box.y + box.h - 5) s.zig = -1;
          const vx = s.dir * 50;
          const vy = s.zig * 42;
          s.head.x += vx * real;
          s.head.y += vy * real;
          s.head.angle = Math.atan2(vy, vx);
          s.path.unshift({ x: s.head.x, y: s.head.y });
          if (s.path.length > 200) s.path.pop();
          // Each scale sits a little further back along the path the head took.
          s.body.forEach((seg, j) => {
            const back = (j + 1) * 4.2;
            let d = 0;
            let at = s.path[s.path.length - 1];
            for (let i = 1; i < s.path.length; i++) {
              d += Math.hypot(s.path[i].x - s.path[i - 1].x, s.path[i].y - s.path[i - 1].y);
              if (d >= back) { at = s.path[i]; break; }
            }
            if (s.path.length > 1 && d >= back) { seg.x = at.x; seg.y = at.y; }
            else { seg.x = s.head.x - s.dir * back; seg.y = s.head.y; }
          });
        }
      },
    };
  },

  // Strike: its tongue flickers at the edge of the box, tasting the air along
  // a line at you; then its head shoots along that line, the neck stretched
  // out behind it and fading from the far end. From a different side each time.
  addrStrike(box, density, { Shot, rand }) {
    let t = 0;
    let struck = 0;
    const strikes = [];
    const sides = ['right', 'top', 'left', 'bottom', 'right', 'left', 'top', 'bottom'];
    return {
      duration: 6.6,
      update: (dt, bullets, soul) => {
        t += dt;
        const real = dt / density;
        if (struck < 9 && t >= 0.2 + struck * 1.087) {
          const side = sides[struck % sides.length];
          const along = rand(0.2, 0.8);
          const x = side === 'left' ? box.x - 2 : side === 'right' ? box.x + box.w + 2 : box.x + box.w * along;
          const y = side === 'top' ? box.y - 2 : side === 'bottom' ? box.y + box.h + 2 : box.y + box.h * along;
          const aim = Math.atan2(soul.y - y, soul.x - x);
          const warn = 0.7;
          bullets.push(new Shot({ x: x + Math.cos(aim) * 4, y: y + Math.sin(aim) * 4, harmless: true, life: warn, art: 'addrTongue', angle: aim }));
          strikes.push({ x, y, aim, at: 0, wait: warn, head: null, laid: 0 });
          struck++;
        }
        for (const s of strikes) {
          s.at += real;
          if (s.at < s.wait || s.done) continue;
          if (!s.head) {
            s.head = new Shot({ x: s.x, y: s.y, vx: 0, vy: 0, art: 'addrHead', life: 1.6, angle: s.aim });
            bullets.push(s.head);
          }
          const run = s.at - s.wait;
          const speed = 150;
          const reach = Math.min(run * speed, 130);
          s.head.x = s.x + Math.cos(s.aim) * reach;
          s.head.y = s.y + Math.sin(s.aim) * reach;
          // The neck: a scale every few pixels along the line it has come, each fading in turn.
          while (s.laid * 6 < reach - 5) {
            const d = s.laid * 6;
            bullets.push(new Shot({ x: s.x + Math.cos(s.aim) * d, y: s.y + Math.sin(s.aim) * d, art: 'addrScale', life: 0.32 + s.laid * 0.02 }));
            s.laid++;
          }
          if (reach >= 130) s.done = true;
        }
      },
    };
  },

  // Shed: a ring of its shed skin settles round you and closes in; the split
  // in it is the way out. Every other ring starts small near you and opens
  // out instead, the split off to one side of you.
  addrShed(box, density, { Shot, rand }) {
    let t = 0;
    let rings = 0;
    const live = [];
    return {
      duration: 7.0,
      update: (dt, bullets, soul) => {
        t += dt;
        const real = dt / density;
        if (rings < 6 && t >= 0.2 + rings * 1.68) {
          const closing = rings % 2 === 0;
          const away = rand(0, Math.PI * 2);
          const cx = soul.x + (closing ? 0 : Math.cos(away) * 18);
          const cy = soul.y + (closing ? 0 : Math.sin(away) * 18);
          const n = 15;
          // (Closing, the split is anywhere; opening, it is off to one side of
          // you, so it has to be stepped round into, not waited for.)
          const gap = closing ? rand(0, Math.PI * 2) : Math.atan2(soul.y - cy, soul.x - cx) + (Math.random() < 0.5 ? -1 : 1) * rand(0.9, 1.4);
          const flakes = [];
          for (let i = 0; i < n; i++) {
            const a = gap + ((i + 2) / (n + 3)) * Math.PI * 2;
            const flake = new Shot({ x: cx, y: cy, warn: 0.6, art: 'addrSkin', life: 2.6 });
            flake.a = a;
            flakes.push(flake);
            bullets.push(flake);
          }
          live.push({ cx, cy, flakes, r: closing ? 36 : 4, dr: closing ? -20 : 30, spin: rand(-0.5, 0.5), at: 0 });
          rings++;
        }
        for (const ring of live) {
          ring.at += real;
          if (ring.at > 0.6) ring.r = Math.max(0, ring.r + ring.dr * real);
          const turn = ring.spin * ring.at;
          for (const f of ring.flakes) {
            f.x = ring.cx + Math.cos(f.a + turn) * ring.r;
            f.y = ring.cy + Math.sin(f.a + turn) * ring.r;
          }
        }
      },
    };
  },

  // Bask: the ash under the box gets hot. Shimmer shows along the bottom where
  // it will come up, then embers rise from there in zigzag lanes, three lanes
  // at a time, one under you.
  addrBask(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let waves = 0;
    const embers = [];
    return {
      duration: 6.8,
      update: (dt, bullets, soul) => {
        t += dt;
        const real = dt / density;
        if (waves < 12 && t >= 0.2 + waves * 0.764) {
          const lanes = [clamp(soul.x, box.x + 6, box.x + box.w - 6)];
          while (lanes.length < 3) {
            const x = rand(box.x + 6, box.x + box.w - 6);
            if (lanes.every((l) => Math.abs(l - x) > 16)) lanes.push(x);
          }
          for (const x of lanes) {
            bullets.push(new Shot({ x, y: box.y + box.h - 3, harmless: true, life: 0.55, art: 'addrShimmer' }));
            for (let j = 0; j < 4; j++) {
              const e = new Shot({ x, y: box.y + box.h + 2 + j * 9, vx: 0, vy: -64, warn: 0.55, art: 'addrEmber', life: 2.6 });
              e.zig = j % 2 ? 1 : -1;
              e.flip = 0;
              e.burns = true; // (draft) embers off the warm ground set you burning (src/battle/burn.js)
              embers.push(e);
              bullets.push(e);
            }
          }
          waves++;
        }
        for (const e of embers) {
          if (e.age < e.warn) continue;
          e.flip += real;
          if (e.flip > 0.3) { e.flip = 0; e.zig = -e.zig; }
          e.vx = e.zig * 26;
        }
      },
    };
  },
};
