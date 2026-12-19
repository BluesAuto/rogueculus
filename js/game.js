// The run engine: a plain state object plus functions that move it forward.
// No DOM in here, so the whole game loop is testable in Node.
//
// run.phase is one of: "map" | "fight" | "reward" | "rest" | "over"
// Inside a fight, fight.feedback is non-null while the answer screen is shown.

import { makeRng, newSeed } from "./rng.js";
import { generateMap, reachable } from "./map.js";
import { ENEMIES, NORMAL_ENEMIES, ELITE_ENEMIES, BOSSES, LEMMAS } from "./content.js";
import { SKILL_BY_ID, TOPICS } from "./skills/index.js";
import { checkAnswer } from "./frac.js";
import * as M from "./mastery.js";
import { FLAWS } from "./proofs.js";

export const START_HP = 34;
export const RETRY_GAP = 3; // a missed skill returns after 2 other problems
export const BASE_DAMAGE = { 1: 6, 2: 8, 3: 10 };
export const CHOICE_DAMAGE = 7;
export const CHOICE_MISS_MULT = 1.5;
export const LONG_FLOORS = 3; // a long run: three maps, a Paradox at the end of each
export const RECENT_KEEP = 8; // a skill won't repeat any of its last 8 questions
export const HP_SCALE = 1.15; // Update 6: parries and Sure bonuses made fights easier, so enemies got tougher
export const CHARGE_SCALE = 1.5; // charged hits can be parried now, so they hit harder
const FLOOR_HP = 0.3; // each floor below the first adds 30% enemy HP
const FLOOR_ATK = 0.15; // and 15% to their hits
const FLOOR_HEAL = 0.25; // share of missing HP restored between floors
const FAST_CHARGE_FLOOR = 3; // from this floor on, charged hits come one answer sooner
export const PARRY_COUNTER = 4; // damage dealt by catching the bad step in a broken proof
export const PROOF_TRIES = 10;
export const BOSS_MISTAKE_SHARE = 0.75; // how often a Paradox asks one of your recent mistakes
export const STUDIED_SHOWN = 4;
export const SURE_BONUS = 1; // extra damage for a right answer called Sure
export const SURE_PENALTY = 2; // extra damage taken for a wrong one

const rngOf = (run) => makeRng(run.rngState);
const keepRng = (run, rng) => { run.rngState = rng.getState(); };
const has = (run, lemma) => run.lemmas.includes(lemma);

export function unlockedTopics(profile) {
  return TOPICS.filter((t) => M.isTopicUnlocked(profile, t.id)).map((t) => t.id);
}

// mode "short" is one floor; "long" is LONG_FLOORS floors with a boss on each.
export function newRun(profile, seed = newSeed(), { mode = "short" } = {}) {
  const rng = makeRng(seed);
  const map = generateMap(rng);
  return {
    version: 1, seed, rngState: rng.getState(), map,
    mode, floor: 1, floors: mode === "long" ? LONG_FLOORS : 1, bossesBeaten: [],
    at: null, path: [], hp: START_HP, maxHp: START_HP, lemmas: [],
    phase: "map", fight: null, reward: null, restHealed: 0,
    retry: [], lastSkill: null, lastTopic: null, llnBonus: 0, solved: [],
    missed: [], fixed: [], // skills missed this run, and those answered right afterward
    stats: { correct: 0, wrong: 0, nodes: 0 },
    result: null, startedAt: Date.now(),
  };
}

// Regenerate the full problem from its stored seed (saves stay tiny).
export function problemOf(fp) {
  return SKILL_BY_ID[fp.skillId].gen(makeRng(fp.seed), fp.tier);
}

export function enterNode(profile, run, nodeId) {
  if (run.phase !== "map") throw new Error("not on the map");
  if (!reachable(run.map, run.at).includes(nodeId)) throw new Error("node not reachable");
  run.at = nodeId;
  run.path.push(nodeId);
  run.stats.nodes += 1;
  const node = run.map.nodes[nodeId];
  const rng = rngOf(run);
  if (node.type === "fight") {
    const topics = unlockedTopics(profile);
    const pool = NORMAL_ENEMIES.filter((id) => topics.includes(ENEMIES[id].topic));
    startFight(profile, run, rng, rng.pick(pool.length ? pool : NORMAL_ENEMIES), node.row);
  } else if (node.type === "elite") {
    startFight(profile, run, rng, rng.pick(ELITE_ENEMIES), node.row);
  } else if (node.type === "boss") {
    const topics = unlockedTopics(profile);
    const open = BOSSES.filter((id) => topics.includes(ENEMIES[id].topic));
    const fresh = open.filter((id) => !(run.bossesBeaten ?? []).includes(id)); // a long run never repeats a Paradox
    startFight(profile, run, rng, rng.pick(fresh.length ? fresh : open.length ? open : BOSSES), node.row);
  } else if (node.type === "rest") {
    const heal = Math.ceil(run.maxHp * 0.4);
    const before = run.hp;
    run.hp = Math.min(run.maxHp, run.hp + heal);
    run.restHealed = run.hp - before;
    run.phase = "rest";
  } else if (node.type === "cache") {
    run.reward = { kind: "cache", options: rewardOptions(profile, run, rng, 3) };
    run.phase = "reward";
  }
  keepRng(run, rng);
}

function startFight(profile, run, rng, enemyId, row) {
  const e = ENEMIES[enemyId];
  const deeper = (run.floor ?? 1) - 1; // floors below the first in a long run
  const scale = HP_SCALE * (1 + 0.07 * row + FLOOR_HP * deeper); // deeper rows and floors: tougher enemies, same math
  const hp = Math.round(e.hp * scale);
  run.fight = {
    enemyId, hp, maxHp: hp,
    atk: Math.round(e.atk * (1 + 0.05 * row + FLOOR_ATK * deeper)), charge: Math.round(CHARGE_SCALE * e.charge * (1 + 0.1 * row + FLOOR_ATK * deeper)), chargeEvery: (run.floor ?? 1) >= FAST_CHARGE_FLOOR ? e.chargeEvery - 1 : e.chargeEvery,
    turn: 0, streak: 0, correctCount: 0, problem: null, showPrimer: false, feedback: null, outcome: null,
    pigeonholeUsed: false, rerollUsed: false, bayesArmed: false, shielded: false, parry: null,
    studied: e.boss ? mistakePool(profile, run).slice(0, STUDIED_SHOWN) : [],
  };
  run.phase = "fight";
  nextProblem(profile, run, rng);
}

// Skills a Paradox can test you on: missed this run, or missed in the last
// week and still in a low box. Only skills you can be asked right now.
export function mistakePool(profile, run) {
  const open = M.unlockedSkills(profile);
  const ids = [...(run.missed ?? []), ...M.recentStruggles(profile)];
  return ids.filter((id, i) => ids.indexOf(id) === i && open.includes(id));
}

function nextProblem(profile, run, rng, { exclude = null } = {}) {
  const f = run.fight;
  for (const r of run.retry) r.wait -= 1;
  const due = run.retry.find((r) => r.wait <= 0 && r.id !== exclude);
  const enemy = ENEMIES[f.enemyId];
  const last = exclude ?? run.lastSkill;
  let forced = due ? due.id : null;
  if (!forced && enemy.boss) {
    const pool = mistakePool(profile, run).filter((id) => id !== last);
    if (pool.length && rng.next() < BOSS_MISTAKE_SHARE) forced = rng.pick(pool);
  }
  const id = M.pickSkill(profile, rng, { last, preferTopic: enemy.topic, forced });
  run.retry = run.retry.filter((r) => r.id !== id);
  const st = M.skillState(profile, id);
  const tier = M.currentTier(profile, id);
  f.problem = { skillId: id, tier, seed: freshSeed(profile, rng, id, tier), startedAt: null, peeked: false };
  f.showPrimer = !st.seenPrimer;
  f.feedback = null;
  run.lastSkill = id;
}

// A short fingerprint of a problem's text, numbers, picture and options.
export function problemKey(p) {
  const text = p.prompt + "|" + (p.code ?? "") + "|" + JSON.stringify(p.graph ?? null) + "|" + JSON.stringify(p.choices ?? null) + (p.display ? `|${p.display}` : "");
  let h = 0x811c9dc5; // FNV-1a
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(36);
}

// Pick a seed whose problem isn't one of this skill's recent questions, so a
// skill comes back with new numbers. Gives up after a few tries for skills
// with very few possible questions.
export function freshSeed(profile, rng, id, tier) {
  profile.recent ??= {};
  const recent = profile.recent[id] ?? [];
  let seed, key;
  for (let tries = 0; tries < 12; tries++) {
    seed = rng.int(0, 2 ** 31 - 1);
    key = problemKey(SKILL_BY_ID[id].gen(makeRng(seed), tier));
    if (!recent.includes(key)) break;
  }
  profile.recent[id] = [...recent.filter((k) => k !== key), key].slice(-RECENT_KEEP);
  return seed;
}

export function dismissPrimer(profile, run) {
  const f = run.fight;
  M.skillState(profile, f.problem.skillId).seenPrimer = true;
  f.showPrimer = false;
}

// Open Notes on the current problem. If the player's setting says peeking
// costs something, the answer to this problem becomes "assisted".
export function peek(run) {
  if (run.phase === "fight" && run.fight.problem && !run.fight.feedback && !run.fight.parry) run.fight.problem.peeked = true;
}

export function canReroll(run) {
  return run.phase === "fight" && has(run, "change") && !run.fight.rerollUsed && !run.fight.feedback && !run.fight.parry;
}

export function reroll(profile, run) {
  if (!canReroll(run)) return false;
  const rng = rngOf(run);
  run.fight.rerollUsed = true;
  nextProblem(profile, run, rng, { exclude: run.fight.problem.skillId });
  keepRng(run, rng);
  return true;
}

// Heal the player, capped at max HP, and add what was healed to the feedback.
function heal(run, fb, amount, note) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  fb.healed += run.hp - before;
  if (run.hp > before) fb.notes.push(`${note} +${run.hp - before} HP`);
}

function capHit(run, dmg) {
  return has(run, "independence") ? Math.min(dmg, 5) : dmg;
}

// ---------- broken proofs ----------

// The flawed worked solution behind a parry. Regenerated from its seed, like
// problems, so a save holds only { skillId, tier, seed }.
export function proofOf(parry) {
  const problem = problemOf(parry);
  const proof = FLAWS[parry.skillId](problem.params, makeRng((parry.seed ^ 0x5bd1e995) >>> 0));
  return { problem, ...proof };
}

// Find a broken proof for a skill the player already knows a little
// (answered right twice and not just missed). Prefers the enemy's topic.
function pickProof(profile, run, rng) {
  const topic = ENEMIES[run.fight.enemyId].topic;
  const pool = M.unlockedSkills(profile).filter((id) => {
    const s = profile.skills[id];
    return FLAWS[id] && s && s.correct >= 2 && s.box >= 1;
  });
  if (!pool.length) return null;
  const entries = pool.map((id) => ({ item: id, weight: SKILL_BY_ID[id].topic === topic ? 3 : 1 }));
  for (let tries = 0; tries < PROOF_TRIES; tries++) {
    const skillId = rng.weighted(entries);
    const parry = { skillId, tier: M.currentTier(profile, skillId), seed: rng.int(0, 2 ** 31 - 1) };
    if (proofOf(parry).steps) return parry;
  }
  return null;
}

export function parryOpen(run) {
  return run.phase === "fight" && !!run.fight.parry?.active && run.fight.parry.chosen == null;
}

// Tap step `i` of the broken proof. The first wrong step parries the charge
// and counters; anything else lets the charged hit land.
export function answerParry(profile, run, i) {
  const f = run.fight;
  if (!parryOpen(run)) throw new Error("no proof to parry");
  const pr = proofOf(f.parry);
  const caught = i === pr.bad;
  f.parry.chosen = i;
  f.parry.caught = caught;
  profile.proofs ??= { seen: 0, caught: 0 };
  profile.proofs.seen += 1;
  if (caught) {
    profile.proofs.caught += 1;
    f.parry.dealt = PARRY_COUNTER;
    f.hp = Math.max(0, f.hp - PARRY_COUNTER);
  } else {
    const dmg = capHit(run, f.parry.charge);
    f.parry.taken = dmg;
    run.hp = Math.max(0, run.hp - dmg);
  }
  f.outcome = run.hp <= 0 ? "lost" : f.hp <= 0 ? "won" : null;
  return f.parry;
}

// Submit an answer. `input` is the typed string (numeric) or the option index
// (choice). `elapsedMs` is only used for the optional personal-best bonus.
// `confidence` is "sure", "guess" or null (the Sure or Guess setting is off).
export function submitAnswer(profile, run, input, elapsedMs = null, { confidence = null } = {}) {
  const f = run.fight;
  if (run.phase !== "fight" || f.feedback || f.parry) throw new Error("no open problem");
  const skill = SKILL_BY_ID[f.problem.skillId];
  const p = problemOf(f.problem);
  const correct = skill.kind === "choice" ? input === p.correct : checkAnswer(String(input), p.answer, { allowExpr: !skill.numbersOnly });

  const topicsBefore = unlockedTopics(profile);
  const skillsBefore = M.unlockedSkills(profile);
  const assisted = !!f.problem.peeked && profile.settings.notesCost === true;
  const guessed = confidence === "guess";
  const st = M.recordAttempt(profile, skill.id, correct, { assisted, guessed });
  f.turn += 1;
  const rng = rngOf(run);

  const fb = { correct, input, assisted, confidence, dealt: 0, taken: 0, chargeTaken: 0, healed: 0, notes: [], unlocks: [] };
  if (confidence) {
    profile.calibration ??= { sure: [0, 0], guess: [0, 0] };
    const c = profile.calibration[confidence];
    c[0] += 1;
    if (correct) c[1] += 1;
  }
  run.missed ??= []; // runs saved before Update 6
  run.fixed ??= [];

  if (correct) {
    run.stats.correct += 1;
    let dmg = skill.kind === "choice" ? CHOICE_DAMAGE : BASE_DAMAGE[f.problem.tier];
    if (confidence === "sure") { dmg += SURE_BONUS; fb.notes.push(`Sure +${SURE_BONUS}`); }
    if (guessed) fb.notes.push("Guessed right: counts toward accuracy, but no mastery gain");
    if (run.missed.includes(skill.id) && !run.fixed.includes(skill.id)) { run.fixed.push(skill.id); fb.fixed = true; fb.notes.push("Mistake fixed"); }
    if (has(run, "product") && f.streak > 0) { dmg += 2 * f.streak; fb.notes.push(`Rule of Product +${2 * f.streak}`); }
    if (has(run, "sum") && skill.topic === "counting") { dmg += 3; fb.notes.push("Rule of Sum +3"); }
    if (has(run, "modusponens") && skill.topic === "logic") { dmg += 3; fb.notes.push("Modus Ponens +3"); }
    if (has(run, "euclid") && skill.topic === "numtheory") { dmg += 3; fb.notes.push("Euclid +3"); }
    if (has(run, "divide") && skill.kind === "choice") { dmg += 4; fb.notes.push("Divide and Conquer +4"); }
    run.solved ??= []; // runs saved before Update 5
    if (has(run, "dynamic") && run.solved.includes(skill.id)) { dmg += 3; fb.notes.push("Dynamic Programming +3"); }
    if (has(run, "balanced") && run.hp >= run.maxHp / 2) { dmg += 2; fb.notes.push("Balanced Tree +2"); }
    if (has(run, "xor") && run.lastTopic && run.lastTopic !== skill.topic) { dmg += 3; fb.notes.push("Exclusive Or +3"); }
    if (run.llnBonus) { dmg += run.llnBonus; fb.notes.push(`Large Numbers +${run.llnBonus}`); }
    if (profile.settings.speedBonus && elapsedMs != null && !assisted) {
      if (st.bestMs != null && elapsedMs < st.bestMs) { dmg += 2; fb.notes.push("New personal best +2"); }
      st.bestMs = st.bestMs == null ? elapsedMs : Math.min(st.bestMs, elapsedMs);
    }
    if (has(run, "complement") && run.hp < run.maxHp / 2) { dmg = Math.round(dmg * 1.5); fb.notes.push("Complement ×1.5"); }
    if (f.bayesArmed) { dmg *= 3; f.bayesArmed = false; fb.notes.push("Bayes' Update ×3"); }
    f.correctCount = (f.correctCount ?? 0) + 1;
    if (has(run, "amortized") && f.correctCount % 3 === 0) { dmg *= 2; fb.notes.push("Amortized ×2"); }
    if (has(run, "shortest") && f.correctCount === 1) { dmg *= 2; fb.notes.push("Shortest Path ×2"); }
    if (assisted) { dmg = Math.ceil(dmg / 2); fb.notes.push("Used Notes: half damage, no mastery gain"); }
    if (has(run, "accepting") && f.hp < f.maxHp / 4 && dmg < f.hp) { dmg = f.hp; fb.notes.push("Accepting State: finished off"); }
    run.lastTopic = skill.topic;
    if (has(run, "orthogonal") && skill.topic === "linalg" && !f.shielded) { f.shielded = true; fb.notes.push("Orthogonality: next charged hit cancelled"); }
    if (has(run, "lln") && skill.topic === "probability") run.llnBonus += 1;
    if (has(run, "memoize") && st.box > M.MASTERED_BOX) heal(run, fb, 2, "Memoize"); // was mastered before this answer
    if (has(run, "regression") && run.hp < run.maxHp / 3) heal(run, fb, 3, "Regression to the Mean");
    if (f.inverseOwed) { heal(run, fb, f.inverseOwed, "Inverse Function"); f.inverseOwed = 0; }
    if (!run.solved.includes(skill.id)) run.solved.push(skill.id);
    f.streak += 1;
    f.hp = Math.max(0, f.hp - dmg);
    fb.dealt = dmg;
  } else {
    run.stats.wrong += 1;
    let dmg = Math.round(f.atk * (skill.kind === "choice" ? CHOICE_MISS_MULT : 1));
    if (confidence === "sure") { dmg += SURE_PENALTY; fb.sureWrong = true; }
    if (has(run, "pigeonhole") && !f.pigeonholeUsed) { dmg = 0; f.pigeonholeUsed = true; fb.notes.push("Pigeonhole blocked the hit"); }
    dmg = capHit(run, dmg);
    run.hp = Math.max(0, run.hp - dmg);
    fb.taken = dmg;
    f.streak = 0;
    if (has(run, "inverse") && !f.inverseUsed && dmg > 0) { f.inverseUsed = true; f.inverseOwed = dmg; fb.notes.push(`Inverse Function: your next correct answer heals ${dmg}`); }
    if (has(run, "bayes")) f.bayesArmed = true;
    if (has(run, "descent") && f.atk > 2) { f.atk -= 1; fb.notes.push(`Gradient Descent: enemy attack now ${f.atk}`); }
    run.retry.push({ id: skill.id, wait: confidence === "sure" ? RETRY_GAP - 1 : RETRY_GAP });
    if (!run.missed.includes(skill.id)) run.missed.push(skill.id);
  }

  if (f.hp > 0 && run.hp > 0 && f.turn % f.chargeEvery === 0) {
    if (f.shielded) {
      f.shielded = false;
      fb.chargeBlocked = true;
    } else {
      const parry = pickProof(profile, run, rng);
      if (parry) {
        f.parry = { ...parry, chosen: null, charge: f.charge, active: false };
        fb.parryPending = true;
      } else {
        const dmg = capHit(run, f.charge);
        run.hp = Math.max(0, run.hp - dmg);
        fb.chargeTaken = dmg;
      }
    }
  }
  keepRng(run, rng);

  for (const t of unlockedTopics(profile)) {
    if (!topicsBefore.includes(t)) fb.unlocks.push({ kind: "topic", id: t, name: TOPICS.find((x) => x.id === t).name });
  }
  for (const s of M.unlockedSkills(profile)) {
    if (!skillsBefore.includes(s)) fb.unlocks.push({ kind: "skill", id: s, name: SKILL_BY_ID[s].name });
  }

  f.outcome = run.hp <= 0 ? "lost" : f.hp <= 0 ? "won" : null;
  f.feedback = fb;
  return fb;
}

// Called when the player taps Continue on the answer screen.
// With a broken proof pending, the first Continue opens the proof; after the
// player taps a step, the next Continue moves on.
export function continueFight(profile, run) {
  const f = run.fight;
  if (f.parry) {
    if (!f.parry.active) {
      if (!f.feedback) return;
      f.parry.active = true;
      f.feedback = null;
      return;
    }
    if (f.parry.chosen == null) return;
    f.parry = null;
  } else if (!f.feedback) return;
  const rng = rngOf(run);
  if (f.outcome === "lost") {
    endRun(profile, run, false);
  } else if (f.outcome === "won") {
    const enemy = ENEMIES[f.enemyId];
    if (enemy.boss) {
      run.bossesBeaten = [...(run.bossesBeaten ?? []), f.enemyId];
      if ((run.floor ?? 1) < (run.floors ?? 1)) nextFloor(profile, run, rng);
      else endRun(profile, run, true);
    } else {
      if (enemy.elite) { run.maxHp += 3; run.hp += 3; }
      run.reward = { kind: enemy.elite ? "elite" : "fight", options: rewardOptions(profile, run, rng, enemy.elite ? 3 : 2) };
      run.fight = null;
      run.phase = "reward";
    }
  } else {
    nextProblem(profile, run, rng);
  }
  keepRng(run, rng);
}

// Long runs: after a floor's Paradox, recover a quarter of your missing HP,
// take a page (3 Lemmas to choose from), then descend to a fresh map.
function nextFloor(profile, run, rng) {
  const before = run.hp;
  run.hp += Math.ceil((run.maxHp - run.hp) * FLOOR_HEAL);
  run.reward = { kind: "boss", options: rewardOptions(profile, run, rng, 3), healed: run.hp - before };
  run.fight = null;
  run.phase = "reward";
  run.floor += 1;
  run.map = generateMap(rng);
  run.at = null;
  run.path = [];
}

export function lemmaPool(profile, run) {
  const topics = unlockedTopics(profile);
  return Object.keys(LEMMAS).filter((id) => {
    const L = LEMMAS[id];
    return !run.lemmas.includes(id) && (!L.requires || L.requires(profile, topics));
  });
}

// Up to `lemmaCount` Lemmas, topped up to 3 options with a heal or max-HP boost.
function rewardOptions(profile, run, rng, lemmaCount) {
  const lemmas = rng.shuffle(lemmaPool(profile, run)).slice(0, lemmaCount);
  const options = lemmas.map((id) => ({ kind: "lemma", id }));
  const utility = rng.shuffle([{ kind: "heal", amount: 8 }, { kind: "maxhp", amount: 5 }]);
  while (options.length < 3 && utility.length) options.push(utility.shift());
  return options;
}

export function chooseReward(profile, run, index) {
  if (run.phase !== "reward") return;
  const opt = run.reward.options[index];
  if (opt) {
    if (opt.kind === "lemma") {
      run.lemmas.push(opt.id);
      if (!profile.lemmasSeen.includes(opt.id)) profile.lemmasSeen.push(opt.id);
    } else if (opt.kind === "heal") {
      run.hp = Math.min(run.maxHp, run.hp + opt.amount);
    } else if (opt.kind === "maxhp") {
      run.maxHp += opt.amount;
      run.hp += opt.amount;
    }
  }
  run.reward = null;
  run.phase = "map";
}

export function leaveRest(run) {
  if (run.phase === "rest") run.phase = "map";
}

function endRun(profile, run, won) {
  run.phase = "over";
  run.fight = null;
  run.result = {
    won, correct: run.stats.correct, wrong: run.stats.wrong, nodes: run.stats.nodes,
    lemmas: run.lemmas.slice(), durationMs: Date.now() - run.startedAt,
    mode: run.mode ?? "short", floor: run.floor ?? 1, floors: run.floors ?? 1,
    missed: (run.missed ?? []).slice(), fixed: (run.fixed ?? []).slice(),
  };
  profile.runsCompleted += 1;
  if (won) profile.runsWon += 1;
  if (won && run.mode === "long") profile.longRunsWon = (profile.longRunsWon ?? 0) + 1;
}

export function abandonRun(profile, run) {
  if (run.phase !== "over") endRun(profile, run, false);
}
