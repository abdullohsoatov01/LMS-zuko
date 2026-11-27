import { requireTeacher } from "@/lib/auth";
import { db, type AttendanceStatus } from "@/lib/db";
import { liveStreak } from "@/lib/gamification";
import { getTeacherClasses } from "@/lib/queries";
import { attendanceRate } from "@/lib/schedule";
import { PET_REASONS, computePet } from "@/lib/pet-rules";
import { getWears } from "@/lib/wardrobe";
import { PageHeader } from "@/components/AppShell";
import { TeacherBoards, type BoardStudent } from "@/components/teacher/TeacherBoards";

export const metadata = { title: "Reytinglar" };

function groupBy<T extends { user_id: string }>(rows: T[]) {
  const m = new Map<string, T[]>();
  for (const r of rows) m.set(r.user_id, [...(m.get(r.user_id) ?? []), r]);
  return m;
}

/** Every ranking of the teacher's students in one place: XP, typing, attendance, tests, streak, mice, Zuko. */
export default async function TeacherLeaderboardPage() {
  const teacher = await requireTeacher();
  const classes = await getTeacherClasses(teacher.id);
  const classIds = classes.map((c) => c.id);
  const { data: studentData } = classIds.length
    ? await db()
        .from("users")
        .select("id, full_name, avatar, class_id, xp, streak, best_streak, last_active, mice, status")
        .in("class_id", classIds)
        .eq("role", "student")
        .neq("status", "left")
    : { data: [] };
  const students = (studentData ?? []) as {
    id: string;
    full_name: string;
    avatar: string;
    class_id: string;
    xp: number;
    streak: number;
    best_streak: number;
    last_active: string | null;
    mice: number | null;
    status: string;
  }[];
  const ids = students.map((s) => s.id);

  const none = Promise.resolve({ data: [] as never[] });
  const [{ data: typing }, { data: att }, { data: prog }, { data: petEv }, wears] = await Promise.all([
    ids.length ? db().from("typing_results").select("user_id, wpm, accuracy, lang").in("user_id", ids) : none,
    ids.length ? db().from("attendance").select("user_id, status").in("user_id", ids) : none,
    ids.length ? db().from("lesson_progress").select("user_id, score, max_score").in("user_id", ids) : none,
    ids.length ? db().from("mouse_events").select("user_id, reason, created_at").in("user_id", ids).in("reason", PET_REASONS) : none,
    getWears(ids),
  ]);
  const typingBy = groupBy((typing ?? []) as { user_id: string; wpm: number; accuracy: number; lang: string }[]);
  const attBy = groupBy((att ?? []) as { user_id: string; status: AttendanceStatus }[]);
  const progBy = groupBy((prog ?? []) as { user_id: string; score: number; max_score: number }[]);
  const petBy = groupBy((petEv ?? []) as { user_id: string; reason: string; created_at: string }[]);
  const groupName = new Map(classes.map((c) => [c.id, c.name]));

  const rows: BoardStudent[] = students.map((s) => {
    const runs = typingBy.get(s.id) ?? [];
    // A typing record counts only with ≥ 85% accuracy, the same rule as the profile.
    const tests = runs.filter((r) => (r.lang === "uz" || r.lang === "en") && r.accuracy >= 85);
    const best = tests.reduce<{ wpm: number; accuracy: number } | null>((b, r) => (!b || r.wpm > b.wpm ? { wpm: r.wpm, accuracy: r.accuracy } : b), null);
    const lessons = new Set(runs.filter((r) => r.lang.startsWith("lesson-")).map((r) => r.lang)).size;
    const rate = attendanceRate(attBy.get(s.id) ?? []);
    const done = progBy.get(s.id) ?? [];
    const avg = done.length ? Math.round((done.reduce((n, p) => n + p.score / (p.max_score || 1), 0) / done.length) * 100) : null;
    const pet = computePet(petBy.get(s.id) ?? []);
    return {
      id: s.id,
      name: s.full_name,
      avatar: s.avatar,
      classId: s.class_id,
      group: groupName.get(s.class_id) ?? "",
      frozen: s.status === "frozen",
      wear: wears.get(s.id) ?? {},
      xp: s.xp,
      wpm: best?.wpm ?? null,
      accuracy: best?.accuracy ?? null,
      typingLessons: lessons,
      attendance: rate?.percent ?? null,
      attended: rate?.attended ?? 0,
      lessonsTotal: rate?.total ?? 0,
      tests: done.length,
      testAvg: avg,
      streak: liveStreak(s),
      bestStreak: s.best_streak ?? 0,
      mice: s.mice ?? 0,
      strength: pet.strength,
      petStage: `${pet.stage.emoji} ${pet.stage.name}`,
    };
  });

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Reytinglar" mascot="cool" subtitle={`${rows.length} ta o'quvchi · XP, tez yozish, davomat, testlar va boshqalar`} />
      <TeacherBoards rows={rows} groups={classes.map((c) => ({ id: c.id, name: c.name }))} />
    </div>
  );
}
