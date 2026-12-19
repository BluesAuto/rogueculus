// Automata and languages: strings, the machines that read them, and the
// patterns that describe them. A DFA here is { delta, start, accept } over the
// alphabet {0, 1}: delta[q] = [state after a 0, state after a 1]. Problems
// with a machine show its transition table in `display`.

import { F } from "../frac.js";

const range = (n) => Array.from({ length: n }, (_, i) => i);
const bin = (m, n) => (n ? m.toString(2).padStart(n, "0") : "");
const allStrings = (n, abc = "01") => {
  let out = [""];
  for (let i = 0; i < n; i++) out = out.flatMap((s) => [...abc].map((c) => s + c));
  return out;
};

// ---------- DFAs ----------

export const runDfa = (d, s) => [...s].reduce((q, c) => d.delta[q][Number(c)], d.start);
const trace = (d, s) => { const qs = [d.start]; for (const c of s) qs.push(d.delta[qs[qs.length - 1]][Number(c)]); return qs; };
const qTex = (q) => `q_{${q}}`;

export function dfaTex(d) {
  const rows = d.delta.map((row, q) => `${q === d.start ? "\\to " : ""}${d.accept.includes(q) ? "{*}" : ""}${qTex(q)} & ${qTex(row[0])} & ${qTex(row[1])}`);
  return `\\begin{array}{r|cc} & 0 & 1 \\\\ \\hline ${rows.join(" \\\\ ")} \\end{array}`;
}

// A random DFA on k states where every state can be reached from q0 and the
// accepting set is neither empty nor everything.
function randomDfa(rng, k) {
  for (;;) {
    const delta = range(k).map(() => [rng.int(0, k - 1), rng.int(0, k - 1)]);
    const seen = new Set([0]), todo = [0];
    while (todo.length) for (const r of delta[todo.pop()]) if (!seen.has(r)) { seen.add(r); todo.push(r); }
    if (seen.size < k) continue;
    const accept = range(k).filter(() => rng.next() < 0.45);
    if (accept.length && accept.length < k) return { delta, start: 0, accept };
  }
}

// Count accepted strings of length n by passing counts along the arrows.
function countByState(d, n) {
  let counts = d.delta.map((_, q) => (q === d.start ? 1 : 0));
  const history = [counts];
  for (let i = 0; i < n; i++) {
    const next = d.delta.map(() => 0);
    counts.forEach((c, q) => { next[d.delta[q][0]] += c; next[d.delta[q][1]] += c; });
    counts = next;
    history.push(counts);
  }
  return history;
}

// ---------- regular expressions ----------
// Supports letters, ( ), |, and the postfix * + ?.

export function parseRegex(src) {
  let i = 0;
  const alt = () => { const parts = [cat()]; while (src[i] === "|") { i++; parts.push(cat()); } return parts.length > 1 ? { op: "alt", parts } : parts[0]; };
  const cat = () => { const parts = []; while (i < src.length && src[i] !== "|" && src[i] !== ")") parts.push(post()); return { op: "cat", parts }; };
  const post = () => {
    let e = atom();
    while ("*+?".includes(src[i] ?? "x")) e = { op: src[i++], a: e };
    return e;
  };
  const atom = () => { if (src[i] === "(") { i++; const e = alt(); i++; return e; } return { op: "char", c: src[i++] }; };
  return alt();
}

// Every position the pattern can end at, starting from position i.
function ends(e, s, i) {
  switch (e.op) {
    case "char": return s[i] === e.c ? [i + 1] : [];
    case "cat": return e.parts.reduce((at, p) => [...new Set(at.flatMap((j) => ends(p, s, j)))], [i]);
    case "alt": return [...new Set(e.parts.flatMap((p) => ends(p, s, i)))];
    case "?": return [...new Set([i, ...ends(e.a, s, i)])];
    case "*": case "+": {
      // Positions reachable with one or more copies; * also allows none.
      const reach = new Set();
      let frontier = [i];
      while (frontier.length) {
        const next = [];
        for (const j of frontier) for (const k of ends(e.a, s, j)) if (!reach.has(k)) { reach.add(k); next.push(k); }
        frontier = next;
      }
      if (e.op === "*") reach.add(i);
      return [...reach];
    }
  }
  throw new Error(`bad regex op ${e.op}`);
}
export const matches = (re, s) => ends(typeof re === "string" ? parseRegex(re) : re, s, 0).includes(s.length);

function sample(rng, e) {
  switch (e.op) {
    case "char": return e.c;
    case "cat": return e.parts.map((p) => sample(rng, p)).join("");
    case "alt": return sample(rng, rng.pick(e.parts));
    case "?": return rng.next() < 0.5 ? sample(rng, e.a) : "";
    case "*": case "+": return range(rng.int(e.op === "*" ? 0 : 1, 3)).map(() => sample(rng, e.a)).join("");
  }
  throw new Error(`bad regex op ${e.op}`);
}

const REGEX = {
  1: ["a*b", "ab*", "(ab)*", "a(b|c)", "ab*a", "a*b*", "(a|b)b", "ba*", "a+b", "ab?a", "(ab)+", "a(bc)*"],
  2: ["(a|b)*abb", "a(ba)*", "(aa|b)*", "(ab|ba)*", "a*ba*", "(a|b)*b(a|b)", "b(a|b)*b", "a(a|b)*a", "(a|bb)+", "(ab)*a?", "a*(ba)*", "(a|b)(a|b)b*"],
};

// Languages over {0, 1}, described in words, with the regex that matches
// them and tempting ones that don't.
const DESCRIBED = [
  { text: "end in 01", right: "(0|1)*01", wrong: ["01(0|1)*", "(01)*", "(0|1)*0(0|1)*1"], why: "Anything, then 01 at the very end." },
  { text: "contain 11 somewhere", right: "(0|1)*11(0|1)*", wrong: ["(0|1)*1(0|1)*1(0|1)*", "11(0|1)*", "(0|1)*11"], why: "Anything, then 11, then anything." },
  { text: "have even length", right: "((0|1)(0|1))*", wrong: ["(00|11)*", "(0|1)(0|1)*", "(01)*"], why: "Any number of two-symbol blocks, including none." },
  { text: "have at least two 1s", right: "0*10*1(0|1)*", wrong: ["(0|1)*11(0|1)*", "0*1(0|1)*", "1(0|1)*1"], why: "Skip 0s to the first 1, skip 0s to the second 1, then anything." },
  { text: "contain no 0 at all", right: "1*", wrong: ["1+", "(0|1)*1", "1(0|1)*"], why: "Only 1s, any number of them. The empty string has no 0 either, so 1+ misses it." },
  { text: "start with 1 and end with 0", right: "1(0|1)*0", wrong: ["1*0*", "(0|1)*10(0|1)*", "10*"], why: "A 1 first, a 0 last, anything in between." },
  { text: "contain exactly one 1", right: "0*10*", wrong: ["(0|1)*1(0|1)*", "0*1", "10*"], why: "Some 0s, the single 1, some 0s." },
  { text: "have length at least 2", right: "(0|1)(0|1)(0|1)*", wrong: ["(0|1)(0|1)", "(0|1)*(0|1)", "((0|1)(0|1))*"], why: "Two symbols for sure, then any number more." },
  { text: "never have two 1s in a row", right: "(0|10)*1?", wrong: ["(0|10)*", "(01|0)*1", "0*(10)*"], why: "Every 1 is followed by a 0, except possibly one 1 at the very end." },
];

// ---------- fewest states ----------
const DESIGN = {
  count1mod: (k) => [`have a number of 1s divisible by ${k}`, k, `Remember the count of 1s mod ${k}: ${k} states, and no two can merge.`],
  count0mod: (k) => [`have a number of 0s divisible by ${k}`, k, `Remember the count of 0s mod ${k}: ${k} states, and no two can merge.`],
  lenmod: (k) => [`have a length divisible by ${k}`, k, `Remember the length mod ${k}: ${k} states.`],
  atleast: (k) => [`contain at least ${k} 1${k > 1 ? "s" : ""}`, k + 1, `Count 1s up to ${k} and stay there: states for 0, 1, …, ${k}, which is ${k + 1}.`],
  atleast0: (k) => [`contain at least ${k} 0${k > 1 ? "s" : ""}`, k + 1, `Count 0s up to ${k} and stay there: states for 0, 1, …, ${k}, which is ${k + 1}.`],
  atmost: (k) => [`contain at most ${k} 1${k > 1 ? "s" : ""}`, k + 2, `States for 0 to ${k} ones (${k + 1} of them), plus a dead state once there are too many: ${k + 2}.`],
  exactly: (k) => [`contain exactly ${k} 1${k > 1 ? "s" : ""}`, k + 2, `States for 0 to ${k} ones, plus a dead state for more: ${k + 2}.`],
  endswith: (w) => [`end in ${w}`, w.length + 1, `Remember how much of ${w} the input has just ended with: 0 to ${w.length} symbols, which is ${w.length + 1} states.`],
  contains: (w) => [`contain ${w} somewhere`, w.length + 1, `Track progress toward ${w} (0 to ${w.length} symbols matched), and once it's found, stay accepting: ${w.length + 1} states.`],
  startswith: (w) => [`start with ${w}`, w.length + 2, `Track progress through ${w} (0 to ${w.length} symbols), plus a dead state for a wrong symbol: ${w.length + 2}.`],
  evenEven: () => ["have an even number of 0s and an even number of 1s", 4, "Remember two parities (0s even or odd, 1s even or odd): $2 \\times 2 = 4$ states."],
  divisible: (k) => {
    const j = Math.log2(k);
    return Number.isInteger(j)
      ? [`, read as a binary number, are divisible by ${k} (the empty string counts as 0)`, j + 1, `Divisible by $2^{${j}}$ means ending in ${j} zeros: remember how many trailing zeros, capped at ${j}. That's ${j + 1} states.`]
      : [`, read as a binary number, are divisible by ${k} (the empty string counts as 0)`, k, `Reading a bit maps value $v$ to $2v$ or $2v + 1$, so remember $v \\bmod ${k}$: ${k} states, all different.`];
  },
};

export const automataSkills = [
  {
    id: "fa.strings",
    topic: "automata",
    name: "Strings and languages",
    kind: "numeric",
    primer: {
      title: "Strings and languages",
      problem: "How many strings over the alphabet $\\{a, b\\}$ have length at most 3? The empty string, $\\varepsilon$, has length 0.",
      steps: [
        "Length exactly $n$: each of the $n$ positions holds one of 2 symbols, so there are $2^n$ strings.",
        "At most 3 means lengths 0, 1, 2 and 3: $1 + 2 + 4 + 8 = 15$.",
        "A language is any set of strings. Joining two languages, $L_1 L_2$, glues every string of $L_1$ to every string of $L_2$. Different pairs can glue into the same string, so count the results, not the pairs.",
      ],
      answer: "15",
    },
    gen(rng, tier) {
      if (tier === 1) {
        if (rng.next() < 0.5) {
          const [k, abc] = rng.pick([[2, "\\{0, 1\\}"], [3, "\\{a, b, c\\}"], [4, "\\{A, C, G, T\\}"], [2, "\\{a, b\\}"]]);
          const n = rng.int(2, k === 2 ? 8 : 4);
          return {
            prompt: `How many strings of length exactly ${n} are there over the alphabet $${abc}$?`,
            answer: F(k ** n), params: { form: "exact", k, n },
            solution: [`Each of the ${n} positions holds one of ${k} symbols.`, `$${k}^{${n}} = ${k ** n}$.`],
          };
        }
        const k = rng.int(2, 3), n = rng.int(2, k === 2 ? 5 : 3);
        const terms = range(n + 1).map((i) => k ** i), total = terms.reduce((a, b) => a + b, 0);
        return {
          prompt: `How many strings over a ${k}-symbol alphabet have length at most ${n}, counting the empty string?`,
          answer: F(total), params: { form: "atmost", k, n },
          solution: [`Add up lengths 0 to ${n}: $${terms.map((t, i) => `${k}^{${i}}`).join(" + ")}$.`, `$${terms.join(" + ")} = ${total}$.`],
        };
      }
      if (tier === 2) {
        const r = rng.next();
        const word = rng.shuffle("abcdefgh".split("")).slice(0, rng.int(4, 8)).join("");
        const n = word.length;
        if (r < 0.4) {
          return {
            prompt: `How many different non-empty substrings (unbroken pieces) does ${word} have? All its letters are different.`,
            answer: F((n * (n + 1)) / 2), params: { form: "substrings", word },
            solution: [`A substring is fixed by where it starts and where it ends. With ${n} letters, pick a start $i$ and an end $j \\ge i$.`, `$\\binom{${n}}{2} + ${n} = \\frac{${n} \\cdot ${n + 1}}{2} = ${(n * (n + 1)) / 2}$.`],
          };
        }
        if (r < 0.6) {
          return {
            prompt: `How many prefixes does ${word} have, counting the empty string and ${word} itself?`,
            answer: F(n + 1), params: { form: "prefixes", word },
            solution: ["A prefix is fixed by its length.", `Lengths 0 to ${n}: ${n + 1} prefixes.`],
          };
        }
        const len = rng.int(4, 9), [a, b] = rng.pick([["0", "1"], ["1", "0"], ["1", "1"], ["0", "0"]]);
        return {
          prompt: `How many binary strings of length ${len} start with ${a} and end with ${b}?`,
          answer: F(2 ** (len - 2)), params: { form: "ends", len, a, b },
          solution: ["The first and last symbols are fixed; the middle ones are free.", `$2^{${len - 2}} = ${2 ** (len - 2)}$.`],
        };
      }
      if (rng.next() < 0.6) {
        // Joining two small languages, where some pairs glue into the same string.
        const pool = ["a", "b", "ab", "ba", "aa", "bb", "aab", "abb", "bab"];
        let L1, L2, joined;
        do {
          L1 = rng.shuffle(pool).slice(0, rng.int(2, 3)).sort((x, y) => x.length - y.length || x.localeCompare(y));
          L2 = rng.shuffle(pool).slice(0, rng.int(2, 3)).sort((x, y) => x.length - y.length || x.localeCompare(y));
          joined = new Set(L1.flatMap((x) => L2.map((y) => x + y)));
        } while (joined.size === L1.length * L2.length && rng.next() < 0.7);
        const set = (L) => `\\{\\texttt{${L.join("}, \\texttt{")}}\\}`;
        return {
          prompt: `$L_1 = ${set(L1)}$ and $L_2 = ${set(L2)}$. How many different strings are in $L_1 L_2$ (a string of $L_1$ followed by a string of $L_2$)?`,
          answer: F(joined.size), params: { form: "concat", L1, L2 },
          solution: [`There are $${L1.length} \\times ${L2.length} = ${L1.length * L2.length}$ pairs, but some may glue into the same string.`, `Distinct results: ${[...joined].sort().join(", ")}. That's ${joined.size}.`],
        };
      }
      const word = rng.pick(["aaa", "aab", "abab", "abba", "aaba", "abaa", "banana", "aaaa", "abcab", "papa", "mama", "anna", "abaab"]);
      const subs = new Set();
      for (let i = 0; i < word.length; i++) for (let j = i + 1; j <= word.length; j++) subs.add(word.slice(i, j));
      return {
        prompt: `How many different non-empty substrings (unbroken pieces) does ${word} have? Count repeats once.`,
        answer: F(subs.size), params: { form: "distinctSubs", word },
        solution: ["List them by length, skipping any you've already seen.", `${range(word.length).map((l) => [...subs].filter((x) => x.length === l + 1).length).map((c, l) => `length ${l + 1}: ${c}`).join(", ")}. Total ${subs.size}.`],
      };
    },
  },

  {
    id: "fa.run",
    topic: "automata",
    name: "Running a DFA",
    kind: "choice",
    primer: {
      title: "Running a DFA",
      problem: "Start in $q_0$ and read 101. Which state does this DFA end in? (→ marks the start state, * the accepting ones.)",
      display: dfaTex({ delta: [[0, 1], [2, 1], [0, 1]], start: 0, accept: [2] }),
      steps: [
        "A DFA (deterministic finite automaton) is in exactly one state at a time. The table says where each symbol sends each state: row $q_0$, column 1 says $q_1$.",
        "Read 101 one symbol at a time: $q_0 \\xrightarrow{1} q_1 \\xrightarrow{0} q_2 \\xrightarrow{1} q_1$.",
        "It ends in $q_1$, which isn't accepting, so 101 is rejected. This machine accepts exactly the strings that end in 10.",
      ],
      answer: "q₁",
    },
    gen(rng, tier) {
      const d = randomDfa(rng, 4);
      const key = " (→ marks the start state, * the accepting ones.)";
      if (tier === 3 && rng.next() < 0.5) {
        const len = rng.int(4, 5), pool = rng.shuffle(allStrings(len));
        const yes = pool.filter((s) => d.accept.includes(runDfa(d, s))), no = pool.filter((s) => !d.accept.includes(runDfa(d, s)));
        if (yes.length && no.length >= 3) {
          const options = rng.shuffle([yes[0], ...no.slice(0, 3)]);
          return {
            prompt: `Which string does this DFA accept?${key}`,
            display: dfaTex(d), choices: options, correct: options.indexOf(yes[0]), choiceStyle: "seq",
            params: { form: "accepts", d, options },
            solution: ["Trace each string from $q_0$ and check whether it stops in a * state.", `${yes[0]}: $${trace(d, yes[0]).map(qTex).join(" \\to ")}$, which accepts.`],
          };
        }
      }
      const len = tier === 1 ? 3 : tier === 2 ? 5 : rng.int(6, 7);
      const s = bin(rng.int(0, 2 ** len - 1), len), end = runDfa(d, s);
      const options = range(4).map((q) => `$${qTex(q)}$`);
      return {
        prompt: `Start in $q_0$ and read ${s}. Which state does the DFA end in?${tier === 1 ? key : ""}`,
        display: dfaTex(d), choices: options, correct: end,
        params: { form: "end", d, s },
        solution: ["Follow the table one symbol at a time: the row is the current state, the column is the symbol.", `$${trace(d, s).map(qTex).join(" \\to ")}$.`],
      };
    },
  },

  {
    id: "fa.count",
    topic: "automata",
    name: "Counting accepted strings",
    kind: "numeric",
    primer: {
      title: "Counting accepted strings",
      problem: "How many binary strings of length 3 does this DFA accept?",
      display: dfaTex({ delta: [[0, 1], [1, 0]], start: 0, accept: [0] }),
      steps: [
        "Don't list all 8 strings. Track how many strings of each length end in each state, starting from 1 string (the empty one) in $q_0$.",
        "Each step, every state sends its count along both of its arrows. Length 1: $q_0$ 1, $q_1$ 1. Length 2: $q_0$ 2, $q_1$ 2. Length 3: $q_0$ 4, $q_1$ 4.",
        "Add the counts of the accepting states: $q_0$ has 4. That's dynamic programming over the states. This machine accepts strings with an even number of 1s.",
      ],
      answer: "4",
    },
    gen(rng, tier) {
      const k = tier === 1 ? 2 : tier === 2 ? 3 : rng.int(3, 4), n = tier === 1 ? rng.int(3, 4) : tier === 2 ? rng.int(4, 5) : 5;
      const d = randomDfa(rng, k), history = countByState(d, n);
      const total = d.accept.reduce((s, q) => s + history[n][q], 0);
      return {
        prompt: `How many binary strings of length ${n} does this DFA accept? (→ marks the start state, * the accepting ones.)`,
        display: dfaTex(d), answer: F(total), params: { d, n },
        solution: [`Counts per state, length 0 to ${n}: ${history.map((c, i) => `${i}: (${c.join(", ")})`).join(" · ")}.`, `Accepting ${d.accept.map(qTex).map((t) => `$${t}$`).join(" and ")}: ${d.accept.map((q) => history[n][q]).join(" + ")} = ${total}.`],
      };
    },
  },

  {
    id: "fa.regex",
    topic: "automata",
    name: "Regular expressions",
    kind: "choice",
    primer: {
      title: "Regular expressions",
      problem: "Which of aba, abab, ba and aab does this regular expression match in full?",
      code: "(ab)*a",
      steps: [
        "Read the pattern piece by piece. (ab)* means ab repeated any number of times, including zero: the empty string, ab, abab, …",
        "Then a single a. So it matches a, aba, ababa, …: alternating, starting and ending with a.",
        "aba fits (ab, then a). abab ends in b, ba starts with b, and aab has two a's in a row. Also: | means or, + means one or more, ? means optional.",
      ],
      answer: "aba",
    },
    gen(rng, tier) {
      if (tier === 3) {
        const t = rng.pick(DESCRIBED);
        const options = rng.shuffle([t.right, ...t.wrong]);
        return {
          prompt: `Which regular expression matches exactly the binary strings that ${t.text}?`,
          choices: options, correct: options.indexOf(t.right), choiceStyle: "code",
          params: { form: "describe", lang: t.text, options },
          solution: [t.why, `Answer: ${t.right}`],
        };
      }
      const src = rng.pick(REGEX[tier]), re = parseRegex(src);
      const abc = [...new Set(src.replace(/[^a-z]/g, ""))];
      const not = tier === 2 && rng.next() < 0.4;
      const yes = new Set(), no = new Set();
      for (let tries = 0; tries < 400 && (yes.size < 3 || no.size < 3); tries++) {
        const s = sample(rng, re);
        if (s.length < 1 || s.length > 7) continue;
        yes.add(s);
        // Near misses: change, drop or add one letter.
        const i = rng.int(0, s.length - 1), c = rng.pick(abc);
        for (const m of [s.slice(0, i) + c + s.slice(i + 1), s.slice(0, i) + s.slice(i + 1), s.slice(0, i) + c + s.slice(i)]) {
          if (m.length >= 1 && !matches(re, m)) no.add(m);
        }
      }
      const pickYes = rng.shuffle([...yes]), pickNo = rng.shuffle([...no]);
      const odd = not ? pickNo[0] : pickYes[0];
      const options = rng.shuffle(not ? [odd, ...pickYes.slice(0, 3)] : [odd, ...pickNo.slice(0, 3)]);
      return {
        prompt: not ? "Which string does this regular expression NOT match in full?" : "Which string does this regular expression match in full?",
        code: src, choices: options, correct: options.indexOf(odd), choiceStyle: "seq",
        params: { form: not ? "not" : "match", src, options },
        solution: ["Read it piece by piece: * repeats the piece before it any number of times (even zero), + one or more times, ? zero or one time, and | picks one side.", not ? `${odd} can't be built from ${src}; the other three can.` : `Only ${odd} can be built from ${src}.`],
      };
    },
  },

  {
    id: "fa.states",
    topic: "automata",
    name: "Designing DFAs",
    kind: "numeric",
    primer: {
      title: "Designing DFAs",
      problem: "What is the fewest states a DFA needs to accept exactly the binary strings that end in 01?",
      steps: [
        "Each state stands for what the machine must remember. Here: how much of 01 the input has just ended with.",
        "Three situations: no progress ($q_0$), just read a 0 ($q_1$), just read 01 ($q_2$, accepting). From $q_2$, a 0 goes back to $q_1$ and a 1 to $q_0$.",
        "None can merge: after $q_0$ or $q_1$, reading 1 rejects one and accepts the other. So 3 states. Two inputs need different states exactly when some ending accepts one and rejects the other.",
      ],
      answer: "3",
    },
    gen(rng, tier) {
      const word = (lo, hi) => { const n = rng.int(lo, hi); return bin(rng.int(0, 2 ** n - 1), n); };
      let form, arg;
      if (tier === 1) { form = rng.pick(["count1mod", "count0mod", "lenmod", "atleast", "atleast0"]); arg = form.startsWith("atleast") ? rng.int(1, 4) : rng.int(2, 5); }
      else if (tier === 2) {
        form = rng.pick(["endswith", "contains", "exactly", "atmost", "evenEven"]);
        arg = form === "endswith" || form === "contains" ? word(2, 4) : rng.int(1, 3);
      } else {
        form = rng.pick(["startswith", "endswith", "contains", "divisible", "divisible"]);
        arg = form === "divisible" ? rng.pick([3, 5, 7, 2, 4, 8]) : word(3, 5);
      }
      const [text, states, why] = DESIGN[form](arg);
      return {
        prompt: `What is the fewest states a DFA needs to accept exactly the binary strings that${text[0] === "," ? "" : " "}${text}? Every state needs a move on both 0 and 1, so count a dead state if you need one.`,
        answer: F(states), params: { form, arg },
        solution: [why, `So ${states} states.`],
      };
    },
  },
];
