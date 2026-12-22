"use client";

import { usePathname } from "next/navigation";

export default function DemoNotice() {
  // The chat demo explains this in its own guide panel, and the pill would cover its buttons.
  if (usePathname()?.startsWith("/producer-demo")) return null;
  return (
    <div
      style={{
        position: "fixed",
        left: 12,
        bottom: "calc(env(safe-area-inset-bottom) + 12px)",
        zIndex: 150,
        maxWidth: "calc(100vw - 24px)",
        padding: "8px 14px",
        borderRadius: 9999,
        background: "rgba(30,30,30,0.85)",
        border: "1px solid rgba(255,255,255,0.15)",
        color: "#fff",
        fontSize: 12,
        fontFamily: "var(--font-inter), 'Inter', system-ui, sans-serif",
        pointerEvents: "none",
      }}
    >
      Devam etmeyen bir hackathon projesi · örnek verilerle geziliyor
    </div>
  );
}
