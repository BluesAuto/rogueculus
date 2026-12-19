import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { ALL_SKILLS } from "../js/skills/index.js";
import { makeRng } from "../js/rng.js";
import { checkAnswer } from "../js/frac.js";
import { verifiers } from "./verifiers.js";

const require = createRequire(import.meta.url);
const katex = require("../vendor/katex/katex.min.js");

const SAMPLES = 300;

// Every $...$ segment must be valid KaTeX, or the player sees a red error.
function assertTexRenders(text, where) {
  const parts = text.split("$");
  assert.equal(parts.length % 2, 1, `unbalanced $ in ${where}: ${text}`);
  for (let i = 1; i < parts.length; i += 2) {
    assert.doesNotThrow(() => katex.renderToString(parts[i], { throwOnError: true }), `bad TeX in ${where}: ${parts[i]}`);
  }
  assert.ok(!/undefined|NaN|\[object/.test(text), `junk in ${where}: ${text}`);
}

for (const skill of ALL_SKILLS) {
  test(`${skill.id}: primer renders`, () => {
    assertTexRenders(skill.primer.problem, `${skill.id} primer`);
    assert.ok(verifiers[skill.id] || skill.id === "c.order", `${skill.id} has no brute-force verifier`);
    for (const s of skill.primer.steps) assertTexRenders(s, `${skill.id} primer step`);
    if (skill.primer.display) assertTexRenders(`$${skill.primer.display}$`, `${skill.id} primer display`);
  });

  for (const tier of [1, 2, 3]) {
    test(`${skill.id} tier ${tier}: answers match brute force`, () => {
      for (let seed = 1; seed <= SAMPLES; seed++) {
        const p = skill.gen(makeRng(seed * 7919 + tier), tier);
        const where = `${skill.id} t${tier} seed ${seed}`;
        assertTexRenders(p.prompt, where);
        if (p.code) assert.ok(!/undefined|NaN/.test(p.code), `${where}: junk in code`);
        if (p.display) assertTexRenders(`$${p.display}$`, `${where} display`);
        assert.ok(p.solution.length >= 1, `${where}: no solution steps`);
        for (const s of p.solution) assertTexRenders(s, where);

        if (skill.kind === "choice") {
          assert.equal(p.choices.length, 4, where);
          assert.equal(new Set(p.choices).size, 4, `${where}: duplicate options`);
          if (p.params.optionTypes) {
            assert.equal(p.params.optionTypes[p.correct], p.params.type, `${where}: wrong option marked correct`);
            assert.equal(p.params.optionTypes.filter((t) => t === p.params.type).length, 1, where);
          }
          for (const c of p.choices) assertTexRenders(c, where);
          if (verifiers[skill.id]) assert.equal(verifiers[skill.id](p.params), p.correct, `${where}: brute force picks a different option\n${p.prompt}`);
          continue;
        }
        const expected = verifiers[skill.id](p.params);
        assert.ok(p.answer.eq(expected), `${where}: generator says ${p.answer} but brute force says ${expected}\n${p.prompt}`);
        assert.ok(checkAnswer(p.answer.toString(), p.answer), `${where}: own answer rejected`);
        assert.ok(checkAnswer(p.answer.toNumber().toFixed(3), p.answer), `${where}: 3-place decimal rejected`);
      }
    });
  }

  test(`${skill.id}: same seed gives same problem`, () => {
    const a = skill.gen(makeRng(42), 2), b = skill.gen(makeRng(42), 2);
    assert.equal(a.prompt, b.prompt);
  });
}
