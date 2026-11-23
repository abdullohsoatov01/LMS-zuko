import Link from "next/link";
import type { ClassRow } from "@/lib/db";

/** Group tabs for teacher pages: ?class=<id>, or all groups when allowAll is set. */
export function ClassFilter({
  classes,
  current,
  basePath,
  allowAll = false,
}: {
  classes: ClassRow[];
  current: string | null;
  basePath: string;
  allowAll?: boolean;
}) {
  if (classes.length <= 1 && !allowAll) return null;
  const item = (href: string, label: string, active: boolean) => (
    <Link
      key={href}
      href={href}
      className={`rounded-md px-3.5 py-1.5 text-[15px] transition ${
        active ? "bg-surface font-medium text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-900"
      }`}
    >
      {label}
    </Link>
  );
  return (
    <div className="no-print mb-5 inline-flex flex-wrap rounded-lg border border-zinc-200 bg-zinc-100/70 p-1">
      {allowAll && item(basePath, "Barcha guruhlar", !current)}
      {classes.map((c) => item(`${basePath}?class=${c.id}`, c.name, current === c.id))}
    </div>
  );
}

export function GroupSelect({ classes, defaultValue }: { classes: ClassRow[]; defaultValue?: string | null }) {
  return (
    <select name="class_id" className="input" defaultValue={defaultValue ?? classes[0]?.id} required>
      {classes.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>
  );
}
