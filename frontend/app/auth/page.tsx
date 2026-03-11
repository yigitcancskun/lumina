"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const poppins: React.CSSProperties = {
  fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
};

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // MVP: sadece localStorage'a kaydet, backend auth yok
    try {
      const user = { name: mode === "register" ? name : "", email, mode };
      localStorage.setItem("mfy_user", JSON.stringify(user));
      // Kayıt ise onboarding'e, giriş ise journal'a
      router.push(mode === "register" ? "/onboarding" : "/journal");
    } catch {
      setError("Bir hata oluştu. Tekrar dene.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(160deg, #f5f0e8 0%, #ece5d8 30%, #f0e8dd 60%, #ebe3d5 100%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "40px 24px",
      ...poppins,
    }}>
      {/* Logo */}
      <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", marginBottom: 48 }}>
        <img
          src="/Lumina.png"
          alt="Lumina"
          style={{ height: 44, width: 44, objectFit: "contain", borderRadius: 11 }}
        />
        <span style={{
          fontFamily: "var(--font-rajdhani)",
          fontSize: "26px",
          fontWeight: 500,
          color: "#1a1614",
          letterSpacing: "0.01em",
        }}>
          lumina.
        </span>
      </Link>

      {/* Card */}
      <div style={{
        width: "100%",
        maxWidth: 420,
        background: "rgba(255,255,255,0.45)",
        backdropFilter: "blur(40px)",
        border: "1px solid rgba(255,255,255,0.6)",
        borderRadius: 24,
        padding: "clamp(24px, 5vw, 48px) clamp(18px, 5vw, 40px)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.04)",
      }}>
        {/* Tabs */}
        <div style={{ display: "flex", gap: 0, marginBottom: 36, borderRadius: 12, overflow: "hidden", border: "1px solid rgba(180,140,80,0.2)" }}>
          {(["register", "login"] as const).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setError(""); }}
              style={{
                flex: 1,
                padding: "12px 0",
                fontSize: "14px",
                fontWeight: 500,
                border: "none",
                cursor: "pointer",
                transition: "all 0.2s",
                background: mode === m ? "#b48c50" : "transparent",
                color: mode === m ? "#fff" : "rgba(26,22,20,0.5)",
                ...poppins,
              }}
            >
              {m === "register" ? "Kayıt Ol" : "Giriş Yap"}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {mode === "register" && (
            <div>
              <label style={{
                display: "block", fontSize: "12px", fontWeight: 600,
                color: "rgba(26,22,20,0.45)", letterSpacing: "0.12em",
                textTransform: "uppercase", marginBottom: 8,
              }}>
                Ad Soyad
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Adın ve soyadın"
                style={{
                  width: "100%", padding: "14px 18px",
                  background: "rgba(255,255,255,0.6)",
                  border: "1px solid rgba(26,22,20,0.1)",
                  borderRadius: 12, color: "#1a1614",
                  fontSize: "15px", outline: "none",
                  boxSizing: "border-box",
                  transition: "border-color 0.2s",
                  ...poppins,
                }}
                onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(180,140,80,0.4)")}
                onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(26,22,20,0.1)")}
              />
            </div>
          )}

          <div>
            <label style={{
              display: "block", fontSize: "12px", fontWeight: 600,
              color: "rgba(26,22,20,0.45)", letterSpacing: "0.12em",
              textTransform: "uppercase", marginBottom: 8,
            }}>
              E-posta
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="eposta@ornek.com"
              style={{
                width: "100%", padding: "14px 18px",
                background: "rgba(255,255,255,0.6)",
                border: "1px solid rgba(26,22,20,0.1)",
                borderRadius: 12, color: "#1a1614",
                fontSize: "15px", outline: "none",
                boxSizing: "border-box",
                transition: "border-color 0.2s",
                ...poppins,
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(180,140,80,0.4)")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(26,22,20,0.1)")}
            />
          </div>

          {error && (
            <p style={{ fontSize: "13px", color: "#c0392b", margin: 0 }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: 8,
              padding: "16px 0",
              background: "#1a1614",
              color: "#fff",
              fontSize: "15px",
              fontWeight: 500,
              borderRadius: 9999,
              border: "none",
              cursor: loading ? "default" : "pointer",
              opacity: loading ? 0.6 : 1,
              transition: "opacity 0.2s, transform 0.2s",
              ...poppins,
            }}
            onMouseEnter={(e) => { if (!loading) e.currentTarget.style.opacity = "0.85"; }}
            onMouseLeave={(e) => { if (!loading) e.currentTarget.style.opacity = "1"; }}
          >
            {loading ? "..." : mode === "register" ? "Devam Et" : "Giriş Yap"}
          </button>
        </form>
      </div>

      {/* Alt not */}
      <p style={{
        marginTop: 32, fontSize: "13px",
        color: "rgba(26,22,20,0.3)",
        textAlign: "center",
      }}>
        Her ürünün bir hikayesi var.
      </p>
    </div>
  );
}
