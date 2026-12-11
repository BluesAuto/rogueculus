// Animated lessons for Statistics.

import { stage, at, scene, R, C, L, P, PG, T, A, box, axes, spread, travel, spin } from "./kit.js";

// Tiny deterministic shuffle for picking which icons are which.
function pickCells(count, total, seed, avoid = new Set()) {
  const out = [];
  let s = seed;
  while (out.length < count) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const k = Math.floor((s / 2147483648) * total);
    if (!avoid.has(k) && !out.includes(k)) out.push(k);
  }
  return out;
}

export const statsLessons = {
  "st.mean": (s) => {
    const data = [3, 7, 8, 5, 12], xs = spread(5, 70, 250), base = 150, u = 9;
    const lvl = base - 7 * u;
    // Step 2: number line 0..30, with 120 drawn off the end.
    const nx = (v) => 30 + v * 8.4;
    const ny = 112;
    return stage(196,
      (s === 0 ? data.map((v, i) => at(s, 0, R(xs[i] - 14, base - v * u, 28, v * u, "f-blue soft s-blue", 3) + T(xs[i], base - v * u - 6, String(v), "f-blue", 12), "slide", 0.1 + i * 0.18, { dy: 14 })).join("") + L(50, base, 270, base, "s-muted") : "") +
      scene(s, 0, [
        [L(50, lvl, 290, lvl, "s-gold dash") + T(292, lvl - 6, "7", "f-gold", 13, "end"), "draw", 1.2],
        [R(xs[2] - 14, base - 8 * u, 28, u, "f-red faint", 2) + R(xs[4] - 14, base - 12 * u, 28, 5 * u, "f-red faint", 2) +
          R(xs[0] - 14, lvl, 28, 4 * u, "f-none s-green dash", 2) + R(xs[3] - 14, lvl, 28, 2 * u, "f-none s-green dash", 2), "fade", 1.8],
        [T(160, 176, "35 ÷ 5 = 7: the extra above the line", "", 12) + T(160, 192, "exactly fills the gaps below it", "f-muted", 12), "fade", 2.2],
      ]) +
      (s === 1 ? data.map((v, i) => {
        const to = [3, 5, 7, 8, 12].indexOf(v);
        return at(s, 1, travel([[0, 0], [xs[to] - xs[i], 0]], box(xs[i] - 20, 60, 40, 34, String(v), to === 2 ? "f-gold s-gold" : "f-panel s-blue", to === 2 ? "f-dark" : "", 16), 0.8, 0.5), "fade", 0);
      }).join("") : "") +
      scene(s, 1, [
        [T(160, 34, "sort, then take the middle", "f-muted", 12), "fade", 0.1],
        [A(xs[2], 140, xs[2], 102, "s-gold", 8) + T(160, 160, "5 values: the 3rd one is the median, 7", "f-gold", 13), "fade", 1.5],
        [T(160, 182, "even count: average the middle two", "f-muted", 12), "fade", 2.0],
      ]) +
      scene(s, 2, [
        [L(24, ny, 300, ny, "s-muted") + [0, 10, 20, 30].map((v) => L(nx(v), ny - 4, nx(v), ny + 4, "s-muted") + T(nx(v), ny + 34, String(v), "f-muted", 11)).join("") +
          [3, 5, 7, 8].map((v) => C(nx(v), ny, 5, "f-blue")).join("") + A(282, ny - 16, 306, ny - 16, "s-red", 7) + C(nx(30.5), ny, 5, "f-red") + T(300, ny - 24, "120", "f-red", 12, "end"), "fade", 0],
        [travel([[0, 0], [nx(28.6) - nx(7), 0]], PG([[nx(7), ny + 8], [nx(7) - 7, ny + 20], [nx(7) + 7, ny + 20]], "f-gold") + T(nx(7), ny + 52, "mean", "f-gold", 12), 1.6, 0.6), "fade", 0.2],
        [PG([[nx(7), ny - 8], [nx(7) - 7, ny - 20], [nx(7) + 7, ny - 20]], "f-blue") + T(nx(7), ny - 26, "median 7", "f-blue", 12), "fade", 0.2],
        [T(160, 34, "change 12 to 120", "f-red", 13), "fade", 0.1],
        [T(160, 186, "mean jumps to 28.6; the median stays at 7", "f-gold", 12), "fade", 2.3],
      ]));
  },

  "st.spread": (s) => {
    const data = [2, 4, 4, 4, 5, 5, 7, 9];
    const nx = (v) => 30 + (v - 1) * 28, ny = 116;
    const seen = {};
    const dots = data.map((v) => { const k = (seen[v] = (seen[v] ?? -1) + 1); return C(nx(v), ny - 11 - k * 17, 7, "f-blue"); }).join("");
    const axis = L(20, ny, 300, ny, "s-muted") + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => L(nx(v), ny - 3, nx(v), ny + 3, "s-muted") + T(nx(v), ny + 18, String(v), "f-muted", 11)).join("");
    const plot = axis + dots;
    // Step 1: one square per value, side = distance from the mean.
    const u = 11, sides = data.map((v) => Math.abs(v - 5));
    let x = 24;
    const sq = sides.map((d, i) => {
      const w = d ? d * u : 8, here = x;
      x += w + 9;
      return { svg: d ? R(here, 120 - d * u, d * u, d * u, "f-blue soft s-blue", 1) : C(here + 4, 118, 2, "f-blue"), cx: here + w / 2, i };
    });
    return stage(196,
      (s === 0 ? at(s, 0, axis, "fade", 0) + at(s, 0, dots, "pop", 0.3) : "") +
      scene(s, 0, [
        [PG([[nx(5), ny + 2], [nx(5) - 10, ny + 22], [nx(5) + 10, ny + 22]], "f-gold"), "pop", 1.0],
        [T(160, 30, "mean 40 ÷ 8 = 5: the balance point", "f-gold", 13), "fade", 1.3],
      ]) +
      (s === 1 ? sq.map((q, i) => at(s, 1, q.svg + T(q.cx, 138, String(sides[i] ** 2), "f-blue", 12), "pop", 0.2 + i * 0.2)).join("") : "") +
      scene(s, 1, [
        [T(160, 26, "squared distance from 5 = area of a square", "f-muted", 12), "fade", 0.1],
        [A(x - 2, 96, x + 22, 96, "s-gold", 7) + R(x + 28, 120 - 2 * u, 2 * u, 2 * u, "f-gold s-gold", 1) + T(x + 28 + u, 138, "4", "f-gold", 13), "pop", 2.0],
        [T(160, 168, "average area: (9+1+1+1+0+0+4+16) ÷ 8 = 4", "", 12) + T(160, 186, "that's the variance", "f-gold", 13), "fade", 2.3],
      ]) +
      (s === 2 ? plot : "") +
      scene(s, 2, [
        [L(nx(3), 34, nx(7), 34, "s-gold thick") + L(nx(3), 28, nx(3), 40, "s-gold") + L(nx(7), 28, nx(7), 40, "s-gold") + L(nx(5), 40, nx(5), ny, "s-gold dash"), "draw", 0.2],
        [T(nx(4), 26, "2", "f-gold", 13) + T(nx(6), 26, "2", "f-gold", 13), "fade", 0.9],
        [T(160, 160, "SD = √4 = 2: a typical distance from the mean", "f-gold", 13), "fade", 1.2],
        [T(160, 180, "(divide by n − 1 for a sample)", "f-muted", 11), "fade", 1.6],
      ]));
  },

  "st.z": (s) => {
    const ax = axes(-3.6, 3.6, 0, 0.42, 20, 300, 52, 148);
    const pdf = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
    const curve = P(ax.plot(pdf, -3.6, 3.6, 90), "s-blue");
    const area = (a, b, c) => P(`${ax.plot(pdf, a, b, 40)} L${ax.X(b).toFixed(1)},${ax.Y(0)} L${ax.X(a).toFixed(1)},${ax.Y(0)} Z`, c);
    const ticks = [-3, -2, -1, 0, 1, 2, 3].map((z) => L(ax.X(z), 146, ax.X(z), 152, "s-muted") + T(ax.X(z), 166, String(70 + 8 * z), z === 2 ? "f-gold" : "f-muted", 11)).join("");
    const frame = L(20, 148, 300, 148, "s-muted") + ticks;
    const band = (k, y, label) => L(ax.X(-k), y, ax.X(k), y, "s-gold") + L(ax.X(-k), y - 4, ax.X(-k), y + 4, "s-gold") + L(ax.X(k), y - 4, ax.X(k), y + 4, "s-gold") + T(ax.X(-k) - 5, y + 4, label, "f-gold", 11, "end");
    return stage(196,
      (s === 1 ? [3, 2, 1].map((k, i) => at(s, 1, area(-k, k, "f-gold faint"), "fade", 0.2 + i * 0.6)).join("") : "") +
      scene(s, 2, [[area(-2, 2, "f-gold faint"), "fade", 0.1], [area(2, 3.6, "f-red soft"), "fade", 0.8]]) +
      frame + at(s, 0, curve, "draw", 0.1) +
      scene(s, 0, [
        [P(`M${ax.X(0)},144 Q${ax.X(0.5)},118 ${ax.X(1)},144`, "s-gold") + T(ax.X(0.5), 116, "+8", "f-gold", 12), "draw", 1.0],
        [P(`M${ax.X(1)},144 Q${ax.X(1.5)},118 ${ax.X(2)},144`, "s-gold") + T(ax.X(1.5), 116, "+8", "f-gold", 12), "draw", 1.6],
        [travel([[0, 0], [ax.X(1) - ax.X(0), 0], [ax.X(2) - ax.X(0), 0]], C(ax.X(0), 148, 6, "f-gold"), 1.4, 0.9), "fade", 0.8],
        [T(160, 22, "(86 − 70) ÷ 8 = 2: two SDs above the mean", "f-gold", 13), "fade", 2.4],
        [T(160, 186, "z counts standard deviations from the mean", "f-muted", 12), "fade", 2.8],
      ]) +
      scene(s, 1, [
        [band(1, 42, "68%"), "fade", 1.8], [band(2, 30, "95%"), "fade", 2.2], [band(3, 18, "99.7%"), "fade", 2.6],
        [T(160, 186, "within 1, 2 and 3 SDs of the mean", "f-muted", 12), "fade", 3.0],
      ]) +
      scene(s, 2, [
        [T(ax.X(2.6), 120, "≈2.5%", "f-red", 12) + A(ax.X(2.6), 124, ax.X(2.45), 140, "s-red", 6), "fade", 1.3],
        [T(160, 104, "95%", "f-gold", 14), "fade", 0.6],
        [T(160, 186, "95% score 54 to 86; about 2.5% beat 86", "f-gold", 12), "fade", 1.8],
      ]));
  },

  "st.bayes": (s) => {
    const cols = 40, x0 = 20, y0 = 18, pw = 7, ph = 5;
    const sick = pickCells(10, 1000, 7), sickSet = new Set(sick);
    const missed = sick[3];
    const healthyPos = pickCells(99, 1000, 91, sickSet);
    const posSet = new Set([...sick.filter((k) => k !== missed), ...healthyPos]);
    const cell = (k) => `M${x0 + (k % cols) * pw},${y0 + Math.floor(k / cols) * ph}h6v4h-6z`;
    const path = (ks, c) => `<path d="${ks.map(cell).join("")}" class="${c}"/>`;
    const all = Array.from({ length: 1000 }, (_, k) => k);
    const healthy = all.filter((k) => !sickSet.has(k));
    const grid = (dimNeg) =>
      path(healthy.filter((k) => !dimNeg || !posSet.has(k)), dimNeg ? "f-muted faint" : "f-muted soft") +
      (dimNeg ? path(healthyPos, "f-gold") + path([missed], "f-red faint") + path(sick.filter((k) => k !== missed), "f-red") : path(sick, "f-red"));
    // Step 2: the 108 positives regrouped into a 12 × 9 block.
    const block = Array.from({ length: 108 }, (_, i) => {
      const r = Math.floor(i / 12), c = i % 12;
      return `M${196 + c * 9},${44 + r * 9}h7v7h-7z`;
    });
    return stage(196,
      (s === 0 ? at(s, 0, grid(false), "fade", 0.1) : "") +
      scene(s, 0, [
        [T(160, 160, "picture 1000 people", "", 13), "fade", 0.4],
        [T(160, 180, "10 are sick (red); 990 are healthy", "f-red", 12), "fade", 1.0],
      ]) +
      (s === 1 ? at(s, 1, grid(true), "fade", 0.2) : "") +
      scene(s, 1, [
        [T(160, 160, "positive tests: 9 of the 10 sick (90%)", "f-red", 12), "fade", 0.6],
        [T(160, 180, "plus 99 of the 990 healthy (10%) = 108", "f-gold", 12), "fade", 1.2],
      ]) +
      scene(s, 2, [
        [`<path d="${block.slice(9).join("")}" class="f-gold"/>` + `<path d="${block.slice(0, 9).join("")}" class="f-red"/>`, "pop", 0.3],
        [T(250, 34, "the 108 positives", "f-muted", 11), "fade", 0.3],
        [T(96, 70, "only 9 of 108", "f-red", 14) + T(96, 92, "are sick", "f-red", 14), "fade", 1.0],
        [T(160, 160, "P(sick | +) = 9/108 = 1/12 ≈ 8%", "f-gold", 15), "pop", 1.5],
        [T(160, 182, "rare condition: most positives are false alarms", "f-muted", 11), "fade", 2.0],
      ]));
  },

  "st.regress": (s) => {
    const ax = axes(0, 4, -2, 8, 50, 290, 20, 170);
    const pts = [[1, 2], [2, 3], [3, 7]], m = 2.5, b = -1;
    const grid = L(ax.X(0), ax.Y(0), 300, ax.Y(0), "s-muted") + L(ax.X(0), 12, ax.X(0), 176, "s-muted") +
      [1, 2, 3, 4].map((x) => T(ax.X(x), ax.Y(0) + 15, String(x), "f-muted", 11)).join("") + [2, 4, 6, 8].map((y) => T(ax.X(0) - 6, ax.Y(y) + 4, String(y), "f-muted", 11, "end")).join("");
    const dots = pts.map(([x, y]) => C(ax.X(x), ax.Y(y), 5, "f-blue")).join("");
    const cx = ax.X(2), cy = ax.Y(4);
    // The fitted line, drawn level through the center and rotated into place.
    const ang = (Math.atan2(ax.Y(m) - ax.Y(0), ax.X(1) - ax.X(0)) * 180) / Math.PI;
    const half = Math.hypot(cx - ax.X(0), ax.Y(b) - cy);
    const lineFlat = L(cx - half, cy, cx + half, cy, "s-gold thick");
    const resid = pts.map(([x, y]) => {
      const yl = m * x + b, side = Math.abs(ax.Y(y) - ax.Y(yl));
      return L(ax.X(x), ax.Y(y), ax.X(x), ax.Y(yl), "s-red") + R(ax.X(x), Math.min(ax.Y(y), ax.Y(yl)), side, side, "f-red soft", 0);
    }).join("");
    return stage(190, grid +
      (s === 0 ? at(s, 0, dots, "pop", 0.2) : dots) +
      at(s, 0, L(cx, ax.Y(0), cx, cy, "s-muted dash thin") + L(ax.X(0), cy, cx, cy, "s-muted dash thin") + C(cx, cy, 6, "f-none s-gold thick"), "fade", 0.9) +
      scene(s, 0, [[T(cx - 12, cy - 12, "center (2, 4)", "f-gold", 12, "end"), "fade", 1.3], [T(172, 186, "the best line passes through the center", "f-muted", 12), "fade", 1.6]]) +
      at(s, 1, spin(cx, cy, 0, ang, lineFlat, 1.6, 0.3), "fade", 0) +
      at(s, 1, resid, "fade", 2.0) +
      scene(s, 1, [[T(172, 186, "slope 5/2: the smallest total red area", "f-gold", 12), "fade", 2.4]]) +
      scene(s, 2, [
        [C(ax.X(0), ax.Y(b), 5, "f-gold") + T(ax.X(0) + 10, ax.Y(b) + 4, "b = −1", "f-gold", 12, "start"), "pop", 0.2],
        [T(80, 40, "y = 2.5x − 1", "f-gold", 15, "start"), "fade", 0.6],
        [T(172, 186, "linear regression: least squared error", "f-muted", 12), "fade", 1.1],
      ]));
  },
};
