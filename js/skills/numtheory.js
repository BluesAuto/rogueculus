// Number theory and modular arithmetic: the math behind hashing, checksums,
// clocks and cryptography. "a mod m" always means the remainder in 0..m-1,
// like Python's % (so -7 mod 3 = 2).

import { F } from "../frac.js";

const mod = (a, m) => ((a % m) + m) % m;
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

export const numtheorySkills = [
  {
    id: "n.mod",
    topic: "numtheory",
    name: "Remainders (mod)",
    kind: "numeric",
    primer: {
      title: "Remainders (mod)",
      problem: "What is $47 \\bmod 5$?",
      steps: [
        "$a \\bmod m$ is the remainder after dividing $a$ by $m$: always between 0 and $m-1$.",
        "$47 = 9 \\cdot 5 + 2$, so $47 \\bmod 5 = 2$.",
        "For negatives, add $m$ until you land in range: $-7 \\bmod 3 = 2$ (because $-7 = -3 \\cdot 3 + 2$). Python's % does the same.",
      ],
      answer: "2",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const m = rng.int(3, 12), a = rng.int(m + 1, 120);
        return {
          prompt: rng.pick([`What is $${a} \\bmod ${m}$?`, `In Python, what is ${a} % ${m}?`]),
          answer: F(mod(a, m)), params: { form: "plain", a, m },
          solution: [`$${a} = ${Math.floor(a / m)} \\cdot ${m} + ${mod(a, m)}$.`, `Remainder: ${mod(a, m)}.`],
        };
      }
      if (tier === 2) {
        if (rng.next() < 0.5) {
          const m = rng.int(3, 9), a = -rng.int(1, 30);
          return {
            prompt: `In Python, what is (${a}) % ${m}? (Python always returns a value from 0 to ${m - 1}.)`,
            answer: F(mod(a, m)), params: { form: "plain", a, m },
            solution: [`Find the multiple of ${m} at or below ${a}: $${Math.floor(a / m) * m}$.`, `$${a} - (${Math.floor(a / m) * m}) = ${mod(a, m)}$.`],
          };
        }
        const start = rng.int(0, 23), h = rng.int(25, 200);
        return {
          prompt: `It's ${start}:00 on a 24-hour clock. What hour will it be ${h} hours from now? (Answer 0–23.)`,
          answer: F(mod(start + h, 24)), params: { form: "clock", start, h },
          solution: [`Clocks wrap at 24: $(${start} + ${h}) \\bmod 24$.`, `$${start + h} \\bmod 24 = ${mod(start + h, 24)}$.`],
        };
      }
      if (rng.next() < 0.5) {
        const m = rng.pick([7, 11, 13, 17]), k = rng.int(100, 9999);
        return {
          prompt: `A hash table has ${m} slots and uses $h(k) = k \\bmod ${m}$. Which slot does key ${k} go in?`,
          answer: F(mod(k, m)), params: { form: "plain", a: k, m },
          solution: [`$${k} = ${Math.floor(k / m)} \\cdot ${m} + ${mod(k, m)}$.`, `Slot ${mod(k, m)}.`],
        };
      }
      const m = rng.int(5, 11), a = rng.int(20, 99), b = rng.int(20, 99), op = rng.pick(["+", "\\cdot"]);
      const val = op === "+" ? mod(a + b, m) : mod(a * b, m);
      return {
        prompt: `What is $(${a} ${op} ${b}) \\bmod ${m}$? (Hint: reduce each number first.)`,
        answer: F(val), params: { form: "op", a, b, m, op: op === "+" ? "add" : "mul" },
        solution: [`$${a} \\equiv ${mod(a, m)}$ and $${b} \\equiv ${mod(b, m)} \\pmod{${m}}$.`, `$(${mod(a, m)} ${op} ${mod(b, m)}) \\bmod ${m} = ${val}$.`],
      };
    },
  },

  {
    id: "n.gcd",
    topic: "numtheory",
    name: "GCD and LCM",
    kind: "numeric",
    primer: {
      title: "GCD and LCM",
      problem: "What is $\\gcd(48, 18)$?",
      steps: [
        "Euclid's algorithm: $\\gcd(a, b) = \\gcd(b, a \\bmod b)$, until the remainder is 0.",
        "$\\gcd(48, 18) = \\gcd(18, 12) = \\gcd(12, 6) = \\gcd(6, 0) = 6$.",
        "And $\\text{lcm}(a, b) = \\frac{a \\cdot b}{\\gcd(a, b)}$.",
      ],
      answer: "6",
    },
    gen(rng, tier) {
      const g = rng.int(2, tier === 1 ? 9 : 15);
      let x, y;
      do { x = rng.int(1, tier === 1 ? 9 : 15); y = rng.int(1, tier === 1 ? 9 : 15); } while (x === y || gcd(x, y) !== 1);
      const a = g * x, b = g * y;
      if (tier === 3 && rng.next() < 0.5) {
        const l = (a * b) / g;
        return {
          prompt: `What is $\\text{lcm}(${a}, ${b})$?`, answer: F(l), params: { form: "lcm", a, b },
          solution: [`$\\gcd(${a}, ${b}) = ${g}$.`, `$\\text{lcm} = \\frac{${a} \\cdot ${b}}{${g}} = ${l}$.`],
        };
      }
      const steps = [];
      let p = Math.max(a, b), q = Math.min(a, b);
      while (q) { steps.push(`\\gcd(${p}, ${q})`); [p, q] = [q, p % q]; }
      steps.push(`${p}`);
      return {
        prompt: `What is $\\gcd(${a}, ${b})$?`, answer: F(g), params: { form: "gcd", a, b },
        solution: ["Euclid: replace the pair with (smaller, remainder).", `$${steps.join(" = ")}$.`],
      };
    },
  },

  {
    id: "n.divisors",
    topic: "numtheory",
    name: "Primes and divisors",
    kind: "numeric",
    primer: {
      title: "Primes and divisors",
      problem: "How many positive divisors does 12 have?",
      steps: [
        "Factor into primes: $12 = 2^2 \\cdot 3$.",
        "A divisor picks an exponent for each prime: 0–2 for 2 and 0–1 for 3.",
        "$(2+1)(1+1) = 6$: they are 1, 2, 3, 4, 6, 12.",
      ],
      answer: "6",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const n = rng.int(10, 60);
        let p = 2; while (n % p) p++;
        return {
          prompt: `What is the smallest prime factor of ${n}?`, answer: F(p), params: { form: "spf", n },
          solution: [`Try primes in order: 2, 3, 5, 7, …`, `${n} = ${p} × ${n / p}, so it's ${p}.`],
        };
      }
      if (tier === 2) {
        const n = rng.int(20, 60);
        const primes = [];
        for (let k = 2; k <= n; k++) { let ok = true; for (let d = 2; d * d <= k; d++) if (k % d === 0) ok = false; if (ok) primes.push(k); }
        return {
          prompt: `How many primes are there from 1 to ${n}?`, answer: F(primes.length), params: { form: "pi", n },
          solution: [`List them: ${primes.join(", ")}.`, `That's ${primes.length}.`],
        };
      }
      const [p, q] = rng.shuffle([2, 3, 5]).slice(0, 2);
      const a = rng.int(1, p === 2 ? 4 : 2), b = rng.int(1, 2);
      const n = p ** a * q ** b;
      return {
        prompt: `How many positive divisors does ${n} have?`, answer: F((a + 1) * (b + 1)), params: { form: "tau", n },
        solution: [`$${n} = ${p}^{${a}} \\cdot ${q}^{${b}}$.`, `$(${a}+1)(${b}+1) = ${(a + 1) * (b + 1)}$.`],
      };
    },
  },

  {
    id: "n.powmod",
    topic: "numtheory",
    name: "Powers mod m",
    kind: "numeric",
    primer: {
      title: "Powers mod m",
      problem: "What is $3^{100} \\bmod 4$?",
      steps: [
        "Don't compute $3^{100}$. Reduce as you go: $3 \\equiv -1 \\pmod 4$.",
        "$(-1)^{100} = 1$, so the answer is 1.",
        "Or look for the cycle: $3^1 \\equiv 3$, $3^2 \\equiv 1$, then it repeats every 2.",
      ],
      answer: "1",
    },
    gen(rng, tier) {
      const m = tier === 1 ? rng.int(3, 7) : tier === 2 ? rng.int(5, 11) : rng.pick([7, 9, 10, 11, 13]);
      const a = rng.int(2, tier === 1 ? 5 : 12);
      const k = tier === 1 ? rng.int(2, 5) : tier === 2 ? rng.int(6, 30) : rng.int(50, 999);
      let r = 1;
      const cycle = [];
      for (let i = 1; i <= k; i++) { r = (r * a) % m; if (i <= 12) cycle.push(r); }
      return {
        prompt: m === 10 ? `What is the last digit of $${a}^{${k}}$?` : `What is $${a}^{${k}} \\bmod ${m}$?`,
        answer: F(r), params: { a, k, m },
        solution: [`Powers of ${a} mod ${m}: ${cycle.slice(0, 8).join(", ")}${k > 8 ? ", …" : ""} (they cycle).`, `For exponent ${k}: ${r}.`],
      };
    },
  },

  {
    id: "n.inverse",
    topic: "numtheory",
    name: "Modular inverses",
    kind: "numeric",
    primer: {
      title: "Modular inverses",
      problem: "Find $x$ with $3x \\equiv 1 \\pmod 7$.",
      steps: [
        "The inverse of 3 mod 7 is the number that multiplies with 3 to leave remainder 1.",
        "Try $x = 1, 2, 3, \\dots$: $3 \\cdot 5 = 15 = 2 \\cdot 7 + 1$. So $x = 5$.",
        "An inverse exists only when $\\gcd(a, m) = 1$. RSA relies on this.",
      ],
      answer: "5",
    },
    gen(rng, tier) {
      const m = tier === 1 ? rng.pick([5, 7, 8, 9, 10]) : tier === 2 ? rng.pick([7, 11, 13]) : rng.pick([13, 17, 19, 23, 26]);
      let a;
      do a = rng.int(2, m - 1); while (gcd(a, m) !== 1);
      let x = 1;
      while ((a * x) % m !== 1) x++;
      return {
        prompt: rng.pick([
          `Find $x$ in $\\{0, \\dots, ${m - 1}\\}$ with $${a}x \\equiv 1 \\pmod{${m}}$.`,
          `What is the inverse of ${a} mod ${m}? (Give a number from 0 to ${m - 1}.)`,
        ]),
        answer: F(x), params: { a, m },
        solution: [`Look for a multiple of ${a} that is 1 more than a multiple of ${m}.`, `$${a} \\cdot ${x} = ${a * x} = ${(a * x - 1) / m} \\cdot ${m} + 1$, so $x = ${x}$.`],
      };
    },
  },
];
