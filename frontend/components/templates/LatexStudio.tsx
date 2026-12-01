"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Editor, { type OnMount } from "@monaco-editor/react";
import { clsx } from "clsx";
import { AlertTriangle, ArrowLeft, Check, CircleAlert, Download, FileText, Loader2, RotateCcw } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { askConfirm } from "@/components/ui/AskDialog";
import { PdfPreview } from "@/components/templates/PdfPreview";
import { AtsReportPanel } from "@/components/templates/AtsReportPanel";
import { AiAssistPanel } from "@/components/templates/AiAssistPanel";
import { parseResume, pdfLines, type ParsedResume } from "@/lib/ats";
import { MONACO_THEME } from "@/lib/monacoTheme";
import { editorFontCss, useEditorPrefs } from "@/lib/prefs";
import { compileLatex, deleteLatexDoc, downloadBlob, getLatexDoc, latexToText, saveLatexDoc, setupLatexMonaco, SYNCED_EVENT, type CompileFail } from "@/lib/latex";

const COMPILE_DELAY_MS = 1200;
type Editor = Parameters<OnMount>[0];
type Monaco = Parameters<OnMount>[1];
type Status = { kind: "idle" | "compiling" | "ok" | "error"; pages?: number; ms?: number };

/**
 * Overleaf-style resume editor: LaTeX on the left, the real compiled PDF on the right.
 * Edits autosave to the account and recompile after a short pause in typing.
 */
export function LatexStudio({ id, title, template }: { id: string; title: string; template: string }) {
  const [source, setSource] = useState(() => getLatexDoc(id) ?? template);
  const [pdf, setPdf] = useState<Blob | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<CompileFail["errors"]>([]);
  const [saved, setSaved] = useState(true);
  const [split, setSplit] = useState(50); // left panel width, %
  const [mobileTab, setMobileTab] = useState<"code" | "pdf" | "ats" | "ai">("code");
  const [rightTab, setRightTab] = useState<"pdf" | "ats" | "ai">("pdf"); // desktop right panel
  const [parsed, setParsed] = useState<{ resume: ParsedResume; pages: number } | null>(null);
  const [prefs] = useEditorPrefs();

  const editorRef = useRef<Editor | null>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // show errors as squiggles at their lines
  const mark = useCallback((errs: CompileFail["errors"]) => {
    const monaco = monacoRef.current;
    const model = editorRef.current?.getModel();
    if (!monaco || !model) return;
    monaco.editor.setModelMarkers(
      model,
      "latex",
      errs
        .filter((e) => e.line)
        .map((e) => ({
          startLineNumber: e.line!,
          endLineNumber: e.line!,
          startColumn: 1,
          endColumn: model.getLineMaxColumn(Math.min(e.line!, model.getLineCount())),
          message: e.message,
          severity: monaco.MarkerSeverity.Error,
        })),
    );
  }, []);

  const compile = useCallback(
    async (src: string) => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setStatus({ kind: "compiling" });
      const t0 = performance.now();
      try {
        const res = await compileLatex(src, ctrl.signal);
        if (ctrl.signal.aborted) return;
        if (res.ok) {
          setPdf(res.pdf);
          setErrors([]);
          mark([]);
          setStatus({ kind: "ok", pages: res.pages, ms: Math.round(performance.now() - t0) });
        } else {
          setErrors(res.errors);
          mark(res.errors);
          setStatus({ kind: "error" });
        }
      } catch {
        /* aborted by a newer edit */
      }
    },
    [mark],
  );

  useEffect(() => () => abortRef.current?.abort(), []);

  // another device saved a newer version: adopt it if this editor has no unsaved edits
  useEffect(() => {
    const onSync = () => {
      const remote = getLatexDoc(id);
      if (remote && remote !== editorRef.current?.getValue() && saved) {
        editorRef.current?.setValue(remote);
      }
    };
    window.addEventListener(SYNCED_EVENT, onSync);
    return () => window.removeEventListener(SYNCED_EVENT, onSync);
  }, [id, saved]);

  const onChange = (value: string | undefined) => {
    const v = value ?? "";
    setSource(v);
    setSaved(false);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      saveLatexDoc(id, v);
      setSaved(true);
      void compile(v);
    }, COMPILE_DELAY_MS);
  };

  const onMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    void compile(editor.getValue()); // first preview
    // Ctrl/Cmd+S: save and compile now
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      const v = editor.getValue();
      saveLatexDoc(id, v);
      setSaved(true);
      void compile(v);
    });
  };

  const goToLine = (line: number | null) => {
    if (!line || !editorRef.current) return;
    setMobileTab("code");
    editorRef.current.revealLineInCenter(line);
    editorRef.current.setPosition({ lineNumber: line, column: 1 });
    editorRef.current.focus();
  };

  const reset = async () => {
    const ok = await askConfirm("Reset to the original template?", {
      body: "Your edits to this resume are replaced with the template. This can't be undone.",
      ok: "Reset",
      danger: true,
    });
    if (!ok) return;
    deleteLatexDoc(id);
    editorRef.current?.setValue(template);
  };

  const fileBase = (source.match(/\\scshape\s+([^}]+)\}/)?.[1] || title).trim().replace(/[^\w]+/g, "_").replace(/^_|_$/g, "") || "resume";

  // drag the divider to resize the panels
  const startDrag = (e: React.PointerEvent) => {
    const body = bodyRef.current;
    if (!body) return;
    e.preventDefault();
    const rect = body.getBoundingClientRect();
    const move = (ev: PointerEvent) => setSplit(Math.min(75, Math.max(25, ((ev.clientX - rect.left) / rect.width) * 100)));
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const pages = status.pages ?? 0;
  const tabNow = mobileTab === "ats" || mobileTab === "ai" ? mobileTab : mobileTab === "pdf" ? "pdf" : rightTab;
  const showAts = tabNow === "ats";
  const showAi = tabNow === "ai";

  // the ATS report reads the compiled PDF's text, exactly what a parser sees
  const readDocument = useCallback(async (doc: Parameters<typeof pdfLines>[0] & { numPages: number }) => {
    try {
      setParsed({ resume: parseResume(await pdfLines(doc)), pages: doc.numPages });
    } catch {
      /* a newer PDF replaced this one */
    }
  }, []);

  // find a quoted resume line in the LaTeX source (escaping differs, so match its first few words)
  const jumpToText = (line: string) => {
    const ed = editorRef.current;
    const model = ed?.getModel();
    if (!ed || !model) return;
    const words = line.replace(/[“”"]/g, "").split(/\s+/);
    for (let n = Math.min(6, words.length); n >= 2; n--) {
      const m = model.findMatches(words.slice(0, n).join(" "), false, false, false, null, false)[0];
      if (m) {
        setMobileTab("code");
        ed.revealLineInCenter(m.range.startLineNumber);
        ed.setSelection(m.range);
        ed.focus();
        return;
      }
    }
  };

  return (
    <div className="flex h-[calc(100dvh-8.5rem)] min-h-[520px] w-full min-w-0 flex-col overflow-hidden rounded-2xl border-[1.5px] border-hair bg-card">
      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b-[1.5px] border-hair px-3 py-2">
        <Link href="/templates" className="tap rounded-lg p-1.5 text-mute hover:bg-ink/[0.06] hover:text-ink" aria-label="Back to templates">
          <ArrowLeft className="size-4" />
        </Link>
        <div className="mr-auto min-w-0">
          <h1 className="label-cond truncate text-[17px]">{title}</h1>
          <p className="flex items-center gap-1.5 font-mono text-[11px] text-mute" role="status">
            {saved ? <Check className="size-3" /> : <Loader2 className="size-3 animate-spin" />}
            {saved ? "Saved to your account" : "Saving…"}
            <span aria-hidden>·</span>
            {status.kind === "compiling" && "Compiling…"}
            {status.kind === "ok" && `Compiled in ${((status.ms ?? 0) / 1000).toFixed(1)}s`}
            {status.kind === "error" && <span className="text-danger">Compile error</span>}
          </p>
        </div>
        <button type="button" onClick={reset} className={buttonClass("ghost", "sm")} title="Reset to the original template">
          <RotateCcw className="size-4" /> <span className="hidden sm:inline">Reset</span>
        </button>
        <button
          type="button"
          onClick={() => pdf && downloadBlob(`${fileBase}.pdf`, pdf)}
          disabled={!pdf || status.kind === "error"}
          className={buttonClass("primary", "sm")}
        >
          <Download className="size-4" /> Download PDF
        </button>
        <button
          type="button"
          onClick={() => downloadBlob(`${fileBase}.tex`, new Blob([source], { type: "text/plain" }))}
          className={buttonClass("secondary", "sm")}
          title="The LaTeX source as a text file (.tex)"
        >
          <FileText className="size-4" /> Download TXT
        </button>
      </div>

      {/* one-page and error notices */}
      {status.kind === "ok" && pages > 1 && (
        <p className="flex items-center gap-2 border-b-[1.5px] border-hair bg-gold/15 px-4 py-2 text-[13px]" role="alert">
          <AlertTriangle className="size-4 shrink-0" />
          Runs to {pages} pages. Recruiters expect one A4 page: cut weaker bullets or older projects first, then tighten spacing.
        </p>
      )}
      {status.kind === "ok" && pages === 1 && (
        <p className="flex items-center gap-2 border-b-[1.5px] border-hair px-4 py-1.5 text-[12.5px] text-note">
          <Check className="size-3.5" /> Fits on one A4 page.
        </p>
      )}
      {status.kind === "error" && errors.length > 0 && (
        <ul className="max-h-32 overflow-auto border-b-[1.5px] border-hair bg-danger/[0.06] px-4 py-2 text-[13px]" role="alert">
          {errors.map((e, i) => (
            <li key={i} className="flex items-start gap-2 py-0.5">
              <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-danger" />
              {e.line ? (
                <button type="button" onClick={() => goToLine(e.line)} className="font-mono text-[12px] text-danger underline-offset-2 hover:underline">
                  Line {e.line}
                </button>
              ) : null}
              <span className="min-w-0 break-words">{e.message}</span>
            </li>
          ))}
        </ul>
      )}

      {/* mobile: switch between code, PDF and the ATS report */}
      <div className="flex border-b-[1.5px] border-hair md:hidden" role="tablist">
        {(["code", "pdf", "ats", "ai"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={mobileTab === t}
            onClick={() => setMobileTab(t)}
            className={clsx("label-cond flex-1 py-2 text-[15px]", mobileTab === t ? "bg-ink text-paper" : "text-ink/70")}
          >
            {t === "code" ? "LaTeX" : t === "pdf" ? "PDF" : t === "ats" ? "ATS" : "AI"}
          </button>
        ))}
      </div>

      <div ref={bodyRef} className="relative flex min-h-0 flex-1">
        <div data-studio-left className={clsx("min-w-0 bg-[#151311]", mobileTab === "code" ? "flex-1" : "hidden", "md:block md:flex-none")}>
          <div className="h-full w-full">
            <Editor
              height="100%"
              language="latex"
              value={source}
              onChange={onChange}
              onMount={onMount}
              beforeMount={setupLatexMonaco}
              theme={MONACO_THEME}
              options={{
                fontFamily: editorFontCss(prefs.fontFamily),
                fontLigatures: prefs.fontLigatures,
                fontSize: prefs.fontSize,
                tabSize: 2,
                wordWrap: "on",
                minimap: { enabled: false },
                lineNumbers: prefs.lineNumbers,
                cursorStyle: prefs.cursorStyle,
                bracketPairColorization: { enabled: prefs.bracketColorization },
                guides: { indentation: prefs.indentGuides },
                autoIndent: "full",
                scrollBeyondLastLine: false,
                renderWhitespace: "none",
                automaticLayout: true,
                padding: { top: 10 },
              }}
            />
          </div>
        </div>

        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize panels"
          onPointerDown={startDrag}
          className="hidden w-1.5 cursor-col-resize bg-hair hover:bg-accent md:block"
        />

        <div className={clsx("min-w-0 flex-1 flex-col", mobileTab === "code" ? "hidden" : "flex", "md:flex")}>
          <div className="hidden border-b-[1.5px] border-hair md:flex" role="tablist" aria-label="Right panel">
            {(["pdf", "ats", "ai"] as const).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={rightTab === t}
                onClick={() => setRightTab(t)}
                className={clsx("label-cond px-4 py-1.5 text-[14px]", rightTab === t ? "border-b-2 border-ink text-ink" : "text-ink/60 hover:text-ink")}
              >
                {t === "pdf" ? "PDF preview" : t === "ats" ? "ATS report" : "AI assistant"}
              </button>
            ))}
          </div>
          {/* the preview stays mounted so its PDF (and the report's text) survive switching tabs */}
          <div className={clsx("min-h-0 flex-1", showAts || showAi ? "hidden" : "block")}>
            <PdfPreview pdf={pdf} onDocument={readDocument} />
          </div>
          <div className={clsx("min-h-0 flex-1", showAts ? "block" : "hidden")}>
            <AtsReportPanel templateId={id} resume={parsed?.resume ?? null} pages={parsed?.pages ?? 0} onJump={jumpToText} />
          </div>
          <div className={clsx("min-h-0 flex-1", showAi ? "block" : "hidden")}>
            <AiAssistPanel templateId={id} getEditor={() => editorRef.current} resumeText={parsed?.resume.text ?? latexToText(source)} />
          </div>
        </div>

        {/* desktop width of the editor column */}
        <style>{`@media (min-width: 768px){[data-studio-left]{width:${split}%}}`}</style>
      </div>
    </div>
  );
}
