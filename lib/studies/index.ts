import { fundamentals } from "./fundamentals";
import { digital } from "./digital";
import { motor } from "./motor";
import { filtering } from "./filtering";
import { predictive } from "./predictive";
import { nonlinear } from "./nonlinear";
import { multivariable } from "./multivariable";
import { discovery } from "./discovery";
import { identification } from "./identification";
export const experiments = {
  ...fundamentals,
  ...digital,
  ...motor,
  ...filtering,
  ...predictive,
  ...nonlinear,
  ...multivariable,
  ...discovery,
  ...identification,
};
