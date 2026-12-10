// Branching floor map: 6 rows of 2-3 nodes across 3 lanes, then a boss.
// A node in row r links to nodes in row r+1 whose lane differs by at most 1.

export const ROWS = 6; // rows before the boss
const LANES = 3;

function pickType(rng, row) {
  if (row === 0) return "fight";
  if (row === ROWS - 1) return rng.next() < 0.65 ? "rest" : "cache";
  const entries = [
    { item: "fight", weight: 50 },
    { item: "cache", weight: 18 },
  ];
  if (row >= 2) entries.push({ item: "elite", weight: 16 }, { item: "rest", weight: 14 });
  return rng.weighted(entries);
}

export function generateMap(rng) {
  const nodes = [];
  const rows = [];
  for (let r = 0; r < ROWS; r++) {
    const count = rng.next() < 0.5 ? 2 : 3;
    const lanes = count === 3 ? [0, 1, 2] : rng.pick([[0, 1], [1, 2], [0, 2]]);
    rows.push(lanes.map((lane) => {
      const node = { id: nodes.length, row: r, lane, type: pickType(rng, r), next: [] };
      nodes.push(node);
      return node;
    }));
  }
  const boss = { id: nodes.length, row: ROWS, lane: 1, type: "boss", next: [] };
  nodes.push(boss);

  // The last row before the boss must offer at least one Rest.
  const last = rows[ROWS - 1];
  if (!last.some((n) => n.type === "rest")) rng.pick(last).type = "rest";

  for (let r = 0; r < ROWS - 1; r++) {
    const here = rows[r], there = rows[r + 1];
    for (const a of here) {
      for (const b of there) {
        if (Math.abs(a.lane - b.lane) <= 1 && rng.next() < 0.6) a.next.push(b.id);
      }
      if (a.next.length === 0) {
        // Link to the closest node so nobody is stranded.
        const closest = there.reduce((best, b) => (Math.abs(b.lane - a.lane) < Math.abs(best.lane - a.lane) ? b : best));
        a.next.push(closest.id);
      }
    }
    for (const b of there) {
      if (!here.some((a) => a.next.includes(b.id))) {
        const closest = here.reduce((best, a) => (Math.abs(b.lane - a.lane) < Math.abs(b.lane - best.lane) ? a : best));
        closest.next.push(b.id);
      }
    }
  }
  for (const a of rows[ROWS - 1]) a.next.push(boss.id);
  return { nodes, lanes: LANES, rows: ROWS + 1 };
}

// Which nodes can the player move to now?
export function reachable(map, currentId) {
  if (currentId === null || currentId === undefined) {
    return map.nodes.filter((n) => n.row === 0).map((n) => n.id);
  }
  return map.nodes[currentId].next.slice();
}
