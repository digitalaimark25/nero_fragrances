import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nero Fragrances — Handcrafted Egyptian Extrait de Parfum",
  description:
    "High-concentration artisanal Extrait de Parfum crafted in Egypt. 12+ hours longevity. Cash on Delivery across Cairo, Giza, Alexandria, and all of Egypt.",
  keywords: [
    "Nero Fragrances",
    "Egyptian perfume",
    "Extrait de Parfum Egypt",
    "Cinnamon Rush",
    "Inferno",
    "Coconut Nero",
    "luxury perfume Cairo",
  ],
  openGraph: {
    title: "Nero Fragrances — Handcrafted Luxury Extrait de Parfum",
    description:
      "High-concentration craft perfumes made to linger. 12+ hours longevity. Fast shipping across Egypt.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#FAF7F2",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${plusJakartaSans.variable}`}
    >
      <body className="min-h-screen bg-[#FAF7F2] text-[#1C1917] font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
