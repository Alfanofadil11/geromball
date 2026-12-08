import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter, Inter_Tight } from "next/font/google";
import "../globals.css";
import { clipTheme } from "./theme";
import ThemeSwitch from "./ThemeSwitch";

// Geromball Clip Rewards: its own root layout, apart from the public site and the internal dashboard.
// It reuses the dashboard's component tokens (the `dash` class) and paints them in one of two looks,
// picked by a cookie: clip-unslop (version 1) or clip-growgami (version 2). See globals.css.
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Geromball Clip Rewards", template: "%s · Geromball Clip Rewards" },
  description: "Potong konten Geromball, posting di akunmu, dan dibayar per 1.000 views.",
  robots: { index: false, follow: false },
};

export default async function ClipRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const theme = await clipTheme();
  const fonts = `${geist.variable} ${geistMono.variable} ${inter.variable} ${interTight.variable}`;
  return (
    <html lang="id" className={`dash clip-${theme} h-full antialiased ${fonts}`} data-theme={theme === "unslop" ? "dark" : "light"}>
      <body className="min-h-full pb-16">
        {children}
        <ThemeSwitch current={theme} />
      </body>
    </html>
  );
}
