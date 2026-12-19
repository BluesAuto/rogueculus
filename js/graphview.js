// Draws a problem's `graph` as inline SVG. Vertices sit on an ellipse in the
// order given by `slot`. Each edge weight sits a little off-center, and slides
// along its edge when that spot would touch another label or a vertex, so
// labels on crossing edges don't stack. A graph that brings its own `pos`
// (and height `h`), like a tree drawn top-down, is drawn there instead.

const W = 300, H = 214, CX = 150, CY = 107, RX = 118, RY = 84, R = 15;
let uid = 0;

export function graphSvg(g) {
  const id = `ah${++uid}`;
  const pos = g.pos ?? g.slot.map((s) => {
    const t = -Math.PI / 2 + (2 * Math.PI * s) / g.n;
    return [CX + RX * Math.cos(t), CY + RY * Math.sin(t)];
  });
  const placed = [];
  const clear = ([x, y]) =>
    placed.every(([px, py]) => Math.max(Math.abs(px - x), Math.abs(py - y)) >= 20) &&
    pos.every(([vx, vy]) => Math.hypot(vx - x, vy - y) >= R + 10);
  const lines = g.edges.map(([a, b, w]) => {
    let [x1, y1] = pos[a], [x2, y2] = pos[b];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    if (g.directed) { x1 += ux * R; y1 += uy * R; x2 -= ux * (R + 3); y2 -= uy * (R + 3); }
    let out = `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"${g.directed ? ` marker-end="url(#${id})"` : ""}/>`;
    if (w != null) {
      const from = (g.slot ? g.slot[a] < g.slot[b] : a < b) ? pos[a] : pos[b], to = from === pos[a] ? pos[b] : pos[a];
      const along = (t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
      const spots = [0.42, 0.3, 0.56, 0.22, 0.66, 0.5, 0.36, 0.74].map(along);
      const [lx, ly] = spots.find(clear) ?? spots[0];
      placed.push([lx, ly]);
      out += `<g class="w"><rect x="${(lx - 9).toFixed(1)}" y="${(ly - 9).toFixed(1)}" width="18" height="18" rx="5"/><text x="${lx.toFixed(1)}" y="${(ly + 5).toFixed(1)}">${w}</text></g>`;
    }
    return out;
  }).join("");
  const nodes = pos.map(([x, y], v) =>
    `<g class="v"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R}"/><text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}">${g.labels[v]}</text></g>`).join("");
  const defs = g.directed
    ? `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>`
    : "";
  const desc = `Graph with vertices ${g.labels.join(", ")} and ${g.directed ? "arrows" : "edges"} ${g.edges.map(([a, b, w]) => `${g.labels[a]}${g.directed ? "→" : "–"}${g.labels[b]}${w != null ? ` (${w})` : ""}`).join(", ")}`;
  return `<svg class="graph" viewBox="0 0 ${W} ${g.h ?? H}" role="img" aria-label="${desc}">${defs}<g class="e">${lines}</g>${nodes}</svg>`;
}
