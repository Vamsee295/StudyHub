import React, { useState } from "react";
import { UserProfile } from "@/types";
import { ArrowRight, CheckCircle2, Edit3, Loader2 } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { courseProgress, recommendCourses } from "@/lib/learn/progress";

interface StepCompletionOverlayProps {
  profile: UserProfile;
  onComplete: () => void | Promise<void>;
  onEdit: () => void;
}

/** Last onboarding step: a summary of the choices and what to prepare first, then save. */
export default function StepCompletionOverlay({ profile, onComplete, onEdit }: StepCompletionOverlayProps) {
  const [saving, setSaving] = useState(false);
  // same ordering "Your path" uses, so the plan here is the one the profile page keeps showing
  const [prep] = useState(() => recommendCourses(profile, courseProgress()).slice(0, 4));
  const summary = [
    ["Track", profile.careerTracks[0] || "Software Engineer"],
    ["Placement season", profile.identity?.driveCycle || "Not set"],
    ["Target companies", profile.targets?.companies?.length ? profile.targets.companies.join(", ") : "None yet"],
  ];

  return (
    <div className="flex flex-col items-center gap-6 py-4 text-center">
      <span className="grid size-16 place-items-center rounded-full border-[2.4px] border-line bg-note text-paper">
        <CheckCircle2 className="size-8" aria-hidden />
      </span>
      <div className="max-w-lg">
        <h2 className="display text-[36px] md:text-[44px]">You&apos;re set</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-body">Here&apos;s what you picked. You can change any of it later in your profile.</p>
      </div>

      <dl className="w-full rounded-2xl border-[1.5px] border-hair bg-paper-2 p-5 text-left">
        {summary.map(([k, v]) => (
          <div key={k} className="flex flex-wrap items-baseline justify-between gap-2 border-b-[1.5px] border-hair py-2.5 last:border-0">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-mute">{k}</dt>
            <dd className="text-[15px] font-medium">{v}</dd>
          </div>
        ))}
        <button onClick={onEdit} className="mt-3 inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-wider text-accent-ink hover:underline">
          <Edit3 className="size-3.5" /> Change something
        </button>
      </dl>

      <div className="w-full text-left">
        <p className="eyebrow mb-2">Prepare these first</p>
        <ol className="rounded-2xl border-[1.5px] border-hair bg-paper-2 px-5">
          {prep.map((c, i) => (
            <li key={c.slug} className="flex items-baseline gap-3 border-b-[1.5px] border-hair py-2.5 last:border-0">
              <span className="font-mono text-[12px] text-mute">{i + 1}.</span>
              <span className="flex-1">
                <span className="block text-[15px] font-medium">{c.title}</span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-mute">{c.reason}</span>
              </span>
            </li>
          ))}
          {profile.targets?.companies?.length ? (
            <li className="flex items-baseline gap-3 py-2.5">
              <span className="font-mono text-[12px] text-mute">+</span>
              <span className="flex-1 text-[15px] font-medium">Company prep: {profile.targets.companies.join(", ")}</span>
              <span className="font-mono text-[11px] uppercase tracking-wider text-mute">on Companies</span>
            </li>
          ) : null}
        </ol>
        <p className="mt-2 font-mono text-[12px] text-mute">Tracked under Profile → Your path as you finish lessons.</p>
      </div>

      <button
        onClick={async () => {
          setSaving(true);
          await onComplete();
        }}
        disabled={saving}
        className={buttonClass("accent", "lg")}
      >
        {saving ? <Loader2 className="size-5 animate-spin" /> : null}
        {saving ? "Saving" : "Go to my dashboard"}
        {!saving && <ArrowRight className="size-5" />}
      </button>
    </div>
  );
}
