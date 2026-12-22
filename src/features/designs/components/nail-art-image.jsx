"use client";

import { useId, useMemo } from "react";
import { NAIL_KIND_BY_DESIGN, buildNailSvg } from "../nail-art";

// Shows a design in the chosen color. Starting designs are drawn live, so the color really changes;
// designs added in admin fall back to their uploaded photo.
export function NailArtImage({ design, color, layout = "hand", label, className = "" }) {
  const id = useId();
  const kind = design ? NAIL_KIND_BY_DESIGN[design.id] : null;
  const markup = useMemo(
    () => (kind ? buildNailSvg({ kinds: kind, color, layout, id: `na${id}`, label }) : ""),
    [kind, color, layout, id, label]
  );

  if (!kind) {
    return design?.image ? (
      <img src={design.image} alt={label ?? ""} className={`block h-auto w-full object-contain ${className}`} />
    ) : null;
  }
  // The markup comes from our own drawing code; color is checked against #rrggbb before use.
  return <span className={`block [&>svg]:block [&>svg]:h-auto [&>svg]:w-full ${className}`} dangerouslySetInnerHTML={{ __html: markup }} />;
}
