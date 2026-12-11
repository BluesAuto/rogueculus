// Animated lessons for Big-O.

import { stage, at, scene, R, L, P, PG, T, box, spread, axes, move } from "./kit.js";

export const bigoLessons = {
  "b.log": (s) => {
    const rows = [32, 16, 8, 4, 2, 1];
    const bar = (v, i) => R(40, 18 + i * 22, v * 7.5, 16, i === 5 ? "f-green" : "f-gold", 3) + T(46 + v * 7.5, 31 + i * 22, String(v), "", 12, "start");
    let cells = "";
    for (let i = 0; i < 32; i++) cells += R(32 + i * 8, 44, 7, 22, i === 13 ? "f-green" : "f-panel s-muted thin", 1);
    const cut = (from, to) => R(32 + from * 8, 40, (to - from) * 8, 30, "f-dark", 2);
    return stage(176,
      (s <= 1 ? bar(32, 0) : "") +
      scene(s, 0, [[T(160, 110, "log₂ n: how many halvings from n down to 1?", "", 13), "fade", 0.3], [T(160, 134, "(same as how many doublings from 1 up to n)", "f-muted", 12), "fade", 0.9]]) +
      rows.slice(1).map((v, i) => (s === 1 ? at(s, 1, bar(v, i + 1) + T(26, 31 + (i + 1) * 22, String(i + 1), "f-blue", 12, "end"), "slide", 0.2 + i * 0.45, { dx: -20, dy: 0 }) : "")).join("") +
      scene(s, 1, [[T(220, 160, "5 halvings: log₂ 32 = 5", "f-gold", 15), "fade", 2.6]]) +
      scene(s, 2, [
        [cells + T(160, 30, "binary search: each guess throws away half", "", 12), "fade", 0],
        [`<g opacity="0.75">${cut(16, 32)}</g>`, "fade", 0.6], [`<g opacity="0.75">${cut(0, 8)}</g>`, "fade", 1.1],
        [`<g opacity="0.75">${cut(8, 12)}</g>`, "fade", 1.6], [`<g opacity="0.75">${cut(14, 16)}</g>`, "fade", 2.1], [`<g opacity="0.75">${cut(12, 13)}</g>`, "fade", 2.6],
        [T(160, 100, "32 items → 5 guesses", "f-green", 14), "fade", 2.9],
        [T(160, 130, "1,000,000 items → about 20 guesses (2²⁰ ≈ 10⁶)", "f-gold", 13), "fade", 3.3],
      ]));
  },

  "b.ops": (s) => {
    const cell = 28, gx = 120, gy = 20;
    const grid = [0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => R(gx + j * cell, gy + i * cell, cell - 3, cell - 3, "f-none s-muted thin", 3)).join("") +
      T(gx - 12, gy + i * cell + 18, `i = ${i}`, "f-muted", 12, "end")).join("") + [0, 1, 2, 3].map((j) => T(gx + j * cell + 12, gy - 4, `j${j}`, "f-muted", 10)).join("");
    const lit = (i) => Array.from({ length: i }, (_, j) => R(gx + j * cell, gy + i * cell, cell - 3, cell - 3, "f-gold", 3)).join("") + T(gx + 4 * cell + 14, gy + i * cell + 18, String(i), "f-gold", 13);
    let big = "";
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) big += R(96 + j * 16, 20 + i * 16, 14, 14, j < i ? "f-gold" : "f-none s-muted thin", 2);
    return stage(176,
      (s <= 1 ? grid + [0, 1, 2, 3].map((i) => at(s, 0, lit(i), "fade", 0.3 + i * 0.6)).join("") : "") +
      scene(s, 0, [[T(160, 160, "row i runs the inner loop i times", "f-muted", 12), "fade", 2.6]]) +
      scene(s, 1, [[T(160, 160, "0 + 1 + 2 + 3 = 6 calls", "f-gold", 16), "pop", 0.2]]) +
      scene(s, 2, [
        [big, "fade", 0], [P("M96,20 L224,148", "s-red dash"), "draw", 0.6],
        [T(268, 64, "a triangle:", "", 12) + T(268, 84, "about half", "", 12) + T(268, 104, "of n × n", "", 12), "fade", 1.0],
        [T(160, 168, "n(n − 1)/2 ≈ n²/2  →  O(n²)", "f-gold", 14), "fade", 1.6],
      ]));
  },

  "b.loops": (s) => {
    const n = 16, cx = (i) => 32 + i * 16;
    const outer = Array.from({ length: n }, (_, i) => R(cx(i), 26, 14, 14, "f-blue", 2)).join("") + T(160, 18, "outer loop: n = 16 passes", "f-blue", 12);
    const line = L(32, 110, 288, 110, "s-muted") + [1, 2, 4, 8, 16].map((v) => L(16 + v * 16, 104, 16 + v * 16, 116, "s-text") + T(16 + v * 16, 132, String(v), "", 12)).join("");
    const hops = [[1, 2], [2, 4], [4, 8], [8, 16]].map(([a, b], i) => P(`M${16 + a * 16},102 Q${8 + (a + b) * 8},${86 - i * 8} ${16 + b * 16},102`, "s-gold"));
    let area = "";
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) area += R(cx(i), 56 + k * 16, 14, 14, "f-gold", 2);
    return stage(176,
      at(s, 0, outer, "fade") +
      (s === 1 ? line + hops.map((h, i) => at(s, 1, h, "draw", 0.3 + i * 0.5)).join("") : "") +
      scene(s, 1, [[T(160, 160, "j = 1, 2, 4, 8, 16: about log₂ n hops", "f-gold", 13), "fade", 2.4]]) +
      scene(s, 2, [
        [area, "fade", 0.1],
        [T(160, 136, "16 passes × 4 hops = n · log₂ n", "f-gold", 14), "fade", 0.8],
        [T(160, 160, "loops one after another add instead: O(n) + O(n) = O(n)", "f-muted", 11), "fade", 1.4],
      ]));
  },

  "b.compare": (s) => {
    // Each class with its value at n = 1,000. Bars are on a log scale (length
    // grows with the number of digits); 2^n and n! are far too long to draw,
    // so they get a break mark.
    const ladder = [
      ["1", "1", 0, "green"], ["log n", "≈10", 1, "green"], ["√n", "≈32", 1.5, "green"], ["n", "1,000", 3, "green"],
      ["n log n", "≈10⁴", 4, "gold"], ["n²", "10⁶", 6, "gold"], ["n³", "10⁹", 9, "red"],
      ["2ⁿ", "≈10³⁰¹", 0, "red", 166], ["n!", "≈10²⁵⁶⁸", 0, "red", 188],
    ];
    const asked = ["√n", "n log n", "n²", "2ⁿ"];
    const rowY = (i) => 26 + i * 17;
    const row = ([name, val, lg, c, cut], i) => {
      const y = rowY(i), len = cut ?? 6 + lg * 14, grow = s === 0, d = 0.3 + i * 0.25;
      const bx = 60 + len - 34;
      const tail = (cut ? PG([[bx, y - 1], [bx + 5, y - 1], [bx + 2, y + 13], [bx - 3, y + 13]], "f-dark") : "") +
        T(66 + len, y + 10, val, "f-muted", 11, "start");
      const dim = s === 2 && !asked.includes(name) ? "soft" : "";
      return `<g class="${dim}">` + T(54, y + 10, name, `f-${c}`, 12, "end") +
        `<rect x="60" y="${y}" width="${len}" height="12" rx="2" class="f-${c}">${grow ? move("width", 0, len, 0.5, d) : ""}</rect>` +
        (grow ? `<g class="fx-fade" style="--d:${d + 0.45}s">${tail}</g>` : tail) + "</g>";
    };
    const ladderSvg = T(160, 14, "each one's value at n = 1,000 (log scale)", "f-muted", 11) + ladder.map(row).join("");
    const rx = axes(1, 16, 0, 10, 50, 290, 40, 150);
    return stage(194,
      (s === 0 ? at(s, 0, ladderSvg, "fade", 0) : "") +
      scene(s, 1, [
        [L(50, 150, 290, 150, "s-muted thin") + L(50, 40, 50, 150, "s-muted thin") + L(50, rx.Y(5), 290, rx.Y(5), "s-muted dash") + T(46, rx.Y(5) + 4, "5", "f-muted", 11, "end"), "fade", 0],
        [P(rx.plot((x) => 5 + 3 / x, 1, 16), "s-gold"), "draw", 0.4],
        [T(170, 30, "(5n² + 3n) ÷ n² settles at 5", "f-gold", 13), "fade", 1.2],
        [T(170, 182, "a constant multiple: still the n² class", "f-muted", 12), "fade", 1.6],
        [T(290, 163, "n →", "f-muted", 11, "end"), "fade", 0],
      ]) +
      (s === 2 ? ladderSvg : "") +
      scene(s, 2, [
        [R(4, rowY(7) - 3, 312, 18, "f-none s-red", 5), "blink", 0.3],
        [T(160, 188, "of the four choices, 2ⁿ grows fastest", "f-red", 13), "fade", 0.6],
      ]));
  },

  "b.master": (s) => {
    const lv = [1, 2, 4, 8], labels = ["n", "n/2", "n/4", "n/8"], W = 220, x0 = 40;
    const level = (k) => {
      const w = W / lv[k];
      return Array.from({ length: lv[k] }, (_, i) => box(x0 + i * w + 1, 20 + k * 34, w - 2, 26, labels[k], "f-panel s-gold", "", k === 3 ? 10 : 13)).join("") +
        T(296, 37 + k * 34, "= n", "f-gold", 13, "end");
    };
    return stage(186,
      [0, 1, 2, 3].map((k) => at(s, 0, level(k), "slide", 0.2 + k * 0.5, { dy: -14 })).join("") +
      scene(s, 0, [[T(160, 176, "each level splits the work but still totals n", "f-muted", 12), "fade", 2.4]]) +
      at(s, 1, P("M30,20 L24,20 L24,152 L30,152", "s-blue"), "draw", 0.2) +
      scene(s, 1, [[T(160, 176, "halving n down to 1 takes log₂ n levels", "f-blue", 13), "fade", 0.8]]) +
      at(s, 1, T(14, 90, "log n", "f-blue", 11, "middle").replace("<text", '<text transform="rotate(-90 14 90)"'), "fade", 0.5) +
      scene(s, 2, [[T(160, 176, "n per level × log n levels = O(n log n)", "f-gold", 14), "pop", 0.2]]));
  },
};
