"use client";

import React, { useRef, useCallback, useState, useEffect } from "react";
import HTMLFlipBook from "react-pageflip";
import type { JournalData, DiaryEntry } from "../types/journal";

type FlipEvent = { data: number };
type FlipBookApi = {
  flipPrev: () => void;
  flipNext: () => void;
};
type FlipBookHandle = {
  pageFlip: () => FlipBookApi | null;
};

/* ── Demo data (used by /journal demo page & /discover/product) ── */
export const DEMO_DATA: JournalData = {
  productName: "Mor Menekşe Enerjisi",
  productMeaning: "Mor menekşe, Türk kültüründe alçakgönüllülüğü ve sadakati simgeler.",
  artisan: {
    name: "Elif Korkmaz",
    location: "İstanbul",
  },
  estimatedDelivery: "12 Mart 2026",
  diary: [
    {
      day: 1,
      image: "/urun_yapim_sureci_fotosu.png",
      note: "Bugün telin ilk kıvrımını verdim. Her kolyenin başlangıcı bu an — ham telin arasında bir fikir çakıyor. Mor menekşenin yaprak damarlarını düşünerek formu çizmeye başladım.",
      story:
        "Bugün her şey bir kıvrımla başladı. Elime aldığım ham tel, henüz ne olacağını bilmiyordu — ama ben biliyordum. Mor menekşenin ince yaprak damarlarını hayal ederek ilk çizgilerimi çizdim. Her büyük hikaye, sessiz bir başlangıçla doğar.",
      emotions: ["heyecan", "umut", "merak"],
      challenge: "Telin sertliğiyle ilk kıvrımı vermek düşündüğümden zor oldu.",
      challengeImpact: "Sabırla ısının verince tel konuşmaya başladı, o an rahatladım.",
    },
    {
      day: 3,
      image: "/urun_yapim_sureci_fotosu_2.png",
      note: "Taşları tek tek oturttum. Her birini ışığa tutup en doğru açıyı arıyorum. Bazıları hemen kabul ediyor yerini, bazılarıyla biraz daha konuşmak gerekiyor.",
      story:
        "Taşları tek tek yerleştirdim bugün. Her birini ışığa tutuyorum, doğru açıyı bulana kadar. Bazıları hemen kabul ediyor yerini, bazılarıyla biraz daha konuşmam gerekiyor. Sabır gerektiren bir dans bu — ama sonunda herkes yerini buluyor.",
      emotions: ["sabır", "tutku", "kararlılık"],
      challenge: "İki taş kırıldı, yerine yenisini bulmak zorunda kaldım.",
      challengeImpact: "Maddi kayıp yaşadım ama öğrendiğim teknik buna değdi.",
    },
    {
      day: 5,
      image: "/urun_yapim_sureci_fotosu_panda.png",
      note: "Detay çalışması… En sevdiğim kısım burası. Kolyenin karakteri bu aşamada ortaya çıkıyor. Küçük dokunuşlar, büyük farklar yaratıyor.",
      story:
        "En sevdiğim an geldi — detaylar. Bir kolyenin ruhu, büyük hareketlerde değil, küçük dokunuşlarda gizlidir. Bugün her milimetreye ayrı bir özen gösterdim. İşte tam da bu küçük farklar, bir zanaatı sanata dönüştürüyor.",
      emotions: ["huzur", "gurur", "tutku"],
      challenge: "",
      challengeImpact: "",
    },
    {
      day: 7,
      image: "/urun_bitmis_hali.png",
      note: "Ve işte karşınızda — Mor Menekşe Enerjisi. Son halini gördüğümde her seferinde aynı duyguyu yaşıyorum: gurur, heyecan ve biraz da hüzün. Çünkü artık benden ayrılma vakti.",
      story:
        "İşte karşınızda — Mor Menekşe Enerjisi, tamamlandı. Her seferinde aynı duyguyu yaşıyorum: gurur, heyecan ve biraz hüzün. Çünkü bu parça artık benim ellerimden ayrılıp sizin hikayenizin bir parçası olacak. Ona iyi bakın.",
      emotions: ["gurur", "heyecan", "melankoli"],
      challenge: "Fiyatını belirlemek en zor kısım oldu. Emeğin karşılığını bilmek kolay değil.",
      challengeImpact: "Hâlâ düşük fiyatlandırdığımı hissediyorum ama müşterinin gülümsemesi telafi ediyor.",
    },
  ],
};

/* ── Styles ── */
const headingFont: React.CSSProperties = {
  fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
};
const bodyFont: React.CSSProperties = {
  fontFamily: "var(--font-inter), 'Inter', system-ui, sans-serif",
};
const shareIconStyle: React.CSSProperties = {
  width: "36px", height: "36px", borderRadius: "50%",
  border: "1px solid rgba(255,255,255,0.1)",
  display: "flex", alignItems: "center", justifyContent: "center",
  cursor: "pointer", transition: "all 0.2s ease",
  padding: 0,
};

/* ══════ COVER PAGE ══════ */
const CoverPage = React.forwardRef<
  HTMLDivElement,
  { productName: string; artisan: { name: string; location: string }; productImage?: string }
>((props, ref) => (
  <div ref={ref} className="journal-page" style={{ padding: 0, overflow: "hidden" }}>
    <div style={{
      background: "linear-gradient(160deg, #1a1614 0%, #2a2420 50%, #1a1614 100%)",
      width: "100%", height: "100%", boxSizing: "border-box",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      padding: "48px 32px", color: "#f0ebe3", position: "relative", overflow: "hidden",
    }}>
      {/* Noise texture */}
      <div style={{
        position: "absolute", inset: 0, opacity: 0.05,
        backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.15'/%3E%3C/svg%3E\")",
        backgroundRepeat: "repeat", backgroundSize: "256px 256px",
      }} />
      {/* Gold frame */}
      <div style={{ position: "absolute", inset: "16px", border: "1px solid rgba(180,140,80,0.3)", borderRadius: "4px", pointerEvents: "none" }} />

      <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
        <span style={{ fontSize: "11px", letterSpacing: "0.35em", textTransform: "uppercase", color: "#b48c50", display: "block", marginBottom: "24px", ...bodyFont }}>
          Zanaatkârın Günlüğü
        </span>

        {props.productImage && (
          <div style={{ margin: "0 auto 24px", width: "120px", height: "120px", position: "relative" }}>
            <img
              src={props.productImage}
              alt={props.productName}
              style={{
                width: "100%", height: "100%", objectFit: "contain",
                filter: "drop-shadow(0 0 24px rgba(180,140,80,0.35)) drop-shadow(0 0 48px rgba(180,140,80,0.15))",
              }}
            />
          </div>
        )}

        <h2 style={{ fontSize: "26px", fontWeight: 700, lineHeight: 1.2, marginBottom: "8px", color: "#f0ebe3", ...headingFont }}>
          {props.productName}
        </h2>
        <p style={{ fontSize: "13px", color: "rgba(240,235,227,0.65)", marginBottom: "0", ...bodyFont }}>
          hikayesi
        </p>
        <div style={{ width: "40px", height: "1px", background: "rgba(180,140,80,0.5)", margin: "28px auto" }} />
        <p style={{ fontSize: "14px", fontWeight: 600, color: "#f0ebe3", marginBottom: "4px", ...bodyFont }}>
          {props.artisan.name}
        </p>
        <p style={{ fontSize: "12px", color: "rgba(240,235,227,0.6)", ...bodyFont }}>
          {props.artisan.location}
        </p>
      </div>

      {/* Logo bottom-right */}
      <div style={{ position: "absolute", bottom: "24px", right: "24px" }}>
        <img src="/Lumina.png" alt="Lumina" height={28} style={{
          objectFit: "contain",
          filter: "drop-shadow(0 0 8px rgba(180,140,80,0.6)) drop-shadow(0 0 20px rgba(180,140,80,0.3))",
          opacity: 0.75,
        }} />
      </div>

      <div className="journal-curl-hint" />
    </div>
  </div>
));
CoverPage.displayName = "CoverPage";

/* ══════ PHOTO PAGE — gradient scrim + full artisan note ══════ */
const PhotoPage = React.forwardRef<HTMLDivElement, { entry: DiaryEntry; artisanName: string }>((props, ref) => {
  const { entry } = props;

  return (
    <div ref={ref} className="journal-page" style={{ background: "#faf7f2", position: "relative", overflow: "hidden" }}>
      {/* Full-bleed photo */}
      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <img
          src={entry.image}
          alt={`Gün ${entry.day}`}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center" }}
        />
      </div>

      {/* Bottom gradient scrim */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0,
        height: "60%",
        background: "linear-gradient(to top, rgba(26,22,20,0.88) 0%, rgba(26,22,20,0.5) 55%, transparent 100%)",
        pointerEvents: "none",
      }} />

      {/* Day badge — top left */}
      <div style={{
        position: "absolute", top: "16px", left: "16px",
        background: "rgba(26,22,20,0.75)", color: "#f0ebe3",
        padding: "6px 14px", borderRadius: "9999px",
        fontSize: "11px", fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase",
        backdropFilter: "blur(8px)", ...bodyFont,
      }}>
        Gün {entry.day}
      </div>

      {/* Artisan name — top right */}
      <div style={{
        position: "absolute", top: "18px", right: "16px",
        fontSize: "11px", color: "rgba(240,235,227,0.5)",
        fontStyle: "italic", ...bodyFont,
      }}>
        {props.artisanName}
      </div>

      {/* Full note over scrim */}
      <div style={{
        position: "absolute", bottom: "24px", left: "24px", right: "24px",
        zIndex: 1,
      }}>
        <div style={{ width: "20px", height: "2px", background: "rgba(180,140,80,0.5)", marginBottom: "12px" }} />
        <p style={{
          fontSize: "13px", lineHeight: 1.65, color: "rgba(240,235,227,0.9)",
          fontStyle: "italic", margin: 0,
          whiteSpace: "normal", wordBreak: "break-word",
          ...bodyFont,
        }}>
          &ldquo;{entry.note}&rdquo;
        </p>
      </div>
    </div>
  );
});
PhotoPage.displayName = "PhotoPage";

/* ══════ STORY PAGE — drop cap + emotions below text ══════ */
const StoryPage = React.forwardRef<
  HTMLDivElement,
  { entry: DiaryEntry; index: number; totalEntries: number; productName: string; productMeaning: string }
>((props, ref) => {
  const { entry, index, totalEntries, productName, productMeaning } = props;
  const firstChar = entry.story.charAt(0);
  const restOfStory = entry.story.slice(1);

  return (
    <div ref={ref} className="journal-page" style={{ background: "#faf7f2" }}>
      <div style={{
        display: "flex", flexDirection: "column",
        padding: "44px 40px 32px 48px",
        position: "relative",
        width: "100%", height: "100%", boxSizing: "border-box",
      }}>
        {/* ── Header area (non-overlapping) ── */}
        <div style={{ flexShrink: 0, marginBottom: "16px" }}>
          {/* Page number — top right */}
          <span style={{
            position: "absolute", top: "14px", right: "18px",
            fontSize: "10px", color: "rgba(26,22,20,0.18)", letterSpacing: "0.05em",
            ...bodyFont,
          }}>
            {index + 1} / {totalEntries}
          </span>

          {/* Day label */}
          <span style={{
            fontSize: "10px", letterSpacing: "0.2em", textTransform: "uppercase",
            color: "rgba(180,140,80,0.5)", display: "block", marginBottom: "8px",
            ...bodyFont,
          }}>
            Gün {entry.day}
          </span>

          {/* Gold accent line */}
          <div style={{ width: "28px", height: "2px", background: "rgba(180,140,80,0.35)" }} />
        </div>

        {/* ── Story text with drop cap — isolated from header ── */}
        <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <p style={{
            fontSize: "13.5px", lineHeight: 1.85, color: "#1a1614", fontWeight: 400,
            margin: 0, textAlign: "left",
            whiteSpace: "normal", wordBreak: "break-word",
            ...bodyFont,
          }}>
            <span style={{
              float: "left",
              fontSize: "46px", lineHeight: 0.82,
              paddingRight: "7px", paddingTop: "4px",
              color: "rgba(180,140,80,0.55)",
              fontWeight: 700,
              ...headingFont,
            }}>
              {firstChar}
            </span>
            {restOfStory}
          </p>

          {/* Clear float */}
          <div style={{ clear: "both" }} />
        </div>

        {/* ── Emotion Tags — below story text ── */}
        {entry.emotions && entry.emotions.length > 0 && (
          <div style={{
            display: "flex", gap: "6px", flexWrap: "wrap",
            marginTop: "12px", marginBottom: entry.challenge ? "10px" : "12px",
            flexShrink: 0,
          }}>
            {entry.emotions.map((em) => (
              <span key={em} style={{
                fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em",
                padding: "4px 10px", borderRadius: "9999px",
                color: "rgba(180,140,80,0.85)",
                backgroundColor: "rgba(180,140,80,0.07)",
                border: "1px solid rgba(180,140,80,0.18)",
                ...bodyFont,
              }}>
                {em}
              </span>
            ))}
          </div>
        )}

        {/* ── Challenge Card ── */}
        {entry.challenge && (
          <div style={{
            background: "rgba(180,100,80,0.04)",
            border: "1px solid rgba(180,100,80,0.1)",
            borderRadius: "10px",
            padding: "10px 12px",
            marginBottom: "10px",
            flexShrink: 0,
          }}>
            <span style={{
              display: "block", fontSize: "8px", fontWeight: 700,
              letterSpacing: "0.25em", textTransform: "uppercase",
              color: "rgba(180,100,80,0.45)", marginBottom: "4px", ...bodyFont,
            }}>
              Zorluk
            </span>
            <p style={{ fontSize: "11px", lineHeight: 1.55, color: "rgba(26,22,20,0.6)", margin: 0, ...bodyFont }}>
              {entry.challenge}
            </p>
            {entry.challengeImpact && (
              <p style={{ fontSize: "10.5px", lineHeight: 1.5, color: "rgba(26,22,20,0.4)", margin: "4px 0 0", fontStyle: "italic", ...bodyFont }}>
                {entry.challengeImpact}
              </p>
            )}
          </div>
        )}

        {/* ── Bottom — product info ── */}
        <div style={{ borderTop: "1px solid rgba(26,22,20,0.06)", paddingTop: "8px", flexShrink: 0 }}>
          <p style={{ fontSize: "10.5px", color: "rgba(26,22,20,0.28)", fontStyle: "italic", margin: 0, ...bodyFont }}>
            {productName}{productMeaning ? ` — ${productMeaning}` : ""}
          </p>
        </div>
      </div>
    </div>
  );
});
StoryPage.displayName = "StoryPage";

/* ══════ FINAL PAGE — signature + share CTA ══════ */
const FinalPage = React.forwardRef<
  HTMLDivElement,
  { productName: string; estimatedDelivery: string; artisan: { name: string; location: string }; productImage?: string }
>((props, ref) => {
  const [hoveredBtn, setHoveredBtn] = useState<string | null>(null);

  return (
    <div ref={ref} className="journal-page">
      <div style={{
        background: "linear-gradient(160deg, #1a1614 0%, #2a2420 50%, #1a1614 100%)",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        padding: "40px 32px", color: "#f0ebe3", textAlign: "center", position: "relative",
        overflow: "hidden",
        width: "100%", height: "100%", boxSizing: "border-box",
      }}>
        {/* Noise texture */}
        <div
          style={{
            position: "absolute", inset: 0, opacity: 0.04,
            backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.15'/%3E%3C/svg%3E\")",
            backgroundRepeat: "repeat", backgroundSize: "256px 256px",
          }}
        />
        {/* Frame */}
        <div style={{ position: "absolute", inset: "16px", border: "1px solid rgba(180,140,80,0.15)", borderRadius: "4px", pointerEvents: "none" }} />

        {/* Product image */}
        {props.productImage && (
          <div style={{ marginBottom: "20px", width: "90px", height: "90px", position: "relative", zIndex: 1 }}>
            <img
              src={props.productImage}
              alt={props.productName}
              style={{
                width: "100%", height: "100%", objectFit: "contain",
                filter: "drop-shadow(0 0 20px rgba(180,140,80,0.2))",
                opacity: 0.85,
              }}
            />
          </div>
        )}

        <div style={{ position: "relative", zIndex: 1 }}>
          <span style={{ fontSize: "11px", letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(180,140,80,0.5)", display: "block", marginBottom: "16px", ...bodyFont }}>
            Yolculuk Başladı
          </span>

          <h3 style={{ fontSize: "20px", fontWeight: 700, lineHeight: 1.3, marginBottom: "10px", ...headingFont }}>
            {props.productName}<br />sana doğru yola çıktı.
          </h3>

          {props.estimatedDelivery && (
            <p style={{ fontSize: "13px", color: "rgba(240,235,227,0.45)", marginBottom: "20px", ...bodyFont }}>
              Tahmini teslim: {props.estimatedDelivery}
            </p>
          )}

          <div style={{ width: "40px", height: "1px", background: "rgba(180,140,80,0.3)", margin: "0 auto 20px" }} />

          {/* Share buttons */}
          <p style={{ fontSize: "10px", letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(180,140,80,0.45)", marginBottom: "12px", ...bodyFont }}>
            Paylaş
          </p>
          <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginBottom: "24px" }}>
            {/* WhatsApp */}
            <button
              onMouseEnter={() => setHoveredBtn("wa")}
              onMouseLeave={() => setHoveredBtn(null)}
              onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent("Bu ürünün yapım hikayesine bak: " + window.location.href)}`, "_blank")}
              title="WhatsApp'ta paylaş"
              style={{ ...shareIconStyle, background: hoveredBtn === "wa" ? "rgba(37,211,102,0.15)" : "rgba(255,255,255,0.05)" }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style={{ color: "#25D366" }}>
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
            </button>

            {/* X (Twitter) */}
            <button
              onMouseEnter={() => setHoveredBtn("x")}
              onMouseLeave={() => setHoveredBtn(null)}
              onClick={() => window.open(`https://x.com/intent/tweet?text=${encodeURIComponent("Bu ürünün yapım hikayesine bak 🧵")}&url=${encodeURIComponent(window.location.href)}`, "_blank")}
              title="X'te paylaş"
              style={{ ...shareIconStyle, background: hoveredBtn === "x" ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.05)" }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style={{ color: "#e8e0d4" }}>
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </button>

            {/* LinkedIn */}
            <button
              onMouseEnter={() => setHoveredBtn("li")}
              onMouseLeave={() => setHoveredBtn(null)}
              onClick={() => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`, "_blank")}
              title="LinkedIn'de paylaş"
              style={{ ...shareIconStyle, background: hoveredBtn === "li" ? "rgba(0,119,181,0.2)" : "rgba(255,255,255,0.05)" }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" style={{ color: "#0A66C2" }}>
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
            </button>

            {/* Instagram (dummy) */}
            <button
              onMouseEnter={() => setHoveredBtn("ig")}
              onMouseLeave={() => setHoveredBtn(null)}
              onClick={() => window.open("https://instagram.com", "_blank")}
              title="Instagram'da paylaş"
              style={{ ...shareIconStyle, background: hoveredBtn === "ig" ? "rgba(225,48,108,0.15)" : "rgba(255,255,255,0.05)" }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" style={{ color: "#E1306C" }}>
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
              </svg>
            </button>
          </div>

          {/* Artisan signature — large italic for handwritten feel */}
          <p style={{
            fontSize: "22px", fontStyle: "italic", color: "rgba(240,235,227,0.6)",
            marginBottom: "2px", letterSpacing: "0.02em",
            ...headingFont,
          }}>
            {props.artisan.name}
          </p>
          <p style={{ fontSize: "11px", color: "rgba(240,235,227,0.25)", marginBottom: "0", ...bodyFont }}>
            {props.artisan.location}
          </p>
        </div>

        {/* Logo — bottom center */}
        <div style={{ position: "absolute", bottom: "20px", left: "50%", transform: "translateX(-50%)", opacity: 0.2 }}>
          <img src="/Lumina.png" alt="Lumina" height={22} style={{ objectFit: "contain" }} />
        </div>
      </div>
    </div>
  );
});
FinalPage.displayName = "FinalPage";

/* ══════ MAIN COMPONENT ══════ */
export default function JournalBook({ data }: { data: JournalData }) {
  const bookRef = useRef<FlipBookHandle | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [mobilePage, setMobilePage] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const onFlip = useCallback((e: FlipEvent) => {
    setCurrentPage(e.data);
  }, []);

  /* Total pages: cover + (diary * 2) + final */
  const totalPages = 1 + data.diary.length * 2 + 1;

  /* Determine which product image to use for cover/final */
  const lastEntry = data.diary[data.diary.length - 1];
  const productImage = lastEntry ? lastEntry.image.split("?")[0] : undefined;

  const mobileCards = [
    { id: "cover", kind: "cover" as const },
    ...data.diary.map((entry, i) => ({ id: `entry-${entry.day}-${i}`, kind: "entry" as const, entry })),
    { id: "final", kind: "final" as const },
  ];

  const mobileTotalPages = mobileCards.length;
  const activeMobileCard = mobileCards[mobilePage];
  const nextMobileCard = mobileCards[Math.min(mobileCards.length - 1, mobilePage + 1)];

  const goNextMobile = () => setMobilePage((prev) => Math.min(prev + 1, mobileCards.length - 1));
  const goPrevMobile = () => setMobilePage((prev) => Math.max(prev - 1, 0));

  const handleMobileTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    setTouchStartX(e.changedTouches[0]?.clientX ?? null);
  };

  const handleMobileTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX;
    const delta = endX - touchStartX;
    if (delta <= -54) {
      goNextMobile();
    } else if (delta >= 54) {
      goPrevMobile();
    }
    setTouchStartX(null);
  };

  function renderMobileCard(card: (typeof mobileCards)[number]) {
    if (card.kind === "cover") {
      return (
        <div style={{
          height: "100%",
          borderRadius: 22,
          background: "linear-gradient(160deg, #1a1614 0%, #2a2420 50%, #1a1614 100%)",
          color: "#f0ebe3",
          border: "1px solid rgba(180,140,80,0.2)",
          padding: "28px 20px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          boxSizing: "border-box",
        }}>
          {productImage && (
            <img
              src={productImage}
              alt={data.productName}
              style={{
                width: 120,
                height: 120,
                objectFit: "contain",
                marginBottom: 18,
                filter: "drop-shadow(0 0 20px rgba(180,140,80,0.25))",
              }}
            />
          )}
          <span style={{ fontSize: 10, letterSpacing: "0.28em", textTransform: "uppercase", color: "rgba(180,140,80,0.7)", marginBottom: 10, ...bodyFont }}>
            Zanaatkârın Günlüğü
          </span>
          <h3 style={{ fontSize: 28, lineHeight: 1.2, margin: "0 0 10px", ...headingFont }}>
            {data.productName}
          </h3>
          <p style={{ fontSize: 13, color: "rgba(240,235,227,0.62)", margin: "0 0 20px", ...bodyFont }}>
            {data.productMeaning}
          </p>
          <p style={{ fontSize: 15, margin: "0 0 4px", ...bodyFont }}>{data.artisan.name}</p>
          <p style={{ fontSize: 12, color: "rgba(240,235,227,0.6)", margin: 0, ...bodyFont }}>{data.artisan.location}</p>
        </div>
      );
    }

    if (card.kind === "final") {
      return (
        <div style={{
          height: "100%",
          borderRadius: 22,
          background: "linear-gradient(160deg, #1a1614 0%, #2a2420 50%, #1a1614 100%)",
          color: "#f0ebe3",
          border: "1px solid rgba(180,140,80,0.2)",
          padding: "28px 20px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          boxSizing: "border-box",
        }}>
          <span style={{ fontSize: 10, letterSpacing: "0.24em", textTransform: "uppercase", color: "rgba(180,140,80,0.7)", marginBottom: 14, ...bodyFont }}>
            Yolculuk Başladı
          </span>
          <h3 style={{ fontSize: 26, lineHeight: 1.2, margin: "0 0 12px", ...headingFont }}>
            {data.productName}
          </h3>
          <p style={{ fontSize: 14, color: "rgba(240,235,227,0.7)", margin: "0 0 20px", ...bodyFont }}>
            Tahmini teslim: {data.estimatedDelivery}
          </p>
          <p style={{ fontSize: 15, margin: "0 0 4px", ...bodyFont }}>{data.artisan.name}</p>
          <p style={{ fontSize: 12, color: "rgba(240,235,227,0.6)", margin: 0, ...bodyFont }}>{data.artisan.location}</p>
        </div>
      );
    }

    const entry = card.entry;
    return (
      <div style={{
        height: "100%",
        borderRadius: 22,
        background: "#faf7f2",
        border: "1px solid rgba(26,22,20,0.08)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
      }}>
        <div style={{ position: "relative", height: "42%" }}>
          <img src={entry.image} alt={`Gün ${entry.day}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <span style={{
            position: "absolute",
            top: 12,
            left: 12,
            background: "rgba(26,22,20,0.78)",
            color: "#f0ebe3",
            borderRadius: 9999,
            padding: "6px 12px",
            fontSize: 10,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            ...bodyFont,
          }}>
            Gün {entry.day}
          </span>
        </div>
        <div style={{ padding: "16px 16px 18px", display: "flex", flexDirection: "column", gap: 10, overflowY: "auto" }}>
          <p style={{ fontSize: 13, lineHeight: 1.65, color: "#1a1614", margin: 0, ...bodyFont }}>
            {entry.story}
          </p>
          {entry.emotions && entry.emotions.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {entry.emotions.map((emotion) => (
                <span key={emotion} style={{
                  fontSize: 10,
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  color: "rgba(180,140,80,0.85)",
                  border: "1px solid rgba(180,140,80,0.2)",
                  background: "rgba(180,140,80,0.08)",
                  borderRadius: 9999,
                  padding: "4px 10px",
                  ...bodyFont,
                }}>
                  {emotion}
                </span>
              ))}
            </div>
          )}
          {entry.challenge && (
            <div style={{ marginTop: 2, borderTop: "1px solid rgba(26,22,20,0.08)", paddingTop: 10 }}>
              <p style={{ fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(180,100,80,0.5)", margin: "0 0 6px", ...bodyFont }}>
                Zorluk
              </p>
              <p style={{ fontSize: 12, lineHeight: 1.5, color: "rgba(26,22,20,0.65)", margin: 0, ...bodyFont }}>
                {entry.challenge}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (isMobile) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, width: "100%" }}>
        <div style={{ width: "100%", maxWidth: 430, padding: "0 8px", boxSizing: "border-box" }}>
          <div
            style={{ position: "relative", height: "min(74svh, 620px)" }}
            onTouchStart={handleMobileTouchStart}
            onTouchEnd={handleMobileTouchEnd}
          >
            {nextMobileCard && mobilePage < mobileCards.length - 1 && (
              <div style={{
                position: "absolute",
                inset: 0,
                transform: "translate(12px, 12px) scale(0.97)",
                opacity: 0.66,
                pointerEvents: "none",
              }}>
                {renderMobileCard(nextMobileCard)}
              </div>
            )}
            <div style={{
              position: "absolute",
              inset: 0,
              transform: "translate(0, 0)",
              transition: "transform 0.24s ease",
            }}>
              {renderMobileCard(activeMobileCard)}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <button onClick={goPrevMobile} className="journal-nav-btn" disabled={mobilePage === 0}>
            &#8249;
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            {mobileCards.map((card, i) => (
              <div
                key={card.id}
                style={{
                  width: i === mobilePage ? 16 : 4,
                  height: 4,
                  borderRadius: i === mobilePage ? 2 : 999,
                  background: i === mobilePage ? "rgba(180,140,80,0.5)" : "rgba(26,22,20,0.15)",
                  transition: "all 0.3s ease",
                }}
              />
            ))}
          </div>
          <button onClick={goNextMobile} className="journal-nav-btn" disabled={mobilePage === mobileCards.length - 1}>
            &#8250;
          </button>
        </div>
        <span style={{ fontSize: 11, color: "rgba(26,22,20,0.3)", letterSpacing: "0.08em", ...bodyFont }}>
          sola/sağa kaydır • {mobilePage + 1}/{mobileTotalPages}
        </span>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "24px" }}>
      <div className="journal-book-wrapper">
        <HTMLFlipBook
          ref={bookRef}
          width={560}
          height={720}
          size="stretch"
          minWidth={380}
          maxWidth={700}
          minHeight={500}
          maxHeight={900}
          showCover={true}
          mobileScrollSupport={isMobile}
          onFlip={onFlip}
          className="journal-flipbook"
          style={{}}
          startPage={0}
          drawShadow={true}
          flippingTime={800}
          usePortrait={isMobile}
          startZIndex={0}
          autoSize={true}
          maxShadowOpacity={0.5}
          useMouseEvents={true}
          swipeDistance={30}
          clickEventForward={false}
          showPageCorners={true}
          disableFlipByClick={false}
        >
          <CoverPage productName={data.productName} artisan={data.artisan} productImage={productImage} />
          {data.diary.flatMap((entry, i) => [
            <PhotoPage key={`photo-${entry.day}`} entry={entry} artisanName={data.artisan.name} />,
            <StoryPage key={`story-${entry.day}`} entry={entry} index={i} totalEntries={data.diary.length} productName={data.productName} productMeaning={data.productMeaning} />,
          ])}
          <FinalPage productName={data.productName} estimatedDelivery={data.estimatedDelivery} artisan={data.artisan} productImage={productImage} />
        </HTMLFlipBook>
      </div>

      {/* ── Navigation with page dots ── */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px", ...bodyFont }}>
          <button
            onClick={() => bookRef.current?.pageFlip()?.flipPrev()}
            className="journal-nav-btn"
          >
            &#8249;
          </button>

          {/* Page dot indicators */}
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            {Array.from({ length: totalPages }).map((_, i) => (
              <div
                key={i}
                style={{
                  width: i === currentPage ? "16px" : "4px",
                  height: "4px",
                  borderRadius: i === currentPage ? "2px" : "50%",
                  background: i === currentPage ? "rgba(180,140,80,0.5)" : "rgba(26,22,20,0.15)",
                  transition: "all 0.3s ease",
                }}
              />
            ))}
          </div>

          <button
            onClick={() => bookRef.current?.pageFlip()?.flipNext()}
            className="journal-nav-btn"
          >
            &#8250;
          </button>
        </div>

        <span style={{ fontSize: "11px", color: "rgba(26,22,20,0.25)", letterSpacing: "0.08em", ...bodyFont }}>
          sayfaları çevir
        </span>
      </div>
    </div>
  );
}
