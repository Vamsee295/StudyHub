"""
Resume parsing service for extracting text from PDF files.
"""

from __future__ import annotations

import io
import logging
import re
from typing import Any

import pypdf

from app.core.config import settings

logger = logging.getLogger(__name__)


class ResumeParserError(Exception):
    """Base exception for resume parser errors."""


class InvalidPdfError(ResumeParserError):
    """Raised when the PDF is invalid or corrupted."""


class ScannedPdfError(ResumeParserError):
    """Raised when the PDF appears to be scanned (no extractable text)."""


def normalize_lines(text: str) -> str:
    """Tidies spacing inside each line but keeps the line breaks: headings, the name line and
    one-entry-per-line layout are how sections and entries are recognised later."""
    out: list[str] = []
    for line in text.splitlines():
        line = " ".join(line.split())
        if line or (out and out[-1]):
            out.append(line)
    return "\n".join(out).strip()


def _chunks(page: Any) -> list[tuple[float, float, float, str]]:
    """Every run of text on a page as (x, y, estimated end x, text), using the PDF's own positions."""
    out: list[tuple[float, float, float, str]] = []

    def visit(text: str, cm: list[float], tm: list[float], _font: Any, size: float) -> None:
        if not text or not text.strip():
            return
        x = tm[4] * cm[0] + tm[5] * cm[2] + cm[4]
        y = tm[4] * cm[1] + tm[5] * cm[3] + cm[5]
        out.append((x, y, x + len(text) * (size or 10) * 0.5 * (cm[0] or 1), text))

    try:
        page.extract_text(visitor_text=visit)
    except Exception:  # noqa: BLE001 - positions are a bonus; plain extraction still works
        return []
    return out


def read_columns(page: Any, width: float) -> tuple[str | None, int]:
    """Text in reading order for a page laid out in two columns, and the number of columns found (1 or 2).

    Plain extraction reads such a page across, so a left-column heading is followed by a right-column one and the
    sections of both columns interleave, which is how a parser that does the same mangles the resume. Returns
    (None, 1) for an ordinary single-column page.
    """
    chunks = _chunks(page)
    if len(chunks) < 12 or width <= 0:
        return None, 1
    # group runs into lines by height, then look for a gap that repeats down the page
    lines: dict[int, list[tuple[float, float, float, str]]] = {}
    for c in chunks:
        lines.setdefault(round(c[1] / 3), []).append(c)
    gap_starts: dict[int, int] = {}
    for items in lines.values():
        items.sort(key=lambda c: c[0])
        for a, b in zip(items, items[1:]):
            if b[0] - a[2] > width * 0.06 and b[0] > width * 0.3:
                gap_starts[round(b[0] / 6)] = gap_starts.get(round(b[0] / 6), 0) + 1
    if not gap_starts:
        return None, 1
    key, hits = max(gap_starts.items(), key=lambda kv: kv[1])
    split = key * 6.0
    if hits < 5:  # a few wide gaps are tab stops or dates; a column starts on many lines
        return None, 1

    def side(c: tuple[float, float, float, str]) -> str:
        if c[0] < split - 6 and c[2] > split + width * 0.15:  # the end of a run is only estimated, so allow for over-estimates
            return "span"
        return "left" if c[0] < split - 6 else "right"

    out: list[str] = []
    left: list[tuple[float, str]] = []
    right: list[tuple[float, str]] = []

    def flush() -> None:
        for buf in (left, right):
            out.extend(t for _, t in sorted(buf, key=lambda it: -it[0]))
            buf.clear()

    for yk in sorted(lines, reverse=True):
        items = sorted(lines[yk], key=lambda c: c[0])
        sides = {side(c) for c in items}
        if "span" in sides:
            flush()
            out.append(" ".join(c[3].strip() for c in items))
            continue
        for sd in ("left", "right"):
            text = " ".join(c[3].strip() for c in items if side(c) == sd)
            if text:
                (left if sd == "left" else right).append((yk, text))
    flush()
    return "\n".join(out), 2


def link_targets(page: Any) -> list[str]:
    """Hyperlink addresses on a page; a resume that shows 'LinkedIn' as a link text still gives its URL here."""
    urls: list[str] = []
    try:
        for ref in page.get("/Annots") or []:
            a = ref.get_object().get("/A")
            uri = a.get_object().get("/URI") if a else None
            if uri:
                urls.append(str(uri))
    except Exception:  # noqa: BLE001
        pass
    return urls


class ResumeParser:
    """
    Service for parsing PDF resumes and extracting text.
    """

    def __init__(self, max_pages: int = 20) -> None:
        self.max_pages = max_pages
        logger.info("Initialized ResumeParser with max_pages=%d", max_pages)

    def parse_pdf(self, file_content: bytes) -> dict[str, Any]:
        """
        Parse a PDF file and extract text.

        Args:
            file_content: The raw bytes of the PDF file.

        Returns:
            A dictionary containing:
                - text: The extracted text (normalized whitespace)
                - page_count: Number of pages in the PDF
                - word_count: Approximate word count
                - character_count: Character count (without whitespace normalization)

        Raises:
            InvalidPdfError: If the PDF is invalid or corrupted.
            ScannedPdfError: If the PDF contains no extractable text.
        """
        try:
            pdf_stream = io.BytesIO(file_content) if isinstance(file_content, (bytes, bytearray)) else file_content
            pdf_reader = pypdf.PdfReader(pdf_stream)
        except Exception as exc:
            logger.exception("Failed to read PDF")
            raise InvalidPdfError("The PDF file is invalid or corrupted.") from exc

        # Check if the PDF is encrypted
        if pdf_reader.is_encrypted:
            raise InvalidPdfError("The PDF file is encrypted and cannot be processed.")

        # Limit the number of pages
        total_pages = len(pdf_reader.pages)
        if total_pages > self.max_pages:
            raise InvalidPdfError(
                f"The PDF file has {total_pages} pages, which exceeds the maximum of {self.max_pages} pages."
            )

        # Extract text from each page
        extracted_text_parts: list[str] = []
        layout: dict[str, Any] = {"columns": 1, "images": 0, "links": []}
        for page_num, page in enumerate(pdf_reader.pages):
            try:
                try:
                    layout["images"] += len(page.images)
                except Exception:  # noqa: BLE001
                    pass
                layout["links"] += link_targets(page)
                ordered, cols = read_columns(page, float(page.mediabox.width))
                if cols > 1:
                    layout["columns"] = cols
                text = ordered if ordered else (page.extract_text() or "")
                if text.strip():
                    extracted_text_parts.append(text)
            except Exception as exc:
                logger.warning("Failed to extract text from page %d", page_num, exc_info=exc)
                # Continue with other pages

        full_text = "\n\n".join(extracted_text_parts)

        # Check if we extracted any text
        if not full_text.strip():
            raise ScannedPdfError(
                "No text could be extracted from the PDF. The file may be scanned or image-based."
            )

        normalized_text = normalize_lines(full_text)

        # Count words and characters (without normalization)
        word_count = len(full_text.split())
        character_count = len(full_text)

        result = {
            "text": normalized_text,
            "page_count": total_pages,
            "word_count": word_count,
            "character_count": character_count,
            "layout": layout,
        }

        logger.info(
            "Parsed PDF: %d pages, %d words, %d characters",
            total_pages,
            word_count,
            character_count,
        )

        return result

    def parse_text(self, text: str) -> dict[str, Any]:
        """
        Parse plain text resume.

        Args:
            text: The resume text.

        Returns:
            A dictionary containing:
                - text: The normalized text
                - page_count: 1 (since it's text)
                - word_count: Approximate word count
                - character_count: Character count
        """
        if not text or not text.strip():
            raise ValueError("Resume text is empty.")

        normalized_text = normalize_lines(text)

        word_count = len(text.split())
        character_count = len(text)

        result = {
            "text": normalized_text,
            "page_count": 1,
            "word_count": word_count,
            "character_count": character_count,
        }

        logger.info(
            "Parsed text resume: 1 page, %d words, %d characters",
            word_count,
            character_count,
        )

        return result