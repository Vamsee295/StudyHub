"use client";
// Display, editor, study, and AI preferences. Kept in localStorage and mirrored to the signed-in account
// (lib/settingsSync.ts), so they follow the student to another browser.
import { useSyncExternalStore } from "react";
import { PREF_CHANGED_EVENT, PREFS_HYDRATED_EVENT } from "./theme-script";

export type ReadingSize = "sm" | "md" | "lg" | "xl";
export const READING_SCALE: Record<ReadingSize, number> = { sm: 0.92, md: 1, lg: 1.12, xl: 1.25 };

export type EditorFontFamily = "JetBrains Mono" | "Fira Code" | "Cascadia Code" | "monospace";

export type EditorPrefs = {
  language: "java" | "python" | "cpp";
  fontSize: number;
  tabSize: 2 | 4;
  wordWrap: boolean;
  minimap: boolean;
  fontFamily: EditorFontFamily;
  fontLigatures: boolean;
  bracketColorization: boolean;
  indentGuides: boolean;
  lineNumbers: "on" | "relative" | "off";
  cursorStyle: "line" | "block" | "underline";
};

export const EDITOR_DEFAULTS: EditorPrefs = {
  language: "java",
  fontSize: 13,
  tabSize: 4,
  wordWrap: false,
  minimap: false,
  fontFamily: "JetBrains Mono",
  fontLigatures: true,
  bracketColorization: true,
  indentGuides: true,
  lineNumbers: "on",
  cursorStyle: "line",
};

export function editorFontCss(family: EditorFontFamily): string {
  switch (family) {
    case "Fira Code":
      return "'Fira Code', 'JetBrains Mono', ui-monospace, monospace";
    case "Cascadia Code":
      return "'Cascadia Code', 'JetBrains Mono', ui-monospace, monospace";
    case "monospace":
      return "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    default:
      return "'JetBrains Mono', ui-monospace, monospace";
  }
}

const READING_KEY = "sh-reading-size";
const EDITOR_KEY = "sh-editor";

const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  window.addEventListener(PREFS_HYDRATED_EVENT, l);
  return () => {
    listeners.delete(l);
    window.removeEventListener(PREFS_HYDRATED_EVENT, l);
  };
};
const read = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
  listeners.forEach((l) => l());
  window.dispatchEvent(new Event(PREF_CHANGED_EVENT));
};

export function useReadingSize() {
  const size = useSyncExternalStore(subscribe, () => (read(READING_KEY) as ReadingSize) || "md", () => "md" as ReadingSize);
  return [READING_SCALE[size] ? size : "md", (s: ReadingSize) => write(READING_KEY, s)] as const;
}

export type ReviewPace = "standard" | "accelerated";

export type StudyPrefs = {
  /** Mark a lesson complete as soon as the reader reaches its end. */
  autoComplete: boolean;
  /** Questions per review session; 0 = everything due. */
  reviewBatch: number;
  /** Notification types hidden from the bell (system notices always show). */
  mutedNotifications: string[];
  /** Spaced repetition pacing: standard (1,3,7,14,30d) vs accelerated (1,2,4,7,14d). */
  reviewPace: ReviewPace;
  /** Daily practice goal: problems solved per day. */
  dailyProblemGoal: number;
  /** Daily reading goal: lessons completed per day. */
  dailyLessonGoal: number;
  /** Optional target campus/placement drive date (YYYY-MM-DD). */
  driveDate: string;
};

export const STUDY_DEFAULTS: StudyPrefs = {
  autoComplete: false,
  reviewBatch: 0,
  mutedNotifications: [],
  reviewPace: "standard",
  dailyProblemGoal: 2,
  dailyLessonGoal: 1,
  driveDate: "",
};

const STUDY_KEY = "sh-study";

export type AiMode = "socratic" | "interviewer" | "detailed";

export type AiPrefs = {
  /** Tutor persona / response behavior for Ask StudyHub. */
  mode: AiMode;
  /** Remember assistant conversation across route transitions in sessionStorage. */
  persistChat: boolean;
};

export const AI_DEFAULTS: AiPrefs = {
  mode: "socratic",
  persistChat: true,
};

const AI_KEY = "sh-ai";

// A JSON preference object. The snapshot must be a stable value, so parse once per stored string.
function jsonPref<T extends object>(key: string, defaults: T) {
  let cachedRaw: string | null = null;
  let cached = defaults;
  const get = () => {
    const raw = read(key);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      try {
        cached = { ...defaults, ...(raw ? JSON.parse(raw) : {}) };
      } catch {
        cached = defaults;
      }
    }
    return cached;
  };
  const set = (patch: Partial<T>) => write(key, JSON.stringify({ ...get(), ...patch }));
  const use = () => [useSyncExternalStore(subscribe, get, () => defaults), set] as const;
  return { get, set, use };
}

const editor = jsonPref(EDITOR_KEY, EDITOR_DEFAULTS);
const study = jsonPref(STUDY_KEY, STUDY_DEFAULTS);
const ai = jsonPref(AI_KEY, AI_DEFAULTS);

export const useEditorPrefs = editor.use;
export const getEditorPrefs = editor.get;
export const useStudyPrefs = study.use;
export const getStudyPrefs = study.get;
export const useAiPrefs = ai.use;
export const getAiPrefs = ai.get;
