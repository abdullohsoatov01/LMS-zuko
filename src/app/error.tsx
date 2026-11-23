"use client";

import { Mascot } from "@/components/Mascot";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10 text-center">
      <Mascot pose="sit" face="wow" className="w-40" />
      <h1 className="mt-4 font-display text-2xl font-bold text-zinc-900">Voy, nimadir buzildi!</h1>
      <p className="mt-2 max-w-sm text-[15px] text-zinc-500">
        Internetni tekshirib, qaytadan urinib ko'ring. Agar takrorlansa, o'qituvchiga ayting.
      </p>
      <button type="button" onClick={reset} className="btn btn-primary mt-6">
        Qaytadan urinish
      </button>
    </main>
  );
}
