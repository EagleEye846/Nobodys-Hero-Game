import { buildTigerPart } from './ch7ScreenTiger.js';

// (draft, 12 Dec 2026) Draws the Screen Tiger's clips off to the side of the game, so its fight doesn't freeze
// while they're drawn (see warmScreenTiger in ch7ScreenTiger.js). Asked { kind: 'form' | 'poses', mode }, answers
// with the finished rows.
const NL = String.fromCharCode(10);
// (each frame's rows sent as one string: far quicker for the game to take in than thousands of little ones)
const pack = (v) => (Array.isArray(v) && typeof v[0] === 'string' ? v.join(NL)
  : Array.isArray(v) ? v.map(pack)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, pack(x)])) : v);
self.onmessage = ({ data }) => {
  self.postMessage({ kind: data.kind, mode: data.mode, built: pack(buildTigerPart(data.kind, data.mode)) });
};
