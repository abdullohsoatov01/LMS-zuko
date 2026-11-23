import { Mascot } from "./Mascot";

export function MascotLoading() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
      <Mascot pose="dance" face="happy" interactive={false} className="w-28" />
      <p className="text-sm font-medium text-zinc-500">Yuklanmoqda...</p>
    </div>
  );
}
