import { AdminShell } from "@/features/admin/components/admin-shell";

// Pages behind the admin login share one top bar. Each page checks the login itself.
export default function AdminPanelLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
