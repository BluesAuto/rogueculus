// Independent brute-force checks for every skill. Each takes a problem's
// `params` and recomputes the answer by enumerating outcomes, never by reusing
// the formula in the generator. If a generator's formula is wrong, these disagree.

import { F, Frac } from "../js/frac.js";

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const parseF = (s) => { const [n, d] = s.split("/"); return new Frac(BigInt(n), BigInt(d ?? 1)); };

function countSequences(n, k, distinct) {
  let count = 0;
  const used = new Array(n).fill(false);
  const rec = (depth) => {
    if (depth === k) { count++; return; }
    for (let i = 0; i < n; i++) {
      if (distinct && used[i]) continue;
      used[i] = true; rec(depth + 1); used[i] = false;
    }
  };
  rec(0);
  return count;
}

function permutationsOf(str) {
  if (str.length <= 1) return [str];
  const out = [];
  for (let i = 0; i < str.length; i++) {
    for (const rest of permutationsOf(str.slice(0, i) + str.slice(i + 1))) out.push(str[i] + rest);
  }
  return out;
}

const dice2 = () => range(1, 6).flatMap((a) => range(1, 6).map((b) => [a, b]));
const ratio = (fav, total) => new Frac(fav, total);

export const verifiers = {
  "c.range": (p) => {
    if (p.form === "range") return F(range(p.a, p.b).length);
    if (p.form === "multiples") return F(range(p.lo, p.hi).filter((x) => x % p.k === 0).length);
    return F(range(0, p.len).filter((x) => x % p.s === 0).length);
  },
  "c.product": (p) => {
    let count = 0;
    const rec = (i) => { if (i === p.factors.length) { count++; return; } for (let j = 0; j < p.factors[i]; j++) rec(i + 1); };
    rec(0);
    return F(count);
  },
  "c.repeat": (p) => F(countSequences(p.n, p.k, false)),
  "c.perm": (p) => F(countSequences(p.n, p.k, true)),
  "c.comb": (p) => {
    let count = 0;
    for (let m = 0; m < 1 << p.n; m++) {
      let bits = 0;
      for (let x = m; x; x >>= 1) bits += x & 1;
      if (bits === p.k) count++;
    }
    return F(count);
  },
  "c.anagram": (p) => F(new Set(permutationsOf(p.word)).size),
  "p.basic": (p) => {
    if (p.form === "bag") return ratio(p.r, p.r + p.b);
    if (p.form === "card") {
      const deck = range(1, 13).flatMap((rank) => ["S", "H", "D", "C"].map((suit) => ({ rank, suit })));
      const red = (c) => c.suit === "H" || c.suit === "D", face = (c) => c.rank >= 11;
      const test = {
        heart: (c) => c.suit === "H", face, ace: (c) => c.rank === 1, red, redface: (c) => red(c) && face(c),
        number: (c) => c.rank >= 2 && c.rank <= 10, spadeace: (c) => c.suit === "S" || c.rank === 1,
        blackking: (c) => !red(c) && c.rank === 13, low: (c) => c.rank >= 2 && c.rank <= 4, notheart: (c) => c.suit !== "H",
      }[p.key];
      return ratio(deck.filter(test).length, 52);
    }
    if (p.form === "diff-eq") return ratio(dice2().filter(([a, b]) => Math.abs(a - b) === p.d).length, 36);
    if (p.form === "max-le") return ratio(dice2().filter(([a, b]) => Math.max(a, b) <= p.m).length, 36);
    if (p.form === "sum-le") return ratio(dice2().filter(([a, b]) => a + b <= p.s).length, 36);
    if (p.form === "die-gt") return ratio(range(1, 6).filter((x) => x > p.k).length, 6);
    const all = dice2();
    if (p.form === "sum-eq") return ratio(all.filter(([a, b]) => a + b === p.s).length, 36);
    return ratio(all.filter(([a, b]) => a + b >= p.s).length, 36);
  },
  "p.coins": (p) => {
    let fav = 0;
    for (let m = 0; m < 1 << p.n; m++) {
      let heads = 0;
      for (let x = m; x; x >>= 1) heads += x & 1;
      if (p.atLeast ? heads >= p.k : heads === p.k) fav++;
    }
    return ratio(fav, 1 << p.n);
  },
  "p.complement": (p) => {
    if (p.form === "coins") return ratio((1 << p.n) - 1, 1 << p.n);
    let outcomes = [[]];
    for (let i = 0; i < p.n; i++) outcomes = outcomes.flatMap((o) => range(1, p.sides ?? 6).map((d) => [...o, d]));
    return ratio(outcomes.filter((o) => o.includes(p.face)).length, outcomes.length);
  },
  "p.indep": (p) => {
    if (p.form === "dice-pair") return ratio(dice2().filter(([x, y]) => x <= p.a && y >= p.b).length, 36);
    if (p.form === "coin-die") {
      let fav = 0;
      for (const coin of ["H", "T"]) for (const d of range(1, 6)) if (coin === "H" && d <= p.k) fav++;
      return ratio(fav, 12);
    }
    const a = parseF(p.a), b = parseF(p.b);
    const da = Number(a.d), db = Number(b.d), na = Number(a.n), nb = Number(b.n);
    let fav = 0;
    for (let i = 0; i < da; i++) for (let j = 0; j < db; j++) {
      const A = i < na, B = j < nb;
      if (p.form === "union" ? A || B : A && B) fav++;
    }
    return ratio(fav, da * db);
  },
  "p.draw": (p) => {
    const bag = [...Array(p.r).fill("R"), ...Array(p.b).fill("B")];
    let fav = 0, total = 0;
    for (let i = 0; i < bag.length; i++) for (let j = 0; j < bag.length; j++) {
      if (i === j) continue;
      total++;
      if (p.form === "both" ? bag[i] === "R" && bag[j] === "R" : bag[i] !== bag[j]) fav++;
    }
    return ratio(fav, total);
  },
  "p.expect": (p) => {
    if (p.form === "die") return range(1, p.n).reduce((s, x) => s.add(F(x)), F(0)).div(F(p.n));
    if (p.form === "values") return p.values.reduce((s, x) => s.add(F(x)), F(0)).div(F(p.values.length));
    const pr = parseF(p.p);
    if (p.form === "game") {
      // Spin a wheel with den slots, num of them winning.
      const den = Number(pr.d), num = Number(pr.n);
      let total = F(0);
      for (let i = 0; i < den; i++) total = total.add(F(i < num ? p.w : -p.l));
      return total.div(F(den));
    }
    // Enumerate all 2^n success/failure sequences with their probabilities.
    let e = F(0);
    for (let m = 0; m < 1 << p.n; m++) {
      let prob = F(1), k = 0;
      for (let i = 0; i < p.n; i++) {
        if (m & (1 << i)) { prob = prob.mul(pr); k++; } else prob = prob.mul(F(1).sub(pr));
      }
      e = e.add(prob.mul(F(k)));
    }
    return e;
  },
  "p.cond": (p) => {
    if (p.form === "die-facts") {
      const holds = (key, x) => ({ even: x % 2 === 0, odd: x % 2 === 1, prime: x === 2 || x === 3 || x === 5 })[key]
        ?? (key.startsWith("gt") ? x > Number(key.slice(2)) : x <= Number(key.slice(2)));
      const B = range(1, 6).filter((x) => holds(p.given, x));
      return ratio(B.filter((x) => holds(p.want, x)).length, B.length);
    }
    if (p.form === "given-sum") {
      const B = dice2().filter(([a, b]) => a + b === p.s);
      return ratio(B.filter(([a, b]) => a === p.face || b === p.face).length, B.length);
    }
    if (p.form === "ge-double") {
      const B = dice2().filter(([a, b]) => a + b >= p.s);
      return ratio(B.filter(([a, b]) => a === b).length, B.length);
    }
    if (p.form === "die") {
      const B = range(1, 6).filter((x) => (p.parity === "even" ? x % 2 === 0 : x % 2 === 1));
      return ratio(B.filter((x) => x > p.k).length, B.length);
    }
    const all = dice2();
    if (p.form === "first") {
      const B = all.filter(([a]) => a === p.first);
      return ratio(B.filter(([a, b]) => a + b >= p.s).length, B.length);
    }
    const B = all.filter(([a, b]) => a === p.face || b === p.face);
    return ratio(B.filter(([a, b]) => a === p.face && b === p.face).length, B.length);
  },
};

// ---------- Sets & logic ----------
import { parseFormula } from "../js/skills/logic.js";

// A separate evaluator from the game's: truth tables as lookup arrays.
const TABLE = { and: [[0, 0], [0, 1]], or: [[0, 1], [1, 1]], imp: [[1, 1], [0, 1]], iff: [[1, 0], [0, 1]] };
function truth(f, env) {
  if (f.op === "var") return env[f.v] ? 1 : 0;
  if (f.op === "not") return 1 - truth(f.a, env);
  return TABLE[f.op][truth(f.a, env)][truth(f.b, env)];
}
function assignments(vars) {
  return Array.from({ length: 2 ** vars.length }, (_, m) => Object.fromEntries(vars.map((v, i) => [v, (m >> i) & 1])));
}
const equivalent = (f, g, vars) => assignments(vars).every((env) => truth(f, env) === truth(g, env));
const onlyIndex = (flags, label) => {
  const hits = flags.map((x, i) => (x ? i : -1)).filter((i) => i >= 0);
  if (hits.length !== 1) throw new Error(`${label}: expected exactly one correct option, found ${hits.length}`);
  return hits[0];
};

// Quantified statements over the domain {0, 1}, checked for every predicate.
function quantHolds(st, P) {
  const rec = (i, vals) => {
    if (i === st.qs.length) { const v = P(vals); return st.neg ? !v : v; }
    const results = [0, 1].map((x) => rec(i + 1, [...vals, x]));
    return st.qs[i] === "A" ? results.every(Boolean) : results.some(Boolean);
  };
  return rec(0, []);
}

Object.assign(verifiers, {
  "s.card": (p) => {
    if (p.form === "list") {
      const A = new Set(p.A), B = new Set(p.B), U = new Set([...p.A, ...p.B]);
      const count = { cup: U.size, cap: [...A].filter((x) => B.has(x)).length, minus: [...A].filter((x) => !B.has(x)).length, sym: [...U].filter((x) => A.has(x) !== B.has(x)).length }[p.op];
      return F(count);
    }
    // Build real sets of people from the Venn region sizes.
    const sets = { A: new Set(), B: new Set(), C: new Set() };
    let id = 0, everyone = 0;
    for (const [region, size] of Object.entries(p.r)) {
      for (let k = 0; k < size; k++) {
        id++; everyone++;
        for (const s of region === "none" ? [] : region.toUpperCase()) sets[s].add(id);
      }
    }
    const union = new Set([...sets.A, ...sets.B, ...sets.C]).size;
    return F(p.form === "venn2" ? everyone - union : union);
  },
  "s.power": (p) => {
    if (p.form === "product") { let c = 0; for (let i = 0; i < p.m; i++) for (let j = 0; j < p.n; j++) c++; return F(c); }
    const n = p.form === "powerproduct" ? p.m * p.n : p.n;
    let c = 0;
    for (let mask = 0; mask < 1 << n; mask++) {
      const has1 = (mask & 1) !== 0, has2 = (mask & 2) !== 0;
      if (p.form === "rule" && !({ both: has1 && has2, neither: !has1 && !has2, either: has1 || has2 })[p.rule]) continue;
      if (p.form === "contains" && !(mask & 1)) continue;
      if (p.form === "contains" && p.fixedOut && mask & 2) continue;
      c++;
    }
    return F(c);
  },
  "l.truth": (p) => F(assignments(p.vars).filter((env) => truth(p.formula, env)).length),
  "l.equiv": (p) => {
    const base = parseFormula(p.base);
    const vars = /r/.test(p.base + p.options.join("")) ? ["p", "q", "r"] : ["p", "q"];
    return onlyIndex(p.options.map((o) => equivalent(base, parseFormula(o), vars)), "l.equiv");
  },
  "l.negate": (p) => {
    const cells = p.orig.qs.length === 1 ? 2 : 4;
    const preds = Array.from({ length: 2 ** cells }, (_, m) => (vals) => Boolean((m >> (vals.length === 1 ? vals[0] : vals[0] * 2 + vals[1])) & 1));
    return onlyIndex(p.options.map((o) => preds.every((P) => quantHolds(o, P) === !quantHolds(p.orig, P))), "l.negate");
  },
});

// ---------- Big-O ----------

// Literal simulations of each loop pattern: count how often work() runs.
const SIM = {
  single: (n) => { let c = 0; for (let i = 0; i < n; i++) c++; return c; },
  step: (n, k) => { let c = 0; for (let i = 0; i < n; i += k) c++; return c; },
  seq: (n) => { let c = 0; for (let i = 0; i < n; i++) c++; for (let j = 0; j < n; j++) c++; return c; },
  constant: () => { let c = 0; for (let i = 0; i < 100; i++) c++; return c; },
  nested: (n) => { let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) c++; return c; },
  triangle: (n) => { let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) c++; return c; },
  triangle2: (n) => { let c = 0; for (let i = 0; i < n; i++) for (let j = i; j < n; j++) c++; return c; },
  doubling: (n) => { let c = 0; for (let i = 1; i < n; i *= 2) c++; return c; },
  halving: (n) => { let c = 0; for (let m = n; m > 1; m = Math.floor(m / 2)) c++; return c; },
  nestedlog: (n) => { let c = 0; for (let i = 0; i < n; i++) for (let j = 1; j < n; j *= 2) c++; return c; },
  triple: (n) => { let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) c++; return c; },
  fib: (n) => { let c = 0; const f = (m) => { c++; return m < 2 ? m : f(m - 1) + f(m - 2); }; f(n); return c; },
};

// Classify a growth function by measuring it, not by reading its formula.
export function classify(f) {
  if (f(30) / f(20) > 50) return "exp"; // polynomials grow at most ~3.4x here
  const r = f(256) / f(64);
  const expected = { "1": 1, log: 8 / 6, n: 4, nlog: 4 * (8 / 6), n158: 4 ** Math.log2(3), n2: 16, n3: 64 };
  let best = null, dist = Infinity;
  for (const [cls, e] of Object.entries(expected)) {
    const d = Math.abs(Math.log(r) - Math.log(e));
    if (d < dist) { dist = d; best = cls; }
  }
  return best;
}

function recurrence(tex) {
  const memo = new Map();
  const rules = {
    "T(n) = T(n/2) + 1": (T, n) => T(Math.floor(n / 2)) + 1,
    "T(n) = T(n-1) + 1": (T, n) => T(n - 1) + 1,
    "T(n) = 2T(n/2) + n": (T, n) => 2 * T(Math.floor(n / 2)) + n,
    "T(n) = T(n-1) + n": (T, n) => T(n - 1) + n,
    "T(n) = 2T(n-1) + 1": (T, n) => 2 * T(n - 1) + 1,
    "T(n) = T(n/2) + n": (T, n) => T(Math.floor(n / 2)) + n,
    "T(n) = 2T(n/2) + 1": (T, n) => 2 * T(Math.floor(n / 2)) + 1,
    "T(n) = 4T(n/2) + n": (T, n) => 4 * T(Math.floor(n / 2)) + n,
    "T(n) = 2T(n/2) + n^2": (T, n) => 2 * T(Math.floor(n / 2)) + n * n,
    "T(n) = 8T(n/2) + n^2": (T, n) => 8 * T(Math.floor(n / 2)) + n * n,
    "T(n) = 3T(n/2) + n": (T, n) => 3 * T(Math.floor(n / 2)) + n,
  };
  const rule = rules[tex];
  if (!rule) throw new Error(`no verifier for ${tex}`);
  const T = (n) => {
    if (n <= 1) return 1;
    if (!memo.has(n)) memo.set(n, rule(T, n));
    return memo.get(n);
  };
  return T;
}

const LN = Math.log;
const BIG = 1e200, LNBIG = LN(BIG), LOG2BIG = LNBIG / LN(2);
// ln f(n) at n = 1e200, computed independently of the game's ranking.
const LNF = {
  c7: LN(7), log: LN(LOG2BIG), log3: LN(3 * LOG2BIG), sqrt: 0.5 * LNBIG, n: LNBIG, "100n": LN(100) + LNBIG,
  nlog: LNBIG + LN(LOG2BIG), n15: 1.5 * LNBIG, n2: 2 * LNBIG, "5n2": LN(5) + 2 * LNBIG, n3: 3 * LNBIG,
  "2n": BIG * LN(2), "2n1": (BIG + 1) * LN(2), fact: BIG * LNBIG - BIG,
};

Object.assign(verifiers, {
  "b.log": (p) => {
    if (p.form === "log") { let k = 0; for (let m = p.n; m > 1; m /= p.base ?? 2) k++; return F(k); }
    if (p.form === "bits") return F(p.n.toString(2).length);
    let worst = 0;
    for (let target = 0; target < p.n; target++) {
      let lo = 0, hi = p.n - 1, probes = 0;
      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        probes++;
        if (mid === target) break;
        if (mid < target) lo = mid + 1; else hi = mid - 1;
      }
      worst = Math.max(worst, probes);
    }
    return F(worst);
  },
  "b.ops": (p) => F(SIM[p.pattern](p.n, p.k)),
  "b.loops": (p) => onlyIndex(p.options.map((c) => c === classify((n) => SIM[p.pattern](n, 2))), "b.loops"),
  "b.master": (p) => {
    const cls = classify(recurrence(p.tex));
    return onlyIndex(p.options.map((c) => c === cls), "b.master");
  },
  "b.compare": (p) => {
    const vals = p.ids.map((id) => LNF[id]);
    const target = p.fastest ? Math.max(...vals) : Math.min(...vals);
    return onlyIndex(vals.map((v) => v === target), "b.compare");
  },
});

// ---------- Linear algebra ----------

function detLeibniz(M) {
  const n = M.length;
  const perms = (arr) => (arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p])));
  let total = 0;
  for (const p of perms([...Array(n).keys()])) {
    let inversions = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (p[i] > p[j]) inversions++;
    let prod = 1;
    for (let i = 0; i < n; i++) prod *= M[i][p[i]];
    total += (inversions % 2 ? -1 : 1) * prod;
  }
  return total;
}

Object.assign(verifiers, {
  "la.vec": (p) => {
    if (p.form === "norm") {
      const sq = p.v.reduce((s, x) => s + x * x, 0);
      let r = 0;
      while (r * r < sq) r++;
      if (r * r !== sq) throw new Error("not a perfect square");
      return F(r);
    }
    const w = [];
    for (let j = 0; j < p.u.length; j++) w.push(p.u[j] * p.a + p.v[j] * p.b);
    return F(w[p.i]);
  },
  "la.dot": (p) => {
    if (p.form === "orth") {
      // Search the rationals k = num/den with small denominators for a zero dot product.
      for (let den = 1; den <= 4; den++) for (let num = -40; num <= 40; num++) {
        if (p.a * p.c * den + num * p.d === 0) return new Frac(num, den);
      }
      throw new Error("no k found");
    }
    let s = 0;
    for (let j = 0; j < p.u.length; j++) s += p.u[j] * p.v[j];
    return F(s);
  },
  "la.matvec": (p) => {
    const out = p.A.map((row) => row.reduce((s, a, j) => s + a * p.x[j], 0));
    return F(out[p.i]);
  },
  "la.matmul": (p) => {
    const C = p.A.map((row) => p.B[0].map((_, j) => row.reduce((s, a, k) => s + a * p.B[k][j], 0)));
    return F(C[p.i][p.j]);
  },
  "la.det": (p) => F(detLeibniz(p.M)),
  "la.eigen": (p) => {
    const roots = [];
    for (let l = -60; l <= 60; l++) {
      const shifted = p.M.map((row, i) => row.map((x, j) => (i === j ? x - l : x)));
      if (detLeibniz(shifted) === 0) roots.push(l);
    }
    if (!roots.length) throw new Error("no integer eigenvalue");
    return F(Math.max(...roots));
  },
});

// ---------- Foundations ----------
import { evaluateExpression } from "../js/frac.js";

function solveRational(pred, maxDen = 12, maxNum = 400) {
  const hits = [];
  for (let den = 1; den <= maxDen; den++) for (let num = -maxNum; num <= maxNum; num++) {
    const x = new Frac(num, den);
    if (pred(x) && !hits.some((h) => h.eq(x))) hits.push(x);
  }
  if (hits.length !== 1) throw new Error(`expected one solution, found ${hits.length}`);
  return hits[0];
}

Object.assign(verifiers, {
  "f.order": (p) => evaluateExpression(p.ascii),
  "f.frac": (p) => evaluateExpression(p.ascii),
  "f.exp": (p) => {
    const two = F(2);
    const pw = (b, k) => (k >= 0 ? b.pow(k) : F(1).div(b.pow(-k)));
    if (p.form === "neg") return F(1).div(F(p.x).pow(p.k));
    if (p.form === "frac") {
      const target = p.x ** (p.p / p.q);
      return solveRational((r) => Math.abs(r.toNumber() - target) < 1e-9, 200, 200);
    }
    const lhs = { mul: () => pw(two, p.a).mul(pw(two, p.b)), pow: () => pw(pw(two, p.a), p.b), div: () => pw(two, p.a).div(pw(two, p.b)) }[p.form]();
    for (let k = -30; k <= 100; k++) if (pw(two, k).eq(lhs)) return F(k);
    throw new Error("no k");
  },
  "f.linear": (p) => {
    const d = typeof p.d === "number" ? F(p.d) : evaluateExpression(p.d);
    return solveRational((x) => F(p.a).mul(x).add(F(p.b)).eq(F(p.c).mul(x).add(d)));
  },
  "f.percent": (p) => {
    if (p.form === "of") return F(p.n).mul(new Frac(p.p, 100));
    if (p.form === "up") return F(p.n).add(F(p.n).mul(new Frac(p.p, 100)));
    if (p.form === "down") return F(p.n).sub(F(p.n).mul(new Frac(p.p, 100)));
    if (p.form === "reverse") { for (let x = 1; x <= 10000; x++) if (F(x).sub(F(x).mul(new Frac(p.p, 100))).eq(F(p.sale))) return F(x); }
    if (p.form === "change") { for (let q = 1; q <= 300; q++) if (F(p.a).add(F(p.a).mul(new Frac(q, 100))).eq(F(p.b))) return F(q); }
    throw new Error("no answer");
  },
  "f.base": (p) => {
    if (p.form === "bin2dec") return F([...p.bin].reduce((acc, d) => acc * 2 + Number(d), 0));
    if (p.form === "hex2dec") return F(parseInt(p.hex, 16));
    if (p.form === "dec2bin") {
      let n = p.n, digits = "";
      while (n > 0) { digits = (n % 2) + digits; n = Math.floor(n / 2); }
      return F(BigInt(digits));
    }
    if (p.form === "max") { let m = 0; for (let i = 0; i < (p.signed ? p.k - 1 : p.k); i++) m = m * 2 + 1; return F(m); }
    // two's complement: the top bit is worth -128
    return F([...p.bits].reduce((acc, d, i) => acc + Number(d) * (i === 0 ? -128 : 2 ** (7 - i)), 0));
  },
  "f.sum": (p) => {
    let s = 0;
    for (let i = 0; i < p.n; i++) s += p.form === "arith" ? p.a + i * p.d : p.a * p.r ** i;
    return F(s);
  },
});

// ---------- Number theory ----------
// Remainders by repeated subtraction/addition, gcd by checking every divisor,
// powers with BigInt, inverses by trying every candidate.
function remainder(a, m) {
  while (a < 0) a += m;
  while (a >= m) a -= m;
  return a;
}
const divisorsOf = (n) => range(1, n).filter((d) => n % d === 0);
const isPrime = (n) => n >= 2 && divisorsOf(n).length === 2;

Object.assign(verifiers, {
  "n.mod": (p) => {
    if (p.form === "clock") { let h = p.start; for (let i = 0; i < p.h; i++) h = h === 23 ? 0 : h + 1; return F(h); }
    if (p.form === "op") return F(remainder(p.op === "add" ? p.a + p.b : p.a * p.b, p.m));
    return F(remainder(p.a, p.m));
  },
  "n.gcd": (p) => {
    if (p.form === "lcm") { for (let x = Math.max(p.a, p.b); ; x++) if (x % p.a === 0 && x % p.b === 0) return F(x); }
    return F(Math.max(...divisorsOf(p.a).filter((d) => p.b % d === 0)));
  },
  "n.divisors": (p) => {
    if (p.form === "spf") return F(divisorsOf(p.n).find(isPrime));
    if (p.form === "pi") return F(range(1, p.n).filter(isPrime).length);
    return F(divisorsOf(p.n).length);
  },
  "n.powmod": (p) => F(BigInt(p.a) ** BigInt(p.k) % BigInt(p.m)),
  "n.inverse": (p) => {
    const hits = range(0, p.m - 1).filter((x) => remainder(p.a * x, p.m) === 1);
    if (hits.length !== 1) throw new Error(`n.inverse: ${hits.length} inverses`);
    return F(hits[0]);
  },
});

// ---------- Graphs ----------
// Counting by enumeration, paths by trying every simple path, and BFS/DFS
// orders by the "sort neighbors by their position in the answer, rerun, compare"
// test, which accepts any valid tie-breaking.
const adjMatrix = (g) => {
  const M = range(0, g.n - 1).map(() => new Array(g.n).fill(0));
  for (const [a, b] of g.edges) { M[a][b] = 1; if (!g.directed) M[b][a] = 1; }
  return M;
};
function unionFindCycles(n, edges) {
  const parent = range(0, n - 1);
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  let extra = 0;
  for (const [a, b] of edges) { const ra = find(a), rb = find(b); if (ra === rb) extra++; else parent[ra] = rb; }
  return extra;
}
function havelHakimiEdges(degs) {
  const d = degs.map((x, i) => [x, i]);
  let edges = 0;
  for (;;) {
    d.sort((x, y) => y[0] - x[0]);
    if (d[0][0] === 0) return edges;
    const [k] = d[0];
    d[0][0] = 0;
    for (let i = 1; i <= k; i++) { if (i >= d.length || d[i][0] === 0) throw new Error("not graphical"); d[i][0]--; edges++; }
  }
}
function replay(g, order, algo) {
  const pos = Object.fromEntries(order.map((v, i) => [v, i]));
  const M = adjMatrix(g);
  const nb = (u) => range(0, g.n - 1).filter((w) => M[u][w]).sort((x, y) => pos[x] - pos[y]);
  const seen = new Set([order[0]]), out = [order[0]];
  if (algo === "bfs") {
    for (let i = 0; i < out.length; i++) for (const w of nb(out[i])) if (!seen.has(w)) { seen.add(w); out.push(w); }
  } else {
    const go = (u) => { for (const w of nb(u)) if (!seen.has(w)) { seen.add(w); out.push(w); go(w); } };
    go(order[0]);
  }
  return out.join(",") === order.join(",");
}

Object.assign(verifiers, {
  "g.count": (p) => {
    const pairs = (n) => range(0, n - 1).flatMap((a) => range(0, n - 1).map((b) => [a, b])).filter(([a, b]) => a !== b);
    if (p.form === "complete") return F(pairs(p.n).filter(([a, b]) => a < b).length);
    if (p.form === "directed") return F(pairs(p.n).length);
    if (p.form === "bipartite") return F(range(1, p.a).flatMap((x) => range(1, p.b).map((y) => [x, y])).length);
    if (p.form === "tree") { const all = pairs(p.n).filter(([a, b]) => a < b); return F(all.length - unionFindCycles(p.n, all)); }
    if (p.form === "degrees") return F(havelHakimiEdges(p.degs));
    return F(unionFindCycles(p.g.n, p.g.edges));
  },
  "g.degree": (p) => {
    const M = adjMatrix(p.g);
    const out = (v) => M[v].reduce((s, x) => s + x, 0), inn = (v) => M.reduce((s, r) => s + r[v], 0);
    if (p.form === "in") return F(inn(p.v));
    if (p.form === "out" || p.form === "deg") return F(out(p.v));
    return F(range(0, p.g.n - 1).filter((v) => out(v) % 2 === 1).length);
  },
  "g.path": (p) => {
    const W = range(0, p.g.n - 1).map(() => new Array(p.g.n).fill(null));
    for (const [a, b, w] of p.g.edges) W[a][b] = W[b][a] = p.form === "weighted" ? w : 1;
    let best = Infinity;
    const walk = (u, seen, cost) => {
      if (u === p.t) { best = Math.min(best, cost); return; }
      for (let w = 0; w < p.g.n; w++) if (W[u][w] != null && !seen.has(w)) walk(w, new Set([...seen, w]), cost + W[u][w]);
    };
    walk(p.s, new Set([p.s]), 0);
    return F(best);
  },
  "g.bfs": (p) => {
    const letters = "ABCDEFGH";
    return onlyIndex(p.options.map((o) => {
      const order = o.split(" ").map((c) => letters.indexOf(c));
      return order[0] === p.start && new Set(order).size === p.g.n && replay(p.g, order, p.algo);
    }), "g.bfs");
  },
  "g.adj": (p) => {
    const n = p.M.length;
    if (p.form === "edges") return F(range(0, n - 1).flatMap((a) => range(a + 1, n - 1).filter((b) => p.M[a][b])).length);
    if (p.form === "common") return F(range(0, n - 1).filter((k) => p.M[p.i][k] && p.M[k][p.j]).length);
    let count = 0;
    const walk = (u, steps) => {
      if (steps === p.len) { if (u === p.j) count++; return; }
      for (let w = 0; w < n; w++) if (p.M[u][w]) walk(w, steps + 1);
    };
    walk(p.i, 0);
    return F(count);
  },
});

// ---------- Calculus for ML ----------
// Derivatives by central finite differences (with Richardson extrapolation),
// gradient descent by simulating the steps, then snapped to the nearest simple
// fraction. None of this uses the derivative rules the generators rely on.
function numDeriv(f, x) {
  const D = (h) => (f(x + h) - f(x - h)) / (2 * h);
  const h = 1e-3 * Math.max(1, Math.abs(x));
  return (4 * D(h / 2) - D(h)) / 3;
}
function nearestFrac(v, maxDen = 2000) {
  for (let d = 1; d <= maxDen; d++) {
    const n = Math.round(v * d);
    if (Math.abs(n / d - v) < 1e-6 * Math.max(1, Math.abs(v))) return new Frac(n, d);
  }
  throw new Error(`no simple fraction near ${v}`);
}
const fn1 = (js, v = "x") => new Function(v, `return ${js};`);

Object.assign(verifiers, {
  "d.power": (p) => nearestFrac(numDeriv(fn1(p.js), p.at)),
  "d.rules": (p) => nearestFrac(numDeriv(fn1(p.js), p.at)),
  "d.chain": (p) => {
    if (p.form === "sigmoid") {
      const s = p.s[0] / p.s[1], z = Math.log(s / (1 - s));
      return nearestFrac(numDeriv((t) => 1 / (1 + Math.exp(-t)), z));
    }
    return nearestFrac(numDeriv(fn1(p.js), p.at));
  },
  "d.partial": (p) => {
    const f = new Function(...p.vars, `return ${p.js};`);
    const g = (t) => f(...p.vars.map((v) => (v === p.wrt ? t : p.at[v])));
    return nearestFrac(numDeriv(g, p.at[p.wrt]));
  },
  "d.gd": (p) => {
    const f = fn1(p.js, "w");
    let w = p.w0;
    for (let i = 0; i < p.steps; i++) w -= (p.lr[0] / p.lr[1]) * numDeriv(f, w);
    return nearestFrac(w);
  },
});

// ---------- Statistics ----------
// Means and variances as exact sums over the data, medians by counting the
// values on each side (the generator sorts), z answers by plugging back in,
// the 68-95-99.7 rule from a cumulative table (the generator adds bands),
// Bayes from the formula (the generator uses natural frequencies), and the
// least-squares line from the normal equations solved with Cramer's rule
// (the generator centers the data).
const meanOf = (a) => a.reduce((s, x) => s.add(F(x)), F(0)).div(F(a.length));
const varOf = (a) => { const m = meanOf(a); return a.reduce((s, x) => s.add(F(x).sub(m).pow(2)), F(0)).div(F(a.length)); };
function medianOf(a) {
  const ok = [...new Set(a)].filter((m) => 2 * a.filter((x) => x < m).length <= a.length && 2 * a.filter((x) => x > m).length <= a.length);
  return new Frac(Math.min(...ok) + Math.max(...ok), 2);
}
const intSqrt = (fr) => { for (let s = 0; s <= 1000; s++) if (F(s * s).eq(fr)) return F(s); throw new Error("not a square"); };
const RULE_CDF = { "-4": 0, "-3": 0.15, "-2": 2.5, "-1": 16, 0: 50, 1: 84, 2: 97.5, 3: 99.85, 4: 100 };
const pctFrac = (x) => new Frac(Math.round(x * 100), 100);

Object.assign(verifiers, {
  "st.mean": (p) => {
    if (p.form === "mean") return meanOf(p.data);
    if (p.form === "median") return medianOf(p.data);
    if (p.form === "missing") { for (let x = -200; x <= 400; x++) if (meanOf([...p.known, x]).eq(F(p.mean))) return F(x); throw new Error("no x"); }
    const after = p.data.slice();
    after[after.indexOf(p.from)] = p.to;
    return meanOf(after).sub(meanOf(p.data));
  },
  "st.spread": (p) => {
    if (p.form === "var") return varOf(p.data);
    if (p.form === "sd") return intSqrt(varOf(p.data));
    const s = intSqrt(F(p.variance)).toNumber();
    const moved = [-s, s].map((x) => p.a * x + p.b); // any data with that variance works
    return p.askSd ? intSqrt(varOf(moved)) : varOf(moved);
  },
  "st.z": (p) => {
    if (p.form === "z") return new Frac(p.x - p.mu, p.sigma);
    if (p.form === "x") {
      for (let x = p.mu - 5 * p.sigma; x <= p.mu + 5 * p.sigma; x++) if (new Frac(x - p.mu, p.sigma).eq(parseF(p.z))) return F(x);
      throw new Error("no x");
    }
    return pctFrac(RULE_CDF[p.b] - RULE_CDF[p.a]);
  },
  "st.bayes": (p) => {
    const bayes = (pA, pBgA, pBgNotA) => pBgA.mul(pA).div(pBgA.mul(pA).add(pBgNotA.mul(F(1).sub(pA))));
    if (p.form === "counts") return bayes(new Frac(p.A, p.N), new Frac(p.tp, p.A), new Frac(p.fp, p.N - p.A));
    const pA = new Frac(p.prev, 100), sens = new Frac(p.sens, 100), fpr = new Frac(p.fpr, 100);
    return p.negative ? bayes(pA, F(1).sub(sens), F(1).sub(fpr)) : bayes(pA, sens, fpr);
  },
  "st.regress": (p) => {
    const n = p.xs.length, Sx = p.xs.reduce((a, b) => a + b, 0), Sy = p.ys.reduce((a, b) => a + b, 0);
    const Sxx = p.xs.reduce((a, x) => a + x * x, 0), Sxy = p.xs.reduce((a, x, i) => a + x * p.ys[i], 0);
    const det = n * Sxx - Sx * Sx;
    const m = new Frac(n * Sxy - Sx * Sy, det), b = new Frac(Sxx * Sy - Sx * Sxy, det);
    if (p.form === "slope") return m;
    if (p.form === "intercept") return b;
    return m.mul(F(p.xq)).add(b);
  },
});

// ---------- Recurrences ----------
// Recurrences by literal recursion or by iterating the rule, counts by
// enumerating every staircase path, tiling and string, call counts by running
// the recursion with a counter, and induction answers by testing the
// claimed next term and the claim itself on many values of n.
function countPaths(n, steps, broken) {
  if (n === 0) return 1n;
  let total = 0n;
  for (const s of steps) if (n - s >= 0 && n - s !== broken) total += countPaths(n - s, steps, broken);
  return total;
}
function dominoTilings(n) {
  const filled = [Array(n).fill(false), Array(n).fill(false)];
  const go = () => {
    let r = -1, c = -1;
    outer: for (let j = 0; j < n; j++) for (let i = 0; i < 2; i++) if (!filled[i][j]) { r = i; c = j; break outer; }
    if (r < 0) return 1n;
    let ways = 0n;
    if (r === 0 && !filled[1][c]) { filled[0][c] = filled[1][c] = true; ways += go(); filled[0][c] = filled[1][c] = false; }
    if (c + 1 < n && !filled[r][c + 1]) { filled[r][c] = filled[r][c + 1] = true; ways += go(); filled[r][c] = filled[r][c + 1] = false; }
    return ways;
  };
  return go();
}
function stringsAvoiding(n, letters, bad) {
  let count = 0n;
  const rec = (s) => { if (s.includes(bad)) return; if (s.length === n) { count++; return; } for (const l of letters) rec(s + l); };
  rec("");
  return count;
}
const NEXT_TERM = { nat: (k) => k, odd: (k) => 2 * k - 1, pow: (k) => 2 ** (k - 1), even: (k) => 2 * k, sq: (k) => k * k };
const factBig = (n) => { let r = 1n; for (let i = 2n; i <= BigInt(n); i++) r *= i; return r; };
const CLAIM = {
  sqodd: (n) => (n * n + n) % 2 === 1, fact: (n) => factBig(n) > 2n ** BigInt(n), sq1even: (n) => (n * n + n + 1) % 2 === 0,
  sqpow: (n) => BigInt(n * n) <= 2n ** BigInt(n), lt10: (n) => n < 10, sq50: (n) => n * n < 50,
  sqeven: (n) => (n * n + n) % 2 === 0, pow2: (n) => 2n ** BigInt(n) >= BigInt(n + 1), cube3: (n) => (n ** 3 - n) % 3 === 0,
  four3: (n) => (4n ** BigInt(n) - 1n) % 3n === 0n, even: (n) => n % 2 === 0, n1odd: (n) => (n + 1) % 2 === 1,
};

Object.assign(verifiers, {
  "r.unroll": (p) => {
    if (p.form === "first") { const a = (n) => (n === 0 ? p.a0 : p.c * a(n - 1) + p.d); return F(a(p.n)); }
    if (p.form === "second") { const a = (n) => (n === 0 ? p.a0 : n === 1 ? p.a1 : p.p * a(n - 1) + p.q * a(n - 2)); return F(a(p.n)); }
    if (p.form === "code2") { const f = (n) => (n <= 1 ? p.B : f(n - 1) + p.K * f(n - 2)); return F(f(p.N)); }
    const f = (n) => (n === 1 ? 1 : p.A * f(Math.floor(n / 2)) + n);
    return F(f(p.N));
  },
  "r.closed": (p) => {
    let a = BigInt(p.a0 ?? 0);
    for (let i = 1n; i <= BigInt(p.N); i++) {
      a = { arith: () => a + BigInt(p.d), geo: () => a * BigInt(p.r), hanoi: () => 2n * a + 1n, tri: () => a + i, odd: () => a + 2n * i - 1n, geo3: () => 3n * a + 2n }[p.form]();
    }
    return F(a);
  },
  "r.count": (p) => {
    if (p.form === "stairs") return F(countPaths(p.n, p.steps, p.broken ?? -1));
    if (p.form === "domino") return F(dominoTilings(p.n));
    if (p.form === "no11") return F(stringsAvoiding(p.n, "01", "11"));
    return F(stringsAvoiding(p.n, "abc", "aa"));
  },
  "r.calls": (p) => {
    let calls = 0, hits = 0;
    if (p.form === "double") { const f = (n) => { calls++; return n === 0 ? 1 : f(n - 1) + f(n - 1); }; f(p.N); }
    if (p.form === "halve") { const f = (n) => { calls++; return n === 0 ? 0 : 1 + f(Math.floor(n / 2)); }; f(p.N); }
    if (p.form === "fib") { const f = (n) => { calls++; return n <= 1 ? n : f(n - 1) + f(n - 2); }; f(p.N); }
    if (p.form === "trib") { const f = (n) => { calls++; return n <= 2 ? 1 : f(n - 1) + f(n - 2) + f(n - 3); }; f(p.N); }
    if (p.form === "repeat") { const f = (n) => { if (n === p.K) hits++; return n <= 1 ? n : f(n - 1) + f(n - 2); }; f(p.N); return F(hits); }
    if (p.form === "memo") {
      const memo = new Map();
      const f = (n) => { calls++; if (memo.has(n)) return memo.get(n); if (n <= 1) return n; const v = f(n - 1) + f(n - 2); memo.set(n, v); return v; };
      f(p.N);
    }
    return F(calls);
  },
  "r.induct": (p) => {
    if (p.form === "structure") return p.optionTypes.indexOf("step");
    if (p.form === "term") {
      const fits = p.options.map((js) => { const g = new Function("n", `return ${js}`); return [1, 2, 3, 4, 5, 6, 7, 8].every((n) => g(n) === NEXT_TERM[p.claim](n + 1)); });
      return onlyIndex(fits, "r.induct");
    }
    const P = CLAIM[p.claim];
    const base = P(1), step = Array.from({ length: 40 }, (_, i) => i + 1).every((n) => !P(n) || P(n + 1));
    return p.optionTypes.indexOf(base && step ? "neither" : step ? "base" : base ? "step" : "both");
  },
});

// ---------- Relations and functions ----------
// Functions counted by listing every one, compositions and inverses by
// evaluating and searching, relation properties by checking every pair and
// triple on a finite range, classes by grouping, and pigeonhole bounds by
// searching for the worst-case spread.
function allFunctions(a, b) {
  const out = [];
  const rec = (f) => { if (f.length === a) { out.push(f); return; } for (let y = 0; y < b; y++) rec([...f, y]); };
  rec([]);
  return out;
}
const REL = {
  even: [(a, b) => (a - b) % 2 === 0, [-12, 12]], mod3: [(a, b) => ((a % 3) + 3) % 3 === ((b % 3) + 3) % 3, [-12, 12]],
  le: [(a, b) => a <= b, [-12, 12]], near: [(a, b) => Math.abs(a - b) <= 1, [-12, 12]], botheven: [(a, b) => a % 2 === 0 && b % 2 === 0, [-12, 12]],
  divides: [(a, b) => b % a === 0, [1, 30]], factor: [(a, b) => { for (let d = 2; d <= Math.min(a, b); d++) if (a % d === 0 && b % d === 0) return true; return false; }, [2, 30]],
  within2: [(a, b) => Math.abs(a - b) <= 2, [-12, 12]], square: [(a, b) => a * a === b * b, [-12, 12]],
  possign: [(a, b) => a * b > 0, [-12, 12]], big: [(a, b) => a > 10 && b > 10, [-12, 15]], ge: [(a, b) => a >= b, [-12, 12]],
  sumeven: [(a, b) => (a + b) % 2 === 0, [-12, 12]],
};
const CLASS_KEY = {
  mod: (x, p) => ((x % p.m) + p.m) % p.m, digit: (x) => x % 10, len: (x) => String(x).length, abs: (x) => Math.abs(x),
  dsum: (x) => String(x).split("").reduce((s, d) => s + Number(d), 0),
};
// Largest total you can place in k boxes with at most `cap` per box, found by
// building up reachable totals one box at a time.
function maxSpread(k, cap, limit) {
  let reach = new Set([0]);
  for (let i = 0; i < k; i++) {
    const next = new Set();
    for (const s of reach) for (let c = 0; c <= cap && s + c <= limit; c++) next.add(s + c);
    reach = next;
  }
  return Math.max(...reach);
}

Object.assign(verifiers, {
  "rf.funcs": (p) => {
    const fs = allFunctions(p.a, p.b);
    if (p.form === "all") return F(fs.length);
    if (p.form === "inj") return F(fs.filter((f) => new Set(f).size === f.length).length);
    return F(fs.filter((f) => new Set(f).size === p.b).length);
  },
  "rf.compose": (p) => {
    if (p.form === "compose") { const f = (v) => p.a * v + p.b, g = (v) => v * v - p.k; return F(p.gf ? g(f(p.x)) : f(g(p.x))); }
    if (p.form === "inv") { for (let x = -100; x <= 100; x++) if (p.a * x + p.b === p.y) return F(x); throw new Error("no x"); }
    if (p.form === "invcube") { for (let x = -100; x <= 100; x++) if (x ** 3 + p.c === p.y) return F(x); throw new Error("no x"); }
    const ap = (fn, v) => fn[v - 1];
    if (p.form === "table-fg") return F(ap(p.f, ap(p.g, p.k)));
    if (p.form === "table-iter") { let v = p.k; for (let i = 0; i < p.t; i++) v = ap(p.f, v); return F(v); }
    for (let x = 1; x <= 5; x++) if (ap(p.f, x) === p.k) return F(x);
    throw new Error("no x");
  },
  "rf.props": (p) => {
    const [R, [lo, hi]] = REL[p.rel];
    const D = range(lo, hi);
    const refl = D.every((a) => R(a, a));
    const sym = D.every((a) => D.every((b) => !R(a, b) || R(b, a)));
    const trans = D.every((a) => D.every((b) => !R(a, b) || D.every((c) => !R(b, c) || R(a, c))));
    const missing = [!refl && "reflexive", !sym && "symmetric", !trans && "transitive"].filter(Boolean);
    if (missing.length > 1) throw new Error(`${p.rel} lacks ${missing.join(" and ")}`);
    return p.optionTypes.indexOf(missing[0] ?? "none");
  },
  "rf.classes": (p) => {
    const D = range(p.lo, p.hi), key = (x) => CLASS_KEY[p.key](x, p);
    if (p.form === "count") return F(new Set(D.map(key)).size);
    if (p.form === "size") return F(D.filter((x) => key(x) === key(p.k)).length);
    let pairs = 0;
    for (const a of D) for (const b of D) if (key(a) === key(b)) pairs++;
    return F(pairs);
  },
  "rf.pigeon": (p) => {
    if (p.form === "force") return F(maxSpread(p.k, p.r - 1, 1e6) + 1);
    for (let L = 1; ; L++) if (maxSpread(p.k, L, p.n) >= p.n) return F(L);
  },
});

// ---------- Trees ----------
// Sizes by building the trees node by node and counting, traversals with an
// explicit stack, BSTs with linked nodes, heaps by counting ancestors and by
// a recursive sink, and spanning trees by trying every set of n − 1 edges.

const perfectTree = (h) => ({ kids: h === 0 ? [] : [perfectTree(h - 1), perfectTree(h - 1)] });
const countNodes = (t, keep = () => true) => (keep(t) ? 1 : 0) + t.kids.reduce((s, k) => s + countNodes(k, keep), 0);
const isLeaf = (t) => t.kids.length === 0;
// A full m-ary tree grown from one leaf, giving the oldest leaf m children each time.
function grownTree(m, growths) {
  const root = { kids: [] }, leaves = [root];
  for (let k = 0; k < growths; k++) {
    const leaf = leaves.shift();
    for (let c = 0; c < m; c++) { const kid = { kids: [] }; leaf.kids.push(kid); leaves.push(kid); }
  }
  return root;
}
const growUntilLeaves = (m, L) => { let k = 0; while (countNodes(grownTree(m, k), isLeaf) < L) k++; return grownTree(m, k); };
// A complete binary tree of n nodes, filled level by level: each new node hangs
// off the oldest node that still has room. Nodes keep their fill index.
function completeTree(n) {
  const nodes = [{ i: 0, kids: [], parent: null }], open = [nodes[0]];
  for (let i = 1; i < n; i++) {
    const p = open[0], node = { i, kids: [], parent: p };
    p.kids.push(node); nodes.push(node); open.push(node);
    if (p.kids.length === 2) open.shift();
  }
  return nodes;
}

function stackOrder(left, right, kind) {
  const out = [];
  if (kind === "pre") {
    const st = [0];
    while (st.length) { const v = st.pop(); out.push(v); if (right[v] >= 0) st.push(right[v]); if (left[v] >= 0) st.push(left[v]); }
  } else if (kind === "in") {
    const st = [];
    let v = 0;
    while (v >= 0 || st.length) { while (v >= 0) { st.push(v); v = left[v]; } v = st.pop(); out.push(v); v = right[v]; }
  } else { // postorder is (node, right, left) read backwards
    const st = [0];
    while (st.length) { const v = st.pop(); out.unshift(v); if (left[v] >= 0) st.push(left[v]); if (right[v] >= 0) st.push(right[v]); }
  }
  return out;
}

function linkedBst(keys) {
  const insert = (node, k) => {
    if (!node) return { k, l: null, r: null };
    if (k < node.k) node.l = insert(node.l, k); else node.r = insert(node.r, k);
    return node;
  };
  return keys.reduce((root, k) => insert(root, k), null);
}

function connects(n, edges) {
  const seen = new Set([0]), stack = [0];
  while (stack.length) {
    const u = stack.pop();
    for (const [a, b] of edges) for (const [x, y] of [[a, b], [b, a]]) if (x === u && !seen.has(y)) { seen.add(y); stack.push(y); }
  }
  return seen.size === n;
}
function chooseK(arr, k) {
  if (k === 0) return [[]];
  if (arr.length < k) return [];
  const [head, ...rest] = arr;
  return [...chooseK(rest, k - 1).map((c) => [head, ...c]), ...chooseK(rest, k)];
}

Object.assign(verifiers, {
  "t.size": (p) => {
    if (p.form === "perfect") return F(countNodes(perfectTree(p.h)));
    if (p.form === "leaves") return F(countNodes(perfectTree(p.h), isLeaf));
    if (p.form === "fullLeaves") return F(countNodes(grownTree(2, p.i), isLeaf));
    if (p.form === "fullTotal") return F(countNodes(growUntilLeaves(2, p.L)));
    if (p.form === "mary") return F(countNodes(grownTree(p.m, p.i)));
    if (p.form === "maryLeaves") return F(countNodes(growUntilLeaves(p.m, p.L), (t) => !isLeaf(t)));
    if (p.form === "minHeight") { let h = 0; while (countNodes(perfectTree(h)) < p.n) h++; return F(h); }
    if (p.form === "heapLeaves") return F(completeTree(p.n).filter((t) => !t.kids.length).length);
    if (p.form === "tournament") { let left = p.p, matches = 0; while (left > 1) { const m = Math.floor(left / 2); matches += m; left -= m; } return F(matches); }
    throw new Error(`t.size: unknown form ${p.form}`);
  },
  "t.traverse": (p) => {
    const want = stackOrder(p.left, p.right, p.kind).map((v) => p.labels[v]).join(" ");
    return onlyIndex(p.options.map((o) => o === want), "t.traverse");
  },
  "t.bst": (p) => {
    const root = linkedBst(p.keys);
    const visits = (x) => { let c = 0; for (let t = root; t; t = x < t.k ? t.l : t.r) { c++; if (t.k === x) break; } return c; };
    if (p.form === "search" || p.form === "miss") return F(visits(p.x));
    if (p.form === "height") { let level = [root], h = -1; while (level.length) { h++; level = level.flatMap((t) => [t.l, t.r].filter(Boolean)); } return F(h); }
    const all = []; const walk = (t) => { if (t) { all.push(t); walk(t.l); walk(t.r); } }; walk(root);
    if (p.form === "leaves") return F(all.filter((t) => !t.l && !t.r).length);
    if (p.form === "parent") return F(all.find((t) => t.l?.k === p.x || t.r?.k === p.x).k);
    if (p.form === "delroot") return F(Math.min(...all.filter((t) => t.k > root.k).map((t) => t.k)));
    throw new Error(`t.bst: unknown form ${p.form}`);
  },
  "t.heap": (p) => {
    if (p.form === "left" || p.form === "right" || p.form === "parent") {
      const nodes = completeTree(Math.max(p.i, 1) * 2 + 3);
      const node = nodes[p.i];
      return F(p.form === "parent" ? node.parent.i : node.kids[p.form === "left" ? 0 : 1].i);
    }
    if (p.form === "insert") {
      const nodes = completeTree(p.heap.length + 1), anc = [];
      for (let t = nodes[p.heap.length].parent; t; t = t.parent) anc.unshift(t.i);
      const bigger = anc.filter((i) => p.heap[i] > p.v);
      return F(p.ask === "swaps" ? bigger.length : bigger.length ? bigger[0] : p.heap.length);
    }
    const a = [p.heap[p.heap.length - 1], ...p.heap.slice(1, -1)];
    const sink = (i) => {
      const kids = [2 * i + 1, 2 * i + 2].filter((c) => c < a.length);
      if (!kids.length) return 0;
      const c = kids.reduce((m, k) => (a[k] < a[m] ? k : m));
      if (a[c] >= a[i]) return 0;
      [a[c], a[i]] = [a[i], a[c]];
      return 1 + sink(c);
    };
    const swaps = sink(0);
    return F(p.ask === "swaps" ? swaps : a[p.k]);
  },
  "t.mst": (p) => {
    let best = null;
    for (const set of chooseK(p.g.edges, p.g.n - 1)) {
      if (!connects(p.g.n, set)) continue;
      const cost = set.reduce((s, e) => s + e[2], 0);
      if (!best || cost < best.cost) best = { cost, top: Math.max(...set.map((e) => e[2])) };
    }
    return F(p.form === "heaviest" ? best.top : best.cost);
  },
});

// ---------- Boolean algebra ----------
// Bitwise operations on explicit lists of 16 bits, expressions and circuits by
// trying every input row, gate trees by pairing signals up, and K-maps by
// trying every set of rectangles that fits inside the 1s.
import { parseBool } from "../js/skills/boolean.js";

const toBits16 = (x) => { const out = []; let v = x < 0 ? x + 2 ** 16 : x; for (let i = 0; i < 16; i++) { out.push(v % 2); v = Math.floor(v / 2); } return out; };
const fromBits16 = (b) => { const v = b.reduce((s, bit, i) => s + bit * 2 ** i, 0); return b[15] ? v - 2 ** 16 : v; };
const bitwise = (a, b, f) => { const x = toBits16(a), y = toBits16(b); return fromBits16(x.map((bit, i) => f(bit, y[i]))); };
const BITOP = { "&": (x, y) => (x && y ? 1 : 0), "|": (x, y) => (x || y ? 1 : 0), "^": (x, y) => (x !== y ? 1 : 0) };

const rowsOf = (vars) => Array.from({ length: 2 ** vars.length }, (_, m) => Object.fromEntries(vars.map((v, i) => [v, ((m >> (vars.length - 1 - i)) & 1) === 1])));
function boolValue(e, env) {
  if (e.op === "var") return env[e.v];
  if (e.op === "const") return e.v;
  if (e.op === "not") return !boolValue(e.a, env);
  const a = boolValue(e.a, env), b = boolValue(e.b, env);
  return e.op === "and" ? a && b : e.op === "or" ? a || b : a !== b;
}
function gateValue(c, env) {
  if (typeof c === "string") return env[c];
  const ins = c.slice(1).map((x) => gateValue(x, env)), ones = ins.filter(Boolean).length;
  return { AND: ones === ins.length, OR: ones > 0, XOR: ones % 2 === 1, NAND: ones < ins.length, NOR: ones === 0, XNOR: ones % 2 === 0, NOT: ones === 0 }[c[0]];
}

Object.assign(verifiers, {
  "ba.bits": (p) => {
    const b = p.x != null ? toBits16(p.x) : null;
    switch (p.form) {
      case "op": return F(bitwise(p.a, p.b, BITOP[p.op]));
      case "shl": return F(fromBits16([...new Array(p.k).fill(0), ...toBits16(p.a)].slice(0, 16)));
      case "shr": return F(fromBits16([...toBits16(p.a).slice(p.k), ...new Array(p.k).fill(0)]));
      case "clearLow": return F(bitwise(p.x, p.x - 1, BITOP["&"]));
      case "lowBit": return F(bitwise(p.x, -p.x, BITOP["&"]));
      case "popcount": return F(b.filter(Boolean).length);
      case "not": return F(fromBits16(b.map((bit) => 1 - bit)));
      case "setBit": b[p.k] = 1; return F(fromBits16(b));
      case "clearBit": b[p.k] = 0; return F(fromBits16(b));
      case "testBit": return F(b[p.k]);
    }
    throw new Error(`ba.bits: unknown form ${p.form}`);
  },
  "ba.laws": (p) => {
    const base = parseBool(p.base), rows = rowsOf(["A", "B", "C"]);
    return onlyIndex(p.options.map((o) => { const e = parseBool(o); return rows.every((env) => boolValue(e, env) === boolValue(base, env)); }), "ba.laws");
  },
  "ba.gates": (p) => {
    if (p.form === "circuit") return F(rowsOf(["A", "B", "C", "D"].slice(0, p.n)).filter((env) => gateValue(p.c, env)).length);
    if (p.form === "chain") { let signals = p.k, gates = 0; while (signals > 1) { signals--; gates++; } return F(gates); }
    if (p.form === "depth") { let signals = p.k, layers = 0; while (signals > 1) { signals = Math.floor(signals / 2) + (signals % 2); layers++; } return F(layers); }
    if (p.form === "mux") { let s = 0; while (2 ** s < p.inputs) s++; return F(s); }
    if (p.form === "functions") { const tables = new Set(); for (let t = 0; t < 2 ** 2 ** p.n; t++) tables.add(t.toString(2).padStart(2 ** p.n, "0")); return F(tables.size); }
    throw new Error(`ba.gates: unknown form ${p.form}`);
  },
  "ba.sop": (p) => {
    const vars = ["A", "B", "C"].slice(0, p.n);
    const want = rowsOf(vars).map((env, m) => (p.ones.includes(m.toString(2).padStart(p.n, "0")) ? 1 : 0)).join("");
    return onlyIndex(p.options.map((o) => { const e = parseBool(o); return rowsOf(vars).map((env) => (boolValue(e, env) ? 1 : 0)).join("") === want; }), "ba.sop");
  },
  "ba.kmap": (p) => {
    // Every pattern of 0 / 1 / don't-care per input, kept if all its cells are 1s.
    const patterns = [[]];
    for (let i = 0; i < p.n; i++) patterns.splice(0, patterns.length, ...patterns.flatMap((q) => [[...q, 0], [...q, 1], [...q, "-"]]));
    const cellsOf = (q) => Array.from({ length: 2 ** p.n }, (_, m) => m).filter((m) => q.every((x, i) => x === "-" || ((m >> (p.n - 1 - i)) & 1) === x));
    const groups = patterns.map((q) => ({ cells: cellsOf(q), literals: q.filter((x) => x !== "-").length })).filter((g) => g.cells.every((m) => p.on[m]));
    const ones = p.on.map((x, m) => (x ? m : -1)).filter((m) => m >= 0);
    for (let k = 1; k <= ones.length; k++) {
      const covers = chooseK(groups, k).filter((set) => ones.every((m) => set.some((g) => g.cells.includes(m))));
      if (covers.length) return F(p.form === "terms" ? k : Math.min(...covers.map((set) => set.reduce((s, g) => s + g.literals, 0))));
    }
    throw new Error("ba.kmap: no cover");
  },
});

// ---------- Binomial theorem ----------
// Multiply the two-term base out n times, keeping a map from power to coefficient.
function expand(b, n) {
  let poly = new Map([[0, 1n]]);
  for (let i = 0; i < n; i++) {
    const next = new Map();
    for (const [e, c] of poly) for (const [tc, te] of b) next.set(e + te, (next.get(e + te) ?? 0n) + c * BigInt(tc));
    poly = next;
  }
  return poly;
}
Object.assign(verifiers, {
  "c.binom": (p) => {
    if (p.form === "rowsum") { let count = 0; for (let m = 0; m < 2 ** p.n; m++) count++; return F(count); }
    if (p.form === "pascal") { let count = 0; for (let m = 0; m < 2 ** p.n; m++) { let bits = 0; for (let x = m; x; x >>= 1) bits += x & 1; if (bits === p.k) count++; } return F(count); }
    const poly = expand(p.b, p.n);
    if (p.form === "coefsum") return new Frac([...poly.values()].reduce((s, c) => s + c, 0n), 1n);
    return new Frac(poly.get(p.k) ?? 0n, 1n);
  },
});

// ---------- Partial orders ----------
// Divisors by trial division, covers by checking for anything in between,
// chains by depth-first search, and orderings by trying every permutation.
function allPerms(arr) {
  if (arr.length <= 1) return [arr];
  return arr.flatMap((x, i) => allPerms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p]));
}
function coverCount(items, le) {
  let edges = 0;
  for (const a of items) for (const b of items) {
    if (a === b || !le(a, b)) continue;
    if (!items.some((c) => c !== a && c !== b && le(a, c) && le(c, b))) edges++;
  }
  return edges;
}
Object.assign(verifiers, {
  "rf.poset": (p) => {
    const divides = (a, b) => b % a === 0;
    if (p.form === "hasse") return F(coverCount(range(1, p.n).filter((d) => p.n % d === 0), divides));
    if (p.form === "minimal") return F(p.S.filter((a) => p.S.every((b) => b === a || !divides(b, a))).length);
    if (p.form === "maximal") return F(p.S.filter((a) => p.S.every((b) => b === a || !divides(a, b))).length);
    if (p.form === "chain") {
      const D = range(1, p.n).filter((d) => p.n % d === 0);
      const longest = (a) => 1 + Math.max(0, ...D.filter((b) => b !== a && divides(a, b)).map(longest));
      return F(longest(1));
    }
    if (p.form === "powerset") {
      const subsets = range(0, 2 ** p.k - 1);
      return F(coverCount(subsets, (a, b) => (a & b) === a));
    }
    if (p.form === "linext") return F(allPerms(p.S).filter((order) => order.every((a, i) => order.slice(0, i).every((b) => !divides(a, b) || a === b))).length);
    throw new Error(`rf.poset: unknown form ${p.form}`);
  },
});

// ---------- Automata and languages ----------
// Strings by listing them, DFAs by running every string through the table,
// regular expressions with JavaScript's own RegExp, and fewest states by
// Myhill–Nerode: count prefixes that some ending tells apart.
const stringsUpTo = (n, abc) => { const out = [""]; let layer = [""]; for (let i = 0; i < n; i++) { layer = layer.flatMap((s) => [...abc].map((c) => s + c)); out.push(...layer); } return out; };
const exactly = (n, abc) => stringsUpTo(n, abc).filter((s) => s.length === n);
const runTable = (d, s) => { let q = d.start; for (const c of s) q = d.delta[q][c === "1" ? 1 : 0]; return q; };
const fullMatch = (re, s) => new RegExp(`^(?:${re})$`).test(s);
const LANG = {
  "end in 01": (s) => s.endsWith("01"),
  "contain 11 somewhere": (s) => s.includes("11"),
  "have even length": (s) => s.length % 2 === 0,
  "have at least two 1s": (s) => s.split("1").length - 1 >= 2,
  "contain no 0 at all": (s) => !s.includes("0"),
  "start with 1 and end with 0": (s) => s.length >= 2 && s[0] === "1" && s[s.length - 1] === "0",
  "contain exactly one 1": (s) => s.split("1").length - 1 === 1,
  "have length at least 2": (s) => s.length >= 2,
  "never have two 1s in a row": (s) => !s.includes("11"),
};
const ones = (s) => s.split("").filter((c) => c === "1").length;
const DESIGNED = {
  count1mod: (k) => (s) => ones(s) % k === 0,
  count0mod: (k) => (s) => (s.length - ones(s)) % k === 0,
  atleast0: (k) => (s) => s.length - ones(s) >= k,
  lenmod: (k) => (s) => s.length % k === 0,
  atleast: (k) => (s) => ones(s) >= k,
  atmost: (k) => (s) => ones(s) <= k,
  exactly: (k) => (s) => ones(s) === k,
  endswith: (w) => (s) => s.endsWith(w),
  contains: (w) => (s) => s.includes(w),
  startswith: (w) => (s) => s.startsWith(w),
  evenEven: () => (s) => (s.length - ones(s)) % 2 === 0 && ones(s) % 2 === 0,
  divisible: (k) => (s) => [...s].reduce((v, c) => (2 * v + Number(c)) % k, 0) === 0,
};

Object.assign(verifiers, {
  "fa.strings": (p) => {
    const abc = "abcdefghijklmnopqrstuvwxyz".slice(0, p.k ?? 2);
    if (p.form === "exact") return F(exactly(p.n, abc).length);
    if (p.form === "atmost") return F(stringsUpTo(p.n, abc).length);
    const subs = (w) => { const out = new Set(); for (let i = 0; i < w.length; i++) for (let j = i + 1; j <= w.length; j++) out.add(w.slice(i, j)); return out; };
    if (p.form === "substrings" || p.form === "distinctSubs") return F(subs(p.word).size);
    if (p.form === "prefixes") return F(new Set(Array.from({ length: p.word.length + 1 }, (_, i) => p.word.slice(0, i))).size);
    if (p.form === "ends") return F(exactly(p.len, "01").filter((s) => s[0] === p.a && s[s.length - 1] === p.b).length);
    if (p.form === "concat") return F(new Set(p.L1.flatMap((x) => p.L2.map((y) => x + y))).size);
    throw new Error(`fa.strings: unknown form ${p.form}`);
  },
  "fa.run": (p) => {
    if (p.form === "end") return runTable(p.d, p.s);
    return onlyIndex(p.options.map((s) => p.d.accept.includes(runTable(p.d, s))), "fa.run");
  },
  "fa.count": (p) => F(exactly(p.n, "01").filter((s) => p.d.accept.includes(runTable(p.d, s))).length),
  "fa.regex": (p) => {
    if (p.form === "describe") {
      const all = stringsUpTo(8, "01"), want = LANG[p.lang];
      return onlyIndex(p.options.map((re) => all.every((s) => fullMatch(re, s) === want(s))), "fa.regex");
    }
    return onlyIndex(p.options.map((s) => fullMatch(p.src, s) === (p.form === "match")), "fa.regex");
  },
  "fa.states": (p) => {
    const inL = DESIGNED[p.form](p.arg), all = stringsUpTo(6, "01");
    return F(new Set(all.map((x) => all.map((y) => (inL(x + y) ? 1 : 0)).join(""))).size);
  },
});
