// Seeded random numbers so a run can be saved and resumed exactly.
// mulberry32: a tiny, fast 32-bit generator. Not cryptographic; fine for games.

export function makeRng(seed) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rng = {
    next,
    // Integer in [lo, hi], both ends included.
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle: (arr) => {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    // Pick from [{item, weight}] in proportion to weight.
    weighted: (entries) => {
      const total = entries.reduce((s, e) => s + e.weight, 0);
      let r = next() * total;
      for (const e of entries) {
        r -= e.weight;
        if (r < 0) return e.item;
      }
      return entries[entries.length - 1].item;
    },
    getState: () => state,
  };
  return rng;
}

export function newSeed() {
  return (Math.random() * 4294967296) >>> 0;
}
