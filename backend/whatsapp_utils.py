"""
WhatsApp utility functions: phone normalization, Twilio messaging,
media download, and voice transcription (OpenAI Whisper).
"""

import asyncio
import os
import re
import httpx
from twilio.rest import Client as TwilioClient

_twilio_client: TwilioClient | None = None


def get_twilio_client() -> TwilioClient:
    """Lazy singleton for Twilio client."""
    global _twilio_client
    if _twilio_client is None:
        _twilio_client = TwilioClient(
            os.getenv("TWILIO_ACCOUNT_SID"),
            os.getenv("TWILIO_AUTH_TOKEN"),
        )
    return _twilio_client


# ── Phone normalization ──


def normalize_phone_to_e164(raw_phone: str) -> str:
    """
    Convert Turkish phone formats to E.164.
    '0532 123 45 67' -> '+905321234567'
    '+905321234567'  -> '+905321234567'
    '5321234567'     -> '+905321234567'
    """
    digits = re.sub(r"\D", "", raw_phone)
    if digits.startswith("90") and len(digits) == 12:
        return f"+{digits}"
    if digits.startswith("0") and len(digits) == 11:
        return f"+9{digits}"  # 0532... -> +90532...
    if len(digits) == 10:
        return f"+90{digits}"
    return f"+{digits}" if digits else ""


def extract_phone_from_twilio(twilio_from: str) -> str:
    """
    Strip 'whatsapp:' prefix from Twilio sender.
    'whatsapp:+905321234567' -> '+905321234567'
    """
    return twilio_from.replace("whatsapp:", "")


# ── Twilio messaging ──


WHATSAPP_FROM = os.getenv("TWILIO_WHATSAPP_FROM", "whatsapp:+14155238886")


async def send_whatsapp_message(to_e164: str, body: str) -> str:
    """Send a plain text WhatsApp message via Twilio. Returns message SID."""
    client = get_twilio_client()
    from_ = WHATSAPP_FROM
    message = await asyncio.to_thread(
        client.messages.create,
        **{"from_": from_, "to": f"whatsapp:{to_e164}", "body": body},
    )
    print(f"[whatsapp] Sent to {to_e164}: SID={message.sid}", flush=True)
    return message.sid


async def send_welcome_template(to_e164: str, producer_name: str) -> str:
    """
    Send the post-onboarding welcome message.
    Uses a Twilio Content Template (content_sid) if available,
    otherwise falls back to a plain text message with instructions.
    """
    content_sid = os.getenv("TWILIO_CONTENT_SID", "")
    client = get_twilio_client()

    from_ = os.getenv("TWILIO_WHATSAPP_FROM", WHATSAPP_FROM)
    if content_sid:
        # Template with quick reply buttons
        message = await asyncio.to_thread(
            client.messages.create,
            **{
                "from_": from_,
                "to": f"whatsapp:{to_e164}",
                "content_sid": content_sid,
                "content_variables": f'{{"1": "{producer_name}"}}',
            },
        )
    else:
        # Fallback: plain text (for sandbox/dev)
        body = (
            f"Merhaba {producer_name}! Lumina'ya hoş geldin.\n\n"
            "Sana nasıl yardımcı olabilirim?\n\n"
            '1. "Yeni ürün" yaz → yeni ürün paylaşmaya başla\n'
            '2. "Sipariş" yaz → sipariş durumunu öğren\n'
            '3. "Kargo" yaz → kargo durumunu öğren\n'
            '4. "Destek" yaz → bize ulaş'
        )
        message = await asyncio.to_thread(
            client.messages.create,
            **{"from_": from_, "to": f"whatsapp:{to_e164}", "body": body},
        )

    return message.sid


# ── Media handling ──


async def download_media(media_url: str, dest_path: str) -> str:
    """
    Download a media file from Twilio (photo or voice).
    Twilio media URLs require Basic auth with account_sid:auth_token.
    Returns the local file path.
    """
    account_sid = os.getenv("TWILIO_ACCOUNT_SID", "")
    auth_token = os.getenv("TWILIO_AUTH_TOKEN", "")

    os.makedirs(os.path.dirname(dest_path), exist_ok=True)

    max_bytes = 20 * 1024 * 1024  # 20 MB cap for Twilio media
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            media_url,
            auth=(account_sid, auth_token),
            follow_redirects=True,
        )
        resp.raise_for_status()
        content = resp.content
        if len(content) > max_bytes:
            print(f"[whatsapp] Media too large ({len(content)} bytes), skipping save.")
            return dest_path
        with open(dest_path, "wb") as f:
            f.write(content)

    return dest_path


