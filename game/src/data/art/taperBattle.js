// (draft) Mother Taper in battle: how she goes when it ends, made from her own
// sprite (PROP_SPRITES.taper, 16x29, in props.js) a few pixels at a time.
//   death   the last blow staggers her: her flame whips side to side, gutters
//           down almost to nothing, catches again, small; her eyes close and
//           she sags, the wax settling a row at a time, until she's down on
//           one knee (taper_kneel, her beatenSprite, where taper_defeated
//           picks her up and her flame goes out for good).
//   spared  her flame jumps up bright, she bobs (a little curtsey of relief),
//           eyes shut, and straightens, standing as she was (taper_spared
//           starts with her standing there).
import { PROP_SPRITES } from './props.js';

const STAND = PROP_SPRITES.taper;
const KNEEL = PROP_SPRITES.taper_kneel;
const BLANK = '................';

// Her flame, rows 0-3 (the wick is row 4). `w` is the palette's wood brown:
// a flame burning dull.
const FLAMES = {
  still: ['.......nn.......', '......nNNn......', '......nNNn......', '.......nn.......'],
  left: ['.....nn.........', '......nNn.......', '......nNNn......', '.......nn.......'],
  right: ['.........nn.....', '.......nNn......', '......nNNn......', '.......nn.......'],
  tall: ['......nNn.......', '......nNNn......', '......nNNn......', '.......nn.......'],
  low: [BLANK, '.......nn.......', '......nNNn......', '.......nn.......'],
  small: [BLANK, BLANK, '.......nn.......', '.......nn.......'],
  dull: [BLANK, BLANK, '........w.......', '.......nw.......'],
  ember: [BLANK, BLANK, BLANK, '.......w........'],
};

function pose({ flame = 'still', lean = 0, eyes = 'open', sink = 0 } = {}) {
  let rows = [...STAND];
  rows.splice(0, 4, ...FLAMES[flame]);
  // Eyes: open dots, or shut (two-pixel lids, as on her kneeling sprite).
  if (eyes === 'shut') rows[8] = '..kxkkxxxkkXXk..';
  // Her head and flame lean a pixel (the wax below stays in its dish).
  if (lean) {
    for (let y = 0; y <= 11; y++) rows[y] = lean > 0 ? `.${rows[y].slice(0, -1)}` : `${rows[y].slice(1)}.`;
  }
  // Sagging: rows of plain wax go out of her middle, everything above drops.
  const drop = [21, 20, 22].slice(0, sink);
  if (sink) {
    const upper = rows.slice(0, 25).filter((_, y) => !drop.includes(y));
    rows = [...Array(sink).fill(BLANK), ...upper, ...rows.slice(25)];
  }
  return rows;
}

export const TAPER_ANIM = {
  death: {
    fps: 8,
    frames: [
      // (Mostly under the finale's flash: the blow still ringing through her.)
      pose({ flame: 'tall', lean: 1 }),
      pose({ flame: 'right', lean: 1 }),
      pose({ flame: 'left', lean: -1 }),
      pose({ flame: 'tall' }),
      pose({ flame: 'right', lean: 1 }),
      pose({ flame: 'right', lean: 1 }),
      pose({ flame: 'left', lean: -1 }),
      pose({ flame: 'left', lean: -1 }),
      pose({ flame: 'tall' }),
      pose({ flame: 'right', lean: 1 }),
      pose({ flame: 'low' }),
      pose({ flame: 'low', eyes: 'shut' }),
      pose({ flame: 'small', eyes: 'shut' }),
      pose({ flame: 'dull', eyes: 'shut' }),
      pose({ flame: 'ember', eyes: 'shut' }),
      pose({ flame: 'ember', eyes: 'shut' }),
      pose({ flame: 'ember', eyes: 'shut', sink: 1 }),
      pose({ flame: 'ember', eyes: 'shut', sink: 1 }),
      pose({ flame: 'dull', eyes: 'shut', sink: 1 }),
      pose({ flame: 'small', eyes: 'shut', sink: 2 }),
      pose({ flame: 'small', eyes: 'shut', sink: 2, lean: 1 }),
      pose({ flame: 'small', eyes: 'shut', sink: 3, lean: 1 }),
      pose({ flame: 'small', eyes: 'shut', sink: 3, lean: 1 }),
      KNEEL,
      KNEEL,
    ],
  },
  spared: {
    fps: 7,
    frames: [
      pose(),
      pose({ flame: 'tall' }),
      pose({ flame: 'tall', eyes: 'shut' }),
      pose({ flame: 'still', eyes: 'shut', sink: 1 }),
      pose({ flame: 'still', eyes: 'shut', sink: 2 }),
      pose({ flame: 'left', eyes: 'shut', sink: 2 }),
      pose({ flame: 'still', eyes: 'shut', sink: 2 }),
      pose({ flame: 'right', eyes: 'shut', sink: 1 }),
      pose({ flame: 'tall', eyes: 'shut' }),
      pose({ eyes: 'shut' }),
      pose({ eyes: 'shut' }),
      pose({ eyes: 'shut' }),
      pose(),
      STAND,
    ],
  },
};
