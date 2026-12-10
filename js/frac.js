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

// Is the typed text a correct answer for the exact value `expected`?
// Fractions must be equal (any equivalent form). Decimals count if they match
// the exact value rounded to the number of places typed, with at least 2 places
// for non-terminating values (so 0.17 or 0.167 for 1/6, but not 0.2).
export function checkAnswer(text, expected) {
  const parsed = parseAnswer(text);
  if (!parsed) return false;
  if (!parsed.decimal) return parsed.value.eq(expected);
  if (parsed.value.eq(expected)) return true;
  const places = parsed.places;
  if (places < 2) return false;
  const scale = 10 ** places;
  return Math.round(expected.toNumber() * scale) === Math.round(parsed.value.toNumber() * scale);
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
