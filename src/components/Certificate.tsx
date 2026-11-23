import { Mascot } from "./Mascot";

/** The printable certificate (A4 landscape). Used by the student's page and the public check page. */
export function Certificate({
  name,
  course,
  emoji,
  date,
  number,
  teacher,
  verifyUrl,
}: {
  name: string;
  course: string;
  emoji: string;
  date: string;
  number: string;
  teacher: string;
  verifyUrl: string;
}) {
  return (
    <>
      <style>{`@media print { @page { size: A4 landscape; margin: 0 } body { background: #fff !important } }`}</style>
      <div className="light-scope mx-auto min-h-[420px] w-full sm:aspect-[297/210] sm:min-h-0 print:aspect-[297/210] max-w-4xl overflow-hidden rounded-2xl bg-white text-[#1d1b4b] shadow-xl print:max-w-none print:rounded-none print:shadow-none">
        <div className="relative flex h-full flex-col border-[14px] border-[#1d1b4b] p-[4%]">
          <div className="pointer-events-none absolute inset-3 rounded-sm border-2 border-[#ff6a13]" />
          <div className="relative flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Mascot pose="head" className="w-12" />
              <span className="font-display text-2xl font-extrabold lowercase">zukko</span>
            </span>
            <span className="text-right text-xs text-zinc-500">
              № {number}
              <br />
              {date}
            </span>
          </div>

          <div className="relative flex flex-1 flex-col items-center justify-center text-center">
            <div className="text-xs font-bold uppercase tracking-[0.35em] text-[#ff6a13] sm:text-sm">Sertifikat</div>
            <p className="mt-3 text-sm text-zinc-500 sm:text-base">Ushbu sertifikat bilan taqdirlanadi</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">{name}</h1>
            <div className="mx-auto mt-3 h-1 w-24 rounded-full bg-[#ff6a13]" />
            <p className="mt-4 max-w-xl text-sm text-zinc-600 sm:text-lg">
              <b className="text-[#1d1b4b]">
                {emoji} «{course}»
              </b>{" "}
              kursini muvaffaqiyatli tamomlagani uchun
            </p>
          </div>

          <div className="relative flex items-end justify-between gap-4 text-xs text-zinc-500 sm:text-sm">
            <div>
              <div className="mb-1 h-px w-40 bg-zinc-300" />
              {teacher}
              <div className="text-[10px] uppercase tracking-wide text-zinc-400">O'qituvchi</div>
            </div>
            <Mascot pose="sit" face="proud" className="hidden w-20 sm:block" />
            <div className="text-right">
              Tekshirish:
              <div className="font-mono text-[10px] text-zinc-400 sm:text-xs">{verifyUrl}</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
