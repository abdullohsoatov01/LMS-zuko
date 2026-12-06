"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Mascot } from "@/components/Mascot";
import { Avatar } from "@/components/Avatar";

type ChildLink = { name: string; avatar: string; token: string };
type TgWebApp = {
  initData: string;
  ready: () => void;
  expand: () => void;
  setHeaderColor?: (c: string) => void;
  setBackgroundColor?: (c: string) => void;
  /** Only for apps opened from a reply-keyboard button: sends text to the bot and closes. */
  sendData?: (data: string) => void;
};

function webApp(): TgWebApp | null {
  return (window as unknown as { Telegram?: { WebApp?: TgWebApp } }).Telegram?.WebApp ?? null;
}

export function MiniApp() {
  const router = useRouter();
  const [state, setState] = useState<"loading" | "outside" | "keyboard" | "none" | "pick" | "error">("loading");
  const [children, setChildren] = useState<ChildLink[]>([]);

  useEffect(() => {
    let tries = 0;
    const start = async () => {
      const tg = webApp();
      if (!tg) {
        // The script may still be loading (slow networks); outside Telegram it never appears.
        if (tries++ < 60) return void setTimeout(start, 100);
        return setState("outside");
      }
      tg.ready();
      tg.expand();
      tg.setHeaderColor?.("#1d1b4b");
      tg.setBackgroundColor?.("#fff5eb");
      // Opened from a reply-keyboard button: Telegram gives no initData there, but sendData works.
      if (!tg.initData) return setState(tg.sendData ? "keyboard" : "outside");
      try {
        const res = await fetch("/api/telegram/webapp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ initData: tg.initData }),
        });
        if (!res.ok) return setState("error");
        const { children: list } = (await res.json()) as { children: ChildLink[] };
        if (list.length === 1) return router.replace(`/p/${list[0].token}`);
        setChildren(list);
        setState(list.length ? "pick" : "none");
      } catch {
        setState("error");
      }
    };
    start();
  }, [router]);

  return (
    <div className="w-full max-w-sm py-10 text-center">
      <Mascot pose={state === "pick" ? "sit" : state === "loading" ? "lie" : "head"} face={state === "error" ? "think" : "happy"} className="mx-auto w-36" />
      {state === "loading" && <p className="mt-4 text-zinc-500">Kabinet ochilmoqda...</p>}
      {state === "outside" && (
        <p className="mt-4 text-zinc-600">Botdagi «📊 Kabinet» tugmasi orqali oching.</p>
      )}
      {state === "keyboard" && (
        <div className="mt-4 space-y-3">
          <p className="text-zinc-600">Bir bosishda farzandingiz kabinetini ochamiz 👇</p>
          <button type="button" onClick={() => webApp()?.sendData?.("kabinet")} className="btn btn-primary btn-lg w-full">
            📊 Kabinetni ochish
          </button>
        </div>
      )}
      {state === "error" && <p className="mt-4 text-zinc-600">Tekshirib bo'lmadi. Botni yopib, «📊 Kabinet» ni qayta bosing.</p>}
      {state === "none" && (
        <p className="mt-4 text-zinc-600">
          Farzand ulanmagan — ustoz bergan <b>havolani</b> bosing.
        </p>
      )}
      {state === "pick" && (
        <div className="mt-4 space-y-2">
          <h1 className="font-display text-xl font-bold text-zinc-900">Farzandingizni tanlang</h1>
          {children.map((c) => (
            <button
              key={c.token}
              type="button"
              onClick={() => router.push(`/p/${c.token}`)}
              className="card card-hover flex w-full items-center gap-3 p-4 text-left"
            >
              <span className="text-3xl"><Avatar value={c.avatar} /></span>
              <span className="flex-1 font-semibold text-zinc-900">{c.name}</span>
              <span className="text-primary-text">→</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
