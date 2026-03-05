"""
FastAPI backend for the Artisan Journal RAG system.
Runs on http://localhost:8000 with CORS for the Next.js frontend at localhost:1881.
"""

import json
import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()

from database import (  # noqa: E402
    Consumer,
    JournalEntry,
    Producer,
    get_session,
    init_db,
    make_producer_id,
)
from rag_engine import (  # noqa: E402
    add_journal_to_chromadb,
    add_producer_context,
    generate_story,
    seed_database,
)


# ── Pydantic models ──

class StoryRequest(BaseModel):
    note: str
    artisan_id: str = "elif_korkmaz"
    product_name: str = ""
    day: int | None = None


class StoryResponse(BaseModel):
    story: str


class ProducerOnboarding(BaseModel):
    name: str
    email: str = ""
    phone: str = ""
    city: str = ""
    expertise: list[str] = []
    experience: str = ""
    learned_from: list[str] = []
    learned_other: str = ""
    q_ilk_goster: str = ""
    q_satmak_zor: str = ""
    q_hazir_anla: str = ""
    q_yillarca_sakla: str = ""
    q_kimin_icin: str = ""
    q_baslatan_an: str = ""
    q_uretmeyen_gun: str = ""
    q_eller_bilir: str = ""
    bio: str = ""


class ConsumerOnboarding(BaseModel):
    interests: list[str] = []
    gift_priority: list[str] = []
    what_influences: list[str] = []
    style_pref: str = ""
    buy_for: list[str] = []


# ── Lifespan ──

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    print("[startup] SQLite database initialized")
    count = await seed_database()
    print(f"[startup] ChromaDB seeded with {count} documents")
    yield


# ── App ──

app = FastAPI(
    title="Made For You — Artisan Journal RAG",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:1881",
        "http://127.0.0.1:1881",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Health ──

@app.get("/health")
async def health():
    return {"status": "ok"}


# ── Onboarding: Producer ──

@app.post("/onboarding/producer")
async def onboard_producer(data: ProducerOnboarding):
    if not data.name.strip():
        raise HTTPException(status_code=400, detail="Name is required")

    producer_id = make_producer_id(data.name)

    session = get_session()
    try:
        existing = session.query(Producer).filter_by(id=producer_id).first()
        if existing:
            raise HTTPException(status_code=409, detail=f"Producer '{producer_id}' already exists")

        producer = Producer(
            id=producer_id,
            name=data.name,
            email=data.email,
            phone=data.phone,
            city=data.city,
            expertise=json.dumps(data.expertise, ensure_ascii=False),
            experience=data.experience,
            learned_from=json.dumps(data.learned_from, ensure_ascii=False),
            learned_other=data.learned_other,
            q_ilk_goster=data.q_ilk_goster,
            q_satmak_zor=data.q_satmak_zor,
            q_hazir_anla=data.q_hazir_anla,
            q_yillarca_sakla=data.q_yillarca_sakla,
            q_kimin_icin=data.q_kimin_icin,
            q_baslatan_an=data.q_baslatan_an,
            q_uretmeyen_gun=data.q_uretmeyen_gun,
            q_eller_bilir=data.q_eller_bilir,
            bio=data.bio,
        )
        session.add(producer)
        session.commit()
    finally:
        session.close()

    # Feed personality into ChromaDB
    doc_count = await add_producer_context(producer_id, data.model_dump())
    print(f"[onboarding] Producer '{producer_id}' saved + {doc_count} docs added to ChromaDB")

    return {"id": producer_id, "name": data.name}


# ── Onboarding: Consumer ──

@app.post("/onboarding/consumer")
async def onboard_consumer(data: ConsumerOnboarding):
    session = get_session()
    try:
        consumer = Consumer(
            interests=json.dumps(data.interests, ensure_ascii=False),
            gift_priority=json.dumps(data.gift_priority, ensure_ascii=False),
            what_influences=json.dumps(data.what_influences, ensure_ascii=False),
            style_pref=data.style_pref,
            buy_for=json.dumps(data.buy_for, ensure_ascii=False),
        )
        session.add(consumer)
        session.commit()
        consumer_id = consumer.id
    finally:
        session.close()

    print(f"[onboarding] Consumer '{consumer_id}' saved")
    return {"id": consumer_id}


# ── Producers: List & Detail ──

@app.get("/producers")
async def list_producers():
    session = get_session()
    try:
        producers = session.query(Producer).all()
        return [
            {
                "id": p.id,
                "name": p.name,
                "city": p.city,
                "expertise": json.loads(p.expertise) if p.expertise else [],
            }
            for p in producers
        ]
    finally:
        session.close()


@app.get("/producers/{producer_id}")
async def get_producer(producer_id: str):
    session = get_session()
    try:
        producer = session.query(Producer).filter_by(id=producer_id).first()
        if not producer:
            raise HTTPException(status_code=404, detail="Producer not found")
        return producer.to_dict()
    finally:
        session.close()


# ── Journal entries ──

@app.get("/producers/{producer_id}/journal")
async def get_journal(producer_id: str):
    session = get_session()
    try:
        entries = (
            session.query(JournalEntry)
            .filter_by(producer_id=producer_id)
            .order_by(JournalEntry.day)
            .all()
        )
        return [e.to_dict() for e in entries]
    finally:
        session.close()


# ── Generate Story (with persistence) ──

@app.post("/generate-story", response_model=StoryResponse)
async def generate_story_endpoint(request: StoryRequest):
    if not request.note.strip():
        raise HTTPException(status_code=400, detail="Note cannot be empty")

    if not os.getenv("OPENAI_API_KEY"):
        raise HTTPException(status_code=500, detail="OPENAI_API_KEY not configured")

    story = await generate_story(
        note=request.note,
        artisan_id=request.artisan_id,
        product_name=request.product_name,
    )

    # Persist to SQLite
    session = get_session()
    try:
        entry = JournalEntry(
            producer_id=request.artisan_id,
            product_name=request.product_name,
            day=request.day,
            raw_note=request.note,
            generated_story=story,
        )
        session.add(entry)
        session.commit()
        entry_id = entry.id
    finally:
        session.close()

    # Feed back to ChromaDB
    await add_journal_to_chromadb(request.artisan_id, request.note, story, entry_id)

    return StoryResponse(story=story)


# ── Seed (dev only) ──

@app.post("/seed")
async def seed_endpoint():
    """Re-seed ChromaDB. Development only."""
    count = await seed_database(force=True)
    return {"message": f"Seeded {count} documents", "count": count}
