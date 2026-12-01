import { Inter, Inter_Tight } from "next/font/google";

// Growgami article type: Inter for text, Inter Tight for display. Shared by the report and its gate.
export const inter = Inter({ subsets: ["latin"], variable: "--rp-sans", display: "swap" });
export const interTight = Inter_Tight({ subsets: ["latin"], variable: "--rp-display", display: "swap" });
