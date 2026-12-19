// The scratch calculator: exact results, every function, the key handling,
// and a worked line for every topic so a new topic can't ship without one.

import { test } from "node:test";
import assert from "node:assert/strict";
import * as C from "../js/calc.js";
import { Frac, F, evaluateExpression, checkAnswer } from "../js/frac.js";
import { TOPICS, SKILL_BY_ID } from "../js/skills/index.js";
import { makeRng } from "../js/rng.js";

// "C 11 , 3 =" presses C, 1, 1, comma, 3, equals. Numbers are split into digits.
function keys(line) {
  const c = C.newCalc();
  for (const tok of line.trim().split(/\s+/)) {
    if (/^[\d.]+$/.test(tok)) for (const ch of tok) C.press(c, ch);
    else C.press(c, tok);
  }
  return c;
}
const valueOf = (line) => C.current(keys(line));
const exactly = (line, expected) => {
  const v = valueOf(line);
  assert.ok(v?.f, `${line} should work out exactly, got ${v ? `≈ ${v.x}` : keys(line).error}`);
  assert.ok(v.f.eq(expected), `${line} gave ${v.f}, expected ${expected}`);
};
const roughly = (line, x) => {
  const v = valueOf(line);
  assert.ok(v && !v.f, `${line} should be approximate`);
  assert.ok(Math.abs(v.x - x) < 1e-9, `${line} gave ${v.x}, expected about ${x}`);
};

test("arithmetic is exact and follows the answer box's precedence", () => {
  exactly("1 - ( 3 / 4 ) ^ 4 =", new Frac(175, 256));
  exactly("0.1 + 0.2 =", new Frac(3, 10));
  exactly("2 ^ 3 ^ 2 =", F(512));
  exactly("- 3 ^ 2 =", F(-9));
  exactly("2 ( 3 + 4 ) =", F(14));
  exactly("7 ! / ( 2 ! 2 ! ) =", F(1260));
  exactly("25 ! / 23 ! =", F(600)); // past the answer box's 20! limit
});

test("matches the answer box on random expressions", () => {
  const rng = makeRng(99);
  const atom = () => (rng.next() < 0.3 ? `(${expr(1)})` : String(rng.int(0, 9)) + (rng.next() < 0.1 ? "!" : ""));
  const expr = (d = 0) => {
    let s = (rng.next() < 0.15 ? "-" : "") + atom();
    for (let k = rng.int(0, d ? 1 : 3); k > 0; k--) s += rng.pick(["+", "-", "*", "/", "^"]) + atom();
    return s;
  };
  let compared = 0;
  for (let n = 0; n < 3000; n++) {
    const s = expr();
    const box = evaluateExpression(s);
    if (!box) continue;
    const c = C.newCalc();
    c.expr = s;
    const { v } = C.evaluate(c);
    assert.ok(v?.f && v.f.eq(box), `${s}: calculator ${v?.f ?? v?.x}, answer box ${box}`);
    compared++;
  }
  assert.ok(compared > 1500, `only ${compared} expressions compared`);
});

test("counting functions", () => {
  exactly("C 11 , 3 =", F(165));
  exactly("C 52 , 5 =", F(2598960));
  exactly("C 5 , 7 =", F(0));
  exactly("P 6 , 3 =", F(120));
  exactly("P 10 , 0 =", F(1));
  assert.match(keys("C 5.5 , 2 =").error, /whole numbers/);
  assert.match(keys("C 5 =").error, /two numbers/);
});

test("roots and powers stay exact when they can", () => {
  exactly("R 121 =", F(11));
  exactly("R 9 / 4 =", new Frac(3, 2));
  exactly("4 ^ ( 3 / 2 ) =", F(8));
  exactly("8 ^ ( - 2 / 3 ) =", new Frac(1, 4));
  exactly("( - 8 ) ^ ( 1 / 3 ) =", F(-2));
  roughly("R 2 =", Math.SQRT2);
  roughly("2 ^ 0.5 =", Math.SQRT2);
  assert.match(keys("R - 4 =").error, /negative/);
  assert.match(keys("( - 4 ) ^ ( 1 / 2 ) =").error, /negative/);
});

test("logs are exact for whole powers", () => {
  exactly("L 32 =", F(5));
  exactly("L 1 / 8 =", F(-3));
  exactly("G 3 , 81 =", F(4));
  exactly("G 10 , 0.001 =", F(-3));
  roughly("L 723 =", Math.log2(723));
  exactly("f L 723 ) ) + 1 =", F(10)); // binary search on 723 items
  assert.match(keys("G 1 , 5 =").error, /base/);
  assert.match(keys("L 0 =").error, /above 0/);
});

test("number theory functions", () => {
  exactly("47 % 5 =", F(2));
  exactly("( - 7 ) % 3 =", F(2)); // 0 to m − 1, never negative
  exactly("56 * 25 % 5 =", F(0));
  exactly("2 ^ 483 % 11 =", F(8));
  exactly("g 12 , 18 =", F(6));
  exactly("g 12 , 18 , 8 =", F(2));
  exactly("l 4 , 6 =", F(12));
  exactly("l 12 , 84 =", F(84));
  assert.match(keys("7.5 % 2 =").error, /whole numbers/);
  assert.match(keys("7 % 0 =").error, /mod 0/);
});

test("floor and ceiling, including negatives and near-integers", () => {
  exactly("f 7 / 2 =", F(3));
  exactly("f - 7 / 2 =", F(-4));
  exactly("c 7 / 2 =", F(4));
  exactly("c - 7 / 2 =", F(-3));
  exactly("c 677 / 26 =", F(27));
  exactly("f R 2 ) * R 2 ) ) =", F(2)); // 2.0000000000000004 floors to 2, not 1
});

test("keys tidy the line as you type", () => {
  assert.equal(keys("3 + *").expr, "3*", "a second sign replaces the first");
  assert.equal(keys("3 * -").expr, "3*-", "minus after times is a negative number");
  assert.equal(keys("* 3").expr, "3", "a line can't start with ×");
  assert.equal(keys("1.5.2").expr, "1.52", "one decimal point per number");
  assert.equal(keys(". 5").expr, "0.5");
  assert.equal(keys("( 4 , 5").expr, "(45", "commas only go inside two-number functions");
  assert.equal(keys("R 4 ,").expr, "R(4", "√ takes one number");
  assert.equal(keys("C 10 back back back").expr, "", "⌫ removes a function as one unit");
  assert.equal(keys("2 C").expr, "2*C(", "× is written out before a function");
  assert.equal(keys(")").expr, "", "no closing bracket without an open one");
  exactly("( 2 + 3 =", F(5)); // open brackets close for you
  assert.equal(C.shown("C(10,3)*a%7-1"), "C(10,3)×Ans mod 7−1");
});

test("Ans and the tape", () => {
  exactly("7 * 6 = + 1 =", F(43)); // a sign right after = carries the result on
  exactly("7 * 6 = 5 =", F(5)); // a digit starts over
  exactly("2 = ans ans =", F(4)); // Ans Ans is Ans × Ans
  exactly("2 - 0.25 * 2 * ( 2 - 3 ) = ans - 0.25 * 2 * ( ans - 3 ) =", new Frac(11, 4)); // two gradient steps
  const c = keys("24 = 5");
  C.insert(c, c.tape[0].v);
  assert.equal(c.expr, "5*24", "a pasted 24 after 5 is 5 × 24, not 524");
  const d = keys("1 / 6 =");
  C.insert(d, d.tape[0].v);
  assert.equal(d.expr, "(1/6)");
  const e = C.newCalc();
  for (let k = 0; k < 12; k++) { C.press(e, "1"); C.press(e, "="); }
  assert.equal(e.tape.length, 8, "the tape keeps the last 8");
  assert.equal(keys("ans").expr, "", "Ans does nothing before the first =");
});

test("errors say what's wrong", () => {
  assert.match(keys("5 / 0 =").error, /divide by 0/);
  assert.match(keys("3 + =").error, /ends in a sign/);
  assert.match(keys("250 ! =").error, /200!/);
  assert.match(keys("9 ^ 9 ^ 9 =").error, /too big/);
  const c = keys("3 + =");
  assert.equal(c.tape.length, 0, "a failed = adds nothing to the tape");
  C.press(c, "4");
  assert.equal(c.error, "", "the next key clears the error");
});

test("Use writes something the answer box accepts", () => {
  for (const [line, answer] of [["1 / 6 =", new Frac(1, 6)], ["C 11 , 3 =", F(165)], ["( - 7 ) / 6 =", new Frac(-7, 6)], ["( R 2 ) * R 8 ) ) / 2 =", F(2)]]) {
    const text = C.answerText(valueOf(line));
    assert.ok(checkAnswer(text, answer), `${line} → "${text}" should count as ${answer}`);
  }
  assert.equal(C.answerText(valueOf("1 / 6 =")), "1/6", "exact results go in as fractions");
  assert.equal(C.decimalText(valueOf("3 / 8 =")), "= 0.375");
  assert.equal(C.decimalText(valueOf("1 / 3 =")), "≈ 0.333333");
  assert.equal(C.decimalText(valueOf("12 =")), "");
});

test("locked keys point at real skills, and numbersOnly skills aren't listed", () => {
  for (const [id, locked] of Object.entries(C.LOCKED)) {
    assert.ok(SKILL_BY_ID[id], `${id} is not a skill`);
    assert.ok(!SKILL_BY_ID[id].numbersOnly, `${id} has no calculator at all, so it needs no locks`);
    for (const k of locked) assert.ok(k === "%" || C.FUNCS[k], `${k} is not a calculator key`);
  }
});

// One worked line per topic, from a real question form. A topic without a
// line here fails, so new topics get checked against the calculator too.
const RECIPES = [
  ["f.linear", "x + 7 = −5x", "- 7 / ( 1 + 5 ) =", new Frac(-7, 6)],
  ["f.percent", "₱40 rose to ₱50: percent increase", "( 50 - 40 ) / 40 * 100 =", F(25)],
  ["f.sum", "1 + 3 + 3² + 3³", "( 3 ^ 4 - 1 ) / ( 3 - 1 ) =", F(40)],
  ["s.card", "|A ∪ B ∪ C| by inclusion-exclusion", "10 + 4 + 10 - 2 - 6 - 4 + 2 =", F(14)],
  ["s.power", "subsets of {1..6} with 1, without 2", "2 ^ 4 =", F(16)],
  ["c.comb", "3 of 11 toppings", "C 11 , 3 =", F(165)],
  ["c.perm", "top 3 of 6 runners", "P 6 , 3 =", F(120)],
  ["c.anagram", "arrangements of CANNON", "6 ! / 3 ! =", F(120)],
  ["c.range", "posts every 4 m on a 20 m fence", "f 20 / 4 ) + 1 =", F(6)],
  ["p.complement", "at least one of 4 servers down at 1/4", "1 - ( 1 - 1 / 4 ) ^ 4 =", new Frac(175, 256)],
  ["p.coins", "at least 4 heads in 6 flips", "( C 6 , 4 ) + C 6 , 5 ) + C 6 , 6 ) ) / 2 ^ 6 =", new Frac(11, 32)],
  ["p.draw", "one of each from 5 black, 1 white", "2 * 5 / 6 * 1 / 5 =", new Frac(1, 3)],
  ["b.ops", "for i in range(n): for j in range(i+1), n = 10", "10 * 11 / 2 =", F(55)],
  ["la.vec", "length of (−2, 6, −9)", "R 2 sq + 6 sq + 9 sq =", F(11)],
  ["la.eigen", "larger eigenvalue of [[5,1],[2,4]]", "( 9 + R 9 sq - 4 * 18 ) ) / 2 =", F(6)],
  ["la.det", "det of a triangular 3×3", "2 * 3 * - 1 =", F(-6)],
  ["n.inverse", "2x ≡ 1 (mod 23), by Fermat", "2 ^ 21 % 23 =", F(12)],
  ["n.divisors", "divisors of 360 = 2³·3²·5", "( 3 + 1 ) ( 2 + 1 ) ( 1 + 1 ) =", F(24)],
  ["g.count", "edges of the complete graph K6", "6 * 5 / 2 =", F(15)],
  ["d.power", "f(x) = 6√x + 1/x, f′(4)", "3 / R 4 ) - 1 / 4 sq =", new Frac(23, 16)],
  ["d.gd", "two steps on (w − 3)², η = 0.25, from 2", "2 - 0.25 * 2 * ( 2 - 3 ) = ans - 0.25 * 2 * ( ans - 3 ) =", new Frac(11, 4)],
  ["st.bayes", "fraud flagged: 1%, 80% caught, 1% false alarms", "0.01 * 0.8 / ( 0.01 * 0.8 + 0.99 * 0.01 ) =", new Frac(80, 179)],
  ["st.spread", "SD after ×2 + 10, variance 25", "R 25 ) * 2 =", F(10)],
  ["st.mean", "16 becomes 66 in 4 values: mean rise", "( 66 - 16 ) / 4 =", new Frac(25, 2)],
  ["r.closed", "a₀ = 0, aₙ = 3aₙ₋₁ + 2, a₅", "3 ^ 5 - 1 =", F(242)],
  ["rf.funcs", "onto maps from 5 tasks to 4 workers", "4 ^ 5 - C 4 , 1 ) * 3 ^ 5 + C 4 , 2 ) * 2 ^ 5 - C 4 , 3 ) =", F(240)],
  ["rf.pigeon", "people to force shared initials", "26 sq + 1 =", F(677)],
  ["t.size", "nodes in a perfect binary tree of height 5", "2 ^ 6 - 1 =", F(63)],
  ["ba.bits", "13 << 3", "13 * 2 ^ 3 =", F(104)],
  ["fa.strings", "strings of length 1 to 4 over {a, b, c}", "( 3 ^ 5 - 3 ) / ( 3 - 1 ) =", F(120)],
];

test("every topic has a worked calculator line", () => {
  const topics = new Set(RECIPES.map(([id]) => SKILL_BY_ID[id].topic));
  for (const t of TOPICS) assert.ok(topics.has(t.id), `no calculator line for the ${t.name} topic`);
  for (const [id, what, line, answer] of RECIPES) {
    const locked = C.LOCKED[id] ?? [];
    assert.ok(!SKILL_BY_ID[id].numbersOnly, `${id} has no calculator`);
    for (const k of line.split(/\s+/)) assert.ok(!locked.includes(k), `${id} (${what}) uses a key locked there`);
    const v = valueOf(line);
    assert.ok(v, `${id} (${what}): ${line} didn't work out (${keys(line).error})`);
    assert.ok(checkAnswer(C.answerText(v), answer), `${id} (${what}): got ${C.answerText(v)}, expected ${answer}`);
  }
});
