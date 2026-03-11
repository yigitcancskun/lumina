"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export default function BugReportButton() {
  const pathname = usePathname();
  const isProducerDemo = pathname?.startsWith("/producer-demo");
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [reporter, setReporter] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setStatus("sending");
    try {
      const res = await fetch(`${API}/report-bug`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: text.trim(), page: pathname, reporter: reporter.trim() }),
      });
      if (!res.ok) throw new Error();
      setStatus("done");
      setTimeout(() => { setOpen(false); setStatus("idle"); setText(""); setReporter(""); }, 2000);
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(true)}
        title="Hata Bildir"
        style={{
          position: "fixed",
          bottom: isProducerDemo ? "calc(env(safe-area-inset-bottom) + 104px)" : "calc(env(safe-area-inset-bottom) + 16px)",
          right: 20,
          zIndex: 9999,
          width: 48,
          height: 48,
          borderRadius: "50%",
          background: "rgba(30,30,30,0.85)",
          backdropFilter: "blur(8px)",
          border: "1px solid rgba(255,255,255,0.12)",
          color: "#fff",
          fontSize: 22,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
        }}
      >
        🐛
      </button>

      {/* Modal overlay */}
      {open && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
          style={{
            position: "fixed", inset: 0, zIndex: 10000,
            background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: 24,
          }}
        >
          <div style={{
            background: "#1c1c1e",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 20,
            padding: "32px 28px",
            width: "min(440px, 100%)",
            boxShadow: "0 32px 80px rgba(0,0,0,0.7)",
          }}>
            <h3 style={{ color: "#fff", fontSize: 18, fontWeight: 600, margin: "0 0 6px" }}>Hata Bildir</h3>
            <p style={{ color: "#8e8e93", fontSize: 13, margin: "0 0 20px" }}>Ne gördüğünü kısaca yaz, hemen bakıyoruz.</p>

            {status === "done" ? (
              <p style={{ color: "#4cd964", textAlign: "center", fontSize: 15, padding: "16px 0" }}>Bildirim alındı, teşekkürler!</p>
            ) : (
              <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <input
                  type="text"
                  placeholder="İsminiz (isteğe bağlı)"
                  value={reporter}
                  onChange={(e) => setReporter(e.target.value)}
                  style={inputStyle}
                />
                <textarea
                  autoFocus
                  placeholder="Hatayı açıklayın..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={4}
                  style={{ ...inputStyle, resize: "vertical", minHeight: 100 }}
                />
                {status === "error" && (
                  <p style={{ color: "#ff453a", fontSize: 13, margin: 0 }}>Gönderilemedi, tekrar dene.</p>
                )}
                <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                  <button type="button" onClick={() => setOpen(false)} style={cancelBtnStyle}>İptal</button>
                  <button
                    type="submit"
                    disabled={!text.trim() || status === "sending"}
                    style={{ ...submitBtnStyle, opacity: !text.trim() || status === "sending" ? 0.5 : 1 }}
                  >
                    {status === "sending" ? "Gönderiliyor..." : "Gönder"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

const inputStyle: React.CSSProperties = {
  background: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 10,
  color: "#fff",
  fontSize: 14,
  padding: "12px 14px",
  outline: "none",
  fontFamily: "inherit",
  width: "100%",
  boxSizing: "border-box",
};

const cancelBtnStyle: React.CSSProperties = {
  flex: 1, padding: "12px", borderRadius: 9999, border: "1px solid rgba(255,255,255,0.1)",
  background: "transparent", color: "#8e8e93", fontSize: 14, cursor: "pointer",
};

const submitBtnStyle: React.CSSProperties = {
  flex: 2, padding: "12px", borderRadius: 9999, border: "none",
  background: "#b48c50", color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer",
};
