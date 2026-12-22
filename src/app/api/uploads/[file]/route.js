import { handle, fail } from "@/lib/api-response";
import { UPLOADS } from "@/lib/db/mongo";
import { readImage } from "@/lib/uploads";

// Serves public pictures uploaded from admin (design photos, payment QR), stored in data/uploads.
// Payment screenshots live in a different folder and are never served here.
export const GET = handle("api/uploads", async (_request, { params }) => {
  const { file } = await params;
  const image = await readImage(UPLOADS, file);
  if (!image) return fail(404, "Image not found.");
  return new Response(image.bytes, {
    headers: { "Content-Type": image.type, "Cache-Control": "public, max-age=31536000, immutable" },
  });
});
