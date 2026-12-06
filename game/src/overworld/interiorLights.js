// (draft) Interior lighting pass, chapters 1-5: lights for lit things that had
// none. The same colours as lamplight.js, so a candle is a candle everywhere:
// fire 255,128,48 / lantern 255,156,68 / candle 255,180,92. Lit lamps and
// lanterns waver a little (0.2-0.4), candles and fires more (0.5+), glass and
// crystal not at all. Placed from the middle of the foot of the prop's first tile.
const FIRE = '255, 128, 48';
const LAMP = '255, 156, 68';
const CANDLE = '255, 180, 92';
const BEAM = '255, 214, 120';

// For lamplit rooms (merged into PROP_GLOWS in lamplight.js).
export const INTERIOR_GLOWS = {
  // The fisher's lantern on its post (Sunnyside's sea caves): the lantern hangs out to the right.
  sy_fisher_lantern: [
    { dx: 4, dy: -4, bloom: 10, strength: 0.6, flicker: 0.3, color: LAMP },
    { dx: 3, dy: 2, pool: 48, strength: 0.5, flicker: 0.2, color: LAMP },
  ],
  // Merrow's candle ledge (the belfry): one candle in a cage on an iron post.
  mw_candle_ledge: [
    { dy: -8, bloom: 9, strength: 0.6, flicker: 0.6, color: CANDLE },
    { dy: -2, pool: 44, strength: 0.5, flicker: 0.5, color: CANDLE },
  ],
  // The Last Light's great lamp while it burns (Corrie's fight): a drum of glass 68 px across.
  tr_lamp_lit: [
    { dy: 14, bloom: 38, strength: 0.7, flicker: 0.15, color: BEAM },
    { dy: 14, pool: 140, strength: 0.55, flicker: 0.15, color: BEAM },
  ],
  // The Hushwood rummage's strings of mismatched lamps (two tiles wide): a small bloom each, a pool under two.
  lantern_string: [
    { dx: -10, dy: -3, bloom: 7, strength: 0.55, flicker: 0.5, color: LAMP },
    { dx: -5, dy: -3, bloom: 7, strength: 0.5, flicker: 0.5, color: CANDLE },
    { dx: 1, dy: -3, bloom: 7, strength: 0.55, flicker: 0.5, color: FIRE },
    { dx: 7, dy: -3, bloom: 7, strength: 0.5, flicker: 0.5, color: CANDLE },
    { dx: -8, dy: 6, pool: 56, strength: 0.4, flicker: 0.35, color: LAMP },
    { dx: 4, dy: 6, pool: 56, strength: 0.4, flicker: 0.35, color: LAMP },
  ],
};

// For dark rooms (caves): [radius, strength, colour?] merged into PROP_LIGHTS in room.js.
export const INTERIOR_DARK_LIGHTS = {
  dp_candle_stub: [26, 0.14],
  r2v_candle_jar: [24, 0.12],
  sy_fisher_lantern: [34, 0.14],
  // A jar of glow-bugs: a cool green-gold, not a flame's orange.
  r3c_jar_lights: [28, 0.14, '190, 255, 150'],
};
