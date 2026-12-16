// (draft, 7 Dec 2026) The tea-house heron going off like a train: a steam whistle, as the sound effect 'kettle_whistle'
// (merged into SFX in music.js, played like any other: sfx('kettle_whistle')). Made the game's way, from synth tones
// and filtered noise: a three-note chord that swells up and wobbles a little, with a rush of steam under it, a short
// chuff in front and a gasp of air at the end. Tones are as in SFX: { midi, wave, length, volume, delay, slide, attack, hold }.
export const KETTLE_SFX = {
  kettle_whistle: [
    // The chuff before it blows.
    { noise: 'lowpass', frequency: 900, q: 0.8, length: 0.16, volume: 0.07 },
    // The chord (a bright minor-ish steam whistle: D, F, A a touch flat, and the octave bleeding in), blown long.
    { midi: 74, wave: 'sawtooth', length: 1.9, volume: 0.045, delay: 0.1, slide: 1.5, attack: 0.18, hold: 1.2 },
    { midi: 77, wave: 'square', length: 1.9, volume: 0.03, delay: 0.1, slide: 1.2, attack: 0.2, hold: 1.2 },
    { midi: 80.8, wave: 'sawtooth', length: 1.85, volume: 0.035, delay: 0.12, slide: 1.4, attack: 0.2, hold: 1.2 },
    { midi: 86, wave: 'triangle', length: 1.8, volume: 0.03, delay: 0.14, slide: 1, attack: 0.25, hold: 1.1 },
    // A pair a hair off each, so it shivers.
    { midi: 74.25, wave: 'triangle', length: 1.9, volume: 0.03, delay: 0.1, attack: 0.18, hold: 1.2 },
    { midi: 80.5, wave: 'triangle', length: 1.85, volume: 0.025, delay: 0.12, attack: 0.2, hold: 1.2 },
    // The steam rushing through.
    { noise: 'highpass', frequency: 3200, q: 0.7, length: 2, volume: 0.06, delay: 0.08, attack: 0.15 },
    { noise: 'bandpass', frequency: 5200, q: 1.1, length: 1.9, volume: 0.035, delay: 0.1, attack: 0.2 },
    // Dying away, the pitch dropping as the pressure goes.
    { midi: 73, wave: 'sawtooth', length: 0.5, volume: 0.03, delay: 1.9, slide: -5 },
  ],
};
