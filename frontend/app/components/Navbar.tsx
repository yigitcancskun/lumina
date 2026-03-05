"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";

const navLinks = [
    { label: "Ana Sayfa", href: "#" },
    { label: "Özellikler", href: "#features" },
    { label: "Nasıl Çalışır", href: "#how-it-works" },
    { label: "Hakkımızda", href: "#about" },
];

export default function Navbar() {
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <nav className="fixed top-0 left-0 w-full z-50">
            <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
                {/* Brand */}
                <a href="#" className="text-xl font-semibold tracking-tight text-foreground">
                    Made For You<span className="text-primary">.</span>
                </a>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-8">
                    {navLinks.map((link) => (
                        <a
                            key={link.label}
                            href={link.href}
                            className="text-sm text-foreground/60 hover:text-foreground transition-colors duration-200"
                        >
                            {link.label}
                        </a>
                    ))}
                </div>

                {/* Desktop CTA */}
                <a
                    href="#get-started"
                    className="hidden md:inline-flex items-center px-5 py-2 text-sm font-medium rounded-full bg-primary text-primary-foreground hover:brightness-110 transition-all duration-200"
                >
                    Başlayın
                </a>

                {/* Mobile Toggle */}
                <button
                    onClick={() => setMobileOpen(!mobileOpen)}
                    className="md:hidden text-foreground"
                    aria-label="Menüyü aç/kapat"
                >
                    {mobileOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Mobile Menu */}
            {mobileOpen && (
                <div className="md:hidden px-6 pb-6 flex flex-col gap-4 bg-white/80 backdrop-blur-md">
                    {navLinks.map((link) => (
                        <a
                            key={link.label}
                            href={link.href}
                            onClick={() => setMobileOpen(false)}
                            className="text-sm text-foreground/60 hover:text-foreground transition-colors"
                        >
                            {link.label}
                        </a>
                    ))}
                    <a
                        href="#get-started"
                        className="inline-flex items-center justify-center px-5 py-2 text-sm font-medium rounded-full bg-primary text-primary-foreground hover:brightness-110 transition-all"
                    >
                        Başlayın
                    </a>
                </div>
            )}
        </nav>
    );
}
