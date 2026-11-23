"use client";

import { useRef, useState, useTransition } from "react";
import { Download, FileSpreadsheet, Upload, X } from "lucide-react";
import { importStudents, type ImportResult, type ImportRow } from "@/app/teacher/actions";

type Field = keyof ImportRow;

const FIELD_LABEL: Record<Field, string> = {
  first_name: "Ism",
  last_name: "Familiya",
  phone: "Telefon",
  parent_phone: "Ota-ona telefoni",
  age: "Yosh",
};

/** Column order when the sheet has no header row. */
const DEFAULT_ORDER: Field[] = ["first_name", "last_name", "phone", "parent_phone", "age"];

function headerField(cell: string): Field | "full_name" | null {
  const h = cell.toLowerCase().replace(/[^a-zа-яёўқғҳ.]/g, "");
  if (!h) return null;
  if (/^(fio|f\.i\.o|фио|ismfamiliya|fullname|toliqism)/.test(h) || h === "f.i.o.") return "full_name";
  if (/(ota|ona|parent|родител)/.test(h)) return "parent_phone";
  if (/(tel|phone|телефон|raqam)/.test(h)) return "phone";
  if (/(familiya|фамилия|surname|lastname)/.test(h)) return "last_name";
  if (/^(ism|имя|name|firstname)/.test(h)) return "first_name";
  if (/(yosh|возраст|age)/.test(h)) return "age";
  return null;
}

/** Turns sheet rows into students: finds the header row (if any) and maps its columns. */
function toStudents(table: string[][]): ImportRow[] {
  const rows = table.map((r) => r.map((c) => String(c ?? "").trim())).filter((r) => r.some(Boolean));
  if (rows.length === 0) return [];
  const header = rows[0].map(headerField);
  const hasHeader = header.filter(Boolean).length >= 2;
  const columns = hasHeader ? header : DEFAULT_ORDER;
  return (hasHeader ? rows.slice(1) : rows).map((r) => {
    const s: ImportRow = { first_name: "", last_name: "", phone: "", parent_phone: "", age: "" };
    columns.forEach((field, i) => {
      const value = r[i] ?? "";
      if (!field || !value) return;
      if (field === "full_name") {
        // "Karimov Aziz" or "Aziz Karimov": registers usually put the surname first.
        const parts = value.split(/\s+/);
        if (parts.length >= 2) {
          s.last_name = parts[0];
          s.first_name = parts.slice(1).join(" ");
        } else s.first_name = value;
      } else s[field] = value.replace(/\.0$/, "");
    });
    return s;
  });
}

/** Minimal CSV reader (comma or semicolon, quoted cells). */
function parseCsv(text: string): string[][] {
  const sep = (text.split("\n")[0].match(/;/g)?.length ?? 0) > (text.split("\n")[0].match(/,/g)?.length ?? 0) ? ";" : ",";
  const out: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') (cell += '"'), i++;
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === sep) row.push(cell), (cell = "");
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      out.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell || row.length) row.push(cell), out.push(row);
  return out;
}

function downloadTemplate() {
  const csv = "﻿Ism;Familiya;Telefon;Ota-ona telefoni;Yosh\nAziz;Karimov;901234567;907654321;14\n";
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "oquvchilar-namuna.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export function ImportStudents({ classId }: { classId: string }) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<ImportRow[] | null>(null);
  const [results, setResults] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  async function onFile(file: File) {
    setError(null);
    setResults(null);
    try {
      let table: string[][];
      if (/\.csv$/i.test(file.name)) {
        table = parseCsv(await file.text());
      } else {
        const { default: readXlsxFile } = await import("read-excel-file");
        table = (await readXlsxFile(file)).map((r) => r.map((c) => (c === null || c === undefined ? "" : String(c))));
      }
      const parsed = toStudents(table);
      if (parsed.length === 0) setError("Faylda o'quvchi topilmadi.");
      else if (parsed.length > 300) setError("Bir martada 300 tagacha o'quvchi yuklash mumkin.");
      else setRows(parsed);
    } catch {
      setError("Faylni o'qib bo'lmadi. .xlsx yoki .csv fayl tanlang.");
    }
  }

  function save() {
    if (!rows) return;
    startTransition(async () => {
      try {
        setResults(await importStudents(classId, rows));
        setRows(null);
      } catch {
        setError("Saqlab bo'lmadi. Internetni tekshirib, qaytadan urinib ko'ring.");
      }
    });
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn btn-outline">
        <FileSpreadsheet size={16} /> Excel'dan o'quvchilarni yuklash
      </button>
    );
  }

  const ok = results?.filter((r) => !r.error).length ?? 0;

  return (
    <section className="card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-zinc-900">
          <FileSpreadsheet size={18} className="text-emerald-600" /> Excel'dan yuklash
        </h2>
        <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost btn-sm px-2" aria-label="Yopish">
          <X size={18} />
        </button>
      </div>

      <div className="space-y-4 p-5">
        <p className="text-sm text-zinc-600">
          Ustunlar: <b>Ism, Familiya, Telefon, Ota-ona telefoni, Yosh</b>. Birinchi qatorda sarlavha bo'lsa, ustunlar
          tartibi muhim emas. «F.I.O» bitta ustunda bo'lsa ham bo'ladi. Login va parol (1234) avtomatik beriladi.
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => input.current?.click()} className="btn btn-primary" disabled={pending}>
            <Upload size={16} /> Fayl tanlash (.xlsx, .csv)
          </button>
          <button type="button" onClick={downloadTemplate} className="btn btn-outline">
            <Download size={16} /> Namuna fayl
          </button>
          <input
            ref={input}
            type="file"
            accept=".xlsx,.csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onFile(f);
              e.target.value = "";
            }}
          />
        </div>

        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600">{error}</p>}

        {rows && (
          <>
            <div className="overflow-x-auto rounded-lg border border-zinc-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 text-zinc-500">
                  <tr>
                    <th className="px-3 py-2 font-medium">#</th>
                    {DEFAULT_ORDER.map((f) => (
                      <th key={f} className="px-3 py-2 font-medium">
                        {FIELD_LABEL[f]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {rows.map((r, i) => (
                    <tr key={i}>
                      <td className="px-3 py-1.5 text-zinc-400">{i + 1}</td>
                      {DEFAULT_ORDER.map((f) => (
                        <td key={f} className="px-3 py-1.5 text-zinc-800">
                          {r[f] || <span className="text-zinc-300">—</span>}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRows(null)} className="btn btn-outline">
                Bekor qilish
              </button>
              <button type="button" onClick={save} disabled={pending} className="btn btn-primary">
                {pending ? "Yuklanmoqda..." : `${rows.length} ta o'quvchini qo'shish`}
              </button>
            </div>
          </>
        )}

        {results && (
          <div className="space-y-2">
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
              {ok} ta o'quvchi qo'shildi{results.length > ok ? `, ${results.length - ok} tasida xato` : ""}.
            </p>
            {results.some((r) => r.error) && (
              <ul className="space-y-1 text-sm">
                {results
                  .filter((r) => r.error)
                  .map((r) => (
                    <li key={r.row} className="rounded-md bg-rose-50 px-3 py-1.5 text-rose-700">
                      {r.row}-qator, {r.name}: {r.error}
                    </li>
                  ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
