"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { AppLayout } from "@/components/layout/AppLayout";

/** Members see Help inside the app shell; visitors get the page on its own. */
export function HelpFrame({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  return !loading && user ? <AppLayout>{children}</AppLayout> : <>{children}</>;
}
