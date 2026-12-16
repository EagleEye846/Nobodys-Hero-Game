import { inUiSpace } from '../engine/screen.js';
import { textFile } from '../engine/textLoader.js';
import { sfx } from '../audio/music.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { HERO_STATE } from '../characters/heroState.js';
import { inParty, MEMBERS } from '../characters/party.js';
import { HERO, wielderOf } from '../characters/equipment.js';
import { ITEMS, giveItem } from '../data/items.js';
import { GEAR, giveGear, hasGear } from '../data/gear.js';
import { ARMOR } from '../data/armor.js';
import { WEAPONS } from '../data/weapons.js';
import { TextBox } from '../ui/textbox.js';
import { drawText } from '../ui/text.js';
import { makeSprite } from '../engine/sprite.js';

// (draft, 12 Dec 2026) THE MOAT'S MINIGAMES (chapter 7, area 10): what the four games share. Each game is a screen of
// its own (like Gubb's fishing, src/ui/fishingScene.js): the room hands itself over, the game hands it back when you
// leave. Rule for all four (Patrick): EASY TO PLAY, HARD TO MASTER. Anyone gets a small prize on a first go; the top
// prize needs skill. No HP is ever at stake. Winnings are capped (notes/docs/chapter-7-area10-moat.md, gold).
//
// A game's words are in text/interactions/moat_games.txt. `chat(section)` plays the host's section, then
// `<section>_ves` (Ves) and `<section>_bramble` (Bramble) after it if they exist and that friend is along.
//
// A BOT (the test page, tools/moatGames.html) drives a game instead of the keys: `bot` is a function
// (game, keys) => void that fills `keys.down` (held) and `keys.pressed` (this frame) each frame.

export const TEXT = 'interactions/moat_games.txt';
export const VES = 'vesper';
export const BRAMBLE = 'bramble';

// Every game keeps its own record here (saved with the world).
export function gameRecord(name, fresh) {
  WORLD_STATE.moatGames ??= {};
  WORLD_STATE.moatGames[name] ??= fresh();
  return WORLD_STATE.moatGames[name];
}

export const hasSection = (name) => Boolean(textFile(TEXT)[name]?.length);
export const rand = (a, b) => a + Math.random() * (b - a);
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// A prop's look as a picture (rows + palette from an art file).
export const picture = (rows, palette) => makeSprite(rows, palette);

// Input a bot fills in, shaped like the real Input.
class BotKeys {
  constructor() { this.down = new Set(); this.pressed = new Set(); }
  isDown(a) { return this.down.has(a); }
  heldDown(a) { return this.down.has(a); }
  wasPressed(a) { return this.pressed.has(a); }
  firstPressed(a) { return this.pressed.has(a); }
}

export class MiniGame {
  constructor(onExit, { bot = null, host = null } = {}) {
    this.onExit = onExit;
    this.bot = bot;
    this.botKeys = bot ? new BotKeys() : null;
    this.host = host;
    this.textbox = new TextBox();
    this.queue = [];
    this.then = null;
    this.talking = false;
    this.time = 0;
    this.choice = null;
    this.left = false;
    this.log = [];
  }

  enter(game) {
    this.game = game;
  }

  // --- Words ---------------------------------------------------------------

  // One section, by whoever (`null` is the host, who has no portrait yet; 'vesper', 'bramble').
  say(section, who = null, then = null, fill = null) {
    const pages = Array.isArray(section) ? section : textFile(TEXT)[section];
    if (!pages?.length) { then?.(); return; }
    const text = fill ? pages.map(fill) : pages;
    this.queue.push({ text, who });
    if (then) this.queue.push({ then });
    if (!this.talking) this.nextLine();
  }

  // The host's section, then Ves's and Bramble's word on it.
  chat(section, then = null, fill = null) {
    this.say(section, null, null, fill);
    if (inParty(VES)) this.say(`${section}_ves`, VES, null, fill);
    if (inParty(BRAMBLE)) this.say(`${section}_bramble`, BRAMBLE, null, fill);
    if (then) {
      this.queue.push({ then });
      if (!this.talking) this.nextLine();
    }
  }

  nextLine() {
    this.talking = false;
    while (this.queue.length) {
      const next = this.queue.shift();
      if (next.then) { next.then(); if (this.talking) return; continue; }
      this.textbox.open(next.text, next.who);
      this.talking = true;
      return;
    }
    this.talking = false;
  }

  // A plain line not from the text file (prizes: "You got the ...").
  note(lines, then = null) {
    this.say([lines].flat(), null, then);
  }

  // --- Choices -------------------------------------------------------------

  // A little list of options (CHOICE box, bottom right). `then(index)`; X picks the last.
  choose(options, then) {
    this.choice = { options, cursor: 0, then };
  }

  updateChoice(input) {
    const c = this.choice;
    if (input.wasPressed('up')) { c.cursor = (c.cursor + c.options.length - 1) % c.options.length; sfx('move'); }
    if (input.wasPressed('down')) { c.cursor = (c.cursor + 1) % c.options.length; sfx('move'); }
    const back = input.wasPressed('cancel');
    if (!back && !input.wasPressed('confirm')) return;
    sfx(back ? 'back' : 'select');
    this.choice = null;
    c.then(back ? c.options.length - 1 : c.cursor);
  }

  // --- Money and prizes ----------------------------------------------------

  pay(gold) {
    if ((HERO_STATE.gold ?? 0) < gold) { sfx('error'); return false; }
    HERO_STATE.gold -= gold;
    sfx('buy');
    return true;
  }

  earn(gold) {
    if (gold <= 0) return;
    HERO_STATE.gold = (HERO_STATE.gold ?? 0) + gold;
    sfx('coins');
  }

  // A prize, whatever it is: an item, a keepsake, a piece of armour or a weapon. Returns its "You got" line.
  prize(id) {
    sfx('heal');
    if (GEAR[id]) {
      giveGear(id);
      return `You got the ${GEAR[id].name}!`;
    }
    const slot = ARMOR[id] ? 'armor' : WEAPONS[id] ? 'weapon' : null;
    if (slot) {
      const list = slot === 'armor' ? HERO_STATE.armors : HERO_STATE.weapons;
      if (!list.includes(id)) list.push(id);
      const who = wielderOf(slot, id);
      const forWhom = who !== HERO && inParty(who) ? ` It's for ${MEMBERS[who].name}.` : '';
      return `You got the ${(slot === 'armor' ? ARMOR : WEAPONS)[id].name}!${forWhom} Put it on from EQUIP (press C).`;
    }
    const got = giveItem(id);
    const name = ITEMS[id].name;
    return got === 'stored' ? `You got ${name}. Your bag is full, so it went to storage.`
      : got ? `You got ${name}.` : `You'd take the ${name}, but you've nowhere to put it.`;
  }

  owns(id) {
    if (GEAR[id]) return hasGear(id);
    if (ARMOR[id]) return HERO_STATE.armors.includes(id);
    if (WEAPONS[id]) return HERO_STATE.weapons.includes(id);
    return false;
  }

  // --- The loop ------------------------------------------------------------

  // The keys this frame: the bot's, or yours.
  keys(input) {
    if (!this.bot) return input;
    this.botKeys.down.clear();
    this.botKeys.pressed.clear();
    // Bots read every page and take the first offer unless they say otherwise.
    if (this.talking) {
      if (Math.floor(this.time * 60) % 4 === 0) this.botKeys.pressed.add('confirm');
    } else this.bot(this, this.botKeys);
    return this.botKeys;
  }

  update(dt, realInput) {
    this.time += dt;
    const input = this.keys(realInput);
    if (this.talking) {
      this.textbox.update(dt, input);
      if (!this.textbox.isOpen) this.nextLine();
      this.idle?.(dt);
      return;
    }
    if (this.choice) { this.updateChoice(input); this.idle?.(dt); return; }
    this.play(dt, input);
  }

  leave() {
    if (this.left) return;
    this.left = true;
    this.onExit?.(this);
  }

  draw(ctx) {
    inUiSpace(ctx, () => {
      this.paint(ctx);
      if (this.choice && !this.talking) this.drawChoice(ctx);
    });
    this.textbox.draw(ctx);
  }

  // --- Drawing helpers (UI space, 640 x 480) ------------------------------

  drawChoice(ctx) {
    const { options, cursor } = this.choice;
    const w = 232;
    const h = 18 + options.length * 30;
    const x = 640 - w - 24;
    const y = 300 - h;
    panel(ctx, x, y, w, h);
    options.forEach((text, i) => {
      const on = i === cursor;
      drawText(ctx, `${on ? '> ' : '  '}${text}`, x + 14, y + 12 + i * 30, { size: 24, color: on ? '#ffe14d' : '#ffffff' });
    });
  }

  // The rules, a line or two, along the top.
  drawRules(ctx, lines) {
    const h = 12 + lines.length * 22;
    ctx.fillStyle = 'rgba(8, 7, 13, 0.78)';
    ctx.fillRect(0, 0, 640, h);
    lines.forEach((line, i) => drawText(ctx, line, 320, 6 + i * 22, { size: 22, align: 'center', color: '#e8e4f4' }));
  }

  // Big words in the middle (GO!, LANDED!, a time).
  drawBanner(ctx, text, sub = null, color = '#ffe14d') {
    drawText(ctx, text, 320, 210, { size: 56, align: 'center', color, outline: '#08070d' });
    if (sub) drawText(ctx, sub, 320, 246, { size: 26, align: 'center', color: '#ffffff', outline: '#08070d' });
  }

  drawGold(ctx, x = 620, y = 448) {
    drawText(ctx, `${HERO_STATE.gold ?? 0} G`, x, y, { size: 24, align: 'right', color: '#ffe14d', outline: '#08070d' });
  }
}

export function panel(ctx, x, y, w, h) {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#000000';
  ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
}

// A picture drawn big and crisp, feet at (x, y).
export function drawBig(ctx, sprite, x, y, scale, flip = false) {
  if (!sprite) return;
  const w = sprite.width * scale;
  const h = sprite.height * scale;
  ctx.imageSmoothingEnabled = false;
  if (flip) {
    ctx.save();
    ctx.translate(Math.round(x), 0);
    ctx.scale(-1, 1);
    ctx.drawImage(sprite, Math.round(-w / 2), Math.round(y - h), w, h);
    ctx.restore();
    return;
  }
  ctx.drawImage(sprite, Math.round(x - w / 2), Math.round(y - h), w, h);
}
