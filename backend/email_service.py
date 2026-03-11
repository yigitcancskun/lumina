"""
Email service using Resend API.
Sends the buyer's personalized story link after product completion.
"""

import os
import asyncio
import resend

resend.api_key = os.getenv("RESEND_API_KEY", "")

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:1881")
FROM_EMAIL = os.getenv("RESEND_FROM", "Lumina <onboarding@resend.dev>")


def _build_email_html(buyer_name: str, producer_name: str, product_name: str, story_url: str) -> str:
    greeting = f"Merhaba {buyer_name}," if buyer_name else "Merhaba,"
    return f"""<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Lumina — Ürününüzün Hikayesi</title>
<style>@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600&display=swap');</style>
</head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:'Poppins','Helvetica Neue',Arial,sans-serif;color:#e8e0d4;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:48px 24px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">

          <!-- Main card -->
          <tr>
            <td style="background:#111;border:1px solid #2a2a2a;border-radius:12px;padding:48px 40px;">

              <p style="margin:0 0 8px;font-size:13px;letter-spacing:0.15em;color:#b48c50;text-transform:uppercase;">
                Özel Deneyiminiz Hazır
              </p>

              <h1 style="margin:0 0 24px;font-size:28px;font-weight:400;line-height:1.3;color:#f0e8dc;">
                {product_name}
              </h1>

              <p style="margin:0 0 32px;font-size:16px;line-height:1.8;color:#a09080;">
                {greeting}<br><br>
                <strong style="color:#e8e0d4;">{producer_name}</strong> tarafından sizin için üretilen
                <em>{product_name}</em>, tamamlandı.<br><br>
                Her ilmek, her dokunuş bu üretim sürecinde belgelendi.
                Aşağıdaki bağlantıdan o yolculuğa tanık olabilirsiniz.
              </p>

              <!-- CTA Button -->
              <table cellpadding="0" cellspacing="0" style="margin:0 auto 32px;">
                <tr>
                  <td align="center" style="background:#b48c50;border-radius:9999px;padding:0;">
                    <a href="{story_url}"
                       style="display:inline-block;padding:16px 48px;font-size:16px;font-weight:500;
                              color:#0a0a0a;text-decoration:none;letter-spacing:0.05em;
                              font-family:'Georgia',serif;">
                      Hikayeyi Keşfet
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 32px;font-size:15px;line-height:1.6;color:#a09080;">
                Sevgilerimizle,<br>
                <strong style="color:#e8e0d4;">Lumina Ekibi</strong>
              </p>

              <p style="margin:0;font-size:12px;color:#4a4a4a;text-align:center;">
                Bağlantı çalışmıyorsa bu URL'i tarayıcınıza yapıştırın:<br>
                <span style="color:#6a6a6a;">{story_url}</span>
              </p>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding-top:32px;">
              <p style="margin:0;font-size:12px;color:#3a3a3a;letter-spacing:0.1em;">
                LUMINA &mdash; El emeğinin dijital hafızası
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""


async def send_bug_report_email(description: str, page: str = "", reporter: str = "") -> str:
    """Send a bug report to the admin email."""
    from_label = f"<b>{reporter}</b>" if reporter else "Anonim"
    page_label = f"<br><b>Sayfa:</b> {page}" if page else ""
    html = f"""<!DOCTYPE html>
<html><body style="font-family:sans-serif;background:#f5f5f5;padding:32px;">
<div style="max-width:520px;margin:0 auto;background:#fff;border-radius:12px;padding:32px;border:1px solid #e0e0e0;">
  <h2 style="margin:0 0 16px;color:#1a1614;">🐛 Hata Bildirimi — Lumina</h2>
  <p><b>Gönderen:</b> {from_label}{page_label}</p>
  <hr style="border:none;border-top:1px solid #eee;margin:16px 0;">
  <p style="white-space:pre-wrap;color:#333;">{description}</p>
</div>
</body></html>"""

    def _send():
        return resend.Emails.send({
            "from": FROM_EMAIL,
            "to": ["yigitcancskun@gmail.com"],
            "subject": "🐛 Lumina Hata Bildirimi",
            "html": html,
        })

    result = await asyncio.to_thread(_send)
    return result.get("id", "")


async def send_buyer_story_email(
    buyer_email: str,
    buyer_name: str,
    producer_name: str,
    product_name: str,
    token: str,
) -> str:
    """Send the story link email to the buyer. Returns message ID."""
    story_url = f"{FRONTEND_URL}/story/{token}"
    html = _build_email_html(buyer_name, producer_name, product_name, story_url)

    subject = f"{product_name} — Emeğin Yolculuğu Sizi Bekliyor"

    def _send():
        return resend.Emails.send({
            "from": FROM_EMAIL,
            "to": [buyer_email],
            "subject": subject,
            "html": html,
        })

    result = await asyncio.to_thread(_send)
    print(f"[email] Sent to {buyer_email}: id={result.get('id', '?')}", flush=True)
    return result.get("id", "")
