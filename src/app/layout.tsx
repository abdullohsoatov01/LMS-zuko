import type { Metadata, Viewport } from "next";
import "./globals.css";

// Every page depends on the logged-in user, so never prerender at build time.
export const dynamic = "force-dynamic";

// Fonts come straight from Google Fonts. (next/font/google downloads them at build time and its
// loader currently fails on Google's response, which breaks `next build`.) The --font-* variables
// used by tailwind.config.ts are set in globals.css.
const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Manrope:wght@400;500;600;700;800&family=Unbounded:wght@600;700;800&display=swap";

export const metadata: Metadata = {
  title: "Zukko — AI bilan zukko bo'l!",
  description: "Zukko: o'quvchilar uchun sun'iy intellekt va prompt muhandisligi kurslari",
  applicationName: "Zukko",
  appleWebApp: { capable: true, title: "Zukko", statusBarStyle: "default" },
  icons: { apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#1d1b4b" };

// Applies the saved theme before first paint, so dark mode doesn't flash white.
// Same for the wallpaper chosen in Sozlamalar.
const THEME_SCRIPT = `try{var d=document.documentElement;if(localStorage.getItem("theme")==="dark")d.classList.add("dark");var w=localStorage.getItem("wallpaper");if(w)d.dataset.wallpaper=w}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={FONTS_URL} />
      </head>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
