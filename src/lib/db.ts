import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type Role = "teacher" | "student";

export type User = {
  id: string;
  role: Role;
  username: string;
  full_name: string;
  phone: string | null;
  parent_phone: string | null;
  class_id: string | null;
  avatar: string;
  xp: number;
  streak: number;
  best_streak: number;
  last_active: string | null;
  created_at: string;
  status: StudentStatus;
  discount_percent: number;
  /** XP spent in the reward shop; the balance is xp - spent_xp. */
  spent_xp: number;
};

export type StudentStatus = "active" | "frozen" | "left";

export type StudentEventKind = "joined" | "moved" | "frozen" | "unfrozen" | "left" | "returned";

export type StudentEventRow = {
  id: string;
  user_id: string;
  kind: StudentEventKind;
  from_class: string | null;
  to_class: string | null;
  note: string;
  date: string;
  created_at: string;
};

export type PaymentMethod = "cash" | "card" | "transfer";

export type PaymentRow = {
  id: string;
  user_id: string;
  class_id: string | null;
  amount: number;
  method: PaymentMethod;
  /** The month paid for: "2026-11". */
  month: string;
  note: string;
  paid_at: string;
};

export type MaterialRow = {
  id: string;
  course_id: string;
  lesson_id: string;
  kind: "file" | "link";
  title: string;
  url: string | null;
  path: string | null;
  mime: string | null;
  size: number | null;
  created_at: string;
};

export type CertificateRow = { id: string; user_id: string; course_id: string; issued_at: string };

export type RewardRow = {
  id: string;
  teacher_id: string;
  title: string;
  emoji: string;
  description: string;
  price: number;
  /** null = unlimited */
  stock: number | null;
  active: boolean;
  created_at: string;
};

export type RewardOrderRow = {
  id: string;
  reward_id: string;
  user_id: string;
  price: number;
  status: "pending" | "given" | "cancelled";
  created_at: string;
  handled_at: string | null;
};

export type ClassRow = {
  id: string;
  name: string;
  teacher_id: string;
  created_at: string;
  /** ISO weekdays the group meets on: 1 = Monday … 7 = Sunday. */
  days: number[] | null;
  /** "18:00" */
  start_time: string | null;
  duration_min: number | null;
  room: string | null;
  /** The course this group studies (a courses id), if set. Added later, so may be missing. */
  course_id?: string | null;
  /** "2026-09-01" */
  start_date?: string | null;
  /** Monthly fee in so'm; 0 = not set. */
  monthly_fee: number;
  /** First month that is charged ("2026-11"); earlier months are free, so old students don't get fake debt. */
  billing_start?: string | null;
};

export type AttendanceStatus = "present" | "late" | "absent";

export type AttendanceRow = {
  class_id: string;
  user_id: string;
  date: string;
  status: AttendanceStatus;
  xp: number;
  marked_at: string;
};

/** One taught lesson of a group: the topic (a lesson of the group's course) chosen before roll call. */
export type ClassSessionRow = {
  class_id: string;
  date: string;
  course_id: string;
  lesson_id: string;
  started_at: string;
  /** Set when the teacher finishes the lesson; from then on the lesson's test is open to the group. */
  finished_at: string | null;
  /** Homework given at this lesson (added later, so may be missing). */
  homework?: string | null;
};

export type ProgressRow = {
  user_id: string;
  course_id: string;
  lesson_id: string;
  score: number;
  max_score: number;
  xp: number;
  attempts: number;
  completed_at: string;
};

export type CourseRow = {
  id: string;
  teacher_id: string;
  title: string;
  emoji: string;
  description: string;
  badge_name: string;
  badge_emoji: string;
  lessons: unknown;
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type AnnouncementRow = {
  id: string;
  class_id: string;
  title: string;
  body: string;
  pinned: boolean;
  created_at: string;
};

export type AssignmentRow = {
  id: string;
  class_id: string;
  title: string;
  description: string;
  due_at: string | null;
  created_at: string;
};

export type SubmissionRow = {
  assignment_id: string;
  user_id: string;
  answer: string;
  submitted_at: string;
  grade: number | null;
  feedback: string | null;
  graded_at: string | null;
};

/** One exam question: pick one (correct is a number) or several (correct is an array). */
export type ExamQuestion = { question: string; options: string[]; correct: number | number[] };

export type ExamRow = {
  id: string;
  class_id: string;
  title: string;
  description: string;
  duration_min: number;
  questions: ExamQuestion[];
  opens_at: string | null;
  closes_at: string | null;
  published: boolean;
  created_at: string;
};

export type ExamAttemptRow = {
  exam_id: string;
  user_id: string;
  started_at: string;
  finished_at: string | null;
  answers: Record<string, number[]>;
  score: number | null;
  max_score: number | null;
  grade: number | null;
};

export type GradeKind = "class" | "homework" | "exam";

export type GradeRow = {
  id: string;
  class_id: string;
  user_id: string;
  date: string;
  grade: number;
  kind: GradeKind;
  title: string;
  source_id: string | null;
  created_at: string;
};

export type MessageRow = {
  id: string;
  sender_id: string;
  recipient_id: string;
  body: string;
  created_at: string;
  read_at: string | null;
};

/** Columns that are safe to load into pages (everything except password_hash). */
export const USER_COLUMNS =
  "id, role, username, full_name, phone, parent_phone, class_id, avatar, xp, streak, best_streak, last_active, created_at, status, discount_percent, spent_xp";

export function isConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

let client: SupabaseClient | null = null;

/** Server-only database client. Uses the secret key, so never import it into client components. */
export function db() {
  if (!client) {
    client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}
