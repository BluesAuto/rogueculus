// Animated lessons for Sets & logic.

import { stage, at, scene, R, C, L, T, A, box, dot, chips, spread } from "./kit.js";

const TF = (v) => (v ? "T" : "F");
const tc = (v) => (v ? "f-green" : "f-red");

export const logicLessons = {
  "s.card": (s) => {
    const ca = C(128, 96, 64, "f-none s-blue thick"), cb = C(192, 96, 64, "f-none s-green thick");
    const items = [[98, 78, "1"], [98, 116, "2"], [160, 78, "3"], [160, 116, "4"], [224, 97, "5"]];
    const nums = items.map(([x, y, t]) => dot(x, y, t, "f-panel s-gold", 13, "", 14)).join("");
    return stage(196,
      ca + cb + T(70, 30, "A", "f-blue", 16) + T(250, 30, "B", "f-green", 16) + at(s, 0, nums, "pop", 0.2) +
      scene(s, 0, [
        [C(128, 96, 64, "f-gold faint") + C(192, 96, 64, "f-gold faint"), "blink", 0.9],
        [T(160, 186, "A ∪ B = everything in either: {1, 2, 3, 4, 5}", "f-gold", 13), "fade", 1.3],
      ]) +
      scene(s, 1, [
        [T(46, 172, "|A| = 4", "f-blue", 14), "fade", 0.1],
        [T(274, 172, "|B| = 3", "f-green", 14), "fade", 0.6],
        [C(160, 78, 16, "f-none s-red thick") + C(160, 116, 16, "f-none s-red thick") + T(160, 22, "3 and 4 counted twice", "f-red", 12), "blink", 1.1],
        [T(160, 188, "4 + 3 − 2 = 5", "f-gold", 16), "pop", 1.9],
      ]));
  },

  "s.power": (s) => {
    const lv = [[160], [90, 230], [55, 125, 195, 265], spread(8, 37, 283)];
    const ys = [24, 62, 104, 146];
    const leaves = ["abc", "ab", "ac", "a", "bc", "b", "c", "∅"];
    const edges = (k) => lv[k].map((x, i) => {
      const inn = L(x, ys[k] + 6, lv[k + 1][2 * i], ys[k + 1] - 6, "s-gold"), out = L(x, ys[k] + 6, lv[k + 1][2 * i + 1], ys[k + 1] - 6, "s-muted dash");
      return inn + out;
    }).join("");
    const nodes = (k) => lv[k].map((x) => `<circle cx="${x}" cy="${ys[k]}" r="5" class="f-gold"/>`).join("");
    return stage(196,
      nodes(0) + T(8, 48, "a?", "f-muted", 12, "start") + at(s, 1, T(8, 90, "b?", "f-muted", 12, "start") + T(8, 132, "c?", "f-muted", 12, "start"), "fade") +
      at(s, 0, edges(0) + nodes(1), "draw", 0.2) +
      scene(s, 0, [[T(112, 40, "in", "f-gold", 12) + T(210, 40, "out", "f-muted", 12), "fade", 0.9], [T(160, 150, "each element: in or out, 2 choices", "f-muted", 13), "fade", 1.4]]) +
      at(s, 1, edges(1) + nodes(2), "draw", 0.2) + at(s, 1, edges(2) + nodes(3), "draw", 1.0) +
      at(s, 1, lv[3].map((x, i) => T(x, 172, leaves[i], i === 7 ? "f-muted" : "f-gold", 13)).join(""), "fade", 1.8) +
      scene(s, 1, [[T(160, 192, "every path down picks one subset", "f-muted", 12), "fade", 2.2]]) +
      scene(s, 2, [[R(18, 158, 284, 22, "f-none s-gold", 6), "blink", 0], [T(160, 194, "2 × 2 × 2 = 2³ = 8 subsets", "f-gold", 14), "pop", 0.5]]));
  },

  "l.truth": (s) => {
    const rows = [[1, 1], [1, 0], [0, 1], [0, 0]], xs = [100, 160, 230], y0 = 58, dy = 28;
    const head = T(xs[0], 32, "p", "", 15) + T(xs[1], 32, "q", "", 15) + T(xs[2], 32, "p → q", "f-gold", 15) + L(70, 40, 260, 40, "s-muted thin");
    const pq = rows.map(([p, q], i) => T(xs[0], y0 + i * dy + 5, TF(p), "f-muted", 15) + T(xs[1], y0 + i * dy + 5, TF(q), "f-muted", 15)).join("");
    const val = (i) => T(xs[2], y0 + i * dy + 5, TF(!(rows[i][0] && !rows[i][1])), tc(!(rows[i][0] && !rows[i][1])), 16);
    return stage(190, head + pq +
      at(s, 0, R(72, y0 + dy - 16, 186, 24, "f-red faint", 6), "blink", 0.3) + at(s, 0, val(1), "pop", 0.8) +
      scene(s, 0, [[T(160, 176, "false only when p is true and q is false", "f-red", 13), "fade", 1.1]]) +
      [0, 2, 3].map((i, j) => at(s, 1, val(i), "pop", 0.2 + j * 0.4)).join("") +
      scene(s, 1, [[T(160, 176, "every other row is true", "f-green", 13), "fade", 1.4]]) +
      [0, 2, 3].map((i, j) => at(s, 2, T(276, y0 + i * dy + 5, "✓", "f-green", 16), "pop", 0.2 + j * 0.3)).join("") +
      scene(s, 2, [[T(160, 176, "3 of the 4 rows are true", "f-gold", 15), "fade", 1.2]]));
  },

  "l.equiv": (s) => {
    const rows = [[1, 1], [1, 0], [0, 1], [0, 0]], y0 = 54, dy = 28;
    const cols = [
      ["p → q", 106, ([p, q]) => !p || q], ["¬q → ¬p", 164, ([p, q]) => q || !p],
      ["q → p", 224, ([p, q]) => !q || p], ["¬p ∨ q", 284, ([p, q]) => !p || q],
    ];
    const col = ([name, x, fn], color = "") => T(x, 28, name, color, 13) + rows.map((r, i) => T(x, y0 + i * dy + 5, TF(fn(r)), tc(fn(r)), 15)).join("");
    const base = T(28, 28, "p", "", 14) + T(56, 28, "q", "", 14) + L(12, 36, 312, 36, "s-muted thin") +
      rows.map(([p, q], i) => T(28, y0 + i * dy + 5, TF(p), "f-muted", 14) + T(56, y0 + i * dy + 5, TF(q), "f-muted", 14)).join("");
    return stage(190, base + col(cols[0], "f-gold") +
      at(s, 0, col(cols[1], "f-blue"), "fade", 0.4) +
      scene(s, 0, [[R(80, 40, 112, 112, "f-green faint", 8), "blink", 1.0], [T(160, 178, "contrapositive: same in every row ✓", "f-green", 13), "fade", 1.4]]) +
      at(s, 1, col(cols[2], "f-muted"), "fade", 0.2) +
      scene(s, 1, [
        [R(200, y0 + dy - 16, 48, 24, "f-red soft", 6) + R(200, y0 + 2 * dy - 16, 48, 24, "f-red soft", 6), "blink", 0.8],
        [T(160, 178, "converse differs in 2 rows ✗", "f-red", 13), "fade", 1.2],
      ]) +
      at(s, 2, col(cols[3], "f-blue"), "fade", 0.2) +
      scene(s, 2, [[R(84, 40, 44, 112, "f-green faint", 8) + R(262, 40, 44, 112, "f-green faint", 8), "blink", 0.8], [T(160, 178, "p → q matches ¬p ∨ q too ✓", "f-green", 13), "fade", 1.2]]));
  },

  "l.negate": (s) => {
    const neg = ["¬", "f-red s-red", "f-dark"];
    const r0 = chips(160, 16, [neg, ["∀x"], ["∃y"], ["P(x,y)"]], { size: 17, h: 32 });
    const r1 = chips(160, 66, [["∃x", "f-gold s-gold", "f-dark"], neg, ["∃y"], ["P(x,y)"]], { size: 17, h: 32 });
    const r2 = chips(160, 116, [["∃x"], ["∀y", "f-gold s-gold", "f-dark"], ["¬P(x,y)", "f-red s-red", "f-dark"]], { size: 17, h: 32 });
    const pic = (ox, bad) => {
      const X = [ox + 28, ox + 28, ox + 28], Y = [62, 100, 138], Ry = [62, 100, 138];
      let g = "";
      for (let i = 0; i < 3; i++) g += dot(X[i], Y[i], `x${i + 1}`, bad === i ? "f-panel s-red" : "f-panel s-gold", 12, "", 11) + dot(ox + 108, Ry[i], `y${i + 1}`, "f-panel s-blue", 12, "", 11);
      const links = [[0, 1], [1, 0], [2, 2]].filter(([i]) => i !== bad);
      g += links.map(([i, j]) => A(X[i] + 13, Y[i], ox + 94, Ry[j], "s-green thin", 6)).join("");
      return g;
    };
    return stage(196,
      (s <= 1 ? r0.svg : "") +
      scene(s, 0, [[r1.svg, "slide", 0.4, { dy: -40 }], [T(160, 128, "push ¬ inward: ∀ flips to ∃", "f-gold", 13), "fade", 1.1], [T(160, 152, "\"not for every x\" = \"for some x, not\"", "f-muted", 12), "fade", 1.6]]) +
      (s === 1 ? r1.svg + at(s, 1, r2.svg, "slide", 0.4, { dy: -40 }) : "") +
      scene(s, 1, [[T(160, 176, "push again: ∃ flips to ∀, and ¬ lands on P", "f-gold", 13), "fade", 1.1]]) +
      scene(s, 2, [
        [T(80, 22, "∀x ∃y P", "f-green", 14) + T(80, 40, "everyone has a partner", "f-muted", 11) + pic(26), "fade", 0],
        [T(240, 22, "∃x ∀y ¬P", "f-red", 14) + T(240, 40, "someone has none", "f-muted", 11) + pic(186, 1), "fade", 0.8],
        [C(214, 100, 17, "f-none s-red thick"), "blink", 1.4],
        [T(160, 186, "one partner-less x is enough to break \"every\"", "f-muted", 12), "fade", 1.8],
      ]));
  },
};
