"use client";

import React, { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { Check, Cloud, CloudOff, Download, HardDrive, Loader2, LogOut, RefreshCw, Trash2, Upload } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { askConfirm } from "@/components/ui/AskDialog";
import { DeleteAccount } from "@/components/settings/AccountSecurity";
import {
  forceSync,
  getSyncStatus,
  importBackup,
  markChanged,
  subscribeSyncStatus,
  SYNCED_EVENT,
  type SyncStatusSnapshot,
} from "@/lib/sync/userSync";
import type { UserProfile } from "@/types";

const SERVER_SYNC_SNAPSHOT: SyncStatusSnapshot = {
  enabled: false,
  isSyncing: false,
  pendingCount: 0,
  lastSyncAt: null,
  error: null,
};

interface StorageBucket {
  id: string;
  label: string;
  bytes: number;
  keys: string[];
  clearable?: { label: string; confirmTitle: string; confirmBody: string; markSync?: boolean };
}

function measureStorage(): { totalBytes: number; buckets: StorageBucket[] } {
  if (typeof window === "undefined") return { totalBytes: 0, buckets: [] };
  const map: Record<string, StorageBucket> = {
    lessons: { id: "lessons", label: "Lessons & bookmarks", bytes: 0, keys: [] },
    coding: {
      id: "coding",
      label: "Coding, drafts & submissions",
      bytes: 0,
      keys: [],
    },
    tests: {
      id: "tests",
      label: "Mock tests & review queues",
      bytes: 0,
      keys: [],
      clearable: {
        label: "Clear test history",
        confirmTitle: "Clear mock test history?",
        confirmBody: "Removes saved mock test scores from this device. Your lesson progress and review queues stay.",
        markSync: true,
      },
    },
    tools: { id: "tools", label: "Tools, career & profile cache", bytes: 0, keys: [] },
    prefs: { id: "prefs", label: "Settings & preferences", bytes: 0, keys: [] },
  };

  let totalBytes = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      if (/^sb-.*-auth-token/.test(k) || /token|session/i.test(k) || k.startsWith("studyhub_vault:")) continue;
      const v = localStorage.getItem(k) ?? "";
      const size = (k.length + v.length) * 2; // UTF-16 bytes in localStorage
      totalBytes += size;

      if (k.startsWith("studyhub_learn_") || k.startsWith("studyhub_lesson_")) {
        map.lessons.bytes += size;
        map.lessons.keys.push(k);
      } else if (
        k.startsWith("studyhub:submissions") ||
        k.startsWith("studyhub_problem_") ||
        k.startsWith("studyhub:daily-code") ||
        k.includes("draft")
      ) {
        map.coding.bytes += size;
        map.coding.keys.push(k);
      } else if (k.startsWith("studyhub:tests:") || k.startsWith("studyhub:review:") || k === "studyhub:daily") {
        map.tests.bytes += size;
        map.tests.keys.push(k);
      } else if (k.startsWith("sh-")) {
        map.prefs.bytes += size;
        map.prefs.keys.push(k);
      } else if (k.startsWith("studyhub") || k.startsWith("pathward")) {
        map.tools.bytes += size;
        map.tools.keys.push(k);
      }
    }
  } catch {}

  return { totalBytes, buckets: Object.values(map) };
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function formatTimeAgo(ms: number | null): string {
  if (!ms) return "Never";
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 10) return "Just now";
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(ms).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function DataSettings({
  email,
  profile,
}: {
  email?: string | null;
  profile: Partial<UserProfile>;
}) {
  const sync = useSyncExternalStore(subscribeSyncStatus, getSyncStatus, () => SERVER_SYNC_SNAPSHOT);
  const fileRef = useRef<HTMLInputElement>(null);

  const [syncMessage, setSyncMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [importMessage, setImportMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [storageVersion, setStorageVersion] = useState(0);

  const refreshStorage = useCallback(() => setStorageVersion((v) => v + 1), []);
  // Re-measure storage when storageVersion increments or mount happens
  const storage = React.useMemo(() => {
    void storageVersion;
    return measureStorage();
  }, [storageVersion]);

  const handleForceSync = async () => {
    setSyncMessage(null);
    const res = await forceSync();
    refreshStorage();
    if (res.ok) {
      setSyncMessage({ kind: "ok", text: "Synced with your account." });
    } else {
      setSyncMessage({ kind: "err", text: res.error || "Sync failed." });
    }
  };

  // Profile plus everything StudyHub keeps on this device (progress, notes, bookmarks, review queue,
  // preferences). Sign-in tokens are left out so the file is safe to keep or share.
  const exportData = () => {
    const device: Record<string, unknown> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      if (/^sb-.*-auth-token/.test(k) || /token|session/i.test(k) || k.startsWith("studyhub_vault:")) continue;
      const v = localStorage.getItem(k);
      try {
        device[k] = JSON.parse(v ?? "null");
      } catch {
        device[k] = v;
      }
    }
    const payload = { exportedAt: new Date().toISOString(), profile, device };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `studyhub_export_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setImportMessage(null);

    let parsed: unknown;
    try {
      const text = await file.text();
      parsed = JSON.parse(text);
    } catch {
      setImportMessage({ kind: "err", text: "Could not read that file. Make sure it is valid JSON." });
      return;
    }

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) || !("device" in parsed)) {
      setImportMessage({ kind: "err", text: "This file does not appear to be a StudyHub JSON backup." });
      return;
    }

    const obj = parsed as { exportedAt?: string; device?: Record<string, unknown> };
    const entryCount = obj.device && typeof obj.device === "object" ? Object.keys(obj.device).length : 0;
    const dateLabel = obj.exportedAt
      ? new Date(obj.exportedAt).toLocaleDateString(undefined, { dateStyle: "medium" })
      : "an earlier session";

    const ok = await askConfirm("Restore from backup?", {
      body: `Found ${entryCount} local entries exported on ${dateLabel}. Progress, submissions, and test histories will merge with your existing data.`,
      ok: "Restore backup",
    });
    if (!ok) return;

    const result = importBackup(parsed);
    refreshStorage();
    if (result.ok) {
      setImportMessage({
        kind: "ok",
        text: `Restored ${result.restoredKeys} ${result.restoredKeys === 1 ? "entry" : "entries"} and scheduled sync.`,
      });
    } else {
      setImportMessage({ kind: "err", text: result.error });
    }
  };

  const handleClearBucket = async (bucket: StorageBucket) => {
    if (!bucket.clearable) return;
    const testKeys = bucket.keys.filter((k) => k.startsWith("studyhub:tests:"));
    if (!testKeys.length) return;
    const ok = await askConfirm(bucket.clearable.confirmTitle, {
      body: bucket.clearable.confirmBody,
      ok: "Clear history",
      danger: true,
    });
    if (!ok) return;
    for (const k of testKeys) {
      localStorage.setItem(k, "[]");
      if (bucket.clearable.markSync) markChanged(k);
    }
    window.dispatchEvent(new Event(SYNCED_EVENT));
    refreshStorage();
  };

  // Signs out and wipes this browser's StudyHub data. It does not delete the account on the server.
  const signOutAndClear = async () => {
    const ok = await askConfirm("Sign out and clear this device?", {
      body: "Your local progress, notes and settings on this browser are removed. Your account itself is not deleted.",
      ok: "Sign out and clear",
      danger: true,
    });
    if (!ok) return;
    try {
      const { supabase } = await import("@/lib/supabase/client");
      await supabase.auth.signOut({ scope: "local" });
    } catch {}
    document.cookie = "auth-session=; path=/; max-age=0; SameSite=Lax";
    document.cookie = "onboarding-complete=; path=/; max-age=0; SameSite=Lax";
    localStorage.clear();
    sessionStorage.clear();
    window.location.replace("/login");
  };

  const statusBadge = !sync.enabled ? (
    <Badge variant="neutral" dot>Local only</Badge>
  ) : sync.isSyncing ? (
    <Badge variant="warning" dot>Syncing</Badge>
  ) : sync.error ? (
    <Badge variant="danger" dot>Sync issue</Badge>
  ) : sync.pendingCount > 0 ? (
    <Badge variant="warning" dot>{sync.pendingCount} pending</Badge>
  ) : (
    <Badge variant="success" dot>All synced</Badge>
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="display text-[32px]">Your data</h2>
        <p className="mt-1 text-sm text-body">Cloud synchronization, portable backups, and local storage controls.</p>
      </div>

      {/* Cloud Sync Status */}
      <div className="border-t-[1.5px] border-hair pt-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="flex items-center gap-2 font-semibold">
                {sync.enabled ? <Cloud className="size-4 text-accent-ink" /> : <CloudOff className="size-4 text-mute" />}
                Cloud sync
              </h3>
              {statusBadge}
            </div>
            <p className="mt-1 text-[13.5px] text-body">
              {sync.enabled
                ? `Last synced: ${formatTimeAgo(sync.lastSyncAt)}${sync.pendingCount > 0 ? ` · ${sync.pendingCount} queued` : ""}`
                : "Sign in to sync your progress, notes, and submissions across devices."}
            </p>
            {sync.error && (
              <p role="alert" className="mt-1.5 text-[13px] font-medium text-danger">
                {sync.error}
              </p>
            )}
            {syncMessage && (
              <p
                role="status"
                className={`mt-1.5 flex items-center gap-1.5 text-[13px] font-medium ${syncMessage.kind === "ok" ? "text-note" : "text-danger"}`}
              >
                {syncMessage.kind === "ok" && <Check className="size-3.5" />}
                {syncMessage.text}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleForceSync}
            disabled={!sync.enabled || sync.isSyncing}
            className={buttonClass("secondary", "sm")}
          >
            {sync.isSyncing ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
            {sync.isSyncing ? "Syncing…" : "Sync now"}
          </button>
        </div>
      </div>

      {/* Export JSON */}
      <div className="flex flex-col justify-between gap-3 border-t-[1.5px] border-hair pt-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-semibold">Download your data</h3>
          <p className="max-w-prose text-[14px] text-body">
            Your profile plus the progress, notes, bookmarks, review queue and settings stored on this device, as one JSON file. Sign-in tokens are not included.
          </p>
        </div>
        <button type="button" onClick={exportData} className={buttonClass("secondary", "sm")}>
          <Download className="size-4" /> Export JSON
        </button>
      </div>

      {/* Restore / Import JSON */}
      <div className="border-t-[1.5px] border-hair pt-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold">Restore from backup</h3>
            <p className="max-w-prose text-[14px] text-body">
              Import a previously exported <span className="font-mono text-[12.5px]">studyhub_export_*.json</span> file. Progress, test attempts, and submissions merge safely without overwriting newer solves.
            </p>
            {importMessage && (
              <p
                role="status"
                className={`mt-1.5 flex items-center gap-1.5 text-[13px] font-medium ${importMessage.kind === "ok" ? "text-note" : "text-danger"}`}
              >
                {importMessage.kind === "ok" && <Check className="size-3.5" />}
                {importMessage.text}
              </p>
            )}
          </div>
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="sr-only"
              aria-label="Choose StudyHub backup JSON file"
            />
            <button type="button" onClick={() => fileRef.current?.click()} className={buttonClass("secondary", "sm")}>
              <Upload className="size-4" /> Import JSON
            </button>
          </div>
        </div>
      </div>

      {/* Local Storage Breakdown */}
      <div className="border-t-[1.5px] border-hair pt-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 font-semibold">
              <HardDrive className="size-4 text-mute" /> Device storage
            </h3>
            <p className="text-[13px] text-mute">Space used in this browser&apos;s local storage.</p>
          </div>
          <span className="font-mono text-[12px] font-semibold text-ink">{formatBytes(storage.totalBytes)}</span>
        </div>
        <dl className="rounded-xl border-[1.5px] border-hair bg-paper-2/50 px-4">
          {storage.buckets.map((bucket) => {
            const hasTests = bucket.id === "tests" && bucket.keys.some((k) => k.startsWith("studyhub:tests:") && (localStorage.getItem(k) || "[]") !== "[]");
            return (
              <div key={bucket.id} className="flex flex-wrap items-center justify-between gap-2 border-b-[1.5px] border-hair py-2.5 last:border-b-0">
                <dt className="text-[14px] text-body">{bucket.label}</dt>
                <dd className="flex items-center gap-3">
                  {bucket.clearable && hasTests && (
                    <button
                      type="button"
                      onClick={() => handleClearBucket(bucket)}
                      className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-accent-ink hover:underline"
                    >
                      <Trash2 className="size-3" /> {bucket.clearable.label}
                    </button>
                  )}
                  <span className="font-mono text-[12px] text-ink">{formatBytes(bucket.bytes)}</span>
                </dd>
              </div>
            );
          })}
        </dl>
      </div>

      {/* Sign out & clear */}
      <div className="flex flex-col justify-between gap-3 border-t-[1.5px] border-hair pt-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-semibold">Sign out and clear this device</h3>
          <p className="max-w-prose text-[14px] text-body">Removes StudyHub&apos;s local data from this browser. Your account stays.</p>
        </div>
        <button type="button" onClick={signOutAndClear} className={buttonClass("danger", "sm")}>
          <LogOut className="size-4" /> Sign out and clear
        </button>
      </div>

      <DeleteAccount email={email} />
    </div>
  );
}
