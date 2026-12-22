import { handle, ok } from "@/lib/api-response";
import { ADMIN_COOKIE } from "@/config/constants";
import { isAdmin } from "@/lib/auth";
import { authRepo } from "@/lib/db";

// POST /api/auth/logout          logs out this browser
// POST /api/auth/logout?all=1    logs out every device (for a lost phone or a shared computer)
export const POST = handle("api/auth/logout", async (request) => {
  if (request.nextUrl.searchParams.get("all") === "1" && (await isAdmin())) await authRepo.bumpSessionVersion();
  const response = ok({ ok: true });
  response.cookies.delete(ADMIN_COOKIE);
  return response;
});
