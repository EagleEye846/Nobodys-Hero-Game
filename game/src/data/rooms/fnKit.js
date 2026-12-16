// (draft, 14 Dec 2026) Shared bits for the FESTIVAL NIGHT rooms (fn_*, chapter 7 area 12). Each outdoor fn room is
// its Whitewall day room's map at dusk: `nightProps` keeps the day room's buildings and fixtures (shop fronts,
// chimneys, barrels, the trough, the blossom tree...) and drops its day folk, pigeons, the festival "going up" and
// the lit lamps (no lantern is lit tonight: "for after"). Kept props lose their day words (the day room's text file
// isn't the night's) unless NIGHT_TEXT gives them night words in interactions/festival.txt.

export const DECOR = { walkable: true, decor: true };
export const FLAT = { walkable: true, decor: true, flat: true };

// What the night room drops from its day room, by sprite.
const DROP = /^(c7f_|st_cat|r2r_|wwp_festival_poles|wwp_stall_|wwp_lantern_string|wwp_ladder_man|wwp_pigeons|wwp_notice_board|mtp_lantern_hook|mtp_lantern_post|wwp_brolly_stall|tgp_stall|pft_sweets_stall|mtp_fish_stall)/;

// The day's words for a thing, and the night's (all in interactions/festival.txt).
const NIGHT_TEXT = {
  shop_shut: 'fn_shop_front', shop_lacquer: 'fn_shop_front', shop_tall: 'fn_shop_front', shop_rice: 'fn_shop_front',
  shop_combs: 'fn_shop_front', shop_paper: 'fn_shop_front', shop_noodles: 'fn_shop_front', shop_masks: 'fn_shop_front',
  shop_files: 'fn_shop_front', shop_knives: 'fn_shop_front', inn_front: 'fn_inn_front',
  festival_crates: 'fn_crates', rice_bales: 'fn_rice_bales', trough_cat: 'fn_trough_cat', fish_cart: 'fn_carp_cart',
  blossom_tree: 'fn_blossom_tree', town_wall: 'fn_town_wall', smithy: 'fn_smithy', forge_front: 'fn_forge_front',
  armourer_front: 'fn_armourer_front', water_wheel: 'fn_water_wheel', quench_barrel: 'fn_quench_barrel',
  blade_rack: 'fn_blade_rack', far_cat: 'fn_far_cat',
};

export function nightProps(day, { drop = [] } = {}) {
  const gone = (p) => DROP.test(p.sprite) || drop.some(([x, y, sprite]) => p.x === x && p.y === y && (!sprite || p.sprite === sprite));
  return day.props.filter((p) => !gone(p)).map((p) => {
    const q = { ...p };
    delete q.floats; delete q.floatEvery; delete q.cast; delete q.after; delete q.until;
    if (q.text) { if (NIGHT_TEXT[q.text]) q.text = NIGHT_TEXT[q.text]; else delete q.text; }
    return q;
  });
}

// The night's tile words (every fn street shares them).
export const NIGHT_TILE_TEXTS = {
  '5': 'fn_house_wall', '6': 'fn_shutters', '8': 'fn_blue_door', '7': 'fn_roofs', e: 'fn_roofs', F: 'fn_planter',
  '#': 'fn_town_wall', f: 'fn_town_wall',
};

// The light: dusk until you've signed up (hour 1), then the stalls (hour 2). Later hours come with later batches.
export const NIGHT_LIGHT = { lamplight: { night: 0.8 }, dayNight: 0.53, dayNightWhile: [{ after: 'fn_signed', hour: 0.58 }] };

// A streamer line (two poles; you walk under the rope between them).
export const STREAMERS = (x, y, speed = 0.32, more = {}) => ({ sprite: 'fnp_streamer_line', x, y, animation: 'fnp_streamer_line', speed, walkable: true, solidSides: 5, text: 'fn_streamers', after: 'fn_wave_1', ...more });
// A cooking fire, with its warm light.
export const COOKFIRE = (x, y, speed = 0.18, more = {}) => ({
  sprite: 'fnp_cookfire', x, y, animation: 'fnp_cookfire', speed, text: 'fn_cookfire',
  glow: [{ dy: -12, bloom: 10, strength: 0.6, flicker: 0.8, color: '255, 150, 70' }, { dy: 4, pool: 64, strength: 0.45, flicker: 0.7, color: '255, 140, 60' }],
  ...more,
});
// A masked townsperson: fox_cat, oni_bear, carp_otter, tiger_dog, cat_rabbit, smile_mouse, rabbit_tanuki, brolly_seal.
export const MASKED = (who, x, y, text, more = {}) => ({ sprite: `fnf_${who}`, x, y, animation: `fnf_${who}`, speed: 0.45, text, floats: `${text}_floats`, floatEvery: 9, ...more });
// The firework-maker's test pops over the roofs.
export const TEST_POP = (x, y, speed = 0.3) => ({ sprite: 'fnp_test_pop', x, y, animation: 'fnp_test_pop', speed, ...DECOR });
