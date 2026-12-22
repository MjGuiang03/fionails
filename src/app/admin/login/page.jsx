import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { LoginForm } from "@/features/admin/components/login-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Log in — Fionails admin", robots: { index: false } };

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="grid min-h-[100svh] place-items-start bg-white sm:place-items-center sm:bg-tile sm:px-5">
      <LoginForm />
    </main>
  );
}
