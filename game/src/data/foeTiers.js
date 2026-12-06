// FOE TIERS (draft, 27 November 2026): chapter 6's monsters met again further on, made as strong as
// the place they're met in. The Ash Road's monsters are built for LV 48-51; the same furzepig in the
// High Downs' sheepfold (about LV 66) or the cinder adder on the Slag Rivers' red steps (about LV 74)
// was a walkover there. A tier raises one monster's HP in the rooms of an area (or one room); its EXP
// rises with the HP, so the reward still matches the fight. (28 Nov 2026: chapter 6's damage went back to
// its old numbers, so a tier no longer raises damage; `damage` still works if one is wanted.)
//
// FOE_TIERS[<room id, or the room id's first part: its area>][<enemy id>] = { hp, damage? }
// (multiples of the monster's own numbers). Bosses never change. A room's own entry wins over its area's.
// Used when a room starts a fight (overworldScene.js) and by tools/ch6Count.html.

const ASH = ['ashling', 'soot_gull', 'charcur', 'milestone', 'furzepig', 'cinder_adder', 'peatstack', 'kindle_beetle'];
const all = (ids, tier) => Object.fromEntries(ids.map((id) => [id, tier]));

export const FOE_TIERS = {
  // The ash woods and the camps road (about LV 53).
  aw: all(ASH, { hp: 1.1 }),
  // The Ashwater (about LV 55-58).
  rv: all(ASH, { hp: 1.2 }),
  // Cinderford's wharf: an Ashwater otter come up the river (about LV 60).
  fd: { smut_otter: { hp: 1.06 } },
  // The High Downs' sheepfold pack (about LV 66).
  dn: all(ASH, { hp: 1.33 }),
  // The Slag Rivers' red steps (about LV 74).
  sr: all(ASH, { hp: 1.4 }),
  // The Highflyer's hollow (an optional climb, met late: about LV 72-76).
  gh: all(ASH, { hp: 1.38 }),
  // Area 5's tail, on the way to the Cinderwyrm (about LV 78): its scorched ones a little stronger again.
  // (draft, 29 Nov 2026) x1.08, was x1.05: met after the Breathing Hills, they sit a little above them now.
  el_claw_stair: { scorched_furzepig: { hp: 1.08 }, scorched_cinder_adder: { hp: 1.08 } },
  el_wind_bridge: { scorched_charcur: { hp: 1.08 } },
};

// The tier for enemy `id` in room `roomId`, or null.
export function foeTier(id, roomId) {
  if (!roomId) return null;
  return FOE_TIERS[roomId]?.[id] ?? FOE_TIERS[roomId.split('_')[0]]?.[id] ?? null;
}

// Enemy `data` (id `id`) as it is in room `roomId`: the same object if no tier applies, else a copy
// with its HP and EXP (and damage, if the tier says) raised.
export function enemyInRoom(data, id, roomId) {
  const tier = data && !data.boss ? foeTier(id, roomId) : null;
  if (!tier) return data;
  const hp = tier.hp ?? 1;
  return {
    ...data,
    maxHp: Math.round((data.maxHp * hp) / 100) * 100,
    damage: Math.round(data.damage * (tier.damage ?? 1)),
    rewards: { ...data.rewards, exp: Math.round((data.rewards.exp * hp) / 10) * 10 },
  };
}
