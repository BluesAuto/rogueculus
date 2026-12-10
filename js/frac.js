// Exact fractions with BigInt, so probability answers like 91/216 are never
// rounded. Also parses what the player types on the keypad.

const babs = (x) => (x < 0n ? -x : x);

function gcd(a, b) {
  a = babs(a);
  b = babs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export class Frac {
  constructor(num, den = 1n) {
    num = BigInt(num);
    den = BigInt(den);
    if (den === 0n) throw new Error("zero denominator");
    if (den < 0n) {
      num = -num;
      den = -den;
    }
    const g = gcd(num, den) || 1n;
    this.n = num / g;
    this.d = den / g;
  }
  add(o) { o = F(o); return new Frac(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { o = F(o); return new Frac(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { o = F(o); return new Frac(this.n * o.n, this.d * o.d); }
  div(o) { o = F(o); return new Frac(this.n * o.d, this.d * o.n); }
  pow(k) { return new Frac(this.n ** BigInt(k), this.d ** BigInt(k)); }
  eq(o) { o = F(o); return this.n === o.n && this.d === o.d; }
  toNumber() { return Number(this.n) / Number(this.d); }
  isInt() { return this.d === 1n; }
  toString() { return this.d === 1n ? `${this.n}` : `${this.n}/${this.d}`; }
  // KaTeX source: 91/216 becomes \frac{91}{216}.
  tex() {
    if (this.d === 1n) return `${this.n}`;
    const sign = this.n < 0n ? "-" : "";
    return `${sign}\\frac{${babs(this.n)}}{${this.d}}`;
  }
}

// Accept Frac, bigint, or number (integers only).
export function F(x, d) {
  if (x instanceof Frac) return x;
  return new Frac(x, d ?? 1n);
}

// Parse keypad input: "12", "-3", "5/36", "0.25", ".25", "1/0.5" is rejected.
// Returns { value: Frac, decimal: boolean } or null if it isn't a number.
export function parseAnswer(text) {
  const s = text.replace(/\s+/g, "").replace(/−/g, "-");
  if (/^-?\d+$/.test(s)) return { value: F(BigInt(s)), decimal: false };
  let m = s.match(/^(-?\d+)\/(\d+)$/);
  if (m) {
    if (BigInt(m[2]) === 0n) return null;
    return { value: new Frac(BigInt(m[1]), BigInt(m[2])), decimal: false };
  }
  m = s.match(/^(-?)(\d*)\.(\d+)$/);
  if (m) {
    const whole = m[2] || "0";
    const frac = m[3];
    const num = BigInt(whole + frac) * (m[1] ? -1n : 1n);
    return { value: new Frac(num, 10n ** BigInt(frac.length)), decimal: true, places: frac.length };
  }
  return null;
}

// Evaluate a typed expression exactly: + - * / ^ ! and parentheses, with
// implicit multiplication ("2!3!" or "(1/2)(1/3)"). Returns a Frac, or null if
// the text isn't a valid expression. Limits keep a typo like 99! from hanging.
export function evaluateExpression(text) {
  const s = text.replace(/\s+/g, "").replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/");
  if (!s || s.length > 40) return null;
  let i = 0;
  const fail = () => { throw new Error("parse"); };
  const peek = () => s[i];
  const tooBig = (f) => f.n.toString().length > 300 || f.d.toString().length > 300;

  function number() {
    const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)/);
    if (!m) fail();
    i += m[0].length;
    const [whole, frac = ""] = m[0].split(".");
    return new Frac(BigInt((whole || "0") + frac), 10n ** BigInt(frac.length));
  }
  function primary() {
    if (peek() === "(") { i++; const v = expr(); if (peek() !== ")") fail(); i++; return v; }
    return number();
  }
  function postfix() {
    let v = primary();
    while (peek() === "!") {
      i++;
      if (!v.isInt() || v.n < 0n || v.n > 20n) fail();
      v = F(factorial(v.n));
    }
    return v;
  }
  function power() {
    const base = postfix();
    if (peek() !== "^") return base;
    i++;
    const exp = unary();
    if (!exp.isInt() || exp.n > 64n || exp.n < -64n) fail();
    const k = Number(exp.n);
    if (k < 0 && base.n === 0n) fail();
    const v = k >= 0 ? base.pow(k) : F(1).div(base.pow(-k));
    if (tooBig(v)) fail();
    return v;
  }
  function unary() {
    if (peek() === "-") { i++; return F(0).sub(unary()); }
    if (peek() === "+") { i++; return unary(); }
    return power();
  }
  function term() {
    let v = unary();
    for (;;) {
      const c = peek();
      if (c === "*") { i++; v = v.mul(unary()); }
      else if (c === "/") { i++; const d = unary(); if (d.n === 0n) fail(); v = v.div(d); }
      else if (c === "(" || (c !== undefined && /[\d.]/.test(c))) v = v.mul(unary()); // implicit ×
      else return v;
      if (tooBig(v)) fail();
    }
  }
  function expr() {
    let v = term();
    while (peek() === "+" || peek() === "-") {
      const op = s[i++];
      v = op === "+" ? v.add(term()) : v.sub(term());
    }
    return v;
  }
  try {
    const v = expr();
    return i === s.length ? v : null;
  } catch {
    return null;
  }
}

// Is the typed text a correct answer for the exact value `expected`?
// - A plain fraction or integer must equal it exactly (any equivalent form).
// - A plain decimal counts if it matches the exact value rounded to the number
//   of places typed, with at least 2 places for non-terminating values
//   (so 0.17 or 0.167 for 1/6, but not 0.2).
// - Anything else is evaluated as an expression and must equal it exactly,
//   unless it contains a decimal point, in which case 2-place rounding counts.
//   Skills where the expression is the question pass allowExpr: false.
export function checkAnswer(text, expected, { allowExpr = true } = {}) {
  const parsed = parseAnswer(text);
  if (parsed) {
    if (!parsed.decimal) return parsed.value.eq(expected);
    if (parsed.value.eq(expected)) return true;
    if (parsed.places < 2) return false;
    return withinHalfUnit(parsed.value, expected, parsed.places);
  }
  if (!allowExpr) return false;
  const v = evaluateExpression(text);
  if (!v) return false;
  if (v.eq(expected)) return true;
  return text.includes(".") && withinHalfUnit(v, expected, 2);
}

// |a - b| <= half a unit in the last place, computed exactly. Plain
// Math.round misjudges negatives that end in 5 (-1.1875 to 3 places).
function withinHalfUnit(a, b, places) {
  const diff = a.sub(b);
  const num = diff.n < 0n ? -diff.n : diff.n;
  return num * 2n * 10n ** BigInt(places) <= diff.d;
}

// Small integer helpers used by generators and tests.
export function factorial(n) {
  let r = 1n;
  for (let i = 2n; i <= BigInt(n); i++) r *= i;
  return r;
}
export function nPr(n, k) {
  let r = 1n;
  for (let i = 0; i < k; i++) r *= BigInt(n - i);
  return r;
}
export function nCr(n, k) {
  if (k < 0 || k > n) return 0n;
  return nPr(n, k) / factorial(k);
}
