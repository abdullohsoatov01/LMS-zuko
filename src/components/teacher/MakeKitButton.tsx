"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { getLessonKit } from "@/app/teacher/lesson-prep-actions";

/** «Taqdimot yaratish»: asks the AI for the topic's kit, then shows it. */
export function MakeKitButton({ courseId, lessonId, label = "Taqdimot yaratish" }: { courseId: string; lessonId: string; label?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          setError(null);
          start(async () => {
            const r = await getLessonKit(courseId, lessonId, true);
            if (r.error) setError(r.error);
            else router.refresh();
          });
        }}
        className="btn btn-primary"
      >
        <Sparkles size={16} className={pending ? "animate-spin" : ""} /> {pending ? "AI tuzyapti… (30–60 soniya)" : label}
      </button>
      {error && <p className="text-sm text-rose-400">{error}</p>}
    </div>
  );
}
