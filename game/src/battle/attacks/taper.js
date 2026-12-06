import { defineBulletArt } from '../projectiles.js';

// Mother Taper's attacks, for when she blocks the way out of the Ruins. She's
// a tall old candle who loves her flowers and doesn't really want to hurt you,
// so her attacks are wax and flame and candles and petals, always with a way
// through. She's the Ruins' boss, so they're busy, and each one picks up a
// little partway through. (Her data file marks her `gentle`, so they thin out
// as her MERCY rises, and she adds a light second attack when she's low: see
// `secondWind`.)

const WAX = { c: '#f2e6c8', C: '#cdb98f', w: '#ffffff' };
const FIRE = { f: '#ff8c1a', F: '#ffcc66', r: '#e0401a', w: '#fff2c0' };

// A heavy drop of her wax.
defineBulletArt('taperDrop', {
  frames: [[
    '..c..',
    '.ccc.',
    'cwccc',
    'ccccC',
    '.cCC.',
  ]],
  palette: WAX,
  radius: 2,
});

// One of her flames, flickering.
defineBulletArt('taperFlame', {
  frames: [
    ['..f..', '.fFf.', 'fFwFf', 'fFwFr', '.fFr.'],
    ['.f...', '.fFf.', 'fFFwf', 'rFwFf', '.rFf.'],
    ['...f.', '.fFf.', 'fwFFf', 'fFwFr', '.fFf.'],
  ],
  palette: FIRE,
  radius: 2,
  frameSeconds: 0.08,
});

// A little candle she sets down (harmless itself; it fires its flame a moment later).
defineBulletArt('taperCandle', {
  frames: [
    ['..f..', '.fFf.', '..k..', '.ccc.', '.cwC.', '.ccC.', 'CCCCC'],
    ['.f...', '.Ff..', '..k..', '.ccc.', '.cwC.', '.ccC.', 'CCCCC'],
  ],
  palette: { ...WAX, ...FIRE, k: '#4a2a14' },
  radius: 3,
  frameSeconds: 0.12,
});

// A petal from her flowers, tumbling.
defineBulletArt('taperPetal', {
  frames: [
    ['.pp.', 'pPPp', '.pp.'],
    ['.p..', 'pPp.', '.pPp', '..p.'],
    ['.pp.', 'pPPp', '.pp.'],
    ['..p.', '.pPp', 'pPp.', '.p..'],
  ],
  palette: { p: '#ff7aa8', P: '#ffd6e6' },
  radius: 1.5,
  frameSeconds: 0.14,
});

// A tear of melting wax, falling slowly.
defineBulletArt('taperTear', {
  frames: [[
    '.c.',
    'cwc',
    'cCc',
    '.C.',
  ]],
  palette: { ...WAX, c: '#e8eef8', C: '#a8b8d0' },
  radius: 1.5,
});

// A bud coming up through the soil: a rose (pink, throws its petals
// straight) or a daisy (white, throws them on the slant).
defineBulletArt('taperRose', {
  frames: [
    ['..pp..', '.pPPp.', 'pPppPp', '.pPPp.', '..gg..', '.g..g.'],
    ['..pp..', '.pPPp.', 'pPPPPp', '.pppp.', '..gg..', '.g..g.'],
  ],
  palette: { p: '#ff7aa8', P: '#ffd6e6', g: '#5aa04a' },
  radius: 4,
  frameSeconds: 0.25,
});
defineBulletArt('taperDaisy', {
  frames: [
    ['w.ww.w', '.wyyw.', 'wyYYyw', '.wyyw.', 'w.gg.w', '.g..g.'],
    ['.w..w.', 'wwyyww', '.yYYy.', 'wwyyww', '.wggw.', '.g..g.'],
  ],
  palette: { w: '#f6f2ff', y: '#ffd25e', Y: '#ff9c2a', g: '#5aa04a' },
  radius: 4,
  frameSeconds: 0.25,
});
// A daisy's petal, white, tumbling.
defineBulletArt('taperDaisyPetal', {
  frames: [['.w.', 'wWw', '.w.'], ['ww.', '.Ww', '...'], ['.w.', 'wWw', '.w.'], ['.ww', 'wW.', '...']],
  palette: { w: '#f6f2ff', W: '#c8c0e0' },
  radius: 1.5,
  frameSeconds: 0.12,
});
// Turned soil, where a seed has gone in.
defineBulletArt('taperSoil', {
  frames: [['.kkkk.', 'kKkkKk', '.kkkk.']],
  palette: { k: '#5a3a20', K: '#8a5a30' },
  radius: 1,
  rim: false,
});

// Her four candles along the floor of the box (one wick at a time), drawn
// lit while their column burns. Harmless themselves.
class CandleRow {
  constructor(box, lanes, life, lit) {
    Object.assign(this, { box, lanes, life, lit });
    this.age = 0;
    this.time = 0;
    this.grazed = true;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.life; }

  edgeDistance() { return Infinity; }

  draw(ctx) {
    const b = this.box;
    const w = b.w / this.lanes;
    ctx.save();
    for (let i = 0; i < this.lanes; i++) {
      const x = Math.round(b.x + w * i + w / 2);
      const y = b.y + b.h - 2;
      ctx.fillStyle = '#cdb98f';
      ctx.fillRect(x - 3, y - 9, 6, 9);
      ctx.fillStyle = '#f2e6c8';
      ctx.fillRect(x - 2, y - 9, 3, 8);
      ctx.fillStyle = '#4a2a14';
      ctx.fillRect(x, y - 11, 1, 2);
      const since = this.time - this.lit[i];
      if (since > -0.85 && since < 0) {
        // The wick sparks before it catches.
        if (Math.floor(this.age * 12) % 2) {
          ctx.fillStyle = '#ffcc66';
          ctx.fillRect(x - 1 + (Math.floor(this.age * 20) % 3), y - 13, 1, 1);
        }
      } else if (since >= 0 && since < 0.6) {
        ctx.fillStyle = '#ff8c1a';
        ctx.fillRect(x - 1, y - 14, 3, 3);
        ctx.fillStyle = '#fff2c0';
        ctx.fillRect(x, y - 13, 1, 2);
      }
    }
    ctx.restore();
  }
}

// A lit candle's flame, climbing its whole column of the box. It blinks
// dotted for `warn`, then burns for `life`.
class Flue {
  constructor({ x, w, box, warn, life }) {
    Object.assign(this, { x, w, box, warn, life });
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
    this.drives = true;
  }

  get active() { return this.age >= this.warn && this.age < this.warn + this.life; }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.warn + this.life + 0.25; }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    // (It climbs from the candle: the top of the box catches a moment later.)
    const top = this.box.y + this.box.h - Math.min(1, (this.age - this.warn) / 0.12) * this.box.h;
    const dx = Math.max(this.x - px, px - (this.x + this.w));
    const dy = top - py;
    return dx > 0 || dy > 0 ? Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) : Math.max(dx, dy);
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.25 : 0.6;
      ctx.fillStyle = 'rgba(255, 140, 26, 0.15)';
      ctx.fillRect(this.x, b.y, this.w, b.h);
      ctx.strokeStyle = '#ffcc66';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.strokeRect(this.x + 1.5, b.y + 0.5, this.w - 3, b.h - 1);
      ctx.restore();
      return;
    }
    const t = this.age - this.warn;
    const over = t - this.life;
    ctx.globalAlpha = over > 0 ? Math.max(0, 1 - over / 0.25) : 1;
    const h = Math.min(1, t / 0.12) * b.h;
    ctx.beginPath();
    ctx.rect(this.x + 1, b.y + b.h - h, this.w - 2, h);
    ctx.clip();
    ctx.fillStyle = 'rgba(224, 64, 26, 0.35)';
    ctx.fillRect(this.x, b.y, this.w, b.h);
    // Tongues of flame licking up the column.
    const colours = ['#e0401a', '#ff8c1a', '#ffcc66', '#fff2c0'];
    for (let i = 0; i < 18; i++) {
      const cx = this.x + 3 + ((i * 7) % (this.w - 6));
      const cy = b.y + b.h - ((t * 90 + i * 23) % b.h);
      ctx.fillStyle = colours[i % 4];
      const s = 2 + (i % 3);
      ctx.fillRect(Math.round(cx + Math.sin(cy * 0.3 + i) * 2), Math.round(cy), s, s + 1);
    }
    ctx.restore();
  }
}

export const TAPER_ATTACKS = {
  // Wax pours down across the box with one gap left in it, swaying from side
  // to side, and swaying faster the longer it goes. Stay in it.
  taperWaxRain(box, density, { Shot, every, rand, clamp }) {
    let time = 0;
    let sway = rand(0, Math.PI * 2);
    const gapWidth = 30;
    const gapAt = () => box.x + box.w / 2 + Math.sin(sway) * (box.w / 2 - gapWidth);
    const rain = every(0.07, 0.1, (bullets) => {
      const gap = gapAt();
      let x = rand(box.x + 4, box.x + box.w - 4);
      if (Math.abs(x - gap) < gapWidth / 2) x = clamp(gap + Math.sign(x - gap || 1) * (gapWidth / 2 + rand(2, 8)), box.x + 4, box.x + box.w - 4);
      bullets.push(new Shot({ x, y: box.y - 3, vy: rand(75, 95), art: 'taperDrop' }));
    });
    // Now and then a heavy drop falls right down the middle of the gap.
    const plop = every(1.8, 2.2, (bullets) => {
      bullets.push(new Shot({ x: gapAt() + rand(-4, 4), y: box.y - 3, vy: 60, accel: 40, art: 'taperDrop', warn: 0.6 }));
    }, { first: 2 });
    return {
      duration: 7,
      update: (dt, bullets) => {
        time += dt;
        sway += dt * (0.8 + time * 0.05);
        rain(dt, bullets);
        plop(dt, bullets);
      },
    };
  },

  // Walls of flame sweep across with one narrow gap, near you but never on
  // you. Halfway through, walls come from both sides at once, gaps apart.
  // The flames in a wall sit a little higher or lower each time, so there's
  // no seam between two rows to stand still in.
  taperFlameWall(box, density, { Shot, every, rand, clamp, shuffleBag }) {
    let time = 0;
    const side = shuffleBag(['left', 'right']);
    const wall = (bullets, fromLeft, gapY) => {
      for (let y = box.y + rand(2, 8); y < box.y + box.h; y += 8) {
        if (Math.abs(y - gapY) < 12) continue;
        bullets.push(new Shot({ x: fromLeft ? box.x - 4 : box.x + box.w + 4, y, vx: fromLeft ? 80 : -80, art: 'taperFlame', warn: 0.6 }));
      }
    };
    const sweep = every(1.3, 1.5, (bullets, soul) => {
      const gapY = clamp(soul.y + rand(18, 36) * (Math.random() < 0.5 ? -1 : 1), box.y + 10, box.y + box.h - 10);
      if (time < 4.5) {
        wall(bullets, side() === 'left', gapY);
        return;
      }
      // Both sides: the second wall's gap is somewhere else, so you have to move between them.
      const otherY = clamp(gapY + rand(22, 32) * (gapY > box.y + box.h / 2 ? -1 : 1), box.y + 10, box.y + box.h - 10);
      wall(bullets, true, gapY);
      wall(bullets, false, otherY);
    });
    return {
      duration: 7,
      update: (dt, bullets, soul) => {
        time += dt;
        sweep(dt, bullets, soul);
      },
    };
  },

  // ONE WICK AT A TIME (21 November 2026 (draft); it was a ring of candles
  // that closed on you from all round and couldn't be got out of). Four of
  // her candles stand along the floor of the box. She lights them two at a
  // time, and a lit candle's flame climbs straight up its whole column of the
  // box. The rule: stand over a candle that isn't lit. The wick sparks and
  // its column blinks before it goes up, and the one you're over is usually
  // one of them. Later she lights three at once, and only one stays dark.
  taperWicks(box, density, { rand }) {
    const LANES = 4;
    const laneW = box.w / LANES;
    const lit = new Array(LANES).fill(-9);
    let time = 0;
    let next = 0.35;
    let count = 0;
    let candles = null;
    const laneOf = (x) => Math.min(LANES - 1, Math.max(0, Math.floor((x - box.x) / laneW)));
    return {
      duration: 9.5,
      update: (dt, bullets, soul) => {
        time += dt;
        if (!candles) {
          candles = new CandleRow(box, LANES, 9.4, lit);
          bullets.push(candles);
        }
        candles.time = time;
        if (time < next || time > 8.4) return;
        count++;
        const late = count > 4;
        next = time + (late ? 1.25 : 1.15);
        const mine = laneOf(soul.x);
        const lanes = [...Array(LANES).keys()];
        let burn;
        if (late) {
          // One stays dark: never yours, and never more than two candles away.
          const dark = lanes.filter((i) => i !== mine && Math.abs(i - mine) <= 2);
          const keep = dark[Math.floor(Math.random() * dark.length)];
          burn = lanes.filter((i) => i !== keep);
        } else {
          // Two: usually the one you're over, and one other.
          const first = Math.random() < 0.8 ? mine : lanes[Math.floor(Math.random() * LANES)];
          const others = lanes.filter((i) => i !== first);
          burn = [first, others[Math.floor(Math.random() * others.length)]];
        }
        const warn = late ? 0.85 : 0.8;
        for (const i of burn) {
          lit[i] = time + warn;
          bullets.push(new Flue({ x: box.x + i * laneW, w: laneW, box, warn, life: 0.55 + rand(0, 0.05) }));
        }
      },
    };
  },

  // THE GARDEN COMES UP (21 November 2026 (draft); it was petals drifting in
  // at you from every side, too many to read). She scatters seed in the box,
  // and her flowers come up where it lands: a bud pushes up through the soil
  // (blinking), then opens, and the flower throws its four petals out. The
  // rule is in the bud: a PINK bud is a rose, and throws its petals straight
  // (up, down and to the sides); a WHITE bud is a daisy, and throws them on
  // the slant. So don't stand in line with a rose, or on the diagonal of a
  // daisy. Seed lands near you, so you can't stay put; later two come up at
  // once, one of each.
  taperSeeds(box, density, { Shot, rand, clamp }) {
    let time = 0;
    let next = 0.3;
    let count = 0;
    const buds = [];
    const plant = (bullets, x, y, rose) => {
      const warn = 1.05;
      x = clamp(x, box.x + 8, box.x + box.w - 8);
      y = clamp(y, box.y + 8, box.y + box.h - 8);
      bullets.push(new Shot({ x, y: y + 3, harmless: true, life: warn + 0.5, art: 'taperSoil' }));
      const bud = new Shot({ x, y, warn, life: 0.4, art: rose ? 'taperRose' : 'taperDaisy' });
      bud.rose = rose;
      bullets.push(bud);
      buds.push(bud);
    };
    return {
      duration: 9.5,
      update: (dt, bullets, soul) => {
        time += dt;
        if (time >= next && time < 8) {
          count++;
          const two = count > 4 && count % 2 === 1;
          next = time + (two ? 1.35 : 0.95);
          const rose = Math.random() < 0.5;
          // Near you, but never right on you: a step to one side.
          const a = rand(0, Math.PI * 2);
          const d = rand(4, 14);
          plant(bullets, soul.x + Math.cos(a) * d, soul.y + Math.sin(a) * d, rose);
          if (two) {
            const b = a + rand(2.2, 4);
            const e = rand(22, 32);
            plant(bullets, soul.x + Math.cos(b) * e, soul.y + Math.sin(b) * e, !rose);
          }
        }
        for (let i = buds.length - 1; i >= 0; i--) {
          const bud = buds[i];
          if (bud.age < bud.warn) continue;
          buds.splice(i, 1);
          const turn = bud.rose ? 0 : Math.PI / 4;
          for (let k = 0; k < 4; k++) {
            const angle = turn + (k * Math.PI) / 2;
            bullets.push(new Shot({ x: bud.x, y: bud.y, vx: Math.cos(angle) * 48, vy: Math.sin(angle) * 48, art: bud.rose ? 'taperPetal' : 'taperDaisyPetal' }));
          }
        }
      },
    };
  },

  // Her wax melts and falls like tears, bending toward you as they fall, then
  // splashing into flecks that bounce back up when they hit the floor of the box.
  taperTears(box, density, { Shot, every, rand, spreadAcross }) {
    const dropX = spreadAcross(box.x + 8, box.x + box.w - 8, 6);
    let tears = [];
    const cry = every(0.36, 0.46, (bullets, soul) => {
      const shot = new Shot({ x: dropX(), y: box.y + 2, vy: 38, art: 'taperTear', warn: 0.35, homing: { target: soul, turn: 0.55 }, accel: 20 });
      bullets.push(shot);
      tears.push(shot);
    });
    return {
      duration: 7,
      update: (dt, bullets, soul) => {
        cry(dt, bullets, soul);
        for (const tear of tears) {
          if (tear.y < box.y + box.h - 4) continue;
          tear.life = 0;
          for (const side of [-1, 1]) {
            bullets.push(new Shot({ x: tear.x, y: box.y + box.h - 4, vx: side * rand(30, 45), vy: -rand(50, 70), gravity: 150, art: 'taperDrop', life: 1.2 }));
          }
        }
        tears = tears.filter((tear) => tear.y < box.y + box.h - 4 && tear.life > 0);
      },
    };
  },
};
