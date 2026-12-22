import { handle, ok, readJson } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { deleteDesign, updateDesign } from "@/features/designs/design.service";

export const PUT = handle("api/admin/designs/[id]", async (request, { params }) => {
  await requireAdmin();
  const { id } = await params;
  return ok({ design: await updateDesign(id, await readJson(request)) });
});

export const DELETE = handle("api/admin/designs/[id]", async (_request, { params }) => {
  await requireAdmin();
  const { id } = await params;
  await deleteDesign(id);
  return ok({ ok: true });
});
