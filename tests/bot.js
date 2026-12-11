// A bot player for tests and the balance sim (tools/balance.mjs).
// It answers right with probability `accuracy`, parries broken proofs at the
// same rate, and, with `confidence` on, says Sure on 85% of its right answers
// and 30% of its wrong ones (roughly a calibrated human).

import * as G from "../js/game.js";
import { makeRng } from "../js/rng.js";
import { reachable } from "../js/map.js";
import { SKILL_BY_ID } from "../js/skills/index.js";

export function correctAnswer(run) {
  const p = G.problemOf(run.fight.problem);
  return SKILL_BY_ID[run.fight.problem.skillId].kind === "choice" ? p.correct : p.answer.toString();
}

// One step of play. Returns what the bot did, for tests that want to look.
export function botStep(profile, run, bot, { accuracy = 1, confidence = false, sureRight = 0.85, sureWrong = 0.3 } = {}) {
  if (run.phase === "map") { G.enterNode(profile, run, bot.pick(reachable(run.map, run.at))); return "map"; }
  if (run.phase === "reward") { G.chooseReward(profile, run, 0); return "reward"; }
  if (run.phase === "rest") { G.leaveRest(run); return "rest"; }
  const f = run.fight;
  if (f.showPrimer) { G.dismissPrimer(profile, run); return "primer"; }
  if (G.parryOpen(run)) {
    const pr = G.proofOf(f.parry);
    const right = bot.next() < accuracy;
    G.answerParry(profile, run, right ? pr.bad : (pr.bad + 1) % pr.steps.length);
    return "parry";
  }
  if (f.feedback || f.parry) { G.continueFight(profile, run); return "continue"; }
  const right = bot.next() < accuracy;
  const ans = correctAnswer(run);
  const input = right ? ans : (typeof ans === "number" ? (ans + 1) % 4 : "-999");
  const call = confidence ? (bot.next() < (right ? sureRight : sureWrong) ? "sure" : "guess") : null;
  const fb = G.submitAnswer(profile, run, input, 5000, { confidence: call });
  if (fb.correct !== right) throw new Error("bot answer misjudged");
  return "answer";
}

export function playRun(profile, seed, accuracy, botSeed, { roundTrip = false, mode = "short", confidence = false } = {}) {
  let run = G.newRun(profile, seed, { mode });
  const bot = makeRng(botSeed);
  let steps = 0;
  while (run.phase !== "over") {
    if (++steps > 4000) throw new Error("run did not finish");
    if (roundTrip) {
      run = JSON.parse(JSON.stringify(run));
      profile = JSON.parse(JSON.stringify(profile));
    }
    botStep(profile, run, bot, { accuracy, confidence });
  }
  return { run, profile };
}
