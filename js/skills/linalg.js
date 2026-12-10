// Small-case linear algebra: vectors, dot products, matrix-vector and
// matrix-matrix products, determinants, eigenvalues. Numbers stay small so
// everything is doable in your head (or as a typed expression).

import { F, Frac } from "../frac.js";

const vecTex = (v) => `(${v.join(", ")})`;
const matTex = (M) => `\\begin{bmatrix} ${M.map((r) => r.join(" & ")).join(" \\\\ ")} \\end{bmatrix}`;
const ord = (i) => ["1st", "2nd", "3rd"][i];
const sgn = (x) => (x < 0 ? `(${x})` : `${x}`);

function randVec(rng, n, lo, hi) {
  return Array.from({ length: n }, () => rng.int(lo, hi));
}
function randMat(rng, r, c, lo, hi) {
  return Array.from({ length: r }, () => randVec(rng, c, lo, hi));
}

const PYTHAGOREAN = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [1, 2, 2, 3], [2, 3, 6, 7], [2, 6, 9, 11], [4, 4, 7, 9], [2, 10, 11, 15]];

export const linalgSkills = [
  {
    id: "la.vec",
    topic: "linalg",
    name: "Vector arithmetic",
    kind: "numeric",
    primer: {
      title: "Vector arithmetic",
      problem: "$u = (1, 2)$, $v = (3, -1)$. What is the 2nd component of $2u + v$?",
      steps: [
        "Vectors add and scale component by component.",
        "$2u = (2, 4)$, so $2u + v = (2 + 3,\\ 4 + (-1)) = (5, 3)$.",
        "The 2nd component is 3.",
      ],
      answer: "3",
    },
    gen(rng, tier) {
      if (tier === 3) {
        const t = rng.pick(PYTHAGOREAN);
        const v = t.slice(0, -1).map((x) => (rng.next() < 0.3 ? -x : x));
        const len = t[t.length - 1];
        return {
          prompt: `What is the length $\\lVert v \\rVert$ of $v = ${vecTex(v)}$?`,
          answer: F(len), params: { form: "norm", v },
          solution: [`$\\lVert v \\rVert = \\sqrt{${v.map((x) => `${sgn(x)}^2`).join(" + ")}}$.`, `$= \\sqrt{${len * len}} = ${len}$.`],
        };
      }
      const n = tier === 1 ? 2 : 3;
      const u = randVec(rng, n, -4, 5), v = randVec(rng, n, -4, 5);
      const a = tier === 1 ? rng.int(1, 3) : rng.int(2, 4), b = tier === 1 ? 1 : rng.pick([-3, -2, -1, 1, 2, 3]);
      const i = rng.int(0, n - 1);
      const w = u.map((x, j) => a * x + b * v[j]);
      const expr = `${a === 1 ? "" : a}u ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}v`;
      return {
        prompt: `$u = ${vecTex(u)}$, $v = ${vecTex(v)}$. What is the ${ord(i)} component of $${expr}$?`,
        answer: F(w[i]), params: { form: "combo", u, v, a, b, i },
        solution: [`Only the ${ord(i)} components matter: $${a}\\cdot${sgn(u[i])} + ${sgn(b)}\\cdot${sgn(v[i])}$.`, `$= ${w[i]}$.`],
      };
    },
  },

  {
    id: "la.dot",
    topic: "linalg",
    name: "Dot products",
    kind: "numeric",
    primer: {
      title: "Dot products",
      problem: "What is $(1, 2, 3) \\cdot (4, 0, -1)$?",
      steps: [
        "Multiply matching components, then add.",
        "$1\\cdot4 + 2\\cdot0 + 3\\cdot(-1) = 4 + 0 - 3 = 1$.",
        "A dot product of 0 means the vectors are orthogonal (perpendicular). In ML, a neuron's input is a dot product of weights and features.",
      ],
      answer: "1",
    },
    gen(rng, tier) {
      if (tier === 3) {
        // Find k so (a, k) · (c, d) = 0, i.e. ac + kd = 0.
        const a = rng.int(1, 6), c = rng.int(-6, 6) || 2, d = rng.pick([-4, -3, -2, -1, 1, 2, 3, 4]);
        const k = new Frac(-a * c, d);
        return {
          prompt: `For what $k$ are $(${a}, k)$ and $(${c}, ${d})$ orthogonal?`,
          answer: k, params: { form: "orth", a, c, d },
          solution: [`Orthogonal means the dot product is 0: $${a}\\cdot${sgn(c)} + ${sgn(d)}k = 0$.`, `$k = ${k.tex()}$.`],
        };
      }
      const n = tier === 1 ? 2 : 3;
      const u = randVec(rng, n, tier === 1 ? 0 : -5, 6), v = randVec(rng, n, tier === 1 ? 0 : -5, 6);
      const dot = u.reduce((s, x, j) => s + x * v[j], 0);
      return {
        prompt: `What is $${vecTex(u)} \\cdot ${vecTex(v)}$?`,
        answer: F(dot), params: { form: "dot", u, v },
        solution: [`$${u.map((x, j) => `${sgn(x)}\\cdot${sgn(v[j])}`).join(" + ")}$`, `$= ${dot}$.`],
      };
    },
  },

  {
    id: "la.matvec",
    topic: "linalg",
    name: "Matrix times vector",
    kind: "numeric",
    primer: {
      title: "Matrix times vector",
      problem: "$\\begin{bmatrix} 1 & 2 \\\\ 3 & 4 \\end{bmatrix} \\begin{bmatrix} 5 \\\\ 6 \\end{bmatrix}$: what is the 2nd entry?",
      steps: [
        "Entry $i$ of $Ax$ is the dot product of row $i$ of $A$ with $x$.",
        "Row 2 is $(3, 4)$: $3\\cdot5 + 4\\cdot6 = 15 + 24 = 39$.",
        "A neural network layer is exactly this: weights times inputs.",
      ],
      answer: "39",
    },
    gen(rng, tier) {
      const n = tier === 3 ? 3 : 2;
      const A = randMat(rng, n, n, tier === 1 ? 0 : -3, 5), x = randVec(rng, n, tier === 1 ? 0 : -3, 5);
      const i = rng.int(0, n - 1);
      const val = A[i].reduce((s, a, j) => s + a * x[j], 0);
      const col = `\\begin{bmatrix} ${x.join(" \\\\ ")} \\end{bmatrix}`;
      return {
        prompt: `$A = ${matTex(A)}$, $x = ${col}$. What is the ${ord(i)} entry of $Ax$?`,
        answer: F(val), params: { A, x, i },
        solution: [`Row ${i + 1} of $A$ dotted with $x$: $${A[i].map((a, j) => `${sgn(a)}\\cdot${sgn(x[j])}`).join(" + ")}$.`, `$= ${val}$.`],
      };
    },
  },

  {
    id: "la.matmul",
    topic: "linalg",
    name: "Matrix products",
    kind: "numeric",
    primer: {
      title: "Matrix products",
      problem: "$A = \\begin{bmatrix} 1 & 2 \\\\ 0 & 1 \\end{bmatrix}$, $B = \\begin{bmatrix} 3 & 1 \\\\ 4 & 2 \\end{bmatrix}$. What is $(AB)_{12}$, the entry in row 1, column 2?",
      steps: [
        "$(AB)_{ij}$ is row $i$ of $A$ dotted with column $j$ of $B$.",
        "Row 1 of $A$ is $(1, 2)$. Column 2 of $B$ is $(1, 2)$.",
        "$1\\cdot1 + 2\\cdot2 = 5$. Note that $AB \\ne BA$ in general.",
      ],
      answer: "5",
    },
    gen(rng, tier) {
      const [r, m, c] = tier === 3 ? [2, 3, 2] : [2, 2, 2];
      const lo = tier === 1 ? 0 : -3;
      const A = randMat(rng, r, m, lo, 4), B = randMat(rng, m, c, lo, 4);
      const i = rng.int(0, r - 1), j = rng.int(0, c - 1);
      const terms = A[i].map((a, k) => [a, B[k][j]]);
      const val = terms.reduce((s, [a, b]) => s + a * b, 0);
      return {
        prompt: `$A = ${matTex(A)}$, $B = ${matTex(B)}$. What is $(AB)_{${i + 1}${j + 1}}$ (row ${i + 1}, column ${j + 1})?`,
        answer: F(val), params: { A, B, i, j },
        solution: [`Row ${i + 1} of $A$ dotted with column ${j + 1} of $B$: $${terms.map(([a, b]) => `${sgn(a)}\\cdot${sgn(b)}`).join(" + ")}$.`, `$= ${val}$.`],
      };
    },
  },

  {
    id: "la.det",
    topic: "linalg",
    name: "Determinants",
    kind: "numeric",
    primer: {
      title: "Determinants",
      problem: "What is $\\det \\begin{bmatrix} 3 & 1 \\\\ 2 & 4 \\end{bmatrix}$?",
      steps: [
        "For $2\\times2$: $\\det \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} = ad - bc$.",
        "$3\\cdot4 - 1\\cdot2 = 10$.",
        "Geometrically it's how much the matrix scales area. If it's 0, the matrix squashes space flat and has no inverse.",
      ],
      answer: "10",
    },
    gen(rng, tier) {
      if (tier <= 2) {
        const lo = tier === 1 ? 0 : -5, hi = tier === 1 ? 6 : 7;
        const M = randMat(rng, 2, 2, lo, hi);
        const [[a, b], [c, d]] = M;
        const det = a * d - b * c;
        return {
          prompt: `What is $\\det ${matTex(M)}$?`,
          answer: F(det), params: { M },
          solution: [`$ad - bc = ${sgn(a)}\\cdot${sgn(d)} - ${sgn(b)}\\cdot${sgn(c)}$.`, `$= ${det}$.`],
        };
      }
      // 3x3 with a zero-heavy row or triangular shape, so cofactor expansion is quick.
      const M = randMat(rng, 3, 3, -3, 4);
      let how;
      if (rng.next() < 0.5) {
        M[1][0] = 0; M[2][0] = 0; M[2][1] = 0;
        how = "Upper triangular: the determinant is the product of the diagonal.";
      } else {
        M[0][1] = 0; M[0][2] = 0;
        how = "Expand along row 1, which has two zeros: $a_{11}$ times the $2\\times2$ minor.";
      }
      const det = M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
      return {
        prompt: `What is $\\det ${matTex(M)}$?`,
        answer: F(det), params: { M },
        solution: [how, `$= ${det}$.`],
      };
    },
  },

  {
    id: "la.eigen",
    topic: "linalg",
    name: "Eigenvalues",
    kind: "numeric",
    primer: {
      title: "Eigenvalues",
      problem: "What is the larger eigenvalue of $\\begin{bmatrix} 2 & 1 \\\\ 1 & 2 \\end{bmatrix}$?",
      steps: [
        "Eigenvalues $\\lambda$ solve $\\det(A - \\lambda I) = 0$. For $2\\times2$: $\\lambda^2 - (\\text{trace})\\lambda + \\det = 0$.",
        "Trace $= 4$, det $= 3$: $\\lambda^2 - 4\\lambda + 3 = (\\lambda - 1)(\\lambda - 3)$.",
        "So the eigenvalues are 1 and 3; the larger is 3. Shortcut: triangular matrices have their eigenvalues on the diagonal.",
      ],
      answer: "3",
    },
    gen(rng, tier) {
      let M;
      if (tier === 1) {
        const a = rng.int(-3, 7), d = rng.int(-3, 7), b = rng.int(-4, 4);
        M = rng.next() < 0.5 ? [[a, b], [0, d]] : [[a, 0], [b, d]];
      } else if (tier === 2) {
        const a = rng.int(-2, 6), b = rng.pick([-3, -2, -1, 1, 2, 3]);
        M = [[a, b], [b, a]];
      } else {
        // Random integer matrix whose characteristic polynomial has integer roots.
        for (;;) {
          const [a, b, c, d] = [rng.int(-3, 6), rng.int(-4, 4), rng.int(-4, 4), rng.int(-3, 6)];
          if (b === 0 || c === 0) continue;
          const disc = (a - d) ** 2 + 4 * b * c;
          const s = Math.round(Math.sqrt(Math.max(disc, 0)));
          if (disc >= 0 && s * s === disc && (a + d + s) % 2 === 0) { M = [[a, b], [c, d]]; break; }
        }
      }
      const [[a, b], [c, d]] = M;
      const tr = a + d, det = a * d - b * c;
      const s = Math.round(Math.sqrt(tr * tr - 4 * det));
      const big = (tr + s) / 2, small = (tr - s) / 2;
      return {
        prompt: `What is the larger eigenvalue of $${matTex(M)}$?`,
        answer: F(big), params: { M },
        solution: tier === 1
          ? ["Triangular: the eigenvalues are the diagonal entries.", `$\\{${a}, ${d}\\}$, so the larger is ${big}.`]
          : [`$\\lambda^2 - ${sgn(tr)}\\lambda + ${sgn(det)} = 0$ (trace ${tr}, det ${det}).`, `Roots ${small} and ${big}; the larger is ${big}.`],
      };
    },
  },
];
