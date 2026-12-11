// A tiny kit for drawing animated lessons as SVG strings.
//
// A lesson is a function (step) => SVG, where step is the worked-example step
// being shown (0, 1, 2). Each piece of the drawing says which step it belongs
// to with at(step, k, ...): hidden before step k, animated in on step k, and
// drawn still after that. So the picture builds up one step at a time and
// only the newest part moves.
//
// Motion is CSS (fade, pop, draw, slide, blink) plus a few SMIL animations
// for things that travel. With reduced motion on, CSS animations are switched
// off in style.css and `motion` below drops the SMIL ones, so every step
// shows its finished picture.

export const motion = typeof matchMedia === "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches;

const f = (n) => (Number.isInteger(n) ? n : n.toFixed(1));

// Whole drawing. Width is always 320; height varies per lesson.
export const stage = (h, body) => `<svg class="lesson" viewBox="0 0 320 ${h}" role="img" aria-hidden="true">${body}</svg>`;

// Show `body` from step k on; animate it with effect `fx` on step k.
// fx: fade | pop | draw | slide (needs dx/dy) | blink
export function at(step, k, body, fx = "fade", delay = 0, { dx = 0, dy = 12 } = {}) {
  if (step < k || !body) return "";
  // Later steps keep the picture but drop SMIL motion, so it doesn't replay.
  if (step > k) return `<g>${body.replace(/<animate(Transform|Motion)?\b[^>]*\/>/g, "")}</g>`;
  const extra = fx === "slide" ? `;--dx:${dx}px;--dy:${dy}px` : "";
  return `<g class="fx-${fx}" style="--d:${delay}s${extra}">${body}</g>`;
}

// Same as at(), but for one step only (gone afterwards).
export const only = (step, k, body, fx, delay, opts) => (step === k ? at(step, k, body, fx, delay, opts) : "");

// Shapes. `c` is a space-separated list of classes from style.css:
// fills f-gold f-blue f-green f-red f-muted f-panel f-dark, strokes s-gold s-blue s-green s-red s-muted s-text,
// plus thin / thick / dash.
export const R = (x, y, w, h, c = "f-panel s-muted", rx = 4) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}" class="${c}"/>`;
export const C = (cx, cy, r, c = "f-panel s-gold") => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" class="${c}"/>`;
export const L = (x1, y1, x2, y2, c = "s-muted") => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" class="${c}"/>`;
export const P = (d, c = "s-muted") => `<path d="${d}" class="${c}"/>`;
export const PG = (pts, c = "f-blue") => `<polygon points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(" ")}" class="${c}"/>`;
// Text. size in px; anchor start | middle | end.
export const T = (x, y, s, c = "", size = 14, anchor = "middle") =>
  `<text x="${f(x)}" y="${f(y)}" class="${c}" font-size="${size}" text-anchor="${anchor}">${s}</text>`;

// Arrow from (x1,y1) to (x2,y2) with a filled head.
export function A(x1, y1, x2, y2, c = "s-gold", head = 8) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = (t) => x2 - head * Math.cos(a + t), hy = (t) => y2 - head * Math.sin(a + t);
  const fill = c.split(" ").find((k) => k.startsWith("s-"))?.replace("s-", "f-") ?? "f-gold";
  const bx = x2 - head * 0.7 * Math.cos(a), by = y2 - head * 0.7 * Math.sin(a);
  return `${L(x1, y1, bx, by, c)}<polygon points="${f(x2)},${f(y2)} ${f(hx(0.45))},${f(hy(0.45))} ${f(hx(-0.45))},${f(hy(-0.45))}" class="${fill}"/>`;
}

// A labeled box, used for tokens, cells, coins, slots.
export const box = (x, y, w, h, label, c = "f-panel s-muted", tc = "", size = 15) =>
  R(x, y, w, h, c) + T(x + w / 2, y + h / 2 + size * 0.36, label, tc, size);
export const dot = (cx, cy, label, c = "f-panel s-gold", r = 13, tc = "", size = 13) =>
  C(cx, cy, r, c) + T(cx, cy + size * 0.36, label, tc, size);

// SMIL helpers for travel. They hold the start value until `delay`, move over
// `dur` seconds, then freeze at the end. The element itself must already sit at
// the end value, so with motion off it simply shows the end.
function hold(attr, from, to, dur, delay, extra = "") {
  const total = delay + dur, k = (delay / total).toFixed(3);
  return `<animate attributeName="${attr}" values="${from};${from};${to}" keyTimes="0;${k};1" dur="${total}s" fill="freeze"${extra}/>`;
}
export const move = (attr, from, to, dur = 0.8, delay = 0) => (motion ? hold(attr, from, to, dur, delay) : "");
// Slide a group from (dx, dy) back to its place.
export function slideIn(dx, dy, dur = 0.8, delay = 0) {
  if (!motion) return "";
  const total = delay + dur, k = (delay / total).toFixed(3);
  return `<animateTransform attributeName="transform" type="translate" values="${dx} ${dy};${dx} ${dy};0 0" keyTimes="0;${k};1" dur="${total}s" fill="freeze"/>`;
}
// Rotate `body` around (cx, cy) from angle a0 to a1 (degrees), ending at a1.
export function spin(cx, cy, a0, a1, body, dur = 1, delay = 0) {
  let anim = "";
  if (motion) {
    const total = delay + dur, k = (delay / total).toFixed(3);
    anim = `<animateTransform attributeName="transform" type="rotate" values="${a0} ${cx} ${cy};${a0} ${cx} ${cy};${a1} ${cx} ${cy}" keyTimes="0;${k};1" dur="${total}s" fill="freeze"/>`;
  }
  return `<g transform="rotate(${a1} ${cx} ${cy})">${anim}${body}</g>`;
}
// Carry `body` along waypoints [[dx,dy], ...] (offsets from where body is
// drawn), ending at the last one. With motion off, or on later steps, it just
// sits at the last waypoint.
export function travel(points, body, dur = 1.2, delay = 0) {
  const [lx, ly] = points[points.length - 1];
  let anim = "";
  if (motion) {
    const total = delay + dur, n = points.length - 1;
    const times = [0, ...points.map((_, i) => (delay + (dur * i) / n) / total)].map((t) => t.toFixed(3));
    const vals = [points[0], ...points].map(([x, y]) => `${f(x)} ${f(y)}`).join(";");
    anim = `<animateTransform attributeName="transform" type="translate" values="${vals}" keyTimes="${times.join(";")}" dur="${total}s" fill="freeze"/>`;
  }
  return `<g transform="translate(${f(lx)} ${f(ly)})">${anim}${body}</g>`;
}

// Map a math coordinate system onto the stage: x in [x0, x1] -> [px0, px1],
// y in [y0, y1] -> [py1, py0] (SVG y grows downward).
export function axes(x0, x1, y0, y1, px0, px1, py0, py1) {
  const X = (x) => px0 + ((x - x0) / (x1 - x0)) * (px1 - px0);
  const Y = (y) => py1 - ((y - y0) / (y1 - y0)) * (py1 - py0);
  const plot = (fn, a = x0, b = x1, n = 60) => {
    let d = "";
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n, y = fn(x);
      d += `${i ? "L" : "M"}${X(x).toFixed(1)},${Y(Math.max(y0 - (y1 - y0), Math.min(y1 + (y1 - y0), y))).toFixed(1)}`;
    }
    return d;
  };
  return { X, Y, plot };
}

// Evenly spaced positions.
export const spread = (n, from, to) => Array.from({ length: n }, (_, i) => (n === 1 ? (from + to) / 2 : from + ((to - from) * i) / (n - 1)));

// A row of labeled chips centered on cx. items: [label, classes, textClasses].
// Returns { svg, xs } where xs are the chip centers, for pointing at them.
export function chips(cx, y, items, { h = 30, size = 16, gap = 6, minW = 26 } = {}) {
  const ws = items.map(([label]) => Math.max(minW, 14 + String(label).replace(/<[^>]+>/g, "").length * size * 0.58));
  const total = ws.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
  let x = cx - total / 2;
  const xs = [];
  let svg = "";
  items.forEach(([label, c = "f-panel s-muted", tc = ""], i) => {
    svg += box(x, y, ws[i], h, label, c, tc, size);
    xs.push(x + ws[i] / 2);
    x += ws[i] + gap;
  });
  return { svg, xs, width: total };
}

// Several pieces that all belong to step k: [[body, fx, delay], ...].
export const scene = (step, k, parts) => parts.map(([body, fx = "fade", delay = 0, opts]) => only(step, k, body, fx, delay, opts)).join("");

// A die face with n pips, centered at (cx, cy).
export function die(cx, cy, n, c = "f-panel s-muted", size = 36, pip = "f-text") {
  const h = size / 2, o = size * 0.26;
  const spots = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[n];
  return R(cx - h, cy - h, size, size, c, 7) + spots.map(([x, y]) => C(cx + x * o, cy + y * o, size * 0.075, pip)).join("");
}
// A coin showing H or T.
export const coin = (cx, cy, face, r = 11) => dot(cx, cy, face, face === "H" ? "f-gold s-gold" : "f-panel s-muted", r, face === "H" ? "f-dark" : "f-muted", 12);

// Animate one attribute through a list of values (held at the first until
// `delay`). The element must already carry the last value.
export function anim(attr, values, dur = 1.5, delay = 0) {
  if (!motion) return "";
  const total = delay + dur, n = values.length - 1;
  const times = [0, ...values.map((_, i) => (delay + (dur * i) / n) / total)].map((t) => t.toFixed(3));
  return `<animate attributeName="${attr}" values="${[values[0], ...values].join(";")}" keyTimes="${times.join(";")}" dur="${total}s" fill="freeze"/>`;
}

// Square brackets around a matrix or vector spanning x0..x1, y0..y1.
export const brackets = (x0, y0, x1, y1, c = "s-text") =>
  P(`M${x0 + 6},${y0} L${x0},${y0} L${x0},${y1} L${x0 + 6},${y1}`, c) + P(`M${x1 - 6},${y0} L${x1},${y0} L${x1},${y1} L${x1 - 6},${y1}`, c);

// Positions of n labels around a clock face (0 at the top, clockwise).
export const clock = (n, cx, cy, r) => Array.from({ length: n }, (_, k) => {
  const a = -Math.PI / 2 + (2 * Math.PI * k) / n;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
});
