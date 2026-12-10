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
