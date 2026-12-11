// "Where it's used": one concrete real-world use per skill, shown under each
// worked example. Keep them specific enough that a CS student recognizes the
// situation, and true enough to survive a professor reading them.

export const USES = {
  // Foundations
  "f.order": "Code follows the same precedence rules: in Python, `2 + 3 * 4 ** 2` is 50 and `-3 ** 2` is −9. Missing this is a classic bug in formulas and spreadsheet cells.",
  "f.frac": "Probabilities, aspect ratios and recipe scaling are fractions. Python's `fractions.Fraction` keeps them exact, avoiding float surprises like `0.1 + 0.2 != 0.3`.",
  "f.exp": "Memory sizes are powers of 2: $2^{10}$ bytes is 1 KiB, $2^{30}$ is 1 GiB. A 32-bit integer has $2^{32}$ possible values, about 4.3 billion.",
  "f.linear": "Converting units ($F = 1.8C + 32$), finding when two phone plans cost the same, or solving for the break-even point of a small business.",
  "f.percent": "An 80/20 train/test split, a model's 92% accuracy, a 12% VAT on a ₱500 order, or a 20%-off sale all use the same \"per hundred\" math.",
  "f.base": "CSS colors are hex (#FF8800 is red 255, green 136, blue 0). Linux file permissions use octal. CPUs store negative integers in two's complement.",
  "f.sum": "A loop that does 1, then 2, then 3, … up to n steps does $\\frac{n(n+1)}{2}$ total work, which is why it's $O(n^2)$. Doubling sums explain why dynamic arrays resize cheaply.",
  // Sets & logic
  "s.card": "SQL's UNION and INTERSECT, and Python's `a | b` and `a & b`, are set operations. Inclusion–exclusion counts users who used the app or the website without counting anyone twice.",
  "s.power": "10 on/off feature flags give $2^{10} = 1024$ possible configurations to test. Subset enumeration is also the brute-force core of many search problems.",
  "l.truth": "Every `if` condition is a logic formula. Truth tables are how you check all cases of a tricky condition, and how digital circuits are designed.",
  "l.equiv": "De Morgan lets you rewrite `not (a and b)` as `not a or not b` when cleaning up conditions. The contrapositive is how many proofs and code reviews reason.",
  "l.negate": "\"This function works for all inputs\" is disproved by one failing input: negating ∀ gives ∃. Test suites hunt for that one counterexample.",
  // Counting
  "c.range": "Python's `range(3, 10)` has 7 values, not 8, and an array slice `a[3:10]` has 7 items. Fencepost thinking prevents off-by-one bugs in loops.",
  "c.product": "Testing on 3 operating systems × 4 browsers × 2 screen sizes means 24 configurations. Product counting also sizes search spaces before you brute-force them.",
  "c.repeat": "A 4-digit PIN has $10^4 = 10{,}000$ options, so it falls to brute force quickly. An 8-character password from 62 symbols has $62^8$, about 218 trillion.",
  "c.perm": "Ordering matters in schedules, rankings and routes. Brute-forcing the best visiting order of n cities checks up to $n!$ routes, which explodes fast.",
  "c.comb": "A round-robin tournament of n players has $\\binom{n}{2}$ matches. Choosing k features out of n for a model, or the odds of a lotto ticket, are combinations.",
  "c.order": "The first question in any counting problem: does order matter? Passwords and rankings: yes. Teams, lotto picks and feature subsets: no.",
  "c.anagram": "Counting distinct arrangements with repeats shows up in DNA sequences, scheduling identical jobs, and pruning duplicate states in search algorithms.",
  // Probability
  "p.basic": "Loot-drop rates in games, random sampling for surveys, and splitting users into A/B test groups all start from favorable over total.",
  "p.coins": "\"Exactly k out of n\" covers k of n packets arriving, k of n flaky tests failing, or k of n users clicking. It's the binomial distribution.",
  "p.complement": "If each of 5 servers fails 1% of the time independently, the chance at least one fails is $1 - 0.99^5 \\approx 4.9\\%$. Easier through the complement.",
  "p.indep": "Three independent services each up 99% of the time are all up only about $0.99^3 \\approx 97\\%$ of the time. That's why chained dependencies hurt reliability.",
  "p.draw": "Dealing cards, drawing a random sample of rows from a dataset without repeats, and quality checks on a batch all change the odds after each draw.",
  "p.expect": "Expected value compares choices under uncertainty: the average running time of quicksort, a game's average reward per run, or whether a raffle ticket is worth ₱20.",
  "p.cond": "Spam filters and medical tests update odds from evidence. Given the email contains \"free money\", how likely is spam? That's conditional probability, the heart of Bayes.",
  // Big-O
  "b.log": "Binary search over 1,000,000 sorted items takes about 20 steps, since $2^{20} \\approx 10^6$. Balanced trees and database indexes rely on the same halving.",
  "b.ops": "Counting how many times the innermost line runs lets you estimate speed before running: roughly $10^8$ simple Python steps take seconds, not milliseconds.",
  "b.loops": "A nested loop over the same list is the usual reason a page that's fast with 100 rows grinds with 100,000. Spotting it in code review saves real outages.",
  "b.compare": "Picking an algorithm: sorting 1,000,000 items in $O(n \\log n)$ is about 20 million steps; $O(n^2)$ is a trillion.",
  "b.master": "Merge sort, binary search and many divide-and-conquer algorithms get their running time straight from a recurrence like this.",
  // Linear algebra
  "la.vec": "Game physics adds velocity to position every frame. In ML, word embeddings are vectors, and \"king − man + woman ≈ queen\" is vector arithmetic.",
  "la.dot": "Recommendation systems and semantic search rank items by dot products (cosine similarity) between embedding vectors.",
  "la.matvec": "A neural network layer computes a weight matrix times the input vector, plus a bias. Image filters and 2D rotations are matrix–vector products too.",
  "la.matmul": "Chaining transforms in graphics (rotate, then scale, then move) is matrix multiplication. GPUs exist largely to do it fast, which is why they train neural nets.",
  "la.det": "A zero determinant means a system of equations has no unique solution and the matrix can't be inverted. Graphics uses its sign to tell if a shape got flipped.",
  "la.eigen": "PageRank ranks web pages with the top eigenvector of the link matrix. PCA compresses data along the eigenvectors with the largest eigenvalues.",
  // Number theory
  "n.mod": "Hash tables put key k in slot k mod m. Clocks, weekdays, circular buffers and round-robin scheduling all wrap around with mod.",
  "n.gcd": "Reducing a 1920×1080 screen to its 16:9 aspect ratio divides by gcd = 120. RSA key setup runs Euclid's algorithm.",
  "n.divisors": "RSA's security rests on factoring huge numbers into primes being hard. Divisor counts also show up in hashing and in choosing grid layouts.",
  "n.powmod": "Fast powers mod m are the core step of RSA and Diffie–Hellman, the key exchange behind HTTPS. Computers never compute the giant power directly.",
  "n.inverse": "An RSA private key is a modular inverse. Inverses also undo affine ciphers, and finite-field inverses drive the error correction in QR codes.",
  // Graphs
  "g.count": "In a group chat of n people, the number of possible one-on-one pairs is $\\binom{n}{2}$. Connecting n machines with the fewest cables takes a tree of n − 1 links.",
  "g.degree": "A user's degree is their follower or friend count. Finding high-degree hubs spots influencers, critical routers, and single points of failure.",
  "g.path": "Maps apps find fastest routes with Dijkstra-style search, and internet routers pick paths the same way. BFS finds \"degrees of separation\" on social networks.",
  "g.bfs": "BFS finds shortest paths in unweighted graphs, like the fewest moves in a puzzle. DFS powers maze solving, cycle detection and ordering build dependencies.",
  "g.adj": "Graph libraries and graph neural networks store graphs as adjacency matrices. Powers of the matrix count paths, which is how some recommenders find friends of friends.",
  // Calculus for ML
  "d.power": "Every derivative an ML library computes breaks down into small rules like this one. Physics engines use it to get velocity from position.",
  "d.rules": "Autograd in PyTorch applies the product and quotient rules automatically to every multiply and divide in your model.",
  "d.chain": "Backpropagation is the chain rule applied layer by layer. The sigmoid's derivative $\\sigma(1 - \\sigma)$ shows up when you derive logistic regression and in every sigmoid layer.",
  "d.partial": "A model with a million weights has a million partial derivatives of its loss. Together they form the gradient that training follows.",
  "d.gd": "Training a neural network is this one update, $w \\leftarrow w - \\eta \\nabla L$, repeated millions of times. Picking the learning rate η is one of the first tuning knobs.",
};
