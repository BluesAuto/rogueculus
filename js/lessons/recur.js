// Animated lessons for Recurrences.

import { stage, at, scene, R, C, L, P, T, A, box, dot, spread, spin } from "./kit.js";

// The call tree of naive fib(n), laid out by leaf order.
function fibTree(n) {
  const nodes = [], edges = [];
  let leaf = 0;
  const build = (k, depth, parent) => {
    const id = nodes.length;
    nodes.push({ k, depth, x: 0 });
    if (parent != null) edges.push([parent, id]);
    if (k <= 1) nodes[id].x = leaf++;
    else {
      const a = build(k - 1, depth + 1, id), b = build(k - 2, depth + 1, id);
      nodes[id].x = (nodes[a].x + nodes[b].x) / 2;
    }
    return id;
  };
  build(n, 0, null);
  return { nodes, edges, leaves: leaf };
}

export const recurLessons = {
  "r.unroll": (s) => {
    const xs = spread(4, 50, 270), y = 64, vals = [2, 5, 14, 41];
    const cell = (i, shown, c = "f-panel s-blue", tc = "f-blue") => box(xs[i] - 26, y, 52, 40, shown ? String(vals[i]) : "?", shown ? c : "f-panel s-muted", shown ? tc : "f-muted", 17) + T(xs[i], y - 10, `a${"₀₁₂₃"[i]}`, "f-muted", 12);
    const hop = (i) => A(xs[i] + 28, y + 20, xs[i + 1] - 28, y + 20, "s-gold", 7) + T((xs[i] + xs[i + 1]) / 2, y + 58, `3·${vals[i]} − 1`, "f-gold", 11);
    const shown = (i) => (i === 0 ? s >= 0 : i <= 2 ? s >= 1 : s >= 2);
    return stage(176,
      [0, 1, 2, 3].map((i) => (shown(i) ? at(s, i === 0 ? 0 : i <= 2 ? 1 : 2, cell(i, true, i === 3 ? "f-gold s-gold" : i === 0 ? "f-blue s-blue" : "f-panel s-blue", i === 3 ? "f-dark" : i === 0 ? "f-dark" : "f-blue"), "pop", i === 0 ? 0.2 : i === 1 ? 0.6 : i === 2 ? 1.4 : 0.6) : cell(i, false))).join("") +
      at(s, 1, hop(0), "draw", 0.2) + at(s, 1, hop(1), "draw", 1.0) + at(s, 2, hop(2), "draw", 0.2) +
      scene(s, 0, [[T(160, 30, "rule: each term = 3 × the one before − 1", "f-muted", 12), "fade", 0.4], [T(160, 160, "start from the base case, a₀ = 2", "f-blue", 13), "fade", 0.8]]) +
      scene(s, 1, [[T(160, 160, "apply the rule one step at a time", "f-muted", 12), "fade", 1.8]]) +
      scene(s, 2, [[T(160, 160, "a₃ = 41", "f-gold", 17), "pop", 1.0]]));
  },

  "r.closed": (s) => {
    const xs = spread(5, 60, 260), T_ = [0, 1, 3, 7, 15], P2 = [1, 2, 4, 8, 16];
    const rowT = T_.map((v, i) => box(xs[i] - 18, 40, 36, 30, String(v), "f-panel s-blue", "f-blue", 15)).join("") + T(24, 60, "T(n)", "f-blue", 12, "middle");
    const rowP = P2.map((v, i) => box(xs[i] - 18, 104, 36, 30, String(v), "f-panel s-gold", "f-gold", 15)).join("") + T(24, 124, "2ⁿ", "f-gold", 12, "middle");
    const minus = P2.map((_, i) => A(xs[i], 102, xs[i], 74, "s-muted", 6) + T(xs[i] + 6, 92, "−1", "f-muted", 10, "start")).join("");
    // Step 1: blocks. Two copies of T(3) = 7 plus one block make T(4) = 15.
    const run = (n, x, y, c) => Array.from({ length: n }, (_, i) => R(x + i * 15, y, 13, 13, c, 2)).join("");
    // Step 2: 2^10 = 1024 cells (32 × 32) with one missing.
    let cells = "";
    for (let r = 0; r < 32; r++) for (let c = 0; c < 32; c++) if (r !== 31 || c !== 31) cells += `M${20 + c * 4},${34 + r * 4}h3v3h-3z`;
    return stage(184,
      (s === 0 ? at(s, 0, rowT, "fade", 0.1) + at(s, 0, rowP, "fade", 0.9) + at(s, 0, minus, "fade", 1.5) : "") +
      scene(s, 0, [[T(160, 22, "unroll: 0, 1, 3, 7, 15, …", "f-blue", 13), "fade", 0.1], [T(160, 166, "each term is one less than a power of 2", "f-muted", 12), "fade", 1.9]]) +
      scene(s, 1, [
        [T(20, 34, "T(3) = 7", "f-blue", 12, "start") + run(7, 20, 42, "f-blue soft s-blue"), "fade", 0.1],
        [T(20, 76, "double it, then add 1", "f-muted", 12, "start") + run(7, 20, 84, "f-blue soft s-blue") + run(7, 131, 84, "f-blue soft s-blue"), "slide", 0.6, { dy: -14 }],
        [run(1, 242, 84, "f-gold"), "pop", 1.3],
        [T(20, 126, "= T(4) = 15", "f-gold", 12, "start") + run(15, 20, 134, "f-gold soft s-gold"), "fade", 1.8],
        [T(160, 176, "2(2ⁿ⁻¹ − 1) + 1 = 2ⁿ − 1: the guess fits the rule", "f-muted", 12), "fade", 2.3],
      ]) +
      scene(s, 2, [
        [`<path d="${cells}" class="f-gold soft"/>` + R(20 + 31 * 4 - 1, 34 + 31 * 4 - 1, 5, 5, "f-none s-red", 1), "fade", 0.1],
        [T(232, 74, "2¹⁰ = 1024 cells", "", 13) + T(232, 98, "minus one", "f-red", 13), "fade", 0.7],
        [T(232, 130, "T(10) = 1023", "f-gold", 17), "pop", 1.3],
        [T(160, 180, "no need to unroll ten steps", "f-muted", 12), "fade", 1.8],
      ]));
  },

  "r.count": (s) => {
    const sx = (k) => 26 + k * 50, top = (k) => 166 - k * 20;
    let stairs = "";
    for (let k = 1; k <= 5; k++) stairs += R(sx(k) - 24, top(k), 48, 166 - top(k), "f-panel s-muted thin", 0) + T(sx(k), 182, String(k), "f-muted", 11);
    const W = [0, 1, 2, 3, 5, 8];
    const wlab = (k) => dot(sx(k), top(k) - 16, String(W[k]), k === 5 ? "f-gold s-gold" : "f-panel s-blue", 12, k === 5 ? "f-dark" : "f-blue", 13);
    const arc = (a, b, c, h = 26) => P(`M${sx(a)},${top(a) - 4} Q${(sx(a) + sx(b)) / 2},${top(b) - h} ${sx(b) - 8},${top(b) - 6}`, c);
    return stage(190, stairs +
      scene(s, 0, [
        [C(sx(5), top(5) - 14, 9, "f-gold"), "pop", 0.2],
        [arc(4, 5, "s-blue", 22) + T(sx(4) + 4, top(5) - 16, "+1", "f-blue", 12), "draw", 0.7],
        [arc(3, 5, "s-green", 40) + T(sx(3) + 34, top(5) - 26, "+2", "f-green", 12), "draw", 1.3],
        [T(16, 24, "the last move came from", "", 12, "start") + T(16, 42, "stair 4 or stair 3", "", 12, "start"), "fade", 1.8],
      ]) +
      at(s, 1, wlab(1) + wlab(2), "pop", 0.3) +
      scene(s, 1, [[T(16, 24, "W(n) = W(n−1) + W(n−2)", "f-gold", 13, "start") + T(16, 42, "W(1) = 1, W(2) = 2", "f-blue", 12, "start"), "fade", 0.2]]) +
      [3, 4, 5].map((k, i) => at(s, 2, wlab(k), "pop", 0.3 + i * 0.7)).join("") +
      scene(s, 2, [[T(16, 24, "1 + 2 = 3, 2 + 3 = 5, 3 + 5 = 8", "f-gold", 13, "start") + T(16, 42, "build up from the small cases", "f-muted", 12, "start"), "fade", 0.2]]));
  },

  "r.calls": (s) => {
    const { nodes, edges, leaves } = fibTree(5);
    const X = (x) => 20 + (x * 280) / (leaves - 1), Y = (d) => 36 + d * 30;
    const firstSeen = new Set(), repeat = nodes.map((n) => (firstSeen.has(n.k) ? true : (firstSeen.add(n.k), false)));
    const edgeSvg = edges.map(([a, b]) => L(X(nodes[a].x), Y(nodes[a].depth), X(nodes[b].x), Y(nodes[b].depth), "s-muted thin")).join("");
    const nodeSvg = (i, c, tc = "") => dot(X(nodes[i].x), Y(nodes[i].depth), String(nodes[i].k), c, 10, tc, 11);
    const counts = { 5: 15, 4: 9, 3: 5, 2: 3 };
    const firstOf = (k) => nodes.findIndex((n) => n.k === k);
    return stage(196,
      (s === 0 ? at(s, 0, edgeSvg, "draw", 0.2) + [0, 1, 2, 3, 4].map((d) => at(s, 0, nodes.map((n, i) => (n.depth === d ? nodeSvg(i, "f-panel s-blue") : "")).join(""), "pop", 0.2 + d * 0.45)).join("") : edgeSvg) +
      scene(s, 0, [[T(310, 184, "fib(5): 15 calls", "f-blue", 13, "end"), "fade", 2.6], [T(10, 184, "C(n) = 1 + C(n−1) + C(n−2)", "f-muted", 11, "start"), "fade", 2.9]]) +
      (s === 1 ? nodes.map((_, i) => nodeSvg(i, "f-panel s-blue")).join("") + [2, 3, 4, 5].map((k, j) => {
        const i = firstOf(k);
        return at(s, 1, T(X(nodes[i].x) - 14, Y(nodes[i].depth) + 4, String(counts[k]), "f-gold", 12, "end"), "pop", 0.3 + j * 0.5);
      }).join("") : "") +
      scene(s, 1, [[T(160, 184, "C(2) = 3, C(3) = 5, C(4) = 9, C(5) = 15", "f-gold", 12), "fade", 2.4]]) +
      (s === 2 ? at(s, 2, nodes.map((_, i) => (repeat[i] ? nodeSvg(i, "f-panel s-muted").replace("<circle", '<circle opacity="0.35"').replace("<text", '<text opacity="0.35"') : nodeSvg(i, "f-gold s-gold", "f-dark"))).join(""), "fade", 0.2) : "") +
      scene(s, 2, [[T(160, 184, "memoized: each fib(k) computed once, 6 in all", "f-gold", 12), "fade", 0.9]]));
  },

  "r.induct": (s) => {
    const xs = spread(7, 46, 262), base = 132, h = 52, w = 12;
    const domino = (i, c) => R(xs[i] - w / 2, base - h, w, h, c, 2);
    const lean = (Math.asin((xs[1] - xs[0] - w) / h) * 180) / Math.PI; // tip until it rests on the next domino
    const fall = (i, delay, c = "f-gold s-gold") => spin(xs[i] + w / 2, base, 0, i === xs.length - 1 ? 80 : lean, domino(i, c), 0.45, delay);
    const labels = xs.map((x, i) => T(x, base + 18, i === 6 ? "…" : String(i + 1), "f-muted", 12)).join("");
    const ground = L(20, base, 300, base, "s-muted");
    const standing = (from, c = "f-panel s-blue") => xs.map((_, i) => (i >= from ? domino(i, c) : "")).join("");
    return stage(196, ground + labels +
      (s === 0 ? standing(1) + at(s, 0, fall(0, 0.5), "fade", 0) : "") +
      scene(s, 0, [[T(160, 30, "base case: n = 1 works", "f-gold", 13), "fade", 0.2], [T(160, 176, "1 = 1·2/2 ✓", "f-gold", 14), "fade", 1.2]]) +
      (s === 1 ? `<g>${fall(0, 0, "f-gold s-gold").replace(/<animate[^>]*\/>/g, "")}</g>` + standing(1).replace(domino(3, "f-panel s-blue"), "") + at(s, 1, spin(xs[3] + w / 2, base, 0, lean, domino(3, "f-blue s-blue"), 0.45, 0.6), "fade", 0) : "") +
      scene(s, 1, [
        [T(xs[3], 64, "n", "f-blue", 13) + T(xs[4], 64, "n + 1", "f-blue", 13), "fade", 0.2],
        [T(160, 30, "step: if domino n falls, it knocks over n + 1", "", 12), "fade", 0.3],
        [T(160, 168, "n(n+1)/2 + (n+1) = (n+1)(n+2)/2", "f-gold", 13), "fade", 1.3],
        [T(160, 188, "assume the claim for n, prove it for n + 1", "f-muted", 11), "fade", 1.7],
      ]) +
      (s === 2 ? xs.map((_, i) => at(s, 2, fall(i, 0.3 + i * 0.32), "fade", 0)).join("") : "") +
      scene(s, 2, [[T(160, 30, "base case + step: every n falls", "f-gold", 13), "fade", 0.2], [T(160, 176, "checking a few dominoes proves nothing", "f-muted", 12), "fade", 2.8]]));
  },
};
