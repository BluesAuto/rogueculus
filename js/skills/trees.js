// Trees: connected graphs with no cycles. Rooted trees are how programs keep
// data in order: binary search trees, heaps, file systems, parse trees.
// Problems with a picture carry it in `graph`, drawn top-down (see treeGraph).

import { F } from "../frac.js";
import { makeGraph } from "./graphs.js";

const LETTERS = "ABCDEFGH";
const range = (n) => Array.from({ length: n }, (_, i) => i);

// ---------- binary trees ----------
// A binary tree is { left, right }: arrays of child indexes (-1 for none),
// with the root at index 0.

// A random shape with n nodes and no node deeper than maxDepth.
function randomShape(rng, n, maxDepth) {
  const left = [], right = [];
  const build = (count, depth) => {
    if (count === 0) return -1;
    const id = left.length;
    left.push(-1); right.push(-1);
    const rest = count - 1, cap = 2 ** (maxDepth - depth) - 1;
    const k = rng.int(Math.max(0, rest - cap), Math.min(rest, cap));
    left[id] = build(k, depth + 1);
    right[id] = build(rest - k, depth + 1);
    return id;
  };
  build(n, 0);
  return { left, right };
}

// Lay a binary tree out top-down for graphSvg: depth picks the row and the
// in-order position picks the column, so a left child always sits to the
// left of its parent and nothing overlaps.
export function treeGraph(t, labels) {
  const n = t.left.length, depth = [], col = [];
  let k = 0;
  const walk = (v, d) => {
    if (v < 0) return;
    depth[v] = d;
    walk(t.left[v], d + 1);
    col[v] = k++;
    walk(t.right[v], d + 1);
  };
  walk(0, 0);
  const gap = n > 1 ? 248 / (n - 1) : 0;
  const pos = range(n).map((v) => [26 + col[v] * gap, 22 + depth[v] * 52]);
  const edges = [];
  for (let v = 0; v < n; v++) for (const c of [t.left[v], t.right[v]]) if (c >= 0) edges.push([v, c]);
  return { n, edges, labels, pos, h: 44 + Math.max(...depth) * 52, directed: false };
}

export function traverse(t, kind) {
  const out = [];
  const go = (v) => {
    if (v < 0) return;
    if (kind === "pre") out.push(v);
    go(t.left[v]);
    if (kind === "in") out.push(v);
    go(t.right[v]);
    if (kind === "post") out.push(v);
  };
  go(0);
  return out;
}

function levelOrder(t) {
  const order = [0];
  for (let i = 0; i < order.length; i++) for (const c of [t.left[order[i]], t.right[order[i]]]) if (c >= 0) order.push(c);
  return order;
}

// ---------- binary search trees ----------

export function bstOf(keys) {
  const left = keys.map(() => -1), right = keys.map(() => -1), parent = keys.map(() => -1);
  for (let i = 1; i < keys.length; i++) {
    let v = 0;
    for (;;) {
      const side = keys[i] < keys[v] ? left : right;
      if (side[v] < 0) { side[v] = i; parent[i] = v; break; }
      v = side[v];
    }
  }
  return { left, right, parent };
}

// The keys a search for x compares against, in order.
function searchPath(t, keys, x) {
  const path = [];
  for (let v = 0; v >= 0; v = x < keys[v] ? t.left[v] : t.right[v]) {
    path.push(keys[v]);
    if (keys[v] === x) break;
  }
  return path;
}

const heightOf = (t, v = 0) => (v < 0 ? -1 : 1 + Math.max(heightOf(t, t.left[v]), heightOf(t, t.right[v])));

// ---------- heaps ----------
// Min-heaps stored in an array from index 0, as Python's heapq does: the
// children of i sit at 2i + 1 and 2i + 2, its parent at ⌊(i − 1)/2⌋.

function siftDown(a, i) {
  let swaps = 0;
  for (;;) {
    const l = 2 * i + 1, r = l + 1;
    let m = i;
    if (l < a.length && a[l] < a[m]) m = l;
    if (r < a.length && a[r] < a[m]) m = r;
    if (m === i) return swaps;
    [a[i], a[m]] = [a[m], a[i]];
    i = m;
    swaps++;
  }
}

function siftUp(a, i) {
  let swaps = 0;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (a[p] <= a[i]) break;
    [a[p], a[i]] = [a[i], a[p]];
    i = p;
    swaps++;
  }
  return { swaps, at: i };
}

function randomHeap(rng, n) {
  const a = rng.shuffle(range(60).map((x) => x + 1)).slice(0, n);
  for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(a, i);
  return a;
}

export const heapShape = (n) => ({ left: range(n).map((i) => (2 * i + 1 < n ? 2 * i + 1 : -1)), right: range(n).map((i) => (2 * i + 2 < n ? 2 * i + 2 : -1)) });
const heapTex = (a) => `[${a.join(", ")}]`;

// ---------- spanning trees ----------

function kruskal(g) {
  const parent = range(g.n);
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const chosen = [], skipped = [];
  for (const e of g.edges.slice().sort((x, y) => x[2] - y[2])) {
    const a = find(e[0]), b = find(e[1]);
    if (a === b) { skipped.push(e); continue; }
    parent[a] = b;
    chosen.push(e);
  }
  return { chosen, skipped };
}

export const treeSkills = [
  {
    id: "t.size",
    topic: "trees",
    name: "Tree sizes",
    kind: "numeric",
    primer: {
      title: "Tree sizes",
      problem: "A perfect binary tree has height 3 (a root alone has height 0) and every level full. How many nodes does it have?",
      steps: [
        "Each level doubles: level $d$ holds $2^d$ nodes. Levels 0 to 3 hold 1, 2, 4 and 8.",
        "Add them: $1 + 2 + 4 + 8 = 15 = 2^4 - 1$. Height $h$ gives $2^{h+1} - 1$ nodes, and the bottom level holds $2^h$ leaves.",
        "Two more facts: in a full binary tree (every node has 0 or 2 children) there is one more leaf than internal nodes, and $n$ nodes need a height of at least $\\lfloor \\log_2 n \\rfloor$.",
      ],
      answer: "15",
    },
    gen(rng, tier) {
      const height = "(a root alone has height 0)";
      if (tier === 1) {
        const r = rng.next();
        if (r < 0.4) {
          const h = rng.int(1, 6);
          return {
            prompt: `A perfect binary tree has height ${h} ${height} and every level full. How many nodes does it have?`,
            answer: F(2 ** (h + 1) - 1), params: { form: "perfect", h },
            solution: [`Levels 0 to ${h} hold $1, 2, \\dots, 2^{${h}}$ nodes.`, `$2^{${h + 1}} - 1 = ${2 ** (h + 1) - 1}$.`],
          };
        }
        if (r < 0.65) {
          const h = rng.int(2, 7);
          return {
            prompt: `A binary tree has height ${h} ${height}. What is the largest number of leaves it can have?`,
            answer: F(2 ** h), params: { form: "leaves", h },
            solution: ["The most leaves come from filling the bottom level completely.", `Level ${h} holds $2^{${h}} = ${2 ** h}$ nodes.`],
          };
        }
        const i = rng.int(3, 25);
        return {
          prompt: `A full binary tree (every node has 0 or 2 children) has ${i} internal nodes. How many leaves does it have?`,
          answer: F(i + 1), params: { form: "fullLeaves", m: 2, i },
          solution: ["Start from a single leaf. Each time a leaf grows 2 children, internal nodes go up by 1 and leaves go up by 1.", `So leaves are always internal + 1: $${i} + 1 = ${i + 1}$.`],
        };
      }
      if (tier === 2) {
        const r = rng.next();
        if (r < 0.35) {
          const h = rng.int(2, 6), n = rng.int(2 ** h, 2 ** (h + 1) - 2); // skip 2^k − 1, where the answer is too easy to guess
          return {
            prompt: `What is the smallest possible height of a binary tree with ${n} nodes ${height}?`,
            answer: F(h), params: { form: "minHeight", n },
            solution: [`Height $h$ holds at most $2^{h+1} - 1$ nodes: ${2 ** h - 1} for height ${h - 1}, ${2 ** (h + 1) - 1} for height ${h}.`, `${n} nodes don't fit in height ${h - 1}, so the answer is $\\lfloor \\log_2 ${n} \\rfloor = ${h}$.`],
          };
        }
        if (r < 0.65) {
          const p = rng.int(6, 100);
          return {
            prompt: `A knockout tournament has ${p} players. Each match knocks out one player, and some players skip a round if the numbers don't pair up. How many matches until there's a champion?`,
            answer: F(p - 1), params: { form: "tournament", p },
            solution: ["The bracket is a full binary tree: players are leaves, matches are internal nodes.", `Every player but the champion loses exactly once: $${p} - 1 = ${p - 1}$ matches.`],
          };
        }
        if (rng.next() < 0.5) {
          const L = rng.int(4, 30);
          return {
            prompt: `A full binary tree (every node has 0 or 2 children) has ${L} leaves. How many nodes does it have in total?`,
            answer: F(2 * L - 1), params: { form: "fullTotal", L },
            solution: [`Internal nodes are one fewer than leaves: ${L - 1}.`, `Total: $${L} + ${L - 1} = ${2 * L - 1}$.`],
          };
        }
        const m = rng.int(3, 4), i = rng.int(2, 12);
        return {
          prompt: `In a full ${m}-ary tree, every internal node has exactly ${m} children. If it has ${i} internal nodes, how many nodes does it have in total?`,
          answer: F(m * i + 1), params: { form: "mary", m, i },
          solution: [`Every node except the root is the child of exactly one internal node: $${m} \\cdot ${i}$ children.`, `Add the root: $${m} \\cdot ${i} + 1 = ${m * i + 1}$.`],
        };
      }
      const r = rng.next();
      if (r < 0.4) {
        const m = rng.int(3, 5), i = rng.int(3, 15), L = (m - 1) * i + 1;
        return {
          prompt: `A full ${m}-ary tree (every internal node has ${m} children) has ${L} leaves. How many internal nodes does it have?`,
          answer: F(i), params: { form: "maryLeaves", m, L },
          solution: [`Each time a leaf grows ${m} children, leaves go up by ${m - 1} and internal nodes by 1. Starting from one leaf: $L = ${m - 1}i + 1$.`, `$(${L} - 1) / ${m - 1} = ${i}$.`],
        };
      }
      if (r < 0.75) {
        const n = rng.int(7, 60);
        return {
          prompt: `A complete binary tree (filled level by level, left to right, like a heap) has ${n} nodes. How many of them are leaves?`,
          answer: F(Math.ceil(n / 2)), params: { form: "heapLeaves", n },
          solution: [`Number the nodes 1 to ${n} level by level. Node $i$ has a child at $2i$, so it's a leaf exactly when $2i > ${n}$.`, `That's nodes ${Math.floor(n / 2) + 1} to ${n}: $\\lceil ${n} / 2 \\rceil = ${Math.ceil(n / 2)}$ leaves.`],
        };
      }
      const k = rng.int(3, 6), n = 2 ** k * rng.int(3, 7);
      const h = Math.floor(Math.log2(n));
      return {
        prompt: `A balanced binary search tree holds ${n} keys, packed as tightly as possible. What is the smallest height it can have ${height}?`,
        answer: F(h), params: { form: "minHeight", n },
        solution: [`Height $h$ holds at most $2^{h+1} - 1$ keys: ${2 ** h - 1} for height ${h - 1}, ${2 ** (h + 1) - 1} for height ${h}.`, `So ${n} keys need height $\\lfloor \\log_2 ${n} \\rfloor = ${h}$.`],
      };
    },
  },

  {
    id: "t.traverse",
    topic: "trees",
    name: "Traversals",
    kind: "choice",
    primer: {
      title: "Traversals",
      problem: "Root A has children B (left) and C (right); B has children D and E. What are the preorder, inorder and postorder traversals?",
      steps: [
        "Preorder visits a node first, then its left subtree, then its right subtree: A B D E C.",
        "Inorder visits the left subtree, then the node, then the right subtree: D B E A C.",
        "Postorder visits both subtrees before the node: D E B C A. Trick: trace around the tree counterclockwise, reading each node on its left side (pre), underneath (in) or on its right side (post).",
      ],
      answer: "Pre A B D E C · In D B E A C · Post D E B C A",
    },
    gen(rng, tier) {
      const n = tier === 1 ? 5 : tier === 2 ? 6 : 7;
      const kind = tier === 1 ? rng.pick(["pre", "in"]) : tier === 2 ? rng.pick(["pre", "in", "post"]) : rng.pick(["in", "post", "post"]);
      const t = randomShape(rng, n, 3);
      const labels = rng.shuffle(LETTERS.slice(0, n).split(""));
      const seq = (o) => o.map((v) => labels[v]).join(" ");
      const order = traverse(t, kind), right = seq(order);
      const wrong = [];
      const offer = (s) => { if (s !== right && !wrong.includes(s)) wrong.push(s); };
      for (const k of rng.shuffle(["pre", "in", "post", "level"])) if (k !== kind) offer(seq(k === "level" ? levelOrder(t) : traverse(t, k)));
      for (const i of rng.shuffle(range(n - 1))) { const o = order.slice(); [o[i], o[i + 1]] = [o[i + 1], o[i]]; offer(seq(o)); }
      const options = rng.shuffle([right, ...wrong.slice(0, 3)]);
      const name = { pre: "preorder", in: "inorder", post: "postorder" }[kind];
      const rule = { pre: "node, left subtree, right subtree", in: "left subtree, node, right subtree", post: "left subtree, right subtree, node" }[kind];
      return {
        prompt: tier === 1 ? `What is the ${name} traversal of this tree (${rule})?` : `What is the ${name} traversal of this tree?`,
        graph: treeGraph(t, labels), choices: options, correct: options.indexOf(right), choiceStyle: "seq",
        params: { left: t.left, right: t.right, labels, kind, options },
        solution: [`${name[0].toUpperCase() + name.slice(1)} order: ${rule}, applied at every node.`, `Order: ${right}.`],
      };
    },
  },

  {
    id: "t.bst",
    topic: "trees",
    name: "Binary search trees",
    kind: "numeric",
    primer: {
      title: "Binary search trees",
      problem: "Insert 50, 30, 70, 20, 40, 60 into an empty binary search tree, in that order. How many keys does a search for 40 compare against, counting 40 itself?",
      steps: [
        "Each new key starts at the root and goes left if it's smaller, right if it's larger, until it reaches an empty spot. 50 is the root; 30 goes left, 70 goes right.",
        "20 goes left of 30, 40 goes right of 30, and 60 goes left of 70.",
        "A search follows the same moves: 50 (go left), 30 (go right), 40 (found). That's 3 comparisons, one per level.",
      ],
      answer: "3",
    },
    gen(rng, tier) {
      const n = tier === 1 ? 5 : tier === 2 ? 7 : 8;
      const keys = rng.shuffle(range(90).map((x) => x + 10)).slice(0, n);
      const t = bstOf(keys);
      const list = `Insert ${keys.join(", ")} into an empty binary search tree, in that order.`;
      const show = (path) => path.join(" → ");
      const form = tier === 1 ? rng.pick(["search", "search", "height"])
        : tier === 2 ? rng.pick(["height", "miss", "leaves"])
        : rng.pick(["parent", "delroot", "leaves", "miss"]);
      if (form === "search") {
        const x = keys[rng.int(1, n - 1)], path = searchPath(t, keys, x);
        return {
          prompt: `${list} How many keys does a search for ${x} compare against, counting ${x} itself?`,
          answer: F(path.length), params: { form, keys, x },
          solution: ["A search walks down from the root, going left for smaller and right for larger.", `Path: ${show(path)}. That's ${path.length}.`],
        };
      }
      if (form === "miss") {
        const lo = Math.min(...keys), hi = Math.max(...keys);
        const x = rng.pick(range(hi - lo + 9).map((d) => lo - 4 + d).filter((k) => !keys.includes(k)));
        const path = searchPath(t, keys, x);
        return {
          prompt: `${list} A search for ${x} (which isn't there) compares it with how many keys before giving up?`,
          answer: F(path.length), params: { form, keys, x },
          solution: [`Walk down as if inserting ${x}, until the next step would leave the tree.`, `Path: ${show(path)}, then an empty spot. That's ${path.length}.`],
        };
      }
      if (form === "height") {
        const h = heightOf(t);
        return {
          prompt: `${list} What is the height of the tree (edges on the longest path from the root down to a leaf)?`,
          answer: F(h), params: { form, keys },
          solution: ["Build it level by level: smaller keys go left, larger go right.", `The deepest key sits ${h} edges below the root, so the height is ${h}.`],
        };
      }
      if (form === "leaves") {
        const leaves = keys.filter((_, v) => t.left[v] < 0 && t.right[v] < 0);
        return {
          prompt: `${list} How many leaves (keys with no children) does the tree have?`,
          answer: F(leaves.length), params: { form, keys },
          solution: ["Build the tree, then look for keys with nothing below them.", `Leaves: ${leaves.sort((a, b) => a - b).join(", ")}. That's ${leaves.length}.`],
        };
      }
      if (form === "parent") {
        const v = rng.int(2, n - 1), x = keys[v], p = keys[t.parent[v]];
        return {
          prompt: `${list} Which key is the parent of ${x}?`,
          answer: F(p), params: { form, keys, x },
          solution: [`${x} walks down ${show(searchPath(t, keys, x))} when it's inserted.`, `It lands just below ${p}.`],
        };
      }
      // Delete the root: the in-order successor (smallest key in the right subtree) takes its place.
      let ks = keys;
      while (!ks.slice(1).some((k) => k > ks[0])) ks = rng.shuffle(keys);
      const tt = bstOf(ks);
      let v = tt.right[0];
      while (tt.left[v] >= 0) v = tt.left[v];
      return {
        prompt: `Insert ${ks.join(", ")} into an empty binary search tree, in that order. Then delete the root, replacing it with its in-order successor (the smallest key in its right subtree). Which key is the new root?`,
        answer: F(ks[v]), params: { form: "delroot", keys: ks },
        solution: [`The root is ${ks[0]}. Its in-order successor is the next key up in sorted order.`, `From the right child, go left as far as possible: ${ks[v]}.`],
      };
    },
  },

  {
    id: "t.heap",
    topic: "trees",
    name: "Heaps",
    kind: "numeric",
    primer: {
      title: "Heaps",
      problem: "The min-heap $[2, 5, 3, 9, 6, 4]$ gets a new value, 1. How many swaps does the insert make?",
      steps: [
        "A heap is a complete binary tree stored level by level in an array. Counting from index 0, the children of $i$ sit at $2i + 1$ and $2i + 2$, and its parent at $\\lfloor (i - 1)/2 \\rfloor$.",
        "The min-heap rule: every parent is at most its children. So the smallest value always sits at the root, index 0.",
        "Insert 1 at the end (index 6, a child of 3). Swap it up while it's smaller than its parent: past 3, then past 2. That's 2 swaps, and 1 is the new root.",
      ],
      answer: "2",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const form = rng.pick(["left", "right", "parent"]);
        const i = form === "parent" ? rng.int(3, 60) : rng.int(2, 30);
        const ans = form === "left" ? 2 * i + 1 : form === "right" ? 2 * i + 2 : Math.floor((i - 1) / 2);
        const what = form === "parent" ? "parent" : `${form} child`;
        return {
          prompt: `A binary heap is stored in an array, with indexes starting at 0. At which index is the ${what} of index ${i}?`,
          answer: F(ans), params: { form, i },
          solution: [
            form === "parent" ? "The parent of $i$ is at $\\lfloor (i - 1)/2 \\rfloor$." : `The children of $i$ are at $2i + 1$ and $2i + 2$.`,
            form === "parent" ? `$\\lfloor ${i - 1} / 2 \\rfloor = ${ans}$.` : `$2 \\cdot ${i} + ${form === "left" ? 1 : 2} = ${ans}$.`,
          ],
        };
      }
      if (tier === 2) {
        const n = rng.int(6, 9), a = randomHeap(rng, n);
        let v;
        do v = rng.int(1, 60); while (a.includes(v));
        const b = [...a, v], { swaps, at } = siftUp(b, n);
        const ask = rng.pick(["swaps", "index"]);
        return {
          prompt: `Insert ${v} into the min-heap $${heapTex(a)}$. ${ask === "swaps" ? "How many swaps does it take to restore the heap?" : `At which index (counting from 0) does ${v} end up?`}`,
          graph: treeGraph(heapShape(n), a.map(String)),
          answer: F(ask === "swaps" ? swaps : at), params: { form: "insert", heap: a, v, ask },
          solution: [`${v} starts at the end, index ${n}, and swaps with its parent while it's smaller.`, `${swaps ? `It moves up ${swaps} time${swaps > 1 ? "s" : ""}` : "Its parent is already smaller, so it stays"}: the heap is now $${heapTex(b)}$, with ${v} at index ${at}.`],
        };
      }
      const n = rng.int(7, 10), a = randomHeap(rng, n);
      const b = a.slice(1);
      b.unshift(b.pop());
      const swaps = siftDown(b, 0);
      const ask = rng.pick(["swaps", "swaps", "value"]);
      const k = rng.int(1, 2);
      return {
        prompt: `Remove the minimum from the min-heap $${heapTex(a)}$: the last value moves to the root and sinks. ${ask === "swaps" ? "How many swaps does it make on the way down?" : `Which value is at index ${k} afterwards?`}`,
        graph: treeGraph(heapShape(n), a.map(String)),
        answer: F(ask === "swaps" ? swaps : b[k]), params: { form: "pop", heap: a, ask, k },
        solution: [`${a[n - 1]} replaces ${a[0]} at the root, then swaps with its smaller child while it's bigger than it.`, `${swaps} swap${swaps === 1 ? "" : "s"}; the heap is now $${heapTex(b)}$.`],
      };
    },
  },

  {
    id: "t.mst",
    topic: "trees",
    name: "Minimum spanning trees",
    kind: "numeric",
    primer: {
      title: "Minimum spanning trees",
      problem: "Edges A–B cost 1, C–D 2, A–C 3, B–C 4 and B–D 5. What is the total cost of a minimum spanning tree?",
      steps: [
        "A spanning tree keeps just enough edges to connect every vertex, with no cycle: on 4 vertices, exactly 3 edges.",
        "Kruskal's algorithm: go through edges from cheapest to most expensive and keep each one unless it would close a cycle. Keep A–B (1), C–D (2) and A–C (3). Skip B–C (4) and B–D (5): both would close a cycle.",
        "Total: $1 + 2 + 3 = 6$. Any minimum spanning tree has the same total, even when ties let you pick different edges.",
      ],
      answer: "6",
    },
    gen(rng, tier) {
      const n = tier === 1 ? 4 : tier === 2 ? 5 : 6;
      const g = makeGraph(rng, n, tier === 1 ? rng.int(1, 2) : rng.int(2, 4), { weighted: true });
      const { chosen } = kruskal(g);
      const total = chosen.reduce((s, e) => s + e[2], 0);
      const L = (v) => LETTERS[v];
      const list = chosen.map(([a, b, w]) => `${L(a)}–${L(b)} (${w})`).join(", ");
      if (tier === 3 && rng.next() < 0.35) {
        const top = Math.max(...chosen.map((e) => e[2]));
        return {
          prompt: "Each edge is labeled with its cost. What is the cost of the most expensive edge in a minimum spanning tree?",
          graph: g, answer: F(top), params: { form: "heaviest", g },
          solution: ["Kruskal: cheapest edges first, skipping any that close a cycle. The last edge it keeps is the most expensive one.", `Kept: ${list}. The most expensive is ${top}.`],
        };
      }
      return {
        prompt: "Each edge is labeled with its cost. What is the total cost of a minimum spanning tree (the cheapest set of edges that still connects every vertex)?",
        graph: g, answer: F(total), params: { form: "total", g },
        solution: [`Kruskal: cheapest edges first, skipping any that close a cycle, until ${n - 1} are kept.`, `Kept: ${list}. Total ${total}.`],
      };
    },
  },
];
