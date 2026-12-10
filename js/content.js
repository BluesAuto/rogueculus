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
  // Elites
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
};

export const NORMAL_ENEMIES = ["offbyone", "doublecount", "muddler", "gambler", "baserate"];
export const ELITE_ENEMIES = ["hasty"];
export const BOSSES = ["birthday"];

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
  lln: {
    name: "Law of Large Numbers",
    text: "Each correct probability answer adds +1 damage for the rest of the run.",
    requires: (profile, unlockedTopics) => unlockedTopics.includes("probability"),
    lockedHint: "Unlock the Probability topic.",
  },
  memoize: {
    name: "Memoize",
    text: "Correct answers on mastered skills heal 2 HP.",
    requires: (profile) => Object.values(profile.skills).some((s) => s.box >= 4),
    lockedHint: "Master any skill (box 4).",
  },
};
