// Discrete probability skills. Same shape as counting.js.
// All answers are exact fractions; the keypad accepts fractions or decimals.

import { F, Frac, nCr } from "../frac.js";

export const probabilitySkills = [
  {
    id: "p.basic",
    topic: "probability",
    name: "Equally likely outcomes",
    kind: "numeric",
    primer: {
      title: "Equally likely outcomes",
      problem: "Roll a fair die. What is P(result > 4)?",
      steps: [
        "Favorable outcomes: {5, 6}, so 2.",
        "Total equally likely outcomes: 6.",
        "$P = \\frac{\\text{favorable}}{\\text{total}} = \\frac{2}{6} = \\frac{1}{3}$.",
      ],
      answer: "1/3",
    },
    gen(rng, tier) {
      if (tier === 1) {
        if (rng.next() < 0.5) {
          const r = rng.int(1, 7), b = rng.int(1, 7);
          const ans = new Frac(r, r + b);
          return {
            prompt: `A bag has ${r} red and ${b} blue marbles. You draw one at random. What is P(red)?`,
            answer: ans, params: { form: "bag", r, b },
            solution: [`${r} favorable out of $${r} + ${b} = ${r + b}$.`, `$P = \\frac{${r}}{${r + b}} = ${ans.tex()}$.`],
          };
        }
        const k = rng.int(1, 5);
        const ans = new Frac(6 - k, 6);
        return {
          prompt: `Roll a fair six-sided die. What is P(result > ${k})?`,
          answer: ans, params: { form: "die-gt", k },
          solution: [`Results ${k + 1} to 6: that's ${6 - k} outcomes out of 6.`, `$P = \\frac{${6 - k}}{6} = ${ans.tex()}$.`],
        };
      }
      if (tier === 2) {
        const s = rng.int(2, 12);
        const ways = 6 - Math.abs(7 - s);
        const ans = new Frac(ways, 36);
        return {
          prompt: `Roll two fair dice. What is P(sum = ${s})?`,
          answer: ans, params: { form: "sum-eq", s },
          solution: [
            `There are $6 \\times 6 = 36$ ordered outcomes.`,
            `Pairs summing to ${s}: ${ways}.`,
            `$P = \\frac{${ways}}{36} = ${ans.tex()}$.`,
          ],
        };
      }
      const s = rng.int(4, 11);
      let ways = 0;
      for (let t = s; t <= 12; t++) ways += 6 - Math.abs(7 - t);
      const ans = new Frac(ways, 36);
      return {
        prompt: `Roll two fair dice. What is P(sum ≥ ${s})?`,
        answer: ans, params: { form: "sum-ge", s },
        solution: [
          `Add the ways for each sum from ${s} to 12: ${ways} of the 36 outcomes.`,
          `$P = \\frac{${ways}}{36} = ${ans.tex()}$.`,
        ],
      };
    },
  },

  {
    id: "p.coins",
    topic: "probability",
    name: "Exactly k heads",
    kind: "numeric",
    primer: {
      title: "Exactly k heads",
      problem: "Flip 3 fair coins. What is P(exactly 2 heads)?",
      steps: [
        "Total outcomes: $2^3 = 8$.",
        "Ways to choose which 2 of the 3 flips are heads: $\\binom{3}{2} = 3$.",
        "$P = \\frac{3}{8}$.",
      ],
      answer: "3/8",
    },
    gen(rng, tier) {
      const n = tier === 1 ? rng.int(2, 3) : tier === 2 ? rng.int(3, 4) : rng.int(4, 6);
      const atLeast = tier === 3 && rng.next() < 0.5;
      const k = atLeast ? rng.int(n - 2, n - 1) : rng.int(0, n);
      let ways = 0n;
      if (atLeast) for (let j = k; j <= n; j++) ways += nCr(n, j);
      else ways = nCr(n, k);
      const total = 2n ** BigInt(n);
      const ans = new Frac(ways, total);
      return {
        prompt: atLeast
          ? `Flip ${n} fair coins. What is P(at least ${k} heads)?`
          : rng.pick([`Flip ${n} fair coins. What is P(exactly ${k} heads)?`, `A random ${n}-bit string: what is P(exactly ${k} ones)?`]),
        answer: ans, params: { n, k, atLeast },
        solution: atLeast
          ? [`Total: $2^{${n}} = ${total}$.`, `Add $\\binom{${n}}{j}$ for $j = ${k}..${n}$: ${ways}.`, `$P = \\frac{${ways}}{${total}} = ${ans.tex()}$.`]
          : [`Total: $2^{${n}} = ${total}$.`, `Choose which ${k} are heads: $\\binom{${n}}{${k}} = ${ways}$.`, `$P = \\frac{${ways}}{${total}} = ${ans.tex()}$.`],
      };
    },
  },

  {
    id: "p.complement",
    topic: "probability",
    name: "At least one",
    kind: "numeric",
    primer: {
      title: "At least one (use the complement)",
      problem: "Flip 3 fair coins. What is P(at least one head)?",
      steps: [
        "\"At least one\" has many cases. Its opposite, \"none\", has one.",
        "P(no heads) $= \\left(\\frac{1}{2}\\right)^3 = \\frac{1}{8}$.",
        "$P = 1 - \\frac{1}{8} = \\frac{7}{8}$.",
      ],
      answer: "7/8",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const n = rng.int(2, 5);
        const ans = F(1).sub(new Frac(1, 2 ** n));
        return {
          prompt: `Flip ${n} fair coins. What is P(at least one head)?`,
          answer: ans, params: { form: "coins", n },
          solution: [`P(no heads) $= \\left(\\frac{1}{2}\\right)^{${n}} = \\frac{1}{${2 ** n}}$.`, `$1 - \\frac{1}{${2 ** n}} = ${ans.tex()}$.`],
        };
      }
      const n = tier === 2 ? 2 : 3;
      const face = rng.int(1, 6);
      const none = new Frac(5, 6).pow(n);
      const ans = F(1).sub(none);
      return {
        prompt: `Roll a fair die ${n} times. What is P(at least one ${face})?`,
        answer: ans, params: { form: "dice", n, face },
        solution: [`P(no ${face} in one roll) $= \\frac{5}{6}$, so P(none in ${n}) $= ${none.tex()}$.`, `$1 - ${none.tex()} = ${ans.tex()}$.`],
      };
    },
  },

  {
    id: "p.indep",
    topic: "probability",
    name: "Independent events",
    kind: "numeric",
    primer: {
      title: "Independent events",
      problem: "Flip a coin and roll a die. What is P(heads and a 6)?",
      steps: [
        "The coin doesn't affect the die, so the events are independent.",
        "Multiply: $\\frac{1}{2} \\times \\frac{1}{6} = \\frac{1}{12}$.",
      ],
      answer: "1/12",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const k = rng.int(1, 5);
        const pd = new Frac(k, 6);
        const ans = new Frac(1, 2).mul(pd);
        return {
          prompt: `Flip a fair coin and roll a fair die. What is P(heads and a result ≤ ${k})?`,
          answer: ans, params: { form: "coin-die", k },
          solution: [`Independent, so multiply: $\\frac{1}{2} \\times ${pd.tex()}$.`, `$= ${ans.tex()}$.`],
        };
      }
      const da = rng.pick([2, 3, 4, 5]), db = rng.pick([2, 3, 4, 5, 6]);
      const a = new Frac(rng.int(1, da - 1), da), b = new Frac(rng.int(1, db - 1), db);
      const union = tier === 3 && rng.next() < 0.6;
      const ans = union ? a.add(b).sub(a.mul(b)) : a.mul(b);
      return {
        prompt: union
          ? `$A$ and $B$ are independent, $P(A) = ${a.tex()}$ and $P(B) = ${b.tex()}$. What is $P(A \\cup B)$?`
          : `$A$ and $B$ are independent, $P(A) = ${a.tex()}$ and $P(B) = ${b.tex()}$. What is $P(A \\cap B)$?`,
        answer: ans, params: { form: union ? "union" : "inter", a: a.toString(), b: b.toString() },
        solution: union
          ? [`$P(A \\cup B) = P(A) + P(B) - P(A)P(B)$.`, `$${a.tex()} + ${b.tex()} - ${a.mul(b).tex()} = ${ans.tex()}$.`]
          : [`Independent: $P(A \\cap B) = P(A)\\,P(B)$.`, `$${a.tex()} \\times ${b.tex()} = ${ans.tex()}$.`],
      };
    },
  },

  {
    id: "p.draw",
    topic: "probability",
    name: "Without replacement",
    kind: "numeric",
    primer: {
      title: "Drawing without replacement",
      problem: "A bag has 3 red and 2 blue marbles. Draw 2 without putting the first back. P(both red)?",
      steps: [
        "First red: $\\frac{3}{5}$.",
        "Now 2 red remain out of 4: $\\frac{2}{4}$.",
        "$\\frac{3}{5} \\times \\frac{2}{4} = \\frac{6}{20} = \\frac{3}{10}$.",
      ],
      answer: "3/10",
    },
    gen(rng, tier) {
      const r = rng.int(2, tier === 1 ? 4 : 6), b = rng.int(1, tier === 1 ? 3 : 5), t = r + b;
      if (tier === 3 && rng.next() < 0.6) {
        const ans = new Frac(2 * r * b, t * (t - 1));
        return {
          prompt: `A bag has ${r} red and ${b} blue marbles. Draw 2 without replacement. What is P(one of each color)?`,
          answer: ans, params: { form: "mixed", r, b },
          solution: [
            `Red then blue: $\\frac{${r}}{${t}} \\cdot \\frac{${b}}{${t - 1}}$. Blue then red gives the same product.`,
            `$2 \\cdot \\frac{${r * b}}{${t * (t - 1)}} = ${ans.tex()}$.`,
          ],
        };
      }
      const ans = new Frac(r * (r - 1), t * (t - 1));
      return {
        prompt: `A bag has ${r} red and ${b} blue marbles. Draw 2 without replacement. What is P(both red)?`,
        answer: ans, params: { form: "both", r, b },
        solution: [`$\\frac{${r}}{${t}} \\times \\frac{${r - 1}}{${t - 1}}$.`, `$= \\frac{${r * (r - 1)}}{${t * (t - 1)}} = ${ans.tex()}$.`],
      };
    },
  },

  {
    id: "p.expect",
    topic: "probability",
    name: "Expected value",
    kind: "numeric",
    primer: {
      title: "Expected value",
      problem: "Win ₱10 with probability 1/4, otherwise win nothing. What is the expected winnings?",
      steps: [
        "$E[X] = \\sum x \\cdot P(x)$.",
        "$10 \\cdot \\frac{1}{4} + 0 \\cdot \\frac{3}{4} = 2.5$.",
        "On average you win ₱2.50 per play.",
      ],
      answer: "2.5",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const n = rng.pick([4, 6, 8, 10, 12, 20]);
        const ans = new Frac(n + 1, 2);
        return {
          prompt: `What is the expected value of one roll of a fair ${n}-sided die (faces 1 to ${n})?`,
          answer: ans, params: { form: "die", n },
          solution: [`The average of 1 to ${n} is $\\frac{1 + ${n}}{2}$.`, `$= ${ans.tex()}$.`],
        };
      }
      if (tier === 2) {
        const d = rng.pick([2, 4, 5, 10]), num = rng.int(1, d - 1), p = new Frac(num, d);
        const w = rng.pick([10, 20, 40, 50, 100]), l = rng.pick([5, 10, 20]);
        const ans = p.mul(w).sub(F(1).sub(p).mul(l));
        return {
          prompt: `A game: win ₱${w} with probability $${p.tex()}$, otherwise lose ₱${l}. What is the expected value in pesos?`,
          answer: ans, params: { form: "game", p: p.toString(), w, l },
          solution: [
            `$E = ${w} \\cdot ${p.tex()} - ${l} \\cdot ${F(1).sub(p).tex()}$.`,
            `$= ${ans.tex()}$${ans.isInt() ? "" : ` (≈ ${ans.toNumber().toFixed(2)})`}.`,
          ],
        };
      }
      const n = rng.int(2, 10), d = rng.pick([2, 3, 4, 5, 6]);
      const p = new Frac(rng.int(1, d - 1), d);
      const ans = p.mul(n);
      return {
        prompt: rng.pick([
          `A biased coin lands heads with probability $${p.tex()}$. Flip it ${n} times. What is the expected number of heads?`,
          `Each of ${n} requests fails independently with probability $${p.tex()}$. What is the expected number of failures?`,
        ]),
        answer: ans, params: { form: "binom", n, p: p.toString() },
        solution: [`Linearity of expectation: add $${p.tex()}$ once per trial.`, `$${n} \\cdot ${p.tex()} = ${ans.tex()}$.`],
      };
    },
  },

  {
    id: "p.cond",
    topic: "probability",
    name: "Conditional probability",
    kind: "numeric",
    primer: {
      title: "Conditional probability",
      problem: "Roll a die. Given the result is even, what is P(result > 3)?",
      steps: [
        "Knowing it's even shrinks the outcomes to {2, 4, 6}.",
        "Of those, {4, 6} are > 3.",
        "$P(A \\mid B) = \\frac{|A \\cap B|}{|B|} = \\frac{2}{3}$.",
      ],
      answer: "2/3",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const k = rng.int(1, 5);
        const parity = rng.pick(["even", "odd"]);
        const B = [1, 2, 3, 4, 5, 6].filter((x) => (parity === "even" ? x % 2 === 0 : x % 2 === 1));
        const AB = B.filter((x) => x > k);
        const ans = new Frac(AB.length, B.length);
        return {
          prompt: `Roll a fair die. Given the result is ${parity}, what is P(result > ${k})?`,
          answer: ans, params: { form: "die", k, parity },
          solution: [`Given ${parity}: {${B.join(", ")}}.`, `Of those, ${AB.length ? `{${AB.join(", ")}}` : "none"} are > ${k}.`, `$P = \\frac{${AB.length}}{${B.length}} = ${ans.tex()}$.`],
        };
      }
      if (tier === 2) {
        const first = rng.int(1, 6), s = rng.int(first + 2, first + 6);
        const ways = [1, 2, 3, 4, 5, 6].filter((x) => first + x >= s).length;
        const ans = new Frac(ways, 6);
        return {
          prompt: `Roll two dice. Given the first die shows ${first}, what is P(sum ≥ ${s})?`,
          answer: ans, params: { form: "first", first, s },
          solution: [`The second die needs at least ${s - first}.`, `That's ${ways} of 6 faces: $${ans.tex()}$.`],
        };
      }
      const face = rng.int(1, 6);
      return {
        prompt: `Roll two dice. Given at least one die shows ${face}, what is P(both show ${face})?`,
        answer: new Frac(1, 11), params: { form: "atleast", face },
        solution: [`Outcomes with at least one ${face}: $36 - 25 = 11$.`, `Only one of them is (${face}, ${face}): $\\frac{1}{11}$.`],
      };
    },
  },
];
