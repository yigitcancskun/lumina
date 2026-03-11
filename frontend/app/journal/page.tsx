"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, BookOpen, User, MapPin } from "lucide-react";
import { DEMO_DATA } from "../components/JournalBook";
import { fetchProducers } from "../lib/api";

const JournalBook = dynamic(() => import("../components/JournalBook"), { ssr: false });

const heading: React.CSSProperties = { fontFamily: "var(--font-poppins), 'Poppins', sans-serif" };
const body: React.CSSProperties = { fontFamily: "var(--font-inter), 'Inter', system-ui, sans-serif" };

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
};

type Producer = { id: string; name: string; city: string; expertise: string[] };

export default function JournalPage() {
  const router = useRouter();
  const [producers, setProducers] = useState<Producer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDemo, setShowDemo] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    fetchProducers()
      .then(setProducers)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return (
    <div style={{ background: "#f0ebe3", color: "#1a1a1a", minHeight: "100vh", ...body }}>

      {/* ── Navbar ── */}
      <nav className="journal-navbar" style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "rgba(240,235,227,0.85)", backdropFilter: "blur(12px)",
      }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: "8px", color: "#1a1a1a88", textDecoration: "none" }}>
          <ArrowLeft size={18} />
          <span style={{ fontSize: "14px", fontWeight: 500, ...body }}>Ana Sayfa</span>
        </Link>
        <Link href="/" style={{ position: "absolute", left: "50%", transform: "translateX(-50%)" }}>
          <img src="/Lumina.png" alt="Lumina" height={36} style={{ objectFit: "contain" }} />
        </Link>
        <span className="journal-mvp-badge">
          MVP
        </span>
      </nav>

      {/* ── Hero Header ── */}
      <section style={{
        display: "flex", flexDirection: "column", alignItems: "center",
        textAlign: "center", padding: isMobile ? "120px 18px 56px" : "160px 40px 80px",
      }}>
        <motion.div initial="hidden" animate="visible" style={{ maxWidth: "700px" }}>
          <motion.span
            custom={0} variants={fadeUp}
            style={{
              display: "block", fontSize: "11px", fontWeight: 500,
              letterSpacing: "0.3em", textTransform: "uppercase",
              color: "#1a1a1a55", marginBottom: "16px", ...body,
            }}
          >
            Zanaatkârın günlüğünden
          </motion.span>

          <motion.h1
            custom={1} variants={fadeUp}
            style={{
              fontSize: "clamp(40px, 5vw, 64px)", fontWeight: 700,
              lineHeight: 1.1, marginBottom: "24px", ...heading,
            }}
          >
            Yapım Günlükleri
          </motion.h1>

          <motion.p
            custom={2} variants={fadeUp}
            style={{
              fontSize: "18px", lineHeight: 1.7,
              color: "#1a1a1a88", maxWidth: "500px", margin: "0 auto", ...body,
            }}
          >
            Bir üretici seç, sayfaları çevirerek hikayesini keşfet.
          </motion.p>
        </motion.div>
      </section>

      {/* ── Divider ── */}
      <div style={{ maxWidth: "160px", margin: "0 auto", borderTop: "1px solid #1a1a1a10" }} />

      {/* ── Producer List ── */}
      <section style={{ padding: isMobile ? "40px 16px 24px" : "80px 40px 40px", maxWidth: "800px", margin: "0 auto" }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <p style={{ fontSize: "15px", color: "#1a1a1a55", ...body }}>Üreticiler yükleniyor...</p>
          </div>
        ) : producers.length > 0 ? (
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
            {producers.map((p) => (
              <button
                key={p.id}
                onClick={() => router.push(`/journal/${p.id}`)}
                style={{
                  background: "#faf7f2",
                  border: "1px solid rgba(26,22,20,0.08)",
                  borderRadius: "12px",
                  padding: isMobile ? "20px" : "28px",
                  textAlign: "left",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "rgba(180,140,80,0.35)";
                  e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.06)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(26,22,20,0.08)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                  <User size={16} style={{ color: "rgba(180,140,80,0.7)" }} />
                  <span style={{ fontSize: "18px", fontWeight: 600, ...heading }}>{p.name}</span>
                </div>
                {p.city && (
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
                    <MapPin size={13} style={{ color: "#1a1a1a44" }} />
                    <span style={{ fontSize: "13px", color: "#1a1a1a66", ...body }}>{p.city}</span>
                  </div>
                )}
                {p.expertise.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "8px" }}>
                    {p.expertise.map((e) => (
                      <span key={e} style={{
                        fontSize: "11px", color: "rgba(180,140,80,0.8)",
                        border: "1px solid rgba(180,140,80,0.2)",
                        borderRadius: "9999px", padding: "4px 12px",
                        ...body,
                      }}>
                        {e}
                      </span>
                    ))}
                  </div>
                )}
                <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "16px", color: "rgba(180,140,80,0.6)" }}>
                  <BookOpen size={14} />
                  <span style={{ fontSize: "12px", fontWeight: 500, ...body }}>Günlüğü Gör</span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <p style={{ fontSize: "15px", color: "#1a1a1a55", marginBottom: "12px", ...body }}>
              Henüz kayıtlı üretici yok.
            </p>
          </div>
        )}
      </section>

      {/* ── Demo Section ── */}
      <section style={{ padding: isMobile ? "24px 16px 84px" : "40px 40px 120px", textAlign: "center" }}>
        <div style={{ maxWidth: "160px", margin: "0 auto 40px", borderTop: "1px solid #1a1a1a10" }} />
        <button
          onClick={() => setShowDemo(!showDemo)}
          style={{
            background: "transparent",
            border: "1px solid rgba(180,140,80,0.3)",
            borderRadius: "9999px",
            padding: "10px 24px",
            fontSize: "13px",
            fontWeight: 500,
            color: "rgba(180,140,80,0.7)",
            cursor: "pointer",
            transition: "all 0.2s",
            ...body,
          }}
        >
          {showDemo ? "Demo Günlüğü Gizle" : "Demo Günlüğü Gör"}
        </button>

        {showDemo && (
          <div style={{ maxWidth: "1100px", margin: "40px auto 0" }}>
            <JournalBook data={DEMO_DATA} />
          </div>
        )}
      </section>

      {/* ── Footer ── */}
      <section style={{
        padding: isMobile ? "44px 16px" : "60px 40px", textAlign: "center",
        borderTop: "1px solid #1a1a1a10",
      }}>
        <p style={{ fontSize: "13px", color: "#1a1a1a44", ...body }}>
          Lumina · Her ürünün bir hikayesi var.
        </p>
      </section>
    </div>
  );
}
