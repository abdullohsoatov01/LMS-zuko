import { CheckCircle2, CircleAlert, Send } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { db } from "@/lib/db";
import { telegramApi } from "@/lib/notify";
import { getTeacherClasses } from "@/lib/queries";
import { telegramBotUsername } from "@/lib/telegram";
import { PageHeader } from "@/components/AppShell";
import { ConnectWebhookButton } from "@/components/teacher/TelegramConnect";

export default async function TelegramPage() {
  const teacher = await requireTeacher();
  const hasToken = Boolean(process.env.TELEGRAM_BOT_TOKEN);
  const [bot, info, classes] = await Promise.all([
    telegramBotUsername(),
    hasToken ? telegramApi("getWebhookInfo", {}) : Promise.resolve(null),
    getTeacherClasses(teacher.id),
  ]);
  const webhook = (info?.result ?? {}) as { url?: string; last_error_message?: string; pending_update_count?: number };
  const connected = Boolean(webhook.url);

  const { data: students } = classes.length
    ? await db()
        .from("users")
        .select("id")
        .in(
          "class_id",
          classes.map((c) => c.id),
        )
        .eq("role", "student")
        .neq("status", "left")
    : { data: [] };
  const ids = (students ?? []).map((s) => s.id as string);
  const { data: links } = ids.length ? await db().from("telegram_links").select("user_id").in("user_id", ids) : { data: [] };
  const linked = new Set((links ?? []).map((l) => l.user_id as string)).size;

  const step = (done: boolean, children: React.ReactNode) => (
    <li className="flex gap-3">
      {done ? (
        <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-500" />
      ) : (
        <CircleAlert size={20} className="mt-0.5 shrink-0 text-amber-500" />
      )}
      <div className="flex-1 text-[15px] text-zinc-700">{children}</div>
    </li>
  );

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Telegram bot" mascot="happy" subtitle="Ota-onalarga avtomatik xabarlar va kabinet" />

      <section className="card p-5">
        <ol className="space-y-4">
          {step(
            hasToken,
            <>
              <b>Bot yarating:</b> Telegram'da{" "}
              <a href="https://t.me/BotFather" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary-text underline">
                @BotFather
              </a>{" "}
              → /newbot → nom bering. U bergan <b>token</b>ni Vercel → Settings → Environment Variables ga{" "}
              <code className="rounded bg-zinc-100 px-1">TELEGRAM_BOT_TOKEN</code> nomi bilan qo'shing va saytni qayta deploy
              qiling.
              {hasToken && bot && (
                <div className="mt-1 text-sm text-emerald-700">
                  Bot topildi:{" "}
                  <a href={`https://t.me/${bot}`} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                    @{bot}
                  </a>
                </div>
              )}
            </>,
          )}
          {step(
            connected,
            <>
              <b>Botni saytga ulang</b> — shunda bot ota-onalarga javob bera oladi.
              <div className="mt-2">{hasToken ? <ConnectWebhookButton connected={connected} /> : <span className="text-sm text-zinc-400">Avval token kerak.</span>}</div>
              {webhook.last_error_message && (
                <p className="mt-2 text-sm text-rose-600">Oxirgi xato: {webhook.last_error_message}</p>
              )}
            </>,
          )}
          {step(
            linked > 0,
            <>
              <b>Ota-onalar ulanadi:</b> o'quvchi qatoridagi ⋮ → «Ota-ona kabineti havolasi» ni nusxalab ota-onaga yuboring.
              Kabinetda «Telegram'ga ulaning» tugmasi bor. Yoki ota-ona botga kirib, telefon raqamini yuboradi — siz kiritgan
              ota-ona raqami bilan mos kelsa, farzandi avtomatik ulanadi.
              <div className="mt-1 text-sm text-zinc-500">
                Ulangan: <b className="text-zinc-900">{linked}</b> / {ids.length} o'quvchi
              </div>
            </>,
          )}
        </ol>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-zinc-900">
          <Send size={18} className="text-sky-600" /> Ota-onalarga qachon xabar boradi
        </h2>
        <ul className="list-inside list-disc space-y-1.5 text-[15px] text-zinc-700">
          <li>Dars yakunlanganda: keldi / kechikdi / kelmadi, o'tilgan mavzu va test ochilgani</li>
          <li>Farzandi mavzu testini yechganda: natija va olingan XP</li>
          <li>To'lov qabul qilinganda: summa va qolgan qarz</li>
          <li>«To'lovlar» sahifasidan qarzdorlarga eslatma yuborilganda</li>
          <li>XP do'konidan sovg'a berilganda</li>
        </ul>
        <p className="mt-3 text-sm text-zinc-500">
          SMS o'rniga Telegram tanlandi: bepul va O'zbekistonda deyarli hamma ota-onada bor. SMS kerak bo'lsa (Eskiz.uz,
          pullik), keyin qo'shish mumkin.
        </p>
      </section>
    </div>
  );
}
