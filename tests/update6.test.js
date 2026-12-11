// Update 6: broken-proof parries, mistake bosses, Sure or Guess.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as M from "../js/mastery.js";
import * as G from "../js/game.js";
import { reachable } from "../js/map.js";
import { correctAnswer } from "./bot.js";

function fightFor(profile, seed = 99) {
  const run = G.newRun(profile, seed);
  G.enterNode(profile, run, reachable(run.map, null)[0]);
  if (run.fight.showPrimer) G.dismissPrimer(profile, run);
  return run;
}
const open = (profile, run) => { if (run.fight.showPrimer) G.dismissPrimer(profile, run); };

// A profile that knows every Foundations skill a little: proofs can trigger.
function seasoned() {
  const p = M.newProfile();
  for (const id of ["f.order", "f.exp", "f.percent", "f.linear", "f.frac"]) Object.assign(M.skillState(p, id), { box: 2, correct: 5, attempts: 6, seenPrimer: true });
  return p;
}

test("a guessed right answer counts for accuracy but never promotes", () => {
  const p = M.newProfile();
  M.recordAttempt(p, "f.order", true, { guessed: true });
  const s = p.skills["f.order"];
  assert.deepEqual([s.box, s.attempts, s.correct, s.streak], [0, 1, 1, 0]);
  M.recordAttempt(p, "f.order", false);
  assert.equal(s.missDay, M.today());
});

test("Sure adds damage when right, and more damage taken plus a faster retry when wrong", () => {
  const profile = M.newProfile();
  let run = fightFor(profile);
  const fb = G.submitAnswer(profile, run, correctAnswer(run), null, { confidence: "sure" });
  assert.equal(fb.dealt, 6 + G.SURE_BONUS);
  run = fightFor(M.newProfile());
  const atk = run.fight.atk;
  const miss = G.submitAnswer(M.newProfile(), run, "-999", null, { confidence: "sure" });
  assert.equal(miss.taken, atk + G.SURE_PENALTY);
  assert.equal(miss.sureWrong, true);
  assert.equal(run.retry[0].wait, G.RETRY_GAP - 1);
});

test("calibration is tallied per call", () => {
  const profile = M.newProfile();
  const run = fightFor(profile);
  G.submitAnswer(profile, run, correctAnswer(run), null, { confidence: "guess" });
  assert.deepEqual(profile.calibration, { sure: [0, 0], guess: [1, 1] });
});

test("a due charge becomes a broken proof; catching it counters, missing it takes the charge", () => {
  for (const catchIt of [true, false]) {
    const profile = seasoned();
    const run = fightFor(profile);
    let fb;
    for (let i = 0; i < run.fight.chargeEvery; i++) {
      open(profile, run);
      fb = G.submitAnswer(profile, run, "-999", null); // misses, so the fight lasts until the charge
      if (i < run.fight.chargeEvery - 1) G.continueFight(profile, run);
      assert.ok(!run.fight.outcome, "won before the charge; pick another seed");
    }
    assert.ok(fb.parryPending, "the charge should come as a proof");
    assert.equal(fb.chargeTaken, 0);
    assert.throws(() => G.submitAnswer(profile, run, "1", null));
    G.continueFight(profile, run);
    assert.ok(G.parryOpen(run));
    const pr = G.proofOf(run.fight.parry);
    const hpBefore = run.hp, enemyBefore = run.fight.hp;
    G.answerParry(profile, run, catchIt ? pr.bad : (pr.bad + 1) % pr.steps.length);
    if (catchIt) {
      assert.equal(run.fight.hp, Math.max(0, enemyBefore - G.PARRY_COUNTER));
      assert.equal(run.hp, hpBefore);
    } else {
      assert.equal(run.hp, Math.max(0, hpBefore - run.fight.charge));
    }
    assert.deepEqual(profile.proofs, { seen: 1, caught: catchIt ? 1 : 0 });
    const parry = JSON.parse(JSON.stringify(run.fight.parry));
    assert.deepEqual(G.proofOf(parry).steps, pr.steps, "a saved proof regenerates identically");
    G.continueFight(profile, run);
    assert.equal(run.fight?.parry ?? null, null);
  }
});

test("a fresh profile gets no proofs: the charge just hits", () => {
  const profile = M.newProfile();
  const run = fightFor(profile);
  let fb;
  for (let i = 0; i < run.fight.chargeEvery; i++) {
    open(profile, run);
    fb = G.submitAnswer(profile, run, "-999", null);
    if (i < run.fight.chargeEvery - 1) G.continueFight(profile, run);
  }
  assert.ok(!fb.parryPending);
  assert.ok(fb.chargeTaken > 0);
});

test("Paradoxes study your mistakes and mostly ask about them", () => {
  const profile = seasoned();
  profile.skills["f.percent"].missDay = M.today();
  profile.skills["f.percent"].box = 1;
  assert.deepEqual(M.recentStruggles(profile), ["f.percent"]);
  let asked = 0, total = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const run = G.newRun(profile, seed);
    run.missed = ["f.linear"];
    const boss = run.map.nodes.find((n) => n.type === "boss");
    run.at = run.map.nodes.find((n) => n.next.includes(boss.id)).id;
    G.enterNode(profile, run, boss.id);
    assert.deepEqual(new Set(run.fight.studied), new Set(["f.linear", "f.percent"]));
    for (let i = 0; i < 6 && !run.fight.outcome; i++) {
      open(profile, run);
      if (G.parryOpen(run)) { G.answerParry(profile, run, 0); G.continueFight(profile, run); continue; }
      if (run.fight.feedback || run.fight.parry) { G.continueFight(profile, run); continue; }
      total += 1;
      if (["f.linear", "f.percent"].includes(run.fight.problem.skillId)) asked += 1;
      G.submitAnswer(profile, run, correctAnswer(run), null);
      G.continueFight(profile, run);
    }
  }
  assert.ok(asked / total > 0.6, `mistakes asked ${asked}/${total}`);
});

test("the run result lists mistakes and which were fixed", () => {
  const profile = M.newProfile();
  const run = fightFor(profile);
  const id = run.fight.problem.skillId;
  G.submitAnswer(profile, run, "-999", null);
  assert.deepEqual(run.missed, [id]);
  run.fight.feedback = null;
  run.fight.problem = { ...run.fight.problem, peeked: false };
  const fb = G.submitAnswer(profile, run, correctAnswer(run), null);
  assert.ok(fb.fixed);
  G.abandonRun(profile, run);
  assert.deepEqual(run.result.missed, [id]);
  assert.deepEqual(run.result.fixed, [id]);
});
