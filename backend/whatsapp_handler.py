"""
FastAPI router for WhatsApp webhook (Twilio).
Receives incoming messages, validates Twilio signature, and dispatches
to the conversation state machine.
"""

import os

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import PlainTextResponse
from twilio.request_validator import RequestValidator

from whatsapp_state import handle_message
from whatsapp_utils import extract_phone_from_twilio, send_whatsapp_message

router = APIRouter(prefix="/whatsapp", tags=["whatsapp"])


def _validate_twilio_signature(url: str, params: dict, signature: str) -> bool:
    """Validate that the request actually came from Twilio."""
    auth_token = os.getenv("TWILIO_AUTH_TOKEN", "")
    validator = RequestValidator(auth_token)
    return validator.validate(url, params, signature)


@router.post("/webhook")
async def whatsapp_webhook(request: Request):
    """
    Receive incoming WhatsApp messages from Twilio.

    Twilio sends form-encoded data with fields:
    - From: 'whatsapp:+905321234567'
    - Body: message text (may be empty if media-only)
    - NumMedia: number of media attachments
    - MediaUrl0, MediaContentType0, etc.
    """
    form = await request.form()
    params = {k: str(v) for k, v in form.items()}

    # Validate Twilio signature (skip in dev mode)
    skip_validation = os.getenv("TWILIO_SKIP_VALIDATION", "false").lower() == "true"
    if not skip_validation:
        signature = request.headers.get("X-Twilio-Signature", "")
        url = str(request.url)
        if not _validate_twilio_signature(url, params, signature):
            raise HTTPException(status_code=403, detail="Invalid Twilio signature")

    from_number = params.get("From", "")
    body = params.get("Body", "").strip()
    num_media = int(params.get("NumMedia", "0"))

    media_url = params.get("MediaUrl0") if num_media > 0 else None
    media_content_type = params.get("MediaContentType0") if num_media > 0 else None

    # Quick-reply button payload (sent when user taps a template button)
    button_payload = params.get("ButtonPayload", "").strip() or None

    phone_e164 = extract_phone_from_twilio(from_number)

    print(f"[whatsapp] Incoming from {phone_e164}: body='{body.encode('ascii', errors='replace').decode()}', media={num_media}, button={button_payload}")

    # Process through state machine
    try:
        responses = await handle_message(
            phone_e164=phone_e164,
            body_text=body,
            media_url=media_url,
            media_content_type=media_content_type,
            button_payload=button_payload,
        )
    except Exception as e:
        print(f"[whatsapp] Unhandled error in handle_message: {e}", flush=True)
        import traceback
        traceback.print_exc()
        responses = ["Bir hata oluştu. Lütfen tekrar deneyin."]

    # Send responses via Twilio API
    for msg in responses:
        try:
            await send_whatsapp_message(phone_e164, msg)
        except Exception as e:
            print(f"[whatsapp] Failed to send message: {e}", flush=True)

    # Return empty 200 to Twilio (we respond via API, not TwiML)
    return PlainTextResponse("", status_code=200)


@router.get("/health")
async def whatsapp_health():
    """Health check for the WhatsApp integration."""
    return {"status": "ok", "service": "whatsapp"}


@router.get("/debug/{phone}")
async def whatsapp_debug(phone: str):
    """
    Debug: lookup producer and conversation state by phone number.
    Phone can be in any format (will be normalized).
    """
    from whatsapp_utils import normalize_phone_to_e164
    from whatsapp_state import lookup_producer_by_phone, get_or_create_state
    from database import get_session, ConversationState

    phone_e164 = normalize_phone_to_e164(phone) if not phone.startswith("+") else phone
    producer = lookup_producer_by_phone(phone_e164)
    if not producer:
        return {"phone_e164": phone_e164, "producer": None, "state": None}

    session = get_session()
    try:
        state = session.query(ConversationState).filter_by(phone_e164=phone_e164).first()
        state_dict = {
            "state": state.state,
            "current_product_name": state.current_product_name,
            "current_day": state.current_day,
            "updated_at": state.updated_at.isoformat() if state.updated_at else None,
        } if state else None
    finally:
        session.close()

    return {
        "phone_e164": phone_e164,
        "producer": {"id": producer.id, "name": producer.name},
        "state": state_dict,
    }
