import { series } from "../studies/experiments";

export type Pole = { re: number; im: number };
export function poles(k: number, p: number): [Pole, Pole] {
  const h = p / 2,
    offset = Math.sqrt(Math.max(0, h * h - k)),
    v = Math.sqrt(Math.max(0, k - h * h));
  return [
    { re: -h + offset, im: v },
    { re: -h - offset, im: -v },
  ];
}
// Unit-step response of K / (s^2 + p*s + K), initially at rest.
export function driveStep(k: number, p: number, t: number) {
  if (k === 0) return 0;
  const h = p / 2,
    d = k - h * h;
  if (Math.abs(d) < 1e-10) return 1 - Math.exp(-h * t) * (1 + h * t);
  if (d > 0) {
    const w = Math.sqrt(d);
    return 1 - Math.exp(-h * t) * (Math.cos(w * t) + (h * Math.sin(w * t)) / w);
  }
  const r = Math.sqrt(-d);
  return (
    1 -
    ((h + r) * Math.exp((-h + r) * t) - (h - r) * Math.exp((-h - r) * t)) /
      (2 * r)
  );
}
export const bodeTypes = [
  "Low-pass",
  "High-pass",
  "Two lags",
  "Resonance",
] as const;
export type BodeType = (typeof bodeTypes)[number];
export function bodeAt(
  type: BodeType,
  w: number,
  corner: number,
  zeta: number,
  gain = 1,
  delay = 0,
) {
  const r = w / corner;
  let real = 1,
    imaginary = r,
    input = gain,
    angle = 0;
  if (type === "High-pass") {
    input *= r;
    angle = Math.PI / 2;
  }
  if (type === "Two lags") {
    real = 1 - r * r;
    imaginary = 2 * r;
  }
  if (type === "Resonance") {
    real = 1 - r * r;
    imaginary = 2 * zeta * r;
  }
  const ratio = input / Math.hypot(real, imaginary);
  const phase = angle - Math.atan2(imaginary, real) - w * delay;
  return {
    ratio,
    db: 20 * Math.log10(ratio),
    degrees: (phase * 180) / Math.PI,
    phase,
  };
}
export const freqGrid = series(321, (i) => 10 ** (-1 + i / 80));
