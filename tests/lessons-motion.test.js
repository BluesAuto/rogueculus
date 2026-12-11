// Lessons with motion on. kit.js reads matchMedia once when it loads, so stub
// it first and import the lessons afterwards.

globalThis.matchMedia = () => ({ matches: false });
const { LESSONS } = await import("../js/lessons/index.js");
const { motion } = await import("../js/lessons/kit.js");
const { checkLessons } = await import("./lesson-checks.js");
const { test } = await import("node:test");
const assert = (await import("node:assert/strict")).default;

test("motion is on", () => assert.equal(motion, true));
checkLessons(LESSONS, "moving");
