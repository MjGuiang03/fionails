import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { FeedbackList } from "@/features/feedback/components/feedback-list";

export const dynamic = "force-dynamic";
export const metadata = { title: "Feedback — Fionails admin", robots: { index: false } };

export default async function AdminFeedbackPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  return (
    <main className="mx-auto max-w-[1280px] px-3 py-3 sm:px-5 sm:py-5">
      <FeedbackList />
    </main>
  );
}
