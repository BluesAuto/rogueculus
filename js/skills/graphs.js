// Graphs: dots (vertices) joined by lines (edges). Maps, social networks,
// package dependencies and neural nets are all graphs. Most problems here come
// with a drawing in `graph`, which the UI renders as an SVG.

import { F } from "../frac.js";

const LETTERS = "ABCDEFGH";
const range = (n) => Array.from({ length: n }, (_, i) => i);
const ekey = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
const L = (v) => LETTERS[v];

// A connected graph whose drawing stays readable. Vertices sit on a circle in
// a shuffled order (`slot`), and edges prefer vertices that sit close together,
// so few lines cross. Edges are [a, b] or [a, b, weight]; directed edges point a -> b.
export function makeGraph(rng, n, extra, { weighted = false, directed = false } = {}) {
  const slot = rng.shuffle(range(n));
  const near = (a, b) => { const d = Math.abs(slot[a] - slot[b]); return Math.min(d, n - d); };
  const seen = new Set();
  const edges = [];
  const add = (a, b) => {
    seen.add(ekey(a, b));
    if (directed) edges.push(rng.next() < 0.5 ? [a, b] : [b, a]);
    else edges.push(a < b ? [a, b] : [b, a]);
  };
  const order = rng.shuffle(range(n));
  for (let i = 1; i < n; i++) {
    const v = order[i];
    add(rng.weighted(order.slice(0, i).map((u) => ({ item: u, weight: 1 / near(u, v) ** 2 }))), v);
  }
  const cands = [];
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (!seen.has(ekey(a, b))) cands.push({ item: [a, b], weight: 1 / near(a, b) ** 2 });
  for (let k = 0; k < extra && cands.length; k++) {
    const e = rng.weighted(cands);
    cands.splice(cands.findIndex((c) => c.item === e), 1);
    add(e[0], e[1]);
  }
  if (weighted) for (const e of edges) e.push(rng.int(1, 9));
  edges.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  return { n, slot, edges, directed, labels: range(n).map(L) };
}

function neighbors(g) {
  const nb = range(g.n).map(() => []);
  for (const [a, b] of g.edges) { nb[a].push(b); if (!g.directed) nb[b].push(a); }
  for (const list of nb) list.sort((x, y) => x - y);
  return nb;
}

const degrees = (g) => neighbors(g).map((l) => l.length);

function bfsFrom(g, s) {
  const nb = neighbors(g);
  const dist = range(g.n).map(() => Infinity), prev = range(g.n).map(() => -1), order = [s];
  dist[s] = 0;
  for (let i = 0; i < order.length; i++) {
    const u = order[i];
    for (const w of nb[u]) if (dist[w] === Infinity) { dist[w] = dist[u] + 1; prev[w] = u; order.push(w); }
  }
  return { dist, prev, order };
}

function dfsFrom(g, s) {
  const nb = neighbors(g), seen = new Set(), order = [];
  const go = (u) => { seen.add(u); order.push(u); for (const w of nb[u]) if (!seen.has(w)) go(w); };
  go(s);
  return order;
}

// Every order BFS (or DFS) could produce from s, over all tie-break choices.
// Used to make sure wrong options really are wrong.
function allOrders(g, s, algo) {
  const nb = neighbors(g), out = new Set();
  const perms = (arr) => (arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p])));
  if (algo === "bfs") {
    const rec = (order, head, seen) => {
      if (head === order.length) { if (order.length === g.n) out.add(order.join("")); return; }
      const fresh = nb[order[head]].filter((w) => !seen.has(w));
      for (const p of perms(fresh)) rec([...order, ...p], head + 1, new Set([...seen, ...p]));
    };
    rec([s], 0, new Set([s]));
  } else {
    const rec = (order, stack, seen) => {
      if (order.length === g.n) { out.add(order.join("")); return; }
      if (!stack.length) return;
      const top = stack[stack.length - 1];
      const fresh = nb[top].filter((w) => !seen.has(w));
      if (!fresh.length) { rec(order, stack.slice(0, -1), seen); return; }
      for (const w of fresh) rec([...order, w], [...stack, w], new Set([...seen, w]));
    };
    rec([s], [s], new Set([s]));
  }
  return out;
}

function dijkstra(g, s) {
  const nb = range(g.n).map(() => []);
  for (const [a, b, w] of g.edges) { nb[a].push([b, w]); nb[b].push([a, w]); }
  const dist = range(g.n).map(() => Infinity), prev = range(g.n).map(() => -1), done = new Set();
  dist[s] = 0;
  while (done.size < g.n) {
    let u = -1;
    for (let v = 0; v < g.n; v++) if (!done.has(v) && (u < 0 || dist[v] < dist[u])) u = v;
    done.add(u);
    for (const [w, c] of nb[u]) if (dist[u] + c < dist[w]) { dist[w] = dist[u] + c; prev[w] = u; }
  }
  return { dist, prev };
}

const pathTo = (prev, t) => { const p = []; for (let v = t; v >= 0; v = prev[v]) p.unshift(L(v)); return p; };
const seqText = (order) => order.map(L).join(" ");

export const graphSkills = [
  {
    id: "g.count",
    topic: "graphs",
    name: "Counting edges",
    kind: "numeric",
    primer: {
      title: "Counting edges",
      problem: "6 people each shake hands with every other person once. How many handshakes?",
      steps: [
        "Draw each person as a vertex and each handshake as an edge. Everyone joined to everyone is the complete graph $K_6$.",
        "One edge per pair: $\\binom{6}{2} = \\frac{6 \\cdot 5}{2} = 15$.",
        "Two facts to keep: the degrees add up to twice the number of edges (each edge has two ends), and a tree on $n$ vertices has exactly $n - 1$ edges.",
      ],
      answer: "15",
    },
    gen(rng, tier) {
      if (tier === 1) {
        if (rng.next() < 0.5) {
          const n = rng.int(4, 10), e = (n * (n - 1)) / 2;
          return {
            prompt: `${n} people each shake hands with every other person once. How many handshakes?`,
            answer: F(e), params: { form: "complete", n },
            solution: [`That's the complete graph $K_{${n}}$: one edge per pair of people.`, `$\\binom{${n}}{2} = \\frac{${n} \\cdot ${n - 1}}{2} = ${e}$.`],
          };
        }
        const n = rng.int(5, 30);
        return {
          prompt: `A tree (connected, no cycles) has ${n} vertices. How many edges does it have?`,
          answer: F(n - 1), params: { form: "tree", n },
          solution: ["Grow the tree one vertex at a time: each new vertex brings exactly one edge.", `$${n} - 1 = ${n - 1}$ edges.`],
        };
      }
      if (tier === 2) {
        if (rng.next() < 0.5) {
          const g = makeGraph(rng, rng.int(5, 7), rng.int(1, 4));
          const degs = degrees(g).sort((x, y) => y - x), sum = degs.reduce((s, d) => s + d, 0);
          return {
            prompt: `A graph's vertices have degrees ${degs.join(", ")}. How many edges does it have?`,
            answer: F(sum / 2), params: { form: "degrees", degs },
            solution: ["Each edge has two ends, so it adds 2 to the total degree.", `$(${degs.join(" + ")}) / 2 = ${sum} / 2 = ${sum / 2}$.`],
          };
        }
        const n = rng.int(4, 12);
        return {
          prompt: `A directed graph has ${n} vertices. Each ordered pair of different vertices can have one arrow (A→B and B→A count separately). What is the most arrows it can have?`,
          answer: F(n * (n - 1)), params: { form: "directed", n },
          solution: [`Each arrow picks a start (${n} ways) and a different end (${n - 1} ways).`, `$${n} \\cdot ${n - 1} = ${n * (n - 1)}$.`],
        };
      }
      if (rng.next() < 0.4) {
        const a = rng.int(2, 8), b = rng.int(2, 8);
        return {
          prompt: `The complete bipartite graph $K_{${a},${b}}$ joins each of ${a} left vertices to each of ${b} right vertices. How many edges?`,
          answer: F(a * b), params: { form: "bipartite", a, b },
          solution: ["Every left vertex connects to every right vertex, and nothing else.", `$${a} \\cdot ${b} = ${a * b}$.`],
        };
      }
      const n = rng.int(5, 7), g = makeGraph(rng, n, rng.int(2, 4)), e = g.edges.length;
      return {
        prompt: "How many edges must you remove to leave a spanning tree (still connected, no cycles)?",
        graph: g, answer: F(e - (n - 1)), params: { form: "cycles", g },
        solution: [`A spanning tree on ${n} vertices keeps exactly ${n - 1} edges.`, `The graph has ${e}, so remove $${e} - ${n - 1} = ${e - n + 1}$.`],
      };
    },
  },

  {
    id: "g.degree",
    topic: "graphs",
    name: "Degrees",
    kind: "numeric",
    primer: {
      title: "Degrees",
      problem: "In a graph with edges A–B, A–C, A–D and C–D, what is the degree of A?",
      steps: [
        "The degree of a vertex is the number of edges touching it.",
        "A touches A–B, A–C and A–D, so its degree is 3.",
        "In a directed graph, in-degree counts arrows coming in and out-degree counts arrows going out. The number of odd-degree vertices is always even.",
      ],
      answer: "3",
    },
    gen(rng, tier) {
      if (tier === 3) {
        const g = makeGraph(rng, rng.int(5, 6), rng.int(2, 4), { directed: true });
        const v = rng.int(0, g.n - 1), form = rng.pick(["in", "out"]);
        const hits = g.edges.filter(([a, b]) => (form === "in" ? b : a) === v);
        return {
          prompt: form === "in" ? `How many arrows point into ${L(v)} (its in-degree)?` : `How many arrows leave ${L(v)} (its out-degree)?`,
          graph: g, answer: F(hits.length), params: { form, g, v },
          solution: [hits.length ? `Arrows ${form === "in" ? "into" : "out of"} ${L(v)}: ${hits.map(([a, b]) => `${L(a)}→${L(b)}`).join(", ")}.` : `No arrow ${form === "in" ? "points into" : "leaves"} ${L(v)}.`, `So ${hits.length}.`],
        };
      }
      if (tier === 2) {
        const g = makeGraph(rng, 6, rng.int(2, 4)), d = degrees(g), odd = d.filter((x) => x % 2 === 1).length;
        return {
          prompt: "How many vertices have odd degree?",
          graph: g, answer: F(odd), params: { form: "odd", g },
          solution: [`Degrees: ${d.map((x, i) => `${L(i)} ${x}`).join(", ")}.`, `Odd ones: ${odd}. (Always even, since the degrees add up to twice the edge count.)`],
        };
      }
      const g = makeGraph(rng, 5, rng.int(1, 3)), v = rng.int(0, 4), nb = neighbors(g)[v];
      return {
        prompt: `What is the degree of vertex ${L(v)}?`,
        graph: g, answer: F(nb.length), params: { form: "deg", g, v },
        solution: [`${L(v)} is joined to ${nb.map(L).join(", ")}.`, `Degree ${nb.length}.`],
      };
    },
  },

  {
    id: "g.path",
    topic: "graphs",
    name: "Shortest paths",
    kind: "numeric",
    primer: {
      title: "Shortest paths",
      problem: "Edges A–B, B–C, C–D and A–C. What is the fewest number of edges on a path from A to D?",
      steps: [
        "Breadth-first search (BFS) explores in rings: distance 0 is A, distance 1 is A's neighbors (B, C), distance 2 is their new neighbors (D).",
        "D shows up in ring 2, so the answer is 2 (A → C → D).",
        "With edge lengths, use Dijkstra's idea: always settle the closest unsettled vertex next. The path with the fewest edges isn't always the shortest.",
      ],
      answer: "2",
    },
    gen(rng, tier) {
      const weighted = tier === 3;
      const g = makeGraph(rng, tier === 1 ? 5 : tier === 2 ? 7 : 6, tier === 1 ? rng.int(0, 2) : rng.int(2, 4), { weighted });
      const s = 0;
      if (weighted) {
        const { dist, prev } = dijkstra(g, s);
        const t = rng.pick(range(g.n).filter((v) => v !== s && pathTo(prev, v).length >= 3)) ?? rng.int(1, g.n - 1);
        const path = pathTo(prev, t);
        return {
          prompt: `Each edge is labeled with its length. What is the length of the shortest path from ${L(s)} to ${L(t)}?`,
          graph: g, answer: F(dist[t]), params: { form: "weighted", g, s, t },
          solution: [`Settle vertices closest-first from ${L(s)} (Dijkstra).`, `Best route: $${path.join(" \\to ")}$, total ${dist[t]}.`],
        };
      }
      const { dist, prev } = bfsFrom(g, s);
      const far = range(g.n).filter((v) => dist[v] >= 2);
      const t = far.length ? rng.pick(far) : rng.int(1, g.n - 1);
      return {
        prompt: `What is the fewest number of edges on a path from ${L(s)} to ${L(t)}?`,
        graph: g, answer: F(dist[t]), params: { form: "hops", g, s, t },
        solution: [`BFS rings from ${L(s)}: ${[...new Set(dist)].sort((a, b) => a - b).map((d) => `${d}: ${range(g.n).filter((v) => dist[v] === d).map(L).join(" ")}`).join(" · ")}.`, `${L(t)} is in ring ${dist[t]}, e.g. $${pathTo(prev, t).join(" \\to ")}$.`],
      };
    },
  },

  {
    id: "g.bfs",
    topic: "graphs",
    name: "BFS and DFS order",
    kind: "choice",
    primer: {
      title: "BFS and DFS order",
      problem: "Edges A–B, A–C, B–D, C–E. Starting at A, visiting neighbors alphabetically: what order does BFS visit? DFS?",
      steps: [
        "BFS uses a queue: visit A, line up its neighbors (B, C), then take them first-in first-out, lining up their new neighbors behind. BFS: A B C D E.",
        "DFS goes deep first: from A go to B, then B's unvisited neighbor D. Dead end, so back up to A and try C, then E. DFS: A B D C E.",
        "Rule of thumb: BFS finishes each distance ring before the next. DFS follows one path as far as it can before backing up.",
      ],
      answer: "BFS: A B C D E. DFS: A B D C E.",
    },
    gen(rng, tier) {
      const algo = tier === 3 && rng.next() < 0.6 ? "dfs" : "bfs";
      const n = tier === 1 ? 5 : tier === 2 ? 6 : rng.int(6, 7);
      const key = (o) => o.join("");
      let g, right, wrong;
      // A star-shaped graph makes almost every order valid, so keep drawing
      // graphs until there are at least three clearly wrong orders to offer.
      do {
        g = makeGraph(rng, n, tier === 1 ? 0 : rng.int(1, 3));
        right = algo === "bfs" ? bfsFrom(g, 0).order : dfsFrom(g, 0);
        const other = algo === "bfs" ? dfsFrom(g, 0) : bfsFrom(g, 0).order;
        const valid = allOrders(g, 0, algo);
        wrong = [];
        const offer = (o) => { if (!valid.has(key(o)) && !wrong.some((w) => key(w) === key(o))) wrong.push(o); };
        offer(other);
        const swaps = range(n - 2).map((i) => { const o = right.slice(); [o[i + 1], o[i + 2]] = [o[i + 2], o[i + 1]]; return o; });
        for (const o of rng.shuffle(swaps)) offer(o);
        for (let k = 0; k < 40 && wrong.length < 3; k++) offer([0, ...rng.shuffle(range(n).slice(1))]);
      } while (wrong.length < 3);
      const options = rng.shuffle([right, ...rng.shuffle(wrong).slice(0, 3)]).map(seqText);
      const name = algo === "bfs" ? "BFS (breadth-first)" : "DFS (depth-first)";
      return {
        prompt: `Start at A and run ${name}, visiting neighbors in alphabetical order. In what order are the vertices visited?`,
        graph: g, choices: options, correct: options.indexOf(seqText(right)), choiceStyle: "seq",
        params: { g, algo, start: 0, options },
        solution: algo === "bfs"
          ? ["BFS takes vertices first-in first-out, finishing each distance ring before the next.", `Order: ${seqText(right)}.`]
          : ["DFS goes to the first unvisited neighbor, as deep as it can, and backs up only at a dead end.", `Order: ${seqText(right)}.`],
      };
    },
  },

  {
    id: "g.adj",
    topic: "graphs",
    name: "Adjacency matrices",
    kind: "numeric",
    primer: {
      title: "Adjacency matrices",
      problem: "For $A = \\begin{bmatrix} 0 & 1 & 1 \\\\ 1 & 0 & 0 \\\\ 1 & 0 & 0 \\end{bmatrix}$, how many walks of length 2 go from vertex 2 to vertex 3?",
      steps: [
        "Entry $A_{ij} = 1$ means vertices $i$ and $j$ share an edge. An undirected graph's matrix is symmetric, so the 1s count each edge twice.",
        "A walk of length 2 from 2 to 3 goes $2 \\to k \\to 3$. Count the $k$ with $A_{2k} = A_{k3} = 1$: only $k = 1$.",
        "That count is exactly the entry $(A^2)_{23}$: row 2 dotted with column 3. Powers of $A$ count walks. Answer: 1.",
      ],
      answer: "1",
    },
    gen(rng, tier) {
      const n = tier === 2 ? 5 : 4;
      const g = makeGraph(rng, n, rng.int(1, tier === 1 ? 2 : 3));
      const M = range(n).map(() => range(n).map(() => 0));
      for (const [a, b] of g.edges) { M[a][b] = 1; M[b][a] = 1; }
      const tex = `A = \\begin{bmatrix} ${M.map((r) => r.join(" & ")).join(" \\\\ ")} \\end{bmatrix}`;
      const lead = `$${tex}$ is the adjacency matrix of an undirected graph on vertices 1–${n}.`;
      if (tier === 1) {
        const ones = M.flat().filter((x) => x).length;
        return {
          prompt: `${lead} How many edges does the graph have?`,
          answer: F(ones / 2), params: { form: "edges", M },
          solution: [`The matrix has ${ones} ones.`, `Each edge appears twice ($A_{ij}$ and $A_{ji}$): $${ones} / 2 = ${ones / 2}$.`],
        };
      }
      const [i, j] = tier === 2 ? rng.shuffle(range(n)).slice(0, 2) : [rng.int(0, n - 1), rng.int(0, n - 1)];
      if (tier === 2) {
        const common = range(n).filter((k) => M[i][k] && M[j][k]);
        return {
          prompt: `${lead} How many vertices are neighbors of both ${i + 1} and ${j + 1}?`,
          answer: F(common.length), params: { form: "common", M, i, j },
          solution: [`Compare row ${i + 1} and row ${j + 1}: count the columns where both have a 1.`, common.length ? `Columns ${common.map((k) => k + 1).join(", ")}: ${common.length}. (That's $(A^2)_{${i + 1}${j + 1}}$.)` : "No column has both, so 0."],
        };
      }
      const len = rng.next() < 0.5 ? 2 : 3;
      let P = M;
      const mul = (X, Y) => X.map((r) => range(n).map((c) => r.reduce((s, x, k) => s + x * Y[k][c], 0)));
      for (let k = 1; k < len; k++) P = mul(P, M);
      return {
        prompt: `${lead} How many walks of length ${len} go from vertex ${i + 1} to vertex ${j + 1}? (A walk may repeat vertices and edges.)`,
        answer: F(P[i][j]), params: { form: "walks", M, i, j, len },
        solution: [`Walks of length ${len} are counted by $A^{${len}}$.`, `$(A^{${len}})_{${i + 1}${j + 1}} = ${P[i][j]}$.`],
      };
    },
  },
];
