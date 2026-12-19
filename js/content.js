// Enemies (Fallacies and Paradoxes) and Lemmas.
//
// To use your own illustration for an enemy, set `art` to an image path such
// as "art/gambler.png", put the file in /art, and add it to PRECACHE in sw.js.
// Until then the game draws the placeholder `shape` in `color`.

export const ENEMIES = {
  offbyone: {
    name: "The Off-by-One", topic: "counting", hp: 14, atk: 5, charge: 4, chargeEvery: 3,
    shape: "square", color: "#e0a458", art: null,
    taunt: "Ten fenceposts, ten gaps. Close enough.",
  },
  doublecount: {
    name: "The Double-Count", topic: "counting", hp: 16, atk: 5, charge: 4, chargeEvery: 3,
    shape: "twin", color: "#c97b84", art: null,
    taunt: "Every team, counted twice. More is better!",
  },
  muddler: {
    name: "The Order Muddler", topic: "counting", hp: 15, atk: 6, charge: 4, chargeEvery: 3,
    shape: "diamond", color: "#8fb8de", art: null,
    taunt: "Podium, committee. Same thing, surely.",
  },
  gambler: {
    name: "The Gambler", topic: "probability", hp: 15, atk: 6, charge: 4, chargeEvery: 3,
    shape: "circle", color: "#9bc59d", art: null,
    taunt: "Five tails in a row. Heads is due.",
  },
  baserate: {
    name: "The Base-Rate Blind", topic: "probability", hp: 16, atk: 5, charge: 5, chargeEvery: 3,
    shape: "eye", color: "#b5a1d6", art: null,
    taunt: "The test is 99% accurate, so you're 99% doomed.",
  },
  signerror: {
    name: "The Sign Error", topic: "foundations", hp: 14, atk: 5, charge: 4, chargeEvery: 3,
    shape: "triangle", color: "#e76f51", art: null,
    taunt: "Minus times minus is minus. Obviously.",
  },
  lefttoright: {
    name: "The Left-to-Righter", topic: "foundations", hp: 14, atk: 5, charge: 4, chargeEvery: 3,
    shape: "square", color: "#f6bd60", art: null,
    taunt: "2 + 3 × 4 = 20. Just read it left to right.",
  },
  converse: {
    name: "The Converse Error", topic: "logic", hp: 14, atk: 5, charge: 4, chargeEvery: 3,
    shape: "triangle", color: "#e9c46a", art: null,
    taunt: "If it rained, the grass is wet. The grass is wet. So it rained.",
  },
  doubleneg: {
    name: "The Double Negative", topic: "logic", hp: 15, atk: 5, charge: 4, chargeEvery: 3,
    shape: "ring", color: "#7fc8a9", art: null,
    taunt: "It's not untrue that I'm not unbeatable.",
  },
  optimizer: {
    name: "The Premature Optimizer", topic: "bigo", hp: 15, atk: 6, charge: 4, chargeEvery: 3,
    shape: "hex", color: "#f4a261", art: null,
    taunt: "I shaved 2 ms off an O(n³) loop. Ship it.",
  },
  constant: {
    name: "The Constant Factor", topic: "bigo", hp: 16, atk: 5, charge: 4, chargeEvery: 3,
    shape: "square", color: "#a8dadc", art: null,
    taunt: "1000n is slower than n² forever. Trust me.",
  },
  commuter: {
    name: "The Commuter", topic: "linalg", hp: 15, atk: 6, charge: 4, chargeEvery: 3,
    shape: "twin", color: "#cdb4db", art: null,
    taunt: "AB = BA. Everyone knows that.",
  },
  singular: {
    name: "The Singular Matrix", topic: "linalg", hp: 16, atk: 5, charge: 5, chargeEvery: 3,
    shape: "diamond", color: "#ef8354", art: null,
    taunt: "Determinant zero? Just invert me anyway.",
  },
  overflow: {
    name: "The Overflow", topic: "numtheory", hp: 15, atk: 5, charge: 4, chargeEvery: 3,
    shape: "hex", color: "#ffb4a2", art: null,
    taunt: "My byte holds 255. Add one and I'm 256. Obviously.",
  },
  primesuspect: {
    name: "The Prime Suspect", topic: "numtheory", hp: 15, atk: 6, charge: 4, chargeEvery: 3,
    shape: "diamond", color: "#b8c0ff", art: null,
    taunt: "91 looks prime. It feels prime. Case closed.",
  },
  greedy: {
    name: "The Greedy Shortcut", topic: "graphs", hp: 16, atk: 5, charge: 5, chargeEvery: 3,
    shape: "graph", color: "#84a59d", art: null,
    taunt: "Always take the cheapest road in front of you. What could be shorter?",
  },
  wanderer: {
    name: "The Endless Wanderer", topic: "graphs", hp: 15, atk: 6, charge: 4, chargeEvery: 3,
    shape: "ring", color: "#95d5b2", art: null,
    taunt: "Seven bridges, each crossed once. I'll find the route tomorrow.",
  },
  vanishing: {
    name: "The Vanishing Gradient", topic: "calculus", hp: 15, atk: 5, charge: 4, chargeEvery: 3,
    shape: "slope", color: "#a3c4f3", art: null,
    taunt: "Multiply enough tiny slopes and nobody has to learn anything.",
  },
  overshooter: {
    name: "The Overshooter", topic: "calculus", hp: 16, atk: 6, charge: 4, chargeEvery: 3,
    shape: "spikes", color: "#ffd6a5", art: null,
    taunt: "Learning rate 10. Why take small steps when you can leap past the answer?",
  },
  skewed: {
    name: "The Skewed Average", topic: "stats", hp: 15, atk: 5, charge: 4, chargeEvery: 3,
    shape: "bell", color: "#bde0fe", art: null,
    taunt: "A billionaire walks into a bar. On average, everyone inside is now rich.",
  },
  falsecause: {
    name: "The False Cause", topic: "stats", hp: 16, atk: 6, charge: 4, chargeEvery: 3,
    shape: "twin", color: "#ffc8dd", art: null,
    taunt: "Ice cream sales and drownings rise together. Ban ice cream!",
  },
  nobase: {
    name: "The Missing Base Case", topic: "recur", hp: 15, atk: 5, charge: 4, chargeEvery: 3,
    shape: "stairs", color: "#caffbf", art: null,
    taunt: "f(n) calls f(n − 1). Forever. It's elegant.",
  },
  recomputer: {
    name: "The Recomputer", topic: "recur", hp: 16, atk: 6, charge: 4, chargeEvery: 3,
    shape: "loop", color: "#fdffb6", art: null,
    taunt: "Why remember fib(30)? I'll just compute it again. And again.",
  },
  unhasher: {
    name: "The Unhasher", topic: "relations", hp: 15, atk: 5, charge: 4, chargeEvery: 3,
    shape: "arrows", color: "#d0f4de", art: null,
    taunt: "Hashing is just encryption. I'll reverse your password by lunch.",
  },
  intransitive: {
    name: "The Intransitive", topic: "relations", hp: 16, atk: 6, charge: 4, chargeEvery: 3,
    shape: "triangle", color: "#e4c1f9", art: null,
    taunt: "Rock beats scissors, scissors beat paper, so rock beats paper. Obviously.",
  },
  unbalanced: {
    name: "The Unbalanced", topic: "trees", hp: 15, atk: 5, charge: 4, chargeEvery: 3,
    shape: "tree", color: "#b5e48c", art: null,
    taunt: "I inserted 1, 2, 3, …, 1000 in order. Search is still O(log n), right?",
  },
  extraedge: {
    name: "The Extra Edge", topic: "trees", hp: 16, atk: 6, charge: 4, chargeEvery: 3,
    shape: "graph", color: "#99d98c", art: null,
    taunt: "A tree with one more edge is just a bushier tree.",
  },
  ampersand: {
    name: "The Ampersand", topic: "boolean", hp: 15, atk: 5, charge: 4, chargeEvery: 3,
    shape: "gate", color: "#ffd6a5", art: null,
    taunt: "1 and 2 are both true, so 1 & 2 must be true too.",
  },
  waiter: {
    name: "The Waiter's Or", topic: "boolean", hp: 16, atk: 6, charge: 4, chargeEvery: 3,
    shape: "twin", color: "#fdffb6", art: null,
    taunt: "Soup or salad means never both. So 1 OR 1 is 0.",
  },
  counter: {
    name: "The Infinite Counter", topic: "automata", hp: 15, atk: 5, charge: 4, chargeEvery: 3,
    shape: "states", color: "#a0c4ff", art: null,
    taunt: "A finite automaton can check balanced brackets. Just keep adding states.",
  },
  greedymatch: {
    name: "The Greedy Matcher", topic: "automata", hp: 16, atk: 6, charge: 4, chargeEvery: 3,
    shape: "star", color: "#bdb2ff", art: null,
    taunt: "a*a can never match aaa. The a* already ate every a.",
  },
  // Elites
  overfitter: {
    name: "The Overfitter", topic: null, hp: 26, atk: 7, charge: 6, chargeEvery: 3, elite: true,
    shape: "eye", color: "#f28482", art: null,
    taunt: "100% on the training set. What could go wrong?",
  },
  hasty: {
    name: "The Hasty Generalizer", topic: null, hp: 26, atk: 7, charge: 6, chargeEvery: 3, elite: true,
    shape: "spikes", color: "#e07a5f", art: null,
    taunt: "Two examples is a proof. Three is a law.",
  },
  // Bosses
  birthday: {
    name: "The Birthday Paradox", topic: "probability", hp: 44, atk: 8, charge: 7, chargeEvery: 3, boss: true,
    shape: "crown", color: "#f2cc8f", art: null,
    taunt: "23 strangers in a room. A shared birthday? Surely not.",
  },
  sorites: {
    name: "The Sorites Paradox", topic: "foundations", hp: 42, atk: 7, charge: 6, chargeEvery: 3, boss: true,
    shape: "spikes", color: "#d4a373", art: null,
    taunt: "One grain isn't a heap. Add one more: still not a heap. So heaps don't exist.",
  },
  russell: {
    name: "Russell's Paradox", topic: "logic", hp: 44, atk: 8, charge: 7, chargeEvery: 3, boss: true,
    shape: "ring", color: "#e5989b", art: null,
    taunt: "The set of all sets that don't contain themselves. Do I contain myself?",
  },
  zeno: {
    name: "Zeno's Paradox", topic: "bigo", hp: 44, atk: 8, charge: 7, chargeEvery: 3, boss: true,
    shape: "hex", color: "#90be6d", art: null,
    taunt: "Halve the distance forever. You'll never reach me.",
  },
  hilbert: {
    name: "Hilbert's Hotel", topic: "numtheory", hp: 44, atk: 8, charge: 7, chargeEvery: 3, boss: true,
    shape: "hotel", color: "#cdb4db", art: null,
    taunt: "Every room is full. Room for one more? Always. Room for infinitely more? Also yes.",
  },
  braess: {
    name: "Braess's Paradox", topic: "graphs", hp: 44, atk: 8, charge: 7, chargeEvery: 3, boss: true,
    shape: "graph", color: "#f7aef8", art: null,
    taunt: "I built you a new road. Now everyone's commute takes longer.",
  },
  gabriel: {
    name: "Gabriel's Horn", topic: "calculus", hp: 44, atk: 8, charge: 7, chargeEvery: 3, boss: true,
    shape: "horn", color: "#e9c46a", art: null,
    taunt: "You can fill me with paint, but you can never paint my surface.",
  },
  simpson: {
    name: "Simpson's Paradox", topic: "stats", hp: 44, atk: 8, charge: 7, chargeEvery: 3, boss: true,
    shape: "bars", color: "#a2d2ff", art: null,
    taunt: "Better in every group, worse overall. Which story do you believe?",
  },
  horses: {
    name: "The Horse Paradox", topic: "recur", hp: 44, atk: 8, charge: 7, chargeEvery: 3, boss: true,
    shape: "domino", color: "#ffadad", art: null,
    taunt: "One horse is one color. Add a horse, the groups overlap, so all horses are one color. By induction!",
  },
  galileo: {
    name: "Galileo's Paradox", topic: "relations", hp: 44, atk: 8, charge: 7, chargeEvery: 3, boss: true,
    shape: "nested", color: "#cdb4db", art: null,
    taunt: "Every number has its own square, yet most numbers aren't squares. Which set is bigger?",
  },
  hydra: {
    name: "The Hydra Paradox", topic: "trees", hp: 44, atk: 8, charge: 7, chargeEvery: 3, boss: true,
    shape: "hydra", color: "#76c893", art: null,
    taunt: "Cut off one head and I grow a hundred more. You can never win.",
  },
  liar: {
    name: "The Liar Paradox", topic: "boolean", hp: 44, atk: 8, charge: 7, chargeEvery: 3, boss: true,
    shape: "inverter", color: "#ffadad", art: null,
    taunt: "This sentence is false. Wire a NOT gate into itself and watch me flicker forever.",
  },
  berry: {
    name: "Berry's Paradox", topic: "automata", hp: 44, atk: 8, charge: 7, chargeEvery: 3, boss: true,
    shape: "tape", color: "#ffc6ff", art: null,
    taunt: "The smallest number that can't be described in under twelve words. I just described it in eleven.",
  },
};

export const NORMAL_ENEMIES = [
  "signerror", "lefttoright", "converse", "doubleneg", "offbyone", "doublecount", "muddler", "gambler", "baserate",
  "optimizer", "constant", "commuter", "singular", "overflow", "primesuspect", "greedy", "wanderer", "vanishing", "overshooter",
  "skewed", "falsecause", "nobase", "recomputer", "unhasher", "intransitive",
  "unbalanced", "extraedge", "ampersand", "waiter", "counter", "greedymatch",
];
export const ELITE_ENEMIES = ["hasty", "overfitter"];
export const BOSSES = ["sorites", "birthday", "russell", "zeno", "hilbert", "braess", "gabriel", "simpson", "horses", "galileo", "hydra", "liar", "berry"];

// Lemmas: passive pages that bend combat around the math.
// `requires(profile)` gates a Lemma behind mastery; most are open from the start.
export const LEMMAS = {
  product: {
    name: "Rule of Product",
    text: "Each correct answer in a row adds +2 damage. A miss resets the chain.",
  },
  sum: {
    name: "Rule of Sum",
    text: "Correct counting answers deal +3 damage.",
  },
  bayes: {
    name: "Bayes' Update",
    text: "After a miss, your next correct answer deals triple damage.",
  },
  complement: {
    name: "Complement",
    text: "Below half HP, correct answers deal +50% damage.",
  },
  pigeonhole: {
    name: "Pigeonhole",
    text: "The first miss in each fight deals no damage.",
  },
  change: {
    name: "Change of Variables",
    text: "Once per fight, reroll a problem for free.",
  },
  independence: {
    name: "Independence",
    text: "No single enemy hit can deal more than 5 damage.",
  },
  modusponens: {
    name: "Modus Ponens",
    text: "Correct Sets & logic answers deal +3 damage.",
  },
  amortized: {
    name: "Amortized Analysis",
    text: "Every 3rd correct answer in a fight deals double damage.",
  },
  divide: {
    name: "Divide and Conquer",
    text: "Correct multiple-choice answers deal +4 damage.",
  },
  orthogonal: {
    name: "Orthogonality",
    text: "A correct linear algebra answer cancels the enemy's next charged hit.",
    requires: (profile, unlockedTopics) => unlockedTopics.includes("linalg"),
    lockedHint: "Unlock the Linear algebra topic.",
  },
  lln: {
    name: "Law of Large Numbers",
    text: "Each correct probability answer adds +1 damage for the rest of the run.",
    requires: (profile, unlockedTopics) => unlockedTopics.includes("probability"),
    lockedHint: "Unlock the Probability topic.",
  },
  euclid: {
    name: "Euclid's Algorithm",
    text: "Correct Number theory answers deal +3 damage.",
    requires: (profile, unlockedTopics) => unlockedTopics.includes("numtheory"),
    lockedHint: "Unlock the Number theory topic.",
  },
  shortest: {
    name: "Shortest Path",
    text: "Your first correct answer in each fight deals double damage.",
    requires: (profile, unlockedTopics) => unlockedTopics.includes("graphs"),
    lockedHint: "Unlock the Graphs topic.",
  },
  descent: {
    name: "Gradient Descent",
    text: "Each miss lowers the current enemy's attack by 1 (down to 2). Learn from the slope.",
    requires: (profile, unlockedTopics) => unlockedTopics.includes("calculus"),
    lockedHint: "Unlock the Calculus for ML topic.",
  },
  regression: {
    name: "Regression to the Mean",
    text: "Below a third of your max HP, each correct answer heals 3 HP.",
    requires: (profile, unlockedTopics) => unlockedTopics.includes("stats"),
    lockedHint: "Unlock the Statistics topic.",
  },
  dynamic: {
    name: "Dynamic Programming",
    text: "Correct answers on a skill you already solved this run deal +3 damage.",
    requires: (profile, unlockedTopics) => unlockedTopics.includes("recur"),
    lockedHint: "Unlock the Recurrences topic.",
  },
  inverse: {
    name: "Inverse Function",
    text: "Your first miss in each fight gets undone: your next correct answer heals the damage it dealt.",
    requires: (profile, unlockedTopics) => unlockedTopics.includes("relations"),
    lockedHint: "Unlock the Relations & functions topic.",
  },
  balanced: {
    name: "Balanced Tree",
    text: "At half HP or more, correct answers deal +2 damage.",
    requires: (profile, unlockedTopics) => unlockedTopics.includes("trees"),
    lockedHint: "Unlock the Trees topic.",
  },
  xor: {
    name: "Exclusive Or",
    text: "A correct answer deals +3 damage when its topic differs from your previous correct answer's.",
    requires: (profile, unlockedTopics) => unlockedTopics.includes("boolean"),
    lockedHint: "Unlock the Boolean algebra topic.",
  },
  accepting: {
    name: "Accepting State",
    text: "A correct answer against an enemy below a quarter of its HP finishes it off.",
    requires: (profile, unlockedTopics) => unlockedTopics.includes("automata"),
    lockedHint: "Unlock the Automata & languages topic.",
  },
  memoize: {
    name: "Memoize",
    text: "Correct answers on mastered skills heal 2 HP.",
    requires: (profile) => Object.values(profile.skills).some((s) => s.box >= 4),
    lockedHint: "Master any skill (box 4).",
  },
};
