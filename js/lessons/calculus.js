// Animated lessons for Calculus for ML.

import { stage, at, scene, R, C, L, P, T, A, box, chips, axes, anim, travel } from "./kit.js";

export const calculusLessons = {
  "d.power": (s) => {
    const ax = axes(-2.5, 2.5, -0.6, 6.4, 30, 290, 14, 150);
    const tan = (a) => [a - 0.9, a + 0.9].map((x) => [ax.X(x), ax.Y(2 * a * (x - a) + a * a)]);
    const as = Array.from({ length: 13 }, (_, i) => -1.8 + i * 0.3);
    const ends = as.map(tan), last = ends[ends.length - 1];
    const v = (k, j) => ends.map((e) => e[k][j].toFixed(1));
    const tangent = `<line x1="${last[0][0]}" y1="${last[0][1]}" x2="${last[1][0]}" y2="${last[1][1]}" class="s-gold thick">` +
      anim("x1", v(0, 0), 2.6, 0.4) + anim("y1", v(0, 1), 2.6, 0.4) + anim("x2", v(1, 0), 2.6, 0.4) + anim("y2", v(1, 1), 2.6, 0.4) + "</line>" +
      `<circle cx="${ax.X(1.8)}" cy="${ax.Y(3.24)}" r="5" class="f-gold">${anim("cx", as.map((a) => ax.X(a).toFixed(1)), 2.6, 0.4)}${anim("cy", as.map((a) => ax.Y(a * a).toFixed(1)), 2.6, 0.4)}</circle>`;
    const rows = [
      [["3x⁴"]], [["3 · 4", "f-gold s-gold", "f-dark"], ["x³"]], [["12x³"]], [["f′(2) = 12 · 2³ = 96", "f-green s-green", "f-dark"]],
    ];
    return stage(196,
      scene(s, 0, [
        [L(30, ax.Y(0), 290, ax.Y(0), "s-muted thin") + L(ax.X(0), 14, ax.X(0), 150, "s-muted thin") + P(ax.plot((x) => x * x), "s-blue"), "fade", 0],
        [tangent, "fade", 0.3],
        [T(160, 172, "the derivative is the slope of the tangent line", "", 12), "fade", 0.6],
        [T(160, 190, "for x²: slope 2x, negative, then 0, then positive", "f-muted", 11), "fade", 1.6],
      ]) +
      (s === 1 ? rows.map((r, i) => at(s, 1, chips(160, 16 + i * 40, r, { size: 16, h: 30 }).svg, i ? "slide" : "fade", i * 0.7, { dy: -16 })).join("") : "") +
      scene(s, 1, [[T(26, 76, "bring 4 down", "f-gold", 11, "start") + T(26, 92, "lower it by 1", "f-gold", 11, "start"), "fade", 0.9]]) +
      scene(s, 2, [
        ...[["x⁵", "5x⁴"], ["√x = x<tspan dy=\"-7\" font-size=\"11\">1/2</tspan>", "½ x<tspan dy=\"-7\" font-size=\"11\">−1/2</tspan>"], ["1/x = x⁻¹", "−x⁻²"], ["7", "0"]].map(([a, b], i) => [
          T(140, 36 + i * 36, a, "", 15, "end") + A(152, 31 + i * 36, 192, 31 + i * 36, "s-gold", 7) + T(204, 36 + i * 36, b, "f-gold", 15, "start"), "fade", 0.2 + i * 0.5]),
        [T(160, 186, "xⁿ → n xⁿ⁻¹ for any power n", "f-muted", 12), "fade", 2.3],
      ]));
  },

  "d.rules": (s) => {
    const x0 = 70, y0 = 36, gw = 140, hh = 80, dg = 26, dh = 20;
    return stage(196,
      (s <= 1 ? R(x0, y0, gw, hh, "f-gold soft s-gold", 2) + T(x0 + gw / 2, y0 + hh / 2 + 5, "g · h", "", 16) + T(x0 + gw / 2, y0 - 8, "g", "f-gold", 13) + T(x0 - 10, y0 + hh / 2 + 5, "h", "f-gold", 13, "end") : "") +
      scene(s, 0, [
        [R(x0 + gw, y0, dg, hh, "f-blue soft s-blue", 2) + T(x0 + gw + dg + 6, y0 + hh / 2 + 5, "g′ · h", "f-blue", 13, "start"), "slide", 0.4, { dx: -20, dy: 0 }],
        [R(x0, y0 + hh, gw, dh, "f-green soft s-green", 2) + T(x0 + gw / 2, y0 + hh + dh + 16, "g · h′", "f-green", 13), "slide", 1.0, { dy: -16 }],
        [R(x0 + gw, y0 + hh, dg, dh, "f-muted soft", 2), "fade", 1.5],
        [T(160, 186, "grow both sides: the new area is g′h + gh′", "", 12), "fade", 1.8],
      ]) +
      scene(s, 1, [
        [R(10, 130, 300, 62, "f-dark", 8), "fade", 0],
        [T(160, 150, "g′ = 1, h′ = 1:  f′ = 1·(x − 5) + (x + 2)·1", "", 12), "fade", 0.2],
        [T(160, 176, "= 2x − 3,  so f′(3) = 3", "f-gold", 15), "fade", 0.9],
      ]) +
      scene(s, 2, [
        [T(160, 44, "( g / h )′", "", 18), "fade", 0],
        [T(160, 92, "g′h − gh′", "f-gold", 18) + L(100, 104, 220, 104, "s-text") + T(160, 128, "h²", "f-blue", 18), "fade", 0.5],
        [T(160, 170, "\"low d-high minus high d-low, over low squared\"", "f-muted", 11), "fade", 1.2],
      ]));
  },

  "d.chain": (s) => {
    const y = 64;
    const pipe = C(30, y, 14, "f-panel s-blue") + T(30, y + 5, "x", "f-blue", 14) + A(46, y, 76, y, "s-muted", 7) +
      box(78, y - 20, 70, 40, "2x + 1", "f-panel s-gold", "f-gold", 14) + A(150, y, 180, y, "s-muted", 7) +
      C(196, y, 14, "f-panel s-blue") + T(196, y + 5, "u", "f-blue", 14) + A(212, y, 236, y, "s-muted", 7) +
      box(238, y - 20, 44, 40, "u³", "f-panel s-gold", "f-gold", 15) + A(284, y, 300, y, "s-muted", 6) + T(310, y + 5, "f", "f-green", 14);
    return stage(196,
      (s <= 1 ? pipe : "") +
      scene(s, 0, [
        [T(113, 106, "inside rate: 2", "f-gold", 12), "fade", 0.4],
        [T(260, 106, "outside rate: 3u²", "f-gold", 12), "fade", 0.9],
        [T(160, 146, "f′ = (outside rate) × (inside rate)", "", 13), "fade", 1.4],
        [T(160, 170, "= 3(2x + 1)² · 2", "f-gold", 15), "fade", 1.9],
      ]) +
      scene(s, 1, [
        [T(30, 100, "x = 1", "f-blue", 12) + T(196, 100, "u = 3", "f-blue", 12), "fade", 0.1],
        [travel([[0, 0], [166, 0], [280, 0]], C(30, y, 10, "f-none s-green thick"), 1.6, 0.4), "fade", 0],
        [T(113, 124, "× 2", "f-gold", 15), "pop", 0.8],
        [T(260, 124, "× 3 · 3² = × 27", "f-gold", 13), "pop", 1.6],
        [T(160, 170, "a nudge grows × 2 × 27 = × 54, so f′(1) = 54", "f-green", 13), "fade", 2.2],
      ]) +
      scene(s, 2, [
        [["layer 1", "layer 2", "layer 3", "loss"].map((l, i) => box(14 + i * 76, 40, 62, 34, l, i === 3 ? "f-panel s-red" : "f-panel s-blue", i === 3 ? "f-red" : "", 12)).join(""), "fade", 0],
        [[0, 1, 2].map((i) => A(14 + (i + 1) * 76, 96, 76 + i * 76, 96, "s-gold", 7) + T(83 + i * 76, 116, "× ∂", "f-gold", 12)).join(""), "draw", 0.6],
        [T(160, 146, "backprop: multiply the local slopes,", "", 12) + T(160, 163, "starting at the loss and moving back", "", 12), "fade", 1.4],
        [T(160, 186, "sigmoid's local slope: σ′ = σ(1 − σ)", "f-muted", 12), "fade", 2.0],
      ]));
  },

  "d.partial": (s) => {
    const f = (x, y) => x * x * y + 3 * y;
    let heat = "";
    for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) {
      const x = (i + 0.5) * 0.25, y = 6 - (j + 0.5) * 0.5;
      heat += `<rect x="${24 + i * 10}" y="${26 + j * 10}" width="10" height="10" class="f-gold" opacity="${(0.08 + 0.9 * f(x, y) / 72).toFixed(2)}"/>`;
    }
    const rowY = 26 + 2 * 10; // y = 5 sits in the 3rd row from the top
    const ax = axes(0, 3, 0, 60, 176, 300, 30, 150);
    const tx = [1.2, 2.8].map((x) => [ax.X(x), ax.Y(35 + 20 * (x - 2))]); // tangent at (2, 35), slope 20
    return stage(196,
      (s <= 1 ? heat + T(84, 162, "x →", "f-muted", 11) + T(16, 90, "y", "f-muted", 11) + at(s, 0, R(22, rowY - 1, 124, 12, "f-none s-blue thick", 2), "blink", 0.4) : "") +
      scene(s, 0, [[T(232, 70, "freeze y = 5:", "f-blue", 13) + T(232, 92, "walk only along x", "", 12), "fade", 0.8], [T(232, 128, "x²y → 2xy,  3y → 0", "f-gold", 13), "fade", 1.4]]) +
      scene(s, 1, [
        [L(176, 150, 300, 150, "s-muted thin") + L(176, 30, 176, 150, "s-muted thin") + P(ax.plot((x) => 5 * x * x + 15, 0, 3), "s-blue"), "draw", 0.1],
        [L(tx[0][0], tx[0][1], tx[1][0], tx[1][1], "s-gold thick") + C(ax.X(2), ax.Y(35), 4, "f-gold"), "draw", 0.9],
        [T(238, 24, "f(x, 5) = 5x² + 15", "f-blue", 11), "fade", 0.4],
        [T(160, 186, "slope at x = 2: 2 · 2 · 5 = 20", "f-gold", 14), "fade", 1.5],
      ]) +
      scene(s, 2, [
        [A(80, 120, 170, 120, "s-gold thick", 9) + T(125, 140, "∂f/∂x", "f-gold", 12), "draw", 0.1],
        [A(80, 120, 80, 50, "s-blue thick", 9) + T(74, 84, "∂f/∂y", "f-blue", 12, "end"), "draw", 0.6],
        [A(80, 120, 170, 50, "s-green thick", 9) + T(178, 46, "∇f", "f-green", 15, "start"), "draw", 1.1],
        [T(230, 100, "the gradient lists", "", 12) + T(230, 118, "every partial", "", 12), "fade", 1.5],
        [T(160, 176, "∂L/∂w = 2(wx + b − y)·x,   ∂L/∂b = 2(wx + b − y)", "f-muted", 11), "fade", 2.0],
      ]));
  },

  "d.gd": (s) => {
    const ax = axes(-3.6, 3.6, -0.5, 12.5, 20, 300, 16, 170);
    const curve = L(20, ax.Y(0), 300, ax.Y(0), "s-muted thin") + P(ax.plot((w) => w * w), "s-blue");
    const ball = (w, c = "f-gold", r = 7) => C(ax.X(w), ax.Y(w * w), r, c);
    const ws = [3, 2.4, 1.92, 1.536, 1.229];
    const roll = Array.from({ length: 7 }, (_, i) => 3 - (0.6 * i) / 6).map((w) => [ax.X(w) - ax.X(3), ax.Y(w * w) - ax.Y(9)]);
    const mini = (ox, label, pts, c) => {
      const m = axes(-5, 5, 0, 25, ox, ox + 130, 40, 150);
      return L(ox, 150, ox + 130, 150, "s-muted thin") + P(m.plot((w) => w * w), "s-blue thin") +
        `<polyline points="${pts.map((w) => `${m.X(w).toFixed(1)},${m.Y(w * w).toFixed(1)}`).join(" ")}" class="${c}"/>` +
        pts.map((w) => C(m.X(w), m.Y(w * w), 3.5, c.replace(/s-(\w+).*/, "f-$1"))).join("") + T(ox + 65, 172, label, c.replace(/s-(\w+).*/, "f-$1"), 12);
    };
    return stage(196,
      (s <= 1 ? curve : "") +
      (s === 0 ? ball(3) : "") +
      scene(s, 0, [
        [L(ax.X(2.4), ax.Y(5.4), ax.X(3.6), ax.Y(12.6), "s-muted"), "draw", 0.2],
        [A(ax.X(3.05), ax.Y(9.3), ax.X(3.5), ax.Y(12), "s-red thick", 8) + T(ax.X(3.4), ax.Y(12.3), "uphill", "f-red", 11, "end"), "draw", 0.7],
        [A(ax.X(2.9), ax.Y(8), ax.X(2.0), ax.Y(8), "s-green thick", 8) + T(ax.X(1.9), ax.Y(8) + 4, "step", "f-green", 11, "end"), "draw", 1.3],
        [T(120, 40, "w ← w − η · f′(w)", "", 15), "fade", 1.8],
      ]) +
      (s === 1 ? at(s, 1, travel(roll, ball(3), 1.0, 0.3), "fade") + at(s, 1, ws.slice(2).map((w) => ball(w, "f-gold soft", 5)).join(""), "fade", 1.6) : "") +
      scene(s, 1, [[T(150, 34, "f′(3) = 6", "", 13) + T(150, 54, "w = 3 − 0.1 · 6 = 2.4", "f-gold", 14), "fade", 0.6], [T(150, 78, "then 1.92, 1.54, … toward 0", "f-muted", 11), "fade", 1.8]]) +
      scene(s, 2, [
        [mini(16, "η = 0.02: crawls", [3, 2.88, 2.76, 2.65, 2.55, 2.45], "s-green"), "fade", 0],
        [mini(174, "η = 1.1: overshoots", [2, -2.4, 2.88, -3.46, 4.15], "s-red"), "fade", 0.8],
        [T(160, 24, "too small crawls; too big diverges", "", 13), "fade", 1.6],
      ]));
  },
};
