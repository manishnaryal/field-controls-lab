import {
  round,
  series,
  type Experiment,
  type Knob,
  type Trace,
  type Trial,
} from "../studies/experiments";
export { round, series, clip, normal } from "../studies/experiments";
export type { Experiment };
export const lab = (
  title: string,
  task: string,
  knobs: Knob[],
  run: Experiment["run"],
): Experiment => ({ title, task, knobs, run });
export const deg = Math.PI / 180,
  turn = 2 * Math.PI;
export function curve(
  end: number,
  f: (x: number) => number,
  start = 0,
  intervals = 240,
) {
  return series(intervals + 1, (i) =>
    f(start + (i * (end - start)) / intervals),
  );
}
export function plot(
  axis: string,
  end: number,
  lines: Record<string, number[]>,
  start = 0,
): Trace {
  return {
    axis,
    end,
    start,
    names: Object.keys(lines),
    lines: Object.values(lines),
  };
}
export const time = (end: number, lines: Record<string, number[]>) =>
  plot("Time (s)", end, lines);
export function trial(
  plots: Trace | Trace[],
  metrics: Record<string, number | string>,
  note?: string,
): Trial {
  return {
    plots: Array.isArray(plots) ? plots : [plots],
    metrics: Object.entries(metrics).map(([name, value]) => [
      name,
      typeof value === "number" ? round(value) : value,
    ]),
    note,
  };
}
export const level = (v: number) => [v, v];
export const lag = (rate: number, t: number) => 1 - Math.exp(-rate * t);
