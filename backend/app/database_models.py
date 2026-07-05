from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import JSON, BigInteger, Boolean, Date, DateTime, ForeignKey, Integer, Numeric, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from pgvector.sqlalchemy import Vector

from app.database import Base


class CompanyRecord(Base):
    __tablename__ = "companies"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    cik: Mapped[str] = mapped_column(String(10), unique=True, index=True)
    symbol: Mapped[str] = mapped_column(String(16), unique=True, index=True)
    legal_name: Mapped[str] = mapped_column(String(255))
    exchange: Mapped[str | None] = mapped_column(String(64), nullable=True)
    sic: Mapped[str | None] = mapped_column(String(8), nullable=True)
    sic_description: Mapped[str | None] = mapped_column(String(255), nullable=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))

    filings: Mapped[list["FilingRecord"]] = relationship(
        back_populates="company",
        cascade="all, delete-orphan",
    )


class SecSecurityRecord(Base):
    __tablename__ = "sec_securities"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    cik: Mapped[str] = mapped_column(String(10), index=True)
    symbol: Mapped[str] = mapped_column(String(16), unique=True, index=True)
    legal_name: Mapped[str] = mapped_column(String(255), index=True)
    exchange: Mapped[str | None] = mapped_column(String(64), nullable=True, index=True)
    active: Mapped[bool] = mapped_column(Boolean, default=True, index=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))

    watchlist_item: Mapped["WatchlistRecord | None"] = relationship(
        back_populates="security",
        cascade="all, delete-orphan",
        uselist=False,
    )


class WatchlistRecord(Base):
    __tablename__ = "watchlist_items"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    security_id: Mapped[int] = mapped_column(
        ForeignKey("sec_securities.id", ondelete="CASCADE"),
        unique=True,
        index=True,
    )
    added_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    ingestion_status: Mapped[str] = mapped_column(String(24), default="pending", index=True)
    ingestion_stage: Mapped[str] = mapped_column(String(40), default="queued")
    filing_count: Mapped[int] = mapped_column(Integer, default=0)
    ingestion_error: Mapped[str | None] = mapped_column(Text, nullable=True)

    security: Mapped[SecSecurityRecord] = relationship(back_populates="watchlist_item")


class FilingRecord(Base):
    __tablename__ = "filings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    company_id: Mapped[int] = mapped_column(ForeignKey("companies.id", ondelete="CASCADE"), index=True)
    accession_number: Mapped[str] = mapped_column(String(24), unique=True, index=True)
    form: Mapped[str] = mapped_column(String(16))
    fiscal_year: Mapped[int] = mapped_column(index=True)
    fiscal_period: Mapped[str | None] = mapped_column(String(8), nullable=True, index=True)
    period_start: Mapped[date | None] = mapped_column(Date, nullable=True)
    filed_at: Mapped[date] = mapped_column(Date)
    period_end: Mapped[date] = mapped_column(Date)
    primary_document: Mapped[str] = mapped_column(String(255))
    source_url: Mapped[str] = mapped_column(Text)
    local_path: Mapped[str | None] = mapped_column(Text, nullable=True)
    content_sha256: Mapped[str | None] = mapped_column(String(64), nullable=True)
    content_bytes: Mapped[int | None] = mapped_column(BigInteger, nullable=True)
    retrieved_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))

    company: Mapped[CompanyRecord] = relationship(back_populates="filings")
    facts: Mapped[list["FinancialFactRecord"]] = relationship(
        back_populates="filing",
        cascade="all, delete-orphan",
    )


class FilingParseRecord(Base):
    __tablename__ = "filing_parse_reports"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    filing_id: Mapped[int] = mapped_column(
        ForeignKey("filings.id", ondelete="CASCADE"), unique=True, index=True
    )
    parser_version: Mapped[str] = mapped_column(String(32))
    source_characters: Mapped[int] = mapped_column(Integer)
    parsed_characters: Mapped[int] = mapped_column(Integer)
    coverage_ratio: Mapped[Decimal] = mapped_column(Numeric(8, 6))
    section_count: Mapped[int] = mapped_column(Integer)
    table_count: Mapped[int] = mapped_column(Integer)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class FinancialFactRecord(Base):
    __tablename__ = "financial_facts"
    __table_args__ = (
        UniqueConstraint("filing_id", "canonical_concept", name="uq_filing_canonical_fact"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    filing_id: Mapped[int] = mapped_column(ForeignKey("filings.id", ondelete="CASCADE"), index=True)
    canonical_concept: Mapped[str] = mapped_column(String(80), index=True)
    statement_type: Mapped[str] = mapped_column(String(32))
    label: Mapped[str] = mapped_column(String(160))
    taxonomy: Mapped[str] = mapped_column(String(40), default="us-gaap")
    source_concept: Mapped[str] = mapped_column(String(255))
    unit: Mapped[str] = mapped_column(String(32))
    value: Mapped[Decimal] = mapped_column(Numeric(32, 8))
    period_start: Mapped[date | None] = mapped_column(Date, nullable=True)
    period_end: Mapped[date] = mapped_column(Date)
    derived: Mapped[bool] = mapped_column(Boolean, default=False)
    derivation: Mapped[str | None] = mapped_column(Text, nullable=True)

    filing: Mapped[FilingRecord] = relationship(back_populates="facts")


class MarketBarRecord(Base):
    __tablename__ = "market_bars"
    __table_args__ = (
        UniqueConstraint("security_id", "provider", "interval", "timestamp", name="uq_market_bar"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    security_id: Mapped[int] = mapped_column(ForeignKey("sec_securities.id", ondelete="CASCADE"), index=True)
    provider: Mapped[str] = mapped_column(String(40), index=True)
    interval: Mapped[str] = mapped_column(String(16), index=True)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    open: Mapped[Decimal] = mapped_column(Numeric(24, 8))
    high: Mapped[Decimal] = mapped_column(Numeric(24, 8))
    low: Mapped[Decimal] = mapped_column(Numeric(24, 8))
    close: Mapped[Decimal] = mapped_column(Numeric(24, 8))
    volume: Mapped[int | None] = mapped_column(BigInteger, nullable=True)
    retrieved_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class MarketSnapshotRecord(Base):
    __tablename__ = "market_snapshots"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    security_id: Mapped[int] = mapped_column(
        ForeignKey("sec_securities.id", ondelete="CASCADE"), unique=True, index=True
    )
    provider: Mapped[str] = mapped_column(String(40))
    currency: Mapped[str] = mapped_column(String(8), default="USD")
    price: Mapped[Decimal] = mapped_column(Numeric(24, 8))
    previous_close: Mapped[Decimal | None] = mapped_column(Numeric(24, 8), nullable=True)
    change: Mapped[Decimal | None] = mapped_column(Numeric(24, 8), nullable=True)
    change_percent: Mapped[Decimal | None] = mapped_column(Numeric(16, 8), nullable=True)
    volume: Mapped[int | None] = mapped_column(BigInteger, nullable=True)
    market_timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    retrieved_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class DerivedMetricRecord(Base):
    __tablename__ = "derived_metrics"
    __table_args__ = (
        UniqueConstraint(
            "security_id", "metric_code", "as_of", "formula_version", name="uq_derived_metric"
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    security_id: Mapped[int] = mapped_column(ForeignKey("sec_securities.id", ondelete="CASCADE"), index=True)
    metric_code: Mapped[str] = mapped_column(String(80), index=True)
    category: Mapped[str] = mapped_column(String(32), index=True)
    as_of: Mapped[date] = mapped_column(Date, index=True)
    value: Mapped[Decimal | None] = mapped_column(Numeric(32, 10), nullable=True)
    formatted_value: Mapped[str] = mapped_column(String(80))
    status: Mapped[str] = mapped_column(String(16), default="neutral")
    formula: Mapped[str] = mapped_column(Text)
    formula_version: Mapped[str] = mapped_column(String(32), index=True)
    inputs: Mapped[dict[str, object]] = mapped_column(JSON, default=dict)
    calculated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class FilingChunkRecord(Base):
    __tablename__ = "filing_chunks"
    __table_args__ = (
        UniqueConstraint(
            "filing_id", "chunk_level", "section_code", "sequence", name="uq_filing_chunk"
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    filing_id: Mapped[int] = mapped_column(ForeignKey("filings.id", ondelete="CASCADE"), index=True)
    parent_chunk_id: Mapped[int | None] = mapped_column(
        ForeignKey("filing_chunks.id", ondelete="CASCADE"), nullable=True, index=True
    )
    chunk_level: Mapped[str] = mapped_column(String(16), index=True)
    section_code: Mapped[str] = mapped_column(String(32), index=True)
    section_title: Mapped[str] = mapped_column(String(255))
    sequence: Mapped[int] = mapped_column(Integer)
    content: Mapped[str] = mapped_column(Text)
    token_count: Mapped[int] = mapped_column(Integer)
    content_sha256: Mapped[str] = mapped_column(String(64), index=True)
    embedding_model: Mapped[str | None] = mapped_column(String(80), nullable=True)
    embedding: Mapped[list[float] | None] = mapped_column(
        JSON().with_variant(Vector(768), "postgresql"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class AnalysisRunRecord(Base):
    __tablename__ = "analysis_runs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    security_id: Mapped[int] = mapped_column(ForeignKey("sec_securities.id", ondelete="CASCADE"), index=True)
    status: Mapped[str] = mapped_column(String(24), index=True)
    model: Mapped[str] = mapped_column(String(80))
    prompt_version: Mapped[str] = mapped_column(String(32), index=True)
    data_fingerprint: Mapped[str] = mapped_column(String(64), index=True)
    report: Mapped[dict[str, object] | None] = mapped_column(JSON, nullable=True)
    tool_trace: Mapped[list[dict[str, object]]] = mapped_column(JSON, default=list)
    error: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class IngestionJobRecord(Base):
    __tablename__ = "ingestion_jobs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    security_id: Mapped[int] = mapped_column(
        ForeignKey("sec_securities.id", ondelete="CASCADE"), index=True
    )
    status: Mapped[str] = mapped_column(String(24), default="queued", index=True)
    stage: Mapped[str] = mapped_column(String(40), default="queued")
    attempts: Mapped[int] = mapped_column(Integer, default=0)
    error: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class CompanyNewsRecord(Base):
    __tablename__ = "company_news"
    __table_args__ = (
        UniqueConstraint("provider", "url", name="uq_company_news_provider_url"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    security_id: Mapped[int] = mapped_column(
        ForeignKey("sec_securities.id", ondelete="CASCADE"), index=True
    )
    provider: Mapped[str] = mapped_column(String(40), index=True)
    title: Mapped[str] = mapped_column(Text)
    url: Mapped[str] = mapped_column(Text)
    source_domain: Mapped[str | None] = mapped_column(String(255), nullable=True)
    published_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    image_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    language: Mapped[str | None] = mapped_column(String(40), nullable=True)
    source_country: Mapped[str | None] = mapped_column(String(80), nullable=True)
    retrieved_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
