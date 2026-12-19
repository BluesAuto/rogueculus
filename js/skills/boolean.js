// Boolean algebra: the algebra of 0 and 1 behind every circuit, bit mask and
// `if`. Expressions are written in a compact ASCII form and parsed to a tree:
// letters A–D are inputs, 0 and 1 constants, a postfix ' complements (A' is
// "not A", (AB)' is "not (A and B)"), writing side by side is AND, ^ is XOR
// and + is OR. Example: "A'B + AB'".

import { F } from "../frac.js";

const range = (n) => Array.from({ length: n }, (_, i) => i);
const VARS = ["A", "B", "C", "D"];

// ---------- expressions ----------

export function parseBool(src) {
  const s = src.replace(/\s+/g, "");
  let i = 0;
  const or = () => { let e = xor(); while (s[i] === "+") { i++; e = { op: "or", a: e, b: xor() }; } return e; };
  const xor = () => { let e = and(); while (s[i] === "^") { i++; e = { op: "xor", a: e, b: and() }; } return e; };
  const and = () => { let e = post(); while (i < s.length && /[A-D01(]/.test(s[i])) e = { op: "and", a: e, b: post() }; return e; };
  const post = () => { let e = atom(); while (s[i] === "'") { i++; e = { op: "not", a: e }; } return e; };
  const atom = () => {
    const c = s[i++];
    if (c === "(") { const e = or(); i++; return e; }
    if (c === "0" || c === "1") return { op: "const", v: c === "1" };
    return { op: "var", v: c };
  };
  return or();
}

export function boolTex(e) {
  const wrap = (x, ops) => (ops.includes(x.op) ? `(${boolTex(x)})` : boolTex(x));
  switch (e.op) {
    case "var": return e.v;
    case "const": return e.v ? "1" : "0";
    case "not": return `\\overline{${boolTex(e.a)}}`;
    case "and": return `${wrap(e.a, ["or", "xor"])}${wrap(e.b, ["or", "xor"])}`;
    case "xor": return `${wrap(e.a, ["or"])} \\oplus ${wrap(e.b, ["or"])}`;
    case "or": return `${boolTex(e.a)} + ${boolTex(e.b)}`;
  }
  throw new Error(`bad op ${e.op}`);
}

export function evalBool(e, env) {
  switch (e.op) {
    case "var": return env[e.v];
    case "const": return e.v;
    case "not": return !evalBool(e.a, env);
    case "and": return evalBool(e.a, env) && evalBool(e.b, env);
    case "or": return evalBool(e.a, env) || evalBool(e.b, env);
    case "xor": return evalBool(e.a, env) !== evalBool(e.b, env);
  }
  throw new Error(`bad op ${e.op}`);
}

const texOf = (src) => boolTex(parseBool(src));
// Rows as numbers: A is the highest bit, so row 5 of A, B, C is 101.
const envOf = (n, m) => Object.fromEntries(range(n).map((i) => [VARS[i], Boolean((m >> (n - 1 - i)) & 1)]));
const tableOf = (src, n) => { const e = parseBool(src); return range(2 ** n).map((m) => evalBool(e, envOf(n, m))); };
const bits = (m, n) => m.toString(2).padStart(n, "0");

// ---------- gates ----------
// A circuit is a nested array: ["NAND", "A", ["XOR", "B", "C"]].

const GATE = {
  AND: (xs) => xs.every(Boolean), OR: (xs) => xs.some(Boolean), XOR: (xs) => xs.filter(Boolean).length % 2 === 1,
  NAND: (xs) => !xs.every(Boolean), NOR: (xs) => !xs.some(Boolean), XNOR: (xs) => xs.filter(Boolean).length % 2 === 0,
  NOT: (xs) => !xs[0],
};
const runCircuit = (c, env) => (typeof c === "string" ? env[c] : GATE[c[0]](c.slice(1).map((x) => runCircuit(x, env))));
export const circuitTex = (c) => (typeof c === "string" ? c : `\\text{${c[0]}}(${c.slice(1).map(circuitTex).join(", ")})`);
const onRows = (c, n) => range(2 ** n).filter((m) => runCircuit(c, envOf(n, m)));

// ---------- K-maps ----------
// A product term fixes some inputs: `mask` marks which, `val` their values.

const terms = (n) => range(2 ** n).flatMap((mask) => range(2 ** n).filter((val) => (val & ~mask) === 0).map((val) => ({ mask, val })));
const hits = (t, m) => (m & t.mask) === t.val;
const popcount = (x) => { let c = 0; for (; x; x &= x - 1) c++; return c; };
export const termTex = (t, n) => range(n).map((i) => {
  const b = 1 << (n - 1 - i);
  return t.mask & b ? (t.val & b ? VARS[i] : `\\overline{${VARS[i]}}`) : "";
}).join("") || "1";

// Fewest terms, then fewest literals, using only prime implicants (terms that
// fit inside the 1s and can't grow). Returns { count, literals, cover }.
export function minimalSop(n, on) {
  const ones = range(2 ** n).filter((m) => on[m]);
  const imps = terms(n).filter((t) => range(2 ** n).every((m) => !hits(t, m) || on[m]));
  const primes = imps.filter((t) => !imps.some((u) => u !== t && (u.mask & t.mask) === u.mask && (t.val & u.mask) === u.val));
  const pick = (k, from, chosen, best) => {
    if (chosen.length === k) {
      if (!ones.every((m) => chosen.some((t) => hits(t, m)))) return best;
      const lits = chosen.reduce((s, t) => s + popcount(t.mask), 0);
      return !best || lits < best.literals ? { count: k, literals: lits, cover: chosen.slice() } : best;
    }
    for (let i = from; i < primes.length; i++) best = pick(k, i + 1, [...chosen, primes[i]], best);
    return best;
  };
  for (let k = 1; k <= primes.length; k++) { const best = pick(k, 0, [], null); if (best) return best; }
  throw new Error("no cover");
}

const GRAY = [0, 1, 3, 2];
export function kmapTex(n, on) {
  const rows = n === 3 ? [0, 1] : GRAY;
  const head = n === 3 ? "{\\scriptstyle A \\,\\backslash\\, BC}" : "{\\scriptstyle AB \\,\\backslash\\, CD}";
  const lab = (x) => (n === 3 ? String(x) : bits(x, 2));
  const cell = (r, c) => (on[(r << 2) | c] ? "1" : "0");
  return `\\begin{array}{c|cccc} ${head} & 00 & 01 & 11 & 10 \\\\ \\hline ${rows.map((r) => `${lab(r)} & ${GRAY.map((c) => cell(r, c)).join(" & ")}`).join(" \\\\ ")} \\end{array}`;
}

// ---------- the laws ----------
// Each template: an expression, forms equal to it, and tempting forms that aren't.
const LAWS = [
  { base: "A+AB", right: ["A"], wrong: ["AB", "B", "A+B"], tiers: [1, 2], why: "Absorption: $A + AB = A(1 + B) = A$." },
  { base: "A(A+B)", right: ["A"], wrong: ["AB", "A+B", "B"], tiers: [1, 2], why: "Absorption: $A(A + B) = A + AB = A$." },
  { base: "(AB)'", right: ["A'+B'"], wrong: ["A'B'", "A+B", "A'+B"], tiers: [1, 2, 3], why: "De Morgan: the bar over a product splits into a sum of barred inputs." },
  { base: "(A+B)'", right: ["A'B'"], wrong: ["A'+B'", "AB", "A'B"], tiers: [1, 2, 3], why: "De Morgan: the bar over a sum splits into a product of barred inputs." },
  { base: "A+A'", right: ["1"], wrong: ["0", "A", "A'"], tiers: [1], why: "Complement: one of $A$ and $\\overline{A}$ is always 1." },
  { base: "AA'", right: ["0"], wrong: ["1", "A", "A'"], tiers: [1], why: "Complement: $A$ and $\\overline{A}$ are never both 1." },
  { base: "A+1", right: ["1"], wrong: ["A", "0", "A'"], tiers: [1], why: "OR with 1 is always 1." },
  { base: "A''", right: ["A"], wrong: ["A'", "0", "1"], tiers: [1], why: "Two bars cancel: flipping twice gives back $A$." },
  { base: "A+A'B", right: ["A+B"], wrong: ["AB", "B", "A'+B"], tiers: [2, 3], why: "If $A = 1$ both sides are 1; if $A = 0$ both are $B$. So $A + \\overline{A}B = A + B$." },
  { base: "A(A'+B)", right: ["AB"], wrong: ["A", "B", "A+B"], tiers: [2, 3], why: "Distribute: $A\\overline{A} + AB = 0 + AB = AB$." },
  { base: "AB+AB'", right: ["A"], wrong: ["B", "AB", "A+B"], tiers: [2], why: "Factor out $A$: $A(B + \\overline{B}) = A \\cdot 1 = A$." },
  { base: "(A+B)(A+B')", right: ["A"], wrong: ["B", "AB", "A+B"], tiers: [2, 3], why: "OR distributes over AND: $A + B\\overline{B} = A + 0 = A$." },
  { base: "A^B", right: ["AB'+A'B"], wrong: ["AB+A'B'", "A+B", "A'B'"], tiers: [2, 3], why: "XOR is 1 when exactly one input is 1: $A\\overline{B}$ or $\\overline{A}B$." },
  { base: "(A^B)'", right: ["AB+A'B'"], wrong: ["AB'+A'B", "A'B'", "A'+B'"], tiers: [2, 3], why: "XNOR is 1 when the inputs match: both 1 ($AB$) or both 0 ($\\overline{A}\\,\\overline{B}$)." },
  { base: "(A'B)'", right: ["A+B'"], wrong: ["A'+B", "AB'", "A'B'"], tiers: [2, 3], why: "De Morgan, then two bars cancel: $\\overline{\\overline{A}} + \\overline{B} = A + \\overline{B}$." },
  { base: "AB+A'C+BC", right: ["AB+A'C"], wrong: ["AB+C", "A+C", "AB+BC"], tiers: [3], why: "Consensus: $BC$ is redundant. When $B = C = 1$, either $A = 1$ (so $AB = 1$) or $A = 0$ (so $\\overline{A}C = 1$)." },
  { base: "(A+B)(A+C)", right: ["A+BC"], wrong: ["A+B+C", "AB+AC", "A(B+C)"], tiers: [3], why: "In Boolean algebra OR also distributes over AND: $(A + B)(A + C) = A + BC$." },
  { base: "(A+B'C)'", right: ["A'(B+C')"], wrong: ["A'+B+C'", "A'B'C", "A(B+C')"], tiers: [3], why: "De Morgan twice: $\\overline{A} \\cdot \\overline{\\overline{B}C} = \\overline{A}(B + \\overline{C})$." },
  { base: "A^A^B", right: ["B"], wrong: ["A", "A'B", "0"], tiers: [3], why: "$A \\oplus A = 0$ and $0 \\oplus B = B$: XOR-ing the same value twice undoes it." },
  { base: "AB+A'B+AB'", right: ["A+B"], wrong: ["AB", "A^B", "1"], tiers: [3], why: "$AB + \\overline{A}B = B$ and $AB + A\\overline{B} = A$ (reusing $AB$), so it's $A + B$." },
  { base: "AB'+A'B+A'B'", right: ["A'+B'"], wrong: ["A'B'", "A^B", "A+B"], tiers: [3], why: "It's 1 on every row except $A = B = 1$, which is $\\overline{AB} = \\overline{A} + \\overline{B}$." },
];

// ---------- truth table to formula ----------
// Random small sums of products: 1–3 terms with 1–2 literals each.
function randomSop(rng, n, termCount) {
  const out = [];
  for (let k = 0; k < termCount; k++) {
    const vars = rng.shuffle(VARS.slice(0, n)).slice(0, rng.int(1, Math.min(2, n))).sort();
    out.push(vars.map((v) => (rng.next() < 0.45 ? `${v}'` : v)).join(""));
  }
  return out.join("+");
}
// Small edits that usually change the function: flip a bar, swap AND and OR, drop a term.
function mutations(src) {
  const out = new Set();
  for (let i = 0; i < src.length; i++) {
    if (!/[A-D]/.test(src[i])) continue;
    out.add(src[i + 1] === "'" ? src.slice(0, i + 1) + src.slice(i + 2) : src.slice(0, i + 1) + "'" + src.slice(i + 1));
  }
  const parts = src.split("+");
  if (parts.length > 1) for (let i = 0; i < parts.length; i++) out.add(parts.filter((_, j) => j !== i).join("+"));
  if (parts.length === 1 && parts[0].replace(/'/g, "").length === 2) out.add(parts[0].replace(/^([A-D]'?)([A-D]'?)$/, "$1+$2"));
  if (parts.length === 2 && parts.every((p) => p.replace(/'/g, "").length === 1)) out.add(parts.join(""));
  return [...out].filter((s) => s.length);
}

export const booleanSkills = [
  {
    id: "ba.bits",
    topic: "boolean",
    name: "Bitwise operations",
    kind: "numeric",
    primer: {
      title: "Bitwise operations",
      problem: "In Python, what is 12 & 10?",
      steps: [
        "Write both in binary, lined up by place value: 12 is 1100 and 10 is 1010.",
        "& keeps a 1 only where both bits are 1: 1000, which is 8. | keeps a 1 where either bit is 1 (1110 = 14), and ^ where exactly one is (0110 = 6).",
        "Shifts slide every bit: x << k multiplies by $2^k$, and x >> k divides by $2^k$ and drops the remainder. In Python, ~x is $-x - 1$.",
      ],
      answer: "8",
    },
    gen(rng, tier) {
      const OPS = { "&": (a, b) => a & b, "|": (a, b) => a | b, "^": (a, b) => a ^ b };
      const name = { "&": "AND", "|": "OR", "^": "XOR" };
      const rule = { "&": "1 only where both bits are 1", "|": "1 where either bit is 1", "^": "1 where exactly one bit is 1" };
      const ask = "What does this Python line print?";
      if (tier === 1 || (tier === 2 && rng.next() < 0.5)) {
        const op = rng.pick(Object.keys(OPS));
        const lo = tier === 1 ? 1 : 16, hi = tier === 1 ? 15 : 63, w = tier === 1 ? 4 : 6;
        const a = rng.int(lo, hi);
        let b;
        do b = rng.int(lo, hi); while (b === a);
        const r = OPS[op](a, b);
        return {
          prompt: tier === 1 ? `${ask} (${a} is ${bits(a, 4)} in binary and ${b} is ${bits(b, 4)}.)` : ask,
          code: `print(${a} ${op} ${b})`,
          answer: F(r), params: { form: "op", op, a, b },
          solution: [`Bitwise ${name[op]} gives ${rule[op]}.`, `${bits(a, w)} ${op} ${bits(b, w)} = ${bits(r, w)}, which is ${r}.`],
        };
      }
      if (tier === 2) {
        if (rng.next() < 0.5) {
          const a = rng.int(3, 25), k = rng.int(1, 4);
          return {
            prompt: ask, code: `print(${a} << ${k})`,
            answer: F(a * 2 ** k), params: { form: "shl", a, k },
            solution: [`Shifting left by ${k} adds ${k} zero bit${k > 1 ? "s" : ""} on the right, which multiplies by $2^{${k}}$.`, `$${a} \\cdot ${2 ** k} = ${a * 2 ** k}$.`],
          };
        }
        const a = rng.int(20, 200), k = rng.int(1, 3);
        return {
          prompt: ask, code: `print(${a} >> ${k})`,
          answer: F(Math.floor(a / 2 ** k)), params: { form: "shr", a, k },
          solution: [`Shifting right by ${k} drops the last ${k} bit${k > 1 ? "s" : ""}: divide by $2^{${k}}$ and round down.`, `$\\lfloor ${a} / ${2 ** k} \\rfloor = ${Math.floor(a / 2 ** k)}$.`],
        };
      }
      const form = rng.pick(["clearLow", "lowBit", "popcount", "not", "setBit", "clearBit", "testBit"]);
      const x = rng.int(12, 100), k = rng.int(0, 5);
      const w = 7;
      const T = {
        clearLow: [`print(${x} & (${x} - 1))`, x & (x - 1), [`$x - 1$ flips the lowest 1 bit of $x$ and every 0 below it, so the AND clears that lowest 1.`, `${bits(x, w)} & ${bits(x - 1, w)} = ${bits(x & (x - 1), w)}, which is ${x & (x - 1)}.`]],
        lowBit: [`print(${x} & -${x})`, x & -x, ["In two's complement, $-x$ is $\\sim x + 1$: it matches $x$ only at the lowest 1 bit.", `The lowest 1 bit of ${bits(x, w)} is worth ${x & -x}.`]],
        popcount: [`print(bin(${x}).count("1"))`, popcount(x), ["Count the 1s in the binary form.", `${x} is ${x.toString(2)}: ${popcount(x)} ones.`]],
        not: [`print(~${x})`, ~x, ["~ flips every bit. In two's complement that's $-x - 1$.", `$-${x} - 1 = ${~x}$.`]],
        setBit: [`print(${x} | (1 << ${k}))`, x | (1 << k), [`1 << ${k} is ${1 << k}, a mask with only bit ${k} set. OR turns that bit on.`, `${bits(x, w)} | ${bits(1 << k, w)} = ${bits(x | (1 << k), w)}, which is ${x | (1 << k)}.`]],
        clearBit: [`print(${x} & ~(1 << ${k}))`, x & ~(1 << k), [`~(1 << ${k}) has every bit set except bit ${k}. AND turns that one bit off.`, `${bits(x, w)} with bit ${k} cleared is ${bits(x & ~(1 << k), w)}, which is ${x & ~(1 << k)}.`]],
        testBit: [`print((${x} >> ${k}) & 1)`, (x >> k) & 1, [`Shift bit ${k} down to the end, then & 1 keeps only that bit.`, `${x} is ${bits(x, w)}; bit ${k} (counting from 0 on the right) is ${(x >> k) & 1}.`]],
      }[form];
      return { prompt: ask, code: T[0], answer: F(T[1]), params: { form, x, k }, solution: T[2] };
    },
  },

  {
    id: "ba.laws",
    topic: "boolean",
    name: "Boolean laws",
    kind: "choice",
    primer: {
      title: "Boolean laws",
      problem: "Simplify $A + AB$.",
      steps: [
        "Factor out $A$: $A + AB = A \\cdot 1 + A \\cdot B = A(1 + B)$.",
        "$1 + B = 1$, since OR with 1 is always 1. So it's $A \\cdot 1 = A$. This is absorption: whenever $AB$ is 1, $A$ already is.",
        "Laws worth knowing by heart: $A + \\overline{A} = 1$, $A\\overline{A} = 0$, $A + \\overline{A}B = A + B$, and De Morgan, $\\overline{AB} = \\overline{A} + \\overline{B}$. A bar is NOT, side by side is AND, + is OR.",
      ],
      answer: "A",
    },
    gen(rng, tier) {
      const t = rng.pick(LAWS.filter((x) => x.tiers.includes(tier)));
      const right = rng.pick(t.right);
      const options = rng.shuffle([right, ...rng.shuffle(t.wrong).slice(0, 3)]);
      return {
        prompt: `Which expression is equal to $${texOf(t.base)}$?`,
        choices: options.map((o) => `$${texOf(o)}$`), correct: options.indexOf(right),
        params: { base: t.base, options },
        solution: [t.why, `Answer: $${texOf(right)}$.`],
      };
    },
  },

  {
    id: "ba.gates",
    topic: "boolean",
    name: "Logic gates",
    kind: "numeric",
    primer: {
      title: "Logic gates",
      problem: "In how many of the 8 input rows does $\\text{XOR}(\\text{NAND}(A, B), C)$ output 1?",
      steps: [
        "Gate rules: AND outputs 1 when all inputs are 1, OR when any is, and XOR when an odd number are. NAND and NOR are AND and OR with the output flipped.",
        "NAND(A, B) is 1 in 3 of the 4 rows of $A, B$: every row but 11.",
        "XOR with $C$: when $C = 0$ it copies NAND (3 rows), and when $C = 1$ it flips it (1 row). Total: $3 + 1 = 4$.",
      ],
      answer: "4",
    },
    gen(rng, tier) {
      const rows = (n) => `${2 ** n} input rows`;
      if (tier === 1 && rng.next() < 0.6) {
        const g = rng.pick(["AND", "OR", "NAND", "NOR", "XOR"]), n = rng.int(2, 4);
        const c = [g, ...VARS.slice(0, n)], on = onRows(c, n);
        return {
          prompt: `In how many of the ${rows(n)} does $${circuitTex(c)}$ output 1?`,
          answer: F(on.length), params: { form: "circuit", c, n },
          solution: [{ AND: "AND is 1 only when every input is 1.", OR: "OR is 0 only when every input is 0.", NAND: "NAND is 0 only when every input is 1.", NOR: "NOR is 1 only when every input is 0.", XOR: "XOR is 1 when an odd number of inputs are 1: exactly half the rows." }[g], `So ${on.length} of the ${2 ** n} rows.`],
        };
      }
      if (tier === 1) {
        const k = rng.int(3, 24), g = rng.pick(["AND", "OR"]);
        return {
          prompt: `You need one ${g} of ${k} inputs, but you only have 2-input ${g} gates. How many gates does it take?`,
          answer: F(k - 1), params: { form: "chain", k },
          solution: ["Each 2-input gate takes two signals and leaves one: the number of signals drops by exactly 1.", `From ${k} signals down to 1 takes ${k - 1} gates.`],
        };
      }
      if (tier === 2 && rng.next() < 0.3) {
        const k = rng.int(3, 64), d = Math.ceil(Math.log2(k));
        return {
          prompt: `2-input AND gates are wired as a balanced tree to combine ${k} inputs. How many gates does the slowest signal pass through (the tree's depth)?`,
          answer: F(d), params: { form: "depth", k },
          solution: ["Each layer of gates halves the number of signals (rounding up).", `${Array.from({ length: d + 1 }, (_, i) => Math.ceil(k / 2 ** i)).join(" → ")}: ${d} layers, which is $\\lceil \\log_2 ${k} \\rceil$.`],
        };
      }
      if (tier === 3 && rng.next() < 0.3) {
        if (rng.next() < 0.5) {
          const k = rng.int(2, 7), inputs = 2 ** k - rng.int(0, 2 ** (k - 1) - 1);
          return {
            prompt: `A multiplexer uses select lines (each 0 or 1) to pick one of its data inputs. What is the fewest select lines that can pick among ${inputs} inputs?`,
            answer: F(Math.ceil(Math.log2(inputs))), params: { form: "mux", inputs },
            solution: [`$s$ select lines make $2^s$ different patterns, one per input.`, `$2^{${k - 1}} = ${2 ** (k - 1)}$ is too few and $2^{${k}} = ${2 ** k}$ is enough, so ${k}.`],
          };
        }
        const n = rng.int(1, 3);
        return {
          prompt: `How many different Boolean functions of ${n} input${n > 1 ? "s" : ""} are there (different truth tables, ignoring how they're built)?`,
          answer: F(2 ** 2 ** n), params: { form: "functions", n },
          solution: [`The truth table has $2^{${n}} = ${2 ** n}$ rows, and each row's output is 0 or 1.`, `$2^{${2 ** n}} = ${2 ** 2 ** n}$.`],
        };
      }
      // Two or three gates on three inputs.
      const G2 = ["AND", "OR", "NAND", "NOR", "XOR"];
      const [x, y, z] = rng.shuffle(["A", "B", "C"]);
      let c;
      if (tier === 2) c = [rng.pick(G2), [rng.pick(G2), x, y], z];
      else c = rng.next() < 0.5 ? [rng.pick(G2), [rng.pick(G2), x, y], [rng.pick(G2), y === "B" ? "C" : "B", z]] : [rng.pick(G2), [rng.pick(G2), ["NOT", x], y], z];
      const on = onRows(c, 3);
      return {
        prompt: `In how many of the 8 input rows (over $A, B, C$) does $${circuitTex(c)}$ output 1?`,
        answer: F(on.length), params: { form: "circuit", c, n: 3 },
        solution: ["Work from the inside out, one row at a time, or split on the outer gate's inputs.", on.length ? `Rows $ABC$ that give 1: ${on.map((m) => bits(m, 3)).join(", ")}. That's ${on.length}.` : "No row gives 1."],
      };
    },
  },

  {
    id: "ba.sop",
    topic: "boolean",
    name: "Truth table to formula",
    kind: "choice",
    primer: {
      title: "Truth table to formula",
      problem: "$f(A, B)$ is 1 only on the rows $AB = 01$ and $AB = 10$. Which formula is $f$?",
      steps: [
        "Turn each 1-row into a product that is 1 on that row only: bar every input that is 0 there. Row 01 gives $\\overline{A}B$ and row 10 gives $A\\overline{B}$.",
        "OR them together: $f = \\overline{A}B + A\\overline{B}$. One product per 1-row is called the sum of products.",
        "That's XOR, $A \\oplus B$. To check an option quickly, test it on a row where $f$ is 0, like 11: a wrong option often gives 1 there.",
      ],
      answer: "A ⊕ B",
    },
    gen(rng, tier) {
      const n = tier === 1 ? 2 : 3;
      let target, table, wrong;
      do {
        target = randomSop(rng, n, tier === 1 ? rng.int(1, 2) : tier === 2 ? rng.int(1, 2) : rng.int(2, 3));
        table = tableOf(target, n);
        const ones = table.filter(Boolean).length;
        if (ones === 0 || ones === 2 ** n) { wrong = []; continue; }
        const key = (src) => tableOf(src, n).join("");
        const seen = new Set([key(target)]);
        wrong = [];
        for (const m of rng.shuffle(mutations(target))) {
          const k = key(m);
          if (!seen.has(k)) { seen.add(k); wrong.push(m); }
        }
      } while (wrong.length < 3);
      const options = rng.shuffle([target, ...wrong.slice(0, 3)]);
      const vars = VARS.slice(0, n).join("");
      const on = range(2 ** n).filter((m) => table[m]).map((m) => bits(m, n));
      const list = on.length === 1 ? `the row $${vars} = ${on[0]}$` : `the rows $${vars} = ${on.slice(0, -1).join(", ")}$ and $${on[on.length - 1]}$`;
      return {
        prompt: `$f(${VARS.slice(0, n).join(", ")})$ is 1 only on ${list}. Which formula is $f$?`,
        choices: options.map((o) => `$${texOf(o)}$`), correct: options.indexOf(target),
        params: { n, ones: on, options },
        solution: [`Check each option on the rows where $f$ is 0, too: only one matches every row.`, `$${texOf(target)}$ is 1 exactly on ${on.join(", ")}.`],
      };
    },
  },

  {
    id: "ba.kmap",
    topic: "boolean",
    name: "Karnaugh maps",
    kind: "numeric",
    primer: {
      title: "Karnaugh maps",
      problem: "How many product terms does a minimal sum of products for this K-map need?",
      display: kmapTex(3, range(8).map((m) => [0, 2, 4, 6, 7].includes(m))),
      steps: [
        "A K-map lays out the truth table as a grid in Gray-code order (00, 01, 11, 10), so cells next to each other differ in one input. The left and right edges wrap around.",
        "Circle the 1s in rectangles of 1, 2, 4 or 8 cells, each as big as possible. Columns 00 and 10 wrap into one group of four, where $C = 0$: the term $\\overline{C}$.",
        "The 1 at $A = 1$, $BC = 11$ pairs with its neighbor at 10: the term $AB$. Every 1 is covered, so $f = \\overline{C} + AB$, 2 terms.",
      ],
      answer: "2",
    },
    gen(rng, tier) {
      const n = tier === 3 ? 4 : 3;
      // Aim for a term count first, so the answer isn't nearly always the same.
      const want = rng.pick(tier === 1 ? [1, 2] : tier === 2 ? [2, 3] : [2, 3, 4]);
      let on, best;
      for (let tries = 0; ; tries++) {
        const src = randomTerms(rng, n, want + rng.int(0, 1));
        on = range(2 ** n).map((m) => src.some((t) => hits(t, m)));
        const ones = on.filter(Boolean).length;
        best = ones && ones < 2 ** n ? minimalSop(n, on) : null;
        if (best && (best.count === want || tries > 60)) break;
      }
      const sop = best.cover.map((t) => termTex(t, n)).join(" + ");
      if (tier === 3 && rng.next() < 0.4) {
        return {
          prompt: "How many literals (barred or unbarred inputs, counted every time they appear) does a minimal sum of products for this K-map have?",
          display: kmapTex(n, on), answer: F(best.literals), params: { form: "literals", n, on },
          solution: ["Use the biggest groups you can, and as few as cover every 1. A group of $2^k$ cells drops $k$ inputs.", `Minimal: $${sop}$, with ${best.literals} literals.`],
        };
      }
      return {
        prompt: "How many product terms does a minimal sum of products for this K-map need?",
        display: kmapTex(n, on), answer: F(best.count), params: { form: "terms", n, on },
        solution: ["Cover every 1 with as few rectangles of 1, 2, 4 or 8 cells as possible. Edges wrap around.", `Minimal: $${sop}$, ${best.count} term${best.count > 1 ? "s" : ""}.`],
      };
    },
  },
];

// Random product terms for a K-map: each fixes 1 to n − 1 inputs.
function randomTerms(rng, n, count) {
  return range(count).map(() => {
    const k = rng.int(1, n - 1);
    const mask = rng.shuffle(range(n)).slice(0, k).reduce((s, i) => s | (1 << i), 0);
    return { mask, val: mask & rng.int(0, 2 ** n - 1) };
  });
}
