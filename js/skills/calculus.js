// Calculus for ML: derivatives as slopes, the rules that make them quick, and
// the one algorithm that uses them everywhere in machine learning: gradient
// descent. Each problem keeps a plain-JS version of its function in
// `params.js` so the tests can check answers with finite differences.

import { F, Frac } from "../frac.js";

const signed = (n) => (n < 0 ? `- ${-n}` : `+ ${n}`);
// "3x - 2", "x + 5", "-x"
function lin(a, b) {
  const ax = a === 1 ? "x" : a === -1 ? "-x" : `${a}x`;
  return b === 0 ? ax : `${ax} ${signed(b)}`;
}
// Polynomial from [[coef, power], ...] in descending powers, zero terms dropped.
function polyTex(terms) {
  let out = "";
  for (const [c, p] of terms) {
    if (c === 0) continue;
    const mag = Math.abs(c);
    const body = p === 0 ? `${mag}` : `${mag === 1 ? "" : mag}x${p === 1 ? "" : `^{${p}}`}`;
    out += out === "" ? (c < 0 ? `-${body}` : body) : ` ${c < 0 ? "-" : "+"} ${body}`;
  }
  return out || "0";
}
// Sum of monomials [[coef, "xy"], [coef, ""]], zero terms dropped: "2xy - y + 3".
function sumTex(terms) {
  let out = "";
  for (const [c, v] of terms) {
    if (c === 0) continue;
    const body = `${Math.abs(c) === 1 && v ? "" : Math.abs(c)}${v}`;
    out += out === "" ? (c < 0 ? `-${body}` : body) : ` ${c < 0 ? "-" : "+"} ${body}`;
  }
  return out || "0";
}
const par = (n) => (n < 0 ? `(${n})` : `${n}`);
const polyJs = (terms) => terms.map(([c, p]) => `(${c})*x**${p}`).join(" + ");
const dec = (fr) => String(Number(fr.toNumber().toFixed(6)));
const nonzero = (rng, lo, hi) => { let v; do v = rng.int(lo, hi); while (v === 0); return v; };

export const calculusSkills = [
  {
    id: "d.power",
    topic: "calculus",
    name: "Power rule",
    kind: "numeric",
    primer: {
      title: "Power rule",
      problem: "If $f(x) = 3x^4$, what is $f'(2)$?",
      steps: [
        "The derivative $f'(x)$ is the slope of $f$ at $x$. Power rule: $\\frac{d}{dx} x^n = n x^{n-1}$. Constants in front stay; constants on their own vanish.",
        "$f'(x) = 3 \\cdot 4x^3 = 12x^3$, so $f'(2) = 12 \\cdot 8 = 96$.",
        "It works for any power: $\\sqrt{x} = x^{1/2}$ gives $\\frac{1}{2}x^{-1/2}$, and $\\frac{1}{x} = x^{-1}$ gives $-x^{-2}$.",
      ],
      answer: "96",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const c = rng.int(1, 6), n = rng.int(2, 5), a = rng.pick([-2, -1, 1, 2, 3]);
        const ans = c * n * a ** (n - 1);
        return {
          prompt: `If $f(x) = ${polyTex([[c, n]])}$, what is $f'(${a})$?`,
          answer: F(ans), params: { js: polyJs([[c, n]]), at: a },
          solution: [`$f'(x) = ${polyTex([[c * n, n - 1]])}$.`, `$f'(${a}) = ${c * n} \\cdot (${a})^{${n - 1}} = ${ans}$.`],
        };
      }
      if (tier === 2) {
        const terms = [[nonzero(rng, -4, 4), 3], [rng.int(-5, 5), 2], [rng.int(-6, 6), 1], [rng.int(-9, 9), 0]];
        const a = rng.int(-2, 2);
        const d = terms.filter(([, p]) => p > 0).map(([c, p]) => [c * p, p - 1]);
        const ans = d.reduce((s, [c, p]) => s + c * a ** p, 0);
        return {
          prompt: `If $f(x) = ${polyTex(terms)}$, what is $f'(${a})$?`,
          answer: F(ans), params: { js: polyJs(terms), at: a },
          solution: [`Term by term: $f'(x) = ${polyTex(d)}$.`, `Plug in $x = ${a}$: ${ans}.`],
        };
      }
      const a = rng.pick([2, 4, 6, 8]), b = rng.int(1, 6), r = rng.pick([1, 2, 3, 4]), x = r * r;
      const ans = new Frac(a, 2 * r).sub(new Frac(b, r ** 4));
      return {
        prompt: `If $f(x) = ${a}\\sqrt{x} + \\frac{${b}}{x}$, what is $f'(${x})$?`,
        answer: ans, params: { js: `${a}*Math.sqrt(x) + ${b}/x`, at: x },
        solution: [
          `Rewrite: $f(x) = ${a}x^{1/2} + ${b}x^{-1}$, so $f'(x) = ${a / 2}x^{-1/2} - ${b}x^{-2} = \\frac{${a / 2}}{\\sqrt{x}} - \\frac{${b}}{x^2}$.`,
          `At $x = ${x}$: $\\frac{${a / 2}}{${r}} - \\frac{${b}}{${x * x}} = ${ans.tex()}$.`,
        ],
      };
    },
  },

  {
    id: "d.rules",
    topic: "calculus",
    name: "Product and quotient rules",
    kind: "numeric",
    primer: {
      title: "Product and quotient rules",
      problem: "If $f(x) = (x + 2)(x - 5)$, what is $f'(3)$?",
      steps: [
        "Product rule: $(gh)' = g'h + gh'$. Here $g = x + 2$ and $h = x - 5$, both with slope 1.",
        "$f'(x) = 1 \\cdot (x - 5) + (x + 2) \\cdot 1 = 2x - 3$, so $f'(3) = 3$.",
        "Quotient rule: $\\left(\\frac{g}{h}\\right)' = \\frac{g'h - gh'}{h^2}$. Mnemonic: low d-high minus high d-low, over low squared.",
      ],
      answer: "3",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const a = nonzero(rng, -6, 6), b = nonzero(rng, -6, 6), k = rng.int(-3, 4);
        const ans = 2 * k + a + b;
        return {
          prompt: `If $f(x) = (${lin(1, a)})(${lin(1, b)})$, what is $f'(${k})$?`,
          answer: F(ans), params: { js: `(x + ${a})*(x + ${b})`, at: k },
          solution: [`Product rule: $f'(x) = 1 \\cdot (${lin(1, b)}) + (${lin(1, a)}) \\cdot 1 = ${lin(2, a + b)}$.`, `$f'(${k}) = ${ans}$.`],
        };
      }
      if (tier === 2) {
        const a = rng.int(1, 3), b = rng.int(-5, 5), c = rng.int(1, 4), d = rng.int(-5, 5), k = rng.int(-2, 2);
        const g = a * k * k + b, h = c * k + d, ans = 2 * a * k * h + g * c;
        return {
          prompt: `If $f(x) = (${polyTex([[a, 2], [b, 0]])})(${lin(c, d)})$, what is $f'(${k})$?`,
          answer: F(ans), params: { js: `(${a}*x**2 + ${b})*(${c}*x + ${d})`, at: k },
          solution: [
            `$f'(x) = ${polyTex([[2 * a, 1]])}(${lin(c, d)}) + (${polyTex([[a, 2], [b, 0]])}) \\cdot ${c}$.`,
            `At $x = ${k}$: $${2 * a * k} \\cdot ${par(h)} + ${par(g)} \\cdot ${c} = ${ans}$.`,
          ],
        };
      }
      let a, b, c, d, k;
      do { a = nonzero(rng, -4, 4); b = rng.int(-5, 5); c = rng.int(1, 3); d = rng.int(-4, 5); k = rng.int(-2, 3); }
      while (c * k + d === 0 || a * d - b * c === 0);
      const den = c * k + d, ans = new Frac(a * d - b * c, den * den);
      return {
        prompt: `If $f(x) = \\frac{${lin(a, b)}}{${lin(c, d)}}$, what is $f'(${k})$?`,
        answer: ans, params: { js: `(${a}*x + ${b})/(${c}*x + ${d})`, at: k },
        solution: [
          `Quotient rule: $f'(x) = \\frac{${a}(${lin(c, d)}) - (${lin(a, b)}) \\cdot ${c}}{(${lin(c, d)})^2} = \\frac{${a * d - b * c}}{(${lin(c, d)})^2}$.`,
          `At $x = ${k}$: $\\frac{${a * d - b * c}}{${den}^2} = ${ans.tex()}$.`,
        ],
      };
    },
  },

  {
    id: "d.chain",
    topic: "calculus",
    name: "Chain rule",
    kind: "numeric",
    primer: {
      title: "Chain rule",
      problem: "If $f(x) = (2x + 1)^3$, what is $f'(1)$?",
      steps: [
        "Chain rule: for $f(x) = g(h(x))$, $f'(x) = g'(h(x)) \\cdot h'(x)$. Derivative of the outside (inside left alone), times the derivative of the inside.",
        "Outside $u^3 \\to 3u^2$, inside $2x + 1 \\to 2$. So $f'(x) = 3(2x+1)^2 \\cdot 2$ and $f'(1) = 3 \\cdot 9 \\cdot 2 = 54$.",
        "Common ones: $(e^{h})' = e^{h} h'$, $(\\ln h)' = \\frac{h'}{h}$, and for the sigmoid $\\sigma'(z) = \\sigma(z)(1 - \\sigma(z))$. Backpropagation is the chain rule, applied layer by layer.",
      ],
      answer: "54",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const a = rng.int(1, 3), b = rng.int(-3, 3), n = rng.int(2, 4), k = rng.int(0, 2);
        const inner = a * k + b, ans = n * inner ** (n - 1) * a;
        return {
          prompt: `If $f(x) = (${lin(a, b)})^{${n}}$, what is $f'(${k})$?`,
          answer: F(ans), params: { js: `(${a}*x + ${b})**${n}`, at: k },
          solution: [`$f'(x) = ${n}(${lin(a, b)})^{${n - 1}} \\cdot ${a}$.`, `At $x = ${k}$ the inside is ${inner}: $${n} \\cdot (${inner})^{${n - 1}} \\cdot ${a} = ${ans}$.`],
        };
      }
      if (tier === 2) {
        if (rng.next() < 0.5) {
          const p = nonzero(rng, -6, 6), k = rng.pick([0, -p]), ans = 2 * k + p;
          return {
            prompt: `If $f(x) = e^{${polyTex([[1, 2], [p, 1]])}}$, what is $f'(${k})$?`,
            answer: F(ans), params: { js: `Math.exp(x**2 + ${p}*x)`, at: k },
            solution: [`$f'(x) = e^{${polyTex([[1, 2], [p, 1]])}} \\cdot (${lin(2, p)})$.`, `At $x = ${k}$ the exponent is 0, so $e^0 = 1$ and $f'(${k}) = ${ans}$.`],
          };
        }
        const a = rng.int(1, 5), b = rng.int(1, 6), k = rng.int(0, 3), ans = new Frac(a, a * k + b);
        return {
          prompt: `If $f(x) = \\ln(${lin(a, b)})$, what is $f'(${k})$?`,
          answer: ans, params: { js: `Math.log(${a}*x + ${b})`, at: k },
          solution: [`$f'(x) = \\frac{${a}}{${lin(a, b)}}$ (inside's derivative over the inside).`, `At $x = ${k}$: $\\frac{${a}}{${a * k + b}} = ${ans.tex()}$.`],
        };
      }
      if (rng.next() < 0.5) {
        const [sn, sd] = rng.pick([[1, 2], [3, 5], [7, 10], [4, 5], [9, 10], [1, 5], [1, 4], [3, 4]]);
        const s = new Frac(sn, sd), ans = s.mul(F(1).sub(s));
        return {
          prompt: `A neuron outputs $\\sigma(z) = ${dec(s)}$, where $\\sigma(z) = \\frac{1}{1 + e^{-z}}$. What is $\\sigma'(z)$?`,
          answer: ans, params: { form: "sigmoid", s: [sn, sd] },
          solution: [`Chain rule on $(1 + e^{-z})^{-1}$ gives $\\sigma'(z) = \\sigma(z)(1 - \\sigma(z))$.`, `$${dec(s)} \\cdot ${dec(F(1).sub(s))} = ${dec(ans)}$.`],
        };
      }
      const a = rng.int(1, 4), n = rng.int(2, 3), k = rng.int(1, 2), inner = k * k + a, ans = n * inner ** (n - 1) * 2 * k;
      return {
        prompt: `If $f(x) = (x^2 + ${a})^{${n}}$, what is $f'(${k})$?`,
        answer: F(ans), params: { js: `(x**2 + ${a})**${n}`, at: k },
        solution: [`$f'(x) = ${n}(x^2 + ${a})^{${n - 1}} \\cdot 2x$.`, `At $x = ${k}$: $${n} \\cdot ${inner}^{${n - 1}} \\cdot ${2 * k} = ${ans}$.`],
      };
    },
  },

  {
    id: "d.partial",
    topic: "calculus",
    name: "Partial derivatives",
    kind: "numeric",
    primer: {
      title: "Partial derivatives",
      problem: "If $f(x, y) = x^2 y + 3y$, what is $\\frac{\\partial f}{\\partial x}$ at $(2, 5)$?",
      steps: [
        "A partial derivative changes one variable and freezes the rest. For $\\frac{\\partial f}{\\partial x}$, treat $y$ as a constant.",
        "$\\frac{\\partial f}{\\partial x} = 2xy$ (the $3y$ term has no $x$, so it vanishes). At $(2, 5)$: $2 \\cdot 2 \\cdot 5 = 20$.",
        "The gradient is the list of all partials. In ML, the loss $L = (wx + b - y)^2$ has $\\frac{\\partial L}{\\partial w} = 2(wx + b - y)x$ and $\\frac{\\partial L}{\\partial b} = 2(wx + b - y)$.",
      ],
      answer: "20",
    },
    gen(rng, tier) {
      const p = rng.int(-2, 3), q = rng.int(-2, 3), wrt = rng.pick(["x", "y"]);
      const dTex = `\\frac{\\partial f}{\\partial ${wrt}}`;
      if (tier === 1) {
        const a = rng.int(1, 4), b = rng.int(-5, 5), c = rng.int(-5, 5);
        const fTex = sumTex([[a, "x^2 y"], [b, "y"], [c, "x"]]);
        const ans = wrt === "x" ? 2 * a * p * q + c : a * p * p + b;
        return {
          prompt: `If $f(x, y) = ${fTex}$, what is $${dTex}$ at $(${p}, ${q})$?`,
          answer: F(ans), params: { js: `${a}*x**2*y + ${b}*y + ${c}*x`, vars: ["x", "y"], wrt, at: { x: p, y: q } },
          solution: [wrt === "x" ? `Freeze $y$: $${dTex} = ${sumTex([[2 * a, "xy"], [c, ""]])}$.` : `Freeze $x$: $${dTex} = ${sumTex([[a, "x^2"], [b, ""]])}$.`, `At $(${p}, ${q})$: ${ans}.`],
        };
      }
      if (tier === 2) {
        const a = rng.int(-3, 3), b = nonzero(rng, -4, 4), c = rng.int(-3, 3), d = rng.int(-5, 5);
        const fTex = sumTex([[a, "x^2"], [b, "xy"], [c, "y^2"], [d, "y"]]);
        const ans = wrt === "x" ? 2 * a * p + b * q : b * p + 2 * c * q + d;
        return {
          prompt: `If $f(x, y) = ${fTex}$, what is $${dTex}$ at $(${p}, ${q})$?`,
          answer: F(ans), params: { js: `${a}*x**2 + ${b}*x*y + ${c}*y**2 + ${d}*y`, vars: ["x", "y"], wrt, at: { x: p, y: q } },
          solution: [wrt === "x" ? `Freeze $y$: $${dTex} = ${sumTex([[2 * a, "x"], [b, "y"]])}$.` : `Freeze $x$: $${dTex} = ${sumTex([[b, "x"], [2 * c, "y"], [d, ""]])}$.`, `At $(${p}, ${q})$: ${ans}.`],
        };
      }
      const x = rng.int(1, 3), y = rng.int(1, 9), w = rng.int(-1, 3), b = rng.int(-2, 2), v = rng.pick(["w", "b"]);
      const err = w * x + b - y, ans = v === "w" ? 2 * err * x : 2 * err;
      return {
        prompt: `A model predicts $\\hat y = wx + b$ with loss $L = (wx + b - y)^2$. For the data point $x = ${x}$, $y = ${y}$, at $w = ${w}$, $b = ${b}$, what is $\\frac{\\partial L}{\\partial ${v}}$?`,
        answer: F(ans), params: { js: `(w*${x} + b - ${y})**2`, vars: ["w", "b"], wrt: v, at: { w, b } },
        solution: [
          `Chain rule: $\\frac{\\partial L}{\\partial ${v}} = 2(wx + b - y) \\cdot ${v === "w" ? "x" : "1"}$.`,
          `The error is $${par(w)} \\cdot ${x} ${signed(b)} - ${y} = ${err}$, so $2 \\cdot (${err})${v === "w" ? ` \\cdot ${x}` : ""} = ${ans}$.`,
        ],
      };
    },
  },

  {
    id: "d.gd",
    topic: "calculus",
    name: "Gradient descent",
    kind: "numeric",
    primer: {
      title: "Gradient descent",
      problem: "Minimize $f(w) = w^2$ with learning rate $\\eta = 0.1$, starting at $w = 3$. What is $w$ after one step?",
      steps: [
        "The derivative points uphill, so step the other way: $w \\leftarrow w - \\eta f'(w)$.",
        "$f'(w) = 2w = 6$, so $w \\leftarrow 3 - 0.1 \\cdot 6 = 2.4$.",
        "Too large an $\\eta$ overshoots and can diverge; too small crawls. This one line is how neural networks learn.",
      ],
      answer: "2.4",
    },
    gen(rng, tier) {
      const step = (w, g, lr) => w.sub(lr.mul(g));
      if (tier === 1) {
        const w0 = nonzero(rng, -5, 5), [ln, ld] = rng.pick([[1, 10], [1, 5], [1, 4]]), lr = new Frac(ln, ld);
        const g = F(2 * w0), w1 = step(F(w0), g, lr);
        return {
          prompt: `Gradient descent on $f(w) = w^2$ with learning rate $\\eta = ${dec(lr)}$, starting at $w = ${w0}$. What is $w$ after one step?`,
          answer: w1, params: { js: "w**2", w0, lr: [ln, ld], steps: 1 },
          solution: [`$f'(w) = 2w = ${2 * w0}$.`, `$w \\leftarrow ${w0} - ${dec(lr)} \\cdot (${2 * w0}) = ${dec(w1)}$.`],
        };
      }
      const a = rng.int(-4, 6);
      const fTex = a === 0 ? "w^2" : `(w ${signed(-a)})^2`;
      if (tier === 2) {
        let w0; do w0 = rng.int(-3, 8); while (w0 === a);
        const [ln, ld] = rng.pick([[1, 10], [1, 4]]), lr = new Frac(ln, ld), g = F(2 * (w0 - a)), w1 = step(F(w0), g, lr);
        return {
          prompt: `Gradient descent on $f(w) = ${fTex}$ with $\\eta = ${dec(lr)}$, starting at $w = ${w0}$. What is $w$ after one step?`,
          answer: w1, params: { js: `(w - ${a})**2`, w0, lr: [ln, ld], steps: 1 },
          solution: [`$f'(w) = 2(w ${signed(-a)}) = ${2 * (w0 - a)}$ at $w = ${w0}$.`, `$w \\leftarrow ${w0} - ${dec(lr)} \\cdot (${2 * (w0 - a)}) = ${dec(w1)}$.`],
        };
      }
      if (rng.next() < 0.5) {
        let w0; do w0 = rng.int(-3, 8); while (w0 === a);
        const lr = new Frac(1, 4), w1 = step(F(w0), F(2 * (w0 - a)), lr), w2 = step(w1, w1.sub(F(a)).mul(F(2)), lr);
        return {
          prompt: `Gradient descent on $f(w) = ${fTex}$ with $\\eta = 0.25$, starting at $w = ${w0}$. What is $w$ after two steps?`,
          answer: w2, params: { js: `(w - ${a})**2`, w0, lr: [1, 4], steps: 2 },
          solution: [`Step 1: $f'(${w0}) = ${2 * (w0 - a)}$, so $w = ${w0} - 0.25 \\cdot (${2 * (w0 - a)}) = ${dec(w1)}$.`, `Step 2: $f'(${dec(w1)}) = ${dec(w1.sub(F(a)).mul(F(2)))}$, so $w = ${dec(w2)}$. Each step halves the distance to ${a}.`],
        };
      }
      const x = rng.int(1, 3), y = rng.int(1, 9), w0 = rng.int(0, 3), [ln, ld] = rng.pick([[1, 10], [1, 20]]), lr = new Frac(ln, ld);
      const g = 2 * (w0 * x - y) * x, w1 = step(F(w0), F(g), lr);
      return {
        prompt: `A model $\\hat y = wx$ has loss $L(w) = (wx - y)^2$. With one data point $x = ${x}$, $y = ${y}$, start at $w = ${w0}$ and take one gradient step with $\\eta = ${dec(lr)}$. What is the new $w$?`,
        answer: w1, params: { js: `(w*${x} - ${y})**2`, w0, lr: [ln, ld], steps: 1 },
        solution: [`$L'(w) = 2(wx - y)x = 2(${w0 * x} - ${y}) \\cdot ${x} = ${g}$.`, `$w \\leftarrow ${w0} - ${dec(lr)} \\cdot (${g}) = ${dec(w1)}$.`],
      };
    },
  },
];
