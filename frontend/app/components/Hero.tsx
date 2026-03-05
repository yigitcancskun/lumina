"use client";

import { useRef, useEffect, useState } from "react";
import { useScroll, useMotionValueEvent } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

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

    // Preload all frames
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
                    // Draw first frame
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

        // Match canvas to viewport
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        // Draw image covering the canvas (object-cover equivalent)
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

    // Scrub frames on scroll
    useMotionValueEvent(scrollYProgress, "change", (progress) => {
        if (!loaded) return;
        const frameIndex = Math.min(
            FRAME_COUNT - 1,
            Math.floor(progress * FRAME_COUNT)
        );
        drawFrame(frameIndex);
    });

    // Redraw on resize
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
            {/* Fixed canvas background — scroll-scrubbed frame by frame */}
            <div className="fixed inset-0 w-full h-full z-0">
                <canvas
                    ref={canvasRef}
                    className="w-full h-full"
                />
                {!loaded && (
                    <div className="absolute inset-0 bg-background flex items-center justify-center">
                        <div className="text-muted-foreground text-sm animate-pulse">
                            Deneyim yükleniyor...
                        </div>
                    </div>
                )}
            </div>

            {/* Hero section — only heading */}
            <section className="relative z-10 h-screen flex flex-col justify-center items-center px-6 gap-8">
                <h1 className="text-[42px] md:text-[56px] lg:text-[72px] font-semibold text-center leading-[1.1] text-foreground [text-shadow:_0_4px_16px_rgb(0_0_0_/_80%)]">
                    Hikayeni görmek için kaydır.
                </h1>

                {/* MVP — Journal Button */}
                <div className="flex flex-col items-center gap-3">
                    <span
                        className="text-xs font-semibold tracking-[0.3em] uppercase px-4 py-1.5 rounded-full"
                        style={{
                            border: "1px solid rgba(180,140,80,0.3)",
                            color: "rgba(180,140,80,0.7)",
                            background: "rgba(180,140,80,0.05)",
                        }}
                    >
                        MVP
                    </span>
                    <a
                        href="/journal"
                        className="inline-flex items-center justify-center w-[480px] h-[70px] text-3xl font-medium rounded-full bg-white text-black drop-shadow-lg hover:brightness-110 transition-all duration-300 hover:scale-105"
                    >
                        ya da direkt mvp'ye eriş.
                    </a>
                </div>
            </section>
        </>
    );
}
