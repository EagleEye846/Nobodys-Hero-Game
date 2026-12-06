// (draft) Timing helpers for monsters drawn from a pose (the ch5Kit way):
// instead of picking four poses by hand, a clip samples the pose function
// many times along an eased curve, so it moves smoothly and slowly, and the
// small bits (steam, fins, tendrils, cloth) can run on their own rhythm.
//
//   loop(16, (t) => draw({ sway: TAU * t, bob: rise(t) }))  a seamless loop, t 0..1
//   ease(6, (k) => draw({ raise: 7 * k }), out)             a one-off move, k 0..1 eased
//   held(frame, 3)                                          one frame, three times over
//
// One-off clips (windup, hurt, death, spared) don't read `holds`, so they
// linger on a frame by repeating it (held).

export const TAU = Math.PI * 2;

// Easing curves, k 0..1 in and out.
export const linear = (k) => k;
export const inOut = (k) => (1 - Math.cos(Math.PI * k)) / 2;
export const out = (k) => 1 - (1 - k) * (1 - k);
export const inn = (k) => k * k;
// Past the mark and back: a snap that settles.
export const back = (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;

// A smooth rise and fall over a loop, 0 at t=0, 1 halfway, 0 again at t=1.
export const rise = (t) => (1 - Math.cos(TAU * t)) / 2;
// A sine over a loop, -1..1, starting at 0.
export const swing = (t, turns = 1, phase = 0) => Math.sin(TAU * turns * t + phase);

export const lerp = (a, b, k) => a + (b - a) * k;

// `n` frames of a loop: f gets t = i / n (never 1, so the seam doesn't show
// the same frame twice) and i.
export function loop(n, f, fps = 8, holds = null) {
  const frames = Array.from({ length: n }, (_, i) => f(i / n, i));
  return holds ? { fps, frames, holds } : { fps, frames };
}

// `n` frames of a one-off move: f gets k from 0 (first frame) to 1 (last)
// along the curve `curve`, and i.
export function ease(n, f, curve = inOut) {
  return Array.from({ length: n }, (_, i) => f(curve(n === 1 ? 1 : i / (n - 1)), i));
}

// A frame repeated, so a one-off clip lingers on it.
export const held = (frame, times) => Array(times).fill(frame);
