// Small mono language tag (PY, JS, CPP…) used in the explorer and the editor tabs.
const BADGES: Record<string, [string, string]> = {
  py: ["PY", "#60a5fa"],
  js: ["JS", "#facc15"],
  mjs: ["JS", "#facc15"],
  cjs: ["JS", "#facc15"],
  jsx: ["JSX", "#38bdf8"],
  ts: ["TS", "#60a5fa"],
  tsx: ["TSX", "#38bdf8"],
  java: ["JAVA", "#f87171"],
  c: ["C", "#a5b4fc"],
  h: ["H", "#a5b4fc"],
  cpp: ["C++", "#c084fc"],
  hpp: ["H++", "#c084fc"],
  go: ["GO", "#22d3ee"],
  rs: ["RS", "#fb923c"],
  html: ["HTML", "#fb923c"],
  css: ["CSS", "#38bdf8"],
  json: ["{}", "#fbbf24"],
  md: ["MD", "#a3a3a3"],
};

export function FileBadge({ name }: { name: string }) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const [label, color] = BADGES[ext] ?? ["TXT", "#8a8178"];
  return (
    <span className="ide-file-badge" style={{ color }} aria-hidden>
      {label}
    </span>
  );
}
