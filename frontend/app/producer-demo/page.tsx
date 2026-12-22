"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DEMO_CHAT, DEMO_EMAIL, DEMO_PRODUCER_ID } from "../lib/demo";
import { isDemo } from "../lib/isDemo";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
const DEMO_AUTH_STORAGE_KEY = "lumina_demo_auth_v1";
const MAX_ORIGINAL_IMAGE_BYTES = 30 * 1024 * 1024; // hard stop for extreme uploads
const TARGET_UPLOAD_BYTES = 8 * 1024 * 1024; // preferred upload size after client compression
const MAX_DIMENSION = 2000;

interface Message {
  from: "user" | "bot";
  text: string;
  imageUrl?: string;
}

interface PhotoComposerState {
  file: File;
  previewUrl: string;
}

interface EmailPreviewData {
  productName: string;
  producerName: string;
  summary: string;
  excerpt: string;
  emotions: string[];
  firstDay: number;
}

interface DemoAuthPayload {
  producer_id: string;
  name: string;
  status: "created" | "login";
}

type Phase = "chat" | "form" | "email";

function formatBotText(text: string) {
  return text.split("\n").map((line, i) => {
    const parts = line.split(/\*([^*]+)\*/g);
    return (
      <span key={i}>
        {parts.map((p, j) => j % 2 === 1 ? <strong key={j}>{p}</strong> : p)}
        {i < text.split("\n").length - 1 && <br />}
      </span>
    );
  });
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Görsel okunamadı"));
    };
    img.src = url;
  });
}

async function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Görsel sıkıştırma başarısız"));
          return;
        }
        resolve(blob);
      },
      "image/jpeg",
      quality,
    );
  });
}

async function normalizeImageForUpload(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Lütfen bir görsel dosyası seç.");
  }

  if (file.size > MAX_ORIGINAL_IMAGE_BYTES) {
    throw new Error("Fotoğraf çok büyük. Lütfen 30 MB altında bir dosya seç.");
  }

  if (file.size <= TARGET_UPLOAD_BYTES && file.type !== "image/heic" && file.type !== "image/heif") {
    return file;
  }

  let image: HTMLImageElement;
  try {
    image = await loadImageFromFile(file);
  } catch {
    if (file.size <= 20 * 1024 * 1024) {
      // Some devices provide HEIC files that canvas cannot decode; backend can still handle them.
      return file;
    }
    throw new Error("Fotoğraf işlenemedi ve çok büyük. Lütfen daha küçük bir fotoğraf seç.");
  }
  const ratio = Math.min(1, MAX_DIMENSION / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * ratio));
  const height = Math.max(1, Math.round(image.height * ratio));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Görsel işlenemedi.");
  }

  ctx.drawImage(image, 0, 0, width, height);

  const qualitySteps = [0.86, 0.78, 0.7, 0.62, 0.55, 0.48];
  let smallestBlob: Blob | null = null;
  for (const quality of qualitySteps) {
    const blob = await canvasToBlob(canvas, quality);
    if (!smallestBlob || blob.size < smallestBlob.size) {
      smallestBlob = blob;
    }
    if (blob.size <= TARGET_UPLOAD_BYTES) {
      break;
    }
  }

  if (!smallestBlob) {
    throw new Error("Fotoğraf sıkıştırılamadı. Tekrar deneyin.");
  }

  const normalizedName = file.name.replace(/\.[^.]+$/, "") || "photo";
  return new File([smallestBlob], `${normalizedName}.jpg`, {
    type: "image/jpeg",
    lastModified: Date.now(),
  });
}

/* ── Guide steps ── */
const guideSteps = [
  {
    step: "1",
    title: "Menüden \"Yeni ürün\" seçin",
    desc: "Lumina AI sizi karşılayacak. Mesaj kutusuna \"2\" veya \"Yeni ürün\" yazarak yeni bir ürün paylaşımı başlatın.",
  },
  {
    step: "2",
    title: "Ürün adını yazın",
    desc: "Bot size hangi ürünü paylaşmak istediğinizi soracak. Örneğin: \"Mor Menekşe Kolyesi\" veya \"Bakır Bilezik\" yazın.",
  },
  {
    step: "3",
    title: "Günlük notunuzu gönderin",
    desc: "Bugün ne yaptığınızı kısa bir notla anlatın. Örneğin: \"Bugün telin ilk kıvrımını verdim, metal soğuktu ama ellerim alıştı.\"",
  },
  {
    step: "4",
    title: "AI hikayenizi onaylayın",
    desc: "Lumina AI notunuzu şiirsel bir günlük girdisine dönüştürecek. Beğendiyseniz \"Evet\" yazarak onaylayın.",
  },
  {
    step: "5",
    title: "Ürünü tamamlayın",
    desc: "Ürün bittiyse \"Ürünüm tamamlandı\" yazın. Alıcıya otomatik olarak bir hikaye e-postası gönderilir.",
  },
];

/* ── Email Preview Component ── */
function EmailView({
  buyerName,
  buyerEmail,
  previewData,
  visitorName,
  onCTA,
}: {
  buyerName: string;
  buyerEmail: string;
  previewData: EmailPreviewData | null;
  visitorName: string;
  onCTA: () => void;
}) {
  const productName = previewData?.productName || "özel ürününüz";
  const producerName = previewData?.producerName || visitorName || "Üretici";
  const summaryText = previewData?.summary || "Üretim hikayesi hazırlanıyor.";
  const excerptText = previewData?.excerpt || "Hikaye alıntısı yakında burada görünecek.";
  const emotionTags = previewData?.emotions?.length ? previewData.emotions : ["sabır", "tutku", "huzur"];
  const dayLabel = previewData?.firstDay || 1;

  return (
    <div style={{
      minHeight: "100dvh",
      background: "#111b21",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'Segoe UI', sans-serif",
      padding: "24px",
      animation: "fade-in 0.6s ease",
    }}>
      <div style={{
        width: "min(680px, 100%)",
        background: "#1c1c1e",
        borderRadius: 20,
        overflow: "hidden",
        boxShadow: "0 40px 100px rgba(0,0,0,0.8)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}>
        {/* Fake email client chrome */}
        <div style={{
          background: "#2c2c2e",
          padding: "12px 18px",
          display: "flex",
          alignItems: "center",
          gap: 12,
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}>
          <div style={{ display: "flex", gap: 7 }}>
            {["#ff5f57", "#ffbd2e", "#28c840"].map((c) => (
              <div key={c} style={{ width: 12, height: 12, borderRadius: "50%", background: c }} />
            ))}
          </div>
          <div style={{
            flex: 1,
            background: "#3a3a3c",
            borderRadius: 6,
            padding: "5px 14px",
            textAlign: "center",
          }}>
            <span style={{ color: "#8e8e93", fontSize: 12 }}>
              Gelen Kutusu — {buyerEmail || "alici@ornek.com"}
            </span>
          </div>
        </div>

        {/* Email meta header */}
        <div style={{
          padding: "20px 28px 14px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          background: "#1c1c1e",
        }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
            <div>
              <h1 style={{ fontSize: 17, fontWeight: 600, color: "#fff", margin: "0 0 8px" }}>
                Senin için özel bir hikaye hazır ✨
              </h1>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px", fontSize: 12, color: "#8e8e93" }}>
                <span><strong style={{ color: "#b48c50" }}>Lumina</strong> &lt;hikaye@lumina.app&gt;</span>
                <span>Kime: {buyerEmail || "alici@ornek.com"}</span>
              </div>
            </div>
            <span style={{ fontSize: 12, color: "#8e8e93", flexShrink: 0 }}>Az önce</span>
          </div>
        </div>

        {/* Email body – white background like real email */}
        <div style={{
          background: "#fff",
          padding: "32px 36px 40px",
          maxHeight: "65vh",
          overflowY: "auto",
        }}>
          {/* Logo */}
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <img
              src="/Lumina.png"
              alt="Lumina"
              style={{
                width: "min(260px, 75%)",
                height: "auto",
                objectFit: "contain",
                filter: "drop-shadow(0 8px 22px rgba(180,140,80,0.16))",
              }}
            />
          </div>

          <p style={{ fontSize: 16, color: "#1a1a1a", marginBottom: 20, lineHeight: 1.7 }}>
            Merhaba <strong>{buyerName || "değerli misafirimiz"}</strong>,
          </p>

          <p style={{ fontSize: 15, color: "#444", lineHeight: 1.85, marginBottom: 20 }}>
            <strong>{producerName}</strong>, senin için bir şey yarattı.
            {` ${productName} `}için üretim sürecinin her adımı günlüğe işlendi.
            Şimdi o hikaye sana geliyor.
          </p>

          {/* Story excerpt */}
          <div style={{
            borderLeft: "3px solid #b48c50",
            background: "#faf7f2",
            padding: "16px 20px",
            borderRadius: "0 12px 12px 0",
            margin: "24px 0",
          }}>
            <p style={{ fontSize: 14, color: "#555", lineHeight: 1.9, fontStyle: "italic", margin: 0 }}>
              &ldquo;{excerptText}&rdquo;
            </p>
            <p style={{ fontSize: 12, color: "#b48c50", marginTop: 10, fontWeight: 600, margin: "10px 0 0" }}>
              — {producerName}, Gün {dayLabel}
            </p>
          </div>

          <p style={{ fontSize: 15, color: "#444", lineHeight: 1.85, marginBottom: 32 }}>
            {summaryText}
          </p>

          {/* CTA */}
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <button
              onClick={onCTA}
              style={{
                padding: "16px 52px",
                background: "linear-gradient(135deg, #b48c50, #8a5cc6)",
                border: "none",
                borderRadius: 9999,
                color: "#fff",
                fontSize: 16,
                fontWeight: 600,
                cursor: "pointer",
                boxShadow: "0 4px 24px rgba(180,140,80,0.35)",
                transition: "transform 0.2s, box-shadow 0.2s",
                fontFamily: "'Segoe UI', sans-serif",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "scale(1.04)";
                e.currentTarget.style.boxShadow = "0 8px 32px rgba(180,140,80,0.5)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "scale(1)";
                e.currentTarget.style.boxShadow = "0 4px 24px rgba(180,140,80,0.35)";
              }}
            >
              Hikayeni Keşfet →
            </button>
          </div>

          {/* Emotion tags */}
          <div style={{ textAlign: "center", marginBottom: 28, display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
            {emotionTags.map((tag) => (
              <span key={tag} style={{
                padding: "4px 14px",
                background: "rgba(180,140,80,0.08)",
                border: "1px solid rgba(180,140,80,0.3)",
                borderRadius: 9999,
                fontSize: 12,
                color: "#b48c50",
                fontWeight: 500,
              }}>{tag}</span>
            ))}
          </div>

          {/* Footer */}
          <div style={{ borderTop: "1px solid #eee", paddingTop: 20, textAlign: "center" }}>
            <p style={{ fontSize: 12, color: "#aaa", lineHeight: 1.7, margin: 0 }}>
              Lumina — Her ürünün bir hikayesi var.<br />
              Bu e-posta yalnızca <strong style={{ color: "#b48c50" }}>{buyerName}</strong> için oluşturuldu.
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.97) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
}

/* ── Main Component ── */
export default function ProducerDemo() {
  const [producerId, setProducerId] = useState("");
  const [visitorName, setVisitorName] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [bootstrapping, setBootstrapping] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [phase, setPhase] = useState<Phase>("chat");
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [emailPreviewData, setEmailPreviewData] = useState<EmailPreviewData | null>(null);
  const [emailPreviewLoading, setEmailPreviewLoading] = useState(false);
  const [emailPreviewError, setEmailPreviewError] = useState("");
  const [photoComposer, setPhotoComposer] = useState<PhotoComposerState | null>(null);
  const [photoCaption, setPhotoCaption] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [photoProcessing, setPhotoProcessing] = useState(false);
  const [isMobileLayout, setIsMobileLayout] = useState(false);
  const [guideDrawerOpen, setGuideDrawerOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sentPreviewUrlsRef = useRef<string[]>([]);
  const composerPreviewRef = useRef<string | null>(null);
  const router = useRouter();

  function typingDelay(text: string) {
    const base = 800 + Math.random() * 700;
    const perChar = Math.min(text.length * 12, 2000);
    return base + perChar;
  }

  function addBotMessage(text: string) {
    return new Promise<void>((resolve) => {
      setTyping(true);
      const delay = typingDelay(text);
      setTimeout(() => {
        setTyping(false);
        setMessages((prev) => [...prev, { from: "bot", text }]);
        // Detect product completion from bot reply
        if (text.includes("Tebrikler") && text.includes("tamamlandı")) {
          setTimeout(() => setCompleted(true), 800);
        }
        resolve();
      }, delay);
    });
  }

  function persistAuth(nextProducerId: string, nextName: string) {
    if (typeof window === "undefined") return;
    localStorage.setItem(
      DEMO_AUTH_STORAGE_KEY,
      JSON.stringify({ producerId: nextProducerId, name: nextName }),
    );
  }

  function clearAuth() {
    if (typeof window === "undefined") return;
    localStorage.removeItem(DEMO_AUTH_STORAGE_KEY);
  }

  async function startChatSession(nextProducerId: string, nextName: string) {
    setAuthError("");
    setProducerId(nextProducerId);
    setVisitorName(nextName);
    setTyping(true);
    try {
      const res = await fetch(`${API}/demo/chat/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ producer_id: nextProducerId }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Demo oturumu başlatılamadı");
      }
      const data = await res.json();
      await new Promise((r) => setTimeout(r, 900));
      setMessages([{ from: "bot", text: data.reply }]);
      setStarted(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Demo oturumu başlatılamadı";
      clearAuth();
      setProducerId("");
      setVisitorName("");
      setStarted(false);
      setMessages([]);
      setAuthError(message);
    } finally {
      setTyping(false);
      setBootstrapping(false);
    }
  }

  async function authenticateAndStart() {
    const trimmedName = nameInput.trim();
    const trimmedPin = pinInput.trim();

    if (!trimmedName) {
      setAuthError("Lütfen bir isim gir.");
      return;
    }
    if (trimmedPin && !/^\d{4}$/.test(trimmedPin)) {
      setAuthError("PIN 4 haneli sayı olmalı.");
      return;
    }

    setAuthLoading(true);
    setAuthError("");
    try {
      const res = await fetch(`${API}/demo/auth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmedName, pin: trimmedPin }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Giriş başarısız");
      }

      const payload = await res.json() as DemoAuthPayload;
      persistAuth(payload.producer_id, payload.name);
      setMessages([]);
      setInput("");
      setCompleted(false);
      setPhase("chat");
      await startChatSession(payload.producer_id, payload.name);
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Giriş başarısız";
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  }

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Demo mode: no name or PIN, open a finished sample conversation.
    if (isDemo) {
      setProducerId(DEMO_PRODUCER_ID);
      setVisitorName("Misafir");
      setBuyerName("Misafir");
      setMessages(DEMO_CHAT);
      setStarted(true);
      setCompleted(true);
      setBootstrapping(false);
      return;
    }

    const raw = localStorage.getItem(DEMO_AUTH_STORAGE_KEY);
    if (!raw) {
      setBootstrapping(false);
      return;
    }

    try {
      const parsed = JSON.parse(raw) as { producerId?: string; name?: string };
      if (parsed.producerId && parsed.name) {
        void startChatSession(parsed.producerId, parsed.name);
        return;
      }
    } catch {
      // Fall through to clearing broken cache.
    }

    clearAuth();
    setBootstrapping(false);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkViewport = () => {
      const mobile = window.innerWidth <= 960;
      setIsMobileLayout(mobile);
      if (!mobile) {
        setGuideDrawerOpen(false);
      }
    };

    checkViewport();
    window.addEventListener("resize", checkViewport);
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  useEffect(() => {
    if (phase !== "chat") {
      setGuideDrawerOpen(false);
    }
  }, [phase]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => {
    composerPreviewRef.current = photoComposer?.previewUrl ?? null;
  }, [photoComposer]);

  useEffect(() => {
    return () => {
      sentPreviewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      if (composerPreviewRef.current) {
        URL.revokeObjectURL(composerPreviewRef.current);
      }
    };
  }, []);

  function closePhotoComposer() {
    if (!photoComposer) return;
    URL.revokeObjectURL(photoComposer.previewUrl);
    setPhotoComposer(null);
    setPhotoCaption("");
    setPhotoError("");
  }

  async function sendToBot(text: string, imageUrl?: string) {
    if (!producerId) {
      await addBotMessage("Oturum bulunamadı. Lütfen yeniden giriş yap.");
      return;
    }
    setMessages((prev) => [...prev, { from: "user", text: imageUrl ? "" : text, imageUrl }]);
    setLoading(true);
    try {
      const res = await fetch(`${API}/demo/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ producer_id: producerId, message: text }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Mesaj gönderilemedi");
      }
      const data = await res.json();
      await addBotMessage(data.reply);
    } catch {
      await addBotMessage("Bir hata oluştu, tekrar dene.");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    await sendToBot(text);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const rawFile = e.target.files?.[0];
    if (!rawFile || loading || !started || photoProcessing) return;
    e.target.value = "";

    setPhotoError("");
    setPhotoProcessing(true);
    setInput("");

    try {
      const file = await normalizeImageForUpload(rawFile);
      const previewUrl = URL.createObjectURL(file);
      setPhotoComposer({ file, previewUrl });
      setPhotoCaption("");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Fotoğraf işlenemedi. Tekrar dene.";
      setPhotoError(message);
      await addBotMessage(message);
    } finally {
      setPhotoProcessing(false);
    }
  }

  async function sendPhotoWithCaption() {
    if (!photoComposer || loading || photoProcessing) return;
    if (!producerId) {
      await addBotMessage("Oturum bulunamadı. Lütfen yeniden giriş yap.");
      return;
    }

    const caption = photoCaption.trim();
    if (!caption) return;

    const { file, previewUrl } = photoComposer;
    if (file.size > 20 * 1024 * 1024) {
      await addBotMessage(`Fotoğraf hâlâ çok büyük (${formatBytes(file.size)}). Lütfen farklı bir fotoğraf seç.`);
      return;
    }

    setPhotoComposer(null);
    setPhotoCaption("");
    setPhotoError("");
    sentPreviewUrlsRef.current.push(previewUrl);

    // Show user payload immediately in chat
    setMessages((prev) => [...prev, { from: "user", text: caption, imageUrl: previewUrl }]);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("producer_id", producerId);
      formData.append("file", file);
      formData.append("text", caption);

      const res = await fetch(`${API}/demo/chat/photo`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Fotoğraf gönderilemedi");
      }
      const data = await res.json();
      await addBotMessage(data.reply);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Fotoğraf gönderilemedi, tekrar dene.";
      await addBotMessage(message);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  async function openEmailPreview() {
    if (!buyerName.trim() || emailPreviewLoading || !producerId) return;
    setEmailPreviewLoading(true);
    setEmailPreviewError("");
    if (isDemo) {
      setEmailPreviewData(DEMO_EMAIL);
      setPhase("email");
      setEmailPreviewLoading(false);
      return;
    }
    try {
      const res = await fetch(`${API}/demo/email-preview?producer_id=${encodeURIComponent(producerId)}`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Önizleme hazırlanamadı");
      }
      const data = await res.json();
      setEmailPreviewData(data);
      setPhase("email");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Önizleme hazırlanamadı";
      setEmailPreviewError(message);
    } finally {
      setEmailPreviewLoading(false);
    }
  }

  function switchAccount() {
    clearAuth();
    setProducerId("");
    setVisitorName("");
    setNameInput("");
    setPinInput("");
    setAuthError("");
    setMessages([]);
    setInput("");
    setStarted(false);
    setCompleted(false);
    setPhase("chat");
    setBuyerName("");
    setBuyerEmail("");
    setEmailPreviewData(null);
    setEmailPreviewError("");
    setPhotoComposer(null);
    setPhotoCaption("");
    setPhotoError("");
    setBootstrapping(false);
  }

  // Name entry screen
  if (bootstrapping) {
    return (
      <div style={{
        minHeight: "100dvh",
        background: "#111b21",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#8e8e93",
        fontFamily: "'Segoe UI', sans-serif",
        padding: "24px",
      }}>
        Demo oturumu yükleniyor...
      </div>
    );
  }

  if (!visitorName || !producerId) {
    return (
      <div style={{
        minHeight: "100dvh",
        background: "#111b21",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Segoe UI', sans-serif",
        padding: "24px",
      }}>
        <div style={{
          background: "#1c1c1e",
          borderRadius: 24,
          padding: "52px 44px 44px",
          width: "min(460px, 100%)",
          boxShadow: "0 40px 100px rgba(0,0,0,0.8)",
          border: "1px solid rgba(255,255,255,0.08)",
          textAlign: "center",
        }}>
          <h2 style={{ color: "#fff", fontSize: 22, fontWeight: 600, margin: "0 0 10px" }}>
            Lumina AI Demo
          </h2>
          <p style={{ color: "#8e8e93", fontSize: 15, margin: "0 0 32px", lineHeight: 1.5 }}>
            İsim ve 4 haneli PIN ile giriş yap.
          </p>
          <form onSubmit={(e) => { e.preventDefault(); void authenticateAndStart(); }}>
            <input
              autoFocus
              type="text"
              value={nameInput}
              maxLength={20}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Ad Soyad (max 20)"
              style={{
                width: "100%",
                padding: "14px 18px",
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.1)",
                background: "rgba(255,255,255,0.06)",
                color: "#fff",
                fontSize: 15,
                outline: "none",
                boxSizing: "border-box",
                marginBottom: 16,
              }}
            />
            <input
              type="password"
              value={pinInput}
              maxLength={4}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 4))}
              placeholder="4 haneli PIN"
              style={{
                width: "100%",
                padding: "14px 18px",
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.1)",
                background: "rgba(255,255,255,0.06)",
                color: "#fff",
                fontSize: 15,
                outline: "none",
                boxSizing: "border-box",
                marginBottom: 16,
                letterSpacing: "0.3em",
              }}
            />
            {authError && (
              <p style={{ margin: "0 0 14px", color: "#ff8080", fontSize: 13, lineHeight: 1.5 }}>
                {authError}
              </p>
            )}
            <button
              type="submit"
              disabled={!nameInput.trim() || authLoading}
              style={{
                width: "100%",
                padding: "14px",
                borderRadius: 9999,
                border: "none",
                background: nameInput.trim() && !authLoading ? "#b48c50" : "#3a3a3c",
                color: "#fff",
                fontSize: 15,
                fontWeight: 600,
                cursor: nameInput.trim() && !authLoading ? "pointer" : "default",
                transition: "background 0.2s",
              }}
            >
              {authLoading ? "Bağlanıyor..." : "Demoya Başla"}
            </button>
            <p style={{ color: "#6f7d86", fontSize: 12, marginTop: 14, lineHeight: 1.55 }}>
              Bu isim daha önce alındıysa aynı isimle giriş için PIN gerekir.
            </p>
          </form>
        </div>
      </div>
    );
  }

  // Email phase — full screen takeover
  if (phase === "email") {
    return (
      <EmailView
        buyerName={buyerName}
        buyerEmail={buyerEmail}
        previewData={emailPreviewData}
        visitorName={visitorName}
        onCTA={() => router.push(`/journal/${producerId}`)}
      />
    );
  }

  return (
    <div style={{
      minHeight: "100dvh",
      background: "#111b21",
      display: "flex",
      alignItems: isMobileLayout ? "stretch" : "center",
      justifyContent: "center",
      gap: isMobileLayout ? 0 : 40,
      fontFamily: "'Segoe UI', sans-serif",
      padding: isMobileLayout ? "0" : "24px",
      position: "relative",
    }}>
      <button
        onClick={isDemo ? () => router.push("/") : switchAccount}
        style={{
          position: "fixed",
          top: isMobileLayout ? "calc(env(safe-area-inset-top) + 10px)" : 16,
          right: 16,
          zIndex: 70,
          minHeight: 44,
          padding: "10px 14px",
          borderRadius: 9999,
          border: "1px solid rgba(255,255,255,0.18)",
          background: "rgba(17,27,33,0.85)",
          color: "#c6d1d8",
          fontSize: 12,
          cursor: "pointer",
          fontFamily: "'Segoe UI', sans-serif",
        }}
      >
        {isDemo ? "Ana Sayfa" : "Hesabı Değiştir"}
      </button>

      {phase === "chat" && isMobileLayout && (
        <button
          onClick={() => setGuideDrawerOpen((prev) => !prev)}
          style={{
            position: "fixed",
            right: 12,
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 65,
            width: 52,
            minHeight: 120,
            borderRadius: 18,
            border: "1px solid rgba(255,255,255,0.18)",
            background: "rgba(32,44,51,0.92)",
            color: "#e9edef",
            fontSize: 11,
            lineHeight: 1.25,
            letterSpacing: "0.03em",
            cursor: "pointer",
            padding: "10px 8px",
            boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            writingMode: "vertical-rl",
            textOrientation: "mixed",
          }}
          aria-label="Demo rehberini aç"
        >
          Rehber {guideDrawerOpen ? "•" : "→"}
        </button>
      )}

      {/* ── Phone shell wrapper (dims in form phase) ── */}
      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: isMobileLayout ? 12 : 16,
        transition: "opacity 0.5s ease, transform 0.5s ease",
        opacity: phase === "form" ? 0.35 : 1,
        transform: phase === "form" ? "scale(0.95)" : "scale(1)",
        pointerEvents: phase === "form" ? "none" : "auto",
        flexShrink: 0,
        width: isMobileLayout ? "100%" : "auto",
        paddingTop: isMobileLayout ? "calc(env(safe-area-inset-top) + 12px)" : 0,
        paddingBottom: isMobileLayout ? "calc(env(safe-area-inset-bottom) + 10px)" : 0,
      }}>
        {/* Phone shell */}
        <div style={{
          width: isMobileLayout ? "min(440px, calc(100vw - 16px))" : "min(420px, 100vw)",
          height: isMobileLayout ? "calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 24px)" : "min(780px, 100svh)",
          background: "#0b141a",
          borderRadius: isMobileLayout ? 24 : "clamp(0px, 4vw, 32px)",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 32px 80px rgba(0,0,0,0.7)",
        }}>
          {/* WhatsApp Header */}
          <div style={{
            background: "#202c33",
            padding: "12px 16px",
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexShrink: 0,
          }}>
            <div style={{
              width: 102,
              height: 34,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}>
              <img
                src="/Lumina.png"
                alt="Lumina AI"
                style={{ width: 98, height: 30, objectFit: "contain" }}
                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
              />
            </div>
            <div>
              <p style={{ color: "#e9edef", fontSize: 16, fontWeight: 600, margin: 0 }}>Lumina AI</p>
              <p style={{ color: "#8696a0", fontSize: 13, margin: 0 }}>dijital asistanın</p>
            </div>
          </div>

          {isMobileLayout && (
            <div style={{
              background: "rgba(32,44,51,0.92)",
              borderTop: "1px solid rgba(255,255,255,0.05)",
              borderBottom: "1px solid rgba(255,255,255,0.05)",
              padding: "8px 12px",
              flexShrink: 0,
            }}>
              <p style={{ color: "#9db2bf", fontSize: 11.5, lineHeight: 1.45, margin: 0 }}>
                {isDemo ? (
                  "Devam etmeyen bir hackathon projesi: bu örnek bir konuşma, mesaj gönderme kapalı."
                ) : (
                  <>
                    Hızlı başlangıç: <strong style={{ color: "#e9edef" }}>2</strong> yaz → ürün adını gir → gün notunu paylaş.
                  </>
                )}
              </p>
            </div>
          )}

          {/* Chat area */}
          <div style={{
            flex: 1,
            overflowY: "auto",
            padding: isMobileLayout ? "16px 12px 104px" : "16px 12px",
            display: "flex",
            flexDirection: "column",
            gap: 6,
            background: "#0b141a",
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}>
            {!started && (
              <div style={{ textAlign: "center", color: "#8696a0", fontSize: 14, marginTop: 40 }}>
                Bağlanıyor...
              </div>
            )}

            {messages.map((msg, i) => (
              <div key={i} style={{ display: "flex", justifyContent: msg.from === "user" ? "flex-end" : "flex-start" }}>
                <div style={{
                  maxWidth: "78%",
                  padding: msg.imageUrl && !msg.text ? "4px" : "8px 12px",
                  borderRadius: msg.from === "user" ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
                  background: msg.from === "user" ? "#005c4b" : "#202c33",
                  color: "#e9edef",
                  fontSize: 14.5,
                  lineHeight: 1.55,
                  wordBreak: "break-word",
                  boxShadow: "0 1px 2px rgba(0,0,0,0.3)",
                  overflow: "hidden",
                }}>
                  {msg.imageUrl && (
                    <img
                      src={msg.imageUrl}
                      alt="yüklenen fotoğraf"
                      style={{
                        display: "block",
                        maxWidth: "100%",
                        maxHeight: 220,
                        borderRadius: 8,
                        objectFit: "cover",
                      }}
                    />
                  )}
                  {msg.text && (
                    <span style={{ display: "block", padding: msg.imageUrl ? "6px 8px 0" : "0" }}>
                      {msg.from === "bot" ? formatBotText(msg.text) : msg.text}
                    </span>
                  )}
                  <span style={{
                    display: "block",
                    textAlign: "right",
                    fontSize: 11,
                    color: "rgba(233,237,239,0.4)",
                    marginTop: 4,
                    padding: msg.imageUrl ? "0 8px 4px" : "0",
                  }}>
                    {new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </div>
            ))}

            {(typing || loading) && (
              <div style={{ display: "flex", justifyContent: "flex-start" }}>
                <div style={{
                  padding: "10px 16px",
                  background: "#202c33",
                  borderRadius: "12px 12px 12px 2px",
                  display: "flex", gap: 5, alignItems: "center",
                }}>
                  {[0, 1, 2].map((d) => (
                    <div key={d} style={{
                      width: 8, height: 8, borderRadius: "50%",
                      background: "#8696a0",
                      animation: "typing-dot 1.2s ease-in-out infinite",
                      animationDelay: `${d * 0.2}s`,
                    }} />
                  ))}
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Photo composer panel */}
          {photoComposer && (
            <div style={{
              position: "absolute",
              inset: 0,
              zIndex: 30,
              background: "rgba(11,20,26,0.82)",
              backdropFilter: "blur(2px)",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              padding: "12px",
            }}>
              <div style={{
                width: "100%",
                background: "#202c33",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "16px",
                padding: "12px",
                boxShadow: "0 14px 34px rgba(0,0,0,0.45)",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}>
                <div style={{
                  width: "100%",
                  borderRadius: "12px",
                  overflow: "hidden",
                  border: "1px solid rgba(255,255,255,0.08)",
                  background: "#0b141a",
                  maxHeight: "220px",
                }}>
                  <img
                    src={photoComposer.previewUrl}
                    alt="Seçilen fotoğraf"
                    style={{
                      width: "100%",
                      maxHeight: "220px",
                      objectFit: "contain",
                      display: "block",
                    }}
                  />
                </div>

                <label style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  color: "#8696a0",
                }}>
                  Fotoğraf Açıklaması
                </label>
                <textarea
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  placeholder="Bu fotoğrafta bugün ne yaptığını yaz..."
                  rows={3}
                  style={{
                    width: "100%",
                    background: "#2a3942",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "10px",
                    color: "#e9edef",
                    fontSize: "14px",
                    lineHeight: 1.5,
                    padding: "10px 12px",
                    outline: "none",
                    resize: "none",
                    boxSizing: "border-box",
                    fontFamily: "'Segoe UI', sans-serif",
                  }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(0,168,132,0.5)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")}
                />
                {photoError && (
                  <p style={{ margin: 0, color: "#ff8a8a", fontSize: 12, lineHeight: 1.5 }}>
                    {photoError}
                  </p>
                )}

                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    onClick={closePhotoComposer}
                    disabled={loading || photoProcessing}
                    style={{
                      flex: 1,
                      padding: "10px 12px",
                      borderRadius: "9999px",
                      border: "1px solid rgba(255,255,255,0.15)",
                      background: "transparent",
                      color: "#8696a0",
                      fontSize: "13px",
                      fontWeight: 600,
                      cursor: loading ? "default" : "pointer",
                      fontFamily: "'Segoe UI', sans-serif",
                    }}
                  >
                    İptal
                  </button>
                  <button
                    onClick={sendPhotoWithCaption}
                    disabled={loading || photoProcessing || !photoCaption.trim()}
                    style={{
                      flex: 1,
                      padding: "10px 12px",
                      borderRadius: "9999px",
                      border: "none",
                      background: photoCaption.trim() ? "#00a884" : "#2a3942",
                      color: "#fff",
                      fontSize: "13px",
                      fontWeight: 700,
                      cursor: loading || photoProcessing || !photoCaption.trim() ? "not-allowed" : "pointer",
                      fontFamily: "'Segoe UI', sans-serif",
                    }}
                  >
                    {loading ? "Gönderiliyor..." : photoProcessing ? "Hazırlanıyor..." : "Gönder"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Input bar */}
          <div style={{
            background: "#202c33",
            padding: isMobileLayout ? "10px 12px calc(10px + env(safe-area-inset-bottom))" : "10px 12px",
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexShrink: 0,
            position: isMobileLayout ? "absolute" : "relative",
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 25,
            borderTop: "1px solid rgba(255,255,255,0.05)",
          }}>
            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleImageUpload}
              style={{ display: "none" }}
            />
            {/* Camera button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isDemo || !started || loading || !!photoComposer || photoProcessing}
              title="Fotoğraf gönder"
              style={{
                width: 44, height: 44, borderRadius: "50%",
                background: "transparent",
                border: "none", cursor: started && !loading && !photoComposer && !photoProcessing ? "pointer" : "default",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0, opacity: !isDemo && started && !loading && !photoComposer && !photoProcessing ? 1 : 0.4,
                transition: "opacity 0.2s",
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M23 19C23 19.5304 22.7893 20.0391 22.4142 20.4142C22.0391 20.7893 21.5304 21 21 21H3C2.46957 21 1.96086 20.7893 1.58579 20.4142C1.21071 20.0391 1 19.5304 1 19V8C1 7.46957 1.21071 6.96086 1.58579 6.58579C1.96086 6.21071 2.46957 6 3 6H7L9 3H15L17 6H21C21.5304 6 22.0391 6.21071 22.4142 6.58579C22.7893 6.96086 23 7.46957 23 8V19Z" stroke="#8696a0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 17C14.2091 17 16 15.2091 16 13C16 10.7909 14.2091 9 12 9C9.79086 9 8 10.7909 8 13C8 15.2091 9.79086 17 12 17Z" stroke="#8696a0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder={isDemo ? "Demoda mesaj gönderilemez" : "Bir mesaj yaz..."}
              disabled={isDemo || !started || loading}
              style={{
                flex: 1,
                background: "#2a3942",
                border: "none",
                borderRadius: 24,
                minHeight: 44,
                padding: "10px 18px",
                color: "#e9edef",
                fontSize: 15,
                outline: "none",
                fontFamily: "'Segoe UI', sans-serif",
              }}
            />
            {photoProcessing && (
              <span style={{ color: "#9db2bf", fontSize: 11, whiteSpace: "nowrap" }}>
                Fotoğraf hazırlanıyor...
              </span>
            )}
            <button
              onClick={send}
              disabled={!started || loading || !input.trim()}
              style={{
                width: 44, height: 44, borderRadius: "50%",
                background: input.trim() ? "#00a884" : "#2a3942",
                border: "none", cursor: input.trim() ? "pointer" : "default",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "background 0.2s", flexShrink: 0,
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M2 12L21 3L12 21L10 13L2 12Z" fill="#fff" />
              </svg>
            </button>
          </div>
        </div>

        {/* ── Completion CTA (appears after product done) ── */}
        {completed && phase === "chat" && (
          <div style={{
            width: isMobileLayout ? "min(440px, calc(100vw - 16px))" : "min(420px, 100vw)",
            padding: "18px 22px",
            background: "linear-gradient(135deg, rgba(0,168,132,0.12), rgba(180,140,80,0.12))",
            border: "1px solid rgba(0,168,132,0.25)",
            borderRadius: 16,
            boxSizing: "border-box",
            textAlign: "center",
            animation: "slide-up 0.5s ease",
          }}>
            <p style={{ color: "#00a884", fontSize: 12, fontWeight: 700, margin: "0 0 6px", letterSpacing: "0.1em", textTransform: "uppercase" }}>
              ✓ Üretici deneyimi tamamlandı
            </p>
            <p style={{ color: "#8696a0", fontSize: 12, lineHeight: 1.6, margin: "0 0 16px" }}>
              {isDemo ? "Hikaye tamamlanınca alıcıya giden e-postaya bakın." : "Alıcı bilgilerini girerek e-posta önizlemesine geçin."}
            </p>
            <button
              onClick={() => (isDemo ? void openEmailPreview() : setPhase("form"))}
              style={{
                width: "100%",
                padding: "13px",
                background: "linear-gradient(135deg, #00a884, #b48c50)",
                border: "none",
                borderRadius: 9999,
                color: "#fff",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "'Segoe UI', sans-serif",
                transition: "opacity 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              Alıcı Deneyimine Geç →
            </button>
          </div>
        )}
      </div>

      {/* ── Right panel: Guide or Buyer Form ── */}
      {phase === "chat" && (
        <div className="guide-panel" style={{
          width: isMobileLayout ? "min(300px, 75vw)" : 320,
          maxHeight: isMobileLayout ? "calc(100dvh - 120px)" : "min(780px, 100svh)",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 16,
          flexShrink: 0,
          position: isMobileLayout ? "fixed" : "relative",
          top: isMobileLayout ? "calc(env(safe-area-inset-top) + 72px)" : undefined,
          right: isMobileLayout ? 12 : undefined,
          zIndex: isMobileLayout ? 64 : undefined,
          background: isMobileLayout ? "rgba(17,27,33,0.96)" : "transparent",
          border: isMobileLayout ? "1px solid rgba(255,255,255,0.12)" : "none",
          borderRadius: isMobileLayout ? 16 : 0,
          padding: isMobileLayout ? "12px" : 0,
          boxShadow: isMobileLayout ? "0 20px 42px rgba(0,0,0,0.45)" : "none",
          transform: isMobileLayout ? (guideDrawerOpen ? "translateX(0)" : "translateX(calc(100% + 16px))") : "none",
          opacity: isMobileLayout ? (guideDrawerOpen ? 1 : 0) : 1,
          pointerEvents: isMobileLayout ? (guideDrawerOpen ? "auto" : "none") : "auto",
          transition: "transform 0.28s ease, opacity 0.22s ease",
        }}>
          <div style={{ marginBottom: 8 }}>
            <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.2em", textTransform: "uppercase", color: "#00a884", marginBottom: 8 }}>
              {isDemo ? "Demo" : "Nasıl Kullanılır?"}
            </p>
            <h2 style={{ fontSize: 22, fontWeight: 600, color: "#e9edef", lineHeight: 1.3, margin: 0 }}>
              {isDemo ? "Örnek Konuşma" : "WhatsApp Demo Rehberi"}
            </h2>
            <p style={{ fontSize: 13, color: "#8696a0", marginTop: 8, lineHeight: 1.6 }}>
              {isDemo
                ? "Bu devam etmeyen bir hackathon projesi, o yüzden mesaj gönderme kapalı. Konuşma, bir üreticinin WhatsApp'tan not gönderip hikayesini nasıl oluşturduğunu gösteriyor."
                : "Bir zanaatkâr gibi Lumina AI ile konuşun. Aşağıdaki adımları takip edin."}
            </p>
          </div>

          {!isDemo && (
            <>
              {guideSteps.map((g) => (
                <div key={g.step} style={{
                  padding: "16px 18px",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 14,
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <span style={{
                      width: 26, height: 26, borderRadius: "50%",
                      background: "rgba(0,168,132,0.15)", color: "#00a884",
                      fontSize: 13, fontWeight: 700,
                      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                    }}>{g.step}</span>
                    <p style={{ fontSize: 14, fontWeight: 600, color: "#e9edef", margin: 0 }}>{g.title}</p>
                  </div>
                  <p style={{ fontSize: 13, color: "#8696a0", lineHeight: 1.65, margin: 0, paddingLeft: 36 }}>
                    {g.desc}
                  </p>
                </div>
              ))}

              <div style={{
                marginTop: 8, padding: "14px 18px",
                background: "rgba(180,140,80,0.08)", border: "1px solid rgba(180,140,80,0.2)", borderRadius: 14,
              }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: "#b48c50", marginBottom: 6 }}>Örnek mesajlar</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {[
                    "\"2\" → Yeni ürün başlat",
                    "\"Gümüş Yüzük\" → Ürün adı",
                    "\"Bugün kalıbı hazırladım, biraz eğri ama güzel\" → Günlük notu",
                    "\"Evet\" → Hikayeyi onayla",
                    "\"Ürünüm tamamlandı\" → Akışı bitir",
                  ].map((ex, i) => (
                    <p key={i} style={{ fontSize: 12, color: "#8696a0", margin: 0, lineHeight: 1.5 }}>{ex}</p>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {phase === "form" && (
        <div style={{
          width: isMobileLayout ? "min(460px, calc(100vw - 24px))" : 380,
          background: "#1a2530",
          borderRadius: 24,
          padding: isMobileLayout ? "30px 22px" : "40px 36px",
          border: "1px solid rgba(255,255,255,0.08)",
          flexShrink: 0,
          animation: "slide-in 0.45s ease",
        }}>
          <p style={{
            fontSize: 11, color: "#00a884", fontWeight: 600,
            letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 12,
          }}>Alıcı Kısmı</p>
          <h2 style={{ color: "#e9edef", fontSize: 22, fontWeight: 600, margin: "0 0 10px" }}>
            Alıcı bilgilerini girin
          </h2>
          <p style={{ color: "#8696a0", fontSize: 13, lineHeight: 1.65, margin: "0 0 28px" }}>
            Gerçek sistemde bu bilgiler satın alma sırasında alınır. E-posta önizlemesinde adınız görünecek — gerçek posta gönderilmez.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 24 }}>
            <div>
              <label style={{
                display: "block", fontSize: 11, fontWeight: 600, color: "#8696a0",
                letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 8,
              }}>Ad Soyad</label>
              <input
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Ahmet Yılmaz"
                autoFocus
                style={{
                  width: "100%", padding: "12px 16px",
                  background: "#202c33", border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 10, color: "#e9edef", fontSize: 14, outline: "none",
                  boxSizing: "border-box", fontFamily: "'Segoe UI', sans-serif",
                  transition: "border-color 0.2s",
                }}
                onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(0,168,132,0.5)")}
                onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && buyerName.trim()) {
                    e.preventDefault();
                    void openEmailPreview();
                  }
                }}
              />
            </div>
            <div>
              <label style={{
                display: "block", fontSize: 11, fontWeight: 600, color: "#8696a0",
                letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 8,
              }}>E-posta</label>
              <input
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value)}
                placeholder="ahmet@ornek.com"
                type="email"
                style={{
                  width: "100%", padding: "12px 16px",
                  background: "#202c33", border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 10, color: "#e9edef", fontSize: 14, outline: "none",
                  boxSizing: "border-box", fontFamily: "'Segoe UI', sans-serif",
                  transition: "border-color 0.2s",
                }}
                onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(0,168,132,0.5)")}
                onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && buyerName.trim()) {
                    e.preventDefault();
                    void openEmailPreview();
                  }
                }}
              />
            </div>
          </div>

          <button
            onClick={() => void openEmailPreview()}
            disabled={!buyerName.trim() || emailPreviewLoading}
            style={{
              width: "100%", padding: "14px",
              background: buyerName.trim() && !emailPreviewLoading
                ? "linear-gradient(135deg, #00a884, #b48c50)"
                : "#2a3942",
              border: "none", borderRadius: 9999,
              color: "#fff", fontSize: 15, fontWeight: 600,
              cursor: buyerName.trim() && !emailPreviewLoading ? "pointer" : "not-allowed",
              transition: "opacity 0.2s",
              fontFamily: "'Segoe UI', sans-serif",
            }}
            onMouseEnter={(e) => { if (buyerName.trim() && !emailPreviewLoading) e.currentTarget.style.opacity = "0.85"; }}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
          >
            {emailPreviewLoading ? "Önizleme hazırlanıyor..." : "E-postayı Önizle →"}
          </button>
          {emailPreviewError && (
            <p style={{ marginTop: 10, fontSize: 12, color: "#ff8080", lineHeight: 1.5 }}>
              {emailPreviewError}
            </p>
          )}
        </div>
      )}

      <style>{`
        @keyframes typing-dot {
          0%, 60%, 100% { opacity: 0.3; transform: scale(1); }
          30% { opacity: 1; transform: scale(1.3); }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-in {
          from { opacity: 0; transform: translateX(30px); }
          to { opacity: 1; transform: translateX(0); }
        }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
      `}</style>
    </div>
  );
}
