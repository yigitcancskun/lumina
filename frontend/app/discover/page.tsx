"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import {
  motion,
  useMotionValue,
  animate,
} from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Minus, Plus, Move } from "lucide-react";

const body: React.CSSProperties = { fontFamily: "var(--font-inter), 'Inter', system-ui, sans-serif" };

/* ------------------------------------------------------------------ */
/*  Product Data                                                       */
/* ------------------------------------------------------------------ */

interface Product {
  id: string;
  name: string;
  image: string;
  x: number;
  y: number;
  size: number;
  glowColor: string;
}

const products: Product[] = [
  {
    id: "mor-menekse-sendromu",
    name: "Mor Menekşe Sendromu",
    image: "/urun1.png",
    x: 50,
    y: 45,
    size: 420,
    glowColor: "138, 92, 198",
  },
];

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const CANVAS_SIZE = 3000;
const MIN_SCALE = 0.4;
const MAX_SCALE = 1.6;
const SCALE_STEP = 0.15;

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function DiscoverPage() {
  const router = useRouter();
  const isDragging = useRef(false);
  const hasMoved = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const panStart = useRef({ x: 0, y: 0 });

  const panX = useMotionValue(0);
  const panY = useMotionValue(0);
  const scale = useMotionValue(1);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [currentScale, setCurrentScale] = useState(1);
  const [navHovered, setNavHovered] = useState(false);

  // Center canvas on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const cx = -(CANVAS_SIZE / 2 - window.innerWidth / 2);
    const cy = -(CANVAS_SIZE / 2 - window.innerHeight / 2);
    panX.set(cx);
    panY.set(cy);
  }, [panX, panY]);

  /* ── Pointer Drag ── */
  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if ((e.target as HTMLElement).closest("button, a")) return;
      isDragging.current = true;
      hasMoved.current = false;
      dragStart.current = { x: e.clientX, y: e.clientY };
      panStart.current = { x: panX.get(), y: panY.get() };
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    },
    [panX, panY],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging.current) return;
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) hasMoved.current = true;
      panX.set(panStart.current.x + dx);
      panY.set(panStart.current.y + dy);
    },
    [panX, panY],
  );

  const onPointerUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  /* ── Wheel Zoom ── */
  const handleWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault();
      const dir = e.deltaY < 0 ? 1 : -1;
      const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale.get() + dir * SCALE_STEP));
      animate(scale, next, { duration: 0.25 });
      setCurrentScale(next);
    },
    [scale],
  );

  // Attach wheel with { passive: false } to allow preventDefault
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [handleWheel]);

  /* ── Zoom Buttons ── */
  const zoomIn = () => {
    const next = Math.min(MAX_SCALE, scale.get() + SCALE_STEP);
    animate(scale, next, { duration: 0.25 });
    setCurrentScale(next);
  };
  const zoomOut = () => {
    const next = Math.max(MIN_SCALE, scale.get() - SCALE_STEP);
    animate(scale, next, { duration: 0.25 });
    setCurrentScale(next);
  };

  /* ── Product Click ── */
  const handleProductClick = (id: string) => {
    if (hasMoved.current) return; // ignore drag-end clicks
    router.push("/discover/product");
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 overflow-hidden select-none"
      style={{ backgroundColor: "#f0ebe3", cursor: isDragging.current ? "grabbing" : "grab" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
    >
      {/* ── Draggable Canvas ── */}
      <motion.div
        style={{
          x: panX,
          y: panY,
          scale,
          width: CANVAS_SIZE,
          height: CANVAS_SIZE,
        }}
        className="absolute top-0 left-0 origin-center will-change-transform"
      >
        {products.map((p) => {
          const isHovered = hoveredId === p.id;
          return (
            <motion.div
              key={p.id}
              data-product
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute cursor-pointer"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: p.size,
                height: p.size,
                transform: "translate(-50%, -50%)",
              }}
              onHoverStart={() => setHoveredId(p.id)}
              onHoverEnd={() => setHoveredId(null)}
              onPointerUp={() => handleProductClick(p.id)}
            >
              {/* Product Image with contour glow */}
              <motion.div
                className="relative w-full h-full"
                animate={{
                  scale: isHovered ? 1.08 : 1,
                  filter: isHovered
                    ? `drop-shadow(0 0 8px rgba(${p.glowColor}, 0.7)) drop-shadow(0 0 20px rgba(${p.glowColor}, 0.5)) drop-shadow(0 0 40px rgba(${p.glowColor}, 0.3)) drop-shadow(0 0 80px rgba(${p.glowColor}, 0.15))`
                    : `drop-shadow(0 0 0px rgba(${p.glowColor}, 0))`,
                }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              >
                <Image
                  src={p.image}
                  alt={p.name}
                  fill
                  className="object-contain pointer-events-none"
                  priority
                />
              </motion.div>

              {/* Name Label */}
              <motion.div
                className="absolute -bottom-14 left-1/2 -translate-x-1/2 whitespace-nowrap"
                animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 8 }}
                transition={{ duration: 0.3 }}
              >
                <span
                  className="flex items-center justify-center text-base font-medium tracking-wide rounded-full"
                  style={{ width: 240, height: 44, color: "#1a1a1a", backgroundColor: "rgba(255,255,255,0.85)", backdropFilter: "blur(8px)", fontFamily: "var(--font-inter), 'Inter', system-ui, sans-serif" }}
                >
                  {p.name}
                </span>
              </motion.div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* ── UI Overlays ── */}

      {/* Top-center: Logo + Hover Navbar */}
      <div
        className="fixed top-6 left-0 right-0 flex justify-center z-50"
        onMouseEnter={() => setNavHovered(true)}
        onMouseLeave={() => setNavHovered(false)}
      >
        <div style={{
          display: "flex", alignItems: "center", gap: "0px",
          background: navHovered ? "rgba(255,255,255,0.85)" : "transparent",
          backdropFilter: navHovered ? "blur(12px)" : "none",
          borderRadius: "9999px",
          padding: navHovered ? "6px 8px" : "6px",
          transition: "all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
          boxShadow: navHovered ? "0 4px 24px rgba(0,0,0,0.08)" : "none",
        }}>
          {/* Left nav item */}
          <a
            href="#"
            style={{
              fontFamily: "var(--font-inter), 'Inter', sans-serif",
              fontSize: "13px", fontWeight: 500, letterSpacing: "0.02em",
              color: "#1a1a1a", textDecoration: "none",
              padding: "6px 16px", borderRadius: "9999px",
              opacity: navHovered ? 1 : 0,
              transform: navHovered ? "translateX(0)" : "translateX(12px)",
              transition: "all 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
              pointerEvents: navHovered ? "auto" : "none",
              whiteSpace: "nowrap",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(0,0,0,0.05)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
          >
            Biz Kimiz?
          </a>

          {/* Logo */}
          <a href="/" style={{ flexShrink: 0, display: "flex" }}>
            <img src="/madeforyou-icon-1024x1024.png" alt="Made For You" width={44} height={44} style={{ objectFit: "contain", borderRadius: "10px" }} />
          </a>

          {/* Right nav item */}
          <a
            href="#"
            style={{
              fontFamily: "var(--font-inter), 'Inter', sans-serif",
              fontSize: "13px", fontWeight: 500, letterSpacing: "0.02em",
              color: "#1a1a1a", textDecoration: "none",
              padding: "6px 16px", borderRadius: "9999px",
              opacity: navHovered ? 1 : 0,
              transform: navHovered ? "translateX(0)" : "translateX(-12px)",
              transition: "all 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
              pointerEvents: navHovered ? "auto" : "none",
              whiteSpace: "nowrap",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(0,0,0,0.05)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
          >
            xxx
          </a>
        </div>
      </div>

      {/* Bottom-center: Menu & Filter */}
      <div className="fixed bottom-7 left-1/2 -translate-x-1/2 z-50 flex items-center rounded-xl" style={{ backgroundColor: "#1a1a1a", width: 180, height: 40 }}>
        <button
          className="flex items-center justify-center gap-3 flex-1 h-full rounded-lg text-[13px] font-medium tracking-wide whitespace-nowrap transition-colors hover:bg-white/10"
          style={{ color: "#f0ebe3" }}
        >
          <svg width="15" height="11" viewBox="0 0 15 11" fill="none">
            <line x1="0" y1="0.75" x2="15" y2="0.75" stroke="currentColor" strokeWidth="1.5" />
            <line x1="0" y1="5.25" x2="15" y2="5.25" stroke="currentColor" strokeWidth="1.5" />
            <line x1="0" y1="9.75" x2="15" y2="9.75" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          menü
        </button>
        <div className="w-px h-5" style={{ backgroundColor: "rgba(255,255,255,0.15)" }} />
        <button
          className="flex items-center justify-center gap-3 flex-1 h-full rounded-lg text-[13px] font-medium tracking-wide whitespace-nowrap transition-colors hover:bg-white/10"
          style={{ color: "#f0ebe3" }}
        >
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <line x1="6.5" y1="0" x2="6.5" y2="13" stroke="currentColor" strokeWidth="1.5" />
            <line x1="0" y1="3.5" x2="13" y2="3.5" stroke="currentColor" strokeWidth="1.5" />
            <line x1="0" y1="9.5" x2="13" y2="9.5" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          filtrele
        </button>
      </div>

      {/* Bottom-right: Drag to explore + Zoom */}
      <div className="fixed bottom-7 right-8 z-50 flex items-center gap-5">
        <div className="flex items-center gap-2 text-[13px]" style={{ color: "rgba(0,0,0,0.35)" }}>
          <Move size={13} strokeWidth={1.5} />
          <span className="font-medium tracking-wide">Keşfetmek için kaydır</span>
        </div>
        <div className="flex items-center gap-0.5">
          <button
            onClick={zoomOut}
            className="w-9 h-9 flex items-center justify-center rounded-lg border transition-all duration-200 hover:bg-black/5 active:scale-95"
            style={{ borderColor: "rgba(0,0,0,0.12)", color: "#1a1a1a" }}
          >
            <Minus size={14} strokeWidth={1.5} />
          </button>
          <button
            onClick={zoomIn}
            className="w-9 h-9 flex items-center justify-center rounded-lg border transition-all duration-200 hover:bg-black/5 active:scale-95"
            style={{ borderColor: "rgba(0,0,0,0.12)", color: "#1a1a1a" }}
          >
            <Plus size={14} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
