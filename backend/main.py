"""
FastAPI backend for the Artisan Journal RAG system.
Runs on http://localhost:8000 with CORS for the Next.js frontend at localhost:1881.
"""

import asyncio
import hashlib
import json
import os
import re
import secrets
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import JSONResponse, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from starlette.middleware.base import BaseHTTPMiddleware

# ── Upload validation constants ──
_ALLOWED_IMAGE_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/heic",
    "image/heif",
}
_MAX_UPLOAD_BYTES = 20 * 1024 * 1024   # 20 MB
_HEIF_BRANDS = {b"heic", b"heix", b"hevc", b"hevx", b"mif1", b"msf1"}


def _detect_image_extension(contents: bytes) -> str | None:
    if contents.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if contents.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if len(contents) >= 12 and contents.startswith(b"RIFF") and contents[8:12] == b"WEBP":
        return "webp"
    # HEIC / HEIF files are ISO-BMFF; "ftyp" appears at bytes 4-8 and brand at 8-12
    if len(contents) >= 12 and contents[4:8] == b"ftyp" and contents[8:12] in _HEIF_BRANDS:
        return "heic"
    return None

load_dotenv()

from database import (  # noqa: E402
    ConversationState,
    Consumer,
    DemoIdentity,
    JournalEntry,
    Product,
    Producer,
    get_session,
    init_db,
    make_producer_id,
)
from rag_engine import (  # noqa: E402
    add_journal_to_chromadb,
    add_producer_context,
    analyze_emotions,
    generate_story,
    seed_database,
    summarize_entries_for_email,
)


# ── Pydantic models ──

class StoryRequest(BaseModel):
    note: str
    artisan_id: str = "demo"
    product_name: str = ""
    day: int | None = None
    challenge: str = ""
    challenge_impact: str = ""


class StoryResponse(BaseModel):
    story: str
    emotions: list[str] = []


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
    # Ensure demo producer exists in SQLite
    session = get_session()
    try:
        demo = session.query(Producer).filter_by(id="demo").first()
        if not demo:
            session.add(Producer(
                id="demo",
                name="Demo Üretici",
                email="demo@lumina.app",
                phone="",
                city="İstanbul",
                bio="Demo üretici profili.",
            ))
            session.commit()
            print("[startup] Demo producer created in SQLite")
    finally:
        session.close()
    yield


# ── Security headers middleware ──

class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response: Response = await call_next(request)
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
        return response


# ── Rate Limiter ──

limiter = Limiter(key_func=get_remote_address)

# ── App ──

app = FastAPI(
    title="Lumina — Artisan Journal RAG",
    version="2.0.0",
    lifespan=lifespan,
)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SecurityHeadersMiddleware)

_CORS_ORIGINS = [
    "http://localhost:1881",
    "http://127.0.0.1:1881",
    "https://lumina-umber-xi.vercel.app",
]
# Allow ngrok tunnels in dev (TWILIO_SKIP_VALIDATION=true implies dev mode)
if os.getenv("TWILIO_SKIP_VALIDATION", "false").lower() == "true":
    _CORS_ORIGINS.append("https://*.ngrok-free.app")
    _CORS_ORIGINS.append("https://*.ngrok.io")

app.add_middleware(
    CORSMiddleware,
    allow_origins=_CORS_ORIGINS,
    allow_origin_regex=r"https://.*\.ngrok(-free)?\.app" if os.getenv("TWILIO_SKIP_VALIDATION", "false").lower() == "true" else None,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Mount WhatsApp router
from whatsapp_handler import router as whatsapp_router  # noqa: E402
app.include_router(whatsapp_router)


# ── Demo Chat (WhatsApp simulator) ──

_PIN_RE = re.compile(r"^\d{4}$")
_DEMO_NAME_ALLOWED_RE = re.compile(r"^[A-Za-z0-9ÇĞİÖŞÜçğıöşü _.-]{2,20}$")
_DEMO_NAME_TRANSLATION = str.maketrans("çğıöşüÇĞİÖŞÜ", "cgiosuCGIOSU")


def _normalize_demo_name(raw_name: str) -> str:
    # Collapse spaces and trim; keep original Turkish chars for display.
    cleaned = re.sub(r"\s+", " ", raw_name or "").strip()
    if not _DEMO_NAME_ALLOWED_RE.fullmatch(cleaned):
        raise HTTPException(
            status_code=400,
            detail="İsim 2-20 karakter olmalı; harf, sayı, boşluk, . _ - kullanabilirsin.",
        )
    return cleaned


def _demo_name_key(display_name: str) -> str:
    # Name key is Turkish-insensitive for uniqueness checks (Yiğit = yigit).
    lowered = display_name.translate(_DEMO_NAME_TRANSLATION).lower()
    lowered = re.sub(r"[^a-z0-9]+", "", lowered)
    return lowered


def _hash_demo_pin(name_key: str, pin: str) -> str:
    salt = os.getenv("DEMO_PIN_SALT", "lumina-demo-pin-v1")
    payload = f"{salt}:{name_key}:{pin}".encode("utf-8")
    return hashlib.sha256(payload).hexdigest()


def _build_demo_session_phone(producer_id: str) -> str:
    return f"demo_session:{producer_id}"


def _demo_welcome(name: str = "") -> str:
    greeting = f"Merhaba {name}! " if name else "Merhaba! "
    return (
        f"{greeting}Ben Lumina AI, senin dijital asistanın.\n\n"
        "Sana nasıl yardımcı olabilirim?\n\n"
        "1. *\"Yeni siparişim var mı?\"* -> sipariş kontrol\n"
        "2. *\"Yeni ürün\"* -> yeni ürün paylaşmaya başla\n"
        "3. *\"Destek\"* -> bize ulaş"
    )


def _build_demo_resume_message(name: str, state: str, product_name: str, day: int) -> str:
    if state == "awaiting_product_name":
        return (
            f"Tekrar hoş geldin {name}.\n\n"
            "En son *yeni ürün* akışındaydık. "
            "Devam etmek için ürün adını yaz."
        )
    if state == "diary_active":
        product = product_name or "ürünün"
        next_day = max(day, 0) + 1
        return (
            f"Tekrar hoş geldin {name}.\n\n"
            f"*{product}* için kaldığımız yerden devam ediyoruz.\n"
            f"Gün {next_day} kaydına hazırım. Fotoğrafını ve notunu gönder."
        )
    if state == "awaiting_story_confirmation":
        return (
            f"Tekrar hoş geldin {name}.\n\n"
            "Önceki hikaye taslağı onay bekliyor.\n"
            "Lütfen *Evet* veya *Hayır* yazarak devam et."
        )
    return _demo_welcome(name)


class DemoAuthRequest(BaseModel):
    name: str
    pin: str = ""


class DemoStartRequest(BaseModel):
    producer_id: str


class DemoChatRequest(BaseModel):
    producer_id: str
    message: str


@app.post("/demo/auth")
@limiter.limit("20/minute")
async def demo_auth(request: Request, body: DemoAuthRequest):
    display_name = _normalize_demo_name(body.name)
    name_key = _demo_name_key(display_name)
    if not name_key:
        raise HTTPException(status_code=400, detail="Geçerli bir isim gir.")

    pin = (body.pin or "").strip()

    session = get_session()
    try:
        identity = session.query(DemoIdentity).filter_by(name_key=name_key).first()

        if identity:
            producer = session.query(Producer).filter_by(id=identity.producer_id).first()
            if not producer:
                raise HTTPException(status_code=500, detail="Demo hesabı bozuk. Lütfen farklı isim dene.")

            if not pin:
                raise HTTPException(
                    status_code=409,
                    detail=f"{producer.name} ismi alındı, isterseniz başka bir isim alın ya da pin kodunuzu girin.",
                )

            if not _PIN_RE.fullmatch(pin):
                raise HTTPException(status_code=400, detail="PIN 4 haneli sayı olmalı.")

            if identity.pin_hash != _hash_demo_pin(identity.name_key, pin):
                raise HTTPException(
                    status_code=401,
                    detail=f"{producer.name} ismi alındı, pin kodu hatalı. Başka isim alabilir veya doğru pin girebilirsin.",
                )

            return {
                "status": "login",
                "producer_id": producer.id,
                "name": producer.name,
            }

        if not _PIN_RE.fullmatch(pin):
            raise HTTPException(status_code=400, detail="Yeni kayıt için 4 haneli bir PIN belirle.")

        base_id = f"demo_{make_producer_id(display_name)}"
        producer_id = base_id
        while session.query(Producer).filter_by(id=producer_id).first():
            producer_id = f"{base_id}_{secrets.token_hex(2)}"

        producer = Producer(
            id=producer_id,
            name=display_name,
            city="Demo",
            bio="Producer demo kullanıcısı",
        )
        session.add(producer)
        session.flush()

        session.add(DemoIdentity(
            name_key=name_key,
            display_name=display_name,
            producer_id=producer_id,
            pin_hash=_hash_demo_pin(name_key, pin),
        ))
        session.commit()

        return {
            "status": "created",
            "producer_id": producer_id,
            "name": display_name,
        }
    finally:
        session.close()


@app.post("/demo/chat/start")
async def demo_chat_start(body: DemoStartRequest):
    """Return a welcome/resume message for a specific demo producer session."""
    session = get_session()
    try:
        identity = session.query(DemoIdentity).filter_by(producer_id=body.producer_id).first()
        producer = session.query(Producer).filter_by(id=body.producer_id).first()
        if not identity or not producer:
            raise HTTPException(status_code=404, detail="Demo kullanıcı bulunamadı")
    finally:
        session.close()

    from whatsapp_state import get_or_create_state  # noqa: E402
    session_phone = _build_demo_session_phone(body.producer_id)
    conv = get_or_create_state(session_phone, body.producer_id)

    reply = _build_demo_resume_message(
        name=producer.name,
        state=conv.state,
        product_name=conv.current_product_name or "",
        day=conv.current_day or 0,
    )

    return {
        "reply": reply,
        "producer_id": producer.id,
        "producer_name": producer.name,
        "state": conv.state,
    }


@app.post("/demo/chat")
@limiter.limit("30/minute")
async def demo_chat(request: Request, req: DemoChatRequest):
    """
    Handle a message in the demo WhatsApp simulator for a specific producer.
    """
    from whatsapp_state import handle_message_for_producer  # noqa: E402
    session = get_session()
    try:
        identity = session.query(DemoIdentity).filter_by(producer_id=req.producer_id).first()
        if not identity:
            raise HTTPException(status_code=404, detail="Demo kullanıcı bulunamadı")
    finally:
        session.close()

    session_phone = _build_demo_session_phone(req.producer_id)

    replies = await handle_message_for_producer(
        producer_id=req.producer_id,
        session_phone=session_phone,
        body_text=req.message,
    )
    return {"reply": "\n\n".join(replies)}


@app.post("/demo/chat/photo")
@limiter.limit("10/minute")
async def demo_chat_photo(
    request: Request,
    producer_id: str = Form(...),
    text: str = Form(""),
    file: UploadFile = File(...),
):
    """
    Handle a photo upload in the demo WhatsApp simulator.
    Saves the file locally and processes it like a WhatsApp media message.
    """
    import time
    from whatsapp_state import handle_message_for_producer_with_media  # noqa: E402
    session = get_session()
    try:
        identity = session.query(DemoIdentity).filter_by(producer_id=producer_id).first()
        if not identity:
            raise HTTPException(status_code=404, detail="Demo kullanıcı bulunamadı")
    finally:
        session.close()

    # Validate content-type header (first line of defence)
    if file.content_type not in _ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=415,
            detail="Unsupported file type. Only JPEG, PNG, WebP, HEIC, and HEIF are allowed.",
        )

    # Read with size cap — reject anything over 20 MB
    contents = await file.read(_MAX_UPLOAD_BYTES + 1)
    if len(contents) > _MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="File too large. Maximum size is 20 MB.")

    # Validate file signature (content-type can be spoofed)
    ext = _detect_image_extension(contents)
    if not ext:
        raise HTTPException(status_code=415, detail="File content does not match an allowed image format.")

    safe_producer_id = re.sub(r"[^a-zA-Z0-9_-]", "", producer_id)
    upload_dir = os.path.join("uploads", "demo", safe_producer_id)
    os.makedirs(upload_dir, exist_ok=True)
    filename = f"demo_{int(time.time())}.{ext}"
    file_path = os.path.join(upload_dir, filename)

    with open(file_path, "wb") as f:
        f.write(contents)

    replies = await handle_message_for_producer_with_media(
        producer_id=producer_id,
        session_phone=_build_demo_session_phone(producer_id),
        body_text=text or "",
        local_photo_path=file_path,
        media_content_type=file.content_type or "image/jpeg",
    )
    return {"reply": "\n\n".join(replies), "photo_path": file_path}


@app.get("/demo/email-preview")
@limiter.limit("10/minute")
async def demo_email_preview(request: Request, producer_id: str):
    """Build a live email preview payload from the producer's real demo journal."""
    session = get_session()
    try:
        identity = session.query(DemoIdentity).filter_by(producer_id=producer_id).first()
        producer = session.query(Producer).filter_by(id=producer_id).first()
        if not identity or not producer:
            raise HTTPException(status_code=404, detail="Demo üretici bulunamadı")

        # Prefer the current demo session product, then latest WhatsApp journal product.
        conv = session.query(ConversationState).filter_by(
            phone_e164=_build_demo_session_phone(producer.id)
        ).first()
        selected_product_name = (conv.current_product_name if conv and conv.current_product_name else "").strip()

        if not selected_product_name:
            latest_entry = (
                session.query(JournalEntry)
                .filter_by(producer_id=producer.id, source="whatsapp")
                .order_by(JournalEntry.id.desc())
                .first()
            )
            if latest_entry and latest_entry.product_name:
                selected_product_name = latest_entry.product_name

        if not selected_product_name:
            latest_product = (
                session.query(Product)
                .filter_by(producer_id=producer.id)
                .order_by(Product.created_at.desc())
                .first()
            )
            if latest_product and latest_product.name:
                selected_product_name = latest_product.name

        if not selected_product_name:
            raise HTTPException(status_code=404, detail="Henüz bir demo ürün yok")

        entries = (
            session.query(JournalEntry)
            .filter_by(producer_id=producer.id, product_name=selected_product_name, source="whatsapp")
            .order_by(JournalEntry.day, JournalEntry.id)
            .all()
        )
        if not entries:
            raise HTTPException(status_code=404, detail="Henüz onaylanmış günlük girdisi yok")

        raw_notes = [e.raw_note for e in entries if e.raw_note]
        stories = [e.generated_story for e in entries if e.generated_story]
    finally:
        session.close()

    summary = await summarize_entries_for_email(
        product_name=selected_product_name,
        producer_name=producer.name,
        raw_notes=raw_notes,
        stories=stories,
    )
    if not summary:
        summary = stories[-1] if stories else (raw_notes[-1] if raw_notes else "")

    excerpt_text = stories[0] if stories else summary
    if len(excerpt_text) > 260:
        excerpt_text = excerpt_text[:257].rstrip() + "..."

    emotion_counts: dict[str, int] = {}
    for entry in entries:
        try:
            tags = json.loads(entry.emotions) if entry.emotions else []
        except Exception:
            tags = []
        for tag in tags:
            emotion_counts[tag] = emotion_counts.get(tag, 0) + 1

    emotions = sorted(emotion_counts, key=lambda k: emotion_counts[k], reverse=True)[:3]
    if not emotions and summary:
        emotions = await analyze_emotions(summary)

    return {
        "productName": selected_product_name,
        "producerName": producer.name,
        "summary": summary,
        "excerpt": excerpt_text,
        "emotions": emotions[:3],
        "firstDay": entries[0].day or 1,
    }


# ── Health ──

@app.get("/health")
async def health():
    return {"status": "ok"}


# ── Onboarding: Producer ──

@app.post("/onboarding/producer")
@limiter.limit("5/minute")
async def onboard_producer(request: Request, data: ProducerOnboarding):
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

    # Normalize phone and save, then send WhatsApp welcome message
    if data.phone:
        from whatsapp_utils import normalize_phone_to_e164, send_welcome_template
        phone_e164 = normalize_phone_to_e164(data.phone)
        session = get_session()
        try:
            p = session.query(Producer).filter_by(id=producer_id).first()
            if p:
                p.phone_e164 = phone_e164
                session.commit()
        finally:
            session.close()
        # Fire and forget — don't block the HTTP response
        asyncio.create_task(send_welcome_template(phone_e164, data.name))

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
@limiter.limit("10/minute")
async def generate_story_endpoint(request: Request, body: StoryRequest):
    if not body.note.strip():
        raise HTTPException(status_code=400, detail="Note cannot be empty")

    if not os.getenv("OPENAI_API_KEY"):
        raise HTTPException(status_code=503, detail="AI service unavailable")

    story = await generate_story(
        note=body.note,
        artisan_id=body.artisan_id,
        product_name=body.product_name,
    )

    # Analyze emotions from the generated story
    emotions = await analyze_emotions(story)

    # Persist to SQLite
    session = get_session()
    try:
        entry = JournalEntry(
            producer_id=body.artisan_id,
            product_name=body.product_name,
            day=body.day,
            raw_note=body.note,
            generated_story=story,
            emotions=json.dumps(emotions, ensure_ascii=False),
            challenge=body.challenge,
            challenge_impact=body.challenge_impact,
        )
        session.add(entry)
        session.commit()
        entry_id = entry.id
    finally:
        session.close()

    # Feed back to ChromaDB
    await add_journal_to_chromadb(
        body.artisan_id, body.note, story, entry_id,
        challenge=body.challenge, challenge_impact=body.challenge_impact,
    )

    return StoryResponse(story=story, emotions=emotions)


# ── Analyze emotions for an existing journal entry ──

@app.post("/analyze-emotions")
@limiter.limit("15/minute")
async def analyze_emotions_endpoint(request: Request, entry_id: int):
    """Run emotion analysis on an existing journal entry and update it."""
    if not os.getenv("OPENAI_API_KEY"):
        raise HTTPException(status_code=503, detail="AI service unavailable")

    session = get_session()
    try:
        entry = session.query(JournalEntry).filter_by(id=entry_id).first()
        if not entry:
            raise HTTPException(status_code=404, detail="Journal entry not found")

        emotions = await analyze_emotions(entry.generated_story)
        entry.emotions = json.dumps(emotions, ensure_ascii=False)
        session.commit()

        return {"entry_id": entry_id, "emotions": emotions}
    finally:
        session.close()


# ── Buyer Story ──

@app.get("/story/{token}")
async def get_story(token: str):
    """Return product + journal entries for a buyer token."""
    from database import BuyerToken, Product
    session = get_session()
    try:
        bt = session.query(BuyerToken).filter_by(token=token).first()
        if not bt:
            raise HTTPException(status_code=404, detail="Geçersiz veya süresi dolmuş bağlantı.")

        product = session.query(Product).filter_by(id=bt.product_id).first()
        producer = session.query(Producer).filter_by(id=bt.producer_id).first()

        entries = (
            session.query(JournalEntry)
            .filter_by(producer_id=bt.producer_id, product_name=product.name if product else "")
            .order_by(JournalEntry.day)
            .all()
        )

        return {
            "buyer_name": bt.buyer_name,
            "product": {
                "id": product.id if product else None,
                "name": product.name if product else "",
                "completed_at": product.completed_at.isoformat() if product and product.completed_at else None,
            },
            "producer": {
                "id": producer.id if producer else None,
                "name": producer.name if producer else "",
                "city": producer.city if producer else "",
            },
            "entries": [e.to_dict() for e in entries],
        }
    finally:
        session.close()


# ── Seed (dev only) ──

class BugReportRequest(BaseModel):
    description: str
    page: str = ""
    reporter: str = ""


@app.post("/report-bug")
@limiter.limit("5/minute")
async def report_bug(request: Request, body: BugReportRequest):
    """Send a bug report email to the admin."""
    from email_service import send_bug_report_email  # noqa: E402
    if not body.description.strip():
        raise HTTPException(status_code=400, detail="Açıklama boş olamaz")
    await send_bug_report_email(body.description.strip(), body.page, body.reporter)
    return {"ok": True}


@app.post("/seed")
@limiter.limit("2/minute")
async def seed_endpoint(request: Request, key: str = ""):
    """Re-seed ChromaDB. Requires SEED_SECRET env variable."""
    seed_secret = os.getenv("SEED_SECRET", "")
    if not seed_secret or key != seed_secret:
        raise HTTPException(status_code=403, detail="Forbidden")
    count = await seed_database(force=True)
    return {"message": f"Seeded {count} documents", "count": count}
