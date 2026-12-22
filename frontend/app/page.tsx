"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { isDemo } from "./lib/isDemo";

const poppins: React.CSSProperties = {
  fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
};

const problems = [
  {
    title: "Ses var, görünürlük yok",
    desc: "Türkiye'de çok güçlü üretim hikayeleri, doğru anlatı ve görünürlük olmadığı için pazarda kayboluyor.",
  },
  {
    title: "Teknoloji bariyeri yüksek",
    desc: "Birçok üretici dijital altyapı, entegrasyon ve içerik üretimi için ekstra ekip kurmak zorunda kalıyor.",
  },
  {
    title: "Pazarlama yükü üretimi boğuyor",
    desc: "Üretici ürününe odaklanmak isterken pazarlama ve operasyon süreci asıl değeri arkaya itiyor.",
  },
];

const solutionFlow = [
  "WhatsApp üzerinden günlük not + fotoğraf alınır.",
  "AI destekli sohbet sistemi notları tutarlı hikayeye dönüştürür.",
  "Storytelling çıktısı alıcı deneyimine hazır içerik olarak yayınlanır.",
];

const capabilityTags = [
  "Storytelling Engine",
  "WhatsApp Integration",
  "AI Chat Assistant",
  "Emotion Layer",
  "Journal Experience",
  "Demo-Ready Flow",
];

export default function LandingPage() {
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const router = useRouter();

  return (
    <div style={{ background: "#000", color: "#fff", minHeight: "100dvh", ...poppins }}>
      <section
        style={{
          position: "relative",
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          padding: "clamp(16px, 3.5vw, 40px)",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 0,
            backgroundImage: "url('/bckgrnd.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 0,
            background: "linear-gradient(180deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.82) 100%)",
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            maxWidth: 1160,
            display: "flex",
            flexDirection: "column",
            gap: "clamp(14px, 2.2vw, 26px)",
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{ display: "flex", alignItems: "center", gap: 12 }}
          >
            <img
              src="/Lumina.png"
              alt="Lumina"
              style={{
                width: "clamp(140px, 18vw, 220px)",
                height: "auto",
                objectFit: "contain",
                display: "block",
              }}
            />
            <span
              style={{
                fontSize: 11,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: "rgba(255,255,255,0.55)",
              }}
            >
              AI-Native Story Commerce
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{
              fontSize: "clamp(30px, 4.8vw, 58px)",
              lineHeight: 1.08,
              fontWeight: 600,
              maxWidth: 980,
              margin: 0,
              textShadow: "0 6px 24px rgba(0,0,0,0.45)",
            }}
          >
            Üretici, ürünü yapmalı.
            <br />
            Hikayeyi, görünürlüğü ve dijital yükü Lumina taşımalı.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{
              fontSize: "clamp(14px, 1.55vw, 19px)",
              color: "rgba(255,255,255,0.74)",
              maxWidth: 960,
              lineHeight: 1.6,
              margin: 0,
            }}
          >
            Lumina; sesini duyuramayan, teknolojiye hakim olmayan ve pazarlama operasyonuyla boğuşmak istemeyen üreticiler için
            tek platformda storytelling + WhatsApp entegrasyonu + AI destekli sohbet sistemi sunar.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.28, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
              gap: 12,
            }}
          >
            <div
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 16,
                padding: "16px 16px 14px",
                backdropFilter: "blur(8px)",
              }}
            >
              <p
                style={{
                  margin: "0 0 10px",
                  fontSize: 11,
                  letterSpacing: "0.17em",
                  textTransform: "uppercase",
                  color: "#b48c50",
                  fontWeight: 600,
                }}
              >
                Problemler
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {problems.map((item, i) => (
                  <div key={item.title} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <span
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: "50%",
                        background: "rgba(180,140,80,0.16)",
                        color: "#d8ba88",
                        fontSize: 11,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        fontWeight: 700,
                        marginTop: 1,
                      }}
                    >
                      {i + 1}
                    </span>
                    <div>
                      <p style={{ margin: "0 0 3px", fontSize: 14, fontWeight: 600, color: "#fff" }}>{item.title}</p>
                      <p style={{ margin: 0, fontSize: 12.5, color: "rgba(255,255,255,0.66)", lineHeight: 1.45 }}>{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 16,
                padding: "16px 16px 14px",
                backdropFilter: "blur(8px)",
              }}
            >
              <p
                style={{
                  margin: "0 0 10px",
                  fontSize: 11,
                  letterSpacing: "0.17em",
                  textTransform: "uppercase",
                  color: "#b48c50",
                  fontWeight: 600,
                }}
              >
                Çözüm Motoru
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 10 }}>
                {solutionFlow.map((step, i) => (
                  <p key={step} style={{ margin: 0, fontSize: 12.5, color: "rgba(255,255,255,0.74)", lineHeight: 1.45 }}>
                    <strong style={{ color: "#fff" }}>{i + 1}.</strong> {step}
                  </p>
                ))}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                {capabilityTags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      fontSize: 10.5,
                      color: "rgba(255,255,255,0.78)",
                      border: "1px solid rgba(255,255,255,0.17)",
                      borderRadius: 9999,
                      padding: "4px 10px",
                      background: "rgba(255,255,255,0.03)",
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}
          >
            <button
              onClick={() => setDemoModalOpen(true)}
              className="btn-glow"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "16px 34px",
                borderRadius: 9999,
                border: "none",
                background: "#fff",
                color: "#000",
                fontSize: 16,
                fontWeight: 600,
                cursor: "pointer",
                transition: "transform 0.2s, box-shadow 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "scale(1.03)";
                e.currentTarget.style.boxShadow = "0 0 24px rgba(180,140,80,0.32)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "scale(1)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              Demo&apos;muzu Deneyin
            </button>
            <span style={{ fontSize: 13, color: "rgba(255,255,255,0.48)", lineHeight: 1.45 }}>
              Tek platform: üretici akışı + alıcı deneyimi + AI anlatı altyapısı
            </span>
          </motion.div>
        </div>
      </section>

      <AnimatePresence>
        {demoModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setDemoModalOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 200,
              background: "rgba(0,0,0,0.85)",
              backdropFilter: "blur(12px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 24,
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "#0a0a0a",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 24,
                padding: "48px 40px",
                maxWidth: 480,
                width: "100%",
                textAlign: "center",
                position: "relative",
                ...poppins,
              }}
            >
              <button
                onClick={() => setDemoModalOpen(false)}
                style={{
                  position: "absolute",
                  top: 20,
                  right: 24,
                  background: "none",
                  border: "none",
                  color: "rgba(255,255,255,0.3)",
                  fontSize: 22,
                  cursor: "pointer",
                }}
              >
                ✕
              </button>

              <div style={{ marginBottom: 8 }}>
                <img src="/Lumina.png" alt="Lumina" style={{ height: 52, width: 52, borderRadius: 14, objectFit: "contain" }} />
              </div>
              <h2 style={{ fontSize: 26, fontWeight: 600, color: "#fff", marginBottom: 10 }}>{isDemo ? "Bu proje devam etmiyor" : "Deneyimi Seç"}</h2>
              <p style={{ fontSize: 15, color: isDemo ? "rgba(255,255,255,0.78)" : "rgba(255,255,255,0.4)", marginBottom: 40, lineHeight: 1.6 }}>
                {isDemo
                  ? "Lumina bir hackathon projesiydi ve geliştirilmeye devam etmiyor. Servisleri kapalı, kayıt ya da giriş yok; yalnızca örnek verilerle gezebilirsin. Nereden başlamak istersin?"
                  : "Lumina'yı hangi taraftan keşfetmek istersin?"}
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <button
                  onClick={() => {
                    setDemoModalOpen(false);
                    router.push("/producer-demo");
                  }}
                  style={{
                    padding: "18px 28px",
                    background: "rgba(180,140,80,0.1)",
                    border: "1px solid rgba(180,140,80,0.3)",
                    borderRadius: 14,
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "background 0.2s, border-color 0.2s",
                    ...poppins,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(180,140,80,0.18)";
                    e.currentTarget.style.borderColor = "rgba(180,140,80,0.6)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(180,140,80,0.1)";
                    e.currentTarget.style.borderColor = "rgba(180,140,80,0.3)";
                  }}
                >
                  <p style={{ color: "#b48c50", fontSize: 13, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>
                    Üretici Deneyimi
                  </p>
                  <p style={{ color: "#fff", fontSize: 16, fontWeight: 500, marginBottom: 4 }}>WhatsApp ile günlük tut</p>
                  <p style={{ color: "rgba(255,255,255,0.38)", fontSize: 13, lineHeight: 1.5 }}>
                    {isDemo ? "Örnek bir WhatsApp konuşmasını ve alıcıya giden e-postayı incele." : "Bir zanaatkâr gibi Lumina AI'ya mesaj at, hikayelerini oluştur."}
                  </p>
                </button>

                <button
                  onClick={() => {
                    setDemoModalOpen(false);
                    router.push("/demo");
                  }}
                  style={{
                    padding: "18px 28px",
                    background: "rgba(138,92,198,0.1)",
                    border: "1px solid rgba(138,92,198,0.3)",
                    borderRadius: 14,
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "background 0.2s, border-color 0.2s",
                    ...poppins,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(138,92,198,0.18)";
                    e.currentTarget.style.borderColor = "rgba(138,92,198,0.6)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(138,92,198,0.1)";
                    e.currentTarget.style.borderColor = "rgba(138,92,198,0.3)";
                  }}
                >
                  <p style={{ color: "#8a5cc6", fontSize: 13, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>
                    Tüketici Deneyimi
                  </p>
                  <p style={{ color: "#fff", fontSize: 16, fontWeight: 500, marginBottom: 4 }}>Hikayeleri keşfet</p>
                  <p style={{ color: "rgba(255,255,255,0.38)", fontSize: 13, lineHeight: 1.5 }}>
                    Ürünlerin arkasındaki hikayeleri scroll deneyimiyle yaşa.
                  </p>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
