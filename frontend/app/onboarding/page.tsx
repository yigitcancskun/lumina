"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";

// ── Staggered children animation variants ──
const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.08, delayChildren: 0.1 },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
    },
};

// ── Floating Orbs Background ──
function FloatingOrbs() {
    return (
        <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
            <div style={{
                position: "absolute", top: "5%", left: "10%",
                width: "500px", height: "500px", borderRadius: "50%",
                background: "radial-gradient(circle, rgba(220,170,100,0.12), transparent 70%)",
                filter: "blur(80px)",
                animation: "float-orb-1 22s ease-in-out infinite",
            }} />
            <div style={{
                position: "absolute", bottom: "15%", right: "10%",
                width: "450px", height: "450px", borderRadius: "50%",
                background: "radial-gradient(circle, rgba(200,140,150,0.10), transparent 70%)",
                filter: "blur(80px)",
                animation: "float-orb-2 26s ease-in-out infinite",
            }} />
            <div style={{
                position: "absolute", top: "40%", left: "50%",
                width: "380px", height: "380px", borderRadius: "50%",
                background: "radial-gradient(circle, rgba(160,140,200,0.08), transparent 70%)",
                filter: "blur(100px)",
                animation: "float-orb-3 30s ease-in-out infinite",
            }} />
        </div>
    );
}

// ── Fonts ──
const heading = { fontFamily: "var(--font-poppins), 'Poppins', sans-serif" };
const body = { fontFamily: "var(--font-inter), 'Inter', system-ui, sans-serif" };

function ProgressBar({ step, totalSteps }: { step: number; totalSteps: number }) {
    return (
        <div style={{
            position: "fixed", top: 0, left: 0, right: 0, zIndex: 60,
            height: "3px", background: "rgba(26,22,20,0.04)",
        }}>
            <motion.div
                animate={{ width: `${((step + 1) / totalSteps) * 100}%` }}
                transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                className="progress-glow"
                style={{
                    height: "100%",
                    background: "linear-gradient(90deg, #b48c50, #d4a85c, #c49650)",
                    borderRadius: "0 4px 4px 0",
                }}
            />
        </div>
    );
}

function SectionBadge({ text }: { text: string }) {
    return (
        <motion.div variants={itemVariants} style={{
            fontSize: "11px",
            fontWeight: 600,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "#b48c50",
            marginBottom: "12px",
            ...body,
        }}>
            {text}
        </motion.div>
    );
}

export default function OnboardingPage() {
    const router = useRouter();
    const [step, setStep] = useState(0);
    const [submitted, setSubmitted] = useState(false);
    const [submitError, setSubmitError] = useState("");

    const [form, setForm] = useState({
        name: "",
        phone: "",
        q1: "",
        q2: "",
        q3: "",
        q4: "",
        q5: "",
        kvkk: false,
    });

    const update = (field: string, value: string | boolean) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const totalSteps = 3;
    const next = () => setStep((s) => Math.min(s + 1, totalSteps - 1));
    const prev = () => setStep((s) => Math.max(s - 1, 0));

    const handleSubmit = async () => {
        let createdProducerId = "";
        try {
            const res = await fetch("http://localhost:8000/onboarding/producer", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: form.name,
                    phone: form.phone,
                    q_baslatan_an: form.q1,
                    q_uretmeyen_gun: form.q2,
                    q_eller_bilir: form.q3,
                    q_ilk_goster: form.q4,
                    q_kimin_icin: form.q5,
                }),
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                const msg = err.detail || `Hata: ${res.status}`;
                if (res.status === 409) {
                    setSubmitError("Bu isimle zaten bir kayıt var. Lütfen farklı bir isim dene.");
                } else {
                    setSubmitError(msg);
                }
                return;
            }
            const payload = await res.json().catch(() => ({}));
            createdProducerId = typeof payload?.id === "string" ? payload.id : "";
        } catch (err) {
            console.error("Onboarding submit error:", err);
        }

        setSubmitted(true);
        setTimeout(() => router.push(createdProducerId ? `/journal/${createdProducerId}` : "/journal"), 3000);
    };

    // ── Styles ──
    const pageStyle: React.CSSProperties = {
        minHeight: "100vh",
        background: "linear-gradient(160deg, #f5f0e8 0%, #ece5d8 30%, #f0e8dd 60%, #ebe3d5 100%)",
        color: "#1a1614",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "clamp(16px, 4vw, 40px) clamp(14px, 4vw, 24px)",
        position: "relative",
        overflow: "hidden",
        ...body,
    };

    const inputStyle: React.CSSProperties = {
        width: "100%",
        padding: "18px 22px",
        borderRadius: "16px",
        border: "1px solid rgba(26,22,20,0.08)",
        background: "rgba(255,255,255,0.55)",
        backdropFilter: "blur(12px)",
        fontSize: "16px",
        fontWeight: 400,
        color: "#1a1614",
        outline: "none",
        transition: "all 0.3s ease",
        boxSizing: "border-box",
        ...body,
    };

    const labelStyle: React.CSSProperties = {
        fontSize: "11px",
        fontWeight: 600,
        letterSpacing: "0.15em",
        textTransform: "uppercase" as const,
        color: "rgba(26,22,20,0.4)",
        marginBottom: "10px",
        display: "block",
        ...body,
    };

    const questionStyle: React.CSSProperties = {
        fontSize: "18px",
        fontWeight: 500,
        lineHeight: 1.5,
        marginBottom: "12px",
        color: "#1a1614",
        letterSpacing: "-0.01em",
        ...heading,
    };

    const textareaStyle: React.CSSProperties = {
        ...inputStyle,
        minHeight: "80px",
        resize: "vertical",
    };

    const nextBtnStyle = (enabled: boolean): React.CSSProperties => ({
        width: "100%",
        padding: "20px",
        borderRadius: "16px",
        background: enabled
            ? "linear-gradient(135deg, #1a1614 0%, #2a2420 100%)"
            : "rgba(26,22,20,0.12)",
        color: enabled ? "#f0e8dd" : "rgba(26,22,20,0.3)",
        fontSize: "17px",
        fontWeight: 600,
        letterSpacing: "0.02em",
        border: enabled ? "1px solid rgba(180,140,80,0.3)" : "1px solid transparent",
        cursor: enabled ? "pointer" : "not-allowed",
        transition: "all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
        marginTop: "8px",
        boxShadow: enabled ? "0 8px 32px rgba(26,22,20,0.15)" : "none",
        ...body,
    });

    const backBtnStyle: React.CSSProperties = {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        background: "none",
        border: "none",
        cursor: "pointer",
        fontSize: "14px",
        fontWeight: 400,
        color: "rgba(26,22,20,0.4)",
        marginBottom: "36px",
        letterSpacing: "0.02em",
        transition: "color 0.2s",
        ...body,
    };

    const stepCard: React.CSSProperties = {
        background: "rgba(255,255,255,0.30)",
        backdropFilter: "blur(40px)",
        WebkitBackdropFilter: "blur(40px)",
        border: "1px solid rgba(255,255,255,0.45)",
        borderRadius: "28px",
        padding: "clamp(24px, 5vw, 48px) clamp(16px, 5vw, 40px)",
        boxShadow: "0 20px 60px rgba(26,22,20,0.05), 0 2px 16px rgba(26,22,20,0.02), inset 0 1px 0 rgba(255,255,255,0.5)",
    };

    const slideAnim = {
        initial: { opacity: 0, x: 40 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -40 },
        transition: { duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] as const },
    };

    const focusHandler = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        e.target.style.borderColor = "rgba(180,140,80,0.4)";
        e.target.style.boxShadow = "0 0 0 3px rgba(180,140,80,0.08)";
    };
    const blurHandler = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        e.target.style.borderColor = "rgba(26,22,20,0.08)";
        e.target.style.boxShadow = "none";
    };

    // ── Submitted ──
    if (submitted) {
        return (
            <div style={pageStyle} className="onboarding-grain">
                <FloatingOrbs />
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
                    style={{ textAlign: "center", position: "relative", zIndex: 2 }}
                >
                    <div style={{
                        width: "80px", height: "80px", borderRadius: "50%",
                        background: "linear-gradient(135deg, rgba(180,140,80,0.15), rgba(220,180,120,0.2))",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        margin: "0 auto 28px",
                        boxShadow: "0 12px 40px rgba(180,140,80,0.15)",
                    }}>
                        <img src="/Lumina.png" alt="Lumina" height={44} style={{ objectFit: "contain" }} />
                    </div>
                    <h1 style={{ fontSize: "42px", fontWeight: 700, marginBottom: "16px", letterSpacing: "-0.02em", ...heading }}>
                        Hoş geldin.
                    </h1>
                    <p style={{ fontSize: "18px", color: "rgba(26,22,20,0.5)", maxWidth: "400px", fontWeight: 300, lineHeight: 1.6, ...body }}>
                        Kaydın alındı. Seni WhatsApp üzerinden bilgilendireceğiz.
                    </p>
                </motion.div>
            </div>
        );
    }

    const canProceedStep0 = form.name.trim() && form.phone.trim();

    return (
        <div style={pageStyle} className="onboarding-grain">
            <FloatingOrbs />

            {/* Ana sayfaya dön */}
            <div style={{ position: "fixed", top: "max(12px, env(safe-area-inset-top))", left: "clamp(12px, 4vw, 28px)", zIndex: 50 }}>
                <Link href="/" style={{
                    display: "flex", alignItems: "center", gap: "8px",
                    fontSize: "14px", fontWeight: 400, color: "rgba(26,22,20,0.45)",
                    transition: "color 0.2s", ...body,
                }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "#1a1614")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(26,22,20,0.45)")}
                >
                    ← Ana Sayfa
                </Link>
            </div>

            <AnimatePresence mode="wait">
                <motion.div key={`step-${step}`} {...slideAnim}
                    style={{ width: "100%", maxWidth: "600px", position: "relative", zIndex: 2 }}
                >
                    <ProgressBar step={step} totalSteps={totalSteps} />

                    {/* Back */}
                    {step > 0 && (
                        <button onClick={prev} style={backBtnStyle}>
                            ← Önceki adım
                        </button>
                    )}

                    {/* ── STEP 0: İsim + Telefon ── */}
                    {step === 0 && (
                        <motion.div variants={containerVariants} initial="hidden" animate="visible" style={stepCard}>
                            <SectionBadge text="Başlayalım" />
                            <motion.h1 variants={itemVariants} style={{
                                fontSize: "34px", fontWeight: 700, marginBottom: "8px",
                                letterSpacing: "-0.02em", ...heading,
                            }}>
                                Seni tanıyalım.
                            </motion.h1>
                            <motion.p variants={itemVariants} style={{
                                fontSize: "16px", color: "rgba(26,22,20,0.4)", marginBottom: "36px",
                                fontWeight: 300, ...body,
                            }}>
                                İsmin ve sana ulaşabileceğimiz numaran.
                            </motion.p>

                            <motion.div variants={itemVariants} style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
                                <div>
                                    <label style={labelStyle}>İsim Soyisim</label>
                                    <input style={inputStyle} placeholder="Elif Korkmaz" value={form.name}
                                        onChange={(e) => update("name", e.target.value)}
                                        onFocus={focusHandler} onBlur={blurHandler} />
                                </div>
                                <div>
                                    <label style={labelStyle}>Telefon Numarası (WhatsApp)</label>
                                    <input style={inputStyle} type="tel" placeholder="0532 123 45 67" value={form.phone}
                                        onChange={(e) => update("phone", e.target.value)}
                                        onFocus={focusHandler} onBlur={blurHandler} />
                                </div>
                            </motion.div>

                            <motion.div variants={itemVariants}>
                                <button
                                    onClick={next}
                                    disabled={!canProceedStep0}
                                    style={{ ...nextBtnStyle(!!canProceedStep0), marginTop: "36px" }}
                                >
                                    Devam et
                                </button>
                            </motion.div>
                        </motion.div>
                    )}

                    {/* ── STEP 1: 5 Kişisel Soru ── */}
                    {step === 1 && (
                        <motion.div variants={containerVariants} initial="hidden" animate="visible" style={stepCard}>
                            <SectionBadge text="Seni Tanıyalım" />
                            <motion.h1 variants={itemVariants} style={{
                                fontSize: "34px", fontWeight: 700, marginBottom: "36px",
                                letterSpacing: "-0.02em", ...heading,
                            }}>
                                Seni sen yapan şeyler...
                            </motion.h1>

                            <motion.div variants={itemVariants} style={{ display: "flex", flexDirection: "column", gap: "26px" }}>
                                <div>
                                    <p style={questionStyle}>Seni bu işe başlatan an neydi?</p>
                                    <textarea style={textareaStyle} placeholder="Bir insan mı, bir his mi, bir zorunluluk mu..." value={form.q1}
                                        onChange={(e) => update("q1", e.target.value)}
                                        onFocus={focusHandler} onBlur={blurHandler} />
                                </div>
                                <div>
                                    <p style={questionStyle}>Üretmediğin bir gün nasıl geçer?</p>
                                    <input style={inputStyle} placeholder="Cevabını yaz..." value={form.q2}
                                        onChange={(e) => update("q2", e.target.value)}
                                        onFocus={focusHandler} onBlur={blurHandler} />
                                </div>
                                <div>
                                    <p style={questionStyle}>Ellerinin en iyi bildiği şey nedir?</p>
                                    <input style={inputStyle} placeholder="Cevabını yaz..." value={form.q3}
                                        onChange={(e) => update("q3", e.target.value)}
                                        onFocus={focusHandler} onBlur={blurHandler} />
                                </div>
                                <div>
                                    <p style={questionStyle}>Bir ürünün bittiğinde ilk kime gösterirsin?</p>
                                    <input style={inputStyle} placeholder="Cevabını yaz..." value={form.q4}
                                        onChange={(e) => update("q4", e.target.value)}
                                        onFocus={focusHandler} onBlur={blurHandler} />
                                </div>
                                <div>
                                    <p style={questionStyle}>Ürünlerini kimin için yapıyorsun?</p>
                                    <input style={inputStyle} placeholder="Cevabını yaz..." value={form.q5}
                                        onChange={(e) => update("q5", e.target.value)}
                                        onFocus={focusHandler} onBlur={blurHandler} />
                                </div>
                            </motion.div>

                            <motion.div variants={itemVariants}>
                                <button onClick={next} style={{ ...nextBtnStyle(true), marginTop: "36px" }}>Devam et</button>
                            </motion.div>
                        </motion.div>
                    )}

                    {/* ── STEP 2: KVKK + Gönder ── */}
                    {step === 2 && (
                        <motion.div variants={containerVariants} initial="hidden" animate="visible" style={stepCard}>
                            <SectionBadge text="Son Adım" />
                            <motion.h1 variants={itemVariants} style={{
                                fontSize: "34px", fontWeight: 700, marginBottom: "8px",
                                letterSpacing: "-0.02em", ...heading,
                            }}>
                                Neredeyse tamam.
                            </motion.h1>
                            <motion.p variants={itemVariants} style={{
                                fontSize: "16px", color: "rgba(26,22,20,0.4)", marginBottom: "36px",
                                fontWeight: 300, ...body,
                            }}>
                                Onayını al ve başlayalım.
                            </motion.p>

                            <motion.div variants={itemVariants} style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                                {/* KVKK */}
                                <div style={{
                                    display: "flex", alignItems: "flex-start", gap: "14px",
                                    padding: "20px 24px", borderRadius: "16px",
                                    background: "rgba(255,255,255,0.25)", border: "1px solid rgba(255,255,255,0.3)",
                                }}>
                                    <input type="checkbox" id="kvkk" checked={form.kvkk}
                                        onChange={(e) => update("kvkk", e.target.checked)}
                                        style={{
                                            width: "20px", height: "20px", marginTop: "2px",
                                            accentColor: "#b48c50", cursor: "pointer", flexShrink: 0,
                                        }} />
                                    <label htmlFor="kvkk" style={{
                                        fontSize: "13px", color: "rgba(26,22,20,0.5)", lineHeight: 1.6, cursor: "pointer", ...body,
                                    }}>
                                        <a href="#" style={{ color: "#1a1614", fontWeight: 600, textDecoration: "underline", textDecorationColor: "rgba(180,140,80,0.4)" }}>
                                            KVKK Aydınlatma Metni
                                        </a>&apos;ni okudum ve kişisel verilerimin işlenmesine onay veriyorum.
                                    </label>
                                </div>

                                <motion.button
                                    whileHover={form.kvkk ? { scale: 1.02, boxShadow: "0 12px 40px rgba(26,22,20,0.2)" } : {}}
                                    whileTap={form.kvkk ? { scale: 0.98 } : {}}
                                    onClick={handleSubmit}
                                    disabled={!form.kvkk}
                                    style={nextBtnStyle(form.kvkk)}
                                >
                                    Başvurumu Gönder
                                </motion.button>
                                {submitError && (
                                    <p style={{ color: "#c0392b", fontSize: "14px", marginTop: "12px", textAlign: "center", ...body }}>
                                        {submitError}
                                    </p>
                                )}
                            </motion.div>
                        </motion.div>
                    )}

                </motion.div>
            </AnimatePresence>
        </div>
    );
}
