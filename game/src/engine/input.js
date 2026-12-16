// Maps physical keys to game actions, following Deltarune's defaults:
// arrows to move, Z/Enter to confirm, X to cancel (X or Shift to run), C/Ctrl for the menu
// (and holding C skips through dialogue).
// Our own additions: Space jumps, X held is focus while dodging, Shift uses
// your equipped weapon's soul ability, and Q (or Tab) switches between you and
// Bramble in the Hushwood (and E steers Bramble when Ves is along too). A key can trigger several actions.
// F goes fullscreen and back (unless you've given F to something).
//
// A controller works too (any pad the browser knows as "standard": Xbox,
// PlayStation, Switch Pro and most others), on the same actions: see PAD.
import { SETTINGS } from '../state/settings.js';

// The key each rebindable action starts on. The OPTIONS screen changes these
// (kept in SETTINGS.keys); the keys in EXTRA_KEYS always work as well, unless
// you give one of them to another action.
export const DEFAULT_KEYS = {
  up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight',
  confirm: 'KeyZ', cancel: 'KeyX', menu: 'KeyC', swap: 'KeyQ', jump: 'Space',
  // Chapter 5, with the whole party: E steers Bramble (Q steers Ves), and R calls everyone back to you.
  swapB: 'KeyE', regroup: 'KeyR',
  // Held: flicks through dialogue, and skips a cutscene you've seen. Shares C with the menu.
  skip: 'KeyC',
};
// Actions that ride along with another: X held is focus.
const COMPANIONS = { cancel: ['focus'] };
// (WASD doesn't move by default; anyone who wants it can bind it in OPTIONS.)
const EXTRA_KEYS = {
  Enter: ['confirm'],
  // Shift runs and uses the soul ability, but never backs out of a menu (so
  // Windows' Win+Shift+S screenshot doesn't close what you're looking at).
  ShiftLeft: ['run', 'ability'], ShiftRight: ['run', 'ability'],
  // Ctrl is the menu when tapped on its own (see the keyup below), never when
  // it's part of a shortcut like Ctrl+Shift+S.
  ControlLeft: ['menu'], ControlRight: ['menu'],
  Tab: ['swap'],
  // The ghost ship's lantern, out and lit again (src/overworld/haunt.js).
  KeyL: ['lantern'],
  // (draft, 13 Dec 2026) Menu shortcuts: S puts on the best piece (EQUIP), 1 and 2 are STORAGE's quick moves.
  KeyS: ['best'],
  Digit1: ['quick1'],
  Digit2: ['quick2'],
};
// Keys that start a shortcut (with another key) rather than doing anything
// themselves. Ctrl tapped alone still opens the menu (on the way up).
const CTRL_KEYS = ['ControlLeft', 'ControlRight'];
const MODIFIER_KEYS = [...CTRL_KEYS, 'MetaLeft', 'MetaRight', 'AltLeft', 'AltRight', 'OSLeft', 'OSRight'];
// Keys that can't be given to an action (they're kept for the extras above, or
// the browser).
export const RESERVED_KEYS = ['Escape', 'Enter', 'Tab', 'ShiftLeft', 'ShiftRight', 'ControlLeft', 'ControlRight', 'AltLeft', 'AltRight', 'MetaLeft', 'MetaRight', 'KeyM'];

// The key now doing `action`.
export function keyFor(action) {
  const code = SETTINGS.keys?.[action];
  return typeof code === 'string' && code ? code : DEFAULT_KEYS[action];
}

// A key's name as the menus show it ('KeyZ' is Z, 'ArrowUp' is UP).
export function keyName(code) {
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Arrow')) return code.slice(5).toUpperCase();
  if (code.startsWith('Numpad')) return `PAD ${code.slice(6).toUpperCase()}`;
  return code.replace(/([a-z])([A-Z])/g, '$1 $2').toUpperCase();
}

// A controller's buttons, by their place in the browser's "standard" layout,
// and the actions each does. The bottom face button confirms and the right
// one backs out (held, it runs and focuses, like X); the left one jumps; the
// top one is the menu (held, it skips, like C). The shoulders are Shift (the
// soul ability, and running) and Q; the triggers are E and R. The d-pad and
// the left stick move. Start is the menu too.
const PAD = {
  0: ['confirm'], 1: ['cancel', 'focus'], 2: ['jump', 'best'], 3: ['menu', 'skip'],
  4: ['swap'], 5: ['run', 'ability'], 6: ['swapB'], 7: ['regroup'],
  8: ['lantern'], 9: ['menu'],
  // (draft) The stick clicks: the menu shortcuts (STORAGE's quick moves). X is EQUIP's "best" (with jump).
  10: ['quick1'], 11: ['quick2'],
  12: ['up'], 13: ['down'], 14: ['left'], 15: ['right'],
};
// The button each action shows as, on screen (its place in PAD). Run is
// shown on the right shoulder, the same as the soul ability.
const PAD_PROMPT = {
  confirm: 0, cancel: 1, focus: 1, jump: 2, menu: 3, skip: 3, swap: 4, run: 5, ability: 5,
  swapB: 6, regroup: 7, lantern: 8, best: 2, quick1: 10, quick2: 11, up: 12, down: 13, left: 14, right: 15,
};
// The left stick (draft): it has to lean a third of the way before it counts
// (so a worn stick that rests a little off centre doesn't walk you), and it
// lets go again a little nearer the middle, so a lean right on the edge
// doesn't flicker on and off. Leaning between two ways (within about 22
// degrees of a diagonal) presses both, like two arrow keys.
const STICK_DEADZONE = 0.33;
const STICK_RELEASE = 0.24;
const STICK_DIAGONAL = 0.38;
// Pads the browser doesn't know as "standard" (some on Linux and older
// Firefox) may give the d-pad as a pair of axes, or as one "hat" axis.
const HAT_DIRECTIONS = [['up'], ['up', 'right'], ['right'], ['down', 'right'], ['down'], ['down', 'left'], ['left'], ['up', 'left']];

// The name to show for the button doing `action` now: the key's name, or
// the controller's button if that's what you last pressed something on (a
// little picture of the button: see padGlyph and src/ui/padGlyphs.js).
let lastDevice = 'keys';
export function promptName(action) {
  if (lastDevice === 'pad' && PAD_PROMPT[action] !== undefined) return padGlyph(action);
  return keyName(keyFor(action));
}

// (draft) Controller prompts. On a controller, the game's words show the
// button instead of the key: 'Press Z' becomes 'Press' and a picture of A
// (or of the cross, on a PlayStation pad). In the words, a button is a
// "glyph": an invisible mark (U+2063), an invisible id (a variation
// selector, U+FE00 + the button's place in PAD), then two no-break spaces
// that hold its room. The UI font has every letter the same width, so
// nothing that measures words needs to know about glyphs; src/ui/text.js
// paints the button over the spaces.
export const GLYPH_MARK = '\u2063';
export const GLYPH_PATTERN = /\u2063([\uFE00-\uFE0F])(\u00A0+)/g;
export function padGlyph(action) {
  const button = PAD_PROMPT[action] ?? 0;
  return `${GLYPH_MARK}${String.fromCharCode(0xFE00 + button)}\u00A0\u00A0`;
}
// Whether the prompts show buttons now (the last thing pressed was on a pad).
export function usingPad() {
  return lastDevice === 'pad';
}
// Which pictures the buttons get: 'xbox' (A B X Y), 'playstation' (the
// cross, circle, square and triangle) or 'nintendo' (A on the right, B at
// the bottom). SETTINGS.padStyle 'auto' goes by the pad last pressed.
let lastPadId = '';
export function padStyle() {
  const chosen = SETTINGS.padStyle;
  if (chosen && chosen !== 'auto') return chosen;
  if (/054c|playstation|dualshock|dualsense|sony/i.test(lastPadId)) return 'playstation';
  if (/057e|nintendo|switch|joy-con|pro controller/i.test(lastPadId)) return 'nintendo';
  return 'xbox';
}
// The button (its place in PAD) that does `action` on a pad, or undefined.
export function padButtonFor(action) {
  return PAD_PROMPT[action];
}
// Whether any controller is plugged in now.
export function padConnected() {
  try {
    return [...(navigator.getGamepads?.() ?? [])].some((pad) => pad && pad.connected);
  } catch {
    return false;
  }
}

// The keys the game's words name (the keys they start on), and the action
// each is for, so 'Press Z' can show the button for CONFIRM. Single letters
// only count in places a key would be named: after press/hold/tap, at the
// start of a 'Z: pick' footer, or starting a 'Z on it' / 'Z to catch'.
const WORD_ACTIONS = {
  Z: 'confirm', X: 'cancel', C: 'menu', S: 'best', Q: 'swap', E: 'swapB', R: 'regroup', L: 'lantern',
  SHIFT: 'ability', Shift: 'ability', SPACE: 'jump', Space: 'jump', ENTER: 'confirm', Enter: 'confirm',
  TAB: 'swap', Tab: 'swap', ESC: 'cancel', Esc: 'cancel',
};
const KEY_WORD = '(Z|X|C|S|Q|E|R|L|SHIFT|Shift|SPACE|Space|ENTER|Enter|TAB|Tab|ESC|Esc)(?![A-Za-z\'])';
const GLYPH = '\u2063[\uFE00-\uFE0F]\u00A0+';
const NAMED_KEY = [
  // Press Z, hold C, tap SHIFT.
  new RegExp(`(\\b(?:Press|press|PRESS|Hold|hold|HOLD|Tap|tap|Mash|mash|Use|use)\\s+)${KEY_WORD}`, 'g'),
  // Z: pick     X: back
  new RegExp(`(^|\\n|\\s\\s|\\()${KEY_WORD}(?=:\\s)`, 'g'),
  // (Z on the other one...)  ...higher, Z to catch the next ring, X to let go.
  new RegExp(`(^|\\n|[.!?,;:]\\s+|\\(|\\b(?:and|then|or)\\s+)${KEY_WORD}(?=\\s+(?:on|to|again|throws|turns|beside|twice|lets|switches|swaps|steers|calls|jumps|runs|opens|reads|skips|leaves)\\b|,\\s+while\\b)`, 'g'),
];
// Hold X or Shift, press C, then SPACE: the keys after the first one.
const MORE_KEYS = new RegExp(`(${GLYPH}(?:\\s+or\\s+|\\s+and\\s+|\\s*,\\s*then\\s+|\\s+then\\s+|\\s*/\\s*))${KEY_WORD}`, 'g');
const padWords = new Map();
// `text` as it should read now: on the keyboard, just as written; on a
// controller, with the keys it names shown as buttons.
export function padText(text) {
  if (lastDevice !== 'pad' || typeof text !== 'string' || text.includes(GLYPH_MARK)) return text;
  let out = padWords.get(text);
  if (out !== undefined) return out;
  const swap = (all, before, word) => `${before}${padGlyph(WORD_ACTIONS[word])}`;
  out = text;
  for (const pattern of NAMED_KEY) out = out.replace(pattern, swap);
  for (let i = 0; i < 4; i++) {
    const more = out.replace(MORE_KEYS, swap);
    if (more === out) break;
    out = more;
  }
  if (padWords.size > 2000) padWords.clear();
  padWords.set(text, out);
  return out;
}

// Fullscreen on and off (the F key, and the FULLSCREEN option). Browsers
// only allow it straight after a key press or a click.
export function isFullscreen() {
  return Boolean(document.fullscreenElement);
}
export function toggleFullscreen() {
  try {
    const done = isFullscreen() ? document.exitFullscreen?.() : document.documentElement.requestFullscreen?.();
    done?.catch?.(() => {});
  } catch {
    // Not allowed here (an embedded page, say): nothing happens.
  }
}

// Every key and the actions it triggers, worked out from the settings.
export function buildBindings() {
  const map = {};
  for (const [code, actions] of Object.entries(EXTRA_KEYS)) map[code] = [...actions];
  const claimed = new Set();
  for (const action of Object.keys(DEFAULT_KEYS)) {
    // SKIP may sit on the same key as MENU (it does at the start); on its own it adds itself.
    if (action === 'skip') continue;
    const code = keyFor(action);
    // A key given to one action is taken off any other (or doubled-up) one.
    if (claimed.has(code)) continue;
    claimed.add(code);
    map[code] = [action, ...(COMPANIONS[action] ?? [])];
  }
  const skipKey = keyFor('skip');
  map[skipKey] = [...(map[skipKey] ?? []), 'skip'];
  return map;
}

let KEY_BINDINGS = buildBindings();
// Called after the keys change, so the new ones work straight away.
export function refreshBindings() {
  KEY_BINDINGS = buildBindings();
}

// Which actions repeat while held (menus scroll), and how fast.
const REPEATING = ['up', 'down'];
const REPEAT_DELAY_MS = 350;
const REPEAT_EVERY_MS = 80;

export class Input {
  constructor() {
    this.heldKeys = new Set();
    this.pressedActions = new Set();
    // Set by the OPTIONS screen while it waits for a new key.
    this.capture = false;
    this.captured = null;
    // Any key or button at all went down this frame (the PAUSED card waits for one).
    this.anyPressed = false;
    // The actions the controller's buttons are holding down right now.
    this.padHeld = new Set();
    // RUN set to TOGGLE: whether you're running now (tapping run flips it).
    this.runLatched = false;
    // Holding UP or DOWN scrolls a menu: after a moment the press repeats, so you don't have to mash.
    // (`firstPressed` ignores the repeats, for things that must only happen once a press: a jump.)
    this.repeatedActions = new Set();
    this.holdSince = {};
    this.lastRepeat = {};

    // (draft) A controller plugged in or pulled out, at any time. Nothing
    // needs setting up: pollPads reads whatever is plugged in each frame.
    // Pulled out (and no other left), the prompts go back to keys.
    window.addEventListener('gamepadconnected', (event) => {
      lastPadId = event.gamepad?.id ?? lastPadId;
    });
    window.addEventListener('gamepaddisconnected', () => {
      this.padHeld.clear();
      this.stickHeld = {};
      if (!padConnected()) lastDevice = 'keys';
    });
    window.addEventListener('keydown', (event) => {
      lastDevice = 'keys';
      if (!event.repeat) this.anyPressed = true;
      // Waiting for a key to give an action (the OPTIONS screen): it takes it.
      if (this.capture) {
        event.preventDefault();
        if (!event.repeat) this.captured = event.code;
        return;
      }
      // Ctrl (and the Windows/Command key, and Alt) with another key is a
      // shortcut for the browser or the computer (Ctrl+Shift+S, Win+Shift+S
      // for a screenshot, Ctrl+R, Alt+Tab): the game leaves those alone, and a
      // Ctrl that was part of one doesn't open the menu.
      if (MODIFIER_KEYS.includes(event.code)) {
        if (CTRL_KEYS.includes(event.code) && !event.repeat) this.ctrlTap = event.code;
        else this.ctrlTap = null;
        return;
      }
      this.ctrlTap = null;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const actions = KEY_BINDINGS[event.code];
      if (!actions) {
        if (event.code === 'KeyF' && !event.repeat) toggleFullscreen();
        return;
      }
      event.preventDefault();
      if (!event.repeat) for (const action of actions) this.press(action);
      this.heldKeys.add(event.code);
    });
    window.addEventListener('keyup', (event) => {
      this.heldKeys.delete(event.code);
      // Ctrl opens the menu when it's tapped on its own, on the way up.
      if (CTRL_KEYS.includes(event.code) && this.ctrlTap === event.code) {
        this.ctrlTap = null;
        for (const action of KEY_BINDINGS[event.code] ?? []) this.press(action);
      }
    });
    // Releasing keys while the tab is unfocused never fires keyup.
    window.addEventListener('blur', () => {
      this.heldKeys.clear();
      this.padHeld.clear();
      this.ctrlTap = null;
    });
  }

  press(action) {
    this.pressedActions.add(action);
    // A run tap only flips the latch if something reads run this frame (the
    // overworld does; a battle doesn't, so Shift as the soul ability leaves it be).
    if (action === 'run') this.runTap = true;
  }

  // Reads the controller (once a frame, before the scene updates): a button
  // going down is a press, the same as a key.
  pollPads() {
    let pads = [];
    try {
      pads = navigator.getGamepads?.() ?? [];
    } catch {
      // Not allowed on this page (a frame without the permission): no pads.
    }
    const held = new Set();
    let pressedOn = null;
    this.stickHeld ??= {};
    for (const pad of pads) {
      if (!pad || !pad.connected) continue;
      const before = held.size;
      pad.buttons.forEach((button, i) => {
        // (A trigger counts once it's squeezed about halfway.)
        const down = button?.pressed || (button?.value ?? 0) > 0.5;
        if (down && PAD[i]) for (const action of PAD[i]) held.add(action);
      });
      // The left stick, with its dead zone (see STICK_DEADZONE).
      const [x = 0, y = 0] = pad.axes;
      const lean = Math.hypot(x, y);
      const leaning = lean > (this.stickHeld[pad.index] ? STICK_RELEASE : STICK_DEADZONE);
      this.stickHeld[pad.index] = leaning;
      if (leaning) {
        if (x < -STICK_DIAGONAL * lean) held.add('left');
        if (x > STICK_DIAGONAL * lean) held.add('right');
        if (y < -STICK_DIAGONAL * lean) held.add('up');
        if (y > STICK_DIAGONAL * lean) held.add('down');
      }
      if (pad.mapping !== 'standard') {
        // A d-pad on axes 6 and 7, or a hat on axis 9 (-1 is up, round to 1;
        // anything past that is the hat resting).
        if (pad.axes.length === 8) {
          const [hx, hy] = pad.axes.slice(6, 8);
          if (hx < -0.5) held.add('left');
          if (hx > 0.5) held.add('right');
          if (hy < -0.5) held.add('up');
          if (hy > 0.5) held.add('down');
        }
        const hat = pad.axes[9];
        if (hat !== undefined && Math.abs(hat) <= 1.01) {
          const step = Math.round((hat + 1) * 3.5);
          for (const action of HAT_DIRECTIONS[step] ?? []) held.add(action);
        }
      }
      if (held.size > before) pressedOn = pad;
    }
    for (const action of held) {
      if (this.padHeld.has(action)) continue;
      lastDevice = 'pad';
      if (pressedOn) lastPadId = pressedOn.id;
      this.anyPressed = true;
      if (this.capture) {
        // Waiting for a key (OPTIONS, CONTROLS): B leaves it as it was,
        // the way Esc does. The keys are for the keyboard only.
        if (action === 'cancel') this.captured = 'Escape';
        continue;
      }
      this.press(action);
    }
    this.padHeld = held;
  }

  // True while any key (or button) bound to the action is held. With RUN on
  // TOGGLE, running is on once tapped, and holding the run key walks.
  isDown(action) {
    const held = this.heldDown(action);
    if (action === 'run' && SETTINGS.runMode === 'toggle') {
      if (this.runTap) {
        this.runLatched = !this.runLatched;
        this.runTap = false;
      }
      return this.runLatched !== held;
    }
    return held;
  }

  heldDown(action) {
    if (this.padHeld.has(action)) return true;
    for (const code of this.heldKeys) {
      if (KEY_BINDINGS[code]?.includes(action)) return true;
    }
    return false;
  }

  // True on the frame the action was first pressed, and (UP and DOWN) every so often while it's held.
  wasPressed(action) {
    return this.pressedActions.has(action) || this.repeatedActions.has(action);
  }

  // True only on the frame the action was first pressed, never on a held repeat.
  firstPressed(action) {
    return this.pressedActions.has(action);
  }

  endFrame() {
    this.pressedActions.clear();
    // Held UP/DOWN: a repeat after 0.35 s, then one every 0.08 s, for the next frame.
    this.repeatedActions.clear();
    const now = performance.now();
    for (const action of REPEATING) {
      if (this.capture || !this.heldDown(action)) {
        this.holdSince[action] = null;
        continue;
      }
      this.holdSince[action] ??= now;
      if (now - this.holdSince[action] >= REPEAT_DELAY_MS && now - (this.lastRepeat[action] ?? 0) >= REPEAT_EVERY_MS) {
        this.repeatedActions.add(action);
        this.lastRepeat[action] = now;
      }
    }
    this.anyPressed = false;
    this.runTap = false;
  }
}
