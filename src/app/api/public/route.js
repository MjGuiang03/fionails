import { handle, ok } from "@/lib/api-response";
import { listDesigns } from "@/features/designs/design.service";
import { getSettings } from "@/features/settings/settings.service";

export const dynamic = "force-dynamic";

// Designs and settings the landing page needs.
export const GET = handle("api/public", async () => {
  const [designs, settings] = await Promise.all([listDesigns(), getSettings()]);
  return ok({ designs, settings });
});
