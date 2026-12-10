import { test } from "node:test";
import assert from "node:assert/strict";
import { Frac, F, parseAnswer, checkAnswer } from "../js/frac.js";

test("fractions reduce and compare", () => {
  assert.ok(new Frac(2, 12).eq(new Frac(1, 6)));
  assert.equal(new Frac(-3, -9).toString(), "1/3");
  assert.equal(new Frac(3, -9).toString(), "-1/3");
  assert.equal(F(1).sub(new Frac(5, 6).pow(3)).toString(), "91/216");
});

test("parser accepts integers, fractions, decimals", () => {
  assert.ok(parseAnswer("12").value.eq(F(12)));
  assert.ok(parseAnswer("−5").value.eq(F(-5)));
  assert.ok(parseAnswer("5/36").value.eq(new Frac(5, 36)));
  assert.ok(parseAnswer(".25").value.eq(new Frac(1, 4)));
  assert.equal(parseAnswer("1/0"), null);
  assert.equal(parseAnswer("abc"), null);
  assert.equal(parseAnswer(""), null);
  assert.equal(parseAnswer("1/2/3"), null);
});

test("answer checking", () => {
  const sixth = new Frac(1, 6);
  assert.ok(checkAnswer("1/6", sixth));
  assert.ok(checkAnswer("2/12", sixth));
  assert.ok(checkAnswer("0.17", sixth));
  assert.ok(checkAnswer("0.167", sixth));
  assert.ok(!checkAnswer("0.2", sixth), "1 decimal place is too coarse for 1/6");
  assert.ok(!checkAnswer("0.16", sixth));
  assert.ok(checkAnswer("0.5", new Frac(1, 2)));
  assert.ok(checkAnswer("2.5", new Frac(5, 2)));
  assert.ok(checkAnswer("-2.5", new Frac(-5, 2)));
  assert.ok(!checkAnswer("7", F(6)));
});

import { evaluateExpression } from "../js/frac.js";

test("expressions evaluate exactly", () => {
  const ev = (s) => evaluateExpression(s)?.toString() ?? null;
  assert.equal(ev("7!/(2!2!)"), "1260");
  assert.equal(ev("1-(5/6)^3"), "91/216");
  assert.equal(ev("8*7*6/3!"), "56");
  assert.equal(ev("2^10"), "1024");
  assert.equal(ev("(1/2)(1/3)"), "1/6");
  assert.equal(ev("2(3+4)"), "14");
  assert.equal(ev("-2^2"), "-4", "unary minus binds looser than ^, like in math");
  assert.equal(ev("2^-1"), "1/2");
  assert.equal(ev("3×4−5"), "7");
  assert.equal(ev("10/4"), "5/2");
  assert.equal(ev("0.5*4"), "2");
  assert.equal(ev("2^3^2"), "512", "^ is right-associative");
  assert.equal(ev("5!"), "120");
  assert.equal(ev("3!!"), "720");
});

test("bad or huge expressions are rejected, not crashed on", () => {
  for (const bad of ["", "(", "2+", "1/0", "99!", "2^1000", "2.5!", "abc", "((1)", "1)", "2^0.5", "/3", "0^-1"]) {
    assert.equal(evaluateExpression(bad), null, bad);
  }
});

test("expressions as answers", () => {
  assert.ok(checkAnswer("7!/(2!2!)", F(1260)));
  assert.ok(checkAnswer("1-(5/6)^3", new Frac(91, 216)));
  assert.ok(!checkAnswer("1-(5/6)^2", new Frac(91, 216)));
  assert.ok(checkAnswer("1/6*0.5", new Frac(1, 12)));
});

test("numbers-only skills reject expressions", () => {
  assert.ok(checkAnswer("50", F(50), { allowExpr: false }));
  assert.ok(checkAnswer("5/6", new Frac(5, 6), { allowExpr: false }));
  assert.ok(!checkAnswer("2+3*16", F(50), { allowExpr: false }));
  assert.ok(checkAnswer("2+3*16", F(50)));
});

test("negative decimals round the same way as positive ones", () => {
  const v = F(-19, 16); // -1.1875
  assert.ok(checkAnswer("-1.188", v));
  assert.ok(checkAnswer("-1.19", v));
  assert.ok(!checkAnswer("-1.18", v));
  assert.ok(checkAnswer("2.4", F(12, 5)), "exact short decimals still count");
});
