import { handle, ok, readJson } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { updateSettings } from "@/features/settings/settings.service";

export const PUT = handle("api/admin/settings", async (request) => {
  await requireAdmin();
  return ok({ settings: await updateSettings(await readJson(request)) });
});
