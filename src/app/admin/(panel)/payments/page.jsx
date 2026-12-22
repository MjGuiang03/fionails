import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { PaymentsTable } from "@/features/payments/components/payments-table";

export const dynamic = "force-dynamic";
export const metadata = { title: "Payments — Fionails admin", robots: { index: false } };

export default async function AdminPaymentsPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  return (
    <main className="mx-auto max-w-[1280px] px-3 py-3 sm:px-5 sm:py-5">
      <PaymentsTable />
    </main>
  );
}
