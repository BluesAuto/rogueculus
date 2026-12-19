// UI layer: turns the game state into HTML and turns taps into game calls.
// All game rules live in game.js and mastery.js; this file only displays them.

import * as G from "./game.js";
import { graphSvg } from "./graphview.js";
import { LESSONS } from "./lessons/index.js";
import { USES } from "./skills/uses.js";
import * as M from "./mastery.js";
import { ENEMIES, LEMMAS } from "./content.js";
import { TOPICS, SKILL_BY_ID, TOPIC_BY_ID } from "./skills/index.js";
import { reachable } from "./map.js";
import * as S from "./save.js";
import { evaluateExpression, parseAnswer } from "./frac.js";
import * as C from "./calc.js";

const app = document.getElementById("app");
let profile = S.loadProfile();
let run = S.loadRun();
let screen = "title"; // title | run | stats | settings
let typed = "";
let shownAt = null; // when the current problem appeared (for the optional speed bonus)
let armed = null; // button waiting for a second tap to confirm
let exportText = "";
let installPrompt = null;
let notesOpen = false; // showing the current skill's page during a fight
let notesReturn = "title"; // where the Notes library's Back button goes
let notesFrom = "problem"; // "problem" (peeked mid-question) or "feedback" (after a miss)
let libOpen = null; // which page is expanded in the Notes library
const lessonAt = {}; // skill id -> which worked-example step the lesson is showing
let picked = null; // { seed, i }: the option tapped on a choice problem, waiting for Sure or Guess
let calc = C.newCalc(); // the scratch calculator, kept per question (see calcContext)
let calcKey = null; // which question `calc` belongs to
let calcOpen = false;
let calcIn = false; // slide the panel in on the render that opens it
const confidenceOn = () => profile.settings.confidence !== false;

// ---------- helpers ----------

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Render $...$ as KaTeX. Punctuation right after a formula is kept on the same
// line as it, so a "?" never wraps onto a line of its own.
function texText(text, plain) {
  const parts = String(text).split("$");
  let out = "";
  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 0) { out += plain(parts[i]); continue; }
    const glue = (parts[i + 1] ?? "").match(/^[?.,;:!)]+/)?.[0] ?? "";
    if (glue) parts[i + 1] = parts[i + 1].slice(glue.length);
    const tex = window.katex.renderToString(parts[i], { throwOnError: false });
    out += glue ? `<span class="nobr">${tex}${esc(glue)}</span>` : tex;
  }
  return out;
}
const math = (text) => texText(text, esc);
// Like math(), plus `code` spans. Used for the "Where it's used" tips.
const rich = (text) => texText(text, (t) => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>"));

function persist() {
  S.save(profile, run);
}

let toastTimer = null;
function toast(msg) {
  const el = document.getElementById("toast");
  el.innerHTML = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function buzz(pattern) {
  if (profile.settings.haptics && navigator.vibrate) navigator.vibrate(pattern);
}

// Bars render at their previous width, then slide to the new one (see render()).
const lastPct = {};
function bar(cls, value, max, label) {
  const pct = Math.max(0, Math.min(100, (100 * value) / max));
  const from = lastPct[cls] ?? pct;
  lastPct[cls] = pct;
  return `<div class="bar ${cls}"><span style="width:${from}%" data-pct="${pct}"></span><label>${esc(label)}</label></div>`;
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// A number that floats up from an element: damage dealt, damage taken, healing.
function floatText(selector, text, cls, delay = 0) {
  if (reducedMotion()) return;
  const el = app.querySelector(selector);
  if (!el) return;
  const r = el.getBoundingClientRect();
  setTimeout(() => {
    const f = document.createElement("div");
    f.className = `float ${cls}`;
    f.textContent = text;
    f.style.left = `${r.left + r.width / 2}px`;
    f.style.top = `${r.top + r.height / 3}px`;
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 1000);
  }, delay);
}

function hurtFlash() {
  const v = document.getElementById("vignette");
  v.classList.remove("flash");
  void v.offsetWidth;
  v.classList.add("flash");
}

function confirmButton(id, label, armedLabel, cls = "danger") {
  return `<button class="${cls}" data-act="confirm" data-id="${id}">${armed === id ? armedLabel : label}</button>`;
}

// ---------- enemy placeholder art ----------

function portrait(enemyId) {
  const e = ENEMIES[enemyId];
  if (e.art) return `<img src="${esc(e.art)}" alt="${esc(e.name)}">`;
  const c = e.color;
  const body = {
    square: `<rect x="14" y="14" width="72" height="72" rx="10" fill="${c}"/>`,
    twin: `<circle cx="38" cy="52" r="30" fill="${c}" opacity="0.75"/><circle cx="62" cy="52" r="30" fill="${c}" opacity="0.75"/>`,
    diamond: `<polygon points="50,6 94,50 50,94 6,50" fill="${c}"/>`,
    circle: `<circle cx="50" cy="50" r="40" fill="${c}"/><text x="50" y="78" font-size="16" text-anchor="middle" fill="#000000">⚂</text>`,
    eye: `<ellipse cx="50" cy="50" rx="44" ry="28" fill="${c}"/>`,
    spikes: `<polygon points="50,4 61,36 96,36 68,56 79,92 50,70 21,92 32,56 4,36 39,36" fill="${c}"/>`,
    crown: `<polygon points="8,86 8,28 30,50 50,14 70,50 92,28 92,86" fill="${c}"/>`,
    triangle: `<polygon points="50,6 96,90 4,90" fill="${c}"/>`,
    ring: `<circle cx="50" cy="50" r="40" fill="none" stroke="${c}" stroke-width="16"/><circle cx="50" cy="50" r="24" fill="${c}" opacity="0.35"/>`,
    hex: `<polygon points="50,4 90,27 90,73 50,96 10,73 10,27" fill="${c}"/>`,
    graph: `<g stroke="${c}" stroke-width="6"><line x1="22" y1="26" x2="78" y2="26"/><line x1="22" y1="26" x2="50" y2="80"/><line x1="78" y1="26" x2="50" y2="80"/></g><circle cx="22" cy="26" r="16" fill="${c}"/><circle cx="78" cy="26" r="16" fill="${c}"/><circle cx="50" cy="66" r="30" fill="${c}"/>`,
    slope: `<path d="M4,94 C16,94 18,30 50,22 C70,17 84,14 96,12 L96,96 L4,96 Z" fill="${c}"/>`,
    horn: `<path d="M4,44 Q52,46 96,6 L96,94 Q52,54 4,56 Z" fill="${c}"/><ellipse cx="96" cy="50" rx="5" ry="44" fill="${c}" opacity="0.6"/>`,
    bell: `<path d="M2,92 C26,92 34,14 50,14 C66,14 74,92 98,92 Z" fill="${c}"/>`,
    bars: `<rect x="6" y="36" width="30" height="58" fill="${c}"/><rect x="36" y="12" width="28" height="82" fill="${c}"/><rect x="64" y="48" width="30" height="46" fill="${c}"/><g stroke="#000000" stroke-width="2" opacity="0.3"><line x1="36" y1="36" x2="36" y2="94"/><line x1="64" y1="48" x2="64" y2="94"/></g>`,
    stairs: `<polygon points="4,96 4,70 26,70 26,44 50,44 50,24 74,24 74,4 96,4 96,96" fill="${c}"/>`,
    loop: `<path d="M50,10 A40,40 0 1,1 16,29" fill="none" stroke="${c}" stroke-width="14"/><polygon points="2,24 30,20 18,46" fill="${c}"/><circle cx="50" cy="50" r="26" fill="${c}" opacity="0.35"/>`,
    domino: `<rect x="14" y="10" width="40" height="76" rx="6" fill="${c}" opacity="0.5" transform="rotate(-16 34 86)"/><rect x="26" y="8" width="50" height="88" rx="7" fill="${c}"/><line x1="30" y1="34" x2="72" y2="34" stroke="#000000" stroke-width="2" opacity="0.35"/><g fill="#000000" opacity="0.35"><circle cx="40" cy="21" r="4"/><circle cx="62" cy="21" r="4"/></g>`,
    arrows: `<g stroke="${c}" stroke-width="5"><line x1="14" y1="20" x2="40" y2="34"/><line x1="14" y1="84" x2="40" y2="72"/></g><circle cx="14" cy="20" r="10" fill="${c}"/><circle cx="14" cy="84" r="10" fill="${c}"/><circle cx="56" cy="54" r="34" fill="${c}"/>`,
    nested: `<circle cx="50" cy="50" r="46" fill="${c}" opacity="0.45"/><circle cx="50" cy="56" r="30" fill="${c}"/><g fill="${c}"><circle cx="20" cy="22" r="5"/><circle cx="80" cy="22" r="5"/><circle cx="50" cy="12" r="5"/></g>`,
    tree: `<rect x="42" y="66" width="16" height="30" rx="3" fill="${c}"/><circle cx="50" cy="44" r="38" fill="${c}"/>`,
    hydra: `<g stroke="${c}" stroke-width="9" stroke-linecap="round"><line x1="50" y1="60" x2="16" y2="22"/><line x1="50" y1="60" x2="50" y2="16"/><line x1="50" y1="60" x2="84" y2="22"/></g><g fill="${c}"><circle cx="16" cy="20" r="10"/><circle cx="50" cy="13" r="10"/><circle cx="84" cy="20" r="10"/></g><ellipse cx="50" cy="68" rx="38" ry="28" fill="${c}"/>`,
    gate: `<g stroke="${c}" stroke-width="5"><line x1="0" y1="34" x2="12" y2="34"/><line x1="0" y1="66" x2="12" y2="66"/><line x1="84" y1="50" x2="100" y2="50"/></g><path d="M10,14 H48 A36,36 0 0 1 48,86 H10 Z" fill="${c}"/>`,
    inverter: `<polygon points="6,8 80,50 6,92" fill="${c}"/><circle cx="88" cy="50" r="9" fill="${c}"/>`,
    states: `<polygon points="0,42 14,56 0,70" fill="${c}"/><circle cx="54" cy="56" r="38" fill="${c}"/><circle cx="54" cy="56" r="29" fill="none" stroke="#000000" stroke-opacity="0.3" stroke-width="3"/>`,
    star: `<g stroke="${c}" stroke-width="16" stroke-linecap="round"><line x1="50" y1="10" x2="50" y2="90"/><line x1="15" y1="30" x2="85" y2="70"/><line x1="15" y1="70" x2="85" y2="30"/></g><circle cx="50" cy="50" r="26" fill="${c}"/>`,
    tape: `<polygon points="40,4 60,4 50,22" fill="${c}"/><rect x="2" y="30" width="96" height="46" rx="4" fill="${c}"/><g stroke="#000000" stroke-opacity="0.3" stroke-width="2"><line x1="26" y1="30" x2="26" y2="76"/><line x1="74" y1="30" x2="74" y2="76"/></g>`,
    hotel: `<rect x="16" y="8" width="68" height="88" rx="5" fill="${c}"/><g fill="#000000" opacity="0.35"><rect x="26" y="16" width="10" height="10"/><rect x="45" y="16" width="10" height="10"/><rect x="64" y="16" width="10" height="10"/><rect x="26" y="74" width="10" height="10"/><rect x="64" y="74" width="10" height="10"/></g>`,
  }[e.shape];
  const eyes = e.shape === "eye"
    ? `<circle cx="50" cy="50" r="13" fill="#000000"/><circle cx="54" cy="46" r="4" fill="#fff"/>`
    : `<circle cx="38" cy="54" r="6" fill="#000000"/><circle cx="62" cy="54" r="6" fill="#000000"/><circle cx="40" cy="52" r="2" fill="#fff"/><circle cx="64" cy="52" r="2" fill="#fff"/>`;
  return `<svg viewBox="0 0 100 100" aria-label="${esc(e.name)}">${body}${eyes}</svg>`;
}

// ---------- screens ----------

function titleScreen() {
  const hasRun = run && run.phase !== "over";
  return `
  <section class="title-screen grow stack">
    <h1>Rogueculus</h1>
    <p class="tagline">Descend the library. Defeat the Fallacies.</p>
    <p class="muted small">${TOPICS.map((t) => esc(t.name)).join(" · ")}</p>
    <p class="muted small">Runs: ${profile.runsCompleted} · Wins: ${profile.runsWon}${profile.longRunsWon ? ` · Long-run wins: ${profile.longRunsWon}` : ""}</p>
    <div class="menu">
      ${hasRun ? `<button class="primary" data-act="continue">Continue ${run.floors > 1 ? `long run (floor ${run.floor} of ${run.floors})` : "run"}</button>` : ""}
      ${hasRun ? confirmButton("newrun", "New run (abandons current)", "Tap again to abandon and start over", "") : `<button class="primary" data-act="newrun">New run</button>`}
      ${hasRun ? confirmButton("newlong", `Long run: ${G.LONG_FLOORS} floors (abandons current)`, "Tap again to abandon and start a long run", "") : `<button data-act="newlong">Long run: ${G.LONG_FLOORS} floors, ${G.LONG_FLOORS} Paradoxes</button>`}
      <button data-act="library">Notes</button>
      <button data-act="screen" data-to="stats">Mastery</button>
      <button data-act="screen" data-to="settings">Settings and backup</button>
      ${installPrompt ? `<button class="ghost" data-act="install">Install app</button>` : ""}
    </div>
    <p class="muted small">Works offline once loaded. Install it from your browser menu (Add to Home screen) for the best experience.</p>
  </section>`;
}

function hud() {
  const chips = run.lemmas.map((id) => `<button class="chip" data-act="lemma" data-id="${id}">${esc(LEMMAS[id].name)}</button>`).join("");
  return `<div class="hud">${bar("hp", run.hp, run.maxHp, `HP ${run.hp}/${run.maxHp}`)}<div class="lemmas">${chips}</div></div>`;
}

const GLYPH = { fight: "⚔", elite: "☠", rest: "✚", cache: "❖", boss: "♛" };

function mapScreen() {
  const W = 300, rowH = 74, top = 34;
  const H = top * 2 + rowH * (run.map.rows - 1);
  const pos = (n) => [n.type === "boss" ? W / 2 : 60 + n.lane * 90, top + n.row * rowH];
  const open = new Set(reachable(run.map, run.at));
  const visited = new Set(run.path);
  let edges = "", nodes = "";
  for (const n of run.map.nodes) {
    const [x1, y1] = pos(n);
    for (const m of n.next) {
      const [x2, y2] = pos(run.map.nodes[m]);
      const taken = visited.has(n.id) && visited.has(m) && run.path.indexOf(m) === run.path.indexOf(n.id) + 1;
      edges += `<line class="edge${taken ? " taken" : ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    }
  }
  for (const n of run.map.nodes) {
    const [x, y] = pos(n);
    const cls = ["node", visited.has(n.id) ? "visited" : "", n.id === run.at ? "current" : "", open.has(n.id) ? "open" : ""].join(" ");
    const r = n.type === "boss" ? 24 : 19;
    nodes += `<g class="${cls}" ${open.has(n.id) ? `data-act="enter" data-id="${n.id}" role="button" aria-label="${n.type}"` : ""}>
      <circle cx="${x}" cy="${y}" r="${r}"/><text x="${x}" y="${y}">${GLYPH[n.type]}</text></g>`;
  }
  return `
    ${hud()}
    ${run.floors > 1 ? `<p class="floor center">Floor ${run.floor} of ${run.floors}${run.floor === run.floors ? " · charged hits come faster here" : ""}</p>` : ""}
    <p class="muted small center">Pick your next room. Glowing rooms are reachable.</p>
    <div class="map-wrap"><svg class="map" viewBox="0 0 ${W} ${H}">${edges}${nodes}</svg></div>
    <div class="legend"><span>⚔ Fallacy</span><span>☠ Elite</span><span>✚ Rest</span><span>❖ Cache</span><span>♛ Paradox</span></div>
    <div class="row"><button class="ghost grow" data-act="screen" data-to="title">Menu</button><button class="ghost grow" data-act="library">Notes</button>${confirmButton("abandon", "Abandon run", "Tap again to abandon")}</div>`;
}

function enemyCard() {
  const f = run.fight, e = ENEMIES[f.enemyId];
  const left = f.chargeEvery - (f.turn % f.chargeEvery);
  return `
  <div class="card enemy">
    <div class="portrait${f.outcome === "won" ? " defeated" : ""}" id="portrait">${portrait(f.enemyId)}</div>
    <div class="info">
      <h3>${esc(e.name)}</h3>
      ${bar("enemy", f.hp, f.maxHp, `${f.hp}/${f.maxHp}`)}
      <span class="intent">⚡ Charged hit (${f.charge}) in ${left} answer${left === 1 ? "" : "s"} · a miss hits for ${f.atk}</span>
    </div>
  </div>
  ${f.turn === 0 && !f.feedback ? `<p class="taunt">“${esc(e.taunt)}”</p>` : ""}
  ${f.turn === 0 && !f.feedback && f.studied?.length ? `<p class="studied">It has studied your mistakes: ${f.studied.map((id) => esc(SKILL_BY_ID[id].name)).join(", ")}.</p>` : ""}`;
}

// The worked-example page for a skill: shown when you first meet it, in the
// Notes library, and from the Notes button during a fight.
function pageBody(skill) {
  const pr = skill.primer;
  const draw = LESSONS[skill.id];
  const n = pr.steps.length;
  const k = Math.min(lessonAt[skill.id] ?? 0, n - 1);
  const go = (i, label, cls = "") => `<button class="${cls}" data-act="lstep" data-skill="${skill.id}" data-i="${i}">${label}</button>`;
  const steps = pr.steps.map((st, i) =>
    `<li class="${i === k ? "now" : i < k ? "done" : ""}" data-act="lstep" data-skill="${skill.id}" data-i="${i}">${math(st)}</li>`).join("");
  const nav = draw
    ? `<div class="lesson-nav">${go(k, "↻ Replay", "ghost")}${k < n - 1 ? go(k + 1, "Next step ▸") : go(0, "Watch from the start")}</div>`
    : "";
  return `
    <p>${math(pr.problem)}</p>
    ${figure(pr)}
    <div class="lesson-wrap">${draw ? draw(k) : ""}<ol class="lesson-steps">${steps}</ol>${nav}</div>
    <p><strong>Answer:</strong> ${esc(pr.answer)}</p>
    ${USES[skill.id] ? `<div class="use"><span class="label">Where it's used</span>${rich(USES[skill.id])}</div>` : ""}`;
}

function primerCard() {
  const skill = SKILL_BY_ID[run.fight.problem.skillId];
  return `
  <div class="card primer stack">
    <span class="label">New page · ${esc(TOPIC_BY_ID[skill.topic].name)}</span>
    <h2>${esc(skill.primer.title)}</h2>
    ${pageBody(skill)}
    <button class="primary" data-act="primer">Got it. Show me one.</button>
  </div>`;
}

function notesCard() {
  const skill = SKILL_BY_ID[run.fight.problem.skillId];
  const cost = profile.settings.notesCost === true;
  return `
  <div class="card primer stack">
    <span class="label">Notes · ${esc(TOPIC_BY_ID[skill.topic].name)}</span>
    <h2>${esc(skill.primer.title)}</h2>
    ${pageBody(skill)}
    ${cost && notesFrom === "problem" ? `<p class="small notes">This answer now counts as assisted: half damage, no mastery gain.</p>` : ""}
    <button class="primary" data-act="closenotes">${notesFrom === "problem" ? "Back to the problem" : "Back"}</button>
  </div>`;
}

function notesScreen() {
  const open = new Set(M.unlockedSkills(profile));
  const sections = TOPICS.filter((t) => t.skills.some((sk) => open.has(sk.id))).map((t) => {
    const items = t.skills.filter((sk) => open.has(sk.id)).map((sk) => `
      <button class="library-item${libOpen === sk.id ? " open" : ""}" data-act="libitem" data-skill="${sk.id}">${esc(sk.primer.title)}</button>
      ${libOpen === sk.id ? `<div class="stack">${pageBody(sk)}</div>` : ""}`).join("");
    return `<div class="card"><h3>${esc(t.name)}</h3>${items}</div>`;
  }).join("");
  return `
  <div class="row"><h2 class="grow">Notes</h2><button class="ghost" data-act="closelibrary">Back</button></div>
  <p class="small muted">Every page you've unlocked. Tap one to open it. New skills add pages here as they unlock.</p>
  ${sections}`;
}

function tierDots(t) {
  return "●".repeat(t) + "○".repeat(3 - t);
}

const KEYS = ["7", "8", "9", "/", "⌫", "4", "5", "6", "×", "(", "1", "2", "3", "−", ")", "0", ".", "^", "+", "!"];
const KEY_LABEL = { "⌫": "delete", "/": "divide or fraction", "×": "times", "−": "minus", "^": "power", "!": "factorial" };
const KEY_CHAR = { "×": "*", "−": "-" };
const EXPR_ONLY = ["×", "(", ")", "^", "+", "!"];

// Show * and - as × and − while typing.
const pretty = (t) => t.replace(/\*/g, "×").replace(/-/g, "−");

// If the input is an expression (not just a number), show what it evaluates to.
function preview(t) {
  if (/^-?(\d+(\/\d+)?|\d*\.\d+)$/.test(t)) return "";
  const v = evaluateExpression(t);
  if (!v) return "";
  return `<span class="preview"> = ${v.isInt() ? v.toString() : window.katex.renderToString(v.tex())}</span>`;
}

// What sits under a question: a code block, a TeX table such as a K-map or a
// transition table (`display`), and a drawn graph or tree.
function figure(p) {
  return (p.code ? `<pre class="code">${esc(p.code)}</pre>` : "") +
    (p.display ? `<div class="display">${window.katex.renderToString(p.display, { throwOnError: false, displayMode: true })}</div>` : "") +
    (p.graph ? graphSvg(p.graph) : "");
}

function problemCard() {
  const f = run.fight;
  const skill = SKILL_BY_ID[f.problem.skillId];
  const p = G.problemOf(f.problem);
  const meta = `<div class="meta"><span>${esc(TOPIC_BY_ID[skill.topic].name)} · ${esc(skill.name)}</span><span title="difficulty">${tierDots(f.problem.tier)}</span></div>`;
  const notesBtn = `<button class="ghost notes-btn" data-act="notes">📖 Notes${f.problem.peeked ? " (opened)" : ""}</button>`;
  const reroll = G.canReroll(run) ? `<button class="ghost small" data-act="reroll">Change of Variables: reroll</button>` : "";
  const code = figure(p);
  const conf = confidenceOn();
  if (skill.kind === "choice") {
    const sel = picked?.seed === f.problem.seed ? picked.i : null;
    const opts = p.choices.map((c, i) => conf
      ? `<button class="${sel === i ? "picked" : ""}" data-act="pick" data-i="${i}" aria-pressed="${sel === i}">${math(c)}</button>`
      : `<button data-act="choose" data-i="${i}">${math(c)}</button>`).join("");
    const calls = conf ? callButtons("choose", sel === null, sel ?? "") : "";
    return `
    <div class="card problem">${meta}<div class="prompt">${math(p.prompt)}</div>${code}${notesBtn}</div>
    <div class="input-zone"><div class="choices${p.choiceStyle ? ` ${p.choiceStyle}` : ""}">${opts}</div>
    ${calls}${reroll}</div>`;
  }
  const card = `<div class="card problem">${meta}<div class="prompt">${math(p.prompt)}</div>${code}${notesBtn}</div>`;
  if (calcOpen) return `${card}<div class="input-zone">${calcPanel(skill, true)}</div>`;
  return `
  ${card}
  <div class="input-zone">
  <div class="answer-row">
    <div class="answer-line ${typed ? "" : "empty"}">${typed ? `${esc(pretty(typed))}${skill.numbersOnly ? "" : preview(typed)}` : skill.numbersOnly ? "Plain number or fraction only" : "Number, fraction or expression"}</div>
    ${calcButton(skill)}
  </div>
  <div class="keypad">
    ${KEYS.map((k) => {
      const off = skill.numbersOnly && EXPR_ONLY.includes(k);
      return `<button data-act="key" data-k="${k}" class="${/[0-9.]/.test(k) ? "" : "op"}" aria-label="${KEY_LABEL[k] ?? k}" ${off ? "disabled" : ""}>${k}</button>`;
    }).join("")}
    ${conf ? `<div class="submit">${callButtons("submit", !typed)}</div>` : `<button class="primary submit" data-act="submit" ${typed ? "" : "disabled"}>Attack</button>`}
  </div>
  ${reroll}</div>`;
}

// Sure or Guess: the two ways to commit an answer when the setting is on.
function callButtons(act, disabled, i = "") {
  const off = disabled ? "disabled" : "";
  return `<div class="calls">
    <button class="guess" data-act="${act}" data-call="guess" data-i="${i}" ${off}>Guess<span>no risk, no mastery gain</span></button>
    <button class="primary" data-act="${act}" data-call="sure" data-i="${i}" ${off}>Sure<span>+${G.SURE_BONUS} damage, +${G.SURE_PENALTY} if wrong</span></button>
  </div>`;
}

// ---------- the scratch calculator ----------

// The calculator belongs to the question on screen: a typed-answer problem or
// a broken proof. Its key changes with the question, which starts a fresh one.
function calcContext() {
  const f = run?.fight;
  if (screen !== "run" || run.phase !== "fight" || !f) return null;
  if (f.parry?.active) return f.parry.chosen == null ? { key: `p${f.parry.seed}`, skill: SKILL_BY_ID[f.parry.skillId] } : null;
  if (f.showPrimer || f.feedback) return null;
  const skill = SKILL_BY_ID[f.problem.skillId];
  return skill.kind === "numeric" ? { key: `q${f.problem.seed}`, skill } : null;
}

// Skills marked numbersOnly (order of operations, fractions, exponents,
// binary) get no calculator: there the arithmetic is the question.
function calcButton(skill, cls = "calc-btn") {
  const label = cls === "calc-btn" ? "🧮<span>Calc</span>" : "🧮 Calculator";
  return skill.numbersOnly
    ? `<button class="${cls} off" data-act="calcoff" aria-label="Calculator, off for this skill">${label}</button>`
    : `<button class="${cls}" data-act="calc" aria-label="Open the calculator">${label}</button>`;
}

const CALC_FN = [
  ["C(n,k)", "C", "n choose k"], ["P(n,k)", "P", "permutations, k of n"], ["√x", "R", "square root"],
  ["x²", "sq", "squared"], ["log₂x", "L", "log base 2"], ["log(b,x)", "G", "log base b of x"],
  ["mod", "%", "mod"], ["gcd", "g", "greatest common divisor"], ["lcm", "l", "least common multiple"],
  ["floor", "f", "floor"], ["ceil", "c", "ceiling"], [",", ",", "comma"],
].map(([label, k, aria]) => [label, k, "fx", aria]);
const CALC_MAIN = [
  ["AC", "clear", "fn", "clear all"], ["(", "(", "op"], [")", ")", "op"], ["^", "^", "op", "power"], ["⌫", "back", "fn", "delete"],
  ["7", "7"], ["8", "8"], ["9", "9"], ["!", "!", "op", "factorial"], ["/", "/", "op", "divide"],
  ["4", "4"], ["5", "5"], ["6", "6"], ["Ans", "ans", "fn", "last result"], ["×", "*", "op", "times"],
  ["1", "1"], ["2", "2"], ["3", "3"], [".", ".", "", "point"], ["−", "-", "op", "minus"],
  ["0", "0", "wide"], ["=", "=", "eq wide", "equals"], ["+", "+", "op", "plus"],
];

// 42, 91/216 as a fraction, ≈ 1.41421, or ≈ 9.33262 × 10^155 for huge whole numbers.
function calcValue(v) {
  if (v.f?.isInt()) {
    const s = v.f.toString(), digits = s.replace("-", "");
    if (digits.length <= 15) return esc(s);
    return window.katex.renderToString(`\\approx ${s[0] === "-" ? "-" : ""}${digits[0]}.${digits.slice(1, 6)} \\times 10^{${digits.length - 1}}`);
  }
  if (C.showsAsFraction(v)) return window.katex.renderToString(v.f.tex());
  return esc(C.decimalText(v));
}

function calcPanel(skill, withUse) {
  const c = calc;
  const locked = new Set(C.LOCKED[skill.id] ?? []);
  const v = C.current(c);
  const plain = (val) => (val.f ? val.f.toString() : C.decimalText(val));
  const tape = c.tape.slice(-2).map((t, j, shownTape) => {
    const i = c.tape.length - shownTape.length + j;
    return `<button class="tape-line" data-act="ctape" data-i="${i}" aria-label="Reuse ${esc(plain(t.v))}"><span>${esc(C.shown(t.expr))} =</span> <strong>${esc(plain(t.v))}</strong></button>`;
  }).join("");
  let top, under = "";
  if (c.fresh) {
    top = calcValue(c.ans);
    if (C.showsAsFraction(c.ans) && !c.ans.f.isInt()) under = esc(C.decimalText(c.ans));
  } else if (c.expr) {
    top = esc(C.shown(c.expr));
    // "= 42", "= 91/216 ≈ 0.421296", or just "≈ 1.41421" when it isn't exact.
    const plainExact = v?.f && (v.f.isInt() ? v.f.toString().replace("-", "").length <= 15 : C.showsAsFraction(v));
    if (v) under = plainExact ? `= ${calcValue(v)} ${esc(C.decimalText(v))}` : calcValue(v);
  }
  const key = ([label, k, cls = "", aria]) => {
    const off = locked.has(k);
    return `<button class="${cls}${off ? " locked" : ""}" data-act="${off ? "clocked" : "ckey"}" data-k="${esc(k)}" data-label="${esc(label)}" aria-label="${esc(aria ?? label)}${off ? ", locked on this skill" : ""}">${label}</button>`;
  };
  const useText = v ? C.answerText(v) : "";
  const canUse = v && !/e/.test(useText);
  const use = withUse
    ? `<button class="primary use" data-act="cuse" ${canUse ? "" : "disabled"}><strong>${canUse ? `Use ${esc(pretty(useText))}` : "Use result"}</strong><span>puts it in your answer</span></button>`
    : "";
  return `
  <div class="card calc${calcIn ? " calc-in" : ""}" role="group" aria-label="Calculator">
    ${tape ? `<div class="tape">${tape}</div>` : ""}
    <div class="calc-screen">
      <div class="calc-top${top ? "" : " empty"}">${top || "Scratch work. Nothing here is submitted."}</div>
      <div class="calc-under${c.error ? " err" : ""}">${c.error ? esc(c.error) : under}</div>
    </div>
    <div class="calc-fn">${CALC_FN.map(key).join("")}</div>
    <div class="calc-keys">${CALC_MAIN.map(key).join("")}</div>
    <div class="calc-foot${withUse ? "" : " solo"}"><button class="ghost" data-act="cclose">Close</button>${use}</div>
  </div>`;
}

// While the calculator is open it takes the enemy card's room, so the
// question stays on screen. This strip keeps the fight in view.
function enemyStrip() {
  const f = run.fight;
  return `<div class="enemy-strip"><span>${esc(ENEMIES[f.enemyId].name)}</span>${bar("enemy", f.hp, f.maxHp, `${f.hp}/${f.maxHp}`)}</div>`;
}

function feedbackCard() {
  const f = run.fight, fb = f.feedback;
  const skill = SKILL_BY_ID[f.problem.skillId];
  const p = G.problemOf(f.problem);
  const answerTex = skill.kind === "choice" ? p.choices[p.correct] : `$${p.answer.tex()}$`;
  let yours = skill.kind === "choice" ? p.choices[fb.input] : esc(pretty(fb.input));
  if (skill.kind !== "choice") {
    const v = evaluateExpression(fb.input);
    if (v && !/^-?\d+$/.test(fb.input)) yours += ` (which is ${math(`$${v.tex()}$`)})`;
  }
  const lines = [];
  if (fb.correct) {
    lines.push(`<div class="verdict good"><span class="check">✓</span> Correct. You deal ${fb.dealt}.</div>`);
    if (!/^-?\d+$/.test(String(fb.input)) && skill.kind !== "choice") lines.push(`<p class="small muted">You answered ${yours}.</p>`);
  } else {
    lines.push(`<div class="verdict bad">Not quite.</div>`);
    lines.push(`<p>You answered ${yours}. The answer is ${math(answerTex)}.</p>`);
    if (p.graph || p.display) lines.push(figure({ ...p, code: null }));
    lines.push(`<ol>${p.solution.map((s) => `<li>${math(s)}</li>`).join("")}</ol>`);
    if (fb.sureWrong) lines.push(`<p class="sure-wrong">You were sure, so the hit lands ${G.SURE_PENALTY} harder. A confident mistake is the one worth fixing: this skill comes back after just one other problem.</p>`);
    if (LESSONS[skill.id]) lines.push(`<button class="${fb.sureWrong ? "primary" : "ghost"}" data-act="lesson">▶ Watch the worked example</button>`);
    lines.push(`<p class="muted small">${fb.taken ? `The Fallacy hits you for ${fb.taken}.` : "No damage taken."}${fb.sureWrong ? "" : " This skill will come back soon with new numbers."}</p>`);
  }
  if (fb.notes.length) lines.push(`<p class="notes">${fb.notes.map(esc).join(" · ")}</p>`);
  if (fb.chargeTaken) lines.push(`<p>⚡ Charged attack: you take ${fb.chargeTaken}.</p>`);
  if (fb.chargeBlocked) lines.push(`<p class="notes">⚡ Charged attack cancelled by Orthogonality.</p>`);
  if (fb.parryPending) lines.push(`<p class="charge">⚡ The Fallacy charges with a proof. Find its first wrong step to parry the ${f.parry.charge}-damage hit.</p>`);
  for (const u of fb.unlocks) {
    lines.push(`<div class="card unlock small">${u.kind === "topic" ? `New topic unlocked: <strong>${esc(u.name)}</strong>` : `New skill unlocked: <strong>${esc(u.name)}</strong>`}</div>`);
  }
  const label = fb.parryPending ? "Face the proof" : nextLabel(f);
  const quiet = fb.sureWrong && LESSONS[skill.id] && !fb.parryPending;
  return `<div class="card feedback">${lines.join("")}<button class="${quiet ? "" : "primary"}" data-act="next">${label}</button></div>`;
}

function nextLabel(f) {
  return f.outcome === "lost" ? "Fall in the stacks" : f.outcome === "won" ? (ENEMIES[f.enemyId].boss ? "Claim victory" : "Victory: choose a reward") : "Next problem";
}

// A broken proof: the Fallacy's flawed solution. Tap the first wrong step.
function parryCard() {
  const f = run.fight, par = f.parry;
  const pr = G.proofOf(par);
  const skill = SKILL_BY_ID[par.skillId];
  const done = par.chosen != null;
  const code = figure(pr.problem);
  const steps = pr.steps.map((st, i) => {
    const body = `<span class="num">${i + 1}</span><span>${math(st)}</span>`;
    if (!done) return `<button class="proof-step" data-act="parry" data-i="${i}">${body}</button>`;
    const cls = i === pr.bad ? "bad" : i === par.chosen ? "missed" : i > pr.bad ? "after" : "";
    return `<div class="proof-step ${cls}">${body}${i === pr.bad ? `<span class="tag">first wrong step</span>` : i === par.chosen ? `<span class="tag">your pick</span>` : ""}</div>`;
  }).join("");
  const result = !done ? "" : `
    <div class="verdict ${par.caught ? "good" : "bad"}">${par.caught ? `Parried. You counter for ${par.dealt}.` : `The proof gets through. You take ${par.taken}.`}</div>
    <p><strong>Step ${pr.bad + 1}</strong> is where it breaks. ${math(pr.why)}</p>
    <p>The true answer is ${math(`$${pr.problem.answer.tex()}$`)}, not ${math(`$${pr.claimed.tex()}$`)}.</p>
    <button class="primary" data-act="next">${nextLabel(f)}</button>`;
  return `
  <div class="card parry">
    <div class="meta"><span>⚡ Broken proof · ${esc(TOPIC_BY_ID[skill.topic].name)} · ${esc(skill.name)}</span></div>
    <div class="prompt">${math(pr.problem.prompt)}</div>${code}
    ${done ? "" : `<p class="small muted">The Fallacy's solution says the answer is ${math(`$${pr.claimed.tex()}$`)}. Tap the first step that's wrong.</p>`}
    <div class="proof-steps">${steps}</div>
    ${done || calcOpen ? "" : calcButton(skill, "ghost calc-wide")}
    ${result}
  </div>`;
}

function fightScreen() {
  const f = run.fight;
  let body;
  if (f.parry?.active) body = parryCard() + (calcOpen ? `<div class="input-zone">${calcPanel(SKILL_BY_ID[f.parry.skillId], false)}</div>` : "");
  else if (f.showPrimer) body = primerCard();
  else if (notesOpen) body = notesCard();
  else if (f.feedback) body = feedbackCard();
  else body = problemCard();
  return `${hud()}${calcOpen && !notesOpen ? enemyStrip() : enemyCard()}${body}`;
}

function rewardScreen() {
  const title = {
    fight: "The Fallacy dissolves. A page remains.",
    elite: "The Elite falls (+3 max HP). Choose a page.",
    cache: "A forgotten cache of pages.",
    boss: `The Paradox unravels. You recover ${run.reward.healed} HP and descend to floor ${run.floor} of ${run.floors}. Take a page for the way down.`,
  }[run.reward.kind];
  const opts = run.reward.options.map((o, i) => {
    if (o.kind === "lemma") return `<button class="reward" data-act="reward" data-i="${i}"><strong>${esc(LEMMAS[o.id].name)}</strong><span class="small">${esc(LEMMAS[o.id].text)}</span></button>`;
    if (o.kind === "heal") return `<button class="reward" data-act="reward" data-i="${i}"><strong>Patch</strong><span class="small">Heal ${o.amount} HP.</span></button>`;
    return `<button class="reward" data-act="reward" data-i="${i}"><strong>Margin</strong><span class="small">+${o.amount} max HP (and heal ${o.amount}).</span></button>`;
  }).join("");
  return `${hud()}<h2>${esc(title)}</h2><div class="stack">${opts}</div><button class="ghost" data-act="reward" data-i="-1">Skip</button>`;
}

function restScreen() {
  return `${hud()}<div class="card stack center"><h2>A quiet reading room</h2><p>You rest among the stacks and recover ${run.restHealed} HP.</p><button class="primary" data-act="rest">Move on</button></div>`;
}

function overScreen() {
  const r = run.result;
  const total = r.correct + r.wrong;
  const pct = total ? Math.round((100 * r.correct) / total) : 0;
  const mins = Math.floor(r.durationMs / 60000), secs = Math.round((r.durationMs % 60000) / 1000);
  return `
  <div class="card stack center">
    <h2>${r.won ? (r.floors > 1 ? `All ${r.floors} Paradoxes unravel.` : "The Paradox unravels.") : "You fall in the stacks."}</h2>
    <p>${r.floors > 1 ? (r.won ? "Long run won." : `Long run lost on floor ${r.floor} of ${r.floors}.`) : r.won ? "Run won." : "Run lost."} ${r.correct} of ${total} answered correctly (${pct}%) in ${mins}m ${secs}s.</p>
    ${r.lemmas.length ? `<p class="muted small">Pages: ${r.lemmas.map((id) => esc(LEMMAS[id].name)).join(", ")}</p>` : ""}
    ${r.missed?.length ? `<div class="fixed-list"><p>Mistakes fixed this run: <strong>${r.fixed.length} of ${r.missed.length}</strong></p><p class="small">${r.missed.map((id) => `<span class="${r.fixed.includes(id) ? "fixed" : "unfixed"}">${r.fixed.includes(id) ? "✓" : "○"} ${esc(SKILL_BY_ID[id].name)}</span>`).join(" ")}</p></div>` : ""}
    <p class="muted small">Your mastery is saved. Skills you missed will come up more next run.</p>
    <button class="primary" data-act="newrun">New run</button>
    <button data-act="newlong">Long run: ${G.LONG_FLOORS} floors</button>
    <button data-act="screen" data-to="stats">Mastery</button>
    <button class="ghost" data-act="screen" data-to="title">Menu</button>
  </div>`;
}

function statsScreen() {
  const sections = TOPICS.map((t) => {
    const unlocked = M.isTopicUnlocked(profile, t.id);
    const acc = M.topicAccuracy(profile, t.id);
    let status = "";
    if (!unlocked) {
      const req = M.topicAccuracy(profile, t.requires);
      status = `<p class="small muted">Locked. Unlocks at ${Math.round(M.TOPIC_UNLOCK_ACCURACY * 100)}% first-try accuracy over ${M.TOPIC_UNLOCK_MIN_ATTEMPTS}+ answers in ${esc(TOPIC_BY_ID[t.requires].name)} (now ${req.correct}/${req.attempts}).</p>`;
    }
    const open = M.unlockedSkills(profile);
    const rows = t.skills.map((sk, i) => {
      const s = profile.skills[sk.id];
      const isOpen = open.includes(sk.id);
      const boxes = Array.from({ length: 5 }, (_, b) => `<i class="${s && s.box > b ? "on" : ""}"></i>`).join("");
      const line = s && s.attempts
        ? `First try: ${s.correct}/${s.attempts} (${Math.round((100 * s.correct) / s.attempts)}%)${s.bestMs ? ` · best ${(s.bestMs / 1000).toFixed(1)} s` : ""}`
        : isOpen ? "Not tried yet" : i > 0 ? `Unlocks after ${M.SKILL_UNLOCK_CORRECT} correct on ${esc(t.skills[i - 1].name)}` : "Locked";
      return `<div class="skill-row ${isOpen ? "" : "locked"}"><strong>${esc(sk.name)}</strong><span class="boxes" title="Leitner box ${s?.box ?? 0} of 5">${boxes}</span><span class="small muted">${line}</span></div>`;
    }).join("");
    return `<div class="card"><div class="row"><h3 class="grow">${esc(t.name)}</h3><span class="small muted">${acc.attempts ? `${Math.round(acc.accuracy * 100)}% first try` : ""}</span></div>${status}${rows}</div>`;
  }).join("");
  return `
  <div class="row"><h2 class="grow">Mastery</h2><button class="ghost" data-act="back">Back</button></div>
  ${insightCard()}
  <p class="small muted">Filled squares are your Leitner box (0 to 5). Right on the first try moves a skill up one box (once per run); a miss drops it to box 1. Higher boxes mean harder problems and longer gaps between reviews. 4+ counts as mastered.</p>
  ${sections}`;
}

// Calibration (Sure vs Guess) and broken proofs, on the Mastery screen.
function insightCard() {
  const cal = profile.calibration, pf = profile.proofs;
  const pct = ([n, right]) => Math.round((100 * right) / n);
  const lines = [];
  if (cal?.sure[0]) lines.push(`When you said Sure you were right <strong>${pct(cal.sure)}%</strong> (${cal.sure[0]} answer${cal.sure[0] === 1 ? "" : "s"}).`);
  if (cal?.guess[0]) lines.push(`When you guessed you were right ${pct(cal.guess)}% (${cal.guess[0]}).`);
  if (cal?.sure[0] >= 10) lines.push(cal.sure[1] / cal.sure[0] >= 0.8 ? "Your Sure means something. Keep it that way." : "Below 80% on Sure: you may be overconfident. Guess when you're unsure; the misses you were sure about are the best ones to learn from.");
  if (pf?.seen) lines.push(`Broken proofs parried: ${pf.caught} of ${pf.seen}.`);
  return lines.length ? `<div class="card stack small">${lines.map((l) => `<p>${l}</p>`).join("")}</div>` : "";
}

function settingsScreen() {
  return `
  <div class="row"><h2 class="grow">Settings</h2><button class="ghost" data-act="back">Back</button></div>
  <div class="card stack">
    <label class="toggle"><span>Speed bonus<br><span class="small muted">+2 damage when you beat your own best time on a skill. No visible clock.</span></span><input type="checkbox" data-act="setting" data-key="speedBonus" ${profile.settings.speedBonus ? "checked" : ""}></label>
    <label class="toggle"><span>Sure or Guess<br><span class="small muted">Say how confident you are with each answer. Sure: +${G.SURE_BONUS} damage when right, +${G.SURE_PENALTY} taken when wrong. Guess: no risk, but a lucky guess doesn't raise mastery.</span></span><input type="checkbox" data-act="setting" data-key="confidence" ${confidenceOn() ? "checked" : ""}></label>
    <label class="toggle"><span>Notes cost something<br><span class="small muted">If on, opening Notes mid-problem makes that answer "assisted": half damage and no mastery gain.</span></span><input type="checkbox" data-act="setting" data-key="notesCost" ${profile.settings.notesCost ? "checked" : ""}></label>
    <label class="toggle"><span>Vibration</span><input type="checkbox" data-act="setting" data-key="haptics" ${profile.settings.haptics ? "checked" : ""}></label>
  </div>
  <div class="card stack">
    <h3>Backup</h3>
    <p class="small muted">Your progress lives only on this phone. Copy the code into your notes now and then. Paste it back here to restore.</p>
    <button data-act="export">Show backup code</button>
    ${exportText ? `<textarea readonly id="exportBox">${esc(exportText)}</textarea><button data-act="copy">Copy code</button>` : ""}
    <textarea id="importBox" placeholder="Paste a backup code here"></textarea>
    <button data-act="import">Restore from code</button>
  </div>
  <div class="card stack">
    <h3>Reset</h3>
    ${confirmButton("wipe", "Erase all progress", "Tap again to erase everything")}
  </div>
  <p class="small muted center">Rogueculus · works offline · no accounts, no ads, no tracking</p>`;
}

// ---------- render ----------

let lastView = null;
function viewKey() {
  const f = run?.fight;
  return [screen, run?.phase, run?.at, f?.problem?.seed, f?.showPrimer, !!f?.feedback, notesOpen, !!f?.parry?.active].join("|");
}

function render() {
  const ctx = calcContext();
  if (calcOpen && (!ctx || ctx.key !== calcKey || ctx.skill.numbersOnly)) calcOpen = false;
  let html;
  if (screen === "stats") html = statsScreen();
  else if (screen === "notes") html = notesScreen();
  else if (screen === "settings") html = settingsScreen();
  else if (screen === "run" && run) {
    html = { map: mapScreen, fight: fightScreen, reward: rewardScreen, rest: restScreen, over: overScreen }[run.phase]();
  } else html = titleScreen();
  app.innerHTML = html;
  const view = viewKey();
  app.className = (view !== lastView ? "view-enter" : "") + (calcOpen ? " calc-mode" : "");
  lastView = view;
  // On a short screen, bring the whole calculator into view when it opens.
  if (calcIn) app.querySelector(".calc")?.scrollIntoView({ block: "nearest" });
  calcIn = false;
  requestAnimationFrame(() => {
    for (const span of app.querySelectorAll(".bar > span[data-pct]")) span.style.width = `${span.dataset.pct}%`;
  });
  if (screen === "run" && run?.phase === "fight" && !run.fight.showPrimer && !run.fight.feedback && !run.fight.parry && shownAt === null) {
    shownAt = performance.now();
  }
  if (screen === "run" && run?.phase === "map") {
    const cur = app.querySelector(".node.open");
    cur?.scrollIntoView({ block: "center" });
  }
}

function flash(selector, cls) {
  const el = app.querySelector(selector);
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

// ---------- actions ----------

function startNewRun(mode = "short") {
  if (run && run.phase !== "over") G.abandonRun(profile, run);
  run = G.newRun(profile, undefined, { mode });
  typed = "";
  shownAt = null;
  screen = "run";
  S.requestPersistence();
}

function submit(input, call = "sure") {
  const elapsed = shownAt === null ? null : performance.now() - shownAt;
  const fb = G.submitAnswer(profile, run, input, elapsed, { confidence: confidenceOn() ? call : null });
  notesOpen = false;
  picked = null;
  typed = "";
  shownAt = null;
  persist();
  render();
  if (fb.correct) {
    buzz(15);
    flash("#portrait", "hit");
    floatText("#portrait", `−${fb.dealt}`, "dmg");
    if (fb.healed) floatText(".bar.hp", `+${fb.healed}`, "heal", 250);
  } else {
    buzz([40, 60, 40]);
    flash(".feedback", "shake");
    if (fb.taken) { floatText(".bar.hp", `−${fb.taken}`, "hurt"); hurtFlash(); }
  }
  if (fb.chargeTaken) {
    setTimeout(() => { hurtFlash(); buzz(60); }, 450);
    floatText(".bar.hp", `⚡−${fb.chargeTaken}`, "hurt", 450);
  }
  for (const u of fb.unlocks) if (u.kind === "topic") toast(`New topic unlocked: ${esc(u.name)}`);
}

function parry(i) {
  const par = G.answerParry(profile, run, i);
  persist();
  render();
  if (par.caught) {
    buzz(15);
    flash("#portrait", "hit");
    floatText("#portrait", `−${par.dealt}`, "dmg");
  } else {
    buzz([40, 60, 40]);
    hurtFlash();
    floatText(".bar.hp", `⚡−${par.taken}`, "hurt");
  }
}

const actions = {
  screen: (d) => { screen = d.to; exportText = ""; },
  back: () => { screen = "title"; exportText = ""; },
  continue: () => { screen = "run"; },
  newrun: () => startNewRun(),
  newlong: () => startNewRun("long"),
  install: async () => { if (installPrompt) { installPrompt.prompt(); installPrompt = null; } },
  confirm: (d) => {
    if (armed !== d.id) { armed = d.id; return; }
    armed = null;
    if (d.id === "newrun") startNewRun();
    if (d.id === "newlong") startNewRun("long");
    if (d.id === "abandon") { G.abandonRun(profile, run); persist(); }
    if (d.id === "wipe") { S.wipe(); profile = M.newProfile(); run = null; screen = "title"; toast("Progress erased."); }
  },
  enter: (d) => { G.enterNode(profile, run, Number(d.id)); shownAt = null; },
  lemma: (d) => toast(`<strong>${esc(LEMMAS[d.id].name)}</strong>: ${esc(LEMMAS[d.id].text)}`),
  primer: () => { G.dismissPrimer(profile, run); shownAt = null; },
  notes: () => { G.peek(run); notesOpen = true; notesFrom = "problem"; lessonAt[run.fight.problem.skillId] = 0; },
  lesson: () => { notesOpen = true; notesFrom = "feedback"; lessonAt[run.fight.problem.skillId] = 0; },
  lstep: (d) => { lessonAt[d.skill] = Number(d.i); },
  libitem: (d) => { libOpen = libOpen === d.skill ? null : d.skill; lessonAt[d.skill] = 0; },
  closenotes: () => { notesOpen = false; },
  library: () => { notesReturn = screen; screen = "notes"; },
  closelibrary: () => { screen = notesReturn === "notes" ? "title" : notesReturn; },
  key: (d) => {
    const k = d.k;
    if (k === "⌫") typed = typed.slice(0, -1);
    else if (typed.length < 30) typed += KEY_CHAR[k] ?? k;
  },
  submit: (d) => {
    if (!typed) return;
    const numbersOnly = SKILL_BY_ID[run.fight.problem.skillId].numbersOnly;
    if (numbersOnly && !parseAnswer(typed)) {
      toast("This one wants a plain number or fraction, like 5/6.");
      return "skip";
    }
    if (!evaluateExpression(typed)) {
      toast("I can't read that. Check the parentheses, or try a number like 5/36.");
      return "skip";
    }
    submit(typed, d?.call);
    return "skip";
  },
  choose: (d) => { if (d.i === "") return "skip"; submit(Number(d.i), d.call); return "skip"; },
  pick: (d) => { picked = { seed: run.fight.problem.seed, i: Number(d.i) }; },
  parry: (d) => { parry(Number(d.i)); return "skip"; },
  reroll: () => { G.reroll(profile, run); typed = ""; shownAt = null; notesOpen = false; },
  calc: () => {
    const ctx = calcContext();
    if (!ctx) return "skip";
    if (calcKey !== ctx.key) { calc = C.newCalc(); calcKey = ctx.key; }
    calcOpen = true;
    calcIn = true;
  },
  calcoff: () => {
    const skill = calcContext()?.skill;
    toast(`No calculator on ${esc(skill?.name ?? "this skill")}: here the arithmetic is the question.`);
    return "skip";
  },
  clocked: (d) => {
    toast(`${esc(d.label)} is locked on ${esc(calcContext()?.skill.name ?? "this skill")}: here it would type the answer for you.`);
    return "skip";
  },
  ckey: (d) => { C.press(calc, d.k); },
  ctape: (d) => { const t = calc.tape[Number(d.i)]; if (t) C.insert(calc, t.v); },
  cclose: () => { calcOpen = false; },
  cuse: () => {
    const v = C.current(calc);
    if (!v) return "skip";
    typed = C.answerText(v);
    calcOpen = false;
    persist();
    render();
    flash(".answer-line", "filled");
    return "skip";
  },
  next: () => { G.continueFight(profile, run); shownAt = null; notesOpen = false; },
  reward: (d) => G.chooseReward(profile, run, Number(d.i)),
  rest: () => G.leaveRest(run),
  setting: (d, el) => { profile.settings[d.key] = el.checked; },
  export: () => { exportText = S.exportCode(profile, run); },
  copy: async () => {
    try { await navigator.clipboard.writeText(exportText); toast("Backup code copied."); }
    catch { document.getElementById("exportBox")?.select(); toast("Select the code and copy it."); }
    return "skip";
  },
  import: () => {
    const code = document.getElementById("importBox").value;
    try {
      const data = S.importCode(code);
      profile = data.profile;
      run = data.run;
      toast("Progress restored.");
      screen = "title";
    } catch {
      toast("That code didn't work. Check that you copied all of it.");
      return "skip";
    }
  },
};

app.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]");
  if (!el || el.disabled) return;
  const act = el.dataset.act;
  if (act === "setting") return; // handled on change
  if (act !== "confirm") armed = null;
  const result = actions[act]?.(el.dataset, el);
  if (result === "skip") return;
  persist();
  render();
});

app.addEventListener("change", (e) => {
  const el = e.target.closest('[data-act="setting"]');
  if (!el) return;
  actions.setting(el.dataset, el);
  persist();
});

// Physical keyboard, handy when testing on a laptop.
const CALC_KEYBOARD = { "*": "*", x: "*", "/": "/", "+": "+", "-": "-", "^": "^", "!": "!", "%": "%", "(": "(", ")": ")", ",": ",", ".": ".", Enter: "=", "=": "=", Backspace: "back", Delete: "clear" };
document.addEventListener("keydown", (e) => {
  if (screen !== "run" || run?.phase !== "fight" || e.target.tagName === "TEXTAREA") return;
  const f = run.fight;
  if (notesOpen) { if (e.key === "Enter" || e.key === "Escape") { notesOpen = false; render(); } return; }
  if (calcOpen && calcContext()?.key === calcKey) {
    if (e.key === "Escape") { calcOpen = false; render(); return; }
    const k = /^[0-9]$/.test(e.key) ? e.key : CALC_KEYBOARD[e.key];
    if (!k) return;
    e.preventDefault();
    const locked = C.LOCKED[calcContext().skill.id] ?? [];
    if (locked.includes(k)) actions.clocked({ label: k === "%" ? "mod" : k });
    else { C.press(calc, k); render(); }
    return;
  }
  if (f.parry?.active) {
    if (f.parry.chosen == null && /^[1-9]$/.test(e.key) && Number(e.key) <= G.proofOf(f.parry).steps.length) parry(Number(e.key) - 1);
    else if (f.parry.chosen != null && e.key === "Enter") { actions.next(); persist(); render(); }
    return;
  }
  if (f.showPrimer || f.feedback) {
    if (e.key === "Enter") { (f.showPrimer ? actions.primer : actions.next)(); persist(); render(); }
    return;
  }
  const kind = SKILL_BY_ID[f.problem.skillId].kind;
  if (kind === "choice" && confidenceOn()) {
    if (/^[1-4]$/.test(e.key)) { actions.pick({ i: e.key - 1 }); render(); }
    else if (picked?.seed === f.problem.seed && (e.key === "Enter" || e.key === "g")) submit(picked.i, e.key === "g" ? "guess" : "sure");
    return;
  }
  if (kind === "choice" && /^[1-4]$/.test(e.key)) { submit(Number(e.key) - 1); return; }
  if (kind !== "numeric") return;
  if (/^[0-9./()^!+]$/.test(e.key)) actions.key({ k: e.key });
  else if (e.key === "*") actions.key({ k: "×" });
  else if (e.key === "-") actions.key({ k: "−" });
  else if (e.key === "Backspace") actions.key({ k: "⌫" });
  else if (e.key === "Enter") { actions.submit({ call: "sure" }); return; }
  else if (e.key === "g" && confidenceOn()) { actions.submit({ call: "guess" }); return; }
  else return;
  render();
});

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installPrompt = e;
  if (screen === "title") render();
});

// ---------- offline support ----------

if ("serviceWorker" in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js").catch((err) => console.warn("service worker failed", err));
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController) toast(`Update installed. <button class="chip" onclick="location.reload()">Reload</button>`);
  });
}

if (run && run.phase !== "over") screen = "title"; // offer "Continue run" on launch
render();
