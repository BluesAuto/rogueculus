// Leitner-box mastery, kept between runs. Pure functions over a plain `profile`
// object so the tests can run them without a browser.
//
// Each skill lives in a box 0..5. A first-try correct answer moves it up one
// box, but at most once per calendar day: mastery has to be shown on separate
// days, which is what makes this spaced repetition rather than cramming.
// A miss drops it to box 1 (or 0 if it was already at 0 or 1).
// A skill is "due" again INTERVAL_DAYS[box] days after you last saw it.
//
// Difficulty follows the box, plus a same-day boost: 3 correct in a row on a
// skill today bumps its problems up one tier for the rest of the day.
//
// Answers given after peeking at Notes are "assisted": they never raise the
// box and don't count toward accuracy, but a miss still drops the box.

import { TOPICS, ALL_SKILLS, SKILL_BY_ID } from "./skills/index.js";

export const INTERVAL_DAYS = [0, 1, 2, 4, 8, 16];

// Swappable clock so tests can pretend days pass.
export const clock = { now: () => Date.now() };
export function today() {
  const d = new Date(clock.now());
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
}
export const MASTERED_BOX = 4;
export const TOPIC_UNLOCK_ACCURACY = 0.7;
export const TOPIC_UNLOCK_MIN_ATTEMPTS = 8;
export const SKILL_UNLOCK_CORRECT = 2;

export function newProfile() {
  return {
    version: 1,
    runsCompleted: 0,
    runsWon: 0,
    skills: {}, // id -> see skillState()
    settings: { speedBonus: true, haptics: true, notesCost: false, confidence: true },
    lemmasSeen: [],
    longRunsWon: 0,
    recent: {}, // skill id -> fingerprints of its last few questions (see game.js)
    proofs: { seen: 0, caught: 0 }, // broken proofs faced and parried
    calibration: { sure: [0, 0], guess: [0, 0] }, // [answers, right] for each call
  };
}

export function skillState(profile, id) {
  if (!profile.skills[id]) {
    profile.skills[id] = {
      box: 0, lastDay: null, promotedDay: null, attempts: 0, correct: 0, assisted: 0,
      seenPrimer: false, bestMs: null, streakDay: null, streak: 0,
    };
  }
  return profile.skills[id];
}

export function tierFor(box) {
  return box <= 1 ? 1 : box <= 3 ? 2 : 3;
}

export function isMastered(profile, id) {
  return (profile.skills[id]?.box ?? 0) >= MASTERED_BOX;
}

// The tier (1-3) to ask this skill at right now.
export function currentTier(profile, id) {
  const s = profile.skills[id];
  if (!s) return 1;
  const boost = s.streakDay === today() && s.streak >= 3 ? 1 : 0;
  return Math.min(3, tierFor(s.box) + boost);
}

// Record an answer to a fresh problem. A `guessed` right answer (the player
// tapped Guess) counts toward accuracy and unlocks, but it doesn't promote the
// box or build the same-day tier streak: luck isn't mastery.
export function recordAttempt(profile, id, correct, { assisted = false, guessed = false } = {}) {
  const s = skillState(profile, id);
  const d = today();
  if (s.streakDay !== d) { s.streakDay = d; s.streak = 0; }
  s.lastDay = d;
  if (!correct) {
    s.missDay = d;
    if (!assisted) s.attempts += 1;
    else s.assisted = (s.assisted ?? 0) + 1;
    s.box = s.box <= 1 ? 0 : 1;
    s.streak = 0;
    return s;
  }
  if (assisted) {
    s.assisted = (s.assisted ?? 0) + 1;
    return s;
  }
  s.attempts += 1;
  s.correct += 1;
  if (guessed) return s;
  s.streak += 1;
  if (s.promotedDay !== d) {
    s.box = Math.min(5, s.box + 1);
    s.promotedDay = d;
  }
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

// Skills missed in the last week that are still in a low box. Paradox bosses
// draw on these (successive relearning: come back to what you got wrong).
export const STRUGGLE_DAYS = 7;
export function recentStruggles(profile) {
  const d = today();
  return Object.keys(profile.skills).filter((id) => {
    const s = profile.skills[id];
    return SKILL_BY_ID[id] && s.missDay != null && d - s.missDay <= STRUGGLE_DAYS && s.box <= 2;
  });
}

export function isDue(profile, id) {
  const s = profile.skills[id];
  if (!s || s.lastDay == null) return true;
  return today() - s.lastDay >= INTERVAL_DAYS[s.box];
}

// Choose the next skill to ask. Interleaving: never the same skill twice in a
// row when there's another option. Weights favor due and weak skills, new
// skills (until they've been answered right twice), and the enemy's topic.
// `forced` is a skill queued to come back after a miss.
export function pickSkill(profile, rng, { last = null, preferTopic = null, forced = null } = {}) {
  const pool = unlockedSkills(profile);
  if (forced && pool.includes(forced) && forced !== last) return forced;
  const candidates = pool.length > 1 ? pool.filter((id) => id !== last) : pool;
  const entries = candidates.map((id) => {
    const s = profile.skills[id];
    let w = 1;
    if (!s || s.attempts === 0) w += 4; // new skill: introduce it soon
    else {
      if (s.correct < SKILL_UNLOCK_CORRECT) w += 2; // still new: bring it back so the next skill opens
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
