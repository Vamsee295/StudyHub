import React, { useState, useEffect, useCallback, useRef } from "react";
import { pressable } from "@/lib/utils";
import Link from "next/link";
import { Database, Play, RotateCcw, Plus, FileCode2, Terminal, PanelLeft, X, Search, Check } from "lucide-react";
import Editor, { type OnMount } from "@monaco-editor/react";

import { 
  initDatabase, 
  executeSQL, 
  getSchema, 
  resetDatabase 
} from "@/lib/sql/database";
import { 
  loadWorkspace, 
  saveWorkspace 
} from "@/lib/sql/persistence";
import { 
  SQLWorkspace, 
  SQLFile, 
  SQLTable, 
  SQLExecutionResult 
} from "@/lib/sql/types";

import SQLFileExplorer from "./SQLFileExplorer";
import SQLSchemaExplorer from "./SQLSchemaExplorer";
import SQLResults from "./SQLResults";
import { MONACO_THEME, defineMonacoTheme } from "@/lib/monacoTheme";
import { editorFontCss, useEditorPrefs } from "@/lib/prefs";
import "../playground/WebIDE.css"; // Reuse IDE layout classes if possible, or we define custom styles

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substring(2, 9);

export default function SQLLab() {
  const [editorPrefs] = useEditorPrefs();
  const [mounted, setMounted] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  
  // Database State
  const [schema, setSchema] = useState<SQLTable[]>([]);
  const [execResult, setExecResult] = useState<SQLExecutionResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  // this session's runs, newest first (not saved)
  const [history, setHistory] = useState<{ sql: string; ms: number; rows: number; error?: string; at: number }[]>([]);
  const [resultsTab, setResultsTab] = useState<"results" | "history">("results");
  const [copied, setCopied] = useState(false);

  // Workspace State
  const [workspace, setWorkspace] = useState<SQLWorkspace | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Layout State
  const [schemaWidth, setSchemaWidth] = useState(250);
  const [bottomHeight, setBottomHeight] = useState(250);
  
  const schemaDragRef = useRef<{ startX: number; startWidth: number } | null>(null);
  const bottomDragRef = useRef<{ startY: number; startHeight: number } | null>(null);

  // ── Initialization ──
  
  useEffect(() => {
    async function setup() {
      try {
        await initDatabase();
        setSchema(getSchema());
        
        const ws = await loadWorkspace();
        setWorkspace(ws);
      } catch (err) {
        console.error("Failed to initialize SQL Lab:", err);
      } finally {
        setIsInitializing(false);
        setMounted(true);
      }
    }
    setup();
  }, []);

  // ── Keyboard Shortcuts ──
  
  const runQuery = useCallback(async () => {
    if (!workspace?.activeFileId || isRunning) return;
    const activeFile = workspace.files[workspace.activeFileId];
    if (!activeFile?.content.trim()) return;

    setIsRunning(true);
    
    // Tiny delay to let UI render "Running..." state
    await new Promise(r => setTimeout(r, 50));

    try {
      const res = await executeSQL(activeFile.content);
      setExecResult(res);
      setResultsTab("results");
      setHistory((h) => [
        { sql: activeFile.content.trim(), ms: res.executionTime, rows: res.results.reduce((n, r) => n + r.values.length, 0), error: res.error, at: Date.now() },
        ...h,
      ].slice(0, 50));
      // Refresh schema in case of DDL
      setSchema(getSchema());
    } finally {
      setIsRunning(false);
    }
  }, [workspace, isRunning]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        runQuery();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        // Saving is automatic, but we can provide visual feedback here later
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [runQuery]);

  // ── File & Workspace Management ──

  const debouncedSaveWorkspace = useCallback((ws: SQLWorkspace) => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      saveWorkspace(ws);
    }, 500);
  }, []);

  const updateWorkspace = (updater: (prev: SQLWorkspace) => SQLWorkspace) => {
    setWorkspace(prev => {
      if (!prev) return prev;
      const next = updater(prev);
      debouncedSaveWorkspace(next);
      return next;
    });
  };

  const handleEditorChange = (val: string | undefined) => {
    if (!workspace?.activeFileId || typeof val !== "string") return;
    
    updateWorkspace(ws => ({
      ...ws,
      files: {
        ...ws.files,
        [ws.activeFileId!]: {
          ...ws.files[ws.activeFileId!],
          content: val,
          updatedAt: Date.now()
        }
      }
    }));
  };

  const createNewFile = () => {
    const id = generateId();
    // find a safe name
    let idx = 1;
    let name = `query-${idx}.sql`;
    while (workspace && Object.values(workspace.files).some(f => f.name === name)) {
      idx++;
      name = `query-${idx}.sql`;
    }

    const newFile: SQLFile = {
      id, name, folder: null, content: "", createdAt: Date.now(), updatedAt: Date.now()
    };

    updateWorkspace(ws => ({
      ...ws,
      files: { ...ws.files, [id]: newFile },
      openTabIds: [...ws.openTabIds, id],
      activeFileId: id
    }));
  };

  const switchTab = (id: string) => {
    updateWorkspace(ws => {
      const isAlreadyOpen = ws.openTabIds.includes(id);
      return {
        ...ws,
        activeFileId: id,
        openTabIds: isAlreadyOpen ? ws.openTabIds : [...ws.openTabIds, id]
      };
    });
  };

  const closeFile = (id: string) => {
    updateWorkspace(ws => {
      const newTabs = ws.openTabIds.filter(tid => tid !== id);
      let newActiveId = ws.activeFileId;
      if (ws.activeFileId === id) {
        newActiveId = newTabs.length > 0 ? newTabs[newTabs.length - 1] : null;
      }
      return { ...ws, openTabIds: newTabs, activeFileId: newActiveId };
    });
  };

  const renameFile = (id: string, newName: string): boolean => {
    updateWorkspace(ws => ({
      ...ws,
      files: {
        ...ws.files,
        [id]: { ...ws.files[id], name: newName, updatedAt: Date.now() }
      }
    }));
    return true;
  };

  const duplicateFile = (id: string) => {
    const newId = generateId();
    updateWorkspace(ws => {
      const original = ws.files[id];
      if (!original) return ws;
      
      const baseName = original.name.replace(/\.sql$/, "");
      let newName = `${baseName}-copy.sql`;
      let idx = 1;
      while (Object.values(ws.files).some(f => f.name.toLowerCase() === newName.toLowerCase())) {
        newName = `${baseName}-copy-${idx}.sql`;
        idx++;
      }
      
      const newFile: SQLFile = {
        ...original,
        id: newId,
        name: newName,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      
      return {
        ...ws,
        files: { ...ws.files, [newId]: newFile },
        openTabIds: [...ws.openTabIds, newId],
        activeFileId: newId
      };
    });
  };

  const deleteFile = (id: string) => {
    updateWorkspace(ws => {
      const newFiles = { ...ws.files };
      delete newFiles[id];
      
      const newOpenTabs = ws.openTabIds.filter(tid => tid !== id);
      let newActiveId = ws.activeFileId;
      if (ws.activeFileId === id) {
        newActiveId = newOpenTabs.length > 0 ? newOpenTabs[newOpenTabs.length - 1] : null;
      }
      
      return {
        ...ws,
        files: newFiles,
        openTabIds: newOpenTabs,
        activeFileId: newActiveId
      };
    });
  };

  // ── Resizing Logic ──

  const handleSchemaDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    schemaDragRef.current = { startX: e.clientX, startWidth: schemaWidth };
    const handleMouseMove = (ev: MouseEvent) => {
      if (!schemaDragRef.current) return;
      const delta = ev.clientX - schemaDragRef.current.startX;
      setSchemaWidth(Math.max(150, Math.min(500, schemaDragRef.current.startWidth + delta)));
    };
    const handleMouseUp = () => {
      schemaDragRef.current = null;
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  }, [schemaWidth]);

  const handleBottomDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    bottomDragRef.current = { startY: e.clientY, startHeight: bottomHeight };
    const handleMouseMove = (ev: MouseEvent) => {
      if (!bottomDragRef.current) return;
      const delta = bottomDragRef.current.startY - ev.clientY;
      setBottomHeight(Math.max(100, Math.min(600, bottomDragRef.current.startHeight + delta)));
    };
    const handleMouseUp = () => {
      bottomDragRef.current = null;
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  }, [bottomHeight]);

  const handleResetDatabase = async () => {
    if (confirm("Reset database? This will restore the default tables and remove any tables you created. Your files will NOT be deleted.")) {
      await resetDatabase();
      setSchema(getSchema());
      setExecResult(null);
    }
  };

  const handleInsertText = (text: string) => {
    const editor = editorRef.current;
    const position = editor?.getPosition();
    if (editor && position) {
      editor.executeEdits("schema-insert", [{
        range: {
          startLineNumber: position.lineNumber,
          startColumn: position.column,
          endLineNumber: position.lineNumber,
          endColumn: position.column
        },
        text: text,
        forceMoveMarkers: true
      }]);
      editor.focus();
    }
  };

  // first result set as rows of text, for Copy and Export CSV
  const firstSet = execResult && !execResult.error ? execResult.results[0] : undefined;
  const rowsOf = () => (firstSet ? [firstSet.columns, ...firstSet.values.map((r) => r.map((c) => (c === null ? "" : String(c))))] : []);

  const copyResults = async () => {
    if (!firstSet) return;
    await navigator.clipboard.writeText(rowsOf().map((r) => r.join("\t")).join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const exportCsv = () => {
    if (!firstSet) return;
    const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const csv = rowsOf().map((r) => r.map(esc).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(workspace?.activeFileId && workspace.files[workspace.activeFileId]?.name.replace(/\.sql$/, "")) || "results"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ── Render ──

  if (!mounted || isInitializing || !workspace) {
    return (
      <div className="flex-1 flex items-center justify-center bg-paper-2">
        <span className="w-6 h-6 border-2 border-hair border-t-ink rounded-full animate-spin"></span>
      </div>
    );
  }

  const activeFile = workspace.activeFileId ? workspace.files[workspace.activeFileId] : null;

  return (
    <div className="flex h-full w-full flex-col bg-paper">
      
      {/* TOOLBAR */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-hair bg-paper px-4">
        <div className="flex items-center gap-2 text-sm">
          <button
            type="button"
            className="cursor-pointer rounded-[6px] p-1.5 text-body transition-colors hover:bg-paper-2 hover:text-ink md:hidden"
            onClick={() => setIsMobileSidebarOpen(prev => !prev)}
            aria-label="Toggle SQL Explorer"
          >
            <PanelLeft className="size-4" />
          </button>
          <Link href="/practice" className="font-medium text-mute hover:text-ink">
            Practice
          </Link>
          <span className="text-ink/25">/</span>
          <span className="flex items-center gap-1.5 font-semibold text-ink">
            <Database className="size-4 text-note" /> SQL Lab
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetDatabase}
            className="flex h-8 cursor-pointer items-center gap-1.5 rounded-[6px] border border-hair bg-paper-2/70 px-3 text-xs font-medium text-body transition-colors hover:bg-paper-2 hover:text-ink"
          >
            <RotateCcw className="size-3.5" /> Reset DB
          </button>
          <button
            type="button"
            onClick={runQuery}
            disabled={isRunning || !activeFile?.content.trim()}
            className="flex h-8 cursor-pointer items-center gap-2 rounded-[6px] bg-accent px-3.5 text-xs font-semibold text-paper shadow-sm transition-colors hover:bg-accent-ink disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isRunning ? (
              <span className="size-3.5 animate-spin rounded-full border-2 border-paper/30 border-t-paper"></span>
            ) : (
              <Play className="size-3.5 fill-current" />
            )}
            Run Query
            <kbd className="hidden rounded bg-paper/20 px-1.5 py-0.5 font-mono text-[10px] sm:inline">Ctrl ↵</kbd>
          </button>
        </div>
      </div>

      {/* WORKSPACE */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* MOBILE SIDEBAR DRAWER OVERLAY */}
        {isMobileSidebarOpen && (
          <div 
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs md:hidden animate-in fade-in duration-150"
            onClick={() => setIsMobileSidebarOpen(false)}
          >
            <div 
              className="flex h-full w-72 flex-col border-r border-hair bg-paper shadow-2xl animate-in slide-in-from-left duration-200"
              onClick={e => e.stopPropagation()}
            >
              <div className="h-12 border-b border-hair px-4 flex items-center justify-between">
                <span className="text-xs font-bold text-ink uppercase tracking-wider">Explorer & Schema</span>
                <button
                  type="button"
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="p-1 rounded text-body hover:text-ink"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <SQLFileExplorer 
                workspace={workspace} 
                onOpenFile={(id) => {
                  switchTab(id);
                  setIsMobileSidebarOpen(false);
                }} 
                onRenameFile={renameFile} 
                onDeleteFile={deleteFile}
                onDuplicateFile={duplicateFile}
                onCloseFile={closeFile}
                onNewFile={() => {
                  createNewFile();
                  setIsMobileSidebarOpen(false);
                }}
              />
              <div className="flex-1 min-h-0 overflow-hidden">
                <SQLSchemaExplorer schema={schema} onInsertText={(text) => {
                  handleInsertText(text);
                  setIsMobileSidebarOpen(false);
                }} />
              </div>
            </div>
          </div>
        )}

        {/* LEFT: Explorer & Schema (Desktop) */}
        <div 
          className="hidden shrink-0 flex-col border-r border-hair bg-paper md:flex" 
          style={{ width: schemaWidth }}
        >
          <SQLFileExplorer 
            workspace={workspace} 
            onOpenFile={switchTab} 
            onRenameFile={renameFile} 
            onDeleteFile={deleteFile}
            onDuplicateFile={duplicateFile}
            onCloseFile={closeFile}
            onNewFile={createNewFile}
          />
          <div className="flex-1 min-h-0 overflow-hidden">
            <SQLSchemaExplorer schema={schema} onInsertText={handleInsertText} />
          </div>
        </div>
        
        {/* Horizontal Drag Handle */}
        <div 
          className="w-1 cursor-col-resize hover:bg-accent/50 active:bg-accent hidden md:block transition-colors z-10 -ml-[1px]" 
          onMouseDown={handleSchemaDragStart} 
        />

        {/* RIGHT: Editor + Results */}
        <div className="flex min-w-0 flex-1 flex-col bg-[#151311]">
          
          {/* TABS + editor toolbar */}
          <div className="flex h-9 shrink-0 items-center justify-between border-b border-white/10 bg-[#1e1c1a]">
            <div className="flex h-full min-w-0 items-center overflow-x-auto overflow-y-hidden">
              {workspace.openTabIds.map(id => {
                const file = workspace.files[id];
                if (!file) return null;
                const isActive = id === workspace.activeFileId;
                return (
                  <div
                    key={id}
                    {...pressable(() => switchTab(id))}
                    className={`flex h-full shrink-0 cursor-pointer select-none items-center gap-2 border-t-2 px-3 text-xs font-medium transition-colors ${isActive ? "border-t-accent bg-[#151311] text-accent" : "border-t-transparent text-mute hover:bg-white/5 hover:text-paper"}`}
                  >
                    <FileCode2 className="size-3.5" />
                    <span>{file.name}</span>
                    <button
                      type="button"
                      aria-label={`Close ${file.name}`}
                      onClick={(e) => { e.stopPropagation(); closeFile(id); }}
                      className="ml-1 rounded px-0.5 text-mute hover:bg-white/10 hover:text-paper"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
              <button
                type="button"
                onClick={createNewFile}
                className="flex h-full shrink-0 items-center justify-center px-3 text-mute transition-colors hover:bg-white/5 hover:text-paper"
                title="New SQL File"
                aria-label="New SQL File"
              >
                <Plus className="size-3.5" />
              </button>
            </div>
            <div className="flex shrink-0 items-center gap-1 px-2 text-[11px] text-mute">
              <button
                type="button"
                onClick={() => { editorRef.current?.focus(); editorRef.current?.getAction("actions.find")?.run(); }}
                disabled={!activeFile}
                className="flex items-center gap-1 rounded px-2 py-1 transition-colors hover:bg-white/10 hover:text-paper disabled:opacity-40"
              >
                <Search className="size-3" /> Find
              </button>
              <span className="hidden items-center gap-1 px-2 py-1 sm:flex" title="Files save automatically as you type">
                <Check className="size-3" /> Saved
              </span>
            </div>
          </div>

          {/* EDITOR */}
          <div className="flex-1 min-h-0 relative">
            {activeFile ? (
              <Editor
                height="100%"
                language="sql"
                theme={MONACO_THEME}
                beforeMount={defineMonacoTheme}
                value={activeFile.content}
                onChange={handleEditorChange}
                onMount={(editor) => { editorRef.current = editor; }}
                options={{ 
                  minimap: { enabled: editorPrefs.minimap }, 
                  fontSize: editorPrefs.fontSize, 
                  fontFamily: editorFontCss(editorPrefs.fontFamily),
                  fontLigatures: editorPrefs.fontLigatures,
                  tabSize: editorPrefs.tabSize,
                  wordWrap: editorPrefs.wordWrap ? "on" : "off", 
                  bracketPairColorization: { enabled: editorPrefs.bracketColorization },
                  guides: { indentation: editorPrefs.indentGuides },
                  lineNumbers: editorPrefs.lineNumbers,
                  cursorStyle: editorPrefs.cursorStyle,
                  padding: { top: 16 },
                  scrollBeyondLastLine: false,
                  renderWhitespace: "selection",
                  automaticLayout: true
                }}
              />
            ) : (
              <div className="flex-1 h-full flex flex-col items-center justify-center text-mute">
                <FileCode2 className="w-12 h-12 mb-4 opacity-20" />
                <p>Open a file or create a new one</p>
                <button 
                  onClick={createNewFile}
                  className="mt-4 text-sm text-accent hover:text-accent-ink flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> New File
                </button>
              </div>
            )}
          </div>

          {/* BOTTOM RESULTS DRAG HANDLE */}
          <div
            role="separator"
            aria-orientation="horizontal"
            aria-label="Resize results"
            className="group z-20 flex h-1.5 shrink-0 cursor-row-resize items-center justify-center border-y border-hair bg-paper-2 transition-colors hover:bg-accent/30"
            onMouseDown={handleBottomDragStart}
          >
            <span className="h-0.5 w-8 rounded-full bg-mute/40" />
          </div>

          {/* BOTTOM RESULTS PANEL */}
          <div className="flex shrink-0 flex-col bg-paper" style={{ height: bottomHeight }}>
            <div className="flex h-9 shrink-0 items-center justify-between gap-3 border-b border-hair bg-paper-2/60 px-4">
              <div className="flex h-full min-w-0 items-center gap-5">
                <div role="tablist" aria-label="Results panel" className="flex h-full items-center gap-4 text-xs font-semibold">
                  {(["results", "history"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      role="tab"
                      aria-selected={resultsTab === t}
                      onClick={() => setResultsTab(t)}
                      className={`flex h-full items-center gap-1.5 border-b-2 uppercase tracking-wide ${resultsTab === t ? "border-accent text-ink" : "border-transparent text-mute hover:text-ink"}`}
                    >
                      {t === "results" && <Terminal className="size-3.5 text-mute" />}
                      {t}
                      {t === "history" && history.length > 0 && <span className="font-mono text-[10px] font-normal text-mute">{history.length}</span>}
                    </button>
                  ))}
                </div>
                {execResult && (
                  <>
                    <span className="h-3.5 w-px bg-hair" />
                    <span className="flex items-center gap-1.5 truncate font-mono text-xs text-body">
                      <span className={`size-2 shrink-0 rounded-full ${execResult.error ? "bg-danger" : "bg-note"}`} />
                      {execResult.error
                        ? "Error"
                        : `${execResult.results.reduce((acc, r) => acc + r.values.length, 0)} rows · ${execResult.executionTime} ms`}
                    </span>
                  </>
                )}
              </div>
              {resultsTab === "results" && (
                <div className="flex shrink-0 items-center gap-1">
                  <button type="button" onClick={copyResults} disabled={!firstSet} className="rounded-[6px] px-2.5 py-1 text-xs font-medium text-body transition-colors hover:bg-paper-2 hover:text-ink disabled:opacity-40">
                    {copied ? "Copied" : "Copy"}
                  </button>
                  <button type="button" onClick={exportCsv} disabled={!firstSet} className="rounded-[6px] px-2.5 py-1 text-xs font-medium text-body transition-colors hover:bg-paper-2 hover:text-ink disabled:opacity-40">
                    Export CSV
                  </button>
                  <button type="button" onClick={() => setExecResult(null)} disabled={!execResult} className="rounded-[6px] px-2.5 py-1 text-xs font-medium text-mute transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-40">
                    Clear
                  </button>
                </div>
              )}
            </div>

            {resultsTab === "results" ? (
              <SQLResults result={execResult} isRunning={isRunning} />
            ) : (
              <div className="flex-1 space-y-2 overflow-auto p-4 text-xs">
                {history.length === 0 ? (
                  <p className="py-4 text-center text-mute">Queries you run this session appear here.</p>
                ) : (
                  history.map((h) => (
                    <button
                      key={h.at}
                      type="button"
                      onClick={() => handleInsertText(h.sql + "\n")}
                      title="Insert this query at the cursor"
                      className="flex w-full items-center justify-between gap-4 rounded-[6px] border border-hair bg-card p-2.5 text-left hover:border-ink/25"
                    >
                      <span className={`truncate font-mono ${h.error ? "text-danger" : "text-ink"}`}>{h.sql.replace(/\s+/g, " ")}</span>
                      <span className="shrink-0 font-mono text-[11px] text-mute">
                        {h.error ? "error" : `${h.rows} rows · ${h.ms} ms`} · {new Date(h.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
