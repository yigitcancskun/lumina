"use client";

import Hero from "../components/Hero";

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
            Onun elleri yaptı. Senin eline geçene kadar.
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
            Yapım günlüğünü gör, hikayeye ortak ol.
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
          fontSize: "clamp(40px, 6vw, 72px)", fontWeight: 600,
          color: "#fff", textAlign: "center", lineHeight: 1.1,
          maxWidth: 768, textShadow: "0 4px 16px rgba(0,0,0,0.8)", ...poppins,
        }}>
          Hikayeni keşfetmeye başla.
        </h2>
        <a
          href="/onboarding"
          style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: 480, maxWidth: "90vw", height: 70,
            fontSize: "clamp(20px, 3vw, 30px)", fontWeight: 500,
            borderRadius: "9999px", background: "#fff", color: "#000",
            boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
            transition: "transform 0.3s", ...poppins,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
          hikayeye atılmaya hazır mısın?
        </a>
      </section>
    </main>
  );
}
