// Animated lessons for Trees.

import { stage, at, scene, L, T, box, dot, chips, travel, spread } from "./kit.js";

const V = (p, label, c = "f-panel s-gold", tc = "", r = 14) => dot(p[0], p[1], label, c, r, tc, 13);
const E = (p, q, c = "s-muted") => L(p[0], p[1], q[0], q[1], c);
// An edge that stops at the rim of two dots of radius r, for edges drawn over dots.
const Er = (p, q, r, c = "s-muted") => {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / d, uy = (q[1] - p[1]) / d;
  return L(p[0] + ux * r, p[1] + uy * r, q[0] - ux * r, q[1] - uy * r, c);
};

export const treeLessons = {
  "t.size": (s) => {
    // A perfect tree of height 3: level d sits at row d with 2^d nodes.
    const ys = [26, 64, 102, 140], xs = [];
    xs[3] = spread(8, 32, 240);
    xs[2] = [0, 1, 2, 3].map((i) => (xs[3][2 * i] + xs[3][2 * i + 1]) / 2);
    xs[1] = [0, 1].map((i) => (xs[2][2 * i] + xs[2][2 * i + 1]) / 2);
    xs[0] = [(xs[1][0] + xs[1][1]) / 2];
    const edges = [1, 2, 3].map((d) => xs[d].map((x, i) => Er([xs[d - 1][i >> 1], ys[d - 1]], [x, ys[d]], 9)).join(""));
    const level = (d, c = "f-panel s-gold") => xs[d].map((x) => dot(x, ys[d], "", c, 9)).join("");
    const counts = ["1", "2", "4", "8"];
    // A small full binary tree: internal nodes gold, leaves green.
    const f = { r: [96, 40], a: [56, 92], b: [136, 92], c: [104, 144], d: [168, 144] };
    return stage(196,
      (s <= 1 ? [0, 1, 2, 3].map((d) => at(s, 0, (d ? edges[d - 1] : "") + level(d, s === 1 && d === 3 ? "f-green s-green" : "f-panel s-gold") +
        T(296, ys[d] + 5, `${counts[d]}`, d === 3 && s === 1 ? "f-green" : "f-gold", 15, "end"), "pop", 0.3 + d * 0.6)).join("") : "") +
      scene(s, 0, [[T(296, 172, "each level doubles", "f-muted", 12, "end"), "fade", 2.6]]) +
      scene(s, 1, [
        [T(160, 172, "1 + 2 + 4 + 8 = 15 = 2⁴ − 1", "f-gold", 15), "fade", 0.3],
        [T(160, 192, "the 8 at the bottom are the 2³ leaves", "f-green", 12), "fade", 1.1],
      ]) +
      scene(s, 2, [
        [E(f.r, f.a) + E(f.r, f.b) + E(f.b, f.c) + E(f.b, f.d) + V(f.r, "", "f-gold s-gold") + V(f.b, "", "f-gold s-gold") +
          V(f.a, "", "f-green s-green") + V(f.c, "", "f-green s-green") + V(f.d, "", "f-green s-green"), "fade", 0],
        [T(28, 182, "2 internal", "f-gold", 12, "start") + T(108, 182, "3 leaves", "f-green", 12, "start"), "fade", 0.6],
        [T(300, 56, "full tree:", "", 12, "end") + T(300, 74, "leaves = internal + 1", "f-gold", 12, "end"), "fade", 1.1],
        [T(300, 120, "n nodes need height", "", 12, "end") + T(300, 138, "at least ⌊log₂ n⌋", "f-gold", 12, "end"), "fade", 1.7],
      ]));
  },

  "t.traverse": (s) => {
    const p = { A: [160, 34], B: [100, 88], C: [220, 88], D: [64, 142], E: [136, 142] };
    const tree = [["A", "B"], ["A", "C"], ["B", "D"], ["B", "E"]].map(([a, b]) => E(p[a], p[b])).join("") + Object.entries(p).map(([k, q]) => V(q, k)).join("");
    const orders = [["A", "B", "D", "E", "C"], ["D", "B", "E", "A", "C"], ["D", "E", "B", "C", "A"]];
    const cls = ["f-gold s-gold", "f-blue s-blue", "f-green s-green"];
    const side = [[-21, 0], [0, 21], [21, 0]]; // where you read the node: left, under, right
    const names = ["preorder: node, left, right", "inorder: left, node, right", "postorder: left, right, node"];
    const marks = (k) => orders[k].map((n, i) => at(s, k, dot(p[n][0] + side[k][0], p[n][1] + side[k][1], String(i + 1), cls[k], 8, "f-dark", 10), "pop", 0.3 + i * 0.45)).join("");
    const strip = (k) => chips(160, 172, orders[k].map((n) => [n, cls[k], "f-dark"]), { size: 13, h: 24 }).svg;
    return stage(204, tree +
      [0, 1, 2].map((k) => (s === k ? marks(k) + scene(s, k, [[strip(k), "fade", 2.6], [T(160, 14, names[k], cls[k].split(" ")[0], 12), "fade", 0.1]]) : "")).join(""));
  },

  "t.bst": (s) => {
    const keys = ["50", "30", "70", "20", "40", "60"];
    const p = { 50: [160, 50], 30: [96, 102], 70: [224, 102], 20: [60, 154], 40: [132, 154], 60: [188, 154] };
    const parent = { 30: "50", 70: "50", 20: "30", 40: "30", 60: "70" };
    const node = (k, c = "f-panel s-gold", tc = "") => V(p[k], k, c, tc, 15);
    const edge = (k, c) => Er(p[parent[k]], p[k], 15, c);
    const row = (upto) => chips(160, 6, keys.map((k, i) => [k, i < upto ? "f-gold s-gold" : "f-panel s-muted", i < upto ? "f-dark" : "f-muted"]), { size: 12, h: 22 }).svg;
    const first = ["50", "30", "70"], second = ["20", "40", "60"];
    return stage(196,
      (s === 0 ? row(3) : s === 1 ? row(6) : row(0)) +
      at(s, 0, first.map((k, i) => at(s, 0, (i ? edge(k) : "") + node(k), "pop", 0.3 + i * 0.6)).join(""), "fade") +
      scene(s, 0, [[T(160, 186, "smaller goes left, larger goes right", "f-muted", 12), "fade", 1.8]]) +
      at(s, 1, second.map((k, i) => at(s, 1, edge(k) + node(k), "pop", 0.3 + i * 0.6)).join(""), "fade") +
      scene(s, 1, [[T(160, 186, "20 < 30 · 40 > 30 · 60 < 70", "f-muted", 12), "fade", 2.0]]) +
      scene(s, 2, [
        [edge("30", "s-gold thick") + node("50", "f-gold s-gold", "f-dark"), "draw", 0.2],
        [T(118, 70, "40 < 50: left", "f-gold", 11, "end"), "fade", 0.4],
        [edge("40", "s-gold thick") + node("30", "f-gold s-gold", "f-dark"), "draw", 0.9],
        [T(122, 128, "40 > 30: right", "f-gold", 11, "start"), "fade", 1.1],
        [node("40", "f-green s-green", "f-dark"), "pop", 1.6],
        [T(160, 186, "found after 3 comparisons", "f-green", 13), "fade", 2.0],
      ]));
  },

  "t.heap": (s) => {
    const at7 = [[160, 26], [100, 68], [220, 68], [70, 110], [130, 110], [190, 110], [250, 110]];
    const before = ["2", "5", "3", "9", "6", "4"], after = ["1", "5", "2", "9", "6", "4", "3"];
    const vals = s === 2 ? after : before;
    const kids = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
    const cellX = (i) => 27 + i * 38;
    const cell = (i, v, c = "f-panel s-muted", tc = "") => box(cellX(i), 140, 34, 28, v, c, tc, 14) + T(cellX(i) + 17, 186, String(i), "f-muted", 11);
    const hi = s === 0 ? { 1: ["f-blue s-blue", "f-dark"], 3: ["f-green s-green", "f-dark"], 4: ["f-green s-green", "f-dark"] }
      : s === 1 ? { 0: ["f-gold s-gold", "f-dark"] } : {};
    const n = s === 2 ? 7 : 6;
    const tree = kids.filter(([, b]) => b < n).map(([a, b]) => E(at7[a], at7[b], s === 2 && (b === 2 || b === 6) ? "s-gold" : "s-muted")).join("") +
      vals.map((v, i) => (s === 2 && (i === 0 || i === 2 || i === 6) ? "" : V(at7[i], v, ...(hi[i] ?? [])))).join("");
    const array = vals.map((v, i) => (s === 2 && (i === 0 || i === 2 || i === 6) ? "" : cell(i, v, ...(hi[i] ?? [])))).join("");
    return stage(196, tree + array +
      scene(s, 0, [
        [T(312, 22, "children of 1:", "", 11, "end") + T(312, 38, "2·1+1 = 3", "f-green", 11, "end") + T(312, 54, "2·1+2 = 4", "f-green", 11, "end"), "fade", 0.3],
        [T(8, 22, "parent of 4:", "", 11, "start") + T(8, 38, "⌊(4−1)/2⌋ = 1", "f-blue", 11, "start"), "fade", 1.0],
      ]) +
      scene(s, 1, [
        [T(312, 22, "every parent ≤", "", 11, "end") + T(312, 38, "its children", "", 11, "end"), "fade", 0.2],
        [T(8, 22, "smallest", "f-gold", 12, "start") + T(8, 38, "at the root", "f-gold", 12, "start"), "fade", 0.8],
      ]) +
      (s === 2 ? at(s, 2, travel([[90, 84], [60, 42], [0, 0]], V(at7[0], "1", "f-green s-green", "f-dark"), 1.6, 0.4), "fade", 0) +
        at(s, 2, V(at7[2], "2") + V(at7[6], "3"), "pop", 2.1) +
        at(s, 2, cell(0, "1", "f-green s-green", "f-dark") + cell(2, "2") + cell(6, "3"), "pop", 2.3) : "") +
      scene(s, 2, [
        [T(312, 22, "1 < 3: swap", "f-gold", 11, "end") + T(312, 38, "1 < 2: swap", "f-gold", 11, "end"), "fade", 0.6],
        [T(8, 22, "2 swaps", "f-green", 13, "start"), "fade", 2.4],
      ]));
  },

  "t.mst": (s) => {
    const p = { A: [64, 40], B: [256, 40], C: [64, 140], D: [256, 140] };
    const es = [["A", "B", 1], ["C", "D", 2], ["A", "C", 3], ["B", "C", 4], ["B", "D", 5]];
    const label = (a, b, w, c = "f-gold") => {
      const x = (p[a][0] + p[b][0]) / 2, y = (p[a][1] + p[b][1]) / 2;
      const [dx, dy] = a === "A" && b === "C" ? [-14, 0] : a === "B" && b === "D" ? [14, 0] : a === "B" && b === "C" ? [12, -10] : [0, -12];
      return T(x + dx, y + dy + 5, String(w), c, 14);
    };
    const graph = (c = () => "s-muted") => es.map(([a, b, w]) => E(p[a], p[b], c(w)) + label(a, b, w)).join("") + Object.entries(p).map(([k, q]) => V(q, k)).join("");
    const keep = (w) => (w <= 3 ? "s-green thick" : "s-red dash");
    return stage(196,
      (s === 0 ? graph() : "") +
      scene(s, 0, [[T(160, 178, "4 vertices: keep 3 edges, no cycle", "f-muted", 12), "fade", 0.4]]) +
      (s >= 1 ? graph((w) => (s === 2 ? (w <= 3 ? "s-green thick" : "s-muted faint") : "s-muted")) : "") +
      (s === 1 ? es.map(([a, b, w], i) => at(s, 1, E(p[a], p[b], keep(w)) + label(a, b, w, w <= 3 ? "f-green" : "f-red"), "draw", 0.3 + i * 0.7)).join("") +
        Object.entries(p).map(([k, q]) => V(q, k)).join("") : "") +
      scene(s, 1, [
        [T(160, 178, "cheapest first: keep 1, 2, 3", "f-green", 12), "fade", 2.0],
        [T(160, 194, "skip 4 and 5: each would close a cycle", "f-red", 12), "fade", 3.4],
      ]) +
      scene(s, 2, [[T(160, 182, "total: 1 + 2 + 3 = 6", "f-gold", 16), "pop", 0.4]]));
  },
};
