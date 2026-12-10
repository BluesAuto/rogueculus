// Leitner-box mastery, kept between runs. Pure functions over a plain `profile`
// object so the tests can run them without a browser.
//
// Each skill lives in a box 0..5. A first-try correct answer moves it up one
// box, but at most once per run: mastery has to be shown on separate runs,
// which is what makes this spaced repetition rather than cramming.
// A miss drops it to box 1 (or 0 if it was already at 0 or 1).
// A skill is "due" again after INTERVALS[box] completed runs.

import { TOPICS, ALL_SKILLS, SKILL_BY_ID } from "./skills/index.js";

export const INTERVALS = [0, 1, 2, 4, 8, 16];
export const MASTERED_BOX = 4;
export const TOPIC_UNLOCK_ACCURACY = 0.7;
export const TOPIC_UNLOCK_MIN_ATTEMPTS = 8;
export const SKILL_UNLOCK_CORRECT = 2;

export function newProfile() {
  return {
    version: 1,
    runsCompleted: 0,
    runsWon: 0,
    skills: {}, // id -> { box, lastRun, attempts, correct, seenPrimer, bestMs }
    settings: { speedBonus: true, haptics: true },
    lemmasSeen: [],
  };
}

export function skillState(profile, id) {
  if (!profile.skills[id]) {
    profile.skills[id] = { box: 0, lastRun: -1, promotedRun: -1, attempts: 0, correct: 0, seenPrimer: false, bestMs: null };
  }
  return profile.skills[id];
}

export function tierFor(box) {
  return box <= 1 ? 1 : box <= 3 ? 2 : 3;
}

export function isMastered(profile, id) {
  return (profile.skills[id]?.box ?? 0) >= MASTERED_BOX;
}

// Record a first attempt at a problem. Retries after a miss don't count here.
export function recordAttempt(profile, id, correct) {
  const s = skillState(profile, id);
  s.attempts += 1;
  if (correct) {
    s.correct += 1;
    if (s.promotedRun !== profile.runsCompleted) {
      s.box = Math.min(5, s.box + 1);
      s.promotedRun = profile.runsCompleted;
    }
  } else {
    s.box = s.box <= 1 ? 0 : 1;
  }
  s.lastRun = profile.runsCompleted;
  return s;
}

export function topicAccuracy(profile, topicId) {
  const topic = TOPICS.find((t) => t.id === topicId);
  let attempts = 0, correct = 0;
  for (const sk of topic.skills) {
    const s = profile.skills[sk.id];
    if (s) { attempts += s.attempts; correct += s.correct; }
  }
  return { attempts, correct, accuracy: attempts ? correct / attempts : 0 };
}

export function isTopicUnlocked(profile, topicId) {
  const topic = TOPICS.find((t) => t.id === topicId);
  if (!topic.requires) return true;
  // Already practiced: keep it open even if the unlock order changed later.
  if (topic.skills.some((sk) => profile.skills[sk.id]?.attempts > 0)) return true;
  if (!isTopicUnlocked(profile, topic.requires)) return false;
  const acc = topicAccuracy(profile, topic.requires);
  return acc.attempts >= TOPIC_UNLOCK_MIN_ATTEMPTS && acc.accuracy >= TOPIC_UNLOCK_ACCURACY;
}

// Inside a topic, skills open one at a time: skill i opens once skill i-1 has
// been answered correctly SKILL_UNLOCK_CORRECT times.
export function unlockedSkills(profile) {
  const out = [];
  for (const topic of TOPICS) {
    if (!isTopicUnlocked(profile, topic.id)) continue;
    for (let i = 0; i < topic.skills.length; i++) {
      if (i > 0) {
        const prev = profile.skills[topic.skills[i - 1].id];
        if (!prev || prev.correct < SKILL_UNLOCK_CORRECT) break;
      }
      out.push(topic.skills[i].id);
    }
  }
  return out;
}

export function isDue(profile, id) {
  const s = profile.skills[id];
  if (!s || s.lastRun < 0) return true;
  return profile.runsCompleted - s.lastRun >= INTERVALS[s.box];
}

// Choose the next skill to ask. Interleaving: never the same skill twice in a
// row when there's another option. Weights favor due and weak skills, a brand
// new skill, and the enemy's topic. `forced` is a skill queued to come back
// after a miss.
export function pickSkill(profile, rng, { last = null, preferTopic = null, forced = null } = {}) {
  const pool = unlockedSkills(profile);
  if (forced && pool.includes(forced) && forced !== last) return forced;
  const candidates = pool.length > 1 ? pool.filter((id) => id !== last) : pool;
  const entries = candidates.map((id) => {
    const s = profile.skills[id];
    let w = 1;
    if (!s || s.attempts === 0) w += 3; // new skill: introduce it soon
    else {
      if (isDue(profile, id)) w += 2;
      if (s.box <= 1) w += 1.5;
      if (s.box >= MASTERED_BOX) w *= 0.5;
    }
    if (preferTopic && SKILL_BY_ID[id].topic === preferTopic) w *= 1.6;
    return { item: id, weight: w };
  });
  return rng.weighted(entries);
}

export { ALL_SKILLS };
