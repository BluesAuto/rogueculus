// Animated lessons for Linear algebra.

import { stage, at, scene, R, C, L, T, A, box, dot, axes, brackets, move } from "./kit.js";

// A small grid with axes, for vectors.
function plane(ax, x0, x1, y0, y1) {
  let g = "";
  for (let x = x0; x <= x1; x++) g += L(ax.X(x), ax.Y(y0), ax.X(x), ax.Y(y1), x === 0 ? "s-muted" : "s-muted faint thin");
  for (let y = y0; y <= y1; y++) g += L(ax.X(x0), ax.Y(y), ax.X(x1), ax.Y(y), y === 0 ? "s-muted" : "s-muted faint thin");
  return g;
}
// Matrix entries as text in a grid with brackets. cells[r][c].
function matrix(x, y, cells, { dx = 34, dy = 32, c = "" } = {}) {
  const rows = cells.length, cols = cells[0].length;
  return brackets(x - 8, y - 6, x + cols * dx - 8, y + rows * dy - 6) +
    cells.map((r, i) => r.map((v, j) => T(x + j * dx + dx / 2 - 8, y + i * dy + 16, String(v), c, 16)).join("")).join("");
}

export const linalgLessons = {
  "la.vec": (s) => {
    const ax = axes(-1, 7, -2, 5, 20, 300, 14, 182);
    const vec = (x0, y0, x1, y1, c) => A(ax.X(x0), ax.Y(y0), ax.X(x1), ax.Y(y1), c, 9);
    return stage(196, plane(ax, -1, 7, -2, 5) +
      at(s, 0, vec(0, 0, 1, 2, "s-blue") + T(ax.X(0.2), ax.Y(1.4), "u", "f-blue", 14, "end"), "draw", 0.1) +
      at(s, 0, vec(0, 0, 2, 4, "s-blue thick") + T(ax.X(1.75), ax.Y(4.3), "2u = (2, 4)", "f-blue", 13, "end"), "draw", 0.9) +
      scene(s, 0, [[T(300, 30, "scale: double each part", "f-muted", 11, "end"), "fade", 1.4]]) +
      at(s, 1, vec(2, 4, 5, 3, "s-green") + T(ax.X(4), ax.Y(4.1), "+ v = (3, −1)", "f-green", 13), "draw", 0.2) +
      at(s, 1, vec(0, 0, 5, 3, "s-gold thick") + T(ax.X(5.2), ax.Y(2.4), "(5, 3)", "f-gold", 14, "start"), "draw", 1.1) +
      scene(s, 1, [[T(300, 196 - 10, "add part by part: (2+3, 4−1)", "f-muted", 11, "end"), "fade", 1.6]]) +
      scene(s, 2, [
        [L(ax.X(5), ax.Y(3), ax.X(0), ax.Y(3), "s-gold dash"), "fade", 0.2],
        [dot(ax.X(0), ax.Y(3), "3", "f-gold s-gold", 11, "f-dark", 12), "pop", 0.7],
        [T(300, 186, "2nd component: 3", "f-gold", 13, "end"), "fade", 1.0],
      ]));
  },

  "la.dot": (s) => {
    const xs = [110, 170, 230], a = [1, 2, 3], b = [4, 0, -1], pr = [4, 0, -3];
    const rows = T(60, 48, "a", "f-blue", 15) + T(60, 98, "b", "f-green", 15) +
      xs.map((x, i) => box(x - 20, 28, 40, 30, String(a[i]), "f-panel s-blue", "", 16) + box(x - 20, 78, 40, 30, String(b[i]).replace("-", "−"), "f-panel s-green", "", 16)).join("");
    return stage(188, (s <= 1 ? rows : "") +
      (s <= 1 ? xs.map((x, i) => at(s, 0, L(x, 60, x, 76, "s-text") + box(x - 20, 124, 40, 28, String(pr[i]).replace("-", "−"), "f-gold s-gold", "f-dark", 15), "pop", 0.3 + i * 0.5)).join("") : "") +
      scene(s, 0, [[T(160, 176, "multiply matching parts", "f-muted", 12), "fade", 1.9]]) +
      scene(s, 1, [[T(160, 176, "4 + 0 − 3 = 1", "f-gold", 17), "pop", 0.2]]) +
      scene(s, 2, [
        [A(60, 140, 140, 140, "s-blue", 9) + A(60, 140, 60, 60, "s-green", 9) + R(60, 128, 12, 12, "f-none s-muted thin", 0), "draw", 0.1],
        [T(100, 172, "dot = 0: perpendicular", "f-muted", 12), "fade", 0.8],
        [[40, 80, 120].map((y, i) => L(196, y, 262, 92, "s-muted") + dot(186, y, `x${i + 1}`, "f-panel s-green", 11, "", 10)).join("") + dot(276, 92, "Σ", "f-gold s-gold", 15, "f-dark", 15), "fade", 1.2],
        [T(236, 150, "a neuron: weights · inputs", "f-muted", 11), "fade", 1.7],
      ]));
  },

  "la.matvec": (s) => {
    const M = [[1, 2], [3, 4]];
    const mx = 40, my = 40;
    const left = matrix(mx, my, M) + matrix(128, my, [[5], [6]], { c: "f-blue" }) + T(186, 76, "=", "", 18);
    const res = (i, v) => box(206, my - 2 + i * 32, 44, 26, String(v), "f-gold s-gold", "f-dark", 15);
    const hl = (i) => R(mx - 6, my - 4 + i * 32, 74, 28, "f-gold faint", 6);
    return stage(184,
      (s <= 1 ? left : "") +
      scene(s, 0, [[hl(0), "blink", 0.2], [T(160, 130, "row 1 · (5, 6) = 1·5 + 2·6 = 17", "", 13), "fade", 0.6]]) +
      (s <= 1 ? at(s, 0, res(0, 17), "pop", 1.2) : "") +
      scene(s, 1, [[hl(1), "blink", 0.2], [T(160, 130, "row 2 · (5, 6) = 3·5 + 4·6 = 39", "f-gold", 13), "fade", 0.6]]) +
      (s <= 1 ? at(s, 1, res(1, 39), "pop", 1.2) : "") +
      scene(s, 2, [
        [dot(60, 50, "5", "f-panel s-blue", 15, "", 13) + dot(60, 130, "6", "f-panel s-blue", 15, "", 13) + T(60, 170, "inputs", "f-muted", 11), "fade", 0],
        [L(76, 50, 244, 50, "s-muted") + L(76, 50, 244, 130, "s-muted") + L(76, 130, 244, 50, "s-muted") + L(76, 130, 244, 130, "s-muted") +
          T(150, 44, "1", "f-gold", 12) + T(110, 74, "3", "f-gold", 12) + T(110, 112, "2", "f-gold", 12) + T(150, 146, "4", "f-gold", 12), "draw", 0.4],
        [dot(260, 50, "17", "f-gold s-gold", 16, "f-dark", 13) + dot(260, 130, "39", "f-gold s-gold", 16, "f-dark", 13) + T(260, 170, "outputs", "f-muted", 11), "pop", 1.1],
      ]));
  },

  "la.matmul": (s) => {
    const A1 = [[1, 2], [0, 1]], B1 = [[3, 1], [4, 2]], AB = [[11, 5], [4, 2]];
    const ax = 24, bx = 112, cx = 216, y = 36;
    const base = matrix(ax, y, A1) + T(ax + 26, 24, "A", "f-muted", 12) + matrix(bx, y, B1) + T(bx + 26, 24, "B", "f-muted", 12) + T(196, 72, "=", "", 18) +
      brackets(cx - 8, y - 6, cx + 60, y + 58);
    const row = R(ax - 6, y - 4, 74, 28, "f-gold faint", 6), col = R(bx + 28, y - 4, 32, 60, "f-blue faint", 6);
    return stage(184, base +
      at(s, 0, row, "fade", 0.3) + at(s, 0, col, "fade", 0.8) +
      at(s, 0, R(cx + 30, y - 2, 28, 26, "f-none s-gold", 5), "pop", 1.3) +
      scene(s, 0, [[T(160, 130, "(AB)₁₂ = row 1 of A · column 2 of B", "", 13), "fade", 1.5]]) +
      scene(s, 1, [[T(160, 130, "row (1, 2),  column (1, 2)", "", 14), "fade", 0.2], [T(160, 156, "1·1 + 2·2", "f-gold", 16), "fade", 0.8]]) +
      at(s, 2, T(cx + 44, y + 16, "5", "f-gold", 16), "pop", 0.2) +
      at(s, 2, T(cx + 10, y + 16, "11", "f-muted", 15) + T(cx + 10, y + 48, "4", "f-muted", 15) + T(cx + 44, y + 48, "2", "f-muted", 15), "fade", 0.7) +
      scene(s, 2, [[T(160, 130, "1·1 + 2·2 = 5", "f-gold", 16), "fade", 0.2], [T(160, 160, "swap the order and BA is a different matrix", "f-muted", 12), "fade", 1.2]]));
  },

  "la.det": (s) => {
    const m = matrix(110, 30, [[3, 1], [2, 4]]);
    const ax = axes(0, 5, 0, 7, 24, 164, 14, 182);
    const pts = (q) => q.map(([x, y]) => `${ax.X(x).toFixed(1)},${ax.Y(y).toFixed(1)}`).join(" ");
    const sq = pts([[0, 0], [1, 0], [1, 1], [0, 1]]), par = pts([[0, 0], [3, 2], [4, 6], [1, 4]]);
    let grid = "";
    for (let x = 0; x <= 5; x++) grid += L(ax.X(x), ax.Y(0), ax.X(x), ax.Y(7), "s-muted faint thin");
    for (let y = 0; y <= 7; y++) grid += L(ax.X(0), ax.Y(y), ax.X(5), ax.Y(y), "s-muted faint thin");
    return stage(196,
      (s <= 1 ? m : "") +
      scene(s, 0, [
        [C(119, 40, 12, "f-none s-green") + C(153, 72, 12, "f-none s-green") + L(128, 48.5, 144, 63.5, "s-green thick"), "draw", 0.3],
        [C(153, 40, 12, "f-none s-red") + C(119, 72, 12, "f-none s-red") + L(144, 48.5, 128, 63.5, "s-red thick"), "draw", 0.9],
        [T(160, 120, "a·d  −  b·c", "", 18), "fade", 1.3], [T(160, 146, "green diagonal minus red diagonal", "f-muted", 12), "fade", 1.7],
      ]) +
      scene(s, 1, [[T(160, 120, "3·4 − 1·2 = 12 − 2 = 10", "f-gold", 17), "fade", 0.2]]) +
      scene(s, 2, [
        [grid + L(ax.X(0), ax.Y(0), ax.X(5), ax.Y(0), "s-muted") + L(ax.X(0), ax.Y(0), ax.X(0), ax.Y(7), "s-muted"), "fade", 0],
        [`<polygon points="${par}" class="f-gold soft s-gold">${move("points", sq, par, 1.4, 0.6)}</polygon>`, "fade", 0.1],
        [T(244, 60, "unit square: area 1", "f-muted", 12), "fade", 0.2],
        [T(244, 90, "after the matrix:", "", 12) + T(244, 112, "area 10", "f-gold", 16), "fade", 2.0],
        [T(244, 160, "det 0: flattened to a line,", "f-red", 11) + T(244, 176, "no way to undo it", "f-red", 11), "fade", 2.6],
      ]));
  },

  "la.eigen": (s) => {
    const cx = 160, cy = 104, k = 21;
    const P2 = (x, y) => [cx + x * k, cy - y * k];
    const vec = (v, Av, c, delay) => {
      const [x0, y0] = P2(...v), [x1, y1] = P2(...Av);
      return `<line x1="${cx}" y1="${cy}" x2="${x1}" y2="${y1}" class="${c}">${move("x2", x0, x1, 1.3, delay)}${move("y2", y0, y1, 1.3, delay)}</line>` +
        `<circle cx="${x1}" cy="${y1}" r="4" class="${c.replace(/s-(\w+).*/, "f-$1")}">${move("cx", x0, x1, 1.3, delay)}${move("cy", y0, y1, 1.3, delay)}</circle>`;
    };
    const line = (dx, dy, c) => L(cx - dx * 100, cy + dy * 100, cx + dx * 100, cy - dy * 100, `${c} dash thin`);
    return stage(200,
      scene(s, 0, [
        [T(160, 40, "det(A − λI) = 0", "", 17), "fade", 0.1],
        [T(160, 76, "λ² − (trace) λ + det = 0", "f-muted", 14), "fade", 0.6],
        [T(160, 112, "trace = 2 + 2 = 4,   det = 4 − 1 = 3", "f-gold", 14), "fade", 1.2],
        [T(160, 148, "λ² − 4λ + 3 = 0", "f-gold", 17), "pop", 1.8],
      ]) +
      scene(s, 1, [
        [T(160, 50, "λ² − 4λ + 3 = (λ − 1)(λ − 3)", "", 16), "fade", 0.1],
        [dot(110, 110, "1", "f-panel s-blue", 18, "f-blue", 16) + dot(210, 110, "3", "f-gold s-gold", 18, "f-dark", 16), "pop", 0.8],
        [T(160, 160, "eigenvalues 1 and 3: the larger is 3", "f-gold", 13), "fade", 1.3],
      ]) +
      scene(s, 2, [
        [line(1, 1, "s-gold") + line(1, -1, "s-blue"), "fade", 0],
        [vec([1, 1], [3, 3], "s-gold thick", 0.5) + vec([1, -1], [1, -1], "s-blue thick", 0.5) + vec([1, 0], [2, 1], "s-muted", 0.5) + vec([0, 1], [1, 2], "s-muted", 0.5), "fade", 0.2],
        [T(236, 62, "(1, 1)", "f-gold", 12, "start") + T(236, 78, "stretches ×3", "f-gold", 12, "start"), "fade", 1.9],
        [T(310, 150, "(1, −1)", "f-blue", 12, "end") + T(310, 166, "stays put: ×1", "f-blue", 12, "end"), "fade", 2.2],
        [T(16, 100, "others turn", "f-muted", 11, "start") + T(16, 114, "off their line", "f-muted", 11, "start"), "fade", 2.5],
      ]));
  },
};
