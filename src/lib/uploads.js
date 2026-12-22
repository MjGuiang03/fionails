// Pictures that arrive as data URLs, stored in MongoDB GridFS. Server only.
// Buckets: UPLOADS (public design photos, payment QR) and PROOFS (private payment screenshots).
import { randomUUID } from "node:crypto";
import { MAX_IMAGE_BYTES } from "@/config/constants";
import { badRequest } from "@/lib/http-error";
import { getBucket } from "@/lib/db/mongo";

const EXTENSIONS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const FILE_NAME = /^[a-z0-9-]+\.(jpg|jpeg|png|webp)$/i;
export const CONTENT_TYPES = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };

// The first bytes of each format, so a file named .png really is a PNG and not something else.
const SIGNATURES = {
  "image/jpeg": (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/png": (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  "image/webp": (b) => b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP",
};

// Stores the image and returns its new file name. field names the form field for errors.
export async function saveDataUrlImage(dataUrl, bucketName, field = "image") {
  const wrongType = () => badRequest("Use a JPG, PNG or WebP picture.", { [field]: "Use a JPG, PNG or WebP picture." });
  const match = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(String(dataUrl));
  if (!match) throw wrongType();
  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length > MAX_IMAGE_BYTES) {
    throw badRequest("That picture is too large.", { [field]: "Use a picture under 3 MB." });
  }
  if (!SIGNATURES[match[1]](bytes)) throw wrongType();

  const file = `${randomUUID()}.${EXTENSIONS[match[1]]}`;
  await writeFile(bucketName, file, bytes, match[1]);
  return file;
}

// Writes raw bytes under a file name (also used by the import script).
export async function writeFile(bucketName, file, bytes, contentType) {
  const bucket = await getBucket(bucketName);
  await new Promise((resolve, reject) => {
    const stream = bucket.openUploadStream(file, { metadata: { contentType } });
    stream.once("finish", resolve);
    stream.once("error", reject);
    stream.end(bytes);
  });
}

export async function removeFile(bucketName, file) {
  if (!file || !FILE_NAME.test(file)) return;
  const bucket = await getBucket(bucketName);
  for (const found of await bucket.find({ filename: file }).toArray()) await bucket.delete(found._id);
}

// Reads a saved image for a response, or null when the name is bad or the file is gone.
export async function readImage(bucketName, file) {
  const match = FILE_NAME.exec(String(file));
  if (!match) return null;
  const bucket = await getBucket(bucketName);
  const [found] = await bucket.find({ filename: file }).limit(1).toArray();
  if (!found) return null;
  const chunks = [];
  for await (const chunk of bucket.openDownloadStream(found._id)) chunks.push(chunk);
  return { bytes: Buffer.concat(chunks), type: CONTENT_TYPES[match[1].toLowerCase()] };
}
