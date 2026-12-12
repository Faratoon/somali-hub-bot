import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Somali Hub Bot — Baahiyebot + Baadhis + Group Manager",
  description:
    "Hal Telegram Bot & Web Dashboard oo mideeya Maamulka Groups/Channels (sida Limzo), Casharrada AI-ga (Baahiyebot), iyo Baadhista Buugaagta Soomaaliyeed.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="so">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
