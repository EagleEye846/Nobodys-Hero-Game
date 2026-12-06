import { defineBulletArt, Line, Shot } from '../projectiles.js';
import { defineGuardianStar } from './guardianStar.js';
import { art } from '../../data/art/ch5Kit.js';
import { BEAT, songClock } from '../fairweatherDeck.js';
// (22 November 2026, draft) Her ultimate, THE LAST DANCE, lives in its own file.
import { lastDance } from './fairweatherFinale.js';

// Madam Fairweather's attacks: the carved figurehead of the brig Fair Return, woken by the piece
// of the Fallen Star that lodged in her breast. She wished the ship's last good night would never
// end, so it's a party nobody can leave, and every attack is one of its PARTY GAMES. Each game has
// one rule you learn (as with Jevil and Spamton), and the rule is the dodge:
//
// THE LAUGH (phase 1): the party starts.
//   fwCoin     HEADS OR TAILS. She tosses her admission coin. Her face: the half on the left (or
//              the top) gets streamers. The ship: the right (or the bottom). The coin rolls down
//              the line between. Later she tosses two at once, and only a quarter is safe.
//   fwBuff     BLIND MAN'S BUFF. She's blindfolded and gropes for you by ear: every step you take
//              leaves a tap, and her hand comes down on the newest one. Stand still and she can't
//              find you, so she sweeps her arm about instead.
//   fwParcel   PASS THE PARCEL. Guests' gloves round the rim throw the parcel across the box (the
//              line blinks first). Every few catches a layer of paper comes off, and the last
//              layer is the prize: a fan of falling stars.
// STAR SHOWER (phase 2): the sky joins in.
//   fwCatch    CATCH A FALLING STAR. Stars fall in the Falling Star's four notes. Touch one before
//              it lands and it's yours: it mends you a little (`heals`, a +8 over you, 22 November
//              2026, so what catching them is for shows in the game). Let it land and it breaks into glass.
//   fwSeek     HIDE AND SEEK. She counts, then her lantern lights the whole box. Hide in the
//              shadow of the party things (the light moves, so the shadows swing round). Later she
//              peeks from the other side, so you step round to the other side of your hiding place.
//   fwShell    FIND THE LADY. A star goes under one of the goblets; she shuffles them. The empty
//              ones pour fizz straight down; stand under the star's goblet. (22 November 2026: the
//              shuffle kept its books wrong after the first swap, so the goblet you followed could
//              jump; now the goblet with the star is always the one that ends over the safe lane.)
// THE CAROUSEL (phase 3): the music.
//   fwChairs   MUSICAL CHAIRS. Painted horses gallop round (keep out of their way). When the
//              music stops they stop, and the floor springs up everywhere but under a horse. Then
//              the horse you sat on is taken away.
//   fwConga    THE CONGA. A line of masked dancers follows its leader round after you, and on
//              the first beat of every bar ("one, two, three, KICK") they all kick out to one side.
//   fwRoses    RING-A-ROSES. A ring of dancers joins hands round you, with one gap, and closes as
//              it turns. Atishoo, atishoo, and they all fall down: be out of it by then.
// CHAOS (phase 4): the night that won't end.
//   fwMidnight MIDNIGHT. The box is a clock face; its two hands sweep. Keep ahead of the long
//              one, and get past the short one round its tip, out in a corner. Each time the short
//              hand nears twelve, she winds it back: the hands shudder, a ring of stars goes out
//              from the middle (it almost strikes), and the hands turn the other way.
//              On each quarter a star rings out of two corners.
//   fwChaos    two of the games at once, the second a little lighter and a moment late.
//
// Fair to dodge: everything is warned (blinks or shows dotted where it will be), nothing moves
// faster than you can read, and nowhere is safe for a whole turn. Her old rules for the box (the
// listing deck and the waltz, fairweatherDeck.js) were dropped on 17 November 2026; that file now
// only gives her song's BEAT. Everything still lands on her song (cues held for the next quaver of
// her jig), but you never have to move on the beat.
//
// Each attack is a factory `(box, density, tools) => ({ duration, update })`; see dummy.js for the
// shape. Timings here are wall seconds (dt / density), and her `density` only eases her when she's
// calmed (MERCY): warnings get longer. The things in the box carry their own timetables (as the
// carousel horses and the clock do), so the dodging bot's copies, stepped ahead, know where they
// will be, as a player who has learnt the game does.

const P = {
  k: '#140c10', d: '#2c1a14', h: '#8a5a34', H: '#5a3624', l: '#c8905a', L: '#ecc690',
  g: '#e8c060', G: '#9a7220', s: '#bff4ff', S: '#4ab8e0', w: '#ffffff', m: '#ff9ae0', M: '#b04a98',
  f: '#e8f6f4', F: '#9ccac8', b: '#3a7a98', B: '#1e4a66', r: '#c03a48', R: '#7a1c28', y: '#fff0a8',
  c: '#f2ead8', C: '#c8b890', p: '#4a8a6a',
};

// ---------------------------------------------------------------------------
// Bullet art

// The admission coin: her own face on one side (HEADS), the Fair Return on the other (TAILS).
const coinFace = (heads) => art(13, 13, (p) => {
  p.ellipse(6, 6, 5.6, 5.6, 'G');
  p.ellipse(6, 6, 4.6, 4.6, 'g');
  if (heads) {
    p.ellipse(6, 6.5, 2.6, 3.2, 'L');
    p.line(3, 3, 9, 3, 'H');
    p.set(5, 6, 'd'); p.set(7, 6, 'd');
    p.line(5, 8, 7, 8, 'r');
    p.set(4, 8, 'm'); p.set(8, 8, 'm');
  } else {
    p.line(6, 2, 6, 8, 'd');
    p.poly([[6, 3], [9, 7], [6, 7]], 'c');
    p.poly([[2, 8], [10, 8], [9, 10], [3, 10]], 'H');
  }
  p.set(3, 3, 'y');
});
const coinEdge = (rx) => art(13, 13, (p) => {
  p.ellipse(6, 6, rx, 5.6, 'G');
  if (rx > 1.5) p.ellipse(6, 6, rx - 1, 4.6, 'g');
  p.set(6, 2, 'y');
});
defineBulletArt('fwCoinHeads', { frames: [coinFace(true)], palette: P, radius: 5, spin: 7 });
defineBulletArt('fwCoinTails', { frames: [coinFace(false)], palette: P, radius: 5, spin: 7 });
defineBulletArt('fwCoinSpin', {
  frames: [coinFace(true), coinEdge(3), coinEdge(1), coinEdge(3), coinFace(false), coinEdge(3), coinEdge(1), coinEdge(3)],
  palette: P,
  radius: 5,
  frameSeconds: 0.05,
});

// Her carved hand, groping, seen from above: the blindfold's ribbon tied round the wrist.
defineBulletArt('fwHand', {
  frames: [art(17, 19, (p) => {
    p.ellipse(8, 12, 5.6, 5, 'l');
    for (const [x0, len] of [[3, 5], [6, 8], [9, 8], [12, 6]]) {
      p.rect(x0, 12 - len, 2, len, 'l');
      p.set(x0, 12 - len, 'L');
      p.set(x0 + 1, 12 - len + 2, 'h');
    }
    p.poly([[13, 12], [16, 8], [16, 10], [14, 14]], 'l');
    p.line(4, 14, 11, 14, 'h');
    p.set(7, 11, 'L'); p.set(9, 12, 'L');
    p.rect(5, 16, 7, 2, 'r');
    p.set(4, 17, 'R'); p.set(12, 17, 'R');
  })],
  palette: P,
  radius: 9,
});
// A tap, where you stepped: what she hears.
defineBulletArt('fwTap', {
  frames: [
    art(9, 9, (p) => { p.ring(4, 4, 3.6, 3.6, 'g', 1); p.set(4, 4, 'y'); }, false),
    art(9, 9, (p) => { p.ring(4, 4, 2.4, 2.4, 'y', 1); }, false),
  ],
  palette: P,
  radius: 1,
  frameSeconds: 0.2,
  rim: false,
});

// A guest's white glove, at the rim (pass the parcel).
defineBulletArt('fwGlove', {
  frames: [art(10, 10, (p) => {
    p.ellipse(4.5, 5.5, 3.2, 3, 'w');
    for (const x of [2, 4, 6]) p.rect(x, 1, 1, 4, 'w');
    p.rect(7, 4, 2, 1, 'w');
    p.line(3, 6, 6, 6, 'f');
    p.rect(2, 8, 5, 1, 'C');
  })],
  palette: P,
  radius: 1,
});
// The parcel, three layers: pink paper, then blue, then gold. A red ribbon and a bow.
const parcel = (s, b, B) => art(s + 2, s + 4, (p) => {
  p.rect(1, 3, s, s, b);
  p.rect(1, 1 + s, s, 2, B);
  const m = 1 + Math.floor(s / 2);
  p.rect(m - 1, 3, 2, s, 'r');
  p.rect(1, 2 + Math.floor(s / 2), s, 2, 'r');
  p.set(m - 2, 1, 'r'); p.set(m - 3, 2, 'r'); p.set(m + 1, 1, 'r'); p.set(m + 2, 2, 'r');
  p.set(m - 1, 2, 'R'); p.set(m, 2, 'R');
  p.set(2, 4, 'w');
});
defineBulletArt('fwParcel3', { frames: [parcel(11, 'm', 'M')], palette: P, radius: 5.5, spin: 2 });
defineBulletArt('fwParcel2', { frames: [parcel(8, 's', 'S')], palette: P, radius: 4.3, spin: 2.5 });
defineBulletArt('fwParcel1', { frames: [parcel(6, 'g', 'G')], palette: P, radius: 3.4, spin: 3 });
// A torn-off scrap of wrapping paper.
defineBulletArt('fwPaper', {
  frames: [
    art(8, 6, (p) => { p.poly([[0, 1], [7, 0], [6, 5], [1, 4]], 'm'); p.line(2, 1, 4, 4, 'M'); }),
    art(8, 6, (p) => { p.poly([[1, 0], [7, 2], [5, 5], [0, 4]], 'm'); p.line(3, 1, 3, 4, 'M'); }),
  ],
  palette: P,
  radius: 2.8,
  frameSeconds: 0.15,
  spin: 4,
});

// The Falling Star: the guardians' shared four-pointed star (guardianStar.js).
defineGuardianStar('fwStar', { radius: 5 });
// A splinter of star-glass (what a star breaks into).
defineBulletArt('fwShard', {
  frames: [
    art(9, 9, (p) => { p.poly([[4, 0], [8, 5], [4, 8], [1, 4]], 's'); p.line(4, 1, 4, 6, 'w'); }),
    art(9, 9, (p) => { p.poly([[2, 0], [8, 3], [5, 8], [0, 5]], 'S'); p.line(3, 2, 5, 6, 's'); }),
  ],
  palette: P,
  radius: 3,
  frameSeconds: 0.13,
  spin: 5,
});
// Where a star will land: a gold ring on the floor.
defineBulletArt('fwMark', {
  frames: [art(11, 5, (p) => p.ring(5, 2, 4.6, 1.6, 'y', 1), false)],
  palette: P,
  radius: 1,
  rim: false,
});

// Confetti of star-dust: harmless, gold and pink (a star caught, a horse's sparkle).
defineBulletArt('fwDust', {
  frames: [art(5, 5, (p) => { p.set(2, 2, 'y'); p.set(1, 2, 'g'); p.set(3, 2, 'g'); p.set(2, 1, 'm'); p.set(2, 3, 'm'); }, false), art(5, 5, (p) => { p.set(2, 2, 'w'); p.set(1, 1, 'g'); p.set(3, 3, 'm'); }, false)],
  palette: P,
  radius: 1,
  frameSeconds: 0.2,
  rim: false,
});

// The party things to hide behind: a present, a cake, a hatbox. And her paper lantern.
defineBulletArt('fwGift', {
  frames: [art(13, 13, (p) => {
    p.rect(1, 4, 11, 8, 'S'); p.rect(1, 10, 11, 2, 'B');
    p.rect(0, 3, 13, 2, 'b');
    p.rect(5, 3, 3, 9, 'g'); p.set(6, 4, 'y');
    p.poly([[6, 3], [2, 0], [3, 3]], 'g'); p.poly([[6, 3], [10, 0], [9, 3]], 'g');
  })],
  palette: P,
  radius: 6,
});
defineBulletArt('fwCake', {
  frames: [
    art(15, 14, (p) => {
      p.rect(1, 8, 13, 5, 'c'); p.rect(3, 4, 9, 4, 'c');
      p.rect(1, 8, 13, 1, 'm'); p.rect(3, 4, 9, 1, 'm');
      p.set(2, 9, 'm'); p.set(6, 9, 'm'); p.set(10, 9, 'm'); p.set(5, 5, 'm'); p.set(9, 5, 'm');
      p.rect(1, 12, 13, 1, 'C');
      p.rect(7, 1, 1, 3, 'w'); p.set(7, 0, 'y');
    }),
    art(15, 14, (p) => {
      p.rect(1, 8, 13, 5, 'c'); p.rect(3, 4, 9, 4, 'c');
      p.rect(1, 8, 13, 1, 'm'); p.rect(3, 4, 9, 1, 'm');
      p.set(2, 9, 'm'); p.set(6, 9, 'm'); p.set(10, 9, 'm'); p.set(5, 5, 'm'); p.set(9, 5, 'm');
      p.rect(1, 12, 13, 1, 'C');
      p.rect(7, 1, 1, 3, 'w'); p.set(8, 0, 'g');
    }),
  ],
  palette: P,
  radius: 6,
  frameSeconds: 0.25,
});
defineBulletArt('fwHatbox', {
  frames: [art(13, 12, (p) => {
    p.rect(1, 3, 11, 8, 'r');
    for (const x of [3, 6, 9]) p.rect(x, 3, 1, 8, 'm');
    p.ellipse(6, 3, 6, 1.6, 'R');
    p.rect(1, 10, 11, 1, 'R');
    p.line(5, 0, 7, 1, 'g'); p.line(7, 0, 5, 1, 'g');
  })],
  palette: P,
  radius: 6,
});
defineBulletArt('fwLantern', {
  frames: [
    art(9, 14, (p) => {
      p.line(4, 0, 4, 2, 'G');
      p.ellipse(4, 7, 3.6, 4.4, 'r');
      p.ellipse(4, 7, 2, 3, 'y');
      p.line(1, 7, 7, 7, 'R');
      p.rect(2, 2, 5, 1, 'g'); p.rect(2, 11, 5, 1, 'g');
      p.line(4, 12, 4, 13, 'g');
    }),
    art(9, 14, (p) => {
      p.line(4, 0, 4, 2, 'G');
      p.ellipse(4, 7, 3.6, 4.4, 'r');
      p.ellipse(4, 7, 2.4, 3.4, 'y');
      p.set(4, 7, 'w');
      p.rect(2, 2, 5, 1, 'g'); p.rect(2, 11, 5, 1, 'g');
      p.line(3, 12, 3, 13, 'g');
    }),
  ],
  palette: P,
  radius: 1,
  frameSeconds: 0.18,
});

// A goblet turned upside down (find the lady): foot at the top, the glass bowl below, gilt rim.
defineBulletArt('fwGoblet', {
  frames: [art(13, 16, (p) => {
    p.ellipse(6, 1.5, 4, 1.2, 'g');
    p.rect(5, 2, 3, 4, 's');
    p.poly([[3, 6], [10, 6], [12, 14], [1, 14]], 'S');
    p.poly([[4, 7], [9, 7], [10, 12], [3, 12]], 's');
    p.rect(1, 14, 11, 1, 'g');
    p.line(4, 8, 3, 12, 'w');
  })],
  palette: P,
  radius: 1,
});
// A champagne cork, its wire still on.
defineBulletArt('fwCork', {
  frames: [art(10, 7, (p) => {
    p.rect(0, 1, 6, 5, 'l');
    p.rect(0, 2, 6, 3, 'L');
    p.ellipse(7, 3, 2.4, 3, 'h');
    p.line(2, 1, 2, 5, 'G'); p.line(5, 1, 5, 5, 'G');
  })],
  palette: P,
  radius: 2.6,
  rotate: true,
});

// A carousel horse on its gilded pole, the paint a hundred years old and still bright.
const horse = (k) => art(17, 17, (p) => {
  p.line(8, 0, 8, 16, 'G');
  p.line(9, 0, 9, 16, 'g');
  p.poly([[3, 5], [10, 4], [14, 8], [12, 11], [9, 10], [6, 12], [3, 10]], 'c');
  p.poly([[3, 5], [7, 4], [6, 8], [3, 8]], 'C');
  p.poly([[10, 4], [13, 2], [15, 5], [14, 8]], 'c');
  p.set(13, 4, 'k');
  p.line(8, 3 + k, 5, 5, 'r');
  p.line(8, 4, 6, 7, 'R');
  p.rect(3, 10, 2, 5, 'C');
  p.rect(10, 10, 2, 5 - k, 'C');
  p.rect(7, 8, 3, 1, 'g');
  p.set(11, 6, 'm');
});
defineBulletArt('fwHorse', { frames: [horse(0), horse(1)], palette: P, radius: 5.4, frameSeconds: 0.22 });

// A masked dancer (the conga): a gilt mask with empty eyes, a pink skirt, kicking legs.
const dancer = (k, skirt, shade) => art(11, 14, (p) => {
  p.ellipse(5, 3, 4, 3.2, 'g');
  p.ellipse(5, 3, 3, 2.2, 'L');
  p.set(3, 3, 'd'); p.set(7, 3, 'd');
  p.line(4, 5, 6, 5, 'r');
  p.poly([[3, 7], [8, 7], [10, 11], [0, 11]], skirt);
  p.line(1, 10, 9, 10, shade);
  p.line(3, 11, 2 + k, 13, 'C');
  p.line(7, 11, 8 - k, 13, 'C');
});
defineBulletArt('fwDancer', { frames: [dancer(0, 'm', 'M'), dancer(1, 'm', 'M')], palette: P, radius: 4.4, frameSeconds: 0.18 });
defineBulletArt('fwRose', { frames: [dancer(0, 'r', 'R'), dancer(1, 'r', 'R')], palette: P, radius: 4.4, frameSeconds: 0.22 });

// Words she says in the box, in little gilt letters: 1, 2, 3 (counting), STOP!, HA.
const GLYPH = {
  1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['##.', '..#', '.#.', '#..', '###'],
  3: ['##.', '..#', '.#.', '..#', '##.'],
  S: ['.##', '#..', '.#.', '..#', '##.'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  O: ['.#.', '#.#', '#.#', '#.#', '.#.'],
  P: ['##.', '#.#', '##.', '#..', '#..'],
  H: ['#.#', '#.#', '###', '#.#', '#.#'],
  A: ['.#.', '#.#', '###', '#.#', '#.#'],
  '!': ['#', '#', '#', '.', '#'],
};
for (const say of ['1', '2', '3', 'STOP!', 'HA']) {
  const rows = ['', '', '', '', ''];
  [...say].forEach((ch, i) => GLYPH[ch].forEach((r, j) => { rows[j] += (i ? '.' : '') + r.replaceAll('#', 'y'); }));
  defineBulletArt(`fwSay${say}`, { frames: [rows], palette: { y: '#fff0a8' }, radius: 1 });
}

const TAU = Math.PI * 2;
const LONG = 11.5;
// What a caught star mends (fwCatch).
const STAR_HEALS = 8;
// Find the lady: a swap trades whatever goblets stand in slots `a` and `b`. (`place[i]` is the
// slot goblet i stands in. Before 22 November 2026 this swapped goblets a and b instead, which is
// only the same thing while no goblet has moved yet.)
function swapSlots(round, a, b) {
  const ia = round.place.indexOf(a);
  const ib = round.place.indexOf(b);
  round.place[ia] = b;
  round.place[ib] = a;
}
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const rand = (a, b) => a + Math.random() * (b - a);
// The art of a bullet, for the things here that draw several at once.
const look = (name) => new Shot({ x: 0, y: 0, art: name }).art;
function sprite(ctx, a, x, y, age, alpha = 1) {
  const f = a.frames[Math.floor(age / a.frameSeconds) % a.frames.length];
  ctx.globalAlpha = alpha;
  ctx.drawImage(f, Math.round(x - f.width / 2), Math.round(y - f.height / 2));
}
const blink = (age) => (Math.floor(age * 10) % 2 ? 0.25 : 0.65);
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const k = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(px - ax - dx * k, py - ay - dy * k);
}

// Her song's clock, for an attack: seconds since it began, and whether one of her song's quavers
// just came (a third of a BEAT: her jig's own little steps), from the song itself when it's
// playing; with no sound, a clock of the same speed. Everything reads BEAT, so a new tempo moves
// the cues with it and the attacks keep their length in seconds.
const QUAVER = BEAT / 3;
function songTime(density) {
  let t = 0;
  let ix = null;
  return (dt) => {
    t += dt / density;
    const c = songClock() ?? t;
    const k = Math.floor(c / QUAVER + 1e-6);
    const beat = ix !== null && k !== ix;
    ix = k;
    return { t, beat };
  };
}
// A timetable: things to do at given seconds, each held for the nearest quaver of her song (up to
// half a quaver early, at most one late). Gives back the ones due, by their place in the list.
function timetable(times) {
  let i = 0;
  return ({ t, beat }) => {
    const due = [];
    while (i < times.length && ((beat && t >= times[i] - QUAVER / 2) || t >= times[i] + QUAVER)) due.push(i++);
    return due;
  };
}
// From `a` to `b` every `gap` seconds.
const every = (a, b, gap) => Array.from({ length: Math.floor((b - a) / gap) + 1 }, (_, i) => a + i * gap);
// How kindly she's playing: calmed by TALK her `density` drops, and warnings get longer.
const kindly = (density) => 1 + (1 - clamp(density, 0.6, 1)) * 0.8;

// ---------------------------------------------------------------------------
// The things in the box that aren't plain shots. Each keeps its own clock (`age`): warned
// (harmless, drawn dotted or blinking) for `warn` seconds, then solid for `life`.
class Thing {
  constructor({ warn = 0, life = 1 } = {}) {
    this.age = 0;
    this.warn = warn;
    this.life = life;
    this.dmg = null;
    this.grazed = false;
    this.drives = true;
  }

  get active() {
    return this.age >= this.warn && this.age < this.warn + this.life;
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.warn + this.life + 0.25;
  }

  edgeDistance() {
    return Infinity;
  }

  fade() {
    const over = this.age - (this.warn + this.life);
    return over > 0 ? Math.max(0, 1 - over / 0.25) : 1;
  }
}

// A harmless dotted line showing where something will go.
class Guide extends Thing {
  constructor({ x1, y1, x2, y2, warn = 0.8, color = '#bff4ff' }) {
    super({ warn, life: 0 });
    Object.assign(this, { x1, y1, x2, y2, color });
    this.grazed = true;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = blink(this.age);
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(this.x1, this.y1);
    ctx.lineTo(this.x2, this.y2);
    ctx.stroke();
    ctx.restore();
  }
}

// A block of the box that gets it: streamers falling (heads or tails), or fizz pouring out of a
// goblet (find the lady). Warned as a blinking dotted outline.
class Curtain extends Thing {
  constructor({ x, y, w, h, warn, life, style = 'streamers' }) {
    super({ warn, life });
    Object.assign(this, { x, y, w, h, style });
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const dx = Math.max(this.x - px, px - (this.x + this.w));
    const dy = Math.max(this.y - py, py - (this.y + this.h));
    return dx > 0 || dy > 0 ? Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) : Math.max(dx, dy);
  }

  draw(ctx) {
    ctx.save();
    const fizz = this.style === 'fizz';
    if (this.age < this.warn) {
      ctx.globalAlpha = blink(this.age);
      ctx.fillStyle = fizz ? 'rgba(255, 240, 168, 0.12)' : 'rgba(255, 154, 224, 0.12)';
      ctx.fillRect(this.x, this.y, this.w, this.h);
      ctx.strokeStyle = fizz ? '#fff0a8' : '#ff9ae0';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.strokeRect(this.x + 0.5, this.y + 0.5, this.w - 1, this.h - 1);
      ctx.restore();
      return;
    }
    const t = this.age - this.warn;
    ctx.globalAlpha = this.fade();
    ctx.beginPath();
    ctx.rect(this.x, this.y, this.w, this.h);
    ctx.clip();
    ctx.fillStyle = fizz ? 'rgba(255, 240, 168, 0.3)' : 'rgba(255, 154, 224, 0.22)';
    ctx.fillRect(this.x, this.y, this.w, this.h);
    if (fizz) {
      // Bubbles, rising through the pour.
      for (let i = 0; i < this.w * this.h / 40; i++) {
        const bx = this.x + ((i * 37) % this.w);
        const by = this.y + this.h - ((t * (50 + (i % 4) * 14) + i * 23) % this.h);
        ctx.fillStyle = i % 3 ? '#fff0a8' : '#ffffff';
        ctx.fillRect(Math.round(bx), Math.round(by), i % 5 ? 1 : 2, i % 5 ? 1 : 2);
      }
    } else {
      // Paper streamers, falling in ribbons.
      const colours = ['#ff9ae0', '#e8c060', '#bff4ff', '#c03a48'];
      for (let x = this.x + 2, i = 0; x < this.x + this.w; x += 5, i++) {
        ctx.fillStyle = colours[i % 4];
        for (let y = this.y - 6 + ((t * 120 + i * 13) % 6); y < this.y + this.h; y += 3) {
          ctx.fillRect(Math.round(x + Math.sin(y * 0.25 + i) * 1.5), Math.round(y), 2, 2);
        }
      }
    }
    ctx.restore();
  }
}

// Blind man's buff, "Got you!": her two arms come in from opposite walls and meet at (tx, ty).
// Each arm is `reach` long, so it sweeps a band across the box; warned as that band, dotted.
class Hug extends Thing {
  constructor({ box, tx, ty, across, warn, life, reach = 46 }) {
    super({ warn, life });
    Object.assign(this, { box, tx, ty, across, reach });
  }

  // The two arms now: [x1, y1, x2, y2] each.
  arms() {
    const b = this.box;
    const k = clamp((this.age - this.warn) / this.life, 0, 1);
    const e = k * k * (3 - 2 * k);
    const h = this.reach / 2;
    if (this.across) {
      const l = b.x - 2 + (this.tx - b.x + 2) * e;
      const r = b.x + b.w + 2 - (b.x + b.w + 2 - this.tx) * e;
      return [[l, this.ty - h, l, this.ty + h], [r, this.ty - h, r, this.ty + h]];
    }
    const u = b.y - 2 + (this.ty - b.y + 2) * e;
    const d = b.y + b.h + 2 - (b.y + b.h + 2 - this.ty) * e;
    return [[this.tx - h, u, this.tx + h, u], [this.tx - h, d, this.tx + h, d]];
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    return Math.min(...this.arms().map(([a, b, c, d]) => segDist(px, py, a, b, c, d))) - 3.5;
  }

  draw(ctx) {
    const b = this.box;
    const h = this.reach / 2;
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = blink(this.age);
      ctx.strokeStyle = '#ecc690';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      if (this.across) ctx.strokeRect(b.x + 0.5, this.ty - h + 0.5, b.w - 1, this.reach - 1);
      else ctx.strokeRect(this.tx - h + 0.5, b.y + 0.5, this.reach - 1, b.h - 1);
      ctx.setLineDash([]);
    }
    ctx.globalAlpha = this.age < this.warn ? 0.5 : this.fade();
    ctx.lineCap = 'round';
    for (const [x1, y1, x2, y2] of this.arms()) {
      ctx.strokeStyle = '#5a3624';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.strokeStyle = '#c8905a';
      ctx.lineWidth = 6;
      ctx.stroke();
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// Hide and seek: her lantern lights the whole box, all but the shadows behind the party things.
// `from(c)` is where the lantern is, `c` seconds after it lights.
class Lamplight extends Thing {
  constructor({ box, props, from, warn, life }) {
    super({ warn, life });
    Object.assign(this, { box, props, from });
    this.lamp = look('fwLantern');
  }

  source() {
    return this.from(Math.max(0, this.age - this.warn));
  }

  // How far into a shadow (px, py) is (above 0), or -1 if it's in the light.
  shade(px, py) {
    const L = this.source();
    let best = -1;
    for (const p of this.props) {
      const d = Math.hypot(p.x - L.x, p.y - L.y);
      const e = Math.hypot(px - L.x, py - L.y);
      if (e < d - p.r * 0.3) continue;
      const half = Math.asin(Math.min(1, p.r / d));
      const off = Math.abs(((Math.atan2(py - L.y, px - L.x) - Math.atan2(p.y - L.y, p.x - L.x) + Math.PI * 3) % TAU) - Math.PI);
      if (off < half) best = Math.max(best, (half - off) * e);
    }
    return best;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    return this.shade(px, py);
  }

  draw(ctx) {
    const b = this.box;
    const L = this.source();
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    const lit = this.age >= this.warn;
    // (A light still to come shows its shadows dotted for the last moment before it lights.)
    if (!lit && this.age < this.warn - 0.95) {
      ctx.restore();
      return;
    }
    if (lit) {
      ctx.globalAlpha = 0.3 * this.fade();
      ctx.fillStyle = '#fff0a8';
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
    for (const p of this.props) {
      const a = Math.atan2(p.y - L.y, p.x - L.x);
      const d = Math.hypot(p.x - L.x, p.y - L.y);
      const half = Math.asin(Math.min(1, p.r / d));
      const pts = [
        [L.x + Math.cos(a - half) * (d - p.r * 0.3), L.y + Math.sin(a - half) * (d - p.r * 0.3)],
        [L.x + Math.cos(a - half) * 260, L.y + Math.sin(a - half) * 260],
        [L.x + Math.cos(a + half) * 260, L.y + Math.sin(a + half) * 260],
        [L.x + Math.cos(a + half) * (d - p.r * 0.3), L.y + Math.sin(a + half) * (d - p.r * 0.3)],
      ];
      ctx.beginPath();
      ctx.moveTo(...pts[0]);
      for (const q of pts.slice(1)) ctx.lineTo(...q);
      ctx.closePath();
      if (lit) {
        ctx.globalAlpha = 0.75 * this.fade();
        ctx.fillStyle = '#04060e';
        ctx.fill();
      } else {
        ctx.globalAlpha = blink(this.age);
        ctx.strokeStyle = '#fff0a8';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.restore();
    ctx.save();
    // (The party things over the light, so they're never lost in their own shadows.)
    for (const p of this.props) if (p.art) sprite(ctx, p.art, p.x, p.y, this.age);
    // (Her lantern, held just inside the edge she's looking from: outside it wouldn't show.)
    sprite(ctx, this.lamp, clamp(L.x, b.x + 5, b.x + b.w - 5), clamp(L.y, b.y + 7, b.y + b.h - 7), this.age, lit ? this.fade() : blink(this.age));
    ctx.restore();
  }
}

// Musical chairs: when the music stops the floor springs up, all but the seats (where the
// horses stopped).
class Floor extends Thing {
  constructor({ box, seats, r = 6.5, warn, life }) {
    super({ warn, life });
    Object.assign(this, { box, seats, r });
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    let best = -1;
    for (const s of this.seats) best = Math.max(best, this.r - Math.hypot(px - s.x, py - s.y));
    return best;
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    if (this.age < this.warn) {
      ctx.globalAlpha = blink(this.age);
      ctx.strokeStyle = '#fff0a8';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      for (const s of this.seats) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, this.r, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    // The gilt floorboards spring up in splinters, everywhere but the seats.
    ctx.globalAlpha = 0.8 * this.fade();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    for (const s of this.seats) {
      ctx.moveTo(s.x + this.r, s.y);
      ctx.arc(s.x, s.y, this.r, 0, TAU, true);
    }
    ctx.fillStyle = 'rgba(200, 144, 90, 0.55)';
    ctx.fill('evenodd');
    ctx.clip('evenodd');
    ctx.fillStyle = '#ecc690';
    for (let y = b.y + 3; y < b.y + b.h; y += 6) {
      for (let x = b.x + ((y * 7) % 9); x < b.x + b.w; x += 9) {
        ctx.fillRect(Math.round(x), Math.round(y - 3), 1, 4);
        ctx.fillRect(Math.round(x) + 1, Math.round(y - 1), 1, 2);
      }
    }
    ctx.restore();
  }
}

// A carousel horse on a timetable (musical chairs): it gallops round while the music plays (and
// hurts), slows and stops when it stops (and is a seat), and may be led away.
class Steed extends Thing {
  constructor({ ride, i, playing, warn, life }) {
    super({ warn, life });
    Object.assign(this, { ride, i, playing, leaveAt: null, leaveDir: 0 });
    this.r = 5.4;
    this.art = look('fwHorse');
    Object.assign(this, ride(0, i));
  }

  get active() {
    return this.leaveAt === null && this.age >= this.warn && this.age < this.warn + this.life && this.playing(this.age);
  }

  update(dt) {
    this.age += dt;
    if (this.leaveAt === null) Object.assign(this, this.ride(this.age, this.i));
    else {
      const k = (this.age - this.leaveAt) * 95;
      this.x = this.lx + Math.cos(this.leaveDir) * k;
      this.y = this.ly + Math.sin(this.leaveDir) * k;
    }
  }

  isGone() {
    return this.age >= this.warn + this.life + 0.25 || (this.leaveAt !== null && this.age > this.leaveAt + 1);
  }

  edgeDistance(px, py) {
    return this.active ? Math.hypot(px - this.x, py - this.y) - this.r : Infinity;
  }

  draw(ctx) {
    ctx.save();
    // (Blinking just before the music starts again: get off.)
    const soon = this.leaveAt === null && !this.active && this.playing(this.age + 0.5);
    const a = this.age < this.warn || soon ? blink(this.age) : this.fade() * (this.active || this.leaveAt !== null ? 1 : 0.7);
    sprite(ctx, this.art, this.x, this.y, this.age, a);
    ctx.restore();
  }
}

// The conga: a line of dancers all following the leader's path (`pts`, which the attack adds to
// as it goes), and on the first beat of every bar they all kick out to one side.
class Conga extends Thing {
  constructor({ pts, speed, count, gap, kicks, warn, life, light, flip = false }) {
    super({ warn, life });
    Object.assign(this, { pts, speed, count, gap, kicks, light, flip });
    this.art = look(light ? 'fwRose' : 'fwDancer');
  }

  // Where the path is `s` along it: { x, y, a (heading) }.
  at(s) {
    const pts = this.pts;
    if (s <= 0) {
      const a = Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]);
      return { x: pts[0][0] + Math.cos(a) * s, y: pts[0][1] + Math.sin(a) * s, a };
    }
    for (let i = 1; i < pts.length; i++) {
      const len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const a = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
      if (s <= len || i === pts.length - 1) return { x: pts[i - 1][0] + Math.cos(a) * s, y: pts[i - 1][1] + Math.sin(a) * s, a };
      s -= len;
    }
    return { x: pts[0][0], y: pts[0][1], a: 0 };
  }

  length() {
    let n = 0;
    for (let i = 1; i < this.pts.length; i++) n += Math.hypot(this.pts[i][0] - this.pts[i - 1][0], this.pts[i][1] - this.pts[i - 1][1]);
    return n;
  }

  head() {
    return this.speed * Math.max(0, this.age - this.warn * 0.5);
  }

  dancers() {
    const s = this.head();
    return Array.from({ length: this.count }, (_, k) => this.at(s - k * this.gap));
  }

  // The kick going now (or coming, `ahead` seconds early): { side, k (0..1 of the kick) } or null.
  kick(ahead = 0) {
    const c = this.age + ahead;
    for (let i = 0; i < this.kicks.length; i++) {
      const k = (c - this.kicks[i]) / 0.38;
      if (k >= 0 && k < 1) return { side: (i % 2 ? -1 : 1) * (this.flip ? -1 : 1), k };
    }
    return null;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const kick = this.kick();
    let best = Infinity;
    for (const d of this.dancers()) {
      best = Math.min(best, Math.hypot(px - d.x, py - d.y) - 4.2);
      if (kick) {
        const la = d.a + (kick.side * Math.PI) / 2;
        best = Math.min(best, segDist(px, py, d.x, d.y, d.x + Math.cos(la) * 20, d.y + Math.sin(la) * 20) - 1.5);
      }
    }
    return best;
  }

  draw(ctx) {
    ctx.save();
    const alpha = this.age < this.warn ? blink(this.age) : this.fade();
    const kick = this.kick();
    const soon = this.kick(BEAT * 1.5);
    for (const d of this.dancers().reverse()) {
      // The legs out to the side: dotted the beat before, solid on KICK.
      const show = kick ?? soon;
      if (show) {
        const la = d.a + (show.side * Math.PI) / 2;
        ctx.globalAlpha = alpha * (kick ? 1 : blink(this.age));
        ctx.strokeStyle = kick ? '#f2ead8' : '#fff0a8';
        ctx.lineWidth = kick ? 3 : 1;
        ctx.setLineDash(kick ? [] : [2, 2]);
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + Math.cos(la) * 20, d.y + Math.sin(la) * 20);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      sprite(ctx, this.art, d.x, d.y, this.age, alpha);
    }
    ctx.restore();
  }
}

// Ring-a-roses: dancers holding hands (ribbons) in a ring round (cx, cy), one pair not holding
// hands (the gap). It turns and closes; atishoo, atishoo, and they all fall down into the middle.
class RosesRing extends Thing {
  constructor({ cx, cy, r0, r1, n, gapAt, spin, warn, close, light }) {
    super({ warn, life: close + 0.45 });
    Object.assign(this, { cx, cy, r0, r1, n, gapAt, spin, close, light });
    this.art = look('fwRose');
  }

  radius() {
    const c = Math.max(0, this.age - this.warn);
    if (c < this.close) {
      const k = c / this.close;
      // (Atishoo, atishoo: two jolts inward, near the end.)
      const sneeze = (c > this.close - 0.6 ? 3 : 0) + (c > this.close - 0.3 ? 3 : 0);
      return this.r0 + (this.r1 - this.r0) * k - sneeze;
    }
    return Math.max(0, this.r1 - 6 - (c - this.close) * 60);
  }

  dancers() {
    const r = this.radius();
    const a0 = this.spin * Math.max(0, this.age - this.warn);
    const out = [];
    for (let i = 0; i < this.n; i++) {
      if (i === this.gapAt) continue;
      const a = a0 + (i / this.n) * TAU;
      out.push({ i, x: this.cx + Math.cos(a) * r, y: this.cy + Math.sin(a) * r });
    }
    return out;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const ds = this.dancers();
    let best = Infinity;
    for (let j = 0; j < ds.length; j++) {
      const d = ds[j];
      best = Math.min(best, Math.hypot(px - d.x, py - d.y) - 4.2);
      const e = ds[(j + 1) % ds.length];
      if ((d.i + 1) % this.n === e.i) best = Math.min(best, segDist(px, py, d.x, d.y, e.x, e.y) - 1.2);
    }
    return best;
  }

  draw(ctx) {
    ctx.save();
    const warned = this.age < this.warn;
    const alpha = warned ? blink(this.age) : this.fade();
    const ds = this.dancers();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = this.light ? '#e8c060' : '#ff9ae0';
    ctx.lineWidth = warned ? 1 : 2;
    ctx.setLineDash(warned ? [2, 2] : []);
    for (let j = 0; j < ds.length; j++) {
      const d = ds[j];
      const e = ds[(j + 1) % ds.length];
      if ((d.i + 1) % this.n !== e.i) continue;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y + 1);
      ctx.lineTo(e.x, e.y + 1);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    for (const d of ds) sprite(ctx, this.art, d.x, d.y, this.age + d.i * 0.1, alpha);
    ctx.restore();
  }
}

// Midnight: a clock face with two hands sweeping from its middle, on a timetable worked out
// ahead (`track`: the hands' angles every 1/60 of a second). The hands shudder before they
// turn back (`shudder`: the times they're held still).
class Clock extends Thing {
  constructor({ box, cx, cy, track, holds, warn, life, minute = 46, hour = 31 }) {
    super({ warn, life });
    Object.assign(this, { box, cx, cy, track, holds, minute, hour });
  }

  hands() {
    const c = Math.max(0, this.age - this.warn);
    const i = Math.min(this.track.length - 1, Math.floor(c * 60));
    return this.track[i];
  }

  held() {
    const c = this.age - this.warn;
    return this.holds.some(([a, b]) => c >= a && c < b);
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const { m, h } = this.hands();
    return Math.min(
      segDist(px, py, this.cx, this.cy, this.cx + Math.cos(m) * this.minute, this.cy + Math.sin(m) * this.minute) - 1.5,
      segDist(px, py, this.cx, this.cy, this.cx + Math.cos(h) * this.hour, this.cy + Math.sin(h) * this.hour) - 2.5,
    );
  }

  draw(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.box.x, this.box.y, this.box.w, this.box.h);
    ctx.clip();
    const fade = this.fade();
    // The face: twelve marks, twelve o'clock bigger.
    ctx.globalAlpha = 0.6 * fade;
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + (i / 12) * TAU;
      const x = this.cx + Math.cos(a) * 36;
      const y = this.cy + Math.sin(a) * 36;
      ctx.fillStyle = i === 0 ? '#fff0a8' : i % 3 ? '#9a7220' : '#e8c060';
      const s = i === 0 ? 4 : i % 3 ? 1 : 2;
      ctx.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s);
    }
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, 36, 0, TAU);
    ctx.strokeStyle = 'rgba(232, 192, 96, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();
    const warned = this.age < this.warn;
    const held = this.held();
    let { m, h } = this.hands();
    if (held) {
      m += Math.sin(this.age * 60) * 0.03;
      h += Math.cos(this.age * 55) * 0.03;
    }
    ctx.globalAlpha = (warned ? blink(this.age) : 1) * fade;
    ctx.lineCap = 'round';
    ctx.setLineDash(warned ? [2, 3] : []);
    for (const [a, len, w] of [[h, this.hour, 5], [m, this.minute, 3]]) {
      ctx.strokeStyle = '#2c1a14';
      ctx.lineWidth = w + 2;
      ctx.beginPath();
      ctx.moveTo(this.cx, this.cy);
      ctx.lineTo(this.cx + Math.cos(a) * len, this.cy + Math.sin(a) * len);
      ctx.stroke();
      ctx.strokeStyle = held ? '#ff9ae0' : '#e8c060';
      ctx.lineWidth = w;
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.fillStyle = '#fff0a8';
    ctx.fillRect(Math.round(this.cx - 2), Math.round(this.cy - 2), 4, 4);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------

export const FAIRWEATHER_ATTACKS = {
  // HEADS OR TAILS. She tosses her admission coin (it spins at the edge of the box), and it lands
  // on a face. HEADS (her face): the left of the line gets it, or the top. TAILS (the ship): the
  // right, or the bottom. The half blinks, then streamers come down it, and the coin rolls along
  // the line between, so the line's no place to stand. From the third toss she tosses two at
  // once (one for each way), and only a quarter of the box is safe.
  fwCoin(box, density, { second = false }) {
    const clock = songTime(density);
    const kind = kindly(density);
    const tosses = second ? [1.2, 5.6] : every(0.3, 10.0, 1.6);
    const due = timetable(tosses);
    const SPIN = 0.9;
    // (What it landed on is only shown once it's landed.)
    const landing = [];
    return {
      duration: second ? 9 : LONG,
      update: (dt, bullets) => {
        const now = clock(dt);
        while (landing.length && now.t >= landing[0].at) bullets.push(...landing.shift().things);
        for (const k of due(now)) {
          const axes = second ? ['x'] : k === 0 ? ['x'] : k === 1 ? ['y'] : ['x', 'y'];
          const warn = (axes.length > 1 ? 0.72 : 0.6) * kind;
          const things = [];
          landing.push({ at: now.t + SPIN, things });
          for (const axis of axes) {
            const heads = Math.random() < 0.5;
            const cut = axes.length > 1 ? rand(28, 52) : rand(22, 58);
            // (With two coins the coins don't roll: a quarter is hard enough.)
            const roll = axes.length === 1;
            if (axis === 'x') {
              const x = box.x + cut;
              bullets.push(new Shot({ x, y: box.y + 7, harmless: true, life: SPIN, art: 'fwCoinSpin' }));
              if (roll) things.push(new Shot({ x, y: box.y + 7, vy: 75, warn: 0.3, life: 1.4, art: heads ? 'fwCoinHeads' : 'fwCoinTails' }));
              things.push(new Curtain(heads ? { x: box.x, y: box.y, w: cut, h: box.h, warn, life: 0.75 } : { x, y: box.y, w: box.w - cut, h: box.h, warn, life: 0.75 }));
            } else {
              const y = box.y + cut;
              bullets.push(new Shot({ x: box.x + 7, y, harmless: true, life: SPIN, art: 'fwCoinSpin' }));
              if (roll) things.push(new Shot({ x: box.x + 7, y, vx: 75, warn: 0.3, life: 1.4, art: heads ? 'fwCoinHeads' : 'fwCoinTails' }));
              things.push(new Curtain(heads ? { x: box.x, y: box.y, w: box.w, h: cut, warn, life: 0.75 } : { x: box.x, y, w: box.w, h: box.h - cut, warn, life: 0.75 }));
            }
          }
        }
      },
    };
  },

  // BLIND MAN'S BUFF. She ties her ribbon over her eyes and gropes for you by ear. Every step you
  // take leaves a tap (gold rings on the floor), and her hand comes down on the newest one, a step
  // on in the way you were going. Keep still and she can't hear you: she pats about with both
  // hands near where she last had you. And every fourth grab is "Got you!": both her arms come in
  // from the walls and close on the last place she heard you (the band they sweep shows dotted).
  fwBuff(box, density, { second = false }) {
    const clock = songTime(density);
    const kind = kindly(density);
    const due = timetable(every(0.8, 10.9, second ? 0.65 : 0.4));
    let last = null;
    let tap = null;
    return {
      duration: LONG,
      update: (dt, bullets, soul) => {
        const now = clock(dt);
        if (!last) last = { x: soul.x, y: soul.y, at: 0 };
        if (Math.hypot(soul.x - last.x, soul.y - last.y) >= 10) {
          // (Each tap remembers which way you were going: she hears that too.)
          tap = { x: soul.x, y: soul.y, at: now.t, vx: (soul.x - last.x) / Math.max(0.05, now.t - (last.at ?? 0)), vy: (soul.y - last.y) / Math.max(0.05, now.t - (last.at ?? 0)) };
          last = { x: soul.x, y: soul.y, at: now.t };
          bullets.push(new Shot({ x: soul.x, y: soul.y, harmless: true, life: 0.9, art: 'fwTap' }));
        }
        for (const k of due(now)) {
          if (k % 4 === 3 && !second) {
            // "Got you!": both arms come in from the walls and close on where she last heard
            // you (side to side, or top and bottom). They're only so long: step out of their reach.
            const at = tap ?? soul;
            const tx = clamp(at.x + rand(-4, 4), box.x + 14, box.x + box.w - 14);
            const ty = clamp(at.y + rand(-4, 4), box.y + 14, box.y + box.h - 14);
            bullets.push(new Hug({ box, tx, ty, across: k % 8 === 3, warn: 0.7 * kind, life: 0.3 }));
            continue;
          }
          if (tap && now.t - tap.at < 0.9) {
            // Where the steps were heading: a step or two on from the last tap.
            const lead = clamp(Math.hypot(tap.vx, tap.vy), 0, 80) * 0.35;
            const a = Math.atan2(tap.vy, tap.vx);
            const hx = clamp(tap.x + Math.cos(a) * lead, box.x + 6, box.x + box.w - 6);
            const hy = clamp(tap.y + Math.sin(a) * lead, box.y + 6, box.y + box.h - 6);
            bullets.push(new Shot({ x: hx, y: hy, warn: 0.4 * kind, life: 0.28, art: 'fwHand' }));
            tap = null;
            continue;
          }
          {
            // Both hands, patting about near where she last had you.
            const a = rand(0, TAU);
            const d = rand(0, 10);
            for (const [ox, oy] of [[0, 0], [Math.cos(a + rand(1.6, 2.4)) * 20, Math.sin(a + rand(1.6, 2.4)) * 20]]) {
              const x = clamp(soul.x + Math.cos(a) * d + ox, box.x + 6, box.x + box.w - 6);
              const y = clamp(soul.y + Math.sin(a) * d + oy, box.y + 6, box.y + box.h - 6);
              bullets.push(new Shot({ x, y, warn: 0.43 * kind, life: 0.28, art: 'fwHand' }));
            }
          }
        }
      },
    };
  },

  // PASS THE PARCEL. Guests' white gloves stand round the rim, and the parcel is thrown from one
  // to another, straight across, always across where you are (the line blinks first, and the
  // parcel sits blinking in the glove). Every fourth catch the guest tears off a layer of paper,
  // which flutters in towards you, and the parcel's smaller and quicker. The last layer is the
  // prize: a fan of falling stars. From the fifth throw a second parcel goes round too.
  fwParcel(box, density, { second = false }) {
    const clock = songTime(density);
    const kind = kindly(density);
    const { x: X, y: Y, w: W, h: H } = box;
    const rim = [[X + 16, Y + 5], [X + W - 16, Y + 5], [X + W - 5, Y + 22], [X + W - 5, Y + H - 22], [X + W - 16, Y + H - 5], [X + 16, Y + H - 5], [X + 5, Y + H - 22], [X + 5, Y + 22]];
    const throws = second ? every(0.3, 10.2, 1.0) : [...every(0.3, 6.3, 0.75), ...every(6.9, 10.8, 0.6)];
    const due = timetable(throws);
    const parcels = [{ at: 0, catches: 0 }, { at: 4, catches: 0 }];
    const landings = [];
    const SIZES = ['fwParcel3', 'fwParcel2', 'fwParcel1'];
    const SPEEDS = [125, 142, 160];
    let gloves = false;
    return {
      duration: LONG,
      update: (dt, bullets, soul) => {
        const now = clock(dt);
        if (!gloves) {
          gloves = true;
          for (const [x, y] of rim) bullets.push(new Shot({ x, y, harmless: true, life: LONG - 0.3, art: 'fwGlove' }));
        }
        for (const k of due(now)) {
          for (const [j, p] of parcels.entries()) {
            if (j === 1 && (second || k < 2)) continue;
            // To the glove (not on the same side) whose throw passes nearest you.
            const [ax, ay] = rim[p.at];
            const options = rim.map((r, i) => ({ i, d: segDist(soul.x, soul.y, ax, ay, r[0], r[1]) }))
              .filter((o) => Math.abs(o.i - p.at) >= 2 && Math.abs(o.i - p.at) <= 6 && o.i !== parcels[1 - j].at)
              .sort((a, b) => a.d - b.d);
            const to = options[Math.random() < 0.75 ? 0 : 1].i;
            const [bx, by] = rim[to];
            const layer = Math.min(2, Math.floor(p.catches / 3));
            const v = SPEEDS[layer];
            const len = Math.hypot(bx - ax, by - ay);
            const warn = 0.5 * kind;
            bullets.push(new Guide({ x1: ax, y1: ay, x2: bx, y2: by, warn, color: '#ff9ae0' }));
            bullets.push(new Shot({ x: ax, y: ay, vx: ((bx - ax) / len) * v, vy: ((by - ay) / len) * v, warn, life: len / v, art: SIZES[layer] }));
            p.catches++;
            landings.push({ t: now.t + warn + len / v, x: bx, y: by, catches: p.catches, last: j === 0 && k === throws.length - 1 });
            p.at = to;
          }
        }
        for (const l of landings) {
          if (l.done || now.t < l.t) continue;
          l.done = true;
          const inward = Math.atan2(Y + H / 2 - l.y, X + W / 2 - l.x);
          if (l.last && !second) {
            // The prize: stars, fanned in from the glove.
            for (let i = 0; i < 7; i++) {
              const a = inward + (i - 3) * 0.32;
              bullets.push(new Shot({ x: l.x, y: l.y, vx: Math.cos(a) * 52, vy: Math.sin(a) * 52, warn: 0.35, life: 2.4, art: 'fwStar' }));
            }
          } else {
            // Paper torn off: a scrap or two each catch, a whole layer every third.
            const big = l.catches % 3 === 0;
            const n = big ? 8 : second ? 2 : 3;
            for (let i = 0; i < n; i++) {
              const a = inward + (i - (n - 1) / 2) * (big ? 0.3 : 0.5) + (big ? 0 : rand(-0.2, 0.2));
              bullets.push(new Shot({ x: l.x, y: l.y, vx: Math.cos(a) * 58, vy: Math.sin(a) * 58, accel: -10, warn: 0.2, life: 1.8, art: 'fwPaper' }));
            }
          }
        }
      },
    };
  },

  // CATCH A FALLING STAR. Stars come down in fours, the way the four notes of the Falling Star
  // fall (high, a fifth below, a half-step lower, home), each with a gold ring on the floor where
  // it will land. A star is harmless while it falls: touch it and it's caught (a puff of dust,
  // gone). One that lands breaks into a fan of star-glass, up off the floor.
  fwCatch(box, density, { second = false }) {
    const clock = songTime(density);
    const groups = second ? every(0.6, 9.0, 1.8) : every(0.2, 9.6, Math.max(1.15, 4 * BEAT - 0.4));
    const times = groups.flatMap((g) => [0, 1, 2, 3].map((i) => g + i * BEAT));
    const due = timetable(times);
    const NOTES = [1, 0.43, 0.36, 0];
    const falling = [];
    let order = null;
    return {
      duration: LONG,
      update: (dt, bullets, soul) => {
        const now = clock(dt);
        for (const k of due(now)) {
          const i = k % 4;
          if (i === 0) {
            // Mirrored or not, and slid so that one of the four lands near you.
            const flip = Math.random() < 0.5;
            const xs = NOTES.map((n) => (flip ? 1 - n : n) * 60);
            const near = 1 + Math.floor(Math.random() * 2);
            const shift = clamp(soul.x - (box.x + 10 + xs[near]), -16, 16);
            order = xs.map((x) => clamp(box.x + 10 + x + shift, box.x + 7, box.x + box.w - 7));
          }
          const x = order[i];
          // (22 November 2026) Yours to catch: touching it mends you a little (catchHeal in battleScene.js).
          const s = new Shot({ x, y: box.y - 2, vy: 34, gravity: 70, life: 3, art: 'fwStar' });
          s.heals = STAR_HEALS;
          s.land = i % 2 ? box.y + box.h - 5 : rand(box.y + 30, box.y + box.h - 12);
          bullets.push(s);
          bullets.push(new Shot({ x, y: s.land + 3, harmless: true, life: 1.4, art: 'fwMark' }));
          falling.push(s);
        }
        for (const s of falling) {
          if (s.done) continue;
          // Caught (the battle has healed you and spent it): a puff of gold dust where it was.
          if (s.spent) {
            s.done = true;
            s.life = 0;
            s.age = 99;
            for (let i = 0; i < 7; i++) bullets.push(new Shot({ x: s.x, y: s.y, vx: rand(-30, 30), vy: rand(-40, -10), gravity: 40, harmless: true, life: 0.8, art: 'fwDust' }));
            continue;
          }
          if (s.y < s.land) continue;
          s.done = true;
          s.life = 0;
          s.age = 99;
          // (A ring of glass, all round where it landed.)
          const n = second ? 5 : 10;
          const spin = Math.random() * TAU;
          for (let i = 0; i < n; i++) {
            const a = spin + (i / n) * TAU;
            bullets.push(new Shot({ x: s.x, y: s.land, vx: Math.cos(a) * 62, vy: Math.sin(a) * 62, warn: 0.12, life: 1.4, art: 'fwShard' }));
          }
        }
      },
    };
  },

  // HIDE AND SEEK. She counts (1, 2, 3, and the party things slide to new places), then holds
  // up her lantern at the edge of the box: the whole box is lit, and the light hurts, all but
  // the shadows behind the present, the cake and the hatbox. The shadows show dotted while she
  // counts. Her lantern moves as she looks about, so the shadows swing; keep behind your hiding
  // place. From the second round she peeks: the lantern goes out, and comes back from the
  // other side, so you step round to the other side of it.
  fwSeek(box, density, { second = false }) {
    const clock = songTime(density);
    const kind = kindly(density);
    const rounds = second ? [1.0, 6.0] : [0.2, 3.9, 7.6];
    const due = timetable(rounds);
    const { x: X, y: Y, w: W, h: H } = box;
    const props = [];
    const sprites = [];
    const place = () => {
      const spots = [];
      for (let tries = 0; spots.length < 3 && tries < 200; tries++) {
        const x = rand(X + 16, X + W - 16);
        const y = rand(Y + 16, Y + H - 16);
        if (spots.every((s) => Math.hypot(s.x - x, s.y - y) > 30)) spots.push({ x, y });
      }
      while (spots.length < 3) spots.push({ x: X + W / 2, y: Y + H / 2 });
      return spots;
    };
    // The sides she looks from: along the top, down the right, along the bottom, up the left.
    const SIDES = [
      (k) => ({ x: X - 10 + (W + 20) * k, y: Y - 16 }),
      (k) => ({ x: X + W + 16, y: Y - 10 + (H + 20) * k }),
      (k) => ({ x: X + W + 10 - (W + 20) * k, y: Y + H + 16 }),
      (k) => ({ x: X - 16, y: Y + H + 10 - (H + 20) * k }),
    ];
    let glide = null;
    return {
      duration: second ? 10.5 : LONG,
      update: (dt, bullets) => {
        const now = clock(dt);
        if (glide) {
          const k = clamp((now.t - glide.at) / 0.5, 0, 1);
          props.forEach((p, i) => {
            p.x = glide.from[i].x + (glide.to[i].x - glide.from[i].x) * k;
            p.y = glide.from[i].y + (glide.to[i].y - glide.from[i].y) * k;
            sprites[i].x = p.x;
            sprites[i].y = p.y;
          });
          if (k >= 1) glide = null;
        }
        for (const r of due(now)) {
          const to = place();
          if (!props.length) {
            ['fwGift', 'fwCake', 'fwHatbox'].forEach((a, i) => {
              props.push({ x: to[i].x, y: to[i].y, r: 5.5, art: look(a) });
              const s = new Shot({ x: to[i].x, y: to[i].y, harmless: true, life: (second ? 10.5 : LONG) - 0.2, art: a });
              sprites.push(s);
              bullets.push(s);
            });
          } else {
            glide = { at: now.t, from: props.map((p) => ({ x: p.x, y: p.y })), to };
          }
          // She counts.
          ['fwSay1', 'fwSay2', 'fwSay3'].forEach((a, i) => bullets.push(new Shot({ x: X + W / 2 - 12 + i * 12, y: Y + 8, vy: -8, harmless: true, warn: 0, life: 0.3 + (2 - i) * 0.05, art: a })));
          const side = Math.floor(Math.random() * 4);
          const along = SIDES[side];
          const back = SIDES[(side + 2) % 4];
          const warn = 0.8 * kind;
          const peek = !second && r > 0;
          const first = peek ? 1.0 : 1.9;
          const sweep = (c) => along(Math.min(1, c / first) * 0.9 + 0.05);
          bullets.push(new Lamplight({ box, props, from: sweep, warn, life: first }));
          if (peek) {
            // She peeks round the other way: dark a moment, then the light from the far side.
            const gap = 0.33 * kind;
            const peeked = (c) => back(0.8 - Math.min(1, c / 0.9) * 0.6);
            bullets.push(new Lamplight({ box, props, from: peeked, warn: warn + first + gap, life: 0.9 }));
          }
        }
      },
    };
  },

  // FIND THE LADY. Goblets stand upside down along the top of the box. She shows you the star
  // going under one of them, then shuffles them (two at a time, one passing over the other).
  // Then the empty ones shake, and pour fizz straight down: stand under the star's goblet. She
  // pops a champagne cork at you while she shuffles.
  fwShell(box, density, { second = false }) {
    const clock = songTime(density);
    const kind = kindly(density);
    const { x: X, y: Y, w: W, h: H } = box;
    const ROUNDS = second
      ? [{ at: 1.0, n: 3, swaps: 3, each: 0.6 }]
      : [{ at: 0.2, n: 4, swaps: 3, each: 0.5 }, { at: 3.9, n: 5, swaps: 4, each: 0.45 }, { at: 7.6, n: 5, swaps: 5, each: 0.4 }];
    const due = timetable(ROUNDS.map((r) => r.at));
    const corks = timetable(second ? [] : every(1.0, 11.4, 0.6));
    let round = null;
    return {
      duration: second ? 7 : 12.5,
      update: (dt, bullets, soul) => {
        const now = clock(dt);
        for (const k of due(now)) {
          const R = ROUNDS[k];
          const slot = (i) => X + (W * (i + 0.5)) / R.n;
          const goblets = Array.from({ length: R.n }, (_, i) => new Shot({ x: slot(i), y: Y + 9, harmless: true, life: 0.9 + R.swaps * R.each + 0.9 * kind + 0.5, art: 'fwGoblet' }));
          goblets.forEach((g) => bullets.push(g));
          const lady = Math.floor(Math.random() * R.n);
          const star = new Shot({ x: slot(lady), y: Y + 14, harmless: true, life: 0.8, art: 'fwStar' });
          bullets.push(star);
          const swaps = [];
          for (let s = 0; s < R.swaps; s++) {
            const a = Math.floor(Math.random() * R.n);
            let b = Math.floor(Math.random() * (R.n - 1));
            if (b >= a) b++;
            swaps.push([a, b]);
          }
          round = { R, slot, goblets, lady, at: k, start: now.t, swaps, done: 0, poured: false, place: goblets.map((_, i) => i) };
        }
        if (round) {
          const { R, slot, goblets } = round;
          const c = now.t - round.start;
          // Lifted, to show the star; then down.
          if (c < 0.8) goblets[round.lady].y = Y + 9 - Math.sin((c / 0.8) * Math.PI) * 8;
          // The shuffle: each swap, the two slide past each other, one over the other.
          const s = Math.floor((c - 0.9) / R.each);
          if (c >= 0.9 && s < R.swaps) {
            while (round.done < s) swapSlots(round, ...round.swaps[round.done++]);
            const k = (c - 0.9 - s * R.each) / R.each;
            const [a, b] = round.swaps[s];
            goblets.forEach((g, i) => {
              const at = round.place[i];
              g.x = slot(at);
              g.y = Y + 9;
            });
            const ease = 0.5 - 0.5 * Math.cos(Math.PI * k);
            const ga = goblets[round.place.indexOf(a)];
            const gb = goblets[round.place.indexOf(b)];
            ga.x = slot(a) + (slot(b) - slot(a)) * ease;
            gb.x = slot(b) + (slot(a) - slot(b)) * ease;
            ga.y = Y + 9 + Math.sin(Math.PI * k) * 6;
            gb.y = Y + 9 - Math.sin(Math.PI * k) * 3;
          }
          if (c >= 0.9 + R.swaps * R.each && !round.poured) {
            while (round.done < R.swaps) swapSlots(round, ...round.swaps[round.done++]);
            goblets.forEach((g, i) => { g.x = slot(round.place[i]); g.y = Y + 9; });
            round.poured = true;
            const where = round.place[round.lady];
            const w = W / R.n;
            for (let i = 0; i < R.n; i++) {
              if (i === where) continue;
              bullets.push(new Curtain({ x: X + i * w + 1, y: Y + 16, w: w - 2, h: H - 16, warn: 0.7 * kind, life: 0.8, style: 'fizz' }));
            }
            // The star's goblet lifts, and the star rises out of it, harmless.
            bullets.push(new Shot({ x: slot(where), y: Y + 14, vy: -6, harmless: true, warn: 0.7 * kind, life: 1, art: 'fwStar' }));
            round.shake = goblets.filter((_, i) => i !== round.lady);
            round.shakeAt = now.t;
          }
          if (round.poured && round.shake) {
            const k = now.t - round.shakeAt;
            for (const g of round.shake) g.y = Y + 9 + (k < 0.7 * kind ? Math.sin(k * 40) : 0);
          }
        }
        for (const k of corks(now)) {
          const fromLeft = k % 2 === 0;
          const x = fromLeft ? X + 3 : X + W - 3;
          const y = clamp(soul.y + rand(-14, 14), Y + 24, Y + H - 6);
          const a = Math.atan2(soul.y - y, soul.x - x);
          bullets.push(new Shot({ x, y, vx: Math.cos(a) * 92, vy: Math.sin(a) * 92, warn: 0.45, life: 1.6, art: 'fwCork' }));
        }
      },
    };
  },

  // MUSICAL CHAIRS. The painted horses gallop round and round the box while the music plays, the
  // ring breathing in and out, and while they gallop they hurt. When the music stops (she shouts
  // STOP!) they slow and stop, harmless, and dotted rings show the seats: a moment later the
  // floor springs up everywhere but under a horse. Then the horse nearest you is led away (one
  // fewer chair each time), and the music goes round the other way, quicker.
  fwChairs(box, density, { second = false }) {
    const clock = songTime(density);
    const kind = kindly(density);
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const N = second ? 5 : 6;
    const STOP = 0.7 * kind;
    const FLOOR = 0.35;
    const START = 0.8;
    // The music's timetable: plays, stops (slowing to a halt over STOP), the floor, a rest.
    const plays = second ? [2.4, 2.4] : [1.9, 1.7, 1.6];
    const rounds = [];
    let at = START;
    plays.forEach((p, i) => {
      rounds.push({ from: at, stop: at + p, floor: at + p + STOP, spin: (i % 2 ? -1 : 1) * (2.1 + i * 0.35) });
      at += p + STOP + FLOOR + 0.5;
    });
    const end = at;
    // Worked out ahead, every 1/60 s: how far round, and how far into the music (the breathing).
    const track = [];
    let turn = Math.random() * TAU;
    let music = 0;
    for (let c = 0; c < end + 1; c += 1 / 60) {
      const r = [...rounds].reverse().find((q) => c >= q.from) ?? rounds[0];
      let go = 0;
      if (c >= r.from && c < r.stop) go = Math.min(1, (c - r.from) / 0.4 + (r === rounds[0] ? 1 : 0));
      else if (c >= r.stop && c < r.floor) go = Math.max(0, 1 - (c - r.stop) / STOP);
      turn += (r.spin * go) / 60;
      music += go / 60;
      track.push({ turn, music });
    }
    const ride = (c, i) => {
      const s = track[Math.min(track.length - 1, Math.max(0, Math.floor(c * 60)))];
      const a = s.turn + (i / N) * TAU;
      const rr = 25 + 9 * Math.sin(2.4 * s.music + i * 2.1);
      return { x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr * 0.95 };
    };
    const playing = (c) => rounds.some((q) => c >= q.from - (q === rounds[0] ? 0.6 : 0) && c < q.stop);
    const horses = [];
    const due = timetable(rounds.map((q) => q.stop));
    const floors = rounds.map((q) => q.floor + FLOOR);
    let led = 0;
    return {
      // (The whole turn, so it isn't topped up with another game at the end.)
      duration: Math.min(12.5, Math.max(11.2, end + 0.2)),
      update: (dt, bullets, soul) => {
        const now = clock(dt);
        if (!horses.length) {
          for (let i = 0; i < N; i++) {
            const h = new Steed({ ride, i, playing, warn: 0.6, life: end - 0.4 });
            horses.push(h);
            bullets.push(h);
          }
        }
        for (const k of due(now)) {
          const q = rounds[k];
          bullets.push(new Shot({ x: cx, y: box.y + 7, vy: -6, harmless: true, life: 0.8, art: 'fwSaySTOP!' }));
          const left = horses.filter((h) => h.leaveAt === null);
          const wait = q.floor - (now.t - 0);
          const seats = left.map((h) => ride(h.age + wait, h.i));
          bullets.push(new Floor({ box, seats, warn: Math.max(0.3, wait), life: FLOOR }));
        }
        // After each floor, the horse nearest you is led away.
        if (led < floors.length && now.t >= floors[led]) {
          led++;
          const left = horses.filter((h) => h.leaveAt === null);
          if (left.length > 2) {
            const h = left.reduce((a, b) => (Math.hypot(a.x - soul.x, a.y - soul.y) < Math.hypot(b.x - soul.x, b.y - soul.y) ? a : b));
            h.leaveAt = h.age;
            h.lx = h.x;
            h.ly = h.y;
            h.leaveDir = Math.atan2(h.y - cy, h.x - cx);
          }
        }
      },
    };
  },

  // THE CONGA. A line of masked dancers comes in from the side, each one following the one in
  // front exactly, and the leader heads for where you're going. "One, two, three, KICK!": on
  // the first beat of every bar they all kick out to one side (left, then right; the legs show dotted the
  // beat before). Keep off the line, and off the side it's kicking to. Halfway, a second line
  // joins (in red), and it kicks the other way.
  fwConga(box, density, { second = false }) {
    const clock = songTime(density);
    const { x: X, y: Y, w: W, h: H } = box;
    const lines = [];
    let seen = null;
    const heading = { x: 0, y: 0 };
    // A line in from the side furthest from you, heading across at you.
    const join = (soul, rose, c0) => {
      const side = soul.x > X + W / 2 ? -1 : 1;
      const y0 = clamp(soul.y + rand(-20, 20), Y + 12, Y + H - 12);
      const start = [side < 0 ? X - 8 : X + W + 8, y0];
      const first = [side < 0 ? X + 18 : X + W - 18, clamp(y0 + rand(-14, 14), Y + 10, Y + H - 10)];
      const kicks = [];
      // (KICK on the first beat of every bar of her jig: one, two, three, KICK.)
      for (let c = 1.4 - c0; c < LONG; c += 3 * BEAT) if (c > 0.6) kicks.push(c);
      // (The second line kicks the other way to the first.)
      const line = new Conga({ pts: [start, first], speed: second ? 40 : rose ? 50 : 60, count: second ? 7 : rose ? 10 : 13, kicks, gap: 10.5, warn: 0.6, life: LONG - 0.9 - c0, light: rose, flip: rose });
      lines.push(line);
      return line;
    };
    return {
      duration: LONG,
      update: (dt, bullets, soul) => {
        const now = clock(dt);
        const real = dt / density;
        if (seen && real > 0) {
          heading.x = heading.x * 0.9 + ((soul.x - seen.x) / real) * 0.1;
          heading.y = heading.y * 0.9 + ((soul.y - seen.y) / real) * 0.1;
        }
        seen = { x: soul.x, y: soul.y };
        if (!lines.length) bullets.push(join(soul, second, 0));
        if (!second && lines.length === 1 && now.t >= 4) bullets.push(join(soul, true, now.t));
        // Each leader turns towards where you're going: a new step on the path whenever the old
        // ones are running out.
        for (const line of lines) {
          if (line.length() - line.head() >= 30) continue;
          const last = line.pts[line.pts.length - 1];
          const prev = line.pts[line.pts.length - 2];
          const was = Math.atan2(last[1] - prev[1], last[0] - prev[0]);
          // (The leader keeps off the walls, and only ever turns a gentle way at a time, so the
          // line bends round like a line and never folds back on itself into a crowd.)
          const M = 9;
          const aimX = clamp(soul.x + heading.x * 0.8 + rand(-6, 6), X + M, X + W - M);
          const aimY = clamp(soul.y + heading.y * 0.8 + rand(-6, 6), Y + M, Y + H - M);
          let want = Math.atan2(aimY - last[1], aimX - last[0]);
          if (last[0] < X + M - 4 || last[0] > X + W - M + 4 || last[1] < Y + M - 4 || last[1] > Y + H - M + 3) want = Math.atan2(Y + H / 2 - last[1], X + W / 2 - last[0]);
          let turn = want - was;
          turn = Math.atan2(Math.sin(turn), Math.cos(turn));
          const a = was + clamp(turn, -2.2, 2.2);
          let tx = clamp(last[0] + Math.cos(a) * 22, X + M - 3, X + W - M + 3);
          let ty = clamp(last[1] + Math.sin(a) * 22, Y + M - 3, Y + H - M + 3);
          if (Math.hypot(tx - last[0], ty - last[1]) < 16) {
            // (Hemmed in at a wall: swing in towards the middle instead.)
            const c = Math.atan2(Y + H / 2 - last[1], X + W / 2 - last[0]);
            tx = last[0] + Math.cos(c) * 26;
            ty = last[1] + Math.sin(c) * 26;
          }
          line.pts.push([tx, ty]);
        }
      },
    };
  },

  // RING-A-ROSES. A ring of dancers in red joins hands round you, with one gap (a dancer missing),
  // and goes round as it closes. "Atishoo! Atishoo!" (it jolts in twice) "We all fall down!" and
  // they tumble into the middle. Get out through the gap before then. Then another ring, round
  // where you are now, turning the other way; and last, two rings, one inside the other, turning
  // opposite ways, their gaps starting together.
  fwRoses(box, density, { second = false }) {
    const clock = songTime(density);
    const kind = kindly(density);
    const RINGS = second
      ? [{ at: 1.0, rings: [{ r0: 40, r1: 18, n: 9, spin: 0.8 }] }, { at: 5.6, rings: [{ r0: 40, r1: 18, n: 9, spin: -0.8 }] }]
      : [
        { at: 0.2, rings: [{ r0: 40, r1: 14, n: 10, spin: 1.1 }] },
        { at: 3.9, rings: [{ r0: 40, r1: 14, n: 12, spin: -1.4 }] },
        { at: 7.6, rings: [{ r0: 48, r1: 26, n: 12, spin: 0.8 }, { r0: 24, r1: 10, n: 8, spin: -1.0 }] },
      ];
    const due = timetable(RINGS.map((r) => r.at));
    return {
      duration: second ? 10 : 11.9,
      update: (dt, bullets, soul) => {
        const now = clock(dt);
        for (const k of due(now)) {
          const cx = clamp(soul.x, box.x + box.w / 2 - 12, box.x + box.w / 2 + 12);
          const cy = clamp(soul.y, box.y + box.h / 2 - 12, box.y + box.h / 2 + 12);
          // (Two rings start with their gaps together, then turn apart: go through both at once,
          // or wait for them to come round together again.)
          const gapAngle = Math.random() * TAU;
          RINGS[k].rings.forEach((r, j) => {
            const gapAt = Math.round((gapAngle / TAU) * r.n) % r.n;
            bullets.push(new RosesRing({ cx, cy, ...r, gapAt, warn: 0.7 * kind, close: 2.4, light: j === 1 }));
          });
        }
      },
    };
  },

  // MIDNIGHT. The box is a clock face, and the night will not end: two gilt hands sweep round from
  // the middle (the long one quick, the short one slow). The long one reaches everywhere, so keep
  // ahead of it; get past the short one round its tip, out in a corner. Each time the short hand comes up to twelve she winds the clock back: the hands shudder
  // pink for a moment (and it almost strikes: a ring of stars goes out from the middle, with one
  // gap), then go round the other way. On every quarter the long hand passes, a star rings out of
  // two corners of the box (so nowhere's safe for long).
  fwMidnight(box, density, { second = false }) {
    const clock = songTime(density);
    const kind = kindly(density);
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const WARN = 1.0 * kind;
    const HOLD = 0.6 * kind;
    const XII = -Math.PI / 2;
    // The hands' timetable, worked out ahead.
    const track = [];
    const holds = [];
    const chimes = [];
    let m = XII + Math.random() * TAU;
    // (The short hand starts an hour or so short of twelve, and creeps: the long one laps it
    // every few seconds, and then the slice of the face between them closes.)
    let h = XII - rand(0.9, 1.4);
    let dir = 1;
    let speed = second ? 1.3 : 1.85;
    let hold = -1;
    let backUntil = Infinity;
    for (let c = 0; c < LONG; c += 1 / 60) {
      track.push({ m, h });
      if (c < hold) continue;
      const step = (dir * speed) / 60;
      const before = Math.floor((m - XII) / (Math.PI / 2));
      m += step;
      h += step * 0.14;
      if (Math.floor((m - XII) / (Math.PI / 2)) !== before) chimes.push(c);
      const toXII = ((XII - h) % TAU + TAU) % TAU;
      if (dir > 0 && (toXII < 0.12 || toXII > TAU - 0.02)) {
        // Nearly midnight: she holds the hands, and winds them back.
        holds.push([c, c + HOLD]);
        hold = c + HOLD;
        dir = -1;
        speed *= 1.12;
        backUntil = c + HOLD + rand(2.6, 3.2);
      } else if (dir < 0 && c > backUntil) {
        holds.push([c, c + HOLD * 0.7]);
        hold = c + HOLD * 0.7;
        dir = 1;
      }
    }
    const due = timetable(chimes.map((c) => c + WARN));
    // (Each time she holds the hands at twelve, it almost strikes: a ring of stars from the middle.)
    const strikes = timetable(second ? [] : holds.filter((_, i) => i % 2 === 0).map(([a]) => a + WARN));
    let face = null;
    return {
      duration: LONG,
      update: (dt, bullets) => {
        const now = clock(dt);
        if (!face) {
          face = new Clock({ box, cx, cy, track, holds, warn: WARN, life: LONG - WARN - 0.3, minute: second ? 44 : 50, hour: second ? 32 : 39 });
          bullets.push(face);
        }
        for (const k of strikes(now)) {
          const gap = Math.floor(Math.random() * 14);
          for (let i = 0; i < 14; i++) {
            if (i === gap || i === (gap + 1) % 14) continue;
            const a = (i / 14) * TAU;
            bullets.push(new Shot({ x: cx + Math.cos(a) * 6, y: cy + Math.sin(a) * 6, vx: Math.cos(a) * 48, vy: Math.sin(a) * 48, warn: 0.45 * kind, life: 1.2, art: 'fwStar' }));
          }
        }
        for (const k of due(now)) {
          // A star out of two opposite corners, in towards the middle.
          const pair = k % 2 ? [[box.x + 4, box.y + 4], [box.x + box.w - 4, box.y + box.h - 4]] : [[box.x + box.w - 4, box.y + 4], [box.x + 4, box.y + box.h - 4]];
          for (const [x, y] of pair) {
            const a = Math.atan2(cy - y, cx - x);
            bullets.push(new Shot({ x, y, vx: Math.cos(a) * 76, vy: Math.sin(a) * 76, warn: 0.45 * kind, life: 0.7, art: 'fwStar' }));
          }
        }
      },
    };
  },
};

// CHAOS: two of the games at once, the second a moment late and played a little lighter (`second`).
// Only pairs that don't fight each other (no two that each want the whole box).
const MIXES = [
  ['fwConga', 'fwBuff'],
  ['fwMidnight', 'fwCatch'],
  ['fwRoses', 'fwParcel'],
  ['fwChairs', 'fwCatch'],
  ['fwSeek', 'fwConga'],
  ['fwChairs', 'fwBuff'],
  ['fwConga', 'fwParcel'],
];
// Her finale (the chaos phase's `finale`), never picked at random.
FAIRWEATHER_ATTACKS.fwLastDance = (box, density, tools) => lastDance(box, density, tools);

FAIRWEATHER_ATTACKS.fwChaos = (box, density, tools) => {
  const [a, b] = MIXES[Math.floor(Math.random() * MIXES.length)];
  const first = FAIRWEATHER_ATTACKS[a](box, density, tools);
  const second = FAIRWEATHER_ATTACKS[b](box, density, { ...tools, second: true });
  let t = 0;
  const delay = 2.2;
  return {
    duration: Math.min(12.5, Math.max(first.duration, second.duration + delay)),
    update: (dt, bullets, soul) => {
      t += dt / density;
      first.update(dt, bullets, soul);
      if (t >= delay) second.update(dt, bullets, soul);
    },
  };
};
