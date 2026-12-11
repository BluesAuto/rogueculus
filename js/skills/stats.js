// Statistics: describing data and updating beliefs. The everyday math of
// data science and ML: averages, spread, z-scores, Bayes' theorem, and the
// least-squares line behind linear regression.
// Variance here is the population version (divide by n); the primer says so.

import { F, Frac } from "../frac.js";

const sum = (a) => a.reduce((s, x) => s + x, 0);
const list = (a) => a.join(", ");
const signed = (x) => (x < 0 ? `(${x})` : `${x}`);
// "+ 3" or "- \frac{1}{2}", for writing "mx + b" with a negative b.
const plusTex = (fr) => (fr.n < 0n ? `- ${new Frac(-fr.n, fr.d).tex()}` : `+ ${fr.tex()}`);

// n integers in [lo, hi] whose sum is divisible by n, so the mean is whole.
function wholeMeanData(rng, n, lo, hi) {
  const a = Array.from({ length: n - 1 }, () => rng.int(lo, hi));
  const s = sum(a);
  const fits = [];
  for (let x = lo; x <= hi; x++) if ((s + x) % n === 0) fits.push(x);
  a.push(rng.pick(fits));
  return rng.shuffle(a);
}

// Data whose population standard deviation is a whole number.
function wholeSdData(rng) {
  for (let t = 0; t < 5000; t++) {
    const n = rng.int(4, 6);
    const d = Array.from({ length: n - 1 }, () => rng.int(-6, 6));
    const last = -sum(d);
    if (Math.abs(last) > 6) continue;
    d.push(last);
    const ssd = sum(d.map((x) => x * x));
    if (ssd === 0 || ssd % n) continue;
    const v = ssd / n, s = Math.round(Math.sqrt(v));
    if (s * s !== v) continue;
    const m = rng.int(7, 20);
    return { data: rng.shuffle(d.map((x) => m + x)), mean: m, variance: v, sd: s };
  }
  return { data: [2, 4, 4, 4, 5, 5, 7, 9], mean: 5, variance: 4, sd: 2 };
}

const CONTEXTS = [
  { what: "Exam scores", unit: "", mu: [60, 80], sigma: [4, 12] },
  { what: "Adult heights", unit: " cm", mu: [155, 175], sigma: [5, 9] },
  { what: "API response times", unit: " ms", mu: [150, 300], sigma: [10, 40] },
  { what: "Phone battery lives", unit: " hours", mu: [18, 30], sigma: [2, 4] },
];
// The 68-95-99.7 rule split into bands of one standard deviation, counted out
// from the mean. Band 3 is the 0.15% tail beyond 3 SDs, so z = -4 and z = 4
// stand for "everything below" and "everything above".
const BAND = [34, 13.5, 2.35, 0.15];
const ruleBetween = (a, b) => {
  let pct = new Frac(0n);
  for (let z = a; z < b; z++) {
    const k = z >= 0 ? z : -z - 1; // band index counted out from the mean
    pct = pct.add(new Frac(Math.round(BAND[k] * 100), 100));
  }
  return pct;
};
const fmt = (fr) => (fr.isInt() ? fr.toString() : String(fr.toNumber()));

const BAYES = [
  { noun: "people", one: "A person", isA: "have a disease", check: "A test", flag: "test positive", hit: "tests positive", miss: "tests negative", ask: "they have the disease" },
  { noun: "emails", one: "An email", isA: "are spam", check: "A filter", flag: "get flagged", hit: "is flagged", miss: "isn't flagged", ask: "it's spam" },
  { noun: "card payments", one: "A payment", isA: "are fraud", check: "The bank's detector", flag: "get flagged", hit: "is flagged", miss: "isn't flagged", ask: "it's fraud" },
  { noun: "phones off the line", one: "A phone", isA: "are defective", check: "Inspection", flag: "get rejected", hit: "is rejected", miss: "passes inspection", ask: "it's defective" },
];

export const statsSkills = [
  {
    id: "st.mean",
    topic: "stats",
    name: "Mean and median",
    kind: "numeric",
    primer: {
      title: "Mean and median",
      problem: "Scores: 3, 7, 8, 5, 12. What is the mean?",
      steps: [
        "Mean = sum ÷ count: $\\frac{3 + 7 + 8 + 5 + 12}{5} = \\frac{35}{5} = 7$.",
        "Median = the middle value once sorted: 3, 5, 7, 8, 12 gives 7. With an even count, average the two middle values.",
        "Change 12 to 120 and the mean jumps to 28.6, but the median stays 7. The median shrugs off outliers.",
      ],
      answer: "7",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const data = wholeMeanData(rng, rng.int(4, 6), 1, 20);
        const ans = F(sum(data) / data.length);
        return {
          prompt: `Find the mean of: ${list(data)}.`,
          answer: ans, params: { form: "mean", data },
          solution: [`Sum: ${sum(data)}. Count: ${data.length}.`, `Mean $= \\frac{${sum(data)}}{${data.length}} = ${ans.tex()}$.`],
        };
      }
      if (tier === 2) {
        const n = rng.pick([4, 5, 6, 7]);
        const data = Array.from({ length: n }, () => rng.int(1, 40));
        const s = data.slice().sort((a, b) => a - b);
        const mid = n % 2 ? F(s[(n - 1) / 2]) : new Frac(s[n / 2 - 1] + s[n / 2], 2);
        return {
          prompt: `Find the median of: ${list(data)}.`,
          answer: mid, params: { form: "median", data },
          solution: [
            `Sort first: ${list(s)}.`,
            n % 2 ? `The middle value (position ${(n + 1) / 2} of ${n}) is ${s[(n - 1) / 2]}.`
              : `Even count: average the two middle values, $\\frac{${s[n / 2 - 1]} + ${s[n / 2]}}{2} = ${mid.tex()}$.`,
          ],
        };
      }
      if (rng.next() < 0.5) {
        const n = rng.int(4, 6), mean = rng.int(6, 15);
        let known, missing;
        do {
          known = Array.from({ length: n - 1 }, () => rng.int(Math.max(1, mean - 6), mean + 6));
          missing = n * mean - sum(known);
        } while (missing < 1 || missing > mean + 15);
        return {
          prompt: `The mean of ${n} numbers is ${mean}. ${n - 1} of them are ${list(known)}. What is the last one?`,
          answer: F(missing), params: { form: "missing", n, mean, known },
          solution: [`The total must be $${n} \\times ${mean} = ${n * mean}$.`, `The known ones add to ${sum(known)}, so the last is $${n * mean} - ${sum(known)} = ${missing}$.`],
        };
      }
      const data = wholeMeanData(rng, rng.int(4, 6), 2, 20);
      const max = Math.max(...data), big = max + rng.pick([20, 30, 40, 50, 60, 100]);
      const ans = new Frac(big - max, data.length);
      return {
        prompt: `Data: ${list(data)}. A typo turns the ${max} into ${big}. By how much does the mean go up?`,
        answer: ans, params: { form: "shift", data, from: max, to: big },
        solution: [`The sum rises by $${big} - ${max} = ${big - max}$.`, `Spread over ${data.length} values, the mean rises by $\\frac{${big - max}}{${data.length}} = ${ans.tex()}$. The median barely moves.`],
      };
    },
  },

  {
    id: "st.spread",
    topic: "stats",
    name: "Variance and SD",
    kind: "numeric",
    primer: {
      title: "Variance and standard deviation",
      problem: "Data: 2, 4, 4, 4, 5, 5, 7, 9. What is the standard deviation?",
      steps: [
        "Mean: $\\frac{40}{8} = 5$.",
        "Squared distances from 5: 9, 1, 1, 1, 0, 0, 4, 16. Their average is the variance: $\\frac{32}{8} = 4$.",
        "Standard deviation $= \\sqrt{\\text{variance}} = 2$. (Dividing by $n - 1$ instead gives the sample version, for data that's a sample of something bigger.)",
      ],
      answer: "2",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const data = wholeMeanData(rng, rng.int(3, 5), 1, 12);
        const m = sum(data) / data.length;
        const sq = data.map((x) => (x - m) ** 2);
        const ans = new Frac(sum(sq), data.length);
        return {
          prompt: `What is the variance of ${list(data)}? (Divide by $n$.)`,
          answer: ans, params: { form: "var", data },
          solution: [`Mean: ${m}.`, `Squared distances: ${list(sq)}. Average: $\\frac{${sum(sq)}}{${data.length}} = ${ans.tex()}$.`],
        };
      }
      if (tier === 2) {
        const { data, mean, variance, sd } = wholeSdData(rng);
        const sq = data.map((x) => (x - mean) ** 2);
        return {
          prompt: `What is the standard deviation of ${list(data)}? (Divide by $n$.)`,
          answer: F(sd), params: { form: "sd", data },
          solution: [`Mean: ${mean}.`, `Squared distances: ${list(sq)}, averaging $\\frac{${sum(sq)}}{${data.length}} = ${variance}$.`, `SD $= \\sqrt{${variance}} = ${sd}$.`],
        };
      }
      const s = rng.int(2, 6), a = rng.pick([2, 3, 4, 10]), b = rng.pick([5, 7, 10, 32, -3]);
      const askSd = rng.next() < 0.5;
      const ans = askSd ? F(a * s) : F(a * a * s * s);
      return {
        prompt: `A dataset has variance ${s * s}. Every value is multiplied by ${a}, then ${b < 0 ? `${-b} is subtracted` : `${b} is added`}. What is the new ${askSd ? "standard deviation" : "variance"}?`,
        answer: ans, params: { form: "scale", variance: s * s, a, b, askSd },
        solution: [
          `Adding or subtracting a constant shifts every value equally, so the spread doesn't change.`,
          `Multiplying by ${a} multiplies the SD by ${a} and the variance by $${a}^2 = ${a * a}$.`,
          askSd ? `Old SD $= \\sqrt{${s * s}} = ${s}$, new SD $= ${a} \\times ${s} = ${a * s}$.` : `New variance $= ${a * a} \\times ${s * s} = ${a * a * s * s}$.`,
        ],
      };
    },
  },

  {
    id: "st.z",
    topic: "stats",
    name: "z-scores",
    kind: "numeric",
    primer: {
      title: "z-scores and the normal curve",
      problem: "Exam scores are roughly normal with mean 70 and standard deviation 8. You scored 86. What is your z‑score?",
      steps: [
        "$z = \\frac{x - \\mu}{\\sigma} = \\frac{86 - 70}{8} = 2$: you're 2 standard deviations above the mean.",
        "The 68–95–99.7 rule: about 68% of values land within 1 SD of the mean, 95% within 2, and 99.7% within 3.",
        "So 95% of scores fall between 54 and 86, and only about 2.5% beat 86.",
      ],
      answer: "2",
    },
    gen(rng, tier) {
      const c = rng.pick(CONTEXTS);
      const mu = rng.int(...c.mu), sigma = rng.int(...c.sigma);
      if (tier === 1) {
        const z = rng.pick([-3, -2, -1, 1, 2, 3]);
        const x = mu + z * sigma;
        return {
          prompt: `${c.what} have mean ${mu}${c.unit} and standard deviation ${sigma}${c.unit}. What is the z‑score of ${x}${c.unit}?`,
          answer: F(z), params: { form: "z", mu, sigma, x },
          solution: [`$z = \\frac{${x} - ${mu}}{${sigma}} = \\frac{${x - mu}}{${sigma}} = ${z}$.`],
        };
      }
      if (tier === 2) {
        if (rng.next() < 0.5) {
          const z = new Frac(rng.pick([-5, -3, -1, 1, 3, 5]), 2);
          const s2 = sigma % 2 ? sigma + 1 : sigma;
          const x = z.mul(s2).add(mu);
          return {
            prompt: `${c.what} have mean ${mu}${c.unit} and standard deviation ${s2}${c.unit}. Which value has $z = ${fmt(z)}$?`,
            answer: x, params: { form: "x", mu, sigma: s2, z: z.toString() },
            solution: [`Solve $z = \\frac{x - \\mu}{\\sigma}$ for $x$: $x = \\mu + z\\sigma$.`, `$x = ${mu} + ${signed(z.toNumber())} \\times ${s2} = ${x.tex()}$.`],
          };
        }
        const s4 = Math.max(4, 4 * Math.round(sigma / 4)), d = rng.pick([1, 3, 5, 6, 7, 9]) * (rng.next() < 0.5 ? -1 : 1);
        const x = mu + d * (s4 / 4), z = new Frac(x - mu, s4);
        return {
          prompt: `${c.what} have mean ${mu}${c.unit} and standard deviation ${s4}${c.unit}. What is the z‑score of ${x}${c.unit}?`,
          answer: z, params: { form: "z", mu, sigma: s4, x },
          solution: [`$z = \\frac{${x} - ${mu}}{${s4}} = \\frac{${x - mu}}{${s4}} = ${z.tex()}$, or ${z.toNumber()} as a decimal.`],
        };
      }
      const pairs = [];
      for (let a = -3; a <= 2; a++) for (let b = a + 1; b <= Math.min(3, a + 4); b++) pairs.push([a, b]);
      const kind = rng.pick(["between", "between", "above", "below"]);
      const at = (z) => `${mu + z * sigma}${c.unit}`;
      let a, b, text, where;
      if (kind === "between") {
        [a, b] = rng.pick(pairs);
        text = `between ${mu + a * sigma} and ${at(b)}`;
        where = `${mu + a * sigma} is $z = ${a}$ and ${mu + b * sigma} is $z = ${b}$.`;
      } else if (kind === "above") {
        a = rng.pick([-2, -1, 0, 1, 2, 3]); b = 4;
        text = `above ${at(a)}`;
        where = `${mu + a * sigma} is $z = ${a}$, and you want everything above it.`;
      } else {
        a = -4; b = rng.pick([-3, -2, -1, 0, 1, 2]);
        text = `below ${at(b)}`;
        where = `${mu + b * sigma} is $z = ${b}$, and you want everything below it.`;
      }
      const pct = ruleBetween(a, b);
      return {
        prompt: `${c.what} are roughly normal with mean ${mu}${c.unit} and SD ${sigma}${c.unit}. Using the 68–95–99.7 rule, about what percent are ${text}?`,
        answer: pct, params: { form: "rule", a, b },
        solution: [
          where,
          `The rule splits each side of the mean into bands: 34%, 13.5%, 2.35%, then 0.15% beyond 3 SDs.`,
          `Add the bands in that range: ${fmt(pct)}%.`,
        ],
      };
    },
  },

  {
    id: "st.bayes",
    topic: "stats",
    name: "Bayes' theorem",
    kind: "numeric",
    primer: {
      title: "Bayes' theorem",
      problem: "1% of people have a disease. A test flags 90% of sick people, and also 10% of healthy people. You test positive. What is the probability you're sick?",
      steps: [
        "Picture 1000 people: 10 are sick and 990 are healthy.",
        "Positives: 90% of 10 is 9 sick people, plus 10% of 990 is 99 healthy people. That's 108 positives.",
        "$P(\\text{sick} \\mid +) = \\frac{9}{108} = \\frac{1}{12}$, about 8%. When a condition is rare, most positives are false alarms.",
      ],
      answer: "1/12",
    },
    gen(rng, tier) {
      const s = rng.pick(BAYES);
      if (tier === 1) {
        const N = rng.pick([100, 200, 500, 1000]);
        const A = rng.pick([10, 20, 25, 40, 50].filter((x) => x < N / 2));
        const tp = rng.int(Math.ceil(A * 0.6), A), fp = rng.int(1, Math.floor((N - A) / 4));
        const ans = new Frac(tp, tp + fp);
        return {
          prompt: `Of ${N} ${s.noun}, ${A} ${s.isA}. ${tp} of those ${A} ${s.flag}, and so do ${fp} of the other ${N - A}. ${s.one} ${s.hit}. What is the probability ${s.ask}?`,
          answer: ans, params: { form: "counts", N, A, tp, fp },
          solution: [`Flagged: ${tp} real cases + ${fp} false alarms = ${tp + fp}.`, `$P = \\frac{${tp}}{${tp + fp}} = ${ans.tex()}$.`],
        };
      }
      const prev = rng.pick([1, 2, 4, 5, 10, 20]), sens = rng.pick([60, 75, 80, 90, 95, 99]), fpr = rng.pick([1, 2, 5, 10, 20]);
      const N = 10000, A = N * prev / 100, tp = A * sens / 100, fp = (N - A) * fpr / 100;
      const negative = tier === 3 && rng.next() < 0.4;
      const ans = negative ? new Frac(A - tp, A - tp + (N - A - fp)) : new Frac(tp, tp + fp);
      const hint = tier === 2 ? " (Picture 10,000 of them.)" : "";
      const ask = negative ? `${s.one} ${s.miss}. What is the probability ${s.ask} anyway?` : `${s.one} ${s.hit}. What is the probability ${s.ask}?`;
      return {
        prompt: `${prev}% of ${s.noun} ${s.isA}. ${s.check} catches ${sens}% of those, but also wrongly flags ${fpr}% of the rest. ${ask}${hint}`,
        answer: ans, params: { form: "rates", prev, sens, fpr, negative },
        solution: negative ? [
          `Out of 10,000: ${A} real cases and ${N - A} others.`,
          `Missed real cases: ${100 - sens}% of ${A} = ${A - tp}. Others correctly cleared: ${100 - fpr}% of ${N - A} = ${N - A - fp}.`,
          `$P = \\frac{${A - tp}}{${A - tp} + ${N - A - fp}} = ${ans.tex()}$.`,
        ] : [
          `Out of 10,000: ${A} real cases and ${N - A} others.`,
          `Flagged: ${sens}% of ${A} = ${tp} real, plus ${fpr}% of ${N - A} = ${fp} false alarms.`,
          `$P = \\frac{${tp}}{${tp} + ${fp}} = ${ans.tex()}$.`,
        ],
      };
    },
  },

  {
    id: "st.regress",
    topic: "stats",
    name: "Least-squares line",
    kind: "numeric",
    primer: {
      title: "Least-squares line",
      problem: "Fit the best line $y = mx + b$ through (1, 2), (2, 3) and (3, 7). What is the slope $m$?",
      steps: [
        "Find the center: $\\bar{x} = 2$ and $\\bar{y} = 4$. The best line always passes through $(\\bar{x}, \\bar{y})$.",
        "$m = \\frac{\\sum (x - \\bar{x})(y - \\bar{y})}{\\sum (x - \\bar{x})^2} = \\frac{(-1)(-2) + 0 \\cdot (-1) + 1 \\cdot 3}{1 + 0 + 1} = \\frac{5}{2}$.",
        "Intercept: $b = \\bar{y} - m\\bar{x} = 4 - 5 = -1$. This line minimizes the squared errors: it's linear regression.",
      ],
      answer: "5/2",
    },
    gen(rng, tier) {
      const n = tier === 1 ? 3 : 4;
      const x0 = rng.int(0, 3), dx = tier === 1 ? rng.pick([1, 2]) : 1;
      let xs = Array.from({ length: n }, (_, i) => x0 + i * dx);
      if (tier === 3 && rng.next() < 0.5) xs = [x0, x0 + 1, x0 + 3, x0 + 4];
      let ys;
      do { ys = xs.map(() => rng.int(0, 12)); } while (new Set(ys).size === 1);
      const mx = new Frac(sum(xs), n), my = new Frac(sum(ys), n);
      const dxs = xs.map((x) => F(x).sub(mx)), dys = ys.map((y) => F(y).sub(my));
      const sxy = dxs.reduce((s, d, i) => s.add(d.mul(dys[i])), F(0)), sxx = dxs.reduce((s, d) => s.add(d.mul(d)), F(0));
      const m = sxy.div(sxx), b = my.sub(m.mul(mx));
      const pts = xs.map((x, i) => `(${x}, ${ys[i]})`).join(", ");
      const base = [
        `Center: $\\bar{x} = ${mx.tex()}$, $\\bar{y} = ${my.tex()}$.`,
        `$m = \\frac{\\sum (x - \\bar{x})(y - \\bar{y})}{\\sum (x - \\bar{x})^2} = \\frac{${sxy.tex()}}{${sxx.tex()}} = ${m.tex()}$.`,
      ];
      if (tier < 3) {
        return {
          prompt: `Fit the least-squares line $y = mx + b$ to ${pts}. What is the slope $m$?`,
          answer: m, params: { form: "slope", xs, ys }, solution: base,
        };
      }
      if (rng.next() < 0.5) {
        return {
          prompt: `Fit the least-squares line $y = mx + b$ to ${pts}. What is the intercept $b$?`,
          answer: b, params: { form: "intercept", xs, ys },
          solution: [...base, `$b = \\bar{y} - m\\bar{x} = ${b.tex()}$.`],
        };
      }
      const xq = Math.max(...xs) + rng.int(1, 3), pred = m.mul(xq).add(b);
      return {
        prompt: `Fit the least-squares line to ${pts}. What does it predict at $x = ${xq}$?`,
        answer: pred, params: { form: "predict", xs, ys, xq },
        solution: [...base, `$b = \\bar{y} - m\\bar{x} = ${b.tex()}$.`, `$y = ${m.tex()} \\cdot ${xq} ${plusTex(b)} = ${pred.tex()}$.`],
      };
    },
  },
];
