import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Clip Rewards", template: "%s · Geromball Clip Rewards" },
};

export default function ClipperLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
