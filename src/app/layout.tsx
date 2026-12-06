import type { Metadata, Viewport } from "next";
import "./fonts.css";
import "./globals.css";

// Every page depends on the logged-in user, so never prerender at build time.
export const dynamic = "force-dynamic";

// Fonts are self-hosted (public/fonts, rules in fonts.css): no wait for Google before the first paint.
// The two latin files every page needs are preloaded. The --font-* variables are set in globals.css.
const PRELOAD_FONTS = ["/fonts/Manrope-latin-5.woff2", "/fonts/Unbounded-latin-8.woff2"];

export const metadata: Metadata = {
  // One fixed name on every page (the user's wish): pages don't set their own title.
  title: "Zuko LMS",
  description: "Zuko: o'quvchilar uchun sun'iy intellekt va prompt muhandisligi kurslari",
  applicationName: "Zuko LMS",
  appleWebApp: { capable: true, title: "Zuko LMS", statusBarStyle: "default" },
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", type: "image/png", sizes: "192x192" }], apple: "/apple-touch-icon.png" },
};

// viewportFit "cover" turns on env(safe-area-inset-*), so bars stay clear of the iPhone home indicator.
export const viewport: Viewport = { themeColor: "#1d1b4b", width: "device-width", initialScale: 1, viewportFit: "cover" };

// Applies the saved theme before first paint, so dark mode doesn't flash white.
// Same for the wallpaper chosen in Sozlamalar.
const THEME_SCRIPT = `try{var d=document.documentElement;if(localStorage.getItem("theme")==="dark")d.classList.add("dark");var w=localStorage.getItem("wallpaper");if(w)d.dataset.wallpaper=w}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {PRELOAD_FONTS.map((href) => (
          <link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="" />
        ))}
      </head>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
