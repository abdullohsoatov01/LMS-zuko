import { redirect } from "next/navigation";

/** The course editor now lives inside «Kurslar». */
export default function CourseEditorListPage() {
  redirect("/courses#muharrir");
}
