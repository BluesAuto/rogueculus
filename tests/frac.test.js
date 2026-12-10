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
