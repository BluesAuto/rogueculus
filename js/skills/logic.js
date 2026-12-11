// Sets and logic skills. Formulas are written in a compact ASCII form and
// parsed to a tree: ~ not, & and, | or, > implies, = iff. Example: "~p|q".

import { F, Frac } from "../frac.js";

// ---------- propositional formulas ----------

export function parseFormula(src) {
  let i = 0;
  const peek = () => src[i];
  function primary() {
    const c = src[i++];
    if (c === "~") return { op: "not", a: primary() };
    if (c === "(") { const e = iff(); i++; return e; }
    return { op: "var", v: c };
  }
  const chain = (next, sym, op) => () => {
    let left = next();
    while (peek() === sym) { i++; left = { op, a: left, b: next() }; }
    return left;
  };
  const and = chain(primary, "&", "and");
  const or = chain(and, "|", "or");
  function imp() { // right-associative
    const left = or();
    if (peek() === ">") { i++; return { op: "imp", a: left, b: imp() }; }
    return left;
  }
  const iff = chain(imp, "=", "iff");
  return iff();
}

const TEX_OP = { and: "\\land", or: "\\lor", imp: "\\to", iff: "\\leftrightarrow" };

export function formulaTex(f, top = true) {
  if (f.op === "var") return f.v;
  if (f.op === "not") return `\\neg ${formulaTex(f.a, false)}`;
  const s = `${formulaTex(f.a, false)} ${TEX_OP[f.op]} ${formulaTex(f.b, false)}`;
  return top ? s : `(${s})`;
}

export function evalFormula(f, env) {
  switch (f.op) {
    case "var": return env[f.v];
    case "not": return !evalFormula(f.a, env);
    case "and": return evalFormula(f.a, env) && evalFormula(f.b, env);
    case "or": return evalFormula(f.a, env) || evalFormula(f.b, env);
    case "imp": return !evalFormula(f.a, env) || evalFormula(f.b, env);
    case "iff": return evalFormula(f.a, env) === evalFormula(f.b, env);
  }
  throw new Error(`bad op ${f.op}`);
}

function randomFormula(rng, vars, ops, depth) {
  if (depth === 0) {
    const v = { op: "var", v: rng.pick(vars) };
    return rng.next() < 0.3 ? { op: "not", a: v } : v;
  }
  const f = { op: rng.pick(ops), a: randomFormula(rng, vars, ops, depth - 1), b: randomFormula(rng, vars, ops, rng.int(0, depth - 1)) };
  return rng.next() < 0.15 ? { op: "not", a: f } : f;
}

const varsIn = (f, out = new Set()) => {
  if (f.op === "var") out.add(f.v);
  else { varsIn(f.a, out); if (f.b) varsIn(f.b, out); }
  return out;
};

// ---------- quantifiers ----------
// A statement is a list of quantifiers over x (and y) followed by P or ¬P.

function quantTex({ qs, neg }) {
  const names = ["x", "y"];
  const pre = qs.map((q, i) => `${q === "A" ? "\\forall" : "\\exists"} ${names[i]}\\,`).join(" ");
  const pred = qs.length === 1 ? "P(x)" : "P(x,y)";
  return `${pre} ${neg ? "\\neg " : ""}${pred}`;
}

// ---------- Venn regions ----------

function venn2(rng, max) {
  return { a: rng.int(1, max), b: rng.int(1, max), ab: rng.int(1, max), none: rng.int(0, max) };
}

export const logicSkills = [
  {
    id: "s.card",
    topic: "logic",
    name: "Set operations",
    kind: "numeric",
    primer: {
      title: "Set operations",
      problem: "$A = \\{1,2,3,4\\}$, $B = \\{3,4,5\\}$. What is $|A \\cup B|$?",
      steps: [
        "$A \\cup B$ holds everything in either set: $\\{1,2,3,4,5\\}$.",
        "Or count: $|A| + |B| - |A \\cap B| = 4 + 3 - 2 = 5$. Subtract the overlap so it isn't counted twice.",
      ],
      answer: "5",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const pool = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        const A = pool.slice(0, rng.int(3, 5)).sort((x, y) => x - y);
        const B = rng.shuffle([...pool.slice(0, rng.int(1, 3)), ...pool.slice(5, 5 + rng.int(1, 3))]).filter((x, i, a) => a.indexOf(x) === i).sort((x, y) => x - y);
        const op = rng.pick(["cup", "cap", "minus", "sym"]);
        const inA = new Set(A), inB = new Set(B);
        const res = {
          cup: [...new Set([...A, ...B])],
          cap: A.filter((x) => inB.has(x)),
          minus: A.filter((x) => !inB.has(x)),
          sym: [...A.filter((x) => !inB.has(x)), ...B.filter((x) => !inA.has(x))],
        }[op].sort((x, y) => x - y);
        const opTex = { cup: "A \\cup B", cap: "A \\cap B", minus: "A \\setminus B", sym: "A \\,\\triangle\\, B" }[op];
        const set = (s) => `\\{${s.join(",")}\\}`;
        return {
          prompt: `$A = ${set(A)}$ and $B = ${set(B)}$. What is $|${opTex}|$?`,
          answer: F(res.length), params: { form: "list", A, B, op },
          solution: [
            { cup: "Union: everything in $A$ or $B$.", cap: "Intersection: only what's in both.", minus: "Difference: in $A$ but not in $B$.", sym: "Symmetric difference: in exactly one of the two sets." }[op],
            `$${opTex} = ${res.length ? set(res) : "\\varnothing"}$, so the size is ${res.length}.`,
          ],
        };
      }
      if (tier === 2) {
        const r = venn2(rng, 12);
        const total = r.a + r.b + r.ab + r.none;
        const [x, y] = rng.pick([["Python", "Java"], ["chess", "basketball"], ["coffee", "tea"]]);
        return {
          prompt: `Of ${total} students, ${r.a + r.ab} like ${x}, ${r.b + r.ab} like ${y}, and ${r.ab} like both. How many like neither?`,
          answer: F(r.none), params: { form: "venn2", r },
          solution: [
            `Like at least one: $${r.a + r.ab} + ${r.b + r.ab} - ${r.ab} = ${r.a + r.b + r.ab}$.`,
            `Neither: $${total} - ${r.a + r.b + r.ab} = ${r.none}$.`,
          ],
        };
      }
      // Three sets: build the 7 Venn regions first, then state the totals.
      const g = () => rng.int(0, 5);
      const r = { a: g(), b: g(), c: g(), ab: g(), ac: g(), bc: g(), abc: rng.int(1, 4) };
      const A = r.a + r.ab + r.ac + r.abc, B = r.b + r.ab + r.bc + r.abc, C = r.c + r.ac + r.bc + r.abc;
      const AB = r.ab + r.abc, AC = r.ac + r.abc, BC = r.bc + r.abc;
      const union = A + B + C - AB - AC - BC + r.abc;
      return {
        prompt: `$|A|=${A}$, $|B|=${B}$, $|C|=${C}$, $|A\\cap B|=${AB}$, $|A\\cap C|=${AC}$, $|B\\cap C|=${BC}$, $|A\\cap B\\cap C|=${r.abc}$. What is $|A\\cup B\\cup C|$?`,
        answer: F(union), params: { form: "venn3", r },
        solution: [
          "Inclusion–exclusion: add singles, subtract pairs, add back the triple.",
          `$${A}+${B}+${C}-${AB}-${AC}-${BC}+${r.abc} = ${union}$.`,
        ],
      };
    },
  },

  {
    id: "s.power",
    topic: "logic",
    name: "Subsets and products",
    kind: "numeric",
    primer: {
      title: "Power sets",
      problem: "How many subsets does $\\{a,b,c\\}$ have?",
      steps: [
        "Each element is either in a subset or not: 2 choices per element.",
        "$2 \\times 2 \\times 2 = 2^3 = 8$, including $\\varnothing$ and the set itself.",
        "So $|\\mathcal{P}(S)| = 2^{|S|}$.",
      ],
      answer: "8",
    },
    gen(rng, tier) {
      const letters = ["a", "b", "c", "d", "e", "f", "g"];
      if (tier === 1) {
        const n = rng.int(2, 7);
        const S = rng.pick([letters.slice(0, n), Array.from({ length: n }, (_, i) => i + 1), Array.from({ length: n }, (_, i) => 2 * i + 2)]);
        const items = ["cheese", "ham", "olives", "onion", "pineapple", "mushroom", "bacon", "pepper"];
        return {
          prompt: rng.pick([
            `How many subsets does $\\{${S.join(",")}\\}$ have? (Count $\\varnothing$ and the set itself.)`,
            `What is $|\\mathcal{P}(S)|$ for $S = \\{${S.join(",")}\\}$?`,
            `A pizza can have any combination of these ${n} toppings, including none: ${items.slice(0, n).join(", ")}. How many different pizzas is that?`,
            `A panel has ${n} switches, each on or off. How many on/off patterns are there?`,
          ]),
          answer: F(2 ** n), params: { form: "power", n },
          solution: [`Each of the ${n} elements is in or out.`, `$2^{${n}} = ${2 ** n}$.`],
        };
      }
      if (tier === 2) {
        if (rng.next() < 0.5) {
          const m = rng.int(2, 5), n = rng.int(2, 6);
          return {
            prompt: `$|A| = ${m}$ and $|B| = ${n}$. What is $|A \\times B|$?`,
            answer: F(m * n), params: { form: "product", m, n },
            solution: ["$A \\times B$ is every ordered pair $(a, b)$.", `$${m} \\times ${n} = ${m * n}$.`],
          };
        }
        const n = rng.int(3, 7);
        return {
          prompt: `How many subsets of $\\{1,\\dots,${n}\\}$ contain the element 1?`,
          answer: F(2 ** (n - 1)), params: { form: "contains", n, fixedIn: 1, fixedOut: 0 },
          solution: ["1 is forced in. The other elements are free.", `$2^{${n - 1}} = ${2 ** (n - 1)}$.`],
        };
      }
      if (rng.next() < 0.5) {
        const n = rng.int(4, 9);
        const rule = rng.pick(["both", "neither", "either"]);
        const ans = rule === "either" ? 2 ** n - 2 ** (n - 2) : 2 ** (n - 2);
        const text = { both: "contain both 1 and 2", neither: "contain neither 1 nor 2", either: "contain 1 or 2 (or both)" }[rule];
        return {
          prompt: `How many subsets of $\\{1,\\dots,${n}\\}$ ${text}?`,
          answer: F(ans), params: { form: "rule", n, rule },
          solution: rule === "either"
            ? [`Count the opposite: subsets with neither 1 nor 2 number $2^{${n - 2}}$.`, `$2^{${n}} - 2^{${n - 2}} = ${ans}$.`]
            : [`1 and 2 are both forced ${rule === "both" ? "in" : "out"}. The other ${n - 2} elements are free.`, `$2^{${n - 2}} = ${ans}$.`],
        };
      }
      if (rng.next() < 0.5) {
        const n = rng.int(4, 9);
        return {
          prompt: `How many subsets of $\\{1,\\dots,${n}\\}$ contain 1 but not 2?`,
          answer: F(2 ** (n - 2)), params: { form: "contains", n, fixedIn: 1, fixedOut: 1 },
          solution: ["1 is forced in and 2 is forced out. The rest are free.", `$2^{${n - 2}} = ${2 ** (n - 2)}$.`],
        };
      }
      const m = rng.int(1, 2), n = rng.int(2, 3);
      return {
        prompt: `$|A| = ${m}$ and $|B| = ${n}$. What is $|\\mathcal{P}(A \\times B)|$?`,
        answer: F(2 ** (m * n)), params: { form: "powerproduct", m, n },
        solution: [`$|A \\times B| = ${m * n}$.`, `Its power set has $2^{${m * n}} = ${2 ** (m * n)}$ elements.`],
      };
    },
  },

  {
    id: "l.truth",
    topic: "logic",
    name: "Truth tables",
    kind: "numeric",
    primer: {
      title: "Truth tables",
      problem: "In how many of the 4 rows of the truth table is $p \\to q$ true?",
      steps: [
        "$p \\to q$ is false only when $p$ is true and $q$ is false.",
        "Rows: TT gives T, TF gives F, FT gives T, FF gives T.",
        "So 3 of the 4 rows are true.",
      ],
      answer: "3",
    },
    gen(rng, tier) {
      const vars = tier === 3 ? ["p", "q", "r"] : ["p", "q"];
      const ops = tier === 1 ? ["and", "or", "imp"] : ["and", "or", "imp", "iff"];
      let f;
      do f = randomFormula(rng, vars, ops, tier === 1 ? 1 : 2);
      while (tier === 3 && varsIn(f).size < 3);
      const rows = 2 ** vars.length;
      let count = 0;
      const trueRows = [];
      for (let m = 0; m < rows; m++) {
        const env = Object.fromEntries(vars.map((v, i) => [v, Boolean(m & (1 << (vars.length - 1 - i)))]));
        if (evalFormula(f, env)) { count++; trueRows.push(vars.map((v) => (env[v] ? "T" : "F")).join("")); }
      }
      return {
        prompt: `In how many of the ${rows} rows of the truth table (over ${vars.map((v) => `$${v}$`).join(", ")}) is $${formulaTex(f)}$ true?`,
        answer: F(count), params: { formula: f, vars },
        solution: [
          "Recall: $a \\to b$ is false only for T→F; $a \\leftrightarrow b$ is true when both match.",
          count ? `True rows (${vars.join("")}): ${trueRows.join(", ")}. That's ${count}.` : "No row makes it true: it's a contradiction.",
        ],
      };
    },
  },

  {
    id: "l.equiv",
    topic: "logic",
    name: "Equivalences",
    kind: "choice",
    primer: {
      title: "Logical equivalences",
      problem: "Which is equivalent to $p \\to q$?",
      steps: [
        "The contrapositive $\\neg q \\to \\neg p$ always has the same truth value.",
        "The converse $q \\to p$ and the inverse $\\neg p \\to \\neg q$ do not.",
        "Also useful: $p \\to q \\equiv \\neg p \\lor q$, and De Morgan: $\\neg(p \\land q) \\equiv \\neg p \\lor \\neg q$.",
      ],
      answer: "¬q → ¬p",
    },
    gen(rng, tier) {
      const templates = [
        { base: "p>q", right: ["~q>~p", "~p|q"], wrong: ["q>p", "~p>~q", "p&~q", "~p&q"], tiers: [1, 2, 3], why: "Contrapositive, or rewrite $p \\to q$ as $\\neg p \\lor q$." },
        { base: "~(p&q)", right: ["~p|~q"], wrong: ["~p&~q", "p|q", "~p|q"], tiers: [1, 2, 3], why: "De Morgan: negating an AND gives an OR of negations." },
        { base: "~(p|q)", right: ["~p&~q"], wrong: ["~p|~q", "p&q", "~p&q"], tiers: [1, 2, 3], why: "De Morgan: negating an OR gives an AND of negations." },
        { base: "~(p>q)", right: ["p&~q"], wrong: ["~p>~q", "~p&q", "q>p", "~p|q"], tiers: [2, 3], why: "$p \\to q$ fails only when $p$ is true and $q$ is false." },
        { base: "p=q", right: ["(p>q)&(q>p)"], wrong: ["p>q", "p&q", "~p=q"], tiers: [2, 3], why: "A biconditional is implication both ways." },
        { base: "p>(q>r)", right: ["(p&q)>r"], wrong: ["(p>q)>r", "(p|q)>r", "p&(q>r)"], tiers: [3], why: "Exportation: $p \\to (q \\to r) \\equiv (p \\land q) \\to r$." },
        { base: "p&(q|r)", right: ["(p&q)|(p&r)"], wrong: ["(p&q)|r", "(p|q)&(p|r)", "p|(q&r)"], tiers: [3], why: "AND distributes over OR." },
      ].filter((t) => t.tiers.includes(tier));
      const t = rng.pick(templates);
      const right = rng.pick(t.right);
      const opts = rng.shuffle([right, ...rng.shuffle(t.wrong).slice(0, 3)]);
      const tex = (s) => formulaTex(parseFormula(s));
      return {
        prompt: `Which is logically equivalent to $${tex(t.base)}$?`,
        choices: opts.map((o) => `$${tex(o)}$`), correct: opts.indexOf(right),
        params: { base: t.base, options: opts },
        solution: [t.why, `Answer: $${tex(right)}$.`],
      };
    },
  },

  {
    id: "l.negate",
    topic: "logic",
    name: "Negating quantifiers",
    kind: "choice",
    primer: {
      title: "Negating quantifiers",
      problem: "Negate: $\\forall x\\, \\exists y\\, P(x,y)$.",
      steps: [
        "Push the $\\neg$ inward one quantifier at a time. Each $\\forall$ flips to $\\exists$ and each $\\exists$ to $\\forall$.",
        "$\\neg \\forall x\\, \\exists y\\, P \\equiv \\exists x\\, \\neg \\exists y\\, P \\equiv \\exists x\\, \\forall y\\, \\neg P(x,y)$.",
        "In words: \"not every x has a partner\" means \"some x has no partner\".",
      ],
      answer: "∃x ∀y ¬P(x,y)",
    },
    gen(rng, tier) {
      const k = tier === 1 ? 1 : 2;
      const all = [];
      const qsets = k === 1 ? [["A"], ["E"]] : [["A", "A"], ["A", "E"], ["E", "A"], ["E", "E"]];
      for (const qs of qsets) for (const neg of [false, true]) all.push({ qs, neg });
      const orig = rng.pick(all);
      const right = { qs: orig.qs.map((q) => (q === "A" ? "E" : "A")), neg: !orig.neg };
      const key = (s) => s.qs.join("") + (s.neg ? "!" : "");
      const others = rng.shuffle(all.filter((s) => key(s) !== key(right)));
      // In tier 2+, always include the tempting "flip only the first quantifier" option.
      const tempting = { qs: [right.qs[0], ...orig.qs.slice(1)], neg: right.neg };
      const picks = [right];
      if (k === 2) picks.push(tempting);
      for (const o of others) { if (picks.length >= 4) break; if (!picks.some((p) => key(p) === key(o))) picks.push(o); }
      const opts = rng.shuffle(picks);
      return {
        prompt: `Which is the negation of $${quantTex(orig)}$?`,
        choices: opts.map((o) => `$${quantTex(o)}$`), correct: opts.findIndex((o) => key(o) === key(right)),
        params: { orig, options: opts },
        solution: ["Flip every quantifier ($\\forall \\leftrightarrow \\exists$) and negate the predicate.", `Answer: $${quantTex(right)}$.`],
      };
    },
  },
];
