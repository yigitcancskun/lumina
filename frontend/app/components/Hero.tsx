"use client";

import { useRef, useEffect, useState } from "react";
import { useScroll, useMotionValueEvent } from "framer-motion";

const FRAME_COUNT = 320;

type QualityTier = "low" | "high";

type DeviceProfile = {
  keyframeStride: number;
  lowConcurrency: number;
  highConcurrency: number;
  pixelRatioCap: number;
  lowEndDevice: boolean;
};

function getFramePath(index: number, tier: QualityTier): string {
  const num = String(Math.min(Math.max(index, 1), FRAME_COUNT)).padStart(4, "0");
  return tier === "low" ? `/frames_low/frame_${num}.jpg` : `/frames/frame_${num}.jpg`;
}

function getDeviceProfile(): DeviceProfile {
  const width = window.innerWidth;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency ?? 4;
  const lowEndDevice = width < 900 || memory <= 4 || cores <= 4;

  return {
    keyframeStride: lowEndDevice ? 10 : 6,
    lowConcurrency: lowEndDevice ? 3 : 5,
    highConcurrency: lowEndDevice ? 2 : 4,
    pixelRatioCap: lowEndDevice ? 1.5 : 2,
    lowEndDevice,
  };
}

function buildLoadOrder(stride: number): number[] {
  const keyframes: number[] = [];
  for (let i = 0; i < FRAME_COUNT; i += stride) {
    keyframes.push(i);
  }
  if (keyframes[keyframes.length - 1] !== FRAME_COUNT - 1) {
    keyframes.push(FRAME_COUNT - 1);
  }

  const keyframeSet = new Set(keyframes);
  const full = Array.from({ length: FRAME_COUNT }, (_, i) => i);
  const rest = full.filter((i) => !keyframeSet.has(i));
  return [...keyframes, ...rest];
}

function findNearestLoaded(index: number, images: Array<HTMLImageElement | null>): HTMLImageElement | null {
  if (images[index]) return images[index];
  for (let offset = 1; offset < FRAME_COUNT; offset++) {
    const left = index - offset;
    const right = index + offset;
    if (left >= 0 && images[left]) return images[left];
    if (right < FRAME_COUNT && images[right]) return images[right];
  }
  return null;
}

export default function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lowImagesRef = useRef<Array<HTMLImageElement | null>>(Array(FRAME_COUNT).fill(null));
  const highImagesRef = useRef<Array<HTMLImageElement | null>>(Array(FRAME_COUNT).fill(null));
  const profileRef = useRef<DeviceProfile | null>(null);
  const lowLoadedCountRef = useRef(0);
  const highLoadedCountRef = useRef(0);
  const lastScrollProgressRef = useRef(0);
  const readyRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  const [ready, setReady] = useState(false);
  const [loadingText, setLoadingText] = useState("Önizleme hazırlanıyor...");
  const [highLoadedProgress, setHighLoadedProgress] = useState(0);

  const { scrollYProgress } = useScroll();

  useEffect(() => {
    readyRef.current = ready;
  }, [ready]);

  function getCurrentFrameIndex() {
    return Math.min(FRAME_COUNT - 1, Math.floor(lastScrollProgressRef.current * FRAME_COUNT));
  }

  function drawFrame(index: number) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const profile = profileRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, profile?.pixelRatioCap ?? 2);
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, width, height);

    const highImage = findNearestLoaded(index, highImagesRef.current);
    const lowImage = findNearestLoaded(index, lowImagesRef.current);
    const image = highImage ?? lowImage;
    if (!image) return;

    const imgRatio = image.width / image.height;
    const canvasRatio = width / height;

    let drawWidth: number;
    let drawHeight: number;
    let offsetX: number;
    let offsetY: number;

    if (canvasRatio > imgRatio) {
      drawWidth = width;
      drawHeight = width / imgRatio;
      offsetX = 0;
      offsetY = (height - drawHeight) / 2;
    } else {
      drawHeight = height;
      drawWidth = height * imgRatio;
      offsetX = (width - drawWidth) / 2;
      offsetY = 0;
    }

    if (!highImage && lowImage) {
      ctx.filter = "blur(0.8px)";
    }
    ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
    ctx.filter = "none";
  }

  function queueDraw() {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      drawFrame(getCurrentFrameIndex());
    });
  }

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    lastScrollProgressRef.current = progress;
    if (!ready) return;
    queueDraw();
  });

  useEffect(() => {
    profileRef.current = getDeviceProfile();
    const profile = profileRef.current;
    let cancelled = false;

    const loadOne = (index: number, tier: QualityTier) =>
      new Promise<void>((resolve) => {
        const existing = tier === "low" ? lowImagesRef.current[index] : highImagesRef.current[index];
        if (existing) {
          resolve();
          return;
        }

        const img = new Image();
        img.decoding = "async";
        img.src = getFramePath(index + 1, tier);

        img.onload = () => {
          if (cancelled) {
            resolve();
            return;
          }

          if (tier === "low") {
            lowImagesRef.current[index] = img;
            lowLoadedCountRef.current += 1;
            if (lowLoadedCountRef.current % 20 === 0) {
              queueDraw();
            }
          } else {
            highImagesRef.current[index] = img;
            highLoadedCountRef.current += 1;
            if (highLoadedCountRef.current % 8 === 0 || highLoadedCountRef.current === FRAME_COUNT) {
              setHighLoadedProgress(Math.round((highLoadedCountRef.current / FRAME_COUNT) * 100));
              queueDraw();
            }
          }
          resolve();
        };

        img.onerror = () => resolve();
      });

    const loadQueue = async (indices: number[], tier: QualityTier, concurrency: number) => {
      let cursor = 0;
      const workers = Array.from({ length: Math.max(1, concurrency) }, async () => {
        while (!cancelled && cursor < indices.length) {
          const next = indices[cursor];
          cursor += 1;
          await loadOne(next, tier);
        }
      });
      await Promise.all(workers);
    };

    const bootstrap = async () => {
      const order = buildLoadOrder(profile.keyframeStride);
      const keyframeCount = Math.ceil(FRAME_COUNT / profile.keyframeStride);
      const lowKeyframes = order.slice(0, keyframeCount + 1);
      const lowRest = order.slice(keyframeCount + 1);

      setLoadingText("Düşük çözünürlüklü önizleme hazırlanıyor...");
      await loadQueue(lowKeyframes, "low", profile.lowConcurrency);
      if (cancelled) return;

      setReady(true);
      readyRef.current = true;
      drawFrame(0);
      setLoadingText("Detaylar arka planda yükleniyor...");

      void loadQueue(lowRest, "low", profile.lowConcurrency);

      await new Promise((resolve) => setTimeout(resolve, profile.lowEndDevice ? 900 : 450));
      if (cancelled) return;

      setLoadingText("Yüksek kaliteye geçiliyor...");
      const highOrder = buildLoadOrder(profile.keyframeStride);
      await loadQueue(highOrder, "high", profile.highConcurrency);
      if (cancelled) return;

      setHighLoadedProgress(100);
      setLoadingText("Deneyim hazır");
    };

    void bootstrap();

    const handleResize = () => {
      profileRef.current = getDeviceProfile();
      if (readyRef.current) {
        queueDraw();
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelled = true;
      window.removeEventListener("resize", handleResize);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  return (
    <>
      <div style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 0 }}>
        <canvas ref={canvasRef} style={{ width: "100%", height: "100%" }} />

        {!ready && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "#000",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                color: "rgba(255,255,255,0.62)",
                fontSize: "14px",
                fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
              }}
            >
              {loadingText}
            </div>
          </div>
        )}

        {ready && highLoadedProgress < 100 && (
          <div
            style={{
              position: "absolute",
              top: 14,
              right: 14,
              background: "rgba(0,0,0,0.45)",
              border: "1px solid rgba(255,255,255,0.18)",
              borderRadius: 9999,
              padding: "8px 14px",
              color: "rgba(255,255,255,0.72)",
              fontSize: 11,
              letterSpacing: "0.04em",
              fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
            }}
          >
            {loadingText} • {highLoadedProgress}%
          </div>
        )}
      </div>

      <section
        style={{
          position: "relative",
          zIndex: 10,
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "0 24px",
          gap: 32,
        }}
      >
        <h1
          style={{
            fontSize: "clamp(42px, 7vw, 72px)",
            fontWeight: 600,
            textAlign: "center",
            lineHeight: 1.1,
            color: "#fff",
            textShadow: "0 4px 16px rgba(0,0,0,0.8)",
            fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
          }}
        >
          Üreten kadının hikayesini keşfet.
        </h1>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            animation: "scroll-bounce 2s ease-in-out infinite",
          }}
        >
          <span
            style={{
              fontSize: "13px",
              color: "rgba(255,255,255,0.4)",
              fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
              letterSpacing: "0.1em",
            }}
          >
            aşağı kaydır
          </span>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="rgba(255,255,255,0.4)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14M5 12l7 7 7-7" />
          </svg>
        </div>
      </section>
    </>
  );
}
