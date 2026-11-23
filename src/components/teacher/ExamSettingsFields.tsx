import type { ClassRow, ExamRow } from "@/lib/db";
import { toLocalInput } from "@/lib/schedule";
import { Field } from "../Forms";
import { GroupSelect } from "./ClassFilter";

/** Fields shared by the "new exam" and "exam settings" forms. Pass classes to show the group picker. */
export function ExamSettingsFields({
  exam,
  classes,
  defaultClass,
}: {
  exam?: ExamRow;
  classes?: ClassRow[];
  defaultClass?: string | null;
}) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {classes && (
          <Field label="Guruh">
            <GroupSelect classes={classes} defaultValue={defaultClass} />
          </Field>
        )}
        <Field label="Nomi" htmlFor="title">
          <input id="title" name="title" className="input" maxLength={120} required defaultValue={exam?.title} placeholder="1-modul bo'yicha nazorat" />
        </Field>
        <Field label="Davomiyligi (daqiqa)" htmlFor="duration_min">
          <input
            id="duration_min"
            name="duration_min"
            type="number"
            min={1}
            max={300}
            className="input"
            required
            defaultValue={exam?.duration_min ?? 20}
          />
        </Field>
        <Field label="Ochiladi (ixtiyoriy)" htmlFor="opens_at" hint="Bo'sh bo'lsa — e'lon qilingan zahoti">
          <input id="opens_at" name="opens_at" type="datetime-local" className="input" defaultValue={toLocalInput(exam?.opens_at ?? null)} />
        </Field>
        <Field label="Yopiladi (ixtiyoriy)" htmlFor="closes_at" hint="Bo'sh bo'lsa — muddatsiz">
          <input id="closes_at" name="closes_at" type="datetime-local" className="input" defaultValue={toLocalInput(exam?.closes_at ?? null)} />
        </Field>
      </div>
      <div className="mt-4">
        <Field label="Ko'rsatma (ixtiyoriy)" htmlFor="description">
          <textarea
            id="description"
            name="description"
            rows={3}
            className="input"
            maxLength={4000}
            defaultValue={exam?.description}
            placeholder="Imtihon boshlanishidan oldin o'quvchiga ko'rsatiladi"
          />
        </Field>
      </div>
    </>
  );
}
