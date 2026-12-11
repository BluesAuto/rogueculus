// Recurrences and induction: sequences defined by earlier terms, the
// recursion behind dynamic programming, and the proof technique that goes
// with them.

import { F } from "../frac.js";

const term = (k, coef, name = "a") => (k === 0 ? "" : `${k === 1 ? "" : k}${name}_{n-${coef}}`);
const plusConst = (d) => (d === 0 ? "" : d > 0 ? ` + ${d}` : ` - ${-d}`);
const fib = (n) => { let a = 0n, b = 1n; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a; };

// Ways to reach stair n with the allowed step sizes, never landing on `broken`.
function stairWays(n, steps, broken = -1) {
  const w = Array(n + 1).fill(0n);
  w[0] = 1n;
  for (let i = 1; i <= n; i++) {
    if (i === broken) continue;
    for (const s of steps) if (i - s >= 0) w[i] += w[i - s];
  }
  return w;
}

const INDUCTION_SUMS = [
  { id: "nat", lhs: "1 + 2 + \\cdots + n", rhs: "\\frac{n(n+1)}{2}", next: "n + 1", wrong: ["n", "n + 2", "2n + 1"],
    js: { "n + 1": "n+1", n: "n", "n + 2": "n+2", "2n + 1": "2*n+1" } },
  { id: "odd", lhs: "1 + 3 + \\cdots + (2n - 1)", rhs: "n^2", next: "2n + 1", wrong: ["2n - 1", "2n + 3", "n + 1"],
    js: { "2n + 1": "2*n+1", "2n - 1": "2*n-1", "2n + 3": "2*n+3", "n + 1": "n+1" } },
  { id: "pow", lhs: "1 + 2 + 4 + \\cdots + 2^{n-1}", rhs: "2^n - 1", next: "2^n", wrong: ["2^{n-1}", "2^{n+1}", "2n"],
    js: { "2^n": "2**n", "2^{n-1}": "2**(n-1)", "2^{n+1}": "2**(n+1)", "2n": "2*n" } },
  { id: "even", lhs: "2 + 4 + \\cdots + 2n", rhs: "n(n+1)", next: "2n + 2", wrong: ["2n", "n + 1", "2n + 4"],
    js: { "2n + 2": "2*n+2", "2n": "2*n", "n + 1": "n+1", "2n + 4": "2*n+4" } },
  { id: "sq", lhs: "1 + 4 + 9 + \\cdots + n^2", rhs: "\\frac{n(n+1)(2n+1)}{6}", next: "(n+1)^2", wrong: ["n^2", "(n+2)^2", "n^2 + 1"],
    js: { "(n+1)^2": "(n+1)**2", "n^2": "n**2", "(n+2)^2": "(n+2)**2", "n^2 + 1": "n**2+1" } },
];

// Claims about every n >= 1, and which part of an induction proof breaks.
const FLAWED = [
  { id: "sqodd", tex: "n^2 + n \\text{ is odd}", fails: "base", why: "$n^2 + n = n(n+1)$ is always even, so the base case $n = 1$ (giving 2) already fails. The step still \"works\": adding $2n + 2$ to an odd number keeps it odd." },
  { id: "fact", tex: "n! > 2^n", fails: "base", why: "At $n = 1$: $1 > 2$ is false, so the base case fails. The step is fine: if $n! > 2^n$ then $(n+1)! > (n+1)2^n \\ge 2^{n+1}$. The claim does hold from $n = 4$." },
  { id: "sq1even", tex: "n^2 + n + 1 \\text{ is even}", fails: "base", why: "$n^2 + n$ is even, so $n^2 + n + 1$ is always odd: the base case fails. The step holds vacuously." },
  { id: "sqpow", tex: "n^2 \\le 2^n", fails: "step", why: "True at $n = 1$ and $n = 2$, but $3^2 = 9 > 8$. So the step from 2 to 3 breaks." },
  { id: "lt10", tex: "n < 10", fails: "step", why: "The base case holds, but the step fails going from 9 to 10." },
  { id: "sq50", tex: "n^2 < 50", fails: "step", why: "The base case holds, but $7^2 = 49 < 50$ while $8^2 = 64$: the step fails from 7 to 8." },
  { id: "sqeven", tex: "n^2 + n \\text{ is even}", fails: "neither", why: "Base: $1 + 1 = 2$. Step: $(n+1)^2 + (n+1) = (n^2 + n) + 2(n+1)$, even plus even. A valid proof." },
  { id: "pow2", tex: "2^n \\ge n + 1", fails: "neither", why: "Base: $2 \\ge 2$. Step: $2^{n+1} = 2 \\cdot 2^n \\ge 2(n+1) \\ge n + 2$. A valid proof." },
  { id: "cube3", tex: "3 \\text{ divides } n^3 - n", fails: "neither", why: "Base: $0$ is divisible by 3. Step: $(n+1)^3 - (n+1) = (n^3 - n) + 3n^2 + 3n$. A valid proof." },
  { id: "four3", tex: "3 \\text{ divides } 4^n - 1", fails: "neither", why: "Base: $4 - 1 = 3$. Step: $4^{n+1} - 1 = 4(4^n - 1) + 3$. A valid proof." },
  { id: "even", tex: "n \\text{ is even}", fails: "both", why: "Base: 1 is odd, so it fails. Step: 2 is even but 3 isn't, so that fails too." },
  { id: "n1odd", tex: "n + 1 \\text{ is odd}", fails: "both", why: "Base: $1 + 1 = 2$ is even. Step: from $n = 2$ (3 is odd) to $n = 3$ (4 is even) it breaks too." },
];
const FLAW_TEXT = { base: "The base case", step: "The inductive step", neither: "Neither: the proof works", both: "Both" };

const STRUCTURE = [
  { type: "step", text: "Assume it holds for $n$; show it holds for $n + 1$" },
  { type: "backward", text: "Assume it holds for $n + 1$; show it holds for $n$" },
  { type: "examples", text: "Check $n = 1, 2, 3$; so it holds for all $n$" },
  { type: "circular", text: "Assume it holds for every $n$; conclude it for $n + 1$" },
];

export const recurSkills = [
  {
    id: "r.unroll",
    topic: "recur",
    name: "Unrolling recurrences",
    kind: "numeric",
    primer: {
      title: "Unrolling a recurrence",
      problem: "$a_0 = 2$ and $a_n = 3a_{n-1} - 1$. What is $a_3$?",
      steps: [
        "A recurrence builds each term from earlier ones. Start at the base case: $a_0 = 2$.",
        "Apply the rule one step at a time: $a_1 = 3 \\cdot 2 - 1 = 5$, then $a_2 = 3 \\cdot 5 - 1 = 14$.",
        "$a_3 = 3 \\cdot 14 - 1 = 41$.",
      ],
      answer: "41",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const a0 = rng.int(0, 5), c = rng.pick([2, 3]), d = rng.pick([-2, -1, 1, 2, 3, 4]), n = rng.int(3, 4);
        const a = [a0];
        for (let i = 1; i <= n; i++) a.push(c * a[i - 1] + d);
        return {
          prompt: `$a_0 = ${a0}$ and $a_n = ${c}a_{n-1}${plusConst(d)}$. What is $a_${n}$?`,
          answer: F(a[n]), params: { form: "first", a0, c, d, n },
          solution: a.slice(1).map((v, i) => `$a_${i + 1} = ${c} \\cdot ${a[i] < 0 ? `(${a[i]})` : a[i]}${plusConst(d)} = ${v}$.`),
        };
      }
      if (tier === 2) {
        let a0, a1;
        do { a0 = rng.int(0, 3); a1 = rng.int(0, 3); } while (a0 + a1 === 0);
        const p = rng.pick([1, 2]), q = rng.pick([1, 2, 3]), n = rng.int(5, 6);
        const a = [a0, a1];
        for (let i = 2; i <= n; i++) a.push(p * a[i - 1] + q * a[i - 2]);
        return {
          prompt: `$a_0 = ${a0}$, $a_1 = ${a1}$, and $a_n = ${term(p, 1)} + ${term(q, 2)}$. What is $a_${n}$?`,
          answer: F(a[n]), params: { form: "second", a0, a1, p, q, n },
          solution: [`Each term uses the two before it.`, `$a_2, a_3, \\ldots = ${a.slice(2).join(", ")}$.`, `So $a_${n} = ${a[n]}$.`],
        };
      }
      if (rng.next() < 0.5) {
        const B = rng.int(1, 2), K = rng.int(1, 3), N = rng.int(5, 7);
        const f = [B, B];
        for (let i = 2; i <= N; i++) f.push(f[i - 1] + K * f[i - 2]);
        return {
          prompt: `What does f(${N}) return?`,
          code: `def f(n):\n    if n <= 1:\n        return ${B}\n    return f(n - 1) + ${K === 1 ? "" : `${K} * `}f(n - 2)`,
          answer: F(f[N]), params: { form: "code2", B, K, N },
          solution: [`Base cases: f(0) = f(1) = ${B}.`, `Build up: f(2), f(3), … = ${f.slice(2).join(", ")}.`, `So f(${N}) = ${f[N]}.`],
        };
      }
      const A = rng.pick([1, 2, 3]), N = A === 3 ? rng.pick([8, 16]) : rng.pick([8, 16, 32]);
      const vals = [[1, 1]];
      for (let m = 2; m <= N; m *= 2) vals.push([m, A * vals[vals.length - 1][1] + m]);
      return {
        prompt: `What does f(${N}) return?`,
        code: `def f(n):\n    if n == 1:\n        return 1\n    return ${A === 1 ? "" : `${A} * `}f(n // 2) + n`,
        answer: F(vals[vals.length - 1][1]), params: { form: "halve", A, N },
        solution: [`f(${N}) needs f(${N / 2}), which needs f(${N / 4}), … down to f(1) = 1.`, `Going back up: ${vals.map(([m, v]) => `f(${m}) = ${v}`).join(", ")}.`],
      };
    },
  },

  {
    id: "r.closed",
    topic: "recur",
    name: "Closed forms",
    kind: "numeric",
    primer: {
      title: "Closed forms",
      problem: "Tower of Hanoi: $T(0) = 0$ and $T(n) = 2T(n-1) + 1$. What is $T(10)$?",
      steps: [
        "Unroll a few terms: 0, 1, 3, 7, 15, … Each is one less than a power of 2.",
        "Guess $T(n) = 2^n - 1$ and check that it fits the rule: $2(2^{n-1} - 1) + 1 = 2^n - 1$. It does.",
        "So $T(10) = 2^{10} - 1 = 1023$, without unrolling ten steps. You can type 2^10-1.",
      ],
      answer: "1023",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const a0 = rng.int(0, 20), d = rng.int(2, 9), N = rng.pick([20, 25, 50, 100]);
        return {
          prompt: `$a_0 = ${a0}$ and $a_n = a_{n-1} + ${d}$. What is $a_{${N}}$?`,
          answer: F(a0 + N * d), params: { form: "arith", a0, d, N },
          solution: [`Each step adds ${d}, so $a_n = ${a0} + ${d}n$.`, `$a_{${N}} = ${a0} + ${d} \\cdot ${N} = ${a0 + N * d}$.`],
        };
      }
      if (tier === 2) {
        if (rng.next() < 0.5) {
          const a0 = rng.int(1, 5), r = rng.pick([2, 3]), N = r === 3 ? rng.int(4, 7) : rng.int(5, 10);
          const ans = BigInt(a0) * BigInt(r) ** BigInt(N);
          return {
            prompt: `$a_0 = ${a0}$ and $a_n = ${r}a_{n-1}$. What is $a_{${N}}$?`,
            answer: F(ans), params: { form: "geo", a0, r, N },
            solution: [`Each step multiplies by ${r}, so $a_n = ${a0} \\cdot ${r}^n$.`, `$a_{${N}} = ${a0} \\cdot ${r}^{${N}} = ${ans}$.`],
          };
        }
        const N = rng.int(8, 12);
        return {
          prompt: `$T(0) = 0$ and $T(n) = 2T(n-1) + 1$. What is $T(${N})$?`,
          answer: F(2n ** BigInt(N) - 1n), params: { form: "hanoi", N },
          solution: [`Unrolled: 0, 1, 3, 7, 15, … so $T(n) = 2^n - 1$.`, `$T(${N}) = 2^{${N}} - 1 = ${2n ** BigInt(N) - 1n}$.`],
        };
      }
      const kind = rng.pick(["tri", "odd", "geo3"]);
      if (kind === "tri") {
        const a0 = rng.int(0, 10), N = rng.pick([20, 30, 40, 50, 100]);
        const ans = a0 + (N * (N + 1)) / 2;
        return {
          prompt: `$a_0 = ${a0}$ and $a_n = a_{n-1} + n$. What is $a_{${N}}$?`,
          answer: F(ans), params: { form: "tri", a0, N },
          solution: [`Unrolling adds $1 + 2 + \\cdots + n$, so $a_n = ${a0} + \\frac{n(n+1)}{2}$.`, `$a_{${N}} = ${a0} + \\frac{${N} \\cdot ${N + 1}}{2} = ${ans}$.`],
        };
      }
      if (kind === "odd") {
        const N = rng.int(12, 40);
        return {
          prompt: `$a_0 = 0$ and $a_n = a_{n-1} + 2n - 1$. What is $a_{${N}}$?`,
          answer: F(N * N), params: { form: "odd", N },
          solution: [`Unrolled: 0, 1, 4, 9, 16, … the perfect squares, so $a_n = n^2$.`, `$a_{${N}} = ${N}^2 = ${N * N}$.`],
        };
      }
      const N = rng.int(5, 8);
      const ans = 3n ** BigInt(N) - 1n;
      return {
        prompt: `$a_0 = 0$ and $a_n = 3a_{n-1} + 2$. What is $a_{${N}}$?`,
        answer: F(ans), params: { form: "geo3", N },
        solution: [`Unrolled: 0, 2, 8, 26, 80, … one less than powers of 3, so $a_n = 3^n - 1$.`, `Check: $3(3^{n-1} - 1) + 2 = 3^n - 1$.`, `$a_{${N}} = 3^{${N}} - 1 = ${ans}$.`],
      };
    },
  },

  {
    id: "r.count",
    topic: "recur",
    name: "Counting with recurrences",
    kind: "numeric",
    primer: {
      title: "Counting with recurrences",
      problem: "How many ways can you climb 5 stairs taking 1 or 2 steps at a time?",
      steps: [
        "Look at your last move: it's either 1 step (from stair 4) or 2 steps (from stair 3).",
        "So $W(n) = W(n-1) + W(n-2)$, with $W(1) = 1$ and $W(2) = 2$.",
        "$W(3) = 3$, $W(4) = 5$, $W(5) = 8$. Building up from small cases like this is dynamic programming.",
      ],
      answer: "8",
    },
    gen(rng, tier) {
      if (tier === 1) {
        if (rng.next() < 0.55) {
          const n = rng.int(3, 12), w = stairWays(n, [1, 2]);
          return {
            prompt: rng.pick([
              `How many ways can you climb ${n} stairs taking 1 or 2 steps at a time?`,
              `In how many ways can you write ${n} as an ordered sum of 1s and 2s? (1 + 2 and 2 + 1 count as different.)`,
              `A frog climbs a ladder with ${n} rungs, jumping up 1 or 2 rungs at a time. In how many ways can it reach the top rung?`,
            ]),
            answer: F(w[n]), params: { form: "stairs", n, steps: [1, 2] },
            solution: [`$W(n) = W(n-1) + W(n-2)$: the last move is 1 or 2 steps.`, `$W(1), W(2), \\ldots = ${w.slice(1).join(", ")}$.`],
          };
        }
        const n = rng.int(3, 10), w = stairWays(n, [1, 2]);
        return {
          prompt: `How many ways can you tile a 2 × ${n} strip with 2 × 1 dominoes?`,
          answer: F(w[n]), params: { form: "domino", n },
          solution: [`The left end is either one upright domino (leaving 2 × ${n - 1}) or two flat ones stacked (leaving 2 × ${n - 2}).`, `So $T(n) = T(n-1) + T(n-2)$ with $T(1) = 1$, $T(2) = 2$: ${w.slice(1).join(", ")}.`],
        };
      }
      if (tier === 2) {
        if (rng.next() < 0.5) {
          const n = rng.int(3, 12), ans = fib(n + 2);
          const seq = Array.from({ length: n }, (_, i) => fib(i + 3));
          return {
            prompt: rng.pick([
              `How many binary strings of length ${n} have no two 1s next to each other?`,
              `A row has ${n} seats. In how many ways can you choose which seats are taken so that no two taken seats are side by side? (Taking none counts.)`,
            ]),
            answer: F(ans), params: { form: "no11", n },
            solution: [`A valid string ends in 0 (any valid string of length $n - 1$, then 0) or in 01 (any valid string of length $n - 2$, then 01).`, `So $S(n) = S(n-1) + S(n-2)$ with $S(1) = 2$, $S(2) = 3$: ${seq.join(", ")}.`],
          };
        }
        const n = rng.int(4, 10), w = stairWays(n, [1, 2, 3]);
        return {
          prompt: rng.pick([
            `How many ways can you climb ${n} stairs taking 1, 2 or 3 steps at a time?`,
            `In how many ways can you write ${n} as an ordered sum of 1s, 2s and 3s?`,
          ]),
          answer: F(w[n]), params: { form: "stairs", n, steps: [1, 2, 3] },
          solution: [`$W(n) = W(n-1) + W(n-2) + W(n-3)$, with $W(0) = 1$.`, `$W(1), W(2), \\ldots = ${w.slice(1).join(", ")}$.`],
        };
      }
      const kind = rng.pick(["steps", "broken", "noaa"]);
      if (kind === "steps") {
        const steps = rng.pick([[1, 3], [2, 3], [1, 4]]), n = rng.int(6, 11), w = stairWays(n, steps);
        return {
          prompt: `How many ways can you climb ${n} stairs if each move is ${steps[0]} or ${steps[1]} steps?`,
          answer: F(w[n]), params: { form: "stairs", n, steps },
          solution: [`$W(n) = W(n-${steps[0]}) + W(n-${steps[1]})$, with $W(0) = 1$ and $W$ of a negative number $= 0$.`, `$W(1), W(2), \\ldots = ${w.slice(1).join(", ")}$.`],
        };
      }
      if (kind === "broken") {
        const n = rng.int(6, 10), k = rng.int(2, n - 1), w = stairWays(n, [1, 2], k);
        return {
          prompt: `You climb ${n} stairs taking 1 or 2 steps at a time, but stair ${k} is broken and you can't step on it. How many ways are there?`,
          answer: F(w[n]), params: { form: "stairs", n, steps: [1, 2], broken: k },
          solution: [`Same rule $W(n) = W(n-1) + W(n-2)$, but set $W(${k}) = 0$.`, `$W(1), W(2), \\ldots = ${w.slice(1).join(", ")}$.`],
        };
      }
      const n = rng.int(3, 6);
      const s = [1n, 3n];
      for (let i = 2; i <= n; i++) s.push(2n * s[i - 1] + 2n * s[i - 2]);
      return {
        prompt: `How many strings of length ${n} over the letters a, b, c never have two a's in a row?`,
        answer: F(s[n]), params: { form: "noaa", n },
        solution: [`A valid string ends in b or c (2 ways, after any valid string of length $n - 1$) or in "ba"/"ca" (2 ways, after any valid string of length $n - 2$).`, `So $S(n) = 2S(n-1) + 2S(n-2)$ with $S(0) = 1$, $S(1) = 3$: ${s.slice(1).join(", ")}.`],
      };
    },
  },

  {
    id: "r.calls",
    topic: "recur",
    name: "Recursion and memoization",
    kind: "numeric",
    primer: {
      title: "Recursion call counts",
      problem: "How many calls does fib(5) make in total, counting the first one?",
      code: "def fib(n):\n    if n <= 1:\n        return n\n    return fib(n - 1) + fib(n - 2)",
      steps: [
        "The number of calls has its own recurrence: $C(n) = 1 + C(n-1) + C(n-2)$, with $C(0) = C(1) = 1$.",
        "$C(2) = 3$, $C(3) = 5$, $C(4) = 9$, $C(5) = 15$.",
        "The calls grow as fast as the Fibonacci numbers: exponentially. Memoizing (caching each fib(k) the first time) means each one is computed only once.",
      ],
      answer: "15",
    },
    gen(rng, tier) {
      const FIB = "def fib(n):\n    if n <= 1:\n        return n\n    return fib(n - 1) + fib(n - 2)";
      if (tier === 1) {
        if (rng.next() < 0.5) {
          const N = rng.int(2, 7), ans = 2 ** (N + 1) - 1;
          const name = rng.pick(["f", "grow", "split"]);
          return {
            prompt: `How many calls does ${name}(${N}) make in total, counting the first one?`,
            code: `def ${name}(n):\n    if n == 0:\n        return 1\n    return ${name}(n - 1) + ${name}(n - 1)`,
            answer: F(ans), params: { form: "double", N },
            solution: [`Each call makes 2 more, so the calls form a full binary tree with levels $1, 2, 4, \\ldots, 2^{${N}}$.`, `Total: $2^{${N + 1}} - 1 = ${ans}$.`],
          };
        }
        const N = rng.pick([rng.int(5, 40), rng.int(41, 200), rng.pick([256, 500, 1000, 1024])]);
        const chain = [];
        for (let m = N; m > 0; m = Math.floor(m / 2)) chain.push(m);
        chain.push(0);
        return {
          prompt: `How many calls does f(${N}) make in total, counting the first one?`,
          code: "def f(n):\n    if n == 0:\n        return 0\n    return 1 + f(n // 2)",
          answer: F(chain.length), params: { form: "halve", N },
          solution: [`Each call halves n (rounding down) until it reaches 0: ${chain.join(", ")}.`, `That's ${chain.length} calls, about $\\log_2 n$.`],
        };
      }
      if (tier === 2) {
        if (rng.next() < 0.35) {
          const N = rng.int(3, 6);
          const C = [1, 1, 1];
          for (let i = 3; i <= N; i++) C.push(1 + C[i - 1] + C[i - 2] + C[i - 3]);
          return {
            prompt: `How many calls does trib(${N}) make in total, counting the first one?`,
            code: "def trib(n):\n    if n <= 2:\n        return 1\n    return trib(n - 1) + trib(n - 2) + trib(n - 3)",
            answer: F(C[N]), params: { form: "trib", N },
            solution: [`$C(n) = 1 + C(n-1) + C(n-2) + C(n-3)$, with $C(0) = C(1) = C(2) = 1$.`, `$C(3), C(4), \\ldots = ${C.slice(3).join(", ")}$.`],
          };
        }
        const N = rng.int(3, 10);
        const C = [1, 1];
        for (let i = 2; i <= N; i++) C.push(1 + C[i - 1] + C[i - 2]);
        return {
          prompt: rng.pick([
            `How many calls does fib(${N}) make in total, counting the first one?`,
            `Running fib(${N}) below, how many times is fib called in all?`,
          ]),
          code: FIB, answer: F(C[N]), params: { form: "fib", N },
          solution: [`$C(n) = 1 + C(n-1) + C(n-2)$ with $C(0) = C(1) = 1$.`, `$C(2), C(3), \\ldots = ${C.slice(2).join(", ")}$.`],
        };
      }
      if (rng.next() < 0.5) {
        const N = rng.int(6, 9), K = rng.int(1, 3);
        const ans = fib(N - K + 1);
        return {
          prompt: `Calling fib(${N}) once, how many times does fib(${K}) get called?`,
          code: FIB, answer: F(ans), params: { form: "repeat", N, K },
          solution: [
            `Let $R(n)$ count the calls to fib(${K}) made by fib(n). Then $R(n) = R(n-1) + R(n-2)$, with $R(${K}) = 1$ and $R(${K - 1}) = 0$.`,
            `That's the Fibonacci sequence again: fib(${K}) is recomputed ${ans} times. This waste is what memoization removes.`,
          ],
        };
      }
      const N = rng.int(5, 12);
      return {
        prompt: `With the memo below, how many calls does fib(${N}) make in total (cache hits count as calls)?`,
        code: "memo = {}\ndef fib(n):\n    if n in memo:\n        return memo[n]\n    if n <= 1:\n        return n\n    memo[n] = fib(n - 1) + fib(n - 2)\n    return memo[n]",
        answer: F(2 * N - 1), params: { form: "memo", N },
        solution: [
          `The first calls run down one side: fib(${N}), fib(${N - 1}), …, fib(1). That's ${N} calls.`,
          `Each fib(k) with $k \\ge 2$ makes one more call, fib(k − 2), which returns at once (from the memo or a base case): ${N - 1} more.`,
          `Total: $2n - 1 = ${2 * N - 1}$ calls, instead of exponentially many.`,
        ],
      };
    },
  },

  {
    id: "r.induct",
    topic: "recur",
    name: "Proof by induction",
    kind: "choice",
    primer: {
      title: "Proof by induction",
      problem: "To prove $1 + 2 + \\cdots + n = \\frac{n(n+1)}{2}$ for every $n \\ge 1$, what does the inductive step do?",
      steps: [
        "Base case: check $n = 1$. $1 = \\frac{1 \\cdot 2}{2}$, true.",
        "Inductive step: assume the claim for $n$, then add the next term to both sides: $\\frac{n(n+1)}{2} + (n+1) = \\frac{(n+1)(n+2)}{2}$, which is the claim for $n + 1$.",
        "Base case plus step proves it for every $n$, like dominoes: the first one falls, and each one knocks over the next. Checking a few examples proves nothing.",
      ],
      answer: "Assume it for n, prove it for n + 1",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const c = rng.pick(INDUCTION_SUMS);
        const shuffled = rng.shuffle(STRUCTURE);
        return {
          prompt: `You want to prove $${c.lhs} = ${c.rhs}$ for every $n \\ge 1$. You've checked $n = 1$. What is the inductive step?`,
          choices: shuffled.map((o) => o.text), correct: shuffled.findIndex((o) => o.type === "step"), choiceStyle: "words",
          params: { form: "structure", type: "step", optionTypes: shuffled.map((o) => o.type) },
          solution: [
            `The step assumes the claim for $n$ and uses it to prove the claim for $n + 1$. Together with the base case, that covers every $n$.`,
            `Checking examples isn't a proof, and assuming the claim for every $n$ assumes what you're trying to prove.`,
          ],
        };
      }
      if (tier === 2) {
        const c = rng.pick(INDUCTION_SUMS);
        const opts = rng.shuffle([c.next, ...c.wrong]);
        return {
          prompt: `Proving $${c.lhs} = ${c.rhs}$ by induction: going from $n$ to $n + 1$, what do you add to both sides?`,
          choices: opts.map((o) => `$${o}$`), correct: opts.indexOf(c.next),
          params: { form: "term", claim: c.id, options: opts.map((o) => c.js[o]) },
          solution: [`The sum for $n + 1$ is the sum for $n$ plus the next term, which is the general term with $n + 1$ in place of $n$: $${c.next}$.`],
        };
      }
      const c = rng.pick(FLAWED);
      const types = rng.shuffle(["base", "step", "neither", "both"]);
      return {
        prompt: `Claim: $${c.tex}$ for every $n \\ge 1$. Which part of an induction proof fails?`,
        choices: types.map((t) => FLAW_TEXT[t]), correct: types.indexOf(c.fails), choiceStyle: "words",
        params: { form: "flaw", claim: c.id, type: c.fails, optionTypes: types },
        solution: [c.why, `A proof needs both parts. A working step with a false base case proves nothing, and so does a true base case with a broken step.`],
      };
    },
  },
];
