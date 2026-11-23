-- Maktab AI LMS — схема базы данных.
-- Выполните этот файл целиком в Supabase → SQL Editor → New query → Run.

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  role text not null check (role in ('teacher', 'student')),
  username text not null unique,
  password_hash text not null,
  full_name text not null,
  class_id uuid,
  avatar text not null default '🤖',
  xp integer not null default 0,
  streak integer not null default 0,
  best_streak integer not null default 0,
  last_active date,
  created_at timestamptz not null default now()
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  teacher_id uuid not null references public.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

do $$ begin
  alter table public.users
    add constraint users_class_fk foreign key (class_id)
    references public.classes (id) on delete cascade;
exception when duplicate_object then null;
end $$;

-- Телефоны (необязательные). Добавлены позже: если база уже создана, выполните только эти две строки.
alter table public.users add column if not exists phone text;
alter table public.users add column if not exists parent_phone text;

-- Зашифрованная копия пароля ученика, чтобы учитель мог её посмотреть. Если база уже создана, выполните эту строку.
alter table public.users add column if not exists password_enc text;

-- Tug'ilgan yil (o'qituvchi yoshini kiritadi) va guruhning yo'nalishi hamda boshlanish sanasi.
alter table public.users add column if not exists birth_year integer;

create index if not exists users_class_idx on public.users (class_id);

create table if not exists public.lesson_progress (
  user_id uuid not null references public.users (id) on delete cascade,
  course_id text not null,
  lesson_id text not null,
  score integer not null,
  max_score integer not null,
  xp integer not null,
  attempts integer not null default 1,
  completed_at timestamptz not null default now(),
  primary key (user_id, course_id, lesson_id)
);

create table if not exists public.achievements (
  user_id uuid not null references public.users (id) on delete cascade,
  badge_id text not null,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

-- Все обращения к данным идут только с сервера через секретный ключ.
-- RLS включён без политик: из браузера напрямую к таблицам доступа нет.
alter table public.users enable row level security;
alter table public.classes enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.achievements enable row level security;

-- Расписание групп и посещаемость (добавлено позже: если база уже создана, выполните этот блок).
alter table public.classes add column if not exists days smallint[] not null default '{}';
alter table public.classes add column if not exists start_time text;
alter table public.classes add column if not exists duration_min integer not null default 90;
alter table public.classes add column if not exists room text;
alter table public.classes add column if not exists course_id text;
alter table public.classes add column if not exists start_date date;

create table if not exists public.attendance (
  class_id uuid not null references public.classes (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  date date not null,
  status text not null check (status in ('present', 'late', 'absent')),
  xp integer not null default 0,
  marked_at timestamptz not null default now(),
  primary key (user_id, date)
);
create index if not exists attendance_class_idx on public.attendance (class_id, date);
alter table public.attendance enable row level security;

-- Dars mavzusi: o'qituvchi yo'qlamadan oldin guruh kursidagi darsni tanlaydi.
-- finished_at qo'yilgach (dars yakunlangach) shu darsning testi guruh o'quvchilariga ochiladi.
-- Agar baza allaqachon yaratilgan bo'lsa, faqat shu blokni ishga tushiring.
create table if not exists public.class_sessions (
  class_id uuid not null references public.classes (id) on delete cascade,
  date date not null,
  course_id text not null,
  lesson_id text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  primary key (class_id, date)
);
alter table public.class_sessions enable row level security;

-- ───── O'quv markazi bo'limlari (2026-11). Baza yaratilgan bo'lsa, shu blokdan pastini ishga tushiring ─────

-- O'quvchi holati: active — o'qiyapti, frozen — muzlatilgan, left — chiqib ketgan (arxiv, kira olmaydi).
alter table public.users add column if not exists status text not null default 'active';
-- To'lov chegirmasi (foizda) va XP do'konida sarflangan XP (daraja va reyting umumiy XP bo'yicha qoladi).
alter table public.users add column if not exists discount_percent integer not null default 0;
alter table public.users add column if not exists spent_xp integer not null default 0;
-- Ota-ona kabineti havolasi uchun maxfiy kalit.
alter table public.users add column if not exists parent_token text;
create unique index if not exists users_parent_token_idx on public.users (parent_token) where parent_token is not null;

-- Guruhning oylik to'lovi (so'm) va to'lov hisoblana boshlaydigan oy ("2026-11").
alter table public.classes add column if not exists monthly_fee integer not null default 0;
alter table public.classes add column if not exists billing_start text;

-- O'quvchi tarixi: qo'shildi, boshqa guruhga o'tkazildi, muzlatildi, qaytdi, chiqib ketdi.
create table if not exists public.student_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  kind text not null check (kind in ('joined', 'moved', 'frozen', 'unfrozen', 'left', 'returned')),
  from_class uuid references public.classes (id) on delete set null,
  to_class uuid references public.classes (id) on delete set null,
  note text not null default '',
  date date not null default current_date,
  created_at timestamptz not null default now()
);
create index if not exists student_events_user_idx on public.student_events (user_id, created_at);

-- To'lovlar.
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  class_id uuid references public.classes (id) on delete set null,
  amount integer not null check (amount > 0),
  method text not null default 'cash' check (method in ('cash', 'card', 'transfer')),
  month text not null,
  note text not null default '',
  paid_at timestamptz not null default now()
);
create index if not exists payments_user_idx on public.payments (user_id, paid_at);

-- Dars materiallari: fayl (Supabase Storage, «materials» bucket) yoki havola (YouTube va h.k.).
create table if not exists public.lesson_materials (
  id uuid primary key default gen_random_uuid(),
  course_id text not null,
  lesson_id text not null,
  kind text not null check (kind in ('file', 'link')),
  title text not null,
  url text,
  path text,
  mime text,
  size integer,
  created_at timestamptz not null default now()
);
create index if not exists lesson_materials_lesson_idx on public.lesson_materials (course_id, lesson_id);

-- Kurs sertifikatlari.
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  course_id text not null,
  issued_at timestamptz not null default now(),
  unique (user_id, course_id)
);

-- XP do'koni.
create table if not exists public.rewards (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.users (id) on delete cascade,
  title text not null,
  emoji text not null default '🎁',
  description text not null default '',
  price integer not null check (price > 0),
  stock integer,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.reward_orders (
  id uuid primary key default gen_random_uuid(),
  reward_id uuid not null references public.rewards (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  price integer not null,
  status text not null default 'pending' check (status in ('pending', 'given', 'cancelled')),
  created_at timestamptz not null default now(),
  handled_at timestamptz
);
create index if not exists reward_orders_user_idx on public.reward_orders (user_id);

-- Telegram: ota-ona (yoki o'quvchi) chat_id si telefon raqami orqali o'quvchiga bog'lanadi.
create table if not exists public.telegram_links (
  chat_id bigint not null,
  user_id uuid not null references public.users (id) on delete cascade,
  phone text not null,
  created_at timestamptz not null default now(),
  primary key (chat_id, user_id)
);

-- Brauzer push-bildirishnomalari (PWA).
create table if not exists public.push_subscriptions (
  endpoint text primary key,
  user_id uuid not null references public.users (id) on delete cascade,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);

alter table public.student_events enable row level security;
alter table public.payments enable row level security;
alter table public.lesson_materials enable row level security;
alter table public.certificates enable row level security;
alter table public.rewards enable row level security;
alter table public.reward_orders enable row level security;
alter table public.telegram_links enable row level security;
alter table public.push_subscriptions enable row level security;

-- Tez yozish (typing) natijalari.
create table if not exists public.typing_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  wpm integer not null,
  raw integer not null,
  accuracy integer not null,
  duration integer not null,
  lang text not null default 'uz',
  created_at timestamptz not null default now()
);
create index if not exists typing_results_user_idx on public.typing_results (user_id, created_at desc);
alter table public.typing_results enable row level security;

-- 🐭 Sichqonlar — o'qituvchi beradigan/oladigan valyuta; o'quvchi ularni do'konda sovg'aga almashtiradi.
alter table public.users add column if not exists mice integer not null default 0;
create table if not exists public.mouse_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  amount integer not null,
  reason text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists mouse_events_user_idx on public.mouse_events (user_id, created_at desc);
alter table public.mouse_events enable row level security;

-- Darsdagi uyga vazifa: o'qituvchi beradigan matn va har bir o'quvchi uy vazifasini bajargani.
alter table public.class_sessions add column if not exists homework text;
alter table public.attendance add column if not exists homework text check (homework in ('done', 'partial', 'none'));

-- Dars materiallari uchun yopiq fayl ombori (50 MB gacha). Fayllar faqat vaqtinchalik havola orqali ochiladi.
insert into storage.buckets (id, name, public, file_size_limit)
values ('materials', 'materials', false, 52428800)
on conflict (id) do nothing;

-- ───── LMS-разделы (добавлено позже: если база уже создана, выполните всё, что ниже) ─────

-- Курсы, созданные учителем в редакторе на сайте (курсы из файлов src/content остаются как есть).
create table if not exists public.courses (
  id text primary key,
  teacher_id uuid not null references public.users (id) on delete cascade,
  title text not null,
  emoji text not null default '📘',
  description text not null default '',
  badge_name text not null default '',
  badge_emoji text not null default '🏅',
  lessons jsonb not null default '[]',
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Объявления для группы.
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  title text not null,
  body text not null default '',
  pinned boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists announcements_class_idx on public.announcements (class_id, created_at desc);

-- Домашние задания и ответы учеников.
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  title text not null,
  description text not null default '',
  due_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists assignments_class_idx on public.assignments (class_id);

create table if not exists public.submissions (
  assignment_id uuid not null references public.assignments (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  answer text not null,
  submitted_at timestamptz not null default now(),
  grade smallint check (grade between 1 and 5),
  feedback text,
  graded_at timestamptz,
  primary key (assignment_id, user_id)
);

-- Контрольные с таймером.
create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  title text not null,
  description text not null default '',
  duration_min integer not null default 20,
  questions jsonb not null default '[]',
  opens_at timestamptz,
  closes_at timestamptz,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists exams_class_idx on public.exams (class_id);

create table if not exists public.exam_attempts (
  exam_id uuid not null references public.exams (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  answers jsonb not null default '{}',
  score integer,
  max_score integer,
  grade smallint,
  primary key (exam_id, user_id)
);

-- Журнал оценок: оценки за урок, домашние задания и контрольные.
-- source_id — id задания или контрольной, чтобы оценка за них была одна.
create table if not exists public.grades (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  date date not null,
  grade smallint not null check (grade between 1 and 5),
  kind text not null check (kind in ('class', 'homework', 'exam')),
  title text not null default '',
  source_id uuid,
  created_at timestamptz not null default now()
);
create index if not exists grades_class_idx on public.grades (class_id, date);
create unique index if not exists grades_source_idx on public.grades (user_id, source_id) where source_id is not null;

-- Личные сообщения ученик ↔ учитель.
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.users (id) on delete cascade,
  recipient_id uuid not null references public.users (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists messages_pair_idx on public.messages (sender_id, recipient_id, created_at);
create index if not exists messages_unread_idx on public.messages (recipient_id) where read_at is null;

alter table public.courses enable row level security;
alter table public.announcements enable row level security;
alter table public.assignments enable row level security;
alter table public.submissions enable row level security;
alter table public.exams enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.grades enable row level security;
alter table public.messages enable row level security;
