import { inUiSpace } from '../engine/screen.js';
import { promptName } from '../engine/input.js';
import { sfx } from '../audio/music.js';
import { makeSprite } from '../engine/sprite.js';
import { HERO_STATE } from '../characters/heroState.js';
import { HERO_ANIMATIONS } from '../characters/hero.js';
import { heroMaxHp, heroHp, heroDefense, spellPotency, skillBonus, memberSkillBonus } from '../characters/progress.js';
import { MEMBERS, partyIds, memberMaxHp, memberHp, memberGrowth, hurtState } from '../characters/party.js';
import { HERO, equippedGear, memberFightPower, memberGearBonus, memberGearLabels } from '../characters/equipment.js';
import { spellChoices, notchedKeys, FREE_SPELLS } from '../characters/notches.js';
import { WEAPONS } from '../data/weapons.js';
import { ARMOR, armorLabels } from '../data/armor.js';
import { PORTRAITS } from '../data/art/portraits.js';
import { SOUL_ABILITIES } from '../battle/soulAbilities.js';
import { WORLD_STATE, formatPlayTime } from '../state/saveGame.js';
import { drawText, textWidth } from './text.js';
import { drawMenuFrame, drawControls, drawOwnerTag, ownerLook, listIcon, MENU, MENU_COLORS, FOOTER_Y } from './menuFrame.js';

// STATS (draft, 13 Dec 2026): one page for each of the party, like a POWER
// screen. Left: who they are (face, LV, HP, ATTACK, DEFENCE, MAGIC as plain
// numbers, and one silly stat). Right: what they carry (weapon and armour, a
// line each on what it does) and every spell they know: the free one, then
// those in notches (a gem), then the rest (an empty socket, dimmer); UP/DOWN
// scrolls when there are more than fit. Along the
// bottom, a small record: gold, spared, fought, time, stars.
//
// ATTACK is their FIGHT power times ten, MAGIC their spell strength times ten
// (100% is 10), DEFENCE what their armour takes off a hit.

// One silly stat each (draft): a name and how it's shown.
const SILLY = {
  hero: { name: 'NERVE', text: '???' },
  vesper: { name: 'PRIDE', umbrellas: 5 },
  bramble: { name: 'VOLUME', text: '!!!!!!!!!!' },
};
const UMBRELLA = ['..####..', '.######.', '########', '#.#..#.#', '...#....', '...#....', '...#....', '.#.#....', '..#.....'];
let umbrella = null;

const STAR_SHARDS = ['star_shard', 'star_shard_deep', 'star_shard_wreck', 'star_shard_ash'];
function shardsFound() {
  const held = STAR_SHARDS.filter((id) => (HERO_STATE.gear ?? []).includes(id)).length;
  return Math.max(held, HERO_STATE.starForged ?? 0);
}

// Everything the page shows for `who`.
// Every spell `who` knows, in the order the page lists them.
const SPELL_ROWS = 5;
function spellRows(who) {
  const choices = spellChoices(who);
  const byKey = new Map(choices.map((c) => [c.key, c]));
  const free = (FREE_SPELLS[who] ?? []).filter((k) => byKey.has(k));
  const notched = notchedKeys(who).filter((k) => byKey.has(k) && !free.includes(k));
  const rest = choices.filter((c) => !free.includes(c.key) && !notched.includes(c.key)).sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0));
  return [
    ...free.map((k) => ({ ...byKey.get(k), slot: 'free' })),
    ...notched.map((k) => ({ ...byKey.get(k), slot: 'notch' })),
    ...rest.map((c) => ({ ...c, slot: 'known' })),
  ];
}

function sheet(who) {
  if (who === HERO) {
    const weapon = WEAPONS[HERO_STATE.weapon] ?? {};
    const ability = weapon.ability ? SOUL_ABILITIES[weapon.ability] : null;
    return {
      hp: heroHp(), maxHp: heroMaxHp(),
      attack: Math.round((weapon.fightPower ?? 1) * (1 + skillBonus('fightPower')) * 10),
      defence: heroDefense(),
      magic: Math.round(spellPotency() * 10),
      weapon: weapon.name, weaponLine: ability ? `SHIFT: ${ability.name}` : 'No shadow ability',
      armor: ARMOR[HERO_STATE.armor]?.name, armorLine: armorLabels(HERO_STATE.armor).map((l) => l.text).slice(0, 2).join('  '),
    };
  }
  const weaponId = equippedGear(who, 'weapon');
  const armorId = equippedGear(who, 'armor');
  const fight = memberFightPower(who) * (1 + memberGrowth(who, 'fight')) * (1 + memberSkillBonus(who, 'allyFight') + memberGearBonus(who, 'allyFight'));
  return {
    hp: memberHp(who), maxHp: memberMaxHp(who),
    attack: Math.round(fight * 10),
    defence: memberGearBonus(who, 'defense'),
    magic: Math.round((1 + memberGearBonus(who, 'magic') + memberGrowth(who, 'magic')) * 10),
    weapon: hurtState(who) ? 'None' : WEAPONS[weaponId]?.name, weaponLine: hurtState(who) ? '' : (weaponId ? memberGearLabels('weapon', weaponId)[0]?.text ?? '' : ''),
    armor: ARMOR[armorId]?.name, armorLine: armorId ? memberGearLabels('armor', armorId)[0]?.text ?? '' : '',
  };
}

export class StatsMenu {
  constructor() {
    this.isOpen = false;
    this.who = HERO;
  }

  open() {
    this.isOpen = true;
    this.who = HERO;
    this.scroll = 0;
  }

  people() {
    return [HERO, ...partyIds()];
  }

  update(input) {
    if (input.wasPressed('cancel') || input.wasPressed('menu')) {
      sfx('back');
      this.isOpen = false;
      return;
    }
    const people = this.people();
    const dir = (input.wasPressed('swapB') || input.wasPressed('right') ? 1 : 0) - (input.wasPressed('swap') || input.wasPressed('left') ? 1 : 0);
    if (dir && people.length > 1) {
      sfx('move');
      this.who = people[(people.indexOf(this.who) + dir + people.length) % people.length];
      this.scroll = 0;
    }
    const most = Math.max(0, spellRows(this.who).length - SPELL_ROWS);
    const step = (input.wasPressed('down') ? 1 : 0) - (input.wasPressed('up') ? 1 : 0);
    if (step && most > 0) {
      const next = Math.max(0, Math.min(most, this.scroll + step));
      if (next !== this.scroll) sfx('move');
      this.scroll = next;
    }
  }

  draw(ctx) {
    if (!this.isOpen) return;
    inUiSpace(ctx, () => {
      const people = this.people();
      const who = this.who;
      const look = ownerLook(who);
      drawMenuFrame(ctx, 'STATS', '', { split: false, accent: people.length > 1 ? look.color : MENU_COLORS.text });
      if (people.length > 1) {
        let tagX = MENU.x + 16;
        for (const one of people) tagX += drawOwnerTag(ctx, one, tagX, MENU.y - 27, { selected: one === who, size: 20 }) + 6;
      }
      const s = sheet(who);
      const lx = MENU.x + 32;
      const top = MENU.y + 80;

      // Left: who they are.
      this.drawFace(ctx, who, lx, top, 60);
      drawText(ctx, look.name, lx + 74, top, { size: 32, color: look.color });
      drawText(ctx, `LV ${HERO_STATE.level}`, lx + 74, top + 32, { size: 24 });
      const colR = lx + 236;
      drawText(ctx, 'HP', lx, top + 74, { size: 24 });
      drawText(ctx, `${s.hp} / ${s.maxHp}`, colR, top + 74, { size: 24, color: s.hp < s.maxHp ? MENU_COLORS.highlight : MENU_COLORS.text, align: 'right' });
      [['ATTACK', s.attack, MENU_COLORS.fight], ['DEFENCE', s.defence, MENU_COLORS.defense], ['MAGIC', s.magic, MENU_COLORS.magic]].forEach(([name, value, color], i) => {
        const y = top + 104 + i * 26;
        drawText(ctx, name, lx, y, { size: 24, color });
        drawText(ctx, String(value), colR, y, { size: 24, align: 'right' });
      });
      const silly = SILLY[who] ?? SILLY.hero;
      const sy = top + 190;
      drawText(ctx, silly.name, lx, sy, { size: 24, color: MENU_COLORS.highlight });
      if (silly.umbrellas) {
        umbrella ??= makeSprite(UMBRELLA, { '#': '#e88ab8' });
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        for (let k = 0; k < silly.umbrellas; k++) ctx.drawImage(umbrella, colR - (silly.umbrellas - k) * 22 + 4, sy + 2, 16, 18);
        ctx.restore();
      } else {
        drawText(ctx, silly.text, colR, sy, { size: 24, color: who === 'bramble' ? MENU_COLORS.fight : MENU_COLORS.dim, align: 'right' });
      }

      // The line between the halves.
      ctx.fillStyle = MENU_COLORS.divider;
      ctx.fillRect(MENU.x + 290, top - 4, 2, 224);

      // Right: what they carry, and their spells.
      const rx = MENU.x + 308;
      const rw = MENU.x + MENU.w - 28 - rx;
      const fit = (text, size) => Math.max(16, Math.min(size, Math.floor((size * rw) / Math.max(1, textWidth(ctx, text, size)))));
      let y = top;
      for (const [name, line] of [[s.weapon, s.weaponLine], [s.armor, s.armorLine]]) {
        const label = name ?? 'None';
        const size = fit(label, 24);
        drawText(ctx, label, rx, y + (24 - size), { size });
        if (line) drawText(ctx, line, rx, y + 22, { size: fit(line, 20), color: MENU_COLORS.ability });
        y += 50;
      }
      const rows = spellRows(who);
      const most = Math.max(0, rows.length - SPELL_ROWS);
      this.scroll = Math.min(this.scroll, most);
      drawText(ctx, rows.length ? `SPELLS  ${rows.length}` : 'SPELLS', rx, y + 2, { size: 20, color: MENU_COLORS.dim });
      if (most) {
        ctx.fillStyle = MENU_COLORS.dim;
        const ax = rx + rw - 6;
        if (this.scroll > 0) this.arrow(ctx, ax, y + 10, -1);
        if (this.scroll < most) this.arrow(ctx, ax - 16, y + 4, 1);
      }
      y += 24;
      if (!rows.length) drawText(ctx, 'None yet', rx, y, { size: 22, color: MENU_COLORS.dim });
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      for (const c of rows.slice(this.scroll, this.scroll + SPELL_ROWS)) {
        const free = c.free || !c.sp;
        const dim = c.slot === 'known';
        const icon = c.slot === 'known' ? listIcon('socket', MENU_COLORS.dim) : listIcon('gem', c.slot === 'free' ? MENU_COLORS.heal : look.color);
        ctx.drawImage(icon, rx, y + 5, 12, 12);
        const cost = free ? 'free' : `${c.sp} SP`;
        const costW = textWidth(ctx, cost, 20) + 8;
        const nameSize = Math.max(16, Math.min(22, Math.floor((22 * (rw - 18 - costW)) / Math.max(1, textWidth(ctx, c.name, 22)))));
        drawText(ctx, c.name, rx + 18, y + (22 - nameSize), { size: nameSize, color: dim ? MENU_COLORS.dim : MENU_COLORS.text });
        drawText(ctx, cost, rx + rw, y, { size: 20, color: dim ? MENU_COLORS.dim : (free ? MENU_COLORS.heal : MENU_COLORS.spGain), align: 'right' });
        y += 22;
      }
      ctx.restore();

      // Along the bottom: the record.
      const journal = Object.values(HERO_STATE.journal ?? {});
      const fought = journal.reduce((sum, e) => sum + (e?.beaten ?? 0) + (e?.spared ?? 0), 0);
      const spared = journal.reduce((sum, e) => sum + (e?.spared ?? 0), 0);
      const stars = shardsFound();
      const record = [
        ['GOLD', (HERO_STATE.gold ?? 0).toLocaleString('en-GB'), MENU_COLORS.highlight],
        ['SPARED', String(spared), MENU_COLORS.text],
        ['FOUGHT', String(fought), MENU_COLORS.text],
        ['TIME', formatPlayTime(WORLD_STATE.timePlayed ?? WORLD_STATE.playSeconds ?? 0), MENU_COLORS.text],
        // Hidden until the first fallen star shard turns up.
        ['STARS', stars ? String(stars) : '???', stars ? MENU_COLORS.highlight : MENU_COLORS.dim],
      ];
      record.forEach(([name, value, color], i) => {
        const x = MENU.x + 48 + i * 104;
        drawText(ctx, name, x, FOOTER_Y + 2, { size: 18, color: MENU_COLORS.dim });
        drawText(ctx, value, x, FOOTER_Y + 18, { size: 24, color });
      });
      const scrollHint = rows.length > SPELL_ROWS ? 'UP/DOWN: spells     ' : '';
      drawControls(ctx, people.length > 1 ? `${promptName('swap')} ${promptName('swapB')} or LEFT/RIGHT: who     ${scrollHint}${promptName('cancel')}: close` : `${scrollHint}${promptName('cancel')}: close`);
    });
  }

  // A small scroll arrow (up: dir -1, down: dir 1).
  arrow(ctx, x, y, dir) {
    ctx.beginPath();
    ctx.moveTo(x - 5, y);
    ctx.lineTo(x + 5, y);
    ctx.lineTo(x, y + dir * 6);
    ctx.fill();
  }

  drawFace(ctx, who, x, y, size) {
    let image;
    let sh;
    if (who === HERO) {
      image = HERO_ANIMATIONS.down[0];
      sh = 10;
    } else {
      const id = hurtState(who)?.portrait ?? MEMBERS[who].portrait;
      const art = PORTRAITS[id];
      this.faces ??= new Map();
      if (!this.faces.has(id)) this.faces.set(id, makeSprite(art.idle, art.palette));
      image = this.faces.get(id);
      sh = image.height;
    }
    const k = size / Math.max(image.width, sh);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, 0, 0, image.width, sh, x + (size - image.width * k) / 2, y + (size - sh * k) / 2, image.width * k, sh * k);
    ctx.restore();
  }
}
