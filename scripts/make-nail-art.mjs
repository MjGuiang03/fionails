// Generates the illustrated nail images used for the starting designs.
// The drawing itself lives in src/features/designs/nail-art.js (also used live on the landing page).
// Run: npm run art
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildNailSvg } from "../src/features/designs/nail-art.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public", "img", "designs");
mkdirSync(out, { recursive: true });

const LABELS = {
  french: "Illustration of five almond nails with a white French tip",
  jelly: "Illustration of five almond nails in see-through pink jelly",
  milky: "Illustration of five almond nails in soft milky white",
  "3d": "Illustration of five nude nails with raised flowers and pearls",
  marble: "Illustration of five white nails with grey and gold marble veins",
};

for (const [kind, label] of Object.entries(LABELS)) {
  writeFileSync(join(out, `${kind}.svg`), buildNailSvg({ kinds: kind, label }) + "\n");
}
writeFileSync(
  join(out, "all.svg"),
  buildNailSvg({
    kinds: ["french", "milky", "3d", "jelly", "marble"],
    label: "Illustration of five nails, each in a different Fionails design",
  }) + "\n"
);
console.log("Wrote nail art to", out);
