import { foundationSkills } from "./foundations.js";
import { logicSkills } from "./logic.js";
import { countingSkills } from "./counting.js";
import { probabilitySkills } from "./probability.js";
import { bigoSkills } from "./bigo.js";
import { linalgSkills } from "./linalg.js";
import { numtheorySkills } from "./numtheory.js";
import { graphSkills } from "./graphs.js";
import { calculusSkills } from "./calculus.js";
import { statsSkills } from "./stats.js";
import { recurSkills } from "./recur.js";
import { relationsSkills } from "./relations.js";
import { treeSkills } from "./trees.js";
import { booleanSkills } from "./boolean.js";
import { automataSkills } from "./automata.js";

// Topics and their unlock prerequisites. Foundations opens first, then:
//   Foundations -> Sets & logic -> Counting -> Probability -> Statistics
//                  Sets & logic -> Number theory
//                  Sets & logic -> Relations & functions
//                  Sets & logic -> Boolean algebra -> Automata & languages
//                                  Counting -> Graphs -> Trees
//   Foundations -> Big-O -> Linear algebra
//                  Big-O -> Recurrences
//   Foundations -> Calculus for ML
// A topic opens when the one it requires reaches the accuracy threshold
// (see mastery.js). A topic you've already practiced always stays open.
export const TOPICS = [
  { id: "foundations", name: "Foundations", requires: null, skills: foundationSkills },
  { id: "logic", name: "Sets & logic", requires: "foundations", skills: logicSkills },
  { id: "counting", name: "Counting", requires: "logic", skills: countingSkills },
  { id: "probability", name: "Probability", requires: "counting", skills: probabilitySkills },
  { id: "bigo", name: "Big-O", requires: "foundations", skills: bigoSkills },
  { id: "linalg", name: "Linear algebra", requires: "bigo", skills: linalgSkills },
  { id: "numtheory", name: "Number theory", requires: "logic", skills: numtheorySkills },
  { id: "graphs", name: "Graphs", requires: "counting", skills: graphSkills },
  { id: "calculus", name: "Calculus for ML", requires: "foundations", skills: calculusSkills },
  { id: "stats", name: "Statistics", requires: "probability", skills: statsSkills },
  { id: "recur", name: "Recurrences", requires: "bigo", skills: recurSkills },
  { id: "relations", name: "Relations & functions", requires: "logic", skills: relationsSkills },
  { id: "trees", name: "Trees", requires: "graphs", skills: treeSkills },
  { id: "boolean", name: "Boolean algebra", requires: "logic", skills: booleanSkills },
  { id: "automata", name: "Automata & languages", requires: "boolean", skills: automataSkills },
];

export const ALL_SKILLS = TOPICS.flatMap((t) => t.skills);
export const SKILL_BY_ID = Object.fromEntries(ALL_SKILLS.map((s) => [s.id, s]));
export const TOPIC_BY_ID = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
