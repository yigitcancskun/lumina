"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

/* ── Fonts ── */
const poppins: React.CSSProperties = {
  fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
};

/* ── Tech stack ── */
const techStack = [
  { label: "Next.js 16 + React 19", desc: "App Router, TypeScript, Framer Motion ile scroll-driven animasyonlar ve interaktif sayfa çevirme", tag: "Frontend" },
  { label: "FastAPI", desc: "Async Python backend — onboarding, hikaye üretimi, WhatsApp webhook ve token bazlı erişim endpoint'leri", tag: "Backend" },
  { label: "LangChain + OpenAI GPT", desc: "LCEL chain ile RAG tabanlı hikaye üretimi, duygu analizi ve mesaj sınıflandırma (günlük vs. empati)", tag: "AI" },
  { label: "ChromaDB", desc: "Kişilik profili, geçmiş hikayeler ve onboarding verileri için vektör veritabanı — text-embedding-3-large ile semantik arama", tag: "AI" },
  { label: "Twilio WhatsApp + Whisper", desc: "State machine tabanlı WhatsApp entegrasyonu — fotoğraf indirme, sesli mesaj transkripsiyon, interaktif buton menüleri", tag: "Entegrasyon" },
  { label: "SQLite + Resend", desc: "6 tablo ile üretici, günlük, ürün ve token yönetimi. Resend API ile alıcıya kişisel hikaye mektubu e-posta gönderimi", tag: "Altyapı" },
];

export default function LandingPage() {
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  const router = useRouter();
  const heroRef = useRef<HTMLElement>(null);

  return (
    <div style={{ background: "#000", color: "#fff", minHeight: "100vh", ...poppins }}>

      {/* ═══════════ HERO SECTION ═══════════ */}
      <section ref={heroRef} style={{
        position: "relative",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        padding: "40px 24px",
      }}>

        {/* ── Background image ── */}
        <div style={{
          position: "absolute", inset: 0, zIndex: 0,
          backgroundImage: "url('/bckgrnd.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }} />
        {/* ── Dark overlay for readability ── */}
        <div style={{
          position: "absolute", inset: 0, zIndex: 0,
          background: "rgba(0,0,0,0.55)",
        }} />

        {/* ── Layer 4: Content (staggered) ── */}

        {/* Title — Logo only */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{
            position: "relative", zIndex: 2,
            display: "flex", alignItems: "center", justifyContent: "center",
            marginBottom: 16,
          }}
        >
          <img
            src="/Lumina.png"
            alt="Lumina"
            style={{
              height: "clamp(160px, 30vw, 480px)",
              width: "clamp(160px, 30vw, 480px)",
              objectFit: "contain",
              borderRadius: "18%",
            }}
          />
        </motion.div>

        {/* Subtitle — delay 0.4s */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.55, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{
            position: "relative", zIndex: 2,
            fontSize: "clamp(18px, 2.5vw, 30px)",
            fontWeight: 400,
            color: "rgba(255,255,255,0.45)",
            textAlign: "center",
            marginBottom: 56,
          }}
        >
          AI-Native B2C Artisan Marketplace
        </motion.p>

        {/* CTA — delay 0.7s, glow effect */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{ position: "relative", zIndex: 2, textAlign: "center" }}
        >
          <button
            onClick={() => setDemoModalOpen(true)}
            className="btn-glow"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "20px 60px",
              fontSize: "22px",
              fontWeight: 500,
              background: "#fff",
              color: "#000",
              borderRadius: "9999px",
              border: "none",
              cursor: "pointer",
              transition: "transform 0.3s, box-shadow 0.3s",
              ...poppins,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.05)";
              e.currentTarget.style.boxShadow = "0 0 30px rgba(180,140,80,0.4), 0 8px 30px rgba(255,255,255,0.15)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
              e.currentTarget.style.boxShadow = "";
            }}
          >
            Demo&apos;muzu Deneyin
          </button>
        </motion.div>

        {/* Scroll down indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.2 }}
          style={{
            position: "absolute",
            bottom: 36,
            zIndex: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            cursor: "pointer",
          }}
          onClick={() => {
            document.getElementById("features")?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)", letterSpacing: "0.15em", textTransform: "uppercase" }}>
            Aşağıya Kaydır
          </p>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </motion.div>
        </motion.div>
      </section>

      {/* ═══════════ HOW IT WORKS ═══════════ */}
      <section id="features" style={{ background: "#000", padding: "120px 40px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.6 }}>
            <p style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.25em", textTransform: "uppercase", color: "#b48c50", marginBottom: 20 }}>Nasıl Çalışır?</p>
            <h2 style={{ fontSize: "clamp(30px, 4vw, 52px)", fontWeight: 500, lineHeight: 1.2, color: "#fff", marginBottom: 80 }}>
              Üç adımda<br /><span style={{ color: "rgba(255,255,255,0.3)" }}>hikayeni keşfet.</span>
            </h2>
          </motion.div>
          {[
            { n: "01", title: "Zanaatkâr WhatsApp'tan yazar.", desc: "Üretici, günlük üretim notlarını ve fotoğraflarını WhatsApp üzerinden Lumina AI'ya gönderir. Sesli mesajlar Whisper ile yazıya çevrilir." },
            { n: "02", title: "RAG pipeline hikayeye dönüştürür.", desc: "ChromaDB'deki kişilik profili ve geçmiş hikayeler bağlam olarak alınır, LangChain + GPT ile zanaatkârın kendi sesinde şiirsel bir günlük girdisi üretilir." },
            { n: "03", title: "Alıcı interaktif kitapta okur.", desc: "Her ürünün yapım süreci sayfa sayfa çevrilebilen bir günlük kitabında sunulur. Duygu etiketleri, fotoğraflar ve hikayeler tek bir deneyimde birleşir." },
          ].map((step, i) => (
            <motion.div
              key={step.n}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              style={{
                display: "flex",
                gap: 48,
                paddingBottom: i < 2 ? 56 : 0,
                marginBottom: i < 2 ? 56 : 0,
                borderBottom: i < 2 ? "1px solid rgba(255,255,255,0.06)" : "none",
                alignItems: "flex-start",
              }}
            >
              <span style={{ fontSize: "clamp(40px, 5vw, 72px)", fontWeight: 700, color: "rgba(255,255,255,0.06)", lineHeight: 1, flexShrink: 0, width: 72, textAlign: "right" }}>{step.n}</span>
              <div>
                <p style={{ fontSize: "clamp(17px, 2vw, 21px)", fontWeight: 500, color: "#fff", marginBottom: 10, lineHeight: 1.3 }}>{step.title}</p>
                <p style={{ fontSize: "15px", color: "rgba(255,255,255,0.38)", lineHeight: 1.8 }}>{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══════════ WHO IS IT FOR ═══════════ */}
      <section style={{ background: "#000", padding: "120px 40px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.6 }}>
            <p style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.25em", textTransform: "uppercase", color: "#b48c50", marginBottom: 20 }}>Kim İçin?</p>
            <h2 style={{ fontSize: "clamp(30px, 4vw, 52px)", fontWeight: 500, lineHeight: 1.2, color: "#fff", marginBottom: 64 }}>
              El emeğine değer veren<br /><span style={{ color: "rgba(255,255,255,0.3)" }}>herkes için.</span>
            </h2>
          </motion.div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 2 }}>
            {[
              { label: "Zanaatkârlar", desc: "WhatsApp'tan günlük tut, AI seninle birlikte yazar. 5 kişilik soruyla hikaye sesin oluşturulur, her günlük girdisi sana ait kalır." },
              { label: "Alıcılar", desc: "Ürünü almadan önce kimin yaptığını, hangi duyguyla yaptığını öğren. Token bazlı kişisel hikaye mektubu ile ürünün sana gelir." },
              { label: "Platformlar & Markalar", desc: "El yapımı ürün satan platformlara hikaye altyapısı sun. API entegrasyonu ile her ürünün arkasına bir anlatı ekle." },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                style={{
                  padding: "36px 30px",
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: 2,
                  transition: "background 0.2s",
                }}
                onHoverStart={(e) => { (e.target as HTMLElement).style.background = "rgba(255,255,255,0.04)"; }}
                onHoverEnd={(e) => { (e.target as HTMLElement).style.background = "rgba(255,255,255,0.02)"; }}
              >
                <p style={{ fontSize: "18px", fontWeight: 500, color: "#fff", marginBottom: 12 }}>{item.label}</p>
                <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.38)", lineHeight: 1.75 }}>{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ TECH ═══════════ */}
      <section id="tech" style={{ background: "#000", padding: "120px 40px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.6 }}>
            <p style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.25em", textTransform: "uppercase", color: "#b48c50", marginBottom: 20 }}>Teknoloji</p>
            <h2 style={{ fontSize: "clamp(30px, 4vw, 52px)", fontWeight: 500, lineHeight: 1.2, color: "#fff", marginBottom: 64 }}>
              Modern bir stack,<br /><span style={{ color: "rgba(255,255,255,0.3)" }}>insani bir amaç için.</span>
            </h2>
          </motion.div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 2 }}>
            {techStack.map((tech, i) => (
              <motion.div
                key={tech.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: i * 0.07 }}
                style={{
                  padding: "28px 24px",
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: 2,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                  <p style={{ fontSize: "15px", fontWeight: 600, color: "#fff" }}>{tech.label}</p>
                  <span style={{ fontSize: "10px", fontWeight: 500, color: "#b48c50", background: "rgba(180,140,80,0.08)", borderRadius: "9999px", padding: "3px 10px", border: "1px solid rgba(180,140,80,0.18)", flexShrink: 0 }}>{tech.tag}</span>
                </div>
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.38)" }}>{tech.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ TEAM ═══════════ */}
      <section id="ekip" style={{ background: "#000", padding: "120px 40px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.6 }}>
            <p style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.25em", textTransform: "uppercase", color: "#b48c50", marginBottom: 20 }}>Ekip</p>
            <h2 style={{ fontSize: "clamp(30px, 4vw, 52px)", fontWeight: 500, lineHeight: 1.2, color: "#fff", marginBottom: 64 }}>
              Küçük bir ekip,<br /><span style={{ color: "rgba(255,255,255,0.3)" }}>büyük bir vizyon.</span>
            </h2>
          </motion.div>
          <div style={{ display: "flex", flexDirection: "column", gap: 2, maxWidth: 500 }}>
            {[
              { name: "Yiğitcan Coşkun", role: "Founder & CTO" },
              { name: "Güneş Doğan", role: "CEO" },
              { name: "İrem Dan", role: "CMO" },
              { name: "Samet Çevik", role: "CPO" },
              { name: "Ecrin Karabayraktar", role: "CGO" },
            ].map((member, i) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "24px 28px",
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: 2,
                }}
              >
                <p style={{ fontSize: "17px", fontWeight: 500, color: "#fff" }}>{member.name}</p>
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.3)" }}>{member.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ WHAT WE OFFER ═══════════ */}
      <section id="sunduk" style={{ background: "#000", padding: "120px 40px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.6 }}>
            <p style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.25em", textTransform: "uppercase", color: "#b48c50", marginBottom: 20 }}>Sunduklarımız</p>
            <h2 style={{ fontSize: "clamp(30px, 4vw, 52px)", fontWeight: 500, lineHeight: 1.2, color: "#fff", marginBottom: 64 }}>
              Şu an MVP&apos;de<br /><span style={{ color: "rgba(255,255,255,0.3)" }}>neler var?</span>
            </h2>
          </motion.div>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {[
              { title: "RAG ile Hikaye Üretimi", desc: "Zanaatkârın ham notları, ChromaDB'den çekilen kişilik profili ve geçmiş hikayelerle birleştirilerek LangChain LCEL chain üzerinden GPT'ye gönderiliyor. Çıktı: zanaatkârın kendi sesinde, şiirsel Türkçe günlük girdisi.", tag: "AI" },
              { title: "Duygu Analizi", desc: "Her üretilen hikayeden otomatik olarak 2-3 duygu etiketi çıkarılıyor: sabır, tutku, huzur, gurur, merak, melankoli... Ürünlerin ruhunu tek bakışta hisset.", tag: "AI" },
              { title: "WhatsApp Entegrasyonu", desc: "Twilio üzerinden state machine tabanlı konuşma akışı. Zanaatkâr metin, fotoğraf veya sesli mesaj gönderiyor. Fotoğraflar indirilip saklanıyor, sesli mesajlar Whisper ile yazıya çevriliyor.", tag: "Entegrasyon" },
              { title: "Zanaatkâr Onboarding", desc: "3 adımlı kayıt sihirbazı: isim/telefon, 5 kişilik sorusu (başlatan an, üretmeyen gün, ellerin bildiği...) ve KVKK onayı. Profil + kişilik vektörleri ChromaDB'ye yazılıyor.", tag: "Deneyim" },
              { title: "Scroll Video Deneyimi", desc: "320 JPEG karelik canvas animasyonu. Kullanıcı scroll ettikçe ürünün yapım süreci kare kare ilerliyor — sinematik, interaktif bir anlatım.", tag: "Frontend" },
              { title: "İnteraktif Günlük Kitabı", desc: "react-pageflip ile sayfa çevirmeli kitap deneyimi: kapak, fotoğraf sayfaları, hikaye sayfaları (drop cap, duygu etiketleri), paylaşım sayfası. Gerçek veriden besleniyor.", tag: "Frontend" },
              { title: "Ürün Keşif Kanvası", desc: "3000x3000px sürüklenebilir, yakınlaştırılabilir kanvas galeri. Ürünler havada süzülüyor, hover'da ışıldıyor. Tıkla → üreticinin günlük kitabına git.", tag: "Frontend" },
              { title: "Token Bazlı Hikaye Erişimi", desc: "Ürün tamamlandığında alıcıya Resend API ile e-posta gönderiliyor. URL-safe token ile kişisel hikaye sayfasına erişim — scroll video + keşif deneyimi.", tag: "Altyapı" },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                style={{
                  display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 24,
                  padding: "28px 28px",
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: 2,
                }}
              >
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: "17px", fontWeight: 500, color: "#fff", marginBottom: 8 }}>{item.title}</p>
                  <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.35)", lineHeight: 1.7 }}>{item.desc}</p>
                </div>
                <span style={{ fontSize: "10px", fontWeight: 500, color: "#b48c50", background: "rgba(180,140,80,0.08)", borderRadius: "9999px", padding: "4px 12px", border: "1px solid rgba(180,140,80,0.18)", flexShrink: 0, marginTop: 2 }}>{item.tag}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ COMING SOON ═══════════ */}
      <section id="sunacak" style={{ background: "#000", padding: "120px 40px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.6 }}>
            <p style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.25em", textTransform: "uppercase", color: "#b48c50", marginBottom: 20 }}>Sunacaklarımız</p>
            <h2 style={{ fontSize: "clamp(30px, 4vw, 52px)", fontWeight: 500, lineHeight: 1.2, color: "#fff", marginBottom: 64 }}>
              Üzerinde çalıştığımız<br /><span style={{ color: "rgba(255,255,255,0.3)" }}>yeni özellikler.</span>
            </h2>
          </motion.div>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {[
              { title: "Vision AI ile Aşama Tanıma", desc: "Zanaatkâr fotoğraf gönderdiğinde, vision model otomatik olarak üretim aşamasını (hamur, şekillendirme, kurutma, sırlama...) tanıyacak. Timeline kendiliğinden oluşacak.", tag: "AI" },
              { title: "Alıcıya Özel Hikaye Mektubu", desc: "Satın alma anında alıcının ilgi alanlarına göre kişiselleştirilmiş hikaye mektubu üretilecek. Consumer onboarding verileri (stil tercihi, ilgi alanları) ile her mektup benzersiz olacak.", tag: "Deneyim" },
              { title: "Otomatik Video Hikaye", desc: "Zanaatkârın WhatsApp'tan gönderdiği fotoğraflardan otomatik kısa video oluşturma. Her ürünün görsel bir zaman çizelgesi olacak.", tag: "Video" },
              { title: "Kişiselleştirilmiş Keşif", desc: "Consumer onboarding'deki tercihler (hediye önceliği, etkilenme faktörleri, stil) ile ürün önerme ve filtreleme. Keşif kanvasında sana özel sıralama.", tag: "Öneri" },
              { title: "Çoklu Dil Desteği", desc: "Hikaye üretim pipeline'ına İngilizce ve diğer diller eklenecek. Aynı zanaatkârın hikayesi farklı dillerde, aynı ses tonuyla.", tag: "Altyapı" },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                style={{
                  display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 24,
                  padding: "28px 28px",
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: 2,
                }}
              >
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: "17px", fontWeight: 500, color: "#fff", marginBottom: 8 }}>{item.title}</p>
                  <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.35)", lineHeight: 1.7 }}>{item.desc}</p>
                </div>
                <span style={{ fontSize: "10px", fontWeight: 500, color: "#b48c50", background: "rgba(180,140,80,0.08)", borderRadius: "9999px", padding: "4px 12px", border: "1px solid rgba(180,140,80,0.18)", flexShrink: 0, marginTop: 2 }}>{item.tag}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ CONTACT ═══════════ */}
      <section id="iletisim" style={{ background: "#000", padding: "120px 40px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ maxWidth: 520, margin: "0 auto" }}>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.6 }}>
            <p style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.25em", textTransform: "uppercase", color: "#b48c50", marginBottom: 20 }}>İletişim</p>
            <h2 style={{ fontSize: "clamp(30px, 4vw, 52px)", fontWeight: 500, lineHeight: 1.2, color: "#fff", marginBottom: 14 }}>
              Bir şeyler mi<br />sormak istiyorsun?
            </h2>
            <p style={{ fontSize: "16px", color: "rgba(255,255,255,0.38)", lineHeight: 1.75, marginBottom: 56 }}>
              Bize ulaş, en kısa sürede dönelim.
            </p>
          </motion.div>
          {formSubmitted ? (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
              <p style={{ fontSize: "20px", color: "#fff", fontWeight: 500, marginBottom: 8 }}>Mesajın alındı.</p>
              <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.38)" }}>En kısa sürede geri döneceğiz.</p>
            </motion.div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setFormSubmitted(true); }} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "rgba(255,255,255,0.35)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 10 }}>Ad Soyad</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                  placeholder="Adın ve soyadın"
                  style={{ width: "100%", padding: "14px 18px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 4, color: "#fff", fontSize: "15px", outline: "none", boxSizing: "border-box", transition: "border-color 0.2s", ...poppins }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.28)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "rgba(255,255,255,0.35)", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 10 }}>E-posta</label>
                <input
                  type="email"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  required
                  placeholder="eposta@ornek.com"
                  style={{ width: "100%", padding: "14px 18px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 4, color: "#fff", fontSize: "15px", outline: "none", boxSizing: "border-box", transition: "border-color 0.2s", ...poppins }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.28)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")}
                />
              </div>
              <button
                type="submit"
                style={{ marginTop: 8, padding: "14px 40px", background: "#fff", color: "#000", fontSize: "15px", fontWeight: 500, borderRadius: "9999px", border: "none", cursor: "pointer", alignSelf: "flex-start", transition: "opacity 0.2s", ...poppins }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.82")}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
              >
                Gönder
              </button>
            </form>
          )}
        </div>
      </section>

      {/* ═══════════ DEMO SEÇIM MODALI ═══════════ */}
      <AnimatePresence>
        {demoModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setDemoModalOpen(false)}
            style={{
              position: "fixed", inset: 0, zIndex: 200,
              background: "rgba(0,0,0,0.85)",
              backdropFilter: "blur(12px)",
              display: "flex", alignItems: "center", justifyContent: "center",
              padding: 24,
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "#0a0a0a",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 24,
                padding: "48px 40px",
                maxWidth: 480,
                width: "100%",
                textAlign: "center",
                ...poppins,
              }}
            >
              {/* Kapat */}
              <button
                onClick={() => setDemoModalOpen(false)}
                style={{
                  position: "absolute" as const,
                  top: 20, right: 24,
                  background: "none", border: "none", color: "rgba(255,255,255,0.3)",
                  fontSize: 22, cursor: "pointer",
                }}
              >✕</button>

              <div style={{ marginBottom: 8 }}>
                <img src="/Lumina.png" alt="Lumina" style={{ height: 52, width: 52, borderRadius: 14, objectFit: "contain" }} />
              </div>
              <h2 style={{ fontSize: 26, fontWeight: 600, color: "#fff", marginBottom: 10 }}>
                Deneyimi Seç
              </h2>
              <p style={{ fontSize: 15, color: "rgba(255,255,255,0.4)", marginBottom: 40, lineHeight: 1.6 }}>
                Lumina&apos;yı hangi taraftan keşfetmek istersin?
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {/* Üretici */}
                <button
                  onClick={() => { setDemoModalOpen(false); router.push("/producer-demo"); }}
                  style={{
                    padding: "18px 28px",
                    background: "rgba(180,140,80,0.1)",
                    border: "1px solid rgba(180,140,80,0.3)",
                    borderRadius: 14,
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "background 0.2s, border-color 0.2s",
                    ...poppins,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(180,140,80,0.18)";
                    e.currentTarget.style.borderColor = "rgba(180,140,80,0.6)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(180,140,80,0.1)";
                    e.currentTarget.style.borderColor = "rgba(180,140,80,0.3)";
                  }}
                >
                  <p style={{ color: "#b48c50", fontSize: 13, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>
                    Üretici Deneyimi
                  </p>
                  <p style={{ color: "#fff", fontSize: 16, fontWeight: 500, marginBottom: 4 }}>
                    WhatsApp ile günlük tut
                  </p>
                  <p style={{ color: "rgba(255,255,255,0.38)", fontSize: 13, lineHeight: 1.5 }}>
                    Bir zanaatkâr gibi Lumina AI&apos;ya mesaj at, hikayelerini oluştur.
                  </p>
                </button>

                {/* Tüketici */}
                <button
                  onClick={() => { setDemoModalOpen(false); router.push("/demo"); }}
                  style={{
                    padding: "18px 28px",
                    background: "rgba(138,92,198,0.1)",
                    border: "1px solid rgba(138,92,198,0.3)",
                    borderRadius: 14,
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "background 0.2s, border-color 0.2s",
                    ...poppins,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(138,92,198,0.18)";
                    e.currentTarget.style.borderColor = "rgba(138,92,198,0.6)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(138,92,198,0.1)";
                    e.currentTarget.style.borderColor = "rgba(138,92,198,0.3)";
                  }}
                >
                  <p style={{ color: "#8a5cc6", fontSize: 13, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>
                    Tüketici Deneyimi
                  </p>
                  <p style={{ color: "#fff", fontSize: 16, fontWeight: 500, marginBottom: 4 }}>
                    Hikayeleri keşfet
                  </p>
                  <p style={{ color: "rgba(255,255,255,0.38)", fontSize: 13, lineHeight: 1.5 }}>
                    Ürünlerin arkasındaki hikayeleri scroll deneyimiyle yaşa.
                  </p>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════════ FOOTER ═══════════ */}
      <section id="footer" style={{ padding: "32px 40px", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <img src="/Lumina.png" alt="Lumina" style={{ height: 20, width: 20, objectFit: "contain", borderRadius: 5, opacity: 0.4 }} />
          <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.2)", fontFamily: "var(--font-rajdhani)" }}>lumina.</span>
        </div>
        <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.2)" }}>2026</p>
      </section>

    </div>
  );
}
