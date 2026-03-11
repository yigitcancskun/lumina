"""One-time script to create the Lumina welcome quick-reply template on Twilio."""
import httpx
import os
from dotenv import load_dotenv

load_dotenv()

# Delete old template if exists
old_sid = os.getenv("TWILIO_CONTENT_SID", "")
if old_sid:
    print(f"Deleting old template: {old_sid}")
    r = httpx.delete(
        f"https://content.twilio.com/v1/Content/{old_sid}",
        auth=(os.getenv("TWILIO_ACCOUNT_SID"), os.getenv("TWILIO_AUTH_TOKEN")),
    )
    print(f"Delete status: {r.status_code}")

# WhatsApp quick-reply supports MAX 3 buttons
payload = {
    "friendly_name": "lumina_welcome_v3",
    "language": "tr",
    "variables": {"1": "Elif"},
    "types": {
        "twilio/quick-reply": {
            "body": "Merhaba {{1}}! Ben Lumina, senin dijital asistanın 🌸\n\nSana nasıl yardımcı olabilirim?",
            "actions": [
                {"title": "Yeni siparişim var mı?", "id": "siparis_kontrol"},
                {"title": "Yeni ürün paylaş", "id": "yeni_urun"},
                {"title": "Destek", "id": "destek_talep"},
            ],
        }
    },
}

r = httpx.post(
    "https://content.twilio.com/v1/Content",
    auth=(os.getenv("TWILIO_ACCOUNT_SID"), os.getenv("TWILIO_AUTH_TOKEN")),
    json=payload,
)
d = r.json()
print("Status:", r.status_code)
print("SID:", d.get("sid"))
print("Body:", d.get("types", {}).get("twilio/quick-reply", {}).get("body"))
print("Actions:", d.get("types", {}).get("twilio/quick-reply", {}).get("actions"))
if d.get("error_code"):
    print("Error:", d.get("error_code"), d.get("error_message"))
else:
    print(f"\n✅ Başarılı! .env dosyasına ekle:")
    print(f'TWILIO_CONTENT_SID={d.get("sid")}')

# Approve the template for WhatsApp
sid = d.get("sid")
if sid and not d.get("error_code"):
    print(f"\nApproving template {sid}...")
    r2 = httpx.post(
        f"https://content.twilio.com/v1/Content/{sid}/ApprovalRequests/whatsapp",
        auth=(os.getenv("TWILIO_ACCOUNT_SID"), os.getenv("TWILIO_AUTH_TOKEN")),
        json={
            "name": "lumina_welcome_v3",
            "category": "UTILITY",
        },
    )
    print(f"Approval status: {r2.status_code}")
    print(f"Approval response: {r2.json()}")
