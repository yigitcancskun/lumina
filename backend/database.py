"""
SQLite database models for persisting onboarding data and journal entries.
Uses SQLAlchemy ORM with synchronous engine (SQLite is local, async not needed).
"""

import json
import secrets
import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    create_engine,
    text,
)
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker


class Base(DeclarativeBase):
    pass


# ── Models ──


class Producer(Base):
    __tablename__ = "producers"

    id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    email = Column(String, default="")
    phone = Column(String, default="")
    phone_e164 = Column(String, default="", index=True)  # normalized +905321234567
    city = Column(String, default="")
    expertise = Column(Text, default="[]")  # JSON array
    experience = Column(String, default="")
    learned_from = Column(Text, default="[]")  # JSON array
    learned_other = Column(String, default="")
    q_ilk_goster = Column(Text, default="")
    q_satmak_zor = Column(Text, default="")
    q_hazir_anla = Column(Text, default="")
    q_yillarca_sakla = Column(Text, default="")
    q_kimin_icin = Column(Text, default="")
    q_baslatan_an = Column(Text, default="")
    q_uretmeyen_gun = Column(Text, default="")
    q_eller_bilir = Column(Text, default="")
    bio = Column(Text, default="")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "phone_e164": self.phone_e164,
            "city": self.city,
            "expertise": json.loads(self.expertise) if self.expertise else [],
            "experience": self.experience,
            "learned_from": json.loads(self.learned_from) if self.learned_from else [],
            "learned_other": self.learned_other,
            "q_ilk_goster": self.q_ilk_goster,
            "q_satmak_zor": self.q_satmak_zor,
            "q_hazir_anla": self.q_hazir_anla,
            "q_yillarca_sakla": self.q_yillarca_sakla,
            "q_kimin_icin": self.q_kimin_icin,
            "q_baslatan_an": self.q_baslatan_an,
            "q_uretmeyen_gun": self.q_uretmeyen_gun,
            "q_eller_bilir": self.q_eller_bilir,
            "bio": self.bio,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Consumer(Base):
    __tablename__ = "consumers"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    interests = Column(Text, default="[]")
    gift_priority = Column(Text, default="[]")
    what_influences = Column(Text, default="[]")
    style_pref = Column(String, default="")
    buy_for = Column(Text, default="[]")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "interests": json.loads(self.interests) if self.interests else [],
            "gift_priority": json.loads(self.gift_priority) if self.gift_priority else [],
            "what_influences": json.loads(self.what_influences) if self.what_influences else [],
            "style_pref": self.style_pref,
            "buy_for": json.loads(self.buy_for) if self.buy_for else [],
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class JournalEntry(Base):
    __tablename__ = "journal_entries"

    id = Column(Integer, primary_key=True, autoincrement=True)
    producer_id = Column(String, ForeignKey("producers.id"))
    product_name = Column(String, default="")
    day = Column(Integer)
    raw_note = Column(Text, nullable=False)
    generated_story = Column(Text, nullable=False)
    emotions = Column(Text, default="[]")  # JSON array of emotion tags
    challenge = Column(Text, default="")  # pain/difficulty note for this entry
    challenge_impact = Column(Text, default="")  # how the challenge affected the artisan
    photo_path = Column(String, default="")  # local file path to photo
    source = Column(String, default="web")  # "web" or "whatsapp"
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "producer_id": self.producer_id,
            "product_name": self.product_name,
            "day": self.day,
            "raw_note": self.raw_note,
            "generated_story": self.generated_story,
            "emotions": json.loads(self.emotions) if self.emotions else [],
            "challenge": self.challenge,
            "challenge_impact": self.challenge_impact,
            "photo_path": self.photo_path,
            "source": self.source,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


# ── New tables for WhatsApp integration ──


class ConversationState(Base):
    __tablename__ = "conversation_states"

    phone_e164 = Column(String, primary_key=True)
    producer_id = Column(String, ForeignKey("producers.id"))
    state = Column(String, default="idle")  # idle | awaiting_product_name | diary_active | awaiting_story_confirmation | awaiting_buyer_email
    current_product_name = Column(String, default="")
    current_day = Column(Integer, default=0)
    pending_entry = Column(Text, default="")  # JSON: pending story awaiting confirmation
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc),
                        onupdate=lambda: datetime.now(timezone.utc))


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, autoincrement=True)
    producer_id = Column(String, ForeignKey("producers.id"))
    name = Column(String, nullable=False)
    status = Column(String, default="in_progress")  # in_progress | completed
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    completed_at = Column(DateTime, nullable=True)


class BuyerToken(Base):
    __tablename__ = "buyer_tokens"

    token = Column(String, primary_key=True, default=lambda: secrets.token_urlsafe(16))
    product_id = Column(Integer, ForeignKey("products.id"))
    producer_id = Column(String, ForeignKey("producers.id"))
    buyer_email = Column(String, nullable=False)
    buyer_name = Column(String, default="")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class DemoIdentity(Base):
    __tablename__ = "demo_identities"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name_key = Column(String, unique=True, index=True, nullable=False)
    display_name = Column(String, nullable=False)
    producer_id = Column(String, ForeignKey("producers.id"), unique=True, nullable=False)
    pin_hash = Column(String, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


# ── Engine & Session ──

_engine = create_engine("sqlite:///journal.db", echo=False)
_SessionLocal = sessionmaker(bind=_engine, expire_on_commit=False)


def init_db() -> None:
    """Create all tables if they don't exist, then run migrations."""
    Base.metadata.create_all(_engine)
    _migrate_db()


def _migrate_db() -> None:
    """Add columns that may not exist yet on pre-existing tables. Idempotent."""
    stmts = [
        "ALTER TABLE producers ADD COLUMN phone_e164 TEXT DEFAULT ''",
        "ALTER TABLE journal_entries ADD COLUMN photo_path TEXT DEFAULT ''",
        "ALTER TABLE journal_entries ADD COLUMN source TEXT DEFAULT 'web'",
        "ALTER TABLE conversation_states ADD COLUMN pending_entry TEXT DEFAULT ''",
    ]
    with _engine.connect() as conn:
        for stmt in stmts:
            try:
                conn.execute(text(stmt))
                conn.commit()
            except Exception:
                conn.rollback()  # column already exists


def get_session() -> Session:
    """Return a new database session."""
    return _SessionLocal()


def make_producer_id(name: str) -> str:
    """Generate a slug-style ID from a name. e.g. 'Elif Korkmaz' -> 'elif_korkmaz'."""
    slug = name.strip().lower().replace(" ", "_")
    # Replace Turkish characters
    tr_map = str.maketrans("çğıöşü", "cgiosu")
    slug = slug.translate(tr_map)
    # Remove non-alphanumeric except underscore
    slug = "".join(c for c in slug if c.isalnum() or c == "_")
    return slug or str(uuid.uuid4())[:8]
