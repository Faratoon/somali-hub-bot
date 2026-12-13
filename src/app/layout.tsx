import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Somali Hub — Academy, Baadhis, Limzo Groups & Mini App",
  description:
    "Hal Telegram Mini App & Bot oo mideeya Maamulka Groups/Channels (Limzo), Somali AI Academy (Progress, Quizzes, Shahaado), Baadhista Buugaagta, iyo Scheduled Posting.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="so">
      <head>
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="beforeInteractive"
        />
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
