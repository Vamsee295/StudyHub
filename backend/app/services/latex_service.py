"""
Compiles a user's LaTeX resume to PDF with Tectonic, for the Resume Studio preview and download.

Safety: Tectonic runs with --untrusted (no shell escape, no other insecure features), in a fresh temp
directory, with a time limit. On top of that the source is screened for file reads and writes outside the
document (\\input of absolute or parent paths, \\openin, \\write18 ...), so a document can only use packages.
Tectonic fetches packages from its bundle on first use and caches them (TECTONIC_CACHE_DIR).
ponytail: one process per compile; a warm compile server would cut latency if the preview feels slow.
"""
from __future__ import annotations

import asyncio
import hashlib
import io
import os
import re
import shutil
import subprocess
import tempfile
from collections import OrderedDict
from dataclasses import dataclass, field
from pathlib import Path

MAX_SOURCE_BYTES = 200_000
TIMEOUT_S = 45                       # first compile also downloads packages
MAX_PARALLEL = 2
_sem = asyncio.Semaphore(MAX_PARALLEL)
_cache: "OrderedDict[str, CompileResult]" = OrderedDict()
CACHE_SIZE = 64

# Primitives that read or write files, run programs, or reach outside the document.
_BLOCKED = [
    (re.compile(r"\\(write18|immediate\s*\\write18|openout|openin|read\s*\d|readline)\b"), "file and shell access are not allowed"),
    (re.compile(r"\\(input|include|InputIfFileExists|includegraphics|lstinputlisting|verbatiminput)\s*(\[[^\]]*\])?\s*\{\s*(/|[A-Za-z]:|~|\.\.)"), "only files bundled with the document can be included"),
    (re.compile(r"\\(directlua|luaexec|ShellEscape|pdfshellescape)\b"), "scripting commands are not allowed"),
    (re.compile(r"\\usepackage\s*(\[[^\]]*\])?\s*\{[^}]*\b(shellesc|minted|pythontex|bashful|catchfile)\b"), "this package needs shell or file access"),
]


@dataclass
class CompileError:
    line: int | None
    message: str


@dataclass
class CompileResult:
    ok: bool
    pdf: bytes = b""
    pages: int = 0
    errors: list[CompileError] = field(default_factory=list)
    log: str = ""


class CompilerUnavailable(Exception):
    pass


def tectonic_path() -> str | None:
    env = os.environ.get("TECTONIC_PATH")
    if env and Path(env).is_file():
        return env
    found = shutil.which("tectonic")
    if found:
        return found
    # local development: a copy unpacked into backend/.tools (git-ignored)
    for name in ("tectonic.exe", "tectonic"):
        local = Path(__file__).resolve().parents[2] / ".tools" / name
        if local.is_file():
            return str(local)
    return None


def screen(source: str) -> list[CompileError]:
    """Reject sources that try to touch the file system or the shell. Line numbers point at the offender."""
    out: list[CompileError] = []
    # ignore comments so a commented-out \write18 is harmless
    for i, raw in enumerate(source.splitlines(), start=1):
        line = re.sub(r"(?<!\\)%.*", "", raw)
        for pattern, why in _BLOCKED:
            if pattern.search(line):
                out.append(CompileError(i, f"Blocked: {why}."))
    return out


_ERR_LINE = re.compile(r"^l\.(\d+)\s*(.*)$")


def parse_log(log: str) -> list[CompileError]:
    """Pull '! message' errors and their 'l.N' line numbers out of a TeX log / Tectonic output."""
    errors: list[CompileError] = []
    lines = log.splitlines()
    for idx, ln in enumerate(lines):
        if ln.startswith("! "):
            msg = ln[2:].strip()
            line_no = None
            for nxt in lines[idx + 1: idx + 12]:
                m = _ERR_LINE.match(nxt.strip())
                if m:
                    line_no = int(m.group(1))
                    break
            errors.append(CompileError(line_no, msg))
        elif ln.startswith("error:") and not errors:
            # Tectonic's own summary, e.g. "error: main.tex:12: Undefined control sequence"
            m = re.match(r"error:\s*\S+?:(\d+):\s*(.*)", ln)
            errors.append(CompileError(int(m.group(1)), m.group(2)) if m else CompileError(None, ln[6:].strip()))
    # de-duplicate, keep order
    seen, uniq = set(), []
    for e in errors:
        key = (e.line, e.message)
        if key not in seen:
            seen.add(key)
            uniq.append(e)
    return uniq[:10]


def count_pages(pdf: bytes) -> int:
    try:
        from pypdf import PdfReader
        return len(PdfReader(io.BytesIO(pdf)).pages)
    except Exception:
        return 0


async def compile_latex(source: str) -> CompileResult:
    if len(source.encode("utf-8")) > MAX_SOURCE_BYTES:
        return CompileResult(False, errors=[CompileError(None, "The document is larger than 200 KB.")])
    blocked = screen(source)
    if blocked:
        return CompileResult(False, errors=blocked)

    key = hashlib.sha256(source.encode("utf-8")).hexdigest()
    if key in _cache:
        _cache.move_to_end(key)
        return _cache[key]

    exe = tectonic_path()
    if not exe:
        raise CompilerUnavailable("The LaTeX compiler (Tectonic) is not installed on the server.")

    # A worker thread with a blocking subprocess: asyncio subprocesses are unavailable on Windows'
    # selector event loop (uvicorn --reload), and this works the same on Linux.
    async with _sem:
        result = await asyncio.to_thread(_run_tectonic, exe, source)

    if result.ok:
        _cache[key] = result
        if len(_cache) > CACHE_SIZE:
            _cache.popitem(last=False)
    return result


def _run_tectonic(exe: str, source: str) -> CompileResult:
    with tempfile.TemporaryDirectory(prefix="sh-tex-") as tmp:
        src = Path(tmp) / "main.tex"
        src.write_text(source, encoding="utf-8")
        try:
            proc = subprocess.run(
                [exe, "-X", "compile", "--untrusted", "--keep-logs", "--outdir", tmp, str(src)],
                cwd=tmp, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=TIMEOUT_S,
            )
        except subprocess.TimeoutExpired:
            return CompileResult(False, errors=[CompileError(None, f"Compilation took longer than {TIMEOUT_S}s and was stopped.")])
        output = proc.stdout.decode("utf-8", "replace")
        log_file = Path(tmp) / "main.log"
        log = (log_file.read_text("utf-8", "replace") if log_file.exists() else "") + "\n" + output
        pdf_file = Path(tmp) / "main.pdf"
        if proc.returncode == 0 and pdf_file.exists():
            pdf = pdf_file.read_bytes()
            return CompileResult(True, pdf=pdf, pages=count_pages(pdf), log=log[-4000:])
        errs = parse_log(log) or [CompileError(None, "Compilation failed. See the log for details.")]
        return CompileResult(False, errors=errs, log=log[-6000:])
