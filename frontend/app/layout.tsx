import type { Metadata } from "next";
import { Outfit, Inter, Poppins, Rajdhani, Press_Start_2P } from "next/font/google";
import "./globals.css";
import BugReportButton from "./components/BugReportButton";
import DemoNotice from "./components/DemoNotice";
import { isDemo } from "./lib/isDemo";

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

const pressStart2P = Press_Start_2P({
  variable: "--font-press-start-2p",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "Lumina — Handcrafted by Turkish Artisans",
  description:
    "Connecting talented women artisans from Turkey with the world. Every piece tells a story, made just for you.",
  icons: {
    icon: "/Lumina.png",
    apple: "/Lumina.png",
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
        className={`${outfit.variable} ${inter.variable} ${poppins.variable} ${rajdhani.variable} ${pressStart2P.variable}`}
      >
        {children}
        {isDemo ? <DemoNotice /> : <BugReportButton />}
      </body>
    </html>
  );
}
