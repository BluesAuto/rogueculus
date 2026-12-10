# Rogueculus design

Settled through three rounds of design questions on 10 Dec 2026. Research behind each choice is in `docs/RESEARCH.md`.

## What it is

An offline mobile roguelite that drills the math every CS student needs. You are a wandering logician working down through a crumbling library of proofs. The enemies are **Fallacies**, living mistakes such as the Off-by-One, the Gambler and the Double-Count. Bosses are **Paradoxes**. The passive upgrades you collect are **Lemmas**, pages recovered from the library.

The game builds **fluency**: recognizing a problem type and computing the answer in 10 to 30 seconds without paper. It does not teach proofs. A wrong answer shows a 2 to 3 step worked solution, and the same skill comes back later in the run with new numbers.

## Learning rules (from the research)

| Rule | How the game does it |
|---|---|
| Math is the mechanic, not a quiz gate | Solving a problem is your attack |
| Retrieval practice | Answers are typed on a keypad; multiple choice only for categorical answers |
| Setup over arithmetic | You can type the expression (`7!/(2!2!)`, `1-(5/6)^3`) and the game evaluates it exactly. Skills where the expression is the question (order of operations, fractions, exponents, number bases) accept only a plain number |
| Interleaving | Problem picker never repeats a skill twice in a row and mixes unlocked topics |
| Spacing | Leitner boxes per skill, measured in days (reviews due after 1, 2, 4, 8, 16 days); due and weak skills are picked more |
| Worked examples for novices | Every new skill opens with one worked-example card. The **Notes** button reopens it mid-fight, and the Notes library on the title screen and map holds every unlocked page |
| No hard timers | Untimed problems; optional speed bonus only for beating your own best |
| Engagement is not learning | Stats screen shows first-try accuracy per skill |

## Loop

- **Run**: about 6 minutes. A branching map of 6 rows plus a boss. The game saves after every answer and node, so closing the app costs nothing.
- **Nodes**: Fight, Elite (tougher, better reward), Rest (heal), Cache (free Lemma), Boss.
- **Combat**: a correct answer deals damage (more for harder tiers). A wrong answer lets the Fallacy hit you, and a missed multiple-choice question hits 1.5 times harder. Every few turns the Fallacy also lands a charged attack, so HP drains even on good runs and route choice matters. HP carries over between nodes.
- **Rewards**: after a Fight or Elite, pick 1 of 3 from Lemmas you don't own, a heal or a max-HP increase.
- **No shop, no currency, no energy, no streaks to lose, no ads.**

## Progression between runs

Mastery is the only thing that carries over.

- Each skill sits in a Leitner box 0 to 5. A first-try correct answer moves it up one box, at most once per calendar day, so mastery has to be shown on separate days. A wrong answer drops it to box 1 (or 0 from box 1). Reviews come due 0, 1, 2, 4, 8 and 16 days after the last answer, by box.
- Within a day, 3 correct answers in a row on a skill raise its tier by one for the rest of the day, so a good session still gets harder without inflating the box.
- **Notes are free by default.** Opening Notes mid-fight changes nothing. An optional setting, *Notes cost something*, makes a peeked answer count as assisted: half damage, no mastery gain, and it doesn't count toward unlock accuracy. A miss after peeking still demotes.
- **Problem difficulty follows mastery** (box 0-1: tier 1, 2-3: tier 2, 4-5: tier 3). Rows and floors make enemies tougher, never the math.
- Inside a topic, the next skill unlocks after 2 first-try correct answers on the skill before it.
- A topic unlocks when the topic before it reaches 70% first-try accuracy over at least 8 attempts. A topic you've already practiced stays open even if the order changes later.
- Order: **Foundations** first, then three tracks: Sets & logic → Counting → Probability (with Number theory branching off Sets & logic and Graphs off Counting), Big-O → Linear algebra, and Calculus for ML.
- Mastering a skill (box 4+) can add Lemmas to the offer pool.

## Scope

- **Vertical slice (10 Dec 2026)**: counting and probability (14 skills), one floor, 9 Lemmas, a boss.
- **Update 2 (10 Dec 2026)**: 6 topics, 37 skills. Added Foundations (fractions, order of operations, exponents, linear equations, percentages, binary/hex/two's complement, sums), Sets & logic, Big-O, and small-case linear algebra. 13 Fallacies and Elites, 4 Paradox bosses, 13 Lemmas. Expression answers. Small UI animations.
- **Update 3 (10 Dec 2026)**: 9 topics, 52 skills. Notes button and library. Spacing by days. Added Number theory (mod, gcd/lcm, primes and divisors, powers mod m, modular inverses), Graphs (edge counting, degrees, shortest paths, BFS/DFS order, adjacency matrices, with drawn graphs) and Calculus for ML (power rule, product/quotient, chain rule and sigmoid, partial derivatives of a loss, gradient descent steps). 6 new Fallacies, 3 new Paradox bosses (Hilbert's Hotel, Braess's Paradox, Gabriel's Horn), 3 new Lemmas (Euclid's Algorithm, Shortest Path, Gradient Descent).
- **Next (suggested)**: a monthly Checkup run that samples every topic, and your own Fallacy illustrations.

## Motion

Entrances play only when the screen changes, never on a keypress. Damage and healing float up as numbers; HP bars slide; the enemy idles, flinches when hit and crumbles when beaten; taking damage flashes the screen edge red. All of it is off when the phone has reduced motion turned on.

## Tech

- Installable web app (PWA). Plain JavaScript modules, no build step, no npm dependencies.
- KaTeX 0.19.1 is bundled in `vendor/` for math notation.
- A service worker caches every file at install, so the game runs fully offline after the first load. The app makes no network calls. Saves live in `localStorage`, with an export/import code as a backup. After changing files, run `python tools/update_precache.py`.
- Problem generators have automated tests (`node --test`) that check every answer key against an independent check: brute-force enumeration for counting, graphs and number theory, and finite differences for calculus.
- Hosting: GitHub Pages.

## Art

v1 uses geometric placeholder shapes. Each Fallacy has an `art` field in `js/content.js`; set it to an image path (for example `art/gambler.png`) to swap in an illustration, and add that path to the precache list in `sw.js`.
