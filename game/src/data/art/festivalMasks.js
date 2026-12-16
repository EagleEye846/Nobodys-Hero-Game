// The party's festival masks (chapter 7, area 12, the parade: fn_14 once the sheets are off, fn_15, fn_16, until they
// come off in fn_17's scene 2.39). Fitted at the mask-maker's stall in fn_12 (src/data/scenes/festivalB.js,
// FN_MASK_FITTING): a plain paper mask with one brush-stroke smile for the hero, the stripy one ("It's a TIGER, Ves.
// Not a cat.") for Bramble, and nothing for Ves ("I have a face. I'm using it."). (draft, 15 Dec 2026)
//
// These are not prop sprites and use no palette characters: src/overworld/partyMasks.js finds the face in each party
// frame (its skin, its eyes) and paints it over, so a mask follows every walk frame, bob, squash and glance by itself.
// Each mask gives:
//   base, shade   the paper over every face pixel (shade on the lowest face pixel of each column)
//   front, side   details placed from the eye: [dx, dy, colour key]. Front: from the left eye (its top pixel). Side:
//                 from the eye, drawn as for a left-facing frame (mirrored for right-facing). A detail lands only
//                 where the frame already has a pixel (so it can sit in the hair, never in the air round the head).
//   cord          the tie seen from behind: one row across the back of the head, at `cordRow` rows below the first
//                 row of hair (`hair`: the hair colours that find it), with a knot in the middle.
// Colours are this file's own (written out as hex, not shared palette characters).

export const PARTY_MASKS = {
  // The hero: plain paper, a small smile in one stroke of ink.
  hero: {
    base: '#f4ecd8',
    shade: '#d6c8ae',
    colours: { i: '#7a4c48', m: '#b88a7a', h: '#fffaf0' },
    front: [
      // the smile
      [1, 1, 'i'], [2, 2, 'i'], [3, 2, 'i'], [4, 1, 'i'],
      // a little shine on the brow
      [1, -1, 'h'],
    ],
    side: [
      [0, 2, 'm'], [1, 1, 'm'],
      [0, -1, 'h'],
    ],
    cord: '#ddd0b4',
    knot: '#fffaf0',
    hair: ['#5b3a29'],
    cordRow: 5,
  },
  // Bramble: the tiger (a little like a cat). Gold paper, ink stripes, a white muzzle, two ears up in his hair.
  bramble: {
    base: '#f4ba3e',
    shade: '#cf8c28',
    colours: { s: '#2e1a22', w: '#f8f2e4', n: '#c0464c', e: '#f4ba3e' },
    front: [
      // ears, standing up out of his hair, with ink tips
      [-1, -2, 'e'], [-2, -2, 's'], [-1, -3, 's'], [5, -2, 'e'], [6, -2, 's'], [5, -3, 's'],
      // the forehead stripes (the tiger's king mark) and white brows
      [2, -1, 's'], [0, -1, 'w'], [4, -1, 'w'],
      // cheek stripes
      [-2, 1, 's'], [-2, 3, 's'], [6, 1, 's'], [6, 3, 's'],
      // the muzzle and nose, and the mouth line under it
      [1, 2, 'w'], [2, 2, 'n'], [3, 2, 'w'],
      [1, 3, 'w'], [2, 3, 's'], [3, 3, 'w'],
    ],
    side: [
      [2, -2, 'e'], [3, -2, 's'], [2, -3, 's'],
      [1, -1, 's'], [-1, -1, 'w'],
      [3, 1, 's'], [4, 2, 's'],
      [-1, 1, 'n'], [0, 2, 'w'], [1, 2, 'w'], [-1, 2, 'w'],
    ],
    cord: '#a8343c',
    knot: '#f4ba3e',
    hair: ['#e88a3c', '#b4501e'],
    cordRow: 6,
  },
};
