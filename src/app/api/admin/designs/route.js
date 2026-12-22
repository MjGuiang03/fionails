import { handle, ok, readJson } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { createDesign, listDesigns } from "@/features/designs/design.service";

export const dynamic = "force-dynamic";

export const GET = handle("api/admin/designs", async () => {
  await requireAdmin();
  return ok({ designs: await listDesigns() });
});

export const POST = handle("api/admin/designs", async (request) => {
  await requireAdmin();
  return ok({ design: await createDesign(await readJson(request)) }, 201);
});
