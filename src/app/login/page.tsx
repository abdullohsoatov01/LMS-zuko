import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isConfigured } from "@/lib/db";
import { LoginForm } from "@/components/AuthForms";
import { Mascot } from "@/components/Mascot";
import { SetupNeeded } from "@/components/SetupNeeded";

export default async function LoginPage() {
  if (!isConfigured()) return <SetupNeeded />;
  const user = await getCurrentUser();
  if (user) redirect(user.role === "teacher" ? "/teacher" : "/dashboard");

  return (
    // Always in the light palette, on a soft fire-orange backdrop.
    <main className="light-scope relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#fff5eb] via-[#ffdcbd] to-[#ffb37f] px-4 py-10 text-zinc-900 [color-scheme:light]">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#ff6a13]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-[#1d1b4b]/10 blur-3xl" />

      <div className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-[0_30px_60px_-25px_rgb(29_27_75/0.45)]">
        <div className="relative bg-[#1d1b4b] bg-[radial-gradient(22rem_12rem_at_100%_0%,rgb(255_106_19/0.5),transparent_70%)] px-6 pb-5 pt-6 text-center">
          <div className="font-display text-[26px] font-extrabold lowercase tracking-tight text-white">
            zukko<span className="text-[#ff6a13]">.</span>
          </div>
          <p className="mt-1 text-sm font-semibold text-[#ffcfa8]">AI bilan zukko bo'l!</p>
          <Mascot pose="lie" className="mx-auto -mb-8 mt-2 w-52" />
        </div>
        <div className="px-6 pb-6 pt-10 text-center">
          <h1 className="font-display text-xl font-bold text-[#1d1b4b]">Kirish</h1>
          <p className="mb-6 mt-1 text-[15px] text-zinc-500">Login va parolni o'qituvchingdan olasan.</p>
          <LoginForm />
        </div>
      </div>

      <p className="relative mt-6 max-w-sm text-center text-sm font-medium text-[#1d1b4b]/70">
        Sun'iy intellekt va prompt muhandisligini o'rganamiz.
      </p>
    </main>
  );
}
