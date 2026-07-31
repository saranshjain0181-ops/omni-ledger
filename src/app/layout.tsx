import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "OMNI-LEDGER | Autonomous Financial Operating System",
  description:
    "Enterprise-grade financial OS unifying 3D spatial UI, in-browser data science, ML fraud detection, Monte Carlo simulations, and AI CFO — all in one platform.",
  keywords: [
    "financial OS",
    "data science",
    "Monte Carlo",
    "machine learning",
    "CFO dashboard",
    "cap table",
    "valuation",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full`}
    >
      <body className="min-h-full antialiased" style={{ fontFamily: "var(--font-inter)" }}>
        {/* Animated gradient blobs */}
        <div className="blob-emerald" style={{ top: "-10%", left: "-5%" }} />
        <div className="blob-azure" style={{ top: "40%", right: "-5%" }} />
        <div className="blob-gold" style={{ bottom: "-5%", left: "30%" }} />

        {/* Main app content */}
        <div className="relative z-10 h-screen flex flex-col">{children}</div>
      </body>
    </html>
  );
}
