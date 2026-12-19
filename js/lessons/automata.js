// Animated lessons for Automata and languages.

import { stage, at, scene, C, L, P, T, A, box, chips, travel } from "./kit.js";

const SUB = "₀₁₂₃";
// A state: a circle, doubled when accepting.
const state = (p, q, { accept = false, c = "f-panel s-gold", tc = "" } = {}) =>
  C(p[0], p[1], 17, c) + (accept ? C(p[0], p[1], 13, `f-none ${c.split(" ").find((k) => k.startsWith("s-"))}`) : "") + T(p[0], p[1] + 5, `q${SUB[q]}`, tc, 14);
// An arrow from state p to state q, bent sideways by `bend`, with a label at the bend.
function arrow(p, q, label, bend = 0, c = "s-muted", lc = "f-muted") {
  const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, d = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const nx = -(q[1] - p[1]) / d, ny = (q[0] - p[0]) / d;
  const cx = mx + nx * bend, cy = my + ny * bend;
  const off = bend === 0 ? -12 : bend / 2 + Math.sign(bend) * 11; // the label sits just outside the curve
  const unit = (x, y, fx, fy) => { const l = Math.hypot(fx - x, fy - y); return [(fx - x) / l, (fy - y) / l]; };
  const [sx, sy] = unit(p[0], p[1], cx, cy), [ex, ey] = unit(q[0], q[1], cx, cy);
  const x1 = p[0] + sx * 18, y1 = p[1] + sy * 18, x2 = q[0] + ex * 19, y2 = q[1] + ey * 19;
  const hx = q[0] + ex * 27, hy = q[1] + ey * 27; // a point just before the tip, for the arrowhead's direction
  return P(`M${x1.toFixed(1)},${y1.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${hx.toFixed(1)},${hy.toFixed(1)}`, c) + A(hx, hy, x2, y2, c, 8) +
    T(mx + nx * off, my + ny * off + 5, label, lc, 13);
}
// A loop on top of (or under, with dir = 1) a state.
function loop(p, label, dir = -1, c = "s-muted", lc = "f-muted") {
  const [x, y] = p, k = dir;
  return P(`M${x - 8},${y + k * 15} C${x - 26},${y + k * 52} ${x + 26},${y + k * 52} ${x + 10},${y + k * 18}`, c) +
    A(x + 14, y + k * 28, x + 9, y + k * 18, c, 7) + T(x, y + k * 50 + (k < 0 ? 0 : 10), label, lc, 13);
}
const startArrow = (p) => A(p[0] - 46, p[1], p[0] - 19, p[1], "s-text", 8);

export const automataLessons = {
  "fa.strings": (s) => {
    const row = (y, items, c = "f-panel s-muted", tc = "", size = 12) => chips(190, y, items.map((t) => [t, c, tc]), { size, h: 22, gap: 4, minW: 22 }).svg;
    const L3 = ["aaa", "aab", "aba", "…", "bbb"];
    const pairs = [["a", "b", "ab"], ["a", "bb", "abb"], ["ab", "b", "abb"], ["ab", "bb", "abbb"]];
    return stage(196,
      scene(s, 0, [
        [T(120, 26, "1st", "f-muted", 11) + T(200, 26, "2nd", "f-muted", 11) + box(105, 34, 30, 26, "a") + box(105, 66, 30, 26, "b") + box(185, 34, 30, 26, "a") + box(185, 66, 30, 26, "b"), "fade", 0.1],
        [T(160, 70, "×", "f-gold", 18), "pop", 0.5],
        [chips(160, 112, ["aa", "ab", "ba", "bb"].map((t) => [t, "f-panel s-gold", ""]), { size: 14, h: 26 }).svg, "pop", 0.9],
        [T(160, 168, "2 × 2 = 4", "", 13), "fade", 1.3],
        [T(160, 188, "length n: 2ⁿ strings", "f-gold", 14), "fade", 1.6],
      ]) +
      (s === 1 ? [["ε"], ["a", "b"], ["aa", "ab", "ba", "bb"], L3].map((items, n) =>
        at(s, 1, T(28, 42 + n * 32, `${n}`, "f-muted", 13, "start") + row(26 + n * 32, items) + T(312, 42 + n * 32, String(2 ** n), "f-gold", 14, "end"), "fade", 0.2 + n * 0.5)).join("") : "") +
      scene(s, 1, [[T(28, 22, "length", "f-muted", 10, "start"), "fade", 0.1], [T(160, 184, "1 + 2 + 4 + 8 = 15", "f-gold", 15), "pop", 2.4]]) +
      scene(s, 2, [
        [T(160, 22, "L₁ = {a, ab},  L₂ = {b, bb}", "", 13), "fade", 0.1],
        [pairs.map(([x, y, xy], i) => T(70, 54 + i * 28, `${x} · ${y}`, "f-muted", 13) + A(110, 50 + i * 28, 150, 50 + i * 28, "s-muted", 6) +
          T(160, 54 + i * 28, xy, xy === "abb" ? "f-red" : "f-green", 15, "start")).join(""), "fade", 0.5],
        [T(300, 96, "abb twice!", "f-red", 12, "end"), "fade", 1.4],
        [T(160, 184, "4 pairs, but only 3 strings", "f-gold", 14), "fade", 1.9],
      ]));
  },

  "fa.run": (s) => {
    const p = [[60, 96], [160, 96], [260, 96]];
    const hot = (from, to) => s === 0 && from === 0 && to === 1;
    const diagram = startArrow(p[0]) + loop(p[0], "0") + arrow(p[0], p[1], "1", 0, hot(0, 1) ? "s-gold thick" : "s-muted", hot(0, 1) ? "f-gold" : "f-muted") + loop(p[1], "1") +
      arrow(p[1], p[2], "0", 0) + arrow(p[2], p[1], "1", -34) + arrow(p[2], p[0], "0", -100);
    const end = s === 2 ? 1 : -1;
    const states = p.map((q, i) => state(q, i, { accept: i === 2, c: end === i ? "f-gold s-gold" : "f-panel s-gold", tc: end === i ? "f-dark" : "" })).join("");
    const way = [p[0], p[1], p[2], p[1]].map(([x, y]) => [x - p[1][0], y - p[1][1]]);
    return stage(204, diagram + states +
      scene(s, 0, [[T(160, 22, "row q₀, column 1  →  q₁", "f-gold", 13), "fade", 0.4], [T(160, 196, "one state at a time; each symbol picks the next", "f-muted", 11), "fade", 1.0]]) +
      (s === 1 ? at(s, 1, travel(way, C(p[1][0], p[1][1] - 24, 6, "f-gold"), 3, 0.4), "fade", 0) +
        [["1", 0.4], ["0", 1.4], ["1", 2.4]].map(([b, d], i) => at(s, 1, chips(160 + (i - 1) * 32, 176, [[b, "f-gold s-gold", "f-dark"]], { size: 14, h: 24 }).svg, "pop", d + 0.4)).join("") : "") +
      scene(s, 1, [[T(160, 22, "q₀ → q₁ → q₂ → q₁", "f-gold", 14), "fade", 3.4]]) +
      scene(s, 2, [
        [T(160, 22, "ends in q₁: not accepting, so 101 is rejected", "", 12), "fade", 0.2],
        [T(160, 186, "double circle = accepting: this machine accepts …10", "f-muted", 11), "fade", 0.9],
      ]));
  },

  "fa.count": (s) => {
    const p = [[50, 96], [130, 96]];
    const diagram = startArrow(p[0]) + loop(p[0], "0") + loop(p[1], "0") + arrow(p[0], p[1], "1", -26) + arrow(p[1], p[0], "1", -26) +
      state(p[0], 0, { accept: true }) + state(p[1], 1);
    const xs = [186, 220, 254, 288], ys = [80, 124];
    const counts = [[1, 0], [1, 1], [2, 2], [4, 4]];
    const head = T(160, 40, "n", "f-muted", 12) + xs.map((x, n) => T(x, 40, String(n), "f-muted", 12)).join("") +
      ys.map((y, q) => T(160, y + 5, `q${SUB[q]}`, q === 0 ? "f-gold" : "", 13)).join("");
    const col = (n, hi = false) => counts[n].map((v, q) => T(xs[n], ys[q] + 5, String(v), hi && q === 0 ? "f-green" : q === 0 ? "f-gold" : "", hi && q === 0 ? 18 : 15)).join("");
    return stage(196, diagram + head + L(172, 52, 306, 52, "s-muted thin") +
      at(s, 0, col(0), "pop", 0.4) +
      scene(s, 0, [[T(160, 178, "start: 1 string (empty) in q₀", "f-muted", 12), "fade", 0.9]]) +
      [1, 2, 3].map((n) => at(s, 1, col(n, s === 2 && n === 3), "pop", 0.3 + (n - 1) * 0.8)).join("") +
      scene(s, 1, [[T(160, 178, "each state passes its count along both arrows", "f-muted", 12), "fade", 0.2]]) +
      scene(s, 2, [
        [C(xs[3], ys[0], 16, "f-none s-green thick"), "pop", 0.2],
        [T(160, 170, "q₀ accepts: 4 strings of length 3", "f-green", 13), "fade", 0.6],
        [T(160, 190, "(the ones with an even number of 1s)", "f-muted", 11), "fade", 1.1],
      ]));
  },

  "fa.regex": (s) => {
    const row = (y, items, c = "f-panel s-gold", tc = "") => chips(160, y, items.map((t) => [t, c, tc]), { size: 13, h: 24, gap: 6 }).svg;
    return stage(196,
      scene(s, 0, [
        [T(160, 30, "(ab)*", "f-gold", 18), "fade", 0.1],
        [row(54, ["ε", "ab", "abab", "ababab", "…"]), "fade", 0.6],
        [T(160, 112, "* repeats the piece before it:", "f-muted", 12) + T(160, 130, "zero, one or more times", "f-muted", 12), "fade", 1.2],
      ]) +
      scene(s, 1, [
        [T(160, 30, "(ab)*a", "f-gold", 18), "fade", 0.1],
        [row(54, ["a", "aba", "ababa", "…"], "f-green s-green", "f-dark"), "fade", 0.6],
        [T(160, 112, "then exactly one a at the end", "f-muted", 12) + T(160, 130, "alternating, a first and a last", "f-muted", 12), "fade", 1.2],
      ]) +
      scene(s, 2, [
        [T(160, 26, "(ab)*a", "f-gold", 16), "fade", 0.1],
        [T(80, 60, "aba", "f-green", 15) + T(170, 60, "ab, then a ✓", "f-green", 12, "start"), "fade", 0.4],
        [T(80, 86, "abab", "f-red", 15) + T(170, 86, "ends in b ✗", "f-red", 12, "start"), "fade", 0.8],
        [T(80, 112, "ba", "f-red", 15) + T(170, 112, "starts with b ✗", "f-red", 12, "start"), "fade", 1.1],
        [T(80, 138, "aab", "f-red", 15) + T(170, 138, "a, a in a row ✗", "f-red", 12, "start"), "fade", 1.4],
        [T(160, 180, "| or  ·  + one or more  ·  ? optional", "f-muted", 12), "fade", 1.9],
      ]));
  },

  "fa.states": (s) => {
    const p = [[50, 104], [160, 104], [270, 104]];
    const notes = ["nothing yet", "just read 0", "just read 01"];
    const states = p.map((q, i) => state(q, i, { accept: i === 2 })).join("");
    const arrows = [
      startArrow(p[0]), loop(p[0], "1"), arrow(p[0], p[1], "0", 0), loop(p[1], "0"), arrow(p[1], p[2], "1", 0),
      arrow(p[2], p[1], "0", -30), arrow(p[2], p[0], "1", -104),
    ];
    return stage(200, states +
      (s === 0 ? notes.map((t, i) => at(s, 0, T(p[i][0], 142, t, i === 2 ? "f-gold" : "f-muted", 11), "fade", 0.3 + i * 0.5)).join("") : "") +
      scene(s, 0, [[T(160, 186, "remember how much of 01 you've just seen", "f-muted", 12), "fade", 1.8]]) +
      (s >= 1 ? arrows.map((a, i) => at(s, 1, a, "draw", 0.2 + i * 0.35)).join("") : "") +
      scene(s, 1, [[T(160, 22, "every state: one move on 0, one on 1", "f-muted", 12), "fade", 2.8]]) +
      scene(s, 2, [
        [T(160, 22, "q₀ then 1: reject · q₁ then 1: accept", "f-gold", 12), "fade", 0.2],
        [T(160, 192, "no two states can merge: 3 states", "f-green", 13), "fade", 0.9],
      ]));
  },
};
