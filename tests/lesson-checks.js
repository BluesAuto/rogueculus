// Shared checks for the animated lessons. Two test files run them, one with
// motion on and one with reduced motion, because kit.js decides once at load.

import { test } from "node:test";
import assert from "node:assert/strict";
import { ALL_SKILLS } from "../js/skills/index.js";

// Walk the tags and make sure every element that opens also closes, in order.
function assertWellFormed(svg, where) {
  const stack = [];
  for (const [, close, name, self] of svg.matchAll(/<(\/?)([a-zA-Z]+)\b[^>]*?(\/?)>/g)) {
    if (self) continue;
    if (!close) stack.push(name);
    else assert.equal(stack.pop(), name, `${where}: </${name}> closes the wrong element`);
  }
  assert.deepEqual(stack, [], `${where}: unclosed ${stack.join(", ")}`);
}

export function checkLessons(LESSONS, label) {
  test(`${label}: every concept has a lesson, and nothing extra`, () => {
    const ids = ALL_SKILLS.map((s) => s.id).sort();
    assert.deepEqual(Object.keys(LESSONS).sort(), ids);
  });

  for (const skill of ALL_SKILLS) {
    test(`${label}: ${skill.id} lesson draws every step`, () => {
      const lesson = LESSONS[skill.id];
      const n = skill.primer.steps.length;
      let prev = null;
      for (let k = 0; k < n; k++) {
        const svg = lesson(k), where = `${skill.id} step ${k}`;
        assert.match(svg, /^<svg class="lesson" viewBox="0 0 320 \d+"/, `${where}: not a lesson stage`);
        assert.ok(svg.endsWith("</svg>"), `${where}: stage not closed`);
        assert.ok(!/NaN|undefined|\[object|Infinity/.test(svg), `${where}: junk in the drawing`);
        assert.ok(!svg.includes("$"), `${where}: raw TeX in the drawing`);
        assertWellFormed(svg, where);
        assert.notEqual(svg, prev, `${where}: looks the same as the step before`);
        prev = svg;
      }
    });
  }
}
