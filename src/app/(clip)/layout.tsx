import type { Metadata } from "next";
import { cookies } from "next/headers";
import "../globals.css";

// Geromball Clip Rewards: its own root layout, apart from the public site and the internal dashboard.
// It reuses the dashboard's design tokens (the `dash` class) so both feel like one product family.
export const metadata: Metadata = {
  title: { default: "Geromball Clip Rewards", template: "%s · Geromball Clip Rewards" },
  description: "Potong konten Geromball, posting di akunmu, dan dibayar per 1.000 views.",
  robots: { index: false, follow: false },
};

export default async function ClipRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const theme = (await cookies()).get("gb_theme")?.value === "dark" ? "dark" : "light";
  return (
    <html lang="id" className="dash h-full antialiased" data-theme={theme}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
