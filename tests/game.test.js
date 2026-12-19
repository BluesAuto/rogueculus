import { test } from "node:test";
import assert from "node:assert/strict";
import * as M from "../js/mastery.js";
import * as G from "../js/game.js";
import { makeRng } from "../js/rng.js";
import { generateMap, reachable, ROWS } from "../js/map.js";
import { SKILL_BY_ID } from "../js/skills/index.js";
import { playRun as play, correctAnswer } from "./bot.js";

const playRun = (profile, seed, accuracy, botSeed, roundTrip) => play(profile, seed, accuracy, botSeed, { roundTrip });

test("Leitner boxes move up once per day, drop on miss", () => {
  const realNow = M.clock.now;
  let t = Date.UTC(2026, 11, 10, 4);
  M.clock.now = () => t;
  try {
    const p = M.newProfile();
    M.recordAttempt(p, "c.range", true);
    M.recordAttempt(p, "c.range", true);
    assert.equal(p.skills["c.range"].box, 1, "only one promotion per day");
    t += 86400000;
    M.recordAttempt(p, "c.range", true);
    t += 86400000;
    M.recordAttempt(p, "c.range", true);
    assert.equal(p.skills["c.range"].box, 3);
    M.recordAttempt(p, "c.range", false);
    assert.equal(p.skills["c.range"].box, 1);
    M.recordAttempt(p, "c.range", false);
    assert.equal(p.skills["c.range"].box, 0);
  } finally {
    M.clock.now = realNow;
  }
});

test("reviews come due by days", () => {
  const realNow = M.clock.now;
  let t = Date.UTC(2026, 11, 10, 4);
  M.clock.now = () => t;
  try {
    const p = M.newProfile();
    M.recordAttempt(p, "f.order", true); // box 1
    t += 86400000; M.recordAttempt(p, "f.order", true); // box 2, due in 2 days
    assert.equal(M.isDue(p, "f.order"), false);
    t += 86400000;
    assert.equal(M.isDue(p, "f.order"), false);
    t += 86400000;
    assert.equal(M.isDue(p, "f.order"), true);
  } finally {
    M.clock.now = realNow;
  }
});

test("three in a row today bumps the tier, without raising the box", () => {
  const p = M.newProfile();
  assert.equal(M.currentTier(p, "f.order"), 1);
  for (let i = 0; i < 3; i++) M.recordAttempt(p, "f.order", true);
  assert.equal(p.skills["f.order"].box, 1);
  assert.equal(M.currentTier(p, "f.order"), 2);
  M.recordAttempt(p, "f.order", false);
  assert.equal(M.currentTier(p, "f.order"), 1);
});

test("assisted answers never promote and don't count toward accuracy", () => {
  const p = M.newProfile();
  M.recordAttempt(p, "f.order", true, { assisted: true });
  assert.equal(p.skills["f.order"].box, 0);
  assert.equal(p.skills["f.order"].attempts, 0);
  assert.equal(p.skills["f.order"].assisted, 1);
});

test("peeking at Notes halves damage when the setting is on", () => {
  for (const cost of [true, false]) {
    const profile = M.newProfile();
    profile.settings.notesCost = cost;
    const run = G.newRun(profile, 99);
    G.enterNode(profile, run, reachable(run.map, null)[0]);
    G.dismissPrimer(profile, run);
    G.peek(run);
    const fb = G.submitAnswer(profile, run, correctAnswer(run), null);
    assert.equal(fb.correct, true);
    assert.equal(fb.assisted, cost);
    assert.equal(fb.dealt, cost ? 3 : 6);
    assert.equal(profile.skills["f.order"].box, cost ? 0 : 1);
  }
});

test("Shortest Path doubles the first hit; Gradient Descent wears down the enemy", () => {
  const profile = M.newProfile();
  const run = G.newRun(profile, 99);
  run.lemmas.push("shortest", "descent");
  G.enterNode(profile, run, reachable(run.map, null)[0]);
  G.dismissPrimer(profile, run);
  const atk = run.fight.atk;
  const miss = G.submitAnswer(profile, run, "-999", null);
  assert.equal(miss.correct, false);
  assert.equal(run.fight.atk, atk - 1);
  G.continueFight(profile, run);
  if (run.fight.showPrimer) G.dismissPrimer(profile, run);
  const first = G.submitAnswer(profile, run, correctAnswer(run), null);
  assert.equal(first.dealt, 12, "6 base damage, doubled");
  G.continueFight(profile, run);
  if (run.fight.showPrimer) G.dismissPrimer(profile, run);
  const second = G.submitAnswer(profile, run, correctAnswer(run), null);
  assert.ok(second.dealt < 12, "only the first correct answer is doubled");
});

test("Inverse Function, Regression to the Mean and Dynamic Programming", () => {
  const profile = M.newProfile();
  const run = G.newRun(profile, 99);
  run.lemmas.push("inverse", "regression", "dynamic");
  G.enterNode(profile, run, reachable(run.map, null)[0]);
  G.dismissPrimer(profile, run);
  const next = () => { G.continueFight(profile, run); if (run.fight.showPrimer) G.dismissPrimer(profile, run); };

  // Inverse Function: the first miss is healed back by the next correct answer.
  const miss = G.submitAnswer(profile, run, "-999", null);
  assert.ok(miss.taken > 0);
  next();
  const undo = G.submitAnswer(profile, run, correctAnswer(run), null);
  assert.equal(undo.healed, miss.taken);
  assert.equal(run.hp, run.maxHp);

  // Dynamic Programming: +3 on a skill already solved this run.
  next();
  run.solved = [run.fight.problem.skillId];
  run.hp = 10; // below a third of 34, so Regression to the Mean heals 3
  const again = G.submitAnswer(profile, run, correctAnswer(run), null);
  assert.ok(again.notes.includes("Dynamic Programming +3"));
  assert.equal(again.healed, 3);
  assert.equal(run.hp, 10 + 3 - again.chargeTaken);

  // A second miss in the same fight isn't undone.
  if (run.fight.outcome) return;
  next();
  G.submitAnswer(profile, run, "-999", null);
  assert.equal(run.fight.inverseOwed, 0);
});

test("Balanced Tree, Exclusive Or and Accepting State", () => {
  const profile = M.newProfile();
  const run = G.newRun(profile, 99);
  run.lemmas.push("balanced", "xor", "accepting");
  G.enterNode(profile, run, reachable(run.map, null)[0]);
  G.dismissPrimer(profile, run);
  run.fight.hp = run.fight.maxHp = 100; // a tough enemy, so no answer here ends the fight
  const next = () => { G.continueFight(profile, run); if (run.fight.showPrimer) G.dismissPrimer(profile, run); };
  const topicNow = () => SKILL_BY_ID[run.fight.problem.skillId].topic;

  // Balanced Tree: +2 at full HP. Exclusive Or needs a previous correct answer, so not yet.
  const first = G.submitAnswer(profile, run, correctAnswer(run), null);
  assert.ok(first.notes.includes("Balanced Tree +2"));
  assert.ok(!first.notes.includes("Exclusive Or +3"));

  // Exclusive Or: +3 when the topic changes. Balanced Tree is off below half HP.
  next();
  run.lastTopic = "not-a-topic";
  run.hp = 16;
  const topic = topicNow();
  const second = G.submitAnswer(profile, run, correctAnswer(run), null);
  assert.ok(second.notes.includes("Exclusive Or +3"));
  assert.ok(!second.notes.includes("Balanced Tree +2"));
  assert.equal(run.lastTopic, topic);

  // Same topic again: no Exclusive Or.
  next();
  run.lastTopic = topicNow();
  const same = G.submitAnswer(profile, run, correctAnswer(run), null);
  assert.ok(!same.notes.includes("Exclusive Or +3"));

  // Accepting State: below a quarter of its HP, any correct answer finishes the enemy.
  next();
  run.fight.hp = 20;
  const last = G.submitAnswer(profile, run, correctAnswer(run), null);
  assert.ok(last.notes.includes("Accepting State: finished off"));
  assert.equal(run.fight.hp, 0);
});

test("skills unlock one at a time, topics at 70% over 8 attempts", () => {
  const p = M.newProfile();
  assert.deepEqual(M.unlockedSkills(p), ["f.order"], "only Foundations starts open");
  for (let i = 0; i < 8; i++) M.recordAttempt(p, "f.order", true);
  assert.deepEqual(M.unlockedSkills(p).filter((id) => !id.startsWith("f.")), ["s.card", "b.log", "d.power"], "then three tracks open");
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
  assert.ok(M.unlockedSkills(p).includes("n.mod"), "Number theory also branches off Sets & logic");
  assert.equal(M.isTopicUnlocked(p, "probability"), false);
  assert.equal(M.isTopicUnlocked(p, "graphs"), false, "Graphs waits for Counting");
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

// Whole runs played by a bot (see tests/bot.js). Saving mid-run (a JSON
// round trip) must change nothing.
test("bots finish runs; strong players win more than weak ones", () => {
  let strongWins = 0, weakWins = 0;
  for (let i = 0; i < 60; i++) {
    strongWins += playRun(M.newProfile(), 1000 + i, 0.9, i, false).run.result.won ? 1 : 0;
    weakWins += playRun(M.newProfile(), 1000 + i, 0.4, i, false).run.result.won ? 1 : 0;
  }
  assert.ok(strongWins > weakWins, `strong ${strongWins} vs weak ${weakWins}`);
  console.log(`# win rate over 60 runs: 90% accuracy ${strongWins}/60, 40% accuracy ${weakWins}/60`);
});

test("long runs: three floors, a new map and a different Paradox each floor", () => {
  let wins = 0;
  for (let i = 0; i < 20; i++) {
    const profile = M.newProfile();
    let run = G.newRun(profile, 300 + i, { mode: "long" });
    const bot = makeRng(i);
    const maps = new Set([JSON.stringify(run.map)]);
    while (run.phase !== "over") {
      if (run.phase === "map") G.enterNode(profile, run, bot.pick(reachable(run.map, run.at)));
      else if (run.phase === "fight") {
        if (run.fight.showPrimer) G.dismissPrimer(profile, run);
        else if (G.parryOpen(run)) G.answerParry(profile, run, G.proofOf(run.fight.parry).bad);
        else if (run.fight.feedback || run.fight.parry) G.continueFight(profile, run);
        else G.submitAnswer(profile, run, correctAnswer(run), null);
      } else if (run.phase === "reward") {
        if (run.reward.kind === "boss") {
          assert.equal(run.at, null, "a new floor starts at the top of a fresh map");
          maps.add(JSON.stringify(run.map));
        }
        G.chooseReward(profile, run, 0);
      } else if (run.phase === "rest") G.leaveRest(run);
      run = JSON.parse(JSON.stringify(run)); // survives save and load between every step
    }
    assert.equal(run.result.floors, 3);
    if (run.result.won) {
      wins += 1;
      assert.equal(run.result.floor, 3);
      assert.equal(run.bossesBeaten.length, 3);
      assert.equal(new Set(run.bossesBeaten).size, 3, "no Paradox twice in one run");
      assert.equal(maps.size, 3);
      assert.equal(profile.longRunsWon, 1);
    }
  }
  assert.ok(wins >= 18, `a perfect player should win long runs, won ${wins}/20`);
});

test("a skill doesn't repeat any of its recent questions", () => {
  const profile = M.newProfile();
  const rng = makeRng(5);
  for (const id of ["c.perm", "st.mean", "p.coins", "rf.compose"]) {
    const keys = [];
    for (let i = 0; i < G.RECENT_KEEP; i++) {
      const seed = G.freshSeed(profile, rng, id, 2);
      keys.push(G.problemKey(SKILL_BY_ID[id].gen(makeRng(seed), 2)));
    }
    assert.equal(new Set(keys).size, keys.length, `${id} repeated a question`);
    assert.deepEqual(profile.recent[id], keys);
  }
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
