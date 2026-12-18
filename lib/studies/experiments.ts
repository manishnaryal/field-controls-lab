export type Knob = [
  name: string,
  min: number,
  max: number,
  step: number,
  initial: number,
];
export type Trace = {
  axis: string;
  end: number;
  start?: number;
  names: string[];
  lines: number[][];
};
export type Trial = {
  plots: Trace[];
  metrics: [string, string][];
  note?: string;
};
export type Experiment = {
  title: string;
  task: string;
  knobs: Knob[];
  run: (...args: number[]) => Trial;
};
export const series = (n: number, f: (i: number) => number) =>
  Array.from({ length: n }, (_, i) => f(i));
export const round = (v: number, digits = 3) =>
  Number(v.toFixed(digits)).toString();
export const rms = (x: number[]) =>
  Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);
export const clip = (x: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(x, hi));
export function normal(seed = 37) {
  let v = seed;
  function uniform() {
    v = (Math.imul(v, 1664525) + 1013904223) >>> 0;
    return (v + 0.5) / 4294967296;
  }
  return () =>
    Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform());
}
