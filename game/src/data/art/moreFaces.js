// (draft, 12 Dec 2026) MORE FACES for Ves and Bramble, for chapter 7's scenes and talk: the big feelings the old
// set couldn't reach (laughing and crying weren't enough). Any of them can be used once and never again.
//
// Each is an expression like the ones in portraits.js / bramble.js: `patches` [row, col, pixels] over the idle
// face, `closed` (no blink), `frames` (a list of patch lists the textbox cycles, 140 ms each: repeat a frame to
// hold it longer), and new here `tint` ([row0, row1, col0, col1, from, to]: every `from` pixel in that box turned
// to `to` before the patches go on: the face going pale, green, or red all over).
//
// New colours both portraits have (added to their palettes): y gold sparkle, Y its bright core, v gloom violet,
// V gloom dark, a anger red, x pale (blanched) skin, q queasy green skin, B a full-face flush.
//
// Ves's face: lids row 13 (cols 10-13 and 18-21), eyes rows 14-15, cheeks row 16, mouth rows 19-22 (cols 12-19).
// Free space for sparkles and sweat: cols 0-5 (rows 7-24) and 29-31 (rows 7-22).
// Bramble's face: brows row 12-13 (cols 11-15 and 21-25), lids row 14, eyes rows 15-17, freckles row 18, cheeks
// row 19, mouth rows 20-23 (cols 13-23). Free space: cols 0-5 (rows 9-24) and 28-31 (rows 13-24).
//
// Names (both have all of these): ecstatic, starstruck, pumped, terrified, depressed, heartbroken, panicked,
// flustered, deadpan, exasperated, disgusted, pout, happy_tears, relieved, dizzy, rage, shocked, nervous_laugh.
// Bramble also: hungry (drooling), smug_kid (insufferably pleased), sniffly (trying not to cry).

// --- Little things to put round a face ---
const plus = (r, c, arm = 'y', core = 'Y') => [[r - 1, c, arm], [r, c - 1, arm + core + arm], [r + 1, c, arm]];
const twinkle = (r, c, ch = 'Y') => [[r, c, ch]];
const drop = (r, c) => [[r, c, 'T'], [r + 1, c, 't']];
const puff = (r, c) => [[r, c, 'EE'], [r + 1, c - 1, 'EEEE'], [r + 2, c, 'EE']];
// The anime anger mark: four little brackets round a point, big or small.
const vein = (r, c, big) => big
  ? [[r - 2, c - 1, 'a'], [r - 1, c - 1, 'a'], [r - 1, c - 2, 'a'], [r - 2, c + 1, 'a'], [r - 1, c + 1, 'a'], [r - 1, c + 2, 'a'],
    [r + 2, c - 1, 'a'], [r + 1, c - 1, 'a'], [r + 1, c - 2, 'a'], [r + 2, c + 1, 'a'], [r + 1, c + 1, 'a'], [r + 1, c + 2, 'a']]
  : [[r - 1, c - 1, 'a'], [r - 1, c + 1, 'a'], [r + 1, c - 1, 'a'], [r + 1, c + 1, 'a']];
// A frame list held: each frame shown `n` ticks.
const hold = (frames, n) => frames.flatMap((f) => Array(n).fill(f));

// =====================================================================================================
// VES
// =====================================================================================================
const V_FACE = [12, 22, 10, 21];
const vHappyShut = [[12, 10, 'skks'], [12, 18, 'skks'], [13, 10, 'kssk'], [13, 18, 'kssk'], [14, 10, 'ssss'], [14, 18, 'ssss'], [15, 10, 'ssss'], [15, 18, 'ssss']];
const vWideWhite = (p) => [[12, 10, 'kkkk'], [12, 18, 'kkkk'], [13, 10, 'sEEE'], [13, 18, 'EEEs'], [14, 10, p ? 'sEEe' : 'sEeE'], [14, 18, p ? 'eEEs' : 'EeEs'], [15, 10, 'sEEE'], [15, 18, 'EEEs'], [11, 11, 'sss'], [11, 18, 'sss']];
const vSadLids = [[12, 10, 'sskk'], [12, 18, 'kksh'], [13, 10, 'kkss'], [13, 18, 'sskk']];
const vGloom = [[11, 14, 'v'], [11, 16, 'v'], [12, 11, 'v'], [12, 13, 'v'], [12, 15, 'v'], [12, 17, 'v'], [12, 19, 'v'], [10, 13, 'V'], [10, 15, 'V'], [10, 17, 'V'], [9, 14, 'V'], [9, 16, 'V']];

export const VES_MORE_FACES = {
  // Over the moon: eyes shut tight with joy, cheeks flaming, mouth wide open, sparkles going off round her.
  ecstatic: {
    closed: true,
    frames: hold([
      [...vHappyShut, [16, 10, 'bbbs'], [16, 18, 'sbbb'], [15, 10, 'bbss'], [15, 20, 'bb'],
        [19, 12, 'mmmmmmmm'], [20, 12, 'moooooom'], [21, 12, 'mobbbbom'], [22, 13, 'smmmms'],
        ...plus(9, 3), ...twinkle(16, 1), ...plus(12, 30), ...twinkle(19, 30, 'y'), ...twinkle(6, 6, 'y')],
      [...vHappyShut, [16, 10, 'bbbs'], [16, 18, 'sbbb'], [15, 10, 'bbss'], [15, 20, 'bb'],
        [19, 12, 'mmmmmmmm'], [20, 12, 'moooooom'], [21, 12, 'mobbbbom'], [22, 13, 'smmmms'],
        ...plus(15, 2), ...twinkle(10, 1, 'y'), ...plus(18, 30), ...twinkle(9, 30), ...twinkle(21, 4, 'y')],
    ], 2),
  },
  // Stars in her eyes: gold, twinkling; a small open "oh" of a smile, pink.
  starstruck: {
    frames: hold([
      [[13, 10, 'skys'], [13, 18, 'syks'], [14, 10, 'kyYy'], [14, 18, 'yYyk'], [15, 10, 'skys'], [15, 18, 'syks'], [12, 11, 'kk'], [12, 19, 'kk'],
        [16, 10, 'bbbs'], [16, 18, 'sbbb'], [19, 12, 'ssmmmmss'], [20, 12, 'ssmoomss'], [21, 12, 'sssmmsss'], ...twinkle(10, 3), ...twinkle(14, 30)],
      [[13, 10, 'skYs'], [13, 18, 'sYks'], [14, 10, 'kYyY'], [14, 18, 'YyYk'], [15, 10, 'skYs'], [15, 18, 'sYks'], [12, 11, 'kk'], [12, 19, 'kk'],
        [16, 10, 'bbbs'], [16, 18, 'sbbb'], [19, 12, 'ssmmmmss'], [20, 12, 'ssmoomss'], [21, 12, 'sssmmsss'], ...plus(12, 2), ...plus(16, 30)],
    ], 3),
  },
  // Fired up, let's go: lids set, eyes bright, a big toothy grin, a crackle of energy at her sides.
  pumped: {
    frames: hold([
      [[12, 10, 'kkss'], [12, 18, 'sskk'], [13, 10, 'skkk'], [13, 18, 'kkks'], [14, 10, 'seEi'], [14, 18, 'eEis'], [15, 10, 'seEI'], [15, 18, 'eEIs'],
        [16, 10, 'bbss'], [16, 20, 'bb'], [19, 12, 'mmmmmmmm'], [20, 12, 'mEEEEEEm'], [21, 12, 'smooooms'], [22, 13, 'smmmms'],
        [10, 4, 'y'], [12, 2, 'yy'], [14, 4, 'y'], [10, 30, 'y'], [12, 29, 'yy'], [14, 30, 'y']],
      [[12, 10, 'kkss'], [12, 18, 'sskk'], [13, 10, 'skkk'], [13, 18, 'kkks'], [14, 10, 'seEi'], [14, 18, 'eEis'], [15, 10, 'seEI'], [15, 18, 'eEIs'],
        [16, 10, 'bbss'], [16, 20, 'bb'], [19, 12, 'mmmmmmmm'], [20, 12, 'mEEEEEEm'], [21, 12, 'smooooms'], [22, 13, 'smmmms'],
        [9, 3, 'y'], [11, 1, 'yy'], [13, 3, 'Y'], [11, 30, 'Y'], [13, 29, 'yy'], [15, 31, 'y']],
    ], 2),
  },
  // Frightened out of her wits: gone white, gloom lines down her brow, eyes all white with pinprick pupils
  // jittering, mouth shaking, sweat.
  terrified: {
    tint: [[...V_FACE, 's', 'x'], [...V_FACE, 'S', 'x']],
    frames: [
      [...vGloom, ...vWideWhite(0), [16, 10, 'xxxx'], [16, 18, 'xxxx'], [19, 12, 'xxxxxxxx'], [20, 12, 'xmxmmxmx'], [21, 12, 'mxmxxmxm'], ...drop(12, 23), ...drop(16, 4)],
      [...vGloom, ...vWideWhite(1), [16, 10, 'xxxx'], [16, 18, 'xxxx'], [19, 12, 'xxxxxxxx'], [20, 12, 'mxmxxmxm'], [21, 12, 'xmxmmxmx'], ...drop(13, 23), ...drop(17, 4)],
    ],
  },
  // Hollow: the colour gone out of her, gloom over her brow, eyes dull with no light in them, shadows under them,
  // mouth turned down.
  depressed: {
    tint: [[...V_FACE, 's', 'x']],
    patches: [...vGloom, [13, 10, 'xxxx'], [13, 18, 'xxxx'], [14, 10, 'kkkk'], [14, 18, 'kkkk'], [15, 10, 'xeii'], [15, 18, 'iiex'],
      [16, 10, 'xVvx'], [16, 18, 'xvVx'], [19, 12, 'xxxxxxxx'], [20, 12, 'xxxxxxxx'], [21, 12, 'xxmmmmxx'], [22, 13, 'mSSSSm']],
  },
  // Heart in pieces: eyes squeezed shut, the tears running and running, mouth trembling open.
  heartbroken: {
    closed: true,
    frames: [0, 1, 2].map((k) => [
      ...vSadLids, [14, 10, 'ssss'], [14, 18, 'ssss'], [15, 10, 'kkkk'], [15, 18, 'kkkk'], [16, 10, 'tbbs'], [16, 18, 'sbbt'],
      [19, 12, 'ssmmmmss'], [20, 12, k % 2 ? 'smoooms' + 's' : 'smooooms'], [21, 12, k % 2 ? 'mssssssm' : 'smsssssm'],
      [17 + k, 10, 'T'], [18 + k, 10, 't'], [17 + ((k + 1) % 3), 21, 'T'], [18 + ((k + 1) % 3), 21, 't'], [20 + k, 11, 't'], [20 + ((k + 2) % 3), 20, 't'],
    ]),
  },
  // Losing it: eyes all white, mouth wide open screaming, sweat flying off both sides.
  panicked: {
    frames: [
      [...vWideWhite(0), [19, 12, 'smmmmmms'], [20, 12, 'moooooom'], [21, 12, 'moooooom'], [22, 13, 'mmmmmm'], ...drop(10, 4), ...drop(14, 2), ...drop(9, 30), ...drop(13, 31)],
      [...vWideWhite(1), [19, 12, 'smmmmmms'], [20, 12, 'moooooom'], [21, 12, 'moooooom'], [22, 13, 'mmmmmm'], ...drop(8, 3), ...drop(12, 1), ...drop(11, 29), ...drop(15, 30)],
    ],
  },
  // Mortified: red from ear to ear, eyes screwed into > <, a wobbly mouth, steam coming off the top of her head.
  flustered: {
    closed: true,
    tint: [[16, 19, 10, 21, 's', 'B']],
    frames: hold([0, 1].map((k) => [
      [13, 10, 'kkss'], [13, 18, 'sskk'], [14, 10, 'sskk'], [14, 18, 'kkss'], [15, 10, 'kkss'], [15, 18, 'sskk'], [16, 10, 'bbbb'], [16, 18, 'bbbb'],
      [19, 12, 'BBBBBBBB'], [20, 12, 'BmBmBmBB'], [21, 12, 'mBmBmBmB'],
      ...(k ? puff(7, 2) : puff(9, 3)), ...(k ? twinkle(12, 30, 'E') : puff(10, 29)),
    ]), 2),
  },
  // Utterly flat. Two lines for eyes, one for a mouth. Ves's driest face.
  deadpan: {
    closed: true,
    patches: [[13, 10, 'ssss'], [13, 18, 'ssss'], [14, 10, 'kkkk'], [14, 18, 'kkkk'], [15, 10, 'ssss'], [15, 18, 'ssss'], [16, 10, 'ssss'], [16, 18, 'ssss'],
      [19, 12, 'ssssssss'], [20, 12, 'ssmmmmss'], [21, 12, 'ssssssss']],
  },
  // Rolling her eyes so hard: irises up under the lids, the whites below, a grimace, a big sweat drop.
  exasperated: {
    patches: [[13, 10, 'kkkk'], [13, 18, 'kkkk'], [14, 10, 'sieE'], [14, 18, 'Eeis'], [15, 10, 'sEEs'], [15, 18, 'sEEs'],
      [19, 12, 'ssssssss'], [20, 12, 'sssmmmms'], [21, 12, 'ssmsssss'], [10, 22, 'T'], [11, 22, 't'], [12, 22, 't'], [11, 23, 't']],
  },
  // Ugh: gone a bit green, one eye screwed up, the other brow hauled down, mouth twisted.
  disgusted: {
    tint: [[17, 21, 11, 20, 's', 'q']],
    patches: [[12, 18, 'kkks'], [13, 10, 'ssss'], [13, 18, 'skkk'], [14, 10, 'kkkk'], [15, 10, 'ssss'], [14, 18, 'eiis'], [19, 12, 'qqqqqqqq'], [20, 12, 'qmqmmqmq'], [21, 12, 'mqqqqqqm']],
  },
  // A sulk: glaring sideways under lowered lids, cheeks puffed and pink, lips pushed out.
  pout: {
    patches: [[12, 10, 'kkss'], [12, 18, 'sskk'], [13, 10, 'skkk'], [13, 18, 'kkks'], [14, 10, 'ssei'], [14, 18, 'seis'], [15, 10, 'ssss'], [15, 18, 'ssss'],
      [16, 10, 'bbbb'], [16, 18, 'bbbb'], [17, 10, 'bbs'], [17, 19, 'sbb'], [19, 12, 'ssssssss'], [20, 12, 'ssssmmss'], [21, 12, 'sssmoms' + 's'], [22, 13, 'SSmmSS']],
  },
  // Crying because it's good: eyes crinkled, brimming, tears on her cheeks, and smiling through it.
  happy_tears: {
    patches: [[14, 10, 'seET'], [14, 18, 'TEis'], [15, 10, 'skkk'], [15, 18, 'kkks'], [16, 10, 'tbbs'], [16, 18, 'sbbt'], [17, 10, 't'], [17, 21, 't'], [18, 10, 't'],
      [19, 12, 'smssssms'], [20, 12, 'ssmmmmss'], [21, 12, 'ssssssss']],
  },
  // Phew: eyes closed soft, shoulders down (you can tell), a small smile, the last drop of sweat.
  relieved: {
    closed: true,
    patches: [[13, 10, 'ssss'], [13, 18, 'ssss'], [14, 10, 'ssss'], [14, 18, 'ssss'], [15, 10, 'kkkk'], [15, 18, 'kkkk'], [16, 10, 'bbbs'], [16, 18, 'sbbb'],
      [19, 12, 'ssssssss'], [20, 12, 'smssssms'], [21, 12, 'ssmmmmss'], ...drop(13, 23)],
  },
  // Spinning: eyes gone to whirls, turning; mouth all over the place; little stars going round her head.
  dizzy: {
    closed: true,
    frames: [0, 1, 2, 3].map((k) => {
      const ring = [['kkk', 'kes', 'kkk'], ['kkk', 'kek', 'skk'], ['kkk', 'sek', 'kkk'], ['skk', 'kek', 'kkk']][k];
      const ringR = [ring[0].split('').reverse().join(''), ring[1].split('').reverse().join(''), ring[2].split('').reverse().join('')];
      const stars = [[[8, 4], [6, 28]], [[6, 7], [9, 30]], [[9, 2], [7, 27]], [[7, 5], [10, 29]]][k];
      return [[12, 10, 'ssss'], [12, 18, 'ssss'], [13, 10, 's' + ring[0]], [14, 10, 's' + ring[1]], [15, 10, 's' + ring[2]],
        [13, 18, ringR[0] + 's'], [14, 18, ringR[1] + 's'], [15, 18, ringR[2] + 's'],
        [19, 12, 'ssssssss'], [20, 12, k % 2 ? 'smsmmsms' : 'msmssmsm'], [21, 12, 'ssssssss'],
        ...twinkle(stars[0][0], stars[0][1]), ...twinkle(stars[1][0], stars[1][1], 'y')];
    }),
  },
  // Past furious: a shadow over her eyes with two white points in it, teeth clenched, red, and the anger mark
  // throbbing on her brow.
  rage: {
    frames: hold([1, 0].map((big) => [
      [12, 10, 'VVss'], [12, 18, 'ssVV'], [13, 10, 'VVVV'], [13, 18, 'VVVV'], [14, 10, 'VVEV'], [14, 18, 'VEVV'], [15, 10, 'skkk'], [15, 18, 'kkks'],
      [16, 10, 'bbbb'], [16, 18, 'bbbb'], [19, 12, 'mmmmmmmm'], [20, 12, 'mEkEkEkm'], [21, 12, 'smmmmmms'],
      ...vein(10, 20, big),
    ]), 3),
  },
  // Jaw on the floor: eyes gone to dots in white, mouth dropped open a mile.
  shocked: {
    patches: [...vWideWhite(0), [16, 10, 'ssss'], [16, 18, 'ssss'], [19, 13, 'smmmms'], [20, 13, 'moooom'], [21, 13, 'moooom'], [22, 13, 'moooom'], [23, 13, 'smmmms']],
  },
  // Ha ha... ha: eyes shut in a strained smile, the grin too wide and wobbling, sweat everywhere.
  nervous_laugh: {
    closed: true,
    patches: [...vHappyShut, [16, 10, 'ssss'], [16, 18, 'ssss'], [19, 12, 'mmmmmmmm'], [20, 12, 'mEmEmEmm'], [21, 12, 'smmmmmms'],
      ...drop(11, 23), ...drop(14, 4), ...drop(10, 29)],
  },
};

// =====================================================================================================
// BRAMBLE
// =====================================================================================================
const B_FACE = [13, 23, 10, 26];
const bBrowsUp = [[12, 11, 'dkkkh'], [12, 21, 'hkkks']];
const bBrowsWorry = [[12, 11, 'dsskh'], [12, 21, 'hksss'], [13, 11, 'skkss'], [13, 21, 'sskks']];
const bBrowsCross = [[12, 11, 'dkssh'], [12, 21, 'hdsks'], [13, 11, 'sskks'], [13, 21, 'skkss']];
const bShutHappy = [[14, 11, 'sssss'], [14, 21, 'sssss'], [15, 11, 'sskss'], [15, 21, 'sskss'], [16, 11, 'sksks'], [16, 21, 'sksks'], [17, 11, 'sssss'], [17, 21, 'sssss']];
const bWideWhite = (p) => [[15, 11, 'sEEEs'], [15, 21, 'sEEEs'], [16, 11, p ? 'sEEes' : 'sEeEs'], [16, 21, p ? 'sEEes' : 'sEeEs'], [17, 11, 'sEEEs'], [17, 21, 'sEEEs']];
const bGloom = [[13, 12, 'v'], [13, 14, 'v'], [13, 16, 'v'], [13, 18, 'v'], [13, 20, 'v'], [13, 22, 'v'], [13, 24, 'v'], [12, 16, 'V'], [12, 18, 'V'], [12, 20, 'V'], [11, 18, 'V']];
const bBigMouth = [[20, 13, 'smmmmmmmmms'], [21, 13, 'smoooooooms'], [22, 13, 'ssmonnnomss'], [23, 13, 'kssmmmmmssk']];

export const BRAMBLE_MORE_FACES = {
  // BEST DAY EVER: eyes squeezed shut, mouth as big as it goes, cheeks on fire, sparkles everywhere.
  ecstatic: {
    closed: true,
    frames: hold([
      [...bBrowsUp, ...bShutHappy, ...bBigMouth, [19, 10, 'bbbb'], [19, 23, 'bbbb'], ...plus(11, 3), ...twinkle(18, 1), ...plus(15, 29), ...twinkle(21, 30, 'y'), ...twinkle(9, 2, 'y')],
      [...bBrowsUp, ...bShutHappy, ...bBigMouth, [19, 10, 'bbbb'], [19, 23, 'bbbb'], ...plus(17, 3), ...twinkle(12, 1, 'y'), ...plus(20, 29), ...twinkle(14, 30), ...twinkle(23, 4, 'y')],
    ], 2),
  },
  // Stars in his eyes, mouth hanging open.
  starstruck: {
    frames: hold([
      [...bBrowsUp, [15, 11, 'sskss'], [15, 21, 'sskss'], [16, 11, 'skyks'], [16, 21, 'skyks'], [17, 11, 'sskss'], [17, 21, 'sskss'], [16, 12, 'yYy'], [16, 22, 'yYy'], [15, 13, 'y'], [15, 23, 'y'], [17, 13, 'y'], [17, 23, 'y'],
        [19, 10, 'bbb'], [19, 24, 'bbb'], [20, 13, 'ssssmmmssss'], [21, 13, 'sssmooomsss'], [22, 13, 'ssssmmmssss'], ...twinkle(11, 3), ...twinkle(16, 30)],
      [...bBrowsUp, [15, 11, 'sskss'], [15, 21, 'sskss'], [16, 11, 'skyks'], [16, 21, 'skyks'], [17, 11, 'sskss'], [17, 21, 'sskss'], [16, 12, 'YyY'], [16, 22, 'YyY'], [15, 13, 'Y'], [15, 23, 'Y'], [17, 13, 'Y'], [17, 23, 'Y'],
        [19, 10, 'bbb'], [19, 24, 'bbb'], [20, 13, 'ssssmmmssss'], [21, 13, 'sssmooomsss'], [22, 13, 'ssssmmmssss'], ...plus(14, 2), ...plus(18, 29)],
    ], 3),
  },
  // RARIN' TO GO: brows down hard, eyes blazing, the biggest toothy grin, energy crackling off him.
  pumped: {
    frames: hold([0, 1].map((k) => [
      ...bBrowsCross, [15, 11, 'seEis'], [15, 21, 'seEis'], [16, 11, 'siEIs'], [16, 21, 'siEIs'],
      [20, 13, 'smmmmmmmmms'], [21, 13, 'smEEEEEEEms'], [22, 13, 'smoooooooms'], [23, 13, 'kssmmmmmssk'], [19, 10, 'bbb'], [19, 24, 'bbb'],
      ...(k ? [[10, 2, 'y'], [12, 0, 'yy'], [14, 3, 'Y'], [14, 29, 'y'], [16, 30, 'yy'], [18, 28, 'Y']] : [[11, 3, 'Y'], [13, 1, 'yy'], [15, 4, 'y'], [13, 28, 'Y'], [15, 29, 'yy'], [17, 30, 'y']]),
    ]), 2),
  },
  // Scared stiff: gone white, gloom down his face, eyes all white jittering, teeth chattering, sweat.
  terrified: {
    tint: [[...B_FACE, 's', 'x'], [...B_FACE, 'S', 'x']],
    frames: [0, 1].map((k) => [
      ...bGloom, [12, 11, 'dxxkh'], [12, 21, 'hkxxx'], ...bWideWhite(k), [18, 11, 'xxxxx'], [18, 21, 'xxxxx'],
      [20, 13, 'xxxxxxxxxxx'], [21, 13, k ? 'xmEmEmEmExx' : 'xxmEmEmEmEx'], [22, 13, 'xxmmmmmmmxx'], ...drop(13 + k, 28), ...drop(15 - k, 3),
    ]),
  },
  // Flattened: the bounce gone out of him. Gloom, grey, dull eyes cast down, mouth turned down.
  depressed: {
    tint: [[...B_FACE, 's', 'x']],
    patches: [...bGloom, [12, 11, 'dxxkh'], [12, 21, 'hkxxx'], [14, 11, 'xxxxx'], [14, 21, 'xxxxx'], [15, 11, 'xkkkx'], [15, 21, 'xkkkx'], [16, 11, 'xeiix'], [16, 21, 'xiiex'],
      [17, 11, 'xVvVx'], [17, 21, 'xVvVx'], [20, 13, 'xxxxxxxxxxx'], [21, 13, 'xxxxmmmxxxx'], [22, 13, 'xxxmxxxmxxx']],
  },
  // Wailing: eyes screwed shut, the tears pouring, mouth open and wobbling.
  heartbroken: {
    closed: true,
    frames: [0, 1, 2].map((k) => [
      ...bBrowsWorry, [14, 11, 'sssss'], [14, 21, 'sssss'], [15, 11, 'sssss'], [15, 21, 'sssss'], [16, 11, 'kkkkk'], [16, 21, 'kkkkk'], [17, 11, 'sTTss'], [17, 21, 'ssTTs'],
      [20, 13, 'ssssmmmssss'], [21, 13, k % 2 ? 'ssmoooooms' + 's' : 'sssmooomsss'], [22, 13, k % 2 ? 'smsssssssms' : 'ssmsssssmss'],
      [18 + k, 12, 'T'], [19 + k, 12, 't'], [18 + ((k + 1) % 3), 24, 'T'], [19 + ((k + 1) % 3), 24, 't'], [21 + k, 11, 't'], [21 + ((k + 2) % 3), 25, 't'],
    ]),
  },
  // AAAAA: eyes all white, mouth an enormous scream, sweat flying.
  panicked: {
    frames: [0, 1].map((k) => [
      [12, 11, 'dsskh'], [12, 21, 'hksss'], ...bWideWhite(k), [19, 13, 'ssmmmmmmmss'], [20, 13, 'smoooooooms'], [21, 13, 'smoonnnooms'], [22, 13, 'smoooooooms'], [23, 13, 'kssmmmmmssk'],
      ...(k ? [...drop(10, 3), ...drop(14, 1), ...drop(13, 29), ...drop(17, 30)] : [...drop(12, 4), ...drop(16, 2), ...drop(11, 28), ...drop(15, 31)]),
    ]),
  },
  // Caught out and burning: red all over, eyes > <, a squiggly mouth, steam.
  flustered: {
    closed: true,
    tint: [[18, 22, 10, 26, 's', 'B']],
    frames: hold([0, 1].map((k) => [
      ...bBrowsWorry,
      [15, 11, 'skkss'], [15, 21, 'sskks'], [16, 11, 'ssskk'], [16, 21, 'kksss'], [17, 11, 'skkss'], [17, 21, 'sskks'], [19, 10, 'bbbb'], [19, 23, 'bbbb'],
      [21, 13, 'BBmBmBmBmBB'], [22, 13, 'BmBmBmBmBBB'],
      ...(k ? puff(9, 2) : puff(11, 3)), ...(k ? puff(14, 29) : twinkle(16, 30, 'E')),
    ]), 2),
  },
  // Straight face. He can't hold it long.
  deadpan: {
    closed: true,
    patches: [[12, 11, 'dhhhh'], [12, 21, 'hhhhs'], [13, 11, 'skkks'], [13, 21, 'skkks'], [14, 11, 'sssss'], [14, 21, 'sssss'], [15, 11, 'sssss'], [15, 21, 'sssss'],
      [16, 11, 'skkks'], [16, 21, 'skkks'], [17, 11, 'sssss'], [17, 21, 'sssss'], [20, 13, 'sssssssssss'], [21, 13, 'sssmmmmmsss']],
  },
  // Ugh, grown-ups: eyes rolled up, a grimace, a sweat drop.
  exasperated: {
    patches: [[12, 11, 'dkkkh'], [12, 21, 'hkkks'], [14, 11, 'skkks'], [14, 21, 'skkks'], [15, 11, 'seies'], [15, 21, 'seies'], [16, 11, 'sEEEs'], [16, 21, 'sEEEs'], [17, 11, 'sssss'], [17, 21, 'sssss'],
      [20, 13, 'sssssssssss'], [21, 13, 'ssssssmmmms'], [22, 13, 'ssssmssssss'], [11, 27, 'T'], [12, 27, 't'], [13, 27, 't']],
  },
  // BLEH: green, one eye screwed up, tongue out.
  disgusted: {
    tint: [[19, 23, 12, 24, 's', 'q']],
    patches: [[12, 21, 'hkkks'], [13, 11, 'skkks'], [14, 11, 'sssss'], [15, 11, 'skkks'], [16, 11, 'sssss'], [15, 21, 'seEis'],
      [20, 13, 'qqmmmmmmmqq'], [21, 13, 'qmoooooomqq'], [22, 13, 'qqmnnnmqqqq'], [23, 13, 'kqqmnmqqqqk']],
  },
  // A big sulk: brows down, glaring off to the side, cheeks blown out, bottom lip out.
  pout: {
    patches: [...bBrowsCross, [15, 11, 'skkks'], [15, 21, 'skkks'], [16, 11, 'sssei'], [16, 21, 'sssei'], [17, 11, 'sssss'], [17, 21, 'sssss'],
      [19, 9, 'bbbb'], [19, 23, 'bbbb'], [20, 10, 'bb'], [20, 25, 'bb'], [20, 13, 'sssssssssss'], [21, 13, 'ssssmmmssss'], [22, 13, 'sssmnnnmsss'], [23, 13, 'kssssmssssk']],
  },
  // Blubbing, but happy: eyes crinkled and running, grinning through it.
  happy_tears: {
    patches: [...bBrowsWorry, [16, 11, 'skkks'], [16, 21, 'skkks'], [15, 11, 'sTTss'], [15, 21, 'ssTTs'], [17, 11, 'tssss'], [17, 21, 'sssst'], [18, 11, 't'], [18, 25, 't'], [19, 10, 't'], [19, 26, 't'],
      [20, 13, 'smmmmmmmmms'], [21, 13, 'smEEEEEEEms'], [22, 13, 'ssmmmmmmmss']],
  },
  // Phew: eyes shut, a big breath out, a small smile.
  relieved: {
    closed: true,
    patches: [...bBrowsWorry, [14, 11, 'sssss'], [14, 21, 'sssss'], [15, 11, 'sssss'], [15, 21, 'sssss'], [16, 11, 'kkkkk'], [16, 21, 'kkkkk'], [17, 11, 'sssss'], [17, 21, 'sssss'],
      [20, 13, 'ssmssssssms'], [21, 13, 'sssmmmmmsss'], ...drop(12, 27)],
  },
  // Round and round: eyes gone to whirls, mouth wobbling, stars circling.
  dizzy: {
    closed: true,
    frames: [0, 1, 2, 3].map((k) => {
      const ring = [['kkk', 'kes', 'kkk'], ['kkk', 'kek', 'skk'], ['kkk', 'sek', 'kkk'], ['skk', 'kek', 'kkk']][k];
      const stars = [[[9, 3], [12, 29]], [[7, 6], [14, 30]], [[10, 1], [11, 28]], [[8, 4], [15, 29]]][k];
      return [[12, 11, 'dhhhh'], [12, 21, 'hhhhs'], [14, 11, 'sssss'], [14, 21, 'sssss'],
        [15, 11, `s${ring[0]}s`], [16, 11, `s${ring[1]}s`], [17, 11, `s${ring[2]}s`],
        [15, 21, `s${ring[0]}s`], [16, 21, `s${ring[1]}s`], [17, 21, `s${ring[2]}s`],
        [20, 13, 'sssssssssss'], [21, 13, k % 2 ? 'ssmsmsmsmss' : 'smsmsmsmsms'], [22, 13, 'sssssssssss'],
        ...twinkle(stars[0][0], stars[0][1]), ...twinkle(stars[1][0], stars[1][1], 'y')];
    }),
  },
  // HOPPING MAD: shadow over his eyes with two white points, teeth bared, red, the anger mark throbbing.
  rage: {
    frames: hold([1, 0].map((big) => [
      [12, 11, 'dkssh'], [12, 21, 'hdsks'], [13, 11, 'sskks'], [13, 21, 'skkss'], [14, 11, 'sVVVs'], [14, 21, 'sVVVs'], [15, 11, 'sVEVs'], [15, 21, 'sVEVs'], [16, 11, 'skkks'], [16, 21, 'skkks'], [17, 11, 'sssss'], [17, 21, 'sssss'],
      [19, 10, 'bbbb'], [19, 23, 'bbbb'], [20, 13, 'smmmmmmmmms'], [21, 13, 'smEkEkEkEms'], [22, 13, 'smmmmmmmmms'],
      ...vein(9, 22, big),
    ]), 3),
  },
  // Jaw on the floor.
  shocked: {
    patches: [...bBrowsUp, ...bWideWhite(0), [20, 13, 'sssssmsssss'], [21, 13, 'ssssmomssss'], [22, 13, 'sssmooomsss'], [23, 13, 'kssmooomssk'], [24, 17, 'mmm']],
  },
  // Hehe... heh: eyes shut, grin stretched too wide, sweat.
  nervous_laugh: {
    closed: true,
    patches: [...bBrowsWorry, ...bShutHappy, [20, 13, 'smmmmmmmmms'], [21, 13, 'smEmEmEmEms'], [22, 13, 'ssmmmmmmmss'], ...drop(11, 27), ...drop(14, 3), ...drop(16, 29)],
  },
  // Food. Eyes on it, shining, mouth open, drool.
  hungry: {
    frames: hold([0, 1].map((k) => [
      ...bBrowsUp, [15, 11, 'seEEs'], [15, 21, 'seEEs'], [16, 11, 'siEis'], [16, 21, 'siEis'], [19, 10, 'bbb'], [19, 24, 'bbb'],
      [20, 13, 'ssmmmmmmmss'], [21, 13, 'smoooooooms'], [22, 13, 'ssmonnnoms' + 's'], [23, 13, 'kssmmmmtssk'], [24, 20, k ? 't' : 'T'], ...(k ? [[25, 20, 't']] : []),
    ]), 3),
  },
  // Too pleased with himself by half: eyes shut, chin up, a huge smirk, a sparkle off his teeth.
  smug_kid: {
    closed: true,
    frames: hold([0, 1].map((k) => [
      ...bBrowsUp, [14, 11, 'sssss'], [14, 21, 'sssss'], [15, 11, 'sssss'], [15, 21, 'sssss'], [16, 11, 'skkks'], [16, 21, 'skkks'], [17, 11, 'ksssk'], [17, 21, 'ksssk'],
      [19, 10, 'bbb'], [19, 24, 'bbb'], [20, 13, 'ssssssssmms'], [21, 13, 'ssmmmmmmEms'], [22, 13, 'sssssmmmmss'],
      ...(k ? plus(21, 26) : twinkle(21, 26)),
    ]), 3),
  },
  // Trying very hard not to cry: wobbling lip, eyes brimming, a sniff.
  sniffly: {
    patches: [...bBrowsWorry, [15, 11, 'sTTTs'], [15, 21, 'sTTTs'], [16, 11, 'siIis'], [16, 21, 'siIis'], [17, 11, 'sTiTs'], [17, 21, 'sTiTs'],
      [19, 17, 'bSb'], [20, 13, 'sssssssssss'], [21, 13, 'sssmsmsmsss'], [22, 13, 'ssmsssssmss']],
  },
};

// New colours, added to both portraits' palettes.
export const MORE_FACE_COLOURS = {
  y: '#ffd86a', // sparkle, gold
  Y: '#fff6d0', // sparkle's bright core
  v: '#7a6aa8', // gloom lines
  V: '#3a3058', // gloom, deep shadow over the eyes
  a: '#e83a3a', // the anger mark
  x: '#f0dfd2', // skin gone pale
  q: '#e0dcae', // skin gone green
  B: '#f8c0ae', // flushed all over
};
