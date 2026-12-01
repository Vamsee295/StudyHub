// Server-safe half of lib/theme.ts (no React), so app/layout.tsx can inline the script.
export const THEME_KEY = "sh-theme";
export const MOTION_KEY = "sh-reduce-motion";
export const DOT_GRID_KEY = "sh-dot-grid";
export const PREF_CHANGED_EVENT = "studyhub:pref-changed";   // a display/editor/study/AI preference was written here
export const PREFS_HYDRATED_EVENT = "studyhub:prefs-hydrated"; // preferences were replaced from the account

// Runs before first paint, so a dark start never flashes paper. Static string, no user input.
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}")||"paper",g=localStorage.getItem("${DOT_GRID_KEY}")||"subtle",h=document.documentElement;if(t==="system")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"paper";h.dataset.theme=t;h.dataset.dots=g;if(t==="dark")h.classList.replace("theme-paper","theme-dark");if(localStorage.getItem("${MOTION_KEY}")==="1")h.classList.add("reduce-motion")}catch(e){}`;
