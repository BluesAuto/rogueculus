// Animated lessons for Boolean algebra.

import { stage, at, scene, R, C, L, P, T, box } from "./kit.js";

// Text with bars over some pieces, centered on cx. parts: [[text, barred], ...].
const charW = (ch) => (/[A-Z]/.test(ch) ? 0.68 : /[a-z]/.test(ch) ? 0.55 : /\d/.test(ch) ? 0.58 : /[ :,.]/.test(ch) ? 0.27 : /[→⊕]/.test(ch) ? 0.95 : 0.6);
function barred(cx, y, parts, c = "", size = 15) {
  const w = (t) => [...t].reduce((s, ch) => s + charW(ch), 0) * size;
  let x = cx - parts.reduce((s, [t]) => s + w(t), 0) / 2, svg = "";
  for (const [t, bar] of parts) {
    svg += T(x, y, t.replace(/ /g, "\u00a0"), c, size, "start"); // SVG would drop the edge spaces
    if (bar) svg += L(x + 1, y - size * 0.86, x + w(t) - 1, y - size * 0.86, c ? c.replace("f-", "s-") : "s-text");
    x += w(t);
  }
  return svg;
}
// A row of bit cells starting at x0.
const bitRow = (x0, y, bits, cls = () => ["f-panel s-muted", ""]) =>
  bits.split("").map((b, i) => box(x0 + i * 36, y, 30, 28, b, ...cls(i, b), 15)).join("");

// Gate symbols, output on the right at (x + 40, y).
const AND = (x, y, c = "f-panel s-gold") => P(`M${x},${y - 16} h18 a16,16 0 0 1 0,32 h-18 Z`, c);
const OR = (x, y, c = "f-panel s-gold") => P(`M${x},${y - 16} Q${x + 12},${y} ${x},${y + 16} Q${x + 28},${y + 16} ${x + 40},${y} Q${x + 28},${y - 16} ${x},${y - 16} Z`, c);
const XOR = (x, y, c = "f-panel s-gold") => OR(x + 4, y, c) + P(`M${x - 4},${y - 16} Q${x + 8},${y} ${x - 4},${y + 16}`, c.split(" ").find((k) => k.startsWith("s-")));
const bubble = (x, y, c = "s-gold") => C(x + 5, y, 5, `f-panel ${c}`);
const wires = (x, y, out = 40) => L(x - 16, y - 8, x + 2, y - 8) + L(x - 16, y + 8, x + 2, y + 8) + L(x + out, y, x + out + 16, y);

export const booleanLessons = {
  "ba.bits": (s) => {
    const x0 = 140;
    const place = ["8", "4", "2", "1"].map((v, i) => T(x0 + 15 + i * 36, 22, v, "f-muted", 11)).join("");
    const top = T(124, 54, "12", "", 15, "end") + bitRow(x0, 34, "1100") + T(124, 90, "10", "", 15, "end") + bitRow(x0, 70, "1010");
    const andCls = (i) => (i === 0 ? ["f-green s-green", "f-dark"] : ["f-panel s-muted", "f-muted"]);
    return stage(196,
      (s <= 1 ? place + top : "") +
      scene(s, 0, [[T(160, 130, "line the bits up by place value", "f-muted", 12), "fade", 0.4], [T(160, 154, "12 = 8 + 4,   10 = 8 + 2", "f-gold", 13), "fade", 1.0]]) +
      (s === 1 ? at(s, 1, R(x0 - 4, 30, 38, 72, "f-none s-green thick", 6), "fade", 0.2) +
        at(s, 1, T(124, 126, "&", "f-green", 16, "end") + bitRow(x0, 106, "1000", andCls) + T(x0 + 150, 126, "= 8", "f-green", 15, "start"), "slide", 0.6) : "") +
      scene(s, 1, [[T(160, 162, "|  →  1110 = 14", "f-gold", 13), "fade", 1.4], [T(160, 184, "^  →  0110 = 6", "f-blue", 13), "fade", 1.9]]) +
      scene(s, 2, [
        [T(70, 52, "3", "", 15, "end") + bitRow(84, 32, "00011"), "fade", 0],
        [T(70, 98, "3 << 2", "f-gold", 13, "end") + bitRow(84, 78, "01100", (i) => (i >= 3 ? ["f-panel s-muted", "f-muted"] : i ? ["f-gold s-gold", "f-dark"] : ["f-panel s-muted", ""])), "slide", 0.5, { dx: 72, dy: 0 }],
        [T(272, 98, "= 12", "f-gold", 15, "start"), "fade", 1.2],
        [T(160, 140, "<< k multiplies by 2ᵏ, >> k divides (rounding down)", "f-muted", 11), "fade", 1.6],
        [T(160, 170, "~x = −x − 1 in Python", "f-blue", 13), "fade", 2.2],
      ]));
  },

  "ba.laws": (s) => {
    const cols = [56, 108, 176, 256], rows = [52, 80, 108, 136];
    const data = [[0, 0, 0, 0], [0, 1, 0, 0], [1, 0, 0, 1], [1, 1, 1, 1]];
    const head = [T(cols[0], 26, "A", "f-blue", 14), T(cols[1], 26, "B", "", 14), T(cols[2], 26, "AB", "", 14), T(cols[3], 26, "A + AB", "f-gold", 14)];
    const cell = (r, c, cls = "") => T(cols[c], rows[r] + 5, String(data[r][c]), cls, 15);
    const table = (upto, hi) => head.slice(0, upto).join("") + data.map((_, r) => [0, 1, 2, 3].slice(0, upto).map((c) => cell(r, c, hi && (c === 0 || c === 3) ? (c === 0 ? "f-blue" : "f-gold") : "")).join("")).join("");
    return stage(196,
      (s === 0 ? table(3) + L(20, 36, 300, 36, "s-muted thin") +
        at(s, 0, head[3] + [0, 1, 2, 3].map((r) => cell(r, 3, "f-gold")).join(""), "fade", 0.6) : "") +
      scene(s, 0, [[T(160, 176, "A(1 + B): factor out A", "f-muted", 13), "fade", 1.2]]) +
      (s === 1 ? table(4, true) + L(20, 36, 300, 36, "s-muted thin") +
        at(s, 1, R(cols[0] - 18, 38, 36, 112, "f-none s-blue thick", 8) + R(cols[3] - 40, 38, 80, 112, "f-none s-gold thick", 8), "draw", 0.3) : "") +
      scene(s, 1, [[T(160, 176, "same column: A + AB = A", "f-gold", 14), "fade", 1.1]]) +
      scene(s, 2, [
        [barred(160, 34, [["A + ", false], ["A", true], [" = 1", false]], "", 15), "fade", 0.1],
        [barred(160, 66, [["A", false], ["A", true], [" = 0", false]], "", 15), "fade", 0.5],
        [barred(160, 98, [["A + ", false], ["A", true], ["B = A + B", false]], "", 15), "fade", 0.9],
        [barred(160, 136, [["AB", true], [" = ", false], ["A", true], [" + ", false], ["B", true]], "f-gold", 16), "fade", 1.4],
        [T(160, 172, "De Morgan: the bar splits and AND ↔ OR", "f-muted", 12), "fade", 1.8],
      ]));
  },

  "ba.gates": (s) => {
    const rowsT = [["00", "1"], ["01", "1"], ["10", "1"], ["11", "0"]];
    return stage(200,
      scene(s, 0, [
        [wires(40, 46) + AND(40, 46) + T(130, 51, "AND: all inputs 1", "", 12, "start"), "fade", 0.1],
        [wires(40, 100) + OR(40, 100) + T(130, 105, "OR: any input 1", "", 12, "start"), "fade", 0.6],
        [wires(40, 154) + XOR(40, 154) + T(130, 159, "XOR: an odd number of 1s", "", 12, "start"), "fade", 1.1],
      ]) +
      scene(s, 1, [
        [L(24, 52, 42, 52) + L(24, 68, 42, 68) + T(18, 56, "A", "", 13, "end") + T(18, 72, "B", "", 13, "end") + AND(40, 60) + bubble(74, 60) + L(84, 60, 100, 60) + T(60, 100, "NAND", "f-gold", 13), "fade", 0.1],
        [rowsT.map(([ab, o], i) => T(176, 44 + i * 26, ab, "", 14) + T(236, 44 + i * 26, o, o === "1" ? "f-green" : "f-red", 15)).join("") + T(176, 20, "AB", "f-muted", 12) + T(236, 20, "out", "f-muted", 12), "fade", 0.6],
        [R(214, 26, 44, 76, "f-none s-green thick", 6), "draw", 1.2],
        [T(160, 160, "NAND = NOT AND: 1 in 3 of 4 rows", "f-green", 13), "fade", 1.6],
        [T(160, 182, "NOR = NOT OR", "f-muted", 12), "fade", 2.0],
      ]) +
      scene(s, 2, [
        [L(14, 34, 30, 34) + L(14, 50, 30, 50) + T(10, 38, "A", "", 12, "end") + T(10, 54, "B", "", 12, "end") + AND(28, 42) + bubble(62, 42) + P("M72,42 L96,42 L96,68 L124,68") +
          L(14, 84, 124, 84) + T(10, 88, "C", "", 12, "end") + XOR(116, 76) + L(160, 76, 176, 76), "fade", 0.1],
        [T(240, 34, "C = 0: copies NAND", "", 12) + T(240, 52, "3 rows", "f-green", 13), "fade", 0.6],
        [T(240, 86, "C = 1: flips NAND", "", 12) + T(240, 104, "1 row", "f-green", 13), "fade", 1.2],
        [T(160, 160, "3 + 1 = 4 of the 8 rows", "f-gold", 15), "pop", 1.8],
      ]));
  },

  "ba.sop": (s) => {
    const rows = [["0", "0", "0"], ["0", "1", "1"], ["1", "0", "1"], ["1", "1", "0"]];
    const ys = [52, 80, 108, 136];
    const head = T(40, 26, "A", "", 14) + T(76, 26, "B", "", 14) + T(122, 26, "f", "f-gold", 14) + L(20, 36, 140, 36, "s-muted thin");
    const table = head + rows.map(([a, b, f], i) => T(40, ys[i] + 5, a, "", 15) + T(76, ys[i] + 5, b, "", 15) + T(122, ys[i] + 5, f, f === "1" ? "f-green" : "f-muted", 15)).join("");
    const term1 = barred(220, ys[1] + 5, [["A", true], ["B", false]], "f-green", 16), term2 = barred(220, ys[2] + 5, [["A", false], ["B", true]], "f-green", 16);
    return stage(196, table +
      at(s, 0, R(22, ys[1] - 13, 116, 26, "f-none s-green", 6) + R(22, ys[2] - 13, 116, 26, "f-none s-green", 6), "draw", 0.2) +
      (s === 0 ? at(s, 0, term1, "slide", 0.7, { dx: -40, dy: 0 }) + at(s, 0, term2, "slide", 1.2, { dx: -40, dy: 0 }) : s > 0 ? term1 + term2 : "") +
      scene(s, 0, [[T(220, 40, "bar the 0 inputs", "f-muted", 12), "fade", 1.6]]) +
      scene(s, 1, [[barred(160, 180, [["f = ", false], ["A", true], ["B + A", false], ["B", true]], "f-gold", 17), "pop", 0.3], [T(220, 40, "OR the products", "f-muted", 12), "fade", 0.8]]) +
      scene(s, 2, [
        [barred(160, 180, [["f = ", false], ["A", true], ["B + A", false], ["B", true], [" = A ⊕ B", false]], "f-gold", 16), "fade", 0.1],
        [R(22, ys[3] - 13, 116, 26, "f-none s-red", 6), "draw", 0.6],
        [T(220, 150, "check row 11: f = 0", "f-red", 12), "fade", 1.0],
      ]));
  },

  "ba.kmap": (s) => {
    const cx = [116, 164, 212, 260], ry = [74, 118], w = 46, h = 42;
    const on = [[1, 0, 0, 1], [1, 0, 1, 1]];
    const grid = T(52, 40, "A \\ BC", "f-muted", 11) + ["00", "01", "11", "10"].map((l, i) => T(cx[i], 44, l, "f-muted", 12)).join("") +
      ["0", "1"].map((l, j) => T(78, ry[j] + 5, l, "f-muted", 12)).join("") +
      on.map((r, j) => r.map((v, i) => R(cx[i] - w / 2, ry[j] - h / 2, w, h, "f-panel s-muted", 3) + T(cx[i], ry[j] + 6, String(v), v ? "" : "f-muted", 16)).join("")).join("");
    const green = R(cx[0] - w / 2 + 3, ry[0] - h / 2 + 3, w - 6, 2 * h - 6, "f-none s-green thick", 10) + R(cx[3] - w / 2 + 3, ry[0] - h / 2 + 3, w - 6, 2 * h - 6, "f-none s-green thick", 10);
    const blue = R(cx[2] - w / 2 + 6, ry[1] - h / 2 + 6, 2 * w - 12, h - 12, "f-none s-blue thick", 10);
    return stage(196, grid +
      scene(s, 0, [
        [P(`M${cx[0]},150 Q${(cx[0] + cx[3]) / 2},${176} ${cx[3]},150`, "s-gold dash"), "draw", 0.4],
        [T(188, 188, "the edges wrap around", "f-gold", 12), "fade", 1.0],
        [T(160, 20, "Gray order: neighbors differ in one input", "f-muted", 11), "fade", 0.2],
      ]) +
      at(s, 1, green, "draw", 0.3) +
      scene(s, 1, [[barred(160, 20, [["columns 00 and 10: C = 0  →  ", false], ["C", true]], "f-green", 12), "fade", 1.0], [T(188, 176, "one group of four", "f-green", 12), "fade", 1.4]]) +
      at(s, 2, blue, "draw", 0.3) +
      scene(s, 2, [
        [T(160, 20, "A = 1, B = 1  →  AB", "f-blue", 12), "fade", 0.9],
        [barred(188, 180, [["f = ", false], ["C", true], [" + AB: 2 terms", false]], "f-gold", 15), "pop", 1.4],
      ]));
  },
};
