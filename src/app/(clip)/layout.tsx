import type { Metadata } from "next";
import { EB_Garamond } from "next/font/google";
import "../globals.css";

// Geromball Clip Rewards: its own root layout, apart from the public site and the internal dashboard.
// It reuses the dashboard's component tokens (the `dash` class) but repaints them with the COMET look
// (the `comet` class in globals.css): pastel gradient canvas, frosted cards, serif italic headlines.
const garamond = EB_Garamond({
  subsets: ["latin"],
  weight: ["500", "700"],
  style: ["normal", "italic"],
  variable: "--font-garamond",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Geromball Clip Rewards", template: "%s · Geromball Clip Rewards" },
  description: "Potong konten Geromball, posting di akunmu, dan dibayar per 1.000 views.",
  robots: { index: false, follow: false },
};

export default function ClipRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`dash comet h-full antialiased ${garamond.variable}`} data-theme="light">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
