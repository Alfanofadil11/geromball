import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";

// Geromball Clip Rewards: its own root layout, apart from the public site and the internal dashboard.
// It reuses the dashboard's component tokens (the `dash` class) and paints them in the Clip Rewards
// look (the `clip` class in globals.css): unslop's dark graphite + lime, with Growgami touches.
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Geromball Clip Rewards", template: "%s · Geromball Clip Rewards" },
  description: "Potong konten Geromball, posting di akunmu, dan dibayar per 1.000 views.",
  robots: { index: false, follow: false },
};

export default function ClipRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`dash clip h-full antialiased ${geist.variable} ${geistMono.variable}`} data-theme="dark">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
