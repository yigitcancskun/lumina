"use client";

import { useRef, useEffect, useState } from "react";
import { useScroll, useMotionValueEvent } from "framer-motion";

const FRAME_COUNT = 320;

function getFramePath(index: number): string {
    const num = String(Math.min(Math.max(index, 1), FRAME_COUNT)).padStart(4, "0");
    return `/frames/frame_${num}.jpg`;
}

export default function Hero() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const imagesRef = useRef<HTMLImageElement[]>([]);
    const [loaded, setLoaded] = useState(false);

    const { scrollYProgress } = useScroll();

    useEffect(() => {
        const images: HTMLImageElement[] = [];
        let loadedCount = 0;

        for (let i = 1; i <= FRAME_COUNT; i++) {
            const img = new Image();
            img.src = getFramePath(i);
            img.onload = () => {
                loadedCount++;
                if (loadedCount === FRAME_COUNT) {
                    imagesRef.current = images;
                    setLoaded(true);
                    drawFrame(0);
                }
            };
            images.push(img);
        }
    }, []);

    function drawFrame(index: number) {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        const img = imagesRef.current[index];
        if (!canvas || !ctx || !img) return;

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const imgRatio = img.width / img.height;
        const canvasRatio = canvas.width / canvas.height;

        let drawWidth: number, drawHeight: number, offsetX: number, offsetY: number;

        if (canvasRatio > imgRatio) {
            drawWidth = canvas.width;
            drawHeight = canvas.width / imgRatio;
            offsetX = 0;
            offsetY = (canvas.height - drawHeight) / 2;
        } else {
            drawHeight = canvas.height;
            drawWidth = canvas.height * imgRatio;
            offsetX = (canvas.width - drawWidth) / 2;
            offsetY = 0;
        }

        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    }

    useMotionValueEvent(scrollYProgress, "change", (progress) => {
        if (!loaded) return;
        const frameIndex = Math.min(
            FRAME_COUNT - 1,
            Math.floor(progress * FRAME_COUNT)
        );
        drawFrame(frameIndex);
    });

    useEffect(() => {
        const handleResize = () => {
            if (!loaded) return;
            const progress = scrollYProgress.get();
            const frameIndex = Math.min(
                FRAME_COUNT - 1,
                Math.floor(progress * FRAME_COUNT)
            );
            drawFrame(frameIndex);
        };

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [loaded, scrollYProgress]);

    return (
        <>
            {/* Fixed canvas background */}
            <div style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 0 }}>
                <canvas
                    ref={canvasRef}
                    style={{ width: "100%", height: "100%" }}
                />
                {!loaded && (
                    <div style={{
                        position: "absolute",
                        inset: 0,
                        background: "#000",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}>
                        <div style={{
                            color: "rgba(255,255,255,0.5)",
                            fontSize: "14px",
                            fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
                        }}>
                            Deneyim yükleniyor...
                        </div>
                    </div>
                )}
            </div>

            {/* Hero heading */}
            <section style={{
                position: "relative",
                zIndex: 10,
                height: "100vh",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                padding: "0 24px",
                gap: 32,
            }}>
                <h1 style={{
                    fontSize: "clamp(42px, 7vw, 72px)",
                    fontWeight: 600,
                    textAlign: "center",
                    lineHeight: 1.1,
                    color: "#fff",
                    textShadow: "0 4px 16px rgba(0,0,0,0.8)",
                    fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
                }}>
                    Üreten kadının hikayesini keşfet.
                </h1>
                <div style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 8,
                    animation: "scroll-bounce 2s ease-in-out infinite",
                }}>
                    <span style={{
                        fontSize: "13px",
                        color: "rgba(255,255,255,0.4)",
                        fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
                        letterSpacing: "0.1em",
                    }}>
                        aşağı kaydır
                    </span>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 5v14M5 12l7 7 7-7" />
                    </svg>
                </div>
            </section>
        </>
    );
}
