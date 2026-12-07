"use client";

import React, { useEffect, useRef, useMemo } from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import type { ProjectFile } from "@/types/playground";
import { MONACO_THEME, defineMonacoTheme } from "@/lib/monacoTheme";
import { editorFontCss, useEditorPrefs } from "@/lib/prefs";

interface MonacoWorkspaceProps {
  files: ProjectFile[];
  activeFileId: string | null;
  onContentChange: (fileId: string, content: string) => void;
  onEditorMount?: OnMount;
}

export default function MonacoWorkspace({
  files,
  activeFileId,
  onContentChange,
  onEditorMount,
}: MonacoWorkspaceProps) {
  const [editorPrefs] = useEditorPrefs();
  const activeFile = useMemo(
    () => files.find((f) => f.id === activeFileId) ?? null,
    [files, activeFileId]
  );

  // Monaco keeps the first onChange it is given; these refs let it always reach the current file and callback.
  const activeFileRef = useRef<ProjectFile | null>(activeFile);
  const onContentChangeRef = useRef(onContentChange);
  useEffect(() => {
    activeFileRef.current = activeFile;
    onContentChangeRef.current = onContentChange;
  });

  const handleChange = (value: string | undefined) => {
    if (value !== undefined && activeFileRef.current) {
      onContentChangeRef.current(activeFileRef.current.id, value);
    }
  };

  if (!activeFile) {
    return (
      <div className="ide-editor-welcome">
        <div className="ide-editor-welcome-inner">
          <p>No file selected</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ide-monaco-container" style={{ width: "100%", height: "100%" }}>
      <Editor
        key={activeFile.id}
        path={activeFile.path}
        defaultLanguage={activeFile.language}
        language={activeFile.language}
        defaultValue={activeFile.content}
        value={activeFile.content}
        onChange={handleChange}
        theme={MONACO_THEME}
        beforeMount={defineMonacoTheme}
        onMount={onEditorMount}
        options={{
          fontSize: editorPrefs.fontSize,
          fontFamily: editorFontCss(editorPrefs.fontFamily),
          fontLigatures: editorPrefs.fontLigatures,
          minimap: { enabled: editorPrefs.minimap },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: editorPrefs.tabSize,
          wordWrap: editorPrefs.wordWrap ? "on" : "off",
          lineNumbers: editorPrefs.lineNumbers,
          cursorStyle: editorPrefs.cursorStyle,
          renderLineHighlight: "gutter",
          cursorBlinking: "smooth",
          smoothScrolling: true,
          padding: { top: 12, bottom: 12 },
          bracketPairColorization: { enabled: editorPrefs.bracketColorization },
          guides: { indentation: editorPrefs.indentGuides },
          formatOnPaste: true,
        }}
        loading={
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              color: "#8a8178",
              background: "#151311",
              fontSize: "13px",
            }}
          >
            Loading editor...
          </div>
        }
      />
    </div>
  );
}
