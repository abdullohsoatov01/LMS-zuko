"use client";

import { OPEN_STUDENT_EVENT } from "./StudentCard";

/**
 * A table row that opens its student's card when clicked anywhere, except on its own buttons,
 * links and inputs (the ⋮ menu, copy buttons…), which keep working as before.
 */
export function StudentRow({
  studentId,
  className = "",
  children,
}: {
  studentId: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <tr
      className={`cursor-pointer transition hover:bg-primary-soft/60 ${className}`}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button, a, input, select, textarea, [role=dialog], [role=menu]")) return;
        window.dispatchEvent(new CustomEvent(OPEN_STUDENT_EVENT, { detail: studentId }));
      }}
    >
      {children}
    </tr>
  );
}
