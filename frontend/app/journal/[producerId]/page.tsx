"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowLeft, Plus } from "lucide-react";
import { fetchProducer, fetchJournalEntries } from "../../lib/api";
import { transformToJournalData } from "../../lib/transformJournal";
import type { JournalData } from "../../types/journal";

const JournalBook = dynamic(() => import("../../components/JournalBook"), { ssr: false });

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

export default function ProducerJournalPage() {
  const params = useParams();
  const router = useRouter();
  const producerId = params.producerId as string;

  const [data, setData] = useState<JournalData | null>(null);
  const [producerName, setProducerName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [empty, setEmpty] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setEmpty(false);
      const [producer, entries] = await Promise.all([
        fetchProducer(producerId),
        fetchJournalEntries(producerId),
      ]);
      setProducerName(producer.name);
      if (entries.length === 0) {
        setEmpty(true);
        return;
      }
      setData(transformToJournalData(producer, entries));
    } catch (err: any) {
      setError(err.message || "Veri yüklenirken hata oluştu.");
    } finally {
      setLoading(false);
    }
  }, [producerId]);

  useEffect(() => { loadData(); }, [loadData]);

  return (
    <div style={{ background: "#f0ebe3", color: "#1a1a1a", minHeight: "100vh", ...body }}>

      {/* ── Navbar ── */}
      <nav className="journal-navbar" style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "rgba(240,235,227,0.85)", backdropFilter: "blur(12px)",
      }}>
        <a href="/journal" style={{ display: "flex", alignItems: "center", gap: "8px", color: "#1a1a1a88", textDecoration: "none" }}>
          <ArrowLeft size={18} />
          <span style={{ fontSize: "14px", fontWeight: 500, ...body }}>Günlükler</span>
        </a>
        <a href="/" style={{ position: "absolute", left: "50%", transform: "translateX(-50%)" }}>
          <img src="/madeforyouyazililogo.png" alt="Made For You" height={36} style={{ objectFit: "contain" }} />
        </a>
        <button
          onClick={() => router.push(`/journal/${producerId}/new`)}
          style={{
            display: "flex", alignItems: "center", gap: "6px",
            background: "transparent",
            border: "1px solid rgba(180,140,80,0.3)",
            borderRadius: "9999px",
            padding: "8px 20px",
            fontSize: "13px",
            fontWeight: 500,
            color: "rgba(180,140,80,0.7)",
            cursor: "pointer",
            transition: "all 0.2s",
            ...body,
          }}
        >
          <Plus size={14} />
          Yeni Girdi
        </button>
      </nav>

      {/* ── Hero Header ── */}
      <section style={{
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
            {producerName || "Yapım Günlüğü"}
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

      {/* ── Content ── */}
      <section style={{ padding: "80px 40px 120px" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>

          {loading && (
            <div style={{ textAlign: "center", padding: "80px 0" }}>
              <p style={{ fontSize: "15px", color: "#1a1a1a55", ...body }}>Günlük yükleniyor...</p>
            </div>
          )}

          {error && (
            <div style={{ textAlign: "center", padding: "80px 0" }}>
              <p style={{ fontSize: "16px", color: "#c0392b", marginBottom: "20px", ...body }}>{error}</p>
              <a href="/journal" style={{
                fontSize: "14px", color: "rgba(180,140,80,0.7)",
                textDecoration: "underline", ...body,
              }}>
                Günlüklere Dön
              </a>
            </div>
          )}

          {empty && (
            <div style={{ textAlign: "center", padding: "80px 0" }}>
              <p style={{ fontSize: "16px", color: "#1a1a1a66", marginBottom: "20px", ...body }}>
                Bu üretici için henüz günlük girdisi yok.
              </p>
              <button
                onClick={() => router.push(`/journal/${producerId}/new`)}
                style={{
                  background: "transparent",
                  border: "1px solid rgba(180,140,80,0.3)",
                  borderRadius: "9999px",
                  padding: "12px 28px",
                  fontSize: "14px",
                  fontWeight: 500,
                  color: "rgba(180,140,80,0.7)",
                  cursor: "pointer",
                  ...body,
                }}
              >
                İlk Girdiyi Ekle
              </button>
            </div>
          )}

          {data && <JournalBook data={data} />}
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
