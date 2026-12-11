// Lessons with reduced motion (Node has no matchMedia, so kit.js turns motion
// off), plus the "Where it's used" tips.

import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { ALL_SKILLS } from "../js/skills/index.js";
import { LESSONS } from "../js/lessons/index.js";
import { motion } from "../js/lessons/kit.js";
import { USES } from "../js/skills/uses.js";
import { checkLessons } from "./lesson-checks.js";

const require = createRequire(import.meta.url);
const katex = require("../vendor/katex/katex.min.js");

test("reduced motion drops every SMIL animation", () => {
  assert.equal(motion, false);
  for (const skill of ALL_SKILLS) {
    for (let k = 0; k < skill.primer.steps.length; k++) {
      assert.ok(!/<animate/.test(LESSONS[skill.id](k)), `${skill.id} step ${k} still animates`);
    }
  }
});

checkLessons(LESSONS, "still");

test("every concept has a real-world tip, and nothing extra", () => {
  assert.deepEqual(Object.keys(USES).sort(), ALL_SKILLS.map((s) => s.id).sort());
});

for (const [id, tip] of Object.entries(USES)) {
  test(`${id}: tip renders and fits a phone`, () => {
    const parts = tip.split("$");
    assert.equal(parts.length % 2, 1, `unbalanced $ in ${id} tip`);
    for (let i = 1; i < parts.length; i += 2) {
      assert.doesNotThrow(() => katex.renderToString(parts[i], { throwOnError: true }), `bad TeX in ${id} tip: ${parts[i]}`);
    }
    assert.equal(tip.split("`").length % 2, 1, `unbalanced code span in ${id} tip`);
    assert.ok(tip.length >= 40 && tip.length <= 200, `${id} tip is ${tip.length} characters`);
    assert.ok(!/undefined|NaN/.test(tip), `junk in ${id} tip`);
  });
}
