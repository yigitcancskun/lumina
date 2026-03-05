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
    if (hasMoved.current) return;
    router.push("/discover/product");
  };

  const font: React.CSSProperties = { fontFamily: "var(--font-inter), 'Inter', system-ui, sans-serif" };

  return (
    <div
      ref={containerRef}
      style={{
        position: "fixed", inset: 0, overflow: "hidden", userSelect: "none",
        backgroundColor: "#f0ebe3", cursor: isDragging.current ? "grabbing" : "grab",
      }}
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
          position: "absolute",
          top: 0,
          left: 0,
          transformOrigin: "center",
          willChange: "transform",
        }}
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
              style={{
                position: "absolute",
                cursor: "pointer",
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
                style={{ position: "relative", width: "100%", height: "100%" }}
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
                  style={{ objectFit: "contain", pointerEvents: "none" }}
                  priority
                />
              </motion.div>

              {/* Name Label */}
              <motion.div
                style={{
                  position: "absolute",
                  bottom: -56,
                  left: "50%",
                  transform: "translateX(-50%)",
                  whiteSpace: "nowrap",
                }}
                animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 8 }}
                transition={{ duration: 0.3 }}
              >
                <span style={{
                  display: "flex", alignItems: "center", justifyContent: "center",
                  width: 240, height: 44,
                  fontSize: "16px", fontWeight: 500, letterSpacing: "0.02em",
                  borderRadius: "9999px",
                  color: "#1a1a1a", backgroundColor: "rgba(255,255,255,0.85)",
                  backdropFilter: "blur(8px)", ...font,
                }}>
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
        style={{
          position: "fixed", top: 24, left: 0, right: 0,
          display: "flex", justifyContent: "center", zIndex: 50,
        }}
        onMouseEnter={() => setNavHovered(true)}
        onMouseLeave={() => setNavHovered(false)}
      >
        <div style={{
          display: "flex", alignItems: "center", gap: 0,
          background: navHovered ? "rgba(255,255,255,0.85)" : "transparent",
          backdropFilter: navHovered ? "blur(12px)" : "none",
          borderRadius: "9999px",
          padding: navHovered ? "6px 8px" : "6px",
          transition: "all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
          boxShadow: navHovered ? "0 4px 24px rgba(0,0,0,0.08)" : "none",
        }}>
          <a
            href="#"
            style={{
              ...font,
              fontSize: "13px", fontWeight: 500, letterSpacing: "0.02em",
              color: "#1a1a1a",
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

          <a href="/" style={{ flexShrink: 0, display: "flex" }}>
            <img src="/madeforyouyazililogo.png" alt="Made For You" height={36} style={{ objectFit: "contain" }} />
          </a>

          <a
            href="#"
            style={{
              ...font,
              fontSize: "13px", fontWeight: 500, letterSpacing: "0.02em",
              color: "#1a1a1a",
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
      <div style={{
        position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)",
        zIndex: 50, display: "flex", alignItems: "center",
        borderRadius: 12, backgroundColor: "#1a1a1a",
        width: 180, height: 40,
      }}>
        <button
          style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
            flex: 1, height: "100%", borderRadius: 8,
            fontSize: "13px", fontWeight: 500, letterSpacing: "0.02em",
            whiteSpace: "nowrap", color: "#f0ebe3",
            background: "transparent", border: "none", cursor: "pointer",
            transition: "background 0.2s", ...font,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.1)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
        >
          <svg width="15" height="11" viewBox="0 0 15 11" fill="none">
            <line x1="0" y1="0.75" x2="15" y2="0.75" stroke="currentColor" strokeWidth="1.5" />
            <line x1="0" y1="5.25" x2="15" y2="5.25" stroke="currentColor" strokeWidth="1.5" />
            <line x1="0" y1="9.75" x2="15" y2="9.75" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          menü
        </button>
        <div style={{ width: 1, height: 20, backgroundColor: "rgba(255,255,255,0.15)" }} />
        <button
          style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
            flex: 1, height: "100%", borderRadius: 8,
            fontSize: "13px", fontWeight: 500, letterSpacing: "0.02em",
            whiteSpace: "nowrap", color: "#f0ebe3",
            background: "transparent", border: "none", cursor: "pointer",
            transition: "background 0.2s", ...font,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.1)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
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
      <div style={{
        position: "fixed", bottom: 28, right: 32, zIndex: 50,
        display: "flex", alignItems: "center", gap: 20,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "13px", color: "rgba(0,0,0,0.35)", ...font }}>
          <Move size={13} strokeWidth={1.5} />
          <span style={{ fontWeight: 500, letterSpacing: "0.02em" }}>Keşfetmek için kaydır</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
          <button
            onClick={zoomOut}
            style={{
              width: 36, height: 36,
              display: "flex", alignItems: "center", justifyContent: "center",
              borderRadius: 8, border: "1px solid rgba(0,0,0,0.12)",
              background: "transparent", color: "#1a1a1a",
              cursor: "pointer", transition: "all 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(0,0,0,0.05)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <Minus size={14} strokeWidth={1.5} />
          </button>
          <button
            onClick={zoomIn}
            style={{
              width: 36, height: 36,
              display: "flex", alignItems: "center", justifyContent: "center",
              borderRadius: 8, border: "1px solid rgba(0,0,0,0.12)",
              background: "transparent", color: "#1a1a1a",
              cursor: "pointer", transition: "all 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(0,0,0,0.05)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <Plus size={14} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
