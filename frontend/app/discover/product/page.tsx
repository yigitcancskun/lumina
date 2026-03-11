"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import JournalBook, { DEMO_DATA } from "../../components/JournalBook";

const body: React.CSSProperties = {
  fontFamily: "var(--font-inter), 'Inter', system-ui, sans-serif",
};
const heading: React.CSSProperties = {
  fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
};

export default function ProductPage() {
  return (
    <div style={{ background: "#f0ebe3", minHeight: "100vh", ...body }}>

      {/* ── Navbar (fixed) ── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "20px 40px",
        background: "rgba(240,235,227,0.7)", backdropFilter: "blur(14px)",
      }}>
        <Link href="/journal" style={{ display: "flex", alignItems: "center", gap: "8px", color: "rgba(26,22,20,0.5)", textDecoration: "none" }}>
          <ArrowLeft size={18} />
          <span style={{ fontSize: "14px", fontWeight: 500, ...body }}>Galeriye Dön</span>
        </Link>
        <Link href="/" style={{ position: "absolute", left: "50%", transform: "translateX(-50%)" }}>
          <img src="/Lumina.png" alt="Lumina" height={36} style={{ objectFit: "contain" }} />
        </Link>
        <Link href="/auth" style={{
          fontSize: "13px", fontWeight: 600, padding: "8px 20px",
          borderRadius: "9999px", border: "1px solid rgba(26,22,20,0.15)",
          textDecoration: "none", color: "rgba(26,22,20,0.7)", ...body,
        }}>
          ÜRETİCİLERİMİZE KATIL
        </Link>
      </nav>

      {/* ── Hero header ── */}
      <div style={{
        paddingTop: "120px", paddingBottom: "48px", paddingLeft: "48px", paddingRight: "48px", textAlign: "center",
      }}>
        <span style={{
          display: "block", fontSize: "11px", letterSpacing: "0.35em",
          textTransform: "uppercase", color: "rgba(26,22,20,0.35)",
          marginBottom: "16px", ...body,
        }}>
          Zanaatkârın Günlüğü
        </span>
        <h1 style={{
          fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 700,
          color: "#1a1614", margin: "0 0 8px", ...heading,
        }}>
          {DEMO_DATA.productName}
        </h1>
        <p style={{
          fontSize: "14px", color: "rgba(26,22,20,0.4)", ...body,
        }}>
          {DEMO_DATA.artisan.name} · {DEMO_DATA.artisan.location}
        </p>
      </div>

      {/* ── Flip book ── */}
      <div style={{ paddingBottom: "80px" }}>
        <JournalBook data={DEMO_DATA} />
      </div>

      {/* ── Footer ── */}
      <div style={{
        textAlign: "center", padding: "32px 48px 48px",
        borderTop: "1px solid rgba(26,22,20,0.06)",
      }}>
        <img src="/Lumina.png" alt="Lumina" height={24} style={{ objectFit: "contain", opacity: 0.3 }} />
        <p style={{ fontSize: "12px", color: "rgba(26,22,20,0.25)", marginTop: "12px", ...body }}>
          Her ürünün bir hikayesi var.
        </p>
      </div>
    </div>
  );
}
