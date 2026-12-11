// Balance sim: bots with fresh profiles play many runs; prints win rates.
//   node tools/balance.mjs [runs per cell, default 400]
// Compare against the numbers in docs/DESIGN.md before changing damage,
// HP or charge values. Bots: see tests/bot.js.
import * as M from "../js/mastery.js";
import { playRun } from "../tests/bot.js";

const N = Number(process.argv[2] ?? 400);
const stats = { parries: 0, caught: 0, answers: 0, runs: 0 };
for (const mode of ["short", "long"]) {
  for (const confidence of [false, true]) {
    const cells = [];
    for (const acc of [0.7, 0.8, 0.9, 1]) {
      let wins = 0;
      for (let i = 0; i < N; i++) {
        const { run, profile } = playRun(M.newProfile(), 10000 + i, acc, 777 + i, { mode, confidence });
        if (run.result.won) wins++;
        if (mode === "short" && acc === 0.8) { stats.answers += run.result.correct + run.result.wrong; stats.runs += 1; }
        stats.parries += profile.proofs?.seen ?? 0;
        stats.caught += profile.proofs?.caught ?? 0;
      }
      cells.push(`${Math.round(acc * 100)}% → ${Math.round((100 * wins) / N)}%`);
    }
    console.log(`${mode.padEnd(5)} Sure/Guess ${confidence ? "on " : "off"}: ${cells.join("   ")}`);
  }
}
console.log(`proofs faced per run: ${(stats.parries / (N * 16)).toFixed(2)}; answers per short run at 80%: ${(stats.answers / stats.runs).toFixed(1)}`);
