import { prerequisites } from "./prerequisites";
import { foundations } from "./foundations";
import { digitalLessons } from "./digital";
import { advanced } from "./advanced";
import { motion } from "./motion";
import { industrial } from "./industrial";
import type { Experiment } from "./graph";
export const lessonLabs: Record<string, Experiment> = {
  ...prerequisites,
  ...foundations,
  ...digitalLessons,
  ...advanced,
  ...motion,
  ...industrial,
};
export const textbookLabs: Record<string, string> = {
  "f-a-8": "nyquist",
  "f-c-1": "alias",
  "f-d-6": "moments",
  "at-a-3": "regulator",
  "at-b-6": "sliding",
  "at-c-3": "directions",
  "at-d-1": "prbs",
  "at-d-4": "arxoe",
  "at-d-6": "validation",
  "pi-a-4": "cruise",
  "pi-b-4": "loop",
  "pi-c-4": "windup",
};
