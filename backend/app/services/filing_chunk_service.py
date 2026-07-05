import hashlib
import re
from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal
from pathlib import Path

from bs4 import BeautifulSoup
from ollama import Client
from sqlalchemy import delete, func, select, text
from sqlalchemy.orm import Session

from app.config import Settings
from app.database_models import (
    CompanyRecord,
    FilingChunkRecord,
    FilingParseRecord,
    FilingRecord,
    SecSecurityRecord,
)


PARSER_VERSION = "filing-parser-v3"
TEN_K_ITEMS = ["1", "1a", "1b", "1c", "2", "3", "4", "5", "6", "7", "7a", "8", "9", "9a", "9b", "9c", "10", "11", "12", "13", "14", "15", "16"]
TEN_Q_PARTS = {
    "part1": ["1", "2", "3", "4"],
    "part2": ["1", "1a", "2", "3", "4", "5", "6"],
}
ITEM_PATTERN = re.compile(r"(?im)^\s*item\s+([0-9]{1,2}[a-z]|[0-9]{1,2}\.[0-9]{2}|[0-9]{1,2})\s*[.\-:]?\s*([^\n]{0,140})$")
PART_PATTERN = re.compile(r"(?im)^\s*part\s+(i|ii)\s*$")


@dataclass(frozen=True)
class RetrievedChunk:
    citation_id: str
    accession_number: str
    form: str
    fiscal_year: int
    section_code: str
    section_title: str
    content: str
    source_url: str
    score: float


@dataclass(frozen=True)
class ParsedDocument:
    sections: dict[str, tuple[str, str]]
    source_characters: int
    parsed_characters: int
    table_count: int


class FilingChunkService:
    def __init__(self, session: Session, settings: Settings) -> None:
        self._session = session
        self._settings = settings
        self._ollama = Client(host=settings.ollama_base_url)

    def sync_symbol(self, symbol: str) -> int:
        security = self._session.scalar(
            select(SecSecurityRecord).where(SecSecurityRecord.symbol == symbol.upper())
        )
        if security is None:
            return 0
        company = self._session.scalar(select(CompanyRecord).where(CompanyRecord.cik == security.cik))
        if company is None:
            return 0
        filings = self._session.scalars(
            select(FilingRecord)
            .where(FilingRecord.company_id == company.id, FilingRecord.form.in_(("10-K", "10-Q", "8-K")))
            .order_by(FilingRecord.period_end.desc())
        ).all()
        total = 0
        for filing in filings:
            if not filing.local_path:
                continue
            path = self._settings.sec_data_dir / filing.local_path
            if not path.exists():
                continue
            total += self._sync_filing(filing, path)
            self._session.commit()
        return total

    def search(self, symbol: str, query: str, top_k: int | None = None) -> list[RetrievedChunk]:
        limit = top_k or self._settings.rag_top_k
        security = self._session.scalar(
            select(SecSecurityRecord).where(SecSecurityRecord.symbol == symbol.upper())
        )
        if security is None:
            return []
        company = self._session.scalar(select(CompanyRecord).where(CompanyRecord.cik == security.cik))
        if company is None:
            return []

        if self._session.bind is not None and self._session.bind.dialect.name == "postgresql":
            try:
                query_embedding = self._embed([query])[0]
                vector_literal = "[" + ",".join(f"{value:.8f}" for value in query_embedding) + "]"
                rows = self._session.execute(
                    text(
                        """
                        WITH semantic AS (
                            SELECT fc.id, row_number() OVER (ORDER BY fc.embedding <=> CAST(:embedding AS vector)) AS rank
                            FROM filing_chunks fc
                            JOIN filings f ON f.id = fc.filing_id
                            WHERE f.company_id = :company_id AND fc.chunk_level = 'child' AND fc.embedding IS NOT NULL
                            LIMIT :candidate_limit
                        ), keyword AS (
                            SELECT fc.id, row_number() OVER (
                                ORDER BY ts_rank_cd(to_tsvector('english', fc.content), plainto_tsquery('english', :query)) DESC
                            ) AS rank
                            FROM filing_chunks fc
                            JOIN filings f ON f.id = fc.filing_id
                            WHERE f.company_id = :company_id AND fc.chunk_level = 'child'
                              AND to_tsvector('english', fc.content) @@ plainto_tsquery('english', :query)
                            LIMIT :candidate_limit
                        )
                        SELECT fc.id AS chunk_id,
                               COALESCE(1.0 / (60 + semantic.rank), 0) + COALESCE(1.0 / (60 + keyword.rank), 0) AS score
                        FROM filing_chunks fc
                        JOIN filings f ON f.id = fc.filing_id
                        LEFT JOIN semantic ON semantic.id = fc.id
                        LEFT JOIN keyword ON keyword.id = fc.id
                        WHERE semantic.id IS NOT NULL OR keyword.id IS NOT NULL
                        ORDER BY score DESC, f.period_end DESC
                        LIMIT :result_limit
                        """
                    ),
                    {
                        "embedding": vector_literal,
                        "company_id": company.id,
                        "query": query,
                        "candidate_limit": limit * 4,
                        "result_limit": limit,
                    },
                ).mappings().all()
                results: list[RetrievedChunk] = []
                for row in rows:
                    record = self._session.execute(
                        select(FilingChunkRecord, FilingRecord)
                        .join(FilingRecord, FilingRecord.id == FilingChunkRecord.filing_id)
                        .where(FilingChunkRecord.id == row["chunk_id"])
                    ).one()
                    results.append(self._from_records(record[0], record[1], float(row["score"])))
                return results
            except Exception:
                self._session.rollback()

        terms = [term.lower() for term in re.findall(r"[a-zA-Z]{4,}", query)][:12]
        chunks = self._session.execute(
            select(FilingChunkRecord, FilingRecord)
            .join(FilingRecord, FilingRecord.id == FilingChunkRecord.filing_id)
            .where(FilingRecord.company_id == company.id, FilingChunkRecord.chunk_level == "child")
            .order_by(FilingRecord.period_end.desc())
        ).all()
        ranked = sorted(
            chunks,
            key=lambda row: sum(row[0].content.lower().count(term) for term in terms),
            reverse=True,
        )[:limit]
        return [self._from_records(chunk, filing, float(limit - index)) for index, (chunk, filing) in enumerate(ranked)]

    def _sync_filing(self, filing: FilingRecord, path: Path) -> int:
        parsed = _extract_document(path.read_text(encoding="utf-8", errors="ignore"), filing.form)
        if not parsed.sections:
            return 0
        existing_count = self._session.scalar(
            select(func.count(FilingChunkRecord.id)).where(
                FilingChunkRecord.filing_id == filing.id,
                FilingChunkRecord.chunk_level == "child",
            )
        ) or 0
        ready_count = self._session.scalar(
            select(func.count(FilingChunkRecord.id)).where(
                FilingChunkRecord.filing_id == filing.id,
                FilingChunkRecord.chunk_level == "child",
                FilingChunkRecord.embedding_model == self._settings.embedding_model,
                FilingChunkRecord.embedding.is_not(None),
            )
        ) or 0
        parse_report = self._session.scalar(
            select(FilingParseRecord).where(FilingParseRecord.filing_id == filing.id)
        )
        if (
            existing_count > 0
            and ready_count == existing_count
            and parse_report is not None
            and parse_report.parser_version == PARSER_VERSION
        ):
            self._update_parse_report(filing, parsed)
            return existing_count

        self._session.execute(delete(FilingChunkRecord).where(FilingChunkRecord.filing_id == filing.id))
        child_records: list[FilingChunkRecord] = []
        now = datetime.now(timezone.utc)
        for section_code, (section_title, content) in parsed.sections.items():
            parent_windows = _windows(content, size=700, overlap=80)
            child_sequence = 0
            for parent_sequence, parent_content in enumerate(parent_windows):
                parent = FilingChunkRecord(
                    filing_id=filing.id,
                    parent_chunk_id=None,
                    chunk_level="parent",
                    section_code=section_code,
                    section_title=section_title,
                    sequence=parent_sequence,
                    content=parent_content,
                    token_count=_estimated_tokens(parent_content),
                    content_sha256=_sha256(parent_content),
                    embedding_model=None,
                    embedding=None,
                    created_at=now,
                )
                self._session.add(parent)
                self._session.flush()
                for child_content in _windows(parent_content, size=240, overlap=40):
                    child = FilingChunkRecord(
                        filing_id=filing.id,
                        parent_chunk_id=parent.id,
                        chunk_level="child",
                        section_code=section_code,
                        section_title=section_title,
                        sequence=child_sequence,
                        content=child_content,
                        token_count=_estimated_tokens(child_content),
                        content_sha256=_sha256(child_content),
                        embedding_model=self._settings.embedding_model,
                        embedding=None,
                        created_at=now,
                    )
                    self._session.add(child)
                    child_records.append(child)
                    child_sequence += 1
        self._session.flush()
        try:
            embeddings = self._embed([record.content for record in child_records])
            for record, embedding in zip(child_records, embeddings):
                record.embedding = embedding
        except Exception:
            for record in child_records:
                record.embedding_model = None
        self._update_parse_report(filing, parsed)
        return len(child_records)

    def _update_parse_report(self, filing: FilingRecord, parsed: ParsedDocument) -> None:
        report = self._session.scalar(
            select(FilingParseRecord).where(FilingParseRecord.filing_id == filing.id)
        )
        if report is None:
            report = FilingParseRecord(filing_id=filing.id)
            self._session.add(report)
        report.parser_version = PARSER_VERSION
        report.source_characters = parsed.source_characters
        report.parsed_characters = parsed.parsed_characters
        report.coverage_ratio = Decimal(
            str(min(1, parsed.parsed_characters / max(1, parsed.source_characters)))
        )
        report.section_count = len(parsed.sections)
        report.table_count = parsed.table_count
        report.updated_at = datetime.now(timezone.utc)

    def _embed(self, texts: list[str]) -> list[list[float]]:
        if not texts:
            return []
        embeddings: list[list[float]] = []
        for start in range(0, len(texts), 32):
            response = self._ollama.embed(
                model=self._settings.embedding_model,
                input=texts[start : start + 32],
            )
            embeddings.extend([list(vector) for vector in response.embeddings])
        return embeddings

    @staticmethod
    def _from_records(chunk: FilingChunkRecord, filing: FilingRecord, score: float) -> RetrievedChunk:
        return RetrievedChunk(
            citation_id=f"{filing.accession_number}:{chunk.section_code}:{chunk.sequence}",
            accession_number=filing.accession_number,
            form=filing.form,
            fiscal_year=filing.fiscal_year,
            section_code=chunk.section_code,
            section_title=chunk.section_title,
            content=_clean_text(chunk.content),
            source_url=filing.source_url,
            score=score,
        )


def _extract_document(html: str, form: str) -> ParsedDocument:
    soup = BeautifulSoup(html, "html.parser")
    for element in soup(["script", "style", "noscript", "svg"]):
        element.decompose()
    table_sections: dict[str, tuple[str, str]] = {}
    for table in soup.find_all("table"):
        rows = []
        for row in table.find_all("tr"):
            cells = [_clean_text(cell.get_text(" ")) for cell in row.find_all(["th", "td"])]
            cells = [cell for cell in cells if cell]
            if len(cells) >= 2:
                rows.append(" | ".join(cells))
        table_text = "\n".join(rows)
        if len(rows) >= 3 and 200 <= len(table_text) <= 12000 and len(table_sections) < 40:
            table_number = len(table_sections) + 1
            table_sections[f"table_{table_number:02d}"] = (
                f"Structured table {table_number}",
                table_text,
            )
    raw_text = soup.get_text("\n")
    lines = [_clean_text(line) for line in raw_text.splitlines()]
    document = "\n".join(line for line in lines if line)
    if form == "10-K":
        sections = _ordered_item_sections(document, TEN_K_ITEMS, "10k", 0, len(document))
    elif form == "10-Q":
        sections = _quarterly_sections(document)
    elif form == "8-K":
        event_items = sorted(
            {match.group(1).lower() for match in ITEM_PATTERN.finditer(document) if "." in match.group(1)},
            key=lambda value: tuple(int(part) for part in value.split(".")),
        )
        sections = _ordered_item_sections(document, event_items, "8k", 0, len(document))
    else:
        sections = {}
    if not sections and len(document) >= 500:
        sections = {"document": (f"{form} primary document", document)}
    sections.update(table_sections)
    return ParsedDocument(
        sections=sections,
        source_characters=len(document),
        parsed_characters=sum(
            len(content) for code, (_, content) in sections.items() if not code.startswith("table_")
        ),
        table_count=len(table_sections),
    )


def _quarterly_sections(document: str) -> dict[str, tuple[str, str]]:
    part_matches = list(PART_PATTERN.finditer(document))
    part_two_options = [match for match in part_matches if match.group(1).lower() == "ii"]
    part_two = part_two_options[-1] if part_two_options else None
    part_one_options = [
        match
        for match in part_matches
        if match.group(1).lower() == "i" and (part_two is None or match.start() < part_two.start())
    ]
    part_one = part_one_options[-1] if part_one_options else None
    sections: dict[str, tuple[str, str]] = {}
    if part_one is not None:
        sections.update(
            _ordered_item_sections(
                document,
                TEN_Q_PARTS["part1"],
                "10q_part1",
                part_one.start(),
                part_two.start() if part_two is not None else len(document),
            )
        )
    if part_two is not None:
        sections.update(
            _ordered_item_sections(document, TEN_Q_PARTS["part2"], "10q_part2", part_two.start(), len(document))
        )
    return sections


def _ordered_item_sections(
    document: str,
    target_order: list[str],
    prefix: str,
    start: int,
    end: int,
) -> dict[str, tuple[str, str]]:
    matches = list(ITEM_PATTERN.finditer(document, start, end))
    selected: list[tuple[str, re.Match[str]]] = []
    cursor = start
    for target in target_order:
        candidates = [match for match in matches if match.group(1).lower() == target and match.start() > cursor]
        if not candidates:
            continue
        match = candidates[-1]
        selected.append((target, match))
        cursor = match.start() + 20
    sections: dict[str, tuple[str, str]] = {}
    for index, (item, match) in enumerate(selected):
        section_end = selected[index + 1][1].start() if index + 1 < len(selected) else end
        content = document[match.start():section_end].strip()
        if len(content) < 200:
            continue
        code = f"{prefix}_item_{item.replace('.', '_')}"
        heading = _clean_text(match.group(2))
        title = f"Item {item.upper()}{f'. {heading}' if heading else ''}"
        sections[code] = (title, content)
    return sections


def _windows(content: str, size: int, overlap: int) -> list[str]:
    words = content.split()
    if len(words) <= size:
        return [content]
    windows: list[str] = []
    step = size - overlap
    for start in range(0, len(words), step):
        window = words[start : start + size]
        if len(window) < 80 and windows:
            windows[-1] = f"{windows[-1]} {' '.join(window)}"
            break
        windows.append(" ".join(window))
        if start + size >= len(words):
            break
    return windows


def _estimated_tokens(content: str) -> int:
    return max(1, round(len(content.split()) * 1.33))


def _sha256(content: str) -> str:
    return hashlib.sha256(content.encode("utf-8")).hexdigest()


def _clean_text(content: str) -> str:
    replacements = {
        "\u00e2\u0080\u0098": "'",
        "\u00e2\u0080\u0099": "'",
        "\u00e2\u0080\u009c": '"',
        "\u00e2\u0080\u009d": '"',
        "\u00e2\u0080\u0093": "-",
        "\u00e2\u0080\u0094": "-",
        "\u00c2\u00a0": " ",
    }
    for damaged, replacement in replacements.items():
        content = content.replace(damaged, replacement)
    return re.sub(r"\s+", " ", content).strip()
