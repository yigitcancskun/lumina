"use client";

import Hero from "../components/Hero";
import Link from "next/link";

const poppins: React.CSSProperties = {
  fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
};

export default function DemoPage() {
  return (
    <main>
      <Hero />

      {/* Scroll space sections */}
      <section style={{
        position: "relative", zIndex: 10, height: "100vh",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <div style={{ maxWidth: 672, textAlign: "center", padding: "0 24px" }}>
          <h2 style={{
            fontSize: "clamp(32px, 5vw, 48px)", fontWeight: 500, color: "#fff",
            marginBottom: 24, textShadow: "0 2px 10px rgba(0,0,0,0.8)", ...poppins,
          }}>
            Bir kadının yaşanmışlıklarından, senin kalbine.
          </h2>
        </div>
      </section>

      <section style={{
        position: "relative", zIndex: 10, height: "100vh",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <div style={{ maxWidth: 672, textAlign: "center", padding: "0 24px" }}>
          <h2 style={{
            fontSize: "clamp(32px, 5vw, 48px)", fontWeight: 500, color: "#fff",
            marginBottom: 24, textShadow: "0 2px 10px rgba(0,0,0,0.8)", ...poppins,
          }}>
            Verilen her emekte vazgeçmeyen bir kadının izi var.
          </h2>
        </div>
      </section>

      {/* Final CTA */}
      <section style={{
        position: "relative", zIndex: 10, height: "100vh",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "0 24px", gap: 40,
      }}>
        <h2 style={{
          fontSize: "clamp(32px, 5vw, 48px)", fontWeight: 500,
          color: "#fff", textAlign: "center", lineHeight: 1.1,
          maxWidth: 768, textShadow: "0 2px 10px rgba(0,0,0,0.8)", ...poppins,
        }}>
          Üretene dokun, hikayeyi hisset.
        </h2>
        <Link
          href="/journal/elif_korkmaz"
          style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: 480, maxWidth: "90vw", height: 70,
            fontSize: "clamp(16px, 2vw, 22px)", fontWeight: 500,
            borderRadius: "9999px", background: "#fff", color: "#000",
            boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
            transition: "transform 0.3s", ...poppins,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
          Emeğin özünü keşfet.
        </Link>
      </section>
    </main>
  );
}
