"use client";

import React, { useRef, useCallback, useState, useEffect } from "react";
import HTMLFlipBook from "react-pageflip";
import type { JournalData, DiaryEntry } from "../types/journal";

/* ── Demo data (used by /journal demo page) ── */
export const DEMO_DATA: JournalData = {
  productName: "Mor Menekşe Sendromu",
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
    },
    {
      day: 3,
      image: "/urun_yapim_sureci_fotosu_2.png",
      note: "Taşları tek tek oturttum. Her birini ışığa tutup en doğru açıyı arıyorum. Bazıları hemen kabul ediyor yerini, bazılarıyla biraz daha konuşmak gerekiyor.",
      story:
        "Taşları tek tek yerleştirdim bugün. Her birini ışığa tutuyorum, doğru açıyı bulana kadar. Bazıları hemen kabul ediyor yerini, bazılarıyla biraz daha konuşmam gerekiyor. Sabır gerektiren bir dans bu — ama sonunda herkes yerini buluyor.",
    },
    {
      day: 5,
      image: "/urun_yapim_sureci_fotosu_panda.png",
      note: "Detay çalışması… En sevdiğim kısım burası. Kolyenin karakteri bu aşamada ortaya çıkıyor. Küçük dokunuşlar, büyük farklar yaratıyor.",
      story:
        "En sevdiğim an geldi — detaylar. Bir kolyenin ruhu, büyük hareketlerde değil, küçük dokunuşlarda gizlidir. Bugün her milimetreye ayrı bir özen gösterdim. İşte tam da bu küçük farklar, bir zanaatı sanata dönüştürüyor.",
    },
    {
      day: 7,
      image: "/urun_bitmis_hali.png",
      note: "Ve işte karşınızda — Mor Menekşe Sendromu. Son halini gördüğümde her seferinde aynı duyguyu yaşıyorum: gurur, heyecan ve biraz da hüzün. Çünkü artık benden ayrılma vakti.",
      story:
        "İşte karşınızda — Mor Menekşe Sendromu, tamamlandı. Her seferinde aynı duyguyu yaşıyorum: gurur, heyecan ve biraz hüzün. Çünkü bu parça artık benim ellerimden ayrılıp sizin hikayenizin bir parçası olacak. Ona iyi bakın.",
    },
  ],
};

/* ── Styles (discover page palette) ── */
const headingFont: React.CSSProperties = {
  fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
};
const bodyFont: React.CSSProperties = {
  fontFamily: "var(--font-inter), 'Inter', system-ui, sans-serif",
};

/* ── Page components — all forwardRef for react-pageflip ── */

const CoverPage = React.forwardRef<HTMLDivElement, { productName: string; artisan: { name: string; location: string } }>((props, ref) => (
  <div
    ref={ref}
    className="journal-page"
    style={{
      background: "linear-gradient(160deg, #1a1614 0%, #2a2420 50%, #1a1614 100%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "48px 32px",
      color: "#f0ebe3",
      position: "relative",
      overflow: "hidden",
    }}
  >
    {/* Texture */}
    <div
      style={{
        position: "absolute", inset: 0, opacity: 0.05,
        backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.15'/%3E%3C/svg%3E\")",
        backgroundRepeat: "repeat", backgroundSize: "256px 256px",
      }}
    />
    {/* Frame */}
    <div style={{ position: "absolute", inset: "16px", border: "1px solid rgba(180,140,80,0.2)", borderRadius: "4px", pointerEvents: "none" }} />

    <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
      <span style={{ fontSize: "11px", letterSpacing: "0.35em", textTransform: "uppercase", color: "rgba(180,140,80,0.6)", display: "block", marginBottom: "32px", ...bodyFont }}>
        Zanaatkârın Günlüğü
      </span>
      <h2 style={{ fontSize: "28px", fontWeight: 700, lineHeight: 1.2, marginBottom: "16px", color: "#f0ebe3", ...headingFont }}>
        {props.productName}
      </h2>
      <p style={{ fontSize: "13px", color: "rgba(240,235,227,0.5)", marginBottom: "8px", ...bodyFont }}>
        hikayesi
      </p>
      <div style={{ width: "40px", height: "1px", background: "rgba(180,140,80,0.3)", margin: "32px auto" }} />
      <p style={{ fontSize: "14px", fontWeight: 500, color: "rgba(240,235,227,0.7)", marginBottom: "4px", ...bodyFont }}>
        {props.artisan.name}
      </p>
      <p style={{ fontSize: "12px", color: "rgba(240,235,227,0.35)", ...bodyFont }}>
        {props.artisan.location}
      </p>
    </div>
    <div style={{ position: "absolute", bottom: "24px", right: "24px", opacity: 0.3 }}>
      <img src="/madeforyouyazililogo.png" alt="Made For You" height={28} style={{ objectFit: "contain" }} />
    </div>
  </div>
));
CoverPage.displayName = "CoverPage";

const PhotoPage = React.forwardRef<HTMLDivElement, { entry: DiaryEntry; artisanName: string }>((props, ref) => {
  const { entry, artisanName } = props;
  return (
    <div ref={ref} className="journal-page" style={{ background: "#faf7f2", padding: 0, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "relative", width: "100%", height: "68%", overflow: "hidden" }}>
        <img src={entry.image} alt={`Gün ${entry.day}`} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center" }} />
        <div style={{
          position: "absolute", top: "16px", left: "16px",
          background: "rgba(26,22,20,0.75)", color: "#f0ebe3",
          padding: "6px 14px", borderRadius: "9999px",
          fontSize: "11px", fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase",
          backdropFilter: "blur(8px)", ...bodyFont,
        }}>
          Gün {entry.day}
        </div>
      </div>
      <div style={{ padding: "20px 24px" }}>
        <p style={{ fontSize: "12.5px", lineHeight: 1.7, fontStyle: "italic", color: "rgba(26,22,20,0.55)", ...bodyFont }}>
          &ldquo;{entry.note}&rdquo;
        </p>
        <p style={{ fontSize: "11px", color: "rgba(26,22,20,0.3)", marginTop: "8px", ...bodyFont }}>
          — {artisanName}
        </p>
      </div>
    </div>
  );
});
PhotoPage.displayName = "PhotoPage";

const StoryPage = React.forwardRef<HTMLDivElement, { entry: DiaryEntry; index: number; totalEntries: number; productName: string; productMeaning: string }>((props, ref) => {
  const { entry, index, totalEntries, productName, productMeaning } = props;
  return (
    <div ref={ref} className="journal-page" style={{
      background: "#faf7f2", display: "flex", flexDirection: "column",
      justifyContent: "center", padding: "48px 36px", position: "relative",
    }}>
      <span style={{ position: "absolute", top: "20px", right: "24px", fontSize: "11px", color: "rgba(26,22,20,0.2)", ...bodyFont }}>
        {index + 1} / {totalEntries}
      </span>
      <div style={{ width: "32px", height: "2px", background: "rgba(180,140,80,0.35)", marginBottom: "24px" }} />
      <p style={{ fontSize: "15px", lineHeight: 1.85, color: "#1a1614", fontWeight: 400, marginBottom: "32px", ...bodyFont }}>
        {entry.story}
      </p>
      <div style={{ borderTop: "1px solid rgba(26,22,20,0.08)", paddingTop: "20px", marginTop: "auto" }}>
        <p style={{ fontSize: "12px", color: "rgba(26,22,20,0.4)", fontStyle: "italic", ...bodyFont }}>
          {productName}{productMeaning ? ` · ${productMeaning}` : ""}
        </p>
      </div>
    </div>
  );
});
StoryPage.displayName = "StoryPage";

const FinalPage = React.forwardRef<HTMLDivElement, { productName: string; estimatedDelivery: string; artisan: { name: string; location: string } }>((props, ref) => (
  <div ref={ref} className="journal-page" style={{
    background: "linear-gradient(160deg, #1a1614 0%, #2a2420 50%, #1a1614 100%)",
    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
    padding: "48px 36px", color: "#f0ebe3", textAlign: "center", position: "relative",
  }}>
    <div style={{ position: "absolute", inset: "16px", border: "1px solid rgba(180,140,80,0.15)", borderRadius: "4px", pointerEvents: "none" }} />
    <span style={{ fontSize: "11px", letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(180,140,80,0.5)", marginBottom: "24px", ...bodyFont }}>
      Yolculuk Başladı
    </span>
    <h3 style={{ fontSize: "22px", fontWeight: 700, lineHeight: 1.3, marginBottom: "12px", ...headingFont }}>
      {props.productName}<br />sana doğru yola çıktı.
    </h3>
    {props.estimatedDelivery && (
      <p style={{ fontSize: "14px", color: "rgba(240,235,227,0.5)", marginBottom: "32px", ...bodyFont }}>
        Tahmini teslim: {props.estimatedDelivery}
      </p>
    )}
    <div style={{ width: "40px", height: "1px", background: "rgba(180,140,80,0.3)", margin: "0 auto 32px" }} />
    <p style={{ fontSize: "18px", fontStyle: "italic", color: "rgba(240,235,227,0.7)", ...headingFont }}>
      {props.artisan.name}
    </p>
    <p style={{ fontSize: "12px", color: "rgba(240,235,227,0.3)", marginTop: "4px", ...bodyFont }}>
      {props.artisan.location}
    </p>
    <div style={{ position: "absolute", bottom: "24px", right: "24px", opacity: 0.3 }}>
      <img src="/madeforyouyazililogo.png" alt="Made For You" height={28} style={{ objectFit: "contain" }} />
    </div>
  </div>
));
FinalPage.displayName = "FinalPage";

/* ── Main Component ── */
export default function JournalBook({ data }: { data: JournalData }) {
  const bookRef = useRef<any>(null);
  const [, setCurrentPage] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const onFlip = useCallback((e: any) => {
    setCurrentPage(e.data);
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "32px" }}>
      <div className="journal-book-wrapper">
        <HTMLFlipBook
          ref={bookRef}
          width={420}
          height={560}
          size="stretch"
          minWidth={300}
          maxWidth={520}
          minHeight={400}
          maxHeight={700}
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
          <CoverPage productName={data.productName} artisan={data.artisan} />
          {data.diary.flatMap((entry, i) => [
            <PhotoPage key={`photo-${entry.day}`} entry={entry} artisanName={data.artisan.name} />,
            <StoryPage key={`story-${entry.day}`} entry={entry} index={i} totalEntries={data.diary.length} productName={data.productName} productMeaning={data.productMeaning} />,
          ])}
          <FinalPage productName={data.productName} estimatedDelivery={data.estimatedDelivery} artisan={data.artisan} />
        </HTMLFlipBook>
      </div>

      {/* Navigation */}
      <div style={{ display: "flex", alignItems: "center", gap: "20px", ...bodyFont }}>
        <button
          onClick={() => bookRef.current?.pageFlip()?.flipPrev()}
          className="journal-nav-btn"
        >
          ‹
        </button>
        <span style={{ fontSize: "12px", color: "#1a1a1a55", letterSpacing: "0.1em" }}>
          sayfaları çevir
        </span>
        <button
          onClick={() => bookRef.current?.pageFlip()?.flipNext()}
          className="journal-nav-btn"
        >
          ›
        </button>
      </div>
    </div>
  );
}
