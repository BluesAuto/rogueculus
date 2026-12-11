// Animated lessons for Number theory.

import { stage, at, scene, R, C, L, P, T, A, box, dot, chips, clock, spin } from "./kit.js";

// A clock face with n positions; `mark` maps position -> classes.
function face(n, cx, cy, r, mark = {}) {
  return C(cx, cy, r + 14, "f-none s-muted thin") + clock(n, cx, cy, r).map(([x, y], k) => dot(x, y, String(k), mark[k] ?? "f-panel s-muted", 11, "", 12)).join("");
}
// An arc hop around a clock from position a to b (short way, bulging outward).
function hop(n, cx, cy, r, a, b, c = "s-gold") {
  const [x0, y0] = clock(n, cx, cy, r)[a], [x1, y1] = clock(n, cx, cy, r)[b];
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = mx - cx, dy = my - cy, d = Math.hypot(dx, dy) || 1;
  const bulge = r * 0.55;
  return P(`M${x0.toFixed(1)},${y0.toFixed(1)} Q${(mx + (dx / d) * bulge).toFixed(1)},${(my + (dy / d) * bulge).toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`, c);
}

export const numtheoryLessons = {
  "n.mod": (s) => {
    const cx = 64, cy = 92, r = 38;
    const hand = spin(cx, cy, 0, 47 * 72, L(cx, cy, cx, cy - r + 14, "s-gold thick"), 3, 0.4);
    let dots = "";
    for (let g = 0; g < 10; g++) for (let k = 0; k < (g < 9 ? 5 : 2); k++) dots += C(138 + g * 17, 60 + k * 14, 5, g < 9 ? "f-gold" : "f-red");
    const nl = (v) => 40 + (v + 8) * 22;
    return stage(184,
      (s <= 1 ? face(5, cx, cy, r, { 2: "f-gold s-gold" }) + at(s, 0, hand, "fade") : "") +
      scene(s, 0, [[T(220, 70, "a 5-hour clock only", "", 13) + T(220, 90, "shows 0, 1, 2, 3, 4", "", 13), "fade", 0.2], [T(220, 126, "47 steps around it", "f-muted", 12) + T(220, 146, "lands on 2", "f-gold", 14), "fade", 3.4]]) +
      (s === 1 ? at(s, 1, dots, "fade", 0.2) : "") +
      scene(s, 1, [[R(287, 52, 14, 34, "f-none s-red", 4), "blink", 1.0], [T(222, 150, "47 = 9 · 5 + 2", "f-gold", 17), "pop", 1.3], [T(222, 172, "9 full groups, 2 left over", "f-muted", 12), "fade", 1.7]]) +
      scene(s, 2, [
        [L(30, 110, 300, 110, "s-muted") + [-7, -4, -1, 0, 2].map((v) => L(nl(v), 104, nl(v), 116, "s-text") + T(nl(v), 134, String(v).replace("-", "−"), v === 2 ? "f-gold" : "", 13)).join(""), "fade", 0],
        [[[-7, -4], [-4, -1], [-1, 2]].map(([a, b]) => P(`M${nl(a)},100 Q${(nl(a) + nl(b)) / 2},60 ${nl(b)},100`, "s-gold")).join(""), "draw", 0.4],
        [T(nl(-5.5), 58, "+3", "f-gold", 12) + T(nl(-2.5), 58, "+3", "f-gold", 12) + T(nl(0.5), 58, "+3", "f-gold", 12), "fade", 1.0],
        [T(160, 164, "−7 mod 3: add 3 until it's in 0..2, giving 2", "f-gold", 13), "fade", 1.4],
      ]));
  },

  "n.gcd": (s) => {
    const k = 5, x0 = 40, y0 = 26;
    const sq = (x, y, n, c) => box(x0 + x * k, y0 + y * k, n * k, n * k, String(n), c, "f-dark", n >= 12 ? 15 : 11);
    const tm = [0, 48, 96, 144].map((v) => 40 + v * (240 / 144)), te = Array.from({ length: 9 }, (_, i) => 40 + i * 18 * (240 / 144));
    return stage(176,
      (s <= 1 ? R(x0, y0, 48 * k, 18 * k, "f-none s-text", 2) + T(x0 + 120, y0 - 8, "48 × 18", "f-muted", 12) : "") +
      (s <= 1 ? at(s, 0, sq(0, 0, 18, "f-gold s-text thin"), "pop", 0.3) + at(s, 0, sq(18, 0, 18, "f-gold s-text thin"), "pop", 0.8) : "") +
      scene(s, 0, [[R(x0 + 36 * k, y0, 12 * k, 18 * k, "f-blue soft", 2), "blink", 1.3], [T(160, 150, "two 18s fit; 12 left: gcd(48, 18) = gcd(18, 12)", "", 12), "fade", 1.5]]) +
      (s === 1 ? at(s, 1, sq(36, 0, 12, "f-blue s-text thin"), "pop", 0.2) + at(s, 1, sq(36, 12, 6, "f-green s-text thin"), "pop", 0.8) + at(s, 1, sq(42, 12, 6, "f-green s-text thin"), "pop", 1.1) : "") +
      scene(s, 1, [[T(160, 140, "gcd(18, 12) = gcd(12, 6) = gcd(6, 0) = 6", "", 12), "fade", 1.4], [T(160, 164, "6 × 6 tiles fill everything exactly", "f-green", 13), "fade", 1.8]]) +
      scene(s, 2, [
        [L(40, 50, 280, 50, "s-muted") + tm.map((x) => L(x, 44, x, 56, "s-gold")).join("") + T(30, 54, "48s", "f-gold", 11, "end"), "fade", 0],
        [L(40, 100, 280, 100, "s-muted") + te.map((x) => L(x, 94, x, 106, "s-blue")).join("") + T(30, 104, "18s", "f-blue", 11, "end"), "fade", 0.5],
        [L(280, 36, 280, 116, "s-green thick") + T(280, 130, "144", "f-green", 14), "blink", 1.1],
        [T(160, 160, "lcm = 48 · 18 / 6 = 144", "f-gold", 15), "fade", 1.6],
      ]));
  },

  "n.divisors": (s) => {
    const tree = dot(80, 30, "12", "f-panel s-gold", 15, "", 13) + L(72, 43, 52, 70, "s-muted") + L(88, 43, 108, 70, "s-muted") +
      dot(48, 80, "2", "f-gold s-gold", 13, "f-dark", 13) + dot(112, 80, "6", "f-panel s-muted", 13, "", 13) +
      L(104, 93, 88, 118, "s-muted") + L(120, 93, 136, 118, "s-muted") + dot(84, 128, "2", "f-gold s-gold", 13, "f-dark", 13) + dot(140, 128, "3", "f-blue s-blue", 13, "f-dark", 13);
    const rowsL = ["2⁰", "2¹", "2²"], colsL = ["3⁰", "3¹"], vals = [[1, 3], [2, 6], [4, 12]];
    const gx = [224, 280], gy = [56, 92, 128];
    const heads = rowsL.map((l, i) => T(194, gy[i] + 5, l, "f-gold", 13, "end")).join("") + colsL.map((l, j) => T(gx[j], 30, l, "f-blue", 13)).join("");
    return stage(176, tree +
      scene(s, 0, [[T(84, 166, "12 = 2² · 3", "f-gold", 15), "fade", 0.4]]) +
      at(s, 1, heads, "fade", 0.2) +
      scene(s, 1, [[T(240, 166, "pick a power of 2 and of 3", "f-muted", 11), "fade", 0.6]]) +
      vals.map((r, i) => r.map((v, j) => at(s, 1, box(gx[j] - 22, gy[i] - 14, 44, 28, String(v), "f-panel s-muted", "", 14), "pop", 0.8 + (i * 2 + j) * 0.25)).join("")).join("") +
      scene(s, 2, [[R(200, 40, 106, 104, "f-gold faint", 8), "blink", 0.1], [T(240, 166, "3 × 2 = 6 divisors", "f-gold", 14), "fade", 0.5]]));
  },

  "n.powmod": (s) => {
    const cx = 80, cy = 92, r = 44;
    const pos = clock(4, cx, cy, r);
    const seq = chips(232, 26, [["3¹ ≡ 3"], ["3² ≡ 1", "f-gold s-gold", "f-dark"]], { size: 13, h: 26 });
    const seq2 = chips(232, 60, [["3³ ≡ 3"], ["3⁴ ≡ 1", "f-gold s-gold", "f-dark"]], { size: 13, h: 26 });
    // 3 -> 1 -> 3 -> 1: two arcs drawn under the clock so the numbers stay readable.
    const loop = P(`M${pos[3][0]},${pos[3][1]} Q${cx},${cy - 30} ${pos[1][0]},${pos[1][1]}`, "s-gold") +
      P(`M${pos[1][0]},${pos[1][1]} Q${cx},${cy + 30} ${pos[3][0]},${pos[3][1]}`, "s-blue");
    return stage(180, scene(s, 2, [[loop, "draw", 0.2]]) + face(4, cx, cy, r, { 3: "f-blue s-blue", 1: s >= 1 ? "f-gold s-gold" : undefined }) +
      at(s, 0, A(pos[0][0] - 6, pos[0][1] + 2, pos[3][0] + 8, pos[3][1] - 8, "s-red", 7), "draw", 0.3) +
      scene(s, 0, [[T(232, 70, "3 is one step before 0", "", 13), "fade", 0.6], [T(232, 96, "so 3 ≡ −1 (mod 4)", "f-blue", 15), "fade", 1.1]]) +
      scene(s, 1, [[T(232, 70, "(−1)¹⁰⁰: 100 is even", "", 13), "fade", 0.2], [T(232, 100, "(−1)¹⁰⁰ = 1", "f-gold", 17), "pop", 0.8], [T(232, 126, "no need to compute 3¹⁰⁰", "f-muted", 11), "fade", 1.2]]) +
      scene(s, 2, [
        [seq.svg, "fade", 0.6], [seq2.svg, "fade", 1.1],
        [T(232, 120, "repeats every 2", "", 13), "fade", 1.5], [T(232, 146, "even power → 1", "f-gold", 15), "fade", 1.9],
      ]));
  },

  "n.inverse": (s) => {
    const cx = 92, cy = 96, r = 56;
    const path = [0, 3, 6, 2, 5, 1];
    const mark = s >= 1 ? { 1: "f-gold s-gold" } : {};
    const cx2 = 252, cy2 = 100, r2 = 34;
    const pos = clock(7, cx, cy, r);
    const chord = (a, b) => {
      const [x0, y0] = pos[a], [x1, y1] = pos[b], d = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / d, uy = (y1 - y0) / d;
      return A(x0 + ux * 13, y0 + uy * 13, x1 - ux * 14, y1 - uy * 14, "s-gold", 7);
    };
    return stage(190,
      (s === 1 ? path.slice(1).map((b, i) => at(s, 1, chord(path[i], b), "draw", 0.2 + i * 0.55)).join("") : "") +
      (s <= 1 ? face(7, cx, cy, r, mark) : "") +
      scene(s, 0, [[T(236, 70, "multiply 3 by x,", "", 13) + T(236, 90, "wrap around mod 7,", "", 13) + T(236, 110, "and land on 1", "f-gold", 13), "fade", 0.3]]) +
      scene(s, 1, [[T(236, 80, "+3 each time:", "", 13) + T(236, 100, "3, 6, 2, 5, 1", "f-gold", 14), "fade", 0.4], [T(236, 140, "5 hops → x = 5", "f-gold", 16), "pop", 3.0], [T(236, 162, "3 · 5 = 15 = 2·7 + 1", "f-muted", 11), "fade", 3.3]]) +
      scene(s, 2, [
        [hop(6, cx2, cy2, r2, 0, 2, "s-blue") + hop(6, cx2, cy2, r2, 2, 4, "s-blue") + hop(6, cx2, cy2, r2, 4, 0, "s-blue"), "draw", 0.4],
        [face(6, cx2, cy2, r2, { 1: "f-none s-red" }), "fade", 0],
        [T(90, 60, "2x mod 6 only hits", "", 13) + T(90, 80, "0, 2, 4, never 1", "f-red", 13), "fade", 1.4],
        [T(90, 120, "gcd(2, 6) = 2 ≠ 1:", "", 13) + T(90, 140, "no inverse exists", "f-red", 13), "fade", 1.9],
        [T(160, 180, "RSA only uses numbers with gcd 1", "f-muted", 11), "fade", 2.4],
      ]));
  },
};
