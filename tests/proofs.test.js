// Every broken proof must really be broken: its claimed answer differs from
// the brute-force answer, it points at a real step, and every step renders.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { SKILL_BY_ID } from "../js/skills/index.js";
import { makeRng } from "../js/rng.js";
import { FLAWS } from "../js/proofs.js";
import { verifiers } from "./verifiers.js";

const require = createRequire(import.meta.url);
const katex = require("../vendor/katex/katex.min.js");

function assertTexRenders(text, where) {
  const parts = text.split("$");
  assert.equal(parts.length % 2, 1, `unbalanced $ in ${where}: ${text}`);
  for (let i = 1; i < parts.length; i += 2) {
    assert.doesNotThrow(() => katex.renderToString(parts[i], { throwOnError: true }), `bad TeX in ${where}: ${parts[i]}`);
  }
  assert.ok(!/undefined|NaN|\[object|Infinity/.test(text), `junk in ${where}: ${text}`);
}

for (const id of Object.keys(FLAWS)) {
  test(`${id}: broken proofs are wrong in exactly the way they claim`, () => {
    assert.ok(SKILL_BY_ID[id], `${id} is not a skill`);
    let made = 0;
    const positions = new Set();
    for (const tier of [1, 2, 3]) {
      for (let seed = 1; seed <= 300; seed++) {
        const p = SKILL_BY_ID[id].gen(makeRng(seed * 7919 + tier), tier);
        const proof = FLAWS[id](p.params, makeRng(seed));
        if (!proof) continue;
        made += 1;
        const where = `${id} t${tier} seed ${seed}`;
        assert.ok(Number.isInteger(proof.bad) && proof.bad >= 0 && proof.bad < proof.steps.length, `${where}: bad step ${proof.bad} out of range`);
        positions.add(proof.bad);
        assert.ok(!proof.claimed.eq(verifiers[id](p.params)), `${where}: the flaw gives the right answer ${proof.claimed}`);
        for (const s of proof.steps) assertTexRenders(s, where);
        assertTexRenders(proof.why, `${where} why`);
      }
    }
    assert.ok(made >= 30, `${id}: only ${made} proofs in 900 problems`);
    console.log(`# ${id}: ${made}/900 problems have a proof, bad step at ${[...positions].sort().join(", ")}`);
  });
}

test("every listed skill has a flaw", () => {
  const want = "f.exp f.percent f.linear s.card c.range c.perm c.comb c.repeat c.anagram c.product p.indep p.complement p.draw p.cond p.coins b.log la.det la.matvec n.mod n.gcd g.count d.gd st.mean st.bayes st.z r.closed r.calls rf.funcs rf.compose rf.pigeon".split(" ");
  for (const id of want) assert.ok(FLAWS[id], id);
});
