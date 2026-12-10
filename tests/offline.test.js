// Guards the offline requirement: every file the game loads must be in the
// service worker's precache list, and nothing may load from the network.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const sw = readFileSync(join(root, "sw.js"), "utf8");
const precache = [...sw.matchAll(/^\s+"([^"]+)",$/gm)].map((m) => m[1]);

function walk(dir) {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const rel = `${dir}/${name}`;
    return statSync(join(root, rel)).isDirectory() ? walk(rel) : [rel];
  });
}

test("every runtime file is precached", () => {
  const runtime = ["js", "css", "icons", "vendor/katex"].flatMap(walk)
    .filter((f) => !/LICENSE$|package\.json$/.test(f));
  for (const f of [...runtime, "index.html", "manifest.webmanifest"]) {
    assert.ok(precache.includes(f), `${f} is not in sw.js PRECACHE, so it won't work offline`);
  }
});

test("every precached file exists", () => {
  for (const f of precache) if (f !== "./") assert.ok(existsSync(join(root, f)), `${f} listed in sw.js but missing`);
});

test("no network URLs in game code", () => {
  for (const f of [...walk("js"), "index.html", "css/style.css", "manifest.webmanifest"]) {
    const src = readFileSync(join(root, f), "utf8");
    assert.ok(!/https?:\/\//.test(src), `${f} references a network URL`);
  }
});

test("every KaTeX woff2 font the CSS needs is shipped", () => {
  const css = readFileSync(join(root, "vendor/katex/katex.min.css"), "utf8");
  const fonts = new Set([...css.matchAll(/url\((fonts\/[^)]+\.woff2)\)/g)].map((m) => m[1]));
  assert.ok(fonts.size > 10);
  for (const f of fonts) assert.ok(precache.includes(`vendor/katex/${f}`), `${f} not precached`);
});
