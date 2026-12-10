// UI layer: turns the game state into HTML and turns taps into game calls.
// All game rules live in game.js and mastery.js; this file only displays them.

import * as G from "./game.js";
import * as M from "./mastery.js";
import { ENEMIES, LEMMAS } from "./content.js";
import { TOPICS, SKILL_BY_ID, TOPIC_BY_ID } from "./skills/index.js";
import { reachable } from "./map.js";
import * as S from "./save.js";

const app = document.getElementById("app");
let profile = S.loadProfile();
let run = S.loadRun();
let screen = "title"; // title | run | stats | settings
let typed = "";
let shownAt = null; // when the current problem appeared (for the optional speed bonus)
let armed = null; // button waiting for a second tap to confirm
let exportText = "";
let installPrompt = null;

// ---------- helpers ----------

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Text with $...$ math segments rendered by KaTeX.
function math(text) {
  return String(text).split("$").map((part, i) =>
    i % 2 ? window.katex.renderToString(part, { throwOnError: false }) : esc(part)).join("");
}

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

function bar(cls, value, max, label) {
  const pct = Math.max(0, Math.min(100, (100 * value) / max));
  return `<div class="bar ${cls}"><span style="width:${pct}%"></span><label>${esc(label)}</label></div>`;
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
    circle: `<circle cx="50" cy="50" r="40" fill="${c}"/><text x="50" y="78" font-size="16" text-anchor="middle" fill="#1b1a24">⚂</text>`,
    eye: `<ellipse cx="50" cy="50" rx="44" ry="28" fill="${c}"/>`,
    spikes: `<polygon points="50,4 61,36 96,36 68,56 79,92 50,70 21,92 32,56 4,36 39,36" fill="${c}"/>`,
    crown: `<polygon points="8,86 8,28 30,50 50,14 70,50 92,28 92,86" fill="${c}"/>`,
  }[e.shape];
  const eyes = e.shape === "eye"
    ? `<circle cx="50" cy="50" r="13" fill="#1b1a24"/><circle cx="54" cy="46" r="4" fill="#fff"/>`
    : `<circle cx="38" cy="54" r="6" fill="#1b1a24"/><circle cx="62" cy="54" r="6" fill="#1b1a24"/><circle cx="40" cy="52" r="2" fill="#fff"/><circle cx="64" cy="52" r="2" fill="#fff"/>`;
  return `<svg viewBox="0 0 100 100" aria-label="${esc(e.name)}">${body}${eyes}</svg>`;
}

// ---------- screens ----------

function titleScreen() {
  const hasRun = run && run.phase !== "over";
  return `
  <section class="title-screen grow stack">
    <h1>Rogueculus</h1>
    <p class="tagline">Descend the library. Defeat the Fallacies.</p>
    <p class="muted small">Runs: ${profile.runsCompleted} · Wins: ${profile.runsWon}</p>
    <div class="menu">
      ${hasRun ? `<button class="primary" data-act="continue">Continue run</button>` : ""}
      ${hasRun ? confirmButton("newrun", "New run (abandons current)", "Tap again to abandon and start over", "") : `<button class="primary" data-act="newrun">New run</button>`}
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
    <p class="muted small center">Pick your next room. Glowing rooms are reachable.</p>
    <div class="map-wrap"><svg class="map" viewBox="0 0 ${W} ${H}">${edges}${nodes}</svg></div>
    <div class="legend"><span>⚔ Fallacy</span><span>☠ Elite</span><span>✚ Rest</span><span>❖ Cache</span><span>♛ Paradox</span></div>
    <div class="row"><button class="ghost grow" data-act="screen" data-to="title">Menu</button>${confirmButton("abandon", "Abandon run", "Tap again to abandon")}</div>`;
}

function enemyCard() {
  const f = run.fight, e = ENEMIES[f.enemyId];
  const left = f.chargeEvery - (f.turn % f.chargeEvery);
  return `
  <div class="card enemy">
    <div class="portrait" id="portrait">${portrait(f.enemyId)}</div>
    <div class="info">
      <h3>${esc(e.name)}</h3>
      ${bar("enemy", f.hp, f.maxHp, `${f.hp}/${f.maxHp}`)}
      <span class="intent">⚡ Charged hit (${f.charge}) in ${left} answer${left === 1 ? "" : "s"} · a miss hits for ${f.atk}</span>
    </div>
  </div>
  ${f.turn === 0 && !f.feedback ? `<p class="taunt">“${esc(e.taunt)}”</p>` : ""}`;
}

function primerCard() {
  const skill = SKILL_BY_ID[run.fight.problem.skillId];
  const pr = skill.primer;
  return `
  <div class="card primer stack">
    <span class="label">New page · ${esc(TOPIC_BY_ID[skill.topic].name)}</span>
    <h2>${esc(pr.title)}</h2>
    <p>${math(pr.problem)}</p>
    <ol class="stack" style="margin:0;padding-left:20px">${pr.steps.map((s) => `<li>${math(s)}</li>`).join("")}</ol>
    <p><strong>Answer:</strong> ${esc(pr.answer)}</p>
    <button class="primary" data-act="primer">Got it. Show me one.</button>
  </div>`;
}

function tierDots(t) {
  return "●".repeat(t) + "○".repeat(3 - t);
}

function problemCard() {
  const f = run.fight;
  const skill = SKILL_BY_ID[f.problem.skillId];
  const p = G.problemOf(f.problem);
  const meta = `<div class="meta"><span>${esc(TOPIC_BY_ID[skill.topic].name)} · ${esc(skill.name)}</span><span title="difficulty">${tierDots(f.problem.tier)}</span></div>`;
  const reroll = G.canReroll(run) ? `<button class="ghost small" data-act="reroll">Change of Variables: reroll</button>` : "";
  if (skill.kind === "choice") {
    return `
    <div class="card problem">${meta}<div class="prompt">${math(p.prompt)}</div></div>
    <div class="input-zone"><div class="choices">${p.choices.map((c, i) => `<button data-act="choose" data-i="${i}">${math(c)}</button>`).join("")}</div>
    ${reroll}</div>`;
  }
  return `
  <div class="card problem">${meta}<div class="prompt">${math(p.prompt)}</div></div>
  <div class="input-zone">
  <div class="answer-line ${typed ? "" : "empty"}">${typed ? esc(typed) : "Type a number, fraction or decimal"}</div>
  <div class="keypad">
    ${["7", "8", "9", "⌫", "4", "5", "6", "/", "1", "2", "3", "−", "0", "."].map((k) =>
      `<button data-act="key" data-k="${k}" aria-label="${k === "⌫" ? "delete" : k}">${k}</button>`).join("")}
    <button class="primary submit" data-act="submit" ${typed ? "" : "disabled"}>Attack</button>
  </div>
  ${reroll}</div>`;
}

function feedbackCard() {
  const f = run.fight, fb = f.feedback;
  const skill = SKILL_BY_ID[f.problem.skillId];
  const p = G.problemOf(f.problem);
  const answerTex = skill.kind === "choice" ? p.choices[p.correct] : `$${p.answer.tex()}$`;
  const yours = skill.kind === "choice" ? p.choices[fb.input] : esc(fb.input);
  const lines = [];
  if (fb.correct) {
    lines.push(`<div class="verdict good">Correct. You deal ${fb.dealt}.</div>`);
    if (fb.healed) lines.push(`<p class="notes">Memoize healed ${fb.healed} HP.</p>`);
  } else {
    lines.push(`<div class="verdict bad">Not quite.</div>`);
    lines.push(`<p>You answered ${yours}. The answer is ${math(answerTex)}.</p>`);
    lines.push(`<ol>${p.solution.map((s) => `<li>${math(s)}</li>`).join("")}</ol>`);
    lines.push(`<p class="muted small">${fb.taken ? `The Fallacy hits you for ${fb.taken}.` : "No damage taken."} This skill will come back soon with new numbers.</p>`);
  }
  if (fb.notes.length) lines.push(`<p class="notes">${fb.notes.map(esc).join(" · ")}</p>`);
  if (fb.chargeTaken) lines.push(`<p>⚡ Charged attack: you take ${fb.chargeTaken}.</p>`);
  for (const u of fb.unlocks) {
    lines.push(`<div class="card unlock small">${u.kind === "topic" ? `New topic unlocked: <strong>${esc(u.name)}</strong>` : `New skill unlocked: <strong>${esc(u.name)}</strong>`}</div>`);
  }
  const label = f.outcome === "lost" ? "Fall in the stacks" : f.outcome === "won" ? (ENEMIES[f.enemyId].boss ? "Claim victory" : "Victory: choose a reward") : "Next problem";
  return `<div class="card feedback">${lines.join("")}<button class="primary" data-act="next">${label}</button></div>`;
}

function fightScreen() {
  const f = run.fight;
  let body;
  if (f.showPrimer) body = primerCard();
  else if (f.feedback) body = feedbackCard();
  else body = problemCard();
  return `${hud()}${enemyCard()}${body}`;
}

function rewardScreen() {
  const title = { fight: "The Fallacy dissolves. A page remains.", elite: "The Elite falls (+3 max HP). Choose a page.", cache: "A forgotten cache of pages." }[run.reward.kind];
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
    <h2>${r.won ? "The Paradox unravels." : "You fall in the stacks."}</h2>
    <p>${r.won ? "Run won." : "Run lost."} ${r.correct} of ${total} answered correctly (${pct}%) in ${mins}m ${secs}s.</p>
    ${r.lemmas.length ? `<p class="muted small">Pages: ${r.lemmas.map((id) => esc(LEMMAS[id].name)).join(", ")}</p>` : ""}
    <p class="muted small">Your mastery is saved. Skills you missed will come up more next run.</p>
    <button class="primary" data-act="newrun">New run</button>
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
  <p class="small muted">Filled squares are your Leitner box (0 to 5). Right on the first try moves a skill up one box (once per run); a miss drops it to box 1. Higher boxes mean harder problems and longer gaps between reviews. 4+ counts as mastered.</p>
  ${sections}
  <p class="small muted center">More topics coming in v1: sets and logic, Big-O, linear algebra.</p>`;
}

function settingsScreen() {
  return `
  <div class="row"><h2 class="grow">Settings</h2><button class="ghost" data-act="back">Back</button></div>
  <div class="card stack">
    <label class="toggle"><span>Speed bonus<br><span class="small muted">+2 damage when you beat your own best time on a skill. No visible clock.</span></span><input type="checkbox" data-act="setting" data-key="speedBonus" ${profile.settings.speedBonus ? "checked" : ""}></label>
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

function render() {
  let html;
  if (screen === "stats") html = statsScreen();
  else if (screen === "settings") html = settingsScreen();
  else if (screen === "run" && run) {
    html = { map: mapScreen, fight: fightScreen, reward: rewardScreen, rest: restScreen, over: overScreen }[run.phase]();
  } else html = titleScreen();
  app.innerHTML = html;
  app.className = screen === "title" ? "title" : "";
  if (screen === "run" && run?.phase === "fight" && !run.fight.showPrimer && !run.fight.feedback && shownAt === null) {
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

function startNewRun() {
  if (run && run.phase !== "over") G.abandonRun(profile, run);
  run = G.newRun(profile);
  typed = "";
  shownAt = null;
  screen = "run";
  S.requestPersistence();
}

function submit(input) {
  const elapsed = shownAt === null ? null : performance.now() - shownAt;
  const fb = G.submitAnswer(profile, run, input, elapsed);
  typed = "";
  shownAt = null;
  persist();
  render();
  if (fb.correct) { buzz(15); flash("#portrait", "hit"); }
  else { buzz([40, 60, 40]); flash(".feedback", "shake"); }
  for (const u of fb.unlocks) if (u.kind === "topic") toast(`New topic unlocked: ${esc(u.name)}`);
}

const actions = {
  screen: (d) => { screen = d.to; exportText = ""; },
  back: () => { screen = "title"; exportText = ""; },
  continue: () => { screen = "run"; },
  newrun: () => startNewRun(),
  install: async () => { if (installPrompt) { installPrompt.prompt(); installPrompt = null; } },
  confirm: (d) => {
    if (armed !== d.id) { armed = d.id; return; }
    armed = null;
    if (d.id === "newrun") startNewRun();
    if (d.id === "abandon") { G.abandonRun(profile, run); persist(); }
    if (d.id === "wipe") { S.wipe(); profile = M.newProfile(); run = null; screen = "title"; toast("Progress erased."); }
  },
  enter: (d) => { G.enterNode(profile, run, Number(d.id)); shownAt = null; },
  lemma: (d) => toast(`<strong>${esc(LEMMAS[d.id].name)}</strong>: ${esc(LEMMAS[d.id].text)}`),
  primer: () => { G.dismissPrimer(profile, run); shownAt = null; },
  key: (d) => {
    const k = d.k;
    if (k === "⌫") typed = typed.slice(0, -1);
    else if (typed.length < 12) typed += k === "−" ? "-" : k;
  },
  submit: () => {
    if (!typed) return;
    if (!/^-?(\d+(\/\d+)?|\d*\.\d+)$/.test(typed)) {
      toast("Type a whole number, a fraction like 5/36, or a decimal like 0.25");
      return "skip";
    }
    submit(typed);
    return "skip";
  },
  choose: (d) => { submit(Number(d.i)); return "skip"; },
  reroll: () => { G.reroll(profile, run); typed = ""; shownAt = null; },
  next: () => { G.continueFight(profile, run); shownAt = null; },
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
document.addEventListener("keydown", (e) => {
  if (screen !== "run" || run?.phase !== "fight" || e.target.tagName === "TEXTAREA") return;
  const f = run.fight;
  if (f.showPrimer || f.feedback) {
    if (e.key === "Enter") { (f.showPrimer ? actions.primer : actions.next)(); persist(); render(); }
    return;
  }
  const kind = SKILL_BY_ID[f.problem.skillId].kind;
  if (kind === "choice" && /^[1-4]$/.test(e.key)) { submit(Number(e.key) - 1); return; }
  if (kind !== "numeric") return;
  if (/^[0-9./]$/.test(e.key)) actions.key({ k: e.key });
  else if (e.key === "-") actions.key({ k: "−" });
  else if (e.key === "Backspace") actions.key({ k: "⌫" });
  else if (e.key === "Enter") { actions.submit(); return; }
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
