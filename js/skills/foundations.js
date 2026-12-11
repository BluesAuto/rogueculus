// Foundations: the arithmetic and algebra every other topic leans on.
// Skills marked numbersOnly don't accept typed expressions, because there the
// expression IS the question (typing "3+4*2" would just echo it back).

import { F, Frac } from "../frac.js";

const sgn = (x) => (x < 0 ? `(${x})` : `${x}`);
const fracTex = (n, d) => `\\frac{${n}}{${d}}`;
const nonzero = (rng, lo, hi) => { let x; do x = rng.int(lo, hi); while (x === 0); return x; };

export const foundationSkills = [
  {
    id: "f.order",
    topic: "foundations",
    name: "Order of operations",
    kind: "numeric",
    numbersOnly: true,
    primer: {
      title: "Order of operations",
      problem: "Evaluate $2 + 3 \\times 4^2$.",
      steps: [
        "Parentheses first, then powers, then $\\times$ and $\\div$ (left to right), then $+$ and $-$ (left to right).",
        "Power: $4^2 = 16$. Multiply: $3 \\times 16 = 48$. Add: $2 + 48 = 50$.",
        "Watch out: $-3^2 = -9$, because the power happens before the minus. $(-3)^2 = 9$.",
      ],
      answer: "50",
    },
    gen(rng, tier) {
      const r = (lo, hi) => rng.int(lo, hi);
      let ascii, tex, value, steps;
      const form = rng.int(0, 2);
      if (tier === 1) {
        if (form === 0) { const [a, b, c] = [r(1, 20), r(2, 9), r(2, 9)]; ascii = `${a}+${b}*${c}`; tex = `${a} + ${b} \\times ${c}`; value = a + b * c; steps = [`Multiply first: $${b} \\times ${c} = ${b * c}$.`, `Then $${a} + ${b * c} = ${value}$.`]; }
        else if (form === 1) { const [a, b, c] = [r(2, 9), r(2, 9), r(1, 20)]; ascii = `${a}*${b}-${c}`; tex = `${a} \\times ${b} - ${c}`; value = a * b - c; steps = [`Multiply first: $${a * b}$.`, `Then $${a * b} - ${c} = ${value}$.`]; }
        else { const [c, q, a] = [r(2, 9), r(2, 9), r(10, 40)]; const b = c * q; ascii = `${a}-${b}/${c}`; tex = `${a} - ${b} \\div ${c}`; value = a - q; steps = [`Divide first: $${b} \\div ${c} = ${q}$.`, `Then $${a} - ${q} = ${value}$.`]; }
      } else if (tier === 2) {
        if (form === 0) { const [a, b, c, d] = [r(1, 9), r(1, 9), r(2, 5), r(2, 6)]; ascii = `(${a}+${b})*${c}-${d}^2`; tex = `(${a} + ${b}) \\times ${c} - ${d}^2`; value = (a + b) * c - d * d; steps = [`Parentheses: $${a + b}$. Power: $${d}^2 = ${d * d}$.`, `$${a + b} \\times ${c} - ${d * d} = ${value}$.`]; }
        else if (form === 1) { const [a, b, c] = [r(1, 20), r(2, 6), r(2, 5)]; ascii = `${a}+${b}*${c}^2`; tex = `${a} + ${b} \\times ${c}^2`; value = a + b * c * c; steps = [`Power first: $${c}^2 = ${c * c}$.`, `$${b} \\times ${c * c} = ${b * c * c}$, plus ${a} is ${value}.`]; }
        else { const [a, b, c, d] = [r(2, 9), r(5, 15), r(1, 9), r(1, 20)]; ascii = `${a}*(${b}-${c})+${d}`; tex = `${a}(${b} - ${c}) + ${d}`; value = a * (b - c) + d; steps = [`Parentheses: $${b} - ${c} = ${b - c}$.`, `$${a} \\times ${b - c} + ${d} = ${value}$.`]; }
      } else {
        if (form === 0) { const [a, b] = [r(2, 9), r(1, 20)]; const c = r(2, 6); ascii = `-${a}^2+${b}*${c}`; tex = `-${a}^2 + ${b} \\times ${c}`; value = -a * a + b * c; steps = [`$-${a}^2$ means $-(${a}^2) = -${a * a}$: the power comes before the minus.`, `$-${a * a} + ${b * c} = ${value}$.`]; }
        else if (form === 1) { const [a, b, c, d] = [r(5, 15), r(1, 6), r(2, 6), r(1, 6)]; ascii = `(${a}-${b})^2-${c}*${d}`; tex = `(${a} - ${b})^2 - ${c} \\times ${d}`; value = (a - b) ** 2 - c * d; steps = [`Parentheses then power: $${a - b}^2 = ${(a - b) ** 2}$.`, `$${(a - b) ** 2} - ${c * d} = ${value}$.`]; }
        else {
          const e = r(2, 4), b = e * r(1, 4), cd = r(1, 3), d = r(1, 5), c = d + cd, a = r(20, 60);
          ascii = `${a}-${b}*(${c}-${d})^2/${e}`; tex = `${a} - ${b} \\times (${c} - ${d})^2 \\div ${e}`;
          value = a - (b * cd * cd) / e;
          steps = [`Parentheses: $${cd}$. Power: $${cd * cd}$.`, `Left to right: $${b} \\times ${cd * cd} \\div ${e} = ${(b * cd * cd) / e}$, and $${a} - ${(b * cd * cd) / e} = ${value}$.`];
        }
      }
      return { prompt: `Evaluate $${tex}$.`, answer: F(value), params: { ascii }, solution: steps };
    },
  },

  {
    id: "f.frac",
    topic: "foundations",
    name: "Fractions",
    kind: "numeric",
    numbersOnly: true,
    primer: {
      title: "Fractions",
      problem: "What is $\\frac{1}{2} + \\frac{1}{3}$?",
      steps: [
        "To add, rewrite over a common denominator: $\\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}$.",
        "To multiply, multiply straight across: $\\frac{a}{b} \\cdot \\frac{c}{d} = \\frac{ac}{bd}$.",
        "To divide, flip the second and multiply: $\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c}$.",
      ],
      answer: "5/6",
    },
    gen(rng, tier) {
      const fr = () => { const d = rng.int(2, 9); return [rng.int(1, d - 1), d]; };
      const [a, b] = fr();
      let [c, d] = fr();
      let op;
      if (tier === 1) { op = rng.pick(["+same", "*"]); if (op === "+same") { d = b; c = rng.int(1, b); } }
      else if (tier === 2) op = rng.pick(["+", "-"]);
      else op = rng.pick(["/", "+*"]);
      const A = new Frac(a, b), C = new Frac(c, d);
      let ans, tex, ascii, steps;
      if (op === "+same" || op === "+") {
        ans = A.add(C); tex = `${fracTex(a, b)} + ${fracTex(c, d)}`; ascii = `${a}/${b}+${c}/${d}`;
        const L = (b * d) / gcd(b, d);
        steps = op === "+same" ? [`Same denominator: add the tops. $\\frac{${a + c}}{${b}}$.`, `Simplified: $${ans.tex()}$.`] : [`Common denominator ${L}: $${fracTex(a * (L / b), L)} + ${fracTex(c * (L / d), L)}$.`, `$= ${ans.tex()}$.`];
      } else if (op === "-") {
        ans = A.sub(C); tex = `${fracTex(a, b)} - ${fracTex(c, d)}`; ascii = `${a}/${b}-${c}/${d}`;
        const L = (b * d) / gcd(b, d);
        steps = [`Common denominator ${L}: $${fracTex(a * (L / b), L)} - ${fracTex(c * (L / d), L)}$.`, `$= ${ans.tex()}$.`];
      } else if (op === "*") {
        ans = A.mul(C); tex = `${fracTex(a, b)} \\times ${fracTex(c, d)}`; ascii = `${a}/${b}*(${c}/${d})`;
        steps = [`Multiply across: $\\frac{${a * c}}{${b * d}}$.`, `Simplified: $${ans.tex()}$.`];
      } else if (op === "/") {
        ans = A.div(C); tex = `${fracTex(a, b)} \\div ${fracTex(c, d)}`; ascii = `(${a}/${b})/(${c}/${d})`;
        steps = [`Flip and multiply: $${fracTex(a, b)} \\times ${fracTex(d, c)} = \\frac{${a * d}}{${b * c}}$.`, `Simplified: $${ans.tex()}$.`];
      } else {
        const e = rng.int(2, 6);
        ans = A.add(C.mul(e)); tex = `${fracTex(a, b)} + ${fracTex(c, d)} \\times ${e}`; ascii = `${a}/${b}+${c}/${d}*${e}`;
        steps = [`Multiply first: $${fracTex(c, d)} \\times ${e} = ${C.mul(e).tex()}$.`, `Then add: $${ans.tex()}$.`];
      }
      return { prompt: `What is $${tex}$? (A fraction is fine.)`, answer: ans, params: { ascii }, solution: steps };
    },
  },

  {
    id: "f.exp",
    topic: "foundations",
    name: "Exponent rules",
    kind: "numeric",
    numbersOnly: true,
    primer: {
      title: "Exponent rules",
      problem: "$2^5 \\cdot 2^3 = 2^k$. What is $k$?",
      steps: [
        "Same base, multiplying: add exponents. $2^5 \\cdot 2^3 = 2^{8}$, so $k = 8$.",
        "Dividing: subtract. Power of a power: multiply, $(x^a)^b = x^{ab}$.",
        "$x^{-k} = \\frac{1}{x^k}$, $x^0 = 1$, and $x^{1/n}$ is the $n$th root.",
      ],
      answer: "8",
    },
    gen(rng, tier) {
      const base = rng.pick(["x", "2", "a", "10"]);
      if (tier === 1) {
        const a = rng.int(2, 9), b = rng.int(2, 6);
        if (rng.next() < 0.5) return { prompt: `$${base}^{${a}} \\cdot ${base}^{${b}} = ${base}^k$. What is $k$?`, answer: F(a + b), params: { form: "mul", a, b }, solution: ["Multiplying the same base: add exponents.", `$k = ${a} + ${b} = ${a + b}$.`] };
        return { prompt: `$(${base}^{${a}})^{${b}} = ${base}^k$. What is $k$?`, answer: F(a * b), params: { form: "pow", a, b }, solution: ["Power of a power: multiply exponents.", `$k = ${a} \\times ${b} = ${a * b}$.`] };
      }
      if (tier === 2) {
        if (rng.next() < 0.5) {
          const a = rng.int(1, 6), b = rng.int(2, 9);
          return { prompt: `$\\dfrac{${base}^{${a}}}{${base}^{${b}}} = ${base}^k$. What is $k$?`, answer: F(a - b), params: { form: "div", a, b }, solution: ["Dividing the same base: subtract exponents.", `$k = ${a} - ${b} = ${a - b}$.`] };
        }
        const x = rng.pick([2, 3, 4, 5, 10]), k = rng.int(1, x === 2 ? 5 : 3);
        return { prompt: `What is $${x}^{-${k}}$? (A fraction is fine.)`, answer: new Frac(1, x ** k), params: { form: "neg", x, k }, solution: [`$${x}^{-${k}} = \\frac{1}{${x}^{${k}}}$.`, `$= \\frac{1}{${x ** k}}$.`] };
      }
      // x = root^q, raised to p/q. Keep the numbers small enough to do in your head.
      const combos = [];
      for (const q of [2, 3, 4, 5]) for (const r of [2, 3, 4, 5, 10]) for (const p of [-2, -1, 2, 3, 4, 5]) {
        const g = (a, b) => (b ? g(b, a % b) : a);
        if (r ** q > 1000 || g(Math.abs(p), q) !== 1 || r ** Math.abs(p) > 200 || (p < 0 && q > 3)) continue;
        combos.push([r ** q, p, q]);
      }
      const [x, p, q] = rng.pick(combos);
      const root = Math.round(x ** (1 / q));
      const val = p >= 0 ? F(root ** p) : new Frac(1, root ** -p);
      return {
        prompt: `What is $${x}^{${p < 0 ? "-" : ""}${p < 0 ? -p : p}/${q}}$? (A fraction is fine.)`,
        answer: val, params: { form: "frac", x, p, q },
        solution: [`$${x}^{1/${q}} = \\sqrt[${q}]{${x}} = ${root}$.`, `Then raise to the $${p}$: $${val.tex()}$.`],
      };
    },
  },

  {
    id: "f.linear",
    topic: "foundations",
    name: "Linear equations",
    kind: "numeric",
    primer: {
      title: "Linear equations",
      problem: "Solve $3x + 5 = 20$.",
      steps: [
        "Undo operations in reverse order, doing the same thing to both sides.",
        "Subtract 5: $3x = 15$. Divide by 3: $x = 5$.",
        "Check: $3 \\cdot 5 + 5 = 20$. ✓",
      ],
      answer: "5",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const a = rng.int(2, 9), x = rng.int(-5, 12), b = rng.int(-15, 20), c = a * x + b;
        return {
          prompt: `Solve for $x$: $${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ${c}$.`,
          answer: F(x), params: { a, b, c: 0, d: c },
          solution: [`${b < 0 ? "Add" : "Subtract"} ${Math.abs(b)}: $${a}x = ${c - b}$.`, `Divide by ${a}: $x = ${x}$.`],
        };
      }
      // ax + b = cx + d, with a != c. Tier 3 allows fractional answers.
      let a, c;
      do { a = nonzero(rng, -6, 9); c = nonzero(rng, -6, 9); } while (a === c || Math.abs(a - c) > 6);
      const b = rng.int(-12, 12);
      let x, d;
      if (tier === 2) { x = F(rng.int(-6, 8)); d = F(a).sub(F(c)).mul(x).add(F(b)); }
      else { d = F(rng.int(-12, 12)); x = d.sub(F(b)).div(F(a - c)); }
      const side = (k, m) => `${k === 1 ? "" : k === -1 ? "-" : k}x ${m.n < 0n ? "-" : "+"} ${m.n < 0n ? F(0).sub(m).tex() : m.tex()}`;
      return {
        prompt: `Solve for $x$: $${side(a, F(b))} = ${side(c, d)}$.${tier === 3 ? " (A fraction is fine.)" : ""}`,
        answer: x, params: { a, b, c, d: d.toString() },
        solution: [`Collect $x$ on one side: $${a - c}x = ${d.sub(F(b)).tex()}$.`, `$x = ${x.tex()}$.`],
      };
    },
  },

  {
    id: "f.percent",
    topic: "foundations",
    name: "Percentages",
    kind: "numeric",
    primer: {
      title: "Percentages",
      problem: "What is 15% of ₱240?",
      steps: [
        "Percent means \"per hundred\": $15\\% = \\frac{15}{100} = 0.15$.",
        "$0.15 \\times 240 = 36$.",
        "A 20% discount leaves 80%: multiply by 0.8. A 20% increase: multiply by 1.2.",
      ],
      answer: "36",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const p = rng.pick([5, 10, 15, 20, 25, 30, 40, 50, 75]), n = 20 * rng.int(2, 30);
        const ans = new Frac(p * n, 100);
        return { prompt: `What is ${p}% of ₱${n}?`, answer: ans, params: { form: "of", p, n }, solution: [`$${p}\\% = \\frac{${p}}{100}$.`, `$\\frac{${p}}{100} \\times ${n} = ${ans.tex()}$.`] };
      }
      if (tier === 2) {
        const p = rng.pick([10, 15, 20, 25, 30, 40]), n = 100 * rng.int(2, 20), up = rng.next() < 0.4;
        const ans = new Frac(n * (up ? 100 + p : 100 - p), 100);
        return {
          prompt: up ? `A ₱${n} subscription goes up ${p}%. What is the new price?` : `A ₱${n} keyboard is ${p}% off. What is the sale price?`,
          answer: ans, params: { form: up ? "up" : "down", p, n },
          solution: [`${up ? `Increase: keep 100% and add ${p}%` : `Discount: you pay ${100 - p}%`}, so multiply by $${(up ? 100 + p : 100 - p) / 100}$.`, `$${n} \\times ${(up ? 100 + p : 100 - p) / 100} = ${ans.tex()}$.`],
        };
      }
      if (rng.next() < 0.5) {
        const p = rng.pick([10, 20, 25, 40, 50]), orig = 100 * rng.int(2, 20), sale = (orig * (100 - p)) / 100;
        return {
          prompt: `After a ${p}% discount, a game costs ₱${sale}. What was the original price?`,
          answer: F(orig), params: { form: "reverse", p, sale },
          solution: [`The sale price is ${100 - p}% of the original: $${(100 - p) / 100} \\cdot x = ${sale}$.`, `$x = ${sale} / ${(100 - p) / 100} = ${orig}$.`],
        };
      }
      const a = 20 * rng.int(2, 20), p = rng.pick([5, 10, 20, 25, 50, 75, 100]), b = (a * (100 + p)) / 100;
      return {
        prompt: `A price rose from ₱${a} to ₱${b}. By what percent did it increase?`,
        answer: F(p), params: { form: "change", a, b },
        solution: [`Change: $${b} - ${a} = ${b - a}$.`, `$\\frac{${b - a}}{${a}} \\times 100 = ${p}\\%$.`],
      };
    },
  },

  {
    id: "f.base",
    topic: "foundations",
    name: "Binary and hex",
    kind: "numeric",
    numbersOnly: true,
    primer: {
      title: "Binary and hex",
      problem: "What is $1011_2$ in decimal?",
      steps: [
        "Each binary digit is a power of 2, from the right: 1, 2, 4, 8, ...",
        "$1011_2 = 8 + 0 + 2 + 1 = 11$.",
        "Hex uses powers of 16 and digits 0–9, A–F (A = 10 … F = 15): $\\texttt{0x2F} = 2 \\cdot 16 + 15 = 47$.",
      ],
      answer: "11",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const n = rng.int(5, 31), bin = n.toString(2);
        return {
          prompt: `What is $${bin}_2$ in decimal?`, answer: F(n), params: { form: "bin2dec", bin },
          solution: [`Place values: ${[...bin].map((d, i) => `${d}·${2 ** (bin.length - 1 - i)}`).join(" + ")}.`, `$= ${n}$.`],
        };
      }
      if (tier === 2) {
        if (rng.next() < 0.5) {
          const n = rng.int(9, 63), bin = n.toString(2);
          return {
            prompt: `Write ${n} in binary. (Type the digits, like 1011.)`, answer: F(BigInt(bin)), params: { form: "dec2bin", n },
            solution: [`Take the largest powers of 2 that fit: ${[...bin].map((d, i) => (d === "1" ? 2 ** (bin.length - 1 - i) : null)).filter(Boolean).join(" + ")} = ${n}.`, `So ${n} = $${bin}_2$.`],
          };
        }
        const n = rng.int(17, 255), hex = n.toString(16).toUpperCase();
        return {
          prompt: `What is $\\texttt{0x${hex}}$ in decimal?`, answer: F(n), params: { form: "hex2dec", hex },
          solution: [`${[...hex].map((h, i) => `${h} (=${parseInt(h, 16)}) × ${16 ** (hex.length - 1 - i)}`).join(" + ")}.`, `$= ${n}$.`],
        };
      }
      if (rng.next() < 0.5) {
        const k = rng.pick([4, 8, 10, 12, 16]), signed = rng.next() < 0.5;
        const ans = signed ? 2 ** (k - 1) - 1 : 2 ** k - 1;
        return {
          prompt: `What is the largest ${signed ? "signed (two's complement)" : "unsigned"} integer that fits in ${k} bits?`,
          answer: F(ans), params: { form: "max", k, signed },
          solution: [signed ? `One bit is the sign, so $2^{${k - 1}} - 1$.` : `All ${k} bits set: $2^{${k}} - 1$.`, `$= ${ans}$.`],
        };
      }
      const v = -rng.int(1, 100), bits = ((256 + v) >>> 0).toString(2).padStart(8, "0");
      return {
        prompt: `The 8-bit two's complement pattern $${bits}$ represents what integer?`,
        answer: F(v), params: { form: "twos", bits },
        solution: [`The top bit is 1, so it's negative: value $= ${parseInt(bits, 2)} - 256$.`, `$= ${v}$.`],
      };
    },
  },

  {
    id: "f.sum",
    topic: "foundations",
    name: "Sums and series",
    kind: "numeric",
    primer: {
      title: "Sums and series",
      problem: "What is $1 + 2 + 3 + \\dots + 10$?",
      steps: [
        "Pair the ends: $1 + 10 = 2 + 9 = \\dots = 11$, and there are 5 pairs.",
        "$\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2} = \\frac{10 \\cdot 11}{2} = 55$.",
        "Also handy: $1 + 2 + 4 + \\dots + 2^k = 2^{k+1} - 1$. Both show up constantly in Big-O.",
      ],
      answer: "55",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const n = rng.int(5, 40);
        return {
          prompt: rng.pick([`What is $1 + 2 + 3 + \\dots + ${n}$?`, `What is $\\sum_{i=1}^{${n}} i$?`]),
          answer: F((n * (n + 1)) / 2), params: { form: "arith", a: 1, d: 1, n },
          solution: [`$\\frac{n(n+1)}{2}$ with $n = ${n}$.`, `$\\frac{${n} \\cdot ${n + 1}}{2} = ${(n * (n + 1)) / 2}$.`],
        };
      }
      if (tier === 2) {
        if (rng.next() < 0.5) {
          const k = rng.int(3, 10);
          return {
            prompt: `What is $1 + 2 + 4 + \\dots + 2^{${k}}$?`, answer: F(2 ** (k + 1) - 1), params: { form: "geo", a: 1, r: 2, n: k + 1 },
            solution: ["Doubling sums: $2^{k+1} - 1$.", `$2^{${k + 1}} - 1 = ${2 ** (k + 1) - 1}$.`],
          };
        }
        const n = rng.int(4, 15);
        return {
          prompt: `What is the sum of the first ${n} odd numbers, $1 + 3 + 5 + \\dots$?`, answer: F(n * n), params: { form: "arith", a: 1, d: 2, n },
          solution: ["The first $n$ odd numbers sum to $n^2$.", `$${n}^2 = ${n * n}$.`],
        };
      }
      if (rng.next() < 0.5) {
        const a = rng.int(2, 10), d = rng.int(2, 6), n = rng.int(5, 15), last = a + (n - 1) * d;
        return {
          prompt: `What is $${a} + ${a + d} + ${a + 2 * d} + \\dots + ${last}$?`, answer: F((n * (a + last)) / 2), params: { form: "arith", a, d, n },
          solution: [`There are $\\frac{${last} - ${a}}{${d}} + 1 = ${n}$ terms.`, `(first + last) × terms ÷ 2 $= \\frac{(${a} + ${last}) \\cdot ${n}}{2} = ${(n * (a + last)) / 2}$.`],
        };
      }
      const r = rng.pick([3, 4]), k = rng.int(2, r === 3 ? 5 : 4), sum = (r ** (k + 1) - 1) / (r - 1);
      return {
        prompt: `What is $1 + ${r} + ${r}^2 + \\dots + ${r}^{${k}}$?`, answer: F(sum), params: { form: "geo", a: 1, r, n: k + 1 },
        solution: ["Geometric series: $\\frac{r^{k+1} - 1}{r - 1}$.", `$\\frac{${r}^{${k + 1}} - 1}{${r - 1}} = ${sum}$.`],
      };
    },
  },
];

function gcd(a, b) {
  while (b) [a, b] = [b, a % b];
  return Math.abs(a);
}
