import React, { useState } from "react";
import { Database, Table2, ChevronRight, Search } from "lucide-react";
import { SQLTable } from "@/lib/sql/types";

interface Props {
  schema: SQLTable[];
  onInsertText: (text: string) => void;
}

const keyBadge = "rounded-[4px] border px-1 text-[9px] font-semibold leading-[14px]";

export default function SQLSchemaExplorer({ schema, onInsertText }: Props) {
  // first table starts open so the schema is visible at a glance
  const [expandedTables, setExpandedTables] = useState<Record<string, boolean>>(() => (schema[0] ? { [schema[0].name]: true } : {}));
  const [query, setQuery] = useState("");

  const toggleTable = (tableName: string) => setExpandedTables((prev) => ({ ...prev, [tableName]: !prev[tableName] }));

  const q = query.trim().toLowerCase();
  const visible = q
    ? schema.filter((t) => t.name.toLowerCase().includes(q) || t.columns.some((c) => c.name.toLowerCase().includes(q)))
    : schema;

  return (
    <div className="flex h-full flex-col bg-paper text-sm">
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-hair bg-paper-2/50 px-3">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-body">
          <Database className="size-3.5 text-mute" /> Database
        </span>
        <span className="font-mono text-[10px] text-mute">SQLite</span>
      </div>

      <div className="border-b border-hair p-2">
        <label className="relative block">
          <span className="sr-only">Search tables and columns</span>
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-mute" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tables & columns…"
            className="w-full rounded-[6px] border border-hair bg-card py-1 pl-8 pr-2.5 text-xs text-ink placeholder:text-mute focus:border-accent focus:outline-none"
          />
        </label>
      </div>

      <div className="flex-1 space-y-1 overflow-auto p-2 text-xs">
        {visible.length === 0 ? (
          <div className="p-4 text-center italic text-mute">{schema.length === 0 ? "No tables available." : "No matching tables or columns."}</div>
        ) : (
          visible.map((table) => {
            const open = !!q || !!expandedTables[table.name];
            return (
              <div key={table.name}>
                <div className="group flex items-center gap-1.5 rounded-[6px] px-1.5 py-1 hover:bg-paper-2">
                  <button
                    type="button"
                    onClick={() => toggleTable(table.name)}
                    aria-expanded={open}
                    className="flex min-w-0 flex-1 items-center gap-1.5 text-left font-medium text-ink"
                  >
                    <ChevronRight className={`size-3.5 shrink-0 text-mute transition-transform ${open ? "rotate-90" : ""}`} />
                    <Table2 className="size-3.5 shrink-0 text-note" />
                    <span className="truncate">{table.name}</span>
                  </button>
                  <button
                    type="button"
                    className="rounded px-1 font-mono text-[10px] text-mute hover:text-accent-ink sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
                    onClick={() => onInsertText(`SELECT * FROM ${table.name};\n`)}
                    title={`Insert SELECT * FROM ${table.name}`}
                  >
                    SELECT
                  </button>
                  {table.rowCount !== undefined && (
                    <span className="shrink-0 rounded-[4px] bg-paper-2 px-1.5 py-0.5 font-mono text-[10px] text-mute">
                      {table.rowCount} {table.rowCount === 1 ? "row" : "rows"}
                    </span>
                  )}
                </div>

                {open && (
                  <ul className="space-y-0.5 py-1 pl-6 pr-1.5 font-mono text-[11px]">
                    {table.columns.map((col) => (
                      <li key={col.name}>
                        <button
                          type="button"
                          onClick={() => onInsertText(col.name)}
                          title={`Insert column ${col.name}`}
                          className="flex w-full items-center justify-between gap-2 rounded px-1.5 py-0.5 text-left text-body hover:bg-paper-2 hover:text-ink"
                        >
                          <span className="flex min-w-0 items-center gap-1.5">
                            {col.isPrimary ? (
                              <span className={`${keyBadge} border-gold/50 bg-gold/15 text-warning`} title="Primary key">PK</span>
                            ) : col.isForeign ? (
                              <span className={`${keyBadge} border-note/30 bg-note/10 text-note`} title="Foreign key">FK</span>
                            ) : (
                              <span className="w-[22px] shrink-0" />
                            )}
                            <span className="truncate">{col.name}</span>
                          </span>
                          <span className="shrink-0 uppercase text-mute">{col.type}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
