"use client";

import { useEffect } from "react";

/** Inside Telegram (Mini App) the cabinet goes full height with the brand header colour; elsewhere nothing happens. */
export function TelegramInit() {
  useEffect(() => {
    const tg = (window as unknown as {
      Telegram?: { WebApp?: { initData: string; ready: () => void; expand: () => void; setHeaderColor?: (c: string) => void } };
    }).Telegram?.WebApp;
    if (!tg?.initData) return;
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.("#1d1b4b");
  }, []);
  return null;
}
