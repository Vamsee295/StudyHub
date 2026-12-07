import React from "react";
import { Database } from "lucide-react";
import { SQLExecutionResult } from "@/lib/sql/types";

interface Props {
  result: SQLExecutionResult | null;
  isRunning: boolean;
}

export default function SQLResults({ result, isRunning }: Props) {
  if (isRunning) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-mute p-8">
        <span className="w-8 h-8 border-2 border-hair border-t-ink rounded-full animate-spin mb-3"></span>
        <span className="text-sm">Executing query...</span>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-mute text-sm">
        <Database className="w-8 h-8 mb-2 opacity-20" />
        Run a query to see results
      </div>
    );
  }

  if (result.error) {
    return (
      <div className="flex-1 overflow-auto bg-danger-soft/40 p-4 font-mono text-sm">
        <div className="text-danger font-semibold mb-1">SQL Error</div>
        <div className="text-danger whitespace-pre-wrap">{result.error}</div>
      </div>
    );
  }

  const hasResults = result.results.length > 0;

  return (
    <div className="flex-1 overflow-auto bg-paper">
      {hasResults ? (
        result.results.map((res, i) => (
          <table key={i} className="mb-6 w-full border-collapse text-left font-mono text-xs">
            <thead className="sticky top-0 z-10 bg-paper-2">
              <tr className="border-b border-hair">
                <th className="w-12 border-r border-hair px-3 py-2 text-center text-[11px] font-normal text-mute">#</th>
                {res.columns.map((col, j) => (
                  <th key={j} className="whitespace-nowrap border-r border-hair px-4 py-2 font-semibold text-body last:border-r-0">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-ink">
              {res.values.length === 0 ? (
                <tr>
                  <td colSpan={res.columns.length + 1} className="px-4 py-4 text-center font-sans text-mute">
                    0 rows returned
                  </td>
                </tr>
              ) : (
                res.values.map((row, r) => (
                  <tr key={r} className="border-b border-hair transition-colors hover:bg-paper-2/50">
                    <td className="border-r border-hair px-3 py-2 text-center text-mute">{r + 1}</td>
                    {row.map((cell, c) => (
                      <td key={c} className="max-w-xs truncate whitespace-nowrap border-r border-hair px-4 py-2 last:border-r-0" title={cell?.toString() || ""}>
                        {cell === null ? <span className="italic text-mute">NULL</span> : String(cell)}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        ))
      ) : (
        <div className="p-4 text-sm text-body">
          <div className="mb-2 flex items-center gap-2">
            <span className="font-bold text-note">✓</span> Query executed successfully.
          </div>
          {result.rowsModified > 0 && <div>Rows affected: {result.rowsModified}</div>}
        </div>
      )}
    </div>
  );
}
