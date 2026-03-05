"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";

type Role = null | "uretici" | "tuketici";

const EXPERTISE_OPTIONS = [
    "Takı & Aksesuar",
    "Seramik & Çömlek",
    "Dokuma & Tekstil",
    "Ahşap İşçiliği",
    "Deri İşçiliği",
    "Cam İşçiliği",
    "Resim & İllüstrasyon",
    "Diğer",
];

const EXPERIENCE_OPTIONS = ["1-3 yıl", "3-5 yıl", "5-10 yıl", "10+ yıl"];

const LEARNED_OPTIONS = ["Ailemden", "İş yerimden", "Üniversiteden", "Kendi kendime öğrendim", "Diğer"];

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
            {/* Warm amber orb - top left */}
            <div style={{
                position: "absolute", top: "5%", left: "10%",
                width: "500px", height: "500px", borderRadius: "50%",
                background: "radial-gradient(circle, rgba(220,170,100,0.12), transparent 70%)",
                filter: "blur(80px)",
                animation: "float-orb-1 25s ease-in-out infinite",
            }} />
            {/* Rose orb - top right */}
            <div style={{
                position: "absolute", top: "15%", right: "5%",
                width: "450px", height: "450px", borderRadius: "50%",
                background: "radial-gradient(circle, rgba(200,140,150,0.10), transparent 70%)",
                filter: "blur(90px)",
                animation: "float-orb-2 30s ease-in-out infinite",
            }} />
            {/* Lavender orb - bottom center */}
            <div style={{
                position: "absolute", bottom: "10%", left: "40%",
                width: "550px", height: "550px", borderRadius: "50%",
                background: "radial-gradient(circle, rgba(160,140,200,0.08), transparent 70%)",
                filter: "blur(100px)",
                animation: "float-orb-3 22s ease-in-out infinite",
            }} />
            {/* Small warm accent - center */}
            <div style={{
                position: "absolute", top: "45%", left: "60%",
                width: "300px", height: "300px", borderRadius: "50%",
                background: "radial-gradient(circle, rgba(240,190,130,0.10), transparent 70%)",
                filter: "blur(70px)",
                animation: "float-orb-4 28s ease-in-out infinite",
            }} />
        </div>
    );
}

// ── Fonts ──
const heading = { fontFamily: "var(--font-poppins), 'Poppins', sans-serif" };
const body = { fontFamily: "var(--font-inter), 'Inter', system-ui, sans-serif" };

export default function OnboardingPage() {
    const router = useRouter();
    const [role, setRole] = useState<Role>(null);
    const [step, setStep] = useState(0);
    const [submitted, setSubmitted] = useState(false);
    const [submitError, setSubmitError] = useState("");

    // ── Üretici form state ──
    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        city: "",
        expertise: [] as string[],
        experience: "",
        learnedFrom: [] as string[],
        learnedOther: "",
        q_ilk_goster: "",
        q_satmak_zor: "",
        q_hazir_anla: "",
        q_yillarca_sakla: "",
        q_kimin_icin: "",
        q_baslatan_an: "",
        q_uretmeyen_gun: "",
        q_eller_bilir: "",
        bio: "",
        kvkk: false,
    });

    // ── Tüketici form state ──
    const [consumerForm, setConsumerForm] = useState({
        interests: [] as string[],
        giftPriority: [] as string[],
        whatInfluences: [] as string[],
        stylePref: "",
        buyFor: [] as string[],
    });

    const update = (field: string, value: string | boolean | string[]) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const toggleArray = (field: "expertise" | "learnedFrom", item: string) => {
        setForm((prev) => {
            const arr = prev[field] as string[];
            const next = arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
            if (field === "learnedFrom" && !next.includes("Diğer")) {
                return { ...prev, [field]: next, learnedOther: "" };
            }
            return { ...prev, [field]: next };
        });
    };

    const toggleConsumerArray = (field: "interests" | "giftPriority" | "whatInfluences" | "buyFor", item: string) => {
        setConsumerForm((prev) => {
            const arr = prev[field];
            const next = arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
            return { ...prev, [field]: next };
        });
    };

    const totalSteps = role === "uretici" ? 7 : 4;
    const next = () => setStep((s) => Math.min(s + 1, totalSteps - 1));
    const prev = () => setStep((s) => Math.max(s - 1, 0));

    const handleSubmit = async () => {
        try {
            const endpoint = role === "uretici"
                ? "http://localhost:8000/onboarding/producer"
                : "http://localhost:8000/onboarding/consumer";

            const body = role === "uretici"
                ? {
                    name: form.name,
                    email: form.email,
                    phone: form.phone,
                    city: form.city,
                    expertise: form.expertise,
                    experience: form.experience,
                    learned_from: form.learnedFrom,
                    learned_other: form.learnedOther,
                    q_ilk_goster: form.q_ilk_goster,
                    q_satmak_zor: form.q_satmak_zor,
                    q_hazir_anla: form.q_hazir_anla,
                    q_yillarca_sakla: form.q_yillarca_sakla,
                    q_kimin_icin: form.q_kimin_icin,
                    q_baslatan_an: form.q_baslatan_an,
                    q_uretmeyen_gun: form.q_uretmeyen_gun,
                    q_eller_bilir: form.q_eller_bilir,
                    bio: form.bio,
                }
                : {
                    interests: consumerForm.interests,
                    gift_priority: consumerForm.giftPriority,
                    what_influences: consumerForm.whatInfluences,
                    style_pref: consumerForm.stylePref,
                    buy_for: consumerForm.buyFor,
                };

            const res = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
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
        } catch (err) {
            console.error("Onboarding submit error:", err);
        }

        setSubmitted(true);
        setTimeout(() => router.push("/discover"), 3000);
    };

    // ── Premium Styles ──
    const pageStyle: React.CSSProperties = {
        minHeight: "100vh",
        background: "linear-gradient(160deg, #f5f0e8 0%, #ece5d8 30%, #f0e8dd 60%, #ebe3d5 100%)",
        color: "#1a1614",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 24px",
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

    const chipBtn = (selected: boolean): React.CSSProperties => ({
        padding: "14px 24px",
        borderRadius: "9999px",
        border: selected ? "2px solid #b48c50" : "1px solid rgba(26,22,20,0.08)",
        background: selected
            ? "linear-gradient(135deg, #1a1614 0%, #2a2420 100%)"
            : "rgba(255,255,255,0.45)",
        backdropFilter: selected ? "none" : "blur(8px)",
        color: selected ? "#f0e8dd" : "#1a1614",
        fontSize: "14px",
        fontWeight: 500,
        cursor: "pointer",
        transition: "all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
        ...body,
    });

    const questionStyle: React.CSSProperties = {
        fontSize: "20px",
        fontWeight: 500,
        lineHeight: 1.5,
        marginBottom: "14px",
        color: "#1a1614",
        letterSpacing: "-0.01em",
        ...heading,
    };

    const textareaStyle: React.CSSProperties = {
        ...inputStyle,
        minHeight: "100px",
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

    const glassCard: React.CSSProperties = {
        width: "100%",
        maxWidth: "480px",
        padding: "56px 48px",
        borderRadius: "28px",
        background: "rgba(255,255,255,0.35)",
        backdropFilter: "blur(40px)",
        WebkitBackdropFilter: "blur(40px)",
        border: "1px solid rgba(255,255,255,0.5)",
        boxShadow: "0 24px 80px rgba(26,22,20,0.06), 0 4px 24px rgba(26,22,20,0.03), inset 0 1px 0 rgba(255,255,255,0.6)",
        cursor: "pointer",
        transition: "all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
        textAlign: "center",
    };

    const stepCard: React.CSSProperties = {
        background: "rgba(255,255,255,0.30)",
        backdropFilter: "blur(40px)",
        WebkitBackdropFilter: "blur(40px)",
        border: "1px solid rgba(255,255,255,0.45)",
        borderRadius: "28px",
        padding: "48px 40px",
        boxShadow: "0 20px 60px rgba(26,22,20,0.05), 0 2px 16px rgba(26,22,20,0.02), inset 0 1px 0 rgba(255,255,255,0.5)",
    };

    const slideAnim = {
        initial: { opacity: 0, x: 40 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -40 },
        transition: { duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] as const },
    };

    // ── Progress bar ──
    const ProgressBar = () => (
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

    // ── Section subtitle badge ──
    const SectionBadge = ({ text }: { text: string }) => (
        <motion.div variants={itemVariants} style={{
            fontSize: "11px",
            fontWeight: 600,
            letterSpacing: "0.2em",
            textTransform: "uppercase" as const,
            color: "#b48c50",
            marginBottom: "12px",
            ...body,
        }}>
            {text}
        </motion.div>
    );

    // ── Icon container for role cards ──
    const IconCircle = ({ children }: { children: React.ReactNode }) => (
        <div style={{
            width: "80px",
            height: "80px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, rgba(180,140,80,0.08), rgba(220,180,120,0.12))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 24px",
            fontSize: "36px",
            boxShadow: "0 8px 32px rgba(180,140,80,0.1)",
        }}>
            {children}
        </div>
    );

    // ── Feature card in intro steps ──
    const FeatureCard = ({ icon, title, desc }: { icon: string; title: string; desc: string }) => (
        <motion.div variants={itemVariants} style={{
            padding: "28px",
            borderRadius: "20px",
            background: "rgba(255,255,255,0.35)",
            backdropFilter: "blur(16px)",
            border: "1px solid rgba(255,255,255,0.4)",
            boxShadow: "0 4px 20px rgba(26,22,20,0.03)",
        }}>
            <p style={{ fontSize: "15px", lineHeight: 1.7, color: "rgba(26,22,20,0.6)", margin: 0, ...body }}>
                <strong style={{ color: "#1a1614", fontWeight: 600 }}>{icon} {title}</strong> — {desc}
            </p>
        </motion.div>
    );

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
                        <img src="/madeforyouyazililogo.png" alt="Made For You" height={44} style={{ objectFit: "contain" }} />
                    </div>
                    <h1 style={{ fontSize: "42px", fontWeight: 700, marginBottom: "16px", letterSpacing: "-0.02em", ...heading }}>
                        Hoş geldin.
                    </h1>
                    <p style={{ fontSize: "18px", color: "rgba(26,22,20,0.5)", maxWidth: "400px", fontWeight: 300, lineHeight: 1.6, ...body }}>
                        Kaydın alındı. Seni galeri deneyimine yönlendiriyoruz...
                    </p>
                </motion.div>
            </div>
        );
    }

    return (
        <div style={pageStyle} className="onboarding-grain">
            <FloatingOrbs />

            {/* Logo */}
            <div style={{ position: "fixed", top: "32px", left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 50, pointerEvents: "none" }}>
                <a href="/" style={{ pointerEvents: "auto" }}>
                    <img src="/madeforyouyazililogo.png" alt="Made For You" height={36} style={{ objectFit: "contain" }} />
                </a>
            </div>

            <AnimatePresence mode="wait">

                {/* ══════ ROLE SELECTION ══════ */}
                {role === null && (
                    <motion.div key="role" {...slideAnim}
                        style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "20px", width: "100%", maxWidth: "1060px", position: "relative", zIndex: 2 }}
                    >
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            style={{ textAlign: "center", marginBottom: "40px" }}
                        >
                            <motion.h1 variants={itemVariants} style={{
                                fontSize: "clamp(36px, 5vw, 56px)",
                                fontWeight: 700,
                                lineHeight: 1.08,
                                marginBottom: "20px",
                                letterSpacing: "-0.03em",
                                ...heading,
                            }}>
                                Kimsin?
                            </motion.h1>
                            <motion.p variants={itemVariants} style={{
                                fontSize: "18px",
                                color: "rgba(26,22,20,0.4)",
                                maxWidth: "500px",
                                margin: "0 auto",
                                fontWeight: 300,
                                letterSpacing: "0.01em",
                                ...body,
                            }}>
                                Doğru yere yönlendireyim.
                            </motion.p>
                        </motion.div>

                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            style={{ display: "flex", gap: "28px", width: "100%", justifyContent: "center", flexWrap: "wrap" }}
                        >
                            <motion.div
                                variants={itemVariants}
                                whileHover={{
                                    scale: 1.03,
                                    boxShadow: "0 32px 80px rgba(26,22,20,0.08), 0 8px 24px rgba(180,140,80,0.06)",
                                    borderColor: "rgba(180,140,80,0.2)",
                                }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setRole("uretici")}
                                style={glassCard}
                            >
                                <IconCircle>🧵</IconCircle>
                                <h2 style={{ fontSize: "30px", fontWeight: 700, marginBottom: "14px", letterSpacing: "-0.02em", ...heading }}>
                                    Üreticiyim
                                </h2>
                                <p style={{ fontSize: "15px", color: "rgba(26,22,20,0.45)", lineHeight: 1.7, fontWeight: 300, ...body }}>
                                    El emeğiyle üretiyorum. Ürünlerimi sergilemek ve hikayemi anlatmak istiyorum.
                                </p>
                            </motion.div>

                            <motion.div
                                variants={itemVariants}
                                whileHover={{
                                    scale: 1.03,
                                    boxShadow: "0 32px 80px rgba(26,22,20,0.08), 0 8px 24px rgba(180,140,80,0.06)",
                                    borderColor: "rgba(180,140,80,0.2)",
                                }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setRole("tuketici")}
                                style={glassCard}
                            >
                                <IconCircle>💛</IconCircle>
                                <h2 style={{ fontSize: "30px", fontWeight: 700, marginBottom: "14px", letterSpacing: "-0.02em", ...heading }}>
                                    Tüketiciyim
                                </h2>
                                <p style={{ fontSize: "15px", color: "rgba(26,22,20,0.45)", lineHeight: 1.7, fontWeight: 300, ...body }}>
                                    El yapımı, ruhu olan ürünler arıyorum. Hikayelerine ortak olmak istiyorum.
                                </p>
                            </motion.div>
                        </motion.div>
                    </motion.div>
                )}

                {/* ══════ ÜRETICI STEPPER ══════ */}
                {role === "uretici" && (
                    <motion.div key={`step-${step}`} {...slideAnim}
                        style={{ width: "100%", maxWidth: "600px", position: "relative", zIndex: 2 }}
                    >
                        <ProgressBar />

                        {/* Back */}
                        <button onClick={() => step === 0 ? setRole(null) : prev()} style={backBtnStyle}>
                            ← {step === 0 ? "Geri dön" : "Önceki adım"}
                        </button>

                        {/* ── STEP 0: Platform Tanıtımı ── */}
                        {step === 0 && (
                            <motion.div variants={containerVariants} initial="hidden" animate="visible" style={stepCard}>
                                <motion.h1 variants={itemVariants} style={{
                                    fontSize: "clamp(30px, 4vw, 40px)",
                                    fontWeight: 700,
                                    lineHeight: 1.2,
                                    marginBottom: "16px",
                                    letterSpacing: "-0.02em",
                                    ...heading,
                                }}>
                                    Yıllarca emek verdin.<br />
                                    <span style={{ color: "rgba(26,22,20,0.3)" }}>Ama dünya henüz seni tanımıyor.</span>
                                </motion.h1>
                                <motion.p variants={itemVariants} style={{
                                    fontSize: "16px",
                                    lineHeight: 1.8,
                                    color: "rgba(26,22,20,0.5)",
                                    marginBottom: "36px",
                                    fontWeight: 300,
                                    ...body,
                                }}>
                                    Made For You&apos;da ürününe bir isim, bir hikaye ve bir ses veriyoruz. Sen sadece yap — gerisini biz halledelim.
                                </motion.p>

                                <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginBottom: "32px" }}>
                                    <FeatureCard icon="🤲" title="Sen değerlisin" desc="emeğin görülüyor, küçümsenmiyorsun. Her ürünün bir hikaye, her hikaye bir bağ." />
                                    <FeatureCard icon="🚀" title="Biz işi hallederiz" desc="İngilizce, pazarlama, ihracat… Bunlar senin derdin değil. Sen üret, biz anlatalım." />
                                    <FeatureCard icon="💛" title="Müşteri seni tanıyacak" desc="sadece ürün satmıyorsun, bağ kuruyorsun. Yapım günlüğü, senin sesin." />
                                </div>

                                <motion.p variants={itemVariants} style={{
                                    fontSize: "14px",
                                    color: "rgba(26,22,20,0.3)",
                                    fontStyle: "italic",
                                    marginBottom: "32px",
                                    textAlign: "center",
                                    fontWeight: 300,
                                    ...body,
                                }}>
                                    Türkiye&apos;den dünyaya. Ellerinden kalplere.
                                </motion.p>

                                <motion.div variants={itemVariants}>
                                    <button onClick={next} style={nextBtnStyle(true)}>Hazırım, başlayalım</button>
                                </motion.div>
                            </motion.div>
                        )}

                        {/* ── STEP 1: Temel Bilgiler ── */}
                        {step === 1 && (
                            <motion.div variants={containerVariants} initial="hidden" animate="visible" style={stepCard}>
                                <SectionBadge text="Temel Bilgiler" />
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
                                    Önce iletişim bilgilerin.
                                </motion.p>

                                <motion.div variants={itemVariants} style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
                                    <div>
                                        <label style={labelStyle}>İsim Soyisim</label>
                                        <input style={inputStyle} placeholder="Elif Korkmaz" value={form.name}
                                            onChange={(e) => update("name", e.target.value)}
                                            onFocus={(e) => { e.target.style.borderColor = "rgba(180,140,80,0.4)"; e.target.style.boxShadow = "0 0 0 3px rgba(180,140,80,0.08)"; }}
                                            onBlur={(e) => { e.target.style.borderColor = "rgba(26,22,20,0.08)"; e.target.style.boxShadow = "none"; }} />
                                    </div>
                                    <div style={{ display: "flex", gap: "16px" }}>
                                        <div style={{ flex: 1 }}>
                                            <label style={labelStyle}>E-posta</label>
                                            <input style={inputStyle} type="email" placeholder="elif@ornek.com" value={form.email}
                                                onChange={(e) => update("email", e.target.value)}
                                                onFocus={(e) => { e.target.style.borderColor = "rgba(180,140,80,0.4)"; e.target.style.boxShadow = "0 0 0 3px rgba(180,140,80,0.08)"; }}
                                                onBlur={(e) => { e.target.style.borderColor = "rgba(26,22,20,0.08)"; e.target.style.boxShadow = "none"; }} />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <label style={labelStyle}>Telefon</label>
                                            <input style={inputStyle} type="tel" inputMode="numeric" placeholder="0532 xxx xx xx" value={form.phone}
                                                onChange={(e) => { const val = e.target.value.replace(/[^0-9\s]/g, ""); update("phone", val); }}
                                                onFocus={(e) => { e.target.style.borderColor = "rgba(180,140,80,0.4)"; e.target.style.boxShadow = "0 0 0 3px rgba(180,140,80,0.08)"; }}
                                                onBlur={(e) => { e.target.style.borderColor = "rgba(26,22,20,0.08)"; e.target.style.boxShadow = "none"; }} />
                                        </div>
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Şehir</label>
                                        <input style={inputStyle} placeholder="İstanbul" value={form.city}
                                            onChange={(e) => update("city", e.target.value)}
                                            onFocus={(e) => { e.target.style.borderColor = "rgba(180,140,80,0.4)"; e.target.style.boxShadow = "0 0 0 3px rgba(180,140,80,0.08)"; }}
                                            onBlur={(e) => { e.target.style.borderColor = "rgba(26,22,20,0.08)"; e.target.style.boxShadow = "none"; }} />
                                    </div>
                                </motion.div>

                                <motion.div variants={itemVariants}>
                                    <button onClick={next} style={{ ...nextBtnStyle(true), marginTop: "36px" }}>Devam et</button>
                                </motion.div>
                            </motion.div>
                        )}

                        {/* ── STEP 2: Uzmanlık & Deneyim ── */}
                        {step === 2 && (
                            <motion.div variants={containerVariants} initial="hidden" animate="visible" style={stepCard}>
                                <SectionBadge text="Uzmanlık & Deneyim" />
                                <motion.h1 variants={itemVariants} style={{
                                    fontSize: "34px", fontWeight: 700, marginBottom: "8px",
                                    letterSpacing: "-0.02em", ...heading,
                                }}>
                                    Ne üretiyorsun?
                                </motion.h1>
                                <motion.p variants={itemVariants} style={{
                                    fontSize: "16px", color: "rgba(26,22,20,0.4)", marginBottom: "36px",
                                    fontWeight: 300, ...body,
                                }}>
                                    Alanını ve deneyimini öğrenelim.
                                </motion.p>

                                <motion.div variants={itemVariants} style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
                                    <div>
                                        <label style={labelStyle}>Uzmanlık Alanı</label>
                                        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                                            {EXPERTISE_OPTIONS.map((item) => (
                                                <motion.button
                                                    key={item}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={() => toggleArray("expertise", item)}
                                                    className={form.expertise.includes(item) ? "chip-selected" : ""}
                                                    style={chipBtn(form.expertise.includes(item))}
                                                >
                                                    {item}
                                                </motion.button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label style={labelStyle}>Kaç yıldır üretim yapıyorsun?</label>
                                        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                                            {EXPERIENCE_OPTIONS.map((opt) => (
                                                <motion.button
                                                    key={opt}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={() => update("experience", opt)}
                                                    className={form.experience === opt ? "chip-selected" : ""}
                                                    style={chipBtn(form.experience === opt)}
                                                >
                                                    {opt}
                                                </motion.button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label style={labelStyle}>Bu mesleği nereden öğrendin?</label>
                                        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                                            {LEARNED_OPTIONS.map((opt) => (
                                                <motion.button
                                                    key={opt}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={() => toggleArray("learnedFrom", opt)}
                                                    className={form.learnedFrom.includes(opt) ? "chip-selected" : ""}
                                                    style={chipBtn(form.learnedFrom.includes(opt))}
                                                >
                                                    {opt}
                                                </motion.button>
                                            ))}
                                        </div>
                                        {form.learnedFrom.includes("Diğer") && (
                                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                                                <input style={{ ...inputStyle, marginTop: "14px" }} placeholder="Nasıl öğrendin?"
                                                    value={form.learnedOther} onChange={(e) => update("learnedOther", e.target.value)}
                                                    onFocus={(e) => { e.target.style.borderColor = "rgba(180,140,80,0.4)"; e.target.style.boxShadow = "0 0 0 3px rgba(180,140,80,0.08)"; }}
                                                    onBlur={(e) => { e.target.style.borderColor = "rgba(26,22,20,0.08)"; e.target.style.boxShadow = "none"; }} />
                                            </motion.div>
                                        )}
                                    </div>
                                </motion.div>

                                <motion.div variants={itemVariants}>
                                    <button onClick={next} style={{ ...nextBtnStyle(true), marginTop: "36px" }}>Devam et</button>
                                </motion.div>
                            </motion.div>
                        )}

                        {/* ── STEP 3: Ürün ve Üretim Hakkında ── */}
                        {step === 3 && (
                            <motion.div variants={containerVariants} initial="hidden" animate="visible" style={stepCard}>
                                <SectionBadge text="Ürün ve Üretim" />
                                <motion.h1 variants={itemVariants} style={{
                                    fontSize: "34px", fontWeight: 700, marginBottom: "36px",
                                    letterSpacing: "-0.02em", ...heading,
                                }}>
                                    Üretim sürecin hakkında...
                                </motion.h1>

                                <motion.div variants={itemVariants} style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
                                    <div>
                                        <p style={questionStyle}>Bir ürünü bitirdiğinde ilk kime gösterirsin?</p>
                                        <input style={inputStyle} placeholder="Cevabını yaz..." value={form.q_ilk_goster}
                                            onChange={(e) => update("q_ilk_goster", e.target.value)}
                                            onFocus={(e) => { e.target.style.borderColor = "rgba(180,140,80,0.4)"; e.target.style.boxShadow = "0 0 0 3px rgba(180,140,80,0.08)"; }}
                                            onBlur={(e) => { e.target.style.borderColor = "rgba(26,22,20,0.08)"; e.target.style.boxShadow = "none"; }} />
                                    </div>
                                    <div>
                                        <p style={questionStyle}>Elinden çıkan hangi ürünü satmak en çok zorladı seni?</p>
                                        <textarea style={textareaStyle} placeholder="Cevabını yaz..." value={form.q_satmak_zor}
                                            onChange={(e) => update("q_satmak_zor", e.target.value)}
                                            onFocus={(e) => { e.target.style.borderColor = "rgba(180,140,80,0.4)"; e.target.style.boxShadow = "0 0 0 3px rgba(180,140,80,0.08)"; }}
                                            onBlur={(e) => { e.target.style.borderColor = "rgba(26,22,20,0.08)"; e.target.style.boxShadow = "none"; }} />
                                    </div>
                                    <div>
                                        <p style={questionStyle}>Bir ürünün &ldquo;hazır&rdquo; olduğunu nasıl anlarsın?</p>
                                        <textarea style={textareaStyle} placeholder="Cevabını yaz..." value={form.q_hazir_anla}
                                            onChange={(e) => update("q_hazir_anla", e.target.value)}
                                            onFocus={(e) => { e.target.style.borderColor = "rgba(180,140,80,0.4)"; e.target.style.boxShadow = "0 0 0 3px rgba(180,140,80,0.08)"; }}
                                            onBlur={(e) => { e.target.style.borderColor = "rgba(26,22,20,0.08)"; e.target.style.boxShadow = "none"; }} />
                                    </div>
                                </motion.div>

                                <motion.div variants={itemVariants}>
                                    <button onClick={next} style={{ ...nextBtnStyle(true), marginTop: "36px" }}>Devam et</button>
                                </motion.div>
                            </motion.div>
                        )}

                        {/* ── STEP 4: Müşteri Bağı ── */}
                        {step === 4 && (
                            <motion.div variants={containerVariants} initial="hidden" animate="visible" style={stepCard}>
                                <SectionBadge text="Müşteri Bağı" />
                                <motion.h1 variants={itemVariants} style={{
                                    fontSize: "34px", fontWeight: 700, marginBottom: "36px",
                                    letterSpacing: "-0.02em", ...heading,
                                }}>
                                    Ürünlerin ve insanlar...
                                </motion.h1>

                                <motion.div variants={itemVariants} style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
                                    <div>
                                        <p style={questionStyle}>Bir müşteri ürününü yıllarca sakladığını söylese, ne hissederdin?</p>
                                        <textarea style={textareaStyle} placeholder="Cevabını yaz..." value={form.q_yillarca_sakla}
                                            onChange={(e) => update("q_yillarca_sakla", e.target.value)}
                                            onFocus={(e) => { e.target.style.borderColor = "rgba(180,140,80,0.4)"; e.target.style.boxShadow = "0 0 0 3px rgba(180,140,80,0.08)"; }}
                                            onBlur={(e) => { e.target.style.borderColor = "rgba(26,22,20,0.08)"; e.target.style.boxShadow = "none"; }} />
                                    </div>
                                    <div>
                                        <p style={questionStyle}>Ürünün kimin için yapıldığını bilseydin, ne değişirdi?</p>
                                        <textarea style={textareaStyle} placeholder="Cevabını yaz..." value={form.q_kimin_icin}
                                            onChange={(e) => update("q_kimin_icin", e.target.value)}
                                            onFocus={(e) => { e.target.style.borderColor = "rgba(180,140,80,0.4)"; e.target.style.boxShadow = "0 0 0 3px rgba(180,140,80,0.08)"; }}
                                            onBlur={(e) => { e.target.style.borderColor = "rgba(26,22,20,0.08)"; e.target.style.boxShadow = "none"; }} />
                                    </div>
                                </motion.div>

                                <motion.div variants={itemVariants}>
                                    <button onClick={next} style={{ ...nextBtnStyle(true), marginTop: "36px" }}>Devam et</button>
                                </motion.div>
                            </motion.div>
                        )}

                        {/* ── STEP 5: Kendisi Hakkında ── */}
                        {step === 5 && (
                            <motion.div variants={containerVariants} initial="hidden" animate="visible" style={stepCard}>
                                <SectionBadge text="Sen Hakkında" />
                                <motion.h1 variants={itemVariants} style={{
                                    fontSize: "34px", fontWeight: 700, marginBottom: "36px",
                                    letterSpacing: "-0.02em", ...heading,
                                }}>
                                    Seni sen yapan şeyler...
                                </motion.h1>

                                <motion.div variants={itemVariants} style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
                                    <div>
                                        <p style={questionStyle}>Seni bu işe başlatan an neydi — bir insan mı, bir his mi, bir zorunluluk mu?</p>
                                        <textarea style={textareaStyle} placeholder="Cevabını yaz..." value={form.q_baslatan_an}
                                            onChange={(e) => update("q_baslatan_an", e.target.value)}
                                            onFocus={(e) => { e.target.style.borderColor = "rgba(180,140,80,0.4)"; e.target.style.boxShadow = "0 0 0 3px rgba(180,140,80,0.08)"; }}
                                            onBlur={(e) => { e.target.style.borderColor = "rgba(26,22,20,0.08)"; e.target.style.boxShadow = "none"; }} />
                                    </div>
                                    <div>
                                        <p style={questionStyle}>Üretmediğin bir gün nasıl geçer?</p>
                                        <input style={inputStyle} placeholder="Cevabını yaz..." value={form.q_uretmeyen_gun}
                                            onChange={(e) => update("q_uretmeyen_gun", e.target.value)}
                                            onFocus={(e) => { e.target.style.borderColor = "rgba(180,140,80,0.4)"; e.target.style.boxShadow = "0 0 0 3px rgba(180,140,80,0.08)"; }}
                                            onBlur={(e) => { e.target.style.borderColor = "rgba(26,22,20,0.08)"; e.target.style.boxShadow = "none"; }} />
                                    </div>
                                    <div>
                                        <p style={questionStyle}>Ellerinin en iyi bildiği şey nedir?</p>
                                        <input style={inputStyle} placeholder="Cevabını yaz..." value={form.q_eller_bilir}
                                            onChange={(e) => update("q_eller_bilir", e.target.value)}
                                            onFocus={(e) => { e.target.style.borderColor = "rgba(180,140,80,0.4)"; e.target.style.boxShadow = "0 0 0 3px rgba(180,140,80,0.08)"; }}
                                            onBlur={(e) => { e.target.style.borderColor = "rgba(26,22,20,0.08)"; e.target.style.boxShadow = "none"; }} />
                                    </div>
                                </motion.div>

                                <motion.div variants={itemVariants}>
                                    <button onClick={next} style={{ ...nextBtnStyle(true), marginTop: "36px" }}>Devam et</button>
                                </motion.div>
                            </motion.div>
                        )}

                        {/* ── STEP 6: Son Adım (Bio + KVKK) ── */}
                        {step === 6 && (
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
                                    Son bir şey daha.
                                </motion.p>

                                <motion.div variants={itemVariants} style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                                    <div>
                                        <label style={labelStyle}>Kendini kısaca tanıtır mısın?</label>
                                        <textarea style={textareaStyle} placeholder="Kısaca kendinden ve üretim hikayenden bahset..."
                                            value={form.bio} onChange={(e) => update("bio", e.target.value)}
                                            onFocus={(e) => { e.target.style.borderColor = "rgba(180,140,80,0.4)"; e.target.style.boxShadow = "0 0 0 3px rgba(180,140,80,0.08)"; }}
                                            onBlur={(e) => { e.target.style.borderColor = "rgba(26,22,20,0.08)"; e.target.style.boxShadow = "none"; }} />
                                    </div>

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
                )}

                {/* ══════ TÜKETİCİ STEPPER ══════ */}
                {role === "tuketici" && (
                    <motion.div key={`consumer-${step}`} {...slideAnim}
                        style={{ width: "100%", maxWidth: "600px", position: "relative", zIndex: 2 }}>

                        <ProgressBar />

                        <button onClick={() => step === 0 ? setRole(null) : prev()} style={backBtnStyle}>
                            ← {step === 0 ? "Geri dön" : "Önceki adım"}
                        </button>

                        {/* ── STEP 0: Tanıtım ── */}
                        {step === 0 && (
                            <motion.div variants={containerVariants} initial="hidden" animate="visible" style={stepCard}>
                                <motion.h1 variants={itemVariants} style={{
                                    fontSize: "clamp(30px, 4vw, 40px)",
                                    fontWeight: 700,
                                    lineHeight: 1.2,
                                    marginBottom: "16px",
                                    letterSpacing: "-0.02em",
                                    ...heading,
                                }}>
                                    Burada her ürünün<br />
                                    <span style={{ color: "rgba(26,22,20,0.3)" }}>bir hikayesi var.</span>
                                </motion.h1>
                                <motion.p variants={itemVariants} style={{
                                    fontSize: "16px", lineHeight: 1.8, color: "rgba(26,22,20,0.5)", marginBottom: "36px",
                                    fontWeight: 300, ...body,
                                }}>
                                    Sana en uygun ürünleri ve hikayelerini keşfetmen için seni biraz tanımak istiyoruz. Sadece birkaç soru — kişisel bilgi almıyoruz.
                                </motion.p>

                                <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginBottom: "32px" }}>
                                    <FeatureCard icon="🎯" title="Sana özel öneriler" desc="zevklerine göre seni doğru zanaatkârlarla buluştururuz." />
                                    <FeatureCard icon="📖" title="Hikayeyi gör" desc="her ürünün arkasında bir insan, bir emek, bir tutku var." />
                                </div>

                                <motion.div variants={itemVariants}>
                                    <button onClick={next} style={nextBtnStyle(true)}>Başlayalım</button>
                                </motion.div>
                            </motion.div>
                        )}

                        {/* ── STEP 1: Hangi tür ürünlere ilgi duyarsın? ── */}
                        {step === 1 && (
                            <motion.div variants={containerVariants} initial="hidden" animate="visible" style={stepCard}>
                                <SectionBadge text="İlgi Alanları" />
                                <motion.h1 variants={itemVariants} style={{
                                    fontSize: "34px", fontWeight: 700, marginBottom: "12px",
                                    letterSpacing: "-0.02em", ...heading,
                                }}>
                                    Hangi tür ürünlere ilgi duyarsın?
                                </motion.h1>
                                <motion.p variants={itemVariants} style={{
                                    fontSize: "15px", color: "rgba(26,22,20,0.4)", marginBottom: "36px",
                                    fontWeight: 300, ...body,
                                }}>
                                    Birden fazla seçebilirsin.
                                </motion.p>

                                <motion.div variants={itemVariants} style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "40px" }}>
                                    {["Takı & Aksesuar", "Seramik & Çömlek", "Dokuma & Tekstil", "Ahşap İşçiliği", "Deri İşçiliği", "Cam İşçiliği", "Resim & İllüstrasyon", "Ev Dekorasyonu", "Heykel", "Mum & Sabun"].map((item) => (
                                        <motion.button
                                            key={item}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => toggleConsumerArray("interests", item)}
                                            className={consumerForm.interests.includes(item) ? "chip-selected" : ""}
                                            style={chipBtn(consumerForm.interests.includes(item))}
                                        >
                                            {item}
                                        </motion.button>
                                    ))}
                                </motion.div>

                                <motion.div variants={itemVariants}>
                                    <button onClick={next} style={nextBtnStyle(consumerForm.interests.length > 0)}
                                        disabled={consumerForm.interests.length === 0}>Devam et</button>
                                </motion.div>
                            </motion.div>
                        )}

                        {/* ── STEP 2: Hediye & Tercih ── */}
                        {step === 2 && (
                            <motion.div variants={containerVariants} initial="hidden" animate="visible" style={stepCard}>
                                <SectionBadge text="Tercihler" />
                                <motion.h1 variants={itemVariants} style={{
                                    fontSize: "30px", fontWeight: 700, marginBottom: "12px",
                                    letterSpacing: "-0.02em", lineHeight: 1.2, ...heading,
                                }}>
                                    Bir hediye alırken en çok neye dikkat edersin?
                                </motion.h1>
                                <motion.p variants={itemVariants} style={{
                                    fontSize: "15px", color: "rgba(26,22,20,0.4)", marginBottom: "32px",
                                    fontWeight: 300, ...body,
                                }}>
                                    Birden fazla seçebilirsin.
                                </motion.p>

                                <motion.div variants={itemVariants} style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "44px" }}>
                                    {["Hikayesi olması", "El yapımı olması", "Özgün tasarım", "Kişiye özel olabilmesi", "Kaliteli malzeme", "Uygun fiyat", "Çevreye duyarlı", "Yerel üretim"].map((item) => (
                                        <motion.button
                                            key={item}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => toggleConsumerArray("giftPriority", item)}
                                            className={consumerForm.giftPriority.includes(item) ? "chip-selected" : ""}
                                            style={chipBtn(consumerForm.giftPriority.includes(item))}
                                        >
                                            {item}
                                        </motion.button>
                                    ))}
                                </motion.div>

                                <motion.h1 variants={itemVariants} style={{
                                    fontSize: "30px", fontWeight: 700, marginBottom: "12px",
                                    letterSpacing: "-0.02em", lineHeight: 1.2, ...heading,
                                }}>
                                    Bir ürünü alırken seni en çok ne etkiler?
                                </motion.h1>
                                <motion.p variants={itemVariants} style={{
                                    fontSize: "15px", color: "rgba(26,22,20,0.4)", marginBottom: "32px",
                                    fontWeight: 300, ...body,
                                }}>
                                    Birden fazla seçebilirsin.
                                </motion.p>

                                <motion.div variants={itemVariants} style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "40px" }}>
                                    {["Hikayesi", "Yapan kişi", "Görünümü", "Malzemesi", "Nadir olması", "Kişiselleştirilebilmesi"].map((item) => (
                                        <motion.button
                                            key={item}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => toggleConsumerArray("whatInfluences", item)}
                                            className={consumerForm.whatInfluences.includes(item) ? "chip-selected" : ""}
                                            style={chipBtn(consumerForm.whatInfluences.includes(item))}
                                        >
                                            {item}
                                        </motion.button>
                                    ))}
                                </motion.div>

                                <motion.div variants={itemVariants}>
                                    <button onClick={next} style={nextBtnStyle(true)}>Devam et</button>
                                </motion.div>
                            </motion.div>
                        )}

                        {/* ── STEP 3: Tarz + Kim İçin + Bitir ── */}
                        {step === 3 && (
                            <motion.div variants={containerVariants} initial="hidden" animate="visible" style={stepCard}>
                                <SectionBadge text="Son Adım" />
                                <motion.h1 variants={itemVariants} style={{
                                    fontSize: "30px", fontWeight: 700, marginBottom: "12px",
                                    letterSpacing: "-0.02em", lineHeight: 1.2, ...heading,
                                }}>
                                    Sana en çok hitap eden tarz hangisi?
                                </motion.h1>
                                <motion.p variants={itemVariants} style={{
                                    fontSize: "15px", color: "rgba(26,22,20,0.4)", marginBottom: "32px",
                                    fontWeight: 300, ...body,
                                }}>
                                    Birini seç.
                                </motion.p>

                                <motion.div variants={itemVariants} style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "44px" }}>
                                    {["Minimal & Sade", "Vintage & Nostaljik", "Renkli & Cesur", "Doğal & Organik", "Bohem & Özgür", "Klasik & Zarif"].map((item) => (
                                        <motion.button
                                            key={item}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => setConsumerForm({ ...consumerForm, stylePref: item })}
                                            className={consumerForm.stylePref === item ? "chip-selected" : ""}
                                            style={chipBtn(consumerForm.stylePref === item)}
                                        >
                                            {item}
                                        </motion.button>
                                    ))}
                                </motion.div>

                                <motion.h1 variants={itemVariants} style={{
                                    fontSize: "30px", fontWeight: 700, marginBottom: "12px",
                                    letterSpacing: "-0.02em", lineHeight: 1.2, ...heading,
                                }}>
                                    Ürünü genellikle kim için alırsın?
                                </motion.h1>
                                <motion.p variants={itemVariants} style={{
                                    fontSize: "15px", color: "rgba(26,22,20,0.4)", marginBottom: "32px",
                                    fontWeight: 300, ...body,
                                }}>
                                    Birden fazla seçebilirsin.
                                </motion.p>

                                <motion.div variants={itemVariants} style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "44px" }}>
                                    {["Kendim için", "Sevgilim", "Annem/babam", "Arkadaşım", "Özel bir gün için", "Ev için"].map((item) => (
                                        <motion.button
                                            key={item}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => toggleConsumerArray("buyFor", item)}
                                            className={consumerForm.buyFor.includes(item) ? "chip-selected" : ""}
                                            style={chipBtn(consumerForm.buyFor.includes(item))}
                                        >
                                            {item}
                                        </motion.button>
                                    ))}
                                </motion.div>

                                <motion.div variants={itemVariants}>
                                    <motion.button
                                        whileHover={consumerForm.stylePref ? { scale: 1.02, boxShadow: "0 12px 40px rgba(26,22,20,0.2)" } : {}}
                                        whileTap={consumerForm.stylePref ? { scale: 0.98 } : {}}
                                        onClick={handleSubmit}
                                        disabled={!consumerForm.stylePref}
                                        style={nextBtnStyle(!!consumerForm.stylePref)}
                                    >
                                        Keşfetmeye Başla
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
                )}

            </AnimatePresence>
        </div>
    );
}
