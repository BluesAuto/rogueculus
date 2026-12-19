// Animated lessons for Counting.

import { stage, at, scene, R, L, P, T, box, dot, chips, spread, travel } from "./kit.js";

export const countingLessons = {
  "c.range": (s) => {
    const xs = spread(7, 40, 280), y = 96;
    const posts = xs.map((x, i) => L(x, y - 26, x, y + 4, "s-text thick") + T(x, y + 24, String(3 + i), "", 14)).join("");
    const gaps = xs.slice(0, 6).map((x, i) => P(`M${x + 4},${y - 30} Q${x + 20},${y - 50} ${x + 36},${y - 30}`, "s-blue") + T(x + 20, y - 46, String(i + 1), "f-blue", 12)).join("");
    return stage(186, L(24, y, 296, y, "s-muted") + posts +
      scene(s, 0, [[gaps, "draw", 0.2], [T(160, 150, "9 − 3 = 6 counts the gaps between posts", "f-blue", 13), "fade", 1.2]]) +
      xs.map((x, i) => at(s, 1, `<circle cx="${x}" cy="${y - 26}" r="9" class="f-gold"/>` + T(x, y - 22, String(i + 1), "f-dark", 11), "pop", 0.2 + i * 0.18)).join("") +
      scene(s, 1, [[T(160, 150, "the numbers are the posts: 9 − 3 + 1 = 7", "f-gold", 13), "fade", 1.6]]) +
      scene(s, 2, [[T(160, 150, "3, 4, 5, 6, 7, 8, 9", "", 16), "fade", 0.1], [T(160, 174, "7 posts, 6 gaps: posts = gaps + 1", "f-muted", 12), "fade", 0.7]]));
  },

  "c.product": (s) => {
    const mains = ["Adobo", "Sinigang", "Tapsilog"], drinks = ["Water", "Tea", "Calamansi", "Coffee"];
    const cx = spread(4, 128, 284), ry = [64, 104, 144];
    const heads = drinks.map((d, j) => T(cx[j], 34, d, "f-blue", 11)).join("") + mains.map((m, i) => T(80, ry[i] + 5, m, "f-gold", 12, "end")).join("");
    let n = 0;
    const cells = ry.map((y, i) => cx.map((x, j) => at(s, 1, box(x - 22, y - 14, 44, 28, String(++n), "f-panel s-muted", "", 13), "pop", 0.15 + (i * 4 + j) * 0.12)).join("")).join("");
    return stage(196, heads +
      scene(s, 0, [[T(160, 186, "every main can go with every drink", "f-muted", 13), "fade", 0.5]]) +
      cells + scene(s, 1, [[T(160, 186, "3 rows × 4 columns = 12 meals", "f-gold", 15), "fade", 1.9]]));
  },

  "c.repeat": (s) => {
    const slots = spread(3, 90, 230);
    const opts = slots.map((x) => box(x - 22, 20, 44, 26, "a", "f-gold s-gold", "f-dark") + box(x - 22, 52, 44, 26, "b", "f-blue s-blue", "f-dark") + T(x, 98, "2 options", "f-muted", 11)).join("");
    const words = ["aaa", "aab", "aba", "abb", "baa", "bab", "bba", "bbb"];
    const gx = spread(4, 70, 250);
    return stage(200,
      (s <= 1 ? at(s, 0, opts, "fade") : "") +
      scene(s, 0, [[T(160, 140, "each position picks a or b on its own", "f-muted", 13), "fade", 0.6]]) +
      words.map((w, i) => (s === 1 ? at(s, 1, box(gx[i % 4] - 28, 112 + Math.floor(i / 4) * 30, 56, 26, w, "f-panel s-muted", "", 15), "pop", 0.2 + i * 0.15) : "")).join("") +
      scene(s, 1, [[T(160, 192, "2 × 2 × 2 = 8 strings", "f-gold", 15), "fade", 1.5]]) +
      scene(s, 2, [
        [spread(4, 70, 250).map((x) => box(x - 22, 40, 44, 34, "n", "f-panel s-gold", "f-gold", 16)).join(""), "pop", 0.1],
        [T(160, 96, "k positions, n choices each", "f-muted", 13), "fade", 0.6],
        [T(160, 134, "n × n × … × n = nᵏ", "f-gold", 18), "pop", 1.1],
      ]));
  },

  "c.perm": (s) => {
    const rx = spread(5, 60, 260), names = ["A", "B", "C", "D", "E"];
    const slot = [[160, 104, "Gold", "f-gold"], [96, 116, "Silver", "f-muted"], [224, 126, "Bronze", "f-red"]];
    const podium = slot.map(([x, y, l, c]) => R(x - 30, y + 16, 60, 172 - y - 16, "f-panel s-muted", 4) + T(x, 186, l, c, 12)).join("");
    const picks = [[2, 0, "5 choices"], [0, 1, "4 left"], [4, 2, "3 left"]];
    const runner = (i, cls) => dot(rx[i], 36, names[i], cls, 14, "", 14);
    const left = new Set([2, 0, 4]);
    return stage(208, podium +
      rx.map((x, i) => (left.has(i) ? "" : runner(i, s === 2 ? "f-panel s-muted soft" : "f-panel s-blue"))).join("") +
      picks.map(([r, k, note], j) => {
        const [x, y] = slot[k];
        return at(s, 0, travel([[0, 0], [0, -8], [x - rx[r], y - 36]], runner(r, "f-panel s-gold"), 0.9, 0.3 + j * 1.1), "fade") +
          at(s, 0, T(x, 200, note, "f-muted", 11), "fade", 1.0 + j * 1.1);
      }).join("") +
      scene(s, 1, [[T(160, 72, "5 × 4 × 3 = 60", "f-gold", 20), "pop", 0.2]]) +
      scene(s, 2, [[T(160, 64, "P(5, 3) = 5! / 2! = 120 / 2 = 60", "f-gold", 15), "fade", 0.2], [T(160, 84, "the 2 without a medal don't get arranged", "f-muted", 11), "fade", 0.8]]));
  },

  "c.comb": (s) => {
    const P = ["A", "B", "C", "D"], pairs = [];
    for (const a of P) for (const b of P) if (a !== b) pairs.push(a + b);
    const xs = spread(3, 40, 150), ys = [22, 54, 86, 118];
    const cell = (i) => [xs[i % 3], ys[Math.floor(i / 3)]];
    const grid = pairs.map((p, i) => { const [x, y] = cell(i); return box(x - 24, y, 48, 26, p, "f-panel s-muted", "", 14); }).join("");
    const twins = pairs.map((p, i) => (p[0] > p[1] ? (() => { const [x, y] = cell(i); return L(x - 20, y + 13, x + 20, y + 13, "s-red thick"); })() : "")).join("");
    const teams = ["AB", "AC", "AD", "BC", "BD", "CD"].map((t) => [`{${t[0]},${t[1]}}`, "f-gold s-gold", "f-dark"]);
    const row = teams.map((t, i) => box(i % 2 ? 254 : 196, 24 + Math.floor(i / 2) * 32, 52, 26, t[0], t[1], t[2], 13)).join("");
    return stage(196, grid +
      scene(s, 0, [[T(250, 60, "4 × 3 = 12", "f-gold", 16) + T(250, 82, "ordered pairs", "f-muted", 12), "fade", 0.5]]) +
      at(s, 1, twins, "draw", 0.3) +
      scene(s, 1, [[T(250, 60, "AB and BA:", "", 13) + T(250, 80, "the same team", "", 13) + T(250, 104, "counted 2! = 2 times", "f-red", 12), "fade", 0.9]]) +
      scene(s, 2, [[row, "pop", 0.2], [T(250, 140, "12 ÷ 2 = 6 teams", "f-gold", 16), "fade", 0.8]]));
  },

  "c.order": (s) => {
    const gx = [120, 230], gy = [62, 128];
    const frame = R(66, 30, 218, 132, "f-none s-muted", 8) + L(175, 30, 175, 162, "s-muted thin") + L(66, 96, 284, 96, "s-muted thin") +
      T(120, 22, "order matters", "f-gold", 12) + T(230, 22, "order doesn't", "f-blue", 12) +
      T(58, 66, "no", "f-muted", 12, "end") + T(58, 80, "repeats", "f-muted", 11, "end") + T(58, 132, "repeats", "f-muted", 11, "end") + T(58, 146, "allowed", "f-muted", 11, "end");
    const cells = [[0, 0, "P(n, k)", "podium", "f-gold"], [1, 0, "C(n, k)", "committee", "f-blue"], [0, 1, "nᵏ", "PIN code", "f-green"], [1, 1, "(rare here)", "", "f-muted"]];
    return stage(196, frame +
      scene(s, 0, [[T(160, 186, "two questions: does order matter? can items repeat?", "f-muted", 12), "fade", 0.4]]) +
      cells.map(([c, r, f, ex, cl], i) => at(s, 1, T(gx[c], gy[r] + 2, f, cl, 16) + T(gx[c], gy[r] + 20, ex, "f-muted", 11), "pop", 0.2 + i * 0.4)).join("") +
      at(s, 2, R(178, 33, 103, 60, "f-blue faint", 6), "blink", 1.0) +
      scene(s, 2, [
        [travel([[0, 0], [246, 6]], dot(26, 40, "8→3", "f-panel s-blue", 14, "f-blue", 10), 0.9, 0.2), "fade", 0],
        [T(160, 186, "committee: no order, no repeats → C(8, 3)", "f-blue", 13), "fade", 1.2],
      ]));
  },

  "c.anagram": (s) => {
    const t1 = ["T₁", "f-gold s-gold", "f-dark"], t2 = ["T₂", "f-red s-red", "f-dark"], o1 = ["O₁", "f-blue s-blue", "f-dark"], o2 = ["O₂", "f-green s-green", "f-dark"];
    const tiles = chips(160, 20, [t1, o1, o2, t2], { size: 16, h: 32 });
    const copies = [[t1, o1, o2, t2], [t2, o1, o2, t1], [t1, o2, o1, t2], [t2, o2, o1, t1]];
    const words = ["TOOT", "TOTO", "TTOO", "OTTO", "OTOT", "OOTT"].map((w) => [w, "f-panel s-gold", "f-gold"]);
    return stage(196,
      (s <= 1 ? tiles.svg : "") +
      scene(s, 0, [[T(160, 90, "pretend the letters are all different:", "f-muted", 13), "fade", 0.3], [T(160, 120, "4! = 24 arrangements", "f-gold", 17), "pop", 0.9]]) +
      copies.map((c, i) => (s === 1 ? at(s, 1, chips(110, 64 + i * 30, c, { size: 12, h: 24, gap: 3, minW: 22 }).svg, "slide", 0.2 + i * 0.35, { dx: -20, dy: 0 }) : "")).join("") +
      scene(s, 1, [
        [P("M168,66 L178,66 L178,176 L168,176", "s-text"), "draw", 1.6],
        [T(236, 116, "all read", "f-muted", 12) + T(236, 138, "TOOT", "f-gold", 16) + T(236, 162, "2! × 2! = 4 copies", "f-muted", 11), "fade", 1.9],
      ]) +
      scene(s, 2, [[chips(160, 50, words, { size: 14, h: 28, gap: 5 }).svg, "pop", 0.2], [T(160, 120, "24 ÷ (2! × 2!) = 24 ÷ 4 = 6", "f-gold", 16), "fade", 0.9], [T(160, 146, "divide out the swaps you can't see", "f-muted", 12), "fade", 1.4]]));
  },

  "c.binom": (s) => {
    const pick = [false, true, false, true, false];
    const factors = pick.map((x, i) => {
      const x0 = 13 + i * 60;
      return R(x0, 26, 54, 32, "f-panel s-muted", 6) + T(x0 + 14, 47, "1", x || s > 0 ? "" : "f-green", 15) + T(x0 + 27, 47, "+", "f-muted", 13) + T(x0 + 40, 47, "x", "", 15);
    }).join("");
    const glow = pick.map((x, i) => (x ? R(13 + i * 60 + 30, 30, 20, 24, "f-none s-gold thick", 5) : R(13 + i * 60 + 5, 30, 20, 24, "f-none s-green", 5))).join("");
    const rows = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1], [1, 5, 10, 10, 5, 1]];
    const px = (r, i) => 160 + (i - r / 2) * 40, py = (r) => 22 + r * 24;
    const tri = rows.map((row, r) => row.map((v, i) => T(px(r, i), py(r), String(v), r === 5 && i === 2 ? "f-gold" : r === 4 && (i === 1 || i === 2) ? "f-blue" : "f-muted", r === 5 && i === 2 ? 16 : 13)).join("")).join("");
    return stage(196,
      (s === 0 ? factors + at(s, 0, glow, "pop", 0.4) : "") +
      scene(s, 0, [
        [T(160, 92, "x from 2 of the 5 factors, 1 from the rest", "f-muted", 12), "fade", 1.0],
        [T(160, 124, "each way gives one x²", "", 13), "fade", 1.5],
        [T(160, 156, "how many ways? choose 2 of 5", "f-gold", 14), "fade", 2.0],
      ]) +
      (s === 1 ? at(s, 1, tri, "fade", 0.2) : "") +
      scene(s, 1, [
        [L(px(4, 1), py(4) + 4, px(5, 2) - 4, py(5) - 12, "s-blue thin") + L(px(4, 2), py(4) + 4, px(5, 2) + 4, py(5) - 12, "s-blue thin"), "draw", 1.0],
        [T(160, 184, "row 5, entry 2: C(5, 2) = 10", "f-gold", 14), "fade", 1.6],
        [T(304, 88, "4 + 6", "f-blue", 12, "end"), "fade", 1.3],
      ]) +
      scene(s, 2, [
        [T(160, 46, "(a + b)ⁿ = Σ C(n, k) aᵏ bⁿ⁻ᵏ", "", 16), "fade", 0.2],
        [T(160, 96, "(2x + 1)⁴, the x³ term:", "", 13), "fade", 0.8],
        [T(160, 124, "C(4, 3) · 2³ · 1¹ = 4 · 8 = 32", "f-gold", 15), "fade", 1.4],
        [T(160, 164, "the 2 comes along every time x is picked", "f-muted", 12), "fade", 2.0],
      ]));
  },
};
