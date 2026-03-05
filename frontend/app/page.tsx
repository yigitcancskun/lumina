"use client";

import { useState } from "react";
import { motion } from "framer-motion";

/* ── Fonts ── */
const poppins: React.CSSProperties = {
  fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
};

/* ── Nav links ── */
const navLinks = [
  { label: "Hakkımızda", href: "#features" },
  { label: "Demo", href: "/demo" },
  { label: "Günlükler", href: "/journal" },
  { label: "Teknoloji", href: "#tech" },
  { label: "İletişim", href: "#footer" },
];

/* ── Tech stack ── */
const techStack = [
  { label: "Next.js 16", desc: "React 19 ile full-stack frontend", tag: "Frontend" },
  { label: "FastAPI", desc: "Async Python backend", tag: "Backend" },
  { label: "LangChain + GPT-4o", desc: "RAG pipeline ile hikaye üretimi", tag: "AI" },
  { label: "ChromaDB", desc: "Vektör veritabanı, semantik arama", tag: "AI" },
  { label: "SQLite", desc: "Üretici profilleri + günlük kayıtları", tag: "Database" },
  { label: "Framer Motion", desc: "Scroll-scrubbed animasyonlar", tag: "Frontend" },
];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div style={{ background: "#000", color: "#fff", minHeight: "100vh", ...poppins }}>

      {/* ═══════════ NAVBAR ═══════════ */}
      <nav style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 40px",
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: "rgba(0,0,0,0.85)",
        backdropFilter: "blur(12px)",
      }}>
        {/* Logo */}
        <a href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
          <img
            src="/madeforyou-icon-1024x1024.png"
            alt="Made For You"
            style={{ height: 38, width: 38, objectFit: "contain", borderRadius: 9 }}
          />
          <span style={{
            fontFamily: "var(--font-rajdhani)",
            fontSize: "22px",
            fontWeight: 500,
            color: "#ffffff",
            letterSpacing: "0.01em",
            lineHeight: 1.1,
          }}>
            made for you.
          </span>
        </a>

        {/* Desktop links */}
        <div style={{ display: "flex", gap: "36px", alignItems: "center" }} className="nav-desktop">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              style={{
                fontSize: "14px",
                color: "rgba(255,255,255,0.55)",
                transition: "color 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.55)")}
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Hamburger (mobile) */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="nav-hamburger"
          style={{
            display: "none",
            background: "none",
            border: "none",
            color: "#fff",
            fontSize: "24px",
            cursor: "pointer",
            padding: "8px",
          }}
          aria-label="Menü"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0,0,0,0.97)",
          zIndex: 99,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "24px",
        }}>
          <button
            onClick={() => setMenuOpen(false)}
            style={{
              position: "absolute", top: 28, right: 40,
              background: "none", border: "none", color: "#fff",
              fontSize: "28px", cursor: "pointer",
            }}
          >
            ✕
          </button>
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              style={{ fontSize: "20px", color: "rgba(255,255,255,0.7)" }}
            >
              {link.label}
            </a>
          ))}
        </div>
      )}

      {/* ═══════════ HERO SECTION ═══════════ */}
      <section style={{
        position: "relative",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        padding: "40px 24px",
      }}>

        {/* ── Layer 1: Dot grid pattern ── */}
        <div className="dot-grid" style={{
          position: "absolute", inset: 0, zIndex: 0,
        }} />

        {/* ── Layer 2: Animated glow orbs ── */}
        <div style={{
          position: "absolute", top: "15%", left: "20%", width: 500, height: 500,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(180,140,80,0.15) 0%, transparent 70%)",
          filter: "blur(80px)",
          animation: "hero-orb-1 12s ease-in-out infinite",
          zIndex: 0,
        }} />
        <div style={{
          position: "absolute", top: "40%", right: "15%", width: 400, height: 400,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(138,92,198,0.12) 0%, transparent 70%)",
          filter: "blur(80px)",
          animation: "hero-orb-2 15s ease-in-out infinite",
          zIndex: 0,
        }} />
        <div style={{
          position: "absolute", bottom: "10%", left: "40%", width: 350, height: 350,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(200,100,50,0.1) 0%, transparent 70%)",
          filter: "blur(80px)",
          animation: "hero-orb-3 18s ease-in-out infinite",
          zIndex: 0,
        }} />

        {/* ── Layer 3: Floating artisan photos ── */}
        {/* Left card */}
        <div style={{
          position: "absolute", left: "5%", top: "22%", zIndex: 1,
          animation: "float-card-1 6s ease-in-out infinite",
          opacity: 0.75,
        }}>
          <div style={{
            width: 200, height: 260,
            borderRadius: 18,
            overflow: "hidden",
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.1)",
            backdropFilter: "blur(8px)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
          }}>
            <img src="/pexels-tkirkgoz-17368204.jpg" alt="Zanaatkâr" style={{ width: "100%", height: 190, objectFit: "cover" }} />
            <div style={{ padding: "12px 14px" }}>
              <p style={{ fontSize: "11px", fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>El Emeği</p>
              <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.35)", marginTop: 2 }}>Zanaatkâr Atölyesi</p>
            </div>
          </div>
        </div>

        {/* Right card */}
        <div style={{
          position: "absolute", right: "5%", top: "28%", zIndex: 1,
          animation: "float-card-2 7s ease-in-out infinite",
          opacity: 0.75,
        }}>
          <div style={{
            width: 200, height: 260,
            borderRadius: 18,
            overflow: "hidden",
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.1)",
            backdropFilter: "blur(8px)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
          }}>
            <img src="/pexels-mykon-30070220.jpg" alt="Zanaatkâr" style={{ width: "100%", height: 190, objectFit: "cover" }} />
            <div style={{ padding: "12px 14px" }}>
              <p style={{ fontSize: "11px", fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>Yapım Süreci</p>
              <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.35)", marginTop: 2 }}>Her Detay Önemli</p>
            </div>
          </div>
        </div>

        {/* Bottom-right card */}
        <div style={{
          position: "absolute", right: "12%", bottom: "12%", zIndex: 1,
          animation: "float-card-3 8s ease-in-out infinite",
          opacity: 0.65,
        }}>
          <div style={{
            width: 180, height: 240,
            borderRadius: 16,
            overflow: "hidden",
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.1)",
            backdropFilter: "blur(8px)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
          }}>
            <img src="/pexels-yasin-onus-520099596-34470066.jpg" alt="Zanaatkâr" style={{ width: "100%", height: 170, objectFit: "cover" }} />
            <div style={{ padding: "12px 14px" }}>
              <p style={{ fontSize: "11px", fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>Hikâye</p>
              <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.35)", marginTop: 2 }}>Senin İçin Yapıldı</p>
            </div>
          </div>
        </div>

        {/* ── Layer 4: Content (staggered) ── */}

        {/* Badge — delay 0s */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{ position: "relative", zIndex: 2, textAlign: "center", marginBottom: 24 }}
        >
          <span style={{
            display: "inline-block",
            fontSize: "11px",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.35)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "9999px",
            padding: "6px 18px",
          }}>
            MVP Yayında
          </span>
        </motion.div>

        {/* Title — delay 0.2s */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{
            position: "relative", zIndex: 2,
            display: "flex", alignItems: "center", justifyContent: "center",
            gap: "clamp(16px, 2vw, 32px)",
            marginBottom: 16,
          }}
        >
          <img
            src="/madeforyou-icon-1024x1024.png"
            alt="Made For You"
            style={{
              height: "clamp(60px, 8vw, 110px)",
              width: "clamp(60px, 8vw, 110px)",
              objectFit: "contain",
              borderRadius: "18%",
            }}
          />
          <span
            className="gradient-text"
            style={{
              fontFamily: "var(--font-rajdhani)",
              fontSize: "clamp(52px, 9vw, 130px)",
              fontWeight: 600,
              lineHeight: 1,
              letterSpacing: "-0.01em",
            }}
          >
            made for you.
          </span>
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
          Her ürünün bir hikayesi var.
        </motion.p>

        {/* CTA — delay 0.7s, glow effect */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{ position: "relative", zIndex: 2, textAlign: "center" }}
        >
          <a
            href="/demo"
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
              transition: "transform 0.3s, box-shadow 0.3s",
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
          </a>
          <p style={{ marginTop: 16, fontSize: "14px", color: "rgba(255,255,255,0.25)" }}>
            Scroll deneyimi ile başla
          </p>
        </motion.div>
      </section>

      {/* ═══════════ MARQUEE BANNER ═══════════ */}
      <div style={{
        background: "#b48c50",
        color: "#000",
        padding: "14px 0",
        overflow: "hidden",
        whiteSpace: "nowrap",
      }}>
        <div className="animate-marquee" style={{
          display: "inline-flex",
          gap: 60,
          fontSize: "16px",
          fontWeight: 500,
        }}>
          {[...Array(12)].map((_, i) => (
            <span key={i} style={{ flexShrink: 0 }}>
              Yeni! MadeForYou MVP yayında — Zanaatkâr günlükleri, AI hikaye oluşturma, RAG pipeline
            </span>
          ))}
        </div>
      </div>

      {/* ═══════════ FEATURES SECTION ═══════════ */}
      <section id="features" style={{
        background: "#EAEAEA",
        color: "#000",
        borderRadius: "0 0 40px 40px",
        padding: "80px 40px 100px",
      }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", textAlign: "center" }}>

          {/* Heading */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
          >
            <p style={{ fontSize: "20px", fontWeight: 500, color: "rgba(0,0,0,0.4)", marginBottom: 8 }}>
              Made For You
            </p>
            <h2 style={{
              fontSize: "clamp(30px, 4.5vw, 54px)",
              fontWeight: 500,
              lineHeight: 1.2,
              marginBottom: 60,
            }}>
              Zanaatkârın Hikayesi,<br />Senin Eline.
            </h2>
          </motion.div>

          {/* Product image — centered */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
            style={{ marginBottom: 64, display: "flex", justifyContent: "center" }}
          >
            <img
              src="/urun_bitmis_hali.png"
              alt="El yapımı ürün"
              style={{
                width: "100%",
                maxWidth: 560,
                height: "auto",
                borderRadius: 16,
                objectFit: "contain",
              }}
            />
          </motion.div>

          {/* Divider */}
          <div style={{ height: 1, background: "rgba(0,0,0,0.08)", margin: "0 auto 48px", maxWidth: 600 }} />

          {/* Tech stack cards */}
          <div id="tech">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6 }}
            >
              <p style={{
                fontSize: "12px", fontWeight: 600,
                letterSpacing: "0.2em", textTransform: "uppercase",
                color: "rgba(0,0,0,0.3)", marginBottom: 32,
              }}>
                Teknoloji
              </p>
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                gap: 16,
                marginBottom: 64,
                textAlign: "left",
              }}>
                {techStack.map((tech) => (
                  <div
                    key={tech.label}
                    style={{
                      background: "#fff",
                      borderRadius: 16,
                      padding: 24,
                      border: "1px solid rgba(0,0,0,0.06)",
                      transition: "border-color 0.2s",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.15)")}
                    onMouseLeave={(e) => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.06)")}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                      <p style={{ fontSize: "16px", fontWeight: 600, color: "#000" }}>
                        {tech.label}
                      </p>
                      <span style={{
                        fontSize: "10px",
                        fontWeight: 500,
                        color: "rgba(0,0,0,0.4)",
                        background: "rgba(0,0,0,0.04)",
                        borderRadius: "9999px",
                        padding: "3px 10px",
                      }}>
                        {tech.tag}
                      </span>
                    </div>
                    <p style={{ fontSize: "14px", color: "rgba(0,0,0,0.5)" }}>
                      {tech.desc}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Bottom CTA */}
          <a
            href="/demo"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "16px 48px",
              fontSize: "18px",
              fontWeight: 500,
              background: "#000",
              color: "#fff",
              borderRadius: "9999px",
              transition: "transform 0.3s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          >
            Demo&apos;ya Git
          </a>
          <p style={{ marginTop: 12, fontSize: "16px", fontWeight: 450, color: "rgba(0,0,0,0.45)" }}>
            Hikayeyi keşfet
          </p>
        </div>
      </section>

      {/* ═══════════ FOOTER ═══════════ */}
      <section id="footer" style={{ padding: "80px 40px", textAlign: "center" }}>
        <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.2)" }}>
          Made For You · 2026
        </p>
      </section>

      {/* ═══════════ RESPONSIVE CSS ═══════════ */}
      <style jsx global>{`
        .nav-desktop { display: flex !important; }
        .nav-hamburger { display: none !important; }

        @media (max-width: 768px) {
          .nav-desktop { display: none !important; }
          .nav-hamburger { display: block !important; }
        }
      `}</style>
    </div>
  );
}
