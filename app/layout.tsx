import type React from "react";
import type { Metadata } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// One family for body and headings. It ships Vietnamese glyphs.
const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const title = "Nguyen Tan Tai | Backend & Product Engineer";
const description =
  "Backend and product engineer with 2+ years of production experience in Go and TypeScript. I own the Fleet platform that runs B2B truck and van delivery at Ahamove in Vietnam.";

export const metadata: Metadata = {
  metadataBase: new URL("https://tantai.id.vn"),
  title,
  description,
  keywords: [
    "Nguyen Tan Tai",
    "Backend Engineer",
    "Product Engineer",
    "Go",
    "TypeScript",
    "B2B logistics",
    "Fleet management",
    "Ahamove",
    "Vietnam",
  ],
  authors: [{ name: "Nguyen Tan Tai" }],
  openGraph: {
    title,
    description,
    type: "website",
    locale: "en_US",
    url: "https://tantai.id.vn",
    images: [
      {
        url: "/avatar.jpg",
        alt: "Nguyen Tan Tai",
      },
    ],
  },
  twitter: {
    card: "summary",
    title,
    description,
    images: ["/avatar.jpg"],
  },
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${beVietnamPro.variable} ${jetBrainsMono.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
