"use client";

import { pressable } from "@/lib/utils";
import React from "react";
import type { ProjectFile, EditorTab } from "@/types/playground";
import { FileBadge } from "./FileBadge";

interface EditorTabsProps {
  tabs: EditorTab[];
  files: ProjectFile[];
  activeFileId: string | null;
  onSelect: (fileId: string) => void;
  onClose: (fileId: string) => void;
}

export default function EditorTabs({
  tabs,
  files,
  activeFileId,
  onSelect,
  onClose,
}: EditorTabsProps) {
  if (tabs.length === 0) {
    return (
      <div className="ide-tabs-empty">
        <span>Open a file from the Explorer</span>
      </div>
    );
  }

  return (
    <div className="ide-tabs">
      {tabs.map(({ fileId, isDirty }) => {
        const file = files.find((f) => f.id === fileId);
        if (!file) return null;
        const isActive = fileId === activeFileId;

        return (
          <div
            key={fileId}
            className={`ide-tab ${isActive ? "ide-tab-active" : ""}`}
            {...pressable(() => onSelect(fileId))}
            title={file.path}
          >
            <FileBadge name={file.name} />
            <span className="ide-tab-name">{file.name}</span>
            {isDirty && <span className="ide-tab-dirty" title="Unsaved changes">●</span>}
            <button
              type="button"
              aria-label={`Close ${file.name}`}
              className="ide-tab-close"
              onClick={(e) => {
                e.stopPropagation();
                onClose(fileId);
              }}
              title="Close tab"
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
}
