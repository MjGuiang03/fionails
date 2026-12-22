import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { getSettings } from "@/features/settings/settings.service";
import { AdminSettings } from "@/features/admin/components/admin-settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings — Fionails admin", robots: { index: false } };

export default async function AdminSettingsPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  return <AdminSettings initialSettings={await getSettings()} />;
}
