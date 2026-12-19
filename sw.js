// Service worker: makes the game work with no signal.
// On install it downloads every file below into a cache on the phone; after
// that, every request is answered from the cache first.
//
// When you change any file, run `python tools/update_precache.py`: it rebuilds
// this list and bumps VERSION so phones fetch the new files.
// tests/offline.test.js fails if a game file is missing from this list.

const VERSION = "v19";
const CACHE = `rogueculus-${VERSION}`;

const PRECACHE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/style.css",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png",
  "js/calc.js",
  "js/content.js",
  "js/frac.js",
  "js/game.js",
  "js/graphview.js",
  "js/lessons/automata.js",
  "js/lessons/bigo.js",
  "js/lessons/boolean.js",
  "js/lessons/calculus.js",
  "js/lessons/counting.js",
  "js/lessons/foundations.js",
  "js/lessons/graphs.js",
  "js/lessons/index.js",
  "js/lessons/kit.js",
  "js/lessons/linalg.js",
  "js/lessons/logic.js",
  "js/lessons/numtheory.js",
  "js/lessons/probability.js",
  "js/lessons/recur.js",
  "js/lessons/relations.js",
  "js/lessons/stats.js",
  "js/lessons/trees.js",
  "js/main.js",
  "js/map.js",
  "js/mastery.js",
  "js/proofs.js",
  "js/rng.js",
  "js/save.js",
  "js/skills/automata.js",
  "js/skills/bigo.js",
  "js/skills/boolean.js",
  "js/skills/calculus.js",
  "js/skills/counting.js",
  "js/skills/foundations.js",
  "js/skills/graphs.js",
  "js/skills/index.js",
  "js/skills/linalg.js",
  "js/skills/logic.js",
  "js/skills/numtheory.js",
  "js/skills/probability.js",
  "js/skills/recur.js",
  "js/skills/relations.js",
  "js/skills/stats.js",
  "js/skills/trees.js",
  "js/skills/uses.js",
  "vendor/katex/fonts/KaTeX_AMS-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Caligraphic-Bold.woff2",
  "vendor/katex/fonts/KaTeX_Caligraphic-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Fraktur-Bold.woff2",
  "vendor/katex/fonts/KaTeX_Fraktur-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Main-Bold.woff2",
  "vendor/katex/fonts/KaTeX_Main-BoldItalic.woff2",
  "vendor/katex/fonts/KaTeX_Main-Italic.woff2",
  "vendor/katex/fonts/KaTeX_Main-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Math-BoldItalic.woff2",
  "vendor/katex/fonts/KaTeX_Math-Italic.woff2",
  "vendor/katex/fonts/KaTeX_SansSerif-Bold.woff2",
  "vendor/katex/fonts/KaTeX_SansSerif-Italic.woff2",
  "vendor/katex/fonts/KaTeX_SansSerif-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Script-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Size1-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Size2-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Size3-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Size4-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Typewriter-Regular.woff2",
  "vendor/katex/katex.min.css",
  "vendor/katex/katex.min.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("rogueculus-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(event.request).catch(() =>
        // Offline and not cached: fall back to the app shell for page loads.
        event.request.mode === "navigate" ? caches.match("index.html") : Response.error(),
      );
    }),
  );
});
