// Broken proofs: worked solutions with one deliberate, classic mistake.
// A Fallacy's charged attack can come as one of these; the player parries by
// tapping the first wrong step (learning from erroneous examples).
//
// FLAWS[skillId](params, rng) takes a problem's params and returns
//   { steps: [...], bad, claimed: Frac, why }
// or null when this problem has no flaw to show (or the flaw happens to give
// the right answer anyway). Steps after `bad` follow faithfully from it, so
// the bad step is the only place the reasoning breaks.

import { F, Frac, factorial, nPr, nCr } from "./frac.js";
import { DIE_FACTS, dieFact } from "./skills/probability.js";

const t = (x) => F(x).tex(); // a Frac or integer as TeX
const pn = (v) => (v < 0 ? `(${v})` : `${v}`); // parenthesize negatives
const fr = (n, d) => new Frac(BigInt(n), BigInt(d));
const pf = (s) => { const [n, d] = String(s).split("/"); return fr(n, d ?? 1); };
const dec = (fx) => { const v = fx.toNumber(); return Number.isInteger(v) ? `${v}` : `${+v.toFixed(4)}`; };

// Assemble a proof. `intro` is an optional correct opening step, shown half
// the time, so the bad step isn't always in the same place.
function proof(rng, { intro = null, steps, bad, claimed, why }) {
  const lead = intro && rng.next() < 0.5 ? [intro] : [];
  return { steps: [...lead, ...steps], bad: bad + lead.length, claimed: F(claimed), why };
}

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

export const FLAWS = {
  "f.exp": (p, rng) => {
    if (p.form === "mul") {
      if (p.a * p.b === p.a + p.b) return null;
      return proof(rng, {
        intro: `Both factors have the same base, $x$.`,
        steps: [`Multiplying powers multiplies the exponents: $x^{${p.a}} \\cdot x^{${p.b}} = x^{${p.a} \\cdot ${pn(p.b)}}$.`, `So $k = ${p.a * p.b}$.`],
        bad: 0, claimed: p.a * p.b,
        why: `Multiplying the same base adds the exponents: $x^{${p.a}} \\cdot x^{${p.b}} = x^{${p.a} + ${pn(p.b)}}$.`,
      });
    }
    if (p.form === "pow") {
      if (p.a * p.b === p.a + p.b) return null;
      return proof(rng, {
        intro: `$(2^{${p.a}})^{${p.b}}$ is a power raised to a power.`,
        steps: [`Add the exponents: $(2^{${p.a}})^{${p.b}} = 2^{${p.a} + ${p.b}}$.`, `So $k = ${p.a + p.b}$.`],
        bad: 0, claimed: p.a + p.b,
        why: `A power of a power multiplies: $(2^{${p.a}})^{${p.b}}$ is ${p.b} copies of $2^{${p.a}}$ multiplied, so $k = ${p.a} \\times ${p.b}$.`,
      });
    }
    if (p.form === "div") {
      const claimed = fr(p.a, p.b);
      if (claimed.eq(F(p.a - p.b))) return null;
      return proof(rng, {
        intro: `Top and bottom have the same base, $x$.`,
        steps: [`Dividing powers divides the exponents: $\\dfrac{x^{${p.a}}}{x^{${p.b}}} = x^{${p.a} / ${p.b}}$.`, `So $k = ${claimed.tex()}$.`],
        bad: 0, claimed,
        why: `Dividing the same base subtracts the exponents: $k = ${p.a} - ${p.b}$.`,
      });
    }
    if (p.form === "neg") {
      const v = p.x ** p.k;
      return proof(rng, {
        steps: [`A negative exponent makes the result negative: $${p.x}^{-${p.k}} = -${p.x}^{${p.k}}$.`, `$${p.x}^{${p.k}} = ${v}$.`, `So $${p.x}^{-${p.k}} = -${v}$.`],
        bad: 0, claimed: -v,
        why: `A negative exponent means "one over": $${p.x}^{-${p.k}} = \\frac{1}{${p.x}^{${p.k}}}$. It stays positive.`,
      });
    }
    return null;
  },

  "f.percent": (p, rng) => {
    if (p.form === "reverse") {
      const back = fr(p.sale * p.p, 100);
      return proof(rng, {
        intro: `The sale price is ₱${p.sale}.`,
        steps: [`${p.p}% was taken off, so put ${p.p}% of the sale price back on.`, `${p.p}% of ${p.sale} is $${t(back)}$.`, `Original: $${p.sale} + ${t(back)} = ${t(back.add(F(p.sale)))}$.`],
        bad: 0, claimed: back.add(F(p.sale)),
        why: `The ${p.p}% came off the original price, not the sale price. The sale is ${100 - p.p}% of the original, so divide: $${p.sale} / ${(100 - p.p) / 100}$.`,
      });
    }
    if (p.form === "change") {
      const claimed = fr((p.b - p.a) * 100, p.b);
      return proof(rng, {
        steps: [`Change: $${p.b} - ${p.a} = ${p.b - p.a}$.`, `Compare it with the new price: $\\frac{${p.b - p.a}}{${p.b}}$.`, `$\\frac{${p.b - p.a}}{${p.b}} \\times 100 = ${dec(claimed)}\\%$.`],
        bad: 1, claimed,
        why: `Percent change compares with where you started: $\\frac{${p.b - p.a}}{${p.a}} \\times 100$.`,
      });
    }
    return null;
  },

  "f.linear": (p, rng) => {
    const a = p.a, b = p.b, c = p.c, d = Number(p.d), A = a - c;
    if (b === 0 || A === 0) return null;
    const claimed = fr(d + b, A);
    const bTerm = b > 0 ? `+ ${b}` : `- ${-b}`;
    const steps = [];
    if (c !== 0) steps.push(`Subtract $${pn(c)}x$ from both sides: $${A}x ${bTerm} = ${d}$.`);
    steps.push(`Move the $${bTerm.replace(" ", "")}$ to the right side: $${A}x = ${d} ${bTerm} = ${d + b}$.`);
    steps.push(`Divide by $${A}$: $x = ${claimed.tex()}$.`);
    return proof(rng, {
      steps, bad: c !== 0 ? 1 : 0, claimed,
      why: `A term changes sign when it crosses the equals sign. To remove $${bTerm.replace(" ", "")}$, ${b > 0 ? "subtract" : "add"} ${Math.abs(b)} on both sides: $${A}x = ${d - b}$.`,
    });
  },

  "s.card": (p, rng) => {
    if (p.form === "venn2") {
      const { a, b, ab, none } = p.r;
      const N = a + b + ab + none, A = a + ab, B = b + ab;
      if (N - A - B < 0) return null;
      return proof(rng, {
        intro: `Total: ${N}. One group has ${A}, the other ${B}, and ${ab} are in both.`,
        steps: [`In at least one group: $${A} + ${B} = ${A + B}$.`, `In neither: $${N} - ${A + B} = ${N - A - B}$.`],
        bad: 0, claimed: N - A - B,
        why: `The ${ab} in both groups were counted twice. At least one is $${A} + ${B} - ${ab} = ${A + B - ab}$.`,
      });
    }
    if (p.form === "list" && p.op === "cup") {
      const both = p.A.filter((x) => p.B.includes(x)).length;
      if (!both) return null;
      return proof(rng, {
        intro: `$|A| = ${p.A.length}$ and $|B| = ${p.B.length}$.`,
        steps: [`The union holds everything from both sets, so add the sizes.`, `$|A \\cup B| = ${p.A.length} + ${p.B.length} = ${p.A.length + p.B.length}$.`],
        bad: 0, claimed: p.A.length + p.B.length,
        why: `${both === 1 ? "One element is" : `${both} elements are`} in both sets and got counted twice. Subtract $|A \\cap B| = ${both}$.`,
      });
    }
    return null;
  },

  "c.range": (p, rng) => {
    if (p.form === "range") {
      return proof(rng, {
        intro: `We want every integer from ${p.a} up to ${p.b}.`,
        steps: [`The count is the distance between the ends: $${p.b} - ${p.a} = ${p.b - p.a}$.`, `So there are ${p.b - p.a} integers.`],
        bad: 0, claimed: p.b - p.a,
        why: `Subtracting counts the gaps between the ends. Both ends are included, so add 1.`,
      });
    }
    if (p.form === "fence") {
      const gaps = p.len / p.s;
      return proof(rng, {
        steps: [`There are $${p.len} / ${p.s} = ${gaps}$ gaps.`, `One marker per gap: ${gaps} markers.`],
        bad: 1, claimed: gaps,
        why: `A marker stands at each end, so there is one more marker than gaps: $${gaps} + 1$.`,
      });
    }
    return null;
  },

  "c.perm": (p, rng) => {
    if (p.k < 2) return null;
    const claimed = nCr(p.n, p.k);
    return proof(rng, {
      intro: `We pick ${p.k} of ${p.n}, with no repeats.`,
      steps: [`Count the groups of ${p.k}: $\\binom{${p.n}}{${p.k}} = ${claimed}$.`, `So there are ${claimed} outcomes.`],
      bad: 0, claimed,
      why: `The ${p.k} spots are different (roles or numbered chairs), so order matters: $${Array.from({ length: p.k }, (_, i) => p.n - i).join(" \\times ")}$.`,
    });
  },

  "c.comb": (p, rng) => {
    if (p.k < 2) return null;
    const claimed = nPr(p.n, p.k);
    const prod = Array.from({ length: p.k }, (_, i) => p.n - i).join(" \\times ");
    return proof(rng, {
      intro: `We choose ${p.k} of the ${p.n}, with no repeats.`,
      steps: [`First pick has ${p.n} options, the next ${p.n - 1}, and so on.`, `$${prod} = ${claimed}$, and that's the answer.`],
      bad: 1, claimed,
      why: `That counts each group of ${p.k} once for every order, $${p.k}! = ${factorial(p.k)}$ times. A group has no order, so divide by $${p.k}!$.`,
    });
  },

  "c.repeat": (p, rng) => {
    if (p.n * p.k === p.n ** p.k) return null;
    return proof(rng, {
      intro: `There are ${p.k} positions with ${p.n} options each.`,
      steps: [`Multiply options by positions: $${p.n} \\times ${p.k} = ${p.n * p.k}$.`],
      bad: 0, claimed: p.n * p.k,
      why: `Each position chooses independently, so the options multiply ${p.k} times: $${p.n}^{${p.k}}$.`,
    });
  },

  "c.anagram": (p, rng) => {
    const L = p.word.length;
    return proof(rng, {
      intro: `${p.word} has ${L} letters.`,
      steps: [`Every ordering of ${L} letters is a different word: $${L}! = ${factorial(L)}$.`],
      bad: 0, claimed: factorial(L),
      why: `Swapping two identical letters gives the same word. Divide by the factorial of each repeat count.`,
    });
  },

  "c.product": (p, rng) => {
    const sum = p.factors.reduce((a, b) => a + b, 0);
    if (sum === p.factors.reduce((a, b) => a * b, 1)) return null;
    return proof(rng, {
      intro: `The choices are independent: ${p.factors.join(", ")} options.`,
      steps: [`Add up the options: $${p.factors.join(" + ")} = ${sum}$.`],
      bad: 0, claimed: sum,
      why: `Every option of one choice pairs with every option of the others, so multiply: $${p.factors.join(" \\times ")}$.`,
    });
  },

  "p.indep": (p, rng) => {
    if (p.form !== "inter" && p.form !== "union") return null;
    const a = pf(p.a), b = pf(p.b), sum = a.add(b);
    if (p.form === "inter") {
      return proof(rng, {
        intro: `$P(A) = ${a.tex()}$ and $P(B) = ${b.tex()}$.`,
        steps: [`"Both" means add the chances: $P(A \\cap B) = P(A) + P(B)$.`, `$${a.tex()} + ${b.tex()} = ${sum.tex()}$.`],
        bad: 0, claimed: sum,
        why: `Both must happen, which is rarer than either. For independent events, multiply: $P(A)\\,P(B)$.`,
      });
    }
    return proof(rng, {
      intro: `$P(A) = ${a.tex()}$ and $P(B) = ${b.tex()}$.`,
      steps: [`"Either" means add the chances: $P(A \\cup B) = P(A) + P(B)$.`, `$${a.tex()} + ${b.tex()} = ${sum.tex()}$.`],
      bad: 0, claimed: sum,
      why: `Outcomes where both happen were counted twice. Subtract $P(A)\\,P(B) = ${a.mul(b).tex()}$.`,
    });
  },

  "p.complement": (p, rng) => {
    if (p.form !== "dice" || p.n >= p.sides) return null;
    const one = fr(1, p.sides), claimed = fr(p.n, p.sides);
    return proof(rng, {
      steps: [`One try hits with probability $${one.tex()}$.`, `Over ${p.n} tries the chances add up: $${p.n} \\times ${one.tex()} = ${claimed.tex()}$.`],
      bad: 1, claimed,
      why: `Adding counts the cases with two or more hits more than once. Use the complement: $1 - \\left(${fr(p.sides - 1, p.sides).tex()}\\right)^{${p.n}}$.`,
    });
  },

  "p.draw": (p, rng) => {
    const n = p.r + p.b;
    if (p.form === "both") {
      const first = fr(p.r, n), claimed = first.mul(first);
      return proof(rng, {
        steps: [`First draw is the kind we want: $${first.tex()}$.`, `Second draw is the same: $${first.tex()}$.`, `Multiply: $${claimed.tex()}$.`],
        bad: 1, claimed,
        why: `Without replacement, one of that kind is already gone: the second draw is $\\frac{${p.r - 1}}{${n - 1}}$.`,
      });
    }
    if (p.form === "mixed") {
      const claimed = fr(p.r * p.b, n * (n - 1));
      return proof(rng, {
        intro: `${n} items: ${p.r} of one kind, ${p.b} of the other.`,
        steps: [`One of each: first kind, then the other.`, `$\\frac{${p.r}}{${n}} \\cdot \\frac{${p.b}}{${n - 1}} = ${claimed.tex()}$.`],
        bad: 0, claimed,
        why: `The other order (second kind first) also gives one of each, with the same chance. Double it.`,
      });
    }
    return null;
  },

  "p.cond": (p, rng) => {
    let B, AB, givenText, wantText;
    if (p.form === "die-facts") {
      B = [1, 2, 3, 4, 5, 6].filter((x) => dieFact(p.given, x));
      AB = B.filter((x) => dieFact(p.want, x));
      givenText = DIE_FACTS[p.given]; wantText = DIE_FACTS[p.want];
    } else if (p.form === "die") {
      B = [1, 2, 3, 4, 5, 6].filter((x) => (p.parity === "even" ? x % 2 === 0 : x % 2 === 1));
      AB = B.filter((x) => x > p.k);
      givenText = p.parity; wantText = `> ${p.k}`;
    } else return null;
    if (!AB.length || B.length === 6) return null;
    const claimed = fr(AB.length, 6);
    return proof(rng, {
      steps: [`Given ${givenText}: {${B.join(", ")}}.`, `Of those, {${AB.join(", ")}} ${AB.length === 1 ? "is" : "are"} ${wantText}.`, `A die has 6 faces: $P = \\frac{${AB.length}}{6}${claimed.d === 6n ? "" : ` = ${claimed.tex()}`}$.`],
      bad: 2, claimed,
      why: `Once you know the result is ${givenText}, only those ${B.length} faces are possible. Divide by ${B.length}, not 6.`,
    });
  },

  "p.coins": (p, rng) => {
    if (p.atLeast || nCr(p.n, p.k) === 1n) return null;
    const total = 2 ** p.n, claimed = fr(1, total);
    return proof(rng, {
      steps: [`Total: $2^{${p.n}} = ${total}$ equally likely outcomes.`, `Exactly ${p.k} is one outcome.`, `$P = \\frac{1}{${total}}$.`],
      bad: 1, claimed,
      why: `The ${p.k} can be any ${p.k} of the ${p.n} positions: $\\binom{${p.n}}{${p.k}} = ${nCr(p.n, p.k)}$ outcomes.`,
    });
  },

  "b.log": (p, rng) => {
    const e = Math.floor(Math.log2(p.n) + 1e-9);
    if (p.form === "bits") {
      return proof(rng, {
        steps: [`$2^{${e}} = ${2 ** e} \\le ${p.n} < ${2 ** (e + 1)} = 2^{${e + 1}}$.`, `So ${p.n} needs ${e} bits.`],
        bad: 1, claimed: e,
        why: `${e} bits only reach $2^{${e}} - 1 = ${2 ** e - 1}$. The $2^{${e}}$ place is bit number ${e + 1}, so it takes ${e + 1}.`,
      });
    }
    if (p.form === "bsearch") {
      return proof(rng, {
        steps: [`Each comparison halves the remaining range.`, `Halving ${p.n} down to one item takes $\\lfloor \\log_2 ${p.n} \\rfloor = ${e}$ halvings.`, `So the worst case is ${e} comparisons.`],
        bad: 2, claimed: e,
        why: `When one item is left, you still compare against it. That's one more: $${e} + 1$.`,
      });
    }
    return null;
  },

  "la.det": (p, rng) => {
    if (p.M.length !== 2) return null;
    const [[a, b], [c, d]] = p.M;
    if (b * c === 0) return null;
    return proof(rng, {
      intro: `Label the entries: $a = ${a}$, $b = ${b}$, $c = ${c}$, $d = ${d}$.`,
      steps: [`$\\det = ad + bc = ${pn(a)}\\cdot${pn(d)} + ${pn(b)}\\cdot${pn(c)}$.`, `$= ${a * d + b * c}$.`],
      bad: 0, claimed: a * d + b * c,
      why: `The determinant subtracts the other diagonal: $ad - bc$.`,
    });
  },

  "la.matvec": (p, rng) => {
    const col = p.A.map((row) => row[p.i]);
    const claimed = col.reduce((s, v, j) => s + v * p.x[j], 0);
    const right = p.A[p.i].reduce((s, v, j) => s + v * p.x[j], 0);
    if (claimed === right) return null;
    return proof(rng, {
      intro: `$Ax$ has one entry per row of $A$.`,
      steps: [`Entry ${p.i + 1} uses column ${p.i + 1} of $A$: $(${col.join(", ")})$.`, `Dot it with $x$: $${col.map((v, j) => `${pn(v)}\\cdot${pn(p.x[j])}`).join(" + ")} = ${claimed}$.`],
      bad: 0, claimed,
      why: `Entry ${p.i + 1} of $Ax$ is row ${p.i + 1} of $A$ dotted with $x$.`,
    });
  },

  "n.mod": (p, rng) => {
    if (p.form === "plain" && p.a < 0) {
      const q = Math.trunc(p.a / p.m), r = p.a - q * p.m;
      if (r === 0) return null;
      return proof(rng, {
        steps: [`$${p.a} / ${p.m} = ${+(p.a / p.m).toFixed(3)}$, which rounds toward zero to $${q}$.`, `Remainder: $${p.a} - (${q})(${p.m}) = ${r}$.`],
        bad: 0, claimed: r,
        why: `Python rounds the quotient down, toward $-\\infty$: $${p.a} = ${q - 1} \\cdot ${p.m} + ${r + p.m}$, so the remainder lands in 0 to ${p.m - 1}.`,
      });
    }
    if (p.form === "op") {
      const ra = p.a % p.m, rb = p.b % p.m, v = p.op === "add" ? ra + rb : ra * rb;
      if (v < p.m) return null;
      const sym = p.op === "add" ? "+" : "\\cdot";
      return proof(rng, {
        steps: [`$${p.a} \\equiv ${ra}$ and $${p.b} \\equiv ${rb} \\pmod{${p.m}}$.`, `$${ra} ${sym} ${rb} = ${v}$, so the answer is ${v}.`],
        bad: 1, claimed: v,
        why: `${v} is still ${p.m} or more. Reduce once more: $${v} \\bmod ${p.m} = ${v % p.m}$.`,
      });
    }
    return null;
  },

  "n.gcd": (p, rng) => {
    if (p.form !== "lcm") return null;
    const g = gcd(p.a, p.b);
    if (g === 1) return null;
    return proof(rng, {
      steps: [`$${p.a} \\cdot ${p.b} = ${p.a * p.b}$ is a multiple of both.`, `So the lcm is $${p.a * p.b}$.`],
      bad: 1, claimed: p.a * p.b,
      why: `The product is a common multiple, but not the least when the numbers share a factor. Divide by $\\gcd = ${g}$.`,
    });
  },

  "g.count": (p, rng) => {
    if (p.form === "complete") {
      return proof(rng, {
        steps: [`Each of the ${p.n} vertices connects to the ${p.n - 1} others.`, `So there are $${p.n} \\cdot ${p.n - 1} = ${p.n * (p.n - 1)}$ edges.`],
        bad: 1, claimed: p.n * (p.n - 1),
        why: `Each edge was counted from both of its ends. Halve it.`,
      });
    }
    if (p.form === "degrees") {
      const s = p.degs.reduce((a, b) => a + b, 0);
      return proof(rng, {
        steps: [`Add the degrees: $${p.degs.join(" + ")} = ${s}$.`, `Each degree is one edge, so there are ${s} edges.`],
        bad: 1, claimed: s,
        why: `Each edge has two ends, so it adds 2 to the degree total. Halve it.`,
      });
    }
    if (p.form === "tree") {
      return proof(rng, {
        steps: [`Build the tree one vertex at a time.`, `Each vertex brings one edge, so ${p.n} edges.`],
        bad: 1, claimed: p.n,
        why: `The first vertex starts alone and brings no edge. Only the other ${p.n - 1} do.`,
      });
    }
    if (p.form === "bipartite") {
      if (p.a + p.b === p.a * p.b) return null;
      return proof(rng, {
        intro: `There are ${p.a} vertices on the left and ${p.b} on the right.`,
        steps: [`One edge per vertex: $${p.a} + ${p.b} = ${p.a + p.b}$.`],
        bad: 0, claimed: p.a + p.b,
        why: `Each left vertex joins every right vertex: $${p.a} \\cdot ${p.b}$.`,
      });
    }
    return null;
  },

  "d.gd": (p, rng) => {
    if (p.steps !== 1) return null;
    let c;
    if (p.js === "w**2") c = 0;
    else {
      const m = p.js.match(/^\(w - (-?\d+)\)\*\*2$/);
      if (!m) return null;
      c = Number(m[1]);
    }
    const eta = fr(p.lr[0], p.lr[1]), g = F(2 * (p.w0 - c));
    if (g.eq(F(0))) return null;
    const claimed = F(p.w0).add(eta.mul(g));
    return proof(rng, {
      steps: [`$f'(w) = ${c === 0 ? "2w" : `2(w ${c > 0 ? `- ${c}` : `+ ${-c}`})`}$, so $f'(${p.w0}) = ${t(g)}$.`, `Step along the gradient: $w \\leftarrow ${p.w0} + ${dec(eta)} \\cdot ${pn(Number(g.n))}$.`, `$w = ${dec(claimed)}$.`],
      bad: 1, claimed,
      why: `The gradient points uphill. Descent steps against it: $w - \\eta f'(w)$.`,
    });
  },

  "st.mean": (p, rng) => {
    if (p.form === "shift") {
      const ch = p.to - p.from;
      return proof(rng, {
        steps: [`The ${p.from} became ${p.to}, a change of $${ch}$.`, `So the mean goes up by ${ch}.`],
        bad: 1, claimed: ch,
        why: `The sum rises by ${ch}, but the mean spreads it over all ${p.data.length} values: $\\frac{${ch}}{${p.data.length}}$.`,
      });
    }
    if (p.form === "median") {
      const d = p.data, n = d.length;
      const claimed = n % 2 ? F(d[(n - 1) / 2]) : fr(d[n / 2 - 1] + d[n / 2], 2);
      const s = d.slice().sort((x, y) => x - y);
      const right = n % 2 ? F(s[(n - 1) / 2]) : fr(s[n / 2 - 1] + s[n / 2], 2);
      if (claimed.eq(right)) return null;
      return proof(rng, {
        intro: `There are ${n} values.`,
        steps: [n % 2 ? `The middle value is the ${(n + 1) / 2}th: ${d[(n - 1) / 2]}.` : `The middle two are ${d[n / 2 - 1]} and ${d[n / 2]}.`, n % 2 ? `So the median is ${d[(n - 1) / 2]}.` : `Average them: $\\frac{${d[n / 2 - 1]} + ${d[n / 2]}}{2} = ${claimed.tex()}$.`],
        bad: 0, claimed,
        why: `The median is the middle after sorting: ${s.join(", ")}.`,
      });
    }
    return null;
  },

  "st.bayes": (p, rng) => {
    if (p.form === "counts") {
      const claimed = fr(p.tp, p.A);
      if (p.fp === 0 || claimed.eq(fr(p.tp, p.tp + p.fp))) return null;
      return proof(rng, {
        steps: [`${p.tp} of the ${p.A} real cases are flagged.`, `So a flagged one is real with probability $\\frac{${p.tp}}{${p.A}}$.`],
        bad: 1, claimed,
        why: `That's P(flagged | real), the other way round. Among everyone flagged, ${p.tp} are real and ${p.fp} are false alarms: $\\frac{${p.tp}}{${p.tp + p.fp}}$.`,
      });
    }
    if (p.form === "rates" && !p.negative && p.fpr > 0) {
      const claimed = fr(p.sens, 100);
      const real = p.prev * p.sens, fake = (100 - p.prev) * p.fpr;
      if (claimed.eq(fr(real, real + fake))) return null;
      return proof(rng, {
        steps: [`The test catches ${p.sens}% of real cases.`, `So a flagged one is real ${p.sens}% of the time.`],
        bad: 1, claimed,
        why: `That's P(flagged | real), not P(real | flagged). Only ${p.prev}% are real, so the ${p.fpr}% false alarms from the large rest pile up. Count both groups out of 10,000.`,
      });
    }
    return null;
  },

  "st.z": (p, rng) => {
    if (p.form !== "z" || p.sigma === 1) return null;
    const v = p.sigma * p.sigma, claimed = fr(p.x - p.mu, v);
    return proof(rng, {
      steps: [`$x - \\mu = ${p.x} - ${p.mu} = ${p.x - p.mu}$.`, `Divide by the variance $\\sigma^2 = ${v}$: $z = \\frac{${p.x - p.mu}}{${v}}${claimed.d === BigInt(v) ? "" : ` = ${claimed.tex()}`}$.`],
      bad: 1, claimed,
      why: `A z-score counts standard deviations. Divide by $\\sigma = ${p.sigma}$, not $\\sigma^2$.`,
    });
  },

  "r.closed": (p, rng) => {
    if (p.form === "arith") {
      const claimed = p.a0 + p.d * (p.N - 1);
      return proof(rng, {
        steps: [`Each step adds ${p.d}.`, `From $a_0$ to $a_{${p.N}}$ there are ${p.N - 1} steps.`, `$a_{${p.N}} = ${p.a0} + ${p.d} \\cdot ${p.N - 1} = ${claimed}$.`],
        bad: 1, claimed,
        why: `$a_0 \\to a_1$ is one step, so $a_0 \\to a_{${p.N}}$ is ${p.N} steps: $a_n = ${p.a0} + ${p.d}n$.`,
      });
    }
    if (p.form === "hanoi") {
      return proof(rng, {
        steps: [`Each step doubles, so $T(n) = 2^n$.`, `$T(${p.N}) = 2^{${p.N}} = ${2 ** p.N}$.`],
        bad: 0, claimed: 2 ** p.N,
        why: `The $+1$ matters. Unroll: $T(0) = 0$, $T(1) = 1$, $T(2) = 3$, $T(3) = 7$, so $T(n) = 2^n - 1$.`,
      });
    }
    return null;
  },

  "r.calls": (p, rng) => {
    if (p.form === "fib") {
      const C = [1, 1];
      for (let i = 2; i <= p.N; i++) C.push(C[i - 1] + C[i - 2]);
      return proof(rng, {
        steps: [`Let $C(n)$ count the calls made by fib(n). $C(0) = C(1) = 1$.`, `fib(n) calls fib(n−1) and fib(n−2), so $C(n) = C(n-1) + C(n-2)$.`, `$C(2), C(3), \\ldots = ${C.slice(2).join(", ")}$.`],
        bad: 1, claimed: C[p.N],
        why: `Each call counts itself too: $C(n) = 1 + C(n-1) + C(n-2)$.`,
      });
    }
    if (p.form === "double") {
      return proof(rng, {
        steps: [`Each call makes 2 more.`, `At the bottom level there are $2^{${p.N}} = ${2 ** p.N}$ calls.`, `So there are ${2 ** p.N} calls in total.`],
        bad: 2, claimed: 2 ** p.N,
        why: `Every level counts, not just the last: $1 + 2 + \\cdots + 2^{${p.N}} = 2^{${p.N + 1}} - 1$.`,
      });
    }
    return null;
  },

  "rf.funcs": (p, rng) => {
    if (p.form !== "all" || p.a ** p.b === p.b ** p.a) return null;
    return proof(rng, {
      intro: `The domain has ${p.a} elements and the codomain ${p.b}.`,
      steps: [`Each of the ${p.b} outputs picks one of the ${p.a} inputs: $${p.a}^{${p.b}} = ${p.a ** p.b}$.`],
      bad: 0, claimed: p.a ** p.b,
      why: `A function gives each input one output. So each of the ${p.a} inputs picks from ${p.b}: $${p.b}^{${p.a}}$.`,
    });
  },

  "rf.compose": (p, rng) => {
    if (p.form === "compose") {
      const f = (v) => p.a * v + p.b, g = (v) => v * v - p.k;
      const name = p.gf ? "g \\circ f" : "f \\circ g";
      const firstName = p.gf ? "g" : "f", secondName = p.gf ? "f" : "g";
      const inner = p.gf ? g(p.x) : f(p.x), claimed = p.gf ? f(inner) : g(inner);
      if (claimed === (p.gf ? g(f(p.x)) : f(g(p.x)))) return null;
      return proof(rng, {
        steps: [`$${name}$ reads left to right: apply $${firstName}$ first.`, `$${firstName}(${p.x}) = ${inner}$.`, `Then $${secondName}(${inner}) = ${claimed}$.`],
        bad: 0, claimed,
        why: `$(${name})(x)$ means $${p.gf ? "g(f(x))" : "f(g(x))"}$: the function nearest $x$ goes first, $${secondName}$.`,
      });
    }
    if (p.form === "inv") {
      const fy = p.a * p.y + p.b;
      if (fy === 0 || fr(1, fy).eq(fr(p.y - p.b, p.a))) return null;
      return proof(rng, {
        steps: [`$f^{-1}(${p.y})$ means $\\frac{1}{f(${p.y})}$.`, `$f(${p.y}) = ${p.a} \\cdot ${pn(p.y)} ${p.b >= 0 ? `+ ${p.b}` : `- ${-p.b}`} = ${fy}$.`, `So $f^{-1}(${p.y}) = ${fr(1, fy).tex()}$.`],
        bad: 0, claimed: fr(1, fy),
        why: `$f^{-1}$ is the inverse function: the $x$ with $f(x) = ${p.y}$. It is not $\\frac{1}{f}$.`,
      });
    }
    return null;
  },

  "rf.pigeon": (p, rng) => {
    if (p.form === "force") {
      const w = p.k * (p.r - 1);
      return proof(rng, {
        steps: [`Worst case: ${p.r - 1} of each of the ${p.k} kinds, $${p.k} \\times ${p.r - 1} = ${w}$.`, `So ${w} is enough to be sure.`],
        bad: 1, claimed: w,
        why: `${w} can still be the worst case, with no ${p.r} alike. It takes one more: ${w + 1}.`,
      });
    }
    if (p.form === "load") {
      if (p.n % p.k === 0) return null;
      const fl = Math.floor(p.n / p.k);
      return proof(rng, {
        steps: [`$${p.n} / ${p.k} = ${+(p.n / p.k).toFixed(3)}$ keys per bucket on average.`, `Round down: some bucket holds at least ${fl}.`],
        bad: 1, claimed: fl,
        why: `If every bucket held ${fl} or fewer, only $${p.k} \\times ${fl} = ${p.k * fl}$ keys would fit. Round up: ${fl + 1}.`,
      });
    }
    return null;
  },
};

export const hasFlaw = (skillId) => !!FLAWS[skillId];
