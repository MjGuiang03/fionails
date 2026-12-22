import { safeText } from "@/lib/text";
import { MAX_COLORS_PER_DESIGN, MAX_PRICE } from "@/config/constants";

const clean = (value, max) => (typeof value === "string" ? safeText(value, max) : undefined);
const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "color";

// partial = true for edits: only fields that were sent are checked.
export function validateDesignInput(input, { partial = false } = {}) {
  const data = {};
  const errors = {};

  const name = clean(input?.name, 60);
  if (name !== undefined || !partial) {
    if (!name || name.length < 2) errors.name = "Give the design a name.";
    else data.name = name;
  }

  const description = clean(input?.description, 160);
  if (description !== undefined) data.description = description;
  else if (!partial) data.description = "";

  if (input?.available !== undefined) data.available = Boolean(input.available);

  if (input?.price !== undefined || !partial) {
    const raw = input?.price;
    if (raw === null || raw === undefined || raw === "") data.price = null;
    else {
      const price = Number(raw);
      if (!Number.isFinite(price) || price < 0 || price > MAX_PRICE) errors.price = "Enter a price like 450.";
      else data.price = Math.round(price * 100) / 100;
    }
  }

  if (input?.colors !== undefined || !partial) {
    const list = Array.isArray(input?.colors) ? input.colors : [];
    const colors = [];
    const seen = new Set();
    for (const item of list.slice(0, MAX_COLORS_PER_DESIGN)) {
      const name = clean(item?.name, 30);
      const hex = clean(item?.hex, 7)?.toLowerCase();
      if (!name) {
        errors.colors = "Every color needs a name.";
        break;
      }
      if (!/^#[0-9a-f]{6}$/.test(hex ?? "")) {
        errors.colors = `Pick a color for ${name}.`;
        break;
      }
      if (seen.has(name.toLowerCase())) {
        errors.colors = `${name} is listed twice.`;
        break;
      }
      seen.add(name.toLowerCase());
      // Keep existing ids so past bookings still point at the same color.
      const id = clean(item?.id, 40) || `${slug(name)}-${Math.random().toString(36).slice(2, 6)}`;
      colors.push({ id, name, hex, available: item?.available !== false });
    }
    if (!errors.colors && colors.length && !colors.some((c) => c.available)) {
      errors.colors = "Keep at least one color available, or turn off the whole design.";
    }
    if (list.length > MAX_COLORS_PER_DESIGN) errors.colors = `Up to ${MAX_COLORS_PER_DESIGN} colors per design.`;
    data.colors = colors;
  }

  if (input?.image !== undefined) {
    if (typeof input.image !== "string" || !input.image) errors.image = "Add a photo of the design.";
    else data.image = input.image;
  } else if (!partial) {
    errors.image = "Add a photo of the design.";
  }

  return { data, errors };
}
