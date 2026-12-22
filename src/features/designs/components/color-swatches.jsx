import { isColorAvailable } from "../design-colors";

// A row of color dots with names for screen readers. Used on tiles and in admin lists.
// Colors that are turned off show faded with a slash.
export function ColorSwatches({ colors = [], size = "md", className = "" }) {
  if (!colors.length) return null;
  const dot = size === "sm" ? "size-4" : "size-5";
  return (
    <ul className={`flex flex-wrap items-center gap-1.5 ${className}`} aria-label={`Colors: ${colors.map((c) => (isColorAvailable(c) ? c.name : `${c.name} (off)`)).join(", ")}`}>
      {colors.map((color) => (
        <li key={color.id} title={isColorAvailable(color) ? color.name : `${color.name} (not available)`} className="relative">
          <span
            className={`block rounded-full ring-1 ring-inset ring-black/15 ${dot} ${isColorAvailable(color) ? "" : "opacity-35"}`}
            style={{ backgroundColor: color.hex }}
          />
          {!isColorAvailable(color) && (
            <span className="absolute inset-0 m-auto h-[1.5px] w-full -rotate-45 rounded bg-ink/70" aria-hidden="true" />
          )}
        </li>
      ))}
    </ul>
  );
}
