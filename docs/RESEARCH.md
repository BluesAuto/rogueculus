# Rogueculus research brief (10 Dec 2026)

Four parallel research passes informing the design grilling. [E] = evidenced, [O] = opinion, [M] = synthesis.

## 1. Which math matters for CS/ML
Sources: ACM/IEEE CS2023 MSF knowledge area (https://csed.acm.org/wp-content/uploads/2023/09/MSF-Version-Gamma-V3.pdf), MIT 6.1200J (https://ocw.mit.edu/courses/6-1200j-mathematics-for-computer-science-spring-2024/pages/syllabus), Deisenroth et al. *Mathematics for Machine Learning*.
- CS2023 core hours: Discrete 29, Probability 11, Statistics 10, Linear Algebra 5, Calculus 0; "renewed focus on probability, statistics, and linear algebra" for AI.
- MIT 6.1200J units: Proofs, Algorithm Analysis, Number Theory, Graphs, Counting, Probability (probability gets 7 of 24 lectures).
- Ranking (synthesized, not from any single source): logic/proofs, probability, linear algebra, counting, asymptotics, single-var calculus, statistics, multivariable calculus, graphs, optimization, sets/relations, number theory.
- Prereq tracks: sets/logic -> counting -> discrete probability; linear algebra in parallel; calculus -> multivariable -> optimization.
- Mobile-friendly (10-30 s mental): counting, discrete probability, sets, modular arithmetic, graph facts, simple derivatives, small dot products, Big-O recognition. Needs paper: proofs, eigen beyond 2x2, backprop derivations, inference.

## 2. Learning science
- Intrinsic integration (math IS the mechanic) beat quiz-between-levels in Zombie Division (Habgood & Ainsworth 2011; small samples). [E, limited]
- Retrieval practice beats restudy (Adesope et al. 2017). [E]
- Interleaving in math: 72% vs 38% two weeks later, d = 1.05 (Rohrer et al. 2015, https://link.springer.com/article/10.3758/s13423-014-0588-3). [E, strong]
- Spaced repetition: FSRS > SM-2 on flashcards; unproven for procedural math. Leitner is a fine simple fallback. [E for flashcards]
- Worked examples for novices, fade as skill grows (expertise reversal). [E]
- Timers: contested evidence; make them optional and self-referenced. [contested]
- Pitfalls: chocolate-covered broccoli (Prodigy FTC complaint 2021), measuring engagement instead of learning (DragonBox transfer doubts, CMU 2014), blocked drill.

## 3. Roguelite retention
- Pick 1 of 3 offers feeding a build (Archero); synergy depth tuned by data (Slay the Spire); random inputs, predictable outputs (Dicey Dungeons); payoff reveal (Balatro); failure still pays (Hades); meta-progression.
- Ethics: avoid energy gates, losable streaks, loot boxes, tuned near-misses (Zagal et al. dark-pattern taxonomy).
- Run length for commuting: 5-8 min, 60-90 s encounters, save after every encounter (mobile top-quartile session ~5.2 min, GameAnalytics).
- Original concepts floated: "Stack Machine" (draft operator tiles to hit targets), "Big-O Siege" (complexity-class towers vs growing n), "Graph Heist" (run map is a graph, solved nodes grant lemma relics).

## 4. Delivery route
- Agent recommendation: Godot 4 + GDScript, web PWA export (iPhone, free) + debug APK (Android).
- Alternatives: vanilla JS PWA on GitHub Pages (lightest, best math rendering via KaTeX, but JS is Mavi's weak language); pygbag (offline unclear); Kivy/Flet/BeeWare (iOS needs a Mac); Expo (JS, iOS standalone needs USD 99/yr ~ PHP 6,352).
- iOS: a home-screen web app is the only free, non-expiring, no-Mac path. Saves can be evicted; add export-code backup.
- Android: Google developer verification enforced only in BR/ID/SG/TH since 30 Sep 2026; global in 2027+. ADB install still works.
- GitHub Pages is free for public repos.
