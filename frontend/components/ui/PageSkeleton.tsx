import { clsx } from "clsx";

/** What a page looks like before its content arrives: a headline, a line of text and a grid of cards. Shown at once on navigation. */
export function PageSkeleton({ cards = 6, className }: { cards?: number; className?: string }) {
  return (
    <div className={clsx("flex w-full flex-col gap-8 pb-12", className)} role="status" aria-label="Loading the page">
      <div>
        <div className="skel h-3 w-24" />
        <div className="skel mt-4 h-11 w-72 max-w-full" />
        <div className="skel mt-4 h-4 w-[26rem] max-w-full" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: cards }, (_, i) => (
          <div key={i} className="rounded-2xl border-[1.5px] border-hair bg-card p-5">
            <div className="skel h-9 w-9" />
            <div className="skel mt-4 h-5 w-3/4" />
            <div className="skel mt-3 h-3.5 w-full" />
            <div className="skel mt-2 h-3.5 w-5/6" />
          </div>
        ))}
      </div>
    </div>
  );
}
