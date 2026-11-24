import type { Metadata } from "next";
import Script from "next/script";
import { MiniApp } from "./MiniApp";

export const metadata: Metadata = { title: "Zukko — Kabinet", robots: { index: false, follow: false } };

/** Telegram Mini App entry (the bot's "📊 Kabinet" button): finds the parent's children and opens the cabinet. */
export default function TelegramMiniApp() {
  return (
    <main className="light-scope flex min-h-screen items-center justify-center bg-page px-4">
      <Script src="https://telegram.org/js/telegram-web-app.js" strategy="afterInteractive" />
      <MiniApp />
    </main>
  );
}
