// Design rules. Server only.
import { revalidatePath } from "next/cache";
import { designRepo } from "@/lib/db";
import { UPLOADS } from "@/lib/db/mongo";
import { badRequest, notFound } from "@/lib/http-error";
import { saveDataUrlImage } from "@/lib/uploads";
import { validateDesignInput } from "./design.validation";

// A new photo arrives as a data URL. Save it as a file and return its public URL.
async function saveImage(image) {
  if (!image.startsWith("data:")) {
    // Keep an existing URL (a bundled illustration or an earlier upload).
    if (image.startsWith("/img/") || image.startsWith("/api/uploads/")) return image;
    throw badRequest("Please upload the photo again.", { image: "Please upload the photo again." });
  }
  return `/api/uploads/${await saveDataUrlImage(image, UPLOADS, "image")}`;
}

export const listDesigns = () => designRepo.list();

export async function createDesign(input) {
  const { data, errors } = validateDesignInput(input);
  if (Object.keys(errors).length) throw badRequest("Please check the highlighted fields.", errors);
  const design = await designRepo.create({ ...data, image: await saveImage(data.image) });
  revalidatePath("/"); // the landing page shows the designs
  return design;
}

export async function updateDesign(id, input) {
  if (!(await designRepo.get(id))) throw notFound("Design not found.");
  const { data, errors } = validateDesignInput(input, { partial: true });
  if (Object.keys(errors).length) throw badRequest("Please check the highlighted fields.", errors);
  if (data.image) data.image = await saveImage(data.image);
  const design = await designRepo.update(id, data);
  revalidatePath("/");
  return design;
}

// Past bookings keep their own copy of the design name and image, so deleting is safe.
export async function deleteDesign(id) {
  if (!(await designRepo.remove(id))) throw notFound("Design not found.");
  revalidatePath("/");
}
