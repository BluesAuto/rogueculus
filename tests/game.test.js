import { test } from "node:test";
import assert from "node:assert/strict";
import * as M from "../js/mastery.js";
import * as G from "../js/game.js";
import { makeRng } from "../js/rng.js";
import { generateMap, reachable, ROWS } from "../js/map.js";
import { SKILL_BY_ID } from "../js/skills/index.js";

test("Leitner boxes move up once per run, drop on miss", () => {
  const p = M.newProfile();
  M.recordAttempt(p, "c.range", true);
  M.recordAttempt(p, "c.range", true);
  assert.equal(p.skills["c.range"].box, 1, "only one promotion per run");
  p.runsCompleted = 1;
  M.recordAttempt(p, "c.range", true);
  p.runsCompleted = 2;
  M.recordAttempt(p, "c.range", true);
  assert.equal(p.skills["c.range"].box, 3);
  M.recordAttempt(p, "c.range", false);
  assert.equal(p.skills["c.range"].box, 1);
  M.recordAttempt(p, "c.range", false);
  assert.equal(p.skills["c.range"].box, 0);
});

test("skills unlock one at a time, topics at 70% over 8 attempts", () => {
  const p = M.newProfile();
  assert.deepEqual(M.unlockedSkills(p), ["f.order"], "only Foundations starts open");
  for (let i = 0; i < 8; i++) M.recordAttempt(p, "f.order", true);
  assert.deepEqual(M.unlockedSkills(p).filter((id) => !id.startsWith("f.")), ["s.card", "b.log"], "then two tracks open");
  M.recordAttempt(p, "s.card", true);
  M.recordAttempt(p, "s.card", true);
  assert.ok(M.unlockedSkills(p).includes("s.power"));
  assert.equal(M.isTopicUnlocked(p, "counting"), false);
  for (let i = 0; i < 4; i++) M.recordAttempt(p, "s.power", true);
  assert.equal(M.isTopicUnlocked(p, "counting"), false, "only 6 attempts");
  M.recordAttempt(p, "s.power", false);
  M.recordAttempt(p, "s.power", true);
  // 8 attempts, 7 correct = 87.5%
  assert.equal(M.isTopicUnlocked(p, "counting"), true);
  assert.ok(M.unlockedSkills(p).includes("c.range"));
  assert.equal(M.isTopicUnlocked(p, "probability"), false);
});

test("a topic you've practiced stays open even if its prerequisite isn't met", () => {
  const p = M.newProfile();
  M.recordAttempt(p, "c.range", true); // e.g. a save from before Sets & logic existed
  assert.equal(M.isTopicUnlocked(p, "counting"), true);
  assert.ok(M.unlockedSkills(p).includes("c.range"));
});

test("picker never repeats the last skill when it has a choice", () => {
  const p = M.newProfile();
  for (const id of ["f.order", "f.frac", "f.exp"]) { M.recordAttempt(p, id, true); M.recordAttempt(p, id, true); }
  const rng = makeRng(5);
  let last = null;
  for (let i = 0; i < 200; i++) {
    const id = M.pickSkill(p, rng, { last });
    assert.notEqual(id, last);
    last = id;
  }
});

test("maps are connected: every node reachable, every path ends at the boss", () => {
  for (let seed = 1; seed <= 300; seed++) {
    const map = generateMap(makeRng(seed));
    const seen = new Set(reachable(map, null));
    const queue = [...seen];
    while (queue.length) {
      const id = queue.shift();
      for (const n of map.nodes[id].next) if (!seen.has(n)) { seen.add(n); queue.push(n); }
    }
    assert.equal(seen.size, map.nodes.length, `seed ${seed}: unreachable node`);
    for (const n of map.nodes) {
      if (n.type !== "boss") assert.ok(n.next.length > 0, `seed ${seed}: dead end at ${n.id}`);
      for (const m of n.next) assert.ok(Math.abs(map.nodes[m].lane - n.lane) <= 1 || map.nodes[m].type === "boss");
    }
    assert.ok(map.nodes.filter((n) => n.row === ROWS - 1).some((n) => n.type === "rest"), `seed ${seed}: no rest before boss`);
  }
});

// A bot that answers correctly with probability `skill`. Plays whole runs and
// checks that runs always finish and that saving mid-run (JSON round trip)
// changes nothing.
function correctAnswer(run) {
  const p = G.problemOf(run.fight.problem);
  return SKILL_BY_ID[run.fight.problem.skillId].kind === "choice" ? p.correct : p.answer.toString();
}

function playRun(profile, seed, accuracy, botSeed, roundTrip) {
  let run = G.newRun(profile, seed);
  const bot = makeRng(botSeed);
  let steps = 0;
  while (run.phase !== "over") {
    assert.ok(++steps < 2000, "run did not finish");
    if (roundTrip) {
      run = JSON.parse(JSON.stringify(run));
      profile = JSON.parse(JSON.stringify(profile));
    }
    if (run.phase === "map") {
      G.enterNode(profile, run, bot.pick(reachable(run.map, run.at)));
    } else if (run.phase === "fight") {
      if (run.fight.showPrimer) G.dismissPrimer(profile, run);
      else if (run.fight.feedback) G.continueFight(profile, run);
      else {
        const right = bot.next() < accuracy;
        const ans = correctAnswer(run);
        const input = right ? ans : (typeof ans === "number" ? (ans + 1) % 4 : "-999");
        const fb = G.submitAnswer(profile, run, input, 5000);
        assert.equal(fb.correct, right);
      }
    } else if (run.phase === "reward") {
      G.chooseReward(profile, run, 0);
    } else if (run.phase === "rest") {
      G.leaveRest(run);
    }
  }
  return { run, profile };
}

test("bots finish runs; strong players win more than weak ones", () => {
  let strongWins = 0, weakWins = 0;
  for (let i = 0; i < 60; i++) {
    strongWins += playRun(M.newProfile(), 1000 + i, 0.9, i, false).run.result.won ? 1 : 0;
    weakWins += playRun(M.newProfile(), 1000 + i, 0.4, i, false).run.result.won ? 1 : 0;
  }
  assert.ok(strongWins > weakWins, `strong ${strongWins} vs weak ${weakWins}`);
  console.log(`# win rate over 60 runs: 90% accuracy ${strongWins}/60, 40% accuracy ${weakWins}/60`);
});

test("saving and loading mid-run gives the identical run", () => {
  for (let i = 0; i < 10; i++) {
    const a = playRun(M.newProfile(), 77 + i, 0.75, i, false);
    const b = playRun(M.newProfile(), 77 + i, 0.75, i, true);
    const strip = (r) => ({ ...r.run.result, durationMs: 0 });
    assert.deepEqual(strip(b), strip(a));
    assert.deepEqual(b.profile.skills, a.profile.skills);
  }
});

test("profile carries between runs and new topics unlock", () => {
  let profile = M.newProfile();
  for (let i = 0; i < 5; i++) profile = playRun(profile, 500 + i, 0.85, i, false).profile;
  assert.equal(profile.runsCompleted, 5);
  assert.ok(M.isTopicUnlocked(profile, "logic"));
  assert.ok(M.isTopicUnlocked(profile, "bigo"));
  assert.ok(Object.keys(profile.skills).some((id) => id.startsWith("s.")));
});
