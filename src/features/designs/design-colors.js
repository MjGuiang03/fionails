// Color helpers shared by the browser and the server.
// A color without an "available" field (older data) counts as available.

export const isColorAvailable = (color) => color?.available !== false;

// The color to show first for a design: the first one clients can pick.
export const firstAvailableColorId = (design) => design?.colors?.find(isColorAvailable)?.id ?? "";

// True when this color id belongs to the design and clients can pick it.
export const canPickColor = (design, colorId) =>
  Boolean(design?.colors?.some((c) => c.id === colorId && isColorAvailable(c)));
