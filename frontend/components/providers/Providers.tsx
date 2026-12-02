"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

// Loaded as its own chunk, so the landing page (which uses none of it) ships without the auth client,
// profile, sync and onboarding code. Every other route renders it on the server as before.
const AppProviders = dynamic(() => import("./AppProviders"));

const WARM_EVERY = 9 * 60_000; // the free host sleeps after about 15 quiet minutes

/** Keeps the backend awake while the site is open: once on arrival, then every few minutes. */
function useWarmBackend() {
  useEffect(() => {
    const ping = () => {
      if (document.visibilityState === "hidden") return;
      try {
        const last = Number(sessionStorage.getItem("sh-warm") || 0);
        if (Date.now() - last < WARM_EVERY / 2) return;
        sessionStorage.setItem("sh-warm", String(Date.now()));
      } catch {
        /* storage blocked: ping anyway */
      }
      fetch("/api/warm", { cache: "no-store", keepalive: true }).catch(() => {});
    };
    ping();
    const t = setInterval(ping, WARM_EVERY);
    return () => clearInterval(t);
  }, []);
}

export function Providers({ children }: { children: React.ReactNode }) {
  useWarmBackend();
  return usePathname() === "/" ? <>{children}</> : <AppProviders>{children}</AppProviders>;
}
