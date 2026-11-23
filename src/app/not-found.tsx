import Link from "next/link";
import { Mascot } from "@/components/Mascot";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10 text-center">
      <Mascot pose="sit" face="think" className="w-40" />
      <h1 className="mt-4 font-display text-3xl font-bold text-zinc-900">404</h1>
      <p className="mt-2 max-w-sm text-[15px] text-zinc-500">
        Hmm... Men hamma joyni qidirdim, lekin bu sahifani topa olmadim.
      </p>
      <Link href="/" className="btn btn-primary mt-6">
        Bosh sahifaga qaytish
      </Link>
    </main>
  );
}
