# Rogueculus

An offline math roguelite for CS students. You descend a crumbling library of proofs and defeat **Fallacies** (the Off-by-One, the Gambler, the Commuter) by solving problems across fifteen topics: Foundations, Sets & logic, Relations & functions, Boolean algebra, Automata & languages, Counting, Probability, Statistics, Number theory, Graphs, Trees, Big-O, Recurrences, Linear algebra, and Calculus for ML. Solving a problem is your attack. Between fights you collect **Lemmas** that bend the rules.

The game drills fluency: problems you can do in your head in 10 to 30 seconds. A miss shows a worked solution, the 🧮 Calc button opens a scratch calculator next to the question, the Notes button reopens a skill's worked example mid-fight, and a Leitner-box system brings weak skills back over the following days. See [docs/DESIGN.md](docs/DESIGN.md) for the design and [docs/RESEARCH.md](docs/RESEARCH.md) for the research behind it.

## Play

Open the GitHub Pages link on your phone in Chrome, then use the menu: **Add to Home screen** (or **Install app**). After the first load it works with no signal. A normal run takes about 6 minutes; **Long run** on the title screen is three floors and three Paradoxes, about 18 minutes.

## Run locally

No build step and no dependencies.

```bash
python -m http.server 8000
# open http://localhost:8000
```

## Test

Needs Node 18 or newer.

```bash
node --test tests/*.test.js
```

The tests check every problem generator's answer key against an independent brute-force count, check that every TeX snippet renders, draw every step of every lesson, play hundreds of simulated runs, and check that every game file is cached for offline play.

## Where things live

| File | What it does |
|---|---|
| `js/skills/*.js` | Problem generators, one object per skill, with the worked-example primer |
| `js/mastery.js` | Leitner boxes, unlocks, and which skill to ask next |
| `js/game.js` | Run engine: map, combat, Lemmas, rewards. No DOM, so it's testable |
| `js/content.js` | Fallacies, Paradoxes and Lemmas. Swap in your own art here |
| `js/main.js` | The UI: renders state and handles taps |
| `js/calc.js` | The scratch calculator: exact arithmetic and functions, key handling, and which keys lock on which skill. No DOM |
| `js/graphview.js` | Draws Graphs problems as SVG |
| `js/lessons/*.js` | Animated worked examples, one per skill. `kit.js` has the drawing and step helpers |
| `js/skills/uses.js` | The "Where it's used" tip for every skill |
| `sw.js` | Service worker for offline play |
| `tools/update_precache.py` | Run after changing any game file: refreshes the offline file list and bumps the version |

## Credits

Math rendering by [KaTeX](https://katex.org) (MIT license, bundled in `vendor/katex`).
