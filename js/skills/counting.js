// Counting skills. Each skill has:
//   id, topic, name, kind ("numeric" or "choice")
//   primer: the worked-example card shown the first time you meet the skill
//   gen(rng, tier): returns a fresh problem { prompt, answer | choices+correct, solution, params }
// Prompts use $...$ for math, rendered with KaTeX. `params` exists so the tests
// can re-derive the answer by brute force, independently of the formula used here.

import { F, nPr, nCr, factorial } from "../frac.js";

const fmt = (n) => Number(n).toLocaleString("en-US");

export const countingSkills = [
  {
    id: "c.range",
    topic: "counting",
    name: "Fenceposts",
    kind: "numeric",
    primer: {
      title: "Fenceposts",
      problem: "How many integers are there from 3 to 9, inclusive?",
      steps: [
        "Subtracting gives $9 - 3 = 6$, but that counts the gaps between numbers, not the numbers.",
        "Inclusive ranges need one more: $9 - 3 + 1 = 7$.",
        "Check by listing: 3, 4, 5, 6, 7, 8, 9. That's 7.",
      ],
      answer: "7",
    },
    gen(rng, tier) {
      if (tier === 1) {
        const a = rng.int(2, 30), b = a + rng.int(4, 40);
        const prompt = rng.pick([
          `How many integers are there from ${a} to ${b}, inclusive?`,
          `An array slice runs from index ${a} to index ${b}, both included. How many elements is that?`,
        ]);
        return {
          prompt, answer: F(b - a + 1), params: { form: "range", a, b },
          solution: [`Count inclusive: last $-$ first $+ 1$.`, `$${b} - ${a} + 1 = ${b - a + 1}$.`],
        };
      }
      if (tier === 2) {
        const k = rng.pick([3, 4, 5, 6, 7]);
        const lo = k * rng.int(1, 6), hi = lo + k * rng.int(4, 15);
        const n = (hi - lo) / k + 1;
        return {
          prompt: `How many multiples of ${k} are there from ${lo} to ${hi}, inclusive?`,
          answer: F(n), params: { form: "multiples", k, lo, hi },
          solution: [
            `Both ends are multiples: $${lo} = ${k}\\cdot${lo / k}$ and $${hi} = ${k}\\cdot${hi / k}$.`,
            `So count the integers ${lo / k} to ${hi / k}: $${hi / k} - ${lo / k} + 1 = ${n}$.`,
          ],
        };
      }
      const s = rng.pick([2, 3, 4, 5]), gaps = rng.int(5, 14), len = s * gaps;
      return {
        prompt: rng.pick([
          `A fence is ${len} m long with a post every ${s} m, including both ends. How many posts?`,
          `A ${len} km road has a marker every ${s} km, including one at each end. How many markers?`,
        ]),
        answer: F(gaps + 1), params: { form: "fence", len, s },
        solution: [`There are $${len} / ${s} = ${gaps}$ gaps.`, `Posts = gaps $+ 1 = ${gaps + 1}$.`],
      };
    },
  },

  {
    id: "c.product",
    topic: "counting",
    name: "Rule of product",
    kind: "numeric",
    primer: {
      title: "Rule of product",
      problem: "A meal is 1 of 3 mains and 1 of 4 drinks. How many different meals?",
      steps: [
        "Each choice is made independently of the others.",
        "Multiply the number of options at each step: $3 \\times 4 = 12$.",
      ],
      answer: "12",
    },
    gen(rng, tier) {
      if (tier <= 2) {
        const stages = tier === 1 ? 2 : 3;
        const f = Array.from({ length: stages }, () => rng.int(2, tier === 1 ? 7 : 5));
        const total = f.reduce((a, b) => a * b, 1);
        const prompt = stages === 2
          ? rng.pick([
              `A café has ${f[0]} drinks and ${f[1]} pastries. How many drink-and-pastry combos are there?`,
              `A username is 1 of ${f[0]} adjectives followed by 1 of ${f[1]} animals. How many usernames?`,
            ])
          : rng.pick([
              `An outfit is 1 of ${f[0]} shirts, 1 of ${f[1]} pants and 1 of ${f[2]} shoes. How many outfits?`,
              `A config picks 1 of ${f[0]} themes, 1 of ${f[1]} fonts and 1 of ${f[2]} layouts. How many configs?`,
            ]);
        return {
          prompt, answer: F(total), params: { factors: f },
          solution: [`Independent choices multiply.`, `$${f.join(" \\times ")} = ${total}$.`],
        };
      }
      const form = rng.pick(["digits", "plate", "password", "menu"]);
      if (form === "digits") {
        const k = rng.int(2, 5);
        const f = [9, ...Array(k - 1).fill(10)];
        const total = f.reduce((a, b) => a * b, 1);
        return {
          prompt: rng.pick([
            `How many ${k}-digit numbers are there? (The first digit can't be 0.)`,
            `How many ${k}-digit numbers don't start with 0?`,
          ]),
          answer: F(total), params: { factors: f },
          solution: [
            `First digit: 9 options (1 to 9). Each later digit: 10 options.`,
            `$${f.join(" \\times ")} = ${fmt(total)}$.`,
          ],
        };
      }
      if (form === "plate") {
        const L = rng.int(1, 3), D = rng.int(2, 3);
        const f = [...Array(L).fill(26), ...Array(D).fill(10)];
        const total = f.reduce((a, b) => a * b, 1);
        return {
          prompt: `A license plate is ${L} letter${L > 1 ? "s" : ""} (A to Z) followed by ${D} digits. How many plates are possible?`,
          answer: F(total), params: { factors: f },
          solution: [`Each letter has 26 options and each digit 10.`, `$26^{${L}} \\times 10^{${D}} = ${fmt(total)}$.`],
        };
      }
      if (form === "password") {
        const k = rng.int(3, 5), letters = rng.pick([26, 52]);
        const f = [letters, ...Array(k - 1).fill(10)];
        const total = f.reduce((a, b) => a * b, 1);
        return {
          prompt: `A ${k}-character code starts with a ${letters === 26 ? "lowercase letter" : "letter (upper or lower case)"} and the rest are digits. How many codes are possible?`,
          answer: F(total), params: { factors: f },
          solution: [`First character: ${letters} options. Each of the other ${k - 1}: 10 options.`, `$${letters} \\times 10^{${k - 1}} = ${fmt(total)}$.`],
        };
      }
      const f = Array.from({ length: 4 }, () => rng.int(2, 6));
      const total = f.reduce((a, b) => a * b, 1);
      return {
        prompt: rng.pick([
          `A burger is 1 of ${f[0]} buns, 1 of ${f[1]} patties, 1 of ${f[2]} sauces and 1 of ${f[3]} sides. How many burgers?`,
          `A character has 1 of ${f[0]} hairstyles, ${f[1]} faces, ${f[2]} outfits and ${f[3]} hats. How many looks?`,
          `A build picks 1 of ${f[0]} OSes, ${f[1]} browsers, ${f[2]} screen sizes and ${f[3]} languages. How many test setups?`,
        ]),
        answer: F(total), params: { factors: f },
        solution: [`Four independent choices multiply.`, `$${f.join(" \\times ")} = ${fmt(total)}$.`],
      };
    },
  },

  {
    id: "c.repeat",
    topic: "counting",
    name: "Strings with repeats",
    kind: "numeric",
    primer: {
      title: "Strings with repeats",
      problem: "How many 3-character strings can you make from the letters {a, b}, repeats allowed?",
      steps: [
        "Each of the 3 positions independently has 2 options.",
        "That is $2 \\times 2 \\times 2 = 2^3 = 8$.",
        "In general: $n$ symbols, length $k$, repeats allowed gives $n^k$.",
      ],
      answer: "8",
    },
    gen(rng, tier) {
      if (rng.next() < 0.4) {
        const k = tier === 1 ? rng.int(3, 5) : tier === 2 ? rng.int(5, 8) : rng.int(8, 12);
        const total = 2 ** k;
        return {
          prompt: rng.pick([
            `How many bit strings of length ${k} are there?`,
            `A quiz has ${k} true/false questions. How many different answer sheets are possible?`,
          ]),
          answer: F(total), params: { n: 2, k },
          solution: [`Each of ${k} positions has 2 options.`, `$2^{${k}} = ${fmt(total)}$.`],
        };
      }
      const [n, k] = tier === 1 ? [rng.int(3, 6), 2] : tier === 2 ? [rng.int(3, 7), 3] : [rng.int(3, 7), rng.int(3, 4)];
      const total = n ** k;
      return {
        prompt: rng.pick([
          `How many ${k}-character strings can be made from ${n} different symbols if repeats are allowed?`,
          `A lock has ${k} dials, each with ${n} symbols. How many combinations does it have?`,
          `A ${k}-digit PIN only uses the digits 1 to ${n}, and digits can repeat. How many PINs are there?`,
          `You roll a ${n}-sided die ${k} times and write down the sequence. How many sequences are possible?`,
        ]),
        answer: F(total), params: { n, k },
        solution: [`$${k}$ positions, each with $${n}$ options.`, `$${n}^{${k}} = ${fmt(total)}$.`],
      };
    },
  },

  {
    id: "c.perm",
    topic: "counting",
    name: "Permutations",
    kind: "numeric",
    primer: {
      title: "Permutations (order matters)",
      problem: "5 runners race. In how many ways can gold, silver and bronze be awarded?",
      steps: [
        "Gold: 5 options. Silver: 4 left. Bronze: 3 left.",
        "$5 \\times 4 \\times 3 = 60$.",
        "This is $P(n,k) = \\frac{n!}{(n-k)!}$: arrange $k$ of $n$ items in order.",
      ],
      answer: "60",
    },
    gen(rng, tier) {
      let n, k;
      if (tier === 1) [n, k] = [rng.int(3, 9), 2];
      else if (tier === 2) [n, k] = [rng.int(4, 9), 3];
      else if (rng.next() < 0.4) { n = rng.int(4, 8); k = n; }
      else [n, k] = [rng.int(6, 10), rng.int(3, 4)];
      const total = nPr(n, k);
      const terms = Array.from({ length: k }, (_, i) => n - i);
      const prompt = k === n
        ? rng.pick([
            `In how many orders can ${n} different books be placed on a shelf?`,
            `In how many ways can ${n} people stand in a line?`,
            `A playlist has ${n} songs. How many different shuffle orders are there?`,
          ])
        : rng.pick([
            `${n} runners race. In how many ways can the top ${k} places be filled?`,
            `${k} people walk into a room with ${n} numbered chairs and each takes a different chair. How many seatings are possible?`,
            `A playlist plays ${k} of your ${n} favorite songs in order, with no repeats. How many playlists are possible?`,
            `A club of ${n} members elects ${k === 2 ? "a president and a vice president" : `${k} different officers (president, VP, treasurer${k > 3 ? ", secretary" : ""})`}. How many outcomes?`,
          ]);
      return {
        prompt, answer: F(total), params: { n, k },
        solution: [
          `Order matters and nobody repeats, so the options shrink by one each time.`,
          `$${terms.join(" \\times ")} = ${fmt(total)}$.`,
        ],
      };
    },
  },

  {
    id: "c.comb",
    topic: "counting",
    name: "Combinations",
    kind: "numeric",
    primer: {
      title: "Combinations (order doesn't matter)",
      problem: "How many 2-person teams can be chosen from 4 people?",
      steps: [
        "If order mattered: $4 \\times 3 = 12$.",
        "But {Ana, Ben} is the same team as {Ben, Ana}, so each team was counted $2! = 2$ times.",
        "$\\binom{4}{2} = \\frac{12}{2} = 6$.",
      ],
      answer: "6",
    },
    gen(rng, tier) {
      let n, k;
      if (tier === 1) [n, k] = [rng.int(4, 12), 2];
      else if (tier === 2) [n, k] = [rng.int(5, 10), 3];
      else [n, k] = [rng.int(7, 12), rng.pick([3, 4])];
      const total = nCr(n, k);
      const top = Array.from({ length: k }, (_, i) => n - i).join(" \\cdot ");
      const prompts = [
        `How many ${k}-person committees can be chosen from ${n} people?`,
        `A pizza place has ${n} toppings. How many pizzas have exactly ${k} different toppings?`,
        `How many ${k}-element subsets does a set of ${n} elements have?`,
        `You pick ${k} of ${n} elective courses. How many different sets of courses could you take?`,
      ];
      if (k === 2) prompts.push(`${n} people each shake hands once with everyone else. How many handshakes is that?`);
      return {
        prompt: rng.pick(prompts),
        answer: F(total), params: { n, k },
        solution: [
          `Order doesn't matter, so divide the ordered count by $${k}!$.`,
          `$\\binom{${n}}{${k}} = \\frac{${top}}{${k}!} = ${fmt(total)}$.`,
        ],
      };
    },
  },

  {
    id: "c.order",
    topic: "counting",
    name: "Which formula?",
    kind: "choice",
    primer: {
      title: "Which formula?",
      problem: "Choosing a 3-person committee from 8 people: which formula counts it?",
      steps: [
        "Ask two questions. Does order matter? Can items repeat?",
        "Order matters, no repeats: $P(n,k)$. Order doesn't matter: $\\binom{n}{k}$. Repeats allowed: $n^k$.",
        "A committee has no order and no repeats, so $\\binom{8}{3}$.",
      ],
      answer: "C(8,3)",
    },
    gen(rng, tier) {
      const n = rng.int(5, 9), k = rng.int(2, 4);
      const scenarios = [
        { type: "C", text: `Choosing ${k} co-leaders from ${n} volunteers.` },
        { type: "C", text: `Dealing a ${k}-card hand from a pile of ${n} cards.` },
        { type: "P", text: `Awarding 1st through ${k === 2 ? "2nd" : k === 3 ? "3rd" : "4th"} place among ${n} contestants.` },
        { type: "P", text: `Seating ${k} guests in ${n} numbered chairs (one guest per chair).` },
        { type: "R", text: `Making a ${k}-character code from ${n} symbols, repeats allowed.` },
        { type: "R", text: `Rolling a ${n}-sided die ${k} times and recording the sequence.` },
      ];
      if (tier >= 2) {
        scenarios.push(
          { type: "P", text: `Giving ${k} different job titles to ${k} of ${n} members.` },
          { type: "C", text: `Choosing which ${k} of ${n} servers to reboot tonight.` },
        );
      }
      const s = rng.pick(scenarios);
      const options = [
        { type: "C", tex: `\\binom{${n}}{${k}}` },
        { type: "P", tex: `P(${n},${k})` },
        { type: "R", tex: `${n}^{${k}}` },
        { type: "X", tex: `${k}^{${n}}` },
      ];
      const shuffled = rng.shuffle(options);
      const correct = shuffled.findIndex((o) => o.type === s.type);
      const why = {
        C: "Order doesn't matter and nothing repeats: combinations.",
        P: "Order matters (positions or roles are different) and nothing repeats: permutations.",
        R: "Each position is chosen independently, and repeats are allowed: $n^k$.",
      }[s.type];
      return {
        prompt: `Which counts this? ${s.text}`,
        choices: shuffled.map((o) => `$${o.tex}$`), correct,
        params: { type: s.type, n, k, optionTypes: shuffled.map((o) => o.type) },
        solution: [why, `Answer: $${options.find((o) => o.type === s.type).tex}$.`],
      };
    },
  },

  {
    id: "c.anagram",
    topic: "counting",
    name: "Repeated letters",
    kind: "numeric",
    primer: {
      title: "Arrangements with repeats",
      problem: "How many distinct arrangements of the letters in TOOT?",
      steps: [
        "If all 4 letters were different: $4! = 24$.",
        "Swapping the two T's or the two O's gives the same word, so divide by $2!$ for each.",
        "$\\frac{4!}{2!\\,2!} = \\frac{24}{4} = 6$.",
      ],
      answer: "6",
    },
    gen(rng, tier) {
      const words = {
        1: ["BOOK", "MOON", "TREE", "LOOP", "SEEN", "DOOR", "NOON", "DEED", "FOOD", "POOL", "KEEP", "BEEF", "COOL", "ROOF",
          "SEED", "PEEL", "HOOK", "ZOOM", "WEEK", "TEEN", "TOOL", "ROOT", "GOOD", "BALL", "BUZZ", "JAZZ", "EGG", "ADD", "ODD", "TOO"],
        2: ["LEVEL", "PIZZA", "BANANA", "PEPPER", "APPLE", "COFFEE", "LLAMA", "HAPPY", "PUPPY", "SLEEP", "GEESE", "RADAR",
          "CIVIC", "KAYAK", "SUMMER", "BUTTER", "CHEESE", "GOOGLE", "PAPAYA", "COMMA", "ALPACA", "TATTOO", "BOOKS", "ARRAY"],
        3: ["LETTER", "SUCCESS", "BALLOON", "ADDRESS", "COOKIE", "MAMMAL", "TOMORROW", "COCONUT", "BUBBLE", "TOFFEE", "REFEREE",
          "ACCESS", "STRESS", "INNING", "CANNON", "ASSESS", "BOOKCASE", "COMMIT", "GORILLA", "PARALLEL"],
      }[tier];
      const w = rng.pick(words);
      const counts = {};
      for (const ch of w) counts[ch] = (counts[ch] || 0) + 1;
      const reps = Object.entries(counts).filter(([, c]) => c > 1);
      let denom = 1n;
      for (const [, c] of reps) denom *= factorial(c);
      const total = factorial(w.length) / denom;
      const denomTex = reps.map(([, c]) => `${c}!`).join("\\,");
      return {
        prompt: `How many distinct arrangements are there of the letters in ${w}?`,
        answer: F(total), params: { word: w },
        solution: [
          `${w.length} letters, with repeats: ${reps.map(([ch, c]) => `${ch}×${c}`).join(", ")}.`,
          `$\\frac{${w.length}!}{${denomTex}} = \\frac{${fmt(factorial(w.length))}}{${denom}} = ${fmt(total)}$.`,
        ],
      };
    },
  },
];
