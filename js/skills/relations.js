// Relations and functions: how elements of sets connect. Functions are the
// math behind hashing and lookups; equivalence relations sort things into
// buckets; the pigeonhole principle says when collisions must happen.

import { F, nPr, nCr } from "../frac.js";

const NUM_NAMES = { 2: "two", 3: "three", 4: "four", 5: "five", 6: "six" };
const surjections = (a, b) => {
  let total = 0n;
  for (let k = 0; k <= b; k++) total += (k % 2 ? -1n : 1n) * nCr(b, k) * BigInt(b - k) ** BigInt(a);
  return total;
};
const lin = (a, b) => `${a === 1 ? "" : a === -1 ? "-" : a}x${b === 0 ? "" : b > 0 ? ` + ${b}` : ` - ${-b}`}`;
const paren = (v) => (v < 0 ? `(${v})` : `${v}`);

// ---------- partial orders ----------
const divisorsOf = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
function primePowers(n) {
  const out = [];
  for (let p = 2; n > 1; p++) { let a = 0; while (n % p === 0) { n /= p; a++; } if (a) out.push([p, a]); }
  return out;
}
const factorTex = (n) => primePowers(n).map(([p, a]) => (a > 1 ? `${p}^{${a}}` : `${p}`)).join(" \\cdot ");
// Linear extensions by counting over subsets: ways[S] = orders of the set S
// that respect the order, built by adding a maximal element of S last.
function linearExtensions(items, less) {
  const n = items.length, ways = new Array(1 << n).fill(0);
  ways[0] = 1;
  for (let S = 1; S < 1 << n; S++) {
    for (let i = 0; i < n; i++) {
      if (!(S & (1 << i))) continue;
      const rest = S & ~(1 << i);
      let ok = true;
      for (let j = 0; j < n; j++) if (rest & (1 << j) && less(items[i], items[j])) ok = false;
      if (ok) ways[S] += ways[rest];
    }
  }
  return ways[(1 << n) - 1];
}

// Relations on numbers, each missing exactly one property (or none).
const RELATIONS = [
  { id: "even", tier: 1, dom: "the integers", tex: "a - b \\text{ is even}", lacks: "none", why: "$a - a = 0$ is even; $b - a = -(a - b)$; and $(a - b) + (b - c) = a - c$. All three hold." },
  { id: "mod3", tier: 1, dom: "the integers", tex: "a \\text{ and } b \\text{ leave the same remainder mod } 3", lacks: "none", why: "Same remainder is like equality: reflexive, symmetric and transitive." },
  { id: "le", tier: 1, dom: "the integers", tex: "a \\le b", lacks: "symmetric", why: "$2 \\le 3$ but not $3 \\le 2$. It is reflexive ($a \\le a$) and transitive." },
  { id: "near", tier: 1, dom: "the integers", tex: "|a - b| \\le 1", lacks: "transitive", why: "$1 \\sim 2$ and $2 \\sim 3$, but $|1 - 3| = 2$. It is reflexive and symmetric." },
  { id: "botheven", tier: 1, dom: "the integers", tex: "a \\text{ and } b \\text{ are both even}", lacks: "reflexive", why: "$1 \\not\\sim 1$, because 1 isn't even. Symmetric and transitive both hold." },
  { id: "divides", tier: 2, dom: "the positive integers", tex: "a \\text{ divides } b", lacks: "symmetric", why: "2 divides 4, but 4 doesn't divide 2. Every $a$ divides itself, and divisibility chains." },
  { id: "factor", tier: 2, dom: "the integers from 2 up", tex: "a \\text{ and } b \\text{ share a factor greater than } 1", lacks: "transitive", why: "$2 \\sim 6$ and $6 \\sim 3$, but 2 and 3 share no factor. Reflexive and symmetric hold." },
  { id: "within2", tier: 2, dom: "the integers", tex: "|a - b| \\le 2", lacks: "transitive", why: "$0 \\sim 2$ and $2 \\sim 4$, but $|0 - 4| = 4$." },
  { id: "square", tier: 2, dom: "the integers", tex: "a^2 = b^2", lacks: "none", why: "It means $|a| = |b|$, which behaves like equality: an equivalence relation." },
  { id: "possign", tier: 3, dom: "the integers", tex: "ab > 0", lacks: "reflexive", why: "$0 \\cdot 0 = 0$, so $0 \\not\\sim 0$. Symmetric and transitive (same sign) both hold." },
  { id: "big", tier: 3, dom: "the integers", tex: "a > 10 \\text{ and } b > 10", lacks: "reflexive", why: "$1 \\not\\sim 1$. Symmetric and transitive hold." },
  { id: "ge", tier: 3, dom: "the integers", tex: "a \\ge b", lacks: "symmetric", why: "$5 \\ge 3$ but not $3 \\ge 5$. Reflexive and transitive hold." },
  { id: "sumeven", tier: 3, dom: "the integers", tex: "a + b \\text{ is even}", lacks: "none", why: "$a + b$ is even exactly when $a$ and $b$ have the same parity: an equivalence relation." },
];
const PROP_TEXT = { reflexive: "Reflexive", symmetric: "Symmetric", transitive: "Transitive", none: "None: it's an equivalence relation" };

const digitSum = (n) => String(n).split("").reduce((s, d) => s + Number(d), 0);

export const relationsSkills = [
  {
    id: "rf.funcs",
    topic: "relations",
    name: "Counting functions",
    kind: "numeric",
    primer: {
      title: "Counting functions",
      problem: "How many functions are there from $A = \\{1, 2, 3\\}$ to $B = \\{x, y\\}$?",
      steps: [
        "A function sends every element of $A$ to exactly one element of $B$.",
        "Each of the 3 inputs picks one of 2 outputs on its own: $2 \\times 2 \\times 2 = 2^3 = 8$. In general, $|B|^{|A|}$.",
        "One-to-one (no two inputs share an output) needs $|A| \\le |B|$, so there are none here. Into a 4-element set there would be $4 \\cdot 3 \\cdot 2 = 24$.",
      ],
      answer: "8",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const a = rng.int(2, 4), b = rng.int(2, 5), ans = BigInt(b) ** BigInt(a);
        const text = rng.pick([
          `How many functions are there from a ${a}-element set to a ${b}-element set?`,
          `${a} jobs each go to one of ${b} servers (a server can take several). How many assignments are possible?`,
        ]);
        return {
          prompt: text, answer: F(ans), params: { form: "all", a, b },
          solution: [`Each of the ${a} inputs independently picks one of ${b} outputs.`, `$${b}^{${a}} = ${ans}$.`],
        };
      }
      if (tier === 2) {
        if (rng.next() < 0.3) {
          const n = rng.int(3, 5), ans = nPr(n, n);
          return {
            prompt: `How many bijections are there from a ${n}-element set to itself?`,
            answer: F(ans), params: { form: "inj", a: n, b: n },
            solution: [`A bijection is a one-to-one function that uses every output: a rearrangement.`, `$${n}! = ${ans}$.`],
          };
        }
        const a = rng.int(2, 4), b = rng.int(a + 1, 7), ans = nPr(b, a);
        const text = rng.pick([
          `How many one-to-one functions are there from a ${a}-element set to a ${b}-element set?`,
          `${NUM_NAMES[a][0].toUpperCase() + NUM_NAMES[a].slice(1)} keys go into a hash table with ${b} slots, with no collisions. How many ways can they land?`,
        ]);
        return {
          prompt: text, answer: F(ans), params: { form: "inj", a, b },
          solution: [`No two inputs may share an output: ${b} choices for the first, ${b - 1} for the second, and so on.`, `$${Array.from({ length: a }, (_, i) => b - i).join(" \\cdot ")} = ${ans}$.`],
        };
      }
      const b = rng.int(2, 4), a = rng.int(b + 1, 6), ans = surjections(a, b);
      const text = rng.pick([
        `How many functions from a ${a}-element set onto a ${b}-element set are there (every output gets used)?`,
        `${NUM_NAMES[a][0].toUpperCase() + NUM_NAMES[a].slice(1)} tasks go to ${b} workers, and every worker gets at least one. How many assignments are there?`,
        `You paint ${a} different rooms using ${b} colors, and every color must be used at least once. How many paint plans are there?`,
      ]);
      return {
        prompt: text, answer: F(ans), params: { form: "onto", a, b },
        solution: b === 2 ? [
          `All functions: $2^{${a}} = ${2 ** a}$. Subtract the 2 that send everything to one output.`,
          `$${2 ** a} - 2 = ${ans}$.`,
        ] : b === 4 ? [
          `Inclusion-exclusion: all $4^{${a}}$, minus those missing an output $4 \\cdot 3^{${a}}$, plus those missing two $6 \\cdot 2^{${a}}$, minus those missing three $4 \\cdot 1$.`,
          `$${4 ** a} - ${4 * 3 ** a} + ${6 * 2 ** a} - 4 = ${ans}$.`,
        ] : [
          `All functions: $3^{${a}} = ${3 ** a}$. Subtract those that miss an output: $3 \\cdot 2^{${a}} = ${3 * 2 ** a}$.`,
          `That subtracted the 3 constant functions twice, so add them back: $${3 ** a} - ${3 * 2 ** a} + 3 = ${ans}$.`,
        ],
      };
    },
  },

  {
    id: "rf.compose",
    topic: "relations",
    name: "Composition and inverses",
    kind: "numeric",
    primer: {
      title: "Composition and inverses",
      problem: "$f(x) = 2x + 3$ and $g(x) = x^2$. What is $(g \\circ f)(2)$?",
      steps: [
        "$g \\circ f$ means apply $f$ first, then $g$. Read it right to left.",
        "$f(2) = 7$, then $g(7) = 49$. The other order is different: $(f \\circ g)(2) = f(4) = 11$.",
        "An inverse undoes $f$: $f^{-1}(11)$ asks which $x$ gives $f(x) = 11$. Solve $2x + 3 = 11$ to get $x = 4$.",
      ],
      answer: "49",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const a = rng.int(2, 4), b = rng.int(-5, 5), k = rng.int(0, 4), x = rng.int(-3, 4);
        const f = (v) => a * v + b, g = (v) => v * v - k;
        const gTex = `x^2${k ? ` - ${k}` : ""}`;
        const gf = rng.next() < 0.5;
        const inner = gf ? f(x) : g(x), ans = gf ? g(inner) : f(inner);
        return {
          prompt: `$f(x) = ${lin(a, b)}$ and $g(x) = ${gTex}$. What is $(${gf ? "g \\circ f" : "f \\circ g"})(${x})$?`,
          answer: F(ans), params: { form: "compose", a, b, k, x, gf },
          solution: gf
            ? [`Apply $f$ first: $f(${x}) = ${inner}$.`, `Then $g$: $g(${inner}) = ${paren(inner)}^2${k ? ` - ${k}` : ""} = ${ans}$.`]
            : [`Apply $g$ first: $g(${x}) = ${inner}$.`, `Then $f$: $f(${inner}) = ${a} \\cdot ${paren(inner)}${b ? (b > 0 ? ` + ${b}` : ` - ${-b}`) : ""} = ${ans}$.`],
        };
      }
      if (tier === 2) {
        if (rng.next() < 0.6) {
          const a = rng.pick([2, 3, 4, 5, -2, -3]), b = rng.int(-9, 9), x = rng.int(-6, 9), y = a * x + b;
          return {
            prompt: `$f(x) = ${lin(a, b)}$. What is $f^{-1}(${y})$?`,
            answer: F(x), params: { form: "inv", a, b, y },
            solution: [`$f^{-1}(${y})$ is the $x$ with $f(x) = ${y}$.`, `$${lin(a, b)} = ${y}$ gives $x = \\frac{${y} - ${paren(b)}}{${a}} = ${x}$.`],
          };
        }
        const c = rng.int(-10, 10), x = rng.int(-3, 4), y = x ** 3 + c;
        return {
          prompt: `$f(x) = x^3${c ? (c > 0 ? ` + ${c}` : ` - ${-c}`) : ""}$. What is $f^{-1}(${y})$?`,
          answer: F(x), params: { form: "invcube", c, y },
          solution: [`Solve $x^3${c ? (c > 0 ? ` + ${c}` : ` - ${-c}`) : ""} = ${y}$: $x^3 = ${y - c}$.`, `$x = \\sqrt[3]{${y - c}} = ${x}$.`],
        };
      }
      const perm = rng.shuffle([1, 2, 3, 4, 5]), perm2 = rng.shuffle([1, 2, 3, 4, 5]);
      const table = (p) => p.map((v, i) => `${i + 1} \\mapsto ${v}`).join(",\\ ");
      const kind = rng.pick(["fg", "iter", "inv"]);
      const k = rng.int(1, 5);
      if (kind === "fg") {
        const ans = perm[perm2[k - 1] - 1];
        return {
          prompt: `On $\\{1, \\ldots, 5\\}$: $f$ is $${table(perm)}$ and $g$ is $${table(perm2)}$. What is $(f \\circ g)(${k})$?`,
          answer: F(ans), params: { form: "table-fg", f: perm, g: perm2, k },
          solution: [`$g$ first: $g(${k}) = ${perm2[k - 1]}$.`, `Then $f$: $f(${perm2[k - 1]}) = ${ans}$.`],
        };
      }
      if (kind === "iter") {
        const t = rng.int(3, 4);
        const trail = [k];
        for (let i = 0; i < t; i++) trail.push(perm[trail[trail.length - 1] - 1]);
        return {
          prompt: `On $\\{1, \\ldots, 5\\}$, $f$ is $${table(perm)}$. What is $f(${"f(".repeat(t - 1)}${k}${")".repeat(t - 1)})$?`,
          answer: F(trail[t]), params: { form: "table-iter", f: perm, k, t },
          solution: [`Follow the arrows ${t} times from ${k}: ${trail.join(" → ")}.`],
        };
      }
      const ans = perm.indexOf(k) + 1;
      return {
        prompt: `On $\\{1, \\ldots, 5\\}$, $f$ is $${table(perm)}$. What is $f^{-1}(${k})$?`,
        answer: F(ans), params: { form: "table-inv", f: perm, k },
        solution: [`Find the input that $f$ sends to ${k}: $f(${ans}) = ${k}$.`, `So $f^{-1}(${k}) = ${ans}$: reverse the arrow.`],
      };
    },
  },

  {
    id: "rf.props",
    topic: "relations",
    name: "Properties of relations",
    kind: "choice",
    primer: {
      title: "Properties of relations",
      problem: "On the integers, $a \\sim b$ when $a - b$ is even. Which of reflexive, symmetric and transitive does it lack?",
      steps: [
        "Reflexive: every $a \\sim a$. Symmetric: $a \\sim b$ means $b \\sim a$. Transitive: $a \\sim b$ and $b \\sim c$ mean $a \\sim c$.",
        "$a - a = 0$ is even. If $a - b$ is even, so is $b - a$. And $(a - b) + (b - c) = a - c$ is even plus even. All three hold.",
        "So it lacks none: it's an equivalence relation. Compare $\\le$, which isn't symmetric, and \"is a friend of\", which usually isn't transitive.",
      ],
      answer: "None: it's an equivalence relation",
    },
    gen(rng, tier) {
      const r = rng.pick(RELATIONS.filter((x) => x.tier <= tier));
      const types = rng.shuffle(["reflexive", "symmetric", "transitive", "none"]);
      return {
        prompt: `On ${r.dom}, $a \\sim b$ when $${r.tex}$. Which property does $\\sim$ lack?`,
        choices: types.map((t) => PROP_TEXT[t]), correct: types.indexOf(r.lacks), choiceStyle: "words",
        params: { form: "props", rel: r.id, type: r.lacks, optionTypes: types },
        solution: [r.why, `Check each property with small examples: one counterexample is enough to break a property.`],
      };
    },
  },

  {
    id: "rf.classes",
    topic: "relations",
    name: "Equivalence classes",
    kind: "numeric",
    primer: {
      title: "Equivalence classes",
      problem: "On $\\{1, 2, \\ldots, 12\\}$, $a \\sim b$ when $a$ and $b$ leave the same remainder mod 4. How many elements are in the class of 3?",
      steps: [
        "An equivalence relation splits a set into classes: groups whose members are all related to each other.",
        "Remainders mod 4 make 4 classes: {4, 8, 12}, {1, 5, 9}, {2, 6, 10}, {3, 7, 11}.",
        "The class of 3 is {3, 7, 11}: 3 elements. Classes never overlap, and together they cover the whole set.",
      ],
      answer: "3",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const m = rng.int(2, 6), N = rng.int(10, 30);
        if (rng.next() < 0.4) {
          return {
            prompt: `On $\\{1, \\ldots, ${N}\\}$, $a \\sim b$ when $a$ and $b$ leave the same remainder mod ${m}. How many equivalence classes are there?`,
            answer: F(m), params: { form: "count", key: "mod", m, lo: 1, hi: N },
            solution: [`One class per possible remainder: $0, 1, \\ldots, ${m - 1}$, and each appears in $\\{1, \\ldots, ${N}\\}$.`, `So ${m} classes.`],
          };
        }
        const k = rng.int(1, Math.min(N, 12));
        const cls = Array.from({ length: N }, (_, i) => i + 1).filter((x) => x % m === k % m);
        return {
          prompt: `On $\\{1, \\ldots, ${N}\\}$, $a \\sim b$ when $a$ and $b$ leave the same remainder mod ${m}. How many elements are in the class of ${k}?`,
          answer: F(cls.length), params: { form: "size", key: "mod", m, lo: 1, hi: N, k },
          solution: [`The class of ${k}: everything with remainder ${k % m} mod ${m}.`, `{${cls.join(", ")}}: ${cls.length} elements.`],
        };
      }
      if (tier === 2) {
        const kind = rng.pick(["digit", "len", "abs"]);
        if (kind === "digit") {
          const N = rng.int(25, 80), k = rng.int(1, 9);
          const cls = Array.from({ length: N }, (_, i) => i + 1).filter((x) => x % 10 === k);
          return {
            prompt: `On $\\{1, \\ldots, ${N}\\}$, $a \\sim b$ when $a$ and $b$ end in the same digit. How many elements are in the class of ${k}?`,
            answer: F(cls.length), params: { form: "size", key: "digit", lo: 1, hi: N, k },
            solution: [`The class of ${k}: numbers ending in ${k}.`, `{${cls.join(", ")}}: ${cls.length} elements.`],
          };
        }
        if (kind === "len") {
          const N = rng.pick([150, 250, 500, 999]), k = rng.pick([7, 42, 64, 99]);
          const lo = k < 10 ? 1 : 10, hi = Math.min(N, k < 10 ? 9 : 99);
          return {
            prompt: `On $\\{1, \\ldots, ${N}\\}$, $a \\sim b$ when $a$ and $b$ have the same number of digits. How many elements are in the class of ${k}?`,
            answer: F(hi - lo + 1), params: { form: "size", key: "len", lo: 1, hi: N, k },
            solution: [`The class of ${k}: all ${String(k).length}-digit numbers, ${lo} to ${hi}.`, `$${hi} - ${lo} + 1 = ${hi - lo + 1}$.`],
          };
        }
        const n = rng.int(3, 9);
        return {
          prompt: `On $\\{-${n}, \\ldots, ${n}\\}$, $a \\sim b$ when $|a| = |b|$. How many equivalence classes are there?`,
          answer: F(n + 1), params: { form: "count", key: "abs", lo: -n, hi: n },
          solution: [`Classes pair up $x$ with $-x$: {0}, {1, −1}, …, {${n}, −${n}}.`, `That's $${n} + 1 = ${n + 1}$ classes, since 0 is alone.`],
        };
      }
      if (rng.next() < 0.5) {
        const m = rng.int(2, 4), N = rng.int(7, 14);
        const sizes = Array.from({ length: m }, (_, r) => Array.from({ length: N }, (_, i) => i + 1).filter((x) => x % m === r).length);
        const ans = sizes.reduce((s, z) => s + z * z, 0);
        return {
          prompt: `On $\\{1, \\ldots, ${N}\\}$, $a \\sim b$ when $a$ and $b$ leave the same remainder mod ${m}. How many ordered pairs $(a, b)$ are related?`,
          answer: F(ans), params: { form: "pairs", key: "mod", m, lo: 1, hi: N },
          solution: [`Inside a class of size $s$, every ordered pair is related: $s^2$ pairs. Different classes give none.`, `Class sizes: ${sizes.join(", ")}. Total: $${sizes.map((z) => `${z}^2`).join(" + ")} = ${ans}$.`],
        };
      }
      const N = rng.int(15, 30);
      const keys = new Set(Array.from({ length: N }, (_, i) => digitSum(i + 1)));
      return {
        prompt: `On $\\{1, \\ldots, ${N}\\}$, $a \\sim b$ when $a$ and $b$ have the same digit sum (so $13 \\sim 4$). How many equivalence classes are there?`,
        answer: F(keys.size), params: { form: "count", key: "dsum", lo: 1, hi: N },
        solution: [`One class per digit sum that actually occurs.`, `Digit sums from 1 to ${N}: ${[...keys].sort((a, b) => a - b).join(", ")}. That's ${keys.size} classes.`],
      };
    },
  },

  {
    id: "rf.pigeon",
    topic: "relations",
    name: "Pigeonhole principle",
    kind: "numeric",
    primer: {
      title: "Pigeonhole principle",
      problem: "A drawer holds socks in 3 colors. How many must you pull out, without looking, to be sure of a matching pair?",
      steps: [
        "Worst case: you dodge a match as long as you can by taking one sock of each color. That's 3 socks and no pair.",
        "The next sock has to repeat a color, so $3 + 1 = 4$ socks guarantee a pair.",
        "In general, $n$ items in $k$ boxes force some box to hold at least $\\lceil n/k \\rceil$. To force $r$ in one box, take $k(r - 1) + 1$ items.",
      ],
      answer: "4",
    },
    gen(rng, tier) {
      const SETUPS = [
        { k: 12, what: "people", cat: "birth month", same: "share a birth month" },
        { k: 4, what: "cards from a shuffled deck", cat: "suit", same: "have the same suit" },
        { k: 7, what: "people", cat: "day of the week they were born", same: "were born on the same day of the week" },
        { k: 10, what: "integers", cat: "last digit", same: "end in the same digit" },
        { k: 6, what: "dice rolls", cat: "face", same: "show the same face" },
        { k: 26, what: "English words", cat: "first letter", same: "start with the same letter" },
        { k: 24, what: "messages", cat: "hour of the day it was sent", same: "were sent in the same hour of the day" },
        { k: 8, what: "files", cat: "3-bit checksum", same: "have the same 3-bit checksum" },
        { k: 60, what: "people", cat: "minute past the hour they arrived", same: "arrived in the same minute past the hour" },
        { k: 9, what: "positive integers", cat: "remainder mod 9", same: "leave the same remainder mod 9" },
      ];
      if (tier === 1) {
        if (rng.next() < 0.5) {
          const m = rng.int(2, 8);
          return {
            prompt: rng.pick([
              `A drawer has socks in ${m} colors. How many must you take, without looking, to be sure of a matching pair?`,
              `A jar has candies in ${m} flavors. How many must you grab, without looking, to be sure of two of the same flavor?`,
            ]),
            answer: F(m + 1), params: { form: "force", k: m, r: 2 },
            solution: [`Worst case: one of each of the ${m} kinds, ${m} items with no two alike.`, `One more forces a match: ${m + 1}.`],
          };
        }
        const s = rng.pick(SETUPS);
        return {
          prompt: `How many ${s.what} do you need to be sure that two ${s.same}?`,
          answer: F(s.k + 1), params: { form: "force", k: s.k, r: 2 },
          solution: [`There are ${s.k} possible values of ${s.cat}. ${s.k} ${s.what} could all differ.`, `So $${s.k} + 1 = ${s.k + 1}$ guarantee a repeat.`],
        };
      }
      if (tier === 2) {
        const s = rng.pick(SETUPS), r = rng.int(3, 5), ans = s.k * (r - 1) + 1;
        return {
          prompt: `How many ${s.what} do you need to be sure that ${r} of them ${s.same}?`,
          answer: F(ans), params: { form: "force", k: s.k, r },
          solution: [`Worst case: ${r - 1} in each of the ${s.k} possibilities, which is $${s.k} \\times ${r - 1} = ${s.k * (r - 1)}$ with no ${r} alike.`, `One more forces ${r} alike: ${ans}.`],
        };
      }
      if (rng.next() < 0.6) {
        const k = rng.pick([7, 10, 16, 30, 32, 64]), n = k * rng.int(2, 5) + rng.int(1, k - 1);
        const ans = Math.ceil(n / k);
        return {
          prompt: `${n} keys go into a hash table with ${k} buckets. However they land, some bucket must hold at least how many keys?`,
          answer: F(ans), params: { form: "load", n, k },
          solution: [`If every bucket held ${ans - 1} or fewer, there'd be room for only $${k} \\times ${ans - 1} = ${k * (ans - 1)} < ${n}$ keys.`, `So some bucket has at least $\\lceil ${n}/${k} \\rceil = ${ans}$.`],
        };
      }
      return {
        prompt: `Initials are two letters A to Z, like "MR". How many people do you need to be sure that two share the same initials?`,
        answer: F(677), params: { form: "force", k: 676, r: 2 },
        solution: [`There are $26 \\times 26 = 676$ possible initials.`, `So $676 + 1 = 677$ people guarantee a repeat.`],
      };
    },
  },

  {
    id: "rf.poset",
    topic: "relations",
    name: "Partial orders",
    kind: "numeric",
    primer: {
      title: "Partial orders",
      problem: "Order the divisors of 12 by divisibility. How many edges does its Hasse diagram have?",
      steps: [
        "A partial order is reflexive, transitive and antisymmetric: $a \\preceq b$ and $b \\preceq a$ together force $a = b$. Divisibility is one: 2 divides 4, but 4 doesn't divide 2. Some pairs, like 2 and 3, aren't comparable at all.",
        "A Hasse diagram draws only the covers: $a$ below $b$ with nothing in between. 1–2 is drawn, but 1–4 isn't, because 2 sits between them.",
        "The divisors 1, 2, 3, 4, 6, 12 have covers 1–2, 1–3, 2–4, 2–6, 3–6, 4–12 and 6–12: 7 edges. Each cover multiplies by one prime.",
      ],
      answer: "7",
    },
    gen(rng, tier) {
      const hasse = (n) => {
        const d = divisorsOf(n), pp = primePowers(n);
        const edges = pp.reduce((s, [, a], i) => s + a * pp.reduce((t, [, b], j) => (j === i ? t : t * (b + 1)), 1), 0);
        return {
          prompt: `Order the divisors of ${n} by divisibility. How many edges does its Hasse diagram have?`,
          answer: F(edges), params: { form: "hasse", n },
          solution: [`$${n} = ${factorTex(n)}$, with divisors ${d.join(", ")}.`, `An edge goes from $d$ to $d \\cdot p$ for each prime $p$ that still fits. Counting them: ${edges}.`],
        };
      };
      const someSet = (k, hi) => {
        let S;
        do S = rng.shuffle(Array.from({ length: hi - 1 }, (_, i) => i + 2)).slice(0, k).sort((a, b) => a - b);
        while (!S.some((a) => S.some((b) => a !== b && b % a === 0)));
        return S;
      };
      const extremes = (S, kind) => {
        const pick = S.filter((a) => !S.some((b) => b !== a && (kind === "minimal" ? a % b === 0 : b % a === 0)));
        return {
          prompt: `Order the set $\\{${S.join(", ")}\\}$ by divisibility. How many ${kind} elements does it have (${kind === "minimal" ? "no other element divides them" : "they divide no other element"})?`,
          answer: F(pick.length), params: { form: kind, S },
          solution: [kind === "minimal" ? "An element is minimal when nothing else in the set divides it." : "An element is maximal when it divides nothing else in the set.", `${kind[0].toUpperCase() + kind.slice(1)}: ${pick.join(", ")}. That's ${pick.length}.`],
        };
      };
      if (tier === 1) return rng.next() < 0.55 ? hasse(rng.pick([6, 8, 10, 12, 16, 18, 20, 24, 27, 32, 36, 45, 50])) : extremes(someSet(rng.int(5, 6), 20), "minimal");
      if (tier === 2) {
        const r = rng.next();
        if (r < 0.3) return hasse(rng.pick([24, 30, 36, 40, 42, 48, 54, 56, 66, 70, 75, 80, 88, 98]));
        if (r < 0.55) {
          const n = rng.int(12, 200), len = primePowers(n).reduce((s, [, a]) => s + a, 0) + 1;
          return {
            prompt: `In the divisors of ${n}, ordered by divisibility, how many elements does the longest chain have (each one dividing the next)?`,
            answer: F(len), params: { form: "chain", n },
            solution: [`$${n} = ${factorTex(n)}$. Climb from 1 to ${n}, multiplying by one prime at a time.`, `That takes ${len - 1} steps, so the chain has ${len} elements.`],
          };
        }
        if (r < 0.85) return extremes(someSet(6, 30), rng.pick(["minimal", "maximal"]));
        const k = rng.int(2, 3);
        return {
          prompt: `Order the subsets of a ${k}-element set by $\\subseteq$. How many edges does the Hasse diagram have?`,
          answer: F(k * 2 ** (k - 1)), params: { form: "powerset", k },
          solution: ["Each edge adds one element to a subset.", `Each of the $2^{${k}}$ subsets has ${k} elements it could add or remove, so $${k} \\cdot 2^{${k}} / 2 = ${k * 2 ** (k - 1)}$ edges.`],
        };
      }
      const r = rng.next();
      if (r < 0.35) return hasse(rng.pick([60, 72, 84, 90, 96, 100, 108, 120, 126, 132, 150, 180, 210]));
      if (r < 0.88) {
        const S = rng.next() < 0.5 ? divisorsOf(rng.pick([6, 8, 10, 12, 18, 20, 28, 45, 50, 63])) : someSet(5, 16);
        const count = linearExtensions(S, (a, b) => a !== b && b % a === 0);
        return {
          prompt: `How many ways can you list $\\{${S.join(", ")}\\}$ so that whenever $a$ divides $b$, $a$ comes before $b$?`,
          answer: F(count), params: { form: "linext", S },
          solution: ["These are the topological sorts of the divisibility order. Place the elements one at a time, always choosing among those whose divisors are already placed.", `That gives ${count}.`],
        };
      }
      const k = rng.int(3, 4);
      return {
        prompt: `Order the subsets of a ${k}-element set by $\\subseteq$. How many edges does the Hasse diagram have?`,
        answer: F(k * 2 ** (k - 1)), params: { form: "powerset", k },
        solution: ["Each edge adds one element to a subset.", `Each of the $2^{${k}}$ subsets has ${k} elements it could add or remove, so $${k} \\cdot 2^{${k}} / 2 = ${k * 2 ** (k - 1)}$ edges.`],
      };
    },
  },
];
