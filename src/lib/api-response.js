import { NextResponse } from "next/server";
import { HttpError } from "./http-error.js";

export const ok = (data, status = 200) => NextResponse.json(data, { status });

export const fail = (status, error, fields) =>
  NextResponse.json(fields ? { error, fields } : { error }, { status });

// Wraps a route handler: known errors become clean JSON, unknown ones are logged with a tag.
export function handle(tag, fn) {
  return async (request, context) => {
    try {
      return await fn(request, context);
    } catch (err) {
      if (err instanceof HttpError) return fail(err.status, err.message, err.fields);
      console.error(`[${tag}]`, err);
      return fail(500, "Something went wrong. Please try again.");
    }
  };
}

// Largest body a route reads by default: a 3 MB picture as base64 (about 4 MB) plus the form.
export const MAX_BODY_BYTES = 6 * 1024 * 1024;

// Reads a JSON body, refusing it (413) once it passes maxBytes, so a huge request cannot fill memory.
// Checks the declared length first, then counts the bytes as they arrive (the length can be missing or false).
export async function readJson(request, maxBytes = MAX_BODY_BYTES) {
  const tooLarge = () => new HttpError(413, "That is too large to send. Use a smaller picture.");
  if (Number(request.headers.get("content-length")) > maxBytes) throw tooLarge();

  const chunks = [];
  let size = 0;
  if (request.body) {
    const reader = request.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel().catch(() => {});
        throw tooLarge();
      }
      chunks.push(value);
    }
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "The request body must be JSON.");
  }
}
