import { requireUser } from "@/lib/auth";
import { PageHeader } from "@/components/AppShell";
import { AppearanceSettings } from "@/components/AppearanceSettings";

export default async function SettingsPage() {
  await requireUser();
  return (
    <>
      <PageHeader title="Sozlamalar" mascot="cool" subtitle="Saytni o'zingizga moslang: rejim va fon." />
      <AppearanceSettings />
    </>
  );
}
