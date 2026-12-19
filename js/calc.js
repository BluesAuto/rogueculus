// The scratch calculator on the question screen: side calculations without
// leaving the game for the phone's calculator. Nothing here is submitted.
// "Use" only copies a result into the answer box, and you still choose Sure
// or Guess. Results stay exact fractions whenever they can (√ and log of
// perfect powers too) and turn into decimals only for irrational values.
// No DOM here, so tests can drive it key by key.

import { Frac, F, parseAnswer } from "./frac.js";

// The line is a plain string. Each function is one letter plus "(", so ⌫
// removes it as a unit; "a" is Ans and "%" is mod.
export const FUNCS = {
  C: { show: "C", label: "C(n,k)", args: 2, example: "C(10,3)" },
  P: { show: "P", label: "P(n,k)", args: 2, example: "P(10,3)" },
  R: { show: "√", label: "√x", args: 1, example: "√(49)" },
  L: { show: "log₂", label: "log₂x", args: 1, example: "log₂(32)" },
  G: { show: "log", label: "log(b,x)", args: 2, example: "log(3,81)" },
  g: { show: "gcd", label: "gcd", args: 0, example: "gcd(12,18)" },
  l: { show: "lcm", label: "lcm", args: 0, example: "lcm(4,6)" },
  f: { show: "floor", label: "floor", args: 1, example: "floor(7/2)" },
  c: { show: "ceil", label: "ceil", args: 1, example: "ceil(7/2)" },
};

// Keys that would type the answer by themselves on one skill, so they are
// locked there. (Skills marked numbersOnly get no calculator at all: there
// the arithmetic is the question.) Mavi chose this on 19 Dec 2026.
export const LOCKED = {
  "n.mod": ["%"],
  "n.powmod": ["%"],
  "n.gcd": ["g", "l"],
  "b.log": ["L", "G"],
};

export const ANS = "a";
export const MAX_LENGTH = 40; // characters on the line; a function counts as two
const TAPE_KEEP = 8;
const MAX_DIGITS = 400;

const VALUE_END = /[\d.)!a]$/; // the line ends in something you could multiply
const WANTS_VALUE = /(^|[(+\-*/^%,])$/; // the line ends where a number should come next
const FN_OPEN = /[CPRLGglfc]\($/;

export function newCalc() {
  return { expr: "", ans: null, tape: [], fresh: false, error: "" };
}

// ---------- values: exact { f: Frac } or approximate { x: number } ----------

class Fail extends Error {}
const fail = (msg = "") => { throw new Fail(msg); };
const TOO_BIG = "That number is too big for the calculator.";

function exact(f) {
  if (f.n.toString().length > MAX_DIGITS || f.d.toString().length > MAX_DIGITS) fail(TOO_BIG);
  return { f };
}
function approx(x) {
  if (Number.isNaN(x)) fail();
  if (!Number.isFinite(x)) fail(TOO_BIG);
  return { x: Object.is(x, -0) ? 0 : x };
}
export const isExact = (v) => !!v.f;
export const toNumber = (v) => (v.f ? v.f.toNumber() : v.x);

function whole(v, msg) {
  if (v.f) {
    if (!v.f.isInt()) fail(msg);
    return v.f.n;
  }
  const r = Math.round(v.x);
  if (Math.abs(v.x - r) > 1e-9 * Math.max(1, Math.abs(v.x)) || !Number.isSafeInteger(r)) fail(msg);
  return BigInt(r);
}

const both = (a, b) => a.f && b.f;
const add = (a, b) => (both(a, b) ? exact(a.f.add(b.f)) : approx(toNumber(a) + toNumber(b)));
const sub = (a, b) => (both(a, b) ? exact(a.f.sub(b.f)) : approx(toNumber(a) - toNumber(b)));
const mul = (a, b) => (both(a, b) ? exact(a.f.mul(b.f)) : approx(toNumber(a) * toNumber(b)));
const neg = (a) => (a.f ? exact(F(0).sub(a.f)) : approx(-a.x));
function div(a, b) {
  if (b.f ? b.f.n === 0n : b.x === 0) fail("Can't divide by 0.");
  return both(a, b) ? exact(a.f.div(b.f)) : approx(toNumber(a) / toNumber(b));
}

// a mod m, always 0 to m − 1, the way the Number theory pages use it.
function mod(a, b) {
  const msg = "mod works on whole numbers, like 47 mod 5.";
  const n = whole(a, msg), m = whole(b, msg);
  if (m === 0n) fail("Can't take mod 0.");
  const k = m < 0n ? -m : m;
  return exact(F(((n % k) + k) % k));
}

const powInt = (f, k) => (k >= 0n ? f.pow(k) : F(1).div(f.pow(-k)));

// Exact k-th root of a whole number N >= 0, or null if it isn't a perfect power.
function iroot(N, k) {
  if (N < 2n) return N;
  let x = 1n << ((BigInt(N.toString(2).length) + k - 1n) / k); // starts above the root
  for (;;) {
    const y = ((k - 1n) * x + N / x ** (k - 1n)) / k;
    if (y >= x) break;
    x = y;
  }
  return x ** k === N ? x : null;
}
function rootExact(f, k) {
  if (k > 64n || (f.n < 0n && k % 2n === 0n)) return null;
  const top = iroot(f.n < 0n ? -f.n : f.n, k), bottom = iroot(f.d, k);
  return top === null || bottom === null ? null : new Frac(f.n < 0n ? -top : top, bottom);
}

function pow(a, b) {
  if (both(a, b)) {
    const { n: p, d: q } = b.f;
    if (a.f.n === 0n && p < 0n) fail("Can't divide by 0.");
    if (p > 5000n || p < -5000n) fail(TOO_BIG);
    if (q === 1n) return exact(powInt(a.f, p));
    const r = rootExact(a.f, q); // 8^(2/3): cube root 2, squared
    if (r) return exact(powInt(r, p));
    if (a.f.n < 0n && q % 2n === 0n) fail("No real even root of a negative number.");
    const x = a.f.toNumber(), mag = Math.abs(x) ** (Number(p) / Number(q));
    return approx(x < 0 && p % 2n !== 0n ? -mag : mag);
  }
  const x = toNumber(a), e = toNumber(b);
  if (x === 0 && e < 0) fail("Can't divide by 0.");
  if (x < 0 && !Number.isInteger(e)) fail("No real power of a negative number here.");
  return approx(x ** e);
}

function factorial(v) {
  const n = whole(v, "! works on whole numbers, like 5!.");
  if (n < 0n) fail("! needs a number of 0 or more.");
  if (n > 200n) fail("Factorials stop at 200!.");
  let r = 1n;
  for (let i = 2n; i <= n; i++) r *= i;
  return exact(F(r));
}

function choose(n, k) {
  if (n < 0n) fail("C(n,k) needs n of 0 or more.");
  if (k < 0n || k > n) return exact(F(0));
  const kk = k > n - k ? n - k : k;
  if (kk > 2000n) fail(TOO_BIG);
  let r = 1n;
  for (let i = 1n; i <= kk; i++) r = (r * (n - kk + i)) / i; // stays whole at every step
  return exact(F(r));
}
function perm(n, k) {
  if (n < 0n) fail("P(n,k) needs n of 0 or more.");
  if (k < 0n || k > n) return exact(F(0));
  if (k > 2000n) fail(TOO_BIG);
  let r = 1n;
  for (let i = 0n; i < k; i++) r *= n - i;
  return exact(F(r));
}

function sqrt(v) {
  if (toNumber(v) < 0 || (v.f && v.f.n < 0n)) fail("No square root of a negative number.");
  const r = v.f ? rootExact(v.f, 2n) : null;
  return r ? exact(r) : approx(Math.sqrt(toNumber(v)));
}

function log(b, v) {
  const B = toNumber(b), X = toNumber(v);
  if (!(B > 0) || B === 1) fail("log needs a base above 0 that isn't 1, like log(2,32).");
  if (!(X > 0)) fail("log needs a number above 0.");
  const guess = Math.log(X) / Math.log(B);
  if (both(b, v)) {
    const k = Math.round(guess); // exact when x is a whole power of b
    if (Math.abs(k) <= 5000 && powInt(b.f, BigInt(k)).eq(v.f)) return exact(F(k));
  }
  return approx(guess);
}

function gcdBig(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b) [a, b] = [b, a % b];
  return a;
}

// Floor and ceiling of an approximate value round it to 12 digits first, so
// a 2.9999999999999996 that should be 3 still floors to 3.
const snap = (x) => Number(x.toPrecision(12));
function floor(v) {
  if (!v.f) return exact(F(BigInt(Math.floor(snap(v.x)))));
  const { n, d } = v.f;
  return exact(F(n / d - (n % d !== 0n && n < 0n ? 1n : 0n)));
}
function ceil(v) {
  if (!v.f) return exact(F(BigInt(Math.ceil(snap(v.x)))));
  const { n, d } = v.f;
  return exact(F(n / d + (n % d !== 0n && n > 0n ? 1n : 0n)));
}

function apply(letter, args) {
  const fn = FUNCS[letter];
  if (fn.args && args.length !== fn.args) {
    fail(fn.args === 2 ? `${fn.show} needs two numbers with a comma between, like ${fn.example}.` : `${fn.show} takes one number, like ${fn.example}.`);
  }
  const ints = (msg) => args.map((v) => whole(v, msg));
  switch (letter) {
    case "C": { const [n, k] = ints("C(n,k) needs whole numbers, like C(10,3)."); return choose(n, k); }
    case "P": { const [n, k] = ints("P(n,k) needs whole numbers, like P(10,3)."); return perm(n, k); }
    case "R": return sqrt(args[0]);
    case "L": return log(exact(F(2)), args[0]);
    case "G": return log(args[0], args[1]);
    case "g": return exact(F(ints("gcd needs whole numbers, like gcd(12,18).").reduce(gcdBig)));
    case "l": {
      const lcm = ints("lcm needs whole numbers, like lcm(4,6).").reduce((a, b) => {
        if (a === 0n || b === 0n) return 0n;
        const r = (a * b) / gcdBig(a, b);
        return r < 0n ? -r : r;
      });
      return exact(F(lcm));
    }
    case "f": return floor(args[0]);
    default: return ceil(args[0]);
  }
}

// Recursive descent, same precedence as the answer box: brackets and
// functions, then !, then ^ (right to left), then unary minus, then × ÷ mod
// (left to right, with implicit ×), then + −.
function parse(s, ans) {
  let i = 0;
  const peek = () => s[i];
  const opensValue = (ch) => ch !== undefined && (/[\d.(a]/.test(ch) || (FUNCS[ch] && s[i + 1] === "("));
  function number() {
    const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)/);
    if (!m) fail();
    i += m[0].length;
    const [w, fr = ""] = m[0].split(".");
    return exact(new Frac(BigInt((w || "0") + fr), 10n ** BigInt(fr.length)));
  }
  function primary() {
    const ch = peek();
    if (ch === "(") {
      i++;
      const v = expr();
      if (peek() !== ")") fail();
      i++;
      return v;
    }
    if (ch === ANS) {
      i++;
      if (!ans) fail("No earlier result yet: press = first.");
      return ans;
    }
    if (FUNCS[ch] && s[i + 1] === "(") {
      i += 2;
      const args = [expr()];
      while (peek() === ",") { i++; args.push(expr()); }
      if (peek() !== ")") fail();
      i++;
      return apply(ch, args);
    }
    return number();
  }
  function postfix() {
    let v = primary();
    while (peek() === "!") { i++; v = factorial(v); }
    return v;
  }
  function power() {
    const base = postfix();
    if (peek() !== "^") return base;
    i++;
    return pow(base, unary());
  }
  function unary() {
    if (peek() === "-") { i++; return neg(unary()); }
    if (peek() === "+") { i++; return unary(); }
    return power();
  }
  function term() {
    let v = unary();
    for (;;) {
      const ch = peek();
      if (ch === "*") { i++; v = mul(v, unary()); }
      else if (ch === "/") { i++; v = div(v, unary()); }
      else if (ch === "%") { i++; v = mod(v, unary()); }
      else if (opensValue(ch)) v = mul(v, unary());
      else return v;
    }
  }
  function expr() {
    let v = term();
    while (peek() === "+" || peek() === "-") {
      const op = s[i++];
      v = op === "+" ? add(v, term()) : sub(v, term());
    }
    return v;
  }
  const v = expr();
  if (i !== s.length) fail();
  return v;
}

// ---------- the line ----------

const depth = (s) => {
  let d = 0;
  for (const ch of s) {
    if (ch === "(") d++;
    else if (ch === ")" && --d < 0) return -1;
  }
  return d;
};
const closeParens = (s) => s + ")".repeat(Math.max(0, depth(s)));

// The function whose brackets the line is inside, if any ("C" in "C(10,").
function insideFunc(s) {
  let d = 0;
  for (let i = s.length - 1; i >= 0; i--) {
    if (s[i] === ")") d++;
    else if (s[i] === "(") {
      if (d === 0) return FUNCS[s[i - 1]] ? s[i - 1] : null;
      d--;
    }
  }
  return null;
}

// The line's value, with Ans filled in and open brackets closed for you.
// { v } when it works out, { v: null, error } when it can't.
export function evaluate(c, expr = c.expr) {
  if (!expr) return { v: null, error: "" };
  try {
    return { v: parse(closeParens(expr), c.ans), error: "" };
  } catch (err) {
    if (!(err instanceof Fail)) throw err;
    return { v: null, error: err.message || whyNot(expr) };
  }
}

// What "Use" would put in the answer: the result just worked out, or the
// live value of the line being typed.
export function current(c) {
  return c.fresh ? c.ans : evaluate(c).v;
}

// Append a key (or a pasted value) to the line, tidying as it goes.
function append(c, key, pasted = false) {
  let e = c.expr;
  let text = key;
  const last = e.slice(-1);
  if (pasted) {
    if (VALUE_END.test(e)) e += "*"; // 5, then a pasted 24, is 5 × 24, not 524
  } else if (FUNCS[key]) {
    text = `${key}(`;
    if (VALUE_END.test(e)) e += "*";
  } else if ("+*/^%".includes(key)) {
    if (last && "+-*/^%".includes(last)) {
      const before = e.slice(0, -1); // a second sign replaces the first: 3 + × is 3 ×
      if (WANTS_VALUE.test(before)) return;
      e = before;
    } else if (!VALUE_END.test(e)) return;
  } else if (key === "-") {
    if (last === "+" || last === "-") e = e.slice(0, -1);
  } else if (key === "!" || key === "sq") {
    if (!VALUE_END.test(e)) return;
    if (key === "sq") text = "^2";
  } else if (key === ")") {
    if (depth(e) <= 0 || !VALUE_END.test(e)) return;
  } else if (key === ",") {
    const fn = insideFunc(e);
    if (!fn || FUNCS[fn].args === 1 || !VALUE_END.test(e)) return;
  } else if (key === ".") {
    if (e.match(/[\d.]*$/)[0].includes(".")) return; // one point per number
    if (/[)!a]$/.test(e)) e += "*";
    if (!/\d$/.test(e)) text = "0.";
  } else {
    // A digit, "(" or Ans. Write the × out after a bracket, ! or Ans, so
    // "Ans 3" never reads as one number.
    if (/^\d$/.test(key) ? /[)!a]$/.test(e) : VALUE_END.test(e)) e += "*";
  }
  if (e.length + text.length > MAX_LENGTH) return;
  c.expr = e + text;
}

// One key press. Keys: digits, ".", "(", ")", ",", "+", "-", "*", "/", "^",
// "!", "%" (mod), "sq" (x²), a FUNCS letter, "ans", "back", "clear" and "=".
export function press(c, key) {
  c.error = "";
  if (key === "clear") { c.expr = ""; c.fresh = false; return c; }
  if (key === "=") return equals(c);
  if (key === "back") {
    c.expr = c.fresh ? "" : c.expr.slice(0, FN_OPEN.test(c.expr) ? -2 : -1);
    c.fresh = false;
    return c;
  }
  if (key === "ans" && !c.ans) return c;
  if (c.fresh) {
    // Right after "=": a sign carries the result on, anything else starts over.
    c.expr = ["+", "-", "*", "/", "^", "%", "!", "sq"].includes(key) ? ANS : "";
    c.fresh = false;
  }
  append(c, key === "ans" ? ANS : key);
  return c;
}

// Paste an earlier result (tapped on the tape) into the line.
export function insert(c, v) {
  c.error = "";
  if (c.fresh) { c.expr = ""; c.fresh = false; }
  const text = v.f ? v.f.toString() : decimal(v.x, 10);
  append(c, /^\d[\d.]*$/.test(text) ? text : `(${text})`, true);
  return c;
}

function equals(c) {
  if (c.fresh || !c.expr) return c;
  const { v, error } = evaluate(c);
  if (!v) { c.error = error; return c; }
  c.tape.push({ expr: closeParens(c.expr), v });
  if (c.tape.length > TAPE_KEEP) c.tape.shift();
  c.ans = v;
  c.expr = "";
  c.fresh = true;
  return c;
}

// A short reason a line can't be worked out, when no step gave a better one.
export function whyNot(expr) {
  if (/[CPRLGglfc]?\($/.test(expr)) return "Put a number inside the brackets.";
  if (WANTS_VALUE.test(expr)) return "It ends in a sign. Add a number or delete the sign.";
  return "Can't work that out. Check for a typo.";
}

// ---------- display ----------

const SHOW = { "*": "×", "-": "−", "%": " mod ", a: "Ans", ...Object.fromEntries(Object.entries(FUNCS).map(([k, f]) => [k, f.show])) };
export const shown = (expr) => [...expr].map((ch) => SHOW[ch] ?? ch).join("");

const decimal = (x, digits) => String(Number(x.toPrecision(digits)));

// A decimal next to a result: "= 0.375" when exact, "≈ 0.421296" when not.
// Empty for whole numbers and for values too big to show as a decimal.
export function decimalText(v) {
  if (v.f?.isInt()) return "";
  const x = toNumber(v);
  if (!Number.isFinite(x)) return "";
  const s = decimal(x, 6);
  const same = v.f && !s.includes("e") && parseAnswer(s)?.value.eq(v.f);
  return `${same ? "=" : "≈"} ${s}`;
}

// Fractions with huge parts read better as a decimal.
export const showsAsFraction = (v) => !!v.f && v.f.n.toString().length <= 12 && v.f.d.toString().length <= 12;

// What "Use" writes into the answer box. Exact results go in exactly (91/216,
// not a rounded decimal); approximate ones as a 10-digit decimal, which the
// answer box accepts when it rounds to the true value.
export function answerText(v) {
  if (v.f) {
    const s = v.f.toString();
    if (s.length <= 30) return s;
  }
  return decimal(toNumber(v), 10);
}
