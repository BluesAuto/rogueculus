import { countingSkills } from "./counting.js";
import { probabilitySkills } from "./probability.js";

// Topics in unlock order. `requires` is the topic that must reach the accuracy
// threshold first. v1 will add sets/logic before counting, plus Big-O and
// linear algebra on a parallel track.
export const TOPICS = [
  { id: "counting", name: "Counting", requires: null, skills: countingSkills },
  { id: "probability", name: "Probability", requires: "counting", skills: probabilitySkills },
];

export const ALL_SKILLS = TOPICS.flatMap((t) => t.skills);
export const SKILL_BY_ID = Object.fromEntries(ALL_SKILLS.map((s) => [s.id, s]));
export const TOPIC_BY_ID = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
