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
    for (let i = 0; i < p.n; i++) outcomes = outcomes.flatMap((o) => range(1, 6).map((d) => [...o, d]));
    return ratio(outcomes.filter((o) => o.includes(p.face)).length, outcomes.length);
  },
  "p.indep": (p) => {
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
    if (p.form === "log") { let k = 0; for (let m = p.n; m > 1; m /= 2) k++; return F(k); }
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
