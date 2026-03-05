import type { Metadata } from "next";
import { Outfit, Inter, Poppins, Rajdhani } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

const rajdhani = Rajdhani({
  variable: "--font-rajdhani",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Made For You — Handcrafted by Turkish Artisans",
  description:
    "Connecting talented women artisans from Turkey with the world. Every piece tells a story, made just for you.",
  icons: {
    icon: "/madeforyouyazililogo.png",
    apple: "/madeforyouyazililogo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${outfit.variable} ${inter.variable} ${poppins.variable} ${rajdhani.variable}`}
      >
        {children}
      </body>
    </html>
  );
}
