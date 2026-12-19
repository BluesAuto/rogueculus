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
| Offload arithmetic, not the concept | A **calculator** (🧮 next to the answer box, and on broken proofs) for scratch work: exact fractions, C(n,k), P(n,k), √, x², log₂, log base b, mod, gcd, lcm, floor and ceil, plus Ans and a tap-to-reuse tape. **Use** copies the result into the answer box; you still pick Sure or Guess. It's off on the four numbers-only Foundations skills, and a key is locked where it would type the answer by itself: mod on Remainders and Powers mod m, gcd/lcm on GCD and LCM, both logs on Logarithms and halving (Mavi's choice, 19 Dec 2026). The rules are `LOCKED` in `js/calc.js`; `tests/calc.test.js` works one real question per topic on it |
| Interleaving | Problem picker never repeats a skill twice in a row and mixes unlocked topics |
| Vary the surface, keep the concept | Every skill and tier can produce at least 20 different questions (new numbers and new contexts), and a skill never repeats any of its last 8 questions, so a returning skill makes you redo the method instead of recalling an answer |
| Spacing | Leitner boxes per skill, measured in days (reviews due after 1, 2, 4, 8, 16 days); due and weak skills are picked more, and so are new skills until you've answered them right twice |
| Worked examples for novices | Every new skill opens with one worked-example card. The **Notes** button reopens it mid-fight, and the Notes library on the title screen and map holds every unlocked page |
| No hard timers | Untimed problems; optional speed bonus only for beating your own best |
| Engagement is not learning | Stats screen shows first-try accuracy per skill |
| Erroneous examples | A charged attack can come as a **broken proof**: a worked solution with one classic mistake (multiplying exponents, forgetting to subtract "both", dividing by 6 instead of the given cases, P(+\|A) for P(A\|+), and so on). Tap the first wrong step to parry and counter for 4. Proofs only use skills you've answered right twice and haven't just missed. 30 skills have flaws, in `js/proofs.js`; `tests/proofs.test.js` checks each one really gives a wrong answer |
| Successive relearning | Paradox bosses study your mistakes: 75% of their questions come from skills you missed this run or in the last 7 days (still box 2 or lower). The boss intro names them, and the end screen shows "Mistakes fixed this run: 3 of 4" |
| Hypercorrection and calibration | **Sure or Guess** (on by default, Settings): commit each answer as Sure (+1 damage, +2 taken if wrong, and a confident miss comes back after one other problem with the worked example as the main button) or Guess (no risk, but a lucky guess counts for accuracy without raising the Leitner box). Mastery shows how often Sure was right |

## Loop

- **Run**: about 6 minutes. A branching map of 6 rows plus a boss.
- **Long run** (optional, from the title screen): 3 floors, each a fresh map with its own Paradox, about 18 minutes. After each Paradox you recover a quarter of your missing HP and pick 1 of 3 Lemmas. Each floor down adds 30% enemy HP and 15% to their hits, and on floor 3 charged hits come one answer sooner. No Paradox repeats within a run. Simulated win rates (`node tools/balance.mjs`, Update 6): long runs 80% accuracy about 45%, 90% about 82%, 100% 100%; short runs 50%, 84%, 100%. Sure or Guess on or off changes these by under 4 points for a calibrated bot. The game saves after every answer and node, so closing the app costs nothing.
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
- Order: **Foundations** first, then three tracks: Sets & logic → Counting → Probability → Statistics (with Number theory, Relations & functions and Boolean algebra → Automata & languages branching off Sets & logic, and Graphs → Trees off Counting), Big-O → Linear algebra and Big-O → Recurrences, and Calculus for ML.
- Mastering a skill (box 4+) can add Lemmas to the offer pool.

## Scope

- **Vertical slice (10 Dec 2026)**: counting and probability (14 skills), one floor, 9 Lemmas, a boss.
- **Update 2 (10 Dec 2026)**: 6 topics, 37 skills. Added Foundations (fractions, order of operations, exponents, linear equations, percentages, binary/hex/two's complement, sums), Sets & logic, Big-O, and small-case linear algebra. 13 Fallacies and Elites, 4 Paradox bosses, 13 Lemmas. Expression answers. Small UI animations.
- **Update 3 (10 Dec 2026)**: 9 topics, 52 skills. Notes button and library. Spacing by days. Added Number theory (mod, gcd/lcm, primes and divisors, powers mod m, modular inverses), Graphs (edge counting, degrees, shortest paths, BFS/DFS order, adjacency matrices, with drawn graphs) and Calculus for ML (power rule, product/quotient, chain rule and sigmoid, partial derivatives of a loss, gradient descent steps). 6 new Fallacies, 3 new Paradox bosses (Hilbert's Hotel, Braess's Paradox, Gabriel's Horn), 3 new Lemmas (Euclid's Algorithm, Shortest Path, Gradient Descent).
- **Update 4 (11 Dec 2026)**: every worked example is now an animated lesson, and every concept has a "Where it's used" tip. See Lessons below.
- **Update 5 (11 Dec 2026)**: 12 topics, 67 skills. Added Statistics (mean and median, variance and SD, z-scores and the 68-95-99.7 rule, Bayes with counts and rates, least-squares lines), Recurrences (unrolling, closed forms, counting stairs and strings, counting recursive calls with and without a memo, induction) and Relations & functions (counting functions, injections and surjections, composition and inverses, relation properties, equivalence classes, pigeonhole). Each skill has a verifier, an animated lesson and a tip. 6 new Fallacies, 3 new Paradox bosses (Simpson's Paradox, the Horse Paradox, Galileo's Paradox), 3 new Lemmas (Regression to the Mean, Dynamic Programming, Inverse Function). Multiple-choice answers made of words now stack in one column.
- **Update 6 (11 Dec 2026)**: broken-proof parries, mistake bosses, Sure or Guess (see Learning rules). Parries made fights easier (the bot parries at its own accuracy), so all enemies got 15% more HP and charged hits 50% more damage; Sure's bonus is +1, not +2. That put win rates back where they were. Bots and the balance sim live in `tests/bot.js` and `tools/balance.mjs`.
- **Update 5.1 (11 Dec 2026)**: Long run mode. New skills come up a little more often. Question pools widened so every skill and tier has at least 20 versions (34 had fewer, some only 2), and recent questions don't repeat.
- **Update 7 (19 Dec 2026, Mavi's ask)**: the in-question calculator (see Learning rules), so mental math is never the bottleneck and the phone's calculator isn't needed.
- **Update 8 (19 Dec 2026, Mavi's ask: discrete math for CS)**: 15 topics, 84 skills. Three new topics: **Trees** after Graphs (sizes and heights, traversal orders, binary search trees, heaps as arrays, minimum spanning trees by Kruskal), **Boolean algebra** after Sets & logic (bitwise operators and shifts as Python code, Boolean laws, logic gates and circuits, truth table to formula, Karnaugh maps) and **Automata & languages** after Boolean algebra (counting strings, running a DFA, counting accepted strings, regular expressions, the fewest states a DFA needs). Two new skills in older topics: the binomial theorem (Counting) and partial orders with Hasse diagrams (Relations & functions). Questions can now show a typeset block (a K-map or a DFA's transition table) and top-down tree drawings. 6 new Fallacies, 3 new Paradox bosses (the Hydra, the Liar, Berry's Paradox), 3 new Lemmas (Balanced Tree, Exclusive Or, Accepting State). Calculator: no new locks, since it has no bitwise keys and no key types a new skill's answer by itself. On a profile with everything unlocked, each new Lemma's simulated win rate sits inside the old Lemmas' range.
- **Suggested next**: Information theory (entropy, cross-entropy, Huffman codes).
- **Next (suggested)**: a monthly Checkup run that samples every topic, and your own Fallacy illustrations.

## Motion

Entrances play only when the screen changes, never on a keypress. Damage and healing float up as numbers; HP bars slide; the enemy idles, flinches when hit and crumbles when beaten; taking damage flashes the screen edge red. All of it is off when the phone has reduced motion turned on.

## Lessons

Every skill's worked example (its primer) comes with a drawing of the math itself, one picture per step: tiles that cut a rectangle for gcd, a clock hand that wraps for mod, a square that morphs for a determinant, a ball that rolls downhill for gradient descent. The player taps "Next step" or any step in the list, and only the newest part of the picture moves; "Replay" plays the current step again. No step advances on a timer, because self-paced segments beat auto-play for novices (Mayer's segmenting principle).

The pictures are there because a diagram of the structure helps nearly every learner, not because some students are "visual learners". Matching teaching to a preferred learning style has no good evidence behind it (Pashler et al., 2008), so nothing in the game asks for or adapts to a style. Motion is never decorative.

Where a lesson appears:

- the new-page card the first time you meet a skill
- the Notes button during a fight (free unless "Notes cost something" is on)
- "Watch the worked example" on the feedback card after a miss. This never marks the answer as assisted, because the answer is already in.
- the Notes library from the map or the title screen

Each page ends with a one-line "Where it's used" tip naming a real place the idea shows up, such as Python's operator precedence for order of operations, RSA for modular inverses, or backpropagation for the chain rule.

With reduced motion on, each step shows its finished picture with no movement.

How it's built: each lesson is a function from step number to an SVG string (`js/lessons/`). A helper, `at(step, k, ...)`, hides a piece before step k, animates it on step k, and draws it still afterwards. Motion is CSS for fades, pops, line drawing and slides, plus a few SMIL animations for things that travel. Tests draw every step of every lesson with motion on and off and check the SVG is well formed, has no NaN or undefined, and changes from step to step.

## Tech

- Installable web app (PWA). Plain JavaScript modules, no build step, no npm dependencies.
- KaTeX 0.19.1 is bundled in `vendor/` for math notation.
- A service worker caches every file at install, so the game runs fully offline after the first load. The app makes no network calls. Saves live in `localStorage`, with an export/import code as a backup. After changing files, run `python tools/update_precache.py`.
- Problem generators have automated tests (`node --test`) that check every answer key against an independent check: brute-force enumeration for counting, graphs and number theory, and finite differences for calculus.
- Hosting: GitHub Pages.

## Art

The interface is black and white (17 Dec 2026): black and near-black panels, white text and accents, white primary buttons, and a black-and-white app icon. Three kinds of color stay on purpose: red and green for damage, health, wrong and right; the color coding inside lesson diagrams, where color carries meaning; and the Fallacy placeholder shapes. Colors live in the `:root` variables at the top of `css/style.css`. The previous purple-and-gold theme is kept on the branch `snapshot/before-bw-theme`.

v1 uses geometric placeholder shapes. Each Fallacy has an `art` field in `js/content.js`; set it to an image path (for example `art/gambler.png`) to swap in an illustration, and add that path to the precache list in `sw.js`.
