"use client";

import { useEffect, useState } from "react";
import { Check, Moon, Sun } from "lucide-react";

export const WALLPAPERS = [
  { id: "paws", name: "Mushuk izlari", hint: "Standart · Zukko yurgan" },
  { id: "dots", name: "Nuqtalar", hint: "Quvnoq" },
  { id: "grid", name: "Daftar", hint: "IT katak" },
  { id: "galaxy", name: "Galaktika", hint: "Tunda — koinot" },
  { id: "waves", name: "Okean", hint: "To'lqinlar" },
  { id: "code", name: "Kod", hint: "{ } </> 01" },
  { id: "confetti", name: "Konfetti", hint: "Bayram" },
  { id: "fish", name: "Baliqchalar", hint: "Zukkoning sevimlisi" },
  { id: "moai", name: "Moai 🗿", hint: "Mem" },
  { id: "cats", name: "Kulayotgan mushuklar 😹", hint: "Mem" },
  { id: "memes", name: "Mem stikerlar 💀", hint: "😂 🔥 💯 🤡 👀" },
  { id: "gg", name: "GG / XD", hint: "O'yinchilar tili" },
  { id: "plain", name: "Oddiy", hint: "Fonsiz" },
] as const;

type WallpaperId = (typeof WALLPAPERS)[number]["id"];

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

/** Theme and wallpaper; both are remembered on this device. */
export function AppearanceSettings() {
  const [dark, setDark] = useState(false);
  const [wallpaper, setWallpaper] = useState<WallpaperId>("paws");

  useEffect(() => {
    const d = document.documentElement;
    setDark(d.classList.contains("dark"));
    // A saved choice that no longer exists shows as the default (its CSS falls back to paws too).
    const saved = d.dataset.wallpaper as WallpaperId | undefined;
    setWallpaper(saved && WALLPAPERS.some((w) => w.id === saved) ? saved : "paws");
  }, []);

  function pickTheme(next: boolean) {
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    save("theme", next ? "dark" : "light");
  }

  function pickWallpaper(id: WallpaperId) {
    setWallpaper(id);
    document.documentElement.dataset.wallpaper = id;
    save("wallpaper", id);
  }

  return (
    <div className="space-y-5">
      <section className="card p-5">
        <h2 className="text-lg font-semibold text-zinc-900">Rejim</h2>
        <p className="mb-4 text-sm text-zinc-500">Kunduzgi yoki tungi ko'rinish.</p>
        <div className="grid max-w-md grid-cols-2 gap-3">
          {[
            { value: false, label: "Kunduz", Icon: Sun, swatch: "bg-[#fff5eb] border-[#f2e2d2]" },
            { value: true, label: "Tun", Icon: Moon, swatch: "bg-[#0b0a1f] border-[#2c2a5c]" },
          ].map(({ value, label, Icon, swatch }) => (
            <button
              key={label}
              type="button"
              onClick={() => pickTheme(value)}
              aria-pressed={dark === value}
              className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition ${
                dark === value ? "border-primary bg-primary-soft" : "border-zinc-200 hover:border-primary/40"
              }`}
            >
              <span className={`flex h-12 w-12 items-center justify-center rounded-xl border ${swatch}`}>
                <Icon size={20} className={value ? "text-[#fff5eb]" : "text-[#ff6a13]"} />
              </span>
              <span className="font-semibold text-zinc-900">{label}</span>
              {dark === value && <Check size={18} className="ml-auto text-primary-text" />}
            </button>
          ))}
        </div>
      </section>

      <section className="card p-5">
        <h2 className="text-lg font-semibold text-zinc-900">Fon (oboy)</h2>
        <p className="mb-4 text-sm text-zinc-500">Bosing — fon darhol o'zgaradi. Tanlov shu qurilmada saqlanadi.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {WALLPAPERS.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => pickWallpaper(w.id)}
              aria-pressed={wallpaper === w.id}
              className={`group overflow-hidden rounded-2xl border-2 text-left transition ${
                wallpaper === w.id ? "border-primary" : "border-zinc-200 hover:border-primary/40"
              }`}
            >
              {/* A live preview: the same CSS as the real wallpaper, scoped to this tile. */}
              <span data-wallpaper-preview={w.id} className="zk-wp-preview relative block h-24 bg-page">
                {wallpaper === w.id && (
                  <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white">
                    <Check size={14} />
                  </span>
                )}
              </span>
              <span className="block px-3 py-2">
                <span className="block text-sm font-semibold text-zinc-900">{w.name}</span>
                <span className="block text-xs text-zinc-500">{w.hint}</span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
