import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { listDesigns } from "@/features/designs/design.service";
import { getSettings } from "@/features/settings/settings.service";
import { AdminDashboard } from "@/features/admin/components/admin-dashboard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard — Fionails admin", robots: { index: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [designs, settings] = await Promise.all([listDesigns(), getSettings()]);
  return <AdminDashboard initialDesigns={designs} slots={settings.slots} />;
}
