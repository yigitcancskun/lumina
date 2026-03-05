"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const JournalBook = dynamic(() => import("../components/JournalBook"), { ssr: false });

const heading: React.CSSProperties = { fontFamily: "var(--font-playfair), 'Playfair Display', serif" };
const body: React.CSSProperties = { fontFamily: "var(--font-inter), 'Inter', system-ui, sans-serif" };

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
};

export default function JournalPage() {
  return (
    <div style={{ background: "#f0ebe3", color: "#1a1a1a", minHeight: "100vh", ...body }}>

      {/* ── Navbar ── */}
      <nav className="journal-navbar" style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "rgba(240,235,227,0.85)", backdropFilter: "blur(12px)",
      }}>
        <a href="/" style={{ display: "flex", alignItems: "center", gap: "8px", color: "#1a1a1a88", textDecoration: "none" }}>
          <ArrowLeft size={18} />
          <span style={{ fontSize: "14px", fontWeight: 500, ...body }}>Ana Sayfa</span>
        </a>
        <a href="/" style={{ position: "absolute", left: "50%", transform: "translateX(-50%)" }}>
          <img src="/madeforyou-icon-1024x1024.png" alt="Made For You" width={44} height={44} style={{ objectFit: "contain", borderRadius: "10px" }} />
        </a>
        <span className="journal-mvp-badge">
          MVP
        </span>
      </nav>

      {/* ── Hero Header ── */}
      <section style={{
        paddingTop: "160px", paddingBottom: "80px",
        display: "flex", flexDirection: "column", alignItems: "center",
        textAlign: "center", padding: "160px 40px 80px",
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
            Yapım Günlüğü
          </motion.h1>

          <motion.p
            custom={2} variants={fadeUp}
            style={{
              fontSize: "18px", lineHeight: 1.7,
              color: "#1a1a1a88", maxWidth: "500px", margin: "0 auto", ...body,
            }}
          >
            Her sayfada bir gün, her günde bir emek.
            Sayfaları çevirerek zanaatkârın hikayesini keşfet.
          </motion.p>
        </motion.div>
      </section>

      {/* ── Divider ── */}
      <div style={{ maxWidth: "160px", margin: "0 auto", borderTop: "1px solid #1a1a1a10" }} />

      {/* ── Book ── */}
      <section style={{ padding: "80px 40px 120px" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <JournalBook />
        </div>
      </section>

      {/* ── Footer ── */}
      <section style={{
        padding: "60px 40px", textAlign: "center",
        borderTop: "1px solid #1a1a1a10",
      }}>
        <p style={{ fontSize: "13px", color: "#1a1a1a44", ...body }}>
          Made For You · Her ürünün bir hikayesi var.
        </p>
      </section>
    </div>
  );
}
