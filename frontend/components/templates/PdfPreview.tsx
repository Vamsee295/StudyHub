"use client";

import { useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { Maximize2, Minus, Plus, StretchHorizontal } from "lucide-react";

if (typeof window !== "undefined" && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
}

type Fit = "width" | "page" | number; // number = fixed zoom (1 = 100%)
const btn =
  "tap grid size-8 place-items-center rounded-lg text-ink/70 hover:bg-ink/[0.06] hover:text-ink disabled:opacity-40";

/** Renders a compiled PDF onto canvases (real PDF output, not HTML), with zoom and fit controls. */
export function PdfPreview({ pdf, onDocument }: { pdf: Blob | null; onDocument?: (doc: PDFDocumentProxy) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [fit, setFit] = useState<Fit>("width");
  const [scale, setScale] = useState(1);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);

  // load the document whenever a new PDF arrives; destroying the loading task frees the previous one
  useEffect(() => {
    if (!pdf) return;
    let task: ReturnType<typeof pdfjsLib.getDocument> | null = null;
    let cancelled = false;
    void (async () => {
      const data = new Uint8Array(await pdf.arrayBuffer());
      if (cancelled) return;
      task = pdfjsLib.getDocument({ data });
      try {
        const loaded = await task.promise;
        if (!cancelled) {
          setDoc(loaded);
          onDocument?.(loaded);
        }
      } catch {
        /* superseded by a newer PDF */
      }
    })();
    return () => {
      cancelled = true;
      void task?.destroy();
    };
    // onDocument is read when a PDF loads; a new callback identity alone should not reload it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdf]);

  // track the panel size for fit-to-width / fit-to-page
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      setWidth(e.contentRect.width);
      setHeight(e.contentRect.height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // draw every page at the current scale
  useEffect(() => {
    const host = pagesRef.current;
    if (!doc || !host || !width) return;
    let cancelled = false;
    void (async () => {
      try {
        const first = await doc.getPage(1);
        const base = first.getViewport({ scale: 1 });
        const pad = 32;
        const s =
          fit === "width"
            ? (width - pad) / base.width
            : fit === "page"
              ? Math.min(
                  (width - pad) / base.width,
                  (height - pad) / base.height,
                )
              : fit;
        if (cancelled) return;
        setScale(s);
        const dpr = window.devicePixelRatio || 1;
        const canvases: HTMLCanvasElement[] = [];
        for (let n = 1; n <= doc.numPages; n++) {
          const page = n === 1 ? first : await doc.getPage(n);
          const vp = page.getViewport({ scale: s });
          const c = document.createElement("canvas");
          c.width = Math.floor(vp.width * dpr);
          c.height = Math.floor(vp.height * dpr);
          c.style.width = `${Math.floor(vp.width)}px`;
          c.style.height = `${Math.floor(vp.height)}px`;
          c.className =
            "mx-auto block bg-white shadow-[0_2px_12px_rgba(0,0,0,0.18)]";
          c.setAttribute("aria-label", `Page ${n} of ${doc.numPages}`);
          const ctx = c.getContext("2d")!;
          await page.render({
            canvasContext: ctx,
            viewport: vp,
            canvas: c,
            transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
          }).promise;
          if (cancelled) return;
          canvases.push(c);
        }
        host.replaceChildren(...canvases);
      } catch {
        /* this document was replaced by a newer compile mid-render */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [doc, fit, width, height]);

  const zoom = (d: number) =>
    setFit(Math.min(3, Math.max(0.4, Math.round((scale + d) * 10) / 10)));

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-2 border-b-[1.5px] border-hair px-3 py-1.5">
        <span className="font-mono text-[11px] uppercase tracking-wider text-mute">
          {doc
            ? `${doc.numPages} ${doc.numPages === 1 ? "page" : "pages"} · A4`
            : "Preview"}
        </span>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            className={btn}
            onClick={() => zoom(-0.1)}
            disabled={!doc}
            aria-label="Zoom out"
          >
            <Minus className="size-4" />
          </button>
          <span className="w-12 text-center font-mono text-[12px] tabular-nums">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            className={btn}
            onClick={() => zoom(0.1)}
            disabled={!doc}
            aria-label="Zoom in"
          >
            <Plus className="size-4" />
          </button>
          <button
            type="button"
            className={btn}
            onClick={() => setFit("width")}
            disabled={!doc}
            aria-label="Fit to width"
            aria-pressed={fit === "width"}
          >
            <StretchHorizontal className="size-4" />
          </button>
          <button
            type="button"
            className={btn}
            onClick={() => setFit("page")}
            disabled={!doc}
            aria-label="Fit whole page"
            aria-pressed={fit === "page"}
          >
            <Maximize2 className="size-4" />
          </button>
        </div>
      </div>
      <div
        ref={wrap}
        className="min-h-0 flex-1 overflow-auto bg-paper-2/70 p-4"
      >
        <div ref={pagesRef} className="flex flex-col gap-4" />
        {!doc && (
          <p className="mt-10 text-center text-[14px] text-mute">
            The compiled PDF appears here.
          </p>
        )}
      </div>
    </div>
  );
}
