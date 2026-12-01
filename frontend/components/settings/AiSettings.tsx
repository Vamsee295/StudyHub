"use client";

import { useEffect, useState } from "react";
import { clsx } from "clsx";
import { Check, Loader2, Sparkles, Trash2 } from "lucide-react";
import { aiApi, type AiStatus } from "@/lib/api/ai";
import { useAiPrefs, type AiMode } from "@/lib/prefs";
import { AI_CHAT_CLEAR_EVENT, AI_CHAT_STORAGE_KEY } from "@/components/layout/Assistant";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { askConfirm } from "@/components/ui/AskDialog";

const modes: { id: AiMode; title: string; tag: string; description: string; sample: string }[] = [
  {
    id: "socratic",
    title: "Socratic (Hint-first)",
    tag: "Recommended",
    description: "Guides you with the right pattern, edge cases, and a question instead of handing over full solutions.",
    sample: "“Think about what you need to look up for each element. Can a hash map trade O(n) space for O(1) lookup?”",
  },
  {
    id: "interviewer",
    title: "Strict interviewer",
    tag: "Concise",
    description: "Evaluates complexity, constraints, and edge cases sharply, then probes you with a follow-up question.",
    sample: "“Time is O(n²). What happens when n = 10⁵? How do you drop the inner loop?”",
  },
  {
    id: "detailed",
    title: "Detailed teacher",
    tag: "Step-by-step",
    description: "Walks through concepts thoroughly with structured steps and concrete examples from StudyHub lessons.",
    sample: "“1. Track seen values as you scan. 2. Check if target − num exists. 3. Walk through [2, 7, 11] step by step…”",
  },
];

export function AiSettings() {
  const [prefs, setPrefs] = useAiPrefs();
  const [status, setStatus] = useState<AiStatus | null>(null);
  const [checking, setChecking] = useState(true);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    let live = true;
    aiApi
      .status()
      .then((res) => {
        if (live) setStatus(res);
      })
      .catch(() => {
        if (live) setStatus({ available: false });
      })
      .finally(() => {
        if (live) setChecking(false);
      });
    return () => {
      live = false;
    };
  }, []);

  const clearHistory = async () => {
    const ok = await askConfirm("Clear AI chat history?", {
      body: "Removes your current Ask StudyHub conversation from this browser session.",
      ok: "Clear chat",
      danger: true,
    });
    if (!ok) return;
    try {
      sessionStorage.removeItem(AI_CHAT_STORAGE_KEY);
    } catch {}
    window.dispatchEvent(new Event(AI_CHAT_CLEAR_EVENT));
    setCleared(true);
    setTimeout(() => setCleared(false), 3000);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="display text-[32px]">AI Assistant</h2>
        <p className="mt-1 text-sm text-body">How Ask StudyHub responds when you study or solve problems.</p>
      </div>

      {/* Live backend status */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-[1.5px] border-hair bg-paper-2/60 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <Sparkles className="size-4 text-accent-ink" />
          <span className="text-[14px] font-semibold">Server AI engine</span>
        </div>
        {checking ? (
          <Badge variant="neutral">
            <Loader2 className="size-3 animate-spin" /> Checking
          </Badge>
        ) : status?.available ? (
          <Badge variant="success" dot>
            Online · {status.provider || "configured"}
            {status.model ? ` (${status.model})` : ""}
          </Badge>
        ) : (
          <Badge variant="neutral" dot>
            Unavailable or offline
          </Badge>
        )}
      </div>

      {/* Teaching mode */}
      <fieldset className="border-t-[1.5px] border-hair pt-6">
        <legend className="eyebrow mb-3">Teaching style</legend>
        <div className="grid gap-3">
          {modes.map((m) => {
            const on = prefs.mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setPrefs({ mode: m.id })}
                aria-pressed={on}
                className={clsx(
                  "no-press rounded-2xl border-[2.4px] bg-card p-4 text-left transition-[transform,box-shadow] duration-150",
                  on ? "border-line shadow-[4px_5px_0_var(--hard)]" : "border-hair hover:border-line"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="label-cond text-[17px]">{m.title}</span>
                    <Badge variant={on ? "accent" : "neutral"}>{m.tag}</Badge>
                  </div>
                  {on && <Check className="size-4 shrink-0 text-accent-ink" />}
                </div>
                <p className="mt-1.5 text-[14px] text-body">{m.description}</p>
                <p className="mt-2 rounded-lg bg-paper-2 px-3 py-2 font-mono text-[12px] text-mute">{m.sample}</p>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Session persistence */}
      <label className="flex cursor-pointer items-center justify-between gap-4 border-t-[1.5px] border-hair pt-5">
        <span>
          <span className="block font-semibold">Remember chat across pages</span>
          <span className="block text-[13px] text-mute">Keeps your current Ask StudyHub conversation open as you move between lessons and problems.</span>
        </span>
        <input
          type="checkbox"
          checked={prefs.persistChat}
          onChange={(e) => setPrefs({ persistChat: e.target.checked })}
          className="size-5 shrink-0 cursor-pointer accent-ink"
        />
      </label>

      {/* Clear chat */}
      <div className="flex flex-col justify-between gap-3 border-t-[1.5px] border-hair pt-5 sm:flex-row sm:items-center">
        <div>
          <p className="font-semibold">Conversation memory</p>
          <p className="text-[13px] text-mute">Clear the current chat thread stored in this browser tab.</p>
          {cleared && (
            <p role="status" className="mt-1 flex items-center gap-1 text-[13px] font-medium text-note">
              <Check className="size-3.5" /> Conversation cleared.
            </p>
          )}
        </div>
        <button type="button" onClick={clearHistory} className={buttonClass("secondary", "sm")}>
          <Trash2 className="size-4" /> Clear chat history
        </button>
      </div>
    </div>
  );
}
