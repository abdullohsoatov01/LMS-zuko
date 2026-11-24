import { BellRing, ExternalLink, Send, Smile, Users } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { db } from "@/lib/db";
import { telegramApi } from "@/lib/notify";
import { getTeacherClasses } from "@/lib/queries";
import { telegramBotUsername } from "@/lib/telegram";
import { cameText, paymentReceivedText, testText } from "@/lib/tg-messages";
import { PageHeader, StatTile } from "@/components/AppShell";
import { Mascot } from "@/components/Mascot";
import { ConnectWebhookButton } from "@/components/teacher/TelegramConnect";
import { ParentLinkList, type ParentRow } from "@/components/teacher/ParentLinkList";
import type { MascotFace, MascotPose } from "@/lib/mascot";

const STICKERS_URL = "https://t.me/addstickers/zuko_mushuk_by_zukko_lms_bot";

/** Telegram's HTML subset (<b>, <i>) with line breaks, for the preview bubbles. Texts are ours, names escaped. */
const tgHtml = (text: string) => text.replace(/\n/g, "<br/>");

export default async function TelegramPage() {
  const teacher = await requireTeacher();
  const hasToken = Boolean(process.env.TELEGRAM_BOT_TOKEN);
  const [bot, info, classes] = await Promise.all([
    telegramBotUsername(),
    hasToken ? telegramApi("getWebhookInfo", {}) : Promise.resolve(null),
    getTeacherClasses(teacher.id),
  ]);
  const webhook = (info?.result ?? {}) as { url?: string; last_error_message?: string; last_error_date?: number };
  const connected = Boolean(webhook.url);
  // An error older than a day is history, not a problem.
  const recentError = webhook.last_error_message && webhook.last_error_date && Date.now() / 1000 - webhook.last_error_date < 86400 ? webhook.last_error_message : null;

  const { data: studentData } = classes.length
    ? await db()
        .from("users")
        .select("id, full_name, avatar, class_id, parent_phone")
        .in(
          "class_id",
          classes.map((c) => c.id),
        )
        .eq("role", "student")
        .neq("status", "left")
        .order("full_name")
    : { data: [] };
  const students = (studentData ?? []) as { id: string; full_name: string; avatar: string; class_id: string; parent_phone: string | null }[];
  const { data: links } = students.length ? await db().from("telegram_links").select("user_id").in("user_id", students.map((s) => s.id)) : { data: [] };
  const chats = new Map<string, number>();
  for (const l of links ?? []) chats.set(l.user_id as string, (chats.get(l.user_id as string) ?? 0) + 1);
  const groupName = new Map(classes.map((c) => [c.id, c.name]));
  const rows: ParentRow[] = students.map((s) => ({
    id: s.id,
    name: s.full_name,
    avatar: s.avatar,
    group: groupName.get(s.class_id) ?? "",
    chats: chats.get(s.id) ?? 0,
    phone: s.parent_phone,
  }));
  const linked = rows.filter((r) => r.chats > 0).length;

  const sample = rows[0]?.name ?? "Abdullox Soatov";
  const previews: { pose: MascotPose; face: MascotFace; text: string; time: string }[] = [
    { pose: "jump", face: "happy", text: cameText(sample, 2, 47).text, time: "13:31" },
    { pose: "jump", face: "wow", text: testText(sample, "3. Excel: jadval va formulalar", 10, 10, 20).text, time: "19:05" },
    { pose: "head", face: "love", text: paymentReceivedText(sample, 400000, "2026-11", 0).text, time: "10:12" },
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Telegram bot" mascot="happy" subtitle="Ota-onalar bilan avtomatik aloqa" />

      {/* Status */}
      <section className="hero relative overflow-hidden p-5 sm:p-6">
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#2a2766] shadow-lg">
            <Mascot pose="head" face="proud" interactive={false} wear={{}} className="w-12" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold uppercase tracking-wide text-[#ffcfa8]">Zuko · Ota-onalar</div>
            <div className="font-display text-2xl font-bold">{bot ? `@${bot}` : "Bot ulanmagan"}</div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
              {hasToken && connected && !recentError ? (
                <span className="badge bg-emerald-400/20 text-emerald-200">● Ishlayapti</span>
              ) : hasToken ? (
                <span className="badge bg-amber-400/20 text-amber-200">● Qayta ulash kerak</span>
              ) : (
                <span className="badge bg-rose-400/20 text-rose-200">● Token yo'q</span>
              )}
              <span className="text-[#fff5eb]/70">
                {linked} / {rows.length} ota-ona ulangan
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {bot && (
              <a href={`https://t.me/${bot}`} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                <Send size={15} /> Botni ochish
              </a>
            )}
            {hasToken && <ConnectWebhookButton connected={connected} />}
          </div>
        </div>
        {recentError && <p className="relative mt-3 rounded-xl bg-rose-500/20 px-3 py-2 text-sm text-rose-100">Oxirgi xato: {recentError}</p>}
      </section>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatTile icon={<Users size={20} />} label="Ulangan ota-onalar" value={`${linked} / ${rows.length}`} />
        <StatTile icon={<BellRing size={20} />} label="To'lov eslatmasi" value="1, 5, 10, 20-kun" />
        <a href={STICKERS_URL} target="_blank" rel="noopener noreferrer" className="col-span-2 sm:col-span-1">
          <StatTile icon={<Smile size={20} />} label="Zuko stikerlari" value={<span className="inline-flex items-center gap-1">68 ta <ExternalLink size={14} /></span>} />
        </a>
      </div>

      <ParentLinkList rows={rows} />

      {/* What parents get */}
      <section className="card mt-4 overflow-hidden">
        <div className="border-b border-zinc-200 p-4 sm:p-5">
          <h2 className="text-lg font-semibold text-zinc-900">Ota-ona nimani ko'radi</h2>
          <p className="text-sm text-zinc-500">Har xabardan oldin Zuko stikeri keladi. Bu — haqiqiy matnlar namunasi.</p>
        </div>
        <div className="space-y-4 bg-[#c8d8e8] bg-[radial-gradient(#b6c9dc_1px,transparent_1px)] p-4 [background-size:16px_16px] dark:bg-[#0e1621] dark:bg-[radial-gradient(#1b2836_1px,transparent_1px)] sm:p-5">
          {previews.map((p, i) => (
            <div key={i} className="space-y-1.5">
              <Mascot pose={p.pose} face={p.face} interactive={false} wear={{}} className="w-24 drop-shadow" />
              <div className="relative max-w-[92%] rounded-2xl rounded-tl-md bg-white px-3.5 py-2.5 text-[14px] leading-snug text-zinc-900 shadow-sm dark:bg-[#182533] dark:text-zinc-100 sm:max-w-md">
                <div dangerouslySetInnerHTML={{ __html: tgHtml(p.text) }} />
                <div className="mt-1 text-right text-[11px] text-zinc-400">{p.time}</div>
                <div className="mt-2 rounded-lg bg-sky-50 py-1.5 text-center text-[13px] font-semibold text-sky-600 dark:bg-sky-500/10">📊 Kabinetni ochish</div>
              </div>
            </div>
          ))}
        </div>
        <ul className="grid gap-2 p-4 text-[14px] text-zinc-700 sm:grid-cols-2 sm:p-5">
          {[
            "✅ Darsga keldi / ❌ kelmadi — belgilangan zahoti",
            "🏠 Uyga vazifa bajardi yoki bajarmadi",
            "📚 Dars yakuni: mavzu, vazifa, test ochildi",
            "📝 Test natijasi va olingan XP",
            "🐭 Sichqon berilganda, 🎁 sovg'a olganda",
            "💚 To'lov qabul qilinganda — rahmat stikeri bilan",
            "🔔 Qarz eslatmasi: avtomatik va tugma bilan",
            "📢 E'lonlar (belgilasangiz)",
          ].map((t) => (
            <li key={t} className="rounded-lg bg-zinc-50 px-3 py-2">
              {t}
            </li>
          ))}
        </ul>
      </section>

      <details className="card mt-4 p-5">
        <summary className="cursor-pointer font-semibold text-zinc-900">Sozlash yo'riqnomasi</summary>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-[14px] text-zinc-700">
          <li>
            Telegram'da{" "}
            <a href="https://t.me/BotFather" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary-text underline">
              @BotFather
            </a>{" "}
            → /newbot. Tokenni Vercel → Environment Variables ga <code className="rounded bg-zinc-100 px-1">TELEGRAM_BOT_TOKEN</code> nomi bilan qo'shing.
          </li>
          <li>Yuqoridagi «Qayta ulash» tugmasini bosing — bot saytga ulanadi, nomi, bio va menyusi o'rnatiladi.</li>
          <li>
            Ota-onaga «Taklif» xabarini yuboring. Yoki ota-ona botga kirib telefon raqamini yuboradi — o'quvchi kartasidagi ota-ona raqami bilan mos
            kelsa, avtomatik ulanadi.
          </li>
        </ol>
      </details>
    </div>
  );
}
