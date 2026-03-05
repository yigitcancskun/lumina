"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";

const product = {
  name: "Mor Menekşe Sendromu",
  description:
    "Gecenin en dingin anında, ayın suyun yüzeyine bıraktığı ilk ışık gibi — bu kolye, taşıyanına sessiz bir zarafet fısıldar.",
  artisan: {
    name: "Elif Korkmaz",
    location: "İstanbul",
    bio: "12 yıldır el yapımı takı üretiyor. Her parçasına ruhundan bir şey katıyor.",
  },
  moods: ["Zarafet", "Nostalji"],
  image: "/urun_bitmis_hali.png",
  diary: [
    {
      step: 1,
      image: "/urun_yapim_sureci_fotosu.png",
      note: "Bugün telin ilk kıvrımını verdim. Her kolyenin başlangıcı bu an — ham telin arasında bir fikir çakıyor. Mor menekşenin yaprak damarlarını düşünerek formu çizmeye başladım.",
    },
    {
      step: 2,
      image: "/urun_yapim_sureci_fotosu_2.png",
      note: "Taşları tek tek oturttum. Her birini ışığa tutup en doğru açıyı arıyorum. Bazıları hemen kabul ediyor yerini, bazılarıyla biraz daha konuşmak gerekiyor.",
    },
    {
      step: 3,
      image: "/urun_yapim_sureci_fotosu_panda.png",
      note: "Detay çalışması… En sevdiğim kısım burası. Kolyenin karakteri bu aşamada ortaya çıkıyor. Küçük dokunuşlar, büyük farklar yaratıyor.",
    },
    {
      step: 4,
      image: "/urun_bitmis_hali.png",
      note: "Ve işte karşınızda — Mor Menekşe Sendromu. Son halini gördüğümde her seferinde aynı duyguyu yaşıyorum: gurur, heyecan ve biraz da hüzün. Çünkü artık benden ayrılma vakti.",
    },
  ],
};

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
};

const heading: React.CSSProperties = { fontFamily: "var(--font-playfair), 'Playfair Display', serif" };
const body: React.CSSProperties = { fontFamily: "var(--font-inter), 'Inter', system-ui, sans-serif" };

export default function ProductPage() {
  return (
    <div style={{ background: "#f0ebe3", color: "#1a1a1a", minHeight: "100vh", ...body }}>

      {/* ── Navbar ── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "20px 40px",
        background: "rgba(240,235,227,0.85)", backdropFilter: "blur(12px)",
      }}>
        <a href="/discover" style={{ display: "flex", alignItems: "center", gap: "8px", color: "#1a1a1a88", textDecoration: "none" }}>
          <ArrowLeft size={18} />
          <span style={{ fontSize: "14px", fontWeight: 500, ...body }}>Galeriye Dön</span>
        </a>
        <a href="/" style={{ position: "absolute", left: "50%", transform: "translateX(-50%)" }}>
          <img src="/madeforyou-icon-1024x1024.png" alt="Made For You" width={44} height={44} style={{ objectFit: "contain", borderRadius: "10px" }} />
        </a>
        <a href="/onboarding" style={{
          fontSize: "14px", fontWeight: 600, padding: "8px 20px",
          borderRadius: "9999px", border: "1px solid #1a1a1a33",
          textDecoration: "none", color: "#1a1a1a",
        }}>
          ÜRETİCİLERİMİZE KATIL
        </a>
      </nav>

      {/* ── Hero: Product Image ── */}
      <section style={{
        height: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        position: "relative",
      }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{ position: "relative", width: "600px", height: "600px" }}
        >
          <Image src={product.image} alt={product.name} fill style={{ objectFit: "contain" }} priority />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.8 }}
          style={{
            position: "absolute", bottom: "48px", left: "50%", transform: "translateX(-50%)",
            display: "flex", flexDirection: "column", alignItems: "center", gap: "12px",
          }}
        >
          <span style={{ fontSize: "11px", letterSpacing: "0.3em", textTransform: "uppercase", color: "#1a1a1a55", ...body }}>
            Aşağı kaydır
          </span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
            style={{ width: "1px", height: "32px", background: "#1a1a1a33" }}
          />
        </motion.div>
      </section>

      {/* ── Product Info ── */}
      <section style={{ padding: "120px 40px", textAlign: "center" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          {/* Moods */}
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.5 }}
            custom={0} variants={fadeUp}
            style={{ display: "flex", justifyContent: "center", gap: "12px", marginBottom: "40px" }}
          >
            {product.moods.map((mood) => (
              <span key={mood} style={{
                fontSize: "12px", fontWeight: 500, letterSpacing: "0.2em", textTransform: "uppercase",
                padding: "8px 20px", borderRadius: "9999px", border: "1px solid #1a1a1a22", color: "#1a1a1a88", ...body,
              }}>
                {mood}
              </span>
            ))}
          </motion.div>

          {/* Name */}
          <motion.h1
            initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.5 }}
            custom={1} variants={fadeUp}
            style={{ fontSize: "clamp(48px, 6vw, 80px)", fontWeight: 700, lineHeight: 1.05, marginBottom: "32px", ...heading }}
          >
            {product.name}
          </motion.h1>

          {/* Description */}
          <motion.p
            initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.5 }}
            custom={2} variants={fadeUp}
            style={{ fontSize: "20px", lineHeight: 1.7, color: "#1a1a1a88", maxWidth: "600px", margin: "0 auto 56px", ...body }}
          >
            {product.description}
          </motion.p>

          {/* Artisan */}
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.5 }}
            custom={3} variants={fadeUp}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: "16px",
              paddingTop: "32px", borderTop: "1px solid #1a1a1a12", maxWidth: "500px", margin: "0 auto",
            }}
          >
            <div style={{
              width: "48px", height: "48px", borderRadius: "50%", background: "#1a1a1a0d",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", fontWeight: 600, flexShrink: 0,
            }}>
              {product.artisan.name.charAt(0)}
            </div>
            <div style={{ textAlign: "left" }}>
              <p style={{ fontWeight: 600, fontSize: "16px", margin: 0, ...body }}>{product.artisan.name}</p>
              <p style={{ fontSize: "13px", color: "#1a1a1a66", margin: 0, ...body }}>
                {product.artisan.location} · {product.artisan.bio}
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Divider ── */}
      <div style={{ maxWidth: "160px", margin: "0 auto", borderTop: "1px solid #1a1a1a10" }} />

      {/* ── Craft Diary ── */}
      <section style={{ padding: "120px 40px" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          {/* Header */}
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.5 }}
            style={{ textAlign: "center", marginBottom: "80px" }}>
            <motion.span custom={0} variants={fadeUp}
              style={{ display: "block", fontSize: "11px", fontWeight: 500, letterSpacing: "0.3em", textTransform: "uppercase", color: "#1a1a1a55", marginBottom: "16px", ...body }}>
              Zanaatkârın günlüğünden
            </motion.span>
            <motion.h2 custom={1} variants={fadeUp}
              style={{ fontSize: "clamp(32px, 4vw, 52px)", fontWeight: 700, ...heading }}>
              Yapım Günlüğü
            </motion.h2>
          </motion.div>

          {/* Diary Entries */}
          <div style={{ display: "flex", flexDirection: "column", gap: "100px" }}>
            {product.diary.map((entry, i) => (
              <motion.div
                key={entry.step}
                initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }}
                custom={0} variants={fadeUp}
                style={{
                  display: "flex", flexDirection: i % 2 === 1 ? "row-reverse" : "row",
                  gap: "60px", alignItems: "center",
                }}
              >
                {/* Image */}
                <div style={{ flex: "1 1 50%", position: "relative", aspectRatio: "4/3", borderRadius: "16px", overflow: "hidden" }}>
                  <Image
                    src={entry.image}
                    alt={`Yapım aşaması ${entry.step}`}
                    fill
                    style={{
                      objectFit: "cover",
                      objectPosition: (entry.step === 1 || entry.step === 3) ? "center 100%" : entry.step === 4 ? "center 80%" : "center",
                    }}
                  />
                </div>

                {/* Text */}
                <div style={{
                  flex: "1 1 50%", display: "flex", flexDirection: "column", gap: "16px",
                  textAlign: i % 2 === 1 ? "right" : "left",
                }}>
                  <span style={{ fontSize: "12px", fontWeight: 600, letterSpacing: "0.2em", textTransform: "uppercase", color: "#1a1a1a44", ...body }}>
                    Adım {entry.step} / {product.diary.length}
                  </span>
                  <p style={{ fontSize: "18px", lineHeight: 1.7, fontStyle: "italic", ...body }}>
                    &ldquo;{entry.note}&rdquo;
                  </p>
                  <p style={{ fontSize: "13px", color: "#1a1a1a55", ...body }}>
                    — {product.artisan.name}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer CTA ── */}
      <section style={{ padding: "120px 40px", display: "flex", flexDirection: "column", alignItems: "center", gap: "40px" }}>
        <motion.h2
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{ fontSize: "clamp(36px, 5vw, 60px)", fontWeight: 700, textAlign: "center", ...heading }}
        >
          Bu hikaye seni bekliyordu.
        </motion.h2>
        <motion.a
          href="#"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            padding: "20px 56px", fontSize: "20px", fontWeight: 500, ...body,
            borderRadius: "9999px", background: "#1a1a1a", color: "#f0ebe3",
            textDecoration: "none", transition: "transform 0.3s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
          Sipariş Ver
        </motion.a>
      </section>
    </div>
  );
}
