import type { Metadata } from "next";
import { Geist, Hedvig_Letters_Serif } from "next/font/google";
import { profile } from "@/content/profile";
import "./globals.css";

const display = Hedvig_Letters_Serif({ subsets: ["latin"], variable: "--f-display" });
const body = Geist({ subsets: ["latin"], variable: "--f-body" });

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: `${profile.name}, ${profile.role}`,
  description: `${profile.name} builds ${profile.claim}.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
