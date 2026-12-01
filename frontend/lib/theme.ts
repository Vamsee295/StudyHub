"use client";
// Theme + motion preferences. Stored per device in localStorage (a display choice, not account data).
import { useSyncExternalStore } from "react";
import { THEME_KEY, MOTION_KEY, DOT_GRID_KEY, PREF_CHANGED_EVENT, PREFS_HYDRATED_EVENT } from "./theme-script";

export type Theme = "paper" | "dark" | "system";
export type DotGrid = "subtle" | "crisp" | "off";

const listeners = new Set<() => void>();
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
const subscribe = (l: () => void) => {
  listeners.add(l);
  window.addEventListener(PREFS_HYDRATED_EVENT, l);
  return () => {
    listeners.delete(l);
    window.removeEventListener(PREFS_HYDRATED_EVENT, l);
  };
};

/** Applies the resolved theme to <html>; call after changing the stored choice or when the OS flips. */
export function applyTheme() {
  const choice = (read(THEME_KEY) as Theme) || "paper";
  const dark = choice === "dark" || (choice === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  const dotGrid = (read(DOT_GRID_KEY) as DotGrid) || "subtle";
  const h = document.documentElement;
  h.dataset.theme = dark ? "dark" : "paper";
  h.dataset.dots = dotGrid;
  h.classList.toggle("theme-dark", dark);
  h.classList.toggle("theme-paper", !dark);
  h.classList.toggle("reduce-motion", read(MOTION_KEY) === "1");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#121110" : "#f5efe6");
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, () => (read(THEME_KEY) as Theme) || "paper", () => "paper" as Theme);
  const reduceMotion = useSyncExternalStore(subscribe, () => read(MOTION_KEY) === "1", () => false);
  const dotGrid = useSyncExternalStore(subscribe, () => (read(DOT_GRID_KEY) as DotGrid) || "subtle", () => "subtle" as DotGrid);
  return {
    theme,
    reduceMotion,
    dotGrid,
    setTheme: (t: Theme) => (write(THEME_KEY, t), applyTheme()),
    setReduceMotion: (on: boolean) => (write(MOTION_KEY, on ? "1" : "0"), applyTheme()),
    setDotGrid: (g: DotGrid) => (write(DOT_GRID_KEY, g), applyTheme()),
  };
}
