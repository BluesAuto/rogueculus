// Big-O and algorithm analysis. Code snippets are Python. Problems with code
// put it in `code`, which the UI shows as a code block under the prompt.

import { F } from "../frac.js";

// Complexity classes in increasing order.
export const CLASSES = {
  "1": "O(1)",
  log: "O(\\log n)",
  n: "O(n)",
  nlog: "O(n \\log n)",
  n158: "O(n^{\\log_2 3})",
  n2: "O(n^2)",
  n3: "O(n^3)",
  exp: "O(2^n)",
};
const ORDER = Object.keys(CLASSES);

// Loop patterns shared by "count the steps" and "which Big-O".
// `count(n)` is the exact number of times the marked line runs.
export const LOOPS = {
  single: { cls: "n", code: (n) => `for i in range(${n}):\n    work()` },
  step: { cls: "n", code: (n, k) => `for i in range(0, ${n}, ${k}):\n    work()` },
  seq: { cls: "n", code: (n) => `for i in range(${n}):\n    work()\nfor j in range(${n}):\n    work()` },
  constant: { cls: "1", code: () => `for i in range(100):\n    work()` },
  nested: { cls: "n2", code: (n) => `for i in range(${n}):\n    for j in range(${n}):\n        work()` },
  triangle: { cls: "n2", code: (n) => `for i in range(${n}):\n    for j in range(i):\n        work()` },
  triangle2: { cls: "n2", code: (n) => `for i in range(${n}):\n    for j in range(i, ${n}):\n        work()` },
  doubling: { cls: "log", code: (n) => `i = 1\nwhile i < ${n}:\n    work()\n    i *= 2` },
  halving: { cls: "log", code: (n) => `m = ${n}\nwhile m > 1:\n    work()\n    m //= 2` },
  nestedlog: { cls: "nlog", code: (n) => `for i in range(${n}):\n    j = 1\n    while j < ${n}:\n        work()\n        j *= 2` },
  triple: { cls: "n3", code: (n) => `for i in range(${n}):\n    for j in range(${n}):\n        for k in range(${n}):\n            work()` },
  fib: { cls: "exp", code: (n) => `def f(n):\n    work()\n    if n < 2:\n        return n\n    return f(n - 1) + f(n - 2)\n\nf(${n})` },
};

function classOptions(rng, correct) {
  const idx = ORDER.indexOf(correct);
  const pool = ORDER.filter((c) => c !== correct && c !== "n158");
  // Prefer neighbors so the options are tempting.
  const near = pool.filter((c) => Math.abs(ORDER.indexOf(c) - idx) <= 2);
  const picks = rng.shuffle(near).slice(0, 3);
  for (const c of rng.shuffle(pool)) if (picks.length < 3 && !picks.includes(c)) picks.push(c);
  return rng.shuffle([correct, ...picks]);
}

// Functions for "which grows fastest". rank: growth class order. tex shown to player.
const GROWTH = [
  { id: "c7", rank: 0, tex: "7" },
  { id: "log", rank: 1, tex: "\\log_2 n" },
  { id: "log3", rank: 1, tex: "\\log_2 (n^3)", tricky: true },
  { id: "sqrt", rank: 2, tex: "\\sqrt{n}" },
  { id: "n", rank: 3, tex: "n" },
  { id: "100n", rank: 3, tex: "100n", tricky: true },
  { id: "nlog", rank: 4, tex: "n \\log_2 n" },
  { id: "n15", rank: 5, tex: "n^{1.5}" },
  { id: "n2", rank: 6, tex: "n^2" },
  { id: "5n2", rank: 6, tex: "5n^2 + 3n", tricky: true },
  { id: "n3", rank: 7, tex: "n^3" },
  { id: "2n", rank: 8, tex: "2^n" },
  { id: "2n1", rank: 8, tex: "2^{n+1}", tricky: true },
  { id: "fact", rank: 9, tex: "n!" },
];

const RECURRENCES = [
  { tex: "T(n) = T(n/2) + 1", cls: "log", tiers: [1, 2, 3], hint: "Binary search: halve the problem, constant work per level, $\\log n$ levels." },
  { tex: "T(n) = T(n-1) + 1", cls: "n", tiers: [1, 2, 3], hint: "One step per level, $n$ levels." },
  { tex: "T(n) = 2T(n/2) + n", cls: "nlog", tiers: [1, 2, 3], hint: "Merge sort: $n$ work per level, $\\log n$ levels." },
  { tex: "T(n) = T(n-1) + n", cls: "n2", tiers: [2, 3], hint: "$n + (n-1) + \\dots + 1 = \\frac{n(n+1)}{2}$." },
  { tex: "T(n) = 2T(n-1) + 1", cls: "exp", tiers: [2, 3], hint: "The calls double at every level: $2^n$." },
  { tex: "T(n) = T(n/2) + n", cls: "n", tiers: [2, 3], hint: "$n + n/2 + n/4 + \\dots < 2n$." },
  { tex: "T(n) = 2T(n/2) + 1", cls: "n", tiers: [2, 3], hint: "Master theorem: $n^{\\log_2 2} = n$ beats the $O(1)$ work." },
  { tex: "T(n) = 4T(n/2) + n", cls: "n2", tiers: [3], hint: "Master theorem: $n^{\\log_2 4} = n^2$ beats the $n$ work." },
  { tex: "T(n) = 2T(n/2) + n^2", cls: "n2", tiers: [3], hint: "Master theorem: the $n^2$ work at the top dominates." },
  { tex: "T(n) = 8T(n/2) + n^2", cls: "n3", tiers: [3], hint: "Master theorem: $n^{\\log_2 8} = n^3$ beats $n^2$." },
  { tex: "T(n) = 3T(n/2) + n", cls: "n158", tiers: [3], hint: "Master theorem: $n^{\\log_2 3} \\approx n^{1.58}$ beats $n$ (Karatsuba)." },
];

export const bigoSkills = [
  {
    id: "b.log",
    topic: "bigo",
    name: "Logarithms and halving",
    kind: "numeric",
    primer: {
      title: "Logarithms and halving",
      problem: "What is $\\log_2 32$?",
      steps: [
        "$\\log_2 n$ asks: how many times do you double 1 to reach $n$? Or halve $n$ to reach 1?",
        "$32 \\to 16 \\to 8 \\to 4 \\to 2 \\to 1$: 5 halvings, so $\\log_2 32 = 5$.",
        "This is why binary search on 1,000,000 items takes only about 20 steps.",
      ],
      answer: "5",
    },
    gen(rng, tier) {
      if (tier === 1) {
        if (rng.next() < 0.3) {
          const b = rng.pick([3, 10]), k = rng.int(1, b === 3 ? 6 : 4), n = b ** k;
          return {
            prompt: `What is $\\log_{${b}} ${n}$?`,
            answer: F(k), params: { form: "log", n, base: b },
            solution: [`$${b}^{${k}} = ${n}$.`, `So $\\log_{${b}} ${n} = ${k}$.`],
          };
        }
        const k = rng.int(2, 12), n = 2 ** k;
        return {
          prompt: rng.pick([
            `What is $\\log_2 ${n}$?`,
            `How many times must you halve ${n} to reach 1?`,
            `A tournament starts with ${n} players and each round knocks out half. How many rounds until one is left?`,
          ]),
          answer: F(k), params: { form: "log", n },
          solution: [`$2^{${k}} = ${n}$.`, `So $\\log_2 ${n} = ${k}$.`],
        };
      }
      if (tier === 2) {
        let n;
        do n = rng.int(5, 1000); while ((n & (n - 1)) === 0);
        const k = Math.floor(Math.log2(n));
        return {
          prompt: `How many bits does it take to write ${n} in binary?`,
          answer: F(k + 1), params: { form: "bits", n },
          solution: [`$2^{${k}} = ${2 ** k} \\le ${n} < ${2 ** (k + 1)} = 2^{${k + 1}}$.`, `So ${n} needs $${k} + 1 = ${k + 1}$ bits.`],
        };
      }
      let n;
      do n = rng.int(10, 1000); while ((n & (n - 1)) === 0);
      const k = Math.floor(Math.log2(n));
      return {
        prompt: `Binary search on a sorted list of ${n} items. In the worst case, how many items does it compare against before finding the target?`,
        answer: F(k + 1), params: { form: "bsearch", n },
        solution: [
          "Each comparison halves the remaining range.",
          `$\\lfloor \\log_2 ${n} \\rfloor + 1 = ${k} + 1 = ${k + 1}$.`,
        ],
      };
    },
  },

  {
    id: "b.ops",
    topic: "bigo",
    name: "Counting steps",
    kind: "numeric",
    primer: {
      title: "Counting steps",
      problem: "How many times does work() run?",
      code: "for i in range(4):\n    for j in range(i):\n        work()",
      steps: [
        "i = 0 runs the inner loop 0 times, i = 1 once, i = 2 twice, i = 3 three times.",
        "$0 + 1 + 2 + 3 = 6$.",
        "In general $\\sum_{i=0}^{n-1} i = \\frac{n(n-1)}{2}$, which is $O(n^2)$.",
      ],
      answer: "6",
    },
    gen(rng, tier) {
      const choices = { 1: ["single", "step", "nested"], 2: ["triangle", "triangle2", "doubling", "halving"], 3: ["nestedlog", "triangle", "triangle2", "doubling"] }[tier];
      const pattern = rng.pick(choices);
      let n = { single: rng.int(5, 30), step: rng.int(10, 40), nested: rng.int(3, 9), triangle: rng.int(4, 12), triangle2: rng.int(4, 12), doubling: rng.int(5, 200), halving: rng.int(5, 200), nestedlog: rng.int(3, 20) }[pattern];
      if (tier === 3 && (pattern === "triangle" || pattern === "triangle2")) n = rng.int(12, 30);
      const k = rng.int(2, 5);
      const lg = (x) => Math.ceil(Math.log2(x));
      const count = {
        single: n, step: Math.ceil(n / k), nested: n * n,
        triangle: (n * (n - 1)) / 2, triangle2: (n * (n + 1)) / 2,
        doubling: lg(n), halving: Math.floor(Math.log2(n)), nestedlog: n * lg(n),
      }[pattern];
      const why = {
        single: `The loop runs once per $i$ from 0 to ${n - 1}.`,
        step: `$i$ goes $0, ${k}, ${2 * k}, \\dots$ while below ${n}: $\\lceil ${n}/${k} \\rceil$ values.`,
        nested: `${n} outer × ${n} inner.`,
        triangle: `$0 + 1 + \\dots + ${n - 1} = \\frac{${n}\\cdot${n - 1}}{2}$.`,
        triangle2: `$${n} + ${n - 1} + \\dots + 1 = \\frac{${n}\\cdot${n + 1}}{2}$.`,
        doubling: `$i = 1, 2, 4, \\dots$ while below ${n}: that's $\\lceil \\log_2 ${n} \\rceil$ values.`,
        halving: `$m$ halves (rounding down) until it reaches 1: $\\lfloor \\log_2 ${n} \\rfloor$ times.`,
        nestedlog: `Inner loop: $\\lceil \\log_2 ${n} \\rceil = ${lg(n)}$ times, for each of ${n} outer steps.`,
      }[pattern];
      return {
        prompt: "How many times does work() run?",
        code: LOOPS[pattern].code(n, k),
        answer: F(count), params: { pattern, n, k },
        solution: [why, `Total: ${count}.`],
      };
    },
  },

  {
    id: "b.loops",
    topic: "bigo",
    name: "Big-O of loops",
    kind: "choice",
    primer: {
      title: "Big-O of loops",
      problem: "What is the running time in terms of $n$?",
      code: "for i in range(n):\n    j = 1\n    while j < n:\n        j *= 2",
      steps: [
        "The outer loop runs $n$ times.",
        "The inner loop doubles $j$, so it runs about $\\log_2 n$ times.",
        "Multiply nested loops: $O(n \\log n)$. Add loops that run one after another: $O(n) + O(n) = O(n)$.",
      ],
      answer: "O(n log n)",
    },
    gen(rng, tier) {
      const choices = { 1: ["single", "nested", "constant", "seq"], 2: ["triangle", "doubling", "halving", "seq", "triple"], 3: ["nestedlog", "triangle2", "halving", "fib", "triple"] }[tier];
      const pattern = rng.pick(choices);
      const cls = LOOPS[pattern].cls;
      const opts = classOptions(rng, cls);
      const why = {
        single: "One loop over $n$ items.", seq: "Two loops one after another: $n + n = 2n$, still $O(n)$.",
        constant: "The loop runs 100 times no matter what $n$ is.", nested: "Two nested loops over $n$: $n \\cdot n$.",
        triangle: "$0 + 1 + \\dots + (n-1) = \\frac{n(n-1)}{2}$, so $O(n^2)$.", triangle2: "$n + (n-1) + \\dots + 1$, so $O(n^2)$.",
        doubling: "$i$ doubles each time, so about $\\log_2 n$ steps.", halving: "$m$ halves each time, so about $\\log_2 n$ steps.",
        nestedlog: "$n$ outer steps times $\\log n$ doubling steps.", triple: "Three nested loops over $n$.",
        fib: "Each call makes two more calls, so the call tree roughly doubles per level.",
      }[pattern];
      return {
        prompt: "What is the running time in terms of $n$?",
        code: LOOPS[pattern].code("n", "k"),
        choices: opts.map((c) => `$${CLASSES[c]}$`), correct: opts.indexOf(cls),
        params: { pattern, options: opts },
        solution: [why, `Answer: $${CLASSES[cls]}$.`],
      };
    },
  },

  {
    id: "b.compare",
    topic: "bigo",
    name: "Growth rates",
    kind: "choice",
    primer: {
      title: "Growth rates",
      problem: "Which grows fastest as $n \\to \\infty$: $n^2$, $n \\log n$, $2^n$, $\\sqrt{n}$?",
      steps: [
        "Order to memorize: $1 < \\log n < \\sqrt{n} < n < n \\log n < n^2 < n^3 < 2^n < n!$.",
        "Constants and lower-order terms don't change the class: $5n^2 + 3n$ is still $n^2$.",
        "So $2^n$ is the fastest here.",
      ],
      answer: "2^n",
    },
    gen(rng, tier) {
      const pool = GROWTH.filter((g) => tier === 3 || !g.tricky);
      const byRank = {};
      for (const g of rng.shuffle(pool)) if (!byRank[g.rank]) byRank[g.rank] = g;
      let ranks = rng.shuffle(Object.keys(byRank).map(Number));
      if (tier === 1) ranks = ranks.filter((r) => r !== 9);
      const picked = ranks.slice(0, 4).map((r) => byRank[r]);
      const fastest = rng.next() < 0.7;
      const target = picked.reduce((best, g) => ((fastest ? g.rank > best.rank : g.rank < best.rank) ? g : best));
      return {
        prompt: `Which grows ${fastest ? "fastest" : "slowest"} as $n \\to \\infty$?`,
        choices: picked.map((g) => `$${g.tex}$`), correct: picked.indexOf(target),
        params: { ids: picked.map((g) => g.id), fastest },
        solution: [
          "$1 < \\log n < \\sqrt{n} < n < n \\log n < n^{1.5} < n^2 < n^3 < 2^n < n!$. Constant factors don't change the class.",
          `Answer: $${target.tex}$.`,
        ],
      };
    },
  },

  {
    id: "b.master",
    topic: "bigo",
    name: "Recurrences",
    kind: "choice",
    primer: {
      title: "Recurrences",
      problem: "Merge sort: $T(n) = 2T(n/2) + n$. What is $T(n)$ in Big-O?",
      steps: [
        "Each level of recursion does $n$ total work (splitting and merging).",
        "Halving $n$ until it hits 1 takes $\\log_2 n$ levels.",
        "$n \\cdot \\log n$ gives $O(n \\log n)$.",
      ],
      answer: "O(n log n)",
    },
    gen(rng, tier) {
      const r = rng.pick(RECURRENCES.filter((x) => x.tiers.includes(tier)));
      const opts = classOptions(rng, r.cls);
      return {
        prompt: `$${r.tex}$ with $T(1) = 1$. What is $T(n)$?`,
        choices: opts.map((c) => `$${CLASSES[c]}$`), correct: opts.indexOf(r.cls),
        params: { tex: r.tex, options: opts },
        solution: [r.hint, `Answer: $${CLASSES[r.cls]}$.`],
      };
    },
  },
];
