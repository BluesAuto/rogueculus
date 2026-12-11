// Animated lessons for Probability.

import { stage, at, scene, R, C, L, T, die, coin, spread, travel } from "./kit.js";

// The 8 outcomes of 3 coin flips, laid out in two columns of four.
const OUT = ["HHH", "HHT", "HTH", "HTT", "THH", "THT", "TTH", "TTT"];
const pos = (i) => [i < 4 ? 48 : 196, 30 + (i % 4) * 34];
const outcome = (i) => { const [x, y] = pos(i); return [...OUT[i]].map((f, j) => coin(x + j * 26, y, f)).join(""); };
const ring = (i, c) => { const [x, y] = pos(i); return R(x - 16, y - 15, 84, 30, `f-none ${c} thick`, 8); };

export const probabilityLessons = {
  "p.basic": (s) => {
    const xs = spread(6, 40, 280);
    const dice = xs.map((x, i) => die(x, 50, i + 1, i >= 4 ? "f-panel s-gold" : "f-panel s-muted")).join("");
    return stage(180, dice +
      at(s, 0, R(xs[4] - 24, 26, xs[5] - xs[4] + 48, 48, "f-gold faint", 10), "blink", 0.3) +
      scene(s, 0, [[T(160, 104, "favorable: {5, 6}, so 2", "f-gold", 14), "fade", 0.8]]) +
      at(s, 1, R(16, 22, 288, 56, "f-none s-blue", 12), "draw", 0.2) +
      scene(s, 1, [[T(160, 120, "all equally likely: 6", "f-blue", 13), "fade", 0.7]]) +
      scene(s, 2, [
        [xs.map((x, i) => R(x - 20, 112, 40, 22, i >= 4 ? "f-gold" : "f-panel s-muted", 3)).join(""), "fade", 0.1],
        [T(160, 164, "2 / 6 = 1/3", "f-gold", 18), "pop", 0.6],
      ]));
  },

  "p.coins": (s) => {
    const two = [1, 2, 4];
    return stage(186,
      OUT.map((_, i) => at(s, 0, outcome(i), "fade", 0.1 + i * 0.12)).join("") +
      scene(s, 0, [[T(160, 176, "3 flips, 2 sides each: 2³ = 8 outcomes", "f-muted", 13), "fade", 1.2]]) +
      two.map((i, j) => at(s, 1, ring(i, "s-gold"), "pop", 0.2 + j * 0.4)).join("") +
      scene(s, 1, [[T(160, 176, "exactly 2 heads: pick which 2 flips, C(3, 2) = 3", "f-gold", 12), "fade", 1.4]]) +
      scene(s, 2, [[T(160, 176, "P = 3 / 8", "f-gold", 18), "pop", 0.2]]));
  },

  "p.complement": (s) => stage(186,
    OUT.map((_, i) => outcome(i)).join("") +
    at(s, 0, ring(7, "s-red"), "pop", 0.3) +
    scene(s, 0, [[T(160, 176, "\"none\" is a single outcome; \"at least one\" is 7", "f-muted", 12), "fade", 0.8]]) +
    scene(s, 1, [[T(160, 176, "P(no heads) = ½ · ½ · ½ = 1/8", "f-red", 14), "fade", 0.2]]) +
    [0, 1, 2, 3, 4, 5, 6].map((i, j) => at(s, 2, ring(i, "s-green"), "pop", 0.1 + j * 0.12)).join("") +
    scene(s, 2, [[T(160, 176, "P(at least one) = 1 − 1/8 = 7/8", "f-green", 14), "fade", 1.0]])),

  "p.indep": (s) => {
    const cx = spread(6, 95, 245), ry = [74, 106];
    const heads = cx.map((x, i) => die(x, 38, i + 1, "f-panel s-muted", 26)).join("") + coin(54, ry[0], "H") + coin(54, ry[1], "T");
    const cells = ry.map((y, r) => cx.map((x, c) => R(x - 13, y - 14, 26, 28, r === 0 && c === 5 ? "f-gold" : "f-panel s-muted thin", 3)).join("")).join("");
    return stage(176, heads +
      scene(s, 0, [[T(160, 150, "the coin can't change the die", "f-muted", 13), "fade", 0.3], [T(160, 170, "so every pair is equally likely", "f-muted", 12), "fade", 0.8]]) +
      at(s, 1, cells, "fade", 0.1) +
      scene(s, 1, [[R(cx[5] - 15, ry[0] - 16, 30, 32, "f-none s-gold thick", 4), "blink", 0.7], [T(160, 150, "2 × 6 = 12 pairs, 1 is heads-and-6", "", 13), "fade", 1.0], [T(160, 172, "½ × 1/6 = 1/12", "f-gold", 16), "pop", 1.4]]));
  },

  "p.draw": (s) => {
    const bag = `<path d="M30,50 Q30,40 40,40 L150,40 Q160,40 160,50 L156,150 Q156,160 146,160 L44,160 Q34,160 34,150 Z" class="f-dark s-muted"/>` + T(95, 178, "bag", "f-muted", 11);
    const spots = [[62, 80, "f-red"], [96, 80, "f-red"], [130, 80, "f-red"], [78, 120, "f-blue"], [112, 120, "f-blue"]];
    const marble = (i) => C(spots[i][0], spots[i][1], 13, spots[i][2]);
    const out = [[215, 70], [262, 70]];
    return stage(190, bag + [2, 3, 4].map(marble).join("") +
      at(s, 0, travel([[0, 0], [0, -50], [out[0][0] - spots[0][0], out[0][1] - spots[0][1]]], marble(0), 1.0, 0.2), "fade") +
      (s === 0 ? marble(1) : "") +
      scene(s, 0, [[T(238, 112, "first red: 3 of 5", "f-red", 13), "fade", 1.2], [T(238, 136, "3/5", "f-gold", 18), "pop", 1.5]]) +
      at(s, 1, travel([[0, 0], [0, -50], [out[1][0] - spots[1][0], out[1][1] - spots[1][1]]], marble(1), 1.0, 0.2), "fade") +
      scene(s, 1, [[T(238, 112, "now 2 red of 4 left", "f-red", 13), "fade", 1.2], [T(238, 136, "2/4", "f-gold", 18), "pop", 1.5]]) +
      scene(s, 2, [[T(238, 120, "3/5 × 2/4", "", 15), "fade", 0.1], [T(238, 146, "= 6/20 = 3/10", "f-gold", 16), "pop", 0.6]]));
  },

  "p.expect": (s) => {
    const xs = spread(4, 70, 250), base = 152, unit = 8;
    const tickets = xs.map((x, i) => R(x - 26, 20, 52, 30, i === 0 ? "f-gold" : "f-panel s-muted", 5) + T(x, 40, i === 0 ? "₱10" : "₱0", i === 0 ? "f-dark" : "f-muted", 14)).join("");
    const tall = R(xs[0] - 20, base - 10 * unit, 40, 10 * unit, "f-gold", 3);
    const level = xs.map((x) => R(x - 20, base - 2.5 * unit, 40, 2.5 * unit, "f-green", 3)).join("");
    return stage(196, tickets + T(160, 66, "4 equally likely tickets, each 1/4", "f-muted", 11) + L(30, base, 290, base, "s-muted") +
      scene(s, 0, [[T(160, 110, "E[X] = Σ x · P(x)", "", 18), "fade", 0.3], [T(160, 136, "value × chance, added up", "f-muted", 12), "fade", 0.8]]) +
      (s >= 1 ? at(s, 1, s === 1 ? tall : R(xs[0] - 20, base - 10 * unit, 40, 10 * unit, "f-none s-gold dash", 3), "fade", 0.1) : "") +
      at(s, 1, level, "slide", 1.0, { dy: 20 }) +
      scene(s, 1, [[L(30, base - 2.5 * unit, 290, base - 2.5 * unit, "s-green dash"), "fade", 1.5], [T(160, 186, "10 · ¼ + 0 · ¾ = 2.5: spread evenly, each gets 2.5", "f-green", 12), "fade", 1.7]]) +
      scene(s, 2, [[T(196, 98, "on average ₱2.50 per play", "f-gold", 15), "pop", 0.2], [T(160, 186, "no single play pays ₱2.50; the long-run average does", "f-muted", 11), "fade", 0.8]]));
  },

  "p.cond": (s) => {
    const xs = spread(6, 40, 280);
    const face = (i) => die(xs[i], 50, i + 1, i % 2 === 0 ? "f-panel s-muted" : s >= 1 && i + 1 > 3 ? "f-panel s-gold" : "f-panel s-blue");
    return stage(180, xs.map((_, i) => face(i)).join("") +
      at(s, 0, [0, 2, 4].map((i) => `<rect x="${xs[i] - 20}" y="30" width="40" height="40" rx="7" class="f-dark" opacity="0.7"/>` + L(xs[i] - 16, 34, xs[i] + 16, 66, "s-red thick")).join(""), "fade", 0.3) +
      scene(s, 0, [[T(160, 104, "\"given even\" throws out 1, 3, 5", "f-muted", 13), "fade", 0.8], [T(160, 128, "new world: {2, 4, 6}", "f-blue", 15), "fade", 1.2]]) +
      at(s, 1, [3, 5].map((i) => R(xs[i] - 24, 26, 48, 48, "f-gold faint", 10)).join(""), "blink", 0.2) +
      scene(s, 1, [[T(160, 128, "of those, {4, 6} are > 3", "f-gold", 15), "fade", 0.6]]) +
      scene(s, 2, [[T(160, 128, "P(> 3 | even) = 2 / 3", "f-gold", 18), "pop", 0.2], [T(160, 156, "count inside the shrunken world", "f-muted", 12), "fade", 0.7]]));
  },
};
