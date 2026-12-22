// The designs the database starts with. Images are illustrations from scripts/make-nail-art.mjs.
// Prices are PLACEHOLDERS: the nail tech should set her real prices in admin.
// Keep imports relative (no "@/") so scripts/ can use this file too.

const color = (id, name, hex) => ({ id, name, hex });

export const SEED_DESIGNS = [
  {
    id: "french-tip",
    name: "French tip",
    description: "A clean white tip over a soft pink base.",
    image: "/img/designs/french.svg",
    price: 450,
    colors: [
      color("classic-white", "Classic white", "#fffdfb"),
      color("baby-pink", "Baby pink", "#f6c9d0"),
      color("black", "Black", "#1d1d1f"),
      color("red", "Red", "#c0283a"),
    ],
  },
  {
    id: "jelly-nails",
    name: "Jelly nails",
    description: "See-through colour with a glassy shine.",
    image: "/img/designs/jelly.svg",
    price: 500,
    colors: [
      color("berry-pink", "Berry pink", "#e03f78"),
      color("cherry-red", "Cherry red", "#c8102e"),
      color("lilac", "Lilac", "#b9a3e3"),
      color("sky-blue", "Sky blue", "#7fb7e6"),
      color("mint", "Mint", "#8fd3b6"),
    ],
  },
  {
    id: "milky-nails",
    name: "Milky nails",
    description: "Soft, milky white that goes with everything.",
    image: "/img/designs/milky.svg",
    price: 450,
    colors: [
      color("milky-white", "Milky white", "#fbf6f2"),
      color("milky-pink", "Milky pink", "#f7dede"),
      color("milky-nude", "Milky nude", "#efd9c9"),
    ],
  },
  {
    id: "3d-nails",
    name: "3D nails",
    description: "Raised flowers and pearls you can feel.",
    image: "/img/designs/3d.svg",
    price: 650,
    colors: [
      color("nude", "Nude", "#eec6b9"),
      color("milky-white", "Milky white", "#fbf6f2"),
      color("baby-pink", "Baby pink", "#f6c9d0"),
    ],
  },
  {
    id: "marble-nails",
    name: "Marble nails",
    description: "White stone with grey and gold veins.",
    image: "/img/designs/marble.svg",
    price: 600,
    colors: [
      color("white-gold", "White and gold", "#fbfaf7"),
      color("grey", "Grey", "#c9c9cc"),
      color("black-gold", "Black and gold", "#2b2b2e"),
      color("pink", "Pink", "#f3cfd6"),
    ],
  },
];
