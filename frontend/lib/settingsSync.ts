"use client";
// Mirrors the display, editor, study and AI preferences to the signed-in account so they follow the
// student across browsers. Local keys stay the source of truth; this bundles them into one synced value
// ("last write wins", like bookmarks) and unpacks the account's copy when it is newer.
import { applyTheme } from "@/lib/theme";
import { PREF_CHANGED_EVENT, PREFS_HYDRATED_EVENT } from "@/lib/theme-script";
import { markChanged, SYNCED_EVENT } from "@/lib/sync/userSync";

export const SETTINGS_KEY = "studyhub_settings_v1";
export const PREF_KEYS = ["sh-theme", "sh-reduce-motion", "sh-dot-grid", "sh-reading-size", "sh-editor", "sh-study", "sh-ai"] as const;

const get = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};

function snapshot(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of PREF_KEYS) {
    const v = get(k);
    if (v !== null) out[k] = v;
  }
  return out;
}

/** Bundle the current preferences into the synced key and queue a push. */
export function persistSettings() {
  const snap = snapshot();
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(snap));
  } catch {
    return;
  }
  markChanged(SETTINGS_KEY);
}

/** Unpack the account's copy into the local preference keys, then refresh the theme and every listener. */
export function applySettings() {
  let bundle: Record<string, unknown> | null = null;
  try {
    bundle = JSON.parse(get(SETTINGS_KEY) ?? "null");
  } catch {}
  if (!bundle || typeof bundle !== "object") return;
  let changed = false;
  for (const k of PREF_KEYS) {
    const v = bundle[k];
    if (typeof v === "string" && get(k) !== v) {
      try {
        localStorage.setItem(k, v);
        changed = true;
      } catch {}
    }
  }
  if (!changed) return;
  applyTheme();
  window.dispatchEvent(new Event(PREFS_HYDRATED_EVENT));
}

/** Start mirroring; returns a cleanup. Called once by SyncManager. */
export function initSettingsSync() {
  if (get(SETTINGS_KEY) === null && PREF_KEYS.some((k) => get(k) !== null)) persistSettings();   // first run on a device that already has choices
  window.addEventListener(PREF_CHANGED_EVENT, persistSettings);
  window.addEventListener(SYNCED_EVENT, applySettings);
  window.addEventListener(PREFS_HYDRATED_EVENT, applyTheme);   // a restored backup may carry a different theme
  applySettings();
  return () => {
    window.removeEventListener(PREF_CHANGED_EVENT, persistSettings);
    window.removeEventListener(SYNCED_EVENT, applySettings);
    window.removeEventListener(PREFS_HYDRATED_EVENT, applyTheme);
  };
}
