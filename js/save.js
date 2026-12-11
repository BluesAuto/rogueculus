// Saves live in localStorage on the phone. Nothing is ever sent anywhere.
// The export code is the same JSON, base64-encoded, so you can back it up
// in your notes app and paste it back if the browser ever clears its data.

import { newProfile } from "./mastery.js";

const PROFILE_KEY = "rogueculus.profile";
const RUN_KEY = "rogueculus.run";

export function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) return { ...newProfile(), ...JSON.parse(raw) };
  } catch (e) {
    console.warn("profile unreadable, starting fresh", e);
  }
  return newProfile();
}

export function loadRun() {
  try {
    const raw = localStorage.getItem(RUN_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function save(profile, run) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  if (run && run.phase !== "over") localStorage.setItem(RUN_KEY, JSON.stringify(run));
  else localStorage.removeItem(RUN_KEY);
}

export function exportCode(profile, run) {
  const { recent, ...rest } = profile; // recent questions aren't worth the length
  const json = JSON.stringify({ app: "rogueculus", v: 1, profile: rest, run });
  return btoa(String.fromCharCode(...new TextEncoder().encode(json)));
}

export function importCode(code) {
  const bytes = Uint8Array.from(atob(code.trim()), (c) => c.charCodeAt(0));
  const data = JSON.parse(new TextDecoder().decode(bytes));
  if (data.app !== "rogueculus" || !data.profile) throw new Error("Not a Rogueculus save code");
  return { profile: { ...newProfile(), ...data.profile }, run: data.run ?? null };
}

export function wipe() {
  localStorage.removeItem(PROFILE_KEY);
  localStorage.removeItem(RUN_KEY);
}

// Ask the browser not to evict our data under storage pressure. Installed
// web apps on Android Chrome are usually granted this.
export async function requestPersistence() {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) {
      return await navigator.storage.persist();
    }
    return true;
  } catch {
    return false;
  }
}
