"""
WhatsApp conversation state machine.

The flow stays rule-based for product/order/support actions, while diary
generation and empathy replies use the RAG helpers from rag_engine.py.
"""

import json
import os
import re
import time
from datetime import datetime, timezone

from database import ConversationState, JournalEntry, Producer, Product, get_session
from rag_engine import (
    add_journal_to_chromadb,
    analyze_emotions,
    chat_with_producer,
    classify_message,
    generate_story,
)
from whatsapp_utils import download_media

_TEXT_TRANSLATION = str.maketrans(
    {
        "ç": "c",
        "ğ": "g",
        "ı": "i",
        "ö": "o",
        "ş": "s",
        "ü": "u",
    }
)

_WELCOME_MENU = (
    "Merhaba {name}! Ben Lumina, senin dijital asistanın.\n\n"
    "Sana nasıl yardımcı olabilirim?\n\n"
    '1. *"Yeni siparişim var mı?"* -> sipariş kontrol\n'
    '2. *"Yeni ürün"* -> yeni ürün paylaşmaya başla\n'
    '3. *"Destek"* -> bize ulaş'
)

_RETRY_MESSAGE = (
    "Bir sorun oldu, hikayeni şu an oluşturamadım. "
    "Lütfen aynı notu tekrar gönder."
)

_CONFIRM_YES_VALUES = {"evet", "e", "yes", "kaydet", "tamam", "ok"}
_CONFIRM_NO_VALUES = {"hayir", "h", "no", "iptal", "vazgec"}
_APPROVAL_REQUIRED_MESSAGE = (
    "Yeni bir gün kaydı yapmadan önce, önceki günün onayını ver lütfen.\n"
    "*Evet* ya da *Hayır* yaz."
)


def lookup_producer_by_phone(phone_e164: str) -> Producer | None:
    session = get_session()
    try:
        return session.query(Producer).filter_by(phone_e164=phone_e164).first()
    finally:
        session.close()


def get_or_create_state(phone_e164: str, producer_id: str) -> ConversationState:
    session = get_session()
    try:
        state = session.query(ConversationState).filter_by(phone_e164=phone_e164).first()
        if not state:
            state = ConversationState(
                phone_e164=phone_e164,
                producer_id=producer_id,
                state="idle",
                current_product_name="",
                current_day=0,
                pending_entry="",
                updated_at=datetime.now(timezone.utc),
            )
            session.add(state)
            session.commit()
        elif state.producer_id != producer_id:
            state.producer_id = producer_id
            session.commit()
        session.expunge(state)
        return state
    finally:
        session.close()


def update_state(phone_e164: str, **kwargs) -> None:
    session = get_session()
    try:
        state = session.query(ConversationState).filter_by(phone_e164=phone_e164).first()
        if state:
            for key, value in kwargs.items():
                setattr(state, key, value)
            state.updated_at = datetime.now(timezone.utc)
            session.commit()
    finally:
        session.close()


def _get_producer_name(producer: Producer) -> str:
    return producer.name or "Zanaatkâr"


def _normalize_text(value: str) -> str:
    normalized = value.lower().translate(_TEXT_TRANSLATION)
    normalized = re.sub(r"[^a-z0-9\s]", " ", normalized)
    normalized = re.sub(r"\s+", " ", normalized).strip()
    return normalized


def _is_valid_product_name(product_name: str) -> bool:
    name = product_name.strip()
    if len(name) < 2 or len(name) > 80:
        return False

    norm = _normalize_text(name)
    if not norm:
        return False

    invalid_exact = {
        "1", "2", "3", "bir", "iki", "uc", "yeni urun", "siparis", "destek",
        "yeni siparisim var mi", "yeni urun paylas",
    }
    if norm in invalid_exact:
        return False

    # Numeric-only names like "1" or "2026" are not valid product names.
    if re.fullmatch(r"\d+", norm):
        return False

    return True


def _extract_rename_target(body_text: str) -> str | None:
    patterns = [
        r"^\s*ürün adını değiştir\s*[:\-]?\s*(.+)$",
        r"^\s*urun adini degistir\s*[:\-]?\s*(.+)$",
        r"^\s*ürün adı değiştir\s*[:\-]?\s*(.+)$",
        r"^\s*urun adi degistir\s*[:\-]?\s*(.+)$",
        r"^\s*adını değiştir\s*[:\-]?\s*(.+)$",
        r"^\s*adini degistir\s*[:\-]?\s*(.+)$",
    ]
    for pattern in patterns:
        match = re.match(pattern, body_text, flags=re.IGNORECASE)
        if match:
            candidate = match.group(1).strip()
            return candidate or None
    return None


def _ensure_product(producer_id: str, product_name: str) -> None:
    session = get_session()
    try:
        existing = session.query(Product).filter_by(
            producer_id=producer_id,
            name=product_name,
            status="in_progress",
        ).first()
        if not existing:
            session.add(Product(producer_id=producer_id, name=product_name, status="in_progress"))
            session.commit()
    finally:
        session.close()


def _complete_product(producer_id: str, product_name: str) -> None:
    session = get_session()
    try:
        product = session.query(Product).filter_by(
            producer_id=producer_id,
            name=product_name,
            status="in_progress",
        ).first()
        if product:
            product.status = "completed"
            product.completed_at = datetime.now(timezone.utc)
            session.commit()
    finally:
        session.close()


def _rename_active_product(producer_id: str, old_name: str, new_name: str) -> None:
    session = get_session()
    try:
        products = session.query(Product).filter_by(
            producer_id=producer_id,
            name=old_name,
            status="in_progress",
        ).all()
        for product in products:
            product.name = new_name

        entries = session.query(JournalEntry).filter_by(
            producer_id=producer_id,
            product_name=old_name,
            source="whatsapp",
        ).all()
        for entry in entries:
            entry.product_name = new_name

        session.commit()
    finally:
        session.close()


def _is_order_request(body_norm: str, button_payload: str | None) -> bool:
    if button_payload == "siparis_kontrol":
        return True

    return (
        body_norm in {"1", "bir"}
        or body_norm == "yeni siparisim var mi"
        or body_norm in {"siparislerim", "siparisler"}
        or ("siparisim" in body_norm and "var" in body_norm)
        or ("siparis" in body_norm and "var" in body_norm)
        or ("yeni" in body_norm and "siparis" in body_norm)
    )


def _is_new_product_request(body_norm: str, button_payload: str | None) -> bool:
    if button_payload == "yeni_urun":
        return True
    return body_norm in {"2", "iki"} or body_norm == "yeni urun paylas" or ("yeni" in body_norm and "urun" in body_norm)


def _is_support_request(body_norm: str, button_payload: str | None) -> bool:
    return button_payload == "destek_talep" or body_norm == "destek"


def _is_completion_message(body_norm: str) -> bool:
    if "neredeyse" in body_norm:
        return False

    completion_phrases = (
        "urunum tamamlandi",
        "urun tamamlandi",
        "tamamlandi",
        "urunum bitti",
        "urun bitti",
    )
    return any(phrase in body_norm for phrase in completion_phrases)


def _is_greeting_or_entry_request(body_norm: str) -> bool:
    if body_norm in {"selam", "merhaba", "hey", "meraba"}:
        return True
    return "kayit" in body_norm or (body_norm.startswith("yeni") and "urun" not in body_norm)


def _build_story_preview(product_name: str, day: int, story: str, emotions: list[str]) -> str:
    emotion_line = ""
    if emotions:
        emotion_line = f"\n\n_{' · '.join(emotions)}_"

    return (
        f"✨ *Gün {day} - {product_name}*\n\n"
        f"{story}"
        f"{emotion_line}\n\n"
        "---\n"
        "Bu hikayeyi günlüğüne kaydetmemi ister misin?\n"
        "*Evet* ya da *Hayır* yaz."
    )


async def handle_message(
    phone_e164: str,
    body_text: str,
    media_url: str | None,
    media_content_type: str | None,
    button_payload: str | None = None,
) -> list[str]:
    producer = lookup_producer_by_phone(phone_e164)
    if not producer:
        return [
            "Bu numara sistemimizde kayıtlı değil.\n"
            "Lütfen Lumina uygulamasından üretici kaydı oluşturun."
        ]

    conv = get_or_create_state(phone_e164, producer.id)
    body_text = body_text.strip()
    body_norm = _normalize_text(body_text)
    name = _get_producer_name(producer)

    if conv.state == "idle":
        return await _handle_idle(producer, conv, body_norm, name, button_payload)

    if conv.state == "awaiting_product_name":
        return await _handle_awaiting_product_name(producer, conv, body_text, name)

    if conv.state == "diary_active":
        return await _handle_diary_active(
            producer=producer,
            conv=conv,
            body_text=body_text,
            body_norm=body_norm,
            name=name,
            media_url=media_url,
            media_content_type=media_content_type,
        )

    if conv.state == "awaiting_story_confirmation":
        return await _handle_confirmation(producer, conv, body_norm, name)

    update_state(phone_e164, state="idle", current_product_name="", current_day=0, pending_entry="")
    return [_WELCOME_MENU.format(name=name)]


async def handle_message_for_producer(
    producer_id: str,
    session_phone: str,
    body_text: str,
) -> list[str]:
    """Like handle_message but looks up producer by ID (for demo/simulator use)."""
    session = get_session()
    try:
        producer = session.query(Producer).filter_by(id=producer_id).first()
    finally:
        session.close()

    if not producer:
        return ["Demo üreticisi bulunamadı."]

    conv = get_or_create_state(session_phone, producer.id)
    body_text = body_text.strip()
    body_norm = _normalize_text(body_text)
    name = _get_producer_name(producer)

    if conv.state == "idle":
        return await _handle_idle(producer, conv, body_norm, name, None)
    if conv.state == "awaiting_product_name":
        return await _handle_awaiting_product_name(producer, conv, body_text, name)
    if conv.state == "diary_active":
        return await _handle_diary_active(
            producer=producer,
            conv=conv,
            body_text=body_text,
            body_norm=body_norm,
            name=name,
            media_url=None,
            media_content_type=None,
        )
    if conv.state == "awaiting_story_confirmation":
        if body_norm not in _CONFIRM_YES_VALUES and body_norm not in _CONFIRM_NO_VALUES:
            return [_APPROVAL_REQUIRED_MESSAGE]
        return await _handle_confirmation(producer, conv, body_norm, name)

    update_state(session_phone, state="idle", current_product_name="", current_day=0, pending_entry="")
    return [_WELCOME_MENU.format(name=name)]


async def handle_message_for_producer_with_media(
    producer_id: str,
    session_phone: str,
    body_text: str,
    local_photo_path: str,
    media_content_type: str,
) -> list[str]:
    """Like handle_message_for_producer but with a locally saved photo (for demo use)."""
    session = get_session()
    try:
        producer = session.query(Producer).filter_by(id=producer_id).first()
    finally:
        session.close()

    if not producer:
        return ["Demo üreticisi bulunamadı."]

    conv = get_or_create_state(session_phone, producer.id)
    body_text = body_text.strip()
    body_norm = _normalize_text(body_text)
    name = _get_producer_name(producer)

    if conv.state == "idle":
        return await _handle_idle(producer, conv, body_norm, name, None)
    if conv.state == "awaiting_product_name":
        return await _handle_awaiting_product_name(producer, conv, body_text or "fotoğraf", name)
    if conv.state == "diary_active":
        # Pass photo path as a local file:// URL so _handle_diary_active receives it
        # We override photo_path saving here by calling the core logic with pre-saved path
        return await _handle_diary_active_with_local_photo(
            producer=producer,
            conv=conv,
            body_text=body_text,
            body_norm=body_norm,
            name=name,
            local_photo_path=local_photo_path,
            media_content_type=media_content_type,
        )
    if conv.state == "awaiting_story_confirmation":
        return [_APPROVAL_REQUIRED_MESSAGE]

    update_state(session_phone, state="idle", current_product_name="", current_day=0, pending_entry="")
    return [_WELCOME_MENU.format(name=name)]


async def _handle_diary_active_with_local_photo(
    producer,
    conv,
    body_text: str,
    body_norm: str,
    name: str,
    local_photo_path: str,
    media_content_type: str,
) -> list[str]:
    """Variant of _handle_diary_active for demo use where photo is already saved locally."""
    current_product_name = conv.current_product_name.strip()
    if not current_product_name:
        update_state(
            conv.phone_e164,
            state="awaiting_product_name",
            current_product_name="",
            current_day=0,
            pending_entry="",
        )
        return ["Önce ürün adını yaz, sonra günlüğe devam edelim."]

    rename_target = _extract_rename_target(body_text)
    if rename_target is not None:
        if not _is_valid_product_name(rename_target):
            return ["Geçerli bir ürün adı yaz lütfen. Örnek: *Mor Menekşe Enerjisi*"]
        if rename_target == current_product_name:
            return [f"Ürün adı zaten *{current_product_name}*."]
        _rename_active_product(producer.id, current_product_name, rename_target)
        update_state(conv.phone_e164, current_product_name=rename_target)
        return [
            f"Tamam {name}, ürün adını *{rename_target}* olarak güncelledim.\n"
            "Günlüğe bu adla devam edebilirsin."
        ]

    if _is_completion_message(body_norm):
        _complete_product(producer.id, current_product_name)
        update_state(
            conv.phone_e164,
            state="idle",
            current_product_name="",
            current_day=0,
            pending_entry="",
        )
        return [
            f"Tebrikler {name}! {current_product_name} için üretim hikayesi tamamlandı.\n\n"
            'Yeni bir ürün paylaşmak istersen *"Yeni ürün"* yaz.'
        ]

    new_day = conv.current_day + 1
    entry_note = body_text.strip() or "(fotoğraf gönderildi)"

    try:
        story = await generate_story(
            note=entry_note,
            artisan_id=producer.id,
            product_name=current_product_name,
        )
        emotions = await analyze_emotions(story)
    except Exception as exc:
        print(f"[whatsapp-demo] RAG generation failed: {exc}", flush=True)
        return [_RETRY_MESSAGE]

    pending = json.dumps(
        {
            "raw_note": entry_note,
            "story": story,
            "emotions": emotions,
            "photo_path": local_photo_path,
            "day": new_day,
            "product_name": current_product_name,
        },
        ensure_ascii=False,
    )
    update_state(
        conv.phone_e164,
        state="awaiting_story_confirmation",
        pending_entry=pending,
    )

    return [_build_story_preview(current_product_name, new_day, story, emotions)]


async def _handle_idle(
    producer: Producer,
    conv: ConversationState,
    body_norm: str,
    name: str,
    button_payload: str | None,
) -> list[str]:
    if _is_order_request(body_norm, button_payload):
        product_name = "Mor Menekşe Enerjisi"
        _ensure_product(producer.id, product_name)
        update_state(
            conv.phone_e164,
            state="diary_active",
            current_product_name=product_name,
            current_day=0,
            pending_entry="",
        )
        return [
            f"Harika haber {name}!\n\n"
            f"*{product_name}* için yeni bir sipariş geldi.\n\n"
            "Hadi üretim günlüğünü başlatalım. İlk fotoğrafını ve kısa bir açıklama gönder, "
            "ben de senin notlarını hikayeye dönüştüreyim."
        ]

    if _is_new_product_request(body_norm, button_payload):
        update_state(
            conv.phone_e164,
            state="awaiting_product_name",
            current_product_name="",
            current_day=0,
            pending_entry="",
        )
        return [f"Harika {name}! Yeni ürününün adı ne?"]

    if _is_support_request(body_norm, button_payload):
        return [f"{name}, destek talebini aldım. En kısa sürede sana dönüş yapacağız."]

    return [_WELCOME_MENU.format(name=name)]


async def _handle_awaiting_product_name(
    producer: Producer,
    conv: ConversationState,
    body_text: str,
    name: str,
) -> list[str]:
    product_name = body_text.strip()
    if not _is_valid_product_name(product_name):
        return [
            f"{name}, ürün adı zorunlu. Lütfen menü numarası değil, gerçek ürün adını yaz.\n"
            "Örnek: *Mor Menekşe Enerjisi*"
        ]

    _ensure_product(producer.id, product_name)
    update_state(
        conv.phone_e164,
        state="diary_active",
        current_product_name=product_name,
        current_day=0,
        pending_entry="",
    )
    return [
        f"Süper {name}! *{product_name}* için günlüğü başlattım.\n\n"
        "İlk kayıt için fotoğrafını ve kısa notunu gönder."
    ]


async def _handle_diary_active(
    producer: Producer,
    conv: ConversationState,
    body_text: str,
    body_norm: str,
    name: str,
    media_url: str | None,
    media_content_type: str | None,
) -> list[str]:
    current_product_name = conv.current_product_name.strip()
    if not current_product_name:
        update_state(
            conv.phone_e164,
            state="awaiting_product_name",
            current_product_name="",
            current_day=0,
            pending_entry="",
        )
        return ["Önce ürün adını yaz, sonra günlüğe devam edelim."]

    rename_target = _extract_rename_target(body_text)
    if rename_target is not None:
        if not _is_valid_product_name(rename_target):
            return ["Geçerli bir ürün adı yaz lütfen. Örnek: *Mor Menekşe Enerjisi*"]
        if rename_target == current_product_name:
            return [f"Ürün adı zaten *{current_product_name}*."]
        _rename_active_product(producer.id, current_product_name, rename_target)
        update_state(conv.phone_e164, current_product_name=rename_target)
        return [
            f"Tamam {name}, ürün adını *{rename_target}* olarak güncelledim.\n"
            "Günlüğe bu adla devam edebilirsin."
        ]

    if media_url and (not media_content_type or not media_content_type.startswith("image/")):
        return ["Şimdilik sadece metin ve fotoğraf ile kayıt alabiliyorum. Lütfen kısa bir not veya fotoğraf gönder."]

    if _is_completion_message(body_norm):
        _complete_product(producer.id, current_product_name)
        update_state(
            conv.phone_e164,
            state="idle",
            current_product_name="",
            current_day=0,
            pending_entry="",
        )
        return [
            f"Tebrikler {name}!\n\n"
            f"*{current_product_name}* için üretim hikayesi tamamlandı.\n\n"
            'Yeni bir ürün paylaşmak istersen *"Yeni ürün"* yaz.'
        ]

    if _is_greeting_or_entry_request(body_norm) and not media_url:
        next_day = conv.current_day + 1
        return [
            f"Hoş geldin {name}!\n\n"
            f"*{current_product_name}* için Gün {next_day} kaydına hazırım.\n"
            "Fotoğrafını ve kısa notunu gönder, ben hikayeni yazayım."
        ]

    raw_note = body_text.strip()
    if not raw_note and not media_url:
        return [f"{name}, bugün ne yaptığını yaz veya bir fotoğraf gönder."]

    new_day = conv.current_day + 1
    photo_path = ""
    has_photo = bool(media_url and media_content_type and media_content_type.startswith("image/"))

    if has_photo:
        try:
            ext = "png" if "png" in media_content_type else "jpg"
            photo_path = os.path.join("uploads", producer.id, f"{new_day}_{int(time.time())}.{ext}")
            os.makedirs(os.path.dirname(photo_path), exist_ok=True)
            await download_media(media_url, photo_path)
        except Exception as exc:
            print(f"[whatsapp] Photo download failed: {exc}", flush=True)
            photo_path = ""

    entry_note = raw_note or "(fotoğraf gönderildi)"

    try:
        entry_kind = "diary" if has_photo else await classify_message(entry_note)
        if entry_kind == "empathy":
            try:
                expertise_str = ", ".join(json.loads(producer.expertise)) if producer.expertise else ""
            except Exception:
                expertise_str = producer.expertise or ""
            situation = f"Şu an '{current_product_name}' ürünü üzerinde çalışıyor, gün {conv.current_day}."
            response = await chat_with_producer(
                message=entry_note,
                producer_name=name,
                producer_id=producer.id,
                producer_city=producer.city or "",
                producer_expertise=expertise_str,
                situation_context=situation,
            )
            return [response]

        story = await generate_story(
            note=entry_note,
            artisan_id=producer.id,
            product_name=current_product_name,
        )
        emotions = await analyze_emotions(story)
    except Exception as exc:
        print(f"[whatsapp] RAG generation failed: {exc}", flush=True)
        return [_RETRY_MESSAGE]

    pending = json.dumps(
        {
            "raw_note": entry_note,
            "story": story,
            "emotions": emotions,
            "photo_path": photo_path,
            "day": new_day,
            "product_name": current_product_name,
        },
        ensure_ascii=False,
    )
    update_state(
        conv.phone_e164,
        state="awaiting_story_confirmation",
        pending_entry=pending,
    )

    return [_build_story_preview(current_product_name, new_day, story, emotions)]


async def _handle_confirmation(
    producer: Producer,
    conv: ConversationState,
    body_norm: str,
    name: str,
) -> list[str]:
    if body_norm in _CONFIRM_YES_VALUES:
        if not conv.pending_entry:
            update_state(conv.phone_e164, state="diary_active", pending_entry="")
            return [f"{name}, bir sorun oluştu. Notunu tekrar gönderir misin?"]

        try:
            pending = json.loads(conv.pending_entry)
        except Exception:
            update_state(conv.phone_e164, state="diary_active", pending_entry="")
            return [f"{name}, bir sorun oluştu. Notunu tekrar gönderir misin?"]

        new_day = int(pending["day"])
        product_name = pending.get("product_name") or conv.current_product_name

        session = get_session()
        try:
            entry = JournalEntry(
                producer_id=producer.id,
                product_name=product_name,
                day=new_day,
                raw_note=pending["raw_note"],
                generated_story=pending["story"],
                emotions=json.dumps(pending.get("emotions", []), ensure_ascii=False),
                photo_path=pending.get("photo_path", ""),
                source="whatsapp",
            )
            session.add(entry)
            session.commit()
            entry_id = entry.id
        finally:
            session.close()

        update_state(
            conv.phone_e164,
            state="diary_active",
            current_product_name=product_name,
            current_day=new_day,
            pending_entry="",
        )

        try:
            await add_journal_to_chromadb(
                producer.id,
                pending["raw_note"],
                pending["story"],
                entry_id,
            )
        except Exception as exc:
            print(f"[whatsapp] Chroma feedback failed: {exc}", flush=True)

        return [
            f"Tamam {name}, Gün {new_day} günlüğüne kaydedildi.\n\n"
            "Bir sonraki kaydın için fotoğraf ve açıklama gönderebilirsin.\n"
            'Ürünün tamamlandığında *"Ürünüm tamamlandı"* yaz.'
        ]

    if body_norm in _CONFIRM_NO_VALUES:
        if not conv.pending_entry:
            update_state(conv.phone_e164, state="diary_active", pending_entry="")
            return [f"{name}, bir sorun oluştu. Notunu tekrar gönderir misin?"]

        try:
            pending = json.loads(conv.pending_entry)
        except Exception:
            update_state(conv.phone_e164, state="diary_active", pending_entry="")
            return [f"{name}, bir sorun oluştu. Notunu tekrar gönderir misin?"]

        day_num = int(pending["day"])
        product_name = pending.get("product_name") or conv.current_product_name
        try:
            alt_story = await generate_story(
                note=pending["raw_note"],
                artisan_id=producer.id,
                product_name=product_name,
                temperature=1.05,
                variation_hint="Önceki versiyondan belirgin biçimde farklı bir anlatım dene.",
            )
            alt_emotions = await analyze_emotions(alt_story)
        except Exception as exc:
            print(f"[whatsapp] Regeneration failed after 'hayir': {exc}", flush=True)
            return [_RETRY_MESSAGE]

        refreshed_pending = json.dumps(
            {
                "raw_note": pending["raw_note"],
                "story": alt_story,
                "emotions": alt_emotions,
                "photo_path": pending.get("photo_path", ""),
                "day": day_num,
                "product_name": product_name,
            },
            ensure_ascii=False,
        )
        update_state(conv.phone_e164, state="awaiting_story_confirmation", pending_entry=refreshed_pending)
        return [_build_story_preview(product_name, day_num, alt_story, alt_emotions)]

    return [_APPROVAL_REQUIRED_MESSAGE]
