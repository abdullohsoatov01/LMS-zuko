"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff, Download } from "lucide-react";
import { removePushSubscription, savePushSubscription } from "@/app/push-actions";

const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

function keyBytes(base64: string) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

type InstallEvent = Event & { prompt: () => Promise<void> };

/** Registers the service worker; offers "install the app" and turning push notifications on/off. */
export function PushToggle({ className = "" }: { className?: string }) {
  const [supported, setSupported] = useState(false);
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [install, setInstall] = useState<InstallEvent | null>(null);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then(async (reg) => {
          if (!VAPID || !("PushManager" in window)) return;
          setSupported(true);
          setOn(Boolean(await reg.pushManager.getSubscription()));
        })
        .catch(() => {});
    }
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  async function toggle() {
    setBusy(true);
    try {
      const reg = await navigator.serviceWorker.ready;
      const current = await reg.pushManager.getSubscription();
      if (current) {
        await removePushSubscription(current.endpoint);
        await current.unsubscribe();
        setOn(false);
      } else {
        if ((await Notification.requestPermission()) !== "granted") {
          alert("Bildirishnomalarga ruxsat berilmadi. Brauzer sozlamalaridan ruxsat bering.");
          return;
        }
        const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID!) });
        await savePushSubscription(sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } });
        setOn(true);
      }
    } catch {
      alert("Bildirishnomani yoqib bo'lmadi. iPhone'da avval saytni «Ekranga qo'shish» orqali o'rnating.");
    } finally {
      setBusy(false);
    }
  }

  const item = `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-medium text-sidebar-fg/85 transition hover:bg-sidebar-accent/60 ${className}`;
  return (
    <>
      {install && (
        <button
          type="button"
          className={item}
          onClick={async () => {
            await install.prompt();
            setInstall(null);
          }}
        >
          <Download size={18} strokeWidth={1.75} className="text-sidebar-muted" /> Ilovani o'rnatish
        </button>
      )}
      {supported && (
        <button type="button" className={item} onClick={toggle} disabled={busy}>
          {on ? (
            <BellOff size={18} strokeWidth={1.75} className="text-sidebar-muted" />
          ) : (
            <Bell size={18} strokeWidth={1.75} className="text-sidebar-muted" />
          )}
          {on ? "Bildirishnomani o'chirish" : "Bildirishnomani yoqish"}
        </button>
      )}
    </>
  );
}
