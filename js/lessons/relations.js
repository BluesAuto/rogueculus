// Animated lessons for Relations and functions.

import { stage, at, scene, R, C, L, P, T, A, box, dot, spread, travel, chips, anim } from "./kit.js";

// Two sets drawn as ovals with their elements stacked inside.
function sets(left, right, { lx = 70, rx = 250, cy = 96, gap = 34 } = {}) {
  const ly = spread(left.length, cy - ((left.length - 1) * gap) / 2, cy + ((left.length - 1) * gap) / 2);
  const ry = spread(right.length, cy - ((right.length - 1) * gap) / 2, cy + ((right.length - 1) * gap) / 2);
  const oval = (x, n) => `<ellipse cx="${x}" cy="${cy}" rx="34" ry="${Math.max(40, n * gap / 2 + 14)}" class="f-none s-muted"/>`;
  const svg = oval(lx, left.length) + oval(rx, right.length) +
    left.map((t, i) => dot(lx, ly[i], t, "f-panel s-blue", 12, "f-blue", 13)).join("") +
    right.map((t, i) => dot(rx, ry[i], t, "f-panel s-gold", 12, "f-gold", 13)).join("");
  return { svg, L: (i) => [lx, ly[i]], R: (i) => [rx, ry[i]] };
}
const arrow = (p, q, c = "s-text") => A(p[0] + 14, p[1], q[0] - 15, q[1], c, 7);

export const relationsLessons = {
  "rf.funcs": (s) => {
    const two = sets(["1", "2", "3"], ["x", "y"]);
    const outs = ["xxx", "xxy", "xyx", "xyy", "yxx", "yxy", "yyx", "yyy"];
    const four = sets(["1", "2", "3"], ["a", "b", "c", "d"], { gap: 30 });
    return stage(196,
      (s === 0 ? two.svg + [[0, 0], [1, 1], [2, 0]].map(([a, b], i) => at(s, 0, arrow(two.L(a), two.R(b)), "draw", 0.4 + i * 0.5)).join("") : "") +
      scene(s, 0, [[T(70, 22, "A", "f-blue", 14) + T(250, 22, "B", "f-gold", 14), "fade", 0.1], [T(160, 184, "every input gets exactly one output", "f-muted", 12), "fade", 1.9]]) +
      (s === 1 ? [0, 1, 2].map((r) => at(s, 1, T(30, 44 + r * 30, `${r + 1} →`, "f-blue", 13, "start") + chips(110, 26 + r * 30, [["x", "f-panel s-gold", "f-gold"], ["y", "f-panel s-gold", "f-gold"]], { size: 13, h: 24 }).svg, "fade", 0.2 + r * 0.4)).join("") +
        outs.map((o, i) => at(s, 1, box(178 + (i % 2) * 64, 26 + Math.floor(i / 2) * 30, 56, 24, o, "f-panel s-blue", "f-blue", 13), "pop", 1.6 + i * 0.15)).join("") : "") +
      scene(s, 1, [[T(160, 160, "2 choices × 2 × 2 = 2³ = 8 functions", "f-gold", 14), "fade", 2.9], [T(160, 182, "in general |B| to the power |A|", "f-muted", 12), "fade", 3.2]]) +
      (s === 2 ? four.svg + [[0, 1], [1, 2], [2, 3]].map(([a, b], i) => at(s, 2, arrow(four.L(a), four.R(b), "s-green"), "draw", 0.3 + i * 0.6)).join("") : "") +
      scene(s, 2, [
        [T(160, 64, "4 choices", "f-green", 11) + T(160, 94, "then 3", "f-green", 11) + T(160, 124, "then 2", "f-green", 11), "fade", 0.5],
        [T(160, 22, "one-to-one: no output used twice", "", 12), "fade", 0.1],
        [T(160, 182, "4 · 3 · 2 = 24 (and 0 into a 2-element set)", "f-gold", 12), "fade", 2.2],
      ]));
  },

  "rf.compose": (s) => {
    const y1 = 60, y2 = 128;
    const fn = (x, y, label, c) => box(x - 22, y - 18, 44, 36, label, `f-panel ${c}`, c.replace("s-", "f-"), 16);
    const val = (x, y, v, c = "f-text") => T(x, y + 5, v, c, 15);
    const row = (y, first, second, mid, end, f1c, f2c) =>
      val(30, y, "2") + A(44, y, 72, y, "s-muted", 6) + fn(96, y, first, f1c) + A(120, y, 146, y, "s-muted", 6) + val(164, y, mid) +
      A(180, y, 206, y, "s-muted", 6) + fn(230, y, second, f2c) + A(254, y, 278, y, "s-muted", 6) + val(298, y, end, "f-gold");
    return stage(196,
      at(s, 0, row(y1, "f", "g", "7", "49", "s-blue", "s-green"), "fade", 0.1) +
      (s === 0 ? at(s, 0, travel([[0, 0], [134, 0], [268, 0]], `<g opacity="0">${anim("opacity", ["1", "0"], 0.4, 2.5)}${C(30, y1 + 22, 5, "f-gold")}</g>`, 2, 0.5), "fade", 0) : "") +
      scene(s, 0, [[T(160, 24, "(g ∘ f)(2): f first, then g", "", 13), "fade", 0.2], [T(160, 112, "read g ∘ f right to left", "f-muted", 12), "fade", 2.4]]) +
      at(s, 1, row(y2, "g", "f", "4", "11", "s-green", "s-blue"), "slide", 0.2, { dy: -14 }) +
      scene(s, 1, [[T(160, 24, "top: g ∘ f.   bottom: f ∘ g", "", 13), "fade", 0.1], [T(160, 180, "49 ≠ 11: the order matters", "f-red", 13), "fade", 1.2]]) +
      scene(s, 2, [
        [P(`M292,${y2 + 22} Q231,${y2 + 52} 176,${y2 + 26}`, "s-red") + A(182, y2 + 30, 172, y2 + 22, "s-red", 7), "draw", 0.3],
        [T(231, y2 + 56, "f⁻¹ undoes f: f⁻¹(11) = 4", "f-red", 12), "fade", 1.0],
        [T(160, 24, "solve 2x + 3 = 11  →  x = 4", "f-gold", 13), "fade", 1.4],
      ]));
  },

  "rf.props": (s) => {
    // Three little pictures of the properties.
    const loop = (x, y, c) => P(`M${x - 6},${y - 10} C${x - 22},${y - 40} ${x + 22},${y - 40} ${x + 6},${y - 10}`, c) + A(x + 9, y - 18, x + 6, y - 10, c, 6);
    const both = (x1, x2, y, c) => A(x1 + 12, y - 5, x2 - 12, y - 5, c, 6) + A(x2 - 12, y + 5, x1 + 12, y + 5, c, 6);
    const pic = (x0, c) => ({
      refl: loop(x0 + 40, 98, c) + dot(x0 + 40, 98, "a", "f-panel s-blue", 11, "f-blue", 12),
      sym: both(x0 + 16, x0 + 64, 98, c) + dot(x0 + 16, 98, "a", "f-panel s-blue", 11, "f-blue", 12) + dot(x0 + 64, 98, "b", "f-panel s-blue", 11, "f-blue", 12),
      trans: A(x0 + 12, 120, x0 + 34, 82, c, 6) + A(x0 + 46, 82, x0 + 68, 120, c, 6) + A(x0 + 22, 132, x0 + 58, 132, "s-gold dash", 6) +
        dot(x0 + 8, 132, "a", "f-panel s-blue", 11, "f-blue", 12) + dot(x0 + 40, 72, "b", "f-panel s-blue", 11, "f-blue", 12) + dot(x0 + 72, 132, "c", "f-panel s-blue", 11, "f-blue", 12),
    });
    const xs = [16, 120, 224], names = ["reflexive", "symmetric", "transitive"], keys = ["refl", "sym", "trans"];
    const three = keys.map((k, i) => pic(xs[i], "s-muted")[k] + T(xs[i] + 40, 164, names[i], "f-muted", 12)).join("");
    return stage(196,
      (s <= 1 ? keys.map((k, i) => at(s, 0, pic(xs[i], "s-text")[k] + T(xs[i] + 40, 164, names[i], "f-blue", 12), "fade", 0.2 + i * 0.6)).join("") : "") +
      scene(s, 0, [[T(160, 26, "three properties a relation can have", "f-muted", 12), "fade", 0.1]]) +
      scene(s, 1, [
        [T(160, 26, "a ~ b when a − b is even", "", 13), "fade", 0.1],
        [T(xs[0] + 40, 184, "a − a = 0 ✓", "f-green", 11), "fade", 0.5],
        [T(xs[1] + 40, 184, "b − a = −(a − b) ✓", "f-green", 11), "fade", 1.0],
        [T(xs[2] + 40, 184, "even + even ✓", "f-green", 11), "fade", 1.5],
      ]) +
      scene(s, 2, [
        [`<ellipse cx="90" cy="84" rx="62" ry="40" class="f-blue faint s-blue"/>` + `<ellipse cx="230" cy="84" rx="62" ry="40" class="f-gold faint s-gold"/>`, "fade", 0.1],
        [T(90, 80, "… −2, 0, 2, 4 …", "f-blue", 12) + T(90, 100, "evens", "f-muted", 11) + T(230, 80, "… −1, 1, 3, 5 …", "f-gold", 12) + T(230, 100, "odds", "f-muted", 11), "fade", 0.4],
        [T(160, 26, "all three: an equivalence relation", "f-green", 13), "fade", 0.8],
        [T(160, 150, "compare ≤: 2 ≤ 3 but not 3 ≤ 2", "f-red", 12) + T(160, 170, "so ≤ isn't symmetric", "f-muted", 11), "fade", 1.4],
      ]));
  },

  "rf.classes": (s) => {
    const nums = Array.from({ length: 12 }, (_, i) => i + 1);
    const gx = (i) => 34 + (i % 6) * 50, gy = (i) => 46 + Math.floor(i / 6) * 40;
    const col = (r) => 52 + r * 72, row = (j) => 40 + j * 36;
    const dest = (n) => { const r = n % 4, j = Math.floor((n - 1) / 4); return [col(r), row(j)]; };
    const chip = (n, c, tc) => box(-18, -14, 36, 28, String(n), c, tc, 14);
    const placed = (n, c = "f-panel s-blue", tc = "f-blue") => { const [x, y] = dest(n); return `<g transform="translate(${x} ${y})">${chip(n, c, tc)}</g>`; };
    const heads = [0, 1, 2, 3].map((r) => T(col(r), 24, `remainder ${r}`, "f-muted", 11)).join("");
    return stage(190,
      (s === 0 ? nums.map((n, i) => at(s, 0, `<g transform="translate(${gx(i)} ${gy(i)})">${chip(n, "f-panel s-blue", "f-blue")}</g>`, "pop", 0.1 + i * 0.08)).join("") : "") +
      scene(s, 0, [[T(160, 22, "the set {1, …, 12}", "f-muted", 12), "fade", 0.1], [T(160, 150, "a ~ b when a, b leave the same remainder mod 4", "", 12), "fade", 1.2], [T(160, 172, "this relation splits the set into classes", "f-muted", 12), "fade", 1.6]]) +
      (s === 1 ? heads + nums.map((n, i) => { const [x, y] = dest(n); return travel([[gx(i) - x, gy(i) - y], [0, 0]], `<g transform="translate(${x} ${y})">${chip(n, "f-panel s-blue", "f-blue")}</g>`, 1, 0.2 + i * 0.07); }).join("") : "") +
      scene(s, 1, [[T(160, 176, "4 classes, one per remainder", "f-gold", 13), "fade", 1.8]]) +
      (s === 2 ? heads + nums.map((n) => (n % 4 === 3 ? "" : placed(n, "f-panel s-muted", "f-muted"))).join("") : "") +
      scene(s, 2, [
        [R(col(3) - 26, row(0) - 20, 52, 112, "f-gold faint s-gold", 8) + [3, 7, 11].map((n) => placed(n, "f-gold s-gold", "f-dark")).join(""), "pop", 0.2],
        [T(160, 176, "class of 3 = {3, 7, 11}: 3 elements", "f-gold", 13), "fade", 0.8],
      ]));
  },

  "rf.pigeon": (s) => {
    const bx = [70, 160, 250], colors = ["blue", "green", "red"];
    const boxes = bx.map((x, i) => R(x - 34, 70, 68, 76, `f-none s-${colors[i]}`, 8) + T(x, 164, colors[i], `f-${colors[i]}`, 12)).join("");
    const sock = (x, y, c) => R(x - 9, y - 14, 18, 28, `f-${c}`, 5);
    // Step 2: 10 items in 3 boxes, spread as evenly as possible.
    const ten = [4, 3, 3];
    return stage(190, boxes +
      (s <= 1 ? bx.map((x, i) => at(s, 0, travel([[0, -70], [0, 0]], sock(x, 128, colors[i]), 0.6, 0.3 + i * 0.5), "fade", 0.3 + i * 0.5)).join("") : "") +
      scene(s, 0, [[T(160, 30, "worst case: one of each color", "", 13), "fade", 0.2], [T(160, 184, "3 socks, still no pair", "f-muted", 12), "fade", 2.0]]) +
      (s === 1 ? at(s, 1, travel([[0, -110], [0, 0]], sock(bx[1] + 22, 128, "green"), 0.8, 0.6), "fade", 0.2) +
        at(s, 1, R(bx[1] - 34, 70, 68, 76, "f-gold faint s-gold", 8), "blink", 1.5) : "") +
      scene(s, 1, [[T(160, 30, "the 4th sock must repeat a color", "f-gold", 13), "fade", 0.2], [T(160, 184, "3 + 1 = 4 socks guarantee a pair", "f-gold", 12), "fade", 1.8]]) +
      (s === 2 ? bx.map((x, i) => Array.from({ length: ten[i] }, (_, j) => at(s, 2, C(x - 12 + (j % 2) * 24, 132 - Math.floor(j / 2) * 24, 9, `f-${colors[i]}`), "pop", 0.2 + (i + j * 3) * 0.12)).join("")).join("") : "") +
      scene(s, 2, [[T(160, 30, "10 items in 3 boxes", "", 13), "fade", 0.1], [T(160, 50, "some box gets at least ⌈10/3⌉ = 4", "f-gold", 13), "fade", 1.6], [T(160, 184, "to force r in one box: k(r − 1) + 1 items", "f-muted", 11), "fade", 2.0]]));
  },

  "rf.poset": (s) => {
    const p = { 1: [120, 172], 2: [70, 124], 3: [170, 124], 4: [40, 76], 6: [130, 76], 12: [85, 28] };
    const covers = [[1, 2], [1, 3], [2, 4], [2, 6], [3, 6], [4, 12], [6, 12]];
    const edge = ([a, b], c = "s-muted") => {
      const [x1, y1] = p[a], [x2, y2] = p[b], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
      return L(x1 + ux * 15, y1 + uy * 15, x2 - ux * 15, y2 - uy * 15, c);
    };
    const nodes = Object.entries(p).map(([k, q]) => dot(q[0], q[1], k, "f-panel s-gold", 14, "", 13)).join("");
    const mid = ([a, b]) => [(p[a][0] + p[b][0]) / 2, (p[a][1] + p[b][1]) / 2];
    return stage(196,
      (s >= 1 ? covers.map((e, i) => at(s, 1, edge(e, s === 2 ? "s-green" : "s-text"), "draw", 0.2 + i * 0.3)).join("") : "") +
      nodes +
      scene(s, 0, [
        [T(306, 50, "2 divides 4,", "", 12, "end") + T(306, 68, "4 doesn't divide 2", "", 12, "end"), "fade", 0.2],
        [T(306, 104, "2 and 3: neither", "f-blue", 12, "end") + T(306, 122, "divides the other", "f-blue", 12, "end"), "fade", 0.9],
        [T(306, 166, "a partial order", "f-gold", 13, "end"), "fade", 1.5],
      ]) +
      scene(s, 1, [
        [P("M106,170 Q14,166 34,90", "s-red dash"), "fade", 2.4],
        [T(306, 104, "no 1–4 edge:", "f-red", 12, "end") + T(306, 122, "2 is in between", "f-red", 12, "end"), "fade", 2.9],
        [T(306, 50, "draw only covers", "", 12, "end"), "fade", 0.2],
      ]) +
      scene(s, 2, [
        [covers.map((e, i) => { const [x, y] = mid(e); return dot(x + (e[0] === 1 && e[1] === 2 ? -8 : 0), y, String(i + 1), "f-green s-green", 8, "f-dark", 10); }).join(""), "pop", 0.3],
        [T(306, 76, "7 edges", "f-green", 16, "end"), "fade", 1.0],
        [T(306, 104, "each multiplies", "", 12, "end") + T(306, 122, "by one prime", "", 12, "end"), "fade", 1.5],
      ]));
  },
};
