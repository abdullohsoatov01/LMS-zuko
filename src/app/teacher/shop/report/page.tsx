import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { db } from "@/lib/db";
import { todayString } from "@/lib/gamification";
import { formatMonth, formatSum, nextMonth } from "@/lib/payments";
import { getTeacherClasses } from "@/lib/queries";
import { getEconomy } from "@/lib/economy";
import { getTestStudentIds } from "@/lib/test-students";
import { PageHeader, StatTile } from "@/components/AppShell";
import { Avatar } from "@/components/Avatar";

export const metadata = { title: "Sichqon hisoboti" };


type Ev = { user_id: string; amount: number; reason: string; created_at: string };

/** Where a mouse came from or went, by the event's reason. */
function kind(e: Ev): "lesson" | "homework" | "exchange" | "teacher" | "refund" | "shop" | "pet" | "other" {
  if (e.amount > 0) {
    if (e.reason.startsWith("Darsga keldi")) return "lesson";
    if (e.reason.startsWith("Uyga vazifani bajardi")) return "homework";
    if (e.reason.endsWith("XP almashtirildi")) return "exchange";
    if (e.reason === "Xarid bekor qilindi") return "refund";
    return "teacher";
  }
  if (e.reason.startsWith("Zuko ·")) return "pet";
  if (e.reason.startsWith("Do'kondan xarid")) return "shop";
  return "other";
}

const SOURCES = [
  { k: "lesson", label: "Darsga kelgani", emoji: "✅", color: "bg-emerald-500" },
  { k: "homework", label: "Uyga vazifa", emoji: "🏠", color: "bg-sky-500" },
  { k: "exchange", label: "XP almashtirish", emoji: "⚡", color: "bg-amber-400" },
  { k: "teacher", label: "Ustoz qo'shgan", emoji: "🎁", color: "bg-fuchsia-500" },
] as const;

export default async function MiceReport({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const teacher = await requireTeacher();
  // The budget the teacher set: what one mouse is worth and the planned mice per student a month.
  const { somPerMouse: SOM_PER_MOUSE, planPerStudent: PLAN_PER_STUDENT } = await getEconomy();
  const current = todayString().slice(0, 7);
  const { m } = await searchParams;
  const month = m && /^\d{4}-(0[1-9]|1[0-2])$/.test(m) && m <= current ? m : current;
  const from = `${month}-01`;
  const to = `${nextMonth(month)}-01`;

  const classes = await getTeacherClasses(teacher.id);
  const { data: studentData } = classes.length
    ? await db()
        .from("users")
        .select("id, full_name, avatar, class_id, mice, status")
        .in(
          "class_id",
          classes.map((c) => c.id),
        )
        .eq("role", "student")
        .neq("status", "left")
    : { data: [] };
  const everyone = (studentData ?? []) as { id: string; full_name: string; avatar: string; class_id: string; mice: number | null; status: string }[];
  // The teacher's trial accounts don't count towards the budget at all.
  const testIds = await getTestStudentIds(everyone.map((s) => s.id));
  const students = everyone.filter((s) => !testIds.has(s.id));
  const testStudents = everyone.filter((s) => testIds.has(s.id));
  const ids = students.map((s) => s.id);
  const active = students.filter((s) => s.status === "active");

  const [{ data: evData }, { data: payData }, { data: orderData }] = ids.length
    ? await Promise.all([
        db().from("mouse_events").select("user_id, amount, reason, created_at").in("user_id", ids).gte("created_at", from).lt("created_at", to),
        db().from("payments").select("amount").in("user_id", ids).eq("month", month),
        db().from("reward_orders").select("price, status").in("user_id", ids).eq("status", "given").gte("handled_at", from).lt("handled_at", to),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];
  const events = (evData ?? []) as Ev[];

  const sum = (pred: (e: Ev) => boolean) => events.filter(pred).reduce((n, e) => n + e.amount, 0);
  const bySource = Object.fromEntries(SOURCES.map((s) => [s.k, sum((e) => kind(e) === s.k)])) as Record<(typeof SOURCES)[number]["k"], number>;
  const issued = SOURCES.reduce((n, s) => n + bySource[s.k], 0);
  const shopSpent = -sum((e) => kind(e) === "shop") - sum((e) => kind(e) === "refund");
  const petSpent = -sum((e) => kind(e) === "pet");
  const given = (orderData ?? []).reduce((n, o) => n + ((o.price as number) ?? 0), 0);

  // Revenue: the month's fees as planned (active students × group fee); actually paid shown beside it.
  const feeOf = new Map(classes.map((c) => [c.id, c.monthly_fee ?? 0]));
  const expected = active.reduce((n, s) => n + (feeOf.get(s.class_id) ?? 0), 0);
  const paid = (payData ?? []).reduce((n, p) => n + ((p.amount as number) ?? 0), 0);
  const perStudent = active.length ? issued / active.length : 0;
  const share = expected ? ((issued * SOM_PER_MOUSE) / expected) * 100 : null;
  const planShare = expected && active.length ? ((PLAN_PER_STUDENT * active.length * SOM_PER_MOUSE) / expected) * 100 : null;
  // Mice held now are a promise to pay out later.
  const held = students.reduce((n, s) => n + (s.mice ?? 0), 0);
  const outliers = students.filter((s) => (s.mice ?? 0) > 500);

  const perStudentRows = students
    .map((s) => ({
      ...s,
      earned: events.filter((e) => e.user_id === s.id && e.amount > 0 && kind(e) !== "refund").reduce((n, e) => n + e.amount, 0),
    }))
    .sort((a, b) => b.earned - a.earned);

  const months: string[] = [];
  for (let mm = current, i = 0; i < 6; i++) {
    months.push(mm);
    const [y, mo] = mm.split("-").map(Number);
    mm = mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, "0")}`;
  }

  const n = (x: number) => Math.round(x).toLocaleString("en-US").replace(/,/g, " ");
  const som = (mice: number) => formatSum(Math.round(mice * SOM_PER_MOUSE));
  const tone = perStudent <= PLAN_PER_STUDENT ? "text-emerald-600" : perStudent <= PLAN_PER_STUDENT * 1.3 ? "text-amber-600" : "text-rose-600";

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/teacher/shop" className="mb-4 inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900">
        <ArrowLeft size={16} /> Sichqon do'koni
      </Link>
      <PageHeader title="Sichqon hisoboti" mascot="think" subtitle={`${formatMonth(month)} · 1 🐭 = ${formatSum(SOM_PER_MOUSE)} · reja: o'quvchiga ${PLAN_PER_STUDENT} 🐭`} />

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {months.map((mm) => (
          <Link
            key={mm}
            href={mm === current ? "/teacher/shop/report" : `/teacher/shop/report?m=${mm}`}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold ${mm === month ? "border-primary bg-primary text-white" : "border-zinc-200 bg-surface text-zinc-700"}`}
          >
            {formatMonth(mm)}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={<span className="text-lg">🐭</span>} label="Berildi" value={`${n(issued)} 🐭`} />
        <StatTile icon={<span className="text-lg">💵</span>} label="So'mda" value={som(issued)} />
        <StatTile icon={<span className="text-lg">👤</span>} label="O'quvchiga o'rtacha" value={<span className={tone}>{perStudent >= 100 ? n(perStudent) : perStudent.toFixed(1)} 🐭</span>} />
        <StatTile
          icon={<span className="text-lg">%</span>}
          label="Daromadga nisbatan"
          value={<span className={share !== null && planShare !== null && share > planShare * 1.3 ? "text-rose-600" : "text-zinc-900"}>{share === null ? "—" : `${share >= 100 ? n(share) : share.toFixed(1)}%`}</span>}
        />
      </div>

      <section className="card mt-4 p-4 sm:p-5">
        <h2 className="font-semibold text-zinc-900">Reja bilan solishtirish</h2>
        <p className="mt-1 text-sm text-zinc-500">
          {active.length} ta faol o'quvchi × {PLAN_PER_STUDENT} 🐭 = reja {Math.round(active.length * PLAN_PER_STUDENT)} 🐭 ({som(active.length * PLAN_PER_STUDENT)}
          {planShare !== null ? `, daromadning ${planShare.toFixed(1)}%` : ""}).
        </p>
        <div className="mt-3 h-4 overflow-hidden rounded-full bg-zinc-100">
          <div
            className={`h-full rounded-full ${perStudent <= PLAN_PER_STUDENT ? "bg-emerald-500" : perStudent <= PLAN_PER_STUDENT * 1.3 ? "bg-amber-400" : "bg-rose-500"}`}
            style={{ width: `${Math.min(100, (perStudent / PLAN_PER_STUDENT) * 100)}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-zinc-600">
          {perStudent <= PLAN_PER_STUDENT
            ? `✅ Rejadan ${(PLAN_PER_STUDENT - perStudent).toFixed(1)} 🐭 kam — byudjet joyida.`
            : `⚠️ Rejadan ${n(perStudent - PLAN_PER_STUDENT)} 🐭 ko'p berilmoqda.`}{" "}
          Kutilgan daromad: <b>{formatSum(expected)}</b> · to'langan: <b>{formatSum(paid)}</b>.
        </p>
      </section>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <section className="card p-4 sm:p-5">
          <h2 className="mb-3 font-semibold text-zinc-900">Qayerdan keldi</h2>
          {issued > 0 && (
            <div className="mb-3 flex h-3 overflow-hidden rounded-full">
              {SOURCES.map((s) => (bySource[s.k] > 0 ? <div key={s.k} className={s.color} style={{ width: `${(bySource[s.k] / issued) * 100}%` }} /> : null))}
            </div>
          )}
          <ul className="space-y-2 text-sm">
            {SOURCES.map((s) => (
              <li key={s.k} className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${s.color}`} />
                <span className="flex-1 text-zinc-700">
                  {s.emoji} {s.label}
                </span>
                <b className="whitespace-nowrap text-zinc-900">{n(bySource[s.k])} 🐭</b>
                <span className="hidden w-28 text-right text-zinc-400 sm:inline">{som(bySource[s.k])}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-4 sm:p-5">
          <h2 className="mb-3 font-semibold text-zinc-900">Qayerga ketdi</h2>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <span className="flex-1 text-zinc-700">🛍 Do'konda sotib olindi</span>
              <b className="text-zinc-900">{shopSpent} 🐭</b>
            </li>
            <li className="flex items-center gap-2">
              <span className="flex-1 text-zinc-700">🎁 Shu oy qo'lga berildi</span>
              <b className="text-zinc-900">{given} 🐭</b>
              <span className="w-24 text-right text-zinc-400">≈ {som(given)}</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="flex-1 text-zinc-700">🐱 Zukoni boqish va zal (pulsiz)</span>
              <b className="text-zinc-900">{petSpent} 🐭</b>
            </li>
          </ul>
          <div className="mt-4 rounded-xl bg-amber-50 px-3 py-2.5 text-sm text-amber-900">
            Hozir o'quvchilar qo'lida: <b>{held.toLocaleString("en-US").replace(/,/g, " ")} 🐭</b> ≈ {som(held)} — bu kelajakda sovg'aga almashtirilishi mumkin.
          </div>
          {outliers.length > 0 && (
            <p className="mt-2 text-xs text-rose-600">
              ⚠️ G'ayrioddiy ko'p: {outliers.map((o) => `${o.full_name} (${(o.mice ?? 0).toLocaleString("en-US").replace(/,/g, " ")} 🐭)`).join(", ")}
            </p>
          )}
        </section>
      </div>

      <section className="card mt-4 overflow-hidden">
        <h2 className="border-b border-zinc-200 px-4 py-3 font-semibold text-zinc-900 sm:px-5">O'quvchilar bo'yicha</h2>
        {testStudents.length > 0 && (
          <p className="border-b border-zinc-100 bg-zinc-50 px-4 py-2 text-xs text-zinc-500 sm:px-5">
            🧪 Sinov o'quvchilari hisobga olinmadi: {testStudents.map((s) => s.full_name).join(", ")}
          </p>
        )}
        <ul className="divide-y divide-zinc-100">
          {perStudentRows.map((s) => (
            <li key={s.id}>
              <Link href={`/teacher/students/${s.id}`} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-zinc-50 sm:px-5">
                <span className="text-lg"><Avatar value={s.avatar} /></span>
                <span className="min-w-0 flex-1 truncate text-zinc-800">{s.full_name}</span>
                <span className="shrink-0 text-right">
                  <b className={s.earned > PLAN_PER_STUDENT * 1.5 ? "text-amber-600" : "text-zinc-900"}>+{n(s.earned)}</b>
                  <span className="block text-[11px] text-zinc-400">qo'lida {n(s.mice ?? 0)} 🐭</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
