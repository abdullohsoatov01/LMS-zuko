"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { StudentCard, type StudentInfo } from "./StudentCard";
import { StudentRow } from "./StudentRow";

export type DirectoryStudent = StudentInfo & {
  groupId: string;
  attendancePercent: number | null;
  archived: boolean;
  frozen: boolean;
};

/** Everyone, A to Z with letter headers; search by name, phone or login, filter by group. */
export function StudentDirectory({ students, groups }: { students: DirectoryStudent[]; groups: { id: string; name: string }[] }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const digits = q.replace(/\D/g, "");
    return students.filter(
      (s) =>
        (showArchived || !s.archived) &&
        (!group || s.groupId === group) &&
        (!q ||
          s.full_name.toLowerCase().includes(q) ||
          s.username.toLowerCase().includes(q) ||
          (digits.length >= 3 && (s.phone + s.parent_phone).replace(/\D/g, "").includes(digits))),
    );
  }, [students, query, group, showArchived]);

  // Letter sections: A, B, D…
  const sections = useMemo(() => {
    const map = new Map<string, DirectoryStudent[]>();
    for (const s of shown) {
      const letter = s.full_name.trim().charAt(0).toUpperCase() || "#";
      map.set(letter, [...(map.get(letter) ?? []), s]);
    }
    return [...map.entries()];
  }, [shown]);

  const archivedCount = students.filter((s) => s.archived).length;

  return (
    <div className="space-y-4">
      <div className="card flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input pl-9"
            placeholder="Ism, telefon yoki login bo'yicha qidirish"
          />
        </label>
        <select value={group} onChange={(e) => setGroup(e.target.value)} className="input sm:w-52">
          <option value="">Hamma guruhlar</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
        {archivedCount > 0 && (
          <label className="flex items-center gap-2 whitespace-nowrap text-sm text-zinc-600">
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
            Arxiv ({archivedCount})
          </label>
        )}
      </div>

      {/* Letter jump bar */}
      {sections.length > 1 && (
        <div className="flex flex-wrap gap-1">
          {sections.map(([letter]) => (
            <a
              key={letter}
              href={`#harf-${letter}`}
              onClick={(e) => {
                // Phones show the list, wider screens the table: jump to whichever is visible.
                const el = [document.getElementById(`m-harf-${letter}`), document.getElementById(`harf-${letter}`)].find((x) => x && x.offsetParent !== null);
                if (el) {
                  e.preventDefault();
                  el.scrollIntoView({ behavior: "smooth", block: "start" });
                }
              }}
              className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-surface px-2 text-sm font-bold text-zinc-700 shadow-card hover:bg-primary hover:text-white"
            >
              {letter}
            </a>
          ))}
        </div>
      )}

      {shown.length === 0 ? (
        <p className="card p-6 text-center text-zinc-500">Hech kim topilmadi.</p>
      ) : (
        <>
        {/* Phones: a compact list instead of the wide table. */}
        <div className="space-y-3 sm:hidden">
          {sections.map(([letter, list]) => (
            <div key={letter} id={`m-harf-${letter}`} className="card overflow-hidden">
              <div className="bg-zinc-50 px-4 py-1.5 font-display text-sm font-bold text-primary-text">{letter}</div>
              <ul className="divide-y divide-zinc-100">
                {list.map((s) => (
                  <li key={s.id} className={`px-4 py-3 ${s.archived ? "opacity-60" : s.frozen ? "bg-sky-50/50" : ""}`}>
                    <StudentCard student={s} />
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 pl-1 text-[13px] text-zinc-500">
                      <span className="badge badge-blue">{s.group}</span>
                      {s.frozen && <span className="badge bg-sky-100 text-sky-700">❄️ Muzlatilgan</span>}
                      {s.archived && <span className="badge badge-gray">Arxiv</span>}
                      {s.attendancePercent !== null && (
                        <span className={`badge ${s.attendancePercent >= 85 ? "badge-green" : s.attendancePercent >= 60 ? "badge-amber" : "bg-rose-50 text-rose-600"}`}>
                          📅 {s.attendancePercent}%
                        </span>
                      )}
                      <span>⚡ {s.xp} XP</span>
                      {s.phone && <a href={`tel:${s.phone}`} className="tap-area text-primary-text">📞 {s.phone}</a>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="card hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[860px] text-left text-[15px]">
            <thead>
              <tr className="border-b border-zinc-200 text-zinc-500">
                <th className="px-4 py-3 font-medium">F.I.O</th>
                <th className="px-4 py-3 font-medium">Guruh</th>
                <th className="px-4 py-3 font-medium">Login</th>
                <th className="px-4 py-3 font-medium">Telefon</th>
                <th className="px-4 py-3 font-medium">Ota-onasining telefoni</th>
                <th className="px-4 py-3 font-medium">Yoshi</th>
                <th className="px-4 py-3 font-medium">XP</th>
                <th className="px-4 py-3 font-medium">Davomat</th>
              </tr>
            </thead>
            {sections.map(([letter, list]) => (
              <tbody key={letter} id={`harf-${letter}`} className="scroll-mt-20 divide-y divide-zinc-200">
                <tr className="bg-zinc-50">
                  <td colSpan={8} className="px-4 py-1.5 font-display text-sm font-bold text-primary-text">
                    {letter}
                  </td>
                </tr>
                {list.map((s) => (
                  <StudentRow
                    key={s.id}
                    studentId={s.id}
                    className={s.archived ? "opacity-60" : s.frozen ? "bg-sky-50/50" : ""}
                  >
                    <td className="px-4 py-2.5">
                      <StudentCard student={s} />
                      {s.frozen && <span className="badge ml-2 bg-sky-100 text-sky-700">❄️ Muzlatilgan</span>}
                      {s.archived && <span className="badge badge-gray ml-2">Arxiv</span>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5">
                      <span className="badge badge-blue">{s.group}</span>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[13px] text-zinc-600">{s.username}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-zinc-600">{s.phone}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-zinc-600">{s.parent_phone}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-zinc-600">{s.age}</td>
                    <td className="px-4 py-2.5 font-medium">{s.xp}</td>
                    <td className="px-4 py-2.5">
                      {s.attendancePercent === null ? (
                        <span className="text-zinc-400">—</span>
                      ) : (
                        <span
                          className={`badge ${
                            s.attendancePercent >= 85
                              ? "badge-green"
                              : s.attendancePercent >= 60
                                ? "badge-amber"
                                : "bg-rose-50 text-rose-600"
                          }`}
                        >
                          {s.attendancePercent}%
                        </span>
                      )}
                    </td>
                  </StudentRow>
                ))}
              </tbody>
            ))}
          </table>
        </div>
        </>
      )}
    </div>
  );
}
