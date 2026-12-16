import { WEAPONS } from '../data/weapons.js';
import { ARMOR } from '../data/armor.js';
import { ITEMS } from '../data/items.js';
import { HERO, wielderOf } from '../characters/equipment.js';

// (draft, 13 Dec 2026) Families for the EQUIP and STORAGE lists: Left and Right
// flick through them, so a long list only shows one kind at a time. A family is
// worked out from the thing's name (a "maul" is a HAMMER), so new gear needs no
// tag; anything no family claims goes in OTHER. ALL always comes first.
//
// The checks run in order: the first family whose word is in the name wins
// ("Bell-Bronze Gauntlets" is FISTS before the bell makes it a STAFF).

const WEAPON_FAMILIES = {
  // The hero's, and Bramble's (his axes and mauls fall in the same ones).
  default: [
    ['SHIELDS', /shield|targe|buckler/],
    ['BOWS', /bow\b|sling/],
    ['BLADES', /blade|sword|sabre|cutlass|\bedge|dagger|knife|cleaver|tachi|tidemark|reedcutter|shard|fallen star/],
    ['AXES', /axe|hatchet/],
    // (draft, 13 Dec 2026) Gauntlets and knuckles are fists, not hammers (they punch in battle).
    ['FISTS', /gauntlet|knuckle/],
    ['HAMMERS', /hammer|maul|mallet|sledge|pestle/],
    ['SPEARS', /spear|pike|lance|glaive|pole|harpoon|hook|fork|oar|pick/],
    ['STAFFS', /staff|lantern|tome|bell|trumpet|whisk/],
  ],
  // Ves's umbrella parts.
  vesper: [
    ['CANOPIES', /canopy/],
    ['RIBS', /ribs/],
    ['HANDLES', /handle|hook|hilt|crook|ferrule/],
    ['UMBRELLAS', /umbrella|brolly|parasol/],
  ],
};
const ARMOR_FAMILIES = [
  ['MAIL', /mail|cuirass|chain|plate|gambeson|vest/],
  ['SCARVES', /scarf|shawl|ribbon|sash|stole|pearls|wrap/],
  ['HATS', /hood|hat|cap|mittens|gloves/],
  ['COATS', /coat|cloak|cape|jacket|mantle|parka|robe|ermine|waistcoat|oilskin|haori|line/],
];

export function gearFamily(slot, id) {
  const table = slot === 'weapon' ? WEAPONS : ARMOR;
  const name = String(table[id]?.name ?? id).toLowerCase();
  const who = wielderOf(slot, id);
  const list = slot === 'weapon' ? (WEAPON_FAMILIES[who] ?? WEAPON_FAMILIES.default) : ARMOR_FAMILIES;
  return list.find(([, test]) => test.test(name))?.[0] ?? 'OTHER';
}

// The families among `ids`, in the table's order: ['ALL', ...]. OTHER last.
export function familiesOf(slot, ids, who = HERO) {
  const order = slot === 'weapon' ? (WEAPON_FAMILIES[who] ?? WEAPON_FAMILIES.default) : ARMOR_FAMILIES;
  const have = new Set(ids.map((id) => gearFamily(slot, id)));
  return ['ALL', ...order.map(([name]) => name).filter((name) => have.has(name)), ...(have.has('OTHER') ? ['OTHER'] : [])];
}

// The kinds of thing in the bag and the box (STORAGE).
export const ITEM_KINDS = ['ALL', 'HEALS', 'SP', 'CANDLES', 'OTHER'];
export function itemKind(id) {
  const item = ITEMS[id] ?? {};
  if (item.light) return 'CANDLES';
  if (item.use === 'sp') return 'SP';
  if (item.heal && !item.use) return 'HEALS';
  return 'OTHER';
}
