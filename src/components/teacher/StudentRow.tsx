"use client";

import { useRouter } from "next/navigation";

/**
 * A table row that opens the student's page when clicked anywhere, except on its own buttons,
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
  const router = useRouter();
  return (
    <tr
      className={`cursor-pointer transition hover:bg-primary-soft/60 ${className}`}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button, a, input, select, textarea, [role=dialog], [role=menu]")) return;
        router.push(`/teacher/students/${studentId}`);
      }}
    >
      {children}
    </tr>
  );
}
