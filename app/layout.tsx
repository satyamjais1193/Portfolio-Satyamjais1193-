import type { Metadata } from "next";
import { Archivo, Geist_Mono, Inter } from "next/font/google";
import { profile } from "@/content/profile";
import "./globals.css";
import "./skills.css";
import "./contact.css";

// the wide cut comes from the width axis
const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--f-display" });
const body = Inter({ subsets: ["latin"], variable: "--f-body" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--f-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: `${profile.name}, ${profile.role}`,
  description: `${profile.name} builds ${profile.claim}.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
