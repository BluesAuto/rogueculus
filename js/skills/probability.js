// Discrete probability skills. Same shape as counting.js.
// All answers are exact fractions; the keypad accepts fractions or decimals.

import { F, Frac, nCr } from "../frac.js";

// One card from a standard 52-card deck: [description, number of such cards].
const CARDS = {
  heart: ["a heart", 13], face: ["a face card (J, Q or K)", 12], ace: ["an ace", 4], red: ["a red card", 26],
  redface: ["a red face card", 6], number: ["a number card (2 to 10)", 36], spadeace: ["a spade or an ace", 16],
  blackking: ["a black king", 2], low: ["a 2, 3 or 4", 12], notheart: ["not a heart", 39],
};
// Facts about one die roll, named so the tests can check each one separately.
export const DIE_FACTS = {
  even: "even", odd: "odd", prime: "prime", gt2: "greater than 2", gt3: "greater than 3", gt4: "greater than 4",
  le2: "at most 2", le3: "at most 3", le4: "at most 4", le5: "at most 5",
};
export const dieFact = (key, x) => key === "even" ? x % 2 === 0 : key === "odd" ? x % 2 === 1 : key === "prime" ? [2, 3, 5].includes(x)
  : key.startsWith("gt") ? x > Number(key.slice(2)) : x <= Number(key.slice(2));
const family = (key) => key.replace(/\d/g, "").replace("odd", "even");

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
      if (tier === 2 && rng.next() < 0.35) {
        const key = rng.pick(Object.keys(CARDS));
        const [what, count] = CARDS[key];
        const ans = new Frac(count, 52);
        return {
          prompt: `Draw one card from a shuffled standard 52-card deck. What is the probability it's ${what}?`,
          answer: ans, params: { form: "card", key },
          solution: [`There are ${count} such cards out of 52.`, `$P = \\frac{${count}}{52} = ${ans.tex()}$.`],
        };
      }
      if (tier === 2 && rng.next() < 0.3) {
        const d = rng.int(0, 5);
        const ways = d === 0 ? 6 : 2 * (6 - d);
        const ans = new Frac(ways, 36);
        return {
          prompt: d === 0 ? `Roll two fair dice. What is P(both show the same number)?` : `Roll two fair dice. What is P(the two results differ by exactly ${d})?`,
          answer: ans, params: { form: "diff-eq", d },
          solution: [`There are $6 \\times 6 = 36$ ordered outcomes.`, d === 0 ? `Doubles: (1,1) to (6,6), 6 outcomes.` : `Pairs ${d} apart: ${6 - d} with the first die higher and ${6 - d} with it lower, ${ways} in all.`, `$P = \\frac{${ways}}{36} = ${ans.tex()}$.`],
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
      if (rng.next() < 0.25) {
        const m = rng.int(2, 5);
        const ans = new Frac(m * m, 36);
        return {
          prompt: `Roll two fair dice. What is P(the larger result is at most ${m})?`,
          answer: ans, params: { form: "max-le", m },
          solution: [`Both dice must show ${m} or less: $${m} \\times ${m} = ${m * m}$ outcomes.`, `$P = \\frac{${m * m}}{36} = ${ans.tex()}$.`],
        };
      }
      if (rng.next() < 0.35) {
        const s = rng.int(3, 10);
        let ways = 0;
        for (let t = 2; t <= s; t++) ways += 6 - Math.abs(7 - t);
        const ans = new Frac(ways, 36);
        return {
          prompt: `Roll two fair dice. What is P(sum ≤ ${s})?`,
          answer: ans, params: { form: "sum-le", s },
          solution: [`Add the ways for each sum from 2 to ${s}: ${ways} of the 36 outcomes.`, `$P = \\frac{${ways}}{36} = ${ans.tex()}$.`],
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
          : rng.pick([
              `Flip ${n} fair coins. What is P(exactly ${k} heads)?`,
              `A random ${n}-bit string: what is P(exactly ${k} ones)?`,
              `You guess on ${n} true/false questions. What is P(exactly ${k} right)?`,
            ]),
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
      if (tier === 1 && rng.next() < 0.65) {
        const n = rng.int(2, 6);
        const ans = F(1).sub(new Frac(1, 2 ** n));
        return {
          prompt: rng.pick([
            `Flip ${n} fair coins. What is P(at least one head)?`,
            `A random ${n}-bit string: what is P(it has at least one 1)?`,
            `You guess on ${n} true/false questions. What is P(at least one is right)?`,
          ]),
          answer: ans, params: { form: "coins", n },
          solution: [`P(no heads) $= \\left(\\frac{1}{2}\\right)^{${n}} = \\frac{1}{${2 ** n}}$.`, `$1 - \\frac{1}{${2 ** n}} = ${ans.tex()}$.`],
        };
      }
      // A d-sided die (or d equally likely outcomes) tried n times; at least one hit on `face`.
      const n = tier === 3 ? rng.int(3, 4) : 2;
      if (tier > 1 && rng.next() < 0.4) {
        const d = rng.pick([2, 4, 5, 10]);
        const none = new Frac(d - 1, d).pow(n);
        const ans = F(1).sub(none);
        return {
          prompt: rng.pick([
            `Each of ${n} servers is down with probability $\\frac{1}{${d}}$, independently. What is P(at least one is down)?`,
            `Each of ${n} independent tests fails with probability $\\frac{1}{${d}}$. What is P(at least one fails)?`,
          ]),
          answer: ans, params: { form: "dice", n, face: 1, sides: d },
          solution: [`P(none fail) $= \\left(${new Frac(d - 1, d).tex()}\\right)^{${n}} = ${none.tex()}$.`, `$1 - ${none.tex()} = ${ans.tex()}$.`],
        };
      }
      const sides = tier === 1 ? rng.pick([4, 8]) : rng.pick([4, 6, 6, 8, 10, 12]);
      const face = rng.int(1, sides);
      const none = new Frac(sides - 1, sides).pow(n);
      const ans = F(1).sub(none);
      return {
        prompt: sides === 6 ? `Roll a fair die ${n} times. What is P(at least one ${face})?` : `Roll a fair ${sides}-sided die ${n} times. What is P(at least one ${face})?`,
        answer: ans, params: { form: "dice", n, face, sides },
        solution: [`P(no ${face} in one roll) $= ${new Frac(sides - 1, sides).tex()}$, so P(none in ${n}) $= ${none.tex()}$.`, `$1 - ${none.tex()} = ${ans.tex()}$.`],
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
      if (tier === 1 && rng.next() < 0.6) {
        const a = rng.int(1, 5), b = rng.int(2, 6);
        const pa = new Frac(a, 6), pb = new Frac(7 - b, 6), ans = pa.mul(pb);
        return {
          prompt: `Roll two fair dice. What is P(the first shows at most ${a} and the second at least ${b})?`,
          answer: ans, params: { form: "dice-pair", a, b },
          solution: [`The dice are independent, so multiply: $${pa.tex()} \\times ${pb.tex()}$.`, `$= ${ans.tex()}$.`],
        };
      }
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
      const r = rng.int(2, 6), b = rng.int(1, tier === 1 ? 4 : 5), t = r + b;
      const [thing, R, B] = rng.pick([["marbles", "red", "blue"], ["socks", "black", "white"], ["pens", "working", "dry"]]);
      const holder = { marbles: "A bag", socks: "A drawer", pens: "A cup" }[thing];
      if (tier === 3 && rng.next() < 0.6) {
        const ans = new Frac(2 * r * b, t * (t - 1));
        return {
          prompt: thing === "pens"
            ? `${holder} has ${r} working and ${b} dry pens. Grab 2 at random. What is P(one of each)?`
            : `${holder} has ${r} ${R} and ${b} ${B} ${thing}. Draw 2 without replacement. What is P(one of each color)?`,
          answer: ans, params: { form: "mixed", r, b },
          solution: [
            `Red then blue: $\\frac{${r}}{${t}} \\cdot \\frac{${b}}{${t - 1}}$. Blue then red gives the same product.`,
            `$2 \\cdot \\frac{${r * b}}{${t * (t - 1)}} = ${ans.tex()}$.`,
          ],
        };
      }
      const ans = new Frac(r * (r - 1), t * (t - 1));
      return {
        prompt: thing === "pens"
          ? `${holder} has ${r} working and ${b} dry pens. Grab 2 at random. What is P(both work)?`
          : `${holder} has ${r} ${R} and ${b} ${B} ${thing}. Draw 2 without replacement. What is P(both ${R})?`,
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
      if (tier === 1 && rng.next() < 0.5) {
        const count = rng.int(3, 5);
        const values = Array.from({ length: count }, () => rng.int(0, 10));
        const sum = values.reduce((a, b) => a + b, 0);
        const ans = new Frac(sum, count);
        return {
          prompt: `A spinner has ${count} equal sections labeled ${values.slice(0, -1).join(", ")} and ${values[count - 1]}. What is the expected value of one spin?`,
          answer: ans, params: { form: "values", values },
          solution: [`Each section has probability $\\frac{1}{${count}}$, so the expected value is the average.`, `$\\frac{${values.join(" + ")}}{${count}} = ${ans.tex()}$.`],
        };
      }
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
      if (tier === 1 && rng.next() < 0.6) {
        const keys = Object.keys(DIE_FACTS);
        let given, want, B;
        do {
          given = rng.pick(keys); want = rng.pick(keys);
          B = [1, 2, 3, 4, 5, 6].filter((x) => dieFact(given, x));
        } while (family(given) === family(want) || B.length < 2);
        const AB = B.filter((x) => dieFact(want, x));
        const ans = new Frac(AB.length, B.length);
        return {
          prompt: `Roll a fair die. Given the result is ${DIE_FACTS[given]}, what is the probability it's ${DIE_FACTS[want]}?`,
          answer: ans, params: { form: "die-facts", given, want },
          solution: [`Given ${DIE_FACTS[given]}: {${B.join(", ")}}.`, `Of those, ${AB.length ? `{${AB.join(", ")}}` : "none"} ${AB.length === 1 ? "is" : "are"} ${DIE_FACTS[want]}.`, `$P = \\frac{${AB.length}}{${B.length}} = ${ans.tex()}$.`],
        };
      }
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
      const form = rng.pick(["atleast", "given-sum", "given-sum", "ge-double"]);
      if (form === "given-sum") {
        let s, face, B, AB;
        do {
          s = rng.int(3, 11); face = rng.int(1, 6);
          B = [1, 2, 3, 4, 5, 6].flatMap((a) => [1, 2, 3, 4, 5, 6].map((b) => [a, b])).filter(([a, b]) => a + b === s);
          AB = B.filter(([a, b]) => a === face || b === face);
        } while (AB.length === 0);
        const ans = new Frac(AB.length, B.length);
        return {
          prompt: `Roll two dice. Given the sum is ${s}, what is P(at least one die shows ${face})?`,
          answer: ans, params: { form: "given-sum", s, face },
          solution: [`Ordered pairs with sum ${s}: ${B.map(([a, b]) => `(${a},${b})`).join(", ")}. That's ${B.length}.`, `${AB.length} of them contain a ${face}.`, `$P = \\frac{${AB.length}}{${B.length}} = ${ans.tex()}$.`],
        };
      }
      if (form === "ge-double") {
        const s = rng.int(6, 11);
        let n = 0;
        for (let t = s; t <= 12; t++) n += 6 - Math.abs(7 - t);
        const doubles = [1, 2, 3, 4, 5, 6].filter((d) => 2 * d >= s).length;
        const ans = new Frac(doubles, n);
        return {
          prompt: `Roll two dice. Given the sum is at least ${s}, what is P(doubles)?`,
          answer: ans, params: { form: "ge-double", s },
          solution: [`Outcomes with sum at least ${s}: ${n}.`, `Doubles among them: ${doubles}.`, `$P = \\frac{${doubles}}{${n}} = ${ans.tex()}$.`],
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
