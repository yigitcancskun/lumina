"""
SQLite database models for persisting onboarding data and journal entries.
Uses SQLAlchemy ORM with synchronous engine (SQLite is local, async not needed).
"""

import json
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
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "producer_id": self.producer_id,
            "product_name": self.product_name,
            "day": self.day,
            "raw_note": self.raw_note,
            "generated_story": self.generated_story,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


# ── Engine & Session ──

_engine = create_engine("sqlite:///journal.db", echo=False)
_SessionLocal = sessionmaker(bind=_engine)


def init_db() -> None:
    """Create all tables if they don't exist."""
    Base.metadata.create_all(_engine)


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
