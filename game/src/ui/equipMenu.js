import { inUiSpace } from '../engine/screen.js';
import { promptName } from '../engine/input.js';
import { makeSprite } from '../engine/sprite.js';
import { sfx } from '../audio/music.js';
import { equipSound } from '../audio/equipSounds.js';
import { HERO_STATE } from '../characters/heroState.js';
import { HERO_ANIMATIONS } from '../characters/hero.js';
import { heroMaxHp, heroDefense } from '../characters/progress.js';
import { partyIds, hurtState, MEMBERS, memberMaxHp } from '../characters/party.js';
import { HERO, ownedGear, equippedGear, equipGear, memberGearBonus } from '../characters/equipment.js';
import { WEAPONS } from '../data/weapons.js';
import { ARMOR } from '../data/armor.js';
import { PORTRAITS } from '../data/art/portraits.js';
import { SOUL_ABILITIES } from '../battle/soulAbilities.js';
import { soulSprite } from '../battle/soul.js';
import { textSection } from '../engine/textLoader.js';
import { drawText, textWidth, wrapLines } from './text.js';
import { glide } from './uiMotion.js';
import { maybeScream } from './scream.js';
import { gearFamily } from './gearFamilies.js';
import { drawMenuFrame, drawControls, ownerLook, MENU, FOOTER_Y, MENU_COLORS } from './menuFrame.js';

// The EQUIP menu, opened with C in the overworld (redone 13 Dec 2026 from the
// mockups in notes/ui-mockups, draft). Two tabs along the top, WEAPONS and
// ARMOUR (13 Dec 2026, draft), each one list with no groups: what's on first,
// then the strongest down (FIGHT for weapons, DEF for armour). The little
// picture on each row still shows what kind of thing it is.
//   Q and E      whose gear: a box with each face in the header
//   Left/Right   WEAPONS / ARMOUR (1 and 2 jump straight to them)
//   Up/Down      picks one; Z puts it on
//   S            puts on the best one there is (FIGHT for a weapon, DEF for armour)
// Weapons: a thin power line under each name, a big picture of the one under
// the soul, FIGHT as the big number with the gain or loss against what's held.
// Armour: who wears it (their DEF and HP with it on), and every stat as two
// columns, now and with. Gear you haven't looked at yet has a small green dot.

const ROW_H = 32;
const LIST_X = MENU.x + 32;
const LIST_Y = MENU.y + 114;
const LIST_W = 244;
const WEAPON_ROWS = 6;
const ARMOR_ROWS = 4;
const DX = MENU.x + 318;
const DW = 214;
const LINE_X = MENU.x + 298;
const COLORS = { ...MENU_COLORS, band: '#17142a', bar: '#1e1b2e', barDim: '#7a4a1a', was: '#ffd2a0' };

// Pictures of gear, 16 by 16, one per family (drawn small in the list and big beside it).
const PAL = { k: '#1a1626', s: '#d8dce8', S: '#9aa3b8', w: '#7a4a2a', W: '#a8683a', g: '#ffd25e', p: '#c05a8a', P: '#e88ab8', b: '#5a6ea8', B: '#8aa0d8', o: '#e0662c' };
const BOW_ARC = [6, 7, 8, 9, 9, 10, 10, 10, 10, 10, 10, 9, 9, 8, 7, 6];
const ART = {
  blade: ['..............ss', '.............sSs', '............sSs.', '...........sSs..', '..........sSs...', '.........sSs....', '........sSs.....', '.......sSs......', '..g...sSs.......', '...g.sSs........', '....gSs.........', '....wg..........', '...w..g.........', '..w.............', '.W..............', 'W...............'],
  spear: ['.............sss', '............sSs.', '...........sSs..', '..........gS....', '.........w......', '........w.......', '.......w........', '......w.........', '.....w..........', '....w...........', '...w............', '..w.............', '.w..............', 'W...............', '................', '................'],
  hammer: ['..SSSSSSSSSSS...', '..SsssssssssS...', '..SsssssssssS...', '..SSSSSSSSSSS...', '.......wW.......', '.......wW.......', '.......wW.......', '.......wW.......', '.......wW.......', '.......wW.......', '.......wW.......', '.......wW.......', '.......wW.......', '.......wW.......', '.......kk.......', '................'],
  axe: ['....SSS.........', '...SssSS........', '..SssssSw.......', '..SsssssW.......', '...SsssSW.......', '....SSSwW.......', '.......wW.......', '.......wW.......', '.......wW.......', '.......wW.......', '.......wW.......', '.......wW.......', '.......wW.......', '.......wW.......', '.......kk.......', '................'],
  bow: BOW_ARC.map((c, j) => [...'................'].map((ch, i) => (i === c ? (j === 7 || j === 8 ? 'g' : 'w') : i === c + 1 && j > 0 && j < 15 ? 'W' : i === 5 ? 's' : ch)).join('')),
  staff: ['......ggg.......', '.....gooog......', '.....gooog......', '......ggg.......', '.......w........', '.......W........', '.......w........', '.......W........', '.......w........', '.......W........', '.......w........', '.......W........', '.......w........', '.......W........', '.......k........', '................'],
  shield: ['.bbbbbbbbbbbbbb.', '.bBBBBBBgBBBBBb.', '.bBBBBBBgBBBBBb.', '.bBBBBBBgBBBBBb.', '.bggggggggggggb.', '.bBBBBBBgBBBBBb.', '.bBBBBBBgBBBBBb.', '..bBBBBBgBBBBb..', '..bBBBBBgBBBBb..', '...bBBBBgBBBb...', '....bBBBgBBb....', '.....bBBgBb.....', '......bbbb......', '.......bb.......', '................', '................'],
  umbrella: ['......pppp......', '....pPPPPPPp....', '...pPPPPPPPPp...', '..pPPPPPPPPPPp..', '.pPPpPPpPPpPPp..', '.p..p..p..p..p..', '.......k........', '.......k........', '.......k........', '.......k........', '.......k........', '.......k........', '.......k........', '.....k.k........', '......k.........', '................'],
  // (draft, 13 Dec 2026) The Fallen Star: pale star-steel, a gold star set in the guard, a glint at the tip.
  starblade: ['.............g..', '............gsg.', '............sgs.', '...........sBs..', '..........sBs...', '.........sBs....', '........sBs.....', '..g....sBs......', '.ggg..sBs.......', '..gogsBs........', '...goBs.........', '...gog..........', '...w.g..........', '..w.............', '.W..............', 'W...............'],
  // (draft, 13 Dec 2026) Gauntlets (FISTS): a clenched steel fist, knuckle plates lit, a leather cuff.
  fist: ['................', '................', '....kkkkkkkk....', '...ksSksSksSk...', '...kssksskssk...', '..kkSSkSSkSSkk..', '.kSskkkkkkkkSk..', '.kSsssssssssSk..', '.kSsSSSSSSSsSk..', '..kSssssssssk...', '...kSSSSSSSk....', '....kwWwWwWk....', '....kWwWwWwk....', '....kwWwWwWk....', '.....kkkkkk.....', '................'],
  coat: ['....bb....bb....', '...bBBb..bBBb...', '..bBBBBbbBBBBb..', '.bBBBBBBBBBBBBb.', '.bBBkBBBBBBkBBb.', '.bBBBBBgBBBBBBb.', '.bBBBBBBBBBBBBb.', '..bBBBBgBBBBBb..', '..bBBBBBBBBBBb..', '..bBBBBgBBBBBb..', '..bBBBBBBBBBBb..', '..bBBBBBBBBBBb..', '..bbbbbbbbbbbb..', '................', '................', '................'],
};
const FAMILY_ART = { FISTS: 'fist', BLADES: 'blade', SPEARS: 'spear', HAMMERS: 'hammer', AXES: 'axe', BOWS: 'bow', STAFFS: 'staff', SHIELDS: 'shield', CANOPIES: 'umbrella', RIBS: 'umbrella', HANDLES: 'umbrella', UMBRELLAS: 'umbrella' };
const artCache = new Map();
function artOf(slot, id) {
  const name = slot === 'armor' ? 'coat' : id === 'fallen_star' ? 'starblade' : (FAMILY_ART[gearFamily(slot, id)] ?? (MEMBERS[WEAPONS[id]?.wielder] && WEAPONS[id].wielder === 'vesper' ? 'umbrella' : 'blade'));
  if (!artCache.has(name)) artCache.set(name, makeSprite(ART[name], PAL));
  return artCache.get(name);
}
function drawArt(ctx, image, x, y, size, alpha = 1) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha *= alpha;
  ctx.drawImage(image, x, y, size, size);
  ctx.restore();
}

// Faces for the who boxes: a friend's portrait, or the top of the hero's sprite.
const faces = new Map();
function drawFace(ctx, who, x, y, size) {
  const portrait = who === HERO ? null : hurtState(who)?.portrait ?? MEMBERS[who].portrait;
  const key = portrait ?? who;
  if (!faces.has(key)) {
    const art = portrait ? PORTRAITS[portrait] : null;
    const image = art ? makeSprite(art.idle, art.palette) : HERO_ANIMATIONS.down[0];
    faces.set(key, { image, sh: art ? image.height : 10 });
  }
  const { image, sh } = faces.get(key);
  const k = size / Math.max(image.width, sh);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, 0, 0, image.width, sh, x + (size - image.width * k) / 2, y + (size - sh * k) / 2, image.width * k, sh * k);
  ctx.restore();
}

// How each stat is named and written: [stat, short name, format, colour key, what it does].
const pct = (v) => `${v > 0 ? '+' : ''}${Math.round(v * 100)}%`;
const plus = (v) => `${v > 0 ? '+' : ''}${v}`;
const HELP = {
  defense: 'DEF: taken off every hit.',
  magic: 'MAG: how much stronger spells are.',
  spGain: 'Graze SP: extra SP from every graze.',
  grazeSp: 'Graze SP: extra SP from every graze.',
  shelterDef: 'Shelter: taken off every hit while the umbrella is up.',
  regen: 'Regen: HP back at the end of every enemy turn.',
  team: 'Team-up: how much harder every team-up hits.',
  gust: 'Gust: seconds the shelter also slows the bullets.',
  sneak: 'Sneak: how much harder the sneak attack hits.',
  shorten: 'Flinch: how much more HOLLER cuts the attack short.',
};
function statList(who) {
  if (who === HERO) {
    return [['defense', 'DEF', (v) => String(v), 'defense'], ['magic', 'MAG', pct, 'magic'], ['spGain', 'Graze SP', pct, 'spGain'], ['team', 'Team-up', pct, 'ability']];
  }
  const names = MEMBERS[who]?.statNames ?? {};
  const cap = (s) => s.charAt(0) + s.slice(1).toLowerCase();
  return [
    ['defense', 'DEF', (v) => String(v), 'defense'], ['magic', 'MAG', pct, 'magic'],
    ['allyStrike', cap(names.allyStrike ?? 'STRIKE'), plus, 'fight'], ['allyCalm', cap(names.allyCalm ?? 'CALM'), (v) => `${plus(v)}%`, 'calm'],
    ['allyHeal', cap(names.allyHeal ?? 'HEAL'), plus, 'heal'], ['allySp', cap(names.allySp ?? 'SP'), plus, 'spGain'],
    ['shelterDef', 'Shelter', plus, 'defense'], ['gust', 'Gust', (v) => `${v}s`, 'ability'],
    ['regen', 'Regen', plus, 'heal'], ['grazeSp', 'Graze SP', pct, 'spGain'],
    ['sneak', 'Sneak', pct, 'fight'], ['shorten', 'Flinch', pct, 'ability'], ['team', 'Team-up', pct, 'ability'],
  ];
}

export class EquipMenu {
  constructor() {
    this.isOpen = false;
    this.who = HERO;
    this.page = 0;
    this.cursor = 0;
  }

  people() {
    return [HERO, ...partyIds()];
  }

  // The two tabs: every weapon, then every piece of armour (no groups; Patrick found them confusing).
  pages() {
    return [{ slot: 'weapon', family: 'ALL' }, { slot: 'armor', family: 'ALL' }];
  }

  // Goes to the WEAPONS or ARMOUR tab (its first page).
  showTab(slot) {
    this.showPage(Math.max(0, this.pages().findIndex((page) => page.slot === slot)));
  }

  // What's on first, then the strongest down; equal ones keep the order they were got in.
  shown(page = this.pages()[this.page]) {
    const owned = ownedGear(this.who, page.slot);
    const worn = equippedGear(this.who, page.slot);
    const table = page.slot === 'weapon' ? WEAPONS : ARMOR;
    const stat = page.slot === 'weapon' ? 'fightPower' : 'defense';
    return owned
      .map((id, i) => ({ id, i, v: id === worn ? Infinity : table[id]?.[stat] ?? 0 }))
      .sort((a, b) => b.v - a.v || a.i - b.i)
      .map((one) => one.id);
  }

  open() {
    this.isOpen = true;
    this.page = 0;
    // Everything owned before the new-gear dots came in counts as seen.
    HERO_STATE.gearSeen ??= [...(HERO_STATE.weapons ?? []), ...(HERO_STATE.armors ?? [])];
    this.showWho(HERO);
  }

  showWho(who) {
    const slot = this.pages()[this.page]?.slot ?? 'weapon';
    this.who = who;
    this.showTab(slot);
  }

  showPage(index) {
    this.page = index;
    const page = this.pages()[index];
    this.cursor = Math.max(0, this.shown(page).indexOf(equippedGear(this.who, page.slot)));
  }

  update(input) {
    if (input.wasPressed('cancel') || input.wasPressed('menu')) {
      sfx('back');
      this.isOpen = false;
      return;
    }
    const people = this.people();
    const whoDir = (input.wasPressed('swapB') ? 1 : 0) - (input.wasPressed('swap') ? 1 : 0);
    if (whoDir && people.length > 1) {
      sfx('move');
      this.showWho(people[(people.indexOf(this.who) + whoDir + people.length) % people.length]);
      return;
    }
    const pages = this.pages();
    const page = pages[this.page];
    const dir = (input.wasPressed('right') ? 1 : 0) - (input.wasPressed('left') ? 1 : 0);
    // Left/Right switch the tab; 1 and 2 jump straight to WEAPONS or ARMOUR.
    const jump = dir ? (page.slot === 'weapon' ? 'armor' : 'weapon') : input.wasPressed('quick1') ? 'weapon' : input.wasPressed('quick2') ? 'armor' : null;
    if (jump) {
      if (jump !== page.slot) { sfx('move'); this.showTab(jump); }
      return;
    }
    const list = this.shown(page);
    if (!list.length) return;
    if (input.wasPressed('best')) {
      const best = this.best(page.slot);
      if (best && best !== equippedGear(this.who, page.slot)) {
        sfx(equipSound(page.slot, best));
        equipGear(this.who, page.slot, best);
        if (list.includes(best)) this.cursor = list.indexOf(best);
      } else sfx('error');
      return;
    }
    const before = this.cursor;
    if (input.wasPressed('down')) this.cursor = (this.cursor + 1) % list.length;
    if (input.wasPressed('up')) this.cursor = (this.cursor - 1 + list.length) % list.length;
    if (this.cursor !== before) sfx('move');
    if (input.wasPressed('confirm')) {
      sfx(equipSound(page.slot, list[this.cursor]));
      equipGear(this.who, page.slot, list[this.cursor]);
      if (list[this.cursor] === 'ash_spear') maybeScream();
    }
  }

  // The strongest thing `who` owns for a slot: FIGHT for a weapon, DEF for armour.
  best(slot) {
    const table = slot === 'weapon' ? WEAPONS : ARMOR;
    const stat = slot === 'weapon' ? 'fightPower' : 'defense';
    const owned = ownedGear(this.who, slot);
    return owned.reduce((top, id) => ((table[id]?.[stat] ?? 0) > (table[top]?.[stat] ?? -Infinity) ? id : top), owned[0]);
  }

  draw(ctx) {
    if (!this.isOpen) return;
    inUiSpace(ctx, () => {
      const page = this.pages()[this.page];
      const list = this.shown(page);
      const weapon = page.slot === 'weapon';
      drawMenuFrame(ctx, '', '', { split: false });
      this.drawTabs(ctx, page.slot);
      this.drawWhoBoxes(ctx);
      drawText(ctx, `${weapon ? 'STRONGEST FIRST' : 'MOST DEF FIRST'}   ${list.length}`, LIST_X - 8, MENU.y + 82, { size: 20, color: COLORS.dim });
      ctx.fillStyle = COLORS.divider;
      ctx.fillRect(LINE_X, MENU.y + 80, 2, 226);

      const worn = equippedGear(this.who, page.slot);
      if (!list.length) {
        drawText(ctx, 'Nothing here yet.', LIST_X + 20, LIST_Y, { size: 24, color: COLORS.dim });
      } else {
        this.cursor = Math.min(this.cursor, list.length - 1);
        const here = list[this.cursor];
        this.drawList(ctx, page.slot, list, worn, weapon ? WEAPON_ROWS : ARMOR_ROWS);
        const seen = (HERO_STATE.gearSeen ??= []);
        if (!seen.includes(here)) seen.push(here);
        if (weapon) this.drawWeapon(ctx, here, worn);
        else {
          this.drawWearer(ctx, here, worn);
          this.drawArmor(ctx, here, worn);
        }
      }
      const who = this.people().length > 1 ? `   ${promptName('swap')} ${promptName('swapB')}: who` : '';
      drawControls(ctx, `${promptName('confirm')}: ${weapon ? 'equip' : 'wear'}   S: best   LEFT/RIGHT: ${weapon ? 'armour' : 'weapons'}${who}`);
    });
  }

  // The tabs where the title was: WEAPONS and ARMOUR, the open one lit and underlined.
  drawTabs(ctx, slot) {
    let x = MENU.x + 26;
    const y = MENU.y + 20;
    for (const [tab, label] of [['weapon', 'WEAPONS'], ['armor', 'ARMOUR']]) {
      const on = tab === slot;
      const size = 30;
      const w = textWidth(ctx, label, size);
      const tx = x;
      drawText(ctx, label, tx, y, { size, color: on ? COLORS.highlight : COLORS.dim });
      if (on) {
        ctx.fillStyle = COLORS.highlight;
        ctx.fillRect(tx, y + 32, w, 3);
      }
      x = tx + w + 28;
    }
  }

  // The faces in the header: Q [HERO] [VES] [BRAMBLE] E, the one you're on lit in their colour.
  drawWhoBoxes(ctx) {
    const people = this.people();
    if (people.length < 2) return;
    const widths = people.map((who) => 34 + textWidth(ctx, ownerLook(who).name, 20) + 12);
    let x = MENU.x + MENU.w - 40 - widths.reduce((a, b) => a + b + 6, 0);
    const y = MENU.y + 22;
    drawText(ctx, promptName('swap'), x - 16, y + 5, { size: 18, color: COLORS.dim });
    people.forEach((who, i) => {
      const { name, color } = ownerLook(who);
      const on = who === this.who;
      ctx.fillStyle = on ? color : COLORS.divider;
      ctx.fillRect(x, y, widths[i], 30);
      ctx.fillStyle = '#000';
      ctx.fillRect(x + 2, y + 2, widths[i] - 4, 26);
      drawFace(ctx, who, x + 5, y + 4, 22);
      drawText(ctx, name, x + 32, y + 4, { size: 20, color: on ? color : COLORS.dim });
      x += widths[i] + 6;
    });
    drawText(ctx, promptName('swapB'), x + 2, y + 5, { size: 18, color: COLORS.dim });
  }

  drawList(ctx, slot, list, worn, rows) {
    const first = Math.min(Math.max(0, this.cursor - Math.floor(rows / 2)), Math.max(0, list.length - rows));
    const last = Math.min(list.length, first + rows);
    const top = Math.max(1, ...ownedGear(this.who, slot).map((id) => WEAPONS[id]?.fightPower ?? 0));
    const seen = HERO_STATE.gearSeen ?? [];
    const whoColor = ownerLook(this.who).color;
    const at = glide('equip:list', LIST_X, LIST_Y + (this.cursor - first) * ROW_H);
    ctx.fillStyle = COLORS.band;
    ctx.fillRect(LIST_X - 6, at.y - 3, LIST_W + 12, 28);
    ctx.drawImage(soulSprite(), at.x - 2, at.y + 6);
    for (let i = first; i < last; i++) {
      const id = list[i];
      const y = LIST_Y + (i - first) * ROW_H;
      const sel = i === this.cursor;
      drawArt(ctx, artOf(slot, id), LIST_X + 14, y + 2, 20, sel ? 1 : 0.85);
      const name = (slot === 'weapon' ? WEAPONS : ARMOR)[id]?.name ?? id;
      const room = LIST_W - 40 - 26;
      const size = Math.max(18, Math.min(22, Math.floor((22 * room) / textWidth(ctx, name, 22))));
      drawText(ctx, name, LIST_X + 40, y + (22 - size) / 2, { size, color: sel ? COLORS.highlight : COLORS.text });
      if (slot === 'weapon') {
        const p = Math.min(1, (WEAPONS[id]?.fightPower ?? 0) / top);
        ctx.fillStyle = COLORS.bar;
        ctx.fillRect(LIST_X + 40, y + 22, 110, 2);
        ctx.fillStyle = sel ? COLORS.fight : COLORS.barDim;
        ctx.fillRect(LIST_X + 40, y + 22, Math.round(110 * p), 2);
      }
      // E for what's on, a star for the Fallen Star, a green dot for new.
      if (id === worn) {
        ctx.fillStyle = whoColor;
        ctx.fillRect(LIST_X + LIST_W - 16, y + 3, 16, 16);
        drawText(ctx, 'E', LIST_X + LIST_W - 8, y + 1, { size: 18, color: '#000', align: 'center' });
      } else if (id === 'fallen_star') {
        drawText(ctx, '*', LIST_X + LIST_W - 8, y, { size: 26, color: COLORS.highlight, align: 'center' });
      } else if (!seen.includes(id)) {
        ctx.fillStyle = COLORS.heal;
        ctx.fillRect(LIST_X + LIST_W - 10, y + 9, 5, 5);
      }
    }
    ctx.fillStyle = COLORS.dim;
    if (first > 0) tri(ctx, LIST_X + LIST_W / 2, LIST_Y - 8, -1);
    if (last < list.length) tri(ctx, LIST_X + LIST_W / 2, LIST_Y + rows * ROW_H - 2, 1);
  }

  // Right: the weapon big, its name, what it does, FIGHT with the change, the rest small, then the words.
  drawWeapon(ctx, id, worn) {
    const w = WEAPONS[id] ?? {};
    const was = WEAPONS[worn] ?? {};
    const top = MENU.y + 80;
    drawArt(ctx, artOf('weapon', id), DX + 2, top + 2, 64);
    const nameX = DX + 80;
    const lines = wrapLines(ctx, String(w.name ?? id).toUpperCase(), DX + DW - nameX, 22).slice(0, 2);
    drawText(ctx, lines.join('\n'), nameX, top + 6, { size: 22, lineHeight: 20, color: COLORS.highlight });
    const ability = w.ability ? SOUL_ABILITIES[w.ability]?.name : null;
    const sub = w.wielder ? MEMBERS[w.wielder]?.name : ability ?? 'NO ABILITY';
    drawText(ctx, sub, nameX, top + 6 + lines.length * 20 + 2, { size: 20, color: w.wielder ? MEMBERS[w.wielder]?.color : ability ? COLORS.ability : COLORS.dim });

    // FIGHT, big, with the gain against what's held, and a bar (a tick where the held one reaches).
    let y = top + 80;
    const f = w.fightPower ?? 0;
    const g = was.fightPower ?? 0;
    drawText(ctx, 'FIGHT', DX, y, { size: 24, color: COLORS.fight });
    drawText(ctx, f.toFixed(2), DX + DW - 52, y, { size: 24, align: 'right' });
    if (id !== worn && f !== g) {
      ctx.fillStyle = f > g ? COLORS.heal : COLORS.bad;
      updown(ctx, DX + DW - 46, y + 7, f > g);
      drawText(ctx, Math.abs(f - g).toFixed(2).replace(/^0/, ''), DX + DW, y + 2, { size: 18, color: f > g ? COLORS.heal : COLORS.bad, align: 'right' });
    }
    const most = Math.max(1, f, g, ...ownedGear(this.who, 'weapon').map((one) => WEAPONS[one]?.fightPower ?? 0));
    ctx.fillStyle = COLORS.bar;
    ctx.fillRect(DX, y + 26, DW, 4);
    ctx.fillStyle = COLORS.fight;
    ctx.fillRect(DX, y + 26, Math.round((DW * f) / most), 4);
    if (id !== worn) {
      ctx.fillStyle = COLORS.was;
      ctx.fillRect(DX + Math.round((DW * g) / most) - 1, y + 24, 2, 8);
    }
    y += 42;

    // The rest, small: a value and an up, down or dash.
    const stats = statList(this.who).filter(([stat]) => w[stat] || was[stat]);
    for (const [stat, label, fmt, color] of stats.slice(0, 3)) {
      const a = Number(was[stat] ?? 0);
      const b = Number(w[stat] ?? 0);
      drawText(ctx, label, DX, y, { size: 20, color: COLORS[color] ?? COLORS.text });
      drawText(ctx, fmt(b), DX + DW - 52, y, { size: 20, align: 'right' });
      if (id !== worn && b !== a) {
        ctx.fillStyle = b > a ? COLORS.heal : COLORS.bad;
        updown(ctx, DX + DW - 46, y + 6, b > a);
      } else {
        ctx.fillStyle = COLORS.divider;
        ctx.fillRect(DX + DW - 44, y + 10, 6, 2);
      }
      y += 22;
    }
    // The words go in the footer, the whole width, two lines at most.
    const text = textSection('items/weapons.txt', id)[0] ?? '';
    const width = MENU.w - 64;
    let size = 20;
    let words = wrapLines(ctx, text, width, size);
    while (size > 14 && words.length > 2) words = wrapLines(ctx, text, width, --size);
    drawText(ctx, words.slice(0, 2).join('\n'), MENU.x + MENU.w / 2, FOOTER_Y, { size, lineHeight: size, color: COLORS.description, align: 'center' });
  }

  // Under the armour list: who wears it, with their DEF and HP if they put it on.
  drawWearer(ctx, id, worn) {
    const look = ownerLook(this.who);
    const y = LIST_Y + ARMOR_ROWS * ROW_H + 10;
    drawFace(ctx, this.who, LIST_X - 4, y, 48);
    const piece = ARMOR[id] ?? {};
    const now = ARMOR[worn] ?? {};
    const change = (piece.defense ?? 0) - (now.defense ?? 0);
    const def = (this.who === HERO ? heroDefense() : memberGearBonus(this.who, 'defense')) + change;
    const hp = this.who === HERO ? heroMaxHp() : memberMaxHp(this.who);
    drawText(ctx, look.name, LIST_X + 54, y, { size: 20, color: look.color });
    drawText(ctx, `DEF ${def}    HP ${hp}`, LIST_X + 54, y + 18, { size: 20 });
    const words = !change ? 'same as now' : change > 0 ? `takes ${change} less a hit` : `takes ${-change} more a hit`;
    drawText(ctx, words, LIST_X + 54, y + 36, { size: 18, color: change > 0 ? COLORS.heal : change < 0 ? COLORS.bad : COLORS.dim });
  }

  // Right: the name, then every stat it or what's on now has, as now and with.
  drawArmor(ctx, id, worn) {
    const piece = ARMOR[id] ?? {};
    const now = ARMOR[worn] ?? {};
    const top = MENU.y + 80;
    const name = String(piece.name ?? id).toUpperCase();
    const size = Math.min(24, Math.floor((24 * DW) / textWidth(ctx, name, 24)));
    drawText(ctx, name, DX, top + (24 - size), { size, color: COLORS.highlight });
    const stats = statList(this.who).filter(([stat]) => piece[stat] || now[stat]);
    const colNow = DX + 124;
    const colWith = DX + 176;
    let y = top + 32;
    if (!stats.length) {
      drawText(ctx, 'No protection', DX, y + 20, { size: 20, color: COLORS.dim });
      this.drawWords(ctx, 'items/armor.txt', id, y + 50, 18);
      return;
    }
    drawText(ctx, 'now', colNow, y, { size: 18, color: COLORS.dim, align: 'right' });
    drawText(ctx, 'with', colWith, y, { size: 18, color: COLORS.dim, align: 'right' });
    y += 22;
    // The first stat that changes is lit, and the footer says what it does.
    const lit = stats.find(([stat]) => Number(piece[stat] ?? 0) !== Number(now[stat] ?? 0))?.[0];
    for (const [stat, label, fmt, color] of stats.slice(0, 7)) {
      const a = Number(now[stat] ?? 0);
      const b = Number(piece[stat] ?? 0);
      if (stat === lit) {
        ctx.fillStyle = COLORS.band;
        ctx.fillRect(DX - 6, y - 3, DW + 12, 24);
      }
      drawText(ctx, label, DX, y, { size: 20, color: COLORS[color] ?? COLORS.text });
      drawText(ctx, fmt(a), colNow, y, { size: 20, color: COLORS.dim, align: 'right' });
      drawText(ctx, fmt(b), colWith, y, { size: 20, color: b > a ? COLORS.heal : b < a ? COLORS.bad : COLORS.text, align: 'right' });
      if (b !== a) {
        ctx.fillStyle = b > a ? COLORS.heal : COLORS.bad;
        updown(ctx, colWith + 10, y + 6, b > a);
      }
      y += 24;
    }
    const note = hurtState(this.who)?.note;
    const help = note ?? (lit ? HELP[lit] : null);
    if (help) drawText(ctx, help, MENU.x + MENU.w / 2, FOOTER_Y + 2, { size: 20, color: COLORS.description, align: 'center' });
  }

  // A description, small, in what's left of the right panel.
  drawWords(ctx, file, id, y, size, bottom = FOOTER_Y - 14) {
    const room = bottom - y;
    if (room < size) return;
    const text = textSection(file, id)[0] ?? '';
    let s = size;
    let lines = wrapLines(ctx, text, DW, s);
    while (s > 14 && lines.length * s > room) lines = wrapLines(ctx, text, DW, --s);
    drawText(ctx, lines.slice(0, Math.floor(room / s)).join('\n'), DX, y, { size: s, lineHeight: s, color: COLORS.description });
  }
}

function updown(ctx, x, y, up) {
  ctx.beginPath();
  if (up) { ctx.moveTo(x, y + 9); ctx.lineTo(x + 5, y); ctx.lineTo(x + 10, y + 9); }
  else { ctx.moveTo(x, y); ctx.lineTo(x + 5, y + 9); ctx.lineTo(x + 10, y); }
  ctx.fill();
}
function tri(ctx, x, y, dir) {
  ctx.beginPath();
  ctx.moveTo(x - 6, y);
  ctx.lineTo(x + 6, y);
  ctx.lineTo(x, y + dir * 6);
  ctx.fill();
}
