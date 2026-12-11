// Every skill's animated lesson, keyed by skill id. See kit.js for how a
// lesson is drawn, and js/skills for the worked-example steps it follows.

import { foundationLessons } from "./foundations.js";
import { logicLessons } from "./logic.js";
import { countingLessons } from "./counting.js";
import { probabilityLessons } from "./probability.js";
import { bigoLessons } from "./bigo.js";
import { linalgLessons } from "./linalg.js";
import { numtheoryLessons } from "./numtheory.js";
import { graphLessons } from "./graphs.js";
import { calculusLessons } from "./calculus.js";

export const LESSONS = {
  ...foundationLessons,
  ...logicLessons,
  ...countingLessons,
  ...probabilityLessons,
  ...bigoLessons,
  ...linalgLessons,
  ...numtheoryLessons,
  ...graphLessons,
  ...calculusLessons,
};
