import "@fontsource/alegreya/500.css";
import "@fontsource/alegreya/700.css";
import "@fontsource/alegreya-sans/400.css";
import "@fontsource/alegreya-sans/500.css";
import "@fontsource/alegreya-sans/700.css";
import "@fontsource/tiro-devanagari-sanskrit/400.css";
import "./globals.css";
import type { Metadata } from "next";
import { getLang } from "@/lib/i18n-server";

export const metadata: Metadata = { title: "MEDHYA — Ayurveda learning", description: "Learn and remember shlokas, herbs and classifications." };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang}>
      <body>{children}</body>
    </html>
  );
}
