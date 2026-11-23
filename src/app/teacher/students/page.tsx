import Link from "next/link";
import { UserPlus } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { countLessons, getCourses } from "@/lib/courses";
import { db, USER_COLUMNS, type AttendanceRow, type StudentStatus, type User } from "@/lib/db";
import { getLevel, liveStreak } from "@/lib/gamification";
import { getTeacherClasses } from "@/lib/queries";
import { attendanceRate } from "@/lib/schedule";
import { decryptPassword } from "@/lib/session";
import { EmptyState, PageHeader } from "@/components/AppShell";
import { StudentDirectory, type DirectoryStudent } from "@/components/teacher/StudentDirectory";

const STATUS_LABEL: Record<StudentStatus, string> = { active: "Faol", frozen: "Muzlatilgan", left: "Chiqib ketgan" };

/** "+998937654321" → "+998 93 765 43 21" */
function formatPhone(phone: string | null) {
  const m = phone?.match(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/);
  return m ? `+998 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : (phone ?? "—");
}

function formatDate(date: string | null) {
  if (!date) return "—";
  const [y, m, d] = date.slice(0, 10).split("-");
  return `${d}.${m}.${y}`;
}

/** Every student of every group of this teacher, A to Z. */
export default async function StudentsPage() {
  const teacher = await requireTeacher();
  const classes = await getTeacherClasses(teacher.id);
  const groupName = new Map(classes.map((c) => [c.id, c.name]));

  const { data } = classes.length
    ? await db()
        .from("users")
        .select(`${USER_COLUMNS}, password_enc, birth_year`)
        .eq("role", "student")
        .in(
          "class_id",
          classes.map((c) => c.id),
        )
    : { data: [] };
  const rows = (data ?? []) as (User & { status: StudentStatus; password_enc: string | null; birth_year: number | null })[];
  const ids = rows.map((r) => r.id);

  const [{ data: attendanceData }, { data: progressData }, courses] = await Promise.all([
    ids.length ? db().from("attendance").select("user_id, status").in("user_id", ids) : Promise.resolve({ data: [] }),
    ids.length ? db().from("lesson_progress").select("user_id").in("user_id", ids) : Promise.resolve({ data: [] }),
    getCourses(),
  ]);
  const attendance = new Map<string, Pick<AttendanceRow, "status">[]>();
  for (const a of (attendanceData ?? []) as { user_id: string; status: AttendanceRow["status"] }[]) {
    attendance.set(a.user_id, [...(attendance.get(a.user_id) ?? []), a]);
  }
  const lessonsDone = new Map<string, number>();
  for (const p of (progressData ?? []) as { user_id: string }[]) {
    lessonsDone.set(p.user_id, (lessonsDone.get(p.user_id) ?? 0) + 1);
  }
  const totalLessons = countLessons(courses);
  const thisYear = new Date().getFullYear();

  const students: DirectoryStudent[] = rows
    .map((s) => {
      const rate = attendanceRate(attendance.get(s.id) ?? []);
      const streak = liveStreak(s);
      return {
        id: s.id,
        avatar: s.avatar,
        full_name: s.full_name,
        username: s.username,
        password: decryptPassword(s.password_enc),
        group: groupName.get(s.class_id ?? "") ?? "—",
        groupId: s.class_id ?? "",
        phone: formatPhone(s.phone),
        parent_phone: formatPhone(s.parent_phone),
        age: s.birth_year ? `${thisYear - s.birth_year} yosh` : "—",
        xp: s.xp,
        level: getLevel(s.xp).level,
        lessons: `${lessonsDone.get(s.id) ?? 0} / ${totalLessons}`,
        attendance: rate ? `${rate.percent}% (${rate.attended} / ${rate.total} dars)` : "—",
        attendancePercent: rate?.percent ?? null,
        streak: streak > 0 ? `🔥 ${streak} kun` : "—",
        last_active: formatDate(s.last_active),
        created_at: formatDate(s.created_at),
        status: STATUS_LABEL[s.status ?? "active"],
        archived: s.status === "left",
        frozen: s.status === "frozen",
      };
    })
    .sort((a, b) => a.full_name.localeCompare(b.full_name, "uz"));

  return (
    <>
      <PageHeader
        title="O'quvchilar"
        mascot="happy"
        subtitle={`Hamma guruhlardagi ${students.filter((s) => !s.archived).length} ta o'quvchi, alifbo tartibida`}
      />
      {students.length === 0 ? (
        <EmptyState
          pose="sit"
          face="happy"
          action={
            <Link href="/teacher" className="btn btn-primary btn-sm">
              <UserPlus size={14} /> Guruhga o'quvchi qo'shish
            </Link>
          }
        >
          Hali o'quvchi yo'q. Guruh oching va unga o'quvchilarni qo'shing.
        </EmptyState>
      ) : (
        <StudentDirectory students={students} groups={classes.map((c) => ({ id: c.id, name: c.name }))} />
      )}
    </>
  );
}
