import { Easing, interpolate, spring } from "remotion";

export const CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export const ease = Easing.out(Easing.cubic);
export const easeInOut = Easing.inOut(Easing.cubic);

export const p01 = (f: number, a: number, b: number, easing = ease) =>
  interpolate(f, [a, b], [0, 1], { ...CLAMP, easing });

export const lerp = (
  f: number,
  a: number,
  b: number,
  from: number,
  to: number,
  easing = ease
) => interpolate(f, [a, b], [from, to], { ...CLAMP, easing });

export const popIn = (f: number, delay: number, fps: number, damping = 13) =>
  spring({
    frame: f - delay,
    fps,
    config: { damping, stiffness: 170, mass: 0.6 },
  });

export const wave = (f: number, speed: number) =>
  (Math.sin(f / speed) + 1) / 2;
