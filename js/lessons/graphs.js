// Animated lessons for Graphs.

import { stage, at, scene, R, L, T, A, dot, chips, clock, travel } from "./kit.js";

const V = (p, label, c = "f-panel s-gold", tc = "") => dot(p[0], p[1], label, c, 14, tc, 13);
const E = (p, q, c = "s-muted") => L(p[0], p[1], q[0], q[1], c);

export const graphLessons = {
  "g.count": (s) => {
    const pts = clock(6, 110, 96, 66);
    const edges = [];
    for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) edges.push([a, b]);
    const tree = [[220, 40], [190, 96], [250, 96], [170, 150], [210, 150]];
    const tEdges = [[0, 1], [0, 2], [1, 3], [1, 4]];
    return stage(196,
      (s <= 1 ? edges.map(([a, b], i) => at(s, 0, E(pts[a], pts[b], a === 0 && s === 1 ? "s-gold thick" : "s-muted"), "draw", 0.3 + i * 0.12)).join("") +
        pts.map((p, i) => V(p, String(i + 1))).join("") : "") +
      scene(s, 0, [[T(250, 80, "every pair", "", 13) + T(250, 100, "gets an edge", "", 13), "fade", 0.4], [T(250, 140, "K₆", "f-gold", 18), "pop", 2.2]]) +
      scene(s, 1, [
        [T(250, 60, "vertex 1 has 5 edges", "f-gold", 12), "fade", 0.2],
        [T(250, 90, "6 × 5 counts each", "", 12) + T(250, 108, "edge from both ends", "", 12), "fade", 0.8],
        [T(250, 146, "6 · 5 / 2 = 15", "f-gold", 16), "pop", 1.4],
      ]) +
      scene(s, 2, [
        [tEdges.map(([a, b]) => E(tree[a], tree[b], "s-green")).join("") + tree.map((p, i) => V(p, String(i + 1), "f-panel s-green")).join(""), "fade", 0],
        [T(210, 186, "a tree: 5 vertices, 4 edges", "f-green", 12), "fade", 0.6],
        [T(80, 60, "each edge has 2 ends:", "", 12) + T(80, 80, "degree sum = 2 × edges", "f-gold", 12), "fade", 1.0],
        [T(80, 120, "a tree on n vertices", "", 12) + T(80, 140, "has n − 1 edges", "f-gold", 12), "fade", 1.6],
      ]));
  },

  "g.degree": (s) => {
    const p = { A: [100, 100], B: [220, 36], C: [240, 150], D: [120, 172] };
    const all = [["A", "B"], ["A", "C"], ["A", "D"], ["C", "D"]];
    const deg = { A: 3, B: 1, C: 2, D: 2 };
    const nodes = Object.entries(p).map(([k, q]) => V(q, k, k === "A" ? "f-gold s-gold" : "f-panel s-gold", k === "A" ? "f-dark" : "")).join("");
    const arrows = [["B", "A"], ["A", "C"], ["D", "A"], ["C", "D"]].map(([a, b]) => {
      const [x0, y0] = p[a], [x1, y1] = p[b], d = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / d, uy = (y1 - y0) / d;
      return A(x0 + ux * 15, y0 + uy * 15, x1 - ux * 16, y1 - uy * 16, b === "A" ? "s-blue" : a === "A" ? "s-red" : "s-muted", 8);
    }).join("");
    return stage(200, (s <= 1 ? all.map(([a, b]) => E(p[a], p[b])).join("") : "") +
      (s <= 1 ? [["A", "B"], ["A", "C"], ["A", "D"]].map(([a, b], i) => at(s, 0, E(p[a], p[b], "s-gold thick"), "draw", 0.3 + i * 0.5)).join("") + nodes : "") +
      scene(s, 0, [[T(30, 30, "degree = edges touching", "f-muted", 12, "start"), "fade", 0.1]]) +
      scene(s, 1, [
        [T(30, 30, "deg(A) = 3", "f-gold", 16, "start"), "pop", 0.2],
        [Object.entries(p).map(([k, q]) => dot(q[0] + 18, q[1] - 15, String(deg[k]), k === "A" ? "f-gold s-gold" : "f-panel s-muted", 9, k === "A" ? "f-dark" : "", 11)).join(""), "pop", 0.8],
      ]) +
      scene(s, 2, [
        [arrows + Object.entries(p).map(([k, q]) => V(q, k)).join(""), "fade", 0],
        [T(20, 26, "A: in-degree 2 (arrows in)", "f-blue", 12, "start"), "fade", 0.6],
        [T(20, 46, "A: out-degree 1 (arrows out)", "f-red", 12, "start"), "fade", 1.0],
        [T(304, 178, "odd-degree vertices", "f-muted", 11, "end") + T(304, 193, "always come in pairs", "f-muted", 11, "end"), "fade", 1.5],
      ]));
  },

  "g.path": (s) => {
    const p = { A: [44, 100], B: [130, 36], C: [160, 150], D: [276, 100] };
    const es = [["A", "B"], ["B", "C"], ["C", "D"], ["A", "C"]];
    const ring = { A: ["f-gold s-gold", "0"], B: ["f-blue s-blue", "1"], C: ["f-blue s-blue", "1"], D: ["f-green s-green", "2"] };
    const order = [["A", 0.2], ["B", 0.9], ["C", 0.9], ["D", 1.6]];
    const ringLabel = (k) => k === "C" ? T(p.C[0] + 18, p.C[1] + 8, "ring 1", "f-blue", 11, "start") : T(p[k][0], p[k][1] - 22, `ring ${ring[k][1]}`, ring[k][0].split(" ")[0], 11);
    return stage(204,
      (s <= 1 ? es.map(([a, b]) => E(p[a], p[b])).join("") : "") +
      scene(s, 1, [[E(p.A, p.C, "s-gold thick") + E(p.C, p.D, "s-gold thick"), "draw", 0.2]]) +
      (s <= 1 ? Object.entries(p).map(([k, q]) => V(q, k)).join("") : "") +
      (s <= 1 ? order.map(([k, d]) => at(s, 0, V(p[k], k, ring[k][0], "f-dark") + ringLabel(k), "pop", d)).join("") : "") +
      scene(s, 0, [[T(160, 190, "BFS: A, then A's neighbors, then theirs", "f-muted", 12), "fade", 2.0]]) +
      scene(s, 1, [[T(160, 190, "D is in ring 2: A → C → D", "f-gold", 13), "fade", 1.0]]) +
      scene(s, 2, [
        [E([50, 60], [270, 60], "s-red") + T(160, 50, "10", "f-red", 14) + E([50, 60], [160, 140], "s-green") + E([160, 140], [270, 60], "s-green") +
          T(96, 112, "2", "f-green", 14) + T(224, 112, "3", "f-green", 14) + V([50, 60], "S") + V([270, 60], "T") + V([160, 140], "U"), "fade", 0],
        [T(160, 176, "1 edge costs 10; 2 edges cost 2 + 3 = 5", "", 12), "fade", 0.8],
        [T(160, 194, "with lengths, fewest edges ≠ shortest", "f-gold", 12), "fade", 1.3],
      ]));
  },

  "g.bfs": (s) => {
    const p = { A: [160, 30], B: [96, 88], C: [224, 88], D: [64, 148], E: [256, 148] };
    const es = [["A", "B"], ["A", "C"], ["B", "D"], ["C", "E"]];
    const graph = es.map(([a, b]) => E(p[a], p[b])).join("") + Object.entries(p).map(([k, q]) => V(q, k)).join("");
    const num = (k, n, c, d) => at(s, s, dot(p[k][0] + 18, p[k][1] - 14, String(n), c, 9, "f-dark", 11), "pop", d);
    const bfs = ["A", "B", "C", "D", "E"], dfs = ["A", "B", "D", "C", "E"];
    const strip = (o, c, y, cx = 160) => chips(cx, y, o.map((k) => [k, c, "f-dark"]), { size: 13, h: 24, gap: 6 }).svg;
    const way = [p.A, p.B, p.D, p.B, p.A, p.C, p.E].map(([x, y]) => [x - p.A[0], y - p.A[1]]);
    return stage(214, graph +
      (s === 0 ? bfs.map((k, i) => num(k, i + 1, "f-gold s-gold", 0.3 + i * 0.5)).join("") : "") +
      scene(s, 0, [[strip(bfs, "f-gold s-gold", 176), "fade", 2.8], [T(160, 168, "queue: first in, first out", "f-muted", 11), "fade", 0.3]]) +
      (s === 1 ? dfs.map((k, i) => num(k, i + 1, "f-blue s-blue", [0.3, 0.9, 1.5, 3.3, 3.9][i])).join("") +
        at(s, 1, travel(way, `<circle cx="${p.A[0]}" cy="${p.A[1]}" r="19" class="f-none s-blue thick"/>`, 3.6, 0.3), "fade") : "") +
      scene(s, 1, [[strip(dfs, "f-blue s-blue", 176), "fade", 4.1], [T(12, 22, "go deep,", "f-muted", 11, "start") + T(12, 37, "back up at a dead end", "f-muted", 11, "start"), "fade", 0.3]]) +
      scene(s, 2, [
        [T(64, 177, "BFS", "f-gold", 12, "end") + strip(bfs, "f-gold s-gold", 160, 186), "fade", 0.1],
        [T(64, 203, "DFS", "f-blue", 12, "end") + strip(dfs, "f-blue s-blue", 186, 186), "fade", 0.6],
      ]));
  },

  "g.adj": (s) => {
    const p = { 1: [70, 46], 2: [34, 140], 3: [112, 140] };
    const graph = (c12 = "s-muted", c13 = "s-muted") => E(p[1], p[2], c12) + E(p[1], p[3], c13) + Object.entries(p).map(([k, q]) => V(q, k)).join("");
    const M = [[0, 1, 1], [1, 0, 0], [1, 0, 0]];
    const gx = [190, 230, 270], gy = [44, 80, 116];
    const heads = gx.map((x, j) => T(x, 22, String(j + 1), "f-muted", 12)).join("") + gy.map((y, i) => T(162, y + 5, String(i + 1), "f-muted", 12)).join("");
    const cell = (i, j, c) => R(gx[j] - 16, gy[i] - 15, 32, 30, c, 5) + T(gx[j], gy[i] + 6, String(M[i][j]), M[i][j] ? "f-dark" : "f-muted", 15);
    const zeros = M.map((r, i) => r.map((v, j) => (v ? "" : cell(i, j, "f-panel"))).join("")).join("");
    return stage(196, heads + zeros +
      (s <= 1 ? graph(s === 0 ? "s-gold thick" : "s-muted", s === 0 ? "s-blue thick" : "s-muted") : graph()) +
      at(s, 0, cell(0, 1, "f-gold") + cell(1, 0, "f-gold"), "pop", 0.4) +
      at(s, 0, cell(0, 2, "f-blue") + cell(2, 0, "f-blue"), "pop", 1.0) +
      scene(s, 0, [[T(230, 170, "each edge fills 2 mirror cells", "f-muted", 11), "fade", 1.5]]) +
      scene(s, 1, [
        [A(p[2][0] + 8, p[2][1] - 14, p[1][0] - 6, p[1][1] + 14, "s-gold thick", 8), "draw", 0.2],
        [A(p[1][0] + 6, p[1][1] + 14, p[3][0] - 8, p[3][1] - 14, "s-gold thick", 8), "draw", 0.9],
        [T(74, 186, "walk 2 → 1 → 3", "f-gold", 13), "fade", 1.4],
        [T(230, 170, "only k = 1 works", "f-muted", 11), "fade", 1.8],
      ]) +
      scene(s, 2, [
        [R(170, 63, 120, 34, "f-none s-gold thick", 6), "fade", 0.2],
        [R(254, 26, 32, 108, "f-none s-blue thick", 6), "fade", 0.7],
        [T(230, 160, "row 2 · column 3", "", 12) + T(230, 178, "= 1·1 + 0·0 + 0·0 = 1", "f-gold", 12), "fade", 1.2],
        [T(74, 186, "(A²)₂₃ counts the walks", "f-gold", 11), "fade", 1.6],
      ]));
  },
};
