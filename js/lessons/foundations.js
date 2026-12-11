// Animated lessons for Foundations. Each function draws one skill's worked
// example at step s (0, 1, 2), matching the primer's steps in js/skills.

import { stage, at, scene, R, L, P, T, box, chips, spread } from "./kit.js";

const hi = (c) => [`f-${c} s-${c}`, "f-dark"]; // a filled, highlighted chip

export const foundationLessons = {
  "f.order": (s) => {
    const row = chips(160, 18, [["2"], ["+", "f-panel s-green", "f-green"], ["3"], ["×", "f-panel s-blue", "f-blue"], ["4²", "f-panel s-gold", "f-gold"]], { h: 34, size: 18 });
    const [, plus, , times, pow] = row.xs;
    const r1 = chips(180, 78, [["2"], ["+"], ["3"], ["×"], ["16", ...hi("gold")]]);
    const r2 = chips(180, 116, [["2"], ["+"], ["48", ...hi("blue")]]);
    const r3 = chips(180, 154, [["50", ...hi("green")]]);
    const neg = [chips(85, 66, [["−3²"]]), chips(85, 108, [["−(3²)"]]), chips(85, 150, [["−9", ...hi("red")]])];
    const par = [chips(235, 66, [["(−3)²"]]), chips(235, 108, [["(−3)·(−3)"]]), chips(235, 150, [["9", ...hi("green")]])];
    return stage(196, row.svg +
      scene(s, 0, [
        [T(pow, 76, "1st", "f-gold"), "pop", 0.2], [T(pow, 94, "power", "f-muted", 12), "fade", 0.2],
        [T(times, 76, "2nd", "f-blue"), "pop", 0.7], [T(times, 94, "× ÷", "f-muted", 12), "fade", 0.7],
        [T(plus, 76, "3rd", "f-green"), "pop", 1.2], [T(plus, 94, "+ −", "f-muted", 12), "fade", 1.2],
        [T(160, 140, "( )  then  powers  then  × ÷  then  + −", "f-muted", 13), "fade", 1.8],
      ]) +
      scene(s, 1, [
        [r1.svg + T(24, 99, "power", "f-gold", 12, "start"), "slide", 0.1, { dy: -16 }],
        [r2.svg + T(24, 137, "times", "f-blue", 12, "start"), "slide", 0.9, { dy: -16 }],
        [r3.svg + T(24, 175, "plus", "f-green", 12, "start"), "slide", 1.7, { dy: -16 }],
      ]) +
      scene(s, 2, [
        [R(10, 58, 150, 132, "f-none s-muted thin", 10) + neg[0].svg, "fade", 0.1],
        [neg[1].svg, "slide", 0.6, { dy: -14 }], [neg[2].svg, "pop", 1.2],
        [R(160, 58, 150, 132, "f-none s-muted thin", 10) + par[0].svg, "fade", 1.6],
        [par[1].svg, "slide", 2.0, { dy: -14 }], [par[2].svg, "pop", 2.6],
      ]));
  },

  "f.frac": (s) => {
    const X0 = 50, W = 220;
    const bar = (y, parts, cells, label) => {
      let out = "";
      for (let i = 0; i < parts.length; i++) out += R(X0 + (W * i) / cells, y, W / cells, 26, parts[i], 0);
      return out + R(X0, y, W, 26, "f-none s-muted", 3) + T(30, y + 18, label, "", 15);
    };
    const cuts = (y) => [1, 2, 3, 4, 5].map((i) => L(X0 + (W * i) / 6, y, X0 + (W * i) / 6, y + 26, "s-text thin")).join("");
    return stage(176,
      scene(s, 0, [
        [bar(14, ["f-gold", "f-panel"], 2, "½") + bar(50, ["f-blue", "f-panel", "f-panel"], 3, "⅓"), "fade", 0],
        [cuts(14) + cuts(50), "draw", 0.6],
        [T(296, 32, "3/6", "f-gold", 13) + T(296, 68, "2/6", "f-blue", 13), "fade", 1.3],
        [bar(104, ["f-gold", "f-gold", "f-gold", "f-blue", "f-blue", "f-panel"], 6, "") + cuts(104) + T(296, 122, "5/6", "f-green", 15), "slide", 1.9, { dy: -24 }],
        [T(160, 160, "cut both into sixths, then add: 3 + 2 = 5", "f-muted", 12), "fade", 2.4],
      ]) +
      scene(s, 1, [
        [R(90, 16, 120, 120, "f-none s-muted", 2), "fade", 0],
        [R(90, 16, 60, 120, "f-gold soft", 0) + T(120, 152, "½ of the width", "f-gold", 12), "fade", 0.3],
        [R(90, 56, 120, 80, "f-blue soft", 0) + T(80, 100, "⅔", "f-blue", 14, "end"), "fade", 1.0],
        [R(90, 56, 60, 80, "f-green", 0) + L(150, 16, 150, 136, "s-text thin") + L(90, 56, 210, 56, "s-text thin") + L(90, 96, 210, 96, "s-text thin"), "fade", 1.7],
        [T(262, 60, "½ × ⅔", "", 15) + T(262, 86, "= 1·2 / 2·3", "", 13) + T(262, 112, "= 2/6", "f-green", 15), "fade", 2.3],
      ]) +
      scene(s, 2, [
        [R(X0, 24, W, 26, "f-none s-muted", 3) + R(X0, 24, W / 2, 26, "f-gold", 3) + T(30, 42, "½", "", 15), "fade", 0],
        [box(X0, 62, W / 4, 26, "¼", "f-blue s-text thin", "f-dark"), "slide", 0.5, { dx: 200, dy: 0 }],
        [box(X0 + W / 4, 62, W / 4, 26, "¼", "f-blue s-text thin", "f-dark"), "slide", 1.1, { dx: 200, dy: 0 }],
        [T(160, 118, "How many ¼ fit in ½?  Two.", "", 14), "fade", 1.7],
        [T(160, 146, "½ ÷ ¼ = ½ × 4 = 2", "f-gold", 16), "pop", 2.2],
      ]));
  },

  "f.exp": (s) => {
    const two = (c) => ["2", `f-${c} s-${c}`, "f-dark"];
    const top = chips(160, 16, [two("gold"), two("gold"), two("gold"), two("gold"), two("gold"), ["·", "f-none s-none"], two("blue"), two("blue"), two("blue")], { size: 15, minW: 24, h: 28 });
    const eight = chips(160, 86, [...Array(5).fill(two("gold")), ...Array(3).fill(two("blue"))], { size: 15, minW: 24, h: 28 });
    const ws = [5, 3].map((n, i) => chips(80, i ? 76 : 30, Array(n).fill(two(i ? "blue" : "gold")), { size: 13, minW: 20, gap: 4, h: 24 }));
    const strikes = [0, 1, 2].map((i) => L(ws[0].xs[i] - 9, 31, ws[0].xs[i] + 9, 53, "s-red thick") + L(ws[1].xs[i] - 9, 77, ws[1].xs[i] + 9, 99, "s-red thick")).join("");
    const groups = [168, 222, 276].map((cx) => { const g = chips(cx, 42, [two("gold"), two("gold")], { size: 13, minW: 17, gap: 2, h: 24 }); return g.svg + R(cx - g.width / 2 - 3, 38, g.width + 6, 32, "f-none s-blue thin", 6); }).join("");
    const vals = [["2³", "8", 8], ["2²", "4", 4], ["2¹", "2", 2], ["2⁰", "1", 1], ["2⁻¹", "½", 0.5]];
    const xs = spread(5, 50, 270);
    return stage(194,
      scene(s, 0, [
        [top.svg, "fade", 0],
        [eight.svg, "slide", 0.6, { dy: -60 }],
        [T(160, 146, "5 twos times 3 twos is 8 twos:  2⁵ · 2³ = 2⁸", "f-gold", 14), "fade", 1.4],
      ]) +
      scene(s, 1, [
        [ws[0].svg + L(30, 66, 130, 66, "s-text") + ws[1].svg, "fade", 0],
        [strikes, "draw", 0.7],
        [T(80, 134, "3 twos cancel", "f-muted", 12) + T(80, 158, "2⁵ ÷ 2³ = 2²", "f-gold", 15), "fade", 1.4],
        [groups, "pop", 0.4],
        [T(222, 104, "3 groups of 2 twos", "f-muted", 12) + T(222, 134, "= 6 twos", "f-muted", 12) + T(222, 158, "(2²)³ = 2⁶", "f-gold", 15), "fade", 1.8],
      ]) +
      scene(s, 2, vals.map(([e, v, n], i) => [
        R(xs[i] - 15, 140 - n * 13, 30, n * 13, "f-gold") + T(xs[i], 134 - n * 13, v, "f-gold", 13) + T(xs[i], 160, e, "", 14) +
          (i ? T((xs[i] + xs[i - 1]) / 2, 26, "÷2", "f-muted", 12) : ""),
        "pop", 0.2 + i * 0.45,
      ]).concat([[T(160, 184, "each step down halves: 2⁰ = 1, 2⁻¹ = ½", "f-muted", 12), "fade", 2.6]])));
  },

  "f.linear": (s) => {
    const beam = L(30, 112, 290, 112, "s-text thick") + `<polygon points="160,114 146,142 174,142" class="f-muted"/>`;
    const xs = [36, 66, 96].map((x) => box(x, 82, 26, 28, "x", "f-gold s-gold", "f-dark", 16)).join("");
    const five = box(126, 82, 26, 28, "5", "f-blue s-blue", "f-dark", 15);
    const twenty = box(196, 82, 64, 28, "20", "f-blue s-blue", "f-dark", 15);
    const fives = [180, 214, 248].map((x) => box(x, 82, 30, 28, "5", "f-blue s-blue", "f-dark", 15));
    return stage(176, beam + xs + at(s, 0, five, "fade") + (s === 0 ? twenty : "") +
      scene(s, 0, [[T(160, 34, "3x + 5 = 20", "", 18), "fade", 0], [T(160, 58, "keep both sides balanced", "f-muted", 12), "fade", 0.6]]) +
      at(s, 1, L(122, 78, 156, 114, "s-red thick") + L(122, 114, 156, 78, "s-red thick"), "draw", 0.2) +
      at(s, 1, fives[0], "pop", 0.8) + at(s, 1, fives[1], "pop", 1.1) + at(s, 1, fives[2], "pop", 1.4) +
      scene(s, 1, [
        [T(160, 28, "take 5 off both sides: 3x = 15", "", 14), "fade", 0.2],
        [T(160, 54, "split 15 into 3 equal parts: x = 5", "f-gold", 14), "fade", 1.8],
      ]) +
      scene(s, 2, [
        [L(30, 112, 290, 112, "s-green thick"), "blink", 0],
        [T(160, 34, "3 · 5 + 5 = 20  ✓", "f-green", 18), "pop", 0.3],
        [T(160, 168, "plug the answer back in to check", "f-muted", 12), "fade", 0.8],
      ]));
  },

  "f.percent": (s) => {
    let grid = "", shade = "";
    for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) grid += R(20 + c * 12, 26 + r * 12, 12, 12, "f-none s-muted thin", 0);
    for (let i = 0; i < 15; i++) shade += R(20 + (i % 10) * 12, 26 + Math.floor(i / 10) * 12, 12, 12, "f-gold", 0);
    const bar = (y, w, extra, label, note, c) =>
      R(70, y, w, 24, `f-${c}`, 2) + extra + T(56, y + 17, label, "", 14, "end") + T(312, y + 17, note, `f-${c}`, 14, "end");
    return stage(172,
      (s <= 1 ? grid + at(s, 0, shade, "fade", 0.2) : "") +
      scene(s, 0, [
        [T(228, 70, "15 of 100 squares", "f-gold", 14), "fade", 0.8],
        [T(228, 98, "15% = 15/100 = 0.15", "", 14), "fade", 1.3],
      ]) +
      scene(s, 1, [
        [T(80, 18, "the whole grid = ₱240", "f-muted", 12), "fade", 0],
        [T(228, 56, "1 square = ₱240 ÷ 100", "", 13) + T(228, 78, "= ₱2.40", "", 13), "fade", 0.5],
        [T(228, 114, "15 squares = 15 × 2.40", "", 13) + T(228, 138, "= ₱36", "f-gold", 18), "fade", 1.3],
      ]) +
      scene(s, 2, [
        [bar(24, 160, "", "100%", "", "muted"), "fade", 0],
        [bar(70, 128, R(198, 70, 32, 24, "f-none s-red dash", 2), "80%", "× 0.8", "green"), "slide", 0.6, { dx: -30, dy: 0 }],
        [bar(116, 192, "", "120%", "× 1.2", "gold"), "slide", 1.3, { dx: -30, dy: 0 }],
        [T(160, 164, "20% off keeps 80%; 20% more is 120%", "f-muted", 12), "fade", 1.9],
      ]));
  },

  "f.base": (s) => {
    const xs = spread(4, 70, 250), place = ["8", "4", "2", "1"], pw = ["2³", "2²", "2¹", "2⁰"], bits = ["1", "0", "1", "1"];
    const cols = xs.map((x, i) => box(x - 24, 36, 48, 30, place[i], "f-panel s-muted", "", 16) + T(x, 26, pw[i], "f-muted", 12)).join("");
    const lit = xs.map((x, i) => (bits[i] === "1" ? R(x - 24, 36, 48, 30, "f-gold soft", 4) : "")).join("");
    return stage(176,
      (s <= 1 ? at(s, 0, cols, "fade") : "") +
      scene(s, 0, [[T(160, 104, "each place is worth twice the one to its right", "f-muted", 12), "fade", 0.6]]) +
      (s === 1 ? xs.map((x, i) => at(s, 1, box(x - 18, 80, 36, 34, bits[i], bits[i] === "1" ? "f-gold s-gold" : "f-panel s-muted", bits[i] === "1" ? "f-dark" : "f-muted", 18), "slide", 0.2 + i * 0.3, { dy: -50 })).join("") : "") +
      scene(s, 1, [[lit, "blink", 1.5], [T(160, 150, "8 + 0 + 2 + 1 = 11", "f-gold", 17), "pop", 2.0]]) +
      scene(s, 2, [
        [box(80, 40, 60, 32, "16", "f-panel s-muted", "", 16) + box(180, 40, 60, 32, "1", "f-panel s-muted", "", 16) + T(160, 26, "hex places: 16¹ and 16⁰", "f-muted", 12), "fade", 0],
        [box(92, 84, 36, 34, "2", "f-gold s-gold", "f-dark", 18) + box(192, 84, 36, 34, "F", "f-gold s-gold", "f-dark", 18), "slide", 0.5, { dy: -40 }],
        [T(210, 136, "F = 15", "f-muted", 12), "fade", 1.1],
        [T(160, 164, "2 · 16 + 15 · 1 = 47", "f-gold", 17), "pop", 1.5],
      ]));
  },

  "f.sum": (s) => {
    const bx = (i) => 40 + i * 24;
    const gold = Array.from({ length: 10 }, (_, i) => R(bx(i), 160 - (i + 1) * 10, 20, (i + 1) * 10, "f-gold", 2)).join("");
    const arcs = [0, 1, 2, 3, 4].map((i) => P(`M${bx(i) + 10},166 Q${(bx(i) + bx(9 - i)) / 2 + 10},${186 + (4 - i) * 5} ${bx(9 - i) + 10},166`, "s-blue thin")).join("");
    const blue = Array.from({ length: 10 }, (_, i) => R(bx(i), 50, 20, (10 - i) * 10, "f-blue", 2)).join("");
    const dbl = [1, 2, 4, 8, 16], dx = spread(5, 60, 260);
    return stage(206,
      (s <= 1 ? at(s, 0, gold, "fade") : "") +
      scene(s, 0, [
        [arcs, "draw", 0.5],
        [T(160, 34, "1 + 10 = 2 + 9 = … = 11, and there are 5 pairs", "f-blue", 13), "fade", 1.2],
      ]) +
      scene(s, 1, [
        [blue, "slide", 0.2, { dy: -40 }],
        [R(40, 50, 236, 110, "f-none s-text thin", 2), "fade", 1.0],
        [T(160, 34, "two copies make a 10 × 11 block = 110", "", 13), "fade", 1.0],
        [T(160, 190, "so one copy is 110 ÷ 2 = 55", "f-gold", 15), "pop", 1.6],
      ]) +
      scene(s, 2, dbl.map((v, i) => [
        R(dx[i] - 14, 160 - v * 6, 28, v * 6, i === 4 ? "f-green" : "f-gold", 2) + T(dx[i], 176, String(v), i === 4 ? "f-green" : "", 14),
        "pop", 0.2 + i * 0.4,
      ]).concat([[T(160, 34, "1 + 2 + 4 + 8 = 15 = 16 − 1", "f-gold", 15), "fade", 2.2], [T(160, 198, "each new power is 1 more than all before it", "f-muted", 12), "fade", 2.4]])));
  },
};
