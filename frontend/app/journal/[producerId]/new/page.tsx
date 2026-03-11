"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Sparkles, BookOpen } from "lucide-react";
import { generateStory } from "../../../lib/api";

const heading: React.CSSProperties = { fontFamily: "var(--font-poppins), 'Poppins', sans-serif" };
const body: React.CSSProperties = { fontFamily: "var(--font-inter), 'Inter', system-ui, sans-serif" };

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export default function NewEntryPage() {
  const params = useParams();
  const router = useRouter();
  const producerId = params.producerId as string;

  const [note, setNote] = useState("");
  const [productName, setProductName] = useState("");
  const [day, setDay] = useState("");
  const [challenge, setChallenge] = useState("");
  const [challengeImpact, setChallengeImpact] = useState("");
  const [generatedStory, setGeneratedStory] = useState<string | null>(null);
  const [emotions, setEmotions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!note.trim()) {
      setError("Lütfen bir not gir.");
      return;
    }
    setLoading(true);
    setError(null);
    setGeneratedStory(null);
    try {
      const result = await generateStory({
        note: note.trim(),
        artisan_id: producerId,
        product_name: productName.trim(),
        day: day ? parseInt(day, 10) : null,
        challenge: challenge.trim(),
        challenge_impact: challengeImpact.trim(),
      });
      setGeneratedStory(result.story);
      setEmotions(result.emotions ?? []);
    } catch (error: unknown) {
      setError(getErrorMessage(error, "Hikaye oluşturulurken hata oluştu."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: "#f0ebe3", color: "#1a1a1a", minHeight: "100vh", ...body }}>

      {/* ── Navbar ── */}
      <nav className="journal-navbar" style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "rgba(240,235,227,0.85)", backdropFilter: "blur(12px)",
      }}>
        <Link href={`/journal/${producerId}`} style={{ display: "flex", alignItems: "center", gap: "8px", color: "#1a1a1a88", textDecoration: "none" }}>
          <ArrowLeft size={18} />
          <span style={{ fontSize: "14px", fontWeight: 500, ...body }}>Günlüğe Dön</span>
        </Link>
        <Link href="/" style={{ position: "absolute", left: "50%", transform: "translateX(-50%)" }}>
          <img src="/Lumina.png" alt="Lumina" height={36} style={{ objectFit: "contain" }} />
        </Link>
        <span className="journal-mvp-badge">
          MVP
        </span>
      </nav>

      {/* ── Content ── */}
      <section style={{
        maxWidth: "640px", margin: "0 auto",
        padding: "160px 32px 120px",
      }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span style={{
            display: "block", fontSize: "11px", fontWeight: 500,
            letterSpacing: "0.3em", textTransform: "uppercase",
            color: "#1a1a1a55", marginBottom: "16px", ...body,
          }}>
            Yeni günlük girdisi
          </span>

          <h1 style={{
            fontSize: "clamp(28px, 4vw, 40px)", fontWeight: 700,
            lineHeight: 1.2, marginBottom: "40px", ...heading,
          }}>
            Hikaye Oluştur
          </h1>

          {/* ── Form ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

            {/* Note textarea */}
            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#1a1a1a88", marginBottom: "8px", ...body }}>
                Ham Not *
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Bugün telin ilk kıvrımını verdim..."
                rows={5}
                style={{
                  width: "100%",
                  padding: "16px",
                  borderRadius: "12px",
                  border: "1px solid rgba(26,22,20,0.1)",
                  background: "#faf7f2",
                  fontSize: "15px",
                  lineHeight: 1.7,
                  color: "#1a1614",
                  resize: "vertical",
                  outline: "none",
                  transition: "border-color 0.2s",
                  ...body,
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = "rgba(180,140,80,0.4)"}
                onBlur={(e) => e.currentTarget.style.borderColor = "rgba(26,22,20,0.1)"}
              />
            </div>

            {/* Product name + Day row */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 120px", gap: "16px" }}>
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#1a1a1a88", marginBottom: "8px", ...body }}>
                  Ürün Adı
                </label>
                <input
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="Mor Menekşe Enerjisi"
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    borderRadius: "12px",
                    border: "1px solid rgba(26,22,20,0.1)",
                    background: "#faf7f2",
                    fontSize: "14px",
                    color: "#1a1614",
                    outline: "none",
                    ...body,
                  }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#1a1a1a88", marginBottom: "8px", ...body }}>
                  Gün
                </label>
                <input
                  type="number"
                  value={day}
                  onChange={(e) => setDay(e.target.value)}
                  placeholder="1"
                  min={1}
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    borderRadius: "12px",
                    border: "1px solid rgba(26,22,20,0.1)",
                    background: "#faf7f2",
                    fontSize: "14px",
                    color: "#1a1614",
                    outline: "none",
                    ...body,
                  }}
                />
              </div>
            </div>

            {/* ── Challenge / Pain section ── */}
            <div style={{
              borderTop: "1px solid rgba(26,22,20,0.06)",
              paddingTop: "24px",
              display: "flex", flexDirection: "column", gap: "16px",
            }}>
              <span style={{
                fontSize: "11px", fontWeight: 500, letterSpacing: "0.25em",
                textTransform: "uppercase", color: "rgba(180,140,80,0.6)", ...body,
              }}>
                Zorluklar (opsiyonel)
              </span>
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#1a1a1a88", marginBottom: "8px", ...body }}>
                  Bu adımda karşılaştığın en büyük zorluk neydi?
                </label>
                <textarea
                  value={challenge}
                  onChange={(e) => setChallenge(e.target.value)}
                  placeholder="Taşları yerleştirirken kırılganlıkları yüzünden çok zorlandım..."
                  rows={3}
                  style={{
                    width: "100%",
                    padding: "14px 16px",
                    borderRadius: "12px",
                    border: "1px solid rgba(26,22,20,0.1)",
                    background: "#faf7f2",
                    fontSize: "14px",
                    lineHeight: 1.7,
                    color: "#1a1614",
                    resize: "vertical",
                    outline: "none",
                    transition: "border-color 0.2s",
                    ...body,
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = "rgba(180,140,80,0.4)"}
                  onBlur={(e) => e.currentTarget.style.borderColor = "rgba(26,22,20,0.1)"}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#1a1a1a88", marginBottom: "8px", ...body }}>
                  Bu zorluk seni nasıl etkiledi?
                </label>
                <textarea
                  value={challengeImpact}
                  onChange={(e) => setChallengeImpact(e.target.value)}
                  placeholder="Saatlerce uğraştım ama sonunda başardığımda çok mutlu oldum..."
                  rows={2}
                  style={{
                    width: "100%",
                    padding: "14px 16px",
                    borderRadius: "12px",
                    border: "1px solid rgba(26,22,20,0.1)",
                    background: "#faf7f2",
                    fontSize: "14px",
                    lineHeight: 1.7,
                    color: "#1a1614",
                    resize: "vertical",
                    outline: "none",
                    transition: "border-color 0.2s",
                    ...body,
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = "rgba(180,140,80,0.4)"}
                  onBlur={(e) => e.currentTarget.style.borderColor = "rgba(26,22,20,0.1)"}
                />
              </div>
            </div>

            {/* Generate button */}
            <button
              onClick={handleGenerate}
              disabled={loading}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                width: "100%",
                padding: "16px",
                borderRadius: "12px",
                border: "none",
                background: loading ? "rgba(26,22,20,0.08)" : "linear-gradient(135deg, #1a1614, #2a2420)",
                color: loading ? "#1a1a1a55" : "#f0ebe3",
                fontSize: "15px",
                fontWeight: 600,
                cursor: loading ? "not-allowed" : "pointer",
                transition: "all 0.3s",
                ...body,
              }}
            >
              <Sparkles size={16} />
              {loading ? "Hikaye oluşturuluyor..." : "Hikaye Oluştur"}
            </button>

            {/* Error */}
            {error && (
              <p style={{ color: "#c0392b", fontSize: "14px", textAlign: "center", ...body }}>
                {error}
              </p>
            )}
          </div>

          {/* ── Generated Story Preview ── */}
          {generatedStory && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              style={{
                marginTop: "48px",
                padding: "32px",
                borderRadius: "16px",
                background: "#faf7f2",
                border: "1px solid rgba(180,140,80,0.2)",
              }}
            >
              <span style={{
                display: "block", fontSize: "11px", fontWeight: 500,
                letterSpacing: "0.25em", textTransform: "uppercase",
                color: "rgba(180,140,80,0.6)", marginBottom: "20px", ...body,
              }}>
                Oluşturulan Hikaye
              </span>
              <p style={{ fontSize: "16px", lineHeight: 1.85, color: "#1a1614", fontStyle: "italic", ...body }}>
                {generatedStory}
              </p>
              {emotions.length > 0 && (
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "16px" }}>
                  {emotions.map((em) => (
                    <span key={em} style={{
                      fontSize: "12px", fontWeight: 600, letterSpacing: "0.04em",
                      padding: "5px 14px", borderRadius: "9999px",
                      color: "rgba(180,140,80,0.9)",
                      backgroundColor: "rgba(180,140,80,0.1)",
                      border: "1px solid rgba(180,140,80,0.2)",
                      ...body,
                    }}>
                      {em}
                    </span>
                  ))}
                </div>
              )}
              <div style={{ borderTop: "1px solid rgba(26,22,20,0.06)", marginTop: "24px", paddingTop: "20px", display: "flex", justifyContent: "center" }}>
                <button
                  onClick={() => router.push(`/journal/${producerId}`)}
                  style={{
                    display: "flex", alignItems: "center", gap: "8px",
                    background: "transparent",
                    border: "1px solid rgba(180,140,80,0.3)",
                    borderRadius: "9999px",
                    padding: "10px 24px",
                    fontSize: "13px",
                    fontWeight: 500,
                    color: "rgba(180,140,80,0.7)",
                    cursor: "pointer",
                    ...body,
                  }}
                >
                  <BookOpen size={14} />
                  Günlüğe Dön
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      </section>
    </div>
  );
}
