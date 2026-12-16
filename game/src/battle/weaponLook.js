// (draft, 13 Dec 2026) What a party member's weapon looks like in battle.
//
// Done by weapon FAMILY (src/ui/gearFamilies.js works the family out from the
// weapon's name): each family has one drawing (src/data/art/battleWeapons.js)
// and its own FIGHT swing (src/battle/weaponMoves.js). Each weapon in a family
// only recolours its family's drawing: from a `look` on the weapon if it has
// one ({ head: [light, mid, shadow], wood: [light, dark], trim: [light, dark] },
// any of them), or else from the words in its name ("Bamboo Pike": a green
// shaft; "Sarsen Maul": a stone head; "Gold-Leaf Canopy": a gold canopy).
//
//   hero     BLADES sword, SPEARS spear, HAMMERS hammer, AXES axe, BOWS bow,
//            FISTS gauntlets, SHIELDS shield, OTHER sword; STAFFS a staff, or a
//            lantern, a bell, a tome or a trumpet by name. The Fallen Star keeps its own.
//   bramble  HAMMERS hammer (a slam); oars a wide sweep; everything else his hatchet (a chop).
//   vesper   always her mother's umbrella. The family says which part of it
//            the new piece recolours: a CANOPY the silk, RIBS the ribs, a
//            HANDLE the shaft and handle, a whole UMBRELLA the silk and handle.
//
// Only how it looks: nothing here touches damage or timing.

import { WEAPONS } from '../data/weapons.js';
import { gearFamily } from '../ui/gearFamilies.js';
import { FAMILY_ART } from '../data/art/battleWeapons.js';
import { KIT_WEAPONS } from '../data/art/partyBattle.js';

// The hero's families and the drawing (and swing) each one gets.
const HERO_STYLES = {
  BLADES: 'blade', SPEARS: 'spear', HAMMERS: 'hammer', AXES: 'axe',
  BOWS: 'bow', STAFFS: 'staff', SHIELDS: 'shield', FISTS: 'fists', OTHER: 'blade',
};
// (round two, 13 Dec 2026) STAFFS that aren't staffs: each its own drawing and swing.
const STAFF_STYLES = [[/lantern/, 'lantern'], [/bell/, 'bell'], [/tome|book/, 'tome'], [/trumpet|horn/, 'trumpet']];
// A lantern's glass and flame [glass, flame], by its name.
const GLASS = [
  [/cold|frost|glass/, ['#9ad8ff', '#e8fbff']],
  [/forge|ember|cinder/, ['#ff8c1a', '#ffd25e']],
];

// ---- recolours, from the words in a name (the first that matches wins, for each part) ----

// The head: [light, mid, shadow] (a blade, a hammer's head, a spearhead, a shield's face).
const HEADS = [
  [/glass|quartz|prism|crystal|glint|frost|coldlight/, ['#e8fbff', '#9adcf0', '#4a8ab0']],
  [/gold/, ['#fff0a0', '#f0c050', '#a87a20']],
  [/bronze|brass|bell|copper|kettle/, ['#f4cc80', '#c08a3a', '#7a5226']],
  [/flint/, ['#b8bcc4', '#6a6e78', '#3a3e48']],
  [/stone|sarsen|milepost|golem|cistern|statue|gatestone|saggar|dripstone|cairn|capstan/, ['#d0ccc4', '#9a968e', '#5e5a58']],
  [/ember|cinder|forge|banked|kiln|charcoal|lampblack|stoker|beacon/, ['#ffb070', '#5e5260', '#2e2834']],
  [/bone|whale/, ['#f4ecd8', '#d8ccb0', '#a0927a']],
  [/hollow|shadow/, ['#d8c8f8', '#7a6aa8', '#40345e']],
  [/sky|storm|cold/, ['#e8f4ff', '#8ab0e0', '#4a6aa8']],
  [/salt|brine|tide|anchor|captain|whaler|gaff|mooring/, ['#e8fbf4', '#a0c8c0', '#5a8a88']],
  [/ochre/, ['#f0b060', '#c07a3a', '#7a4a2a']],
  [/mallet|pestle|mochi|bridge/, ['#e0bc88', '#b08452', '#6b4a2a']],
  [/valley|folded|steel|duel|knight/, ['#f4f8ff', '#b8c8e0', '#6a7a98']],
];
// The wood: [light, dark] (a handle, a shaft, the bow, the staff).
const WOODS = [
  [/bamboo/, ['#d0d878', '#7a9040']],
  [/cherry|blossom|plum/, ['#b8604a', '#6a2e2a']],
  [/lacquer|shrine|ochre/, ['#c83a3a', '#7a1e1e']],
  [/ember|cinder|charcoal|forge|banked|lampblack|kiln/, ['#4a3a3a', '#2a2024']],
  [/drift|whale|glass.float|heron|quill/, ['#c8c0b0', '#8a8274']],
  [/oak|bog|heart|hearth|temple/, ['#6b4a2e', '#3e2a1a']],
  [/\bash|pine|willow|birch|pilgrim|hay|punt|ferry|reed|shepherd|downland|bamboo/, ['#c8a878', '#8a6a44']],
];
// A trim: [light, dark] (a sword's guard, a spear's binding, a shield's rim, the staff's stone).
const TRIMS = [
  [/gold|captain|knight|herald|lucky|statue|gatestone/, ['#f0c050', '#a87a20']],
  [/ember|cinder|forge|banked|kiln|beacon|fire|stoker/, ['#ff8c1a', '#a83a10']],
  [/sea|tide|brine|salt|whaler|anchor|glass.float|storm|river|canal/, ['#5fd0d0', '#2a7a8a']],
  [/blossom|cherry|plum|petal|mochi/, ['#ff9ac8', '#c05080']],
  [/matcha|tea|moss|willow|bamboo|shepherd/, ['#8ad07a', '#3a8a3a']],
  [/frost|cold|sky|ice/, ['#bfe8ff', '#5fa8d8']],
  [/bell|bronze|kettle/, ['#f4cc80', '#a8742a']],
  [/hollow|shadow/, ['#b07cff', '#5a3a9a']],
];

// Ves's umbrella: the silk [patch, silk, shade] by the colour in its name, the
// ribs [ribs] and the handle [shaft, handle].
const SILKS = [
  [/scarlet|lacquer|shrine/, ['#f08080', '#c03a3a', '#7a2424']],
  [/plum/, ['#c080b8', '#8a3a7e', '#56244e']],
  [/gold/, ['#fff4b0', '#e8b840', '#a07820']],
  [/blossom|cherry/, ['#ffd8e6', '#f08ab0', '#b05080']],
  [/prism|glowcap/, ['#d8fbff', '#6ad0e0', '#3a8aa8']],
  [/frost/, ['#f0fbff', '#a8d8f0', '#6a9ac0']],
  [/sunshade|daisy/, ['#fff8c8', '#f0d060', '#b09030']],
  [/owl|roost|tea/, ['#c8a070', '#8a6038', '#5a3a1e']],
  [/vellum|sail|whalebone/, ['#fffaf0', '#e8dcc0', '#a89878']],
  [/ash|sweep|lampblack|iron/, ['#8a8a96', '#4e4e5a', '#2a2a34']],
  [/storm|spindrift|ferry|lockkeeper|lookout/, ['#a8c8e0', '#5a7aa0', '#34486a']],
  [/fair.weather/, ['#ffe0a0', '#f0a040', '#b06020']],
  [/steel/, ['#d8e0ec', '#8a98b0', '#4e5a70']],
];
const RIBS = [
  [/bell|brass|bronze|glazed/, '#a8742a'],
  [/whale|bone/, '#d8ccb0'],
  [/bamboo/, '#7a9040'],
  [/lacquer/, '#7a1e1e'],
  [/iron|steel/, '#4e5a70'],
];
const HANDLES = [
  [/brass|bronze|rivet|forum/, ['#a8742a', '#f4cc80']],
  [/bog|hearth|crook|oak/, ['#4a3020', '#c08a4a']],
  [/lamp|wick/, ['#3a2e2a', '#ff8c1a']],
  [/iron|steel|ferrule/, ['#5a6070', '#d8e0ec']],
  [/weathervane|gold/, ['#7a4f2a', '#ffe070']],
  [/daisy/, ['#7a9040', '#ffffff']],
];

const pick = (table, name) => table.find(([test]) => test.test(name))?.[1] ?? null;

// ---- the looks, made once each ----

const LOOKS = new Map();
const ART = {};

// The art for a look's `kind` (what partyMoves.js holds and draws): the old
// kit's (sword, star, umbrella, axe) or one made here.
export function weaponArt(kind) {
  return ART[kind] ?? KIT_WEAPONS[kind] ?? KIT_WEAPONS.sword;
}

function recolour(base, overrides) {
  return { ...base, palette: { ...base.palette, ...overrides } };
}

function headWoodTrim(id, name) {
  const look = WEAPONS[id]?.look ?? {};
  const head = look.head ?? pick(HEADS, name);
  const wood = look.wood ?? pick(WOODS, name);
  const trim = look.trim ?? pick(TRIMS, name);
  const out = {};
  if (head) Object.assign(out, { m: head[0], M: head[1], n: head[2] });
  if (wood) Object.assign(out, { w: wood[0], W: wood[1] });
  if (trim) Object.assign(out, { a: trim[0], A: trim[1] });
  return out;
}

// `who` is 'hero', 'vesper' or 'bramble'; `id` the weapon they have on (or null).
// Returns { who, id, family, style, kind, open?, frame? }: `style` picks the
// swing, `kind` the drawing (weaponArt); Ves's `open` is her open umbrella's
// kind, and `frame` recolours the umbrella or hatchet drawn into her (or his)
// standing sprite.
export function weaponLook(who, id) {
  const cacheKey = `${who}:${id}`;
  if (LOOKS.has(cacheKey)) return LOOKS.get(cacheKey);
  const name = String(WEAPONS[id]?.name ?? id ?? '').toLowerCase();
  const family = id && WEAPONS[id] ? gearFamily('weapon', id) : 'OTHER';
  let look;
  if (who === 'hero') {
    if (id === 'fallen_star') {
      look = { who, id, family, style: 'star', kind: 'star' };
    } else {
      const style = family === 'STAFFS' ? STAFF_STYLES.find(([test]) => test.test(name))?.[1] ?? 'staff' : HERO_STYLES[family] ?? 'blade';
      const kind = `fam:${style}:${id}`;
      const colours = headWoodTrim(id, name);
      const glass = pick(GLASS, name);
      if (glass) Object.assign(colours, { y: glass[0], Y: glass[1] });
      ART[kind] = { ...recolour(FAMILY_ART[style], colours), style };
      look = { who, id, family, style, kind };
      // A tome also has its open drawing.
      if (style === 'tome') {
        ART[`${kind}:open`] = { ...recolour(FAMILY_ART.tomeOpen, colours), style };
        look.open = `${kind}:open`;
      }
    }
  } else if (who === 'bramble') {
    // (round two) Oars sweep wide; the billhook and the rest chop.
    const style = family === 'HAMMERS' ? 'hammer' : /\boar\b/.test(name) ? 'oar' : 'axe';
    const kind = `fam:${style}:${id}`;
    const colours = headWoodTrim(id, name);
    // His hatchet keeps the kit's shape; a hammer and an oar have their own drawings.
    const base = FAMILY_ART[style];
    ART[kind] = { ...recolour(base, colours), style };
    // The hatchet drawn on his back when he stands: M its head, S its edge, l its handle.
    const frame = style === 'axe' ? {
      ...(colours.M ? { M: colours.M, S: colours.m } : {}),
      ...(colours.w ? { l: colours.w } : {}),
    } : null;
    look = { who, id, family, style, kind, frame, slung: style !== 'axe' };
  } else if (who === 'vesper') {
    const silk = ['CANOPIES', 'UMBRELLAS', 'OTHER'].includes(family) ? pick(SILKS, name) : null;
    const ribs = family === 'RIBS' ? pick(RIBS, name) ?? '#2e1424' : null;
    const handle = ['HANDLES', 'UMBRELLAS'].includes(family) ? pick(HANDLES, name) : null;
    const over = {};
    if (silk) Object.assign(over, { p: silk[0], q: silk[1], Q: silk[2] });
    if (ribs) over.Q = ribs;
    if (handle) Object.assign(over, { d: handle[0], 4: handle[1] });
    const kind = `fam:umbrella:${id}`;
    ART[kind] = { ...recolour(KIT_WEAPONS.umbrella, over), style: 'umbrella' };
    ART[`${kind}:open`] = { ...recolour(KIT_WEAPONS.umbrellaOpen, over), style: 'umbrella' };
    // (round two) Her last blow differs by the part: a canopy spins open, a handle hooks and pulls.
    // (round four) ...and each part has its own slash (weaponMoves.js vesSwing): ribs a double tap, a whole umbrella a flourish.
    const part = family === 'CANOPIES' ? 'canopy' : family === 'HANDLES' ? 'handle' : family === 'RIBS' ? 'ribs' : id && WEAPONS[id] ? 'umbrella' : null;
    look = { who, id, family, style: 'umbrella', part, kind, open: `${kind}:open`, frame: Object.keys(over).length ? over : null };
  } else {
    look = { who, id, family, style: null, kind: null };
  }
  LOOKS.set(cacheKey, look);
  return look;
}
