import { fail, handle, ok, readJson } from "@/lib/api-response";
import { checkLogin, createSessionCookie, requireAdmin } from "@/lib/auth";
import { authRepo } from "@/lib/db";
import { badRequest } from "@/lib/http-error";
import { hashPassword, newPasswordProblem } from "@/lib/password";
import { EVERYONE, createLimiter } from "@/lib/rate-limit";

// 5 wrong current passwords per 15 minutes, so a stolen session cannot guess the password here.
const wrongCurrent = createLimiter({ name: "password-change", max: 5, windowMs: 15 * 60 * 1000 });

// POST { currentPassword, newPassword } — change the admin password.
// Every other device is logged out; this browser gets a fresh session.
export const POST = handle("api/admin/password", async (request) => {
  await requireAdmin();
  if (await wrongCurrent.isBlocked(EVERYONE)) {
    const minutes = await wrongCurrent.minutesLeft(EVERYONE);
    return fail(429, `Too many wrong tries. Wait ${minutes} minute${minutes === 1 ? "" : "s"}, then try again.`);
  }

  const { currentPassword, newPassword } = await readJson(request, 4 * 1024);
  if (!(await checkLogin(process.env.ADMIN_EMAIL ?? "", currentPassword))) {
    await wrongCurrent.hit(EVERYONE);
    throw badRequest("Please check the highlighted fields.", { currentPassword: "That is not your current password." });
  }
  const problem = newPasswordProblem(newPassword, process.env.ADMIN_EMAIL);
  if (problem) throw badRequest("Please check the highlighted fields.", { newPassword: problem });
  if (newPassword === currentPassword) {
    throw badRequest("Please check the highlighted fields.", { newPassword: "Choose a password you are not using now." });
  }

  await wrongCurrent.reset(EVERYONE);
  await authRepo.setPasswordHash(hashPassword(newPassword));
  const response = ok({ ok: true });
  response.cookies.set(await createSessionCookie()); // signed with the new version and password
  return response;
});
