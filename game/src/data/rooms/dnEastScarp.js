// THE EAST SCARP: the edge of the downs. The turf runs out at a sheer drop, and below, close now, the red
// country lies laid out: black ground, glowing seams, smoke going straight up in the still air down there.
// The old road down the scarp has slid away. The way on is the miners' path down the side of the scarp to
// the Flint Pits' shaft head (area 10). A vista (`the_scarp`). Ferris's small boot prints at the very edge,
// sharp, that the wind hasn't filled. PUZZLE-FREE.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/downsTiles.js, the downs' look):
//   #  the top of a down   W  a chalk face   .  old turf   ,  ash drift   :  the chalk track   q  deep drift
//   O  a sarsen stone   R  fallen flints   f  a flint wall   b / B  chalk banks (12 / 24 high)
//   ~  the dew pond   /  the scarp (the land drops away)   X  the horse's lines, under the drift

export const DN_EAST_SCARP = {
  id: 'dn_east_scarp',
  name: 'THE EAST SCARP',
  area: 'ashroad',
  titleArea: 'downs',
  tileLook: 'downs',
  // (draft) "Up Where It Clears" (downsTheme.js): the downs' own song, a folk air on a fiddle and a whistle.
  music: 'downs',
  ambience: 'ash_flats',
  weather: { kind: 'ash_thin', flakes: 0.3, haze: 0.18, gusts: 1.4, embers: 0.1, fall: 0.8 },
  battleArea: 'ashroad_flats',
  vesWell: true,

  tiles: [
    '##########################////////',
    '########WWWWWWWWWWWWW#####////////',
    '#####WWW.............WWW#W////////',
    '####W.,,,...............W.////////',
    '##WW,,,,,,,...............////////',
    '#W....,,,.................////////',
    '#.........................////////',
    'W.........................////////',
    '.:::::....................////////',
    '.:::::::::................////////',
    '#....::::::...............////////',
    '#........:::..............////////',
    '##........::..............////////',
    '####......:::.............////////',
    '#####......::...........##////////',
    '########...::.....////////////////',
    '###########::#####////////////////',
    '###########::#####////////////////',
  ],

  playerStart: { x: 1, y: 8 },

  doors: [
    { x: 0, y: 8, w: 1, h: 2, to: 'dn_horse_hill', spawn: { x: 38, y: 10 } },
    // Down the miners' path to the Flint Pits' shaft head (area 10).
    { x: 11, y: 17, w: 2, h: 1, to: 'fp_shaft_head', spawn: { x: 11, y: 1 } },
  ],

  // (27 Nov 2026) No walk-on scene any more: the boot prints at the edge are an optional look (below).
  cutscenes: [
  ],

  textFile: 'interactions/downs.txt',
  props: [
    // Ferris's boot prints, right at the edge.
    // (27 Nov 2026) The first Z plays the_scarp (optional; the "!" copy), after that the plain words.
    { sprite: 'dn_boots', x: 25, y: 7, walkable: true, flat: true, text: 'small_boots', after: 'the_scarp' },
    { sprite: 'dn_boots', x: 25, y: 7, walkable: true, flat: true, text: 'small_boots', notice: true, playScene: 'the_scarp', until: 'the_scarp' },
    { sprite: 'dn_fingerpost', x: 13, y: 12, text: 'pits_post' },
    { sprite: 'dn_harebells', x: 5, y: 12, animation: 'dn_harebells', speed: 0.5, walkable: true, decor: true },
    { sprite: 'dn_skull', x: 20, y: 12, walkable: true, flat: true, text: 'sheep_skull' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 7 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_lean_snag', x: 7, y: 3, decor: true },
    { sprite: 'dn_hurdles', x: 15, y: 2, decor: true },
    { sprite: 'cl6_tuft_b', x: 15, y: 7, walkable: true, decor: true },
    { sprite: 'cl6_feathers', x: 14, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 22, y: 4, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch', x: 23, y: 4, walkable: true, flat: true, decor: true },
    { sprite: 'dn_skull', x: 7, y: 5, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'dn_down', W: 'dn_chalk', O: 'dn_sarsen', R: 'dn_flints', f: 'dn_wall', b: 'dn_bank', B: 'dn_bank', q: 'dn_deep', '~': 'dn_pond', '/': 'dn_scarp', X: 'dn_horse_line' },

  // A pugil hare and a gustling by the path down (x 3-8, rows 11-13), one fight; clear of the scene at x 19.
  npcs: [
    { enemy: 'pugil_hare', x: 5, y: 13, patrol: [3, 8], behaviour: 'patrol' },
    { enemy: 'gustling', x: 7, y: 11, patrol: [4, 9], behaviour: 'patrol' },
  ],
};
